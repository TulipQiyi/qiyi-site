import { t } from '../lib/core';
import type { Language } from '../types';
import { Icon } from './Icon';

export function Dialogs({ language }: { language: Language }) {
  return (
    <>
      <dialog id="project-dialog" aria-labelledby="detail-title">
        <div className="dialog-bar"><span>{t('projectRead', language)}</span><button type="button" className="tool dialog-close" aria-label={t('detailClose', language)}><Icon name="close" /></button></div>
        <div id="project-dialog-content" className="dialog-body"></div>
      </dialog>
      <dialog id="gallery-dialog" aria-labelledby="gallery-title">
        <div className="dialog-bar"><h2 id="gallery-title">{language === 'en' ? 'Qiyi · Project screenshots' : '柒屹 Qiyi · 项目截图'}</h2><button type="button" className="tool gallery-close" aria-label={t('galleryClose', language)}><Icon name="close" /></button></div>
        <div className="gallery-tabs seg" role="group" aria-label={t('galleryOpen', language)}>
          <button type="button" aria-pressed="true">{t('galleryHome', language)}</button>
          <button type="button" aria-pressed="false">{t('galleryPlaying', language)}</button>
          <button type="button" aria-pressed="false">{t('gallerySound', language)}</button>
        </div>
        <div className="gallery-frame" tabIndex={0}>
          <img src="assets/qiyi-work-psychology.jpg" loading="lazy" decoding="async" width="1800" height="1000" alt={t('homeAlt', language)} />
          <img src="assets/qiyi-work-xinguang.jpg" loading="lazy" decoding="async" width="1800" height="1000" alt={t('playingAlt', language)} />
          <img src="assets/qiyi-work-auth.jpg" loading="lazy" decoding="async" width="1800" height="1000" alt={t('soundAlt', language)} />
        </div>
      </dialog>
      <dialog id="command-dialog" aria-labelledby="command-title">
        <h2 id="command-title" className="sr-only">{t('quick', language)}</h2>
        <div className="command-input-row"><svg><use href="#i-search" /></svg><input id="command-input" autoComplete="off" type="search" placeholder={t('cmdPlaceholder', language)} aria-label={t('cmdAria', language)} role="combobox" aria-expanded="true" aria-controls="command-results" /><button type="button" className="command-close" aria-label={t('cmdClose', language)}><kbd>Esc</kbd></button></div>
        <div id="command-results" role="listbox" aria-label={t('quick', language)}></div>
        <div className="command-footer">{t('cmdKeys', language)}</div>
      </dialog>
    </>
  );
}
