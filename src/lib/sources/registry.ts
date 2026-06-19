import type { SourceAdapter } from "./types";
import { zhubajieAdapter } from "./zhubajie";
import { bossAdapter } from "./boss";
import { xianyuAdapter } from "./xianyu";

/**
 * 数据源注册表。
 * 新增渠道：实现一个 SourceAdapter，然后加入下面的数组即可。
 */
export const adapters: SourceAdapter[] = [
  zhubajieAdapter,
  bossAdapter,
  xianyuAdapter,
];

export function getAdapter(key: string): SourceAdapter | undefined {
  return adapters.find((a) => a.key === key);
}
