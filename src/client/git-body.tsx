/**
 * Git 面板正文：变更 / 历史两个视图。
 *
 * 本组件负责「组合」：把头部（分支、同步计数、视图切换、刷新）、搜索、冲突区、
 * 变更列表、提交框、历史视图拼起来，并统一管三类状态：busy、错误、提示。
 *
 * 纪律（迁移与方案 v0.2 都在要求）：
 *   - 在途请求按「类别」治理：同类新请求掐断旧的，跨类互不影响，卸载整批掐断
 *     （2026-09-09 卡死修复：裸调无 abort 会让旧回包盖新状态并钉住组件树）
 *   - busy 是 `Set`，不是布尔：只有相关控件禁用，提交按钮不再因日志加载而变灰
 *   - 破坏性操作一律走模态 `ConfirmDialog`，不用 `window.confirm`
 *   - **任何写操作、分支切换成功后显式清 `sel`/`patch`/`histSel`**：否则在 A 分支
 *     打开某文件 diff、切到 B 分支点同名行，看到的是 A 的旧 patch（比 i+1 更隐蔽）
 *   - diff 行号来自 `diff.ts` 的真实解析，不再是数组下标
 *   - 冲突文件默认不进「全部暂存」（后端的 allowConflict 默认 false 兜底，前端也不发）
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { apiCall, describeApiError, isApiError } from "./api";
import { ConfirmDialog } from "./confirm";
import type { ConfirmRequest } from "./confirm";
import { BranchMenu } from "./branch-menu";
import { HistoryView } from "./history";
import { PatchView } from "./patch-view";
import { SyncBar } from "./sync-bar";
import { filterRows, groupStatusEntries, stageAllTargets, unstageAllTargets } from "./rows";
import type { RowSpec } from "./rows";
import type {
  BusyKind,
  ChangeSelection,
  InitResult,
  StagePayload,
  StatusResult,
} from "./types";

/** 距上次刷新不足这个时间就不重复刷新（focus/visibility 抖动时防抖） */
const REFRESH_MIN_INTERVAL_MS = 3000;

type View = "changes" | "history";

// ── 行前文件分型图标（沿用文件管理器 5 色，14px 描边）──
const GitFiFile = () => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4.2 2h4.6l3.6 3.6v7.8c0 .9-.7 1.6-1.6 1.6H4.2c-.9 0-1.6-.7-1.6-1.6V3.6c0-.9.7-1.6 1.6-1.6z" /><path d="M8.6 2.2v3.6h3.6" /></svg>
);
const GitFiImg = () => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="2" y="3" width="12" height="10" rx="1.6" /><circle cx="5.7" cy="6.4" r="1.1" /><path d="M2.9 11.5l3.3-3.5 2.5 2.6 1.9-1.8 2.5 2.6" /></svg>
);
const GitFiDoc = () => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4.2 2h4.6l3.6 3.6v7.8c0 .9-.7 1.6-1.6 1.6H4.2c-.9 0-1.6-.7-1.6-1.6V3.6c0-.9.7-1.6 1.6-1.6z" /><path d="M5.6 8h4.8M5.6 10.6h4.8" /></svg>
);
const GitFiCode = () => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M5.8 4.2 2.4 8l3.4 3.8" /><path d="M10.2 4.2 13.6 8l-3.4 3.8" /></svg>
);
const GitFiZip = () => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4.2 2h4.6l3.6 3.6v7.8c0 .9-.7 1.6-1.6 1.6H4.2c-.9 0-1.6-.7-1.6-1.6V3.6c0-.9.7-1.6 1.6-1.6z" /><path d="M7.4 2.2v1.6M7.4 5v1.6M7.4 7.8v1.6" /></svg>
);
const GitActPlus = () => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 3.2v9.6M3.2 8h9.6" /></svg>
);
const GitActMinus = () => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.2 8h9.6" /></svg>
);
const GitActUndo = () => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M7 3.5H4.2c-.9 0-1.6.7-1.6 1.6v1.2c0 .9.7 1.6 1.6 1.6H9.8" />
    <path d="M6.2 2.2 3.6 4.8l2.6 2.6" />
  </svg>
);
const GitActCheck = () => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.2 8.4l3.2 3.2 6.4-7.2" /></svg>
);
const GitRefreshIco = () => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M13.2 8A5.2 5.2 0 1 1 8 2.8c2 0 3.7 1.1 4.6 2.8" />
    <path d="M12.9 1.8v3.8h-3.8" />
  </svg>
);
const GitCheckHeroIco = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4.5 12.5l5 5 10-11" /></svg>
);
const GitSearchIco = () => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="7" cy="7" r="4.2" /><path d="M10.2 10.2 13.4 13.4" /></svg>
);
const GitWarnIco = () => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M8 2.6 14.2 13.4H1.8z" />
    <path d="M8 6.4v3.2M8 11.6v.1" />
  </svg>
);
const GitBackIco = () => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M9.6 3.6 5.2 8l4.4 4.4" /></svg>
);

const IMG_EXT = new Set(["png","jpg","jpeg","gif","webp","bmp","ico","svg","avif"]);
const DOC_EXT = new Set(["md","markdown","txt","pdf","doc","docx"]);
const CODE_EXT = new Set(["ts","tsx","js","jsx","mjs","cjs","py","rs","go","c","h","cpp","hpp","java","kt","swift","rb","php","cs","vue","svelte","json","jsonc","yaml","yml","toml","ini","cfg","sh","bat","ps1","sql","html","css","scss","less","xml","lua","dart"]);
const ZIP_EXT = new Set(["zip","gz","tar","rar","7z","bz2","xz","zst"]);

function baseName(p: string): string {
  const i = p.lastIndexOf("/");
  return i >= 0 ? p.slice(i + 1) : p;
}

function dirName(p: string): string {
  const i = p.lastIndexOf("/");
  return i > 0 ? p.slice(0, i) : "";
}

