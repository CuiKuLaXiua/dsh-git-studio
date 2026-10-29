// 前端契约校验：直接调用 host 的 GIT_METHODS（不经过 HTTP），在一个临时仓库里
// 把前端用到的每个方法跑一遍，并断言**前端读取的字段名与形态**确实存在。
//
// 为什么在前端侧做这件事：esbuild 不检查类型，`apiCall<T>` 的 T 只是标注；
// 后端字段改名后前端不会构建失败，只会在界面上静默变成 undefined。这个脚本
// 就是把「前端假设的字段」变成可执行的断言。
//
// 运行：node build-tests.mjs && node tests/client-contract.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, rm, writeFile, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { GIT_METHODS } from "../lib-test/git-api.js";

/** 假的 ctx：sessionCwdOf 走进程 cwd，故用 cwd 提示把仓库定位指过去 */
function ctxFor(dir) {
  return { sessions: { get: async () => undefined } };
}

/**
 * 测试环境隔离（本机实测出来的坑，不是假设）：
 * 这台机器的 `%TEMP%` 在 `C:/Users/sky/AppData/Local/Temp`，而 `C:/Users/sky`
 * **本身是一个 git 仓库**。于是「在临时目录里造一个空目录」其实落在某个仓库内部：
 *   - `git.status` 会去扫用户主目录那棵树，30s 超时（host 报 git-timeout）
 *   - `git.init` 会认为「父仓库已存在」，行为不符合「全新目录」的预期
 * `GIT_CEILING_DIRECTORIES` 能把向上搜索封在父目录，host 的 runGit 继承
 * `process.env`，所以在测试进程里设置即可，不动产品代码。
 */
function isolateRepoSearch(dir) {
  process.env.GIT_CEILING_DIRECTORIES = path.dirname(dir);
}
function clearIsolation() {
  delete process.env.GIT_CEILING_DIRECTORIES;
}

async function tempRepo() {
  const dir = await mkdtemp(path.join(tmpdir(), "gs-contract-"));
  isolateRepoSearch(dir);
  const git = (...args) =>
    execFileSync("git", ["-C", dir, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  git("init", "-q");
  git("config", "user.email", "t@example.com");
  git("config", "user.name", "Tester");
  git("config", "commit.gpgsign", "false");
  // 默认分支名由用户 git 配置决定（本机是 master），测试不能写死 main。
  // 用 symbolic-ref 而不是 `rev-parse --abbrev-ref HEAD`：空仓库还没有 HEAD，
  // 后者直接 exit 128（这正是 host 用 symbolic-ref 判分支的原因）。
  const branch = git("symbolic-ref", "--short", "HEAD").trim();
  return { dir, git, branch };
}

/** 调用 host 方法；payload 里带 cwd 让仓库定位不依赖会话 */
function call(method, dir, payload = {}) {
  const fn = GIT_METHODS[method];
  if (!fn) throw new Error("host 没有方法：" + method);
  return fn(ctxFor(dir), { cwd: dir, ...payload });
}

test("git.status：前端依赖的字段全部存在（isRepo/root/branch/detached/unborn/upstream/operation/entries/truncated）", async () => {
  const repo = await tempRepo();
  try {
    // ── unborn（空仓库）──
    const unborn = await call("git.status", repo.dir);
    assert.equal(unborn.isRepo, true);
    assert.equal(unborn.unborn, true, "空仓库必须标 unborn，前端据此显示空态文案");
    assert.equal(typeof unborn.root, "string");
    assert.equal(typeof unborn.branch, "string");
    assert.equal(unborn.detached, false);
    assert.equal(unborn.upstream, null);
    assert.equal(unborn.operation, null);
    assert.deepEqual(unborn.entries, []);
    assert.equal(unborn.truncated, false);

    // ── 有改动后：entries 的每个字段 ──
    await writeFile(path.join(repo.dir, "a.txt"), "one\n");
    const st = await call("git.status", repo.dir);
    assert.equal(st.entries.length, 1);
    const e = st.entries[0];
    assert.equal(e.path, "a.txt");
    assert.equal(e.xy, "??");
    assert.equal(e.conflict, false);
    assert.equal(e.origPath, null);
  } finally {
    await rm(repo.dir, { recursive: true, force: true });
  }
});

test("git.init：非仓库 → isRepo:false；init 后返回 root/branch（前端空态按钮用）", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "gs-init-"));
  isolateRepoSearch(dir);
  try {
    const before = await call("git.status", dir);
    assert.deepEqual(before, { isRepo: false });

    const init = await call("git.init", dir);
    assert.equal(typeof init.root, "string");
    assert.equal(typeof init.branch, "string");
    assert.ok(init.branch.length > 0, "init 后必须能拿到分支名（前端拿它做提示）");

    const after = await call("git.status", dir);
    assert.equal(after.isRepo, true);
    // 不带 -b：分支名应等于用户 init.defaultBranch 配置（不能硬编码 main）
    assert.equal(after.branch, init.branch);
  } finally {
    clearIsolation();
    await rm(dir, { recursive: true, force: true });
  }
});

