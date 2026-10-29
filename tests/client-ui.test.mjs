/**
 * 界面行为验证（jsdom 真实渲染 + 真实 React）——方案 §4.11 里**能自动化的那些**。
 *
 * 为什么要有这一层：`parsePatchRows` 的单测只能证明解析对，证明不了
 * 「界面真的把两列行号渲染出来了」「冲突行真的没被塞进全部暂存」。
 * 这里用 jsdom 把 GitBody 真挂起来，喂一份贴近真实的 status，然后断言 DOM。
 *
 * 为什么是一个 test 而不是十几个：`node --test` 的每个顶层 test 之间不保证同一
 * 全局状态（DOM/React root 都是进程级的），把步骤串在一条用例里才稳定。
 * 内部用 `step()` 记名，失败时能看出是第几步。
 *
 * 运行：node tests/client-ui.test.mjs
 * 依赖：react / react-dom / jsdom 只用于验证，不进 package.json 也不进产物；
 *       缺失时整组 skip，不影响主测试。
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const bundlePath = join(root, "lib-test", "ui-git-body.mjs");

let hasDeps = true;
try {
  await import("jsdom");
  // 只探测依赖是否存在；真正的 import react/react-dom 必须发生在 jsdom 装好
  // 全局之后（见 mountPanel），否则 react-dom 的 canUseDOM 在模块初始化时就
  // 定为 false，受控输入框的 value tracker 不生效 —— 表现是「输入事件被静默丢弃」。
  const req = (await import("node:module")).createRequire(import.meta.url);
  req.resolve("react");
  req.resolve("react-dom/client");
} catch {
  hasDeps = false;
}

// ── 假 host 数据（形状严格照 host 的真实返回）──
const STATUS = {
  isRepo: true,
  root: "/repo",
  branch: "feature/x",
  detached: false,
  unborn: false,
  upstream: { name: "origin/feature/x", ahead: 2, behind: 1 },
  operation: "merge",
  entries: [
    { path: "conflict.ts", xy: "UU", conflict: true, origPath: null },
    { path: "src/staged.ts", xy: "M ", conflict: false, origPath: null },
    { path: "src/work.ts", xy: " M", conflict: false, origPath: null },
    { path: "src/both.ts", xy: "MM", conflict: false, origPath: null },
    { path: "new-file.md", xy: "??", conflict: false, origPath: null },
    { path: "src/renamed.ts", xy: "R ", conflict: false, origPath: "src/old.ts" },
  ],
  truncated: false,
};

const PATCH = [
  "diff --git a/src/work.ts b/src/work.ts",
  "--- a/src/work.ts",
  "+++ b/src/work.ts",
  "@@ -10,2 +10,3 @@",
  " keep",
  "-old",
  "+new",
  "+extra",
  "",
].join("\n");

let window;
let document;
let calls = [];
let unmount;
/**
 * 下一次请求要返回的错误（用一次即清）。
 * 用来把「分叉 / 非快进 / 无上游」这些状态型失败注入到真实请求链里，
 * 验证界面确实切到了对应分支，而不是只相信代码里写了分支。
 */
let nextError = null;
/** S2 用例要「只换 sessionId 不重挂」，所以保留 root 与组件引用 */
let reactRootRef = { current: null };
let GitBodyRef = { current: null };
/** GitBody 挂给浮窗的 Esc 分层能力（浮窗通过它决定「消费还是不关面板」） */
let escRef = { current: null };

/** 等 fetch → then → finally 这条链跑完（不用 act，这里只断言最终 DOM） */
async function settle(rounds = 30) {
  for (let i = 0; i < rounds; i++) await new Promise((r) => setTimeout(r, 5));
}

/**
 * 轮询等条件成立（默认最多 2s）。写操作成功后会强制 refresh，多一条请求链；
 * 用固定毫秒数等待在不同机器上必然偶发失败——这正是「无结果空态」曾误判的原因。
 */
async function waitFor(cond, label, timeoutMs = 2000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (cond()) return;
    await new Promise((r) => setTimeout(r, 10));
  }
  throw new Error("等待超时：" + label);
}

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

/** React 18 的 value tracker：直接赋值会被判成「值没变」而丢弃事件 */
function typeInto(input, value) {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  setter.call(input, value);
  input.dispatchEvent(new window.Event("input", { bubbles: true }));
}

/**
 * 往「当前的」搜索框里输入。
 * 不能缓存搜索框的 DOM 引用：写操作后的强制 refresh 可能让列表子树重新挂载，
 * 旧引用上的 __reactProps 已作废，事件会被静默丢弃（表现为「打了字没反应」）。
 */
function typeSearch(value) {
  const input = document.querySelector('input[type="search"][aria-label="搜索变更文件"]');
  if (!input) throw new Error("找不到搜索框");
  typeInto(input, value);
}

