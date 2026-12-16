// src/shared/protocol.ts
var PLUGIN_ID = "dsh-git-studio";
var API_PREFIX = "/git-studio/api";
var HERO_SESSION_KEY = "__git-studio-hero__";
function ok(value) {
  return { ok: true, value };
}
function fail(code, message, data) {
  const error = { code, message };
  if (data !== void 0) error.data = data;
  return { ok: false, error };
}
var ErrorCode = {
  BadRequest: "bad-request",
  Forbidden: "forbidden",
  NotFound: "not-found",
  TooLarge: "too-large",
  Internal: "internal",
  FsError: "fs-error",
  PtyError: "pty-error",
  // ── git 域（v0.2 细分，替换原先一律 git-error）──
  GitError: "git-error",
  GitConflict: "git-conflict",
  GitDiverged: "git-diverged",
  GitNonFastForward: "git-non-fast-forward",
  GitNoUpstream: "git-no-upstream",
  GitAuth: "git-auth",
  GitLocked: "git-locked",
  GitTimeout: "git-timeout",
  GitNotFound: "git-not-found"
};
var ERROR_STATUS = {
  [ErrorCode.BadRequest]: 400,
  [ErrorCode.Forbidden]: 403,
  [ErrorCode.NotFound]: 404,
  [ErrorCode.TooLarge]: 413,
  [ErrorCode.Internal]: 500,
  [ErrorCode.FsError]: 500,
  [ErrorCode.PtyError]: 500,
  [ErrorCode.GitError]: 502,
  [ErrorCode.GitConflict]: 409,
  [ErrorCode.GitDiverged]: 409,
  [ErrorCode.GitNonFastForward]: 409,
  [ErrorCode.GitNoUpstream]: 409,
  [ErrorCode.GitAuth]: 502,
  [ErrorCode.GitLocked]: 409,
  [ErrorCode.GitTimeout]: 502,
  [ErrorCode.GitNotFound]: 502
};
function statusOfErrorCode(code) {
  return ERROR_STATUS[code] ?? 500;
}
var ABORTABLE_OPS = ["merge", "rebase", "cherry-pick", "revert"];
function isAbortableOp(v) {
  return typeof v === "string" && ABORTABLE_OPS.includes(v);
}

