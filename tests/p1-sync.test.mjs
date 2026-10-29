// P1 同步能力的集成测试：fetch / pull / push / opAbort。
//
// 全部用本地 bare 仓库当「远端」（file:// 走 git 的原生 transport），所以不需要
// 真实网络、不会因为断网或代理失败。这也让「认证失败」这类依赖网络的场景只在
// classifyGitError 单测里覆盖（那里验证文案归类），集成测试不去碰真凭据。
import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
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

/**
 * 造「一个 bare 远端 + 两个克隆」的环境。
 * 返回 { remote, a, b, branch, git, cleanup }
 *   a 已推到远端并设好上游；b 是独立克隆、也设好上游
 */
async function makeRemoteEnv() {
  const base = await mkdtemp(path.join(await nonRepoBase(), "net-"));
  const remote = path.join(base, "remote.git");
  const a = path.join(base, "a");
  const b = path.join(base, "b");
  await g(base, "init", "--bare", "-q", remote);

  const branch = await initRepo(a);
  await writeFile(path.join(a, "f.txt"), "1\n");
  await g(a, "add", ".");
  await g(a, "commit", "-qm", "c1");
  await g(a, "remote", "add", "origin", remote);
  const r = await gTry(a, ["push", "-u", "origin", branch]);
  assert.equal(r.exitCode, 0, "初始化远端失败：" + r.stderr);

  // b 用 clone 才有正确的 remote 配置（clone 自带 origin + 上游）
  const clone = await gTry(base, ["clone", "-q", remote, b]);
  assert.equal(clone.exitCode, 0, "克隆失败：" + clone.stderr);
  await g(b, "config", "user.name", "T");
  await g(b, "config", "user.email", "t@example.com");
  await g(b, "config", "commit.gpgsign", "false");

  return {
    base,
    remote,
    a,
    b,
    branch,
    git: g,
    gitTry: gTry,
    cleanup: () => rm(base, { recursive: true, force: true }),
  };
}

// ── git.fetch ──

test("fetch: 成功返回 message 与重算后的 upstream", async () => {
  const env = await makeRemoteEnv();
  try {
    const r = await call("git.fetch", { cwd: env.b });
    assert.equal(typeof r.message, "string");
    assert.ok(r.message.length > 0, "message 不能是空串：" + JSON.stringify(r));
    assert.ok(r.upstream, "应顺带给出 upstream");
    assert.equal(r.upstream.name, "origin/" + env.branch);
    assert.equal(r.upstream.ahead, 0);
    assert.equal(r.upstream.behind, 0);
  } finally {
    await env.cleanup();
  }
});

test("fetch: 远端有新提交时 behind 增加", async () => {
  const env = await makeRemoteEnv();
  try {
    // a 推一个新提交
    await writeFile(path.join(env.a, "f.txt"), "2\n");
    await g(env.a, "commit", "-qam", "c2");
    assert.equal((await gTry(env.a, ["push"])).exitCode, 0);

    const r = await call("git.fetch", { cwd: env.b });
    assert.equal(r.upstream.behind, 1, "b 应落后 1：" + JSON.stringify(r.upstream));
    assert.equal(r.upstream.ahead, 0);
  } finally {
    await env.cleanup();
  }
});

test("fetch: 不存在的远端名被拒（guardRefName 前置）", async () => {
  const env = await makeRemoteEnv();
  try {
    await assert.rejects(
      () => call("git.fetch", { cwd: env.b, remote: "--all" }),
      (e) => e.wireCode === ErrorCode.BadRequest,
      "远端名不能被当 flag 吃掉",
    );
    await assert.rejects(
      () => call("git.fetch", { cwd: env.b, remote: "ghost" }),
      (e) => {
        assert.ok(e.wireCode === ErrorCode.GitError, "未知远端应是可读 git 错误，实际：" + e.wireCode);
        assert.ok(e.message.length > 0);
        return true;
      },
    );
  } finally {
    await env.cleanup();
  }
});

// ── git.pull ──

test("pull: 已是最新时返回 up-to-date", async () => {
  const env = await makeRemoteEnv();
  try {
    const r = await call("git.pull", { cwd: env.b });
    assert.equal(r.status, "up-to-date");
    assert.ok(r.message.length > 0);
    assert.ok(r.upstream);
  } finally {
    await env.cleanup();
  }
});

test("pull: 远端前进时快进到最新", async () => {
  const env = await makeRemoteEnv();
  try {
    await writeFile(path.join(env.a, "f.txt"), "2\n");
    await g(env.a, "commit", "-qam", "c2");
    assert.equal((await gTry(env.a, ["push"])).exitCode, 0);

    const r = await call("git.pull", { cwd: env.b });
    assert.equal(r.status, "fast-forward", "实际：" + JSON.stringify(r));
    assert.equal(r.upstream.behind, 0);
    // 工作区真的更新了
    const content = await g(env.b, "show", "HEAD:f.txt");
    assert.match(content, /2/);
  } finally {
    await env.cleanup();
  }
});

