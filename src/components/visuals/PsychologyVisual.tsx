import type { Language } from '../../types';

const OPTIONS = [
  { zh: '完全没有', en: 'Not at all' },
  { zh: '有几天', en: 'Several days' },
  { zh: '一半以上时间', en: 'More than half the days' },
  { zh: '几乎每天', en: 'Nearly every day' },
];

function Options({ language }: { language: Language }) {
  return (
    <ul className="pv-options">
      {OPTIONS.map((option) => (
        <li className="pv-opt" key={option.en}>
          <span>{language === 'en' ? option.en : option.zh}</span>
          <i aria-hidden="true" />
        </li>
      ))}
    </ul>
  );
}

export function PsychologyVisual({ language }: { language: Language }) {
  const zh = language !== 'en';
  const dims = zh ? ['情绪', '兴趣', '睡眠', '精力'] : ['Mood', 'Interest', 'Sleep', 'Energy'];
  return (
    <div className="pv pv-psy" data-visual="psychology" role="img" aria-label={zh ? '心灵驿站流程演示：一屏一题，只提交原始选项，服务端计分，结果只回给本人' : 'Psychology Station flow demo: one question per screen, raw choices sent to server-side scoring, result returned only to the person who started it'}>
      <div className="pv-psy-meta">
        <span className="pv-kicker">PHQ-9 · {zh ? '一屏一题' : 'One question per screen'}</span>
        <span className="pv-progress-num"><b>01</b> / 09</span>
      </div>
      <div className="pv-progress-track" aria-hidden="true"><i className="pv-progress-fill" /></div>
      <div className="pv-stack">
        <article className="pv-card pv-q pv-q1">
          <p className="pv-q-kicker"><span>{zh ? '过去两周' : 'Over the last two weeks'}</span><span>{zh ? '随时可退出' : 'Leave any time'}</span></p>
          <p className="pv-question">{zh ? '你有多久做事情提不起劲，或者觉得没有意思？' : 'How often have you had little interest or pleasure in doing things?'}</p>
          <Options language={language} />
        </article>
        <article className="pv-card pv-q pv-q2">
          <p className="pv-q-kicker"><span>{zh ? '过去两周' : 'Over the last two weeks'}</span><span>{zh ? '没有草稿箱' : 'No drafts kept'}</span></p>
          <p className="pv-question">{zh ? '你有多久感到紧张、焦虑，或者静不下来？' : 'How often have you felt nervous, anxious or on edge?'}</p>
          <Options language={language} />
        </article>
        <article className="pv-card pv-calc">
          <p className="pv-kicker">POST /assessments</p>
          <p className="pv-statement">{zh ? <>前端不判分，<br /><em>服务端</em>算。</> : <>The client does not score.<br /><em>The server</em> does.</>}</p>
          <p className="pv-caption">{zh ? '只提交原始选项。量表规则留在服务端，改前端也改不了结论。' : 'Raw choices only. Scale rules live on the server; editing the client cannot rewrite the conclusion.'}</p>
          <ul className="pv-calc-steps" aria-hidden="true">
            <li><b>4</b><span>{zh ? '个原始选项' : 'raw choices'}</span></li>
            <li><b>0</b><span>{zh ? '分在本地计算' : 'scored on the client'}</span></li>
            <li><b>1</b><span>{zh ? '份结果只回本人' : 'result, only to you'}</span></li>
          </ul>
        </article>
        <article className="pv-card pv-result">
          <p className="pv-kicker">{zh ? '结果 · 只回给本人' : 'Result · only you'}{' '}<span>· {zh ? '示例，不下诊断' : 'example, not a diagnosis'}</span></p>
          <div className="pv-result-top">
            <p className="pv-score"><b>00</b><small>/ 27</small></p>
            <p className="pv-result-statement">{zh ? <>不公开，<br />不排行。</> : <>Private by default.<br />Never ranked.</>}</p>
          </div>
          <ul className="pv-dims">
            {dims.map((dim) => <li key={dim}><span>{dim}</span><i /></li>)}
          </ul>
          <p className="pv-caption">{zh ? '解释分数，不下诊断；结果只回给发起的人。' : 'It explains the score, never diagnoses, shares or ranks.'}</p>
        </article>
      </div>
    </div>
  );
}
