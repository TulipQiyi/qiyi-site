export type Language = 'zh' | 'en';

export type LocaleTable = Record<string, any>;

export interface ProjectSource {
  0: string;
  1: string;
}

export interface Project {
  id: string;
  name: string;
  categories: string[];
  category?: string;
  tone: string;
  run: number;
  repo: string;
  site?: string;
  url: string;
  tags: string[];
  topics?: string[];
  sources?: [string, string][];
}

export interface ProjectDetail extends Project {
  status: any;
  tagline: any;
  summary: any;
  description: any;
  features: [string, string][];
  note: any;
}

export interface SearchCommand {
  id: string;
  label: string;
  hint: string;
  keywords: string;
  secret?: string[];
}

export interface StackGroup {
  id: string;
  title: string;
  call: string;
  tags: string[];
  sources: { label: string; url: string }[];
}

export interface Post {
  url: string;
  title: string;
  subtitle: string;
  summary: string;
  date: string;
  at?: string;
  tags: string[];
  minutes: number;
}

export interface PostTranslation {
  title?: string;
  subtitle?: string;
  summary?: string;
}

export interface RepoRelease {
  tag: string;
  at: string;
  url: string;
}

export interface RepoInfo {
  url: string;
  stars: number;
  pushedAt: string;
  createdAt: string;
  archived: boolean;
  release?: RepoRelease;
}

export interface LogEntry {
  repo: string;
  type: 'repo' | 'release' | 'push';
  at: string;
  url: string;
  tag?: string;
}

export interface LiveData {
  syncedAt: string;
  times?: Record<string, string>;
  github: {
    followers: number;
    stars: number;
    repos: Record<string, RepoInfo>;
    log: LogEntry[];
  };
  days: { from: string; counts: number[] };
  posts: Post[];
  telegram: Record<string, number>;
}

export interface CaseItem {
  big: string;
  unit: string;
  hard: string;
  how: string;
}

export interface ContentData {
  locales: Record<Language, LocaleTable>;
  projects: Project[];
  research: { tag: string; urls: string[] };
  stacks: StackGroup[];
  byteQuote: string;
  live: {
    user: string;
    blog: string;
    feed: string;
    channels: string[];
    hide: string[];
    track: string[];
    release: Record<string, string>;
  };
  postText: Record<string, Partial<Record<Language, PostTranslation>>>;
  scores: [string, number][];
  lines: { lang: string; text: [string, number][]; end: number }[];
  tasks: Record<string, any>[];
  cases: Record<string, Partial<Record<Language, CaseItem>>>;
}

export interface WordmarkLetter {
  char: string;
  d: string;
  center: number;
}

export interface WordmarkSpan {
  0: number;
  1: number;
  2: number;
  3: number;
}

export interface WordmarkData {
  mark: { width: number; cap: number; slope: number; ratio: string; left: number };
  wide: {
    viewBox: string;
    baseline: number;
    letters: WordmarkLetter[];
    lines: { d: string; spans: [number, number, number, number][] };
  };
  rows: {
    first: {
      viewBox: string;
      baseline: number;
      cap: number;
      letters: WordmarkLetter[];
      lines: { d: string; spans: [number, number, number, number][] };
    };
    second: { viewBox: string; baseline: number; cap: number; letters: WordmarkLetter[] };
  };
  footer: {
    ratio: string;
    height: number;
    letters: { char: string; d: string; left: number; width: number; leftPct: string; widthPct: string; byte: string }[];
  };
  notFound: { viewBox: string; paths: string[] };
  metrics: { daysWidth: number; pairWidth: number };
}

export interface DemoGeometry {
  wave110: { viewBox: string; d: string };
  waveRace: { viewBox: string; d: string };
  laneVoice: string;
  laneBack: string;
  names: [string, string][];
}
