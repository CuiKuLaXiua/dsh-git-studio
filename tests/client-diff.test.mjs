/**
 * `src/client/diff.ts` 单测 —— 真行号（方案 v0.2 §4.7）。
 *
 * 覆盖方案点名要求的用例：新增文件 `+0,0`、删除到空 `+0,0`、单行 hunk、
 * combined diff（`@@@`）、`\ No newline at end of file`。
 *
 * 运行：node --test tests/client-diff.test.mjs
 * （Node ≥22.6 可直接 import .ts；本仓库后端另有 build-tests.mjs，用 esbuild
 *   预打包后跑 lib-test/，两条路径都能跑，测试内容以本文件为准。）
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { parsePatchRows, patchCounts, lineNumberText } from "../src/client/diff.ts";

/** 取「行号对」列表，便于断言：[kind, oldNo, newNo] */
function numbers(patch) {
  return parsePatchRows(patch)
    .filter((r) => r.kind === "add" || r.kind === "del" || r.kind === "ctx")
    .map((r) => [r.kind, r.oldNo, r.newNo]);
}

test("新增文件：旧侧无行号，新侧从 1 起（+0,0 的 0 不是 1）", () => {
  const patch = [
    "diff --git a/a.ts b/a.ts",
    "new file mode 100644",
    "index 0000000..e69de29",
    "--- /dev/null",
    "+++ b/a.ts",
    "@@ -0,0 +1,3 @@",
    "+one",
    "+two",
    "+three",
    "",
  ].join("\n");
  const rows = parsePatchRows(patch);
  const hunk = rows.find((r) => r.kind === "hunk");
  assert.equal(hunk.oldStart, 0);
  assert.equal(hunk.newStart, 1);
  assert.deepEqual(numbers(patch), [
    ["add", null, 1],
    ["add", null, 2],
    ["add", null, 3],
  ]);
  // --- /dev/null 是文件头，不是删除行
  assert.equal(rows.filter((r) => r.kind === "del").length, 0);
  assert.ok(rows.some((r) => r.kind === "file"));
});

test("删除到空文件：新侧无行号，旧侧从 1 起", () => {
  const patch = [
    "diff --git a/c.txt b/c.txt",
    "deleted file mode 100644",
    "--- a/c.txt",
    "+++ /dev/null",
    "@@ -1,2 +0,0 @@",
    "-x",
    "-y",
    "",
  ].join("\n");
  assert.deepEqual(numbers(patch), [
    ["del", 1, null],
    ["del", 2, null],
  ]);
  assert.equal(parsePatchRows(patch).filter((r) => r.kind === "add").length, 0);
});

test("单行 hunk：起点就是该行真实行号，不是 1", () => {
  const patch = [
    "diff --git a/d.txt b/d.txt",
    "--- a/d.txt",
    "+++ b/d.txt",
    "@@ -37 +37 @@",
    "-old",
    "+new",
    "",
  ].join("\n");
  assert.deepEqual(numbers(patch), [
    ["del", 37, null],
    ["add", null, 37],
  ]);
});

test("多 hunk：游标按 hunk 头重置，行号跨 hunk 不连续", () => {
  const patch = [
    "diff --git a/d.txt b/d.txt",
    "--- a/d.txt",
    "+++ b/d.txt",
    "@@ -1,2 +1,2 @@",
    " a",
    "-b",
    "+B",
    "@@ -10,2 +10,3 @@",
    " j",
    " k",
    "+l",
    "",
  ].join("\n");
  assert.deepEqual(numbers(patch), [
    ["ctx", 1, 1],
    ["del", 2, null],
    ["add", null, 2],
    ["ctx", 10, 10],
    ["ctx", 11, 11],
    ["add", null, 12],
  ]);
});

