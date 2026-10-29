// P0 方法的临时仓库集成测试（真 git 进程）。
//
// 覆盖纪律：每个方法至少一条 happy path + 至少一条错误路径。
// GIT_METHODS 的 handler 签名是 (ctx, payload)：ctx 只用来取 sessions/sessionPersistence，
// 这里传 {} 并显式给 payload.cwd，走 session-cwd.ts 的第 2 级回退（客户端 cwd 提示）。
// 临时仓库的创建与「非仓库目录」探测统一走 ./helpers.mjs（那里的注释说明了为什么
// 不能直接用 os.tmpdir()：本机 %TEMP% 落在用户主目录这个仓库里）。
import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { GIT_METHODS } from "../lib-test/git-api.js";
import { runGitFull } from "../lib-test/git-run.js";
import { ErrorCode } from "../lib-test/protocol.js";
import { makeConflictRepo, makeNonRepo, makeRepo } from "./helpers.mjs";

const ctx = {}; // 无 sessions 服务：sessionCwdOf 落到 payload.cwd

async function gitIn(dir, ...args) {
  const r = await runGitFull(dir, args);
  return r.stdout;
}

/** 允许非零退出（造冲突用）：merge 冲突时 git 退出码非 0，但冲突状态是我们要的 */
async function gitTry(dir, ...args) {
  return runGitFull(dir, args, { returnOnError: true });
}

const call = (method, payload) => GIT_METHODS[method](ctx, payload);

// ── git.status ──

test("status: 干净仓库给出 root/branch/detached/unborn/upstream", async () => {
  const repo = await makeRepo();
  try {
    const s = await call("git.status", { cwd: repo.dir });
    assert.equal(s.isRepo, true);
    assert.equal(s.detached, false);
    assert.equal(s.unborn, false);
    assert.equal(s.upstream, null, "无远端时上游应为 null");
    assert.equal(s.operation, null);
    assert.deepEqual(s.entries, []);
    assert.equal(s.truncated, false);
    assert.ok(path.isAbsolute(s.root), "root 必须是绝对路径：" + s.root);
  } finally {
    await repo.cleanup();
  }
});

test("status: 未初始化目录 isRepo=false（不抛错）", async () => {
  const bare = await makeNonRepo();
  try {
    // 本机 %TEMP% 可能在某个父级仓库里，此时 git 会向上找到仓库。
    // 断言放宽为「要么 isRepo=false，要么 root 不是这个裸目录」。
    const s = await call("git.status", { cwd: bare.dir });
    if (s.isRepo === false) return;
    assert.notEqual(path.resolve(s.root), path.resolve(bare.dir), "不该把裸目录当成仓库根");
  } finally {
    await bare.cleanup();
  }
});

test("status: 冲突文件带 conflict=true，operation 被识别为 merge", async () => {
  const repo = await makeRepo();
  try {
    // main 改名 + 两侧改同一行造冲突
    await gitIn(repo.dir, "checkout", "-q", "-b", "side");
    await writeFile(path.join(repo.dir, "a.txt"), "one\nSIDE\nthree\n");
    await gitIn(repo.dir, "commit", "-qam", "side");
    await gitIn(repo.dir, "checkout", "-q", repo.branch);
    await writeFile(path.join(repo.dir, "a.txt"), "one\nMAIN\nthree\n");
    await gitIn(repo.dir, "commit", "-qam", "main");
    await gitTry(repo.dir, "merge", "side");

    const s = await call("git.status", { cwd: repo.dir });
    const conflicted = s.entries.filter((e) => e.conflict);
    assert.equal(conflicted.length, 1, JSON.stringify(s.entries));
    assert.equal(conflicted[0].path, "a.txt");
    assert.equal(s.operation, "merge", "冲突时应识别在途 merge");
  } finally {
    await repo.cleanup();
  }
});

test("status: 重命名条目带 origPath", async () => {
  const repo = await makeRepo();
  try {
    await gitIn(repo.dir, "mv", "a.txt", "b.txt");
    const s = await call("git.status", { cwd: repo.dir });
    const renamed = s.entries.find((e) => e.path === "b.txt");
    assert.ok(renamed, JSON.stringify(s.entries));
    assert.equal(renamed.origPath, "a.txt");
  } finally {
    await repo.cleanup();
  }
});

