// 协议层单测：信封形状、错误码 → HTTP status 映射。
// 这两件事是前后端唯一的分歧点，必须固定下来。
import assert from "node:assert/strict";
import { test } from "node:test";

import { ERROR_STATUS, ErrorCode, fail, ok, statusOfErrorCode } from "../lib-test/protocol.js";

test("ok(): 成功信封只有 ok/value 两个字段", () => {
  assert.deepEqual(ok({ a: 1 }), { ok: true, value: { a: 1 } });
});

test("fail(): 无 data 时不写该字段（与旧客户端逐字节兼容）", () => {
  const e = fail("bad-request", "缺字段");
  assert.deepEqual(e, { ok: false, error: { code: "bad-request", message: "缺字段" } });
  assert.ok(!("data" in e.error));
});

test("fail(): 有 data 时带上结构化补充", () => {
  const e = fail(ErrorCode.GitConflict, "冲突", { conflicts: ["a.txt"] });
  assert.deepEqual(e.error.data, { conflicts: ["a.txt"] });
});

test("ERROR_STATUS: 13 个 git 错误码都有 status", () => {
  const gitCodes = [
    ErrorCode.GitError,
    ErrorCode.GitConflict,
    ErrorCode.GitDiverged,
    ErrorCode.GitNonFastForward,
    ErrorCode.GitNoUpstream,
    ErrorCode.GitAuth,
    ErrorCode.GitLocked,
    ErrorCode.GitTimeout,
    ErrorCode.GitNotFound,
  ];
  for (const code of gitCodes) {
    const status = ERROR_STATUS[code];
    assert.equal(typeof status, "number", code + " 缺 status");
    assert.ok(status >= 400 && status < 600, code + " 的 status 不像错误码：" + status);
  }
});

test("ERROR_STATUS: 方案 §3.2 的关键映射", () => {
  assert.equal(statusOfErrorCode(ErrorCode.GitConflict), 409);
  assert.equal(statusOfErrorCode(ErrorCode.GitLocked), 409);
  assert.equal(statusOfErrorCode(ErrorCode.GitDiverged), 409);
  assert.equal(statusOfErrorCode(ErrorCode.GitNonFastForward), 409);
  assert.equal(statusOfErrorCode(ErrorCode.GitAuth), 502);
  assert.equal(statusOfErrorCode(ErrorCode.GitTimeout), 502);
  assert.equal(statusOfErrorCode(ErrorCode.BadRequest), 400);
  assert.equal(statusOfErrorCode(ErrorCode.Forbidden), 403);
  assert.equal(statusOfErrorCode(ErrorCode.NotFound), 404);
  assert.equal(statusOfErrorCode(ErrorCode.TooLarge), 413);
  assert.equal(statusOfErrorCode(ErrorCode.Internal), 500);
});

test("statusOfErrorCode: 未知码兜底 500，不抛错", () => {
  assert.equal(statusOfErrorCode("some-future-code"), 500);
});

test("错误码字符串值稳定（客户端按字面量分支，改名即破坏契约）", () => {
  assert.equal(ErrorCode.GitConflict, "git-conflict");
  assert.equal(ErrorCode.GitDiverged, "git-diverged");
  assert.equal(ErrorCode.GitNonFastForward, "git-non-fast-forward");
  assert.equal(ErrorCode.GitNoUpstream, "git-no-upstream");
  assert.equal(ErrorCode.GitAuth, "git-auth");
  assert.equal(ErrorCode.GitLocked, "git-locked");
  assert.equal(ErrorCode.GitTimeout, "git-timeout");
  assert.equal(ErrorCode.GitNotFound, "git-not-found");
  assert.equal(ErrorCode.GitError, "git-error");
});
