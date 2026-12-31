import { t } from '../../lib/core';
import type { Language } from '../../types';

export function MicBypassVisual({ language }: { language: Language }) {
  return (
    <div className="mb" data-mode="on" data-state-on={t('mbStateOn', language)} data-state-off={t('mbStateOff', language)} data-codec-on={t('mbCodecOn', language)} data-codec-off={t('mbCodecOff', language)} data-link-on="A2DP" data-link-off={`HFP · ${t('mbHeadsetMic', language)}`}>
      <div className="mb-head"><span className="mb-dot" aria-hidden="true"></span><span className="mb-label">{t('mbStateOn', language)}</span><span className="mb-codec"><b className="mb-profile">A2DP</b><span className="mb-codec-text">{t('mbCodecOn', language)}</span></span></div>
      <svg className="mb-map" viewBox="0 0 440 236" role="img" aria-label={t('mbChart', language)}>
        <path className="mb-wire mb-req" d="M72 118H119" />
        <path className="mb-wire mb-audio" d="M274 111H298C322 111 320 54 348 54" />
        <path className="mb-wire mb-mic" d="M348 182C320 182 322 125 298 125H274" />
        <g className="mb-streaks"></g>
        <text className="mb-call" x="10" y="160">startBluetoothSco()</text>
        <g className="mb-node mb-app" transform="translate(40 118)"><rect x="-32" y="-15" width="64" height="30" /><text y="4">{t('mbApp', language)}</text></g>
        <g className="mb-node mb-broker" transform="translate(210 118)"><rect x="-64" y="-15" width="128" height="30" /><text y="4">AudioDeviceBroker</text><text className="mb-sub" y="32">system_server</text></g>
        <g className="mb-verdict" transform="translate(210 82)"><rect x="-56" y="-12" width="112" height="22" /><text className="mb-verdict-on" y="3">device → null</text><text className="mb-verdict-off" y="3">route → SCO</text></g>
        <g className="mb-block" transform="translate(128 118)"><circle r="9" /><path d="M-3.5-3.5 3.5 3.5M3.5-3.5-3.5 3.5" /></g>
        <g className="mb-node mb-headset" transform="translate(388 54)"><rect x="-40" y="-15" width="80" height="30" /><text y="4">{t('mbHeadset', language)}</text><text className="mb-sub mb-link" y="32">A2DP</text></g>
        <g className="mb-node mb-phone" transform="translate(388 182)"><rect x="-40" y="-15" width="80" height="30" /><text y="4">{t('mbPhoneMic', language)}</text></g>
      </svg>
      <figure className="mb-spectrum" aria-label={t('mbSpectrum', language)}>
        <div className="mb-bars" aria-hidden="true">{Array.from({ length: 32 }, (_, index) => <i key={index}></i>)}<span className="mb-cut"></span></div>
        <figcaption className="mb-axis" aria-hidden="true"><span>0</span><span className="mb-axis-cut">8 kHz</span><span>20 kHz</span></figcaption>
      </figure>
      <div className="mb-foot"><p>{t('mbCaption', language)}</p><div className="mb-modes" role="group" aria-label={t('mbAria', language)}><button type="button" data-mode="on" aria-pressed="true">{t('mbOn', language)}</button><button type="button" data-mode="off" aria-pressed="false">{t('mbOff', language)}</button></div></div>
    </div>
  );
}
