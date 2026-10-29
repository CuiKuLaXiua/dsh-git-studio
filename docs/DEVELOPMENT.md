# 开发说明

## 架构

- `src/shared/`：host/client 共用的**纯函数**与协议，无 IO，客户端只读不改。
  - `protocol.ts` — 方法前缀、信封、13 个 `ErrorCode` 及 HTTP status 映射。
  - `git-parse.ts` — `parseStatusZ`（含 origPath/conflict）、`parseNumstat`、
    `guardRepoPath(s)` / `guardRefName` / `guardRev` 参数守卫。
- 宿主端 `src/host/*.ts`
  - `git-run.ts` — `runGit`：超时分档、`network` 环境隔离、stderr → 错误码归类。
  - `git-queue.ts` — 按仓库根串行队列：写/网络方法排队，只读不排。
  - `git-api.ts` — 方法表：status / diff / stage / unstage / commit / branch / log /
    discard / checkout / init / commitFiles / commitDiff / fetch / pull / push / opAbort。
  - `index.ts` — 路由注册、body 1MB 限额、业务错误 → HTTP 状态与信封映射。
  - `path-security.ts` / `trust-fence.ts` — 路径白名单与回环/信任主机校验。
- 浏览器端 `src/client/*.tsx`
  - `index.tsx` — 会话头按钮 + `position:fixed` 浮窗（拖动、缩放、Esc 关闭、焦点回归）。
  - `git-body.tsx` — 主体：变更/历史/冲突/搜索，按类别治理在途请求。
  - `diff.ts` — `parsePatchRows`：从 hunk 头解析两列真实行号（纯函数，可单测）。
  - `branch-menu.tsx` / `history.tsx` / `sync-bar.tsx` / `confirm.tsx` / `patch-view.tsx`。
- 构建：`npm run build`（esbuild 打包双半结构到 `lib/`）。
- 自检：`npm run smoke`（语法 + 注册面锚点）。
- 测试：`npm test`（纯函数单测 + 真实 git 临时仓库集成测试）；
  `npm run test:ui` 需另装 react/react-dom/jsdom，缺依赖时自动跳过。

## 契约纪律

- `docs/TECH-PLAN-v0.2.md` 是唯一契约来源；字段**只增不改**。
- 客户端一律按 `error.code` 分支，禁止按 HTTP status 或 message 文本判断。
- 新增文案直接写中文（本期不做 i18n，不留 `t()` 占位）。

## 功能入口：为什么用 `conversation.session.header.utilities`

DSH（Web 与桌面共用壳）在会话标题栏右上角提供右对齐工具区插槽
`conversation.session.header.utilities`（list，session 作用域），官方
`ui-open-in-app`、`ui-schedule` 均注册于此。这是标准 DSH 中与"右上角入口"
语义最接近的原生位置。

旧版为适配 Zenith 自研壳的固定标题栏，曾通过 `#zenith-header-extra` /
`#zenith-header-extra-fallback` DOM 挂载点把按钮 portal 进 shell 头部簇。
独立版已把 `MOUNT_IDS` 置空，`useShellMount()` 恒返回 null，入口统一走原生插槽。

## 安装到桌面端（开发 link 模式）

调试时用 `link:` 把桌面端 profile 直接链到源码目录，改完源码 `npm run build` + 重启桌面端
即可，不需要每次打包安装。实现见根目录 `install-to-desktop.cmd`（或手动执行）：

```sh
npm run build
dsh plugin --profile desktop add "link:D:\code\dsh-git-studio"
```

两条硬性时序，踩错了会误判成「插件没装上」：

1. **改了 `src/` 必须 `npm run build`** —— 运行时加载的是 `lib/`，不是 `src/`。
2. **改了 `lib/` 必须重启桌面端** —— 宿主半端 `lib/index.js` 在启动时 `apply` 一次并注册
   路由，之后不会重读文件。浏览器半端 `lib/client.js` 随页面刷新重新拉取，但宿主半端
   不重启就会保留旧方法表，表现为新方法返回 `unknown method: git.xxx`。

验证方法：桌面端点 Git 面板；若 `git.checkout` 报 `unknown method`，说明宿主半端还是旧进程。

切回正式包：

```sh
dsh plugin --profile desktop add dsh-git-studio
```

## 本地测试

```sh
dsh plugin --profile web add file:D:\code\dsh-git-studio
```