test("status: 分离头时 detached=true 且 branch=HEAD", async () => {
  const repo = await makeRepo();
  try {
    const sha = (await gitIn(repo.dir, "rev-parse", "HEAD")).trim();
    await gitIn(repo.dir, "checkout", "-q", "--detach", sha);
    const s = await call("git.status", { cwd: repo.dir });
    assert.equal(s.detached, true);
    assert.equal(s.branch, "HEAD");
  } finally {
    await repo.cleanup();
  }
});

test("status: unborn 仓库 unborn=true 且 branch 仍可读", async () => {
  const base = await mkdtemp(path.join(tmpdir(), "dsh-git-unborn-"));
  const dir = path.join(base, "r");
  await mkdir(dir);
  try {
    await gitIn(dir, "init", "-q");
    const s = await call("git.status", { cwd: dir });
    assert.equal(s.unborn, true);
    assert.ok(s.branch.length > 0 && s.branch !== "HEAD", "unborn 也应给出分支名，得到：" + s.branch);
  } finally {
    await rm(base, { recursive: true, force: true });
  }
});

// ── git.unstage（Chief 补充 1：unborn 修复）──

test("unstage: born 仓库取消暂存", async () => {
  const repo = await makeRepo();
  try {
    await writeFile(path.join(repo.dir, "a.txt"), "changed\n");
    await gitIn(repo.dir, "add", "a.txt");
    assert.match(await gitIn(repo.dir, "status", "--porcelain"), /^M /m);
    await call("git.unstage", { cwd: repo.dir, paths: ["a.txt"] });
    assert.match(await gitIn(repo.dir, "status", "--porcelain"), /^ M /m);
  } finally {
    await repo.cleanup();
  }
});

test("unstage: unborn 仓库（无 HEAD）也能取消暂存 —— 验收项", async () => {
  const base = await mkdtemp(path.join(tmpdir(), "dsh-git-unborn2-"));
  const dir = path.join(base, "r");
  await mkdir(dir);
  try {
    await gitIn(dir, "init", "-q");
    await writeFile(path.join(dir, "new.txt"), "hello\n");
    await call("git.stage", { cwd: dir, paths: ["new.txt"] });
    assert.match(await gitIn(dir, "status", "--porcelain"), /^A /m, "应先被暂存");

    // 关键：reset HEAD 在这里必然失败，实现必须回退到 rm --cached
    await call("git.unstage", { cwd: dir, paths: ["new.txt"] });
    const after = await gitIn(dir, "status", "--porcelain");
    assert.match(after, /^\?\?/m, "取消暂存后应回到未跟踪，实际：" + JSON.stringify(after));
  } finally {
    await rm(base, { recursive: true, force: true });
  }
});

test("unstage: 路径参数非法被拒（403/bad-request）", async () => {
  const repo = await makeRepo();
  try {
    await assert.rejects(
      () => call("git.unstage", { cwd: repo.dir, paths: ["../escape.txt"] }),
      (e) => e.wireCode === ErrorCode.Forbidden,
    );
    await assert.rejects(
      () => call("git.unstage", { cwd: repo.dir, paths: [] }),
      (e) => e.wireCode === ErrorCode.BadRequest,
    );
  } finally {
    await repo.cleanup();
  }
});

// ── git.stage + allowConflict（§4.5）──

test("stage: 默认拒绝冲突路径并回传冲突列表", async () => {
  const repo = await makeRepo();
  try {
    await gitIn(repo.dir, "checkout", "-q", "-b", "side");
    await writeFile(path.join(repo.dir, "a.txt"), "one\nSIDE\nthree\n");
    await gitIn(repo.dir, "commit", "-qam", "side");
    await gitIn(repo.dir, "checkout", "-q", repo.branch);
    await writeFile(path.join(repo.dir, "a.txt"), "one\nMAIN\nthree\n");
    await gitIn(repo.dir, "commit", "-qam", "main");
    await runGitFull(repo.dir, ["merge", "side"], { returnOnError: true });

    await assert.rejects(
      () => call("git.stage", { cwd: repo.dir, paths: ["a.txt"] }),
      (e) => {
        assert.equal(e.wireCode, ErrorCode.BadRequest);
        assert.deepEqual(e.data.conflicts, ["a.txt"]);
        return true;
      },
    );
  } finally {
    await repo.cleanup();
  }
});

