// Host git API v0.2。
//
// 每请求直接 spawn 系统 git（字面量命令 + argv 数组，无库无状态）；
// porcelain 机器可读输出（status 用 -z NUL 帧、log 用 \x1f 单元分隔），
// 解析与 locale/配色无关；-c core.quotepath=false 保中文路径原样。
//
// 全部 windowsHide + 超时击杀 + stdout 字节上限；只读语义经 GIT_OPTIONAL_LOCKS=0
// 避免 status 顺手写 index。
//
// 写/网络方法按仓库根串行（git-queue.ts），只读方法不排队（§3.4）。
// 身份纪律：绝不读写 user.name/user.email（不生成任何 git config 调用）——
// 提交用用户既有身份，未配置时把 git 的指引原文透给客户端。
import { access } from "node:fs/promises";
import path from "node:path";
import { ErrorCode } from "../shared/protocol";
import { isAbortableOp } from "../shared/protocol";
import type {
  BranchValue,
  CommitDiffValue,
  CommitFile,
  CommitFileStatus,
  CommitFilesValue,
  FetchValue,
  InitValue,
  LogEntry,
  LogValue,
  OpAbortValue,
  OperationKind,
  PullOutcome,
  PullStrategy,
  PullValue,
  PushValue,
  StatusEntry,
  StatusValue,
  UpstreamInfo,
} from "../shared/protocol";
import {
  guardRefName,
  guardRepoPath,
  guardRepoPaths,
  guardRev,
  parseNameStatus,
  parseNumstat,
  parseStatusZ,
} from "../shared/git-parse";
import { FsError } from "./fs-error";
import {
  EMPTY_TREE,
  GIT_TIMEOUT_MS,
  NETWORK_TIMEOUT_MS,
  REPO_PROBE_TIMEOUT_MS,
  classifyGitError,
  parseConflictPaths,
  runGit,
  runGitFull,
} from "./git-run";
import { withRepoLock } from "./git-queue";
import { sessionCwdOf } from "./session-cwd";

// ── 预算 ──
const STATUS_LIMIT = 2_000; // 大仓库 2000 条截断
const LOG_PAGE = 30; // 30 条懒分页
const DIFF_MAX_BYTES = 512 * 1024; // 单文件 patch 字节上限
const COMMIT_MSG_MAX = 4_000;

// ── porcelain 解析（实现在 shared/git-parse.ts，此处转出以保持对外导出面）──
export { parseStatusZ, parseNumstat, parseNameStatus, guardRepoPath, guardRepoPaths, guardRefName, guardRev };
export type { ParsedStatusEntry, ParsedNumstatEntry, ParsedNameStatusEntry } from "../shared/git-parse";

/** `git log --pretty=format:%h%x1f%s%x1f%an%x1f%ai%x1f%H%x1f%D` → 条目 */
export function parseLogLines(out: string): LogEntry[] {
  const rows: LogEntry[] = [];
  for (const line of out.split("\n")) {
    if (line === "") continue;
    const [hash, subject, author, date, hashFull, refs] = line.split("\x1f");
    if (hash === undefined || subject === undefined) continue;
    rows.push({ hash, subject, author: author ?? "", date: date ?? "", hashFull: hashFull ?? hash, refs: refs ?? "" });
  }
  return rows;
}

// ── 仓库定位 ──

/** 会话 cwd（四级回退，见 session-cwd.ts） */
async function cwdOf(ctx: any, payload: any): Promise<string> {
  const sessionId = typeof payload?.sessionId === "string" && payload.sessionId ? payload.sessionId : undefined;
  const cwdHint = typeof payload?.cwd === "string" ? payload.cwd : undefined;
  return sessionCwdOf(ctx, sessionId, cwdHint);
}

/** 会话 cwd 所在仓库的顶层；非 git 目录返回 null（客户端空态），git 缺失/超时照抛 */
async function repoRootOf(ctx: any, payload: any): Promise<string | null> {
  const cwd = await cwdOf(ctx, payload);
  try {
    const out = await runGit(cwd, ["rev-parse", "--show-toplevel"], { timeoutMs: REPO_PROBE_TIMEOUT_MS });
    return out.trim() || null;
  } catch (e: any) {
    // git 不可执行/超时照抛；「not a git repository」→ 非仓库空态
    if (e instanceof FsError && e.wireCode !== ErrorCode.GitError) throw e;
    const msg = String(e?.message ?? e);
    if (msg.includes("无法运行 git") || msg.includes("超时")) throw e;
    return null;
  }
}

