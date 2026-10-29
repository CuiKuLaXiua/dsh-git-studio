# dsh-git-studio 技术方案 v0.2（打磨 + 功能补齐）

状态：待确认 · 架构师 · 2026-10-29
基线：v0.1.1（host 8 个方法：status/diff/stage/unstage/commit/branch/log/discard）

---

## 1. 结论

Chief 的现状判断成立，但三阶段切法要改两处：

1. **「提交详情 diff」从 P2 前移到 P0**。它只加两个只读方法、不涉网络、不改数据模型，却是历史视图目前唯一的用处。放 P2 会让 P0 交付后历史仍是死列表。
2. **P0 必须含无障碍阻塞项（Esc、焦点回归、ARIA）**，但**不做焦圈（focus trap）**。这是非模态浮窗，用户要能随时回去和对话交互；焦圈会把人困住。见 §6.3 决策 D1。

另外确认一条实现原则：**所有写操作默认不可执行危险动作**（不 force push、不自动 merge、不自动 stage 冲突文件），失败时把 git stderr 原文透给用户，不编造业务规则。

---

## 2. 范围

### 目标
- P0：把已有能力接上线、修 diff 行号等硬 bug、补 a11y 阻塞项、补冲突标识与提交详情。
- P1：fetch / pull / push / 中止在途合并，网络失败有明确错误码。
- P2：几何持久化、快捷键、i18n、样式与死代码清理。

### 非目标（明确不做）
- 文件树浏览、内置编辑器、文件内容预览（README 现有承诺，见 §8 文档诚实化）
- stash、tag、remote 增删改、rebase -i、cherry-pick、reset --soft
- force push、amend（P2 再议）
- 服务端取消在途 git 进程（客户端 abort 仅丢弃结果）
- 多仓库 / 仓库切换（只认会话 cwd 所在仓库）
- 触屏拖拽与双指缩放（桌面/Web 鼠标优先）
- 全量 i18n 翻译（P2 只做 zh 文案抽离）

---

## 3. 契约总则

### 3.1 信封（`src/shared/protocol.ts`）

```ts
type Envelope<T> =
  | { ok: true; value: T }
  | { ok: false; error: { code: string; message: string; data?: Record<string, unknown> } }
```

`error.data` 为新增可选字段，用于带结构化补充信息（冲突文件列表、可用远端列表）。向后兼容。

### 3.2 错误码表（新增，全部进 `ErrorCode`）

| code | HTTP | 触发 | data |
|---|---|---|---|
| `bad-request` | 400 | 缺字段 / 参数非法 / 分支名非法 | `{ field }` |
| `forbidden` | 403 | 路径越界、非信任主机 | — |
| `not-found` | 404 | 未知方法、未知提交 | — |
| `too-large` | 413 | body > 1MB | — |
| `git-locked` | 409 | stderr 含 `index.lock` / `Unable to create` | — |
| `git-conflict` | 409 | 操作产生冲突（pull/merge/rebase） | `{ conflicts: string[] }` |
| `git-diverged` | 409 | `--ff-only` 拉取时分叉 | `{ ahead, behind }` |
| `git-non-fast-forward` | 409 | push 被拒（非快进） | `{ branch }` |
| `git-no-upstream` | 409 | 无上游且无法唯一推断远端 | `{ remotes: string[] }` |
| `git-auth` | 502 | 认证失败（见 §5.2 判定规则） | — |
| `git-timeout` | 502 | 命令超时 | `{ method, timeoutMs }` |
| `git-not-found` | 502 | 无法执行 git | — |
| `git-error` | 502 | 其他 git 非零退出，message = stderr 原文 | `{ exitCode, argv0 }` |
| `internal` | 500 | 未预期异常（已记日志） | — |

**客户端纪律**：一律按 `code` 分支，禁止按 HTTP status 或 message 文本判断。

### 3.3 超时（host）

| 类别 | 方法 | 超时 |
|---|---|---|
| 探测 | `rev-parse --show-toplevel` | 5s |
| 本地读 | status / diff / log / branch / commitFiles / commitDiff | 30s |
| 本地写 | stage / unstage / commit / discard / checkout / init | 30s |
| 网络 | fetch / pull / push | 120s |