test("pull: 分叉时返回 git-diverged + ahead/behind（不自动 merge）", async () => {
  const env = await makeRemoteEnv();
  try {
    // 两边各提交一次：a 推成功，b 停在本地提交
    await writeFile(path.join(env.a, "f.txt"), "a2\n");
    await g(env.a, "commit", "-qam", "a2");
    assert.equal((await gTry(env.a, ["push"])).exitCode, 0);

    await writeFile(path.join(env.b, "f.txt"), "b2\n");
    await g(env.b, "commit", "-qam", "b2");

    await assert.rejects(
      () => call("git.pull", { cwd: env.b }),
      (e) => {
        assert.equal(e.wireCode, ErrorCode.GitDiverged, "实际：" + e.wireCode + " / " + e.message);
        assert.equal(e.data.ahead, 1);
        assert.equal(e.data.behind, 1);
        return true;
      },
    );
    // 关键：默认 ff-only 不得擅自 merge
    const parents = await g(env.b, "rev-list", "--parents", "-n", "1", "HEAD");
    assert.equal(parents.trim().split(/\s+/).length, 2, "HEAD 不该变成 merge 提交：" + parents);
  } finally {
    await env.cleanup();
  }
});

test("pull: strategy=rebase 分叉时可成功（返回 rebased）", async () => {
  const env = await makeRemoteEnv();
  try {
    await writeFile(path.join(env.a, "g.txt"), "a2\n");
    await g(env.a, "add", ".");
    await g(env.a, "commit", "-qm", "a2");
    assert.equal((await gTry(env.a, ["push"])).exitCode, 0);

    await writeFile(path.join(env.b, "b.txt"), "b2\n");
    await g(env.b, "add", ".");
    await g(env.b, "commit", "-qm", "b2");

    const r = await call("git.pull", { cwd: env.b, strategy: "rebase" });
    assert.equal(r.status, "rebased", "实际：" + JSON.stringify(r));
    // 变基后历史是线性的
    const parents = await g(env.b, "rev-list", "--parents", "-n", "1", "HEAD");
    assert.equal(parents.trim().split(/\s+/).length, 2, "变基不该留下 merge 提交");
  } finally {
    await env.cleanup();
  }
});

test("pull: 冲突时返回 git-conflict + data.conflicts（是状态不是失败）", async () => {
  const env = await makeRemoteEnv();
  try {
    // 同一文件同一行：a 先推，b 本地改，pull --no-rebase 必冲突
    await writeFile(path.join(env.a, "f.txt"), "a2\n");
    await g(env.a, "commit", "-qam", "a2");
    assert.equal((await gTry(env.a, ["push"])).exitCode, 0);

    await writeFile(path.join(env.b, "f.txt"), "b2\n");
    await g(env.b, "commit", "-qam", "b2");

    await assert.rejects(
      () => call("git.pull", { cwd: env.b, strategy: "merge" }),
      (e) => {
        assert.equal(e.wireCode, ErrorCode.GitConflict, "实际：" + e.wireCode + " / " + e.message);
        assert.deepEqual(e.data.conflicts, ["f.txt"], "必须给冲突文件列表：" + JSON.stringify(e.data));
        return true;
      },
    );

    // 冲突后能用 opAbort 解困（P1 唯一解困入口）
    const s = await call("git.status", { cwd: env.b });
    assert.equal(s.operation, "merge", "应识别为在途 merge：" + s.operation);
    await call("git.opAbort", { cwd: env.b, op: "merge" });
    const after = await call("git.status", { cwd: env.b });
    assert.equal(after.operation, null);
    assert.equal(after.entries.filter((e) => e.conflict).length, 0, "中止后冲突应消失");
  } finally {
    await env.cleanup();
  }
});

test("pull: 无上游时给出 git-no-upstream（不猜远端）", async () => {
  const env = await makeRemoteEnv();
  const c = path.join(env.base, "c");
  try {
    await initRepo(c);
    await writeFile(path.join(c, "x.txt"), "x\n");
    await g(c, "add", ".");
    await g(c, "commit", "-qm", "c1");
    await g(c, "remote", "add", "origin", env.remote);

    await assert.rejects(
      () => call("git.pull", { cwd: c }),
      (e) => {
        assert.equal(e.wireCode, ErrorCode.GitNoUpstream, "实际：" + e.wireCode + " / " + e.message);
        return true;
      },
    );
  } finally {
    await env.cleanup();
  }
});

// ── git.push ──

