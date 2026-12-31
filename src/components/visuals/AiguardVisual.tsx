import { t } from '../../lib/core';
import type { Language } from '../../types';

export function AiguardVisual({ language }: { language: Language }) {
  return (
    <div className="ag" data-state="ok" data-ok={t('agOk', language)} data-tripped={t('agTripped', language)} data-recover={t('agRecover', language)}>
      <div className="ag-head"><span className="ag-dot" aria-hidden="true"></span><span className="ag-label" aria-live="polite">{t('agOk', language)}</span><span className="ag-count" aria-hidden="true"></span></div>
      <svg className="ag-map" viewBox="0 0 440 270" role="img" aria-label={t('agChart', language)}>
        <path className="ag-route" d="M68 140H165C178 140 174 95 186 95H264C290 95 320 70 354 70" />
        <path className="ag-wire ag-wire-a" d="M68 140H165C178 140 174 95 186 95H264" />
        <path className="ag-wire ag-tail" d="M264 95C290 95 320 70 354 70" />
        <path className="ag-wire ag-leak" d="M165 140C180 140 178 215 200 215H300" />
        <path className="ag-wire ag-dead" d="M312 215H354" />
        <g className="ag-packets"></g>
        <circle className="ag-ping" r="7" cx="264" cy="95" />
        <rect className="ag-wall" x="300" y="28" width="12" height="222" />
        <text className="ag-wall-label" x="306" y="18">pf / WFP</text>
        <g className="ag-block" transform="translate(306 215)"><circle r="11" /><path d="M-4-4 4 4M4-4-4 4" /></g>
        <g className="ag-node" transform="translate(40 140)"><rect x="-28" y="-15" width="56" height="30" /><text y="4">App</text></g>
        <g className="ag-node" transform="translate(130 140)"><rect x="-35" y="-15" width="70" height="30" /><text y="4">TUN</text><text className="ag-sub" y="32">198.18.0.2</text></g>
        <g className="ag-node ag-core" transform="translate(225 95)"><rect x="-39" y="-15" width="78" height="30" /><text y="4">mihomo</text></g>
        <g className="ag-node ag-egress" transform="translate(392 70)"><rect x="-38" y="-15" width="76" height="30" /><text y="4">egress</text><text className="ag-sub" y="32">{t('agEgress', language)}</text></g>
        <g className="ag-node ag-en0" transform="translate(392 215)"><rect x="-38" y="-15" width="76" height="30" /><text y="4">en0</text><text className="ag-sub" y="32">{t('agDirect', language)}</text></g>
      </svg>
      <div className="ag-foot"><p>{t('agCaption', language)}</p><button className="ag-trip" type="button">{t('agTrip', language)}</button></div>
    </div>
  );
}
