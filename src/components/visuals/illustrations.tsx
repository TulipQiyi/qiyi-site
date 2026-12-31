import type { CSSProperties } from 'react';
import demoJson from '../../data/demo-geometry.json';
import wordmarkJson from '../../data/wordmark.json';
import type { DemoGeometry, WordmarkData } from '../../types';

const demo = demoJson as unknown as DemoGeometry;
const wordmark = wordmarkJson as unknown as WordmarkData;

export function Wave110() {
  const { viewBox, d } = demo.wave110;
  const art = <svg viewBox={viewBox} preserveAspectRatio="none"><path d={d} /></svg>;
  return <>{art}<b className="dk-fill">{art}</b></>;
}

export function RaceWave() {
  const { viewBox } = demo.waveRace;
  const art = <svg viewBox={viewBox} preserveAspectRatio="none"><use href="#np-wave" /></svg>;
  return <>{art}<b className="dk-fill">{art}</b></>;
}

export function WaveDefs() {
  return <svg className="np-defs" width="0" height="0"><defs><path id="np-wave" d={demo.waveRace.d} /></defs></svg>;
}

export function Ticks() {
  const slope = wordmark.mark.slope;
  const phone: string[] = [], dac: string[] = [], links: string[] = [];
  for (let index = -24; index < 150; index += 1) {
    const x = index * 12, major = index % 10 === 0, tall = major ? 46 : 22;
    phone.push(`M${x} 60l${(tall * slope).toFixed(1)} -${tall}`);
    dac.push(`M${x} 120l-${(tall * slope).toFixed(1)} ${tall}`);
    if (major) links.push(`M${x} 60V120`);
  }
  return (
    <svg className="np-ruler" width="1500" height="180" viewBox="0 0 1500 180" aria-hidden="true">
      <path className="np-row np-phone" d={phone.join('')} />
      <g className="np-links"><path d={links.join('')} /></g>
      <g className="np-dac"><path className="np-row" d={dac.join('')} /></g>
    </svg>
  );
}

export function Field({ columns, rows, mapKey = 'np' }: { columns: number; rows: number; mapKey?: string }) {
  const lean = 9 * wordmark.mark.slope, wide = columns * 18, high = rows * 12;
  const layer = (name: string) => (
    <svg viewBox={`0 0 ${wide} ${high}`} preserveAspectRatio="none">
      <defs>
        <pattern id={`${mapKey}-${name}`} width="18" height="12" patternUnits="userSpaceOnUse">
          <path d={`M5 10.6l${lean.toFixed(1)} -9h5.4l-${lean.toFixed(1)} 9z`} />
        </pattern>
      </defs>
      <rect width={wide} height={high} style={{ fill: `url(#${mapKey}-${name})` }} />
    </svg>
  );
  return <>{layer('todo')}<span className={`${mapKey}-fill`}>{layer('done')}</span></>;
}

export type { CSSProperties };