/** 需要仓库的方法：非仓库即 bad-request（客户端不该在这时发起写操作） */
async function requireRoot(ctx: any, payload: any, method: string): Promise<string> {
  const root = await repoRootOf(ctx, payload);
  if (root === null) {
    throw new FsError("当前会话不是 Git 仓库（" + method + "）", ErrorCode.BadRequest, undefined, { field: "cwd" });
  }
  return root;
}

/** 写/网络方法统一入口：定根 + 同根串行（§3.4） */
function writeScope<T>(ctx: any, payload: any, method: string, fn: (root: string) => Promise<T>): Promise<T> {
  return requireRoot(ctx, payload, method).then((root) => withRepoLock(root, () => fn(root)));
}

// ── 仓库状态探测 ──

type RepoInfo = {
  branch: string;
  detached: boolean;
  unborn: boolean;
};

/**
 * 分支名与 unborn 判定。
 * 用 symbolic-ref 而非 rev-parse --abbrev-ref：unborn 仓库里后者直接失败，
 * 而空仓库恰恰要能显示分支名。分离头时 symbolic-ref 失败 → rev-parse 给 "HEAD"。
 */
async function repoInfoOf(root: string): Promise<RepoInfo> {
  const [sym, head] = await Promise.all([
    runGit(root, ["symbolic-ref", "--short", "-q", "HEAD"]).catch(() => null),
    runGit(root, ["rev-parse", "--verify", "-q", "HEAD"]).catch(() => null),
  ]);
  const unborn = head === null || head.trim() === "";
  if (sym !== null && sym.trim() !== "") {
    return { branch: sym.trim(), detached: false, unborn };
  }
  return { branch: "HEAD", detached: true, unborn };
}

/** 上游名；无上游 → null */
async function upstreamNameOf(root: string): Promise<string | null> {
  try {
    const out = await runGit(root, ["rev-parse", "--abbrev-ref", "--symbolic-full-name", "@{upstream}"]);
    const name = out.trim();
    return name === "" ? null : name;
  } catch {
    return null;
  }
}

/**
 * ahead/behind 计数。
 * `rev-list --left-right --count <up>...HEAD` 输出「左=上游=behind \t 右=HEAD=ahead」。
 * 不用 %(upstream:track) 的英文文案解析（文案耦合，§4.1）。
 */
async function countsOf(root: string, upstream: string): Promise<{ ahead: number; behind: number }> {
  try {
    const out = await runGit(root, ["rev-list", "--left-right", "--count", upstream + "...HEAD"]);
    const [left, right] = out.trim().split(/\s+/);
    return {
      behind: Math.max(0, Number.parseInt(left ?? "0", 10) || 0),
      ahead: Math.max(0, Number.parseInt(right ?? "0", 10) || 0),
    };
  } catch {
    return { ahead: 0, behind: 0 };
  }
}

async function upstreamInfoOf(root: string): Promise<UpstreamInfo | null> {
  const name = await upstreamNameOf(root);
  if (name === null) return null;
  const { ahead, behind } = await countsOf(root, name);
  return { name, ahead, behind };
}

/**
 * 在途操作探测（仅冲突时调用，常态零额外开销）。
 * 用 --absolute-git-dir 而非 --git-dir：后者在子目录会话里返回相对路径，拼错位置。
 */
async function operationOf(root: string): Promise<OperationKind | null> {
  let gitDir: string;
  try {
    const out = await runGit(root, ["rev-parse", "--absolute-git-dir"], { timeoutMs: REPO_PROBE_TIMEOUT_MS });
    gitDir = out.trim();
  } catch {
    return null;
  }
  if (!gitDir) return null;
  const exists = (name: string) =>
    access(path.join(gitDir, name)).then(
      () => true,
      () => false,
    );
  // rebase 优先：rebase 期间可能出现 MERGE_HEAD，先判 rebase 才不会误报 merge
  if ((await exists("rebase-merge")) || (await exists("rebase-apply"))) return "rebase";
  if (await exists("MERGE_HEAD")) return "merge";
  if (await exists("CHERRY_PICK_HEAD")) return "cherry-pick";
  if (await exists("REVERT_HEAD")) return "revert";
  return null;
}

