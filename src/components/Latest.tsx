import liveJson from '../data/live.json';
import { qi } from '../data/qiyi';
import { content, t } from '../lib/core';
import { fill, formatClock, formatDay } from '../lib/format';
import { postText } from '../lib/posts';
import type { Language, LiveData, LogEntry } from '../types';

const live = liveJson as unknown as LiveData;
const archiveUrl = `${content.live.blog.replace(/\/+$/, '')}/archive/`;

function logText(item: LogEntry, language: Language): string {
  if (item.type === 'release') return fill(t('logRelease', language), { tag: item.tag ?? '' });
  return t(item.type === 'repo' ? 'logRepo' : 'logPush', language);
}

export function Latest({ language }: { language: Language }) {
  const lang = language;
  const posts = live.posts ?? [];
  const lead = posts[0];
  const rest = posts.slice(1, 5);
  const leadText = lead ? postText(lead, lang) : null;
  const codeLog = live.github?.log ?? [];
  const updatedAt = `${formatDay(live.syncedAt, lang)} ${formatClock(live.syncedAt)}`;
  return (
    <section className="latest section" id="blog" data-tone="paper" aria-labelledby="blog-title">
      <div className="latest-head">
        <h2 id="blog-title">{t('blogTitle', language)}</h2>
        <p className="updated" data-live="updated"><time dateTime={live.syncedAt}>{fill(t('updatedAt', language), { time: updatedAt })}</time></p>
      </div>
      <div className="latest-grid">
        <div className="latest-posts">
          {lead && leadText ? (
            <>
              <article className="post lead" data-post={lead.url}>
                <p className="post-meta">
                  <time dateTime={lead.date}>{formatDay(lead.date, lang, true)}</time>
                  <span>{fill(t('postMinutes', language), { n: lead.minutes })}</span>
                </p>
                <h3><a href={lead.url} target="_blank" rel="noopener noreferrer" lang={leadText.foreign ? 'zh-CN' : undefined}>{leadText.title}</a></h3>
                {leadText.subtitle ? <p className="post-sub" lang={leadText.foreign ? 'zh-CN' : undefined}>{leadText.subtitle}</p> : null}
                {leadText.summary ? <p className="post-summary" lang={leadText.foreign ? 'zh-CN' : undefined}>{leadText.summary}</p> : null}
              </article>
              {rest.length > 0 ? (
                <ol className="post-list">
                  {rest.map((post) => {
                    const text = postText(post, language);
                    return (
                      <li className="post" data-post={post.url} key={post.url}>
                        <p className="post-meta">
                          <time dateTime={post.date}>{formatDay(post.date, lang)}</time>
                          <span>{fill(t('postMinutes', language), { n: post.minutes })}</span>
                        </p>
                        <h3><a href={post.url} target="_blank" rel="noopener noreferrer" lang={text.foreign ? 'zh-CN' : undefined}>{text.title}</a></h3>
                        {text.subtitle ? <p className="post-sub" lang={text.foreign ? 'zh-CN' : undefined}>{text.subtitle}</p> : null}
                      </li>
                    );
                  })}
                </ol>
              ) : null}
            </>
          ) : (
            <p className="post-summary">{lang === 'en' ? 'No posts yet.' : '还没有文章。'}</p>
          )}
          <p className="more"><a className="text-link" href={archiveUrl} target="_blank" rel="noopener noreferrer">{t('blogAll', language)}<svg><use href="#i-up" /></svg></a></p>
        </div>
        <aside className="worklog" aria-labelledby="worklog-title">
          <h3 id="worklog-title">{t('logTitle', language)}</h3>
          {codeLog.length > 0 ? (
            <ol className="worklog-list">
              {codeLog.map((item, index) => (
                <li key={`${item.repo}-${item.type}-${item.at}-${index}`}>
                  <a href={item.url} target="_blank" rel="noopener noreferrer">
                    <time dateTime={item.at}>{formatDay(item.at, lang)}</time>
                    <strong>{item.repo}</strong>
                    <span>{logText(item, language)}</span>
                  </a>
                </li>
              ))}
            </ol>
          ) : (
            <p className="post-summary">{lang === 'en' ? 'No public GitHub activity in the last 120 days.' : '最近 120 天没有公开的 GitHub 动态。'}</p>
          )}
          <p className="more"><a className="text-link" href={qi.github} target="_blank" rel="noopener noreferrer">{t('logAll', language)}<svg><use href="#i-up" /></svg></a></p>
        </aside>
      </div>
    </section>
  );
}
