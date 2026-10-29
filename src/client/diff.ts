/**
 * unified diff 解析：把 patch 文本切成行，并给出**真实新旧行号**。
 *
 * 修复的背景 bug：旧实现（`git-body.tsx:326`）用 `i + 1` 当行号渲染——那是
 * **数组下标**，不是文件行号：hunk 头占一行、多条 hunk 之间会跳号、新增文件
 * 的旧侧根本不该有行号。行号错了会让"第 42 行有 bug"这种沟通直接失效。
 *
 * 本模块是纯函数、无 IO、无 React 依赖，可直接单测（`tests/client-diff.test.mjs`）。
 *
 * 行号规则（方案 v0.2 §4.7）：
 * - `@@ -a,b +c,d @@`：a/b 是起点，b/d 是行数（省略即 1），游标从 a、c 起走。
 * - `-0,0` / `+0,0`：新增/删除到空文件时 git 会给 0，**不要把它当 1**——
 *   该侧本来就没有行，任何属于该侧的行都不会出现。
 * - `@@@ … @@@`（combined diff，冲突文件的 `--cc`）：多父，行号一律渲染 `—`，
 *   仍按 +/-/ctx 着色（方案要求"解析器必须不崩"）。
 * - `\ No newline at end of file` 是元信息，**不推进游标**（推进会让后续行号整体错位）。
 */

export type PatchRowKind = "file" | "meta" | "hunk" | "add" | "del" | "ctx";

export interface PatchRowBase {
  kind: PatchRowKind;
  /** 原样保留的整行文本（含 +/-/空格前缀），复制 patch 时不丢信息 */
  text: string;
  /** combined diff（`@@@`）段落：行号不可用，渲染为 "—" */
  combined?: boolean;
}

export interface PatchRowFile extends PatchRowBase {
  kind: "file";
}

export interface PatchRowMeta extends PatchRowBase {
  kind: "meta";
}

export interface PatchRowHunk extends PatchRowBase {
  kind: "hunk";
  combined: boolean;
  oldStart: number;
  newStart: number;
}

export interface PatchRowAdd extends PatchRowBase {
  kind: "add";
  oldNo: null;
  /** combined 段落为 null（行号不可用） */
  newNo: number | null;
}

export interface PatchRowDel extends PatchRowBase {
  kind: "del";
  /** combined 段落为 null（行号不可用） */
  oldNo: number | null;
  newNo: null;
}

export interface PatchRowCtx extends PatchRowBase {
  kind: "ctx";
  oldNo: number | null;
  newNo: number | null;
}

export type PatchRow =
  | PatchRowFile
  | PatchRowMeta
  | PatchRowHunk
  | PatchRowAdd
  | PatchRowDel
  | PatchRowCtx;

/** 纯元信息行（不是增删内容，且都出现在 hunk 之外或紧随内容行） */
const META_PREFIXES = [
  "index ",
  "old mode ",
  "new mode ",
  "deleted file mode ",
  "new file mode ",
  "similarity index ",
  "dissimilarity index ",
  "rename from ",
  "rename to ",
  "copy from ",
  "copy to ",
  "Binary files ",
  "GIT binary patch",
  "Submodule ",
  "\\ No newline",
];

function isMetaLine(line: string): boolean {
  if (line === "---" || line === "--- /dev/null") return true;
  if (line.startsWith("--- ")) return true;
  if (line.startsWith("+++ ")) return true;
  for (const p of META_PREFIXES) if (line.startsWith(p)) return true;
  return false;
}

interface HunkStart {
  oldStart: number;
  newStart: number;
  combined: boolean;
}

/** `@@ -a,b +c,d @@` → 起点；不是 hunk 头返回 null */
function parseHunkHeader(line: string): HunkStart | null {
  const m = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/.exec(line);
  if (!m) return null;
  return { oldStart: Number(m[1]), newStart: Number(m[3]), combined: false };
}

/**
 * `@@@ -a,b -c,d +e,f @@@` → combined 段。父数可变（octopus 会出现 4 个 @），
 * 故按「首尾等长 @ 串」配对，而不是硬编码三段。
 */
function parseCombinedHunkHeader(line: string): HunkStart | null {
  const m = /^(@{3,})(.*?)\1/.exec(line);
  if (!m) return null;
  const body = m[2] ?? "";
  const plus = /\+(\d+)(?:,(\d+))?/.exec(body);
  const minus = /-(\d+)(?:,(\d+))?/.exec(body);
  if (!plus || !minus) return null;
  return { oldStart: Number(minus[1]), newStart: Number(plus[1]), combined: true };
}

/**
 * 解析整段 patch。
 *
 * 容错纪律：解析不出的行归为 `meta` 原样显示——**绝不吞行**。宁可多一行灰字，
 * 也不能因为遇到 `\ No newline`、`Binary files`、异常 hunk 头就让后面的行号错位。
 */