test("git.stage / git.unstage：空仓库也能取消暂存（前端空态的第一步就是它）", async () => {
  const repo = await tempRepo();
  try {
    await writeFile(path.join(repo.dir, "a.txt"), "one\n");
    assert.deepEqual(await call("git.stage", repo.dir, { paths: ["a.txt"] }), { ok: true });

    let st = await call("git.status", repo.dir);
    assert.equal(st.entries[0].xy, "A ", "暂存后 XY 左侧应为 A");

    // unborn 仓库没有 HEAD：这是 Chief 补充 1 的场景
    assert.deepEqual(await call("git.unstage", repo.dir, { paths: ["a.txt"] }), { ok: true });
    st = await call("git.status", repo.dir);
    assert.equal(st.entries[0].xy, "??", "取消暂存后应回到未跟踪");
  } finally {
    await rm(repo.dir, { recursive: true, force: true });
  }
});

test("git.stage：默认拒绝冲突路径并给 data.conflicts（前端据此提示文件名）", async () => {
  const repo = await tempRepo();
  try {
    await mkdir(path.join(repo.dir, "src"), { recursive: true });
    await writeFile(path.join(repo.dir, "src/a.txt"), "base\n");
    repo.git("add", ".");
    repo.git("commit", "-qm", "base");
    repo.git("checkout", "-q", "-b", "side");
    await writeFile(path.join(repo.dir, "src/a.txt"), "side\n");
    repo.git("commit", "-qam", "side");
    // 默认分支名由用户配置决定（本机 master），用采集到的名字切回，不写死 main
    repo.git("checkout", "-q", repo.branch);
    await writeFile(path.join(repo.dir, "src/a.txt"), "main\n");
    repo.git("commit", "-qam", "main");
    // 制造冲突（merge 失败是预期的）
    try {
      repo.git("merge", "side");
    } catch {
      /* 冲突即预期 */
    }

    const st = await call("git.status", repo.dir);
    const conflict = st.entries.find((x) => x.path === "src/a.txt");
    assert.ok(conflict, "合并冲突后应出现在 entries 里");
    assert.equal(conflict.conflict, true, "conflict 标志必须为 true（前端冲突区靠它）");
    assert.ok(["UU", "AA"].includes(conflict.xy));

    await assert.rejects(
      () => call("git.stage", repo.dir, { paths: ["src/a.txt"] }),
      (err) => {
        assert.equal(err.wireCode, "bad-request");
        assert.ok(Array.isArray(err.data?.conflicts), "必须带 data.conflicts");
        assert.deepEqual(err.data.conflicts, ["src/a.txt"]);
        return true;
      },
    );

    // 显式 allowConflict 才放行
    assert.deepEqual(
      await call("git.stage", repo.dir, { paths: ["src/a.txt"], allowConflict: true }),
      { ok: true },
    );

    // 冲突 diff 是 combined diff（@@@ 段），前端解析器必须认
    const d = await call("git.diff", repo.dir, { path: "src/a.txt", staged: false });
    assert.equal(typeof d.patch, "string");
  } finally {
    await rm(repo.dir, { recursive: true, force: true });
  }
});

