import type { CSSProperties, ReactNode } from 'react';
import { projectText, qi, qiyiProjects, qiyiTimeline } from '../data/qiyi';
import { t } from '../lib/core';
import type { Language } from '../types';
import { Icon } from './Icon';

const WIDTH = 3360, HEIGHT = 600;
const MAIN: [number, number][] = [[0, 440], [960, 440], [1060, 340], [1500, 340], [1640, 200], [2690, 200], [2750, 140], [3360, 140]];
const NODES: [string, number, number, string, number][] = [
  ['runtime', 300, 440, 'up', 300], ['first', 640, 440, 'up', 330], ['standard', 1180, 340, 'down', 290],
  ['switch', 1720, 200, 'down', 300], ['npu', 2360, 200, 'down', 330], ['retrain', 2860, 140, 'down', 320],
];
const BRANCHES: [string, [number, number], [number, number], [number, number], string, number][] = [
  ['onnx', [380, 440], [450, 510], [540, 510], 'side', 230], ['large', [1240, 340], [1320, 260], [1420, 260], 'up', 260],
  ['prune', [1800, 200], [1870, 130], [1960, 130], 'up', 250], ['qnn', [2440, 200], [2540, 100], [2620, 100], 'up', 320],
];

const pathOf = (points: [number, number][]): string => 'M' + points.map(([x, y]) => `${x} ${y}`).join('L');

function reach(x: number, viewport = 1440): number {
  const head = viewport * .62;
  return Math.max(0, Math.min(1, (x - head) / (WIDTH - head))) * 100;
}

function RouteLines({ drawn }: { drawn: boolean }) {
  return (
    <svg className={`rm-lines${drawn ? ' rm-ink' : ''}`} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true">
      {BRANCHES.map(([key, start, bend, end]) => (
        <g key={key}><path className="rm-branch" d={pathOf([start, bend, end])} /><path className="rm-stop" d={`M${end[0]} ${end[1] - 16}v32`} /></g>
      ))}
      <path className="rm-main" d={pathOf(MAIN)} />
      {NODES.map(([key, x, y]) => <path className="rm-mark" d={`M${x - 11} ${y - 11}h22v22h-22z`} key={key} />)}
    </svg>
  );
}

function RouteMap({ language }: { language: Language }) {
  const items: { at: number; node: ReactNode }[] = [];
  NODES.forEach(([key, x, y, side, width], index) => {
    const item = qiyiTimeline[index];
    if (!item) return;
    items.push({ at: x, node: (
      <li className={`rm-node rm-${side}`} data-x={x} style={{ '--x': x, '--y': y, '--w': width, '--p': `${reach(x).toFixed(1)}%` } as CSSProperties} key={key}>
        <h4 className="hl">{item.y}</h4><p>{language === 'en' ? item.textEn : item.text}</p>
      </li>
    ) });
  });
  const ongoing = [
    ...qiyiProjects.map((p) => ({ title: p.name, body: projectText(p, language).tagline })),
    {
      title: language === 'en' ? 'Zhuxiangsu' : '竹像素',
      body: language === 'en' ? 'A free Minecraft server, now in its third year.' : 'Minecraft 公益服务器，已经第三年。',
    },
  ];
  BRANCHES.forEach(([key, start, , end, side, width], index) => {
    const item = ongoing[index];
    if (!item) return;
    items.push({ at: start[0], node: (
      <li className={`rm-node rm-dead rm-${side}`} data-x={end[0]} style={{ '--x': end[0], '--y': end[1], '--w': width, '--p': `${reach(end[0]).toFixed(1)}%` } as CSSProperties} key={key}>
        <h4>{item.title}<span className="rm-end">{t('routeStop', language)}</span></h4><p>{item.body}</p>
      </li>
    ) });
  });
  items.sort((a, b) => a.at - b.at);
  return (
    <div className="rm" style={{ '--map': WIDTH } as CSSProperties}>
      <div className="rm-stage">
        <header className="rm-head"><h3>{t('routeMapTitle', language)}</h3><p className="rm-hint">{t('routeMapHint', language)}</p></header>
        <div className="rm-scroller" tabIndex={0} role="region" aria-label={t('routeMapTitle', language)}>
          <div className="rm-map">
            <RouteLines drawn={false} />
            <div className="rm-draw"><div className="rm-undraw"><RouteLines drawn /></div></div>
            <ol className="rm-nodes">{items.map((item) => item.node)}</ol>
          </div>
        </div>
        <p className="rm-note">{t('routeMapNote', language)}</p>
      </div>
    </div>
  );
}