客户端 `apiCall` 默认 20s，网络方法必须显式传 `timeoutMs: 130_000`。

### 3.4 并发：按仓库根串行

host 新增模块级 `Map<root, Promise<void>>` 队列。**写方法与网络方法**（stage/unstage/commit/discard/checkout/init/fetch/pull/push/opAbort）同根串行；只读方法不排队。
理由：现状 `git.commit` 与 `git.push` 可能并发改 index/ref，git 自身用锁兜会直接报 `index.lock` 给用户，体验更差。

### 3.5 参数守卫（`src/shared/git-parse.ts`，纯函数，可单测）

```ts
guardRepoPath(v): string        // 现有逻辑迁入 shared
guardRepoPaths(v): string[]     // ≤500 条
guardRefName(v): string         // 分支/远端名：拒空、>200、以 '-' 开头、
                                // 含 \x00-\x20 或 ~^:?*[\、含 ".."、以 '/' 或 '.lock' 结尾
guardRev(v): string             // 提交引用：/^[0-9a-f]{4,64}$/i，或 refname 走 guardRefName
```
`guardRefName` 是 P0 的安全前置：`["checkout", name]` 若 name 为 `-f` 会被 git 当 flag 解析。

---

## 4. P0 — 接线 / 修 bug / 补低风险功能

### 4.1 `git.status` 扩展（改）

请求：`{ sessionId?, cwd? }`

返回 `value`：
```ts
{
  isRepo: true;
  root: string;                       // 绝对路径
  branch: string;                     // 短名；分离头 = "HEAD"
  detached: boolean;                  // branch === "HEAD"
  unborn: boolean;                    // 尚无首次提交（git log 会失败，需前端区分空态）
  upstream: { name: string; ahead: number; behind: number } | null;
  operation: "merge" | "rebase" | "cherry-pick" | "revert" | null;
  entries: {
    path: string;
    xy: string;                       // 原样保留（'M ', ' M', '??', 'UU' …）
    conflict: boolean;                // xy ∈ {UU,AA,DD,AU,UA,DU,UD}
    origPath: string | null;          // 重命名/Copy 的原路径（现解析里被跳过，需保留）
  }[];
  truncated: boolean;                 // >2000 条截断
}
```
非仓库维持 `{ isRepo: false }`（不加字段，前端已分支）。

实现要点：
- `upstream` 名：`git rev-parse --abbrev-ref --symbolic-full-name @{upstream}`；失败（无上游）→ `null`。
- `ahead/behind`：`git rev-list --left-right --count <up>...HEAD` → `"behind\tahead"`（左=上游=behind）。**不用 `%(upstream:track)` 的英文文本解析**，避免文案耦合。
- `operation`：仅当 `entries` 存在冲突时才探测（`git rev-parse --git-dir` + `fs.access` MERGE_HEAD / rebase-merge / rebase-apply / CHERRY_PICK_HEAD / REVERT_HEAD），非冲突常态零额外开销。
- 三个并行调用（VCS 探测已有 root，直接复用）。

### 4.2 `git.checkout`（新）

请求：`{ sessionId?, cwd?, branch: string, create?: boolean }`
返回：`{ branch: string }`
- `create: true` → `git switch -c <branch>`（只从 HEAD 建，带 startPoint 属非目标）
- 否则 `git switch <branch>`
- 名字过 `guardRefName`；工作区脏导致失败 → `git-error` 透 stderr（文案含 "Your local changes"）。

### 4.3 `git.branch` 扩展（改）

返回：`{ current: string; names: string[]; remotes: string[] }`
`remotes` 来自 `git remote`，供 P1 的 push/fetch 在无上游时给用户选；多个远端时不做猜测。
**不做**：全分支 ahead/behind（N 次 rev-list，成本不成比例）。

### 4.4 `git.init`（新）

请求：`{ sessionId?, cwd? }`；仅当 `isRepo: false` 时前端才显示入口。
返回：`{ root: string; branch: string }`
- 执行 `git init`（**不带 `-b`**，尊重用户 `init.defaultBranch` 配置，不替他决定分支名）
- 已存在 `.git`/父仓库 → `git-error`（透 stderr）

