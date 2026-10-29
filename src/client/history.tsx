/**
 * 历史视图：提交列表 → 提交文件列表 → 单文件 patch（两级钻取）。
 *
 * 返回链纪律（方案 §4.9「历史条目」+ Chief 补充 3）：
 * - 每次切换分支 / 发生写操作，调用方必须清空选中态（`resetKey` 变化即重置到
 *   第一级），否则会出现「在 A 分支打开某文件 diff，切到 B 后点同名行看到旧 patch」。
 * - 每一级都提供「返回」按钮，Esc 逐级返回（浮窗级 Esc 由 index.tsx 负责，本层
 *   只处理「正在钻取」的情况，并阻止冒泡）。
 *
 * a11y：提交行整行是一个 `<button>`（不是 span+onClick），焦点可见；文件行同理；
 * 列表用 `<ul role="list">`，加载/空/错误三态齐全。
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { apiCall, describeApiError } from "./api";
import { PatchView } from "./patch-view";
import type { CommitDiffValue, CommitFile, CommitFilesValue, LogEntry, LogResult } from "./types";

const LOG_PAGE = 30;

export interface HistoryViewProps {
  sessionId: string;
  /** 上一次写操作 / 分支切换的时间戳：变化即回到第一级（防陈旧 patch） */
  resetKey: string;
  /** 面板级 busy 登记（"log" / "diff"） */
  onBusy: (kind: "log" | "diff", busy: boolean) => void;
  /** 面板级提示（aria-live 播报） */
  onNotice: (text: string) => void;
  /** 致命错误（面板级错误态） */
  onFatal: (message: string | null) => void;
  /**
   * 钻取返回能力：父层（浮窗 Esc）通过这个 ref 调「返回上一级」，
   * 返回 true 表示已消费（没有正在钻取则为 false，Esc 继续交给浮窗）。
   */
  backRef?: { current: (() => boolean) | null };
}

interface CommitSelection {
  entry: LogEntry;
}

interface FileSelection {
  entry: LogEntry;
  file: CommitFile;
}

