import demoJson from '../../data/demo-geometry.json';
import { t } from '../../lib/core';
import type { DemoGeometry, Language } from '../../types';

const demo = demoJson as unknown as DemoGeometry;
const columns = 8;
const found: ([number, number] | null)[][] = [
  [[0, 1], [2, 0], [3, 2], [4, 1], [6, 0], [7, 2]],
  [[1, 0], [2, 2], [4, 0], [5, 1], null, [6, 2]],
];

function fmt(place: [number, number] | null): string {
  return place ? `${((place[0] + .5) / columns * 100).toFixed(2)},${((place[1] + 1) / 4 * 100 + 3).toFixed(2)}` : '';
}

function Layers({ language }: { language: Language }) {
  const cellNodes: React.ReactNode[] = [];
  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const index = row * columns + column;
      const names = demo.names[index];
      const a = found[0].findIndex(place => place !== null && place[0] === column && place[1] === row);
      const b = found[1].findIndex(place => place !== null && place[0] === column && place[1] === row);
      cellNodes.push(<span key={index} data-a={a >= 0 ? a : undefined} data-b={b >= 0 ? b : undefined} data-old={names[0]}>{names[1]}</span>);
    }
  }
  const wires = Array.from({ length: 6 }, (_, index) => {
    const endA = fmt(found[0][index]);
    let endB = fmt(found[1][index]);
    const start = ((index + .5) / 6 * 100).toFixed(2);
    const miss = !endB;
    endB = endB || `${(Number(start) + 1.5).toFixed(2)},21`;
    const d = `M${start} 0L${endB.replace(',', ' ')}`;
    return <path key={index} data-miss={miss ? '' : undefined} data-k={index} data-x={start} data-a={endA} data-b={endB} d={d} />;
  });
  return (
    <>
      <b className="wk-label hl">{t('wkL1', language)}</b>
      <ul className="wk-items">{((t('wkItems', language) as string[]) || []).map((text, index) => <li key={index} data-k={index}><span>{text}</span><i></i></li>)}</ul>
      <b className="wk-label hl">{t('wkL2', language)}</b>
      <ul className="wk-jobs">{((t('wkJobs', language) as [string, string][]) || []).map(([title, text], index) => <li key={index}><b className="hl">{title}</b><small>{text}</small></li>)}</ul>
      <b className="wk-label hl">{t('wkL3', language)}</b>
      <div className="wk-host">{cellNodes}<svg viewBox="0 0 100 100" preserveAspectRatio="none">{wires}</svg></div>
    </>
  );
}

export function WekitVisual({ language }: { language: Language }) {
  return (
    <div className="wk" data-step="5" data-say1={t('wkSay1', language)} data-say2={t('wkSay2', language)} data-say3={t('wkSay3', language)} data-say4={t('wkSay4', language)} data-say5={t('wkSay5', language)} data-say6={t('wkSay6', language)}>
      <div className="wk-head"><p className="wk-say">{t('wkSay6', language)}</p><button className="wk-run" type="button">{t('wkRun', language)}</button></div>
      <div className="wk-map" role="img" aria-label={t('wkAria', language)}>
        <Layers language={language} />
      </div>
      <p className="wk-caption">{t('wkCaption', language)}</p>
    </div>
  );
}