### 4.5 冲突支持（P0 关键安全点）

- `git.status` 给出 `conflict: true`；前端单列「冲突 N」区，放在最顶部，徽标用红色 + 文案「冲突」。
- 冲突行操作只有两个：**查看差异**、**标记为已解决**（调 `git.stage`，`allowConflict: true`）。
- `git.stage` 增加 `allowConflict?: boolean`（默认 false）：**默认拒绝冲突路径**并返回
  `bad-request` + `data.conflicts`。理由：「全部暂存」若把带冲突标记的文件塞进 index，用户会提交出 `<<<<<<<` 到历史里。
- `git.diff` 对冲突文件返回 combined diff（`diff --cc`，`@@@` 三段 hunk），前端解析器必须不崩（见 §4.7）。

### 4.6 提交详情：`git.commitFiles` / `git.commitDiff`（新，只读）

`git.commitFiles { sessionId?, cwd?, commit: string }` →
```ts
{ merge: boolean; base: string;
  files: { path: string; status: "A"|"M"|"D"|"R"|"C"|"T"; additions: number | null; deletions: number | null }[] }
```
`git.commitDiff { sessionId?, cwd?, commit: string, path?: string }` → `{ base: string; patch: string }`

实现（单一路径，避开 `git show` 对合并提交的差异）：
1. `base = git rev-parse --verify <commit>^` 成功取其全哈希；失败（根提交）→ 用空树常量 `4b825dc642cb6eb9a060e54bf8d69288fbee4904`。
2. 文件列表：`git diff --name-status <base> <commit>` + `git diff --numstat <base> <commit>`（并行）。
   `-`（二进制）→ `additions/deletions = null`。
3. patch：`git diff --no-color -U3 <base> <commit> [-- <path>]`，上限 512KB（同 `git.diff`）。
4. `<commit>` 先过 `guardRev`；未知提交 → `not-found`。

语义说明：合并提交按**第一父**比对（`<sha>^`），不做 combined diff；前端对 `merge: true` 显示一条说明。

### 4.7 diff 真行号（修 bug）

现状 `git-body.tsx:326` 用 `i + 1` 渲染序号。新增 `src/client/diff.ts`（纯函数，可单测）：

```ts
type PatchRow =
  | { kind: "file"; text: string }
  | { kind: "meta"; text: string }                                  // \ No newline、Binary files
  | { kind: "hunk"; text: string; combined: boolean }
  | { kind: "add"; text: string; oldNo: null; newNo: number }
  | { kind: "del"; text: string; oldNo: number; newNo: null }
  | { kind: "ctx"; text: string; oldNo: number; newNo: number }

parsePatchRows(patch: string): PatchRow[]
```
- `@@ -a,b +c,d @@` 解析起点与行数（计数省略时默认 1，`a`/`b` 解析为 0 时从 0 起）。
- `@@@ -a,b -c,d +e,f @@@`（combined）→ `combined: true`，行号一律渲染为 `—`，仍按 +/-/ctx 着色。
- 渲染为**两列行号**（旧号 / 新号），空侧留空；行号列 `aria-hidden="true"`。
- 单元测试用例必须覆盖：新增文件（`+0,0`）、删除到空（`+0,0`）、单行 hunk、合并 diff、`\ No newline at end of file`。

### 4.8 客户端错误模型（改 `src/client/api.ts`）

```ts
class ApiError extends Error { code: string; status: number; data?: Record<string, unknown> }
function isApiError(e: unknown, code?: string): e is ApiError
```
`apiCall` 解析信封失败时抛 `ApiError`（不再只抛 `new Error(message)`）。
前端必须处理的分支：
- `git-conflict` → 冲突区 + `data.conflicts`
- `git-non-fast-forward` → 提示「先拉取」，给「立即拉取」按钮（P1）
- `git-no-upstream` → 给远端选择
- `git-locked` → 提示「另一个 git 操作正在进行」

### 4.9 交互补齐（P0）

