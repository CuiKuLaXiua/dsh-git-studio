/**
 * patch 渲染：两列真行号（旧号 / 新号）。
 *
 * 行号列 `aria-hidden`——屏幕阅读器读行号没有意义，且会把每行读成
 * 「12 12 加号 import …」；真正的语义在文本本身。复制按钮复制原始 patch。
 *
 * 渲染上限沿用旧实现的 500 行（大 patch 逐行 DOM 会拖死面板），截断时明确
 * 说明共多少行，不假装完整。
 */
import { useEffect, useState } from "react";
import { lineNumberText, parsePatchRows, patchCounts } from "./diff";
import type { PatchRow } from "./diff";

export const PATCH_RENDER_LIMIT = 500;

/** 测试与锁文件默认折叠（变更量巨大且几乎从不逐行审） */
export function collapseDefaultFor(path: string): boolean {
  return (
    /(^|\/)(package-lock\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lockb|Cargo\.lock|poetry\.lock|composer\.lock|Gemfile\.lock|go\.sum)$/i.test(
      path,
    ) ||
    /(^|\/)(__tests__|tests|test|spec|snapshots)\//i.test(path) ||
    /\.(test|spec|snap)\.[^./]+$/i.test(path)
  );
}

export interface PatchViewProps {
  /** null = 加载中（显示骨架） */
  patch: string | null;
  /** 用于默认折叠判断与复制提示 */
  path: string;
  /** 加载失败文案（非 null 时优先于 patch 显示） */
  error?: string | null;
}

function PatchSkeleton() {
  const rows: { w: string; k: "" | "zenwb-git-sk-add" | "zenwb-git-sk-del" }[] = [
    { w: "92%", k: "" },
    { w: "78%", k: "zenwb-git-sk-add" },
    { w: "85%", k: "" },
    { w: "64%", k: "zenwb-git-sk-del" },
    { w: "88%", k: "" },
    { w: "72%", k: "zenwb-git-sk-add" },
    { w: "81%", k: "" },
    { w: "58%", k: "" },
  ];
  return (
    <div className="zenwb-git-patch" aria-busy="true" aria-label="正在读取差异">
      {rows.map((r, i) => (
        <div key={i} className="zenwb-git-l">
          <span className="zenwb-git-lnum" aria-hidden="true">
            {" "}
          </span>
          <span className="zenwb-git-lnum" aria-hidden="true">
            {" "}
          </span>
          <span className={"zenwb-sk zenwb-git-sk-patch" + (r.k ? " " + r.k : "")} style={{ width: r.w }} />
        </div>
      ))}
    </div>
  );
}

function rowClass(row: PatchRow): string {
  switch (row.kind) {
    case "file":
      return "zenwb-git-l zenwb-git-l-file";
    case "hunk":
      return "zenwb-git-l zenwb-git-l-hunk";
    case "add":
      return "zenwb-git-l zenwb-git-l-add";
    case "del":
      return "zenwb-git-l zenwb-git-l-del";
    case "meta":
      return "zenwb-git-l zenwb-git-l-meta";
    default:
      return "zenwb-git-l";
  }
}

/** 内容行的两列行号（元信息/文件头/hunk 头不显示行号，保持视觉对齐用空列） */
function RowNumbers({ row }: { row: PatchRow }) {
  let oldTxt = "";
  let newTxt = "";
  if (row.kind === "add") {
    oldTxt = lineNumberText(row.oldNo, !!row.combined);
    newTxt = lineNumberText(row.newNo, !!row.combined);
  } else if (row.kind === "del") {
    oldTxt = lineNumberText(row.oldNo, !!row.combined);
    newTxt = lineNumberText(row.newNo, !!row.combined);
  } else if (row.kind === "ctx") {
    oldTxt = lineNumberText(row.oldNo, !!row.combined);
    newTxt = lineNumberText(row.newNo, !!row.combined);
  }
  return (
    <>
      <span className="zenwb-git-lnum" aria-hidden="true">
        {oldTxt}
      </span>
      <span className="zenwb-git-lnum zenwb-git-lnum-new" aria-hidden="true">
        {newTxt}
      </span>
    </>
  );
}

