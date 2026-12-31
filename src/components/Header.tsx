import { t } from '../lib/core';
import type { Language } from '../types';

export function Header({ language }: { language: Language }) {
  const alternate = language === 'zh' ? 'en.html' : 'index.html';
  const otherLang = language === 'zh' ? 'en' : 'zh-CN';
  const otherLangShort = language === 'zh' ? 'EN' : '中文';
  return (
    <header className="site-header" data-tone="over">
      <a className="brand hl" href="#home" aria-label={t('home', language)}>{t('brand', language)}</a>
      <nav className="site-nav" aria-label={t('nav', language)}>
        <a href="#research">{t('research', language)}</a>
        <a href="#blog">{t('blog', language)}</a>
        <a href="#work">{t('work', language)}</a>
        <a href="#route">{t('route', language)}</a>
        <a href="#about">{t('about', language)}</a>
        <a href="#contact">{t('contactNav', language)}</a>
      </nav>
      <div className="header-tools">
        <button className="tool command-trigger" type="button" aria-label={t('quickOpen', language)} aria-keyshortcuts="Control+K Meta+K"><svg><use href="#i-search" /></svg><kbd>⌘K</kbd></button>
        <a className="tool language-toggle" href={alternate} lang={otherLang} hrefLang={otherLang} aria-label={t('langLabel', language)}>{otherLangShort}</a>
        <button className="tool theme-toggle" type="button" aria-label={t('themeDark', language)} data-label-dark={t('themeDark', language)} data-label-light={t('themeLight', language)}><svg className="when-light"><use href="#i-moon" /></svg><svg className="when-dark"><use href="#i-sun" /></svg></button>
        <button className="tool motion-toggle" type="button" aria-pressed="false" aria-label={t('pause', language)} data-label-pause={t('pause', language)} data-label-resume={t('resume', language)}><svg className="when-playing"><use href="#i-pause" /></svg><svg className="when-paused"><use href="#i-play" /></svg></button>
      </div>
    </header>
  );
}
