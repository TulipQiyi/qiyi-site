import { content, t } from '../../lib/core';
import type { Language } from '../../types';

export function AlignVisual({ language }: { language: Language }) {
  return (
    <div className="la" role="img" aria-label={t('laAria', language)}>
      <div className="la-stage" aria-hidden="true">
        {content.lines.map((line, lineIndex) => (
          <p className="la-line hl" lang={line.lang} data-end={line.end} key={lineIndex}>
            {line.text.map(([word, at], wordIndex) => <span data-at={at} key={wordIndex}>{word}</span>)}
          </p>
        ))}
      </div>
      <div className="la-time" aria-hidden="true">
        <p className="la-row"><span>{t('laLine', language)}</span><i className="la-whole"></i></p>
        <p className="la-row"><span>{t('laWord', language)}</span><b className="la-marks"></b></p>
      </div>
      <p className="la-caption">{t('laCaption', language)}</p>
    </div>
  );
}