/** 冲突路径集合（stage 的 allowConflict 判定用） */
async function conflictedPaths(root: string): Promise<Set<string>> {
  const raw = await runGit(root, ["status", "--porcelain=v1", "-z", "--untracked-files=no"]);
  const set = new Set<string>();
  for (const e of parseStatusZ(raw)) if (e.conflict) set.add(e.path);
  return set;
}

// ── 方法表 ──

type GitMethodHandler = (ctx: any, payload: any) => Promise<unknown>;

export const GIT_METHODS: Record<string, GitMethodHandler> = {
  /** §4.1 —— 仓库状态：分支/上游/在途操作/冲突标记/重命名原路径 */
  "git.status": async (ctx, payload): Promise<StatusValue | { isRepo: false }> => {
    const root = await repoRootOf(ctx, payload);
    if (root === null) return { isRepo: false };
    const [info, raw] = await Promise.all([
      repoInfoOf(root),
      runGit(root, ["status", "--porcelain=v1", "-z", "--untracked-files=all"]),
    ]);
    const parsed = parseStatusZ(raw);
    const truncated = parsed.length > STATUS_LIMIT;
    const kept = truncated ? parsed.slice(0, STATUS_LIMIT) : parsed;
    const entries: StatusEntry[] = kept.map((e) => ({
      path: e.path,
      xy: e.xy,
      conflict: e.conflict,
      origPath: e.origPath,
    }));
    const hasConflict = entries.some((e) => e.conflict);
    const [upstream, operation] = await Promise.all([
      upstreamInfoOf(root),
      hasConflict ? operationOf(root) : Promise.resolve(null),
    ]);
    return {
      isRepo: true,
      root,
      branch: info.branch,
      detached: info.detached,
      unborn: info.unborn,
      upstream,
      operation,
      entries,
      truncated,
    };
  },

  /** §4.7 数据源 —— 单文件 patch；冲突文件由 git 原生吐 combined diff（@@@ 段） */
  "git.diff": async (ctx, payload) => {
    // 只读方法保留旧的「非仓库 → { isRepo:false }」约定（前端已有该分支，§R12 只增不改）
    const root = await repoRootOf(ctx, payload);
    if (root === null) return { isRepo: false };
    const filePath = guardRepoPath(payload?.path, "path");
    const staged = payload?.staged === true;
    const untracked = payload?.untracked === true;
    if (untracked) {
      // 未跟踪文件 HEAD 侧不存在：与 /dev/null 比对合成全 + patch；exit 1 = 有差异
      const patch = await runGit(
        root,
        ["diff", "--no-ext-diff", "--no-color", "--no-index", "-U3", "--", "/dev/null", filePath],
        { allowExit1: true, maxBytes: DIFF_MAX_BYTES },
      );
      return { patch };
    }
    const args = ["diff", "--no-ext-diff", "--no-color", "-U3"];
    if (staged) args.push("--cached");
    args.push("--", filePath);
    const patch = await runGit(root, args, { allowExit1: true, maxBytes: DIFF_MAX_BYTES });
    return { patch };
  },

  /** §4.5 —— 默认拒绝冲突路径，「全部暂存」不得把 <<<<<<< 塞进 index */
  "git.stage": async (ctx, payload) => {
    const paths = guardRepoPaths(payload?.paths, "paths");
    const allowConflict = payload?.allowConflict === true;
    return writeScope(ctx, payload, "git.stage", async (root) => {
      if (!allowConflict) {
        const conflicts = await conflictedPaths(root);
        const hit = paths.filter((p) => conflicts.has(p));
        if (hit.length > 0) {
          throw new FsError("存在冲突文件，需显式标记为已解决后才能暂存", ErrorCode.BadRequest, undefined, {
            conflicts: hit,
          });
        }
      }
      await runGit(root, ["add", "-A", "--", ...paths]);
      return { ok: true };
    });
  },

  /**
   * 取消暂存。
   * 不能只用 `reset HEAD`：unborn 仓库（还没首次提交）没有 HEAD，必然失败，
   * 而空仓库恰恰最需要「暂存→反悔」。改用 restore --staged，失败回退
   * `rm -r --cached`（后者对 unborn 有效，不改工作区）。
   */
  "git.unstage": async (ctx, payload) => {
    const paths = guardRepoPaths(payload?.paths, "paths");
    return writeScope(ctx, payload, "git.unstage", async (root) => {
      try {
        await runGit(root, ["restore", "--staged", "--", ...paths], { timeoutMs: GIT_TIMEOUT_MS });
      } catch (first) {
        try {
          await runGit(root, ["rm", "-r", "--cached", "-q", "--", ...paths]);
        } catch {
          throw first;
        }
      }
      return { ok: true };
    });
  },

  "git.commit": async (ctx, payload) => {
    const message = payload?.message;
    if (typeof message !== "string" || message.trim() === "") {
      throw new FsError("missing field: message", ErrorCode.BadRequest, undefined, { field: "message" });
    }
    if (message.length > COMMIT_MSG_MAX) {
      throw new FsError("提交信息过长（>" + COMMIT_MSG_MAX + "）", ErrorCode.BadRequest, undefined, { field: "message" });
    }
    return writeScope(ctx, payload, "git.commit", async (root) => {
      // 身份纪律：不传 -c user.*、不碰 config；未配置身份时 git 自行报错，stderr 原文透出
      const out = await runGit(root, ["commit", "-m", message]);
      return { ok: true, message: out.trim() };
    });
  },

  /** §4.3 —— 本地分支 + 远端列表（P1 无上游时给用户选远端用） */
  "git.branch": async (ctx, payload): Promise<BranchValue | { isRepo: false }> => {
    const root = await repoRootOf(ctx, payload);
    if (root === null) return { isRepo: false };
    const [info, raw, remoteRaw] = await Promise.all([
      repoInfoOf(root),
      runGit(root, ["for-each-ref", "--format=%(refname:short)", "refs/heads"]),
      runGit(root, ["remote"]).catch(() => ""),
    ]);
    const names = raw.split("\n").filter((l) => l !== "");
    const remotes = remoteRaw.split("\n").map((l) => l.trim()).filter((l) => l !== "");
    return {
      current: info.branch,
      names: info.detached || names.includes(info.branch) ? names : [info.branch, ...names],
      remotes,
    };
  },

  /** §4.9 —— unborn 仓库返回空列表而不是抛错 */
  "git.log": async (ctx, payload): Promise<LogValue | { isRepo: false }> => {
    const root = await repoRootOf(ctx, payload);
    if (root === null) return { isRepo: false };
    const info = await repoInfoOf(root);
    if (info.unborn) return { entries: [], page: LOG_PAGE, unborn: true };
    const skip = Math.max(0, Math.floor(Number(payload?.skip ?? 0)) || 0);
    const raw = await runGit(root, [
      "log",
      "-n",
      String(LOG_PAGE),
      "--skip",
      String(skip),
      "--decorate=short",
      "--pretty=format:%h%x1f%s%x1f%an%x1f%ai%x1f%H%x1f%D",
    ]);
    return { entries: parseLogLines(raw), page: LOG_PAGE, unborn: false };
  },

  "git.discard": async (ctx, payload) => {
    const paths = guardRepoPaths(payload?.paths, "paths");
    const untracked = payload?.untracked === true;
    return writeScope(ctx, payload, "git.discard", async (root) => {
      if (untracked) {
        // 未跟踪 = 客户端确认后的删除（clean 只对显式列出的路径，绝不裸跑）
        await runGit(root, ["clean", "-q", "-f", "--", ...paths]);
      } else {
        // 已跟踪：worktree 恢复到 HEAD（index 不动——已暂存部分交给 unstage）
        await runGit(root, ["checkout", "-q", "HEAD", "--", ...paths]);
      }
      return { ok: true };
    });
  },

  /** §4.2 —— 切分支 / 建分支（只从 HEAD 建） */
  "git.checkout": async (ctx, payload) => {
    const branch = guardRefName(payload?.branch, "branch");
    const create = payload?.create === true;
    return writeScope(ctx, payload, "git.checkout", async (root) => {
      const args = create ? ["switch", "-c", branch] : ["switch", branch];
      await runGit(root, args);
      return { branch };
    });
  },

  /** §4.4 —— 初始化仓库；不带 -b，尊重用户 init.defaultBranch 配置 */
  "git.init": async (ctx, payload): Promise<InitValue> => {
    const cwd = await cwdOf(ctx, payload);
    // 已是仓库（含 cwd 落在父仓库内）：按方案返回 git-error，不做「嵌套建仓」。
    // 客户端只会在 isRepo:false 的空态显示入口，这里再挡一层防止误调。
    const existing = await repoRootOf(ctx, payload);
    if (existing !== null) {
      throw new FsError("当前目录已经是 Git 仓库：" + existing, ErrorCode.GitError, undefined, { root: existing });
    }
    // init 也是写操作：按 cwd 排队（此时还没有仓库根可用）。§3.4 要求写方法同根串行，
    // 用 cwd 作队列键，避免同一目录上「初始化」与紧随其后的 status/stage 交错。
    return withRepoLock(cwd, async () => {
      await runGit(cwd, ["init"], { timeoutMs: GIT_TIMEOUT_MS });
      const root = await repoRootOf(ctx, payload);
      if (root === null) {
        throw new FsError("git init 后仍未识别为仓库", ErrorCode.GitError, undefined, { argv0: "init" });
      }
      const info = await repoInfoOf(root);
      return { root, branch: info.branch };
    });
  },

  /** §4.6 —— 提交改动的文件列表（单一路径，避开 git show 对合并提交的差异） */
  "git.commitFiles": async (ctx, payload): Promise<CommitFilesValue> => {
    const root = await requireRoot(ctx, payload, "git.commitFiles");
    const commit = guardRev(payload?.commit ?? "HEAD", "commit");
    const sha = await resolveCommit(root, commit);
    const base = await parentOf(root, sha);
    const [nameRaw, numRaw, mergeFlag] = await Promise.all([
      runGit(root, ["diff", "--name-status", "-z", base, sha], { allowExit1: true }),
      runGit(root, ["diff", "--numstat", "-z", base, sha], { allowExit1: true }),
      runGit(root, ["rev-list", "--parents", "-n", "1", sha]).then((s) => s.trim().split(/\s+/).length > 2),
    ]);
    const stats = new Map<string, { additions: number | null; deletions: number | null }>();
    for (const n of parseNumstat(numRaw)) {
      // numstat 与 name-status 的 key 都用新路径；重命名时两侧一致
      stats.set(n.path, { additions: n.additions, deletions: n.deletions });
    }
    const files: CommitFile[] = parseNameStatus(nameRaw).map((n) => {
      const stat = stats.get(n.path);
      return {
        path: n.path,
        origPath: n.origPath,
        status: (["A", "M", "D", "R", "C", "T"].includes(n.status) ? n.status : "M") as CommitFileStatus,
        additions: stat ? stat.additions : null,
        deletions: stat ? stat.deletions : null,
      };
    });
    return { merge: mergeFlag, base, files };
  },

  /** §4.6 —— 提交的 patch（可按路径过滤） */
  "git.commitDiff": async (ctx, payload): Promise<CommitDiffValue> => {
    const root = await requireRoot(ctx, payload, "git.commitDiff");
    const commit = guardRev(payload?.commit ?? "HEAD", "commit");
    const sha = await resolveCommit(root, commit);
    const base = await parentOf(root, sha);
    const args = ["diff", "--no-ext-diff", "--no-color", "-U3", base, sha];
    if (payload?.path !== undefined) args.push("--", guardRepoPath(payload.path, "path"));
    const patch = await runGit(root, args, { allowExit1: true, maxBytes: DIFF_MAX_BYTES });
    return { base, patch };
  },

  // ── P1 同步（§5）──

  /**
   * 拉取远端引用，不改工作区。
   * 成功后顺带重算 upstream，前端一次拿到新计数（省一次 status 往返）。
   */
  "git.fetch": async (ctx, payload): Promise<FetchValue> => {
    const remote = payload?.remote === undefined ? undefined : guardRefName(payload.remote, "remote");
    const prune = payload?.prune === true;
    return writeScope(ctx, payload, "git.fetch", async (root) => {
      const args = ["fetch"];
      // --prune 放在远端名之前：远端名之后的位置要留给 refspec
      if (prune) args.push("--prune");
      if (remote !== undefined) args.push(remote);
      const r = await runGitFull(root, args, {
        timeoutMs: NETWORK_TIMEOUT_MS,
        network: true,
        method: "git.fetch",
        returnOnError: true,
      });
      if (r.exitCode !== 0) {
        throw await networkFailureOf(root, "git.fetch", r, r.stdout + "\n" + r.stderr);
      }
      return {
        message: summarizeNetworkOutput(r.stdout, r.stderr) || "已获取远端更新",
        upstream: await upstreamInfoOf(root),
      };
    });
  },

  /**
   * 拉取并集成。
   * 默认 --ff-only：分叉时报 git-diverged 让用户自己选 merge/rebase，不替他做决定。
   * 产生冲突不是「失败」而是「状态」——返回 git-conflict + data.conflicts，
   * 前端据此进冲突流程并显示 opAbort 入口（§5.1）。
   */
  "git.pull": async (ctx, payload): Promise<PullValue> => {
    const strategy: PullStrategy =
      payload?.strategy === "merge" || payload?.strategy === "rebase" ? payload.strategy : "ff-only";
    const remote = payload?.remote === undefined ? undefined : guardRefName(payload.remote, "remote");
    return writeScope(ctx, payload, "git.pull", async (root) => {
      const before = await headSha(root);
      const args = ["pull"];
      if (strategy === "ff-only") args.push("--ff-only");
      else if (strategy === "merge") args.push("--no-rebase", "--no-edit");
      else args.push("--rebase");
      if (remote !== undefined) args.push(remote);

      const r = await runGitFull(root, args, {
        timeoutMs: NETWORK_TIMEOUT_MS,
        network: true,
        method: "git.pull",
        // 必须自己接住非零退出：冲突/分叉/非快进都要带结构化 data 抛出去，
        // 让 git-run 先抛会把 data 丢掉（它不知道业务语义）。
        returnOnError: true,
      });
      const combined = r.stdout + "\n" + r.stderr;
      if (r.exitCode !== 0) {
        throw await networkFailureOf(root, "git.pull", r, combined);
      }
      // 冲突也常常退出 0（rebase 无变更时），统一再查一次未合并文件
      const conflicts = await unmergedPaths(root);
      if (conflicts.length > 0) {
        throw new FsError("拉取产生冲突，请解决后提交，或中止在途操作", ErrorCode.GitConflict, undefined, {
          conflicts,
        });
      }
      const after = await headSha(root);
      const outcome = await pullOutcomeOf(root, before, after, r.stdout, strategy);
      return {
        status: outcome,
        message: summarizeNetworkOutput(r.stdout, r.stderr) || pullMessageOf(outcome),
        upstream: await upstreamInfoOf(root),
      };
    });
  },

  /**
   * 推送。
   * 无上游：从 git remote 取，恰好 1 个就自动用之并加 -u；0 或 ≥2 个 → git-no-upstream
   * + data.remotes 让用户选，不做猜测。绝不传 --force / --force-with-lease（§5.1）。
   */
  "git.push": async (ctx, payload): Promise<PushValue> => {
    const remoteArg = payload?.remote === undefined ? undefined : guardRefName(payload.remote, "remote");
    const branchArg = payload?.branch === undefined ? undefined : guardRefName(payload.branch, "branch");
    const setUpstream = payload?.setUpstream === true;
    return writeScope(ctx, payload, "git.push", async (root) => {
      const info = await repoInfoOf(root);
      if (info.unborn) {
        throw new FsError("还没有提交可推送", ErrorCode.BadRequest, undefined, { field: "commit" });
      }
      if (info.detached && branchArg === undefined) {
        throw new FsError("当前处于分离头状态，请指定要推送的分支名", ErrorCode.BadRequest, undefined, {
          field: "branch",
        });
      }
      const branch = branchArg ?? info.branch;
      const remotes = (await runGit(root, ["remote"])).split("\n").map((s) => s.trim()).filter(Boolean);

      let remote = remoteArg;
      let needUpstream = setUpstream;
      if (remote === undefined) {
        // 已有上游就沿用（不猜远端）；否则按「恰好一个远端」自动选
        const tracked = await upstreamVerbOf(root);
        if (tracked !== null) {
          remote = tracked.remote;
        } else if (remotes.length === 1) {
          remote = remotes[0];
          needUpstream = true;
        } else {
          throw new FsError(
            remotes.length === 0
              ? "该仓库没有配置远端，请先添加 remote"
              : "存在多个远端，请选择要推送到哪个",
            ErrorCode.GitNoUpstream,
            undefined,
            { remotes },
          );
        }
      }

      const args = ["push"];
      if (needUpstream) args.push("-u");
      args.push(remote, "HEAD:refs/heads/" + branch);
      const r = await runGitFull(root, args, {
        timeoutMs: NETWORK_TIMEOUT_MS,
        network: true,
        method: "git.push",
        // 同 pull：非快进要带 data.branch，不能让它先在 git-run 里抛掉
        returnOnError: true,
      });
      const combined = r.stdout + "\n" + r.stderr;
      if (r.exitCode !== 0) {
        throw await networkFailureOf(root, "git.push", r, combined, { branch });
      }
      return {
        message: summarizeNetworkOutput(r.stdout, r.stderr) || "已推送",
        remote,
        branch,
      };
    });
  },

  /** §5.1 —— 中止在途操作；冲突后用户唯一的解困入口 */
  "git.opAbort": async (ctx, payload): Promise<OpAbortValue> => {
    const op = payload?.op;
    if (!isAbortableOp(op)) {
      throw new FsError("非法操作类型（只接受 merge/rebase/cherry-pick/revert）", ErrorCode.BadRequest, undefined, {
        field: "op",
      });
    }
    return writeScope(ctx, payload, "git.opAbort", async (root) => {
      // 白名单保证 op 只能是那四个字面量，不会被拼成 flag
      await runGit(root, [op, "--abort"]);
      return { ok: true as const };
    });
  },
};

