/**
 * 同步区（P1，方案 §5.3）：ahead/behind 计数 + 获取/拉取/推送。
 *
 * 设计纪律：
 * - **只在有上游或能确定远端时才给动作**。没有上游时不是把按钮藏起来让人猜，
 *   而是显式说明「未设上游」并给「推送并设置上游」（恰好一个远端时后端会自动 -u）。
 * - **不提供 force**：远端领先时推送必然被拒（`git-non-fast-forward`），这里只给
 *   「先拉取」，绝不出现 force 入口（方案 §5.1 明确不做）。
 * - 分叉（`git-diverged`）不替用户决定 merge 还是 rebase：弹出选择框，默认不执行。
 * - 网络动作走独立 busy 键 `"sync"`，不冻结面板其余控件；超过 10s 追加一行
 *   「首次推送可能需要认证」的说明（方案 §5.3）。
 * - 所有失败都由父层的 `describeApiError` 统一成可读文案，本组件只负责把
 *   「下一步该点哪个按钮」呈现出来。
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { apiCall, describeApiError, isApiError, NETWORK_TIMEOUT_MS, errorList } from "./api";
import type { PullOutcome, PullStrategy, UpstreamInfo } from "./types";

export interface SyncBarProps {
  sessionId: string;
  upstream: UpstreamInfo | null;
  /** 分离头时没有「当前分支」概念，只允许显式推送分支名（本期不给入口） */
  detached: boolean;
  /** 空仓库没有可推送内容 */
  unborn: boolean;
  disabled?: boolean;
  /** 远端列表（无上游时让用户选） */
  remotes?: string[];
  /**
   * 状态型失败：由父层渲染常驻横幅并提供下一步动作。
   * 传空文本表示「清除横幅」（新请求开始时调用）——错误必须只描述当前事实。
   */
  onOpError: (text: string, code: string | null) => void;
  /** 同步成功后强制刷新（父层负责清选择与重新拉 status） */
  onSynced: (text: string) => void;
  /** 独立 busy 键 */
  onBusy: (busy: boolean) => void;
  /**
   * Esc 分层返回能力：父层（浮窗 Esc）调它关掉菜单/选择框，返回 true 表示已消费。
   * 与 history 的 backRef 同一模式——Esc 必须是「关最上面那层」，否则用户
   * 想收起菜单却把整个面板关掉了。
   */
  backRef?: { current: (() => boolean) | null };
}

type Pending = null | { kind: "diverged"; ahead: number; behind: number } | { kind: "no-upstream"; remotes: string[] };

const SLOW_HINT_MS = 10_000;