test("git.log / git.commitFiles / git.commitDiff：历史两级钻取读的字段", async () => {
  const repo = await tempRepo();
  try {
    await writeFile(path.join(repo.dir, "a.txt"), "one\n");
    repo.git("add", ".");
    repo.git("commit", "-qm", "first");

    // unborn 分支已被采集过；这里测正常历史
    const log = await call("git.log", repo.dir, { skip: 0 });
    assert.equal(log.unborn, false);
    assert.equal(typeof log.page, "number");
    assert.equal(log.entries.length, 1);
    const entry = log.entries[0];
    for (const k of ["hash", "hashFull", "subject", "author", "date", "refs"]) {
      assert.equal(typeof entry[k], "string", "LogEntry 缺字段 " + k);
    }
    assert.equal(entry.subject, "first");

    const files = await call("git.commitFiles", repo.dir, { commit: entry.hash });
    assert.equal(files.merge, false);
    assert.equal(typeof files.base, "string");
    assert.equal(files.files.length, 1);
    const f = files.files[0];
    assert.equal(f.path, "a.txt");
    assert.ok(["A", "M", "D", "R", "C", "T"].includes(f.status), "status 必须是单字母枚举");
    assert.equal(f.additions, 1);
    assert.equal(f.deletions, 0);

    const diff = await call("git.commitDiff", repo.dir, { commit: entry.hash, path: "a.txt" });
    assert.equal(typeof diff.base, "string");
    assert.match(diff.patch, /\+one/, "patch 应包含新增行");
  } finally {
    await rm(repo.dir, { recursive: true, force: true });
  }
});

test("git.branch / git.checkout：分支菜单读的字段 + 非法分支名被拒", async () => {
  const repo = await tempRepo();
  try {
    await writeFile(path.join(repo.dir, "a.txt"), "one\n");
    repo.git("add", ".");
    repo.git("commit", "-qm", "first");

    const b1 = await call("git.branch", repo.dir);
    assert.equal(typeof b1.current, "string");
    assert.ok(Array.isArray(b1.names));
    assert.ok(Array.isArray(b1.remotes), "remotes 必须是数组（P1 无上游时给用户选）");
    assert.ok(b1.names.includes(b1.current));

    // 新建
    const created = await call("git.checkout", repo.dir, { branch: "feat/x", create: true });
    assert.equal(created.branch, "feat/x");
    let st = await call("git.status", repo.dir);
    assert.equal(st.branch, "feat/x");

    // 切回
    const back = await call("git.checkout", repo.dir, { branch: b1.current });
    assert.equal(back.branch, b1.current);
    st = await call("git.status", repo.dir);
    assert.equal(st.branch, b1.current);

    // 非法分支名：不能被 git 当 flag 吃掉（§3.5 guardRefName）
    for (const bad of ["-f", "--force", "a..b", "x.lock", ""]) {
      await assert.rejects(
        () => call("git.checkout", repo.dir, { branch: bad }),
        (err) => {
          assert.equal(err.wireCode, "bad-request", "分支名 " + JSON.stringify(bad) + " 应被拒");
          return true;
        },
      );
    }
  } finally {
    await rm(repo.dir, { recursive: true, force: true });
  }
});

test("git.commit：成功返回 ok；空信息被拒（提交框的前端校验与后端一致）", async () => {
  const repo = await tempRepo();
  try {
    await writeFile(path.join(repo.dir, "a.txt"), "one\n");
    repo.git("add", ".");
    await assert.rejects(
      () => call("git.commit", repo.dir, { message: "   " }),
      (err) => {
        assert.equal(err.wireCode, "bad-request");
        return true;
      },
    );
    const okRes = await call("git.commit", repo.dir, { message: "first" });
    assert.equal(okRes.ok, true);
    const log = await call("git.log", repo.dir, { skip: 0 });
    assert.equal(log.entries.length, 1);
  } finally {
    await rm(repo.dir, { recursive: true, force: true });
  }
});

test("git.discard：未跟踪走 clean、已跟踪走 checkout（破坏性操作的后端面）", async () => {
  const repo = await tempRepo();
  try {
    await writeFile(path.join(repo.dir, "tracked.txt"), "v1\n");
    repo.git("add", ".");
    repo.git("commit", "-qm", "first");
    await writeFile(path.join(repo.dir, "tracked.txt"), "v2\n");
    await writeFile(path.join(repo.dir, "loose.txt"), "loose\n");

    assert.deepEqual(await call("git.discard", repo.dir, { paths: ["tracked.txt"] }), { ok: true });
    let st = await call("git.status", repo.dir);
    assert.equal(st.entries.length, 1);
    assert.equal(st.entries[0].path, "loose.txt");

    assert.deepEqual(await call("git.discard", repo.dir, { paths: ["loose.txt"], untracked: true }), {
      ok: true,
    });
    st = await call("git.status", repo.dir);
    assert.deepEqual(st.entries, []);
  } finally {
    await rm(repo.dir, { recursive: true, force: true });
  }
});
