// 按仓库根串行的写操作队列（§3.4）
//
// 为什么需要：`git.commit` 与 `git.push`（P1）会并发改 index / ref，git 自身用
// `.git/index.lock` 兜底，结果是把「另一个 git 进程在跑」的原始错误直接抛给用户。
// 同根串行比让用户看 index.lock 更可预期。
//
// 只串行写与网络方法；只读方法（status/diff/log/branch/commitFiles/commitDiff）
// 不排队——它们用 GIT_OPTIONAL_LOCKS=0 跑，不会写 index。
//
// 队列条目永远 settle（错误不吞：调用方拿到的是原始 promise，队列尾部只记录
// 「已完成」，避免一个失败把后续请求全卡死）。
const tails = new Map<string, Promise<void>>();

export function withRepoLock<T>(root: string, fn: () => Promise<T>): Promise<T> {
  const prev = tails.get(root) ?? Promise.resolve();
  const start = prev.then(() => fn());
  const tail = start.then(
    () => undefined,
    () => undefined,
  );
  tails.set(root, tail);
  // 队列空时清掉条目，避免长跑进程里 Map 按仓库根无限增长
  void tail.then(() => {
    if (tails.get(root) === tail) tails.delete(root);
  });
  return start;
}

/** 测试用：当前排队中的仓库根数量 */
export function pendingLockCount(): number {
  return tails.size;
}
