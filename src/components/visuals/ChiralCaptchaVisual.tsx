import type { CSSProperties } from 'react';
import { t } from '../../lib/core';
import type { Language } from '../../types';

const atoms: { id: number; chiral: boolean; left: string; top: string }[] = [
  { id: 1, chiral: false, left: '13.33%', top: '60.87%' },
  { id: 2, chiral: true, left: '31.67%', top: '46.96%' },
  { id: 3, chiral: true, left: '50%', top: '60.87%' },
  { id: 4, chiral: false, left: '68.33%', top: '46.96%' },
  { id: 5, chiral: false, left: '86.67%', top: '60.87%' },
  { id: 6, chiral: false, left: '50%', top: '83.91%' },
];

export function ChiralCaptchaVisual({ language }: { language: Language }) {
  return (
    <div className="cc" data-state="idle" data-pass={t('ccPass', language)} data-fail={t('ccFail', language)} data-prompt={t('ccPrompt', language)}>
      <div className="cc-card">
        <p className="cc-prompt">{t('ccPrompt', language)}</p>
        <div className="cc-stage">
          <svg className="cc-svg" viewBox="0 0 300 230" aria-hidden="true">
            <g className="cc-bonds"><path d="M40 140 95 108 150 140 205 108 260 140" /><path d="M95 108V58" /><path d="M150 140v53" /></g>
            <text className="cc-label" x="95" y="48">Br</text>
          </svg>
          {atoms.map(atom => (
            <button key={atom.id} type="button" className="cc-atom" data-atom={atom.id} data-chiral={atom.chiral ? '' : undefined} style={{ left: atom.left, top: atom.top } as CSSProperties} aria-pressed="false" aria-label={`${t('ccAtom', language)} C${atom.id}`}></button>
          ))}
          <span className="cc-cursor" aria-hidden="true"></span>
        </div>
        <div className="cc-foot"><span className="cc-name">{t('ccName', language)}</span><button type="button" className="cc-verify">{t('ccVerify', language)}</button></div>
      </div>
      <p className="cc-caption">{t('ccHint', language)}</p>
    </div>
  );
}