// ── P1 辅助 ──

async function headSha(root: string): Promise<string | null> {
  try {
    const out = await runGit(root, ["rev-parse", "--verify", "-q", "HEAD"]);
    const sha = out.trim();
    return sha === "" ? null : sha;
  } catch {
    return null;
  }
}

/** 未合并（冲突）路径；`diff --name-only --diff-filter=U` 是 git 官方的冲突清单 */
async function unmergedPaths(root: string): Promise<string[]> {
  try {
    const out = await runGit(root, ["diff", "--name-only", "--diff-filter=U", "-z"], { allowExit1: true });
    return out.split("\0").filter((p) => p !== "");
  } catch {
    return [];
  }
}

/**
 * 把网络方法（fetch/pull/push）的失败翻译成细分错误码。
 * 归类看 stdout+stderr（实测 pull 的 CONFLICT 在 stdout），
 * 冲突/分叉/非快进/无上游都带结构化 data。
 */
async function networkFailureOf(
  root: string,
  method: string,
  r: { stdout: string; stderr: string; exitCode: number },
  combined: string,
  extra?: Record<string, unknown>,
): Promise<FsError> {
  const code = classifyGitError(r.stderr, r.exitCode, r.stdout);
  const message = summarizeNetworkOutput(r.stdout, r.stderr) || "git " + method + " 失败（退出码 " + r.exitCode + "）";

  if (code === ErrorCode.GitConflict) {
    // 优先用未合并清单（权威），再退回从输出里抽
    const fromStatus = await unmergedPaths(root);
    const conflicts = fromStatus.length > 0 ? fromStatus : parseConflictPaths(combined);
    return new FsError(message, ErrorCode.GitConflict, undefined, { conflicts, ...extra });
  }
  if (code === ErrorCode.GitDiverged) {
    const upstream = await upstreamInfoOf(root);
    return new FsError(message, ErrorCode.GitDiverged, undefined, {
      ahead: upstream?.ahead ?? 0,
      behind: upstream?.behind ?? 0,
      ...extra,
    });
  }
  if (code === ErrorCode.GitNonFastForward) {
    const info = await repoInfoOf(root).catch(() => null);
    return new FsError(message, ErrorCode.GitNonFastForward, undefined, {
      branch: (extra?.branch as string | undefined) ?? info?.branch ?? "HEAD",
      ...extra,
    });
  }
  return new FsError(message, code, undefined, { exitCode: r.exitCode, argv0: method, ...extra });
}

