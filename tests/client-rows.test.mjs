/**
 * `src/client/rows.ts` 单测：status entries → 视图分组。
 *
 * 这里的用例对应方案 §4.5 / §4.11 验收第 3 条：
 * 冲突文件必须单列且**不进「全部暂存」**，否则会把冲突标记提交进历史。
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  badgeOf,
  filterRows,
  groupStatusEntries,
  isConflictEntry,
  stageAllTargets,
  unstageAllTargets,
} from "../src/client/rows.ts";

test("同一文件可同时在暂存与未暂存两组（MM）", () => {
  const g = groupStatusEntries([{ path: "a.ts", xy: "MM", conflict: false, origPath: null }]);
  assert.deepEqual(g.staged.map((r) => r.path), ["a.ts"]);
  assert.deepEqual(g.unstaged.map((r) => r.path), ["a.ts"]);
  assert.equal(g.conflicts.length, 0);
  // 两侧的 diff 请求参数必须不同，否则一边永远打不开
  assert.equal(g.staged[0].staged, true);
  assert.equal(g.unstaged[0].staged, false);
});

test("未跟踪文件只进 untracked 组，且 untracked=true", () => {
  const g = groupStatusEntries([{ path: "n.txt", xy: "??", conflict: false, origPath: null }]);
  assert.deepEqual(g.untracked.map((r) => r.path), ["n.txt"]);
  assert.equal(g.untracked[0].untracked, true);
  assert.equal(g.untracked[0].badge, "??");
  assert.equal(g.staged.length + g.unstaged.length, 0);
});

test("冲突态一律进 conflicts 组，不进其它任何组", () => {
  const xys = ["UU", "AA", "DD", "AU", "UA", "DU", "UD"];
  const g = groupStatusEntries(
    xys.map((xy) => ({ path: xy + ".txt", xy, conflict: true, origPath: null })),
  );
  assert.equal(g.conflicts.length, xys.length);
  assert.equal(g.staged.length, 0);
  assert.equal(g.unstaged.length, 0);
  assert.equal(g.untracked.length, 0);
  assert.ok(g.conflicts.every((r) => r.conflict && r.badge === "!"));
});

test("「全部暂存」永不包含冲突文件（§4.5 安全点）", () => {
  const g = groupStatusEntries([
    { path: "conflict.ts", xy: "UU", conflict: true, origPath: null },
    { path: "changed.ts", xy: " M", conflict: false, origPath: null },
    { path: "added.ts", xy: "A ", conflict: false, origPath: null },
    { path: "new.ts", xy: "??", conflict: false, origPath: null },
  ]);
  const targets = stageAllTargets(g);
  // 只取「工作区侧」：已暂存的 added.ts 不该被重复 add
  assert.deepEqual(targets.sort(), ["changed.ts", "new.ts"]);
  assert.equal(targets.includes("conflict.ts"), false);
  // 取消暂存只动 staged
  assert.deepEqual(unstageAllTargets(g), ["added.ts"]);
});

test("host 没给 conflict 字段时按 XY 兜底判断（旧 host 兼容）", () => {
  assert.equal(isConflictEntry({ path: "a", xy: "UU" }), true);
  assert.equal(isConflictEntry({ path: "a", xy: "UD" }), true);
  assert.equal(isConflictEntry({ path: "a", xy: " M" }), false);
  assert.equal(isConflictEntry({ path: "a", xy: "??" }), false);
  // 判错方向不对称：多判一个冲突只是多点一下，少判一个会把冲突提交进历史，
  // 所以「或」判定——XY 像冲突就按冲突处理（§4.5 / R5）
  assert.equal(isConflictEntry({ path: "a", xy: "UU", conflict: false }), true);
  // host 明确标了冲突但 XY 形态陌生，也按冲突处理
  assert.equal(isConflictEntry({ path: "a", xy: "XX", conflict: true }), true);
});

test("重命名保留 origPath，搜索也能匹配原路径", () => {
  const g = groupStatusEntries([
    { path: "src/new.ts", xy: "R ", conflict: false, origPath: "src/oldName.ts" },
  ]);
  assert.equal(g.staged[0].origPath, "src/oldName.ts");
  assert.equal(g.staged[0].badge, "R");
  assert.equal(filterRows(g.staged, "oldname").length, 1);
  assert.equal(filterRows(g.staged, "NEW.TS").length, 1);
  assert.equal(filterRows(g.staged, "nothing").length, 0);
  // 空查询原样返回
  assert.equal(filterRows(g.staged, "   ").length, 1);
});

test("徽标取 X/Y 对应侧；空格与缺字符不崩", () => {
  assert.equal(badgeOf(" M", 1, false), "M");
  assert.equal(badgeOf("M ", 0, false), "M");
  assert.equal(badgeOf("??", 0, false), "??");
  assert.equal(badgeOf("UU", 0, true), "!");
  assert.equal(badgeOf("", 0, false), " ");
});

test("脏数据不崩：缺字段/非字符串条目被跳过", () => {
  const g = groupStatusEntries([
    { path: "ok.ts", xy: " M" },
    { xy: " M" },
    { path: "x.ts" },
    null,
    undefined,
  ]);
  assert.deepEqual(g.unstaged.map((r) => r.path), ["ok.ts"]);
  assert.deepEqual(groupStatusEntries(null), { conflicts: [], staged: [], unstaged: [], untracked: [] });
  assert.deepEqual(groupStatusEntries([]), { conflicts: [], staged: [], unstaged: [], untracked: [] });
});

test("双字母未跟踪冲突组合（AA/DD）不会漏判成已暂存", () => {
  for (const xy of ["AA", "DD"]) {
    const g = groupStatusEntries([{ path: "c.txt", xy, conflict: false, origPath: null }]);
    // 即使 host 的 conflict 标志缺失，XY 判定也会把它们放进 conflicts
    assert.equal(g.conflicts.length, 1, xy);
    assert.equal(g.staged.length, 0, xy);
  }
});
