/**
 * `src/client/api.ts` 错误模型单测（方案 v0.2 §3.2 / §4.8）。
 *
 * 要点：客户端**只按 code 分支**，所以这里逐条钉住「code → 文案」的映射，
 * 以及 `error.data` 的结构化读取（冲突列表、可用远端）。host 侧字段改名时
 * 这些用例会先红，比在界面上靠肉眼发现早得多。
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ApiError,
  isApiError,
  errorList,
  describeApiError,
  API_TIMEOUT_MS,
  NETWORK_TIMEOUT_MS,
  CLIENT_ERROR,
} from "../src/client/api.ts";

test("isApiError：无 code 时只判类型，带 code 时精确匹配", () => {
  const e = new ApiError("boom", { code: "git-locked", status: 409 });
  assert.equal(isApiError(e), true);
  assert.equal(isApiError(e, "git-locked"), true);
  assert.equal(isApiError(e, "git-conflict"), false);
  assert.equal(isApiError(new Error("boom")), false);
  assert.equal(isApiError(null), false);
  assert.equal(isApiError("git-error"), false);
});

test("ApiError 保留 code / status / data / method", () => {
  const e = new ApiError("x", {
    code: "git-conflict",
    status: 409,
    data: { conflicts: ["a.ts"] },
    method: "git.stage",
  });
  assert.equal(e.code, "git-conflict");
  assert.equal(e.status, 409);
  assert.deepEqual(e.data, { conflicts: ["a.ts"] });
  assert.equal(e.method, "git.stage");
  assert.equal(e.name, "ApiError");
  assert.ok(e instanceof Error);
});

test("errorList：只接受字符串数组，其余一律空表", () => {
  const conflict = new ApiError("c", { code: "git-conflict", data: { conflicts: ["a.ts", "b.ts"] } });
  assert.deepEqual(errorList(conflict, "conflicts"), ["a.ts", "b.ts"]);
  // 脏数据（非数组 / 混入非字符串）不能把界面搞崩
  assert.deepEqual(errorList(conflict, "missing"), []);
  assert.deepEqual(errorList(new ApiError("x", { code: "c", data: { conflicts: "a.ts" } }), "conflicts"), []);
  assert.deepEqual(
    errorList(new ApiError("x", { code: "c", data: { conflicts: ["a.ts", 2, null] } }), "conflicts"),
    ["a.ts"],
  );
  assert.deepEqual(errorList(new Error("plain"), "conflicts"), []);
});

test("git-conflict 文案带冲突数量与前几个文件名", () => {
  const e = new ApiError("conflict", {
    code: "git-conflict",
    data: { conflicts: ["a.ts", "b.ts", "c.ts", "d.ts", "e.ts", "f.ts"] },
  });
  const text = describeApiError(e);
  assert.match(text, /6 个/);
  assert.match(text, /a\.ts/);
  assert.match(text, /等/);
  assert.match(text, /标记为已解决/);
});

test("git-diverged 文案带 ahead/behind 数字", () => {
  const e = new ApiError("diverged", { code: "git-diverged", data: { ahead: 3, behind: 5 } });
  const text = describeApiError(e);
  assert.match(text, /领先 3/);
  assert.match(text, /落后 5/);
});

test("git-no-upstream 文案列出可选远端", () => {
  const one = new ApiError("n", { code: "git-no-upstream", data: { remotes: ["origin"] } });
  assert.match(describeApiError(one), /origin/);
  const none = new ApiError("n", { code: "git-no-upstream", data: { remotes: [] } });
  assert.match(describeApiError(none), /没有上游/);
});

test("git-auth 文案明确「不收集密码」", () => {
  assert.match(describeApiError(new ApiError("auth", { code: "git-auth" })), /不收集密码/);
});

test("git-non-fast-forward 文案指向「先拉取」且说明不支持 force", () => {
  const text = describeApiError(new ApiError("nf", { code: "git-non-fast-forward" }));
  assert.match(text, /先拉取/);
  assert.match(text, /force/);
});

test("bad-request 带 data.conflicts 时（stage 拒绝冲突路径）把文件名说出来", () => {
  const e = new ApiError("存在冲突文件，需显式标记为已解决后才能暂存", {
    code: "bad-request",
    status: 400,
    data: { conflicts: ["src/a.ts", "src/b.ts"] },
  });
  const text = describeApiError(e);
  assert.match(text, /src\/a\.ts/);
  assert.match(text, /标记为已解决/);
  // 没有 conflicts 字段时退回 host 原文
  assert.equal(
    describeApiError(new ApiError("missing field: paths", { code: "bad-request" })),
    "missing field: paths",
  );
});

test("git-error 透传 stderr 原文，不改写", () => {
  const raw = "error: Your local changes to the following files would be overwritten by checkout:\n\tsrc/a.ts";
  assert.equal(describeApiError(new ApiError(raw, { code: "git-error" })), raw);
});

test("客户端自造错误码有独立文案（超时/取消/连接失败）", () => {
  assert.match(describeApiError(new ApiError("t", { code: CLIENT_ERROR.Timeout })), /超时/);
  assert.equal(describeApiError(new ApiError("请求已取消", { code: CLIENT_ERROR.Aborted })), "请求已取消");
  assert.match(describeApiError(new ApiError("无法连接本地 Git 服务", { code: CLIENT_ERROR.Network })), /无法连接/);
});

test("未知 code 与普通 Error 都有兜底文案，不抛错", () => {
  assert.equal(describeApiError(new ApiError("weird", { code: "some-new-code" })), "weird");
  assert.equal(describeApiError(new Error("plain")), "plain");
  assert.equal(typeof describeApiError(undefined), "string");
});

test("超时常量：默认 20s，网络档必须大于 host 的 120s", () => {
  assert.equal(API_TIMEOUT_MS, 20_000);
  assert.ok(NETWORK_TIMEOUT_MS > 120_000);
});
