/**
 * `git.status` 的 entries → 视图分组（纯函数，可单测）。
 *
 * 抽出来的理由：这段判断决定三件容易出错的事——
 *   1. **冲突文件绝不进「暂存」组**：UU/AA 等会被「全部暂存」批量塞进 index，
 *      把 `<<<<<<<` 提交进历史（方案 §4.5 的核心安全点）。后端默认拒绝是兜底，
 *      前端不该先发出去。
 *   2. **同一个文件可以同时出现在两组**：`MM` 表示既有已暂存改动、又有未暂存
 *      改动，两侧都要显示，且各自能单独打开 diff（staged 参数不同）。
 *   3. **重命名保留原路径**：`origPath` 丢了会让用户看不出 R 状态对应哪个旧文件。
 */
import type { StatusEntry } from "../shared/protocol";

/**
 * 冲突态 XY 全集：both modified / both added / both deleted / added-by-us /
 * added-by-them / deleted-by-us / deleted-by-them。
 *
 * 定义放在本模块（而不是 types.ts）：这里是唯一消费它的地方，且本模块只依赖
 * `import type`（编译期擦除），因此可以被 `node --test` 直接跑，无需构建。
 */
export const CONFLICT_XY = ["UU", "AA", "DD", "AU", "UA", "DU", "UD"] as const;

/** 主视图使用的一行 */
export interface RowSpec {
  path: string;
  /** 徽标字母；冲突行固定为 "!" */
  badge: string;
  /** 该行点开时请求的 diff 侧别 */
  staged: boolean;
  untracked: boolean;
  conflict: boolean;
  origPath: string | null;
}

export interface GroupedRows {
  conflicts: RowSpec[];
  staged: RowSpec[];
  unstaged: RowSpec[];
  untracked: RowSpec[];
}

/**
 * 冲突判定：host 的 `conflict` 标志 **或** XY 落在冲突集合里，任一成立即为冲突。
 *
 * 为什么是「或」而不是「以 host 为准」：这是安全判定，判错的方向不对称——
 * 把冲突文件误判成普通文件，会让「全部暂存」把 `<<<<<<<` 提交进历史；
 * 反过来多判一个冲突，代价只是用户多点一下「标记为已解决」。带宽不对等，
 * 所以做防御式判断（方案 §4.5 / R5）。
 */
export function isConflictEntry(e: StatusEntry): boolean {
  if (e.conflict === true) return true;
  return (CONFLICT_XY as readonly string[]).includes(e.xy);
}

/** XY → 徽标字母（`??` 单独处理；冲突固定 "!"） */
export function badgeOf(xy: string, side: 0 | 1, conflict: boolean): string {
  if (conflict) return "!";
  if (xy === "??") return "??";
  return xy[side] ?? " ";
}

export function groupStatusEntries(entries: StatusEntry[] | undefined | null): GroupedRows {
  const conflicts: RowSpec[] = [];
  const staged: RowSpec[] = [];
  const unstaged: RowSpec[] = [];
  const untracked: RowSpec[] = [];

  for (const e of entries ?? []) {
    if (typeof e?.path !== "string" || typeof e?.xy !== "string") continue;
    const conflict = isConflictEntry(e);
    const origPath = e.origPath ?? null;

    if (conflict) {
      conflicts.push({
        path: e.path,
        badge: "!",
        staged: false,
        untracked: false,
        conflict: true,
        origPath,
      });
      continue;
    }

    if (e.xy === "??") {
      untracked.push({ path: e.path, badge: "??", staged: false, untracked: true, conflict: false, origPath });
      continue;
    }

    // XY 两位分别代表 index / worktree；空格表示该侧无改动
    if (e.xy[0] !== " " && e.xy[0] !== "?") {
      staged.push({
        path: e.path,
        badge: badgeOf(e.xy, 0, false),
        staged: true,
        untracked: false,
        conflict: false,
        origPath,
      });
    }
    if (e.xy[1] !== " " && e.xy[1] !== "?") {
      unstaged.push({
        path: e.path,
        badge: badgeOf(e.xy, 1, false),
        staged: false,
        untracked: false,
        conflict: false,
        origPath,
      });
    }
  }

  return { conflicts, staged, unstaged, untracked };
}

/** 搜索过滤：路径或原路径包含关键词（忽略大小写） */
export function filterRows(rows: RowSpec[], query: string): RowSpec[] {
  const q = query.trim().toLowerCase();
  if (q === "") return rows;
  return rows.filter(
    (r) => r.path.toLowerCase().includes(q) || (r.origPath ?? "").toLowerCase().includes(q),
  );
}

/**
 * 「全部暂存」的目标集合：**只取未暂存与未跟踪，永不包含冲突行**。
 * 单独成函数是为了让这条纪律有测试兜底，而不是靠读 JSX 里的一行 map 来确认。
 */
export function stageAllTargets(rows: GroupedRows): string[] {
  return [...rows.unstaged, ...rows.untracked].map((r) => r.path);
}

/** 「全部取消暂存」的目标集合 */
export function unstageAllTargets(rows: GroupedRows): string[] {
  return rows.staged.map((r) => r.path);
}
