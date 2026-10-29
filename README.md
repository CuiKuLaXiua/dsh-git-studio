# dsh-git-studio

DeepSeek Harness (DSH) 标准插件 — **Git Studio**：一个独立的 Git 工作面板。

在 DSH 桌面端 / Web 端的**会话头部右上角**点击 Git 按钮，即可打开一个**可拖拽、可缩放的独立浮窗**，直接操作当前会话工作目录所在的 Git 仓库：

- 仓库状态（分支、上游 ahead/behind、暂存/未暂存/未跟踪文件）
- 暂存 / 取消暂存 / 提交
- 分支查看、切换、新建
- 同步：获取 / 拉取（快进、合并、变基）/ 推送（含设置上游）
- 冲突处理（查看冲突 diff / 标记为已解决 / 中止在途合并或变基）
- 提交历史（log）→ 提交改动文件（含增删行数）→ 单文件 patch
- 文件差异查看（两列真实新旧行号）
- 变更文件搜索过滤
- 非仓库目录一键 `git init`

## 功能入口位置

本插件使用 DSH 官方会话头部扩展点 **`conversation.session.header.utilities`**（右对齐工具区）：

- 该插槽渲染在会话标题栏右上角，与官方 `Open In...`、日程等按钮并排；
- **Web 端与桌面端共用同一套 UI**，因此桌面端与 Web 端行为完全一致；
- 点击按钮后，Git 面板以 `position:fixed` 独立浮窗打开（不占用右侧栏），可拖动标题栏、右下角缩放。

> 注：早期版本为适配 Zenith 自研壳（`dsh-zenith-shell`）的固定标题栏，曾用 `#zenith-header-extra` DOM 挂载点把按钮 portal 进 shell 头部簇。独立版已禁用该逻辑，统一走 DSH 原生会话头插槽。

## 安装

前置：已安装 DeepSeek Harness（Web 或桌面版），本机已安装 `git` 命令行。

### Web 版

```sh
dsh plugin --profile web add dsh-git-studio
```

重启 dsh 服务后，打开一个位于 git 仓库内的项目会话，右上角出现 Git 按钮。

### 桌面版

1. 打开桌面端 → 侧边栏 **Plugins / 插件** 页
2. 安装来源填 `dsh-git-studio`（或本地 tarball 的 `file:` 路径）
3. 按提示重启桌面端生效

### 从 GitHub 安装（未发布 npm 时）

```sh
dsh plugin --profile web add github:CuiKuLaXiua/dsh-git-studio
```

> 本插件是 bundle 型包（声明了 `dsh.bundle.patch` 与 `dsh.client`），`dsh plugin add` 会自动加入
> profile 的 `dsh.profile.bundles` 并应用 `cordis.patch.yml`，**不需要手工加 loader 行**。

## 数据链路与安全

- 宿主端在 `/git-studio/api` 注册同源 JSON-RPC 代理，执行 `git` 命令，共 16 个方法：
  - 只读：`status` / `diff` / `log` / `branch` / `commitFiles` / `commitDiff`
  - 本地写：`stage` / `unstage` / `commit` / `discard` / `checkout` / `init`
  - 网络：`fetch` / `pull` / `push` / `opAbort`
- 请求仅接受本机回环 / 可信宿主，并做仓库路径白名单校验（禁止绝对路径、`..` 逃逸）；
- 分支名、远端名与提交引用过白名单校验（拒绝 `-f` 之类会被 git 当 flag 吞掉的值）；
- 命令通过 `spawn("git", [...args])` 参数数组执行，不经 shell，无命令注入面；
- 写操作与网络操作按仓库根串行，避免并发改 index 触发 `index.lock`；
- 「全部暂存」默认拒绝冲突文件，要用「标记为已解决」显式放行，防止把 `<<<<<<<` 提交进历史；
- 网络命令禁用终端交互（`GIT_TERMINAL_PROMPT=0`），**绝不弹凭据提示**：需要认证时返回明确错误，
  面板不收集密码；凭据由系统凭据管理器或 ssh-agent 提供；
- 浏览器端只拿到 git 命令的 JSON 结果，不接触凭据。

## 已知限制

- **不支持 force push**：远端已有本地没有的提交时，推送会被拒绝并提示先拉取。这是刻意的，
  避免覆盖远端历史；因此「非快进永远推不上去」是设计而非故障。
- 拉取默认 **仅快进**（`--ff-only`）：本地与远端分叉时会停下来让你选合并或变基，不替你决定。
- 选「拉取并合并 / 变基」可能产生冲突；此时顶部会出现「中止合并/变基」入口，面板不会自动解决。
- 冲突处理只做「看 diff / 标记已解决 / 中止」，不含内置合并编辑器。
- 合并提交的差异按**第一父**比对，不做 combined diff。
- 不做文件树浏览与内容预览，不做 stash / tag / remote 增删改 / rebase -i / cherry-pick。

## 开发

```sh
npm install       # 安装 esbuild（构建依赖）
npm run build     # 从 src/ 重新构建 lib/
npm run smoke     # 语法 + 注册面锚点自检
npm test          # 解析器/守卫/契约单测 + 真实 git 临时仓库集成测试
npm run test:ui   # 界面行为验证（jsdom 真实渲染，需另装 react react-dom jsdom）
npm pack          # 打包检查
```

- 宿主端源码 `src/host/*.ts`，浏览器端源码 `src/client/*.tsx`；
- `src/shared/*` 是 host/client 共用的纯函数与协议，客户端只读不改；
- `npm run test:ui` 的验证依赖刻意不写进 `package.json`（不进产物、不增加安装负担），
  缺依赖时该用例自动 skip；本地要看界面行为时先
  `npm install --no-save react@18 react-dom@18 jsdom`。

## 开发时安装到桌面端（link 模式）

调试时不要用 tarball，用 **`link:`** 把桌面端 profile 直接链到源码目录：改完源码跑一次
`npm run build`，重启桌面端即可，不需要重新打包安装。

```sh
# 桌面端必须完全退出（托盘 -> 退出），否则宿主半端不会重新加载
npm run build
dsh plugin --profile desktop add "link:D:\code\dsh-git-studio"
```

或直接双击仓库根目录的 `install-to-desktop.cmd`（会检查进程、自动构建、再执行 link 安装）。

装好后 `~/.dsh/profiles/desktop/package.json` 的依赖会变成：

```json
"dsh-git-studio": "link:D:/code/dsh-git-studio"
```

`node_modules/dsh-git-studio` 是一个指向源码目录的 junction，所以：

- **改了 `src/` 必须 `npm run build`** —— 桌面端加载的是 `lib/`，不是 `src/`；
- **改了 `lib/` 必须重启桌面端** —— 宿主半端（`lib/index.js`）只在启动时加载一次；
  浏览器半端（`lib/client.js`）会随页面刷新重新拉取，但为稳妥起见重启最干净。

判断是否真的加载了新代码：桌面端打开 Git 面板，`git.checkout` 等新方法若返回
`unknown method`，说明宿主半端还是旧进程，重启即可。

切回正式安装包（不链接源码）：

```sh
dsh plugin --profile desktop add dsh-git-studio
```

## 发布（维护者）

见 `docs/PUBLISHING.md`。

## License

MIT
