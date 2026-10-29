// 测试共享辅助。
//
// 关键坑（实测，两次踩到）：本机 `os.tmpdir()` 在用户主目录下，而主目录恰好是一个
// unborn git 仓库 —— 于是
//   1) 「非仓库」场景永远造不出来（git 一路向上找到主目录仓库）
//   2) 对 tmpdir 子目录跑 `git status --untracked-files=all` 会扫整个主目录，30s 超时
// 所以凡是要「真的不是仓库」的临时目录，都走 nonRepoBase()：探测一个确实不在
// 任何仓库内、且不让 git 向上查找的父目录。
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { runGitFull } from "../lib-test/git-run.js";

let cachedBase;

/** 返回一个「不在任何 git 仓库内」的目录（惰性探测并创建） */
export async function nonRepoBase() {
  if (cachedBase) return cachedBase;
  const candidates = [path.join(tmpdir(), "dsh-git-norepo")];
  if (process.platform === "win32") {
    candidates.push(path.join((process.env.SystemDrive ?? "C:") + path.sep, "dsh-git-studio-test"));
    candidates.push(path.join((process.env.SystemDrive ?? "C:") + path.sep, "Temp", "dsh-git-studio-test"));
  } else {
    candidates.push("/var/tmp/dsh-git-studio-test");
    candidates.push("/tmp/dsh-git-studio-test");
  }
  for (const candidate of candidates) {
    try {
      await mkdir(candidate, { recursive: true });
      const probe = await runGitFull(candidate, ["rev-parse", "--is-inside-work-tree"], {
        returnOnError: true,
      });
      if (probe.exitCode !== 0) {
        cachedBase = candidate;
        return candidate;
      }
    } catch {
      /* 换下一个候选 */
    }
  }
  throw new Error(
    "找不到不在 git 仓库内的临时目录；非仓库相关测试无法进行（候选：" + candidates.join("、") + "）",
  );
}

/** 建一个「确定不是仓库」的空目录，返回 {dir, cleanup} */
export async function makeNonRepo() {
  const base = await nonRepoBase();
  const parent = await mkdtemp(path.join(base, "nr-"));
  const dir = path.join(parent, "plain");
  await mkdir(dir, { recursive: true });
  return { dir, cleanup: () => rm(parent, { recursive: true, force: true }) };
}

/** 建一个仓库（可选：是否已有首次提交），默认分支名不硬编码 */
export async function makeRepo(opts = {}) {
  const base = await nonRepoBase();
  const parent = await mkdtemp(path.join(base, "repo-"));
  const dir = path.join(parent, "r");
  await mkdir(dir, { recursive: true });
  await runGitFull(dir, ["init", "-q"]);
  await runGitFull(dir, ["config", "user.name", "Test"]);
  await runGitFull(dir, ["config", "user.email", "test@example.com"]);
  await runGitFull(dir, ["config", "commit.gpgsign", "false"]);
  const branch = (await runGitFull(dir, ["symbolic-ref", "--short", "HEAD"])).stdout.trim();
  const git = async (...args) => (await runGitFull(dir, args)).stdout;
  const gitTry = (...args) => runGitFull(dir, args, { returnOnError: true });
  if (opts.commit !== false) {
    await writeFile(path.join(dir, "a.txt"), "one\ntwo\nthree\n");
    await git("add", "a.txt");
    await git("commit", "-qm", "init");
  }
  return {
    dir,
    branch,
    git,
    gitTry,
    cleanup: () => rm(parent, { recursive: true, force: true }),
  };
}

/**
 * 造一个 merge 冲突仓库，冲突文件为 src/a.txt（另有 src/keep.txt 不冲突）。
 * 返回 {dir, branch, git, gitTry, cleanup}
 */
export async function makeConflictRepo() {
  const repo = await makeRepo({ commit: false });
  await mkdir(path.join(repo.dir, "src"), { recursive: true });
  await writeFile(path.join(repo.dir, "src/a.txt"), "base\n");
  await writeFile(path.join(repo.dir, "src/keep.txt"), "keep\n");
  await repo.git("add", ".");
  await repo.git("commit", "-qm", "base");
  await repo.git("checkout", "-q", "-b", "side");
  await writeFile(path.join(repo.dir, "src/a.txt"), "side\n");
  await repo.git("commit", "-qam", "side");
  await repo.git("checkout", "-q", repo.branch);
  await writeFile(path.join(repo.dir, "src/a.txt"), "main\n");
  await repo.git("commit", "-qam", "main");
  await repo.gitTry("merge", "side");
  return repo;
}
