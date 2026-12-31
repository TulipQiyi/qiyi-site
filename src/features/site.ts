import liveJson from '../data/live.json';
import wordmarkJson from '../data/wordmark.json';
import { qi } from '../data/qiyi';
import type { CSSProperties } from 'react';
import { content, getProject, searchCommands, t as coreT } from '../lib/core';
import { $ as dom$, $$ as dom$$ } from '../lib/dom';
import { formatDay as fmtDay } from '../lib/format';
import { scrollToElement, scrollWindowTo } from '../lib/smoothScroll';
import { policy } from '../lib/motionPolicy';
import type { ContentData, Language, LiveData, ProjectDetail, WordmarkData } from '../types';
import { emptyHover, type EngineHandle, type EngineOptions, type HeroLineBar, type HeroLines, type ScrubHandle, type SiteApp } from './runtime';

const live = liveJson as unknown as LiveData;
const wordmark = wordmarkJson as unknown as WordmarkData;

export function createSiteApp(language: Language): SiteApp {
  const root = document.documentElement;
  const store = {
    get(key: string): string | null { try { return localStorage.getItem(key); } catch { return null; } },
    set(key: string, value: string): void { try { localStorage.setItem(key, value); } catch { /* 隐私模式下只影响记忆偏好 */ } },
  };
  const lines: HeroLines = { path: null, full: '', bars: [], span: 1, width: 1, frame: 0, busy: false };
  return {
    root, lang: language, data: content as ContentData, live, state: { theme: root.dataset.theme || 'light', language, motion: store.get('justqiyi-motion') !== 'off' },
    held: false, canAnimate: () => false, t: (key: string, locale: Language = language) => coreT(key, locale), $: dom$, $$: dom$$, policy,
    formatDay: (date: string, locale: Language = language) => fmtDay(date, locale), store,
    refreshEngines: () => {}, engine: () => ({ visible: false, running: false, update: () => {} }),
    scrub: () => ({ get pinned() { return false; }, peek: () => {}, release: () => {}, play: () => {}, halt: () => {}, go: () => {} }),
    hold: () => {}, setTheme: () => {}, setMotion: () => {}, toggleTheme: () => {},
    hero: { lines, read: () => {}, paint: () => {} }, hover: emptyHover(), breakpoint: () => {},
  };
}