export function parsePatchRows(patch: string): PatchRow[] {
  const rows: PatchRow[] = [];
  if (typeof patch !== "string" || patch === "") return rows;

  // 行尾统一：宿主端偶尔会带回 \r（Windows 上的 no-index 对比），不清理会让
  // 文本带上不可见字符、复制出去也是脏的。
  const lines = patch.replace(/\r\n?/g, "\n").split("\n");
  // patch 以 \n 结尾时会多出一个空串，它不是 hunk 内容
  if (lines.length > 0 && lines[lines.length - 1] === "") lines.pop();

  let oldNo = 0;
  let newNo = 0;
  let inHunk = false;
  let combined = false;
  /** combined 段的前缀宽度（父数）：2 父 = 2 列 */
  let combinedPrefix = 2;

  for (const line of lines) {
    // ── 文件分节 ──
    if (line.startsWith("diff --git ") || line.startsWith("diff --combined ") || line.startsWith("diff --cc ")) {
      inHunk = false;
      combined = line.startsWith("diff --cc ") || line.startsWith("diff --combined ");
      rows.push({ kind: "file", text: line, combined });
      continue;
    }

    // ── hunk 头 ──
    if (line.startsWith("@@")) {
      const combinedHeader = parseCombinedHunkHeader(line);
      if (combinedHeader) {
        inHunk = true;
        combined = true;
        // `@@@ -1,4 -1,4 +1,5 @@@` → 父数 = 减号段个数
        const minusCount = (line.match(/-\d+(?:,\d+)?/g) ?? []).length;
        combinedPrefix = Math.max(1, minusCount);
        oldNo = combinedHeader.oldStart;
        newNo = combinedHeader.newStart;
        rows.push({
          kind: "hunk",
          text: line,
          combined: true,
          oldStart: combinedHeader.oldStart,
          newStart: combinedHeader.newStart,
        });
        continue;
      }
      const header = parseHunkHeader(line);
      if (header) {
        inHunk = true;
        combined = false;
        oldNo = header.oldStart;
        newNo = header.newStart;
        rows.push({
          kind: "hunk",
          text: line,
          combined: false,
          oldStart: header.oldStart,
          newStart: header.newStart,
        });
        continue;
      }
      // 形态异常的 hunk 头：当元信息显示，且退出 hunk（后续行不再错位推进）
      inHunk = false;
      rows.push({ kind: "meta", text: line });
      continue;
    }

    // ── hunk 外的一切：元信息（含 ---/+++/Binary/No newline）──
    if (!inHunk) {
      if (line === "") continue;
      rows.push({ kind: "meta", text: line });
      continue;
    }

    // ── hunk 内 ──
    if (line.startsWith("\\")) {
      // `\ No newline at end of file`：不推进游标
      rows.push({ kind: "meta", text: line });
      continue;
    }

    if (combined) {
      // combined 段：前缀每父一列，正文可能为空（空白行即上下文）
      const prefix = line.slice(0, combinedPrefix);
      const hasAdd = prefix.includes("+");
      const hasDel = prefix.includes("-");
      if (hasAdd) {
        rows.push({ kind: "add", text: line, oldNo: null, newNo: null, combined: true });
      } else if (hasDel) {
        rows.push({ kind: "del", text: line, oldNo: null, newNo: null, combined: true });
      } else {
        rows.push({ kind: "ctx", text: line, oldNo: null, newNo: null, combined: true });
      }
      continue;
    }

    // 空行在 hunk 内等价于空的上下文行（有些工具会剥掉行首空格）
    if (line === "") {
      rows.push({ kind: "ctx", text: " ", oldNo, newNo });
      oldNo += 1;
      newNo += 1;
      continue;
    }

    const head = line[0];
    if (head === "+") {
      rows.push({ kind: "add", text: line, oldNo: null, newNo });
      newNo += 1;
    } else if (head === "-") {
      rows.push({ kind: "del", text: line, oldNo, newNo: null });
      oldNo += 1;
    } else {
      // 上下文行（正常以空格开头；也兜住被裁掉前导空格的工具输出）
      rows.push({ kind: "ctx", text: head === " " ? line : " " + line, oldNo, newNo });
      oldNo += 1;
      newNo += 1;
    }
  }

  return rows;
}

/**
 * 行号列的显示文本：空侧留空，combined 段落显示 `—`。
 * 行号列在 DOM 上是 `aria-hidden`，屏幕阅读器不读它（行号无朗读价值）。
 */
export function lineNumberText(no: number | null, combined: boolean): string {
  if (combined) return "—";
  return no === null ? "" : String(no);
}

/** 该行属于增/删/上下文（用于决定是否跳过渲染，例如只显示改动附近） */
export function isContentRow(row: PatchRow): boolean {
  return row.kind === "add" || row.kind === "del" || row.kind === "ctx";
}

/** 增删统计（用于标题栏 "＋3 −2"）：combined 段无法归属到单一父，跳过 */
export function patchCounts(rows: PatchRow[]): { additions: number; deletions: number } {
  let additions = 0;
  let deletions = 0;
  for (const r of rows) {
    if (r.combined) continue;
    if (r.kind === "add") additions += 1;
    else if (r.kind === "del") deletions += 1;
  }
  return { additions, deletions };
}
