import { t } from '../../lib/core';
import type { Language } from '../../types';

interface Cell { f: string; n?: string; text: string; }

const cells: Cell[] = [
  { f: '1', text: '0a' }, { f: '1', n: '11', text: '13' }, { f: '2', text: '12' }, { f: '2', text: '06' }, { f: '2', text: '08' }, { f: '2', text: '90' }, { f: '2', text: '04' },
  { f: '2', text: '10' }, { f: '2', text: '8a' }, { f: '2', text: '01' }, { f: '3', text: '1a' }, { f: '3', n: '07', text: '09' }, { f: '4', text: '12' }, { f: '4', n: '05', text: '07' },
  { f: '5', text: '0a' }, { f: '5', n: '03', text: '05' }, { f: '6', text: 'a0' }, { f: '6', text: '01' }, { f: '6', n: '01', text: 'd5' }, { f: '6', n: '', text: 'f8' }, { f: '6', n: '', text: '02' },
];

export function OnoVisual({ language }: { language: Language }) {
  return (
    <div className="pb" data-step="4">
      <div className="pb-head">
        <ol className="pb-steps">{[1, 2, 3, 4, 5].map(i => <li key={i}>{t(`pbS${i}`, language)}</li>)}</ol>
        <button className="pb-run" type="button">{t('pbRun', language)}</button>
      </div>
      <p className="pb-bytes" role="img" aria-label={t('pbAria', language)}>
        {cells.map((cell, index) => <span key={index} data-f={cell.f} data-new={cell.n}>{cell.text}</span>)}
      </p>
      <div className="pb-nest">
        <div className="pb-box" data-f="1">
          <p><code>1</code><b>{t('pbMsg', language)}</b><span className="pb-len">{t('pbLen', language)} 19<em> → 17</em></span></p>
          <div className="pb-in">
            <div className="pb-box pb-kind" data-f="2"><p><code>2</code><b>{t('pbKind', language)}</b><span>{t('pbKindIs', language)}</span></p></div>
            <div className="pb-box" data-f="3">
              <p><code>3</code><b>{t('pbBody', language)}</b><span className="pb-len">{t('pbLen', language)} 9<em> → 7</em></span></p>
              <div className="pb-in">
                <div className="pb-box" data-f="4">
                  <p><code>2</code><b>{t('pbOp', language)}</b><span className="pb-len">{t('pbLen', language)} 7<em> → 5</em></span></p>
                  <div className="pb-in">
                    <div className="pb-box" data-f="5">
                      <p><code>1</code><b>{t('pbInfo', language)}</b><span className="pb-len">{t('pbLen', language)} 5<em> → 3</em></span></p>
                      <div className="pb-in">
                        <div className="pb-box pb-seq" data-f="6">
                          <p><code>20</code><b>{t('pbSeq', language)}</b></p>
                          <p className="pb-value hl"><s>48213</s><em><i>→</i> 1</em></p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <p className="pb-caption">{t('pbCaption', language)}</p>
    </div>
  );
}