export function initSite(app: SiteApp): void {
  const root = app.root;
  const { $, $$, t, policy: pol } = app;
  const lang = app.lang;
  const data = app.data;
  const state = app.state;
  const store = app.store;
  const formatDay = (date: string): string => fmtDay(date, lang);
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const finePointer = matchMedia('(hover:hover) and (pointer:fine)');
  const nav = navigator as any;
  const tier = pol.tier({ reduced: reduced.matches, memory: nav.deviceMemory || 0, cores: nav.hardwareConcurrency || 0, saveData: Boolean(nav.connection && nav.connection.saveData) });
  root.dataset.motionTier = tier;
  if (!finePointer.matches) root.classList.add('touch');

  let held = false;
  const canAnimate = (): boolean => state.motion && !held && !reduced.matches && !document.hidden;
  const engines: EngineHandle[] = [];
  const refreshEngines = (): void => engines.forEach(engine => engine.update());

  /* 只在可见且允许动效时运行的部分 */
  function engine(element: Element, { start, stop, still }: EngineOptions): EngineHandle {
    const item: EngineHandle = { visible: false, running: false, update: () => {} };
    item.update = () => {
      const run = item.visible && canAnimate();
      if (run && !item.running) { item.running = true; start(); }
      else if (!run && item.running) { item.running = false; stop(); }
      if (!run && still) still();
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries => { item.visible = entries[0].isIntersecting; item.update(); }, { rootMargin: '80px' }).observe(element);
    } else { item.visible = true; }
    engines.push(item);
    item.update();
    return item;
  }

  /* 顶栏的底色跟着下面那一段走，手机浏览器的状态栏也一起变 */
  const header = $('.site-header');
  const bar = $<HTMLMetaElement>('meta[name="theme-color"]');
  function paintBar(): void {
    const name = ({ blue: '--blue', over: '--hero-bg', ink: '--block', deep: '--block', paper: '--paper', mist: '--paper-2', light: '--paper-3' } as Record<string, string>)[header.dataset.tone || ''] || '--paper';
    bar.content = getComputedStyle(root).getPropertyValue(name).trim();
  }

  /* 主题与动效偏好 */
  const themeButton = $<HTMLButtonElement>('.theme-toggle');
  const motionButton = $<HTMLButtonElement>('.motion-toggle');
  function setTheme(theme: string): void {
    root.classList.add('theme-switching');
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('theme-switching')));
    state.theme = theme;
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    store.set('justqiyi-theme', theme);
    themeButton.setAttribute('aria-label', theme === 'dark' ? themeButton.dataset.labelLight || '' : themeButton.dataset.labelDark || '');
    paintBar();
  }
  function toggleTheme(event?: Event): void {
    const next = state.theme === 'dark' ? 'light' : 'dark';
    const current = event && event.currentTarget as HTMLElement | null;
    const button = current && typeof current.getBoundingClientRect === 'function' ? current : themeButton;
    const method = pol.themeMethod({ motion: state.motion, reduced: reduced.matches, hidden: document.hidden, viewTransition: typeof (document as any).startViewTransition === 'function', touch: root.classList.contains('touch') });
    if (method === 'instant') { setTheme(next); return; }
    if (method === 'ripple') { rippleTheme(next, button); return; }
    if (method === 'wipe') { wipeTheme(next, button); return; }
    const { x, y, radius } = pol.revealCircle(button.getBoundingClientRect(), { width: innerWidth, height: innerHeight });
    const transition = (document as any).startViewTransition(() => setTheme(next));
    transition.ready.then(() => {
      root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 720, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' } as any);
    }).catch(() => {});
  }
  // 触屏：主题直接切换（只有一次不可避免的重绘），按钮处放一圈小涟漪，图标旋转换入；
  function rippleTheme(next: string, button: HTMLElement): void {
    setTheme(next);
    const rect = button.getBoundingClientRect();
    const ring = document.createElement('span');
    ring.className = 'theme-ripple';
    ring.style.left = `${rect.left + rect.width / 2}px`;
    ring.style.top = `${rect.top + rect.height / 2}px`;
    document.body.append(ring);
    const done = (): void => { ring.parentNode && ring.parentNode.removeChild(ring); };
    ring.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: .9 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 0 }],
      { duration: 620, easing: 'cubic-bezier(.22,1,.36,1)' }).finished.then(done, done);
    const icon = $<SVGElement>(next === 'dark' ? '.when-dark' : '.when-light', button);
    if (icon && icon.animate) icon.animate([{ transform: 'rotate(-90deg) scale(.4)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.22,1,.36,1)' });
  }
  // 纯色圆从按钮处铺满屏幕后才切换主题，重绘发生在遮罩之下，随后遮罩淡出
  let wiping = false;
  function wipeTheme(next: string, button: HTMLElement): void {
    if (wiping) return;
    wiping = true;
    const { x, y, radius } = pol.revealCircle(button.getBoundingClientRect(), { width: innerWidth, height: innerHeight });
    const cover = document.createElement('div');
    cover.className = 'theme-wipe';
    cover.style.background = next === 'dark' ? '#0b1622' : '#f4efe3';
    document.body.append(cover);
    const done = (): void => { cover.parentNode && cover.parentNode.removeChild(cover); wiping = false; };
    cover.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 480, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' }).finished.then(() => {
      setTheme(next);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        cover.animate({ opacity: [1, 0] }, { duration: 360, easing: 'ease-out', fill: 'forwards' }).finished.then(done, done);
      }));
    }, () => { setTheme(next); done(); });
  }
  function setMotion(enabled: boolean): void {
    state.motion = enabled && !reduced.matches;
    store.set('justqiyi-motion', enabled ? 'on' : 'off');
    const switched = root.classList.contains('paused') === state.motion;
    const reading = $$('.plate,.rs,.sd,.case,main>section,.sheet>section').filter(node => { const box = node.getBoundingClientRect(); return box.top <= innerHeight * .4 && box.bottom > innerHeight * .4; }).pop();
    const before = reading ? reading.getBoundingClientRect().top : 0;
    root.classList.toggle('paused', !state.motion);
    if (switched && reading && scrollY > innerHeight) window.scrollBy({ top: reading.getBoundingClientRect().top - Math.max(before, Math.min(before, 0) ? header.offsetHeight + 8 : before), behavior: 'instant' as ScrollBehavior });
    motionButton.setAttribute('aria-pressed', String(!state.motion));
    motionButton.setAttribute('aria-label', state.motion ? motionButton.dataset.labelPause || '' : motionButton.dataset.labelResume || '');
    window.dispatchEvent(new Event('justqiyi:motion'));
    refreshEngines();
  }
  themeButton.addEventListener('click', event => toggleTheme(event));
  motionButton.addEventListener('click', () => setMotion(!state.motion));
  setTheme(state.theme);
  setMotion(store.get('justqiyi-motion') !== 'off');
  if (reduced.addEventListener) reduced.addEventListener('change', () => setMotion(store.get('justqiyi-motion') !== 'off'));

  /* 语言切换保留当前位置 */
  const languageToggle = $<HTMLAnchorElement>('.language-toggle');
  languageToggle.addEventListener('click', event => {
    const link = event.currentTarget as HTMLAnchorElement;
    link.href = (link.getAttribute('href') || '').split('#')[0] + (location.hash || '');
  });

  /* 头像：在线头像加载失败时保留本地备用图 */
  const avatar = $<HTMLImageElement>('.avatar-live');
  if (avatar) {
    const loaded = (): void => avatar.classList.add('loaded');
    if (avatar.complete && avatar.naturalWidth) loaded();
    avatar.addEventListener('load', loaded);
    avatar.addEventListener('error', () => avatar.remove());
  }

  /* 首屏：线从左到右长出来，指针下方的圆里能看到字的背面和当天的次数 */
  const hero = $('.hero'), main = $('#main');
  const lens = $('.lens'), inner = $('.lens-inner'), label = $('.lens-label');
  const days = { ...app.live.days, spans: wordmark.wide.lines.spans, pairSpans: wordmark.rows.first.lines.spans, width: wordmark.metrics.daysWidth, pairWidth: wordmark.metrics.pairWidth };
  const view: any = { x: 0, y: 0, tx: 0, ty: 0, r: 120, w: 0, h: 0, art: null, pointer: false, last: 0, frame: 0, visible: true, intro: null, day: '', pin: 0 };
  let pinWidth = 0;
  function pinHero(): void {
    if (!finePointer.matches && pinWidth === root.clientWidth) return;
    pinWidth = root.clientWidth;
    view.pin = Math.min(0, root.clientHeight - hero.offsetHeight);
    main.style.setProperty('--pin', `${view.pin}px`);
  }
  const lines = app.hero.lines;
  function readLines(): void {
    const path = $$<SVGPathElement>('.hero > .hero-art .wm-lines').find(node => node.getBoundingClientRect().width > 0) || null;
    if (path === lines.path) return;
    if (lines.path) lines.path.setAttribute('d', lines.full);
    lines.path = path;
    lines.full = path ? path.getAttribute('d') || '' : '';
    lines.bars = Array.from(lines.full.matchAll(/M(-?[\d.]+) (-?[\d.]+)l(-?[\d.]+) -([\d.]+)h([\d.]+)/g), match => match.slice(1).map(Number) as unknown as HeroLineBar);
    lines.span = Math.max(...lines.bars.map(item => item[0]), 1);
    lines.width = path && path.ownerSVGElement ? path.ownerSVGElement.viewBox.baseVal.width : 1;
  }
  function paintLines(scale: ((x: number) => number) | null): void {
    if (!scale) { if (lines.path) lines.path.setAttribute('d', lines.full); return; }
    let d = '';
    for (const [x, y, dx, h, w] of lines.bars) {
      const k = scale(x);
      if (k <= 0) continue;
      const a = (dx * k).toFixed(1), b = (h * k).toFixed(1);
      d += `M${x} ${y}l${a} -${b}h${w}l-${a} ${b}z`;
    }
    if (lines.path) lines.path.setAttribute('d', d || 'M0 0');
  }
  app.hero.read = readLines;
  app.hero.paint = paintLines;
  function playLines(duration: number, scale: (x: number, time: number) => number): void {
    readLines();
    if (!lines.path || !canAnimate()) return;
    cancelAnimationFrame(lines.frame);
    lines.busy = true;
    let start = 0;
    const draw = (now: number): void => {
      start = start || now;
      const time = now - start;
      if (time >= duration || !canAnimate()) { lines.busy = false; paintLines(null); return; }
      paintLines(x => scale(x, time));
      lines.frame = requestAnimationFrame(draw);
    };
    draw(performance.now());
  }
  function growLines(): void {
    hero.classList.add('lines-ready');
    playLines(1650, (x, time) => 1 - Math.pow(1 - Math.max(0, Math.min(1, (time - x / lines.span * 750) / 900)), 4));
  }
  function pluckLines(clientX: number): void {
    readLines();
    if (!lines.path || !lines.path.ownerSVGElement) return;
    const box = lines.path.ownerSVGElement.getBoundingClientRect();
    const from = (clientX - box.left) / box.width * lines.span;
    playLines(2000, (x, time) => {
      const late = time - Math.abs(x - from) / lines.span * 900;
      return late <= 0 ? 1 : 1 + .75 * Math.sin(late / 62) * Math.exp(-late / 300);
    });
  }
  function measureLens(): void {
    view.w = hero.clientWidth;
    view.h = hero.clientHeight;
    view.r = lens.offsetWidth / 2 || 120;
    lens.style.setProperty('--hero-w', `${view.w}px`);
    lens.style.setProperty('--hero-h', `${view.h}px`);
    const svg = $$<SVGSVGElement>('.hero > .hero-art .wm').find(node => node.getBoundingClientRect().width > 0);
    if (svg) {
      const frame = hero.getBoundingClientRect(), box = svg.getBoundingClientRect(), wide = svg.classList.contains('wm-wide');
      view.art = { left: box.left - frame.left, top: box.top - frame.top, width: box.width, height: box.height, step: wide ? 1 : 2,
        scale: (wide ? days.width : days.pairWidth) / box.width, spans: wide ? days.spans : days.pairSpans } as any;
      view.art.peak = peakSpot(view.art);
    }
    fillDump();
  }
  function peakSpot({ spans, step, scale, left, top, height, width }: any): { x: number; y: number } {
    const odd = step === 2 ? days.counts.length % 2 : 0;
    let best = { value: -1, x: left + width * .7 };
    spans.forEach(([from, to, first, count]: number[]) => {
      for (let i = 0; i < count; i++) {
        const at = odd + (first + i) * step, x = left + (from + (to - from) * (i + .5) / count) / scale;
        const value = days.counts.slice(at, at + step).reduce((sum, item) => sum + item, 0);
        if (x > left + width * .5 && x < left + width * .88 && value > best.value) best = { value, x };
      }
    });
    const y = clampY(top + height * .52);
    return { x: best.x + (top + height - y) * .1405, y };
  }
  function dayUnder(x: number, y: number): string {
    const art = view.art;
    if (!art || y < art.top || y > art.top + art.height) return '';
    const u = ((x - art.left) - (art.top + art.height - y) * .1405) * art.scale;
    const span = art.spans.find((item: number[]) => u <= item[1]) || art.spans[art.spans.length - 1];
    const [from, to, first, count] = span;
    const index = first + Math.max(0, Math.min(count - 1, Math.floor((u - from) / (to - from) * count)));
    const offset = art.step === 2 ? index * 2 + days.counts.length % 2 : index;
    const dates = Array.from({ length: art.step }, (_, i) => new Date(Date.parse(`${days.from}T00:00:00Z`) + (offset + i) * 864e5).toISOString().slice(0, 10));
    const total = days.counts.slice(offset, offset + art.step).reduce((sum, value) => sum + value, 0);
    const text = dates.length > 1 && dates[0].slice(0, 7) === dates[1].slice(0, 7)
      ? lang === 'en' ? `${Number(dates[0].slice(8))}–${formatDay(dates[1])}` : formatDay(dates[0]).replace(' 日', `、${Number(dates[1].slice(8))} 日`)
      : dates.map(formatDay).join(lang === 'en' ? ', ' : '、');
    return t('dayCount').replace('{date}', text).replace('{n}', total.toLocaleString('en-US'));
  }
  let dumpSize = '';
  function fillDump(): void {
    const dump = $('.xray-dump');
    const cols = Math.max(8, Math.ceil(view.w / 20) - 3), rows = Math.ceil(view.h / 17) + 1;
    if (dumpSize === `${cols}x${rows}`) return;
    dumpSize = `${cols}x${rows}`;
    const bytes = new TextEncoder().encode(`${$('.hero-desc').textContent} ${$('.about-lead').textContent} ${app.data.byteQuote}`);
    const list: string[] = [];
    for (let row = 0; row < rows; row++) {
      const offset = row * cols, cells: string[] = [];
      for (let i = 0; i < cols; i++) cells.push(bytes[(offset + i) % bytes.length].toString(16).padStart(2, '0'));
      list.push(`${offset.toString(16).padStart(6, '0')}  ${cells.join(' ')}`);
    }
    dump.textContent = list.join('\n');
  }
  const clampY = (y: number): number => Math.max(header.offsetHeight + view.r + 10, Math.min(y, view.h - view.r - 46));
  const drifting = (): boolean => canAnimate() && tier === 'full' && !root.classList.contains('touch');
  function restPoint(time = 0): { x: number; y: number } {
    const art = view.art, drift = drifting() ? 1 : 0;
    const spot = art ? art.peak : { x: view.w * .7, y: view.h * .6 };
    return { x: spot.x + Math.sin(time / 2600) * view.w * .05 * drift, y: clampY(spot.y + Math.cos(time / 3400) * 22 * drift) };
  }
  function aimDive(): void {
    main.style.setProperty('--ox', `${view.x.toFixed(1)}px`);
    main.style.setProperty('--oy', `${(view.y + view.pin).toFixed(1)}px`);
    if (!view.art) return;
    const art = $('.hero > .hero-art');
    art.style.setProperty('--ax', `${view.x.toFixed(1)}px`);
    art.style.setProperty('--ay', `${(view.y - art.offsetTop).toFixed(1)}px`);
  }
  function paintLens(): void {
    const left = view.x - view.r, top = view.y - view.r;
    lens.style.transform = `translate3d(${left.toFixed(1)}px,${top.toFixed(1)}px,0)`;
    inner.style.transform = `translate3d(${(-left).toFixed(1)}px,${(-top).toFixed(1)}px,0)`;
    const day = dayUnder(view.x, view.y);
    if (day !== view.day) { view.day = day; label.textContent = day; }
  }
  function lensFrame(now: number): void {
    view.frame = 0;
    const dt = Math.min(.05, (now - (view.last || now)) / 1000);
    view.last = now;
    const rest = restPoint(now);
    if (view.intro) {
      const p = Math.max(0, Math.min(1, (now - view.intro.start) / 1900)), e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      view.tx = view.x = view.intro.x + (rest.x - view.intro.x) * e;
      view.ty = view.y = rest.y;
      if (p >= 1) view.intro = null;
    } else {
      if (!view.pointer) { view.tx = rest.x; view.ty = rest.y; }
      const k = canAnimate() ? pol.damping(dt, view.pointer ? 14 : 3.2) : 1;
      view.x += (view.tx - view.x) * k;
      view.y += (view.ty - view.y) * k;
    }
    paintLens();
    const settled = Math.abs(view.tx - view.x) < .2 && Math.abs(view.ty - view.y) < .2;
    if (view.visible && (view.intro || !settled || (!view.pointer && drifting()))) view.frame = requestAnimationFrame(lensFrame);
  }
  function kickLens(): void {
    if (!view.frame && view.visible) { view.last = 0; view.frame = requestAnimationFrame(lensFrame); }
  }
  function moveLensTo(clientX: number, clientY: number): void {
    const rect = hero.getBoundingClientRect();
    view.pointer = true;
    view.intro = null;
    view.tx = Math.max(0, Math.min(view.w, clientX - rect.left));
    view.ty = clampY(clientY - rect.top);
    kickLens();
  }
  function startLens(): void {
    measureLens();
    const rest = restPoint(0);
    view.x = view.tx = rest.x;
    view.y = view.ty = rest.y;
    if (canAnimate()) {
      view.intro = { start: performance.now() + 700, x: -view.r * 1.3 };
      view.x = view.intro.x;
    }
    hero.classList.add('lens-on');
    paintLens();
    kickLens();
    aimDive();
    hero.addEventListener('click', event => { if (!(event.target as Element).closest('a,button')) pluckLines(event.clientX); });
    hero.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      lens.classList.toggle('aside', Boolean((event.target as Element).closest('a,button')));
      moveLensTo(event.clientX, event.clientY);
    }, { passive: true });
    hero.addEventListener('pointerleave', event => { if (event.pointerType !== 'mouse') return; lens.classList.remove('aside'); view.pointer = false; kickLens(); });
    const holdTouch = { timer: 0, dragging: false, startX: 0, startY: 0, dx: 0, dy: 0 };
    const cancelHold = (): void => { clearTimeout(holdTouch.timer); holdTouch.timer = 0; };
    function endHold(): void {
      cancelHold();
      if (!holdTouch.dragging) return;
      holdTouch.dragging = false;
      lens.classList.remove('dragging');
    }
    lens.addEventListener('touchstart', event => {
      if (event.touches.length !== 1) { endHold(); return; }
      const touch = event.touches[0], rect = hero.getBoundingClientRect();
      holdTouch.startX = touch.clientX; holdTouch.startY = touch.clientY;
      holdTouch.dx = view.x - (touch.clientX - rect.left);
      holdTouch.dy = view.y - (touch.clientY - rect.top);
      cancelHold();
      holdTouch.timer = window.setTimeout(() => {
        holdTouch.timer = 0;
        holdTouch.dragging = true;
        view.intro = null;
        view.pointer = true;
        lens.classList.add('dragging');
        if (navigator.vibrate) navigator.vibrate(12);
      }, 380);
    }, { passive: true });
    lens.addEventListener('touchmove', event => {
      const touch = event.touches[0] || event.changedTouches[0];
      if (holdTouch.dragging) {
        event.preventDefault();
        moveLensTo(touch.clientX + holdTouch.dx, touch.clientY + holdTouch.dy);
      } else if (Math.hypot(touch.clientX - holdTouch.startX, touch.clientY - holdTouch.startY) > 8) cancelHold();
    }, { passive: false });
    lens.addEventListener('touchend', endHold);
    lens.addEventListener('touchcancel', endHold);
    lens.addEventListener('contextmenu', event => event.preventDefault());
    engines.push({ visible: true, running: false, update: kickLens });
  }
  pinHero();
  const fontSet = (document as any).fonts;
  const fontsReady: Promise<unknown> = fontSet && fontSet.ready ? Promise.race([fontSet.ready, new Promise(resolve => setTimeout(resolve, 1200))]) : Promise.resolve();
  fontsReady.then(() => { pinWidth = 0; pinHero(); growLines(); startLens(); });
  let diving = false;
  function watchHero(): void {
    const travelled = scrollY + view.pin, moving = travelled > 4;
    if (moving !== diving) {
      diving = moving;
      view.visible = !moving;
      if (moving) { view.intro = null; cancelAnimationFrame(view.frame); view.frame = 0; aimDive(); } else kickLens();
    }
    hero.classList.toggle('covered', travelled > innerHeight * .6);
  }
  window.addEventListener('scroll', watchHero, { passive: true });
  watchHero();
  hero.addEventListener('focusin', () => { if (scrollY + view.pin > innerHeight * .3) window.scrollTo({ top: 0, behavior: 'auto' }); });
  document.addEventListener('click', event => {
    const link = (event.target as Element).closest('a[href="#home"]');
    if (!link) return;
    event.preventDefault();
    history.replaceState(null, '', location.pathname + location.search);
    scrollWindowTo(0, canAnimate());
  });
  /* 顶栏颜色和当前栏目 */
  const navLinks = $$<HTMLAnchorElement>('.site-nav a');
  const toned = $$('[data-tone]:not(.site-header)');
  let toneObserver: IntersectionObserver | null = null;
  function watchTones(): void {
    if (toneObserver) toneObserver.disconnect();
    const under = new Set<Element>(), line = Math.round(header.offsetHeight / 2);
    toneObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => under[entry.isIntersecting ? 'add' : 'delete'](entry.target));
      const top = toned.filter(node => under.has(node)).pop();
      const tone = top ? (top as HTMLElement).dataset.tone || 'paper' : 'paper';
      if (tone !== header.dataset.tone) { header.dataset.tone = tone; paintBar(); }
    }, { rootMargin: `-${line}px 0px -${Math.max(0, innerHeight - line - 1)}px 0px` });
    toned.forEach(node => toneObserver!.observe(node));
  }
  if ('IntersectionObserver' in window) {
    watchTones();
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const dive = entry.target.classList.contains('dive-tone'), back = dive && !entry.isIntersecting && entry.boundingClientRect.top > 0;
        if (!entry.isIntersecting && !back) return;
        const id = back ? '' : dive || entry.target.classList.contains('research-body') ? 'research' : entry.target.id === 'tech-stack' ? 'about' : entry.target.id;
        navLinks.forEach(link => link.setAttribute('aria-current', String(link.hash === `#${id}`)));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('.dive-tone, .research-body, .sheet > section').forEach(section => sectionObserver.observe(section));
  }

  /* 每个滚动动画都占一个合成层，离屏幕还远的先不挂；元素播完以后就是原样，撤掉也看不出来 */
  const farObserver = new IntersectionObserver(entries => entries.forEach(entry => entry.target.classList.toggle('far', !entry.isIntersecting)), { rootMargin: '45% 0px' });
  $$('.dive-stage,.case,.byte-lab,.research-areas,.sheet .section-head,.lead,.post-list,.worklog,.plate,.rs,.sd,.about-copy,.contact-mail,.contact-row,.channels,.brief,.footer-mark').forEach(node => farObserver.observe(node));

  /* 大标题拆成单字，一个接一个立起来；英文按字母拆，折行只在单词之间 */
  const escHtml = (value: unknown): string => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' } as Record<string, string>)[c] || c);
  $$('.sheet .section h2').forEach(title => {
    const words = (title.textContent || '').trim();
    title.setAttribute('aria-label', words);
    title.classList.add('split');
    const total = Math.max(4, words.replace(/ /g, '').length);
    let i = 0;
    title.innerHTML = words.split(' ').map(word => `<span class="word" aria-hidden="true">${Array.from(word).map(char => `<span class="ch" style="--at:${(i++ / total).toFixed(3)}">${escHtml(char)}</span>`).join('')}</span>`).join('');
  });

  /* 每个作品先是一整屏的名字，滚动时缩回标题的位置。大字按最大的尺寸排好再缩小，边缘一直清楚；
     这里只量出两头的位置和比例，动画本身在 stage.css 里跟着滚动走 */
  const openings = $$('.plate[data-run]').map(plate => {
    const card = $('.plate-card', plate), title = $('h3', card), big = document.createElement('p');
    big.className = 'plate-big'; big.setAttribute('aria-hidden', 'true');
    card.append(big);
    return { plate: plate as HTMLElement, card, title, big };
  });
  interface LetterSpot { char: string; left: number; wide: number; }
  function linesOf(node: Element, size: number): LetterSpot[][] {
    const text = node.firstChild as Text, range = document.createRange(), lines: LetterSpot[][] = [];
    let top: number | null = null, before: LetterSpot | null = null;
    Array.from(text.data).forEach((char, i) => {
      range.setStart(text, i); range.setEnd(text, i + 1);
      const box = range.getClientRects()[0];
      if (!box || !box.width) return;
      if (top === null || Math.abs(box.top - top) > box.height * .5) { lines.push([]); top = box.top; before = null; }
      if (before) before.wide = (box.left - before.left) / size;
      before = { char, left: box.left, wide: 0 };
      lines[lines.length - 1].push(before);
    });
    return lines;
  }
  function measureOpenings(): void {
    const wide = root.clientWidth, high = innerHeight, bar = header.offsetHeight, edge = Math.max(24, wide * .04);
    openings.map(({ plate, card, title }) => {
      if (plate.hidden || !title.offsetWidth) return null;
      let x = 0, y = 0;
      for (let node: HTMLElement | null = title; node && node !== card; node = node.offsetParent as HTMLElement | null) { x += node.offsetLeft; y += node.offsetTop; }
      const link = $<HTMLAnchorElement>('a', title), range = document.createRange();
      range.selectNodeContents(link);
      const zoom = title.getBoundingClientRect().width / title.offsetWidth || 1, width = range.getBoundingClientRect().width / zoom;
      const size = parseFloat(getComputedStyle(title).fontSize), scale = Math.min((wide - edge * 2) / width, high * .64 / title.offsetHeight);
      return { x, y, width, tall: title.offsetHeight, size, scale, lines: linesOf(link, size * zoom) };
    }).forEach((at, i) => {
      const { plate, big } = openings[i];
      if (!at) return;
      big.innerHTML = at.lines.map(line => `<span class="pb-line">${line.map(({ char, wide }) => `<i${wide ? ` style="width:${wide.toFixed(4)}em"` : ''}>${char === ' ' ? '&nbsp;' : escHtml(char)}</i>`).join('')}</span>`).join('');
      const set = (name: string, value: string): void => big.style.setProperty(name, value);
      big.style.fontSize = `${(at.size * at.scale).toFixed(2)}px`;
      set('--x0', `${((wide - at.width * at.scale) / 2).toFixed(1)}px`);
      set('--y0', `${(bar + (high - bar - at.tall * at.scale) / 2).toFixed(1)}px`);
      set('--x1', `${at.x}px`);
      set('--y1', `${at.y}px`);
      set('--k', (1 / at.scale).toFixed(5));
      plate.classList.add('titled');
    });
  }
  measureOpenings();
  if (fontSet && fontSet.ready) fontSet.ready.then(measureOpenings);
  window.addEventListener('load', measureOpenings);
  window.addEventListener('justqiyi:motion', measureOpenings);

  /* 路线图：按实际宽度算出笔尖经过每个节点时滚到了哪里 */
  const map = $('.rm-map'), scroller = $('.rm-scroller');
  function measureRoute(): void {
    const width = map.offsetWidth, pen = root.clientWidth * .62, unit = width / 3360;
    $$('.rm-node', map).forEach(node => {
      const progress = Math.max(0, Math.min(1, (Number((node as HTMLElement).dataset.x) * unit - pen) / (width - pen)));
      (node as HTMLElement).style.setProperty('--p', `${(progress * 100).toFixed(1)}%`);
    });
    const scrollable = scroller.scrollWidth > scroller.clientWidth + 4 && getComputedStyle(scroller).overflowX !== 'visible';
    if (scrollable) scroller.setAttribute('tabindex', '0'); else scroller.removeAttribute('tabindex');
  }
  measureRoute();
  window.addEventListener('justqiyi:motion', measureRoute);
  let resizing = 0;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(resizing);
    resizing = requestAnimationFrame(() => { pinHero(); measureLens(); kickLens(); aimDive(); measureRoute(); measureOpenings(); if (toneObserver) watchTones(); });
  }, { passive: true });

  /* 跟着滚轮走的演示：把滚动位置换算成 0 到 1 的进度交给 seek 去画。
     卡片停在屏幕里时按轨道走了多少算，不停屏时按演示经过屏幕的位置算 */
  const scrubs: any[] = [];
  let scrubFrame = 0, scrubLast = 0, scrolledAt = 0;
  function measureScrub(item: any): number {
    const { element, track, card } = item;
    item.pinned = false;
    if (track && track.hasAttribute('data-run')) {
      const box = track.getBoundingClientRect(), room = box.height - card.offsetHeight - item.lead;
      if (room > 120 && getComputedStyle(card).position === 'sticky') {
        item.pinned = true;
        return Math.max(0, Math.min(1, ((item.top - box.top - item.lead) / room - .03) / .87));
      }
    }
    const box = element.getBoundingClientRect(), height = innerHeight;
    return Math.max(0, Math.min(1, (height * .88 - box.top) / (height * .46 + box.height / 2)));
  }
  function runScrubs(now: number): void {
    const dt = scrubLast ? (now - scrubLast) / 1000 : 1 / 60, follow = pol.damping(dt, 12);
    scrubLast = now; scrubFrame = 0;
    const liveItems = scrubs.filter(item => item.live);
    liveItems.forEach(item => { const measured = measureScrub(item); item.goal = item.peek === null ? measured : item.peek; });
    let moving = false;
    liveItems.forEach(item => {
      const show = item.show;
      if (show) {
        if (Math.abs(item.goal - show.goal) > .02) item.show = null;
        else {
          const p = Math.min(1, (now - show.begin) / show.ms);
          item.value = show.from + (show.to - show.from) * p;
          item.seek(item.value, item.pinned);
          if (p < 1) moving = true; else { item.show = null; item.idle = item.goal; }
          return;
        }
      }
      if (item.idle !== null) { if (Math.abs(item.goal - item.idle) < .004) return; item.idle = null; }
      const gap = item.goal - item.value;
      if (!gap && !item.fresh) return;
      item.value = item.fresh || Math.abs(gap) < .0006 ? item.goal : item.value + gap * follow;
      item.fresh = false;
      item.seek(item.value, item.pinned);
      if (item.value !== item.goal) moving = true;
    });
    if (moving) scrubFrame = requestAnimationFrame(runScrubs); else scrubLast = 0;
  }
  const wakeScrubs = (): void => { if (!scrubFrame) scrubFrame = requestAnimationFrame(runScrubs); };
  const settleScrub = (item: any): void => {
    if (!item.card) return;
    item.top = parseFloat(getComputedStyle(item.card).top) || 0;
    item.lead = item.track ? (parseFloat(getComputedStyle(item.track).getPropertyValue('--lead')) || 0) * innerHeight / 100 : 0;
  };
  function scrub(element: Element, seek: (value: number, pinned: boolean) => void, { rest = 1, onRest }: any = {}): ScrubHandle {
    const card = element.closest('.plate-card');
    const item: any = { element, seek, card, track: element.closest('.plate'), top: 0, lead: 0, live: false, fresh: true, value: 0, goal: 0, show: null, idle: null, peek: null, pinned: false };
    const settle = (): void => { if (onRest) onRest(); else seek(rest, false); };
    scrubs.push(item);
    engine(element, {
      start: () => { item.live = true; item.fresh = true; item.idle = null; settleScrub(item); wakeScrubs(); },
      stop: () => { item.live = false; item.show = null; item.peek = null; },
      still: () => { if (!canAnimate() && !document.hidden) settle(); },
    });
    return {
      get pinned() { return item.pinned; },
      peek(value: number) {
        if (!item.live || performance.now() - scrolledAt < 350) return;
        item.peek = value; item.show = null; item.idle = null;
        wakeScrubs();
      },
      release() { if (item.peek === null) return; item.peek = null; wakeScrubs(); },
      play(ms: number, from = 0, to = 1) {
        if (!item.live) { settle(); return; }
        if (item.peek !== null) { item.peek = null; item.goal = measureScrub(item); }
        item.show = { begin: performance.now(), ms, from, to, goal: item.goal }; item.idle = null;
        wakeScrubs();
      },
      halt() { item.show = null; item.idle = item.goal; },
      go(value: number) {
        const box = item.track.getBoundingClientRect();
        scrollWindowTo(scrollY + box.top - item.top + item.lead + (box.height - (card as HTMLElement).offsetHeight - item.lead) * (.03 + value * .87), canAnimate());
      },
    };
  }
  window.addEventListener('scroll', () => { scrolledAt = performance.now(); scrubs.forEach(item => { item.peek = null; }); wakeScrubs(); }, { passive: true });
  window.addEventListener('resize', () => { scrubs.forEach(item => { item.fresh = true; settleScrub(item); }); wakeScrubs(); }, { passive: true });

  app.engine = engine;
  app.scrub = scrub;
  app.hold = (value: boolean): void => { held = value; refreshEngines(); };
  app.canAnimate = canAnimate;
  app.setTheme = setTheme;
  app.setMotion = setMotion;
  app.toggleTheme = (event?: Event): void => toggleTheme(event);
  app.refreshEngines = refreshEngines;

  /* 作品分类 */
  const filterButtons = $$<HTMLButtonElement>('.filters button');
  const projectNodes = $$<HTMLElement>('[data-project][data-categories]');
  const count = $('#project-count'), plates = $('.plates');
  function applyFilter(key: string): void {
    let shown = 0;
    projectNodes.forEach(node => {
      const match = key === 'all' || (node.dataset.categories || '').split(' ').includes(key);
      node.hidden = !match;
      if (match) shown += 1;
    });
    filterButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === key)));
    plates.dataset.filter = key;
    measureOpenings();
    count.textContent = `${t('showing')} ${shown} / ${projectNodes.length}`;
  }
  filterButtons.forEach(button => button.addEventListener('click', () => {
    applyFilter(button.dataset.filter || 'all');
    if (canAnimate() && plates.animate) plates.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' });
  }));

  /* 对话框：统一的打开与带动画的关闭 */
  function openDialog(dialog: HTMLDialogElement): void {
    if (dialog.open) return;
    dialog.classList.remove('closing');
    dialog.showModal();
    document.body.style.overflow = 'hidden';
  }
  function closeDialog(dialog: HTMLDialogElement): void {
    if (!dialog.open || dialog.classList.contains('closing')) return;
    const finish = (): void => { dialog.classList.remove('closing'); dialog.close(); };
    if (!canAnimate()) { finish(); return; }
    dialog.classList.add('closing');
    setTimeout(finish, 260);
  }
  $$<HTMLDialogElement>('dialog').forEach(dialog => {
    dialog.addEventListener('cancel', event => { event.preventDefault(); closeDialog(dialog); });
    dialog.addEventListener('click', event => { if (event.target === dialog) closeDialog(dialog); });
    dialog.addEventListener('close', () => { if (!$$<HTMLDialogElement>('dialog').some(d => d.open)) document.body.style.overflow = ''; });
  });

  /* 项目详情 */
  const projectDialog = $<HTMLDialogElement>('#project-dialog');
  const projectContent = $('#project-dialog-content');
  const icon = (name: string): string => `<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;
  function fillProject(id: string): boolean {
    const project = getProject(id, lang);
    if (!project) return false;
    const features = Array.isArray(project.features) ? project.features : [];
    const topics = project.topics || project.tags;
    const sources = project.sources || [];
    projectContent.innerHTML = `