function barWeight(value: string, all: [string, string][]): string {
  const num = (raw: string): number => {
    const parsed = parseFloat(raw.replace(/[^\d.]/g, ''));
    return Number.isFinite(parsed) ? parsed : 0;
  };
  const max = Math.max(...all.map(([n]) => num(n)), 1);
  const current = num(value);
  return current <= 0 ? '0.08' : Math.max(0.14, Math.min(1, current / max)).toFixed(4);
}

function RouteSheets({ language }: { language: Language }) {
  const tones = ['paper', 'ink', 'paper'];
  const classes = ['align', 'sync', 'quality'];
  return (
    <>
      {qiyiProjects.map((project, i) => {
        const text = projectText(project, language);
        const url = project.site || project.url;
        return (
          <article className={`rs rs-${classes[i]}`} data-tone={tones[i]} key={project.id}>
            <div className="rs-inner">
              <div className="rs-copy">
                <p className="qiyi-life-date">{project.year} · {project.kind}</p>
                <h3>{project.name}</h3>
                <p>{text.summary}</p>
                <p>{text.description}</p>
                <p className="more"><a className="text-link" href={url} target="_blank" rel="noopener noreferrer">{t('routeRead', language)}<Icon name="up" /></a></p>
              </div>
              <div className="rs-figure qiyi-rs-figure">
                <h4>{language === 'en' ? 'Key numbers' : '关键数字'}</h4>
                <ul className="rs-bars">
                  {text.stats.map(([n, k]) => (
                    <li key={k}><strong className="hl">{n}</strong><i style={{ '--v': barWeight(n, text.stats) } as CSSProperties}></i><span>{k}</span></li>
                  ))}
                </ul>
                <p className="rs-note">{text.note}</p>
              </div>
            </div>
          </article>
        );
      })}
    </>
  );
}

function RouteSources({ language }: { language: Language }) {
  const links: [string, string][] = [
    ['GitHub', qi.github],
    [language === 'en' ? 'Bilibili' : 'B 站', qi.bilibili],
    [language === 'en' ? 'ClouderyStudio' : '云术工作室', qi.studio],
  ];
  return (
    <p className="rm-sources">
      <span>{t('routeSources', language)}</span>
      {links.map(([label, url]) => <a key={label} className="text-link" href={url} target="_blank" rel="noopener noreferrer">{label}<Icon name="up" /></a>)}
    </p>
  );
}

export function Route({ language }: { language: Language }) {
  return (
    <section className="route" id="route" data-tone="paper" aria-labelledby="route-title">
      <div className="section route-intro">
        <div className="route-cover">
          <p className="route-kicker"><span>{t('logTitle', language)}</span></p>
          <div className="route-cover-grid">
            <h2 id="route-title">{t('routeTitle', language)}</h2>
            <div className="route-cover-aside">
              <p className="route-lead">{t('routeIntro', language)}</p>
              <ol className="route-years" aria-label={t('routeMapTitle', language)}>
                {qiyiTimeline.map((item) => <li key={item.y}>{item.y}</li>)}
              </ol>
            </div>
          </div>
        </div>
      </div>
      <RouteMap language={language} /><RouteSources language={language} />
      <RouteSheets language={language} />
    </section>
  );
}