export function PatchView(props: PatchViewProps) {
  const { patch, path, error } = props;
  const [expanded, setExpanded] = useState(!collapseDefaultFor(path));
  const [copied, setCopied] = useState(false);
  const [copyErr, setCopyErr] = useState<string | null>(null);

  useEffect(() => {
    setExpanded(!collapseDefaultFor(path));
    setCopied(false);
    setCopyErr(null);
  }, [path]);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1400);
    return () => clearTimeout(t);
  }, [copied]);

  const rows = patch === null || error ? [] : parsePatchRows(patch);
  const contentCount = rows.filter((r) => r.kind !== "file" && r.kind !== "meta").length;
  const counts = patchCounts(rows);
  const collapsedByDefault = collapseDefaultFor(path);
  const truncated = rows.length > PATCH_RENDER_LIMIT;
  const visible = expanded ? rows.slice(0, PATCH_RENDER_LIMIT) : [];

  async function copyPatch() {
    const txt = patch ?? "";
    setCopyErr(null);
    try {
      await navigator.clipboard.writeText(txt);
      setCopied(true);
    } catch {
      // 非安全上下文（http + 非 localhost）下 clipboard 会拒绝；退回复制命令
      try {
        const ta = document.createElement("textarea");
        ta.value = txt;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        const okCopy = document.execCommand("copy");
        ta.remove();
        if (okCopy) setCopied(true);
        else setCopyErr("复制失败：浏览器拒绝了剪贴板访问");
      } catch {
        setCopyErr("复制失败：浏览器拒绝了剪贴板访问");
      }
    }
  }

  if (error) {
    return (
      <div className="zenwb-git-patch-err" role="alert">
        {error}
      </div>
    );
  }
  if (patch === null) return <PatchSkeleton />;

  return (
    <>
      <div className="zenwb-git-patch-bar">
        <span className="zenwb-git-patch-counts" aria-label={"新增 " + counts.additions + " 行，删除 " + counts.deletions + " 行"}>
          <span className="zenwb-git-plus">+{counts.additions}</span>
          <span className="zenwb-git-minus">−{counts.deletions}</span>
        </span>
        <span className="zenwb-git-patch-spacer" />
        {copied ? (
          <span className="zenwb-git-copied" role="status">
            已复制
          </span>
        ) : null}
        {copyErr ? (
          <span className="zenwb-git-copied zenwb-git-copied-err" role="alert">
            {copyErr}
          </span>
        ) : null}
        <button
          type="button"
          className={"zenwb-iconbtn zenwb-git-copy" + (copied ? " zenwb-on" : "")}
          aria-label={copied ? "已复制 diff" : "复制 diff 到剪贴板"}
          title={copied ? "已复制" : "复制 diff"}
          onClick={copyPatch}
        >
          {copied ? <ZenCheckIco /> : <ZenCopyIco />}
        </button>
      </div>

      {collapsedByDefault && !expanded ? (
        <button type="button" className="zenwb-git-collapse-bar" onClick={() => setExpanded(true)}>
          测试/锁文件：默认折叠 · 展开（{contentCount} 行）
        </button>
      ) : (
        <>
          {collapsedByDefault ? (
            <button type="button" className="zenwb-git-collapse-bar" onClick={() => setExpanded(false)}>
              折叠（测试/锁文件）
            </button>
          ) : null}
          {rows.length === 0 ? (
            <div className="zenwb-git-patch-empty">此文件没有文本差异（可能是二进制、权限变更或仅改名）</div>
          ) : (
            <div className="zenwb-git-patch" role="group" aria-label="差异内容">
              {visible.map((r, i) => (
                <div key={i} className={rowClass(r)} title={r.kind === "meta" || r.kind === "hunk" ? r.text : undefined}>
                  {r.kind === "file" || r.kind === "meta" || r.kind === "hunk" ? (
                    <>
                      <span className="zenwb-git-lnum" aria-hidden="true" />
                      <span className="zenwb-git-lnum zenwb-git-lnum-new" aria-hidden="true" />
                    </>
                  ) : (
                    <RowNumbers row={r} />
                  )}
                  <span className="zenwb-git-ltxt">
                    {r.text === "" ? " " : r.text}
                  </span>
                </div>
              ))}
              {truncated ? (
                <div className="zenwb-git-trunc">
                  … 已截断：仅渲染前 {PATCH_RENDER_LIMIT} 行（共 {rows.length} 行）
                </div>
              ) : null}
            </div>
          )}
        </>
      )}
    </>
  );
}

const ZenCopyIco = () => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <rect x="5.2" y="5.2" width="7.6" height="7.6" rx="1.4" />
    <path d="M3.4 10.2V4.6c0-.8.6-1.4 1.4-1.4h5.6" />
  </svg>
);

const ZenCheckIco = () => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M3.2 8.4l3.2 3.2 6.4-7.2" />
  </svg>
);
