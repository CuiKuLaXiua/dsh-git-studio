# Changelog

## [0.2.0] - 2026-10-29

功能补齐与打磨（P0 + P1）。基线 0.1.1 只有 8 个只读/本地方法，且客户端只接了其中 5 个。

### Added
- **分支**：`git.checkout` 支持切换与新建分支；头部下拉列出全部分支与当前分支。
- **同步**：`git.fetch` / `git.pull` / `git.push`，头部显示上游 ahead/behind 计数。
  拉取默认 `--ff-only`，分叉时停下来让用户选合并或变基，不替用户决定。
  无上游时：恰好一个远端则自动 `-u` 推送，0 或 ≥2 个则让用户选，不猜。
- **冲突处理**：`git.status` 标出冲突文件并置顶红徽标；可看冲突 diff、标记已解决、
  中止在途合并/变基（`git.opAbort`）。
- **提交详情**：`git.commitFiles` / `git.commitDiff`，历史列表 → 提交改动文件（含增删行数）
  → 单文件 patch，两级钻取。
- **非仓库初始化**：`git.init`，非仓库目录可一键 `git init`（不带 `-b`，尊重
  `init.defaultBranch`）。
- 变更文件搜索过滤；窗口重新获得焦点时自动刷新（距上次 >3s）；操作结果 `aria-live` 播报。

### Fixed
- **diff 行号是渲染序号而非真实行号**：改为解析 `@@ -a,b +c,d @@` 输出两列新旧行号；
  combined diff（`@@@`）行号渲染为 `—`。新增文件 `-0,0` 不再被当成第 1 行。
- **unborn 仓库取消暂存必然失败**：`git.unstage` 原用 `git reset HEAD --`，无首次提交时
  HEAD 不存在。改为 `git restore --staged`，失败回退 `git rm -r --cached`。
- **`git.log` 在无提交的仓库抛错**：改为返回 `{ entries: [], unborn: true }`，历史视图
  显示空态而不是报错。
- **operation 探测路径错误**：改用 `--absolute-git-dir`，避免在子目录会话里拼出相对路径。
- **切分支后残留旧 diff**：写操作成功后显式清空选中项、patch 与历史列表。
- **同名文件跨分支看到旧 patch**（同上修复的副作用）。

### Security
- 分支名、远端名、提交引用过白名单守卫（`guardRefName` / `guardRev`）：
  `["checkout", "-f"]` 这类值会被 git 当 flag 吃掉，现在前置拒绝。
- 「全部暂存」默认拒绝冲突文件，需「标记为已解决」显式放行，防止把 `<<<<<<<`
  提交进历史。
- 网络命令禁用终端交互（`GIT_TERMINAL_PROMPT=0` + `GIT_ASKPASS` 兜底），绝不弹凭据提示；
  面板不收集密码。认证失败归类为 `git-auth` 而不是挂到 120s 超时。
- 写操作与网络操作按仓库根串行排队，避免「提交 + 推送」并发改 index 触发 `index.lock`。

### Accessibility
- 文件行由 `<span onClick>` 改为 `<button>`，列表改语义化 `<ul>/<li>`。
- 图标按钮 `aria-label` 携带目标文件名；分段控件按 WAI-ARIA tabs 模式支持方向键。
- 浮窗 `role="dialog"` + `aria-modal="false"`，Esc 关闭、焦点回归触发按钮、
  打开时焦点落位标题栏（非模态，不做焦圈）；确认对话框是模态，做焦圈且默认焦点在「取消」。
- `prefers-reduced-motion: reduce` 下关闭骨架屏动效。

### Changed
- 错误码从 1 个 `git-error` 细分为 13 个（`git-conflict` / `git-diverged` /
  `git-non-fast-forward` / `git-no-upstream` / `git-auth` / `git-locked` / `git-timeout` /
  `git-not-found` 等），信封增加可选 `error.data`（冲突文件列表、可用远端列表），向后兼容。
- 超时分三档：仓库探测 5s / 本地 30s / 网络 120s。
- `busy` 由单一布尔改为按类别（status / log / mutate / sync / diff）的集合，
  日志加载不再让提交按钮变灰。
- 破坏性确认由 `window.confirm` 改为面板内模态确认框。
- README 与包描述删除「文件树浏览与内容预览」——该能力代码中从未存在，不补实现只改宣传。
- 明确不支持 force push，写入「已知限制」。

### Tests
- 173 个用例：解析器/守卫/协议的纯函数单测 + 真实 git 临时仓库集成测试
  （含分叉、冲突、非快进拒绝、无上游、并发串行等错误路径）。
- `npm test` 默认跑全部；`npm run test:ui` 需要额外安装 react/react-dom/jsdom，
  缺依赖时该 2 条用例自动跳过。

## [0.1.1] - 2026-10-20

### Fixed
- 修复 DSH 桌面端升级到 0.2.1 后 Git 面板报 `HTTP 405`：宿主服务 `webRuntime` 在 0.2.1
  改名为 `webStartup`，而旧版把它写进静态 `inject`（硬依赖）。服务缺失使宿主半端整体
  INACTIVE、`apply` 不执行，`/git-studio/api` 路由未注册，POST 请求落到前端静态兜底被回
  405（空 body）。
- `trustedHosts` 改为可选读取（`webStartup` → `webRuntime` 回退），同时兼容 0.1.x /
  0.2.x，缺服务时按"无额外信任主机"处理，不再阻塞插件启动。

## [0.1.0] - 2026-08

### Added
- 初始公开版本：`dsh-git-studio`
- Git 独立浮窗：仓库状态、暂存/提交、差异查看（注：此版宣传的「推送」「分支切换」
  「文件树浏览」当时并未实现，0.2.0 补齐了前两项，文件树浏览已从宣传中删除）
- 入口位于 DSH 会话头 `conversation.session.header.utilities`（右上角工具区）
- 禁用 Zenith 专用 `#zenith-header-extra` 挂载点，统一走 DSH 原生插槽
- 标准 bundle 安装：`dsh plugin --profile web add dsh-git-studio`
