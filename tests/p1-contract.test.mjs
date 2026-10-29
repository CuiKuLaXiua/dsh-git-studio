// P1 契约测试：把前端接入 sync-bar / 冲突横幅时会读的字段逐个钉死。
//
// 为什么单独一份：前端在 P0 期就把 `git-diverged` / `git-no-upstream` /
// `git-non-fast-forward` / `git-auth` 的文案分支写好了（api.ts 的 describeApiError），
// 但方法名与 data 字段若对不上，界面上只会静默变成通用错误。这份测试就是
// 「前端假设的字段」的可执行版本。
import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import path from "node:path";

import { GIT_METHODS } from "../lib-test/git-api.js";
import { runGitFull } from "../lib-test/git-run.js";
import { ErrorCode } from "../lib-test/protocol.js";
import { nonRepoBase } from "./helpers.mjs";

const ctx = {};
const call = (method, payload) => GIT_METHODS[method](ctx, payload);
const g = async (dir, ...args) => (await runGitFull(dir, args)).stdout;
const gTry = (dir, args) => runGitFull(dir, args, { returnOnError: true });

async function initRepo(dir) {
  await mkdir(dir, { recursive: true });
  await g(dir, "init", "-q");
  await g(dir, "config", "user.name", "T");
  await g(dir, "config", "user.email", "t@example.com");
  await g(dir, "config", "commit.gpgsign", "false");
  return (await g(dir, "symbolic-ref", "--short", "HEAD")).trim();
}

async function env2() {
  const base = await mkdtemp(path.join(await nonRepoBase(), "p1c-"));
  const remote = path.join(base, "remote.git");
  const a = path.join(base, "a");
  const b = path.join(base, "b");
  await g(base, "init", "--bare", "-q", remote);
  const branch = await initRepo(a);
  await writeFile(path.join(a, "f.txt"), "1\n");
  await g(a, "add", ".");
  await g(a, "commit", "-qm", "c1");
  await g(a, "remote", "add", "origin", remote);
  assert.equal((await gTry(a, ["push", "-u", "origin", branch])).exitCode, 0);
  assert.equal((await gTry(base, ["clone", "-q", remote, b])).exitCode, 0);
  for (const dir of [a, b]) {
    await g(dir, "config", "user.name", "T");
    await g(dir, "config", "user.email", "t@example.com");
    await g(dir, "config", "commit.gpgsign", "false");
  }
  return { base, remote, a, b, branch, cleanup: () => rm(base, { recursive: true, force: true }) };
}

test("契约：四个 P1 方法都存在且是可调用函数", () => {
  for (const m of ["git.fetch", "git.pull", "git.push", "git.opAbort"]) {
    assert.equal(typeof GIT_METHODS[m], "function", "host 缺方法：" + m);
  }
});

test("契约：git.fetch 返回 { message, upstream }，upstream 形状与 status 一致", async () => {
  const env = await env2();
  try {
    const r = await call("git.fetch", { cwd: env.b });
    assert.deepEqual(Object.keys(r).sort(), ["message", "upstream"], "字段集合固定：" + JSON.stringify(r));
    assert.equal(typeof r.message, "string");
    assert.equal(typeof r.upstream.name, "string");
    assert.equal(typeof r.upstream.ahead, "number");
    assert.equal(typeof r.upstream.behind, "number");

    // 与 git.status 里的 upstream 同形（前端两处共用渲染）
    const s = await call("git.status", { cwd: env.b });
    assert.deepEqual(Object.keys(s.upstream).sort(), Object.keys(r.upstream).sort());
  } finally {
    await env.cleanup();
  }
});

test("契约：git.pull 返回 { status, message, upstream }，status 是四个枚举之一", async () => {
  const env = await env2();
  try {
    const r = await call("git.pull", { cwd: env.b });
    assert.deepEqual(Object.keys(r).sort(), ["message", "status", "upstream"]);
    assert.ok(
      ["up-to-date", "fast-forward", "merged", "rebased"].includes(r.status),
      "status 枚举越界：" + r.status,
    );
    assert.equal(typeof r.message, "string");
    assert.ok(r.message.length > 0);
  } finally {
    await env.cleanup();
  }
});

test("契约：git.pull 的 strategy 三个取值都被接受", async () => {
  const env = await env2();
  try {
    for (const strategy of ["ff-only", "merge", "rebase"]) {
      const r = await call("git.pull", { cwd: env.b, strategy });
      assert.equal(r.status, "up-to-date", strategy + " 在无变化时应是 up-to-date：" + JSON.stringify(r));
    }
    // 非法 strategy 回落到 ff-only（不报错、不执行别的策略）
    const r = await call("git.pull", { cwd: env.b, strategy: "force-merge" });
    assert.equal(r.status, "up-to-date");
  } finally {
    await env.cleanup();
  }
});

