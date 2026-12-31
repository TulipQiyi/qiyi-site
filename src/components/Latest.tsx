import liveJson from '../data/live.json';
import { qi, qiyiTimeline } from '../data/qiyi';
import { content, t } from '../lib/core';
import { fill, formatClock, formatDay } from '../lib/format';
import { postText } from '../lib/posts';
import type { Language, LiveData } from '../types';

const live = liveJson as unknown as LiveData;
const archiveUrl = `${content.live.blog.replace(/\/+$/, '')}/archive/`;

export function Latest({ language }: { language: Language }) {
  const lang = language;
  const posts = live.posts ?? [];
  const lead = posts[0];
  const rest = posts.slice(1, 5);
  const leadText = lead ? postText(lead, lang) : null;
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
          <ol className="worklog-list">
            {qiyiTimeline.map((item) => (
              <li key={item.y}>
                <a href="#route"><time dateTime={item.y}>{item.y}</time><strong>{qi.name} / {qi.latin}</strong><span>{lang === 'en' ? item.textEn : item.text}</span></a>
              </li>
            ))}
          </ol>
          <p className="more"><a className="text-link" href="#route">{t('logAll', language)}<svg><use href="#i-down" /></svg></a></p>
        </aside>
      </div>
    </section>
  );
}
