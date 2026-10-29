// 统一 git 进程执行层（从 git-api.ts 抽出，v0.2）
//
// 职责：
//   1) spawn 系统 git，字面量 argv（不经 shell）——无注入面
//   2) 分档超时（探测 5s / 本地 30s / 网络 120s）+ 输出字节上限
//   3) 非零退出 → 按 stderr 归类为细分错误码（git-locked / git-auth / git-conflict…）
//   4) 网络方法专用 env：绝不弹终端凭据提示（§5.2）
//
// 纪律：绝不读写 user.name/user.email（不生成任何 git config 调用）——
// 提交用用户既有身份，未配置时把 git 的指引原文透给客户端。
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { ErrorCode } from "../shared/protocol";
import { FsError } from "./fs-error";

export const GIT_TIMEOUT_MS = 30_000;
export const REPO_PROBE_TIMEOUT_MS = 5_000;
export const NETWORK_TIMEOUT_MS = 120_000;

/** 空树常量：根提交比对基线（§4.6） */
export const EMPTY_TREE = "4b825dc642cb6eb9a060e54bf8d69288fbee4904";

const DEFAULT_MAX_BYTES = 16 * 1024 * 1024;

export type RunOptions = {
  timeoutMs?: number;
  /** 只允许退出码 0（默认）或 0/1（diff、diff-index 等「1 = 有差异」语义） */
  allowExit1?: boolean;
  maxBytes?: number;
  /** 网络方法：注入凭据提示抑制 env */
  network?: boolean;
  /** 网络方法名，仅用于错误 data.timeoutMs 与日志 */
  method?: string;
  /**
   * 非零退出时返回 stdout 而不是抛错（pull/push 需要读 stderr 归类，
   * 由调用方自行判断——见 pull/push 实现）。
   */
  returnOnError?: boolean;
  /** 额外环境变量（测试用 GIT_CEILING_DIRECTORIES 限定仓库搜索边界） */
  extraEnv?: Record<string, string>;
};

export type GitResult = {
  stdout: string;
  stderr: string;
  exitCode: number;
};

/**
 * GIT_ASKPASS 兜底脚本：立即失败、什么都不输出。
 * 首次需要时写入临时目录（一次，进程内复用）：git 在凭据缺失时会把 askpass
 * 当唯一出口，若它弹 GUI 提问，网络命令会一直挂到 120s 超时（§5.2 / R2）。
 * 注意不碰 GIT_SSH_COMMAND —— 尊重用户既有 ssh 配置与 agent。
 */
let noopAskpassPath: string | null | undefined;

function noopAskpass(): string | null {
  if (noopAskpassPath !== undefined) return noopAskpassPath;
  try {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dsh-git-askpass-"));
    const file = path.join(dir, process.platform === "win32" ? "noop-askpass.cmd" : "noop-askpass.sh");
    fs.writeFileSync(file, process.platform === "win32" ? "@exit /b 1\r\n" : "#!/bin/sh\nexit 1\n", { mode: 0o700 });
    if (process.platform !== "win32") fs.chmodSync(file, 0o700);
    noopAskpassPath = file;
  } catch {
    // 落盘失败（只读临时目录）：退回只靠 GIT_TERMINAL_PROMPT=0 + 超时兜底
    noopAskpassPath = null;
  }
  return noopAskpassPath;
}

function networkEnv(): Record<string, string> {
  const env: Record<string, string> = { GIT_TERMINAL_PROMPT: "0" };
  const askpass = noopAskpass();
  if (askpass) {
    env.GIT_ASKPASS = askpass;
    // ssh 的 passphrase 交互也一并哑掉（仅在没有 DISPLAY 的场景生效时才有意义）
    env.SSH_ASKPASS = askpass;
    env.SSH_ASKPASS_REQUIRE = "never";
  }
  return env;
}

