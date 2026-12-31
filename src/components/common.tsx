import type { ReactNode } from 'react';
import { t } from '../lib/core';

export function Hard({ problem, answer, labels = ['caseHard', 'caseHow'], language }: { problem: string; answer: string; labels?: [string, string] | string[]; language: 'zh' | 'en' }) {
  return (
    <dl className="hard">
      <div><dt>{t(labels[0], language)}</dt><dd>{problem}</dd></div>
      <div><dt>{t(labels[1], language)}</dt><dd>{answer}</dd></div>
    </dl>
  );
}

export function Pairs({ items }: { items: [string, string][] }) {
  return <>{items.map(([name, text], index) => <div key={index}><dt>{name}</dt><dd>{text}</dd></div>)}</>
}

export function ExtLink({ href, children, className, ...rest }: { href: string; children: ReactNode; className?: string; [key: string]: unknown }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={className} {...rest}>{children}</a>;
}
