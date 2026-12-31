import type { SiteApp } from './runtime';

/** Qiyi 站点为纯静态信息，不再从旧站的 GitHub / 博客快照做增量刷新。 */
export function initLive(_app: SiteApp): void {
  /* no-op */
}
