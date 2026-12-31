// 从博客 RSS 同步“近来”文章到静态快照。
// 构建前运行；网络失败时保留上一份快照，不阻塞构建。
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT_PATH = path.join(ROOT, 'src/data/content.json');
const LIVE_PATH = path.join(ROOT, 'src/data/live.json');
const PUBLIC_LIVE_PATH = path.join(ROOT, 'public/live.json');
const AGENT = 'Mozilla/5.0 (compatible; qiyi-site-feed-sync/1.0)';
const LEGACY_HOST = 'qiyi.cldery.com';
const CHINA_OFFSET = 8 * 3600e3;

function decodeXml(value) {
  return String(value)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&');
}

function plainText(value) {
  let text = decodeXml(String(value));
  text = text.replace(/<pre\b[\s\S]*?<\/pre>/gi, ' ').replace(/<[^>]+>/g, ' ');
  return decodeXml(text).replace(/\s+/g, ' ').trim();
}

function field(block, name) {
  const match = block.match(new RegExp('<' + name + '(?:\\s[^>]*)?>([\\s\\S]*?)<\\/' + name + '>', 'i'));
  return match ? decodeXml(match[1]).trim() : '';
}

function splitTitle(title) {
  const at = title.indexOf('：');
  return at > 4 && at < title.length - 1 ? [title.slice(0, at), title.slice(at + 1)] : [title, ''];
}

function readingMinutes(text) {
  const cjk = (text.match(/[\u3400-\u9fff]/g) || []).length;
  const words = (text.match(/[A-Za-z0-9]+/g) || []).length;
  return Math.max(1, Math.round((cjk + words) / 400));
}

function chinaDate(date) {
  return new Date(date.getTime() + CHINA_OFFSET).toISOString().slice(0, 10);
}

function normalizeUrl(raw, blog) {
  const url = new URL(raw, blog);
  if (url.hostname === LEGACY_HOST) {
    const base = new URL(blog);
    return new URL(url.pathname + url.search + url.hash, base.origin).href;
  }
  return url.href;
}

function parseFeed(xml, blog) {
  const rawItems = xml.match(/<item\b[^>]*>[\s\S]*?<\/item>/gi) || [];
  const posts = [];
  for (const raw of rawItems) {
    const block = raw.replace(/^<item\b[^>]*>/i, '').replace(/<\/item>\s*$/i, '');
    const link = field(block, 'link') || field(block, 'guid');
    const published = field(block, 'pubDate') || field(block, 'published') || field(block, 'updated');
    if (!link || !published) continue;
    const date = new Date(published);
    if (Number.isNaN(date.getTime())) continue;
    const rawTitle = field(block, 'title');
    const [title, subtitle] = splitTitle(rawTitle);
    const summary = plainText(field(block, 'description'));
    const body = plainText(field(block, 'content:encoded') || summary);
    const tags = Array.from(block.matchAll(/<category(?:\s[^>]*)?>([\s\S]*?)<\/category>/gi))
      .map((match) => decodeXml(match[1]).trim())
      .filter(Boolean);
    posts.push({
      url: normalizeUrl(link, blog),
      title,
      subtitle,
      summary,
      date: chinaDate(date),
      at: date.toISOString().replace(/\.\d{3}Z$/, 'Z'),
      tags,
      minutes: readingMinutes(body),
    });
  }
  if (!posts.length) throw new Error('feed has no posts');
  return posts.sort((a, b) => b.at.localeCompare(a.at));
}

async function fetchText(url) {
  const response = await fetch(url, {
    headers: { 'User-Agent': AGENT, Accept: 'application/rss+xml, application/xml;q=0.9, */*;q=0.8' },
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error('HTTP ' + response.status);
  return response.text();
}

async function main() {
  const content = JSON.parse(await readFile(CONTENT_PATH, 'utf8'));
  const previous = JSON.parse(await readFile(LIVE_PATH, 'utf8'));
  const feed = content.live?.feed;
  const blog = content.live?.blog;
  if (!feed || !blog) throw new Error('content.live.feed / content.live.blog is missing');
  try {
    const posts = parseFeed(await fetchText(feed), blog);
    const now = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
    const next = { ...previous, syncedAt: now, times: { ...(previous.times || {}), posts: now }, posts };
    const json = JSON.stringify(next, null, 1) + '\n';
    await writeFile(LIVE_PATH, json, 'utf8');
    await writeFile(PUBLIC_LIVE_PATH, json, 'utf8');
    console.log('feed: ' + posts.length + ' posts, latest "' + posts[0].title + '" (' + posts[0].date + ')');
  } catch (error) {
    console.warn('feed sync failed, keeping previous snapshot: ' + error.message);
  }
}

await main();