/** 上游的远端名/分支名（来自 @{upstream} 的全名，如 origin/main） */
async function upstreamVerbOf(root: string): Promise<{ remote: string; branch: string } | null> {
  const name = await upstreamNameOf(root);
  if (name === null) return null;
  const slash = name.indexOf("/");
  if (slash <= 0) return null;
  return { remote: name.slice(0, slash), branch: name.slice(slash + 1) };
}

/**
 * pull 的结果分类。
 * 判定依据是 HEAD 是否变化 + 是否新建了提交 / 是否走过 rebase，而不是解析英文文案：
 *   HEAD 未变 → up-to-date；HEAD 变且 before 是 after 的祖先 → fast-forward；
 *   strategy=rebase → rebased；否则 → merged。
 */
async function pullOutcomeOf(
  root: string,
  before: string | null,
  after: string | null,
  stdout: string,
  strategy: PullStrategy,
): Promise<PullOutcome> {
  if (before !== null && after !== null && before === after) return "up-to-date";
  if (/Already up to date/i.test(stdout)) return "up-to-date";
  if (strategy === "rebase") return "rebased";
  if (before !== null && after !== null) {
    // 快进：before 是 after 的祖先，且远端没有产生新 merge 提交
    try {
      await runGit(root, ["merge-base", "--is-ancestor", before, after]);
      const parents = (await runGit(root, ["rev-list", "--parents", "-n", "1", after])).trim().split(/\s+/);
      if (parents.length === 2) return "fast-forward";
    } catch {
      /* 非祖先关系 → 走下面的 merged */
    }
  }
  return "merged";
}