| 项 | 做法 |
|---|---|
| 文件搜索 | 头部下方 `input[type=search]`，`aria-label="搜索变更文件"`；客户端过滤（path 包含，忽略大小写），无结果空态「没有匹配的文件」；`Esc` 清空 |
| 自动刷新 | `visibilitychange`→visible 且距上次刷新 >3s 时 refresh；窗口 `focus` 同规则；每次写操作成功后强制 refresh（已有）+ `aria-live` 播报 |
| 成功反馈 | 页面内 `role="status" aria-live="polite"` 区域，文案如「已暂存 3 个文件」「已提交 abc1234」；不用 toast 库 |
| busy 语义 | 把 `busy: boolean` 换成 `Set<"status"|"log"|"mutate"|"sync"|"diff">`；只有相关控件禁用（提交按钮不再因为日志加载而变灰） |
| 破坏性确认 | 新增 `ConfirmDialog`（标题/正文/确认词/危险色），替代 `window.confirm`。Trap 焦点于对话框内（**这个是模态，做焦圈 + Esc 取消**），默认焦点在「取消」 |
| 历史条目 | 提交行整行可点（`<button>` 包住信息区），进入 `commitFiles` 列表，再点文件看 patch；返回两级 |
| unborn 仓库 | `git.log` 在无提交时返回 `{ entries: [], page: 30, unborn: true }` 而不是抛错；前端历史空态显示「还没有提交，暂存并提交第一个变更」 |
| 窄屏 | `@media (max-width: 520px)`：浮窗改 `inset: 8px` 全屏 sheet（宽高 100%，圆角降级），拖动柄隐藏；`defaultRect()` 同步按视口夹取 |

### 4.10 a11y 阻塞项（P0）

- `FileRow` 名称由 `<span onClick>` 改 `<button type="button">`；行容器改 `<li>`，列表 `<ul role="list">`。
- 每个图标按钮 `aria-label` 含目标文件名，如 `aria-label="暂存 src/a.ts"`；`title` 保留作为鼠标提示。
- 变更/历史分段控件：`role="tablist"` + `role="tab"` + `aria-controls` + 面板 `role="tabpanel"`；**左右方向键在 tab 间移动焦点**（WAI-ARIA tabs 模式）。
- 浮窗：`role="dialog"` + `aria-modal="false"` + `aria-labelledby` 指向标题；**Esc 关闭**（监听 document，仅在焦点在面板内或面板开着时生效）；关闭后焦点回到触发按钮（`data-git-studio-panel`）。
- 打开时焦点落在标题栏（`tabIndex={-1}` 的标题容器），Tab 顺序自然流出面板（非模态，不做焦圈）。
- 对比度：徽标配色只用 `color-mix(... 16%, transparent)` 前景/背景成对 token，前端自检 4.5:1；禁止出现硬编码十六进制颜色。
- 动效：`@media (prefers-reduced-motion: reduce)` 关闭骨架屏 shimmer 与旋转动画。

### 4.11 P0 验收

1. 空仓库打开面板 → 显示「不是 Git 仓库」+「初始化仓库」按钮 → 点击后进入变更视图。
2. 分支下拉能看到全部分支，切换后头部与状态更新；非法分支名被拒（`bad-request`）。
3. 造一个冲突（两分支改同一行 merge）→ 冲突区置顶，红徽标；「全部暂存」不包含冲突文件；点「标记为已解决」后冲突消失。
4. diff 左侧两列行号与文件真实行号一致（新增文件从 1 起、删除侧为空）。
5. 历史点提交 → 文件列表（含增删行数）→ 点文件看到该提交的 patch。
6. 键盘全流程可完成：Tab 到文件行 → Enter 打开 diff → Esc 返回 → Esc 关闭浮窗 → 焦点回按钮。
7. 断网/无 git 环境：面板显示可读错误 + 重试，不白屏。

---

## 5. P1 — 同步能力

### 5.1 方法

**`git.fetch { sessionId?, cwd?, remote?: string, prune?: boolean }`**
→ `{ message: string; upstream: { name, ahead, behind } | null }`
- `git fetch <remote?> [--prune]`；remote 过 `guardRefName`
- 成功后顺带重算 upstream（复用 §4.1 逻辑），前端一次拿到新计数