export function SyncBar(props: SyncBarProps) {
  const {
    sessionId,
    upstream,
    detached,
    unborn,
    disabled,
    remotes = [],
    onOpError,
    onSynced,
    onBusy,
    backRef,
  } = props;

  const [menuOpen, setMenuOpen] = useState(false);
  const [busyAction, setBusyAction] = useState<null | "fetch" | "pull" | "push">(null);
  /** 慢操作提示（>10s 才出现，避免正常情况闪一下） */
  const [slow, setSlow] = useState(false);
  /** 分叉 / 无上游时给用户的下一步选项 */
  const [pending, setPending] = useState<Pending>(null);

  const wrapRef = useRef<HTMLSpanElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  /** 分叉/无上游选择框：打开时把焦点落到「不做任何事」那一项（B2） */
  const dismissRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const slowTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const aliveRef = useRef(true);

  // 选择框出现时把焦点落到「稍后再说 / 取消」上：
  // 这是写操作决策（合并/变基会改工作区），键盘与读屏用户必须知道弹了框，
  // 且默认落在「不做任何事」的那一项。
  useEffect(() => {
    if (pending === null) return;
    dismissRef.current?.focus();
  }, [pending]);

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
      if (slowTimerRef.current) clearTimeout(slowTimerRef.current);
    };
  }, []);

  // 点外部关闭菜单（不处理 Esc，Esc 统一走下面的分层逻辑）
  // 用 mousedown 而不是 click：真实浏览器里 mousedown 先于 click，
  // 若监听 click，点 chip 自身会「先关（外部判定）再开（onClick 切状态）」互相打架；
  // 这里把「点在自己的容器内」排除掉，触发按钮于是能正常切换。
  useEffect(() => {
    if (!menuOpen) return;
    function onDown(ev: MouseEvent) {
      const target = ev.target as Node | null;
      if (target && wrapRef.current?.contains(target)) return;
      setMenuOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [menuOpen]);

  /**
   * Esc 分层：选择框 → 菜单，逐层收起；都没开则返回 false 交给浮窗。
   *
   * 为什么不能只在本组件里 preventDefault：`git-body` 的 `escBack` 与浮窗的
   * document 级监听是**并列**的，谁先注册谁先跑；本组件每次开合都会重注册，
   * 顺序会翻到浮窗之后。所以必须把「我这一层还开着、Esc 归我」这件事上报给
   * 父层（`backRef`），由 `escBack` 在统一的入口里先问子组件。
   */
  const escBack = useCallback((): boolean => {
    // 只有「确实渲染出了框」才算我这一层开着。无上游且一个远端都没有时，
    // 选择框不渲染（菜单里写一句「没有配置远端」），此时不该白吃一次 Esc。
    if (pending !== null && (pending.kind === "diverged" || pending.remotes.length > 0)) {
      setPending(null);
      // 焦点必须还回去：按钮随后被卸载，不收焦点就掉到 body，
      // 键盘用户下一步 Tab 会从整个页面开头重新数（与点「稍后再说」同一行为）
      triggerRef.current?.focus();
      return true;
    }
    if (menuOpen) {
      setMenuOpen(false);
      triggerRef.current?.focus();
      return true;
    }
    return false;
  }, [pending, menuOpen]);

  useEffect(() => {
    if (!backRef) return;
    backRef.current = escBack;
    return () => {
      backRef.current = null;
    };
  }, [backRef, escBack]);

  const isBusy = busyAction !== null;
  const blocked = disabled || isBusy;

  /** 菜单里的 menuitem（跳过分隔与说明文字） */
  function menuItems(): HTMLButtonElement[] {
    return Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? []);
  }

  /**
   * WAI-ARIA menu 键盘模型：↑↓ 移动、Home/End 到两端、Esc 收起。
   * 没有这套，读屏会宣布「menu」却只能用 Tab 逐个走，角色与行为对不上。
   */
  function onMenuKeyDown(ev: any) {
    if (ev.key === "Escape") {
      ev.preventDefault();
      ev.stopPropagation();
      setMenuOpen(false);
      triggerRef.current?.focus();
      return;
    }
    if (ev.key === "Tab") {
      // Tab 应该离开菜单，而不是在菜单里绕圈
      setMenuOpen(false);
      return;
    }
    if (ev.key !== "ArrowDown" && ev.key !== "ArrowUp" && ev.key !== "Home" && ev.key !== "End") return;
    const items = menuItems();
    if (items.length === 0) return;
    ev.preventDefault();
    const active = document.activeElement as HTMLElement | null;
    const idx = active ? items.indexOf(active as HTMLButtonElement) : -1;
    let next = 0;
    if (ev.key === "ArrowDown") next = idx < 0 ? 0 : (idx + 1) % items.length;
    else if (ev.key === "ArrowUp") next = idx <= 0 ? items.length - 1 : idx - 1;
    else if (ev.key === "Home") next = 0;
    else next = items.length - 1;
    items[next]?.focus();
  }

  // 打开菜单时焦点落到第一项，键盘用户能立刻开始选
  useEffect(() => {
    if (!menuOpen) return;
    const items = menuItems();
    items[0]?.focus();
  }, [menuOpen]);

  /** 统一的网络调用外壳：busy 键、慢操作提示、错误分类都收在这里 */
  function runNet(
    action: "fetch" | "pull" | "push",
    method: string,
    payload: Record<string, unknown>,
    onOk: (value: any) => void,
  ) {
    if (blocked) return;
    setBusyAction(action);
    onBusy(true);
    setSlow(false);
    // 新请求开始就清掉旧横幅：否则「上一次分叉」的文案会一直挂着，
    // 用户会以为那是这次推送的结果（错误提示必须只描述当前事实）。
    onOpError("", null);
    slowTimerRef.current = setTimeout(() => {
      if (aliveRef.current) setSlow(true);
    }, SLOW_HINT_MS);
    apiCall(method, { sessionId, ...payload }, { timeoutMs: NETWORK_TIMEOUT_MS })
      .then((value) => {
        if (!aliveRef.current) return;
        setPending(null);
        onOk(value);
      })
      .catch((e) => {
        if (!aliveRef.current) return;
        if (isApiError(e, "client-abort")) return;
        const text = describeApiError(e);
        const code = isApiError(e) ? e.code : null;
        // 分叉：把数字带出来，给两个明确选项（默认都不执行）
        if (code === "git-diverged") {
          setPending({
            kind: "diverged",
            ahead: Number(e.data?.ahead ?? 0) || 0,
            behind: Number(e.data?.behind ?? 0) || 0,
          });
        } else if (code === "git-no-upstream") {
          setPending({ kind: "no-upstream", remotes: errorList(e, "remotes") });
        } else if (code === "git-conflict") {
          // 冲突 = 仓库已经进入 merge/rebase 在途状态，旧选择框里的
          // 「领先 X、落后 Y」已经不是现实了；留着它只会让用户再点一次
          // 合并/变基然后吃一条 git 错误。收掉，让顶部的「中止合并」接棒。
          setPending(null);
        }
        // 其余（认证、锁定、超时）刻意保留选择框：那是瞬时故障，重试即可
        onOpError(text, code);
      })
      .finally(() => {
        if (slowTimerRef.current) clearTimeout(slowTimerRef.current);
        if (!aliveRef.current) return;
        setBusyAction(null);
        setSlow(false);
        onBusy(false);
      });
  }

  function doFetch(remote?: string) {
    setMenuOpen(false);
    runNet("fetch", "git.fetch", remote ? { remote } : {}, (v) => {
      onSynced(v?.message || "已获取远端更新");
    });
  }

  function doPull(strategy: PullStrategy, remote?: string) {
    setMenuOpen(false);
    runNet("pull", "git.pull", { strategy, ...(remote ? { remote } : {}) }, (v) => {
      const outcome: PullOutcome = v?.status ?? "up-to-date";
      onSynced(
        outcome === "up-to-date"
          ? "已是最新，无需拉取"
          : outcome === "fast-forward"
            ? "已快进到远端最新"
            : outcome === "merged"
              ? "已合并远端更新"
              : "已变基到远端最新",
      );
    });
  }

  function doPush(remote?: string, setUpstream?: boolean) {
    setMenuOpen(false);
    runNet("push", "git.push", { ...(remote ? { remote } : {}), ...(setUpstream ? { setUpstream: true } : {}) }, (v) => {
      const where = v?.remote && v?.branch ? "到 " + v.remote + "/" + v.branch : "";
      onSynced(v?.message || "已推送" + where);
    });
  }

  const ahead = upstream?.ahead ?? 0;
  const behind = upstream?.behind ?? 0;
  const hasUpstream = upstream !== null;
  const even = hasUpstream && ahead === 0 && behind === 0;

  const label = !hasUpstream
    ? "未设上游"
    : even
      ? "已同步"
      : [ahead > 0 ? "领先 " + ahead : "", behind > 0 ? "落后 " + behind : ""].filter(Boolean).join("，");

  return (
    <span className="zenwb-sync" ref={wrapRef}>
      {/* 计数胶囊（视觉） + 状态（读屏） */}
      <button
        ref={triggerRef}
        type="button"
        className={
          "zenwb-sync-chip" +
          (menuOpen ? " zenwb-on" : "") +
          (hasUpstream ? "" : " zenwb-sync-none") +
          (busyAction ? " zenwb-busy" : "")
        }
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        aria-label={
          busyAction
            ? syncBusyText(busyAction)
            : "同步：" + label + (hasUpstream ? "（上游 " + upstream!.name + "）" : "") + "，点击选择操作"
        }
        title={hasUpstream ? upstream!.name : "该分支没有上游远端"}
        disabled={blocked || detached || unborn}
        onClick={() => setMenuOpen((v) => !v)}
      >
        {busyAction ? (
          <span className="zenwb-sync-spin" aria-hidden="true" />
        ) : (
          <SyncIco />
        )}
        <span className="zenwb-sync-text" aria-hidden="true">
          {busyAction ? syncBusyText(busyAction) : label}
        </span>
        {hasUpstream && !even ? (
          <span className="zenwb-sync-counts" aria-hidden="true">
            {ahead > 0 ? <span className="zenwb-git-ahead">↑{ahead}</span> : null}
            {behind > 0 ? <span className="zenwb-git-behind">↓{behind}</span> : null}
          </span>
        ) : null}
      </button>

      {menuOpen ? (
        <div
          ref={menuRef}
          className="zenwb-sync-menu"
          role="menu"
          aria-label="同步操作"
          onKeyDown={onMenuKeyDown}
        >
          {hasUpstream ? (
            <>
              <button type="button" role="menuitem" className="zenwb-menu-item" onClick={() => doPull("ff-only")}>
                拉取（仅快进）
              </button>
              <button
                type="button"
                role="menuitem"
                className="zenwb-menu-item"
                onClick={() => doPull("merge")}
              >
                拉取并合并
              </button>
              <button
                type="button"
                role="menuitem"
                className="zenwb-menu-item"
                onClick={() => doPull("rebase")}
              >
                拉取并变基
              </button>
              <div className="zenwb-menu-sep" />
            </>
          ) : null}
          <button type="button" role="menuitem" className="zenwb-menu-item" onClick={() => doFetch()}>
            获取远端更新
          </button>
          {hasUpstream ? (
            <button type="button" role="menuitem" className="zenwb-menu-item" onClick={() => doPush()}>
              推送
            </button>
          ) : remotes.length === 1 ? (
            <button
              type="button"
              role="menuitem"
              className="zenwb-menu-item"
              onClick={() => doPush(remotes[0], true)}
              title={"推送到 " + remotes[0] + " 并设置为上游"}
            >
              推送并设置上游（{remotes[0]}）
            </button>
          ) : remotes.length > 1 ? (
            remotes.map((r) => (
              <button
                key={r}
                type="button"
                role="menuitem"
                className="zenwb-menu-item"
                onClick={() => doPush(r, true)}
              >
                推送到 {r} 并设置上游
              </button>
            ))
          ) : (
            <div className="zenwb-menu-note">没有配置远端，请先在终端添加 remote</div>
          )}
        </div>
      ) : null}

      {/* 慢操作提示（>10s）：文案跟着动作走，不要把拉取的等待说成推送 */}
      {isBusy && slow ? (
        <span className="zenwb-sync-slow" role="status">
          {busyAction === "push"
            ? "首次推送可能需要认证（HTTPS 凭据管理器或 ssh-agent）"
            : "还在等待远端响应，可能是网络较慢或需要认证（HTTPS 凭据管理器或 ssh-agent）"}
        </span>
      ) : null}

      {/* 分叉：不替用户决定，给两个明确选项 */}
      {pending?.kind === "diverged" ? (
        <div
          className="zenwb-sync-prompt"
          role="alertdialog"
          aria-label="远端与本地已分叉"
          aria-describedby="zenwb-diverged-body"
        >
          <div className="zenwb-sync-prompt-body" id="zenwb-diverged-body">
            本地领先 {pending.ahead}、落后 {pending.behind}，无法快进。请选择处理方式：
          </div>
          <div className="zenwb-sync-prompt-actions">
            <button
              ref={dismissRef}
              type="button"
              className="zenwb-btn"
              disabled={isBusy}
              onClick={() => {
                setPending(null);
                // 收起后把焦点还给入口，键盘用户不至于被扔回 body
                triggerRef.current?.focus();
              }}
            >
              稍后再说
            </button>
            <button
              type="button"
              className="zenwb-btn"
              disabled={isBusy}
              onClick={() => doPull("merge")}
            >
              合并拉取
            </button>
            <button
              type="button"
              className="zenwb-btn zenwb-sync-primary"
              disabled={isBusy}
              onClick={() => doPull("rebase")}
            >
              {busyAction === "pull" ? "变基中…" : "变基拉取"}
            </button>
          </div>
        </div>
      ) : null}

      {/* 无上游：让用户选远端（后端在恰好一个远端时会自动 -u） */}
      {pending?.kind === "no-upstream" && pending.remotes.length > 0 ? (
        <div
          className="zenwb-sync-prompt"
          role="alertdialog"
          aria-label="未设置上游远端"
          aria-describedby="zenwb-upstream-body"
        >
          <div className="zenwb-sync-prompt-body" id="zenwb-upstream-body">
            该分支没有上游，请选择要推送到哪个远端：
          </div>
          <div className="zenwb-sync-prompt-actions">
            <button
              ref={dismissRef}
              type="button"
              className="zenwb-btn"
              disabled={isBusy}
              onClick={() => {
                setPending(null);
                triggerRef.current?.focus();
              }}
            >
              取消
            </button>
            {pending.remotes.map((r) => (
              <button
                key={r}
                type="button"
                className="zenwb-btn zenwb-sync-primary"
                disabled={isBusy}
                onClick={() => doPush(r, true)}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </span>
  );
}

function syncBusyText(action: "fetch" | "pull" | "push"): string {
  if (action === "fetch") return "获取中…";
  if (action === "pull") return "拉取中…";
  return "推送中…";
}

const SyncIco = () => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M2.6 6.2A5.6 5.6 0 0 1 13 5" />
    <path d="M13.4 9.8A5.6 5.6 0 0 1 3 11" />
    <path d="M12.6 2.4v3.2h-3.2M3.4 13.6v-3.2h3.2" />
  </svg>
);

