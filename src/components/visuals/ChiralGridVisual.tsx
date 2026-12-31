import { t } from '../../lib/core';
import type { Language } from '../../types';

export function ChiralGridVisual({ language }: { language: Language }) {
  return (
    <div className="cg" data-step="2">
      <svg className="cg-svg" viewBox="0 0 300 250" role="img" aria-label={t('cgAria', language)}>
        <g className="cg-grid"><path d="M50 0v250M100 0v250M150 0v250M200 0v250M250 0v250M0 50h300M0 100h300M0 150h300M0 200h300" /></g>
        <g className="cg-labels"><text x="25" y="246">A</text><text x="75" y="246">B</text><text x="125" y="246">C</text><text x="175" y="246">D</text><text x="225" y="246">E</text><text x="275" y="246">F</text><text x="4" y="29">1</text><text x="4" y="79">2</text><text x="4" y="129">3</text><text x="4" y="179">4</text></g>
        <rect className="cg-cell" data-cell="1" x="100" y="100" width="50" height="50" />
        <rect className="cg-cell" data-cell="2" x="150" y="150" width="50" height="50" />
        <line className="cg-scan" x1="0" y1="0" x2="0" y2="250" />
        <g className="cg-bonds"><path d="M65 160 120 128 175 160 230 128" /><path d="M120 128V74" /><path d="M175 160v50" /></g>
        <g className="cg-atoms"><text x="120" y="64">Br</text><text x="175" y="232">Cl</text></g>
        <circle className="cg-ring" data-cell="1" cx="120" cy="128" r="11" />
        <circle className="cg-ring" data-cell="2" cx="175" cy="160" r="11" />
      </svg>
      <div className="cg-readout">
        <p className="cg-name">{t('cgName', language)}</p>
        <p><span>{t('cgAnswer', language)}</span><strong className="cg-answer"><span data-cell="1">C3</span> <span data-cell="2">D4</span></strong></p>
        <code>.mol → grid</code>
      </div>
      <p className="cg-caption">{t('cgCaption', language)}</p>
    </div>
  );
}