// src/shared/git-parse.ts
var GitInputError = class extends Error {
  constructor(message, code = ErrorCode.BadRequest, data) {
    super(message);
    this.code = code;
    this.data = data;
    this.name = "GitInputError";
  }
  /** 与 FsError 同形的别名：分发层与调用方只需认一个字段 */
  get wireCode() {
    return this.code;
  }
};
function badRequest(message, data) {
  return new GitInputError(message, ErrorCode.BadRequest, data);
}
var CONFLICT_XY = /* @__PURE__ */ new Set(["UU", "AA", "DD", "AU", "UA", "DU", "UD"]);
function isConflictXY(xy) {
  return CONFLICT_XY.has(xy);
}
function parseStatusZ(out) {
  const tokens = out.split("\0");
  const entries = [];
  let i = 0;
  while (i < tokens.length) {
    const token = tokens[i];
    i += 1;
    if (token === "") continue;
    if (token.length < 3) continue;
    const xy = token.slice(0, 2);
    const path3 = token.slice(3);
    let origPath = null;
    if (xy[0] === "R" || xy[0] === "C" || xy[1] === "R" || xy[1] === "C") {
      const origin = tokens[i];
      if (origin !== void 0 && origin !== "") {
        origPath = origin;
        i += 1;
      }
    }
    entries.push({ path: path3, xy, conflict: isConflictXY(xy), origPath });
  }
  return entries;
}
function parseNumstat(out) {
  const tokens = out.split("\0");
  const rows = [];
  let i = 0;
  while (i < tokens.length) {
    const token = tokens[i];
    i += 1;
    if (token === "") continue;
    const firstTab = token.indexOf("	");
    const secondTab = firstTab === -1 ? -1 : token.indexOf("	", firstTab + 1);
    if (firstTab === -1 || secondTab === -1) continue;
    const addRaw = token.slice(0, firstTab);
    const delRaw = token.slice(firstTab + 1, secondTab);
    const pathRaw = token.slice(secondTab + 1);
    const additions = addRaw === "-" ? null : Number.parseInt(addRaw, 10);
    const deletions = delRaw === "-" ? null : Number.parseInt(delRaw, 10);
    const safeAdd = Number.isFinite(additions) ? additions : null;
    const safeDel = Number.isFinite(deletions) ? deletions : null;
    if (pathRaw === "") {
      const origPath = tokens[i];
      const path3 = tokens[i + 1];
      if (origPath !== void 0 && origPath !== "" && path3 !== void 0 && path3 !== "") {
        rows.push({ path: path3, origPath, additions: safeAdd, deletions: safeDel });
        i += 2;
      }
      continue;
    }
    rows.push({ path: pathRaw, origPath: null, additions: safeAdd, deletions: safeDel });
  }
  return rows;
}
function parseNameStatus(out) {
  const tokens = out.split("\0");
  const rows = [];
  let i = 0;
  while (i < tokens.length) {
    const token = tokens[i];
    i += 1;
    if (token === "") continue;
    const status = token.slice(0, 1);
    if (status === "R" || status === "C") {
      const origPath = tokens[i];
      const path4 = tokens[i + 1];
      if (origPath !== void 0 && path4 !== void 0 && path4 !== "") {
        rows.push({ path: path4, origPath, status });
        i += 2;
      }
      continue;
    }
    const path3 = tokens[i];
    if (path3 === void 0) break;
    if (path3 !== "") rows.push({ path: path3, origPath: null, status });
    i += 1;
  }
  return rows;
}
function guardRepoPath(v, name = "path") {
  if (typeof v !== "string" || v === "") throw badRequest("missing field: " + name, { field: name });
  if (/^[a-zA-Z]:/.test(v) || v.startsWith("/") || v.startsWith("\\")) {
    throw new GitInputError("\u975E\u6CD5\u4ED3\u5E93\u8DEF\u5F84\uFF08\u4E0D\u5141\u8BB8\u7EDD\u5BF9\u8DEF\u5F84\uFF09: " + v, ErrorCode.Forbidden);
  }
  if (v.split(/[\\/]/).includes("..")) {
    throw new GitInputError("\u975E\u6CD5\u4ED3\u5E93\u8DEF\u5F84\uFF08\u4E0D\u5141\u8BB8\u4E0A\u7EA7\u8DF3\u8F6C\uFF09: " + v, ErrorCode.Forbidden);
  }
  if (/[\x00-\x1f]/.test(v)) throw badRequest("\u975E\u6CD5\u4ED3\u5E93\u8DEF\u5F84\uFF08\u542B\u63A7\u5236\u5B57\u7B26\uFF09: " + name);
  return v;
}
function guardRepoPaths(v, name = "paths") {
  if (!Array.isArray(v) || v.length === 0) throw badRequest("missing field: " + name, { field: name });
  if (v.length > 500) throw badRequest("\u8DEF\u5F84\u6570\u91CF\u8D85\u4E0A\u9650\uFF08500\uFF09", { field: name });
  return v.map((p) => guardRepoPath(p, name));
}
var REF_FORBIDDEN_CHARS = /[\x00-\x20~^:?*\[\\]/;
function guardRefName(v, name = "branch") {
  if (typeof v !== "string" || v === "") throw badRequest("missing field: " + name, { field: name });
  if (v.length > 200) throw badRequest("\u5206\u652F\u540D\u8FC7\u957F\uFF08>200\uFF09", { field: name });
  if (v.startsWith("-")) throw badRequest("\u975E\u6CD5\u5206\u652F\u540D\uFF08\u4E0D\u5141\u8BB8\u4EE5 '-' \u5F00\u5934\uFF09: " + v, { field: name });
  if (REF_FORBIDDEN_CHARS.test(v)) throw badRequest("\u975E\u6CD5\u5206\u652F\u540D\uFF08\u542B\u7981\u7528\u5B57\u7B26\uFF09: " + v, { field: name });
  if (v.includes("..")) throw badRequest("\u975E\u6CD5\u5206\u652F\u540D\uFF08\u4E0D\u5141\u8BB8 '..'\uFF09: " + v, { field: name });
  if (v.includes("@{")) throw badRequest("\u975E\u6CD5\u5206\u652F\u540D\uFF08\u4E0D\u5141\u8BB8 '@{'\uFF09: " + v, { field: name });
  if (v === "@") throw badRequest("\u975E\u6CD5\u5206\u652F\u540D: @", { field: name });
  if (v.endsWith("/") || v.startsWith("/") || v.includes("//")) {
    throw badRequest("\u975E\u6CD5\u5206\u652F\u540D\uFF08'/' \u4F4D\u7F6E\u975E\u6CD5\uFF09: " + v, { field: name });
  }
  if (v.endsWith(".") || v.endsWith(".lock")) throw badRequest("\u975E\u6CD5\u5206\u652F\u540D\uFF08\u7ED3\u5C3E\u975E\u6CD5\uFF09: " + v, { field: name });
  return v;
}
var HEX_REV = /^[0-9a-f]{4,64}$/i;
var HEADISH_REV = /^(?:HEAD|@)(?:[~^][0-9]*)*$/;
function guardRev(v, name = "commit") {
  if (typeof v !== "string" || v === "") throw badRequest("missing field: " + name, { field: name });
  if (v.length > 200) throw badRequest("\u63D0\u4EA4\u5F15\u7528\u8FC7\u957F\uFF08>200\uFF09", { field: name });
  if (v.startsWith("-")) throw badRequest("\u975E\u6CD5\u63D0\u4EA4\u5F15\u7528\uFF08\u4E0D\u5141\u8BB8\u4EE5 '-' \u5F00\u5934\uFF09: " + v, { field: name });
  if (HEX_REV.test(v)) return v;
  if (HEADISH_REV.test(v)) return v;
  return guardRefName(v, name);
}

// src/host/trust-fence.ts
function isTrustedApiRequest(req, trustedHosts) {
  const host = String(req?.headers?.host ?? "").toLowerCase();
  if (!host) return false;
  const { hostname, isLoopback } = classifyHost(host);
  if (!isLoopback && !(trustedHosts ?? []).some((h) => String(h).toLowerCase() === host)) {
    return false;
  }
  const site = String(req?.headers?.["sec-fetch-site"] ?? "").toLowerCase();
  if (site === "cross-site") return false;
  const origin = req?.headers?.origin;
  if (origin) {
    let originHostname = "";
    try {
      originHostname = new URL(String(origin)).hostname.toLowerCase();
    } catch {
      return false;
    }
    if (originHostname !== hostname) return false;
  }
  return true;
}
function classifyHost(host) {
  let hostname = host;
  const bracket = host.indexOf("]");
  if (bracket !== -1) {
    hostname = host.slice(0, bracket + 1);
  } else {
    const colon = host.lastIndexOf(":");
    if (colon !== -1 && host.indexOf(":") === colon) hostname = host.slice(0, colon);
  }
  hostname = hostname.replace(/^\[/, "").replace(/\]$/, "");
  const isLoopback = hostname === "127.0.0.1" || hostname === "::1" || hostname === "localhost";
  return { hostname, isLoopback };
}

// src/host/path-security.ts
var PathError = class extends Error {
};

// src/host/fs-error.ts
var FsError = class _FsError extends Error {
  constructor(message, wireCode = ErrorCode.FsError, status, data) {
    super(message);
    this.wireCode = wireCode;
    this.status = status;
    this.data = data;
    this.name = "FsError";
  }
  /** 实际 HTTP status：显式值优先，否则按错误码表 */
  get httpStatus() {
    return this.status ?? statusOfErrorCode(this.wireCode);
  }
  /** 追加/替换 data 后返回新错误（保留原始 message 与 code） */
  withData(data) {
    return new _FsError(this.message, this.wireCode, this.status, { ...this.data, ...data });
  }
};

// src/host/git-api.ts
import { access } from "node:fs/promises";
import path2 from "node:path";

// src/host/git-run.ts
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
var GIT_TIMEOUT_MS = 3e4;
var REPO_PROBE_TIMEOUT_MS = 5e3;
var NETWORK_TIMEOUT_MS = 12e4;
var EMPTY_TREE = "4b825dc642cb6eb9a060e54bf8d69288fbee4904";
var DEFAULT_MAX_BYTES = 16 * 1024 * 1024;
var noopAskpassPath;
function noopAskpass() {
  if (noopAskpassPath !== void 0) return noopAskpassPath;
  try {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dsh-git-askpass-"));
    const file = path.join(dir, process.platform === "win32" ? "noop-askpass.cmd" : "noop-askpass.sh");
    fs.writeFileSync(file, process.platform === "win32" ? "@exit /b 1\r\n" : "#!/bin/sh\nexit 1\n", { mode: 448 });
    if (process.platform !== "win32") fs.chmodSync(file, 448);
    noopAskpassPath = file;
  } catch {
    noopAskpassPath = null;
  }
  return noopAskpassPath;
}
function networkEnv() {
  const env = { GIT_TERMINAL_PROMPT: "0" };
  const askpass = noopAskpass();
  if (askpass) {
    env.GIT_ASKPASS = askpass;
    env.SSH_ASKPASS = askpass;
    env.SSH_ASKPASS_REQUIRE = "never";
  }
  return env;
}
function classifyGitError(stderr, exitCode, stdout = "") {
  const s = stderr + "\n" + stdout;
  if (/could not read Username|Authentication failed|Permission denied \(publickey\)|terminal prompts disabled|could not read Password/i.test(
    s
  )) {
    return ErrorCode.GitAuth;
  }
  if (/CONFLICT \(|Automatic merge failed|fix conflicts|unmerged files|needs merge/i.test(s)) {
    return ErrorCode.GitConflict;
  }
  if (/\[rejected\]|non-fast-forward|failed to push some refs/i.test(s)) {
    return ErrorCode.GitNonFastForward;
  }
  if (/Not possible to fast-forward|Diverging branches can't be fast-forwarded/i.test(s)) {
    return ErrorCode.GitDiverged;
  }
  if (/has no upstream branch|No configured push destination|no tracking information for the current branch|no such remote/i.test(
    s
  )) {
    return ErrorCode.GitNoUpstream;
  }
  if (/index\.lock|Unable to create '.*\.lock'|Another git process seems to be running/i.test(s)) {
    return ErrorCode.GitLocked;
  }
  return ErrorCode.GitError;
}
function parseConflictPaths(out) {
  const seen = /* @__PURE__ */ new Set();
  for (const line of out.split(/\r?\n/)) {
    const m = /Merge conflict in (.+)$/.exec(line) ?? /CONFLICT \([^)]*\):\s+(?:Deleted merge conflict for|.*?conflict in)\s+(.+)$/.exec(line) ?? /^\s*both modified:\s+(.+)$/.exec(line);
    if (m?.[1]) seen.add(m[1].trim());
  }
  return [...seen];
}
var GLOBAL_ARGS = ["--no-pager", "-c", "color.ui=false", "-c", "core.quotepath=false"];
function tailLines(text, n) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim() !== "");
  return lines.slice(Math.max(0, lines.length - n)).join("\n");
}
function runGitFull(cwd, args, opts = {}) {
  const timeoutMs = opts.timeoutMs ?? GIT_TIMEOUT_MS;
  const maxBytes = opts.maxBytes ?? DEFAULT_MAX_BYTES;
  const full = ["-C", cwd, ...GLOBAL_ARGS, ...args];
  const env = {
    ...process.env,
    // 只读语义：避免 status 顺手写 index
    GIT_OPTIONAL_LOCKS: "0"
  };
  if (opts.network) Object.assign(env, networkEnv());
  if (opts.extraEnv) Object.assign(env, opts.extraEnv);
  return new Promise((resolveP, reject) => {
    const child = spawn("git", full, { stdio: ["ignore", "pipe", "pipe"], windowsHide: true, env });
    let stdout = "";
    let stdoutBytes = 0;
    let over = false;
    let stderr = "";
    let settled = false;
    const finish = (fn) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      fn();
    };
    const timer = setTimeout(() => {
      child.kill();
      finish(
        () => reject(
          new FsError(
            "git " + (args[0] ?? "") + " \u8D85\u65F6\uFF08" + timeoutMs + "ms\uFF09",
            ErrorCode.GitTimeout,
            void 0,
            { method: opts.method ?? args[0] ?? "git", timeoutMs }
          )
        )
      );
    }, timeoutMs);
    child.stdout.on("data", (chunk) => {
      stdoutBytes += chunk.length;
      if (stdoutBytes > maxBytes) {
        over = true;
        return;
      }
      stdout += chunk.toString("utf8");
    });
    child.stderr.on("data", (chunk) => {
      if (stderr.length < 64 * 1024) stderr += chunk.toString("utf8");
    });
    child.on("error", (e) => {
      const notFound = e?.code === "ENOENT";
      finish(
        () => reject(
          new FsError(
            (notFound ? "\u65E0\u6CD5\u8FD0\u884C git\uFF08\u672A\u627E\u5230\u53EF\u6267\u884C\u6587\u4EF6\uFF09" : "\u65E0\u6CD5\u8FD0\u884C git\uFF1A" + e.message) + "\uFF08\u8BF7\u786E\u8BA4\u672C\u673A\u5DF2\u5B89\u88C5 git\uFF09",
            ErrorCode.GitNotFound
          )
        )
      );
    });
    child.on("close", (code) => {
      const exitCode = code ?? -1;
      const truncatedSuffix = over ? "\n\u2026 [\u8F93\u51FA\u8D85\u9650\u622A\u65AD]" : "";
      finish(() => {
        if (exitCode === 0 || opts.allowExit1 === true && exitCode === 1) {
          resolveP({ stdout: stdout + truncatedSuffix, stderr, exitCode });
          return;
        }
        if (opts.returnOnError) {
          resolveP({ stdout: stdout + truncatedSuffix, stderr, exitCode });
          return;
        }
        const trimmed = stderr.trim();
        const fallback = !trimmed && stdout.trim() ? tailLines(stdout.trim(), 12) : trimmed;
        reject(
          new FsError(
            fallback || "git \u9000\u51FA\u7801 " + String(exitCode),
            classifyGitError(stderr, exitCode, stdout),
            void 0,
            { exitCode, argv0: args[0] ?? "" }
          )
        );
      });
    });
  });
}
async function runGit(cwd, args, opts = {}) {
  const r = await runGitFull(cwd, args, opts);
  return r.stdout;
}

