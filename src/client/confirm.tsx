/**
 * 模态确认框（替代 `window.confirm`）。
 *
 * 为什么自己写（方案 v0.2 §4.9 / §6.3 D1）：
 * - `window.confirm` 阻塞主线程、样式不可控、**在 WebView2 里还会丢失键盘焦点**；
 * - 破坏性操作（丢弃修改、删除未跟踪文件、中止合并）必须给「危险」语义与
 *   明确的确认动词，而不是一个 OK 按钮。
 *
 * 无障碍要点（本组件是**唯一**做焦圈的组件，因为它真的是模态）：
 * - `role="alertdialog"` + `aria-modal="true"` + `aria-labelledby`/`aria-describedby`；
 * - 打开时焦点落在**「取消」**（破坏性操作的默认安全项），不是确认；
 * - Tab / Shift+Tab 在对话框内循环（非模态浮窗不做焦圈，见 §6.3，这里不同）；
 * - Esc = 取消；关闭后焦点回到打开前的元素；
 * - 底层内容 `aria-hidden` 交给调用方，本组件用遮罩 + 焦圈保证隔离。
 */
import { useCallback, useEffect, useRef } from "react";

const FOCUSABLE =
  'button:not([disabled]),[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

function focusablesIn(root: HTMLElement | null): HTMLElement[] {
  if (!root) return [];
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => el.offsetParent !== null || el === document.activeElement,
  );
}

export interface ConfirmDialogProps {
  /** 是否显示；为 false 时不渲染任何 DOM */
  open: boolean;
  title: string;
  /** 正文：说明「将要发生什么 + 是否可恢复」 */
  body?: string | null;
  /** 确认按钮动词，如「丢弃修改」「删除文件」 */
  confirmLabel: string;
  /** 取消按钮动词，默认「取消」 */
  cancelLabel?: string;
  /** 危险操作（红色按钮）；默认 true——确认框主要用于破坏性场景 */
  danger?: boolean;
  /** 确认回调；本组件不自己关闭，由调用方在成功后置 open=false */
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog(props: ConfirmDialogProps) {
  const {
    open,
    title,
    body,
    confirmLabel,
    cancelLabel = "取消",
    danger = true,
    onConfirm,
    onCancel,
  } = props;

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const cancelRef = useRef<HTMLButtonElement | null>(null);
  /** 打开前的焦点元素：关闭后原路返回（键盘用户不至于被扔回 body） */
  const returnFocusRef = useRef<HTMLElement | null>(null);

  /** 焦点回到触发点：元素可能已被卸载（行消失），兜底到面板容器 */
  const restoreFocus = useCallback(() => {
    const target = returnFocusRef.current;
    returnFocusRef.current = null;
    if (target && document.contains(target)) {
      target.focus();
      return;
    }
    const fallback = document.querySelector<HTMLElement>("[data-git-studio-panel],.zenwb-float");
    fallback?.focus?.();
  }, []);

  // 打开：记录来源焦点 → 焦点移到「取消」
  useEffect(() => {
    if (!open) return;
    returnFocusRef.current = (document.activeElement as HTMLElement | null) ?? null;
    // 同步聚焦：rAF 会让慢机器上先闪一帧无焦点状态
    const el = cancelRef.current;
    if (el) el.focus();
    else focusablesIn(dialogRef.current)[0]?.focus();
    return () => {
      restoreFocus();
    };
  }, [open, restoreFocus]);

  // Esc 取消 + Tab 焦圈
  useEffect(() => {
    if (!open) return;
    function onKeyDown(ev: KeyboardEvent) {
      if (ev.key === "Escape") {
        ev.preventDefault();
        ev.stopPropagation();
        onCancel();
        return;
      }
      if (ev.key !== "Tab") return;
      const list = focusablesIn(dialogRef.current);
      if (list.length === 0) {
        ev.preventDefault();
        dialogRef.current?.focus();
        return;
      }
      const first = list[0]!;
      const last = list[list.length - 1]!;
      const active = document.activeElement as HTMLElement | null;
      if (ev.shiftKey) {
        if (active === first || !dialogRef.current?.contains(active)) {
          ev.preventDefault();
          last.focus();
        }
      } else if (active === last || !dialogRef.current?.contains(active)) {
        ev.preventDefault();
        first.focus();
      }
    }
    // 捕获阶段：优先于面板的 Esc 处理，避免 Esc 同时关掉浮窗和对话框
    document.addEventListener("keydown", onKeyDown, true);
    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="zenwb-confirm-mask"
      onMouseDown={(e: any) => {
        // 点遮罩 = 取消（点对话框内部不关）
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div
        ref={dialogRef}
        className="zenwb-confirm"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="zenwb-confirm-title"
        aria-describedby={body ? "zenwb-confirm-body" : undefined}
        tabIndex={-1}
      >
        <div id="zenwb-confirm-title" className="zenwb-confirm-title">
          {title}
        </div>
        {body ? (
          <div id="zenwb-confirm-body" className="zenwb-confirm-body">
            {body}
          </div>
        ) : null}
        <div className="zenwb-confirm-actions">
          <button
            ref={cancelRef}
            type="button"
            className="zenwb-btn zenwb-confirm-cancel"
            onClick={onCancel}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className={"zenwb-btn zenwb-confirm-ok" + (danger ? " zenwb-danger" : "")}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/** 确认框的受控状态机：把「要不要确认 / 确认后做什么」收在一处，调用点更短 */
export interface ConfirmRequest {
  title: string;
  body?: string | null;
  confirmLabel: string;
  cancelLabel?: string;
  danger?: boolean;
  /** 确认后执行；抛错由调用方 catch（本模块不吞异常） */
  run: () => void | Promise<void>;
}