**`git.pull { sessionId?, cwd?, strategy?: "ff-only" | "merge" | "rebase", remote?: string }`**
→ `{ status: "up-to-date" | "fast-forward" | "merged" | "rebased"; message: string; upstream: {...} | null }`
- 默认 `strategy: "ff-only"` → `git pull --ff-only`；分叉时 git 退出 1 → 映射 `git-diverged` + `data { ahead, behind }`（**不自动 merge/rebase，交给用户选**）
- `merge` → `git pull --no-rebase --no-edit`
- `rebase` → `git pull --rebase`
- 产生冲突：git 退出非 0 且 `git diff --name-only --diff-filter=U` 非空 → 抛 `git-conflict` + `data.conflicts`（这是**状态而非失败**，前端进冲突流程，展示 `git.opAbort` 入口）

**`git.push { sessionId?, cwd?, remote?: string, branch?: string, setUpstream?: boolean }`**
→ `{ message: string; remote: string; branch: string }`
- 无上游：从 `git remote` 取；恰好 1 个 → 自动用并加 `-u`；0 或 ≥2 个 → `git-no-upstream` + `data.remotes`
- 拒绝非快进（stderr 含 `[rejected]` / `non-fast-forward`）→ `git-non-fast-forward` + `data.branch`
- **不支持 force**（`--force`/`--force-with-lease` 不进任何参数位置）

**`git.opAbort { sessionId?, cwd?, op: "merge" | "rebase" | "cherry-pick" | "revert" }`**
→ `{ ok: true }`；执行 `git <op> --abort`。`op` 走白名单枚举，不接受自由文本。
价值：pull/merge 冲突后用户不会被困在中间态（这是 P1 里唯一"解困"入口，值得做）。

### 5.2 认证与环境纪律（关键风险）

`runGit` 增加选项 `network: true` 时 env 追加：
```
GIT_TERMINAL_PROMPT=0        // 绝不弹终端凭据提示（stdin 本来就是 ignore，会挂到超时）
GIT_ASKPASS=<noop 脚本路径>   // 兜底，防止 credential helper 走 GUI 提问
GIT_SSH_COMMAND 不动          // 尊重用户 ssh 配置；无 key 时靠 BatchMode 由超时兜底
```
`git-auth` 判定：stderr 命中 `/could not read Username|Authentication failed|Permission denied \(publickey\)|terminal prompts disabled/i`。
前端文案固定为：「需要一个可用的 git 凭据（HTTPS 凭据管理器或 ssh-agent），本面板不收集密码」。

### 5.3 客户端

- 头部 branch 胶囊右侧加同步区：`↑ahead ↓behind` 数字 + 下拉（拉取/推送/获取）；无上游时显示「未设置上游」+「推送并设置上游」。
- 网络按钮单独 busy 键 `"sync"`，其它控件不受影响；期间显示「正在推送…」，超过 10s 补一行「首次推送可能需要认证」。
- 同步完成 → `aria-live` 播报 + 强制 refresh。
- 冲突 → 顶部横幅：「合并进行中，N 个冲突 · 标记已解决后提交 / 中止合并」。中止 → ConfirmDialog。
- 分叉 → 对话框：「本地落后 X、领先 Y，无法快进」，两个按钮「变基拉取」「合并拉取」（都需确认），默认不执行。

### 5.4 P1 验收

1. 有上游且干净：fetch → ahead/behind 数字正确；pull → `up-to-date`。
2. 分叉：pull 返回 `git-diverged` 并弹选择框；选「变基拉取」后状态正常。
3. 制造冲突：pull 返回 `git-conflict`，横幅出现，abort 后工作区恢复。
4. 无凭据仓库：15s 内返回 `git-auth`，不卡到 120s。
5. push 被拒：`git-non-fast-forward`，点「先拉取」走 P1 流程。
6. 一次只有一条写/网络命令在跑（同时点提交+推送，第二条排队）。

---

## 6. P2 — 体验重构

### 6.1 几何持久化
- `localStorage["git-studio.float.v1"] = {x,y,width,height}`，写时机：拖动/缩放结束（`mouseup`）debounce 300ms。
- 读取校验：四个数均为有限数、`width≥280 && height≥320`、矩形与视口至少有 80×40 可见；否则回落 `defaultRect()`。
- 视口缩小（`resize`）时夹回可见区。

