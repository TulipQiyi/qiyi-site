import type { CSSProperties, ReactNode } from 'react';
import { qi, qiyiStackGroups } from '../data/qiyi';
import { t } from '../lib/core';
import type { Language } from '../types';
import { Icon } from './Icon';

const STACK_TITLES_EN: Record<string, string> = {
  frontend: 'Front-end development',
  backend: 'Back end & APIs',
  server: 'Zhuxiangsu server',
  studio: 'ClouderyStudio',
  method: 'How I work',
  life: 'Life & things I like',
};

export function About({ language }: { language: Language }) {
  return (
    <section className="about section" id="about" data-tone="paper" aria-labelledby="about-title">
      <h2 id="about-title">{t('aboutTitle', language)}</h2>
      <div className="about-copy">
        <p className="about-lead hl" dangerouslySetInnerHTML={{ __html: t('aboutLead', language) }} />
        <p>{t('aboutP1', language)}</p>
        <p>{t('aboutP2', language)}</p>
        <p>{t('aboutP3', language)}</p>
        <p>{t('aboutP4', language)}</p>
      </div>
    </section>
  );
}

export function TechStack({ language }: { language: Language }) {
  const layers: ReactNode[] = [];
  let zone = 0;
  const total = qiyiStackGroups.length;
  const light = qiyiStackGroups.filter((group) => group.zone < 3).length;
  qiyiStackGroups.forEach((group, depth) => {
    let marker: ReactNode = null;
    if (group.zone !== zone) {
      zone = group.zone;
      marker = <span className="layer-zone">{t(`stackZone${zone}`, language)}</span>;
    }
    const deep = group.zone >= 3;
    const tone = deep ? Math.min(100, 84 + 4 * (depth - light)) : 52 * depth / Math.max(1, light - 1);
    const title = language === 'en' ? STACK_TITLES_EN[group.id] || group.title : group.title;
    const local = language === 'en' ? group.en : group.zh;
    layers.push(
      <details className={`layer${deep ? ' deep' : ''}`} style={{ '--tone': `${tone.toFixed(0)}%` } as CSSProperties} data-stack={group.id} key={group.id}>
        <summary>
          {marker}
          <span className="layer-no hl" aria-hidden="true">#{String(total - 1 - depth).padStart(2, '0')}</span>
          <span className="layer-title hl">{title}</span>
          <span className="layer-label">{group.tags.slice(0, 2).join(' · ')}<code aria-hidden="true">{group.call}()</code></span>
          <span className="layer-toggle" aria-hidden="true"></span>
        </summary>
        <div className="layer-body">
          <ul className="tag-list">{group.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
          <p>{local.body}</p>
          <p className="layer-note">{local.note}</p>
          <p className="layer-sources"><span>{t('stackSources', language)}</span>{group.sources.map((source) => <a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer">{source.label}<Icon name="up" /></a>)}</p>
        </div>
      </details>,
    );
  });
  return (
    <section className="stack section" id="tech-stack" data-tone="paper" aria-labelledby="stack-title">
      <div className="section-head"><h2 id="stack-title">{t('stackTitle', language)}</h2><p>{t('stackIntro', language)}</p></div>
      <div className="stack-layers">{layers}</div>
      <p className="stack-pointer"><code aria-hidden="true">sp →</code><button type="button" className="ret button"><code>ret</code><span>{t('retHint', language)}</span></button></p>
    </section>
  );
}

export function Contact({ language }: { language: Language }) {
  const en = language === 'en';
  const [mailName, mailHost] = qi.mail.split('@');
  return (
    <section className="contact section" id="contact" data-tone="paper" aria-labelledby="contact-title">
      <div className="section-head"><h2 id="contact-title">{t('contactTitle', language)}</h2><p>{t('contactIntro', language)}</p></div>
      <a className="contact-mail" href={`mailto:${qi.mail}`}><span className="contact-kicker">{t('contactEmail', language)}</span><span className="mail-address hl">{mailName}<wbr />@{mailHost}</span></a>
      <div className="contact-grid">
        <div className="contact-links">
          <a className="contact-row" href={qi.github} target="_blank" rel="noopener noreferrer"><span className="contact-kicker">{t('contactGithub', language)}</span><strong className="hl">@TulipQiyi</strong><svg><use href="#i-up" /></svg></a>
          <a className="contact-row" href={qi.bilibili} target="_blank" rel="noopener noreferrer"><span className="contact-kicker">{t('contactBilibili', language)}</span><strong className="hl">{en ? 'Qiyi' : '柒屹'}</strong><svg><use href="#i-up" /></svg></a>
          <a className="contact-row" href={qi.studio} target="_blank" rel="noopener noreferrer"><span className="contact-kicker">{t('contactStudio', language)}</span><strong className="hl">cldery.com</strong><svg><use href="#i-up" /></svg></a>
          <div className="contact-row"><span className="contact-kicker">{t('contactQQ', language)}</span><strong className="hl">2675256772</strong></div>
          <p className="contact-direct">{t('contactCopyNote', language)} {t('contactReply', language)}</p>
        </div>
        <aside className="brief" aria-labelledby="brief-title">
          <h3 id="brief-title">{en ? 'Front end & long-term care' : '长期维护与前端'}</h3>
          <p className="brief-offer hl">{en ? 'Ship it first. Then make it good.' : '先做完，再做好。'}</p>
          <p>{t('contactBoundary', language)}</p>
          <h4>{t('contactResources', language)}</h4>
          <p className="brief-links"><a href={qi.github} target="_blank" rel="noopener noreferrer">GitHub</a><a href={qi.studio} target="_blank" rel="noopener noreferrer">{en ? 'ClouderyStudio' : '云术工作室'}</a><a href={qi.bilibili} target="_blank" rel="noopener noreferrer">{en ? 'Bilibili' : 'B 站'}</a></p>
          <button id="copy-profile" className="button" type="button"><svg><use href="#i-copy" /></svg><span id="copy-label">{t('copy', language)}</span></button>
        </aside>
      </div>
    </section>
  );
}