test("契约：git.push 返回 { message, remote, branch }", async () => {
  const env = await env2();
  try {
    await writeFile(path.join(env.a, "f.txt"), "9\n");
    await g(env.a, "commit", "-qam", "c9");
    const r = await call("git.push", { cwd: env.a });
    assert.deepEqual(Object.keys(r).sort(), ["branch", "message", "remote"]);
    assert.equal(typeof r.remote, "string");
    assert.equal(typeof r.branch, "string");
    assert.equal(typeof r.message, "string");
  } finally {
    await env.cleanup();
  }
});

test("契约：分叉的 data 字段名是 ahead/behind（前端文案直接读它）", async () => {
  const env = await env2();
  try {
    await writeFile(path.join(env.a, "f.txt"), "a2\n");
    await g(env.a, "commit", "-qam", "a2");
    await gTry(env.a, ["push"]);
    await writeFile(path.join(env.b, "f.txt"), "b2\n");
    await g(env.b, "commit", "-qam", "b2");

    await assert.rejects(
      () => call("git.pull", { cwd: env.b }),
      (e) => {
        assert.equal(e.wireCode, ErrorCode.GitDiverged);
        assert.equal(typeof e.data.ahead, "number", "data.ahead 必须是数字：" + JSON.stringify(e.data));
        assert.equal(typeof e.data.behind, "number", "data.behind 必须是数字：" + JSON.stringify(e.data));
        return true;
      },
    );
  } finally {
    await env.cleanup();
  }
});

test("契约：非快进的 data 字段名是 branch", async () => {
  const env = await env2();
  try {
    await writeFile(path.join(env.a, "f.txt"), "a3\n");
    await g(env.a, "commit", "-qam", "a3");
    await gTry(env.a, ["push"]);
    await writeFile(path.join(env.b, "f.txt"), "b3\n");
    await g(env.b, "commit", "-qam", "b3");

    await assert.rejects(
      () => call("git.push", { cwd: env.b }),
      (e) => {
        assert.equal(e.wireCode, ErrorCode.GitNonFastForward);
        assert.equal(e.data.branch, env.branch);
        return true;
      },
    );
  } finally {
    await env.cleanup();
  }
});

test("契约：无上游的 data 字段名是 remotes（数组）", async () => {
  const env = await env2();
  const c = path.join(env.base, "c");
  try {
    await initRepo(c);
    await g(c, "checkout", "-q", "-b", "lonely");
    await writeFile(path.join(c, "x.txt"), "x\n");
    await g(c, "add", ".");
    await g(c, "commit", "-qm", "c1");

    await assert.rejects(
      () => call("git.push", { cwd: c }),
      (e) => {
        assert.equal(e.wireCode, ErrorCode.GitNoUpstream);
        assert.ok(Array.isArray(e.data.remotes), "data.remotes 必须是数组：" + JSON.stringify(e.data));
        return true;
      },
    );
  } finally {
    await env.cleanup();
  }
});

test("契约：冲突的 data.conflicts 是文件路径数组（冲突横幅直接用）", async () => {
  const env = await env2();
  try {
    await writeFile(path.join(env.a, "f.txt"), "a4\n");
    await g(env.a, "commit", "-qam", "a4");
    await gTry(env.a, ["push"]);
    await writeFile(path.join(env.b, "f.txt"), "b4\n");
    await g(env.b, "commit", "-qam", "b4");

    await assert.rejects(
      () => call("git.pull", { cwd: env.b, strategy: "merge" }),
      (e) => {
        assert.equal(e.wireCode, ErrorCode.GitConflict);
        assert.ok(Array.isArray(e.data.conflicts));
        assert.deepEqual(e.data.conflicts, ["f.txt"]);
        return true;
      },
    );
  } finally {
    await env.cleanup();
  }
});

test("契约：git.opAbort 的 op 取值与 status.operation 的枚举完全一致", async () => {
  const env = await env2();
  try {
    // status.operation 可能出现的四个值，都必须能过 opAbort 的白名单
    for (const op of ["merge", "rebase", "cherry-pick", "revert"]) {
      // 没有在途操作时 opAbort 会报 git 错误，但不能是 bad-request（那说明白名单没放行）
      await assert.rejects(
        () => call("git.opAbort", { cwd: env.a, op }),
        (e) => {
          assert.notEqual(e.wireCode, ErrorCode.BadRequest, op + " 应在白名单内，实际被拒：" + e.message);
          return true;
        },
      );
    }
  } finally {
    await env.cleanup();
  }
});
