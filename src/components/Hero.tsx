import wordmarkJson from '../data/wordmark.json';
import { qi } from '../data/qiyi';
import { t } from '../lib/core';
import { plain } from '../lib/format';
import type { Language, WordmarkData, WordmarkLetter } from '../types';

const wordmark = wordmarkJson as unknown as WordmarkData;

const CS = `public static class Qiyi
{
    public static async Task Main()
    {
        var things = await BuildAsync();
        if (things is not null)
            await ShipAsync(things);
        await KeepOnlineAsync();
    }
}`;

function HexTexts({ letters, baseline }: { letters: WordmarkLetter[]; baseline: number }) {
  return <>{letters.map((letter, index) => <text key={index} x={Math.round(letter.center)} y={baseline - 340}>{letter.char.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0')}</text>)}</>;
}

function HeroArt() {
  const { wide, rows } = wordmark;
  return (
    <>
      <svg className="wm wm-wide" viewBox={wide.viewBox} role="img" aria-label="JUSTQIYI">
        <g id="wm-letters">{wide.letters.map((letter, index) => <path key={index} d={letter.d} />)}</g>
        <path className="wm-lines" id="wm-days" d={wide.lines.d} />
      </svg>
      <div className="wm-rows" aria-hidden="true">
        <svg className="wm" viewBox={rows.first.viewBox}>
          <g id="wm-top">{rows.first.letters.map((letter, index) => <path key={index} d={letter.d} />)}</g>
          <path className="wm-lines" id="wm-pairs" d={rows.first.lines.d} />
        </svg>
        <svg className="wm" viewBox={rows.second.viewBox}>
          <g id="wm-bottom">{rows.second.letters.map((letter, index) => <path key={index} d={letter.d} />)}</g>
        </svg>
      </div>
    </>
  );
}

function HeroXray() {
  const { wide, rows } = wordmark;
  return (
    <>
      <svg className="wm wm-wide" viewBox={wide.viewBox}>
        <use href="#wm-letters" /><use className="wm-days" href="#wm-days" />
        <HexTexts letters={wide.letters} baseline={wide.baseline} />
      </svg>
      <div className="wm-rows">
        <svg className="wm" viewBox={rows.first.viewBox}>
          <use href="#wm-top" /><use className="wm-days" href="#wm-pairs" />
          <HexTexts letters={rows.first.letters} baseline={rows.first.baseline} />
        </svg>
        <svg className="wm" viewBox={rows.second.viewBox}>
          <use href="#wm-bottom" />
          <HexTexts letters={rows.second.letters} baseline={rows.second.baseline} />
        </svg>
      </div>
    </>
  );
}

export function Hero({ language }: { language: Language }) {
  const items: [string, string, string][] = [
    ['github', 'numbersGithub', qi.github],
    ['bilibili', 'numbersBilibili', qi.bilibili],
    ['studio', 'numbersStudio', qi.studio],
  ];
  const statement = Array.from(new TextEncoder().encode(plain(t('heroStatement', language)))).map((byte) => byte.toString(16).padStart(2, '0')).join(' ');
  return (
    <section className="hero" id="home" data-tone="over" aria-labelledby="hero-title">
      <div className="hero-body">
        <div className="hero-copy">
          <div className="identity">
            <a href={qi.github} target="_blank" rel="noopener noreferrer" className="avatar" aria-label={t('profileLabel', language)}>
              <img className="avatar-backup" src={qi.avatar} width="44" height="44" alt="" />
              <img className="avatar-live" src={qi.avatar} width="44" height="44" alt={t('avatarAlt', language)} decoding="async" />
            </a>
            <p><strong>{t('heroAlias', language)}</strong><span>{t('heroRole', language)}</span></p>
          </div>
          <h1 id="hero-title" dangerouslySetInnerHTML={{ __html: t('heroStatement', language) }} />
          <p className="hero-desc">{t('heroDesc', language)}</p>
          <div className="hero-actions">
            <a className="button button-solid" href="#work">{t('explore', language)}<svg><use href="#i-down" /></svg></a>
            <a className="button" href="#contact">{t('contactCta', language)}</a>
          </div>
        </div>
        <div className="hero-side">
          <p className="hero-legend">
            <span>{t('legendCount', language)}</span>{language === 'en' ? ' ' : null}
            <span className="legend-day">{t('legendLine', language)}</span>
            <span className="legend-pair">{t('legendPair', language)}</span>
          </p>
          <p className="hero-numbers" id="social-stats" aria-label={t('statsTitle', language)}>
            {items.map(([key, text, url]) => (
              <a key={key} href={url} target="_blank" rel="noopener noreferrer" dangerouslySetInnerHTML={{ __html: t(text, language) }} />
            ))}
          </p>
          <p className="lens-hint" aria-hidden="true"><span className="hint-pointer">{t('lensHint', language)}</span><span className="hint-touch">{t('lensHintTouch', language)}</span></p>
        </div>
      </div>
      <div className="hero-art"><HeroArt /></div>
      <div className="lens" aria-hidden="true">
        <div className="lens-view">
          <div className="lens-inner hero-xray">
            <pre className="xray-dump"></pre>
            <div className="hero-art"><HeroXray /></div>
            <div className="xray-notes">
              <p className="xray-tag">github / TulipQiyi · 云术工作室 · 竹像素</p>
              <p className="xray-bytes">{statement}</p>
              <pre className="xray-asm">{CS}</pre>
            </div>
          </div>
        </div>
        <span className="lens-label"></span>
      </div>
    </section>
  );
}
