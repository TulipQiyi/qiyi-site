import type { Language } from '../../types';

const WAVE_TOP = 'M-200 84C-160 60-120 60-80 84S0 108 40 84S120 60 160 84S240 108 280 84S360 60 400 84S480 108 530 84';
const WAVE_MID = 'M-200 96C-160 72-120 72-80 96S0 120 40 96S120 72 160 96S240 120 280 96S360 72 400 96S480 120 530 96';
const WAVE_LOW = 'M-200 110C-160 86-120 86-80 110S0 134 40 110S120 86 160 110S240 134 280 110S360 86 400 110S480 134 530 110';

export function XinguangVisual({ language }: { language: Language }) {
  const zh = language !== 'en';
  const sentence = zh ? '今天其实有点撑不住了，但我想说出来。' : 'Today feels heavy, but I want to say it out loud.';
  const chars = Array.from(sentence);
  return (
    <div className="pv pv-xg" data-visual="xinguang" role="img" aria-label={zh ? '心光匿名社区流程演示：先匿名写下一句话，把瓶子投进心光之海，帖子出现并收到回复' : 'Xinguang anonymous forum flow demo: write a sentence anonymously, drop the bottle into the Sea of Xinguang, then see the post and a reply'}>
      <div className="pv-xg-main">
        <div className="pv-xg-composer">
          <p className="pv-xg-kicker"><span className="pv-anon">{zh ? '匿名' : 'Anonymous'}</span><span>{zh ? '先说话，再决定要不要留下名字' : 'Speak first. Decide about a name later.'}</span></p>
          <p className="pv-xg-line">
            {chars.map((char, index) => <span className="pv-char" key={index}>{char === ' ' ? '\u00A0' : char}</span>)}
            <i className="pv-caret" aria-hidden="true" />
          </p>
          <div className="pv-xg-meta">
            <span>{zh ? '无需注册 · 先说话' : 'No sign-up · speak first'}</span>
            <span className="pv-xg-send">{zh ? '投进海里' : 'Drop it in'} →</span>
          </div>
        </div>
        <div className="pv-xg-thread">
          <p className="pv-thread-note"><span className="pv-anon">{zh ? '已匿名发布' : 'Posted anonymously'}</span><span>{zh ? '24h 内人工复审' : 'Human review within 24h'}</span></p>
          <article className="pv-thread-post">
            <span className="pv-avatar" aria-hidden="true">{zh ? '盐' : 'S'}</span>
            <div>
              <small><span>{zh ? '匿名 · 海盐汽水' : 'Anonymous · Sea-salt soda'}</span><span>{zh ? '3 分钟前' : '3 min ago'}</span></small>
              <p>{sentence}</p>
            </div>
          </article>
          <article className="pv-thread-reply">
            <span className="pv-avatar" aria-hidden="true">{zh ? '岛' : 'I'}</span>
            <div>
              <small><span>{zh ? '匿名 · 小岛' : 'Anonymous · Little Island'}</span><span>{zh ? '刚刚' : 'just now'}</span></small>
              <p>{zh ? '我也这样过。谢谢你愿意说。' : 'I have been there too. Thank you for saying it.'}</p>
            </div>
          </article>
        </div>
      </div>
      <div className="pv-sea" aria-hidden="true">
        <div className="pv-sea-label">
          <span>{zh ? '心光之海' : 'Sea of Xinguang'}</span>
          <small>{zh ? '回应是可选的，不是义务' : 'A reply is optional, never an obligation'}</small>
        </div>
        <i className="pv-float pv-float-1" />
        <i className="pv-float pv-float-2" />
        <i className="pv-float pv-float-3" />
        <svg className="pv-waves" viewBox="0 0 360 180" preserveAspectRatio="none">
          <path className="pv-wave pv-wave-1" d={WAVE_TOP} />
          <path className="pv-wave pv-wave-2" d={WAVE_MID} />
          <path className="pv-wave pv-wave-3" d={WAVE_LOW} />
        </svg>
        <svg className="pv-bottle" viewBox="0 0 70 116">
          <rect className="pv-cork" x="24" y="4" width="22" height="14" rx="4" />
          <path className="pv-glass" d="M24 18h22v12c0 8 12 16 12 34v30c0 10-10 16-23 16S12 104 12 94V64c0-18 12-26 12-34z" />
          <rect className="pv-paper" x="22" y="58" width="26" height="38" rx="3" />
          <path className="pv-paper-line" d="M28 68h14M28 76h14M28 84h9" />
        </svg>
      </div>
    </div>
  );
}
