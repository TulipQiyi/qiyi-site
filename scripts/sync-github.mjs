// 从 GitHub 同步「近来 · 代码」到静态快照。
// 构建/开发前运行；Token 从 .env 读取，只在 Node 脚本里使用，不进入浏览器产物。
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT_PATH = path.join(ROOT, 'src/data/content.json');
const LIVE_PATH = path.join(ROOT, 'src/data/live.json');
const PUBLIC_LIVE_PATH = path.join(ROOT, 'public/live.json');
const API = 'https://api.github.com';
const AGENT = 'qiyi-site-github-sync/1.0';
const CHINA_OFFSET = 8 * 3600e3;
const WINDOW_DAYS = 120;
const LIMIT = 9;

async function loadEnv() {
  try {
    const text = await readFile(path.join(ROOT, '.env'), 'utf8');
    for (const line of text.split(/\r?\n/)) {
      const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
      if (!match) continue;
      let value = match[2];
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
      if (!(match[1] in process.env)) process.env[match[1]] = value;
    }
  } catch {
    // 没有 .env 也可以走匿名请求（只是限额更低）
  }
}

function chinaDay(stamp) {
  return new Date(Date.parse(stamp) + CHINA_OFFSET).toISOString().slice(0, 10);
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function releaseLabel(repo, tag) {
  return String(tag).replace(new RegExp('^' + escapeRegExp(repo) + '-'), '');
}

function pickReleases(repo, items, rules, since) {
  const pattern = new RegExp((rules && rules[repo]) || '^(?!ci-|nightly|latest$)');
  return items
    .filter((item) => !item.draft && !item.prerelease && item.published_at && pattern.test(item.tag_name))
    .map((item) => ({ tag: releaseLabel(repo, item.tag_name), at: item.published_at, url: item.html_url }))
    .filter((item) => item.at >= since)
    .sort((a, b) => b.at.localeCompare(a.at));
}

function composeLog(repos, releases, since) {
  const weight = { repo: 0, release: 1, push: 2 };
  const items = [];
  for (const [name, repo] of Object.entries(repos)) {
    const base = { repo: name, url: repo.url };
    if (repo.createdAt >= since) items.push({ ...base, type: 'repo', at: repo.createdAt });
    if (repo.pushedAt >= since) items.push({ ...base, type: 'push', at: repo.pushedAt });
    for (const release of releases[name] || []) {
      if (release.at >= since) items.push({ ...base, type: 'release', at: release.at, tag: release.tag, url: release.url });
    }
  }
  // 同一仓库同一天只留最重要的一条：新仓库 > 发布 > 推送；同样重要时留较新的。
  const best = new Map();
  for (const item of items.sort((a, b) => b.at.localeCompare(a.at))) {
    const key = item.repo + '|' + chinaDay(item.at);
    const current = best.get(key);
    if (!current || weight[item.type] < weight[current.type]) best.set(key, item);
  }
  const log = [];
  const seen = {};
  for (const item of [...best.values()].sort((a, b) => b.at.localeCompare(a.at))) {
    if ((seen[item.repo] || 0) >= 2) continue;
    seen[item.repo] = (seen[item.repo] || 0) + 1;
    log.push(item);
  }
  return log.slice(0, LIMIT);
}

async function main() {
  await loadEnv();
  const token = process.env.GITHUB_API_TOKEN || process.env.GITHUB_TOKEN || '';
  const content = JSON.parse(await readFile(CONTENT_PATH, 'utf8'));
  const previous = JSON.parse(await readFile(LIVE_PATH, 'utf8'));
  const config = content.live || {};
  const user = config.user;
  if (!user) throw new Error('content.live.user is missing');

  const headers = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': AGENT,
  };
  if (token) headers.Authorization = 'Bearer ' + token;

  async function github(pathname) {
    const response = await fetch(API + pathname, { headers, signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new Error('GitHub ' + pathname.split('?')[0] + ' -> HTTP ' + response.status);
    return response.json();
  }

  try {
    const now = new Date();
    const since = new Date(now.getTime() - WINDOW_DAYS * 86400e3).toISOString();
    const profile = await github('/users/' + encodeURIComponent(user));
    const raw = [];
    for (let page = 1; page <= 5; page++) {
      const batch = await github('/users/' + encodeURIComponent(user) + '/repos?per_page=100&type=owner&sort=pushed&page=' + page);
      raw.push(...batch);
      if (batch.length < 100) break;
    }
    const own = raw.filter((item) => !item.fork && !item.private);
    if (!own.length) throw new Error('no public repositories');
    const hidden = new Set(config.hide || []);
    const repos = {};
    for (const item of own) {
      if (hidden.has(item.name)) continue;
      repos[item.name] = {
        url: item.html_url,
        stars: item.stargazers_count,
        pushedAt: item.pushed_at,
        createdAt: item.created_at,
        archived: Boolean(item.archived),
      };
    }
    const track = new Set(config.track || []);
    const names = Object.entries(repos)
      .filter(([name, info]) => track.has(name) || info.pushedAt >= since)
      .map(([name]) => name);

    const releases = {};
    let cursor = 0;
    async function worker() {
      while (cursor < names.length) {
        const name = names[cursor++];
        try {
          const list = await github('/repos/' + encodeURIComponent(user) + '/' + encodeURIComponent(name) + '/releases?per_page=60');
          releases[name] = pickReleases(name, list, config.release || {}, since);
        } catch {
          releases[name] = [];
        }
      }
    }
    await Promise.all(Array.from({ length: Math.min(6, names.length || 1) }, worker));

    const log = composeLog(repos, releases, since);
    const shown = new Set([...(config.track || []), ...log.map((item) => item.repo)]);
    const stars = own.reduce((sum, item) => sum + (item.stargazers_count || 0), 0);
    const stamp = now.toISOString().replace(/\.\d{3}Z$/, 'Z');
    const next = {
      ...previous,
      syncedAt: stamp,
      times: { ...(previous.times || {}), github: stamp },
      github: {
        followers: profile.followers ?? 0,
        stars,
        repos: Object.fromEntries(Object.entries(repos).filter(([name]) => shown.has(name))),
        log,
      },
    };
    const json = JSON.stringify(next, null, 1) + '\n';
    await writeFile(LIVE_PATH, json, 'utf8');
    await writeFile(PUBLIC_LIVE_PATH, json, 'utf8');
    console.log('github: ' + log.length + ' events, ' + followersLine(profile) + ', ' + stars + ' stars' + (token ? '' : ' (no token)'));
  } catch (error) {
    console.warn('github sync failed, keeping previous snapshot: ' + error.message);
  }
}

function followersLine(profile) {
  return (profile.followers ?? 0) + ' followers';
}

await main();
