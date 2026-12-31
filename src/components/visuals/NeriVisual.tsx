import type { CSSProperties } from 'react';
import { t } from '../../lib/core';
import type { Language } from '../../types';
import { Pairs } from '../common';
import { Field, RaceWave, Ticks, WaveDefs } from './illustrations';

export function NeriVisual({ language }: { language: Language }) {
  const shot = language;
  const more = (key: string) => <dl className="np-more"><Pairs items={t(`np.${key}.more`, language) as [string, string][]} /></dl>;
  return (
    <div className="np">
      <article className="np-home">
        <div className="np-phones" role="img" aria-label={t('np.home.aria', language)}>
          <img className="np-phone" src={`assets/phone-day-${shot}.webp`} width="380" height="846" alt="" loading="lazy" decoding="async" />
          <img className="np-phone" src={`assets/phone-cat-${shot}.webp`} width="380" height="846" alt="" loading="lazy" decoding="async" />
          <img className="np-phone" src={`assets/phone-star-${shot}.webp`} width="440" height="980" alt="" loading="lazy" decoding="async" />
        </div>
        <p className="np-name">{t('np.home.name', language)}</p>
        <h4 className="hl">{t('np.home.hard', language)}</h4>
        <dl className="np-spec">{((t('np.home.spec', language) as [string, string][]) || []).map(([big, text], index) => <div key={index}><dt className="hl">{big}</dt><dd>{text}</dd></div>)}</dl>
      </article>
      <article className="np-card np-ios">
        <div className="np-art np-fold" role="img" aria-label={t('np.ios.aria', language)}>
          <p className="duo-says hl"><span>{t('np.ios.closed', language)}</span><span className="on">{t('np.ios.open', language)}</span><span>{t('np.ios.half', language)}</span></p>
          <div className="duo">
            <div className="duo-book">
              <span className="duo-base"><img src={`assets/duo-open-${shot}.webp`} width="880" height="627" alt="" loading="lazy" decoding="async" /></span>
              <span className="duo-flap"><span className="duo-back"><img src={`assets/duo-open-${shot}.webp`} width="880" height="627" alt="" loading="lazy" decoding="async" /></span><img className="duo-front" src={`assets/duo-closed-${shot}.webp`} width="440" height="627" alt="" loading="lazy" decoding="async" /></span>
            </div>
            <img className="duo-half" src={`assets/duo-half-${shot}.webp`} width="555" height="600" alt="" loading="lazy" decoding="async" />
          </div>
        </div>
        <p className="np-name">{t('np.ios.name', language)}</p>
        <h4 className="hl">{t('np.ios.hard', language)}</h4>
        <p className="np-how">{t('np.ios.how', language)}</p>
        <p className="np-num"><strong className="hl">{t('np.ios.big', language)}</strong><span>{t('np.ios.unit', language)}</span></p>
        {more('ios')}
      </article>
      <article className="np-usb">
        <div className="np-clock" role="img" aria-label={t('np.usb.aria', language)} data-free={t('np.usb.free', language)} data-lock={t('np.usb.lock', language)}>
          <p className="np-side"><span>{t('np.usb.phone', language)}</span><span>{t('np.usb.dac', language)}</span></p>
          <Ticks />
          <p className="np-state"></p>
        </div>
        <p className="np-name">{t('np.usb.name', language)}</p>
        <h4 className="hl">{t('np.usb.hard', language)}</h4>
        <div className="np-two"><p>{t('np.usb.why', language)}</p><p className="np-how">{t('np.usb.how', language)}</p></div>
        {more('usb')}
      </article>
      <div className="np-rest">
        <article className="np-card">
          <div className="np-art np-race" aria-hidden="true" data-sec={t('np.vocal.sec', language)}>
            <WaveDefs />
            <p data-rate="1" style={{ '--off': '92.54%' } as CSSProperties}><span>{t('np.vocal.play', language)}</span><i><RaceWave /></i><b></b></p>
            <p data-rate="4.2" style={{ '--off': '68.66%' } as CSSProperties}><span>CPU</span><i><RaceWave /></i><b></b></p>
            <p data-rate="13.4"><span>NPU</span><i><RaceWave /></i><b></b></p>
          </div>
          <p className="np-name">{t('np.vocal.name', language)}</p>
          <h4 className="hl">{t('np.vocal.hard', language)}</h4>
          <p className="np-how">{t('np.vocal.how', language)}</p>
          <p className="np-num"><strong className="hl">{t('np.vocal.big', language)}</strong><span>{t('np.vocal.unit', language)}</span></p>
          {more('vocal')}
        </article>
        <article className="np-card">
          <div className="np-art np-merge" aria-hidden="true">
            <p><b>A</b><i>a1</i><i>a2</i><i className="new">a3</i></p>
            <p><b>B</b><i>a1</i><i className="gone">a2</i><i className="new">b1</i></p>
            <p><b>=</b><i>a1</i><i className="new">a3</i><i className="new">b1</i></p>
          </div>
          <p className="np-name">{t('np.sync.name', language)}</p>
          <h4 className="hl">{t('np.sync.hard', language)}</h4>
          <p className="np-how">{t('np.sync.how', language)}</p>
          <p className="np-num"><strong className="hl">{t('np.sync.big', language)}</strong><span>{t('np.sync.unit', language)}</span></p>
          {more('sync')}
        </article>
        <article className="np-card">
          <div className="np-art np-box" aria-hidden="true">
            <div className="np-cell"><b>{t('np.mods.script', language)}</b><span>{t('np.mods.a', language)}</span><span>{t('np.mods.b', language)}</span><span>{t('np.mods.c', language)}</span><s>Cookie</s></div>
            <p className="np-pipe"><i></i></p>
            <p className="np-host"><b>{t('np.mods.host', language)}</b><span>{t('np.mods.check', language)}</span></p>
            <p className="np-pipe np-out"><i></i></p>
            <div className="np-screen">
              <img src={`assets/mod-lantern-${shot}.webp`} width="560" height="1247" alt="" loading="lazy" decoding="async" />
              <img src={`assets/mod-stars-${shot}.webp`} width="560" height="1247" alt="" loading="lazy" decoding="async" />
              <img src={`assets/mod-aurora-${shot}.webp`} width="560" height="1247" alt="" loading="lazy" decoding="async" />
            </div>
          </div>
          <p className="np-name">{t('np.mods.name', language)}</p>
          <h4 className="hl">{t('np.mods.hard', language)}</h4>
          <p className="np-how">{t('np.mods.how', language)}</p>
          <p className="np-num"><strong className="hl">{t('np.mods.big', language)}</strong><span>{t('np.mods.unit', language)}</span></p>
          {more('mods')}
        </article>
        <article className="np-card">
          <div className="np-art np-move" aria-hidden="true">
            <div className="np-track"><Field columns={40} rows={25} mapKey="np" /><em>SIGKILL</em></div>
            <p className="np-count" data-text={t('np.saf.count', language)}></p>
          </div>
          <p className="np-name">{t('np.saf.name', language)}</p>
          <h4 className="hl">{t('np.saf.hard', language)}</h4>
          <p className="np-how">{t('np.saf.how', language)}</p>
          <p className="np-num"><strong className="hl">{t('np.saf.big', language)}</strong><span>{t('np.saf.unit', language)}</span></p>
          {more('saf')}
        </article>
      </div>
    </div>
  );
}