test("stage: allowConflict 显式开启后可暂存（标记为已解决）", async () => {
  const repo = await makeRepo();
  try {
    await gitIn(repo.dir, "checkout", "-q", "-b", "side");
    await writeFile(path.join(repo.dir, "a.txt"), "one\nSIDE\nthree\n");
    await gitIn(repo.dir, "commit", "-qam", "side");
    await gitIn(repo.dir, "checkout", "-q", repo.branch);
    await writeFile(path.join(repo.dir, "a.txt"), "one\nMAIN\nthree\n");
    await gitIn(repo.dir, "commit", "-qam", "main");
    await runGitFull(repo.dir, ["merge", "side"], { returnOnError: true });

    // 模拟用户解决冲突：写入解决后的内容
    await writeFile(path.join(repo.dir, "a.txt"), "one\nRESOLVED\nthree\n");
    await call("git.stage", { cwd: repo.dir, paths: ["a.txt"], allowConflict: true });

    const s = await call("git.status", { cwd: repo.dir });
    assert.equal(s.entries.filter((e) => e.conflict).length, 0, "标记后冲突应消失");
  } finally {
    await repo.cleanup();
  }
});

// ── git.checkout（§4.2）──

test("checkout: 切换已有分支", async () => {
  const repo = await makeRepo();
  try {
    await gitIn(repo.dir, "branch", "feature/x");
    const r = await call("git.checkout", { cwd: repo.dir, branch: "feature/x" });
    assert.deepEqual(r, { branch: "feature/x" });
    const s = await call("git.status", { cwd: repo.dir });
    assert.equal(s.branch, "feature/x");
  } finally {
    await repo.cleanup();
  }
});

test("checkout: create=true 从 HEAD 建新分支", async () => {
  const repo = await makeRepo();
  try {
    const r = await call("git.checkout", { cwd: repo.dir, branch: "new-branch", create: true });
    assert.equal(r.branch, "new-branch");
    const branches = await call("git.branch", { cwd: repo.dir });
    assert.ok(branches.names.includes("new-branch"));
  } finally {
    await repo.cleanup();
  }
});

test("checkout: 非法分支名被拒，不被当 flag 吃掉", async () => {
  const repo = await makeRepo();
  try {
    for (const bad of ["-f", "--force", "a b", ""]) {
      await assert.rejects(
        () => call("git.checkout", { cwd: repo.dir, branch: bad }),
        (e) => e.wireCode === ErrorCode.BadRequest,
        JSON.stringify(bad),
      );
    }
  } finally {
    await repo.cleanup();
  }
});

test("checkout: 不存在的分支 → git-error 透 stderr", async () => {
  const repo = await makeRepo();
  try {
    await assert.rejects(
      () => call("git.checkout", { cwd: repo.dir, branch: "no-such-branch" }),
      (e) => {
        assert.equal(e.wireCode, ErrorCode.GitError);
        assert.ok(e.message.length > 0);
        return true;
      },
    );
  } finally {
    await repo.cleanup();
  }
});

// ── git.branch（§4.3）──

test("branch: 返回 current/names/remotes", async () => {
  const repo = await makeRepo();
  try {
    await gitIn(repo.dir, "branch", "dev");
    const r = await call("git.branch", { cwd: repo.dir });
    assert.equal(typeof r.current, "string");
    assert.ok(Array.isArray(r.names) && r.names.includes("dev"));
    assert.deepEqual(r.remotes, [], "无远端时 remotes 为空数组而不是 undefined");
  } finally {
    await repo.cleanup();
  }
});

