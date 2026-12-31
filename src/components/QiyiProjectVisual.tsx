import { projectText, type QiProject } from '../data/qiyi';
import type { Language } from '../types';
import { AuthVisual } from './visuals/AuthVisual';
import { PsychologyVisual } from './visuals/PsychologyVisual';
import { XinguangVisual } from './visuals/XinguangVisual';

export function QiyiProjectVisual({ project, language }: { project: QiProject; language: Language }) {
  if (project.id === 'psychology') return <PsychologyVisual language={language} />;
  if (project.id === 'xinguang') return <XinguangVisual language={language} />;
  if (project.id === 'auth') return <AuthVisual language={language} />;
  const text = projectText(project, language);
  return (
    <div className="qiyi-visual">
      <div className="qiyi-visual-shot">
        <img src={project.cover} width="1800" height="1125" alt={language === 'en' ? `${project.name} screenshot` : `${project.name} 界面截图`} loading="lazy" decoding="async" />
      </div>
      <div className="qiyi-visual-meta">
        <span className="qiyi-visual-kind">{project.kind}</span>
        {text.stats.slice(0, 2).map(([n, k]) => <span className="qiyi-visual-stat" key={k}><b>{n}</b>{k}</span>)}
      </div>
    </div>
  );
}
