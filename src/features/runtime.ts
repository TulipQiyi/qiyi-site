import type { ContentData, Language, LiveData } from '../types';
import type { policy } from '../lib/motionPolicy';

export interface EngineHandle {
  visible: boolean;
  running: boolean;
  update: () => void;
}

export interface EngineOptions {
  start: () => void;
  stop: () => void;
  still?: () => void;
}

export interface ScrubOptions {
  rest?: number;
  onRest?: () => void;
}

export interface ScrubHandle {
  readonly pinned: boolean;
  peek: (value: number) => void;
  release: () => void;
  play: (ms: number, from?: number, to?: number) => void;
  halt: () => void;
  go: (value: number) => void;
}

export interface SpringField {
  now: Float32Array;
  to: Float32Array;
  go: () => void;
  zero: () => void;
  [key: string]: any;
}

export interface TrackHandlers {
  move?: (point: { x: number; y: number; box: DOMRect }) => void;
  leave?: () => void;
}

export interface HoverApi {
  track: (area: Element, handlers: TrackHandlers) => void;
  springs: (count: number, paint: (values: Float32Array) => void, feel?: { k?: number; c?: number }) => SpringField;
  strings: (area: Element, nodes: Element[], paint: (node: HTMLElement, value: number, index: number) => void, options?: any) => void;
  tilt: (area: Element, layers: [HTMLElement, number, number][]) => void;
  link: (area: Element, nodes: HTMLElement[], key: (node: HTMLElement) => string | null | undefined) => void;
  say: (words: string) => void;
  hush: () => void;
  cue: (area: Element, words: string) => void;
  roll: (node: HTMLElement) => void;
  rollOn: (areas: (Element | null | undefined)[], find: (area: Element) => HTMLElement[]) => void;
  run: (step: (dt: number, now: number) => boolean) => void;
  make: (tag: string, name: string) => HTMLElement;
  clamp: (value: number, low?: number, high?: number) => number;
  able: () => boolean;
}

export type HeroLineBar = [number, number, number, number, number];

export interface HeroLines {
  path: SVGPathElement | null;
  full: string;
  bars: HeroLineBar[];
  span: number;
  width: number;
  frame: number;
  busy: boolean;
}

export interface SiteApp {
  root: HTMLElement;
  lang: Language;
  data: ContentData;
  live: LiveData;
  state: { theme: string; language: Language; motion: boolean };
  held: boolean;
  canAnimate: () => boolean;
  t: (key: string, locale?: Language) => any;
  $: <T extends Element = HTMLElement>(selector: string, scope?: ParentNode) => T;
  $$: <T extends Element = HTMLElement>(selector: string, scope?: ParentNode) => T[];
  policy: typeof policy;
  formatDay: (date: string, language?: Language) => string;
  store: { get: (key: string) => string | null; set: (key: string, value: string) => void };
  refreshEngines: () => void;
  engine: (element: Element, options: EngineOptions) => EngineHandle;
  scrub: (element: Element, seek: (value: number, pinned: boolean) => void, options?: ScrubOptions) => ScrubHandle;
  hold: (value: boolean) => void;
  setTheme: (theme: string) => void;
  setMotion: (enabled: boolean) => void;
  toggleTheme: (event?: Event & { currentTarget?: HTMLElement }) => void;
  hero: { lines: HeroLines; read: () => void; paint: (scale: ((x: number) => number) | null) => void; };
  hover: HoverApi;
  breakpoint: () => void;
}

export function emptyHover(): HoverApi {
  return {
    track: () => {}, springs: () => ({ now: new Float32Array(0), to: new Float32Array(0), go: () => {}, zero: () => {} }),
    strings: () => {}, tilt: () => {}, link: () => {}, say: () => {}, hush: () => {}, cue: () => {}, roll: () => {}, rollOn: () => {}, run: () => {},
    make: () => document.createElement('div'), clamp: (value, low = 0, high = 1) => Math.max(low, Math.min(high, value)), able: () => false,
  };
}
