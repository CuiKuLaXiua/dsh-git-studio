// lib-test/ 是 build-tests.mjs 的产物；测试只 import 编译产物，测的就是打包进 lib/ 的那份逻辑。
import assert from "node:assert/strict";
import { test } from "node:test";

import {
  guardRefName,
  guardRepoPath,
  guardRepoPaths,
  guardRev,
  isConflictXY,
  parseNameStatus,
  parseNumstat,
  parseStatusZ,
} from "../lib-test/git-parse.js";
import { ErrorCode } from "../lib-test/protocol.js";

// ── parseStatusZ ──

test("parseStatusZ: 普通条目与未跟踪文件", () => {
  // 'M  a.txt\0?? b.txt\0'
  const rows = parseStatusZ("M  a.txt\0?? b.txt\0");
  assert.deepEqual(rows, [
    { path: "a.txt", xy: "M ", conflict: false, origPath: null },
    { path: "b.txt", xy: "??", conflict: false, origPath: null },
  ]);
});

test("parseStatusZ: rename 保留原路径（新路径在前，原路径是下一个 NUL 帧）", () => {
  // 实测：`R  b.txt\0a.txt\0`（git 先给新路径）
  const rows = parseStatusZ("R  b.txt\0a.txt\0");
  assert.equal(rows.length, 1);
  assert.equal(rows[0].path, "b.txt");
  assert.equal(rows[0].origPath, "a.txt");
  assert.equal(rows[0].conflict, false);
});

test("parseStatusZ: copy 同样保留原路径", () => {
  const rows = parseStatusZ("C  b.txt\0a.txt\0");
  assert.equal(rows[0].origPath, "a.txt");
});

test("parseStatusZ: 工作区侧 rename/staged 后又有修改（RM）也识别原路径", () => {
  // 旧实现只看 xy[0]，' R' 与 'RM' 会漏——这里两种都测
  const rows = parseStatusZ("RM b.txt\0a.txt\0");
  assert.equal(rows[0].origPath, "a.txt");
  const rows2 = parseStatusZ(" R b.txt\0a.txt\0");
  assert.equal(rows2[0].origPath, "a.txt");
});

test("parseStatusZ: 全部冲突状态都被标记", () => {
  for (const xy of ["UU", "AA", "DD", "AU", "UA", "DU", "UD"]) {
    const rows = parseStatusZ(xy + " f.txt\0");
    assert.equal(rows[0].conflict, true, xy + " 应判为冲突");
    assert.equal(isConflictXY(xy), true);
  }
});

test("parseStatusZ: 正常状态不被误判为冲突", () => {
  for (const xy of ["M ", " M", "A ", " D", "??", "R ", "T "]) {
    assert.equal(isConflictXY(xy), false, xy + " 不应判为冲突");
  }
});

test("parseStatusZ: 中文路径与空格路径原样保留", () => {
  const rows = parseStatusZ("?? sub/中文 文件.txt\0");
  assert.equal(rows[0].path, "sub/中文 文件.txt");
});

test("parseStatusZ: 空输入与尾部空帧不产生垃圾条目", () => {
  assert.deepEqual(parseStatusZ(""), []);
  assert.deepEqual(parseStatusZ("\0"), []);
  assert.equal(parseStatusZ("M  a.txt\0\0").length, 1);
});

// ── parseNumstat ──

test("parseNumstat: 普通改动", () => {
  const rows = parseNumstat("1\t1\ta.txt\0");
  assert.deepEqual(rows, [{ path: "a.txt", origPath: null, additions: 1, deletions: 1 }]);
});

test("parseNumstat: 二进制文件给 null 而不是 0", () => {
  const rows = parseNumstat("-\t-\tlogo.png\0");
  assert.equal(rows[0].additions, null);
  assert.equal(rows[0].deletions, null);
});

test("parseNumstat: rename 的路径在后续两帧（old 后 new）", () => {
  // 实测：`1\t1\t\0a.txt\0b.txt\0`
  const rows = parseNumstat("1\t1\t\0a.txt\0b.txt\0");
  assert.deepEqual(rows, [{ path: "b.txt", origPath: "a.txt", additions: 1, deletions: 1 }]);
});

test("parseNumstat: 多条混合（含中文）", () => {
  const rows = parseNumstat("1\t1\t\0a.txt\0b.txt\x001\t0\tsub/中文.txt\0");
  assert.equal(rows.length, 2);
  assert.equal(rows[1].path, "sub/中文.txt");
  assert.equal(rows[1].additions, 1);
  assert.equal(rows[1].deletions, 0);
});

test("parseNumstat: 空输入不崩", () => {
  assert.deepEqual(parseNumstat(""), []);
});

// ── parseNameStatus ──

test("parseNameStatus: 新增/修改/删除", () => {
  const rows = parseNameStatus("A\0new.txt\x00M\0mod.txt\x00D\0gone.txt\0");
  assert.deepEqual(rows, [
    { path: "new.txt", origPath: null, status: "A" },
    { path: "mod.txt", origPath: null, status: "M" },
    { path: "gone.txt", origPath: null, status: "D" },
  ]);
});

