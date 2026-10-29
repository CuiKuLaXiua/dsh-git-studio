// host/client 共享协议词汇：信封、错误码表、各方法返回值类型。
// 契约以 docs/TECH-PLAN-v0.2.md 为准；字段只增不改（R12）。
export const PLUGIN_ID = "dsh-git-studio";
export const API_PREFIX = "/git-studio/api";

// hero 首屏伪会话键：空白新会话未真正入列、sessions.list.current 为空时，
// client 用它给 WorkbenchStore 占位（store 以此分键存面板状态）。它不是真实
// 会话 id——host 收到后必须视同 undefined，绝不传给 dsh 的 sessions /
// sessionPersistence（后者会对未知 id 抛 SessionPersistenceNotFoundError）。
export const HERO_SESSION_KEY = "__git-studio-hero__";

/** error.data 的结构化补充信息（冲突文件列表、可用远端列表…） */
export type ErrorData = Record<string, unknown>;

export type Envelope<T> =
  | { ok: true; value: T }
  | { ok: false; error: { code: string; message: string; data?: ErrorData } };

export function ok<T>(value: T): Envelope<T> {
  return { ok: true, value };
}

export function fail(code: string, message: string, data?: ErrorData): Envelope<never> {
  const error: { code: string; message: string; data?: ErrorData } = { code, message };
  // data 为可选字段：无补充信息时不写，保持与旧客户端逐字节兼容
  if (data !== undefined) error.data = data;
  return { ok: false, error };
}

// 机器可读错误码（对齐生态信封）。客户端一律按 code 分支，
// 禁止按 HTTP status 或 message 文本判断（§3.2）。
export const ErrorCode = {
  BadRequest: "bad-request",
  Forbidden: "forbidden",
  NotFound: "not-found",
  TooLarge: "too-large",
  Internal: "internal",
  FsError: "fs-error",
  PtyError: "pty-error",
  // ── git 域（v0.2 细分，替换原先一律 git-error）──
  GitError: "git-error",
  GitConflict: "git-conflict",
  GitDiverged: "git-diverged",
  GitNonFastForward: "git-non-fast-forward",
  GitNoUpstream: "git-no-upstream",
  GitAuth: "git-auth",
  GitLocked: "git-locked",
  GitTimeout: "git-timeout",
  GitNotFound: "git-not-found",
} as const;

export type ErrorCodeValue = (typeof ErrorCode)[keyof typeof ErrorCode];

/** 错误码 → HTTP status（host 分发层唯一来源） */
export const ERROR_STATUS: Readonly<Record<string, number>> = {
  [ErrorCode.BadRequest]: 400,
  [ErrorCode.Forbidden]: 403,
  [ErrorCode.NotFound]: 404,
  [ErrorCode.TooLarge]: 413,
  [ErrorCode.Internal]: 500,
  [ErrorCode.FsError]: 500,
  [ErrorCode.PtyError]: 500,
  [ErrorCode.GitError]: 502,
  [ErrorCode.GitConflict]: 409,
  [ErrorCode.GitDiverged]: 409,
  [ErrorCode.GitNonFastForward]: 409,
  [ErrorCode.GitNoUpstream]: 409,
  [ErrorCode.GitAuth]: 502,
  [ErrorCode.GitLocked]: 409,
  [ErrorCode.GitTimeout]: 502,
  [ErrorCode.GitNotFound]: 502,
};

export function statusOfErrorCode(code: string): number {
  return ERROR_STATUS[code] ?? 500;
}

// ── 领域值类型（§4.1 / §4.3 / §4.6 / §4.9）──

export type NotRepo = { isRepo: false };

/** 在途操作（仅在存在冲突时探测） */
export type OperationKind = "merge" | "rebase" | "cherry-pick" | "revert";

export type UpstreamInfo = {
  /** 上游全名，如 origin/main */
  name: string;
  ahead: number;
  behind: number;
};

export type StatusEntry = {
  /** 仓库相对路径，'/' 分隔（git 原生输出） */
  path: string;
  /** 两位 X(index)/Y(worktree)，如 'M '、' M'、'??'、'UU' */
  xy: string;
  /** xy ∈ {UU,AA,DD,AU,UA,DU,UD} */
  conflict: boolean;
  /** 重命名/Copy 的原路径（无则为 null） */
  origPath: string | null;
};

export type StatusValue = {
  isRepo: true;
  /** 仓库顶层绝对路径 */
  root: string;
  /** 短名；分离头 = "HEAD" */
  branch: string;
  detached: boolean;
  /** 尚无首次提交（git log 会失败，前端据此区分空态） */
  unborn: boolean;
  upstream: UpstreamInfo | null;
  operation: OperationKind | null;
  entries: StatusEntry[];
  /** >2000 条截断 */
  truncated: boolean;
};

export type BranchValue = {
  current: string;
  names: string[];
  remotes: string[];
};

export type LogEntry = {
  hash: string;
  hashFull: string;
  subject: string;
  author: string;
  date: string;
  refs: string;
};

export type LogValue = {
  entries: LogEntry[];
  page: number;
  /** 空仓库：entries 恒为空，不抛错（§4.9） */
  unborn: boolean;
};

export type CommitFileStatus = "A" | "M" | "D" | "R" | "C" | "T";

export type CommitFile = {
  path: string;
  /** 重命名/复制前的路径 */
  origPath: string | null;
  status: CommitFileStatus;
  /** 二进制文件为 null */
  additions: number | null;
  deletions: number | null;
};

export type CommitFilesValue = {
  /** 合并提交（按第一父比对） */
  merge: boolean;
  /** 比对基线：父提交全哈希，根提交为空树常量 */
  base: string;
  files: CommitFile[];
};

export type CommitDiffValue = {
  base: string;
  patch: string;
};

export type CheckoutValue = { branch: string };

export type InitValue = { root: string; branch: string };

// ── P1 同步（§5.1）──

export type FetchValue = {
  message: string;
  upstream: UpstreamInfo | null;
};

export type PullStrategy = "ff-only" | "merge" | "rebase";

export type PullOutcome = "up-to-date" | "fast-forward" | "merged" | "rebased";

export type PullValue = {
  status: PullOutcome;
  message: string;
  upstream: UpstreamInfo | null;
};

export type PushValue = {
  message: string;
  remote: string;
  branch: string;
};

export type OpAbortValue = { ok: true };

/** 可中止的在途操作白名单（不接受自由文本，§5.1） */
export const ABORTABLE_OPS = ["merge", "rebase", "cherry-pick", "revert"] as const;

export type AbortableOp = (typeof ABORTABLE_OPS)[number];

export function isAbortableOp(v: unknown): v is AbortableOp {
  return typeof v === "string" && (ABORTABLE_OPS as readonly string[]).includes(v);
}
