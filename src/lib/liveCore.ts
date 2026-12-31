export interface FeedPost { url: string; title: string; subtitle: string; date: string; }
export interface FeedRead { posts: FeedPost[]; done: boolean; }
export interface RepoItem {
  name: string; fork: boolean; private: boolean; html_url: string; stargazers_count: number;
  created_at: string; pushed_at: string; [key: string]: unknown;
}
export interface ReleaseEvent {
  type: string; created_at: string; repo: { name: string };
  payload?: { action?: string; release?: { tag_name: string; draft: boolean; prerelease: boolean; published_at?: string; created_at?: string; html_url: string } };
}
export interface FreshLog { repo: string; type: 'repo' | 'release' | 'push'; at: string; url: string; tag?: string; }

const LIMIT = 9;
const weight: Record<string, number> = { repo: 0, release: 1, push: 2 };
export const day = (stamp: string): string => new Date(Date.parse(stamp) + 8 * 3600e3).toISOString().slice(0, 10);
export const utc = (stamp: string): string => new Date(stamp).toISOString().replace(/\.\d+Z$/, 'Z');

export function decode(text: string): string {
  return text.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'").replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code))).replace(/&amp;/g, '&').trim();
}

export function splitTitle(title: string): [string, string] {
  const at = title.indexOf('：');
  return at > 4 && at < title.length - 1 ? [title.slice(0, at), title.slice(at + 1)] : [title, ''];
}

export function readFeed(text: string, { home, known }: { home: string; known: string[] }): FeedRead {
  const posts: FeedPost[] = [];
  const parts = text.split('<entry>').slice(1);
  for (const part of parts) {
    const link = /<link\b[^>]*\bhref="([^"]+)"/.exec(part);
    if (!link) return { posts, done: false };
    const url = decode(link[1]);
    if (known.includes(url)) return { posts, done: true };
    const title = /<title[^>]*>([\s\S]*?)<\/title>/.exec(part);
    const published = /<published>([^<]+)<\/published>/.exec(part);
    if (!title || !published) return { posts, done: false };
    if (!url.startsWith(home) || !Date.parse(published[1])) continue;
    const [head, tail] = splitTitle(decode(title[1]));
    posts.push({ url, title: head, subtitle: tail, date: day(published[1]) });
  }
  return { posts, done: text.includes('</feed>') };
}

export function readRepos(items: RepoItem[], { hide }: { hide: string[] }): { stars: number; full: boolean; each: Record<string, number>; log: FreshLog[] } {
  const own = items.filter(item => !item.fork && !item.private);
  const log: FreshLog[] = [];
  own.filter(item => !hide.includes(item.name)).forEach(item => {
    const base = { repo: item.name, url: item.html_url };
    log.push({ ...base, type: 'repo', at: item.created_at }, { ...base, type: 'push', at: item.pushed_at });
  });
  return {
    stars: own.reduce((sum, item) => sum + item.stargazers_count, 0),
    full: items.length < 100,
    each: Object.fromEntries(own.map(item => [item.name, item.stargazers_count])),
    log,
  };
}

export function readReleases(events: ReleaseEvent[], { user, hide, release }: { user: string; hide: string[]; release: Record<string, string> }): FreshLog[] {
  const out: FreshLog[] = [];
  for (const event of events) {
    if (!(event.type === 'ReleaseEvent' && event.payload && event.payload.action === 'published')) continue;
    const [owner, repo] = event.repo.name.split('/');
    const item = event.payload!.release!;
    const rule = release[repo] ? new RegExp(release[repo]) : /^(?!ci-|nightly|latest$)/;
    if (owner !== user || hide.includes(repo) || item.draft || item.prerelease || !rule.test(item.tag_name)) continue;
    const prefix = [repo, 'NeriPlayer'].find(name => item.tag_name.startsWith(`${name}-`));
    out.push({ repo, type: 'release', at: utc(item.published_at || event.created_at), url: item.html_url, tag: prefix ? item.tag_name.slice(prefix.length + 1) : item.tag_name });
  }
  return out;
}

export function mergeLog(current: FreshLog[], fresh: FreshLog[], since: string): FreshLog[] {
  const best = new Map<string, FreshLog>();
  [...current, ...fresh.filter(item => item.at > since)].sort((a, b) => b.at.localeCompare(a.at)).forEach(item => {
    const key = `${item.repo} ${day(item.at)}`, kept = best.get(key);
    if (!kept || weight[item.type] < weight[kept.type]) best.set(key, item);
  });
  const seen: Record<string, number> = {};
  return [...best.values()].sort((a, b) => b.at.localeCompare(a.at)).filter(item => (seen[item.repo] = (seen[item.repo] || 0) + 1) <= 2).slice(0, LIMIT);
}

export const safe = (url: string): boolean => /^https:\/\/(github\.com|blog\.kano\.kim)\//.test(url);

export const liveCore = { day, readFeed, readRepos, readReleases, mergeLog, splitTitle, safe };