test("push: 有上游时直接推送", async () => {
  const env = await makeRemoteEnv();
  try {
    await writeFile(path.join(env.a, "f.txt"), "3\n");
    await g(env.a, "commit", "-qam", "c3");
    const r = await call("git.push", { cwd: env.a });
    assert.equal(r.remote, "origin");
    assert.equal(r.branch, env.branch);
    assert.equal(typeof r.message, "string");
    assert.ok(r.message.length > 0);
    // 远端确实前进
    const remoteHead = await g(env.remote, "rev-parse", "refs/heads/" + env.branch);
    const localHead = await g(env.a, "rev-parse", "HEAD");
    assert.equal(remoteHead.trim(), localHead.trim());
  } finally {
    await env.cleanup();
  }
});

test("push: 非快进被拒 → git-non-fast-forward + data.branch", async () => {
  const env = await makeRemoteEnv();
  try {
    // a 推新提交，b 原地也提交 → b 推送必被拒
    await writeFile(path.join(env.a, "f.txt"), "a2\n");
    await g(env.a, "commit", "-qam", "a2");
    assert.equal((await gTry(env.a, ["push"])).exitCode, 0);

    await writeFile(path.join(env.b, "f.txt"), "b2\n");
    await g(env.b, "commit", "-qam", "b2");

    await assert.rejects(
      () => call("git.push", { cwd: env.b }),
      (e) => {
        assert.equal(e.wireCode, ErrorCode.GitNonFastForward, "实际：" + e.wireCode + " / " + e.message);
        assert.equal(e.data.branch, env.branch);
        return true;
      },
    );
    // 关键：绝不偷偷 force——远端仍是 a 的提交
    const remoteHead = (await g(env.remote, "rev-parse", "refs/heads/" + env.branch)).trim();
    const aHead = (await g(env.a, "rev-parse", "HEAD")).trim();
    assert.equal(remoteHead, aHead, "被拒后远端不得被改写");
  } finally {
    await env.cleanup();
  }
});

test("push: 恰好一个远端且无上游时自动 -u（setUpstream）", async () => {
  const env = await makeRemoteEnv();
  const c = path.join(env.base, "c");
  try {
    await initRepo(c);
    // 用独立分支名：c 若也叫 master，会与远端已有历史非快进而被拒，
    // 测不到「自动选远端 + 设上游」这条逻辑
    await g(c, "checkout", "-q", "-b", "topic-c");
    await writeFile(path.join(c, "x.txt"), "x\n");
    await g(c, "add", ".");
    await g(c, "commit", "-qm", "c1");
    await g(c, "remote", "add", "origin", env.remote);

    const r = await call("git.push", { cwd: c });
    assert.equal(r.remote, "origin", "唯一远端应被自动采用");
    assert.equal(r.branch, "topic-c");

    // 推送后上游已设置好
    const s = await call("git.status", { cwd: c });
    assert.ok(s.upstream, "推送后应建立上游：" + JSON.stringify(s.upstream));
    assert.equal(s.upstream.name, "origin/topic-c");
  } finally {
    await env.cleanup();
  }
});

test("push: 无远端 → git-no-upstream 且 data.remotes 为空数组", async () => {
  const env = await makeRemoteEnv();
  const c = path.join(env.base, "c");
  try {
    await initRepo(c);
    await writeFile(path.join(c, "x.txt"), "x\n");
    await g(c, "add", ".");
    await g(c, "commit", "-qm", "c1");

    await assert.rejects(
      () => call("git.push", { cwd: c }),
      (e) => {
        assert.equal(e.wireCode, ErrorCode.GitNoUpstream);
        assert.deepEqual(e.data.remotes, [], "没有远端时给空数组而不是 undefined");
        return true;
      },
    );
  } finally {
    await env.cleanup();
  }
});

test("push: 多个远端且无上游 → git-no-upstream + 可选远端列表（不猜）", async () => {
  const env = await makeRemoteEnv();
  const c = path.join(env.base, "c");
  try {
    await initRepo(c);
    // 同上：独立分支名，避免与远端已有历史非快进
    await g(c, "checkout", "-q", "-b", "topic-multi");
    await writeFile(path.join(c, "x.txt"), "x\n");
    await g(c, "add", ".");
    await g(c, "commit", "-qm", "c1");
    await g(c, "remote", "add", "origin", env.remote);
    await g(c, "remote", "add", "upstream", env.remote);

    await assert.rejects(
      () => call("git.push", { cwd: c }),
      (e) => {
        assert.equal(e.wireCode, ErrorCode.GitNoUpstream);
        assert.deepEqual([...e.data.remotes].sort(), ["origin", "upstream"], "必须让用户选，不能猜");
        return true;
      },
    );

    // 显式指定远端就能推
    const r = await call("git.push", { cwd: c, remote: "origin" });
    assert.equal(r.remote, "origin");
  } finally {
    await env.cleanup();
  }
});

