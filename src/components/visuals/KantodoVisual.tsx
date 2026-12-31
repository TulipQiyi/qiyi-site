import { content, t } from '../../lib/core';
import type { Language } from '../../types';

const kinds: Record<string, string> = { n: 'kt-name', t: 'kt-when', m: 'kt-more' };

export function KantodoVisual({ language }: { language: Language }) {
  return (
    <div className="kt">
      <div className="kt-lines">
        {content.tasks.map((task, index) => {
          const nodes = (task[language] as [string, string?][]).map((token, tokenIndex) => token.length > 1
            ? <mark className={kinds[token[1] as string]} key={tokenIndex}>{token[0]}</mark>
            : token[0]);
          const [name, when, more] = task[`${language}Out`] as [string, string, string];
          const rows: [string, string, string][] = [['ktTitle', name, 'kt-name'], ['ktTime', when, 'kt-when']];
          if (more) rows.push(['ktMore', more, 'kt-more']);
          return (
            <div className="kt-task" data-task={index} key={index}>
              <p className="kt-input hl">{nodes}</p>
              <dl>{rows.map(([label, value, kind]) => <div className={kind} key={kind}><dt>{t(label, language)}</dt><dd>{value}</dd></div>)}</dl>
            </div>
          );
        })}
      </div>
      <div className="kt-foot"><p>{t('ktCaption', language)}</p><button className="kt-next button" type="button">{t('ktNext', language)}</button></div>
    </div>
  );
}