### 6.2 快捷键
| 键 | 作用 | 范围 |
|---|---|---|
| `Esc` | 关浮窗 / 返回列表 / 取消输入 | 面板内（P0 已做关闭，P2 补分层返回） |
| `⌘/Ctrl+Enter` | 提交 | 提交框（已有） |
| `⌘/Ctrl+R` 或 `F5` | 刷新 | 面板内，`preventDefault` |
| `⌘/Ctrl+K` | 聚焦文件搜索 | 面板内 |
| `↑/↓` | 文件行/提交行移动焦点 | 列表 |
| `←/→` | tab 切换 | tablist |

不做：自定义键位、命令面板。

### 6.3 决策 D1：非模态浮窗不做焦圈
`role="dialog"` + `aria-modal="false"`，Esc 关闭 + 焦点回归 + 首焦点落位；Tab 可自由离开面板。
理由：面板的价值是边看对话边操作 git；焦圈会让键盘用户无法回到输入框，是无障碍倒退。确认对话框（模态）才做焦圈。

### 6.4 i18n（zh 先行）
- **P2 范围**：抽出 `src/client/i18n.ts`，键值集中，默认 zh；`locale/zh.json` 保留插件 meta。非目标：en 全量翻译（可后续加 `locale/en.json` 覆盖层）。
- 现状问题：所有文案硬编码在 `git-body.tsx`，P0/P1 期间新增文案要用 `t("key")`，避免二遍返工。

### 6.5 死代码清理
- `styles.ts` 删除无引用块：`.zenwb-filetabs`、`.zenwb-files*`、`.zenwb-tree*`、`.zenwb-search-results`、`.zenwb-pathinput`、`.zenwb-fileinfo`、`.zenwb-filepath`、`.zenwb-termdrawer*`、`.zenwb-tabbar/.zenwb-tab`（若确认无引用）、`[data-zenwb-host]`/`[data-zenwb-panel]`/`html[data-zenwb-mode]` 旧 workbench 三件套。
- 方法：逐类名在 `lib/client.js` grep 命中数 = 0 才删；保留 `.zenwb-btn/.zenwb-fi*/.zenwb-iconbtn/.zenwb-sk*/.zenwb-on/.zenwb-busy/.zenwb-spin`。
- 预期：CSS 40KB → 18KB 左右；`npm run smoke` 增一条「无未引用 zenwb- 类」检查（可选）。

### 6.6 P2 可选（需用户点头才做）
`amend`、`全部丢弃`、`force-with-lease`（必须双确认 + 显示目标分支）。

---

## 7. 模块划分与文件归属

| 文件 | 负责 | 内容 |
|---|---|---|
| `src/shared/protocol.ts` | 后端 | ErrorCode 扩充、`error.data` 类型 |
| `src/shared/git-parse.ts` | 后端（新） | `parseStatusZ`（迁移+origPath/冲突）、`parseNumstat`、`guardRepoPath(s)`、`guardRefName`、`guardRev` —— 纯函数，无 IO |
| `src/host/git-api.ts` | 后端 | 8 个现有方法改 + 6 个新方法（checkout/init/commitFiles/commitDiff/fetch/pull/push/opAbort） |
| `src/host/index.ts` | 后端 | 方法表、错误码映射、串行队列接入 |
| `src/host/git-run.ts` | 后端（新，建议） | 从 git-api 抽出 `runGit`（network 选项、超时分类、错误码归类），避免 git-api 超 500 行 |
| `tests/*.test.mjs` + `build-tests.mjs` | 后端 | 纯函数单测 + 临时仓库集成测试 |
| `package.json` | 后端 | `"test": "node build-tests.mjs && node --test lib-test/"` |
| `src/client/api.ts` | 前端 | `ApiError`、`isApiError` |
| `src/client/diff.ts` | 前端（新） | `parsePatchRows`（P0 核心修复点） |
| `src/client/confirm.tsx` | 前端（新） | 模态确认框 |
| `src/client/branch-menu.tsx` | 前端（新） | 分支列表/切换/新建 |
| `src/client/history.tsx` | 前端（新） | 提交列表 + 提交文件列表 + 提交 patch |
| `src/client/sync-bar.tsx` | 前端（P1 新） | ahead/behind + 拉取/推送 |
| `src/client/git-body.tsx` | 前端 | 组合以上；busy 键化、搜索、冲突区、a11y |
| `src/client/index.tsx` | 前端 | 浮窗 Esc/焦点回归/窄屏；P2 几何持久化 |
| `src/client/styles.ts` | 前端 | 新样式；P2 清理 |
| `docs/`, `README.md`, `CHANGELOG.md` | 架构师/Chief | 见 §8 |

