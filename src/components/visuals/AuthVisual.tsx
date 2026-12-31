import type { CSSProperties } from 'react';
import type { Language } from '../../types';

const SITES = [
  { id: 'psychology', x: 15, y: 17, zh: '心灵驿站', en: 'Psychology' },
  { id: 'xinguang', x: 85, y: 15, zh: '心光', en: 'Xinguang' },
  { id: 'site', x: 12, y: 53, zh: '云术官网', en: 'Studio site' },
  { id: 'docs', x: 88, y: 52, zh: '文档', en: 'Docs' },
  { id: 'zhuxiangsu', x: 24, y: 86, zh: '竹像素', en: 'Zhuxiangsu' },
  { id: 'console', x: 77, y: 87, zh: '管理台', en: 'Console' },
];

export function AuthVisual({ language }: { language: Language }) {
  const zh = language !== 'en';
  return (
    <div className="pv pv-auth" data-visual="auth" role="img" aria-label={zh ? '统一身份认证流程演示：一个认证中心接入六个站点，用声明传递身份与权限，并统一退出登录' : 'Cloudery Auth flow demo: one auth center connecting six sites, passing identity and permissions as claims, with one logout for every site'}>
      <div className="pv-auth-body">
        <div className="pv-auth-stage">
          <svg className="pv-auth-links" preserveAspectRatio="none" aria-hidden="true">
            {SITES.map((site) => <path className="pv-auth-line" key={site.id} pathLength={1} />)}
          </svg>
          <div className="pv-hub">
            <small>{zh ? '云术 / 统一认证' : 'Cloudery / SSO'}</small>
            <b>Auth</b>
            <span>{zh ? '你是谁？' : 'Who are you?'}</span>
          </div>
          {SITES.map((site) => (
            <span className="pv-site" key={site.id} data-site={site.id} style={{ '--x': site.x + '%', '--y': site.y + '%' } as CSSProperties}>
              {zh ? site.zh : site.en}
              <i className="pv-session" aria-hidden="true" />
            </span>
          ))}
          {SITES.map((site) => <i className="pv-token-dot" key={site.id} aria-hidden="true" />)}
        </div>
        <div className="pv-auth-side">
          <div className="pv-auth-block">
            <h5>{zh ? '认证中心只回答' : 'The hub only answers'}<small>who are you</small></h5>
            <ul className="pv-claims">
              <li className="pv-claim"><code>sub</code><b>{zh ? '用户 ID' : 'User ID'}</b><i aria-hidden="true" /></li>
              <li className="pv-claim"><code>name</code><b>{zh ? '显示名' : 'Display name'}</b><i aria-hidden="true" /></li>
              <li className="pv-claim"><code>email</code><b>{zh ? '邮箱' : 'Email'}</b><i aria-hidden="true" /></li>
            </ul>
          </div>
          <div className="pv-auth-block">
            <h5>{zh ? '权限留给各站点' : 'Each site keeps its rules'}<small>claims</small></h5>
            <ul className="pv-roles">
              <li className="pv-role"><span>{zh ? '心灵驿站' : 'Psychology'}</span><b>member</b></li>
              <li className="pv-role"><span>{zh ? '心光' : 'Xinguang'}</span><b>moderator</b></li>
              <li className="pv-role"><span>{zh ? '文档' : 'Docs'}</span><b>editor</b></li>
            </ul>
          </div>
          <div className="pv-auth-foot">
            <p className="pv-session-meter"><span>{zh ? '在线会话' : 'Active sessions'}</span><b><span className="pv-session-count">0</span> / 6</b></p>
            <p className="pv-logout"><i aria-hidden="true" />{zh ? '退出登录：所有站点一起退出' : 'One logout ends every session'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
