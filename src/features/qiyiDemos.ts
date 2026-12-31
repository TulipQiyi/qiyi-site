import type { SiteApp } from './runtime';

const clamp = (value: number, low = 0, high = 1): number => Math.max(low, Math.min(high, value));
const part = (value: number, from: number, to: number): number => clamp((value - from) / (to - from));
const smooth = (value: number): number => { const x = clamp(value); return x * x * (3 - 2 * x); };

/* 三个 Qiyi 项目的演示：progress 从 0 到 1 由滚动位置换算，
   seek 只负责把那一刻的画面画出来，所以往下滚是播放，往上滚是倒放 */
function initPsychology(app: SiteApp, root: HTMLElement): void {
  const { $, $$ } = app;
  const q1 = $<HTMLElement>('.pv-q1', root);
  const q2 = $<HTMLElement>('.pv-q2', root);
  const calc = $<HTMLElement>('.pv-calc', root);
  const result = $<HTMLElement>('.pv-result', root);
  const fill = $<HTMLElement>('.pv-progress-fill', root);
  const qnum = $<HTMLElement>('.pv-progress-num b', root);
  const opts1 = $$<HTMLElement>('.pv-opt', q1);
  const opts2 = $$<HTMLElement>('.pv-opt', q2);
  const score = $<HTMLElement>('.pv-score b', root);
  const dims = $$<HTMLElement>('.pv-dims i', root);

  const render = (q: number): void => {
    const sel1 = smooth(part(q, .035, .2));
    const pick1 = q <= .035 ? -1 : Math.min(3, Math.floor(sel1 * 4.0001));
    opts1.forEach((opt, index) => opt.classList.toggle('is-on', index === pick1));

    const out1 = smooth(part(q, .225, .29));
    q1.style.opacity = (1 - out1).toFixed(3);
    q1.style.transform = `translate3d(0,${(-out1 * 26).toFixed(2)}%,0) scale(${(1 - out1 * .035).toFixed(3)})`;
    q1.style.visibility = out1 >= .999 ? 'hidden' : 'visible';

    const in2 = smooth(part(q, .30, .38));
    const out2 = smooth(part(q, .46, .525));
    q2.style.opacity = (in2 * (1 - out2)).toFixed(3);
    q2.style.transform = `translate3d(0,${((1 - in2) * 26 - out2 * 26).toFixed(2)}%,0) scale(${(1 - out2 * .035).toFixed(3)})`;
    q2.style.visibility = in2 <= .001 || out2 >= .999 ? 'hidden' : 'visible';

    const sel2 = smooth(part(q, .345, .46));
    const pick2 = q <= .345 ? -1 : Math.min(3, Math.floor(sel2 * 4.0001));
    opts2.forEach((opt, index) => opt.classList.toggle('is-on', index === pick2));

    const inC = smooth(part(q, .54, .605));
    const outC = smooth(part(q, .655, .71));
    calc.style.opacity = (inC * (1 - outC)).toFixed(3);
    calc.style.transform = `translate3d(0,${((1 - inC) * 26 - outC * 24).toFixed(2)}%,0) scale(${(1 - outC * .03).toFixed(3)})`;
    calc.style.visibility = inC <= .001 || outC >= .999 ? 'hidden' : 'visible';

    const inR = smooth(part(q, .725, .83));
    result.style.opacity = inR.toFixed(3);
    result.style.transform = `translate3d(0,${((1 - inR) * 26).toFixed(2)}%,0) scale(${(.97 + inR * .03).toFixed(3)})`;
    result.style.visibility = inR <= .001 ? 'hidden' : 'visible';

    fill.style.transform = `scaleX(${(.04 + .96 * smooth(part(q, .02, .86))).toFixed(4)})`;
    const question = Math.min(9, 1 + Math.round(part(q, .04, .72) * 8));
    qnum.textContent = String(question).padStart(2, '0');

    const ringP = smooth(part(q, .79, .95));
    score.textContent = String(Math.round(12 * ringP)).padStart(2, '0');

    dims.forEach((bar, index) => {
      const p = smooth(part(q, .82 + index * .02, .955 + index * .02));
      bar.style.transform = `scaleX(${(.06 + .94 * p).toFixed(3)})`;
    });

    root.dataset.step = String(q < .27 ? 0 : q < .56 ? 1 : q < .74 ? 2 : 3);
  };

  app.scrub(root, render, { rest: 1 });
}