function pullMessageOf(outcome: PullOutcome): string {
  switch (outcome) {
    case "up-to-date":
      return "已是最新";
    case "fast-forward":
      return "已快进到远端最新";
    case "rebased":
      return "已变基到远端最新";
    case "merged":
      return "已合并远端更改";
  }
}

/**
 * 网络命令输出的浓缩：只留对用户有信息量的行。
 * git 的 fetch/pull/push 会把远端 URL、进度、hint 混在一起；全量透传在面板里
 * 既占空间又吓人，但把关键结果（`main -> main`、`* [new branch]`）丢掉又没反馈。
 */
export function summarizeNetworkOutput(stdout: string, stderr: string): string {
  const lines = (stdout + "\n" + stderr)
    .split(/\r?\n/)
    .map((l) => l.trim())
    // 丢弃：进度统计（`From <url>` 后的 URL 行、`Receiving objects: 100%`）
    .filter((l) => l !== "")
    .filter((l) => !/^From\s+\S+/.test(l))
    .filter((l) => !/^(Receiving|Resolving|Counting|Compressing|Writing|Enumerating)\s/.test(l))
    // 丢弃 hint: 引导（已由我们的错误码文案解释，且多为英文长段落）
    .filter((l) => !/^hint:/.test(l))
    // 丢弃「To <url>」里的本地路径噪音
    .filter((l) => !/^To\s+\S+/.test(l));
  // 冲突行必须保留——它是用户唯一能看到「哪个文件冲突」的地方
  const keep = lines.slice(0, 8);
  return keep.join("\n");
}

/** 提交引用 → 全哈希；未知提交 → not-found（不把 stderr 抛给用户） */
async function resolveCommit(root: string, rev: string): Promise<string> {
  try {
    const out = await runGit(root, ["rev-parse", "--verify", "--end-of-options", rev + "^{commit}"]);
    const sha = out.trim();
    if (!/^[0-9a-f]{40,64}$/i.test(sha)) throw new Error("bad sha");
    return sha;
  } catch {
    throw new FsError("找不到该提交：" + rev, ErrorCode.NotFound, undefined, { commit: rev });
  }
}

/** 父提交；根提交 → 空树常量（§4.6） */
async function parentOf(root: string, sha: string): Promise<string> {
  try {
    const out = await runGit(root, ["rev-parse", "--verify", "-q", sha + "^"]);
    const parent = out.trim();
    return /^[0-9a-f]{40,64}$/i.test(parent) ? parent : EMPTY_TREE;
  } catch {
    return EMPTY_TREE;
  }
}
