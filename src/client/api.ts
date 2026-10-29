// host API 薄封装：统一信封解析；所有失败统一成 ApiError（带 code，可分支）
//
// 超时纪律（2026-09-09 卡死修复）：此前 fetch 既无 timeout 也无 abort——
// host 侧 git 命令超时上限 30s（GIT_TIMEOUT_MS），大仓库 status/diff 挂到
// 数十秒是常态。多个挂死请求叠加 + 面板反复重挂载，请求永不 settle，Promise
// 链与闭包（含整个组件树引用）全部悬挂无法回收，是"越用越卡"的放大器。
// 现默认 20s 主动 abort，调用方亦可传 signal 自行取消（组件卸载即取消）。
//
// 错误模型（方案 v0.2 §3.2 / §4.8）：host 回来的信封失败一律抛 ApiError，
// 客户端按 `code` 分支，**禁止**按 HTTP status 或 message 文本判断。网络类方法
// 必须显式传 timeoutMs（host 网络档 120s，客户端给 130s）。
import type { Envelope } from "../shared/protocol";

/** 默认请求超时（略小于 host git 30s 上限，让客户端先给出可读错误） */
export const API_TIMEOUT_MS = 20_000;

/** 网络类方法（fetch/pull/push）的客户端超时：host 120s + 余量 */
export const NETWORK_TIMEOUT_MS = 130_000;

/** 客户端自造的 error.code（host 不会返回这些值） */
export const CLIENT_ERROR = {
  /** 本地超时（AbortController 到期） */
  Timeout: "client-timeout",
  /** 调用方主动取消（组件卸载 / 同类新请求顶掉旧请求） */
  Aborted: "client-abort",
  /** 响应不是合法信封（网关兜底页、非 JSON） */
  BadResponse: "client-bad-response",
  /** fetch 本身失败（本地服务未起、连接被拒） */
  Network: "client-network",
} as const;

export interface ApiErrorOptions {
  code: string;
  status?: number;
  /** 信封 error.data（冲突列表、可用远端等结构化补充） */
  data?: Record<string, unknown>;
  /** 发起时的 host 方法名，便于提示文案定位 */
  method?: string;
}

/** host 信封错误 / 传输错误的可读载体：code 是唯一分支依据 */
export class ApiError extends Error {
  code: string;
  status: number;
  data?: Record<string, unknown>;
  method?: string;

  constructor(message: string, opts: ApiErrorOptions) {
    super(message);
    this.name = "ApiError";
    this.code = opts.code;
    this.status = opts.status ?? 0;
    this.data = opts.data;
    this.method = opts.method;
  }
}

/** 类型守卫；传 code 时同时校验错误码（`isApiError(e, "git-conflict")`） */
export function isApiError(e: unknown, code?: string): e is ApiError {
  if (!(e instanceof ApiError)) return false;
  return code === undefined || e.code === code;
}

export interface ApiCallOptions {
  /** 外部取消信号（组件卸载 / 会话切换时中止在途请求） */
  signal?: AbortSignal;
  /** 覆盖默认超时；0 = 不超时 */
  timeoutMs?: number;
}

export async function apiCall<T = any>(
  method: string,
  payload?: unknown,
  opts?: ApiCallOptions,
): Promise<T> {
  const timeoutMs = opts?.timeoutMs ?? API_TIMEOUT_MS;
  const controller = new AbortController();
  const timer = timeoutMs > 0 ? setTimeout(() => controller.abort(), timeoutMs) : undefined;
  // 外部 signal 透传：任一取消源触发即中止
  const onOuterAbort = () => controller.abort();
  if (opts?.signal) {
    if (opts.signal.aborted) controller.abort();
    else opts.signal.addEventListener("abort", onOuterAbort, { once: true });
  }
  try {
    let res: Response;
    try {
      res = await fetch("/git-studio/api/" + method, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload ?? {}),
        signal: controller.signal,
      });
    } catch (e: any) {
      // 超时/取消统一成可读错误码（DOMException AbortError 直接抛会很晦涩）
      if (e?.name === "AbortError") {
        if (opts?.signal?.aborted) {
          throw new ApiError("请求已取消", {
            code: CLIENT_ERROR.Aborted,
            method,
          });
        }
        throw new ApiError("请求超时（" + Math.round(timeoutMs / 1000) + "s）：" + method, {
          code: CLIENT_ERROR.Timeout,
          data: { method, timeoutMs },
          method,
        });
      }
      throw new ApiError("无法连接本地 Git 服务：" + String(e?.message ?? e), {
        code: CLIENT_ERROR.Network,
        method,
      });
    }

    let body: Envelope<T> | null = null;
    try {
      body = (await res.json()) as Envelope<T>;
    } catch {
      /* 非 JSON 响应（静态兜底页 / 代理错误页） */
    }
    if (!body || typeof body !== "object" || !("ok" in body)) {
      throw new ApiError("Git 服务返回了无法识别的响应（HTTP " + res.status + "）", {
        code: CLIENT_ERROR.BadResponse,
        status: res.status,
        method,
      });
    }
    if (body.ok === false) {
      const err = body.error ?? ({} as any);
      throw new ApiError(err.message || err.code || "HTTP " + res.status, {
        code: err.code || CLIENT_ERROR.BadResponse,
        status: res.status,
        data: err.data,
        method,
      });
    }
    return body.value;
  } finally {
    if (timer) clearTimeout(timer);
    opts?.signal?.removeEventListener("abort", onOuterAbort);
  }
}