/**
 * git 输出 → 错误码归类（§3.2 / §5.2）。
 *
 * ⚠ 必须同时看 stdout：实测 `git pull` 把 `CONFLICT (content): Merge conflict in f.txt`
 * 写在 **stdout**，stderr 里只有 fetch 进度（`From <url> ...`）。只嗅 stderr 会把
 * 「拉取冲突」误判成通用 git-error，前端就拿不到 git-conflict + data.conflicts。
 *
 * 判定顺序按「越具体越先」：认证 → 冲突 → 非快进 → 分叉 → 无上游 → 锁 → 兜底。
 * 认证排最前是因为无凭据时 stderr 往往同时含 "Could not read from remote repository"
 * 之类字样，先判认证能给出更可操作的信息。
 */
export function classifyGitError(stderr: string, exitCode: number, stdout = ""): string {
  const s = stderr + "\n" + stdout;
  if (
    /could not read Username|Authentication failed|Permission denied \(publickey\)|terminal prompts disabled|could not read Password/i.test(
      s,
    )
  ) {
    return ErrorCode.GitAuth;
  }
  if (/CONFLICT \(|Automatic merge failed|fix conflicts|unmerged files|needs merge/i.test(s)) {
    return ErrorCode.GitConflict;
  }
  if (/\[rejected\]|non-fast-forward|failed to push some refs/i.test(s)) {
    return ErrorCode.GitNonFastForward;
  }
  // 实测 --ff-only 分叉：stderr 含 "Not possible to fast-forward, aborting."
  if (/Not possible to fast-forward|Diverging branches can't be fast-forwarded/i.test(s)) {
    return ErrorCode.GitDiverged;
  }
  // 实测：有 remote 但分支无上游 → "has no upstream branch"；
  // 连 remote 都没有 → "No configured push destination"；
  // pull 无跟踪 → "There is no tracking information for the current branch"
  if (
    /has no upstream branch|No configured push destination|no tracking information for the current branch|no such remote/i.test(
      s,
    )
  ) {
    return ErrorCode.GitNoUpstream;
  }
  if (/index\.lock|Unable to create '.*\.lock'|Another git process seems to be running/i.test(s)) {
    return ErrorCode.GitLocked;
  }
  // 注意：不要在这里把 "not a git repository" 映射成 git-not-found。
  // 该码的语义是「无法执行 git」（未安装/不可执行，见 spawn ENOENT）；
  // 「当前目录不是仓库」是正常的空态信号，由 repoRootOf 判空返回 isRepo:false，
  // 映射成 git-not-found 会让调用方把它当致命错误抛出。
  return ErrorCode.GitError;
}

/**
 * git 输出里抽冲突文件。
 * 覆盖三种来源：`CONFLICT (content): Merge conflict in <p>`（stdout/stderr 都可能）、
 * rebase 的 `CONFLICT ... in <p>`，以及 `git status` 风格 `both modified: <p>`。
 * 顺序会去重——同一文件常在多行出现（Auto-merging / CONFLICT / status）。
 */
export function parseConflictPaths(out: string): string[] {
  const seen = new Set<string>();
  for (const line of out.split(/\r?\n/)) {
    const m =
      /Merge conflict in (.+)$/.exec(line) ??
      /CONFLICT \([^)]*\):\s+(?:Deleted merge conflict for|.*?conflict in)\s+(.+)$/.exec(line) ??
      /^\s*both modified:\s+(.+)$/.exec(line);
    if (m?.[1]) seen.add(m[1].trim());
  }
  return [...seen];
}

const GLOBAL_ARGS = ["--no-pager", "-c", "color.ui=false", "-c", "core.quotepath=false"];

/** 取文本尾部若干行（错误文案只给末尾有信息量的部分，避免整段输出灌进 UI） */
function tailLines(text: string, n: number): string {
  const lines = text.split(/\r?\n/).filter((l) => l.trim() !== "");
  return lines.slice(Math.max(0, lines.length - n)).join("\n");
}

