// git 输出解析与入参守卫 —— 纯函数、零 IO、零 host 依赖。
// 放在 shared/ 是为了：host 与 client 能用同一份解析（client 单测不需起进程），
// 且这些函数可被 node --test 直接导入（见 tests/）。
//
// 两种机器可读格式（都已实测，见 docs/TECH-PLAN-v0.2.md §4.1/§4.6）：
//   status --porcelain=v1 -z：`XY path\0`；rename/copy 的原路径是紧随其后的独立 NUL 帧
//   diff --numstat -z        ：`add\tdel\tpath\0`；rename/copy 为 `add\tdel\t\0old\0new\0`
//   diff --name-status -z    ：`STATUS\0path\0`；rename/copy 为 `R071\0old\0new\0`
// 注意两者的 old/new 顺序不同（numstat 是 old→new，与 name-status 一致；但 status
// 的 -z 帧里是 new 在前），这里逐格式分别处理，不做统一猜谜。
import { ErrorCode } from "./protocol";
import type { ErrorData } from "./protocol";

/** 入参非法：携带信封 code（默认 bad-request），由 host 分发层映射 HTTP status */
export class GitInputError extends Error {
  constructor(
    message: string,
    public readonly code: string = ErrorCode.BadRequest,
    public readonly data?: ErrorData,
  ) {
    super(message);
    this.name = "GitInputError";
  }

  /** 与 FsError 同形的别名：分发层与调用方只需认一个字段 */
  get wireCode(): string {
    return this.code;
  }
}

function badRequest(message: string, data?: ErrorData): GitInputError {
  return new GitInputError(message, ErrorCode.BadRequest, data);
}

// ── status --porcelain=v1 -z ──

/** 冲突状态对（porcelain v1 的 unmerged 集合） */
const CONFLICT_XY = new Set(["UU", "AA", "DD", "AU", "UA", "DU", "UD"]);

export function isConflictXY(xy: string): boolean {
  return CONFLICT_XY.has(xy);
}

export type ParsedStatusEntry = {
  path: string;
  xy: string;
  conflict: boolean;
  origPath: string | null;
};

/** `git status --porcelain=v1 -z` → 条目；保留 rename/copy 原路径与冲突标记 */
export function parseStatusZ(out: string): ParsedStatusEntry[] {
  const tokens = out.split("\0");
  const entries: ParsedStatusEntry[] = [];
  let i = 0;
  while (i < tokens.length) {
    const token = tokens[i]!;
    i += 1;
    if (token === "") continue;
    // 末尾可能是 EOF 前最后一个 NUL 造成的空帧；不足 3 字符的帧无法解释，跳过
    if (token.length < 3) continue;
    const xy = token.slice(0, 2);
    const path = token.slice(3);
    let origPath: string | null = null;
    // R/C 的原路径占紧随其后的独立 NUL 帧。
    // 判定依据用 Y 位（工作区）与 X 位（index）任一为 R/C：porcelain v1 里
    // 'R ' 与 'RM' 都可能出现，旧实现只看 xy[0] 会漏 RM/RD。
    if (xy[0] === "R" || xy[0] === "C" || xy[1] === "R" || xy[1] === "C") {
      const origin = tokens[i];
      if (origin !== undefined && origin !== "") {
        origPath = origin;
        i += 1;
      }
    }
    entries.push({ path, xy, conflict: isConflictXY(xy), origPath });
  }
  return entries;
}

// ── diff --numstat -z ──

export type ParsedNumstatEntry = {
  path: string;
  origPath: string | null;
  /** 二进制文件为 null（numstat 输出 '-'） */
  additions: number | null;
  deletions: number | null;
};

/** `git diff --numstat -z` → 条目；二进制给 null，不用 0 冒充 */
export function parseNumstat(out: string): ParsedNumstatEntry[] {
  const tokens = out.split("\0");
  const rows: ParsedNumstatEntry[] = [];
  let i = 0;
  while (i < tokens.length) {
    const token = tokens[i]!;
    i += 1;
    if (token === "") continue;
    const firstTab = token.indexOf("\t");
    const secondTab = firstTab === -1 ? -1 : token.indexOf("\t", firstTab + 1);
    if (firstTab === -1 || secondTab === -1) continue;
    const addRaw = token.slice(0, firstTab);
    const delRaw = token.slice(firstTab + 1, secondTab);
    const pathRaw = token.slice(secondTab + 1);
    const additions = addRaw === "-" ? null : Number.parseInt(addRaw, 10);
    const deletions = delRaw === "-" ? null : Number.parseInt(delRaw, 10);
    const safeAdd = Number.isFinite(additions as number) ? additions : null;
    const safeDel = Number.isFinite(deletions as number) ? deletions : null;
    if (pathRaw === "") {
      // rename/copy：帧内无路径，老路径与新路径各占后续一帧
      const origPath = tokens[i];
      const path = tokens[i + 1];
      if (origPath !== undefined && origPath !== "" && path !== undefined && path !== "") {
        rows.push({ path, origPath, additions: safeAdd, deletions: safeDel });
        i += 2;
      }
      continue;
    }
    rows.push({ path: pathRaw, origPath: null, additions: safeAdd, deletions: safeDel });
  }
  return rows;
}

// ── diff --name-status -z ──

