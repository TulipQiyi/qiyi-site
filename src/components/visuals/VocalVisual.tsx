import demoJson from '../../data/demo-geometry.json';
import { t } from '../../lib/core';
import type { DemoGeometry, Language } from '../../types';

const demo = demoJson as unknown as DemoGeometry;

export function VocalVisual({ language }: { language: Language }) {
  return (
    <div className="vs" data-mode="mix">
      <div className="vs-wave" role="img" aria-label={t('vsWave', language)}>
        <svg className="vs-lane vs-voice" viewBox="0 0 640 120" preserveAspectRatio="none" aria-hidden="true"><path d={demo.laneVoice} /></svg>
        <svg className="vs-lane vs-back" viewBox="0 0 640 120" preserveAspectRatio="none" aria-hidden="true"><path d={demo.laneBack} /></svg>
        <span className="vs-name vs-name-voice" aria-hidden="true">{t('vsVoiceLabel', language)}</span>
        <span className="vs-name vs-name-back" aria-hidden="true">{t('vsBackLabel', language)}</span>
      </div>
      <div className="vs-modes" role="group" aria-label={t('vsAria', language)}>
        <button type="button" data-mode="mix" aria-pressed="true">{t('vsMix', language)}</button>
        <button type="button" data-mode="back" aria-pressed="false">{t('vsBack', language)}</button>
        <button type="button" data-mode="voice" aria-pressed="false">{t('vsVoice', language)}</button>
      </div>
      <p className="vs-caption">{t('vsCaption', language)}</p>
      <dl className="vs-speed">
        <div className="vs-npu"><dt>NPU</dt><dd><i></i><b className="hl">13.4×</b><small>0.21 J/s</small></dd></div>
        <div className="vs-cpu"><dt>{t('vsCpu', language)}</dt><dd><i></i><b className="hl">4.2×</b><small>0.51 J/s</small></dd></div>
      </dl>
    </div>
  );
}
