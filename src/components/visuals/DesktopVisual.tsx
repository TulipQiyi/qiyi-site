import type { CSSProperties } from 'react';
import { t } from '../../lib/core';
import type { Language } from '../../types';
import { Wave110 } from './illustrations';

export function DesktopVisual({ language }: { language: Language }) {
  const shot = language;
  return (
    <div className="dk" data-open={t('dkOpen', language)} data-free={t('dkFree', language)} data-back={t('dkBack', language)}>
      <button className="dk-stage index-gallery" type="button" aria-label={t('galleryOpen', language)}>
        <span className="dk-gone" aria-hidden="true">{t('dkGone', language)}</span>
        <img className="dk-home" src={`assets/desk-home-${shot}.webp`} width="1600" height="1000" alt={t('homeAlt', language)} loading="lazy" decoding="async" />
        <img className="dk-player" src={`assets/desk-karaoke-${shot}.webp`} width="1600" height="1000" alt={t('playingAlt', language)} loading="lazy" decoding="async" />
      </button>
      <div className="dk-lanes" role="img" aria-label={t('dkAria', language)}>
        <p className="dk-lane dk-ui"><span>{t('dkUi', language)}</span><i><b style={{ '--a': 0, '--b': .4 } as CSSProperties}></b><b style={{ '--a': .72, '--b': 1 } as CSSProperties}></b></i></p>
        <p className="dk-lane dk-core"><span>{t('dkCore', language)}</span><i><Wave110 /></i></p>
        <p className="dk-rule" aria-hidden="true"><i className="dk-head"></i></p>
      </div>
      <p className="dk-state">{t('dkBack', language)}</p>
      <p className="dk-caption">{t('dkCaption', language)}</p>
    </div>
  );
}
