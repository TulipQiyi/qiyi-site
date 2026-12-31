import type { CSSProperties } from 'react';
import { projectText, qiyiCaseHighlights, qiyiProjects } from '../data/qiyi';
import { content, t } from '../lib/core';
import { plain } from '../lib/format';
import type { Language } from '../types';
import { Hard } from './common';

function DecodedTitle({ title }: { title: string }) {
  const encoder = new TextEncoder();
  let index = 0;
  const words = title.split(' ').map((word, wordIndex) => (
    <span className="dc-word" key={wordIndex}>
      {Array.from(word).map((char, charIndex) => {
        const codes = Array.from(encoder.encode(char)).map((byte, byteIndex) => <i key={byteIndex}>{byte.toString(16).toUpperCase().padStart(2, '0')}</i>);
        const at = index++;
        return <span className="dc" style={{ '--i': at } as CSSProperties} key={charIndex}><span className="dc-hx">{codes}</span><span className="dc-ch">{char}</span></span>;
      })}
    </span>
  ));
  return (
    <>
      <span className="sr-only">{title}</span>
      <span className="dc-line" aria-hidden="true">{words.flatMap((word, i) => i ? [' ', word] : [word])}</span>
    </>
  );
}

function ByteGrid({ language }: { language: Language }) {
  const bytes = Array.from(new TextEncoder().encode(content.byteQuote)).slice(0, 28);
  return (
    <div className="byte-grid" id="byte-grid" role="group" aria-label={t('byteAria', language)}>
      {bytes.map((value, index) => {
        const char = value === 32 ? 'space' : String.fromCharCode(value);
        return (
          <button key={index} type="button" style={{ '--i': index } as CSSProperties} aria-pressed={index === 0 ? 'true' : 'false'} tabIndex={index === 0 ? 0 : -1} aria-label={`${t('byteWord', language)} ${index}, HEX ${value.toString(16).toUpperCase().padStart(2, '0')}, ASCII ${char}`}>
            <span className="byte-hx">{value.toString(16).toUpperCase().padStart(2, '0')}</span>
            <span className="byte-ch hl">{value === 32 ? '␠' : String.fromCharCode(value)}</span>
          </button>
        );
      })}
    </div>
  );
}

export function Research({ language }: { language: Language }) {
  const areas = [1, 2, 3, 4].map((index) => (
    <div className="area" key={index}><h3>{t(`researchArea${index}`, language)}</h3><p>{t(`researchArea${index}D`, language)}</p></div>
  ));
  const bytes = Array.from(new TextEncoder().encode(plain(t('heroStatement', language) + t('aboutP1', language))));
  const byteRows = [0, 1, 2, 3].map((row) => {
    const data = bytes.slice(row * 18, row * 18 + 18);
    return <p key={row} style={{ '--r': row } as CSSProperties}>{data.map((byte) => byte.toString(16).toUpperCase().padStart(2, '0')).join(' ')}</p>;
  });
  return (
    <section className="research" id="research" aria-labelledby="research-title">
      <div className="dive">
        <span className="dive-tone" data-tone="deep" aria-hidden="true"></span>
        <div className="dive-stage">
          <span className="dive-disc" aria-hidden="true"></span>
          <div className="dive-bytes" aria-hidden="true">{byteRows}</div>
          <div className="dive-copy"><h2 id="research-title"><DecodedTitle title={t('researchTitle', language)} /></h2><p>{t('researchDesc', language)}</p></div>
        </div>
      </div>
      <div className="research-body" data-tone="ink">
        <div className="cases">
          {qiyiCaseHighlights.map((item) => {
            const project = qiyiProjects.find((p) => p.id === item.projectId)!;
            const text = projectText(project, language);
            return (
              <article className="case" key={project.id}>
                <p className="case-figure"><strong className="hl">{item.big}</strong><span>{item.unit[language]}</span></p>
                <div className="case-copy">
                  <p className="article-date"><time dateTime={project.year}>{project.year}</time></p>
                  <h3><a href="#work" data-detail={project.id}>{project.name}</a></h3>
                </div>
                <Hard problem={text.problem[0]} answer={text.approach[0]} language={language} />
              </article>
            );
          })}
        </div>
        <div className="byte-lab" id="byte-lab">
          <ByteGrid language={language} />
          <div className="byte-foot">
            <div className="byte-inspector" aria-live="polite"><span id="byte-char" className="hl">J</span><span id="byte-offset">0x00</span><span id="byte-hex">4A</span><span id="byte-bin">01001010</span></div>
            <p>{t('byteFoot', language)}</p><button id="byte-scan" className="button" type="button">{t('byteScan', language)}</button>
          </div>
        </div>
        <div className="research-areas">{areas}</div>
      </div>
    </section>
  );
}