function gitFileIcon(name: string) {
  const ext = name.includes(".") ? name.slice(name.lastIndexOf(".") + 1).toLowerCase() : "";
  if (IMG_EXT.has(ext)) return <span className="zenwb-fi zenwb-fi-img"><GitFiImg /></span>;
  if (DOC_EXT.has(ext)) return <span className="zenwb-fi zenwb-fi-doc"><GitFiDoc /></span>;
  if (CODE_EXT.has(ext)) return <span className="zenwb-fi zenwb-fi-code"><GitFiCode /></span>;
  if (ZIP_EXT.has(ext)) return <span className="zenwb-fi zenwb-fi-zip"><GitFiZip /></span>;
  return <span className="zenwb-fi zenwb-fi-file"><GitFiFile /></span>;
}

function GitSkeleton() {
  const rows = ["96%", "78%", "88%", "64%", "91%", "73%"];
  return (
    <div className="zenwb-git-sk" aria-busy="true" aria-label="正在加载 Git 状态">
      <div className="zenwb-sk zenwb-git-sk-head" />
      <div className="zenwb-sk zenwb-git-sk-sec" />
      {rows.slice(0, 3).map((w, i) => (
        <div key={i} className="zenwb-sk zenwb-git-sk-row" style={{ width: w }} />
      ))}
      <div className="zenwb-sk zenwb-git-sk-sec" />
      {rows.slice(3).map((w, i) => (
        <div key={i} className="zenwb-sk zenwb-git-sk-row" style={{ width: w }} />
      ))}
    </div>
  );
}

interface FileRowProps {
  row: RowSpec;
  active: boolean;
  actions: { key: string; label: string; aria: string; danger?: boolean; run: () => void }[];
  onOpen: () => void;
  disabled: boolean;
  /** 冲突行：徽标是红色「冲突」而不是 XY 字母 */
  conflictTag?: boolean;
}

/**
 * 文件行：整行 `<li>`，文件名是 `<button>`（键盘可达、焦点可见），
 * 图标按钮各自带 `aria-label`（含文件名，避免读屏听到一排「按钮」）。
 */
function FileRow({ row, active, actions, onOpen, disabled, conflictTag }: FileRowProps) {
  const dir = dirName(row.path);
  return (
    <li className={"zenwb-git-row" + (active ? " zenwb-on" : "") + (row.conflict ? " zenwb-git-row-conflict" : "")}>
      <span
        className={
          "zenwb-git-badge " +
          (row.conflict ? "zenwb-git-b-conflict" : "zenwb-git-b-" + (row.badge === "??" ? "U" : row.badge))
        }
        aria-hidden="true"
      >
        {conflictTag ? "冲突" : row.badge}
      </span>
      {gitFileIcon(baseName(row.path))}
      <button
        type="button"
        className="zenwb-git-row-name"
        title={row.path}
        aria-label={"查看 " + row.path + " 的差异"}
        aria-expanded={active}
        onClick={onOpen}
      >
        <span className="zenwb-git-row-basename">{baseName(row.path)}</span>
        {dir ? <span className="zenwb-git-row-dir"> {dir}</span> : null}
        {row.origPath ? (
          <span className="zenwb-git-row-orig" title={"原名 " + row.origPath}>
            {" "}
            ← {row.origPath}
          </span>
        ) : null}
      </button>
      <span className="zenwb-git-row-actions">
        {actions.map((a) => (
          <button
            key={a.key}
            type="button"
            className={"zenwb-git-act" + (a.danger ? " zenwb-git-act-danger" : "")}
            title={a.label}
            aria-label={a.aria}
            disabled={disabled}
            onClick={(e: any) => {
              e.stopPropagation();
              a.run();
            }}
          >
            {a.icon}
          </button>
        ))}
      </span>
    </li>
  );
}

/**
 * 上游同步计数（只读）——保留给历史/详情等不适合放按钮的位置。
 *
 * 语义：ahead = 本地有、上游没有；behind = 上游有、本地没有。
 * 头部实际用的是 `SyncBar`（带操作菜单），这个纯展示组件在头部已不再使用，
 * 但保留给「未连接同步功能时」的降级展示与测试。
 */
function UpstreamBadge({
  upstream,
  detached,
}: {
  upstream: { name: string; ahead: number; behind: number } | null;
  detached: boolean;
}) {
  if (detached) return null;
  if (!upstream) {
    return (
      <span className="zenwb-git-upstream zenwb-git-upstream-none" title="该分支没有上游远端">
        未设上游
      </span>
    );
  }
  if (upstream.ahead === 0 && upstream.behind === 0) {
    return (
      <span className="zenwb-git-upstream zenwb-git-upstream-even" title={"与 " + upstream.name + " 一致"}>
        已同步
      </span>
    );
  }
  const parts: string[] = [];
  if (upstream.ahead > 0) parts.push("领先 " + upstream.ahead + " 个提交");
  if (upstream.behind > 0) parts.push("落后 " + upstream.behind + " 个提交");
  return (
    <span
      className="zenwb-git-upstream"
      title={upstream.name + "：" + parts.join("，")}
      aria-label={"相对上游 " + upstream.name + "，" + parts.join("，")}
    >
      {upstream.ahead > 0 ? (
        <span className="zenwb-git-ahead" aria-hidden="true">
          ↑{upstream.ahead}
        </span>
      ) : null}
      {upstream.behind > 0 ? (
        <span className="zenwb-git-behind" aria-hidden="true">
          ↓{upstream.behind}
        </span>
      ) : null}
    </span>
  );
}

/** 单文件 diff 面板（工作区视角）：文件名 + 侧别 + 复制 + 行号表格 */
function ChangeDiffView(props: {
  sel: ChangeSelection;
  patch: string | null;
  patchErr: string | null;
  onBack: () => void;
  onResolveConflict?: () => void;
  resolving?: boolean;
}) {
  const { sel, patch, patchErr, onBack, onResolveConflict, resolving } = props;
  const sideText = sel.conflict
    ? "冲突"
    : sel.untracked
      ? "新文件"
      : sel.staged
        ? "已暂存"
        : "工作区";
  return (
    <div className="zenwb-git-diff">
      <div className="zenwb-git-diff-head">
        <button type="button" className="zenwb-git-back" onClick={onBack} aria-label="返回文件列表">
          <GitBackIco />
          返回
        </button>
        <span className="zenwb-git-diff-path" title={sel.path}>
          {sel.path}
        </span>
        <span className="zenwb-git-side-tag">{sideText}</span>
        {sel.conflict && onResolveConflict ? (
          <button
            type="button"
            className="zenwb-btn zenwb-git-resolve"
            disabled={resolving}
            onClick={onResolveConflict}
            aria-label={"将 " + sel.path + " 标记为已解决并暂存"}
          >
            {resolving ? "处理中…" : "标记已解决"}
          </button>
        ) : null}
      </div>
      <PatchView patch={patch} path={sel.path} error={patchErr} />
    </div>
  );
}