/** 结构化补充数据的读取（冲突列表 / 可用远端），非数组一律空表 */
export function errorList(e: unknown, key: string): string[] {
  if (!isApiError(e)) return [];
  const raw = e.data?.[key];
  if (!Array.isArray(raw)) return [];
  return raw.filter((v): v is string => typeof v === "string");
}

/**
 * 错误 → 用户可读文案（方案 §4.8 要求的分支全覆盖）。
 *
 * 纪律：只按 `code` 分支；host 的 stderr 原文（git-error）原样透出，不编造
 * 业务解释，也不把英文首字母大写之类的措辞当语义。
 */
export function describeApiError(e: unknown): string {
  if (isApiError(e)) {
    switch (e.code) {
      case CLIENT_ERROR.Aborted:
        return "请求已取消";
      case CLIENT_ERROR.Timeout:
        return "Git 操作超时，可能是仓库过大或网络较慢。可稍后重试。";
      case CLIENT_ERROR.Network:
        return e.message;
      case CLIENT_ERROR.BadResponse:
        return e.message;
      case "bad-request": {
        // host 的 git.stage 在拦下冲突路径时返回 bad-request + data.conflicts（§4.5），
        // 文案要把文件名带出来，否则用户只看到「存在冲突文件」却不知道是哪个。
        const conflicts = errorList(e, "conflicts");
        if (conflicts.length) {
          return (
            "这些文件仍在冲突中，需先解决并点「标记为已解决」再暂存：" +
            conflicts.slice(0, 5).join("、") +
            (conflicts.length > 5 ? " 等 " + conflicts.length + " 个" : "")
          );
        }
        return e.message || "请求参数不合法";
      }
      case "forbidden":
        return e.message || "没有权限访问该路径";
      case "not-found":
        return e.message || "找不到目标（提交或方法）";
      case "too-large":
        return "内容过大，已超过面板可处理上限";
      case "git-locked":
        return "另一个 git 操作正在进行（index.lock），请稍后重试";
      case "git-conflict": {
        const conflicts = errorList(e, "conflicts");
        const head = conflicts.length ? conflicts.slice(0, 5).join("、") : "";
        return (
          "存在未解决的冲突文件" +
          (conflicts.length ? "（" + conflicts.length + " 个）：" + head + (conflicts.length > 5 ? " 等" : "") : "") +
          "。请先解决冲突，再标记为已解决。"
        );
      }
      case "git-diverged": {
        const ahead = Number(e.data?.ahead ?? 0);
        const behind = Number(e.data?.behind ?? 0);
        return "本地与远端已分叉（领先 " + ahead + "、落后 " + behind + "），无法快进。请选择合并或变基。";
      }
      case "git-non-fast-forward":
        return "推送被拒绝：远端有本地没有的提交，请先拉取后再推送（本面板不支持 force push）。";
      case "git-no-upstream": {
        const remotes = errorList(e, "remotes");
        return remotes.length
          ? "该分支没有上游远端，请选择远端：" + remotes.join("、")
          : "该分支没有上游远端，请先添加远端或推送时指定远端。";
      }
      case "git-auth":
        return "需要一个可用的 git 凭据（HTTPS 凭据管理器或 ssh-agent），本面板不收集密码。";
      case "git-not-found":
        return "无法执行 git，请确认本机已安装 git 并在 PATH 中。";
      case "git-error":
        return e.message || "git 命令执行失败";
      case "internal":
        return "服务端内部错误（已记录日志），请重试";
      default:
        return e.message || "操作失败";
    }
  }
  return String((e as any)?.message ?? e ?? "操作失败");
}