/**
 * 跑一条 git。成功 resolve GitResult；失败 reject FsError（code 已归类）。
 * 网络方法在 returnOnError 下不抛错，交由调用方判读 stderr 与 exitCode。
 */
export function runGitFull(cwd: string, args: string[], opts: RunOptions = {}): Promise<GitResult> {
  const timeoutMs = opts.timeoutMs ?? GIT_TIMEOUT_MS;
  const maxBytes = opts.maxBytes ?? DEFAULT_MAX_BYTES;
  const full = ["-C", cwd, ...GLOBAL_ARGS, ...args];
  const env: NodeJS.ProcessEnv = {
    ...process.env,
    // 只读语义：避免 status 顺手写 index
    GIT_OPTIONAL_LOCKS: "0",
  };
  if (opts.network) Object.assign(env, networkEnv());
  if (opts.extraEnv) Object.assign(env, opts.extraEnv);

  return new Promise((resolveP, reject) => {
    // 网络方法禁用可选锁与提示后，stdin 直接 ignore：任何交互尝试都会走向超时
    const child = spawn("git", full, { stdio: ["ignore", "pipe", "pipe"], windowsHide: true, env });
    let stdout = "";
    let stdoutBytes = 0;
    let over = false;
    let stderr = "";
    let settled = false;
    const finish = (fn: () => void) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      fn();
    };
    const timer = setTimeout(() => {
      child.kill();
      finish(() =>
        reject(
          new FsError(
            "git " + (args[0] ?? "") + " 超时（" + timeoutMs + "ms）",
            ErrorCode.GitTimeout,
            undefined,
            { method: opts.method ?? args[0] ?? "git", timeoutMs },
          ),
        ),
      );
    }, timeoutMs);
    child.stdout!.on("data", (chunk: Buffer) => {
      stdoutBytes += chunk.length;
      if (stdoutBytes > maxBytes) {
        over = true;
        return;
      }
      stdout += chunk.toString("utf8");
    });
    child.stderr!.on("data", (chunk: Buffer) => {
      // 只留前 64KB：stderr 用于错误归类与透传文案，不需要无限增长
      if (stderr.length < 64 * 1024) stderr += chunk.toString("utf8");
    });
    child.on("error", (e: NodeJS.ErrnoException) => {
      const notFound = e?.code === "ENOENT";
      finish(() =>
        reject(
          new FsError(
            (notFound ? "无法运行 git（未找到可执行文件）" : "无法运行 git：" + e.message) + "（请确认本机已安装 git）",
            ErrorCode.GitNotFound,
          ),
        ),
      );
    });
    child.on("close", (code) => {
      const exitCode = code ?? -1;
      const truncatedSuffix = over ? "\n… [输出超限截断]" : "";
      finish(() => {
        if (exitCode === 0 || (opts.allowExit1 === true && exitCode === 1)) {
          resolveP({ stdout: stdout + truncatedSuffix, stderr, exitCode });
          return;
        }
        if (opts.returnOnError) {
          resolveP({ stdout: stdout + truncatedSuffix, stderr, exitCode });
          return;
        }
        const trimmed = stderr.trim();
        // message 优先用 stderr 原文（那是 git 的报错），但冲突这类信息在 stdout 时
        // 不能让用户看到空白——回退到 stdout 的尾部若干行。
        const fallback = !trimmed && stdout.trim() ? tailLines(stdout.trim(), 12) : trimmed;
        reject(
          new FsError(
            fallback || "git 退出码 " + String(exitCode),
            classifyGitError(stderr, exitCode, stdout),
            undefined,
            { exitCode, argv0: args[0] ?? "" },
          ),
        );
      });
    });
  });
}

/** 只要 stdout 的便捷包装（多数只读方法用） */
export async function runGit(cwd: string, args: string[], opts: RunOptions = {}): Promise<string> {
  const r = await runGitFull(cwd, args, opts);
  return r.stdout;
}
