import type { CSSProperties } from 'react';
import { projectText, qi, qiyiProjects } from '../data/qiyi';
import { t } from '../lib/core';
import type { Language } from '../types';
import { Hard, Pairs } from './common';
import { Icon } from './Icon';
import { QiyiProjectVisual } from './QiyiProjectVisual';

const FILTERS = ['all', 'fullstack', 'community', 'infra'];

function Filters({ language }: { language: Language }) {
  const count = Object.fromEntries(FILTERS.map((key) => [key, key === 'all' ? qiyiProjects.length : qiyiProjects.filter((project) => project.categories.includes(key)).length]));
  return (
    <div className="filters" role="group" aria-label={t('filters', language)}>
      {FILTERS.map((key) => (
        <button key={key} type="button" data-filter={key} aria-pressed={key === 'all' ? 'true' : 'false'}>{t(key, language)}<small>{count[key]}</small></button>
      ))}
    </div>
  );
}

export function Work({ language }: { language: Language }) {
  const total = qiyiProjects.length;
  return (
    <section className="work section" id="work" data-tone="paper" aria-labelledby="work-title">
      <div className="section-head"><h2 id="work-title">{t('workTitle', language)}</h2><p>{t('workDesc', language)}</p></div>
      <Filters language={language} />
      <div className="plates">
        {qiyiProjects.map((project) => {
          const id = project.id;
          const text = projectText(project, language);
          const hasRepo = Boolean(project.repo);
          const hasSeparateSite = Boolean(project.site && project.site !== project.url);
          return (
            <article className="plate" id={`project-${id}`} data-project={id} data-categories={project.categories.join(' ')} data-tone={project.tone} data-run="" style={{ '--run': project.run } as CSSProperties} key={id}>
              <div className="plate-card">
                <div className="plate-copy">
                  <p className="plate-facts"><span className="plate-status">{text.status}</span><span>{project.year}</span><span>{project.role}</span></p>
                  <h3><a href={project.site || project.url} target="_blank" rel="noopener noreferrer">{project.name}</a></h3>
                  <p className="plate-tagline">{text.tagline}</p>
                  <p className="plate-summary">{text.summary}</p>
                  <Hard problem={text.problem[0]} answer={text.approach[0]} language={language} />
                  <p className="plate-actions">
                    <button className="button plate-detail" type="button" data-detail={id} aria-haspopup="dialog">{t('projectRead', language)}<Icon name="expand" /></button>
                    {hasRepo ? <a className="text-link" href={project.url} target="_blank" rel="noopener noreferrer">GitHub<Icon name="up" /></a> : null}
                    {hasSeparateSite ? <a className="text-link" href={project.site} target="_blank" rel="noopener noreferrer">{t('officialSite', language)}<Icon name="up" /></a> : null}
                    {!hasRepo && !hasSeparateSite ? <a className="text-link" href={project.url} target="_blank" rel="noopener noreferrer">{t('officialSite', language)}<Icon name="up" /></a> : null}
                  </p>
                </div>
                <div className="plate-visual"><QiyiProjectVisual project={project} language={language} /></div>
                <dl className="plate-points"><Pairs items={text.stats} /></dl>
              </div>
            </article>
          );
        })}
      </div>
      <div className="work-end"><span>{t('workEnd', language)}</span><span className="work-count" id="project-count" aria-live="polite">{t('showing', language)} {total} / {total}</span><a className="text-link" href={qi.github} target="_blank" rel="noopener noreferrer">{t('allRepos', language)}<Icon name="up" /></a></div>
    </section>
  );
}
