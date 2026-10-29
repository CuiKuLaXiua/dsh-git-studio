// 方案 §4.11 验收清单的**后端可验证部分**，逐条变成断言。
// 清单里属于前端的行为（键盘全流程、红徽标、两列行号渲染）不在这里测，
// 但它们的**数据前提**在这里钉死：没有这些字段/错误码，前端那几条就无法通过。
import assert from "node:assert/strict";
import { test } from "node:test";
import { writeFile } from "node:fs/promises";
import path from "node:path";

import { GIT_METHODS } from "../lib-test/git-api.js";
import { ErrorCode } from "../lib-test/protocol.js";
import { makeConflictRepo, makeNonRepo, makeRepo } from "./helpers.mjs";

const ctx = {};
const call = (method, payload) => GIT_METHODS[method](ctx, payload);

test("§4.11-1 空仓库：init 后进入可用状态（前端空态按钮的数据面）", async () => {
  const plain = await makeNonRepo();
  try {
    const before = await call("git.status", { cwd: plain.dir });
    assert.deepEqual(before, { isRepo: false }, "非仓库必须是干净的 { isRepo:false }");

    const r = await call("git.init", { cwd: plain.dir });
    assert.equal(path.resolve(r.root), path.resolve(plain.dir));
    assert.ok(r.branch.length > 0);

    const after = await call("git.status", { cwd: plain.dir });
    assert.equal(after.isRepo, true, "init 后应进入变更视图");
    assert.equal(after.unborn, true, "空仓库必须标 unborn");
    assert.deepEqual(after.entries, []);
  } finally {
    await plain.cleanup();
  }
});

test("§4.11-2 分支：可列出、可切换、非法名被拒", async () => {
  const repo = await makeRepo();
  try {
    await call("git.checkout", { cwd: repo.dir, branch: "topic", create: true });
    const b = await call("git.branch", { cwd: repo.dir });
    assert.ok(b.names.includes("topic"), "新分支应出现在列表：" + JSON.stringify(b.names));
    assert.equal(b.current, "topic");

    await call("git.checkout", { cwd: repo.dir, branch: repo.branch });
    assert.equal((await call("git.status", { cwd: repo.dir })).branch, repo.branch, "切换后头部数据应更新");

    await assert.rejects(
      () => call("git.checkout", { cwd: repo.dir, branch: "--detach" }),
      (e) => e.wireCode === ErrorCode.BadRequest,
      "非法分支名必须被拒（bad-request）",
    );
  } finally {
    await repo.cleanup();
  }
});

test("§4.11-3 冲突：区置顶的数据 + 「全部暂存」绝不碰冲突文件", async () => {
  const repo = await makeConflictRepo();
  try {
    const s = await call("git.status", { cwd: repo.dir });
    const conflicts = s.entries.filter((e) => e.conflict);
    assert.equal(conflicts.length, 1, JSON.stringify(s.entries));
    assert.equal(conflicts[0].path, "src/a.txt");
    assert.equal(s.operation, "merge", "横幅需要 operation 才能说「合并进行中」");

    // 「全部暂存」= 前端把当前所有变更路径一起传上来（含冲突文件）
    const allPaths = s.entries.map((e) => e.path);
    assert.ok(allPaths.includes("src/a.txt"));
    await assert.rejects(
      () => call("git.stage", { cwd: repo.dir, paths: allPaths }),
      (e) => {
        assert.equal(e.wireCode, ErrorCode.BadRequest);
        assert.deepEqual(e.data.conflicts, ["src/a.txt"], "只报冲突文件，不该报其他路径");
        return true;
      },
    );
    // 关键：被拒后 index 未被污染——冲突文件仍是未合并状态
    const still = await call("git.status", { cwd: repo.dir });
    assert.equal(still.entries.filter((e) => e.conflict).length, 1, "被拒的暂存不得改变冲突状态");

    // 解决后显式 allowConflict → 冲突消失
    await writeFile(path.join(repo.dir, "src/a.txt"), "resolved\n");
    await call("git.stage", { cwd: repo.dir, paths: ["src/a.txt"], allowConflict: true });
    const done = await call("git.status", { cwd: repo.dir });
    assert.equal(done.entries.filter((e) => e.conflict).length, 0);
  } finally {
    await repo.cleanup();
  }
});

test("§4.11-4 真行号的数据源：新增文件 patch 是 -0,0 侧", async () => {
  const repo = await makeRepo();
  try {
    await writeFile(path.join(repo.dir, "n2.txt"), "x\ny\n");
    await repo.git("add", "n2.txt");
    await repo.git("commit", "-qm", "add new");
    const head = (await repo.git("rev-parse", "HEAD")).trim();
    const parent = (await repo.git("rev-parse", "HEAD^")).trim();

    const r = await call("git.commitDiff", { cwd: repo.dir, commit: head, path: "n2.txt" });
    // 新增文件：旧侧计数为 0（前端解析器必须据此把旧列渲染成空，而不是从 1 起）
    assert.match(r.patch, /^@@ -0,0 \+1,2 @@/m, "新增文件应是 -0,0：" + r.patch);
    assert.equal(r.base, parent);
  } finally {
    await repo.cleanup();
  }
});

test("§4.11-5 历史两级钻取：提交 → 文件列表（含增删行数）→ 该文件 patch", async () => {
  const repo = await makeRepo();
  try {
    await writeFile(path.join(repo.dir, "a.txt"), "one\ntwo\nthree\nfour\nfive\n");
    await writeFile(path.join(repo.dir, "b.txt"), "new\n");
    await repo.git("add", ".");
    await repo.git("commit", "-qm", "二");

    const log = await call("git.log", { cwd: repo.dir });
    assert.equal(log.entries[0].subject, "二");

    const files = await call("git.commitFiles", { cwd: repo.dir, commit: log.entries[0].hash });
    const a = files.files.find((f) => f.path === "a.txt");
    const b = files.files.find((f) => f.path === "b.txt");
    assert.equal(a.additions, 2, "a.txt 应 +2");
    assert.equal(a.deletions, 0);
    assert.equal(b.status, "A");
    assert.equal(b.additions, 1);

    const patch = await call("git.commitDiff", { cwd: repo.dir, commit: log.entries[0].hash, path: "a.txt" });
    assert.match(patch.patch, /^\+four$/m);
  } finally {
    await repo.cleanup();
  }
});

test("§4.11-7 错误可读：未知提交是 not-found、锁冲突是 git-locked", async () => {
  const repo = await makeRepo();
  try {
    await assert.rejects(
      () => call("git.commitFiles", { cwd: repo.dir, commit: "0123456789" }),
      (e) => e.wireCode === ErrorCode.NotFound && e.message.length > 0,
    );

    // 手动占住 index.lock：git 应报锁冲突，且错误码不是笼统的 git-error
    const lock = path.join(repo.dir, ".git", "index.lock");
    await writeFile(lock, "");
    try {
      await assert.rejects(
        () => call("git.stage", { cwd: repo.dir, paths: ["a.txt"] }),
        (e) => {
          assert.equal(e.wireCode, ErrorCode.GitLocked, "实际：" + e.wireCode + " / " + e.message);
          return true;
        },
      );
    } finally {
      await repo.gitTry("rm", "-f", "--cached", "--ignore-unmatch", "a.txt");
      await writeFile(path.join(repo.dir, "a.txt"), "one\ntwo\nthree\n");
    }
  } finally {
    await repo.cleanup();
  }
});