test("branch: 配置远端后 remotes 可见", async () => {
  const repo = await makeRepo();
  try {
    await gitIn(repo.dir, "remote", "add", "origin", "https://example.invalid/x.git");
    const r = await call("git.branch", { cwd: repo.dir });
    assert.deepEqual(r.remotes, ["origin"]);
  } finally {
    await repo.cleanup();
  }
});

// ── git.init（§4.4）──

test("init: 空目录初始化成仓库并返回 root/branch", async () => {
  const bare = await makeNonRepo();
  try {
    const r = await call("git.init", { cwd: bare.dir });
    assert.equal(path.resolve(r.root), path.resolve(bare.dir));
    assert.ok(r.branch.length > 0);
    const s = await call("git.status", { cwd: bare.dir });
    assert.equal(s.isRepo, true);
    assert.equal(s.unborn, true);
  } finally {
    await bare.cleanup();
  }
});

test("init: 并发两次 init 不互相踩（写方法必须同根串行，§3.4）", async () => {
  const bare = await makeNonRepo();
  try {
    // 若 init 不走队列，第二次可能撞上 .git 创建中途而产生奇怪错误
    const settled = await Promise.allSettled(
      [0, 1].map(() =>
        call("git.init", { cwd: bare.dir }).catch((e) => {
          // 第二次在队列里跑时目录已是仓库 → 按契约返回 git-error，这是可接受的
          if (e.wireCode === ErrorCode.GitError) return { root: bare.dir, branch: "" };
          throw e;
        }),
      ),
    );
    for (const r of settled) {
      assert.equal(r.status, "fulfilled", "init 不应出现非契约错误：" + JSON.stringify(r));
    }
    const s = await call("git.status", { cwd: bare.dir });
    assert.equal(s.isRepo, true, "并发 init 后必须是可用仓库");
  } finally {
    await bare.cleanup();
  }
});

test("init: 已是仓库时返回 git-error（不做嵌套建仓）", async () => {
  const repo = await makeRepo();
  try {
    await assert.rejects(
      () => call("git.init", { cwd: repo.dir }),
      (e) => {
        assert.equal(e.wireCode, ErrorCode.GitError);
        assert.match(e.message, /已经是 Git 仓库/);
        return true;
      },
    );
  } finally {
    await repo.cleanup();
  }
});

// ── git.log（§4.9 unborn）──

test("log: 正常仓库返回提交与 page", async () => {
  const repo = await makeRepo();
  try {
    const r = await call("git.log", { cwd: repo.dir });
    assert.equal(r.unborn, false);
    assert.equal(r.entries.length, 1);
    assert.equal(r.page, 30);
    assert.equal(r.entries[0].subject, "init");
  } finally {
    await repo.cleanup();
  }
});

test("log: unborn 仓库返回空列表而不是抛错 —— 验收项", async () => {
  const base = await mkdtemp(path.join(tmpdir(), "dsh-git-log-unborn-"));
  const dir = path.join(base, "r");
  await mkdir(dir);
  try {
    await gitIn(dir, "init", "-q");
    const r = await call("git.log", { cwd: dir });
    assert.equal(r.unborn, true);
    assert.deepEqual(r.entries, []);
    assert.equal(r.page, 30);
  } finally {
    await rm(base, { recursive: true, force: true });
  }
});

// ── git.commitFiles / git.commitDiff（§4.6）──

test("commitFiles: 普通提交列出改动文件与增删行数，base 为父提交", async () => {
  const repo = await makeRepo();
  try {
    await writeFile(path.join(repo.dir, "b.txt"), "x\ny\n");
    await gitIn(repo.dir, "add", "b.txt");
    await writeFile(path.join(repo.dir, "a.txt"), "one\ntwo\nthree\nfour\n");
    await gitIn(repo.dir, "commit", "-qam", "second");
    const head = (await gitIn(repo.dir, "rev-parse", "HEAD")).trim();
    const parent = (await gitIn(repo.dir, "rev-parse", "HEAD^")).trim();

    const r = await call("git.commitFiles", { cwd: repo.dir, commit: head });
    assert.equal(r.merge, false);
    assert.equal(r.base, parent);
    const b = r.files.find((f) => f.path === "b.txt");
    const a = r.files.find((f) => f.path === "a.txt");
    assert.ok(b && b.status === "A" && b.additions === 2 && b.deletions === 0, JSON.stringify(b));
    assert.ok(a && a.status === "M" && a.additions === 1 && a.deletions === 0, JSON.stringify(a));
  } finally {
    await repo.cleanup();
  }
});