// src/host/git-queue.ts
var tails = /* @__PURE__ */ new Map();
function withRepoLock(root, fn) {
  const prev = tails.get(root) ?? Promise.resolve();
  const start = prev.then(() => fn());
  const tail = start.then(
    () => void 0,
    () => void 0
  );
  tails.set(root, tail);
  void tail.then(() => {
    if (tails.get(root) === tail) tails.delete(root);
  });
  return start;
}

// src/host/session-cwd.ts
async function sessionCwdOf(ctx, sessionId, clientCwd) {
  const realId = sessionId && sessionId !== HERO_SESSION_KEY ? sessionId : void 0;
  if (realId) {
    try {
      const s = await ctx.sessions?.get?.(realId);
      const c = s?.header?.cwd;
      if (typeof c === "string" && c) return c;
    } catch {
    }
    if (typeof clientCwd === "string" && clientCwd) return clientCwd;
    try {
      const info = await ctx.get?.("sessionPersistence")?.inspect?.(realId);
      const c = info?.meta?.cwd;
      if (typeof c === "string" && c) return c;
    } catch {
    }
  } else if (typeof clientCwd === "string" && clientCwd) {
    return clientCwd;
  }
  return process.cwd();
}

// src/host/git-api.ts
var STATUS_LIMIT = 2e3;
var LOG_PAGE = 30;
var DIFF_MAX_BYTES = 512 * 1024;
var COMMIT_MSG_MAX = 4e3;
function parseLogLines(out) {
  const rows = [];
  for (const line of out.split("\n")) {
    if (line === "") continue;
    const [hash, subject, author, date, hashFull, refs] = line.split("");
    if (hash === void 0 || subject === void 0) continue;
    rows.push({ hash, subject, author: author ?? "", date: date ?? "", hashFull: hashFull ?? hash, refs: refs ?? "" });
  }
  return rows;
}
async function cwdOf(ctx, payload) {
  const sessionId = typeof payload?.sessionId === "string" && payload.sessionId ? payload.sessionId : void 0;
  const cwdHint = typeof payload?.cwd === "string" ? payload.cwd : void 0;
  return sessionCwdOf(ctx, sessionId, cwdHint);
}
async function repoRootOf(ctx, payload) {
  const cwd = await cwdOf(ctx, payload);
  try {
    const out = await runGit(cwd, ["rev-parse", "--show-toplevel"], { timeoutMs: REPO_PROBE_TIMEOUT_MS });
    return out.trim() || null;
  } catch (e) {
    if (e instanceof FsError && e.wireCode !== ErrorCode.GitError) throw e;
    const msg = String(e?.message ?? e);
    if (msg.includes("\u65E0\u6CD5\u8FD0\u884C git") || msg.includes("\u8D85\u65F6")) throw e;
    return null;
  }
}
async function requireRoot(ctx, payload, method) {
  const root = await repoRootOf(ctx, payload);
  if (root === null) {
    throw new FsError("\u5F53\u524D\u4F1A\u8BDD\u4E0D\u662F Git \u4ED3\u5E93\uFF08" + method + "\uFF09", ErrorCode.BadRequest, void 0, { field: "cwd" });
  }
  return root;
}
function writeScope(ctx, payload, method, fn) {
  return requireRoot(ctx, payload, method).then((root) => withRepoLock(root, () => fn(root)));
}
async function repoInfoOf(root) {
  const [sym, head] = await Promise.all([
    runGit(root, ["symbolic-ref", "--short", "-q", "HEAD"]).catch(() => null),
    runGit(root, ["rev-parse", "--verify", "-q", "HEAD"]).catch(() => null)
  ]);
  const unborn = head === null || head.trim() === "";
  if (sym !== null && sym.trim() !== "") {
    return { branch: sym.trim(), detached: false, unborn };
  }
  return { branch: "HEAD", detached: true, unborn };
}
async function upstreamNameOf(root) {
  try {
    const out = await runGit(root, ["rev-parse", "--abbrev-ref", "--symbolic-full-name", "@{upstream}"]);
    const name = out.trim();
    return name === "" ? null : name;
  } catch {
    return null;
  }
}
async function countsOf(root, upstream) {
  try {
    const out = await runGit(root, ["rev-list", "--left-right", "--count", upstream + "...HEAD"]);
    const [left, right] = out.trim().split(/\s+/);
    return {
      behind: Math.max(0, Number.parseInt(left ?? "0", 10) || 0),
      ahead: Math.max(0, Number.parseInt(right ?? "0", 10) || 0)
    };
  } catch {
    return { ahead: 0, behind: 0 };
  }
}
async function upstreamInfoOf(root) {
  const name = await upstreamNameOf(root);
  if (name === null) return null;
  const { ahead, behind } = await countsOf(root, name);
  return { name, ahead, behind };
}
async function operationOf(root) {
  let gitDir;
  try {
    const out = await runGit(root, ["rev-parse", "--absolute-git-dir"], { timeoutMs: REPO_PROBE_TIMEOUT_MS });
    gitDir = out.trim();
  } catch {
    return null;
  }
  if (!gitDir) return null;
  const exists = (name) => access(path2.join(gitDir, name)).then(
    () => true,
    () => false
  );
  if (await exists("rebase-merge") || await exists("rebase-apply")) return "rebase";
  if (await exists("MERGE_HEAD")) return "merge";
  if (await exists("CHERRY_PICK_HEAD")) return "cherry-pick";
  if (await exists("REVERT_HEAD")) return "revert";
  return null;
}
async function conflictedPaths(root) {
  const raw = await runGit(root, ["status", "--porcelain=v1", "-z", "--untracked-files=no"]);
  const set = /* @__PURE__ */ new Set();
  for (const e of parseStatusZ(raw)) if (e.conflict) set.add(e.path);
  return set;
}
var GIT_METHODS = {
  /** §4.1 —— 仓库状态：分支/上游/在途操作/冲突标记/重命名原路径 */
  "git.status": async (ctx, payload) => {
    const root = await repoRootOf(ctx, payload);
    if (root === null) return { isRepo: false };
    const [info, raw] = await Promise.all([
      repoInfoOf(root),
      runGit(root, ["status", "--porcelain=v1", "-z", "--untracked-files=all"])
    ]);
    const parsed = parseStatusZ(raw);
    const truncated = parsed.length > STATUS_LIMIT;
    const kept = truncated ? parsed.slice(0, STATUS_LIMIT) : parsed;
    const entries = kept.map((e) => ({
      path: e.path,
      xy: e.xy,
      conflict: e.conflict,
      origPath: e.origPath
    }));
    const hasConflict = entries.some((e) => e.conflict);
    const [upstream, operation] = await Promise.all([
      upstreamInfoOf(root),
      hasConflict ? operationOf(root) : Promise.resolve(null)
    ]);
    return {
      isRepo: true,
      root,
      branch: info.branch,
      detached: info.detached,
      unborn: info.unborn,
      upstream,
      operation,
      entries,
      truncated
    };
  },
  /** §4.7 数据源 —— 单文件 patch；冲突文件由 git 原生吐 combined diff（@@@ 段） */
  "git.diff": async (ctx, payload) => {
    const root = await repoRootOf(ctx, payload);
    if (root === null) return { isRepo: false };
    const filePath = guardRepoPath(payload?.path, "path");
    const staged = payload?.staged === true;
    const untracked = payload?.untracked === true;
    if (untracked) {
      const patch2 = await runGit(
        root,
        ["diff", "--no-ext-diff", "--no-color", "--no-index", "-U3", "--", "/dev/null", filePath],
        { allowExit1: true, maxBytes: DIFF_MAX_BYTES }
      );
      return { patch: patch2 };
    }
    const args = ["diff", "--no-ext-diff", "--no-color", "-U3"];
    if (staged) args.push("--cached");
    args.push("--", filePath);
    const patch = await runGit(root, args, { allowExit1: true, maxBytes: DIFF_MAX_BYTES });
    return { patch };
  },
  /** §4.5 —— 默认拒绝冲突路径，「全部暂存」不得把 <<<<<<< 塞进 index */
  "git.stage": async (ctx, payload) => {
    const paths = guardRepoPaths(payload?.paths, "paths");
    const allowConflict = payload?.allowConflict === true;
    return writeScope(ctx, payload, "git.stage", async (root) => {
      if (!allowConflict) {
        const conflicts = await conflictedPaths(root);
        const hit = paths.filter((p) => conflicts.has(p));
        if (hit.length > 0) {
          throw new FsError("\u5B58\u5728\u51B2\u7A81\u6587\u4EF6\uFF0C\u9700\u663E\u5F0F\u6807\u8BB0\u4E3A\u5DF2\u89E3\u51B3\u540E\u624D\u80FD\u6682\u5B58", ErrorCode.BadRequest, void 0, {
            conflicts: hit
          });
        }
      }
      await runGit(root, ["add", "-A", "--", ...paths]);
      return { ok: true };
    });
  },
  /**
   * 取消暂存。
   * 不能只用 `reset HEAD`：unborn 仓库（还没首次提交）没有 HEAD，必然失败，
   * 而空仓库恰恰最需要「暂存→反悔」。改用 restore --staged，失败回退
   * `rm -r --cached`（后者对 unborn 有效，不改工作区）。
   */
  "git.unstage": async (ctx, payload) => {
    const paths = guardRepoPaths(payload?.paths, "paths");
    return writeScope(ctx, payload, "git.unstage", async (root) => {
      try {
        await runGit(root, ["restore", "--staged", "--", ...paths], { timeoutMs: GIT_TIMEOUT_MS });
      } catch (first) {
        try {
          await runGit(root, ["rm", "-r", "--cached", "-q", "--", ...paths]);
        } catch {
          throw first;
        }
      }
      return { ok: true };
    });
  },
  "git.commit": async (ctx, payload) => {
    const message = payload?.message;
    if (typeof message !== "string" || message.trim() === "") {
      throw new FsError("missing field: message", ErrorCode.BadRequest, void 0, { field: "message" });
    }
    if (message.length > COMMIT_MSG_MAX) {
      throw new FsError("\u63D0\u4EA4\u4FE1\u606F\u8FC7\u957F\uFF08>" + COMMIT_MSG_MAX + "\uFF09", ErrorCode.BadRequest, void 0, { field: "message" });
    }
    return writeScope(ctx, payload, "git.commit", async (root) => {
      const out = await runGit(root, ["commit", "-m", message]);
      return { ok: true, message: out.trim() };
    });
  },
  /** §4.3 —— 本地分支 + 远端列表（P1 无上游时给用户选远端用） */
  "git.branch": async (ctx, payload) => {
    const root = await repoRootOf(ctx, payload);
    if (root === null) return { isRepo: false };
    const [info, raw, remoteRaw] = await Promise.all([
      repoInfoOf(root),
      runGit(root, ["for-each-ref", "--format=%(refname:short)", "refs/heads"]),
      runGit(root, ["remote"]).catch(() => "")
    ]);
    const names = raw.split("\n").filter((l) => l !== "");
    const remotes = remoteRaw.split("\n").map((l) => l.trim()).filter((l) => l !== "");
    return {
      current: info.branch,
      names: info.detached || names.includes(info.branch) ? names : [info.branch, ...names],
      remotes
    };
  },
  /** §4.9 —— unborn 仓库返回空列表而不是抛错 */
  "git.log": async (ctx, payload) => {
    const root = await repoRootOf(ctx, payload);
    if (root === null) return { isRepo: false };
    const info = await repoInfoOf(root);
    if (info.unborn) return { entries: [], page: LOG_PAGE, unborn: true };
    const skip = Math.max(0, Math.floor(Number(payload?.skip ?? 0)) || 0);
    const raw = await runGit(root, [
      "log",
      "-n",
      String(LOG_PAGE),
      "--skip",
      String(skip),
      "--decorate=short",
      "--pretty=format:%h%x1f%s%x1f%an%x1f%ai%x1f%H%x1f%D"
    ]);
    return { entries: parseLogLines(raw), page: LOG_PAGE, unborn: false };
  },
  "git.discard": async (ctx, payload) => {
    const paths = guardRepoPaths(payload?.paths, "paths");
    const untracked = payload?.untracked === true;
    return writeScope(ctx, payload, "git.discard", async (root) => {
      if (untracked) {
        await runGit(root, ["clean", "-q", "-f", "--", ...paths]);
      } else {
        await runGit(root, ["checkout", "-q", "HEAD", "--", ...paths]);
      }
      return { ok: true };
    });
  },
  /** §4.2 —— 切分支 / 建分支（只从 HEAD 建） */
  "git.checkout": async (ctx, payload) => {
    const branch = guardRefName(payload?.branch, "branch");
    const create = payload?.create === true;
    return writeScope(ctx, payload, "git.checkout", async (root) => {
      const args = create ? ["switch", "-c", branch] : ["switch", branch];
      await runGit(root, args);
      return { branch };
    });
  },
  /** §4.4 —— 初始化仓库；不带 -b，尊重用户 init.defaultBranch 配置 */
  "git.init": async (ctx, payload) => {
    const cwd = await cwdOf(ctx, payload);
    const existing = await repoRootOf(ctx, payload);
    if (existing !== null) {
      throw new FsError("\u5F53\u524D\u76EE\u5F55\u5DF2\u7ECF\u662F Git \u4ED3\u5E93\uFF1A" + existing, ErrorCode.GitError, void 0, { root: existing });
    }
    return withRepoLock(cwd, async () => {
      await runGit(cwd, ["init"], { timeoutMs: GIT_TIMEOUT_MS });
      const root = await repoRootOf(ctx, payload);
      if (root === null) {
        throw new FsError("git init \u540E\u4ECD\u672A\u8BC6\u522B\u4E3A\u4ED3\u5E93", ErrorCode.GitError, void 0, { argv0: "init" });
      }
      const info = await repoInfoOf(root);
      return { root, branch: info.branch };
    });
  },
  /** §4.6 —— 提交改动的文件列表（单一路径，避开 git show 对合并提交的差异） */
  "git.commitFiles": async (ctx, payload) => {
    const root = await requireRoot(ctx, payload, "git.commitFiles");
    const commit = guardRev(payload?.commit ?? "HEAD", "commit");
    const sha = await resolveCommit(root, commit);
    const base = await parentOf(root, sha);
    const [nameRaw, numRaw, mergeFlag] = await Promise.all([
      runGit(root, ["diff", "--name-status", "-z", base, sha], { allowExit1: true }),
      runGit(root, ["diff", "--numstat", "-z", base, sha], { allowExit1: true }),
      runGit(root, ["rev-list", "--parents", "-n", "1", sha]).then((s) => s.trim().split(/\s+/).length > 2)
    ]);
    const stats = /* @__PURE__ */ new Map();
    for (const n of parseNumstat(numRaw)) {
      stats.set(n.path, { additions: n.additions, deletions: n.deletions });
    }
    const files = parseNameStatus(nameRaw).map((n) => {
      const stat = stats.get(n.path);
      return {
        path: n.path,
        origPath: n.origPath,
        status: ["A", "M", "D", "R", "C", "T"].includes(n.status) ? n.status : "M",
        additions: stat ? stat.additions : null,
        deletions: stat ? stat.deletions : null
      };
    });
    return { merge: mergeFlag, base, files };
  },
  /** §4.6 —— 提交的 patch（可按路径过滤） */
  "git.commitDiff": async (ctx, payload) => {
    const root = await requireRoot(ctx, payload, "git.commitDiff");
    const commit = guardRev(payload?.commit ?? "HEAD", "commit");
    const sha = await resolveCommit(root, commit);
    const base = await parentOf(root, sha);
    const args = ["diff", "--no-ext-diff", "--no-color", "-U3", base, sha];
    if (payload?.path !== void 0) args.push("--", guardRepoPath(payload.path, "path"));
    const patch = await runGit(root, args, { allowExit1: true, maxBytes: DIFF_MAX_BYTES });
    return { base, patch };
  },
  // ── P1 同步（§5）──
  /**
   * 拉取远端引用，不改工作区。
   * 成功后顺带重算 upstream，前端一次拿到新计数（省一次 status 往返）。
   */
  "git.fetch": async (ctx, payload) => {
    const remote = payload?.remote === void 0 ? void 0 : guardRefName(payload.remote, "remote");
    const prune = payload?.prune === true;
    return writeScope(ctx, payload, "git.fetch", async (root) => {
      const args = ["fetch"];
      if (prune) args.push("--prune");
      if (remote !== void 0) args.push(remote);
      const r = await runGitFull(root, args, {
        timeoutMs: NETWORK_TIMEOUT_MS,
        network: true,
        method: "git.fetch",
        returnOnError: true
      });
      if (r.exitCode !== 0) {
        throw await networkFailureOf(root, "git.fetch", r, r.stdout + "\n" + r.stderr);
      }
      return {
        message: summarizeNetworkOutput(r.stdout, r.stderr) || "\u5DF2\u83B7\u53D6\u8FDC\u7AEF\u66F4\u65B0",
        upstream: await upstreamInfoOf(root)
      };
    });
  },
  /**
   * 拉取并集成。
   * 默认 --ff-only：分叉时报 git-diverged 让用户自己选 merge/rebase，不替他做决定。
   * 产生冲突不是「失败」而是「状态」——返回 git-conflict + data.conflicts，
   * 前端据此进冲突流程并显示 opAbort 入口（§5.1）。
   */
  "git.pull": async (ctx, payload) => {
    const strategy = payload?.strategy === "merge" || payload?.strategy === "rebase" ? payload.strategy : "ff-only";
    const remote = payload?.remote === void 0 ? void 0 : guardRefName(payload.remote, "remote");
    return writeScope(ctx, payload, "git.pull", async (root) => {
      const before = await headSha(root);
      const args = ["pull"];
      if (strategy === "ff-only") args.push("--ff-only");
      else if (strategy === "merge") args.push("--no-rebase", "--no-edit");
      else args.push("--rebase");
      if (remote !== void 0) args.push(remote);
      const r = await runGitFull(root, args, {
        timeoutMs: NETWORK_TIMEOUT_MS,
        network: true,
        method: "git.pull",
        // 必须自己接住非零退出：冲突/分叉/非快进都要带结构化 data 抛出去，
        // 让 git-run 先抛会把 data 丢掉（它不知道业务语义）。
        returnOnError: true
      });
      const combined = r.stdout + "\n" + r.stderr;
      if (r.exitCode !== 0) {
        throw await networkFailureOf(root, "git.pull", r, combined);
      }
      const conflicts = await unmergedPaths(root);
      if (conflicts.length > 0) {
        throw new FsError("\u62C9\u53D6\u4EA7\u751F\u51B2\u7A81\uFF0C\u8BF7\u89E3\u51B3\u540E\u63D0\u4EA4\uFF0C\u6216\u4E2D\u6B62\u5728\u9014\u64CD\u4F5C", ErrorCode.GitConflict, void 0, {
          conflicts
        });
      }
      const after = await headSha(root);
      const outcome = await pullOutcomeOf(root, before, after, r.stdout, strategy);
      return {
        status: outcome,
        message: summarizeNetworkOutput(r.stdout, r.stderr) || pullMessageOf(outcome),
        upstream: await upstreamInfoOf(root)
      };
    });
  },
  /**
   * 推送。
   * 无上游：从 git remote 取，恰好 1 个就自动用之并加 -u；0 或 ≥2 个 → git-no-upstream
   * + data.remotes 让用户选，不做猜测。绝不传 --force / --force-with-lease（§5.1）。
   */
  "git.push": async (ctx, payload) => {
    const remoteArg = payload?.remote === void 0 ? void 0 : guardRefName(payload.remote, "remote");
    const branchArg = payload?.branch === void 0 ? void 0 : guardRefName(payload.branch, "branch");
    const setUpstream = payload?.setUpstream === true;
    return writeScope(ctx, payload, "git.push", async (root) => {
      const info = await repoInfoOf(root);
      if (info.unborn) {
        throw new FsError("\u8FD8\u6CA1\u6709\u63D0\u4EA4\u53EF\u63A8\u9001", ErrorCode.BadRequest, void 0, { field: "commit" });
      }
      if (info.detached && branchArg === void 0) {
        throw new FsError("\u5F53\u524D\u5904\u4E8E\u5206\u79BB\u5934\u72B6\u6001\uFF0C\u8BF7\u6307\u5B9A\u8981\u63A8\u9001\u7684\u5206\u652F\u540D", ErrorCode.BadRequest, void 0, {
          field: "branch"
        });
      }
      const branch = branchArg ?? info.branch;
      const remotes = (await runGit(root, ["remote"])).split("\n").map((s) => s.trim()).filter(Boolean);
      let remote = remoteArg;
      let needUpstream = setUpstream;
      if (remote === void 0) {
        const tracked = await upstreamVerbOf(root);
        if (tracked !== null) {
          remote = tracked.remote;
        } else if (remotes.length === 1) {
          remote = remotes[0];
          needUpstream = true;
        } else {
          throw new FsError(
            remotes.length === 0 ? "\u8BE5\u4ED3\u5E93\u6CA1\u6709\u914D\u7F6E\u8FDC\u7AEF\uFF0C\u8BF7\u5148\u6DFB\u52A0 remote" : "\u5B58\u5728\u591A\u4E2A\u8FDC\u7AEF\uFF0C\u8BF7\u9009\u62E9\u8981\u63A8\u9001\u5230\u54EA\u4E2A",
            ErrorCode.GitNoUpstream,
            void 0,
            { remotes }
          );
        }
      }
      const args = ["push"];
      if (needUpstream) args.push("-u");
      args.push(remote, "HEAD:refs/heads/" + branch);
      const r = await runGitFull(root, args, {
        timeoutMs: NETWORK_TIMEOUT_MS,
        network: true,
        method: "git.push",
        // 同 pull：非快进要带 data.branch，不能让它先在 git-run 里抛掉
        returnOnError: true
      });
      const combined = r.stdout + "\n" + r.stderr;
      if (r.exitCode !== 0) {
        throw await networkFailureOf(root, "git.push", r, combined, { branch });
      }
      return {
        message: summarizeNetworkOutput(r.stdout, r.stderr) || "\u5DF2\u63A8\u9001",
        remote,
        branch
      };
    });
  },
  /** §5.1 —— 中止在途操作；冲突后用户唯一的解困入口 */
  "git.opAbort": async (ctx, payload) => {
    const op = payload?.op;
    if (!isAbortableOp(op)) {
      throw new FsError("\u975E\u6CD5\u64CD\u4F5C\u7C7B\u578B\uFF08\u53EA\u63A5\u53D7 merge/rebase/cherry-pick/revert\uFF09", ErrorCode.BadRequest, void 0, {
        field: "op"
      });
    }
    return writeScope(ctx, payload, "git.opAbort", async (root) => {
      await runGit(root, [op, "--abort"]);
      return { ok: true };
    });
  }
};
async function headSha(root) {
  try {
    const out = await runGit(root, ["rev-parse", "--verify", "-q", "HEAD"]);
    const sha = out.trim();
    return sha === "" ? null : sha;
  } catch {
    return null;
  }
}
async function unmergedPaths(root) {
  try {
    const out = await runGit(root, ["diff", "--name-only", "--diff-filter=U", "-z"], { allowExit1: true });
    return out.split("\0").filter((p) => p !== "");
  } catch {
    return [];
  }
}
async function networkFailureOf(root, method, r, combined, extra) {
  const code = classifyGitError(r.stderr, r.exitCode, r.stdout);
  const message = summarizeNetworkOutput(r.stdout, r.stderr) || "git " + method + " \u5931\u8D25\uFF08\u9000\u51FA\u7801 " + r.exitCode + "\uFF09";
  if (code === ErrorCode.GitConflict) {
    const fromStatus = await unmergedPaths(root);
    const conflicts = fromStatus.length > 0 ? fromStatus : parseConflictPaths(combined);
    return new FsError(message, ErrorCode.GitConflict, void 0, { conflicts, ...extra });
  }
  if (code === ErrorCode.GitDiverged) {
    const upstream = await upstreamInfoOf(root);
    return new FsError(message, ErrorCode.GitDiverged, void 0, {
      ahead: upstream?.ahead ?? 0,
      behind: upstream?.behind ?? 0,
      ...extra
    });
  }
  if (code === ErrorCode.GitNonFastForward) {
    const info = await repoInfoOf(root).catch(() => null);
    return new FsError(message, ErrorCode.GitNonFastForward, void 0, {
      branch: extra?.branch ?? info?.branch ?? "HEAD",
      ...extra
    });
  }
  return new FsError(message, code, void 0, { exitCode: r.exitCode, argv0: method, ...extra });
}
async function upstreamVerbOf(root) {
  const name = await upstreamNameOf(root);
  if (name === null) return null;
  const slash = name.indexOf("/");
  if (slash <= 0) return null;
  return { remote: name.slice(0, slash), branch: name.slice(slash + 1) };
}
async function pullOutcomeOf(root, before, after, stdout, strategy) {
  if (before !== null && after !== null && before === after) return "up-to-date";
  if (/Already up to date/i.test(stdout)) return "up-to-date";
  if (strategy === "rebase") return "rebased";
  if (before !== null && after !== null) {
    try {
      await runGit(root, ["merge-base", "--is-ancestor", before, after]);
      const parents = (await runGit(root, ["rev-list", "--parents", "-n", "1", after])).trim().split(/\s+/);
      if (parents.length === 2) return "fast-forward";
    } catch {
    }
  }
  return "merged";
}
function pullMessageOf(outcome) {
  switch (outcome) {
    case "up-to-date":
      return "\u5DF2\u662F\u6700\u65B0";
    case "fast-forward":
      return "\u5DF2\u5FEB\u8FDB\u5230\u8FDC\u7AEF\u6700\u65B0";
    case "rebased":
      return "\u5DF2\u53D8\u57FA\u5230\u8FDC\u7AEF\u6700\u65B0";
    case "merged":
      return "\u5DF2\u5408\u5E76\u8FDC\u7AEF\u66F4\u6539";
  }
}
function summarizeNetworkOutput(stdout, stderr) {
  const lines = (stdout + "\n" + stderr).split(/\r?\n/).map((l) => l.trim()).filter((l) => l !== "").filter((l) => !/^From\s+\S+/.test(l)).filter((l) => !/^(Receiving|Resolving|Counting|Compressing|Writing|Enumerating)\s/.test(l)).filter((l) => !/^hint:/.test(l)).filter((l) => !/^To\s+\S+/.test(l));
  const keep = lines.slice(0, 8);
  return keep.join("\n");
}
async function resolveCommit(root, rev) {
  try {
    const out = await runGit(root, ["rev-parse", "--verify", "--end-of-options", rev + "^{commit}"]);
    const sha = out.trim();
    if (!/^[0-9a-f]{40,64}$/i.test(sha)) throw new Error("bad sha");
    return sha;
  } catch {
    throw new FsError("\u627E\u4E0D\u5230\u8BE5\u63D0\u4EA4\uFF1A" + rev, ErrorCode.NotFound, void 0, { commit: rev });
  }
}
async function parentOf(root, sha) {
  try {
    const out = await runGit(root, ["rev-parse", "--verify", "-q", sha + "^"]);
    const parent = out.trim();
    return /^[0-9a-f]{40,64}$/i.test(parent) ? parent : EMPTY_TREE;
  } catch {
    return EMPTY_TREE;
  }
}