<p class="detail-status">${escHtml(project.status)}</p>
<h2 id="detail-title">${escHtml(project.name)}</h2>
<p class="detail-tagline">${escHtml(project.tagline)}</p>
<p class="detail-description">${escHtml(project.description)}</p>
<dl class="detail-features">${features.map(([title, body]: [string, string]) => `<div><dt>${escHtml(title)}</dt><dd>${escHtml(body)}</dd></div>`).join('')}</dl>
<p class="detail-note">${escHtml(project.note)}</p>
<h3 class="detail-section">${escHtml(t('topicsLabel'))}</h3>
<ul class="tag-list">${topics.map((topic: string) => `<li>${escHtml(topic)}</li>`).join('')}</ul>
${sources.length ? `<h3 class="detail-section">${escHtml(t('sourceReading'))}</h3><div class="detail-sources">${sources.map(([label, url]: [string, string]) => `<a href="${escHtml(url)}" target="_blank" rel="noopener noreferrer">${escHtml(label)}${icon('up')}</a>`).join('')}</div>` : ''}
<div class="detail-actions"><a class="button button-solid" href="${escHtml(project.url)}" target="_blank" rel="noopener noreferrer">${escHtml(t('detailLink'))}${icon('up')}</a>${project.site && project.site !== project.url ? `<a class="button" href="${escHtml(project.site)}" target="_blank" rel="noopener noreferrer">${escHtml(t('officialSite'))}${icon('up')}</a>` : ''}${id === 'psychology' ? `<button class="button detail-gallery" type="button">${escHtml(t('galleryOpen'))}${icon('image')}</button>` : ''}</div>`;
    projectDialog.scrollTop = 0;
    return true;
  }
  function showProject(id: string, from?: Element | null): void {
    const card = from && from.closest('.plate-card');
    const title = card ? $<HTMLElement>('h3', card) : null;
    if (!title || !canAnimate() || typeof (document as any).startViewTransition !== 'function') { if (fillProject(id)) openDialog(projectDialog); return; }
    title.style.viewTransitionName = 'project-name';
    root.classList.add('morphing');
    const clear = (): void => { title.style.viewTransitionName = ''; const head = $('#detail-title'); if (head) head.style.viewTransitionName = ''; root.classList.remove('morphing'); };
    const moving = (document as any).startViewTransition(() => {
      title.style.viewTransitionName = '';
      if (!fillProject(id)) return;
      openDialog(projectDialog);
      const head = $('#detail-title');
      if (head) head.style.viewTransitionName = 'project-name';
    });
    moving.finished.then(clear, clear);
    moving.ready.catch(() => {});
  }
  document.addEventListener('click', event => {
    const trigger = (event.target as Element).closest('[data-detail]') as HTMLElement | null;
    if (trigger) { event.preventDefault(); showProject(trigger.dataset.detail || '', trigger); }
  });
  $('.dialog-close').addEventListener('click', () => closeDialog(projectDialog));

  /* 桌面端截图 */
  const galleryDialog = $<HTMLDialogElement>('#gallery-dialog');
  const galleryFrame = $('.gallery-frame', galleryDialog), galleryTabs = $$<HTMLButtonElement>('.gallery-tabs button', galleryDialog);
  const showShot = (index: number): void => { galleryFrame.scrollTo({ left: index * galleryFrame.clientWidth, behavior: canAnimate() ? 'smooth' : 'auto' }); };
  galleryTabs.forEach((tab, index) => tab.addEventListener('click', () => showShot(index)));
  galleryFrame.addEventListener('scroll', () => {
    const at = Math.round(galleryFrame.scrollLeft / Math.max(1, galleryFrame.clientWidth));
    galleryTabs.forEach((tab, index) => tab.setAttribute('aria-pressed', String(index === at)));
  }, { passive: true });
  const openGallery = (): void => openDialog(galleryDialog);
  document.addEventListener('click', event => {
    if ((event.target as Element).closest('.index-gallery, .detail-gallery')) { if (projectDialog.open) projectDialog.close(); openGallery(); }
  });
  $('.gallery-close').addEventListener('click', () => closeDialog(galleryDialog));

  /* 快捷导航 */
  const commandDialog = $<HTMLDialogElement>('#command-dialog');
  const commandInput = $<HTMLInputElement>('#command-input');
  const commandResults = $('#command-results');
  let commands: any[] = [], selected = 0;
  const external: Record<string, string> = { github: qi.github, bilibili: qi.bilibili, studio: qi.studio };
  function renderCommands(): void {
    commands = searchCommands(commandInput.value, lang);
    selected = Math.min(selected, Math.max(0, commands.length - 1));
    commandResults.innerHTML = commands.length
      ? commands.map((item, index) => `<button type="button" class="command-item" role="option" id="cmd-${index}" data-index="${index}" aria-selected="${index === selected}"><span>${escHtml(item.label)}</span><span>${escHtml(item.hint)}</span></button>`).join('')
      : `<p class="command-empty">${escHtml(t('cmdEmpty'))}</p>`;
    commandInput.setAttribute('aria-activedescendant', commands.length ? `cmd-${selected}` : '');
    const active = $(`#cmd-${selected}`);
    if (active) active.scrollIntoView({ block: 'nearest' });
  }
  function scrollToSection(id: string): void {
    const target = document.getElementById(id);
    if (target) scrollToElement(target, canAnimate());
  }
  function runCommand(item: any): void {
    if (!item) return;
    commandDialog.close();
    const id: string = item.id;
    if (id.startsWith('project:')) { showProject(id.slice(8)); return; }
    if (id === 'email') { window.location.href = 'mailto:' + qi.mail; return; }
    if (external[id]) { window.open(external[id], '_blank', 'noopener'); return; }
    if (id === 'theme') { toggleTheme(); return; }
    if (id === 'motion') { setMotion(!state.motion); return; }
    if (id === 'language') { location.href = (languageToggle.getAttribute('href') || '') + (location.hash || ''); return; }
    if (id === 'lab') { scrollToSection('byte-lab'); return; }
    if (id === 'int3') { app.breakpoint(); return; }
    scrollToSection(id);
  }
  function openCommands(): void {
    commandInput.value = '';
    selected = 0;
    renderCommands();
    openDialog(commandDialog);
    commandInput.focus();
  }
  $('.command-trigger').addEventListener('click', openCommands);
  $('.command-close').addEventListener('click', () => closeDialog(commandDialog));
  commandInput.addEventListener('input', () => { selected = 0; renderCommands(); });
  commandInput.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (commands.length) { selected = (selected + (event.key === 'ArrowDown' ? 1 : -1) + commands.length) % commands.length; renderCommands(); }
    } else if (event.key === 'Enter') { event.preventDefault(); runCommand(commands[selected]); }
  });
  commandResults.addEventListener('click', event => {
    const item = (event.target as Element).closest('.command-item') as HTMLElement | null;
    if (item) runCommand(commands[Number(item.dataset.index)]);
  });
  document.addEventListener('keydown', event => {
    const target = event.target as Element | null;
    const typing = target && target.closest && target.closest('input, textarea, [contenteditable="true"]');
    if ((event.key === 'k' || event.key === 'K') && (event.metaKey || event.ctrlKey)) { event.preventDefault(); commandDialog.open ? closeDialog(commandDialog) : openCommands(); }
    else if (event.key === '/' && !typing && !$$<HTMLDialogElement>('dialog').some(d => d.open)) { event.preventDefault(); openCommands(); }
  });

  /* 字节观察器 */
  const byteGrid = $('#byte-grid');
  if (byteGrid) {
    const bytes = Array.from(new TextEncoder().encode(data.byteQuote)).slice(0, 28);
    const buttons = $$<HTMLButtonElement>('button', byteGrid);
    const scan = $<HTMLButtonElement>('#byte-scan');
    let current = 0, scanTimer = 0;
    const char = (value: number): string => value === 32 ? '␠' : String.fromCharCode(value);
    function inspect(index: number, focus = false): void {
      current = index;
      const value = bytes[index];
      buttons.forEach((button, i) => { button.setAttribute('aria-pressed', String(i === index)); button.tabIndex = i === index ? 0 : -1; });
      $('#byte-offset').textContent = `0x${index.toString(16).padStart(2, '0').toUpperCase()}`;
      $('#byte-hex').textContent = value.toString(16).padStart(2, '0').toUpperCase();
      $('#byte-bin').textContent = value.toString(2).padStart(8, '0');
      $('#byte-char').textContent = char(value);
      if (focus) buttons[index].focus();
    }
    function stopScan(): void { clearInterval(scanTimer); scanTimer = 0; scan.disabled = false; }
    buttons.forEach((button, index) => {
      button.addEventListener('pointermove', event => { if (!scanTimer && index !== current && event.pointerType === 'mouse' && (event.movementX || event.movementY)) inspect(index); });
      button.addEventListener('focus', () => { if (!scanTimer) inspect(index); });
      button.addEventListener('click', () => { stopScan(); inspect(index); });
    });
    byteGrid.addEventListener('keydown', event => {
      const row = getComputedStyle(byteGrid).gridTemplateColumns.split(' ').length;
      const moves: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: row, ArrowUp: -row, Home: -current, End: bytes.length - 1 - current };
      if (!(event.key in moves)) return;
      event.preventDefault();
      stopScan();
      inspect(Math.max(0, Math.min(bytes.length - 1, current + moves[event.key])), true);
    });
    scan.addEventListener('click', () => {
      stopScan();
      scan.disabled = true;
      let index = 0;
      inspect(0);
      scanTimer = window.setInterval(() => {
        index += 1;
        if (index >= bytes.length) { stopScan(); inspect(0); return; }
        inspect(index);
      }, canAnimate() ? 110 : 30);
    });
    inspect(0);
  }

  /* 复制 GitHub 地址 */
  const copyButton = $<HTMLButtonElement>('#copy-profile');
  if (copyButton) {
    const copyLabel = $('#copy-label');
    copyButton.addEventListener('click', async () => {
      const text = qi.mail;
      let ok = false;
      try { await navigator.clipboard.writeText(text); ok = true; } catch {
        const area = document.createElement('textarea');
        area.value = text; area.setAttribute('readonly', ''); area.style.position = 'fixed'; area.style.opacity = '0';
        document.body.append(area); area.select();
        try { ok = document.execCommand('copy'); } catch { ok = false; }
        area.remove();
      }
      copyLabel.textContent = ok ? t('copied') : t('copyFail');
      copyButton.classList.toggle('done', ok);
      setTimeout(() => { copyLabel.textContent = t('copy'); copyButton.classList.remove('done'); }, 2200);
    });
  }

  document.addEventListener('visibilitychange', refreshEngines);
}