test("commitFiles: 根提交用空树作 base", async () => {
  const repo = await makeRepo();
  try {
    const head = (await gitIn(repo.dir, "rev-parse", "HEAD")).trim();
    const r = await call("git.commitFiles", { cwd: repo.dir, commit: head });
    assert.equal(r.base, "4b825dc642cb6eb9a060e54bf8d69288fbee4904");
    assert.equal(r.files.length, 1);
  } finally {
    await repo.cleanup();
  }
});

test("commitFiles: 未知提交 → not-found", async () => {
  const repo = await makeRepo();
  try {
    await assert.rejects(
      () => call("git.commitFiles", { cwd: repo.dir, commit: "deadbeef" }),
      (e) => e.wireCode === ErrorCode.NotFound,
    );
  } finally {
    await repo.cleanup();
  }
});

test("commitFiles: 非法求值表达式被拒（不执行任意 rev）", async () => {
  const repo = await makeRepo();
  try {
    await assert.rejects(
      () => call("git.commitFiles", { cwd: repo.dir, commit: "--all" }),
      (e) => e.wireCode === ErrorCode.BadRequest,
    );
  } finally {
    await repo.cleanup();
  }
});

test("commitDiff: 返回该提交的 patch，可按路径过滤", async () => {
  const repo = await makeRepo();
  try {
    await writeFile(path.join(repo.dir, "b.txt"), "hello\n");
    await gitIn(repo.dir, "add", "b.txt");
    await writeFile(path.join(repo.dir, "a.txt"), "one\ntwo\nthree\nfour\n");
    await gitIn(repo.dir, "commit", "-qam", "second");
    const head = (await gitIn(repo.dir, "rev-parse", "HEAD")).trim();

    const all = await call("git.commitDiff", { cwd: repo.dir, commit: head });
    assert.match(all.patch, /b\.txt/);
    assert.match(all.patch, /a\.txt/);

    const only = await call("git.commitDiff", { cwd: repo.dir, commit: head, path: "b.txt" });
    assert.match(only.patch, /b\.txt/);
    assert.ok(!only.patch.includes("a/a.txt"), "按路径过滤后不该含其他文件：" + only.patch);
  } finally {
    await repo.cleanup();
  }
});

test("commitDiff: 路径越界被拒", async () => {
  const repo = await makeRepo();
  try {
    const head = (await gitIn(repo.dir, "rev-parse", "HEAD")).trim();
    await assert.rejects(
      () => call("git.commitDiff", { cwd: repo.dir, commit: head, path: "../../etc/passwd" }),
      (e) => e.wireCode === ErrorCode.Forbidden,
    );
  } finally {
    await repo.cleanup();
  }
});

// ── git.diff 三种形态（§4.7 行号解析的数据源）──

test("diff: 已跟踪改动返回 -U3 patch", async () => {
  const repo = await makeRepo();
  try {
    await writeFile(path.join(repo.dir, "a.txt"), "one\nTWO\nthree\n");
    const r = await call("git.diff", { cwd: repo.dir, path: "a.txt" });
    assert.match(r.patch, /@@ -1,3 \+1,3 @@/);
    assert.match(r.patch, /^-two$/m);
    assert.match(r.patch, /^\+TWO$/m);
  } finally {
    await repo.cleanup();
  }
});

test("diff: 未跟踪文件合成全 + patch（新增文件 +0,0 是 §4.7 的边界）", async () => {
  const repo = await makeRepo();
  try {
    await writeFile(path.join(repo.dir, "fresh.txt"), "a\nb\n");
    const r = await call("git.diff", { cwd: repo.dir, path: "fresh.txt", untracked: true });
    assert.match(r.patch, /^\+a$/m);
    assert.match(r.patch, /^\+b$/m);
    assert.match(r.patch, /\+\+\+ b\/fresh\.txt/, "应是 b/ 侧的新文件 patch：" + r.patch.slice(0, 200));
  } finally {
    await repo.cleanup();
  }
});

