// git-run 与 git-queue 的单测：错误归类、超时、exit1 语义、串行语义。
import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { classifyGitError, parseConflictPaths, runGit, runGitFull } from "../lib-test/git-run.js";
import { pendingLockCount, withRepoLock } from "../lib-test/git-queue.js";
import { ErrorCode } from "../lib-test/protocol.js";

// ── classifyGitError ──

test("classifyGitError: index.lock → git-locked", () => {
  assert.equal(
    classifyGitError("fatal: Unable to create 'D:/r/.git/index.lock': File exists.", 128),
    ErrorCode.GitLocked,
  );
});

test("classifyGitError: 认证失败几种文案 → git-auth", () => {
  const samples = [
    "fatal: could not read Username for 'https://github.com': terminal prompts disabled",
    "remote: Authentication failed for 'https://x'",
    "git@github.com: Permission denied (publickey).",
  ];
  for (const s of samples) assert.equal(classifyGitError(s, 128), ErrorCode.GitAuth, s);
});

test("classifyGitError: 冲突 → git-conflict", () => {
  assert.equal(classifyGitError("CONFLICT (content): Merge conflict in a.txt", 1), ErrorCode.GitConflict);
  assert.equal(classifyGitError("error: Your local changes would be overwritten", 1), ErrorCode.GitError);
});

test("classifyGitError: push 被拒 → git-non-fast-forward", () => {
  assert.equal(
    classifyGitError(" ! [rejected]        main -> main (non-fast-forward)", 1),
    ErrorCode.GitNonFastForward,
  );
});

test("classifyGitError: 无上游 → git-no-upstream", () => {
  assert.equal(
    classifyGitError("fatal: The current branch main has no upstream branch.", 128),
    ErrorCode.GitNoUpstream,
  );
});

test("classifyGitError: 未知 → git-error（兜底不吞）", () => {
  assert.equal(classifyGitError("something odd happened", 2), ErrorCode.GitError);
});

test("classifyGitError: --ff-only 分叉 → git-diverged", () => {
  // 实测原文（git 2.45 Windows）
  const stderr =
    "hint: Diverging branches can't be fast-forwarded, you need to either:\n" +
    "hint:\n" +
    "hint: \tgit merge --no-ff\n" +
    "fatal: Not possible to fast-forward, aborting.\n";
  assert.equal(classifyGitError(stderr, 128), ErrorCode.GitDiverged);
});

test("classifyGitError: 冲突信息在 stdout 时也能识别（pull 实测）", () => {
  // 实测：git pull 把 CONFLICT 写在 stdout，stderr 只有远端进度
  const stderr = "From /path/to/remote\n   b85a850..aa31c17  master     -> origin/master\n";
  const stdout = "Auto-merging f.txt\nCONFLICT (content): Merge conflict in f.txt\nAutomatic merge failed; fix conflicts and then commit the result.\n";
  assert.equal(classifyGitError(stderr, 1, stdout), ErrorCode.GitConflict);
});

test("classifyGitError: 没有 push 目标 → git-no-upstream", () => {
  const stderr =
    "fatal: No configured push destination.\n" +
    "Either specify the URL from the command-line or configure a remote repository using\n\n" +
    "    git remote add <name> <url>\n";
  assert.equal(classifyGitError(stderr, 128), ErrorCode.GitNoUpstream);
});

test("classifyGitError: pull 无跟踪分支 → git-no-upstream", () => {
  const stderr =
    "There is no tracking information for the current branch.\nPlease specify which branch you want to merge with.\n";
  assert.equal(classifyGitError(stderr, 1), ErrorCode.GitNoUpstream);
});

test("classifyGitError: 认证优先级高于远端不可读（避免误报成通用错误）", () => {
  const stderr =
    "fatal: could not read Username for 'https://github.com': terminal prompts disabled\n" +
    "fatal: Could not read from remote repository.\n";
  assert.equal(classifyGitError(stderr, 128), ErrorCode.GitAuth);
});

test("classifyGitError: 锁冲突仍能被识别（不被新规则抢走）", () => {
  assert.equal(
    classifyGitError("fatal: Unable to create '/r/.git/index.lock': File exists.", 128),
    ErrorCode.GitLocked,
  );
});

test("parseConflictPaths: 从 stderr 抽冲突文件", () => {
  const stderr = [
    "CONFLICT (content): Merge conflict in src/a.ts",
    "Auto-merging src/b.ts",
    "CONFLICT (modify/delete): src/c.ts deleted in HEAD",
    "",
  ].join("\n");
  const paths = parseConflictPaths(stderr);
  assert.ok(paths.includes("src/a.ts"), JSON.stringify(paths));
});

