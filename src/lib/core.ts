import contentJson from '../data/content.json';
import { qi, qiyiProjects, projectText } from '../data/qiyi';
import type { ContentData, Language, LocaleTable, Project, ProjectDetail, SearchCommand } from '../types';

export const content = contentJson as unknown as ContentData;
export const projects: Project[] = qiyiProjects.map((p) => ({
  id: p.id, name: p.name, categories: p.categories, tone: p.tone, run: p.run, repo: p.repo || '', site: p.site, url: p.url, tags: p.tags, topics: p.topics, sources: p.sources,
}));
export const locales: Record<Language, LocaleTable> = content.locales;

export function normalizeLanguage(value: unknown): Language {
  return value === 'en' ? 'en' : 'zh';
}

export function localeTable(locale: Language | string = 'zh'): LocaleTable {
  return locales[normalizeLanguage(locale)] || locales.zh || locales.en;
}

export function t(key: string, locale: Language | string = 'zh'): any {
  return localeTable(locale)[key] ?? key;
}

export function getProject(id: string, locale: Language | string = 'zh'): ProjectDetail | null {
  const project = qiyiProjects.find((item) => item.id === id);
  if (!project) return null;
  const text = projectText(project, normalizeLanguage(locale));
  return {
    ...project,
    status: text.status,
    tagline: text.tagline,
    summary: text.summary,
    description: text.description,
    features: text.features,
    note: text.note,
  } as unknown as ProjectDetail;
}

export function filterProjects(category: string): Project[] {
  return category === 'all' ? [...projects] : projects.filter((item) => item.categories.includes(category));
}

const sectionKeywords: Record<string, string> = {
  work: 'projects portfolio 作品 项目 开源 心灵驿站 心光 统一认证',
  route: 'timeline history decisions 年表 经历 路线 2020 2025',
  research: 'now focus frontend backend server 在做 关注 前端 后端 竹像素',
  blog: 'motion updates photos 动态 花 服务器 近况',
  about: 'profile biography personal 个人 自我 介绍 关于 柒屹 qiyi',
  'tech-stack': 'tech skills vue c# typescript rust spring 能力 技术栈 技能 熟练 会用',
  contact: 'email github qq bilibili studio contact 联系 邮箱 合作 工作室',
};

export function searchCommands(query: string, locale: Language | string = 'zh'): SearchCommand[] {
  const lang = normalizeLanguage(locale);
  const commands: SearchCommand[] = [
    ...['research', 'blog', 'work', 'route', 'about', 'tech-stack', 'contact'].map((id) => ({
      id,
      label: t(id === 'contact' ? 'contactNav' : id === 'tech-stack' ? 'stackNav' : id, lang),
      hint: t('cmdGo', lang),
      keywords: sectionKeywords[id],
    })),
    { id: 'github', label: 'GitHub', hint: '@TulipQiyi ↗', keywords: 'code source 源码 柒屹' },
    { id: 'bilibili', label: lang === 'en' ? 'Bilibili' : 'B 站', hint: '柒屹 ↗', keywords: 'video bilibili 视频' },
    { id: 'studio', label: lang === 'en' ? 'ClouderyStudio' : '云术工作室', hint: 'cldery.com ↗', keywords: 'studio cloudery 工作室 产品' },
    { id: 'email', label: lang === 'en' ? 'Email' : '写邮件', hint: qi.mail, keywords: 'mail email contact 邮箱 联系' },
    { id: 'lab', label: t('cmdLab', lang), hint: '28 B', keywords: 'byte bytes hex inspector lab 字节 十六进制 文本' },
    { id: 'int3', label: 'int3', hint: '0xCC', keywords: '', secret: ['int3', 'breakpoint', 'debugger', '断点'] },
    { id: 'theme', label: t('cmdTheme', lang), hint: '◐', keywords: 'theme dark light 明暗 主题' },
    { id: 'motion', label: t('cmdMotion', lang), hint: 'Ⅱ', keywords: 'animation motion 动画 动效 暂停' },
    { id: 'language', label: t('cmdLang', lang), hint: '中文 / EN', keywords: 'english chinese language 英文 中文 语言' },
    ...qiyiProjects.map((item) => {
      const text = projectText(item, lang);
      return {
        id: `project:${item.id}`,
        label: item.name,
        hint: text.status,
        keywords: `${item.categories.join(' ')} ${item.tags.join(' ')} ${text.tagline}`,
      };
    }),
  ];
  const q = String(query ?? '').trim().toLowerCase();
  return commands.filter((item) => (item.secret ? item.secret.includes(q) : `${item.label} ${item.hint} ${item.keywords}`.toLowerCase().includes(q)));
}