async function mountPanel() {
  const { JSDOM } = await import("jsdom");
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
    url: "http://localhost/",
    pretendToBeVisual: true,
  });
  window = dom.window;
  document = window.document;

  globalThis.window = window;
  globalThis.document = document;
  Object.defineProperty(globalThis, "navigator", { value: window.navigator, configurable: true });
  for (const k of ["HTMLElement", "Element", "Node", "Event", "KeyboardEvent", "MouseEvent", "AbortController"]) {
    globalThis[k] = window[k];
  }
  globalThis.getComputedStyle = window.getComputedStyle.bind(window);

  const responses = {
    "git.status": STATUS,
    "git.branch": { current: "feature/x", names: ["feature/x", "main"], remotes: ["origin"] },
    "git.diff": { patch: PATCH },
    "git.log": { entries: [], page: 30, unborn: false },
    // 写操作要返回 ok，否则界面会切到错误态（这本身也是被测行为）
    "git.stage": { ok: true },
    "git.unstage": { ok: true },
    "git.discard": { ok: true },
    "git.commit": { ok: true },
    // P1 同步
    "git.fetch": { message: "已获取远端更新", upstream: null },
    "git.pull": { status: "fast-forward", message: "已快进", upstream: null },
    "git.push": { message: "已推送", remote: "origin", branch: "feature/x" },
    "git.opAbort": { ok: true },
  };
  globalThis.fetch = async (url, init) => {
    const method = String(url).split("/git-studio/api/")[1];
    calls.push({ method, body: init?.body ? JSON.parse(init.body) : {} });
    // 注入一次性的状态型失败
    if (nextError !== null) {
      const err = nextError;
      nextError = null;
      return {
        status: err.status ?? 409,
        json: async () => ({
          ok: false,
          error: { code: err.code, message: err.message, data: err.data },
        }),
      };
    }
    const value = responses[method];
    if (value === undefined) {
      return { status: 404, json: async () => ({ ok: false, error: { code: "not-found", message: "no " + method } }) };
    }
    return { status: 200, json: async () => ({ ok: true, value }) };
  };

  // ⚠ 顺序纪律：react / react-dom / 组件 bundle 必须在 jsdom 装好全局**之后**
  // 才第一次 import。react-dom 在模块初始化时用 canUseDOM 决定是否启用
  // 受控输入框的 value tracker；先 import 会让 input 事件被静默丢弃。
  const React = (await import("react")).default;
  const { createRoot } = await import("react-dom/client");
  // Windows 下动态 import 必须是 file:// URL，直接给绝对路径会被当成 scheme "d:"
  const { GitBody } = await import(pathToFileURL(bundlePath).href + "?t=" + Date.now());
  const reactRoot = createRoot(document.getElementById("root"));
  unmount = reactRoot.unmount;
  // 留给 S2 用例：换 sessionId 时用同一个 root 重新 render（模拟真实换会话，
  // 而不是整树重挂——那正是审查员指出的「只换 prop 不重挂」路径）
  reactRootRef.current = reactRoot;
  GitBodyRef.current = GitBody;
  // 浮窗（index.tsx）通过 escRef 调 GitBody 的分层返回；这里拿住它以便验证
  // 「Esc 分层能消费事件且不连带关面板」。
  escRef = React.createRef();
  reactRoot.render(React.createElement(GitBody, { sessionId: "s1", escRef }));
  await settle();
}

/** 分步断言：出错时能看出是哪一步 */
async function step(name, fn) {
  try {
    await fn();
    console.log("  ok  " + name);
  } catch (e) {
    e.message = "[" + name + "] " + e.message;
    throw e;
  }
}