export type ParsedNameStatusEntry = {
  path: string;
  origPath: string | null;
  /** 单字母状态：A/M/D/R/C/T（R071 这类带相似度分数的只取首字母） */
  status: string;
};

/** `git diff --name-status -z` → 条目 */
export function parseNameStatus(out: string): ParsedNameStatusEntry[] {
  const tokens = out.split("\0");
  const rows: ParsedNameStatusEntry[] = [];
  let i = 0;
  while (i < tokens.length) {
    const token = tokens[i]!;
    i += 1;
    if (token === "") continue;
    const status = token.slice(0, 1);
    if (status === "R" || status === "C") {
      const origPath = tokens[i];
      const path = tokens[i + 1];
      if (origPath !== undefined && path !== undefined && path !== "") {
        rows.push({ path, origPath, status });
        i += 2;
      }
      continue;
    }
    // 普通条目：状态帧后紧跟路径帧（-z 下不共帧）
    const path = tokens[i];
    if (path === undefined) break;
    if (path !== "") rows.push({ path, origPath: null, status });
    i += 1;
  }
  return rows;
}

// ── 入参守卫（安全前置，§3.5 / R6）──

/**
 * 客户端只允许传 git 原样吐回的仓库相对路径：
 * 拒绝绝对盘符、根分隔、'..' 上跳、NUL 与控制字符。
 */
export function guardRepoPath(v: unknown, name = "path"): string {
  if (typeof v !== "string" || v === "") throw badRequest("missing field: " + name, { field: name });
  if (/^[a-zA-Z]:/.test(v) || v.startsWith("/") || v.startsWith("\\")) {
    throw new GitInputError("非法仓库路径（不允许绝对路径）: " + v, ErrorCode.Forbidden);
  }
  if (v.split(/[\\/]/).includes("..")) {
    throw new GitInputError("非法仓库路径（不允许上级跳转）: " + v, ErrorCode.Forbidden);
  }
  // 控制字符会让 argv / 输出分帧失去意义
  if (/[\x00-\x1f]/.test(v)) throw badRequest("非法仓库路径（含控制字符）: " + name);
  return v;
}

/** 路径数组：非空、≤500 条 */
export function guardRepoPaths(v: unknown, name = "paths"): string[] {
  if (!Array.isArray(v) || v.length === 0) throw badRequest("missing field: " + name, { field: name });
  if (v.length > 500) throw badRequest("路径数量超上限（500）", { field: name });
  return v.map((p) => guardRepoPath(p, name));
}

const REF_FORBIDDEN_CHARS = /[\x00-\x20~^:?*\[\\]/;

/**
 * 分支/远端名白名单校验。
 * 这是安全前置而非洁癖：`["checkout", name]` 里 name 为 `-f` 会被 git 当 flag 吃掉，
 * `--` 分隔符对 checkout 的 <branch> 位置不生效（§3.5 / R6）。
 * 规则对齐 git check-ref-format 的要点，另加长度与 '-' 前缀限制。
 */
export function guardRefName(v: unknown, name = "branch"): string {
  if (typeof v !== "string" || v === "") throw badRequest("missing field: " + name, { field: name });
  if (v.length > 200) throw badRequest("分支名过长（>200）", { field: name });
  if (v.startsWith("-")) throw badRequest("非法分支名（不允许以 '-' 开头）: " + v, { field: name });
  if (REF_FORBIDDEN_CHARS.test(v)) throw badRequest("非法分支名（含禁用字符）: " + v, { field: name });
  if (v.includes("..")) throw badRequest("非法分支名（不允许 '..'）: " + v, { field: name });
  if (v.includes("@{")) throw badRequest("非法分支名（不允许 '@{'）: " + v, { field: name });
  if (v === "@") throw badRequest("非法分支名: @", { field: name });
  if (v.endsWith("/") || v.startsWith("/") || v.includes("//")) {
    throw badRequest("非法分支名（'/' 位置非法）: " + v, { field: name });
  }
  if (v.endsWith(".") || v.endsWith(".lock")) throw badRequest("非法分支名（结尾非法）: " + v, { field: name });
  return v;
}

const HEX_REV = /^[0-9a-f]{4,64}$/i;
// HEAD / @ 及其祖先写法：HEAD~2、HEAD^、@~1 等。只允许数字与 ~^，不放开 @{}
const HEADISH_REV = /^(?:HEAD|@)(?:[~^][0-9]*)*$/;

/**
 * 提交引用守卫：全/短哈希（4-64 hex）、HEAD 系祖先写法，或合法 refname（分支/标签）。
 * 拒绝一切以 '-' 开头的内容，杜绝被当成 flag。
 */
export function guardRev(v: unknown, name = "commit"): string {
  if (typeof v !== "string" || v === "") throw badRequest("missing field: " + name, { field: name });
  if (v.length > 200) throw badRequest("提交引用过长（>200）", { field: name });
  if (v.startsWith("-")) throw badRequest("非法提交引用（不允许以 '-' 开头）: " + v, { field: name });
  if (HEX_REV.test(v)) return v;
  if (HEADISH_REV.test(v)) return v;
  // 其余按 refname 校验（分支、标签如 v1.0.0 / release/1.x）
  return guardRefName(v, name);
}
