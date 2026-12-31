import type { CSSProperties } from 'react';
import wordmarkJson from '../data/wordmark.json';
import { qi } from '../data/qiyi';
import { t } from '../lib/core';
import type { Language, WordmarkData } from '../types';

const wordmark = wordmarkJson as unknown as WordmarkData;

export function Footer({ language }: { language: Language }) {
  const { footer } = wordmark;
  return (
    <footer className="site-footer" data-tone="blue">
      <div className="footer-mark" aria-hidden="true">
        <div className="fl-row" style={{ '--ratio': footer.ratio } as CSSProperties}>
          {footer.letters.map((letter, index) => (
            <span className="fl" data-char={letter.char} style={{ '--i': index, left: `${letter.leftPct}%`, width: `${letter.widthPct}%` } as CSSProperties} key={letter.char + index}>
              <span className="fl-body">
                <svg className="fl-face" viewBox={`${letter.left.toFixed(1)} 0 ${letter.width.toFixed(1)} ${footer.height}`}><path d={letter.d} /></svg>
                <span className="fl-byte">{letter.byte}</span>
              </span>
            </span>
          ))}
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 JUSTQIYI</span>
        <a href={qi.github} target="_blank" rel="noopener noreferrer">GitHub</a>
        <a href={qi.bilibili} target="_blank" rel="noopener noreferrer">{language === 'en' ? 'Bilibili' : 'B 站'}</a>
        <a href={qi.studio} target="_blank" rel="noopener noreferrer">{language === 'en' ? 'ClouderyStudio' : '云术工作室'}</a>
        <a href="#home">{t('backTop', language)}</a>
      </div>
    </footer>
  );
}
