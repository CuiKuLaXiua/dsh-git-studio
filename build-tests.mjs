// 测试构建：把 src/ 的 TS 编译到 lib-test/（node --test 直接跑）。
//
// 为什么单独一份产物而不是用 tsx/ts-node：
//   - 零新增依赖（只有 devDependency esbuild，与 build.mjs 共用）
//   - 纯函数单测直接 import 编译产物，测的就是打包进去的那份代码
//   - 集成测试要 spawn 真 git，所以 host 半必须能作为普通 ESM 被 node 加载
import { build } from "esbuild";
import { mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, "lib-test");

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

// 每个入口单独打一份，测试按文件 import（bundle: false 会保留相对路径，
// 但 TS 扩展名解析需要 esbuild 处理，故统一 bundle 成单文件、保留 ESM）。
const entries = {
  "git-parse": "src/shared/git-parse.ts",
  protocol: "src/shared/protocol.ts",
  "git-run": "src/host/git-run.ts",
  "git-api": "src/host/git-api.ts",
  "git-queue": "src/host/git-queue.ts",
  "fs-error": "src/host/fs-error.ts",
  "session-cwd": "src/host/session-cwd.ts",
};

for (const [name, entry] of Object.entries(entries)) {
  await build({
    entryPoints: [join(here, entry)],
    outfile: join(outDir, name + ".js"),
    bundle: true,
    format: "esm",
    platform: "node",
    target: "node20",
    sourcemap: false,
    legalComments: "none",
    logLevel: "warning",
    // 测试要能独立 import 各模块，不把 node: 内置模块打进去
    external: ["node:*"],
  });
}

console.log("build-tests -> lib-test/ OK (" + Object.keys(entries).length + " modules)");