export function HistoryView(props: HistoryViewProps) {
  const { sessionId, resetKey, onBusy, onNotice, onFatal, backRef } = props;

  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [done, setDone] = useState(false);
  const [unborn, setUnborn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const [commit, setCommit] = useState<CommitSelection | null>(null);
  const [files, setFiles] = useState<CommitFilesValue | null>(null);
  const [filesErr, setFilesErr] = useState<string | null>(null);
  const [filesLoading, setFilesLoading] = useState(false);

  const [file, setFile] = useState<FileSelection | null>(null);
  const [patch, setPatch] = useState<string | null>(null);
  const [patchErr, setPatchErr] = useState<string | null>(null);

  const aliveRef = useRef(true);
  const inflightRef = useRef<Map<string, AbortController>>(new Map());

  useEffect(() => {
    aliveRef.current = true;
    const inflight = inflightRef.current;
    return () => {
      aliveRef.current = false;
      for (const ac of inflight.values()) ac.abort();
      inflight.clear();
    };
  }, []);

  function begin(kind: string): AbortController {
    inflightRef.current.get(kind)?.abort();
    const ac = new AbortController();
    inflightRef.current.set(kind, ac);
    return ac;
  }

  const loadPage = useCallback(
    (reset: boolean) => {
      const ac = begin("log");
      setLoading(true);
      onBusy("log", true);
      // skip 用「已加载条数」，不能用 entries.length 的闭包快照以外的东西
      const skip = reset ? 0 : entries.length;
      apiCall<LogResult>("git.log", { sessionId, skip }, { signal: ac.signal })
        .then((d) => {
          if (!aliveRef.current) return;
          // host 对非仓库返回 { isRepo: false }：这不是「没有提交」，要说清楚
          if (!("entries" in d)) {
            setUnborn(false);
            setEntries([]);
            setDone(true);
            setErr("当前工作区不是 Git 仓库");
            return;
          }
          const list = d.entries ?? [];
          setUnborn(d.unborn === true);
          setEntries((prev) => (reset ? list : [...prev, ...list]));
          // 空仓库：unborn 时不显示「加载更多」
          setDone(list.length < (d.page || LOG_PAGE) || d.unborn === true);
          setErr(null);
          onFatal(null);
        })
        .catch((e) => {
          if (!aliveRef.current) return;
          if ((e as any)?.code === "client-abort") return;
          setErr(describeApiError(e));
        })
        .finally(() => {
          if (!aliveRef.current) return;
          setLoading(false);
          onBusy("log", false);
        });
    },
    [sessionId, entries.length, onBusy, onFatal],
  );

  // 首次进入 / 重置：回到第一级并重新拉第一页
  useEffect(() => {
    setCommit(null);
    setFiles(null);
    setFilesErr(null);
    setFile(null);
    setPatch(null);
    setPatchErr(null);
    setEntries([]);
    setDone(false);
    setUnborn(false);
    setErr(null);
    loadPage(true);
    // loadPage 依赖 entries.length，这里只在 resetKey 变化时重置
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId, resetKey]);

  // 钻取返回能力挂到父层 ref：Esc 在第三级→第二级→第一级逐层退
  const goBack = useCallback((): boolean => {
    if (file !== null) {
      setFile(null);
      setPatch(null);
      setPatchErr(null);
      return true;
    }
    if (commit !== null) {
      setCommit(null);
      setFiles(null);
      setFilesErr(null);
      return true;
    }
    return false;
  }, [file, commit]);

  useEffect(() => {
    if (!backRef) return;
    backRef.current = goBack;
    return () => {
      backRef.current = null;
    };
  }, [backRef, goBack]);

  function openCommit(entry: LogEntry) {
    setCommit({ entry });
    setFile(null);
    setPatch(null);
    setPatchErr(null);
    setFiles(null);
    setFilesErr(null);
    setFilesLoading(true);
    onBusy("log", true);
    const ac = begin("commitFiles");
    apiCall<CommitFilesValue>("git.commitFiles", { sessionId, commit: entry.hash }, { signal: ac.signal })
      .then((d) => {
        if (!aliveRef.current) return;
        setFiles(d);
      })
      .catch((e) => {
        if (!aliveRef.current) return;
        if ((e as any)?.code === "client-abort") return;
        setFilesErr(describeApiError(e));
      })
      .finally(() => {
        if (!aliveRef.current) return;
        setFilesLoading(false);
        onBusy("log", false);
      });
  }

  function openFile(f: CommitFile) {
    if (!commit) return;
    setFile({ entry: commit.entry, file: f });
    setPatch(null);
    setPatchErr(null);
    onBusy("diff", true);
    const ac = begin("commitDiff");
    apiCall<CommitDiffValue>(
      "git.commitDiff",
      { sessionId, commit: commit.entry.hash, path: f.path },
      { signal: ac.signal },
    )
      .then((d) => {
        if (!aliveRef.current) return;
        setPatch(d.patch ?? "");
      })
      .catch((e) => {
        if (!aliveRef.current) return;
        if ((e as any)?.code === "client-abort") return;
        setPatchErr(describeApiError(e));
      })
      .finally(() => {
        if (!aliveRef.current) return;
        onBusy("diff", false);
      });
  }

  /** 第三级 → 第二级：只退文件选择 */
  function backToFiles() {
    setFile(null);
    setPatch(null);
    setPatchErr(null);
  }

  /** 第二级「返回历史」：不只退一层，连 commit 选中一起清（避免残留陈旧 patch） */
  function backToRoot() {
    setCommit(null);
    setFiles(null);
    setFilesErr(null);
    setFile(null);
    setPatch(null);
    setPatchErr(null);
    onNotice("");
  }

  /** 第三级：单文件 patch */
  if (file && commit) {
    return (
      <div className="zenwb-hist-detail">
        <div className="zenwb-git-diff-head">
          <button type="button" className="zenwb-git-back" onClick={backToFiles}>
            <ZenBackIco />
            返回文件列表
          </button>
          <span className="zenwb-git-diff-path" title={file.file.path}>
            {file.file.path}
          </span>
          <span className="zenwb-git-side-tag">{statusText(file.file.status)}</span>
        </div>
        <div className="zenwb-hist-detail-commit">
          <span className="zenwb-git-commit-hash">{commit.entry.hash}</span>
          <span className="zenwb-git-commit-subj" title={commit.entry.subject}>
            {commit.entry.subject}
          </span>
        </div>
        <PatchView patch={patch} path={file.file.path} error={patchErr} />
      </div>
    );
  }

  /** 第二级：提交的文件列表 */
  if (commit) {
    const total = files?.files.length ?? 0;
    return (
      <div className="zenwb-hist-detail">
        <div className="zenwb-git-diff-head">
          <button type="button" className="zenwb-git-back" onClick={backToRoot}>
            <ZenBackIco />
            返回历史
          </button>
          <span className="zenwb-git-diff-path" title={commit.entry.subject}>
            {commit.entry.hash} · {commit.entry.subject}
          </span>
        </div>
        <div className="zenwb-hist-meta">
          <span>
            {commit.entry.author} · {commit.entry.date.slice(0, 10)}
          </span>
          {files?.merge ? (
            <span className="zenwb-hist-merge-note" role="note">
              合并提交：与第一父提交比对
            </span>
          ) : null}
        </div>
        {filesLoading ? (
          <div className="zenwb-hist-loading" aria-busy="true">
            正在读取该提交的文件…
          </div>
        ) : filesErr ? (
          <div className="zenwb-hist-err" role="alert">
            <div>{filesErr}</div>
            <button type="button" className="zenwb-btn" onClick={() => openCommit(commit.entry)}>
              重试
            </button>
          </div>
        ) : total === 0 ? (
          <div className="zenwb-hist-empty">该提交没有文件变更（可能是空提交或合并提交）</div>
        ) : (
          <ul className="zenwb-hist-files" role="list" aria-label="该提交的文件">
            {files!.files.map((f) => (
              <li key={f.path}>
                <button
                  type="button"
                  className="zenwb-hist-file"
                  onClick={() => openFile(f)}
                  aria-label={
                    "查看 " + f.path + " 在本次提交中的差异，" + statusText(f.status)
                  }
                >
                  <span className={"zenwb-git-badge zenwb-git-b-" + badgeClass(f.status)} aria-hidden="true">
                    {f.status}
                  </span>
                  <span className="zenwb-hist-file-name" title={f.path}>
                    {f.path}
                  </span>
                  <span className="zenwb-hist-file-stat" aria-hidden="true">
                    {f.additions === null ? (
                      <span className="zenwb-hist-bin">二进制</span>
                    ) : (
                      <>
                        <span className="zenwb-git-plus">+{f.additions}</span>
                        <span className="zenwb-git-minus">−{f.deletions ?? 0}</span>
                      </>
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  /** 第一级：提交列表 */
  return (
    <div className="zenwb-git-hist">
      {loading && entries.length === 0 ? (
        <div className="zenwb-hist-loading" aria-busy="true" aria-label="正在加载提交历史">
          <div className="zenwb-sk zenwb-git-sk-row" />
          <div className="zenwb-sk zenwb-git-sk-row" style={{ width: "88%" }} />
          <div className="zenwb-sk zenwb-git-sk-row" style={{ width: "76%" }} />
        </div>
      ) : err ? (
        <div className="zenwb-hist-err" role="alert">
          <div>{err}</div>
          <button type="button" className="zenwb-btn" onClick={() => loadPage(true)}>
            重试
          </button>
        </div>
      ) : unborn ? (
        <div className="zenwb-hist-empty-cta">
          <div className="zenwb-hist-empty-title">还没有提交</div>
          <div className="zenwb-hist-empty-sub">暂存变更并完成第一次提交后，这里会显示提交历史。</div>
        </div>
      ) : entries.length === 0 ? (
        <div className="zenwb-hist-empty">没有提交记录</div>
      ) : (
        <>
          <ul className="zenwb-git-commit-list" role="list" aria-label="提交历史">
            {entries.map((h) => (
              <li key={h.hashFull ?? h.hash}>
                <button
                  type="button"
                  className="zenwb-git-commit zenwb-commit-btn"
                  onClick={() => openCommit(h)}
                  aria-label={"查看提交 " + h.hash + "：" + h.subject}
                >
                  <span className="zenwb-git-commit-top">
                    <span className="zenwb-git-commit-hash">{h.hash}</span>
                    {h.refs
                      ? h.refs
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean)
                          .slice(0, 3)
                          .map((r) => (
                            <span key={r} className="zenwb-git-ref">
                              {r}
                            </span>
                          ))
                      : null}
                  </span>
                  <span className="zenwb-git-commit-subj" title={h.subject}>
                    {h.subject}
                  </span>
                  <span className="zenwb-git-commit-meta">
                    {h.author} · {h.date.slice(0, 10)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {!done ? (
            <button
              type="button"
              className="zenwb-git-more"
              disabled={loading}
              aria-label="加载更早的提交"
              onClick={() => loadPage(false)}
            >
              {loading ? "加载中…" : "加载更多"}
            </button>
          ) : (
            <div className="zenwb-git-more zenwb-git-end">没有更早的提交了</div>
          )}
        </>
      )}
    </div>
  );
}

/** 文件状态 → 中文（给 aria-label 用，徽标本身是字母） */
function statusText(status: CommitFile["status"]): string {
  switch (status) {
    case "A":
      return "新增";
    case "M":
      return "修改";
    case "D":
      return "删除";
    case "R":
      return "重命名";
    case "C":
      return "复制";
    case "T":
      return "类型变更";
    default:
      return String(status);
  }
}

function badgeClass(status: CommitFile["status"]): string {
  if (status === "T") return "M";
  return status;
}

const ZenBackIco = () => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M9.6 3.6 5.2 8l4.4 4.4" />
  </svg>
);