test("push: unborn 仓库拒绝（没有提交可推）", async () => {
  const env = await makeRemoteEnv();
  const c = path.join(env.base, "c");
  try {
    await initRepo(c);
    await g(c, "remote", "add", "origin", env.remote);
    await assert.rejects(
      () => call("git.push", { cwd: c }),
      (e) => e.wireCode === ErrorCode.BadRequest,
    );
  } finally {
    await env.cleanup();
  }
});

test("push: 参数不合法被拒（远端名/分支名过守卫）", async () => {
  const env = await makeRemoteEnv();
  try {
    await assert.rejects(
      () => call("git.push", { cwd: env.a, remote: "-f" }),
      (e) => e.wireCode === ErrorCode.BadRequest,
    );
    await assert.rejects(
      () => call("git.push", { cwd: env.a, branch: "--force-with-lease" }),
      (e) => e.wireCode === ErrorCode.BadRequest,
      "force 相关字样必须过不了守卫",
    );
  } finally {
    await env.cleanup();
  }
});

// ── git.opAbort ──

test("opAbort: 非法 op 被拒（白名单，不接受自由文本）", async () => {
  const env = await makeRemoteEnv();
  try {
    for (const bad of ["--hard", "reset", "", undefined, 1, "merge; rm -rf /"]) {
      await assert.rejects(
        () => call("git.opAbort", { cwd: env.a, op: bad }),
        (e) => e.wireCode === ErrorCode.BadRequest,
        JSON.stringify(bad),
      );
    }
  } finally {
    await env.cleanup();
  }
});

test("opAbort: 没有在途操作时给出可读错误而不是静默成功", async () => {
  const env = await makeRemoteEnv();
  try {
    await assert.rejects(
      () => call("git.opAbort", { cwd: env.a, op: "merge" }),
      (e) => {
        assert.ok(e.wireCode, "应带错误码");
        assert.ok(e.message.length > 0, "应有可读文案：" + e.message);
        return true;
      },
    );
  } finally {
    await env.cleanup();
  }
});

// ── 输出浓缩（前端「正在推送…」后的反馈文案来源）──

test("summarizeNetworkOutput: 丢掉 URL/进度/hint，保留结果行与冲突行", async () => {
  const { summarizeNetworkOutput } = await import("../lib-test/git-api.js");
  const stdout = [
    "Auto-merging f.txt",
    "CONFLICT (content): Merge conflict in f.txt",
    "Automatic merge failed; fix conflicts and then commit the result.",
  ].join("\n");
  const stderr = [
    "From C:\\repo\\remote",
    "   b85a850..aa31c17  master     -> origin/master",
    "Receiving objects: 100% (3/3), done.",
    "hint: Updates were rejected because the tip of your current branch is behind",
  ].join("\n");
  const text = summarizeNetworkOutput(stdout, stderr);
  assert.match(text, /CONFLICT/, "冲突行必须保留：" + text);
  assert.ok(!text.includes("C:\\repo\\remote"), "远端 URL 不该出现在提示里：" + text);
  assert.ok(!/hint:/.test(text), "hint 引导不该透给用户：" + text);
  assert.ok(!/Receiving objects/.test(text), "进度行不该透给用户：" + text);
  assert.match(text, /master\s+->\s+origin\/master/, "结果行应保留：" + text);
});

test("summarizeNetworkOutput: 全是噪音时返回空串（由调用方给默认文案）", async () => {
  const { summarizeNetworkOutput } = await import("../lib-test/git-api.js");
  assert.equal(summarizeNetworkOutput("", "From /x\nTo /y\nReceiving objects: 100%"), "");
});

test("一次只有一条写/网络命令在跑：并发 push 不产生锁错误", async () => {
  const env = await makeRemoteEnv();
  try {
    await writeFile(path.join(env.a, "f.txt"), "4\n");
    await g(env.a, "commit", "-qam", "c4");
    // 同时发两个 push：串行队列应让第二个等第一个结束
    const results = await Promise.allSettled([
      call("git.push", { cwd: env.a }),
      call("git.push", { cwd: env.a }),
    ]);
    for (const r of results) {
      if (r.status === "rejected") {
        // 第二个可能因为「无新内容可推」而报错，但绝不能是 index.lock
        assert.notEqual(r.reason?.wireCode, ErrorCode.GitLocked, "不该出现 index.lock：" + r.reason?.message);
      }
    }
    assert.ok(results.some((r) => r.status === "fulfilled"), "至少一次推送应成功");
  } finally {
    await env.cleanup();
  }
});