// src/host/index.ts
var inject = ["webServer", "sessions"];
function readWebStartup(ctx) {
  for (const name of ["webStartup", "webRuntime"]) {
    try {
      const svc = ctx.get?.(name);
      if (svc) return svc;
    } catch {
    }
  }
  return void 0;
}
var MAX_BODY = 1024 * 1024;
function sendJson(res, status, body) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}
function readJsonBody(req) {
  return new Promise((resolveBody, reject) => {
    const chunks = [];
    let total = 0;
    req.on("data", (c) => {
      total += c.length;
      if (total > MAX_BODY) {
        reject(new Error("too-large"));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on("end", () => {
      if (!chunks.length) {
        resolveBody({});
        return;
      }
      let text = Buffer.concat(chunks).toString("utf8");
      if (text.charCodeAt(0) === 65279) text = text.slice(1);
      try {
        resolveBody(text ? JSON.parse(text) : {});
      } catch {
        reject(new Error("bad-json"));
      }
    });
    req.on("error", reject);
  });
}
var METHODS = {
  ...GIT_METHODS
};
function wireErrorOf(e) {
  if (e instanceof FsError) return { status: e.httpStatus, code: e.wireCode, message: e.message, data: e.data };
  if (e instanceof GitInputError) return { status: statusOfErrorCode(e.code), code: e.code, message: e.message, data: e.data };
  if (e instanceof PathError) return { status: 403, code: ErrorCode.Forbidden, message: e.message };
  const msg = String(e?.message ?? e);
  const sepIdx = msg.indexOf(":");
  const maybeCode = sepIdx > 0 ? msg.slice(0, sepIdx) : "";
  if (maybeCode === "bad-request") {
    return { status: 400, code: ErrorCode.BadRequest, message: msg.slice(sepIdx + 1) || "bad request" };
  }
  return void 0;
}
function apply(ctx) {
  const { webServer, logger } = ctx;
  const webStartup = readWebStartup(ctx);
  function failScope(res, e, scope) {
    const wired = wireErrorOf(e);
    if (wired) {
      sendJson(res, wired.status, fail(wired.code, wired.message, wired.data));
      return;
    }
    logger?.error?.(PLUGIN_ID + ": " + scope + " failed: " + (e?.stack ?? String(e?.message ?? e)));
    sendJson(res, 500, fail(ErrorCode.Internal, "internal error"));
  }
  const registerRoute = (spec) => {
    const doRegister = () => {
      try {
        return webServer.register(spec);
      } catch (e) {
        const msg = String(e?.message ?? e);
        if (msg.includes("duplicate") && msg.includes("route")) {
          logger?.warn?.(PLUGIN_ID + ": route already registered, skip duplicate: " + spec.path + " (" + msg + ")");
          return () => {
          };
        }
        throw e;
      }
    };
    if (typeof ctx.effect === "function") return ctx.effect(doRegister, PLUGIN_ID + ": route " + spec.path);
    return doRegister();
  };
  registerRoute({
    kind: "prefix",
    path: API_PREFIX,
    handler: async (req, res) => {
      if (!isTrustedApiRequest(req, webStartup?.trustedHosts)) {
        sendJson(res, 403, fail(ErrorCode.Forbidden, "untrusted request"));
        return;
      }
      const method = decodeURIComponent(
        new URL(req.url ?? "/", "http://x").pathname.replace(API_PREFIX + "/", "")
      );
      if (req.method !== "POST" || !method || method.includes("/")) {
        sendJson(res, 400, fail(ErrorCode.BadRequest, "expect POST " + API_PREFIX + "/<method>"));
        return;
      }
      const handler = METHODS[method];
      if (!handler) {
        sendJson(res, 404, fail(ErrorCode.NotFound, "unknown method: " + method));
        return;
      }
      let payload;
      try {
        payload = await readJsonBody(req);
      } catch (e) {
        if (String(e?.message) === "too-large") {
          sendJson(res, 413, fail(ErrorCode.TooLarge, "body exceeds 1MB"));
          return;
        }
        sendJson(res, 400, fail(ErrorCode.BadRequest, "invalid JSON body"));
        return;
      }
      try {
        const value = await handler(ctx, payload);
        sendJson(res, 200, ok(value));
      } catch (e) {
        failScope(res, e, method);
      }
    }
  });
  logger?.info?.(
    PLUGIN_ID + ": route ready \u2014 " + API_PREFIX + " (" + Object.keys(METHODS).length + " methods)"
  );
}
export {
  EMPTY_TREE,
  GIT_METHODS,
  apply,
  classifyGitError,
  inject,
  parseConflictPaths,
  parseLogLines,
  parseNameStatus,
  parseNumstat,
  parseStatusZ,
  runGit,
  runGitFull,
  summarizeNetworkOutput
};