test("diff: --cached 读暂存区", async () => {
  const repo = await makeRepo();
  try {
    await writeFile(path.join(repo.dir, "a.txt"), "one\nSTAGED\nthree\n");
    await gitIn(repo.dir, "add", "a.txt");
    await writeFile(path.join(repo.dir, "a.txt"), "one\nSTAGED2\nthree\n"); // 工作区再改一次
    const staged = await call("git.diff", { cwd: repo.dir, path: "a.txt", staged: true });
    assert.match(staged.patch, /\+STAGED$/m);
    assert.ok(!staged.patch.includes("STAGED2"), "暂存区 diff 不该含工作区后续改动");
    const work = await call("git.diff", { cwd: repo.dir, path: "a.txt" });
    assert.match(work.patch, /\+STAGED2$/m);
  } finally {
    await repo.cleanup();
  }
});

test("diff: 路径参数缺失/越界被拒", async () => {
  const repo = await makeRepo();
  try {
    await assert.rejects(() => call("git.diff", { cwd: repo.dir }), (e) => e.wireCode === ErrorCode.BadRequest);
    await assert.rejects(
      () => call("git.diff", { cwd: repo.dir, path: "C:/Windows/win.ini" }),
      (e) => e.wireCode === ErrorCode.Forbidden,
    );
  } finally {
    await repo.cleanup();
  }
});

// ── git.diff 冲突 combined diff（§4.5：解析器不能崩）──


test("diff: 冲突文件返回 combined diff（含 @@@ 段）", async () => {
  const repo = await makeRepo();
  try {
    await gitIn(repo.dir, "checkout", "-q", "-b", "side");
    await writeFile(path.join(repo.dir, "a.txt"), "one\nSIDE\nthree\n");
    await gitIn(repo.dir, "commit", "-qam", "side");
    await gitIn(repo.dir, "checkout", "-q", repo.branch);
    await writeFile(path.join(repo.dir, "a.txt"), "one\nMAIN\nthree\n");
    await gitIn(repo.dir, "commit", "-qam", "main");
    await runGitFull(repo.dir, ["merge", "side"], { returnOnError: true });

    const r = await call("git.diff", { cwd: repo.dir, path: "a.txt" });
    assert.match(r.patch, /^@@@/m, "冲突文件应是 combined diff：" + r.patch.slice(0, 200));
  } finally {
    await repo.cleanup();
  }
});

// ── 写操作串行（§3.4）──

test("串行: 并发两个 stage 不产生 index.lock 错误", async () => {
  const repo = await makeRepo();
  try {
    const files = [];
    for (let i = 0; i < 6; i += 1) {
      const name = "f" + i + ".txt";
      await writeFile(path.join(repo.dir, name), "x\n");
      files.push(name);
    }
    // 6 个并发 stage：若没有同根串行，git 会因 index.lock 互相踩踏
    await Promise.all(files.map((f) => call("git.stage", { cwd: repo.dir, paths: [f] })));
    const staged = await gitIn(repo.dir, "diff", "--cached", "--name-only");
    for (const f of files) assert.ok(staged.includes(f), f + " 应已暂存：" + staged);
  } finally {
    await repo.cleanup();
  }
});

// ── 非仓库时写操作拒绝 ──

test("非仓库: 写方法返回可读错误而不是裸崩", async () => {
  const bare = await makeNonRepo();
  try {
    const methods = [
      ["git.stage", { cwd: bare.dir, paths: ["x.txt"] }],
      ["git.commit", { cwd: bare.dir, message: "m" }],
      ["git.checkout", { cwd: bare.dir, branch: "main" }],
    ];
    for (const [m, p] of methods) {
      await assert.rejects(
        () => call(m, p),
        (e) => {
          assert.ok(e.wireCode, m + " 应带错误码");
          assert.ok(e.message.length > 0, m + " 应带可读文案");
          return true;
        },
        m,
      );
    }
  } finally {
    await bare.cleanup();
  }
});