// ── runGit 集成（真 git）──

async function tempRepo() {
  const dir = await mkdtemp(path.join(tmpdir(), "dsh-git-run-"));
  const git = (...args) =>
    runGitFull(dir, ["-c", "user.name=Test", "-c", "user.email=test@example.com", ...args]).then((r) => r.stdout);
  await runGitFull(dir, ["init", "-q"]);
  return { dir, git, cleanup: () => rm(dir, { recursive: true, force: true }) };
}

test("runGit: 非仓库目录 rev-parse 失败，错误码为 git-error 而非崩", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "dsh-git-norepo-"));
  try {
    // 本机临时目录可能落在某个父级仓库里（实测 %TEMP% 在用户主目录下，而主目录
    // 正好是个未提交的仓库）。GIT_CEILING_DIRECTORIES 需设成目标目录的父级——
    // 设成目录自己 git 仍会继续向上找到仓库（实测）。
    const opts = { extraEnv: { GIT_CEILING_DIRECTORIES: path.dirname(dir) } };
    await assert.rejects(
      () => runGit(dir, ["rev-parse", "--show-toplevel"], opts),
      (e) => {
        assert.ok(e.wireCode === ErrorCode.GitError || e.wireCode === ErrorCode.GitNotFound, e.wireCode);
        assert.ok(e.message.length > 0);
        return true;
      },
    );
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test("runGit: allowExit1 下 diff 有差异返回 stdout 而不抛错", async () => {
  const repo = await tempRepo();
  try {
    await writeFile(path.join(repo.dir, "a.txt"), "one\n");
    await repo.git("add", "a.txt");
    await repo.git("commit", "-qm", "init");
    await writeFile(path.join(repo.dir, "a.txt"), "two\n");
    const out = await runGit(repo.dir, ["diff", "--no-color", "--", "a.txt"], { allowExit1: true });
    assert.match(out, /-one/);
    assert.match(out, /\+two/);
  } finally {
    await repo.cleanup();
  }
});

test("runGit: 超时抛 git-timeout 且带 data.timeoutMs", async () => {
  // 用一个必然超过 1ms 的命令触发超时（git --no-pager log 在空仓库也很快，故用 cat-file 读不存在对象不如直接压 1ms）
  const repo = await tempRepo();
  try {
    await assert.rejects(
      () => runGit(repo.dir, ["status", "--porcelain"], { timeoutMs: 1, method: "git.status" }),
      (e) => {
        assert.equal(e.wireCode, ErrorCode.GitTimeout);
        assert.equal(e.data.timeoutMs, 1);
        assert.equal(e.data.method, "git.status");
        return true;
      },
    );
  } finally {
    await repo.cleanup();
  }
});

test("runGit: returnOnError 下非零退出返回 stderr 而不抛错", async () => {
  const repo = await tempRepo();
  try {
    const r = await runGitFull(repo.dir, ["rev-parse", "--verify", "NOPE"], { returnOnError: true });
    assert.notEqual(r.exitCode, 0);
    assert.ok(r.stderr.length > 0);
  } finally {
    await repo.cleanup();
  }
});

// ── withRepoLock ──

test("withRepoLock: 同根串行，不同根并行", async () => {
  const order = [];
  const slow = (tag, ms) => async () => {
    order.push("start:" + tag);
    await new Promise((r) => setTimeout(r, ms));
    order.push("end:" + tag);
    return tag;
  };
  const [a, b] = await Promise.all([
    withRepoLock("/repo/a", slow("a1", 30)),
    withRepoLock("/repo/a", slow("a2", 5)),
  ]);
  assert.equal(a, "a1");
  assert.equal(b, "a2");
  // 同根必须严格串行：a2 不得在 a1 结束前开始
  assert.deepEqual(order, ["start:a1", "end:a1", "start:a2", "end:a2"]);

  order.length = 0;
  await Promise.all([withRepoLock("/repo/x", slow("x", 20)), withRepoLock("/repo/y", slow("y", 20))]);
  // 不同根可并行：两个 start 都应在任一 end 之前
  assert.equal(order.indexOf("end:x") > order.indexOf("start:y"), true);
});

test("withRepoLock: 前一个失败不卡死后续", async () => {
  const failing = withRepoLock("/repo/f", async () => {
    throw new Error("boom");
  });
  await assert.rejects(() => failing, /boom/);
  const next = await withRepoLock("/repo/f", async () => "ok");
  assert.equal(next, "ok");
});

test("withRepoLock: 队列清空后不残留条目", async () => {
  await withRepoLock("/repo/cleanup", async () => 1);
  // 尾部 then 是微任务，等一轮
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(pendingLockCount(), 0);
});