**并行边界**：`protocol.ts`、`git-parse.ts` 由后端独立写完并先提交构建，前端只读不改；前端可先按本文档 §4/§5 的字段写 mock（`src/client/mock.ts`，构建时 tree-shake 不进产物的方式：仅 dev 用，见下方说明——实际做法是前端本地临时文件不提交）。避免前后端互相等。

---

## 8. 文档诚实化（P0 一并改）

README / `locale/*.json` 现在声称「推送」「文件树浏览与内容预览」「分支查看与切换」：
- 推送：P1 上线后为真。
- 分支切换：P0 后为真。
- 文件树浏览与内容预览：**永不实现**，删除该行；`locale/zh.json`、`locale/en.json` 的 description 同步去掉「文件浏览」。
- CHANGELOG 按阶段加 `0.1.2`（P0）、`0.2.0`（P1）、`0.2.1`（P2）。

---

## 9. 风险与取舍

| # | 风险 | 处置 | 残留 |
|---|---|---|---|
| R1 | 网络命令长时间占用 | 120s 超时 + 同根串行 + 独立 busy 键 | 客户端 abort 后服务端 git 仍会跑完（文档化，非目标） |
| R2 | 凭据提示卡死 | `GIT_TERMINAL_PROMPT=0` + `GIT_ASKPASS` + 超时 → `git-auth` | 用户需自行配凭据 |
| R3 | 大仓库 status 慢 | 2000 截断 + 只在 focus/写操作后刷新（不轮询） | 首次打开仍可能 1-3s |
| R4 | `-uall` 展开 node_modules | 保持现状 + 截断提示 | 不做自动改 .gitignore |
| R5 | 冲突文件被批量暂存 | 后端默认拒绝 + `allowConflict` 显式开启 | 无 |
| R6 | 分支名/rev 被当 flag | `guardRefName`/`guardRev` 白名单前置 | 无 |
| R7 | 破坏性操作误触 | 保留单文件确认；批量丢弃/force 都留到 P2 且双确认 | 无 |
| R8 | 浮窗挡住对话 | P2 几何持久化 + 可移动到边缘 | 无 |
| R9 | 竞态：status 慢回包盖新状态 | 沿用 `begin(kind)` abort；写操作后强制 refresh | 无 |
| R10 | 主题错乱/硬编码色 | 只用 `--dsw-alias-*`；审查员按此条查 | 无 |
| R11 | 合并提交差异化语义 | 明示「按第一父比对」 | 不做 combined diff |
| R12 | 前后端并行接口漂移 | 本文档为唯一契约；字段只增不改；`protocol.ts` 后端先落地 | 无 |

---

## 10. 待确认问题（请用户/Chief 拍板）

1. **pull 默认策略**：我建议默认 `--ff-only`（分叉就报错让用户选），而不是默认 merge/rebase。是否同意？
2. **force push**：我建议不提供。是否同意？
3. **冲突解决边界**：面板只做「查看冲突 diff / 标记已解决 / 中止合并 / 复制路径」，不做内置编辑器合并。是否认可？
4. **README 的「文件树浏览与内容预览」**：代码已不存在，我建议删掉这条宣传而不是补实现。是否同意？
5. **P2 可选项**（amend / 全部丢弃 / force-with-lease）：本期是否全部不做？
6. **是否需要 stash**：我建议不做（不在本期三阶段内）。

默认按上述建议执行；有异议的条目请指出，其余按本文档开工。
