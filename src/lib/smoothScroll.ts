/** 页面内平滑滚动：不依赖浏览器原生 smooth，由 requestAnimationFrame 自己驱动。 */

interface ActiveScroll {
  frame: number;
  stop: () => void;
}

interface InertiaScroll {
  target: number;
  current: number;
  last: number;
  frame: number;
  stalls: number;
  restore: () => void;
}

let active: ActiveScroll | null = null;
let inertia: InertiaScroll | null = null;

const SCROLL_KEYS = new Set(['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' ']);

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** 只判断系统偏好；站点动效开关通过调用方传入的 animate 控制。 */
export function scrollBehaviorFor(animate: boolean): ScrollBehavior {
  return animate && !prefersReducedMotion() ? 'smooth' : 'instant';
}

function cancelActiveScroll(): void {
  if (!active) return;
  const current = active;
  active = null;
  cancelAnimationFrame(current.frame);
  current.stop();
}

function stopInertia(): void {
  if (!inertia) return;
  const current = inertia;
  inertia = null;
  cancelAnimationFrame(current.frame);
  current.restore();
}

function maxScrollTop(): number {
  const doc = document.documentElement;
  return Math.max(0, Math.max(doc.scrollHeight, document.body.scrollHeight) - window.innerHeight);
}

/** 临时关掉 CSS 的 scroll-behavior，保证即时滚动不会再次被浏览器接管。 */
function scrollInstant(top: number): void {
  const root = document.documentElement;
  const previous = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';
  window.scrollTo(0, top);
  root.style.scrollBehavior = previous;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function scrollWindowTo(top: number, animate = true): void {
  const target = Math.max(0, Math.min(maxScrollTop(), top));
  const from = window.scrollY || document.documentElement.scrollTop || 0;
  const shouldAnimate = animate && !prefersReducedMotion();

  cancelActiveScroll();
  stopInertia();
  if (!shouldAnimate || Math.abs(target - from) < 1) {
    scrollInstant(target);
    return;
  }

  const root = document.documentElement;
  const previousBehavior = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';

  const distance = target - from;
  const duration = Math.min(1050, Math.max(460, 360 + Math.sqrt(Math.abs(distance)) * 10));
  const start = performance.now();

  const onUserIntent = (event: Event): void => {
    if (event.type === 'keydown' && !SCROLL_KEYS.has((event as KeyboardEvent).key)) return;
    cancelActiveScroll();
  };
  const stop = (): void => {
    root.style.scrollBehavior = previousBehavior;
    window.removeEventListener('wheel', onUserIntent);
    window.removeEventListener('touchstart', onUserIntent);
    window.removeEventListener('pointerdown', onUserIntent);
    window.removeEventListener('keydown', onUserIntent);
  };

  window.addEventListener('wheel', onUserIntent, { passive: true });
  window.addEventListener('touchstart', onUserIntent, { passive: true });
  window.addEventListener('pointerdown', onUserIntent, { passive: true });
  window.addEventListener('keydown', onUserIntent);

  const state: ActiveScroll = { frame: 0, stop };
  active = state;

  const tick = (now: number): void => {
    if (active !== state) return;
    const progress = Math.min(1, Math.max(0, (now - start) / duration));
    if (progress >= 1) {
      active = null;
      window.scrollTo(0, target);
      stop();
      return;
    }
    window.scrollTo(0, from + distance * easeInOutCubic(progress));
    state.frame = requestAnimationFrame(tick);
  };
  state.frame = requestAnimationFrame(tick);
}

/** 锚点/快捷导航共用入口：尊重 scroll-margin，统一走窗口滚动动画。 */
export function scrollToElement(target: Element, animate = true): void {
  const marginTop = parseFloat(window.getComputedStyle(target).scrollMarginTop) || 0;
  const top = (window.scrollY || document.documentElement.scrollTop || 0) + target.getBoundingClientRect().top - marginTop;
  scrollWindowTo(top, animate);
}

/** 弹窗、命令面板和自己的纵向滚动区域交给浏览器原生滚动。 */
function hasScrollableAncestor(target: EventTarget | null): boolean {
  let node = target instanceof Element ? target : null;
  while (node && node !== document.body && node !== document.documentElement) {
    const overflowY = window.getComputedStyle(node).overflowY;
    if ((overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay') && node.scrollHeight > node.clientHeight + 1) {
      return true;
    }
    if (node.tagName === 'TEXTAREA' || node.tagName === 'SELECT') return true;
    node = node.parentElement;
  }
  return false;
}

/**
 * 滚轮惯性：接管网页本身的滚轮位移，由 requestAnimationFrame 逐帧逼近目标。
 * 触摸、键盘、滚动条、横向滚动区域、弹窗和减弱动效都直接让给原生行为。
 */
export function enableInertialScroll(canAnimate: () => boolean): () => void {
  const apply = (state: InertiaScroll, value: number): void => {
    window.scrollTo(0, value);
    state.current = window.scrollY || document.documentElement.scrollTop || 0;
  };

  const tick = (now: number): void => {
    const state = inertia;
    if (!state) return;
    if (!canAnimate() || document.querySelector('dialog[open]')) {
      stopInertia();
      return;
    }
    const dt = Math.min(0.05, Math.max(0.001, (now - state.last) / 1000));
    state.last = now;
    state.target = Math.min(state.target, maxScrollTop());
    const remaining = state.target - state.current;
    if (Math.abs(remaining) < 1) {
      apply(state, state.target);
      stopInertia();
      return;
    }
    const before = state.current;
    apply(state, state.current + remaining * (1 - Math.exp(-dt * 7.2)));
    state.stalls = Math.abs(state.current - before) < 0.05 ? state.stalls + 1 : 0;
    if (state.stalls >= 4) {
      stopInertia();
      return;
    }
    state.frame = requestAnimationFrame(tick);
  };

  const onWheel = (event: WheelEvent): void => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const dy = event.deltaY;
    if (!dy || Math.abs(event.deltaX) > Math.abs(dy)) return;
    if (!canAnimate() || document.querySelector('dialog[open]') || hasScrollableAncestor(event.target)) return;

    event.preventDefault();
    const delta = dy * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1);
    cancelActiveScroll();

    const y = window.scrollY || document.documentElement.scrollTop || 0;
    const max = maxScrollTop();
    if (!inertia) {
      const root = document.documentElement;
      const previousBehavior = root.style.scrollBehavior;
      root.style.scrollBehavior = 'auto';
      inertia = {
        target: y,
        current: y,
        last: performance.now(),
        frame: 0,
        stalls: 0,
        restore: () => { root.style.scrollBehavior = previousBehavior; },
      };
      inertia.frame = requestAnimationFrame(tick);
    }
    inertia.target = Math.max(0, Math.min(max, inertia.target + delta));
  };

  const onPointerDown = (): void => stopInertia();
  const onTouchStart = (): void => stopInertia();
  const onKeyDown = (event: KeyboardEvent): void => {
    if (SCROLL_KEYS.has(event.key)) stopInertia();
  };

  window.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('pointerdown', onPointerDown, { passive: true });
  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('keydown', onKeyDown);

  return () => {
    window.removeEventListener('wheel', onWheel);
    window.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('touchstart', onTouchStart);
    window.removeEventListener('keydown', onKeyDown);
    stopInertia();
  };
}
