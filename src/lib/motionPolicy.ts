export type MotionTier = 'off' | 'lite' | 'full';
export type ThemeMethod = 'instant' | 'ripple' | 'wipe' | 'view-transition';

export function tier({ reduced = false, memory = 0, cores = 0, saveData = false }: { reduced?: boolean; memory?: number; cores?: number; saveData?: boolean } = {}): MotionTier {
  if (reduced) return 'off';
  if (saveData || (memory > 0 && memory <= 4) || (cores > 0 && cores <= 4)) return 'lite';
  return 'full';
}

export class ReentryGate {
  delay: number;
  seen = false;
  inside = false;
  leftAt: number | null = null;
  constructor(delay = 2200) { this.delay = delay; }
  enter(now: number): boolean {
    if (this.inside) return false;
    const replay = !this.seen || (this.leftAt !== null && now - this.leftAt >= this.delay);
    this.inside = true; this.seen = true; this.leftAt = null;
    return replay;
  }
  leave(now: number): void {
    if (!this.inside) return;
    this.inside = false; this.leftAt = now;
  }
}

export function damping(dt: number, rate: number): number {
  return 1 - Math.exp(-Math.max(0, Math.min(dt, 1 / 30)) * rate);
}

export function smoothstep(value: number): number {
  const x = Math.max(0, Math.min(1, value));
  return x * x * (3 - 2 * x);
}

export function scrollStrength(speed: number, idle = 0): number {
  return smoothstep((Math.abs(speed) - .12) / .53) * Math.exp(-Math.max(0, idle - 48) / 55);
}

export function edgeDepth(top: number, bottom: number, viewport: number, inset = 0, direction = 1): { amount: number; side: number } {
  const band = Math.max(90, Math.min(150, viewport * .16));
  const anchor = Math.min(Math.max(0, bottom - top) * .5, 56);
  const above = 1 - smoothstep((bottom - anchor - inset) / band);
  const below = 1 - smoothstep((viewport - top - anchor) / band);
  return { amount: direction === 0 ? 0 : direction < 0 ? above : below, side: direction < 0 ? -1 : 1 };
}

export function themeMethod({ motion = true, reduced = false, hidden = false, viewTransition = false, touch = false }: { motion?: boolean; reduced?: boolean; hidden?: boolean; viewTransition?: boolean; touch?: boolean } = {}): ThemeMethod {
  if (!motion || reduced || hidden) return 'instant';
  if (touch) return 'ripple';
  return viewTransition ? 'view-transition' : 'wipe';
}

export interface RectLike { left: number; right: number; top: number; bottom: number; width: number; height: number; }

export function revealCircle(rect: RectLike | null | undefined, viewport: { width: number; height: number }): { x: number; y: number; radius: number } {
  const visible = Boolean(rect) && rect!.bottom > 0 && rect!.top < viewport.height && rect!.right > 0 && rect!.left < viewport.width;
  const x = visible ? rect!.left + rect!.width / 2 : viewport.width / 2;
  const y = visible ? rect!.top + rect!.height / 2 : viewport.height / 2;
  return { x, y, radius: Math.hypot(Math.max(x, viewport.width - x), Math.max(y, viewport.height - y)) };
}

export const policy = { tier, ReentryGate, damping, scrollStrength, edgeDepth, themeMethod, revealCircle };
