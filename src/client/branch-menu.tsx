/**
 * 分支菜单：列出本地分支、切换、新建。
 *
 * 交互（a11y）：按钮 `aria-haspopup="listbox"` + `aria-expanded`；菜单项是
 * `role="option"` 的 `<button>`，Up/Down/Home/End 移动焦点、Enter 选中、Esc 关闭
 * 并把焦点还给触发按钮。切换分支后由调用方清空 diff 选中态（方案 Chief 补充 3）。
 */
import { useEffect, useRef, useState } from "react";
import { apiCall, describeApiError } from "./api";
import type { BranchResult } from "./types";

export interface BranchMenuProps {
  sessionId: string;
  /** 当前分支名（status 里来） */
  current: string;
  /** 是否禁用（busy） */
  disabled?: boolean;
  /** 切换/新建成功：调用方负责清 sel/patch/hist 并刷新 */
  onSwitched: (branch: string) => void;
  /** 操作失败：交给调用方统一展示（面板级 aria-live 状态区） */
  onError: (message: string) => void;
  /** 面板本身的 Esc 处理需要知道菜单是否打开（打开时 Esc 只关菜单） */
  onOpenChange?: (open: boolean) => void;
}

export function BranchMenu(props: BranchMenuProps) {
  const { sessionId, current, disabled, onSwitched, onError, onOpenChange } = props;
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [names, setNames] = useState<string[]>([]);
  const [busyName, setBusyName] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    onOpenChange?.(open);
  }, [open, onOpenChange]);

  function toggle() {
    if (disabled) return;
    if (open) {
      setOpen(false);
      triggerRef.current?.focus();
      return;
    }
    setOpen(true);
    setErr(null);
    setLoading(true);
    apiCall<BranchResult>("git.branch", { sessionId })
      .then((d) => {
        // host 对非仓库返回 { isRepo: false }：此时没有分支可列，按错误提示
        const list = "names" in d ? d.names : [];
        if (list.length === 0 && "isRepo" in d) {
          setErr("当前工作区不是 Git 仓库");
          setNames([]);
          return;
        }
        setNames(list.includes(current) ? list : [current, ...list]);
      })
      .catch((e) => setErr(describeApiError(e)))
      .finally(() => setLoading(false));
  }

  // 打开后焦点落到菜单（首项；创建模式落到输入框）
  useEffect(() => {
    if (!open) return;
    if (creating) inputRef.current?.focus();
    else listRef.current?.querySelector<HTMLElement>('[role="option"]')?.focus();
  }, [open, creating, loading]);

  function close(restoreFocus = true) {
    setOpen(false);
    setCreating(false);
    setNewName("");
    setErr(null);
    if (restoreFocus) triggerRef.current?.focus();
  }

  function switchTo(branch: string) {
    if (busyName) return;
    if (branch === current) {
      close();
      return;
    }
    setBusyName(branch);
    setErr(null);
    apiCall<{ branch: string }>("git.checkout", { sessionId, branch })
      .then(() => {
        setBusyName(null);
        close(false);
        onSwitched(branch);
      })
      .catch((e) => {
        setBusyName(null);
        setErr(describeApiError(e));
        onError(describeApiError(e));
      });
  }

  function create() {
    const name = newName.trim();
    if (name === "" || busyName) return;
    setBusyName(name);
    setErr(null);
    apiCall<{ branch: string }>("git.checkout", { sessionId, branch: name, create: true })
      .then(() => {
        setBusyName(null);
        close(false);
        onSwitched(name);
      })
      .catch((e) => {
        setBusyName(null);
        setErr(describeApiError(e));
        onError(describeApiError(e));
      });
  }

  /** 菜单内键盘：Up/Down/Home/End 移动，Esc 关闭（不冒泡到浮窗） */
  function onListKeyDown(e: any) {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      close();
      return;
    }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const items = Array.from(listRef.current?.querySelectorAll<HTMLElement>('[role="option"]') ?? []);
    if (items.length === 0) return;
    const active = document.activeElement as HTMLElement | null;
    const idx = active ? items.indexOf(active) : -1;
    let next = 0;
    if (e.key === "ArrowDown") next = idx < 0 ? 0 : (idx + 1) % items.length;
    else if (e.key === "ArrowUp") next = idx < 0 ? items.length - 1 : (idx - 1 + items.length) % items.length;
    else if (e.key === "End") next = items.length - 1;
    items[next]?.focus();
  }

  return (
    <div className="zenwb-branch-wrap">
      <button
        ref={triggerRef}
        type="button"
        className={"zenwb-git-branch zenwb-branch-trigger" + (open ? " zenwb-on" : "")}
        title={current}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={"当前分支 " + current + "，点击切换分支"}
        disabled={disabled}
        onClick={toggle}
      >
        <ZenBranchIco />
        <span className="zenwb-git-branch-name">{current}</span>
        <ZenCaret />
      </button>

      {open ? (
        <div className="zenwb-branch-pop">
          {creating ? (
            <div className="zenwb-branch-create">
              <label className="zenwb-branch-create-label" htmlFor="zenwb-branch-new">
                新分支名（从当前分支创建）
              </label>
              <input
                id="zenwb-branch-new"
                ref={inputRef}
                type="text"
                className="zenwb-branch-input"
                value={newName}
                onChange={(e: any) => setNewName(e.target.value)}
                onKeyDown={(e: any) => {
                  if (e.key === "Escape") {
                    e.preventDefault();
                    e.stopPropagation();
                    setCreating(false);
                    setNewName("");
                    triggerRef.current?.focus();
                  } else if (e.key === "Enter") {
                    e.preventDefault();
                    create();
                  }
                }}
              />
              <div className="zenwb-branch-create-actions">
                <button
                  type="button"
                  className="zenwb-btn"
                  onClick={() => {
                    setCreating(false);
                    setNewName("");
                  }}
                >
                  取消
                </button>
                <button
                  type="button"
                  className="zenwb-btn zenwb-branch-create-ok"
                  disabled={newName.trim() === "" || busyName !== null}
                  onClick={create}
                >
                  {busyName === newName.trim() && busyName !== "" ? "创建中…" : "创建并切换"}
                </button>
              </div>
            </div>
          ) : (
            <>
              <div
                ref={listRef}
                className="zenwb-branch-list"
                role="listbox"
                aria-label="本地分支"
                onKeyDown={onListKeyDown}
              >
                {loading ? <div className="zenwb-branch-note">正在加载分支…</div> : null}
                {!loading && names.length === 0 && err === null ? (
                  <div className="zenwb-branch-note">没有分支</div>
                ) : null}
                {names.map((n) => (
                  <button
                    key={n}
                    type="button"
                    role="option"
                    aria-selected={n === current}
                    className={"zenwb-branch-item" + (n === current ? " zenwb-on" : "")}
                    disabled={busyName !== null}
                    onClick={() => switchTo(n)}
                  >
                    <span className="zenwb-branch-item-name">{n}</span>
                    {n === current ? (
                      <span className="zenwb-branch-item-tag">当前</span>
                    ) : busyName === n ? (
                      <span className="zenwb-branch-item-tag">切换中…</span>
                    ) : null}
                  </button>
                ))}
              </div>
              <div className="zenwb-branch-foot">
                <button
                  type="button"
                  className="zenwb-branch-newbtn"
                  onClick={() => {
                    setCreating(true);
                    setErr(null);
                  }}
                >
                  ＋ 新建分支
                </button>
              </div>
            </>
          )}
          {err !== null ? (
            <div className="zenwb-branch-err" role="alert">
              {err}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

const ZenBranchIco = () => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <circle cx="5" cy="4" r="1.8" />
    <circle cx="5" cy="12" r="1.8" />
    <circle cx="11" cy="8" r="1.8" />
    <path d="M5 5.8v4.4M5 8c0-2 2.4-1.6 4.2-2.2" />
  </svg>
);

const ZenCaret = () => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="zenwb-branch-caret">
    <path d="M4.6 6.4 8 9.8l3.4-3.4" />
  </svg>
);