export function GitBody(props: any) {
  const sessionId: string | undefined = props?.sessionId;
  /**
   * 浮窗 Esc 分层返回：父层（index.tsx）持有这个 ref，本组件把「返回上一级」
   * 能力挂上去；返回 true 表示已消费（Esc 不再关浮窗）。
   */
  const escRef: { current: (() => boolean) | null } | undefined = props?.escRef;

  const [status, setStatus] = useState<StatusResult | null>(null);
  const [fatal, setFatal] = useState<string | null>(null);
  const [fatalCode, setFatalCode] = useState<string | null>(null);
  /**
   * 操作错误横幅（仓库已打开时的失败）。
   *
   * 与 `fatal` 分开的原因：`fatal` 是「连 status 都拿不到」的整屏错误态；
   * 而冲突/分叉/非快进这些是**状态型失败**，界面其余部分仍然可用，只在顶部
   * 挂一条横幅 + 给出下一步动作。早前把它塞进 `fatal`，而 `fatal` 只在
   * `status === null` 时渲染，导致写操作失败后错误根本不可见（只靠 2.6s 的
   * aria-live 播报），这是个真 bug。
   */
  const [opError, setOpError] = useState<{ text: string; code: string | null } | null>(null);
  const [busy, setBusy] = useState<Set<BusyKind>>(() => new Set());
  const [view, setView] = useState<View>("changes");
  const [sel, setSel] = useState<ChangeSelection | null>(null);
  const [patch, setPatch] = useState<string | null>(null);
  const [patchErr, setPatchErr] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [commitErr, setCommitErr] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [confirmReq, setConfirmReq] = useState<ConfirmRequest | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [initBusy, setInitBusy] = useState(false);
  const [branchMenuOpen, setBranchMenuOpen] = useState(false);
  const [historyResetKey, setHistoryResetKey] = useState("init");
  const [resolvingPath, setResolvingPath] = useState<string | null>(null);

  const inflightRef = useRef<Map<string, AbortController>>(new Map());
  const aliveRef = useRef(true);
  const lastRefreshRef = useRef(0);
  const msgRef = useRef<HTMLTextAreaElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const tabsRef = useRef<HTMLDivElement | null>(null);
  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** 历史视图的「返回上一级」能力（Esc 分层返回要跨组件调用） */
  const historyBackRef = useRef<(() => boolean) | null>(null);
  /** 同步区的「关菜单/关选择框」能力（同上） */
  const syncBackRef = useRef<(() => boolean) | null>(null);

  function begin(kind: string): AbortController {
    inflightRef.current.get(kind)?.abort();
    const ac = new AbortController();
    inflightRef.current.set(kind, ac);
    return ac;
  }

  function setBusyKind(kind: BusyKind, on: boolean): void {
    setBusy((prev) => {
      const next = new Set(prev);
      if (on) next.add(kind);
      else next.delete(kind);
      return next;
    });
  }

  const isBusy = useCallback((kind: BusyKind) => busy.has(kind), [busy]);

  /** 面板级提示：`role="status" aria-live="polite"` 区域，2.6s 后清空（读屏已播报） */
  const announce = useCallback((text: string) => {
    setNotice(text);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    if (text !== "") {
      noticeTimerRef.current = setTimeout(() => setNotice(""), 2600);
    }
  }, []);

  const showError = useCallback((e: unknown) => {
    const code = isApiError(e) ? e.code : null;
    setFatalCode(code);
    setFatal(describeApiError(e));
  }, []);

  useEffect(() => {
    aliveRef.current = true;
    const inflight = inflightRef.current;
    return () => {
      aliveRef.current = false;
      for (const ac of inflight.values()) ac.abort();
      inflight.clear();
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    };
  }, [sessionId]);

  /** 写操作后清空所有「与旧状态绑定的选择」，再刷新（Chief 补充 3） */
  const resetSelections = useCallback(() => {
    setSel(null);
    setPatch(null);
    setPatchErr(null);
    setHistoryResetKey("w" + Date.now());
  }, []);

  const refresh = useCallback(
    (opts?: { silent?: boolean; force?: boolean }) => {
      const now = Date.now();
      // focus/visibility 抖动防抖：3s 内不重复拉（方案 §4.9）
      if (!opts?.force && now - lastRefreshRef.current < REFRESH_MIN_INTERVAL_MS) return;
      lastRefreshRef.current = now;
      const ac = begin("status");
      setBusyKind("status", true);
      apiCall<StatusResult>("git.status", { sessionId }, { signal: ac.signal })
        .then((s) => {
          if (!aliveRef.current) return;
          setStatus(s);
          setFatal(null);
          setFatalCode(null);
        })
        .catch((e) => {
          if (!aliveRef.current) return;
          if (isApiError(e, "client-abort")) return;
          showError(e);
        })
        .finally(() => {
          if (aliveRef.current) setBusyKind("status", false);
        });
    },
    [sessionId, showError],
  );

  useEffect(() => {
    setStatus(null);
    setFatal(null);
    setFatalCode(null);
    setSel(null);
    setPatch(null);
    setPatchErr(null);
    setMsg("");
    setCommitErr(null);
    setQuery("");
    // S1：上一个会话/仓库的错误横幅不能带过来。status 置 null 期间横幅不渲染，
    // 等新仓库的 status 到达就会「原样回来」，用户会把它当成新仓库的现状。
    setOpError(null);
    setResolvingPath(null);
    setBusy(new Set());
    setBranchMenuOpen(false);
    lastRefreshRef.current = 0;
    if (sessionId) refresh({ force: true });
  }, [sessionId, refresh]);

  // ── 自动刷新：切回窗口/标签页且距上次刷新 >3s ──
  useEffect(() => {
    if (!sessionId) return;
    function onVisible() {
      if (document.visibilityState === "visible") refresh();
    }
    function onFocus() {
      refresh();
    }
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onFocus);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onFocus);
    };
  }, [sessionId, refresh]);

  // 分组逻辑抽在 rows.ts（纯函数，有单测）：「冲突不进暂存组」这条安全纪律
  // 靠测试守住，而不是靠读 JSX 里的一行 map 来确认。
  const rows = useMemo(() => groupStatusEntries(status?.entries), [status]);

  /** 搜索过滤（客户端，忽略大小写，匹配路径与原路径） */
  const filtered = useMemo(
    () => ({
      conflicts: filterRows(rows.conflicts, query),
      staged: filterRows(rows.staged, query),
      unstaged: filterRows(rows.unstaged, query),
      untracked: filterRows(rows.untracked, query),
    }),
    [rows, query],
  );

  const totalFiltered =
    filtered.conflicts.length + filtered.staged.length + filtered.unstaged.length + filtered.untracked.length;

  /**
   * 远端列表：`git.branch` 的 `remotes` 字段。
   * 无上游时要靠它让用户选「推送到哪个」，多个远端时不做猜测（方案 §5.1）。
   * 只在没有上游时才去拉，避免每次刷新多一条无用请求。
   */
  const [branchRemotes, setBranchRemotes] = useState<string[]>([]);
  const needRemotes = status !== null && status.isRepo === true && status.upstream === null;
  useEffect(() => {
    if (!needRemotes || !sessionId) {
      setBranchRemotes([]);
      return;
    }
    const ac = new AbortController();
    apiCall<any>("git.branch", { sessionId }, { signal: ac.signal })
      .then((d) => {
        if (!aliveRef.current) return;
        setBranchRemotes(Array.isArray(d?.remotes) ? d.remotes : []);
      })
      .catch(() => {
        /* 拿不到远端列表不影响主流程：同步菜单会说明「没有配置远端」 */
      });
    return () => ac.abort();
  }, [needRemotes, sessionId]);

  const refreshAndAnnounce = useCallback(
    (text: string) => {
      announce(text);
      // 成功的写操作说明状态已变，旧的失败横幅不再对应当前现实
      setOpError(null);
      // 写操作成功后强制刷新（绕过 3s 防抖）
      refresh({ force: true });
    },
    [announce, refresh],
  );

  /** 统一写操作：成功后清选择 + 刷新 + 播报；失败按 code 分支提示 */
  const mutate = useCallback(
    (
      method: string,
      payload: Record<string, unknown>,
      okText: string,
      opts?: { timeoutMs?: number; after?: () => void },
    ) => {
      const ac = begin("mutate");
      setBusyKind("mutate", true);
      setCommitErr(null);
      apiCall(method, { sessionId, ...payload }, { signal: ac.signal, timeoutMs: opts?.timeoutMs })
        .then(() => {
          if (!aliveRef.current) return;
          resetSelections();
          opts?.after?.();
          refreshAndAnnounce(okText);
        })
        .catch((e) => {
          if (!aliveRef.current) return;
          if (isApiError(e, "client-abort")) return;
          const text = describeApiError(e);
          const code = isApiError(e) ? e.code : null;
          // 冲突/分叉/非快进/无上游都是「状态型失败」：顶部横幅 + 下一步动作，
          // 面板其余部分继续可用（不切整屏错误态）。其余错误贴到提交框附近。
          if (
            code === "git-conflict" ||
            code === "git-diverged" ||
            code === "git-non-fast-forward" ||
            code === "git-no-upstream" ||
            code === "git-auth" ||
            code === "git-locked"
          ) {
            setOpError({ text, code });
          } else {
            setCommitErr(text);
          }
          announce(text);
          // 失败也要刷新：冲突文件列表只有重新拉 status 才看得到
          refresh({ force: true });
        })
        .finally(() => {
          if (aliveRef.current) setBusyKind("mutate", false);
        });
    },
    [sessionId, resetSelections, refreshAndAnnounce, refresh, announce],
  );

  /** 删/丢弃等破坏性操作先确认（模态焦圈） */
  const askConfirm = useCallback((req: ConfirmRequest) => {
    setConfirmReq(req);
    setConfirmOpen(true);
  }, []);

  function closeConfirm() {
    setConfirmOpen(false);
    setConfirmReq(null);
  }

  function runConfirmed() {
    const req = confirmReq;
    closeConfirm();
    if (!req) return;
    try {
      const r = req.run();
      if (r && typeof (r as Promise<void>).catch === "function") {
        (r as Promise<void>).catch(() => {
          /* run 内部已处理反馈 */
        });
      }
    } catch {
      /* run 内部已处理反馈 */
    }
  }

  function discard(row: RowSpec) {
    askConfirm({
      title: row.untracked ? "删除未跟踪文件？" : "丢弃未暂存的修改？",
      body: row.untracked
        ? row.path + "\n\n该文件未纳入版本控制，删除后无法通过 git 恢复。"
        : row.path + "\n\n将丢弃此文件在工作区的全部未暂存修改，已暂存的内容保留。",
      confirmLabel: row.untracked ? "删除文件" : "丢弃修改",
      danger: true,
      run: () =>
        mutate(
          "git.discard",
          { paths: [row.path], untracked: row.untracked },
          row.untracked ? "已删除 " + baseName(row.path) : "已丢弃 " + baseName(row.path) + " 的修改",
        ),
    });
  }

  function stageRow(row: RowSpec) {
    // 冲突文件绝不被「暂存」按钮扫进去（要显式「标记为已解决」）
    if (row.conflict) return;
    mutate("git.stage", { paths: [row.path] }, "已暂存 " + baseName(row.path));
  }

  function unstageRow(row: RowSpec) {
    mutate("git.unstage", { paths: [row.path] }, "已取消暂存 " + baseName(row.path));
  }

  /** 冲突文件「标记为已解决」：显式 allowConflict，后端才放行 */
  function resolveConflict(row: RowSpec) {
    const ac = begin("mutate");
    setResolvingPath(row.path);
    setBusyKind("mutate", true);
    const payload: StagePayload = { paths: [row.path], allowConflict: true };
    apiCall("git.stage", { sessionId, ...payload }, { signal: ac.signal })
      .then(() => {
        if (!aliveRef.current) return;
        resetSelections();
        refreshAndAnnounce("已标记 " + baseName(row.path) + " 为已解决");
      })
      .catch((e) => {
        if (!aliveRef.current) return;
        if (isApiError(e, "client-abort")) return;
        announce(describeApiError(e));
      })
      .finally(() => {
        if (aliveRef.current) {
          setResolvingPath(null);
          setBusyKind("mutate", false);
        }
      });
  }

  function stageAll() {
    // 显式排除冲突文件：后端默认拒绝是兜底，前端不该先发出去再说（rows.ts 有单测守住）
    const paths = stageAllTargets(rows);
    if (paths.length === 0) return;
    mutate("git.stage", { paths }, "已暂存 " + paths.length + " 个文件");
  }

  function unstageAll() {
    const paths = unstageAllTargets(rows);
    if (paths.length === 0) return;
    mutate("git.unstage", { paths }, "已取消暂存 " + paths.length + " 个文件");
  }

  function openDiff(row: RowSpec) {
    const next: ChangeSelection = {
      path: row.path,
      staged: row.staged,
      untracked: row.untracked,
      badge: row.badge,
      conflict: row.conflict,
      origPath: row.origPath,
    };
    setSel(next);
    setPatch(null);
    setPatchErr(null);
    setBusyKind("diff", true);
    const ac = begin("diff");
    apiCall<{ patch: string }>(
      "git.diff",
      { sessionId, path: row.path, staged: row.staged, untracked: row.untracked },
      { signal: ac.signal },
    )
      .then((d) => {
        if (!aliveRef.current) return;
        // 请求期间用户可能已切换选择：只接受当前 sel 的回包
        setPatch(d.patch ?? "");
      })
      .catch((e) => {
        if (!aliveRef.current) return;
        if (isApiError(e, "client-abort")) return;
        setPatchErr(describeApiError(e));
      })
      .finally(() => {
        if (aliveRef.current) setBusyKind("diff", false);
      });
  }

  function commit() {
    if (msg.trim() === "" || rows.staged.length === 0) return;
    const count = rows.staged.length;
    const ac = begin("commit");
    setBusyKind("mutate", true);
    setCommitErr(null);
    apiCall("git.commit", { sessionId, message: msg }, { signal: ac.signal })
      .then(() => {
        if (!aliveRef.current) return;
        setMsg("");
        resetSelections();
        if (view === "history") setHistoryResetKey("c" + Date.now());
        refreshAndAnnounce("已提交 " + count + " 个文件");
        msgRef.current?.blur();
      })
      .catch((e) => {
        if (!aliveRef.current) return;
        if (isApiError(e, "client-abort")) return;
        const text = describeApiError(e);
        setCommitErr(text);
        announce(text);
      })
      .finally(() => {
        if (aliveRef.current) setBusyKind("mutate", false);
      });
  }

  function initRepo() {
    setInitBusy(true);
    const ac = begin("init");
    apiCall<InitResult>("git.init", { sessionId }, { signal: ac.signal })
      .then((d) => {
        if (!aliveRef.current) return;
        announce("已初始化仓库" + (d?.branch ? "（分支 " + d.branch + "）" : ""));
        refresh({ force: true });
      })
      .catch((e) => {
        if (!aliveRef.current) return;
        if (isApiError(e, "client-abort")) return;
        showError(e);
      })
      .finally(() => {
        if (aliveRef.current) setInitBusy(false);
      });
  }

  /** 分支切换成功：清空所有旧选择 + 重取历史（Chief 补充 3） */
  function onSwitched(branch: string) {
    resetSelections();
    announce("已切换到分支 " + branch);
    refresh({ force: true });
  }

  // ── 视图切换（tablist 方向键，WAI-ARIA tabs 模式）──
  const VIEWS: { id: View; label: string }[] = [
    { id: "changes", label: "变更" },
    { id: "history", label: "历史" },
  ];

  function onTabsKeyDown(e: any) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight" && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const idx = VIEWS.findIndex((v) => v.id === view);
    let next = idx;
    if (e.key === "ArrowRight") next = (idx + 1) % VIEWS.length;
    else if (e.key === "ArrowLeft") next = (idx - 1 + VIEWS.length) % VIEWS.length;
    else if (e.key === "Home") next = 0;
    else next = VIEWS.length - 1;
    const target = VIEWS[next]!;
    setView(target.id);
    tabsRef.current?.querySelector<HTMLElement>('[data-view="' + target.id + '"]')?.focus();
  }

  /** 供浮窗 Esc 调用：同步区 → 冲突 diff → 搜索 → 历史钻取，逐层返回 */
  const escBack = useCallback((): boolean => {
    // 同步区的菜单/分叉选择框排在最先：它们视觉上在最上层，Esc 必须先收它们。
    // 由子组件自己判断「我这层开着没有」，父层只负责按层级顺序问下去。
    if (syncBackRef.current !== null && syncBackRef.current()) return true;
    // 分支菜单自己处理 Esc（并 stopPropagation），这里只是兜底不误关浮窗
    if (branchMenuOpen) return true;
    if (historyBackRef.current !== null && historyBackRef.current()) return true;
    if (sel !== null) {
      setSel(null);
      setPatch(null);
      setPatchErr(null);
      return true;
    }
    if (query !== "") {
      setQuery("");
      return true;
    }
    return false;
  }, [branchMenuOpen, sel, query]);

  // 把 escBack 交给父层（浮窗 Esc 分层返回）
  useEffect(() => {
    if (escRef) escRef.current = escBack;
    return () => {
      if (escRef) escRef.current = null;
    };
  }, [escRef, escBack]);

  // ── 早退分支：无会话 / 致命错误 / 骨架 / 非仓库 ──
  if (!sessionId || sessionId === "__git-studio-hero__") {
    return (
      <div className="zenwb-git">
        <div className="zenwb-git-empty">请先打开一个对话</div>
      </div>
    );
  }

  if (fatal !== null && status === null) {
    return (
      <div className="zenwb-git">
        <div className="zenwb-git-fatal" role="alert">
          <span className="zenwb-git-fatal-ico">
            <GitWarnIco />
          </span>
          <div className="zenwb-git-fatal-title">{fatalCode === "client-timeout" ? "响应超时" : "Git 面板出错"}</div>
          <div className="zenwb-git-fatal-body">{fatal}</div>
          <button type="button" className="zenwb-btn" onClick={() => refresh({ force: true })}>
            重试
          </button>
        </div>
      </div>
    );
  }

  if (status === null) {
    return (
      <div className="zenwb-git">
        <GitSkeleton />
      </div>
    );
  }

  if (!status.isRepo) {
    return (
      <div className="zenwb-git">
        <div className="zenwb-git-empty-state">
          <div className="zenwb-git-empty-title">此工作区不是 Git 仓库</div>
          <div className="zenwb-git-empty-sub">
            初始化后会创建 <code>.git</code> 目录，不会改动现有文件。分支名由你的 git 配置决定。
          </div>
          {fatal ? (
            <div className="zenwb-git-fatal-body" role="alert">
              {fatal}
            </div>
          ) : null}
          <button
            type="button"
            className="zenwb-btn zenwb-git-init-btn"
            disabled={initBusy}
            onClick={initRepo}
          >
            {initBusy ? "正在初始化…" : "初始化仓库"}
          </button>
          <button type="button" className="zenwb-git-sec-act" onClick={() => refresh({ force: true })}>
            重新检测
          </button>
        </div>
      </div>
    );
  }

  const stagedCount = rows.staged.length;
  const unstagedTotal = rows.unstaged.length + rows.untracked.length;
  const conflictCount = rows.conflicts.length;
  const isClean = stagedCount === 0 && unstagedTotal === 0 && conflictCount === 0;
  const hasStaged = stagedCount > 0;
  const mutating = isBusy("mutate");
  const refreshing = isBusy("status");
  const detached = status.detached === true || status.branch === "HEAD";

  return (
    <div className="zenwb-git">
      {/* ── 头部：分支 / 同步计数 / 视图切换 / 刷新 ── */}
      <div className="zenwb-git-head">
        {detached ? (
          <span className="zenwb-git-branch zenwb-git-branch-detached" title="当前处于分离头状态">
            <span className="zenwb-git-branch-name">HEAD（分离）</span>
          </span>
        ) : (
          <BranchMenu
            sessionId={sessionId}
            current={status.branch ?? "HEAD"}
            disabled={mutating}
            onSwitched={onSwitched}
            onError={(m) => announce(m)}
            onOpenChange={setBranchMenuOpen}
          />
        )}
        {/*
          同步区（P1）：计数 + 拉取/获取/推送。分离头与空仓库不给动作入口
          （前者没有「当前分支」，后者没有可推送内容）。
        */}
        <SyncBar
          // S2：换会话/换仓库必须整块重挂。SyncBar 内部有 pending（分叉提示里带着
          // 上一个仓库的 ahead/behind）与 busy 状态，父层清 prop 清不掉；不重挂的话，
          // 拿旧仓库的数字点「合并拉取」会对**新仓库**真的执行 merge。
          key={sessionId}
          sessionId={sessionId}
          upstream={status.upstream ?? null}
          detached={detached}
          unborn={status.unborn === true}
          disabled={mutating}
          remotes={branchRemotes}
          backRef={syncBackRef}
          onOpError={(text, code) => {
            // 空文案 = 清除（新请求开始时由 SyncBar 发来），避免空横幅占位
            setOpError(text === "" ? null : { text, code });
            if (text !== "") announce(text);
          }}
          onSynced={(text) => {
            resetSelections();
            announce(text);
            refresh({ force: true });
          }}
          onBusy={(on) => setBusyKind("sync", on)}
        />
        <span className="zenwb-git-head-actions">
          <div
            ref={tabsRef}
            className="zenwb-git-seg"
            role="tablist"
            aria-label="Git 视图"
            onKeyDown={onTabsKeyDown}
          >
            {VIEWS.map((v) => (
              <button
                key={v.id}
                type="button"
                role="tab"
                data-view={v.id}
                id={"zenwb-tab-" + v.id}
                aria-selected={view === v.id}
                aria-controls={"zenwb-panel-" + v.id}
                tabIndex={view === v.id ? 0 : -1}
                className={"zenwb-git-vw" + (view === v.id ? " zenwb-on" : "")}
                onClick={() => setView(v.id)}
              >
                {v.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className={"zenwb-iconbtn zenwb-git-refresh" + (refreshing ? " zenwb-busy" : "")}
            title={refreshing ? "刷新中…" : "刷新状态"}
            aria-label="刷新 Git 状态"
            disabled={refreshing}
            onClick={() => refresh({ force: true })}
          >
            <GitRefreshIco />
          </button>
        </span>
      </div>

      {/* ── 面板级播报区（成功/失败都走这里，屏幕阅读器可听到） ── */}
      <div className="zenwb-git-status" role="status" aria-live="polite" aria-atomic="true">
        {notice}
      </div>

      {/*
        操作错误横幅：冲突/分叉/非快进/无上游/认证失败。
        面板其余部分继续可用——这些是「状态」，不是「面板坏了」。
        必须常驻到用户处理或关闭，不能只靠 2.6s 的 aria-live 播报。
      */}
      {opError !== null ? (
        <div className="zenwb-git-opbar zenwb-git-opbar-error" role="alert">
          <span className="zenwb-git-opbar-text">{opError.text}</span>
          <span className="zenwb-git-opbar-actions">
            {opError.code === "git-non-fast-forward" ? (
              <button
                type="button"
                className="zenwb-git-sec-act"
                onClick={() => {
                  setOpError(null);
                  refresh({ force: true });
                }}
              >
                知道了
              </button>
            ) : null}
            <button
              type="button"
              className="zenwb-git-sec-act"
              aria-label="关闭这条提示"
              onClick={() => setOpError(null)}
            >
              关闭
            </button>
          </span>
        </div>
      ) : null}

      {status.truncated ? (
        <div className="zenwb-git-note" role="note">
          变更超过 2000 条：仅显示前 2000 条，可在终端查看完整列表。
        </div>
      ) : null}

      {status.operation ? (
        <div className="zenwb-git-opbar" role="note">
          <span>
            {opText(status.operation)}进行中
            {conflictCount > 0 ? "，有 " + conflictCount + " 个冲突文件" : ""}
          </span>
          {conflictCount > 0 ? (
            <button
              type="button"
              className="zenwb-git-sec-act"
              onClick={() =>
                askConfirm({
                  title: "中止" + opText(status.operation) + "？",
                  body: "将执行 git " + abortCmd(status.operation!) + " --abort，工作区回到操作前的状态。未提交的本地修改会保留。",
                  confirmLabel: "中止" + opText(status.operation),
                  danger: true,
                  run: () => mutate("git.opAbort", { op: status.operation }, "已中止" + opText(status.operation)),
                })
              }
            >
              中止{opText(status.operation)}
            </button>
          ) : null}
        </div>
      ) : null}

      {view === "history" ? (
        <div role="tabpanel" id="zenwb-panel-history" aria-labelledby="zenwb-tab-history" className="zenwb-tabpanel">
          <HistoryView
            sessionId={sessionId}
            resetKey={historyResetKey}
            onBusy={(kind, on) => setBusyKind(kind, on)}
            onNotice={announce}
            onFatal={() => {}}
            backRef={historyBackRef}
          />
        </div>
      ) : (
        <div role="tabpanel" id="zenwb-panel-changes" aria-labelledby="zenwb-tab-changes" className="zenwb-tabpanel">
          {sel !== null ? (
            <ChangeDiffView
              sel={sel}
              patch={patch}
              patchErr={patchErr}
              onBack={() => {
                setSel(null);
                setPatch(null);
                setPatchErr(null);
              }}
              onResolveConflict={
                sel.conflict
                  ? () =>
                      resolveConflict({
                        path: sel.path,
                        badge: sel.badge,
                        staged: sel.staged,
                        untracked: sel.untracked,
                        conflict: true,
                        origPath: sel.origPath ?? null,
                      })
                  : undefined
              }
              resolving={resolvingPath === sel.path}
            />
          ) : (
            <>
              {/* 搜索 */}
              <div className="zenwb-git-search">
                <span className="zenwb-git-search-ico">
                  <GitSearchIco />
                </span>
                <input
                  ref={searchRef}
                  type="search"
                  className="zenwb-git-search-input"
                  placeholder="搜索变更文件…"
                  aria-label="搜索变更文件"
                  value={query}
                  onChange={(e: any) => setQuery(e.target.value)}
                  onKeyDown={(e: any) => {
                    if (e.key === "Escape") {
                      e.preventDefault();
                      e.stopPropagation();
                      setQuery("");
                      searchRef.current?.blur();
                    }
                  }}
                />
                {query !== "" ? (
                  <button
                    type="button"
                    className="zenwb-git-search-clear"
                    aria-label="清除搜索"
                    onClick={() => {
                      setQuery("");
                      searchRef.current?.focus();
                    }}
                  >
                    ×
                  </button>
                ) : null}
              </div>

              {isClean && query === "" ? (
                <div className="zenwb-git-clean-hero">
                  <span className="zenwb-git-clean-hero-ico">
                    <GitCheckHeroIco />
                  </span>
                  <div className="zenwb-git-clean-hero-title">工作区干净</div>
                  <div className="zenwb-git-clean-hero-sub">
                    {status.unborn
                      ? "仓库还是空的。新建或修改文件后，变更会显示在这里。"
                      : "没有可提交的更改。暂存新的修改后，这里会出现提交框。"}
                  </div>
                  <button type="button" className="zenwb-btn" onClick={() => setView("history")}>
                    查看提交历史
                  </button>
                </div>
              ) : query !== "" && totalFiltered === 0 ? (
                <div className="zenwb-git-search-empty">
                  没有匹配的文件
                  <button
                    type="button"
                    className="zenwb-git-sec-act"
                    onClick={() => {
                      setQuery("");
                      searchRef.current?.focus();
                    }}
                  >
                    清除搜索
                  </button>
                </div>
              ) : (
                <div className="zenwb-git-changes">
                  {/* 冲突区置顶（方案 §4.5） */}
                  {filtered.conflicts.length > 0 ? (
                    <section className="zenwb-git-sec zenwb-git-sec-conflict" aria-labelledby="zenwb-sec-conflict">
                      <h3 className="zenwb-git-sec-title" id="zenwb-sec-conflict">
                        <span className="zenwb-git-conflict-title">
                          <span className="zenwb-git-conflict-dot" aria-hidden="true" />
                          冲突 · {filtered.conflicts.length}
                        </span>
                        <span className="zenwb-git-sec-hint">解决冲突后点「标记为已解决」</span>
                      </h3>
                      <ul className="zenwb-git-list" role="list" aria-label="冲突文件">
                        {filtered.conflicts.map((r) => (
                          <FileRow
                            key={"c " + r.path}
                            row={r}
                            conflictTag
                            active={sel?.path === r.path && !!sel.conflict}
                            disabled={mutating}
                            onOpen={() => openDiff(r)}
                            actions={[
                              {
                                key: "view",
                                label: "查看差异",
                                aria: "查看冲突文件 " + r.path + " 的差异",
                                icon: <GitFiFile />,
                                run: () => openDiff(r),
                              },
                              {
                                key: "resolve",
                                label: "标记为已解决",
                                aria: "将 " + r.path + " 标记为已解决",
                                icon: <GitActCheck />,
                                run: () => resolveConflict(r),
                              },
                            ]}
                          />
                        ))}
                      </ul>
                    </section>
                  ) : null}

                  {/* 暂存的更改 */}
                  <section className="zenwb-git-sec" aria-labelledby="zenwb-sec-staged">
                    <h3 className="zenwb-git-sec-title" id="zenwb-sec-staged">
                      <span>暂存的更改 · {filtered.staged.length}</span>
                      {rows.staged.length > 0 ? (
                        <button
                          type="button"
                          className="zenwb-git-sec-act"
                          disabled={mutating}
                          onClick={unstageAll}
                        >
                          全部取消暂存
                        </button>
                      ) : null}
                    </h3>
                    {filtered.staged.length === 0 ? (
                      <div className="zenwb-git-sec-empty">
                        {query !== "" ? "没有匹配的已暂存文件" : "暂无暂存 — 在下方文件行点「＋」或「全部暂存」"}
                      </div>
                    ) : (
                      <ul className="zenwb-git-list" role="list" aria-label="已暂存的文件">
                        {filtered.staged.map((r) => (
                          <FileRow
                            key={"s " + r.path}
                            row={r}
                            active={sel?.path === r.path && !!sel.staged}
                            disabled={mutating}
                            onOpen={() => openDiff(r)}
                            actions={[
                              {
                                key: "unstage",
                                label: "取消暂存",
                                aria: "取消暂存 " + r.path,
                                icon: <GitActMinus />,
                                run: () => unstageRow(r),
                              },
                            ]}
                          />
                        ))}
                      </ul>
                    )}
                  </section>

                  {/* 更改（未暂存 + 未跟踪） */}
                  <section className="zenwb-git-sec" aria-labelledby="zenwb-sec-unstaged">
                    <h3 className="zenwb-git-sec-title" id="zenwb-sec-unstaged">
                      <span>更改 · {filtered.unstaged.length + filtered.untracked.length}</span>
                      {unstagedTotal > 0 ? (
                        <button
                          type="button"
                          className="zenwb-git-sec-act"
                          disabled={mutating}
                          onClick={stageAll}
                          title={conflictCount > 0 ? "冲突文件不会被暂存" : undefined}
                        >
                          全部暂存{conflictCount > 0 ? "（不含冲突）" : ""}
                        </button>
                      ) : null}
                    </h3>
                    {filtered.unstaged.length === 0 && filtered.untracked.length === 0 ? (
                      <div className="zenwb-git-sec-empty">
                        {query !== "" ? "没有匹配的文件" : "没有未暂存的修改"}
                      </div>
                    ) : (
                      <ul className="zenwb-git-list" role="list" aria-label="未暂存的更改">
                        {[
                          ...filtered.unstaged.map((r) => ({ row: r, untracked: false })),
                          ...filtered.untracked.map((r) => ({ row: r, untracked: true })),
                        ].map(({ row: r, untracked }) => (
                          <FileRow
                            key={(untracked ? "u " : "w ") + r.path}
                            row={r}
                            active={sel?.path === r.path && !sel.staged}
                            disabled={mutating}
                            onOpen={() => openDiff(r)}
                            actions={[
                              {
                                key: "stage",
                                label: "暂存",
                                aria: "暂存 " + r.path,
                                icon: <GitActPlus />,
                                run: () => stageRow(r),
                              },
                              {
                                key: "discard",
                                label: untracked ? "删除未跟踪文件" : "丢弃修改",
                                aria: (untracked ? "删除未跟踪文件 " : "丢弃修改 ") + r.path,
                                danger: true,
                                icon: <GitActUndo />,
                                run: () => discard(r),
                              },
                            ]}
                          />
                        ))}
                      </ul>
                    )}
                  </section>

                  {/* 提交框 */}
                  {!isClean ? (
                    <div className="zenwb-git-commitbox">
                      <div className="zenwb-git-commitbox-head">
                        <label className="zenwb-git-commitbox-label" htmlFor="zenwb-commit-msg">
                          提交信息
                        </label>
                        <span className="zenwb-git-commitbox-count">
                          {hasStaged ? "将提交 " + stagedCount + " 个文件" : "暂存后可提交"}
                        </span>
                      </div>
                      {!hasStaged ? (
                        <div className="zenwb-git-stage-hint">
                          提交前需先暂存文件 — 点文件行「＋」，或「全部暂存」。
                        </div>
                      ) : null}
                      <textarea
                        id="zenwb-commit-msg"
                        ref={msgRef}
                        className="zenwb-git-msg"
                        placeholder={hasStaged ? "描述这次改动（Ctrl+Enter 提交）" : "暂存文件后在此输入提交信息…"}
                        aria-describedby="zenwb-commit-hint"
                        value={msg}
                        rows={2}
                        disabled={!hasStaged || mutating}
                        onChange={(e: any) => setMsg(e.target.value)}
                        onKeyDown={(e: any) => {
                          if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                            e.preventDefault();
                            commit();
                          }
                        }}
                      />
                      <span id="zenwb-commit-hint" className="zenwb-visually-hidden">
                        提交信息不能为空。按 Ctrl 加 Enter 或点击提交按钮完成提交。
                      </span>
                      {commitErr ? (
                        <div className="zenwb-git-commit-err" role="alert">
                          {commitErr}
                        </div>
                      ) : null}
                      <button
                        type="button"
                        className="zenwb-btn zenwb-git-commit-btn"
                        disabled={mutating || msg.trim() === "" || !hasStaged}
                        title={
                          mutating
                            ? "执行中…"
                            : !hasStaged
                              ? "需先暂存文件"
                              : msg.trim() === ""
                                ? "请输入提交信息"
                                : "提交 " + stagedCount + " 个文件"
                        }
                        onClick={commit}
                      >
                        {mutating ? "提交中…" : hasStaged ? "提交（" + stagedCount + "）" : "提交"}
                      </button>
                    </div>
                  ) : null}
                </div>
              )}
            </>
          )}
        </div>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title={confirmReq?.title ?? ""}
        body={confirmReq?.body ?? null}
        confirmLabel={confirmReq?.confirmLabel ?? "确认"}
        cancelLabel={confirmReq?.cancelLabel}
        danger={confirmReq?.danger ?? true}
        onCancel={closeConfirm}
        onConfirm={runConfirmed}
      />
    </div>
  );
}

function opText(op: string): string {
  switch (op) {
    case "merge":
      return "合并";
    case "rebase":
      return "变基";
    case "cherry-pick":
      return "拣选";
    case "revert":
      return "回退";
    default:
      return op;
  }
}

function abortCmd(op: string): string {
  if (op === "cherry-pick") return "cherry-pick";
  if (op === "revert") return "revert";
  if (op === "rebase") return "rebase";
  return "merge";
}
