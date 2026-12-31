import { t } from '../../lib/core';
import type { Language } from '../../types';

const MIDDLE = 210, WIDE = 200, DEEP = 92, THICK = 18;

function ring(y: number, corners: [number, number][]): string {
  return 'M' + corners.map(([u, v]) => `${(MIDDLE + (u - v) * WIDE / 2).toFixed(1)} ${(y + (u + v) * DEEP / 2).toFixed(1)}`).join('L') + 'z';
}

function box(y: number, u0: number, v0: number, u1: number, v1: number): string {
  return ring(y, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
}

function Slabs() {
  const parts: React.ReactNode[] = [];
  for (const [index, y] of [[2, 440], [1, 272], [0, 104]] as [number, number][]) {
    let marks = '';
    if (index === 0) {
      marks = box(y, -.78, -.7, .02, .24) + box(y, -.78, -.7, .02, -.5) + box(y, .2, -.34, .8, .74) + box(y, .2, -.34, .8, -.14);
    } else if (index === 1) {
      marks = [.74, .56, .38].map(size => box(y, -size, -size, size, size)).join('');
    } else {
      for (const u of [-.82, -.39, .06, .49]) for (const v of [-.82, -.39, .06, .49]) marks += box(y, u, v, u + .32, v + .32);
    }
    const hole = index === 2 ? '' : box(y, -.13, -.13, .13, .13);
    parts.push(
      <g className="kn-slab" data-layer={index} key={index}>
        <path className="kn-left" d={`M${MIDDLE - WIDE} ${y}l${WIDE} ${DEEP}v${THICK}l-${WIDE} -${DEEP}z`} />
        <path className="kn-right" d={`M${MIDDLE + WIDE} ${y}l-${WIDE} ${DEEP}v${THICK}l${WIDE} -${DEEP}z`} />
        <path className="kn-top" d={box(y, -1, -1, 1, 1)} />
        <path className="kn-marks" d={marks} />
        {hole ? <path className="kn-hole" d={hole} /> : null}
      </g>,
    );
  }
  return (
    <svg className="kn-art" viewBox="0 0 420 562" aria-hidden="true">
      {parts}
      <path className="kn-beam" d={`M${MIDDLE} 104V440`} />
      <g className="kn-packet"><path d="M0 -13L15 -5L0 3L-15 -5z" /><path d="M-15 -5L0 3V20L-15 12z" /><path d="M15 -5L0 3V20L15 12z" /></g>
    </svg>
  );
}

export function KnhvVisual({ language }: { language: Language }) {
  return (
    <div className="kn" data-before={t('knhvBefore', language)} data-in={t('knhvIn', language)} data-exit={t('knhvExit', language)} data-handle={t('knhvHandle', language)} data-resume={t('knhvResume', language)}>
      <div className="kn-scene">
        <Slabs />
        <ol className="kn-layers">
          <li className="kn-layer"><span>{t('knhvGuest', language)}</span><code>cpuid  eax=1</code></li>
          <li className="kn-layer"><span>{t('knhvRoot', language)}</span><code>exit reason 10</code></li>
          <li className="kn-layer"><span>{t('knhvCpu', language)}</span><code>VMCS  ×  n cores</code></li>
        </ol>
      </div>
      <div className="kn-foot"><p className="kn-status">{t('knhvIn', language)}</p><button className="kn-run" type="button">{t('knhvRun', language)}</button></div>
      <p className="kn-caption">{t('knhvCaption', language)}</p>
    </div>
  );
}