test("\\ No newline at end of file 不推进游标（否则后续行号整体错位）", () => {
  const patch = [
    "diff --git a/e.txt b/e.txt",
    "--- a/e.txt",
    "+++ b/e.txt",
    "@@ -1,2 +1,2 @@",
    " same",
    "-old",
    "\\ No newline at end of file",
    "+new",
    "\\ No newline at end of file",
    "",
  ].join("\n");
  assert.deepEqual(numbers(patch), [
    ["ctx", 1, 1],
    ["del", 2, null],
    ["add", null, 2],
  ]);
  // 两条 \ No newline 都在，且都被判为 meta（不参与行号推进）
  const noNewline = parsePatchRows(patch).filter(
    (r) => r.kind === "meta" && r.text.startsWith("\\ No newline"),
  );
  assert.equal(noNewline.length, 2);
});

test("combined diff（@@@）：combined=true，行号为 —，不崩", () => {
  const patch = [
    "diff --cc m.txt",
    "index 1111111,2222222..3333333",
    "--- a/m.txt",
    "+++ b/m.txt",
    "@@@ -1,3 -1,3 +1,5 @@@",
    "  ctx",
    " -removedByThem",
    "++addedByBoth",
    "  tail",
    "",
  ].join("\n");
  const rows = parsePatchRows(patch);
  const hunk = rows.find((r) => r.kind === "hunk");
  assert.equal(hunk.combined, true);
  const content = rows.filter((r) => ["add", "del", "ctx"].includes(r.kind));
  assert.ok(content.length >= 3);
  // 所有 combined 段的真实行号列一律显示 "—"（不可归属到单一父提交）
  for (const r of content) {
    assert.equal(r.combined, true);
    assert.equal(lineNumberText(r.kind === "del" ? r.oldNo : r.newNo, true), "—");
    assert.equal(r.oldNo, null);
    assert.equal(r.newNo, null);
  }
  // 增删统计对 combined 段跳过（避免把冲突标成"新增 N 行"）
  assert.deepEqual(patchCounts(rows), { additions: 0, deletions: 0 });
});

test("二进制文件与空 patch 不抛错", () => {
  const bin = [
    "diff --git a/i.png b/i.png",
    "index 1111111..2222222 100644",
    "Binary files a/i.png and b/i.png differ",
    "",
  ].join("\n");
  const rows = parsePatchRows(bin);
  assert.ok(rows.some((r) => r.kind === "file"));
  assert.ok(rows.some((r) => r.kind === "meta" && r.text.startsWith("Binary files")));
  assert.deepEqual(parsePatchRows(""), []);
  assert.deepEqual(parsePatchRows(null), []);
});

test("rename / mode change 只出元信息，不虚构行号", () => {
  const patch = [
    "diff --git a/old.txt b/new.txt",
    "similarity index 100%",
    "rename from old.txt",
    "rename to new.txt",
    "",
  ].join("\n");
  const rows = parsePatchRows(patch);
  assert.equal(rows.filter((r) => ["add", "del", "ctx"].includes(r.kind)).length, 0);
  assert.ok(rows.some((r) => r.kind === "meta" && r.text.startsWith("rename from")));
});

test("CRLF 输入归一化后行号不变", () => {
  const crlf = "diff --git a/f.txt b/f.txt\r\n--- a/f.txt\r\n+++ b/f.txt\r\n@@ -5,1 +5,2 @@\r\n keep\r\n+x\r\n";
  assert.deepEqual(numbers(crlf), [
    ["ctx", 5, 5],
    ["add", null, 6],
  ]);
});

test("行号列文本：空侧留空、combined 显示 —、普通显示数字", () => {
  assert.equal(lineNumberText(null, false), "");
  assert.equal(lineNumberText(12, false), "12");
  assert.equal(lineNumberText(null, true), "—");
  assert.equal(lineNumberText(12, true), "—");
});

test("patchCounts 统计增删行", () => {
  const patch = [
    "@@ -1,2 +1,3 @@",
    " a",
    "-b",
    "+B",
    "+c",
    "",
  ].join("\n");
  assert.deepEqual(patchCounts(parsePatchRows(patch)), { additions: 2, deletions: 1 });
});
