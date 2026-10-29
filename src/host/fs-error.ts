/**
 * fs/git 域业务错误类。
 *
 * 背景：Git 面板保留、fs 域整体删除后，`git-run.ts` / `git-api.ts` 仍需要它作为
 * 「业务错误 → HTTP status + 信封 code」的统一载体（`host/index.ts` 的
 * `wireErrorOf` 按 instanceof 分派）。
 *
 * v0.2 起携带可选的 `data`：冲突文件列表、可用远端列表、ahead/behind 等结构化
 * 补充信息（信封 `error.data`，向后兼容——无补充信息时不写该字段）。
 */
import { ErrorCode, statusOfErrorCode } from "../shared/protocol";
import type { ErrorData } from "../shared/protocol";

/** 业务错误：携带信封 code、HTTP status 与可选结构化 data，分发层直接透传 */
export class FsError extends Error {
  constructor(
    message: string,
    public readonly wireCode: string = ErrorCode.FsError,
    /** 省略时按错误码表推导；显式传入覆盖（历史调用点依赖 400 默认值） */
    public readonly status?: number,
    public readonly data?: ErrorData,
  ) {
    super(message);
    this.name = "FsError";
  }

  /** 实际 HTTP status：显式值优先，否则按错误码表 */
  get httpStatus(): number {
    return this.status ?? statusOfErrorCode(this.wireCode);
  }

  /** 追加/替换 data 后返回新错误（保留原始 message 与 code） */
  withData(data: ErrorData): FsError {
    return new FsError(this.message, this.wireCode, this.status, { ...this.data, ...data });
  }
}