test("parseNameStatus: rename 带相似度分数，只取首字母", () => {
  const rows = parseNameStatus("R071\0a.txt\0b.txt\0");
  assert.deepEqual(rows, [{ path: "b.txt", origPath: "a.txt", status: "R" }]);
});

// ── guardRepoPath(s) ──

test("guardRepoPath: 正常相对路径通过", () => {
  assert.equal(guardRepoPath("src/a.ts"), "src/a.ts");
  assert.equal(guardRepoPath("中文 文件.txt"), "中文 文件.txt");
});

test("guardRepoPath: 绝对盘符/根路径被拒（403）", () => {
  for (const bad of ["C:/x.txt", "c:\\x", "/etc/passwd", "\\\\server\\share"]) {
    assert.throws(
      () => guardRepoPath(bad),
      (e) => e.code === ErrorCode.Forbidden,
      bad + " 应被拒",
    );
  }
});

test("guardRepoPath: .. 上跳被拒（403）", () => {
  assert.throws(() => guardRepoPath("../outside.txt"), (e) => e.code === ErrorCode.Forbidden);
  assert.throws(() => guardRepoPath("a/../../b"), (e) => e.code === ErrorCode.Forbidden);
});

test("guardRepoPath: 缺字段/空串/类型错误 → bad-request", () => {
  for (const bad of [undefined, null, "", 42, {}]) {
    assert.throws(() => guardRepoPath(bad), (e) => e.code === ErrorCode.BadRequest);
  }
});

test("guardRepoPath: 控制字符被拒", () => {
  assert.throws(() => guardRepoPath("a\u0000b"), (e) => e.code === ErrorCode.BadRequest);
});

test("guardRepoPaths: 空数组/超 500 条被拒", () => {
  assert.throws(() => guardRepoPaths([]), (e) => e.code === ErrorCode.BadRequest);
  assert.throws(() => guardRepoPaths(null), (e) => e.code === ErrorCode.BadRequest);
  const many = Array.from({ length: 501 }, (_, i) => "f" + i);
  assert.throws(() => guardRepoPaths(many), (e) => e.code === ErrorCode.BadRequest);
  assert.equal(guardRepoPaths(["a", "b"]).length, 2);
});

// ── guardRefName（安全前置）──

test("guardRefName: 合法分支名通过", () => {
  for (const ok of ["main", "feature/x", "release-1.0", "修复/登录", "a.b"]) {
    assert.equal(guardRefName(ok), ok);
  }
});

test("guardRefName: 以 '-' 开头被拒（防被当 flag 吃掉）", () => {
  for (const bad of ["-f", "--force", "-", "-D"]) {
    assert.throws(() => guardRefName(bad), (e) => e.code === ErrorCode.BadRequest, bad);
  }
});

test("guardRefName: 缺字段/空串被拒", () => {
  for (const bad of [undefined, null, "", 12]) {
    assert.throws(() => guardRefName(bad), (e) => e.code === ErrorCode.BadRequest);
  }
});

test("guardRefName: 禁用字符与结构被拒", () => {
  const bad = ["a b", "a~b", "a^b", "a:b", "a?b", "a*b", "a[b", "a\\b", "a..b", "a@{b", "a/", "/a", "a//b", "a.lock", "a."];
  for (const v of bad) {
    assert.throws(() => guardRefName(v), (e) => e.code === ErrorCode.BadRequest, v + " 应被拒");
  }
});

test("guardRefName: 超长被拒", () => {
  assert.throws(() => guardRefName("a".repeat(201)), (e) => e.code === ErrorCode.BadRequest);
});

// ── guardRev ──

test("guardRev: 全哈希/短哈希通过", () => {
  const sha = "a".repeat(40);
  assert.equal(guardRev(sha), sha);
  assert.equal(guardRev("24be192"), "24be192");
  assert.equal(guardRev("AABBCCDD"), "AABBCCDD");
});

test("guardRev: HEAD 系写法通过", () => {
  for (const ok of ["HEAD", "@", "HEAD~1", "HEAD^", "HEAD^^", "HEAD~10"]) {
    assert.equal(guardRev(ok), ok);
  }
});

test("guardRev: 分支/标签名通过", () => {
  assert.equal(guardRev("main"), "main");
  assert.equal(guardRev("v1.0.0"), "v1.0.0");
  assert.equal(guardRev("release/1.x"), "release/1.x");
});

test("guardRev: 以 '-' 开头与非法字符被拒", () => {
  for (const bad of ["--all", "-n1", "HEAD;rm -rf /", "a b", "a..b"]) {
    assert.throws(() => guardRev(bad), (e) => e.code === ErrorCode.BadRequest, bad);
  }
});

test("guardRev: 缺字段被拒", () => {
  assert.throws(() => guardRev(undefined), (e) => e.code === ErrorCode.BadRequest);
});