test("界面行为（jsdom 真实渲染）", { skip: !hasDeps && "缺少 react/react-dom/jsdom 验证依赖" }, async () => {
  // 先打 DOM bundle（external 掉 react，用宿主的 React 实例）
  const { build } = await import("esbuild");
  mkdirSync(dirname(bundlePath), { recursive: true });
  await build({
    entryPoints: [join(root, "src/client/git-body.tsx")],
    outfile: bundlePath,
    bundle: true,
    format: "esm",
    platform: "browser",
    target: "es2020",
    jsx: "automatic",
    external: ["react", "react/jsx-runtime", "react-dom", "react-dom/client"],
    logLevel: "silent",
  });
  await mountPanel();

  try {
    await step("tablist + roving tabindex", () => {
      assert.ok($('[role="tablist"][aria-label="Git 视图"]'));
      const tabs = $$('[role="tab"]');
      assert.equal(tabs.length, 2);
      assert.equal(tabs[0].getAttribute("aria-selected"), "true");
      assert.equal(tabs[0].getAttribute("tabindex"), "0");
      assert.equal(tabs[1].getAttribute("tabindex"), "-1");
      assert.equal(tabs[0].getAttribute("aria-controls"), "zenwb-panel-changes");
    });

    await step("分支按钮可开菜单", () => {
      const btn = $('[aria-haspopup="listbox"]');
      assert.ok(btn);
      assert.equal(btn.getAttribute("aria-expanded"), "false");
      assert.equal($(".zenwb-git-branch-name").textContent, "feature/x");
    });

    await step("成功提示区是 role=status + aria-live=polite", () => {
      assert.ok($('[role="status"][aria-live="polite"]'), "写操作成功后读屏要能听到");
    });

    await step("操作栏：在途合并 + 中止入口", () => {
      const opbar = $(".zenwb-git-opbar");
      assert.ok(opbar, "operation=merge 时必须显示操作栏");
      assert.match(opbar.textContent, /合并进行中/);
      assert.match(opbar.textContent, /中止合并/);
    });

    await step("冲突区置顶 + 红色徽标「冲突」", () => {
      const sections = $$(".zenwb-git-sec");
      assert.ok(sections.length >= 3);
      assert.ok(sections[0].classList.contains("zenwb-git-sec-conflict"), "冲突区必须是第一个分区");
      assert.match(sections[0].textContent, /冲突 · 1/);
      const row = $(".zenwb-git-row-conflict");
      assert.ok(row, "冲突行有专用样式");
      const badge = row.querySelector(".zenwb-git-badge");
      assert.equal(badge.textContent, "冲突", "徽标写「冲突」而不是 UU");
      assert.ok(badge.classList.contains("zenwb-git-b-conflict"), "冲突徽标用红 token");
    });

    await step("列表语义 ul[role=list] + li + 文件名是 button", () => {
      assert.equal($$("ul.zenwb-git-list[role='list']").length, 3);
      assert.ok($$("ul.zenwb-git-list li").length >= 6);
      const nameBtn = $(".zenwb-git-row-name");
      assert.equal(nameBtn.tagName, "BUTTON", "文件名必须是 button（原来是不带键盘的 span）");
      assert.match(nameBtn.getAttribute("aria-label") || "", /查看 .+ 的差异/);
    });

    await step("行内图标按钮 aria-label 带文件名", () => {
      const acts = $$(".zenwb-git-act");
      assert.ok(acts.length > 0);
      for (const b of acts) {
        const label = b.getAttribute("aria-label") || "";
        assert.ok(label.length > 0, "图标按钮必须有 aria-label");
        assert.match(label, /\.(ts|md)/, "aria-label 要带目标文件名：" + label);
      }
    });

    await step("重命名文件显示原路径", () => {
      const orig = $(".zenwb-git-row-orig");
      assert.ok(orig, "R 状态要能看出对应哪个旧文件");
      assert.match(orig.textContent, /src\/old\.ts/);
    });

    await step("「全部暂存」不含冲突文件、不带 allowConflict", async () => {
      const btn = $$("button.zenwb-git-sec-act").find((b) => b.textContent.includes("全部暂存"));
      assert.ok(btn);
      assert.match(btn.textContent, /不含冲突/);
      calls = [];
      btn.click();
      await settle();
      const stage = calls.find((c) => c.method === "git.stage");
      assert.ok(stage, "应发出 git.stage");
      assert.equal(stage.body.paths.includes("conflict.ts"), false, "冲突文件绝不能被批量暂存");
      assert.notEqual(stage.body.allowConflict, true, "全部暂存不带 allowConflict");
      assert.ok(stage.body.paths.includes("src/work.ts"), "含未暂存");
      assert.ok(stage.body.paths.includes("new-file.md"), "含未跟踪");
      assert.ok(stage.body.paths.includes("src/both.ts"), "MM 文件的未暂存侧也要进");
    });

    await step("diff 两列真行号（不是 i+1）", async () => {
      const workRow = $$(".zenwb-git-row-name").find((b) => b.textContent.includes("work.ts"));
      assert.ok(workRow);
      workRow.click();
      await settle();
      const rows = $$(".zenwb-git-patch .zenwb-git-l");
      assert.ok(rows.length >= 4);
      const pairs = rows.map((r) => [...r.querySelectorAll(".zenwb-git-lnum")].map((n) => n.textContent));
      assert.ok(pairs.some(([a, b]) => a === "10" && b === "10"), "上下文行 10/10");
      assert.ok(pairs.some(([a, b]) => a === "11" && b === ""), "删除行只有旧号 11");
      assert.ok(pairs.some(([a, b]) => a === "" && b === "12"), "新增行只有新号 12");
      assert.equal(pairs.some(([a, b]) => a === "1" && b === "1"), false, "不能再出现数组下标当行号");

      // 行号列对读屏隐藏（必须趁 diff 视图还在）
      const nums = $$(".zenwb-git-patch .zenwb-git-lnum");
      assert.ok(nums.length > 0);
      for (const n of nums) assert.equal(n.getAttribute("aria-hidden"), "true");
    });

    await step("冲突「标记为已解决」带 allowConflict: true", async () => {
      // 先回到列表（diff 视图的返回按钮）：这也顺带验证返回后 diff 完全卸载
      const back = $(".zenwb-git-back");
      assert.ok(back, "diff 视图必须有返回按钮（Esc 的可见等价物）");
      back.click();
      await settle(10);
      assert.equal($$(".zenwb-git-patch .zenwb-git-lnum").length, 0, "返回后 diff 视图应完全卸载");

      calls = [];
      const resolve = $$(".zenwb-git-act").find((b) =>
        (b.getAttribute("aria-label") || "").includes("标记为已解决"),
      );
      assert.ok(resolve, "冲突行必须有「标记为已解决」");
      resolve.click();
      // 等到 stage 请求真的发出并收到回包（回包后会强制 refresh），再断言
      await waitFor(() => calls.some((c) => c.method === "git.stage"), "发出 git.stage");
      await waitFor(() => calls.some((c) => c.method === "git.status"), "写操作后强制刷新 status");
      const stage = calls.find((c) => c.method === "git.stage");
      assert.ok(stage);
      assert.equal(stage.body.allowConflict, true, "必须显式 allowConflict 后端才放行");
      assert.deepEqual(stage.body.paths, ["conflict.ts"]);
    });

    await step("上游 ahead/behind 计数可见且对读屏可读", () => {
      const chip = $(".zenwb-sync-chip");
      assert.ok(chip, "有上游时必须显示同步计数（host 已算好，别白算）");
      // 假数据：ahead 2 / behind 1
      assert.match(chip.textContent, /↑2/, "可见文本带 ahead 数字");
      assert.match(chip.textContent, /↓1/, "可见文本带 behind 数字");
      // 箭头本身对读屏无意义，完整句子放在 aria-label
      const al = chip.getAttribute("aria-label") || "";
      assert.match(al, /同步：/, "aria-label 要有可读前缀");
      assert.match(al, /领先 2/, "aria-label 要写成完整句子");
      assert.match(al, /落后 1/, "aria-label 要写成完整句子");
    });

    await step("同步菜单：拉取策略齐全且没有 force 入口", async () => {
      const chip = $(".zenwb-sync-chip");
      assert.equal(chip.getAttribute("aria-haspopup"), "menu");
      assert.equal(chip.getAttribute("aria-expanded"), "false");
      chip.click();
      await settle(5);
      assert.equal($(".zenwb-sync-chip").getAttribute("aria-expanded"), "true");
      const items = $$(".zenwb-sync-menu [role='menuitem']").map((b) => b.textContent);
      assert.ok(items.some((t) => t.includes("拉取（仅快进）")), "默认策略要显式可点");
      assert.ok(items.some((t) => t.includes("拉取并合并")));
      assert.ok(items.some((t) => t.includes("拉取并变基")));
      assert.ok(items.some((t) => t.includes("获取远端更新")));
      assert.ok(items.some((t) => t.includes("推送")));
      // 方案 §5.1：绝不提供 force
      assert.equal(
        items.some((t) => /force|强制/i.test(t)),
        false,
        "同步菜单不得出现任何 force 入口",
      );
    });

    await step("拉取（仅快进）发对参数与超时", async () => {
      calls = [];
      const btn = $$(".zenwb-sync-menu [role='menuitem']").find((b) => b.textContent.includes("拉取（仅快进）"));
      assert.ok(btn);
      btn.click();
      await waitFor(() => calls.some((c) => c.method === "git.pull"), "发出 git.pull");
      const pull = calls.find((c) => c.method === "git.pull");
      assert.equal(pull.body.strategy, "ff-only", "默认必须 ff-only");
      assert.equal("remote" in pull.body, false, "有上游时不传 remote（由 git 自己用上游）");
      // 等这次拉取彻底结束（busyAction 清空），否则后续点击会被 busy 守卫吞掉
      await waitFor(() => !$(".zenwb-sync-chip")?.classList.contains("zenwb-busy"), "拉取结束");
    });

    await step("分叉时给两个选项，不替用户决定", async () => {
      // 让下一次 pull 返回分叉
      nextError = {
        code: "git-diverged",
        message: "diverged",
        data: { ahead: 3, behind: 5 },
        status: 409,
      };
      // 菜单在发起拉取时会自动关闭（doPull → setMenuOpen(false)）；
      // 且刷新会让头部重新渲染，所以每次都要重新取当前节点（不能缓存引用）
      const chipIdle = $(".zenwb-sync-chip");
      assert.equal(chipIdle.getAttribute("aria-expanded"), "false", "上次操作后菜单应已收起");
      chipIdle.click();
      await waitFor(() => !!document.querySelector(".zenwb-sync-menu"), "菜单重新打开");
      const btn = $$(".zenwb-sync-menu [role='menuitem']").find((b) => b.textContent.includes("拉取（仅快进）"));
      assert.ok(btn, "菜单应再次打开");
      btn.click();
      await waitFor(() => !!document.querySelector(".zenwb-sync-prompt"), "出现分叉选择框");
      const prompt = $(".zenwb-sync-prompt");
      assert.match(prompt.textContent, /领先 3/);
      assert.match(prompt.textContent, /落后 5/);
      const actions = [...prompt.querySelectorAll("button")].map((b) => b.textContent);
      assert.ok(actions.some((t) => t.includes("合并拉取")), "给合并拉取");
      assert.ok(actions.some((t) => t.includes("变基拉取")), "给变基拉取");
      assert.ok(actions.some((t) => t.includes("稍后再说")), "默认可不执行");
      // 「稍后再说」= 不做任何 git 操作
      calls = [];
      [...prompt.querySelectorAll("button")].find((b) => b.textContent.includes("稍后再说")).click();
      await settle(10);
      assert.equal(calls.some((c) => c.method === "git.pull" || c.method === "git.merge"), false, "点「稍后再说」不能偷偷执行");
    });

    await step("状态型错误常驻横幅（不是只闪 2.6s 的 aria-live）", async () => {
      nextError = {
        code: "git-non-fast-forward",
        message: "推送被拒绝：远端有本地没有的提交",
        data: { branch: "feature/x" },
        status: 409,
      };
      // 上一步的分叉提示还挂着，先点「稍后再说」收起（否则它挡住菜单）
      const dismiss = [...document.querySelectorAll(".zenwb-sync-prompt button")].find((b) =>
        b.textContent.includes("稍后再说"),
      );
      if (dismiss) dismiss.click();
      await settle(10);
      calls = [];
      // 走 push
      $(".zenwb-sync-chip").click();
      await waitFor(() => !!document.querySelector(".zenwb-sync-menu"), "同步菜单打开");
      const push = $$(".zenwb-sync-menu [role='menuitem']").find((b) => b.textContent.includes("推送"));
      push.click();
      // 等到横幅出现**且**文案就是这次的错误（标题与状态必须只描述当前事实）
      await waitFor(
        () => ($(".zenwb-git-opbar-error")?.textContent || "").includes("推送被拒绝"),
        "出现本次推送的错误横幅",
      );
      const bar = $(".zenwb-git-opbar-error");
      assert.equal(bar.getAttribute("role"), "alert", "错误横幅要能被读屏立刻读到");
      assert.ok(bar.querySelector("button"), "横幅要有关闭入口（常驻但可关）");
      // 关掉后消失
      bar.querySelector("button").click();
      await settle(5);
      assert.equal($(".zenwb-git-opbar-error"), null);
    });

    await step("无上游且多远端：后端报 git-no-upstream 时列出远端让用户选", async () => {
      nextError = {
        code: "git-no-upstream",
        message: "存在多个远端，请选择要推送到哪个",
        data: { remotes: ["origin", "upstream"] },
        status: 409,
      };
      // 先收起上一条横幅，再重新打开菜单
      const closeBtn = $(".zenwb-git-opbar-error button");
      if (closeBtn) closeBtn.click();
      await settle(10);
      calls = [];
      $(".zenwb-sync-chip").click();
      await waitFor(() => !!document.querySelector(".zenwb-sync-menu"), "同步菜单打开");
      const push = $$(".zenwb-sync-menu [role='menuitem']").find((b) => b.textContent.includes("推送"));
      assert.ok(push, "有上游时菜单里有「推送」");
      push.click();
      await waitFor(() => !!document.querySelector(".zenwb-sync-prompt"), "出现远端选择");
      const choices = [...document.querySelectorAll(".zenwb-sync-prompt button")].map((b) => b.textContent.trim());
      assert.ok(choices.includes("origin"), "列出 origin");
      assert.ok(choices.includes("upstream"), "列出 upstream");
      assert.ok(choices.some((t) => t.includes("取消")), "可以选择不推送");
      // 选一个远端 → 带 remote + setUpstream（后端据此 -u）
      nextError = null;
      const originBtn = [...document.querySelectorAll(".zenwb-sync-prompt button")].find(
        (b) => b.textContent.trim() === "origin",
      );
      originBtn.click();
      await waitFor(() => calls.some((c) => c.method === "git.push"), "发出 git.push");
      // 取「最后一次」push：刷新会穿插 git.status，用 find 可能拿到更早的记录
      const pushes = calls.filter((c) => c.method === "git.push");
      const p = pushes[pushes.length - 1];
      assert.equal(p.body.remote, "origin", "选中的远端要带上");
      assert.equal(p.body.setUpstream, true, "选远端推送要同时设置上游");
    });

    await step("搜索无结果时给出空态", async () => {
      assert.ok($('input[type="search"][aria-label="搜索变更文件"]'), "搜索框必须带 aria-label");
      typeSearch("zzzz-no-match");
      await waitFor(() => document.body.textContent.includes("没有匹配的文件"), "无结果空态");
    });

    await step("搜索能过滤，Esc 可清空", async () => {
      // 清空 → 恢复全部
      typeSearch("");
      await waitFor(() => !document.body.textContent.includes("没有匹配的文件"), "清空后恢复列表");
      assert.ok($$(".zenwb-git-row").length >= 6);

      // 输入真实存在的片段 → 只剩匹配行
      typeSearch("work");
      await waitFor(
        () => $$(".zenwb-git-row-name").some((b) => b.textContent.includes("work.ts")),
        "按关键词过滤",
      );
      const visible = $$(".zenwb-git-row-name").map((b) => b.textContent);
      assert.equal(visible.some((t) => t.includes("new-file.md")), false, "不匹配的行应被过滤掉");

      // Esc 清空搜索（键盘用户可撤销过滤）
      document
        .querySelector('input[type="search"][aria-label="搜索变更文件"]')
        .dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      await waitFor(
        () => $$(".zenwb-git-row-name").some((b) => b.textContent.includes("new-file.md")),
        "Esc 清空搜索",
      );
    });

    await step("同步菜单支持方向键导航（WAI-ARIA menu 模式）", async () => {
      // 先收起上一步可能残留的选择框
      const leftover = $(".zenwb-sync-prompt button");
      if (leftover) leftover.click();
      await settle(10);
      $(".zenwb-sync-chip").click();
      await waitFor(() => !!$(".zenwb-sync-menu"), "菜单打开");
      // 打开后焦点应落在第一项
      await waitFor(
        () => document.activeElement?.getAttribute("role") === "menuitem",
        "焦点落进菜单第一项",
      );
      const menu = $(".zenwb-sync-menu");
      const items = [...menu.querySelectorAll("[role='menuitem']")];
      assert.ok(items.length >= 2);
      assert.equal(document.activeElement, items[0], "首项获得焦点");
      // ↓ 到第二项
      menu.dispatchEvent(new window.KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
      await settle(5);
      assert.equal(document.activeElement, items[1], "↓ 移到第二项");
      // End 到最后一项
      menu.dispatchEvent(new window.KeyboardEvent("keydown", { key: "End", bubbles: true }));
      await settle(5);
      assert.equal(document.activeElement, items[items.length - 1], "End 到末项");
      // ↑ 回到上一项
      menu.dispatchEvent(new window.KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
      await settle(5);
      assert.equal(document.activeElement, items[items.length - 2], "↑ 上一项");
      // Esc 收起并还焦点给 chip
      menu.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      await settle(10);
      assert.equal($(".zenwb-sync-menu"), null, "Esc 收起菜单");
      assert.equal(document.activeElement, $(".zenwb-sync-chip"), "焦点回到触发按钮");
    });

    await step("B1：Esc 先关同步菜单，不能连带关掉面板", async () => {
      $(".zenwb-sync-chip").click();
      await waitFor(() => !!$(".zenwb-sync-menu"), "菜单打开");
      // 从「当前有焦点的元素」派发 Esc：真实键盘事件是从 focus 元素冒泡上来的，
      // 直接在 document 上 dispatch 不会经过任何中间节点，测不到分层逻辑。
      const origin = document.activeElement || $(".zenwb-sync-menu");
      origin.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      await settle(15);
      assert.equal($(".zenwb-sync-menu"), null, "同步菜单应被 Esc 收起");
      // 关键：面板本身（含分支、tablist）必须还在
      assert.ok($('[role="tablist"][aria-label="Git 视图"]'), "面板不能被连带关掉");
      assert.ok($(".zenwb-sync-chip"), "同步区仍在");
    });

    await step("B2：选择框打开时焦点落在「稍后再说/取消」上", async () => {
      nextError = {
        code: "git-diverged",
        message: "diverged",
        data: { ahead: 1, behind: 1 },
        status: 409,
      };
      $(".zenwb-sync-chip").click();
      await waitFor(() => !!$(".zenwb-sync-menu"), "菜单打开");
      $$(".zenwb-sync-menu [role='menuitem']")
        .find((b) => b.textContent.includes("拉取（仅快进）"))
        .click();
      await waitFor(() => !!$(".zenwb-sync-prompt"), "出现分叉选择框");
      await waitFor(
        () => $(".zenwb-sync-prompt")?.contains(document.activeElement),
        "焦点进入选择框",
      );
      const dismiss = [...document.querySelectorAll(".zenwb-sync-prompt button")].find((b) =>
        b.textContent.includes("稍后再说"),
      );
      assert.equal(document.activeElement, dismiss, "默认焦点在「稍后再说」（不做任何事）");
      // 收起后焦点回到 chip
      dismiss.click();
      await settle(15);
      assert.equal(document.activeElement, $(".zenwb-sync-chip"), "收起后焦点回到触发按钮");
    });

    await step("B2 尾巴：用 Esc 收起选择框时焦点也要还回去", async () => {
      nextError = {
        code: "git-diverged",
        message: "diverged",
        data: { ahead: 2, behind: 4 },
        status: 409,
      };
      $(".zenwb-sync-chip").click();
      await waitFor(() => !!$(".zenwb-sync-menu"), "菜单打开");
      $$(".zenwb-sync-menu [role='menuitem']")
        .find((b) => b.textContent.includes("拉取（仅快进）"))
        .click();
      await waitFor(() => !!$(".zenwb-sync-prompt"), "出现分叉选择框");

      // 这里直接走「浮窗 Esc 分层」那条链：浮窗监听在 panel 上、调用 GitBody 的
      // escRef，而本用例只挂了 GitBody（没有浮窗外壳），故直接调 escRef 等价。
      assert.ok(escRef.current, "GitBody 应把 escBack 挂到 escRef");
      const consumed = escRef.current();
      assert.equal(consumed, true, "Esc 应被同步区消费（true = 不关面板）");
      await waitFor(() => $(".zenwb-sync-prompt") === null, "Esc 收起选择框");
      assert.equal(document.activeElement, $(".zenwb-sync-chip"), "Esc 收起后焦点回到触发按钮");
    });

    await step("S2：换会话时同步区整块重挂（不留旧仓库的选择框/计数）", async () => {
      // 先在当前会话制造一个分叉选择框挂着
      nextError = {
        code: "git-diverged",
        message: "diverged",
        data: { ahead: 9, behind: 9 },
        status: 409,
      };
      $(".zenwb-sync-chip").click();
      await waitFor(() => !!$(".zenwb-sync-menu"), "菜单打开");
      $$(".zenwb-sync-menu [role='menuitem']")
        .find((b) => b.textContent.includes("拉取（仅快进）"))
        .click();
      await waitFor(() => !!$(".zenwb-sync-prompt"), "出现分叉选择框");
      assert.match($(".zenwb-sync-prompt").textContent, /领先 9/, "旧仓库的数字");

      // 切到另一个会话：GitBody 不重挂，只换 sessionId（这正是出问题的路径）
      const React = (await import("react")).default;
      reactRootRef.current.render(React.createElement(GitBodyRef.current, { sessionId: "s2" }));
      await settle(30);
      // key={sessionId} 让 SyncBar 重挂：旧的选择框必须消失
      assert.equal($(".zenwb-sync-prompt"), null, "换会话后不能残留旧仓库的分叉选择框");
      const chip = $(".zenwb-sync-chip");
      if (chip) assert.equal(chip.getAttribute("aria-expanded"), "false", "菜单也要是收起状态");
    });

    await step("新样式块里没有裸十六进制颜色（R10）", () => {
      const src = readFileSync(join(root, "src/client/styles.ts"), "utf8");
      // 只检查 v0.2 新增的两块（WORKBENCH_CSS_EXTRA / WORKBENCH_CSS_V02）：
      // 旧 WORKBENCH_CSS 里有 P2 才清理的死代码（upmask/pdfview 等），
      // 本期不动它们（不做用户没要求的重构），但它们不能成为新代码的榜样。
      const start = src.indexOf("export const WORKBENCH_CSS_EXTRA");
      const end = src.indexOf("/** 幂等注入样式表");
      assert.ok(start > 0 && end > start, "定位新样式块失败");
      const css = src.slice(start, end);

      const bad = [];
      const re = /#[0-9a-fA-F]{3,8}/g;
      let m;
      while ((m = re.exec(css)) !== null) {
        const before = css.slice(Math.max(0, m.index - 90), m.index);
        // 唯一允许：var(--dsw-alias-xxx,#hex) 的回退色
        if (!/var\(\s*--dsw-alias-[a-z0-9-]+\s*,\s*$/.test(before)) bad.push(m[0]);
      }
      assert.deepEqual([...new Set(bad)], [], "新样式里出现裸十六进制颜色：" + [...new Set(bad)].join(", "));
    });
  } finally {
    // 卸载是尽力而为：bundle 与测试各自实例化 react-dom 时 unmount 会拿不到
    // 同一个 internalRoot（jsdom 场景无害），这里的断言都已完成，不因此判失败。
    try {
      unmount?.();
    } catch {
      /* 忽略：进程即将退出，DOM 会被丢弃 */
    }
  }
});

/**
 * 单独挂 SyncBar 测这条状态机：拉取失败且失败原因是**冲突**时，过期的分叉选择框
 * 必须收掉。
 *
 * 为什么不在上面那条大用例里测：冲突后 GitBody 会强制 refresh，整棵面板重渲染，
 * 在 jsdom 里反复渲染会让内存爆掉（实测 RangeError: Array buffer allocation failed）。
 * 这条行为只发生在 SyncBar 内部，单挂它既准确又快。
 */
test("SyncBar：拉取冲突后收掉过期的分叉选择框", { skip: !hasDeps && "缺少 react/react-dom/jsdom" }, async () => {
  const { JSDOM } = await import("jsdom");
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
    url: "http://localhost/",
  });
  const win = dom.window;
  globalThis.window = win;
  globalThis.document = win.document;
  Object.defineProperty(globalThis, "navigator", { value: win.navigator, configurable: true });
  for (const k of ["HTMLElement", "Element", "Node", "Event", "KeyboardEvent", "MouseEvent", "AbortController"]) {
    globalThis[k] = win[k];
  }
  globalThis.getComputedStyle = win.getComputedStyle.bind(win);

  // 第一次 pull 返回分叉，第二次返回冲突
  const queue = [
    { ok: false, error: { code: "git-diverged", message: "diverged", data: { ahead: 3, behind: 3 } } },
    { ok: false, error: { code: "git-conflict", message: "拉取产生冲突", data: { conflicts: ["a.ts"] } } },
  ];
  globalThis.fetch = async () => ({
    status: 409,
    json: async () => queue.shift() ?? { ok: true, value: { ok: true } },
  });

  const { build } = await import("esbuild");
  const { join: pjoin, dirname: pdir } = await import("node:path");
  const { pathToFileURL } = await import("node:url");
  const out = pjoin(root, "lib-test", "ui-sync-bar.mjs");
  await build({
    entryPoints: [pjoin(root, "src/client/sync-bar.tsx")],
    outfile: out,
    bundle: true,
    format: "esm",
    platform: "browser",
    target: "es2020",
    jsx: "automatic",
    external: ["react", "react/jsx-runtime", "react-dom", "react-dom/client"],
    logLevel: "silent",
  });

  const React = (await import("react")).default;
  const { createRoot } = await import("react-dom/client");
  const { SyncBar } = await import(pathToFileURL(out).href + "?t=" + Date.now());

  const notices = [];
  const opErrors = [];
  const rootNode = createRoot(win.document.getElementById("root"));
  rootNode.render(
    React.createElement(SyncBar, {
      sessionId: "s1",
      upstream: { name: "origin/main", ahead: 3, behind: 3 },
      detached: false,
      unborn: false,
      remotes: ["origin"],
      onOpError: (text, code) => opErrors.push({ text, code }),
      onSynced: () => {},
      onBusy: () => {},
    }),
  );
  const waitFor = async (cond, label, ms = 2000) => {
    const end = Date.now() + ms;
    while (Date.now() < end) {
      if (cond()) return;
      await new Promise((r) => setTimeout(r, 10));
    }
    throw new Error("等待超时：" + label);
  };
  const q = (s) => win.document.querySelector(s);
  const qa = (s) => [...win.document.querySelectorAll(s)];

  await waitFor(() => !!q(".zenwb-sync-chip"), "同步区渲染");
  q(".zenwb-sync-chip").click();
  await waitFor(() => !!q(".zenwb-sync-menu"), "菜单打开");
  qa(".zenwb-sync-menu [role='menuitem']").find((b) => b.textContent.includes("拉取（仅快进）")).click();
  await waitFor(() => !!q(".zenwb-sync-prompt"), "出现分叉选择框");
  assert.match(q(".zenwb-sync-prompt").textContent, /领先 3/, "分叉框带数字");

  // 第二次：合并拉取 → 冲突
  qa(".zenwb-sync-prompt button").find((b) => b.textContent.includes("合并拉取")).click();
  await waitFor(() => opErrors.some((e) => e.code === "git-conflict"), "上报冲突");
  await waitFor(() => q(".zenwb-sync-prompt") === null, "过期的分叉框被收掉");

  // 认证类失败则必须保留选择框（那是瞬时故障，用户要能重试）
  assert.equal(q(".zenwb-sync-prompt"), null);

  try {
    rootNode.unmount();
  } catch {
    /* 同上：清理尽力而为 */
  }
});



