function initXinguang(app: SiteApp, root: HTMLElement): void {
  const { $, $$ } = app;
  const chars = $$<HTMLElement>('.pv-char', root);
  const composer = $<HTMLElement>('.pv-xg-composer', root);
  const thread = $<HTMLElement>('.pv-xg-thread', root);
  const reply = $<HTMLElement>('.pv-thread-reply', root);
  const send = $<HTMLElement>('.pv-xg-send', root);
  const bottle = $<SVGElement>('.pv-bottle', root);
  const sea = $<HTMLElement>('.pv-sea', root);
  const waves = $$<SVGPathElement>('.pv-wave', root);

  const render = (q: number): void => {
    const typed = smooth(part(q, .045, .30));
    const reveal = Math.round(typed * chars.length);
    chars.forEach((char, index) => char.classList.toggle('on', index < reveal));
    send.classList.toggle('is-on', typed >= .999);

    const outC = smooth(part(q, .56, .62));
    composer.style.opacity = (1 - outC).toFixed(3);
    composer.style.transform = `translate3d(0,${(-outC * 14).toFixed(2)}%,0) scale(${(1 - outC * .035).toFixed(3)})`;
    composer.style.visibility = outC >= .999 ? 'hidden' : 'visible';

    const inT = smooth(part(q, .60, .70));
    thread.style.opacity = inT.toFixed(3);
    thread.style.transform = `translate3d(0,${((1 - inT) * 20).toFixed(2)}%,0)`;
    thread.style.visibility = inT <= .001 ? 'hidden' : 'visible';

    const inR = smooth(part(q, .66, .78));
    reply.style.opacity = inR.toFixed(3);
    reply.style.transform = `translate3d(0,${((1 - inR) * 26).toFixed(2)}%,0)`;

    const drop = smooth(part(q, .32, .64));
    const seaW = sea.clientWidth || 300, seaH = sea.clientHeight || 300;
    const x = (drop - .5) * seaW * .12 + Math.sin(q * 20) * 3;
    const y = drop * seaH * .43 + Math.sin(q * 18) * seaH * .016;
    bottle.style.opacity = smooth(part(q, .24, .33)).toFixed(3);
    bottle.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${(-8 + drop * 16 + Math.sin(q * 14) * 3).toFixed(2)}deg)`;

    waves.forEach((wave, index) => {
      const dir = index % 2 ? 1 : -1;
      wave.style.transform = `translate3d(${(dir * q * (38 + index * 14)).toFixed(1)}px,${(Math.sin(q * 12 + index) * 3).toFixed(1)}px,0)`;
    });

    root.dataset.step = String(q < .30 ? 0 : q < .63 ? 1 : 2);
  };

  app.scrub(root, render, { rest: 1 });
}

function initAuth(app: SiteApp, root: HTMLElement): void {
  const { $, $$ } = app;
  const stage = $<HTMLElement>('.pv-auth-stage', root);
  const svg = $<SVGSVGElement>('.pv-auth-links', root);
  const lines = $$<SVGPathElement>('.pv-auth-line', root);
  const sites = $$<HTMLElement>('.pv-site', root);
  const dots = $$<HTMLElement>('.pv-token-dot', root);
  const sessions = sites.map((site) => $<HTMLElement>('.pv-session', site));
  const hub = $<HTMLElement>('.pv-hub', root);
  const claims = $$<HTMLElement>('.pv-claim', root);
  const roles = $$<HTMLElement>('.pv-role', root);
  const count = $<HTMLElement>('.pv-session-count', root);
  const logout = $<HTMLElement>('.pv-logout', root);
  const meter = $<HTMLElement>('.pv-session-meter', root);
  let points: { x: number; y: number }[] = [];
  let cx = 0, cy = 0;
  let last = 0;

  const measure = (): void => {
    const width = stage.clientWidth, height = stage.clientHeight;
    cx = width / 2; cy = height / 2;
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    points = sites.map((site) => ({ x: site.offsetLeft, y: site.offsetTop }));
    lines.forEach((line, index) => {
      const point = points[index];
      if (point) line.setAttribute('d', `M${cx.toFixed(1)} ${cy.toFixed(1)}L${point.x.toFixed(1)} ${point.y.toFixed(1)}`);
    });
  };

  const render = (q: number): void => {
    last = q;
    const hubIn = smooth(part(q, 0, .12));
    hub.style.transform = `translate(-50%,-50%) scale(${(.9 + .1 * hubIn).toFixed(3)})`;
    hub.style.setProperty('--pulse', Math.sin(part(q, .34, .62) * Math.PI).toFixed(3));

    sites.forEach((site, index) => {
      const sIn = smooth(part(q, .02 + index * .03, .14 + index * .03));
      const draw = smooth(part(q, .06 + index * .035, .24 + index * .035));
      site.style.opacity = sIn.toFixed(3);
      site.style.visibility = sIn <= .001 ? 'hidden' : 'visible';
      site.style.transform = `translate(-50%,-50%) translateY(${((1 - sIn) * 7).toFixed(2)}px) scale(${(.94 + .06 * sIn).toFixed(3)})`;
      const line = lines[index];
      if (line) {
        line.style.strokeDashoffset = String(1 - draw);
        line.style.opacity = (.25 + .75 * draw).toFixed(3);
      }
      const flow = clamp(part(q, .34, .62) * 1.6 - index * .08);
      const point = points[index] || { x: cx, y: cy };
      const dot = dots[index];
      if (dot) {
        dot.style.transform = `translate3d(${((point.x - cx) * (1 - flow)).toFixed(1)}px,${((point.y - cy) * (1 - flow)).toFixed(1)}px,0)`;
        dot.style.opacity = q >= .34 && q <= .62 && flow > 0 && flow < 1 ? Math.sin(flow * Math.PI).toFixed(3) : '0';
      }
      const session = smooth(part(q, .52 + index * .02, .60 + index * .02));
      if (sessions[index]) sessions[index].style.opacity = session.toFixed(3);
      site.dataset.session = session > .5 ? 'on' : 'off';
    });

    if (count) count.textContent = String(sites.filter((site) => site.dataset.session === 'on').length);
    claims.forEach((claim, index) => {
      const on = smooth(part(q, .54 + index * .04, .62 + index * .04)) > .5;
      claim.classList.toggle('on', on);
    });
    roles.forEach((role, index) => {
      const p = smooth(part(q, .68 + index * .035, .77 + index * .035));
      role.style.opacity = p.toFixed(3);
      role.style.transform = `translate3d(${((1 - p) * 8).toFixed(2)}px,0,0)`;
    });
    const logoutPulse = part(q, .82, .98);
    logout.style.opacity = (.55 + .45 * smooth(logoutPulse)).toFixed(3);
    logout.classList.toggle('is-on', q >= .82);
    meter.classList.toggle('is-on', q >= .52);
    root.dataset.step = String(q < .26 ? 0 : q < .52 ? 1 : q < .72 ? 2 : 3);
  };

  measure();
  app.scrub(root, render, { rest: 1 });
  if ('ResizeObserver' in window) {
    let raf = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => { measure(); render(last); });
    });
    observer.observe(stage);
  }
}

export function initQiyiDemos(app: SiteApp): void {
  app.$$<HTMLElement>('.pv').forEach((root) => {
    if (root.dataset.visual === 'psychology') initPsychology(app, root);
    else if (root.dataset.visual === 'xinguang') initXinguang(app, root);
    else if (root.dataset.visual === 'auth') initAuth(app, root);
  });
}
