/**
 * 客户端侧类型：优先复用 `src/shared/protocol.ts` 的领域类型（后端已落地），
 * 仅前端独有的概念（busy 键、视图选择、暂存请求体）在这里定义。
 *
 * 纪律（方案 §7 并行边界）：`src/shared/*` 归后端所有，前端**只读不改**；
 * 字段以方案为准、只增不改（R12）。所以这里全部是 `import type` 转出，不复制
 * 一份手写 interface——复制会漂移，导入不会。
 */
import type {
  CommitDiffValue,
  CommitFile,
  CommitFilesValue,
  CommitFileStatus,
  FetchValue,
  InitValue,
  LogEntry,
  LogValue,
  OperationKind,
  PullOutcome,
  PullStrategy,
  PullValue,
  PushValue,
  StatusEntry,
  StatusValue,
  UpstreamInfo,
} from "../shared/protocol";

export type {
  CommitDiffValue,
  CommitFile,
  CommitFilesValue,
  CommitFileStatus,
  FetchValue,
  InitValue,
  LogEntry,
  LogValue,
  OperationKind,
  PullOutcome,
  PullStrategy,
  PullValue,
  PushValue,
  StatusEntry,
  StatusValue,
  UpstreamInfo,
};

/** busy 语义：按类别置位，只有相关控件禁用（方案 §4.9） */
export type BusyKind = "status" | "log" | "mutate" | "sync" | "diff";

/** 冲突态 XY：both modified / both added / both deleted / added-by-us … */
export const CONFLICT_XY = ["UU", "AA", "DD", "AU", "UA", "DU", "UD"] as const;

/**
 * `git.status` 的返回值。
 * host 对非仓库返回 `{ isRepo: false }`（不加字段），对仓库返回 StatusValue。
 * 客户端必须按 `isRepo` 收窄，不能假设字段存在。
 */
export type StatusResult = StatusValue | { isRepo: false };

/** `git.branch` 的返回值；非仓库时 host 同样返回 `{ isRepo: false }` */
export type BranchResult =
  | { current: string; names: string[]; remotes: string[] }
  | { isRepo: false };

/** `git.log` 的返回值；非仓库时为 `{ isRepo: false }` */
export type LogResult = LogValue | { isRepo: false };

/**
 * 变更视图里选中的文件（diff 面板的唯一数据源）。
 *
 * 自带 `staged`/`untracked` 两个「请求参数」快照：diff 请求必须用**当初点开时**
 * 的侧别，而不是当前 status 的侧别——否则一条 stage 之后回包就会拿错 patch。
 */
export interface ChangeSelection {
  path: string;
  staged: boolean;
  untracked: boolean;
  badge: string;
  conflict: boolean;
  origPath: string | null;
}

/**
 * 暂存请求体。`allowConflict` 只在「标记为已解决」时为 true；
 * 「全部暂存」永不带上它（方案 §4.5 的关键安全点）。
 */
export interface StagePayload {
  paths: string[];
  allowConflict?: boolean;
}

/** 把 StatusResult 收窄成「确实是仓库」的判定，避免到处写 `as` */
export function isRepoStatus(s: StatusResult | null): s is StatusValue {
  return !!s && s.isRepo === true;
}

/** 把 BranchResult / LogResult 收窄（host 对非仓库返回 isRepo:false） */
export function hasRepo<T extends { isRepo?: false }>(v: T | any): boolean {
  return !(v && v.isRepo === false);
}
