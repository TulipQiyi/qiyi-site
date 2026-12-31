import type { SiteApp } from './runtime';

export function initDemos(app: SiteApp): void {
  const { $, $$, t, canAnimate, engine, scrub, policy, hover } = app;
  const { track, springs, strings, tilt, link, cue, clamp, able } = hover;
  const part = (value: number, from: number, to: number): number => clamp((value - from) / (to - from));
  const smooth = (value: number): number => { const x = clamp(value); return x * x * (3 - 2 * x); };
  const press = (buttons: Element[], match: (button: any) => boolean): void => buttons.forEach(button => button.setAttribute('aria-pressed', String(match(button))));
  const sampler = (path: SVGPathElement, n: number): [number, number][] => {
    const length = path.getTotalLength();
    return Array.from({ length: n + 1 }, (_, i) => { const p = path.getPointAtLength(length * i / n); return [p.x, p.y]; });
  };
  const along = (points: [number, number][], s: number): [number, number] => points[Math.max(0, Math.min(points.length - 1, Math.round(s * (points.length - 1))))];
  const trail = (points: [number, number][], s: number, length: number): string => {
    const d: string[] = [];
    for (let k = 6; k >= 0; k--) { const [x, y] = along(points, Math.max(0, s - length * k / 6)); d.push(`${d.length ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`); }
    return d.join('');
  };
  const dial = (area: Element, demo: () => { peek: (x: number) => void; release: () => void }, from = 0, to = 1): void => {
    track(area, { move: ({ x }) => demo().peek(from + (to - from) * clamp(x)), leave: () => demo().release() });
    cue(area, t('cue.scrub'));
  };

  /* NeriPlayer：一张概览加六个难点，叠成七张卡片，一张盖一张，每张里的图跟着进度演 */
  const np = $('.np');
  if (np) {
    const cards = [$('.np-home', np), $('.np-ios', np), $('.np-usb', np), ...$$('.np-rest .np-card', np)];
    const phones = $$<HTMLElement>('.np-phone', np);
    const clock = $('.np-clock', np), dac: any = $('.np-dac', np), links: any = $('.np-links', np), label = $('.np-state', np);
    const perMinute = 44100 * 50e-6 * 60, far = 118;
    const book: any = $('.duo-book', np), flap: any = $('.duo-flap', np), base: any = $('.duo-base', np), half: any = $('.duo-half', np), poses = $$('.duo-says span', np);
    const race = $$('.np-race p', np).map(row => ({ fill: $('.dk-fill', row) as HTMLElement, time: $('b:not(.dk-fill)', row) as HTMLElement, rate: Number((row as HTMLElement).dataset.rate) }));
    const seconds = ($('.np-race', np) as HTMLElement).dataset.sec || '';
    const box = $('.np-box', np), dots = $$<HTMLElement>('.np-pipe i', box), screens = $$<HTMLImageElement>('.np-screen img', box);
    const songs = $('.np-count', np), songFill = $('.np-fill', np) as HTMLElement, killed = $('.np-track em', np) as HTMLElement;
    const reveal = (fill: HTMLElement, share: number): void => {
      const hidden = ((1 - share) * 100).toFixed(2);
      fill.style.transform = `translateX(-${hidden}%)`;
      (fill.firstElementChild as HTMLElement).style.transform = `translateX(${hidden}%)`;
    };
    let text = '';
    const say = (value: string): void => { if (value !== text) { text = value; label.textContent = value; } };
    const arts: ((q: number) => void)[] = [
      q => {
        const open = smooth(part(q, 0, .5)), lift = smooth(part(q, .3, .95));
        phones.forEach((phone, i) => { const side = [-1, 1, 0][i]; phone.style.transform = `translate(${(side * 96 * open).toFixed(2)}%,${((side ? 1 - lift : -lift) * 3).toFixed(2)}%) rotate(${(side * 5 * open).toFixed(2)}deg)`; });
      },
      q => {
        const open = smooth(part(q, .1, .46)), stand = smooth(part(q, .64, .8)), turn = open * 180;
        flap.style.transform = `rotateY(${(-turn).toFixed(2)}deg)`;
        flap.style.setProperty('--dim', (Math.sin(open * Math.PI) * .5).toFixed(3));
        base.style.borderRadius = `${(1 - part(open, .2, .7)) * 9}% 0 0 ${(1 - part(open, .2, .7)) * 9}% / ${(1 - part(open, .2, .7)) * 6}% 0 0 ${(1 - part(open, .2, .7)) * 6}%`;
        book.style.transform = `translateX(${(open * 50).toFixed(2)}%) rotateX(${(stand * 34).toFixed(2)}deg) scale(${(1 - stand * .12).toFixed(4)})`;
        book.style.opacity = (1 - part(stand, .25, .75)).toFixed(3);
        half.style.opacity = part(stand, .25, .75).toFixed(3);
        half.style.transform = `translateX(-50%) rotateX(${((1 - stand) * -24).toFixed(2)}deg) scale(${(.92 + stand * .08).toFixed(4)})`;
        const at = stand > .5 ? 2 : open > .5 ? 1 : 0;
        poses.forEach((pose, i) => pose.classList.toggle('on', i === at));
      },
      q => {
        const minutes = part(q, 0, .66) * 60, back = smooth(part(q, .72, .88)), offset = minutes / 60 * far * (1 - back);
        dac.style.transform = `translateX(${offset.toFixed(2)}px)`;
        links.style.transform = `skewX(${(Math.atan(offset / 60) * 180 / Math.PI).toFixed(3)}deg)`;
        say(back > .5 ? clock.dataset.lock || '' : (clock.dataset.free || '').replace('{m}', String(Math.round(minutes))).replace('{n}', Math.round(minutes * perMinute).toLocaleString('en-US')));
      },
      q => race.forEach(({ fill, time, rate }) => {
        const done = part(q, .04, .92);
        reveal(fill, rate / 13.4 * done);
        time.textContent = seconds.replace('{n}', (rate * done).toFixed(1));
      }),
      q => { $('.np-merge', np).dataset.step = String(q < .14 ? 0 : q < .34 ? 1 : q < .54 ? 2 : q < .76 ? 3 : 4); },
      q => {
        const turn = Math.min(3, Math.floor(q / .23)), run = turn < 3 ? part(q, turn * .23, turn * .23 + .19) : part(q, .69, .94);
        const go = part(run, 0, .42), out = part(run, .56, .92), denied = turn === 3 && run > .5;
        box.dataset.step = String(turn);
        box.classList.toggle('denied', denied);
        dots[0].style.transform = `translateX(${((turn === 3 ? go - part(run, .5, .8) * .5 : go) * 100).toFixed(2)}%)`;
        dots[0].style.opacity = run <= .02 || (turn < 3 && run > .56) ? '0' : '1';
        dots[1].style.transform = `translateX(${(out * 100).toFixed(2)}%)`;
        dots[1].style.opacity = turn < 3 && run > .56 && run < .98 ? '1' : '0';
        const shown = Math.min(2, turn < 3 && run < .9 ? turn - 1 : turn);
        screens.forEach((screen, i) => { screen.style.opacity = i <= Math.max(0, shown) ? '1' : '0'; });
      },
      q => {
        const done = Math.round((part(q, .04, .42) * .55 + part(q, .62, .96) * .45) * 40) / 40;
        reveal(songFill, done);
        killed.style.opacity = q < .42 || q >= .64 ? '0' : '1';
        songs.textContent = (songs.dataset.text || '').replace('{n}', (done * 1000).toLocaleString('en-US', { maximumFractionDigits: 0 }));
      },
    ];
    const rail = document.createElement('ol');
    rail.className = 'np-rail';
    const stops = cards.map((card, i) => {
      const item = document.createElement('li'), button = document.createElement('button');
      button.type = 'button';
      button.textContent = ($('.np-name', card).textContent || '');
      button.addEventListener('click', () => deck.go((i + (i ? .12 : .4)) / cards.length));
      item.append(button); rail.append(item);
      return button;
    });
    $('.plate[data-project="neri"] .plate-copy').append(rail);
    const deck = scrub(np, (value, pinned) => {
      if (!pinned) { cards.forEach(card => { (card as HTMLElement).style.transform = ''; (card as HTMLElement).style.visibility = ''; }); return; }
      const at = value * cards.length, last = cards.length - 1;
      cards.forEach((card, i) => {
        const enter = i ? smooth(part(at, i - .28, i)) : 1, cover = i < last ? smooth(part(at, i + .72, i + 1)) : 0;
        const el = card as HTMLElement;
        el.style.visibility = enter <= 0 || cover >= 1 ? 'hidden' : 'visible';
        el.style.transform = `translate3d(0,${((1 - enter) * 104).toFixed(2)}%,0) scale(${(1 - cover * .06).toFixed(4)})`;
        arts[i](part(at, i, i + (i < last ? .72 : .9)));
        stops[i].style.setProperty('--q', part(at, i, i + 1).toFixed(3));
        stops[i].setAttribute('aria-current', String(at >= i - .14 && (i === last || at < i + .86)));
      });
    });
    const singles = cards.map((card, i) => scrub(card, (value, pinned) => { if (!pinned) arts[i](value); }, { rest: [1, .55, .7][i] || 1 }));
    cards.forEach((card, i) => {
      if (!i) return;
      const area = $('.np-art,.np-clock', card);
      const stage = { peek: (x: number) => (deck.pinned ? deck.peek((i + x * (i < cards.length - 1 ? .72 : .9)) / cards.length) : singles[i].peek(x)), release: () => { deck.release(); singles[i].release(); } };
      dial(area, () => stage);
    });
    const shelf = $('.np-phones', np), lean = springs(phones.length + 2, values => phones.forEach((phone, i) => {
      const v = values[i], x = values[phones.length], y = values[phones.length + 1], size = Math.hypot(x, y);
      (phone.style as any).translate = v || size ? `0 ${(-v * 5).toFixed(2)}%` : '';
      (phone.style as any).scale = v ? (1 + v * .045).toFixed(4) : '';
      (phone.style as any).rotate = size < .004 ? '' : `${(-y / size).toFixed(3)} ${(x / size).toFixed(3)} 0 ${(size * 9).toFixed(2)}deg`;
    }), { k: 130, c: 14 });
    track(shelf, {
      move({ x, y }) {
        const at = [.18, .82, .5];
        phones.forEach((_, i) => { lean.to[i] = Math.exp(-Math.pow((x - at[i]) / .17, 2)); });
        lean.to[phones.length] = x * 2 - 1; lean.to[phones.length + 1] = y - .5;
        lean.go();
      },
      leave: lean.zero,
    });
  }

  /* 去人声：原曲里先单独留下人声，再换成只剩伴奏 */
  const vs = $('.vs');
  if (vs) {
    const buttons = $$<HTMLButtonElement>('.vs-modes button', vs), voice: any = $('.vs-voice', vs), back: any = $('.vs-back', vs), bars = $$<HTMLElement>('.vs-speed i', vs);
    const show = (mode: string): void => { vs.dataset.mode = mode; press(buttons, button => button.dataset.mode === mode); };
    const free = (): void => { vs.classList.remove('scrubbing'); voice.style.transform = ''; back.style.transform = ''; };
    buttons.forEach(button => button.addEventListener('click', () => { free(); show(button.dataset.mode || 'mix'); }));
    scrub(vs, value => {
      vs.classList.add('scrubbing');
      const alone = smooth(part(value, .14, .34)), swap = smooth(part(value, .5, .74));
      back.style.transform = `scaleY(${(1 - .98 * alone * (1 - swap)).toFixed(4)})`;
      voice.style.transform = `scaleY(${(1 - .98 * swap).toFixed(4)})`;
      show(value < .24 ? 'mix' : value < .62 ? 'voice' : 'back');
      bars[0].style.transform = `scaleX(${part(value, .1, .9).toFixed(4)})`;
      bars[1].style.transform = `scaleX(${(.313 * part(value, .1, .9)).toFixed(4)})`;
    }, { onRest: () => { free(); show('mix'); bars.forEach(bar => { bar.style.transform = ''; }); } });
    const wave = $('.vs-wave', vs), lanes = [voice, back].map(svg => { const path = $('path', svg) as SVGPathElement, full = path.getAttribute('d') || ''; return { path, full, bars: Array.from(full.matchAll(/M([\d.]+) ([\d.]+)l(-?[\d.]+) (-?[\d.]+)h([\d.]+)/g), item => item.slice(1).map(Number)) }; });
    const swell = springs(2, ([on, at]) => lanes.forEach(({ path, full, bars: rods }) => {
      if (on < .004) { path.setAttribute('d', full); return; }
      path.setAttribute('d', rods.map(([x, y, dx, dy, w]) => { const k = 1 + on * (.42 * Math.exp(-Math.pow((x - at) / 46, 2)) - .3), a = (dx * k).toFixed(1), b = (dy * k).toFixed(1); return `M${x} ${y}l${a} ${b}h${w}l${(-dx * k).toFixed(1)} ${(-dy * k).toFixed(1)}z`; }).join(''));
    }), { k: 150, c: 17 });
    track(wave, {
      move({ x, y }) {
        if (!swell.to[0]) swell.now[1] = x * 640;
        swell.to[0] = 1; swell.to[1] = x * 640; swell.go();
        wave.dataset.solo = y < .5 ? 'voice' : 'back';
      },
      leave() { swell.to[0] = 0; swell.go(); if (!canAnimate()) lanes.forEach(({ path, full }) => path.setAttribute('d', full)); delete wave.dataset.solo; },
    });
    wave.addEventListener('click', event => { const box = wave.getBoundingClientRect(); free(); show(vs.dataset.mode !== 'mix' ? 'mix' : event.clientY < box.top + box.height / 2 ? 'voice' : 'back'); });
  }

  /* 逐字歌词：进度走过每个字的起点就点亮，走完一句换下一句 */
  const la = $('.la');
  if (la) {
    const marks = $('.la-marks', la), whole = $('.la-whole', la);
    const lines = $$('.la-line', la).map(node => ({ node, words: $$<HTMLElement>('span', node), end: Number(node.dataset.end), at: $$('span', node).map(word => Number(word.dataset.at)) }));
    const total = lines.reduce((sum, line) => sum + line.end, 0);
    let current = -1, shown = -1, bars: HTMLElement[] = [];
    function open(index: number): void {
      current = index; shown = -1;
      const line = lines[index];
      lines.forEach((item, i) => { item.node.classList.toggle('now', i === index); item.words.forEach(word => word.classList.toggle('sung', i < index)); });
      marks.textContent = '';
      bars = line.at.map((at, i) => {
        const bar = document.createElement('span'), next = line.at[i + 1] === undefined ? line.end : line.at[i + 1];
        bar.style.left = `${at / line.end * 100}%`;
        bar.style.width = `calc(${(next - at) / line.end * 100}% - 3px)`;
        marks.append(bar);
        return bar;
      });
    }
    function light(time: number): void {
      const line = lines[current];
      let count = 0;
      while (count < line.at.length && line.at[count] <= time) count += 1;
      if (count === shown) return;
      shown = count;
      line.words.forEach((word, i) => word.classList.toggle('sung', i < count));
      bars.forEach((bar, i) => bar.classList.toggle('sung', i < count));
      whole.style.opacity = count ? '1' : '.5';
    }
    const demo = scrub(la, value => {
      let time = part(value, .03, .97) * total, index = 0;
      while (index < lines.length - 1 && time >= lines[index].end) { time -= lines[index].end; index += 1; }
      if (index !== current) open(index);
      light(value < .03 ? -1 : time);
    }, { onRest: () => { open(0); light(99); lines.forEach(line => line.words.forEach(word => word.classList.add('sung'))); } });
    const stage = $('.la-stage', la), spot = new Map<Element, number>();
    let before = 0, playing = false;
    lines.forEach(line => { line.words.forEach((word, i) => spot.set(word, .03 + .94 * (before + line.at[i] + .02) / total)); before += line.end; });
    stage.addEventListener('pointerover', event => { const at = spot.get(event.target as Element); if (at === undefined || (event as PointerEvent).pointerType === 'touch' || playing || !able()) return; demo.peek(at); });
    stage.addEventListener('click', event => { const at = spot.get(event.target as Element); if (at === undefined || !able()) return; playing = true; demo.play((1 - at) * total * 1000, at, 1); });
    stage.addEventListener('pointerleave', () => { playing = false; demo.release(); });
    cue(stage, t('cue.word'));
  }

  /* NeriPlayer Desktop：窗口打开，收进托盘后界面整个卸掉，再点开回到原处；底下的声音一直没断 */
  const dk = $('.dk');
  if (dk) {
    const home = $('.dk-home', dk), player = $('.dk-player', dk), gone: any = $('.dk-gone', dk), state = $('.dk-state', dk);
    const runs = $$<HTMLElement>('.dk-ui b', dk), fill: any = $('.dk-fill', dk), head = $('.dk-head', dk);
    const spans = runs.map(run => [Number(run.style.getPropertyValue('--a')), Number(run.style.getPropertyValue('--b'))]);
    let said = '';
    const demo = scrub(dk, value => {
      const come = smooth(part(value, 0, .2)), time = part(value, .16, .94);
      const away = smooth(part(time, spans[0][1] - .1, spans[0][1])) * (1 - smooth(part(time, spans[1][0], spans[1][0] + .1)));
      const size = (.86 + .14 * come) * (1 - .82 * away), shade = (1 - part(away, .55, 1)).toFixed(3);
      home.style.transform = `translate(${(away * 46).toFixed(2)}%,${(away * 78 + (1 - come) * 8).toFixed(2)}%) scale(${size.toFixed(4)})`;
      player.style.transform = `translate(${((1 - come) * 14 + away * 8).toFixed(2)}%,${(away * 44 + (1 - come) * 6).toFixed(2)}%) scale(${size.toFixed(4)})`;
      home.style.opacity = player.style.opacity = shade;
      gone.style.opacity = part(away, .8, 1).toFixed(3);
      runs.forEach((run, i) => run.style.setProperty('--q', part(time, spans[i][0], spans[i][1]).toFixed(4)));
      const left = ((1 - time) * 100).toFixed(2);
      fill.style.transform = `translateX(-${left}%)`;
      (fill.firstElementChild as HTMLElement).style.transform = `translateX(${left}%)`;
      head.style.transform = `translateX(${(time * 100).toFixed(2)}%)`;
      const text = time < spans[0][1] - .05 ? dk.dataset.open || '' : time < spans[1][0] ? dk.dataset.free || '' : dk.dataset.back || '';
      if (text !== said) { said = text; state.textContent = text; }
    });
    tilt($('.dk-stage', dk), [[home, 5, -10], [player, 8, 16]]);
    dial($('.dk-rule', dk).parentNode as Element, () => ({ peek: x => demo.peek(x), release: demo.release }), .06, .94);
  }

  /* ONO：拆开一条撤回通知，把消息序号改成 1，外面四层长度从里到外重算，再交给客户端 */
  const pb = $('.pb');
  if (pb) {
    const bytes = $$<HTMLElement>('.pb-bytes span', pb), boxes = $$<HTMLElement>('.pb-box', pb), steps = $$<HTMLElement>('.pb-steps li', pb);
    const old = bytes.map(byte => byte.textContent || ''), first = boxes.map(box => bytes.findIndex(byte => byte.dataset.f === box.dataset.f));
    const when: Record<number, number> = { 6: .54, 5: .63, 4: .69, 3: .75, 1: .81 };
    let drawn = '';
    const demo = scrub(pb, value => {
      const read = Math.floor(part(value, .05, .44) * (bytes.length + 1));
      const changed = Object.keys(when).filter(key => value >= when[Number(key)]);
      const step = value < .05 ? 0 : value < .48 ? 1 : value < .6 ? 2 : value < .86 ? 3 : 4, now = `${read},${changed.length},${step}`;
      if (now === drawn) return;
      drawn = now;
      pb.dataset.step = String(step);
      steps.forEach((item, i) => item.classList.toggle('on', i === step));
      bytes.forEach((byte, i) => {
        const edit = byte.dataset.new !== undefined && changed.includes(byte.dataset.f || '');
        byte.classList.toggle('on', i === read - 1);
        byte.classList.toggle('read', i < read);
        byte.classList.toggle('new', edit && byte.dataset.new !== '');
        byte.classList.toggle('gone', edit && byte.dataset.new === '');
        byte.textContent = edit && byte.dataset.new ? byte.dataset.new : old[i];
      });
      boxes.forEach((box, i) => { box.classList.toggle('seen', read > first[i]); box.classList.toggle('new', changed.includes(box.dataset.f || '')); });
    });
    $('.pb-run', pb).addEventListener('click', () => demo.play(6400));
    link(pb, [...bytes, ...boxes.slice().reverse()], node => (node as HTMLElement).dataset.f);
  }

  /* WeKit：功能落在框架上，框架去宿主里找方法；宿主升级，名字全换，框架再找一遍，找不到的那个单独停掉 */
  const wk = $('.wk');
  if (wk) {
    const items = $$<HTMLElement>('.wk-items li', wk), jobs = $$('.wk-jobs li', wk), cells = $$<HTMLElement>('.wk-host span', wk), wires = $$<SVGPathElement>('.wk-host path', wk), say = $('.wk-say', wk);
    const names = cells.map(cell => [cell.dataset.old || '', cell.textContent || '']);
    const ends = wires.map(wire => (['a', 'b'] as const).map(key => (wire.dataset[key] || '').split(',').map(Number)));
    const busy = [0, 1, 2, 2, 1, 4], columns = 8;
    let fresh = true, said = -1;
    const demo = scrub(wk, value => {
      const step = value < .17 ? 0 : value < .35 ? 1 : value < .43 ? 2 : value < .58 ? 3 : value < .83 ? 4 : 5;
      items.forEach((item, i) => { const down = smooth(part(value, i * .018, .07 + i * .018)); item.style.transform = `translateY(${((1 - down) * -36).toFixed(2)}%)`; item.style.opacity = down.toFixed(3); });
      const back = part(value, .43, .46), turn = part(value, .45, .56) * (columns + 1);
      fresh = value >= .5;
      cells.forEach((cell, i) => {
        const text = names[i][i % columns < turn - 1 ? 1 : 0], column = i % columns;
        if (cell.textContent !== text) cell.textContent = text;
        cell.classList.toggle('flip', turn > 0 && turn < columns + 1 && column >= turn - 2 && column < turn - .5);
        const key = fresh ? cell.dataset.b : cell.dataset.a, at = key === undefined ? 0 : fresh ? part(value, .6 + Number(key) * .028, .67 + Number(key) * .028) : part(value, .18 + Number(key) * .02, .25 + Number(key) * .02) * (1 - back);
        cell.classList.toggle('hit', key !== undefined && at > .96);
      });
      wires.forEach((wire, i) => {
        const end = ends[i][fresh ? 1 : 0], q = fresh ? smooth(part(value, .6 + i * .028, .67 + i * .028)) : smooth(part(value, .18 + i * .02, .25 + i * .02)) * (1 - back), x = Number(wire.dataset.x);
        wire.setAttribute('d', q > 0 ? `M${x} 0L${(x + (end[0] - x) * q).toFixed(2)} ${(end[1] * q).toFixed(2)}` : `M${x} 0`);
        items[i].classList.toggle('off', step === 5 && wire.dataset.miss !== undefined);
      });
      if (step === said) return;
      said = step;
      wk.dataset.step = String(step);
      say.textContent = wk.dataset[`say${step + 1}`] || '';
      jobs.forEach((job, i) => job.classList.toggle('on', i === busy[step]));
    });
    $('.wk-run', wk).addEventListener('click', () => demo.play(5200, .4));
    link(wk, [...items, ...cells], node => (node as HTMLElement).dataset.k || (fresh ? (node as HTMLElement).dataset.b : (node as HTMLElement).dataset.a) || null);
    const mates = new MutationObserver(() => { const hot = $('.wk-items .hot', wk); wires.forEach(wire => wire.classList.toggle('hot', Boolean(hot) && wire.dataset.k === hot.dataset.k)); });
    items.forEach(item => mates.observe(item, { attributes: true, attributeFilter: ['class'] }));
  }

  /* KNHV：一次 CPUID 引发的 VM-exit 往返 */
  const kn = $('.kn');
  if (kn) {
    const labels = $$<HTMLElement>('.kn-layer', kn), slabs = $$<SVGGElement>('.kn-slab', kn).reverse(), packet: any = $('.kn-packet', kn), beam: any = $('.kn-beam', kn), status = $('.kn-status', kn);
    const floors = [104, 272, 440], begin = .26;
    const path: [number, number][] = [[0, 0], [.14, 0], [.3, 1], [.42, 1], [.54, 2], [.62, 2], [.74, 1], [.82, 1], [.95, 0], [1, 0]];
    const says: [number, number, string][] = [[.03, -1, kn.dataset.in || ''], [.24, 0, 'cpuid  eax=1'], [.48, 1, kn.dataset.exit || ''], [.68, 2, 'VMCS'], [.86, 1, kn.dataset.handle || ''], [2, 0, kn.dataset.resume || '']];
    const demo = scrub(kn, value => {
      const push = smooth(part(value, .02, .22)), lift = smooth(part(value, 0, .16));
      slabs[0].style.transform = `translateY(${((1 - lift) * 118).toFixed(2)}px)`;
      slabs[1].style.transform = `translate(${((1 - push) * -150).toFixed(2)}px,${((1 - push) * 69).toFixed(2)}px)`;
      slabs[1].style.opacity = labels[1].style.opacity = part(push, .3, .8).toFixed(3);
      slabs[2].style.transform = `translateY(${((1 - lift) * -78).toFixed(2)}px)`;
      const run = part(value, begin, .98), next = Math.max(1, path.findIndex(item => item[0] >= run)), [from, a] = path[next - 1], [to, b] = path[next];
      const y = floors[a] + (floors[b] - floors[a]) * smooth(part(run, from, to));
      const [, active, words] = value < .12 ? [0, -1, kn.dataset.before || ''] : says.find(item => run < item[0])!;
      packet.style.transform = `translate(210px,${y.toFixed(1)}px)`;
      packet.style.opacity = active < 0 ? '0' : '1';
      beam.style.transform = `scaleY(${((y - 104) / 336).toFixed(4)})`;
      [slabs, labels].forEach(list => list.forEach((node, i) => node.classList.toggle('active', i === active)));
      if (status.textContent !== words) status.textContent = words;
    }, { rest: .25 });
    $('.kn-run', kn).addEventListener('click', () => { status.setAttribute('aria-live', 'polite'); demo.play(4600, begin, 1); });
    [slabs, labels].forEach(list => list.forEach((node, i) => node.addEventListener('pointerenter', event => { if ((event as PointerEvent).pointerType !== 'touch' && able()) demo.peek(begin + (.98 - begin) * [.12, .38, .58][i]); })));
    $('.kn-scene', kn).addEventListener('pointerleave', () => demo.release());
  }

  /* AIGuard：数据包一直在流；滚动决定隧道是通的、熔断了，还是在靠心跳恢复 */
  const ag = $('.ag');
  if (ag) {
    const svgNS = 'http://www.w3.org/2000/svg';
    const label = $('.ag-label', ag), count = $('.ag-count', ag), tripButton = $('.ag-trip', ag);
    const block = $('.ag-block', ag), egress = $('.ag-egress', ag), ping: any = $('.ag-ping', ag), layer = $('.ag-packets', ag);
    const period = 2000, flow = 2800, leakCycle = 3200, leakRun = 1300;
    const route = sampler($<SVGPathElement>('.ag-route', ag), 260), leakRoute = sampler($<SVGPathElement>('.ag-leak', ag), 120);
    const cut = $<SVGPathElement>('.ag-wire-a', ag).getTotalLength() / $<SVGPathElement>('.ag-route', ag).getTotalLength();
    const streak = (cls: string): SVGPathElement => { const p = document.createElementNS(svgNS, 'path'); p.setAttribute('class', cls); layer.append(p); return p; };
    const packets = Array.from({ length: 7 }, () => ({ node: streak('ag-packet'), alpha: 1 }));
    const leak = { node: streak('ag-packet leak'), alpha: 0 };
    let mode = 'ok', frame = 0, lastHit = -1, leakClock = 0, leakLast = 0, rush = 1;
    function setMode(next: string, beats?: number): void {
      if (next !== mode) { mode = next; ag.dataset.state = next; label.textContent = ag.dataset[next] || ''; }
      const words = next === 'recover' ? `${beats} / 4` : '';
      if (count.textContent !== words) count.textContent = words;
    }
    const ease = (item: { node: SVGPathElement; alpha: number }, target: number, immediate?: boolean): void => { item.alpha = immediate ? target : item.alpha + (target - item.alpha) * .12; item.node.style.opacity = item.alpha.toFixed(3); };
    const edges = (s: number): number => Math.min(1, s / .06, (1 - s) / .06);
    function render(now: number, immediate = false): void {
      packets.forEach((packet, i) => {
        const s = (now / flow + i / packets.length) % 1;
        let target = edges(s);
        if (mode !== 'ok') target = s > cut ? 0 : Math.min(target, (cut - s) / .12) * (mode === 'recover' ? .5 : 1);
        packet.node.setAttribute('d', trail(route, s, .05));
        ease(packet, Math.max(0, target), immediate);
      });
      leakClock += Math.min(50, now - (leakLast || now)) * rush; leakLast = now;
      const clock = immediate ? now : leakClock, leakAt = (clock % leakCycle) / leakRun, cycle = Math.floor(clock / leakCycle);
      leak.node.setAttribute('d', trail(leakRoute, Math.min(1, leakAt), .09));
      ease(leak, leakAt < 1 ? Math.min(1, leakAt / .15) : 0, immediate);
      if (leakAt >= 1 && cycle !== lastHit) { lastHit = cycle; block.classList.remove('hit'); void (block as unknown as SVGGraphicsElement).getBBox(); block.classList.add('hit'); }
      const beat = (now % period) / 800;
      if (mode !== 'tripped' && beat <= 1) {
        const [x, y] = along(route, cut + (1 - cut) * beat);
        ping.setAttribute('cx', x.toFixed(1)); ping.setAttribute('cy', y.toFixed(1));
        ping.style.opacity = (Math.sin(beat * Math.PI) * .9).toFixed(3);
      } else ping.style.opacity = '0';
      egress.classList.toggle('flash', mode !== 'tripped' && now % period > 700 && now % period < 1300);
    }
    const demo = scrub(ag, value => {
      if (value < .2 || value > .86) setMode('ok');
      else if (value < .46) setMode('tripped');
      else setMode('recover', Math.min(4, Math.floor(part(value, .46, .86) * 4) + 1));
      if (!canAnimate()) render(900, true);
    });
    tripButton.addEventListener('click', () => demo.play(8200, .2));
    const direct = $('.ag-en0', ag);
    direct.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') { rush = 3; ag.dataset.rush = ''; } });
    direct.addEventListener('pointerleave', () => { rush = 1; delete ag.dataset.rush; });
    const tick = (now: number): void => { render(now); frame = requestAnimationFrame(tick); };
    engine(ag, { start: () => { frame = requestAnimationFrame(tick); }, stop: () => cancelAnimationFrame(frame), still: () => render(900, true) });
  }

  /* Kantodo：先出现一句话，再划出识别到的部分，然后列出结果 */
  const kt = $('.kt');
  if (kt) {
    const tasks = $$('.kt-task', kt);
    let index = 0, timer = 0;
    const show = (next: number, read: boolean): void => { index = next; tasks.forEach((task, i) => { task.classList.toggle('on', i === next); task.classList.toggle('read', i === next && read); }); };
    scrub(kt, value => {
      clearTimeout(timer);
      const at = Math.min(tasks.length - .001, value * tasks.length);
      show(Math.floor(at), at % 1 > .34 || value > .97);
    }, { rest: 0, onRest: () => show(index, true) });
    $('.kt-next', kt).addEventListener('click', () => {
      clearTimeout(timer);
      show((index + 1) % tasks.length, !canAnimate());
      timer = window.setTimeout(() => show(index, true), 900);
    });
    link(kt, $$('mark,dl div', kt), node => (node as HTMLElement).className.replace(/\s*hot\s*/, ''));
  }

  /* MacSteward：四个标签页依次演示；风扇一直转，滚动只换档位 */
  const fc = $('.fc');
  if (fc) {
    const blades: any = $('.fc-blades', fc), rpm = $('.fc-rpm', fc), desc = $('.fc-desc', fc), cmd = $('.fc-cmd', fc), buttons = $$<HTMLButtonElement>('.fc-profiles button', fc);
    const tabs = $$<HTMLButtonElement>('.fc-tabs [role="tab"]', fc), panes = $$<HTMLElement>('.fc-pane', fc), names = tabs.map(button => button.dataset.tab || '');
    const proc = $('.fc-pane[data-pane="proc"]', fc), clean = $('.fc-pane[data-pane="clean"]', fc), finder = $('.fc-pane[data-pane="finder"]', fc);
    const sparkLine: any = $('.fc-spark-line', proc), sparkArea: any = $('.fc-spark-area', proc), leakGb = $('.fc-leak-gb', proc), cpuPct = $('.fc-cpu-pct', proc);
    const mem: any = $('.fc-mem', clean), runButton = $('.fc-clean-run', clean), fw = $('.fc-fw', finder);
    let angle = 0, speed = .12, target = .12, push = 0, frame = 0, last = 0, tab = '', chosen: HTMLButtonElement | null = null, finderKey = '';
    function select(button: HTMLButtonElement): void {
      if (button === chosen) return;
      chosen = button;
      press(buttons, item => item === button);
      target = Number(button.dataset.level);
      fc.style.setProperty('--level', String(target));
      fc.dataset.profile = button.dataset.profile || '';
      rpm.textContent = button.dataset.rpm || ''; desc.textContent = button.dataset.desc || ''; cmd.textContent = button.dataset.profile || '';
      if (!canAnimate()) speed = target;
    }
    function spin(now: number): void {
      const dt = Math.min(.05, (now - (last || now)) / 1000);
      last = now;
      speed += (target - speed) * policy.damping(dt, 1.6);
      push *= Math.exp(-1.5 * dt);
      angle = (angle + dt * (40 + speed * 1300 + push)) % 360;
      blades.setAttribute('transform', `rotate(${angle.toFixed(2)})`);
      frame = requestAnimationFrame(spin);
    }
    engine(fc, { start: () => { last = 0; frame = requestAnimationFrame(spin); }, stop: () => cancelAnimationFrame(frame) });
    fc.style.setProperty('--level', String(target));
    const fan = $('.fc-fan', fc);
    let sweepX = 0, sweepY = 0, sweepAt = 0;
    fan.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch' || !able()) return;
      const box = fan.getBoundingClientRect(), rx = event.clientX - box.left - box.width / 2, ry = event.clientY - box.top - box.height / 2, gap = event.timeStamp - sweepAt;
      if (gap < 120) push = Math.max(-2600, Math.min(2600, push + (rx * (event.clientY - sweepY) - ry * (event.clientX - sweepX)) / Math.max(900, rx * rx + ry * ry) * 180));
      sweepX = event.clientX; sweepY = event.clientY; sweepAt = event.timeStamp;
    }, { passive: true });
    cue(fan, t('cue.fan'));
    const aim = ([x, y]: [number, number]): void => { fw.style.setProperty('--cx', `${x.toFixed(1)}px`); fw.style.setProperty('--cy', `${y.toFixed(1)}px`); };
    function center(element: Element, fy = .5): [number, number] {
      const box = element.getBoundingClientRect(), outer = fw.getBoundingClientRect(), k = fw.offsetWidth / outer.width || 1;
      return [(box.left - outer.left + box.width * .5) * k, (box.top - outer.top + box.height * fy) * k];
    }
    function openMenu(scene: string, [x, y]: [number, number]): { hot: HTMLElement; pick: HTMLElement } {
      const menu = $<HTMLElement>(`.fc-ctx[data-for="${scene}"]`, finder), sub = $<HTMLElement>('.fc-sub', menu), hot = $<HTMLElement>('.fc-hot', menu);
      const width = fw.clientWidth, height = fw.clientHeight;
      const left = Math.max(4, Math.min(x + 2, width - menu.offsetWidth - 4)), top = Math.max(4, Math.min(y + 2, height - menu.offsetHeight - 4));
      menu.style.left = `${left}px`; menu.style.top = `${top}px`;
      sub.style.top = `${Math.max(-top + 4, Math.min(hot.offsetTop - 4, height - 4 - sub.offsetHeight - top))}px`;
      menu.classList.toggle('flip', left + menu.offsetWidth + sub.offsetWidth + 4 > width);
      return { hot, pick: $<HTMLElement>('.fc-pick', sub) };
    }
    const scenes: Record<string, (q: number) => void> = {
      fan: q => select(buttons[Math.min(buttons.length - 1, Math.floor(q * buttons.length))]),
      proc: q => {
        const grow = part(q, 0, .42), points: string[] = [];
        for (let x = 0; x <= 120; x += 4) points.push(`${points.length ? 'L' : 'M'}${x} ${(27 - Math.pow(x / 120, 1.4) * 21 * grow - Math.sin(x / 9) * 1.4 * grow).toFixed(2)}`);
        sparkLine.setAttribute('d', points.join(''));
        sparkArea.setAttribute('d', `${points.join('')}V32H0Z`);
        leakGb.textContent = (.6 + 1.2 * grow).toFixed(1);
        proc.dataset.step = String(q < .46 ? 0 : q < .62 ? 1 : q < .78 ? 2 : 3);
        cpuPct.textContent = String(89 + Math.floor(q * 24) * 7 % 6);
      },
      clean: q => {
        clean.dataset.step = String(q < .2 ? 0 : q < .42 ? 1 : q < .78 ? 2 : 3);
        mem.textContent = (21.4 - 2.5 * smooth(part(q, .42, .76))).toFixed(1);
        runButton.textContent = q < .78 ? fc.dataset.run || '' : fc.dataset.done || '';
      },
      finder: q => {
        const at = Math.min(11, Math.floor(q * 12)), scene = at < 6 ? 'img' : 'bg', step = at % 6, key = `${scene}${step}${fw.clientWidth}`;
        if (key === finderKey) return;
        finderKey = key;
        const source = $<HTMLElement>(scene === 'img' ? '.fc-f-img i' : '.fc-f-doc', finder);
        finder.dataset.scene = scene;
        finder.dataset.step = String([0, 1, 2, 2, 3, 4][step]);
        finder.dataset.made = [scene === 'bg' ? 'webp' : '', scene === 'bg' && step === 5 ? 'doc' : '', scene === 'img' && step === 5 ? 'webp' : ''].filter(Boolean).join(' ');
        const from = center(source);
        if (!step) { aim(from); return; }
        const { hot, pick } = openMenu(scene, from);
        aim(center(step < 3 ? hot : pick, .55));
      },
    };
    function show(name: string, focus = false): void {
      if (name !== tab) {
        tab = name; fc.dataset.tab = name;
        tabs.forEach(button => { const on = button.dataset.tab === name; button.setAttribute('aria-selected', String(on)); button.tabIndex = on ? 0 : -1; });
        panes.forEach(pane => { const on = pane.dataset.pane === name; pane.classList.toggle('on', on); pane.toggleAttribute('inert', !on); });
      }
      if (focus) tabs[names.indexOf(name)].focus();
    }
    const demo = scrub(fc, value => {
      const at = Math.min(3.999, value * 4), name = names[Math.floor(at)];
      show(name);
      scenes[name](Math.min(1, at % 1 * 1.12));
    }, { onRest: () => { show(tab || 'fan'); scenes.proc(1); scenes.clean(1); finderKey = ''; scenes.finder(.38); } });
    const visit = (name: string, focus?: boolean): void => { const i = names.indexOf(name); show(name, focus); demo.play(name === 'finder' ? 9000 : 5200, i / 4 + .001, (i + .985) / 4); };
    tabs.forEach(button => button.addEventListener('click', () => visit(button.dataset.tab || '')));
    $('.fc-tabs', fc).addEventListener('keydown', event => {
      const step = ({ ArrowRight: 1, ArrowLeft: -1 } as Record<string, number>)[event.key];
      if (!step) return;
      event.preventDefault();
      visit(names[(names.indexOf(tab) + step + names.length) % names.length], true);
    });
    buttons.forEach(button => button.addEventListener('click', () => { demo.halt(); select(button); }));
    runButton.addEventListener('click', () => demo.play(4200, .53, .745));
    show('fan');
    const settle = (): void => { if (!canAnimate()) { finderKey = ''; scenes.finder(.38); } };
    if ('ResizeObserver' in window) new ResizeObserver(settle).observe(fw);
    if ((document as any).fonts) (document as any).fonts.ready.then(settle);
  }

  /* MicBypass：先看耳机掉到窄带的样子，再接管，请求在 AudioDeviceBroker 被置空，耳机留在 A2DP */
  const mb = $('.mb');
  if (mb) {
    const svgNS = 'http://www.w3.org/2000/svg';
    const layer = $('.mb-streaks', mb), block: any = $('.mb-block', mb), verdict: any = $('.mb-verdict', mb);
    const label = $('.mb-label', mb), profile = $('.mb-profile', mb), codec = $('.mb-codec-text', mb), linkEl = $('.mb-link', mb);
    const bars = $$<HTMLElement>('.mb-bars i', mb), buttons = $$<HTMLButtonElement>('.mb-modes button', mb);
    const reqPeriod = 3200, reqRun = 1000, flow = 2200;
    const req = sampler($<SVGPathElement>('.mb-req', mb), 80), audio = sampler($<SVGPathElement>('.mb-audio', mb), 140), mic = sampler($<SVGPathElement>('.mb-mic', mb), 140);
    const headsetMic = audio.slice().reverse();
    const streak = (cls: string): SVGPathElement => { const p = document.createElementNS(svgNS, 'path'); p.setAttribute('class', `mb-streak ${cls}`.trim()); layer.append(p); return p; };
    const lanes: { node: SVGPathElement; points: [number, number][]; offset: number; mode: string; alpha: number }[] = [
      ...[0, 1, 2].map(i => ({ node: streak(''), points: audio, offset: i / 3, mode: 'on' })),
      ...[0, 1].map(i => ({ node: streak(''), points: mic, offset: i / 2 + .25, mode: 'on' })),
      ...[0, 1].map(i => ({ node: streak('narrow'), points: audio, offset: i / 2, mode: 'off' })),
      { node: streak('narrow'), points: headsetMic, offset: .25, mode: 'off' },
    ].map(lane => Object.assign(lane, { alpha: lane.mode === 'on' ? 1 : 0 }));
    const request = { node: streak('req'), alpha: 0 };
    const shape = bars.map((_, i) => ({ env: .22 + .78 * Math.exp(-i / 13), f1: .0017 + (i % 5) * .0004, f2: .0031 + (i % 7) * .0003, p: i * 1.7, gain: 1 }));
    let mode = 'on', frame = 0, last = 0, lastReq = -1;
    const ease = (item: { node: SVGPathElement; alpha: number }, target: number, k: number): void => { item.alpha += (target - item.alpha) * k; item.node.style.opacity = item.alpha.toFixed(3); };
    const edges = (s: number): number => Math.max(0, Math.min(1, s / .08, (1 - s) / .08));
    function setMode(next: string): void {
      if (next === mode) return;
      mode = next; mb.dataset.mode = next;
      const on = next === 'on';
      label.textContent = on ? mb.dataset.stateOn || '' : mb.dataset.stateOff || '';
      codec.textContent = on ? mb.dataset.codecOn || '' : mb.dataset.codecOff || '';
      linkEl.textContent = on ? mb.dataset.linkOn || '' : mb.dataset.linkOff || '';
      profile.textContent = on ? 'A2DP' : 'HFP';
      press(buttons, button => button.dataset.mode === next);
    }
    function pulse(node: Element, cls: string): void { node.classList.toggle(cls, false); void (node as unknown as SVGGraphicsElement).getBBox(); node.classList.toggle(cls, true); }
    function render(now: number, k = 1): void {
      lanes.forEach(lane => {
        const s = (now / flow + lane.offset) % 1;
        lane.node.setAttribute('d', trail(lane.points, s, .08));
        ease(lane, lane.mode === mode ? edges(s) : 0, k);
      });
      const r = (now % reqPeriod) / reqRun, cycle = Math.floor(now / reqPeriod);
      request.node.setAttribute('d', trail(req, Math.min(1, r), .3));
      ease(request, r < 1 ? Math.min(1, r / .2) : 0, k);
      if (k < 1 && r >= 1 && cycle !== lastReq) { lastReq = cycle; pulse(verdict, 'flash'); if (mode === 'on') pulse(block, 'hit'); }
      bars.forEach((bar, i) => {
        const item = shape[i], target = mode === 'off' && i >= 13 ? .1 : 1;
        item.gain += (target - item.gain) * k;
        const wobble = .55 + .25 * Math.sin(now * item.f1 + item.p) + .2 * Math.sin(now * item.f2 + item.p * 2.3);
        bar.style.setProperty('--h', Math.max(.04, item.env * wobble * item.gain).toFixed(3));
      });
    }
    function tick(now: number): void {
      const dt = Math.min(.05, (now - (last || now)) / 1000);
      last = now;
      render(now, policy.damping(dt, 6));
      frame = requestAnimationFrame(tick);
    }
    const still = (): void => render(reqRun * .7, 1);
    scrub(mb, value => { setMode(value < .46 ? 'off' : 'on'); if (!canAnimate()) still(); });
    buttons.forEach(button => button.addEventListener('click', () => { setMode(button.dataset.mode || 'on'); if (!canAnimate()) still(); }));
    strings($('.mb-bars', mb), bars, (bar, v) => { (bar.style as any).scale = v ? `1 ${(1 + v * .7).toFixed(3)}` : ''; }, { reach: 1.8, feel: { k: 240, c: 12 } });
    engine(mb, { start: () => { last = 0; frame = requestAnimationFrame(tick); }, stop: () => cancelAnimationFrame(frame), still });
  }

  /* 听感：低音的两种处理轮流切换，点过之后交给用户 */
  const eq = $('.sd-eq');
  if (eq) {
    const buttons = $$('.seg button', eq);
    let timer = 0, touched = false;
    const show = (mode: string): void => { eq.dataset.mode = mode; press(buttons, button => button.dataset.mode === mode); };
    const next = (): void => { show(eq.dataset.mode === 'old' ? 'new' : 'old'); timer = window.setTimeout(next, 2600); };
    buttons.forEach(button => button.addEventListener('click', () => { touched = true; clearTimeout(timer); show(button.dataset.mode || 'new'); }));
    engine(eq, { start: () => { if (!touched) timer = window.setTimeout(next, 1500); }, stop: () => clearTimeout(timer) });
  }

  /* ChiralGrid：扫描线走过网格，依次标出两个手性碳 */
  const cg = $('.cg');
  if (cg) {
    const scan: any = $('.cg-scan', cg);
    scrub(cg, value => {
      const x = part(value, .05, .9) * 300;
      scan.setAttribute('x1', x.toFixed(1)); scan.setAttribute('x2', x.toFixed(1));
      cg.classList.toggle('scanning', x > 0 && x < 300);
      cg.dataset.step = String(x < 120 ? 0 : x < 175 ? 1 : 2);
    });
    const svg = $<SVGSVGElement>('.cg-svg', cg), ns = 'http://www.w3.org/2000/svg', cell = document.createElementNS(ns, 'rect'), cross = document.createElementNS(ns, 'g'), marks = $$<SVGTextElement>('.cg-labels text', cg);
    cell.setAttribute('class', 'cg-aim'); cell.setAttribute('width', '50'); cell.setAttribute('height', '50');
    cross.setAttribute('class', 'cg-lines'); cross.innerHTML = '<path/><path/>';
    $('.cg-grid', cg).after(cell, cross);
    track(svg, {
      move({ x, y }) {
        const px = clamp(x) * 300, py = Math.min(199.9, clamp(y) * 250), col = Math.min(5, Math.floor(px / 50)), row = Math.floor(py / 50), name = `${'ABCDEF'[col]}${row + 1}`;
        cell.setAttribute('x', String(col * 50)); cell.setAttribute('y', String(row * 50));
        cross.children[0].setAttribute('d', `M${px.toFixed(1)} 0V250`); cross.children[1].setAttribute('d', `M0 ${py.toFixed(1)}H300`);
        cg.classList.add('aiming');
        marks.forEach(mark => mark.classList.toggle('hot', mark.textContent === name[0] || mark.textContent === name[1]));
        hover.say(name);
      },
      leave() { cg.classList.remove('aiming'); marks.forEach(mark => mark.classList.remove('hot')); hover.hush(); },
    });
  }

  /* ChiralCaptcha：演示先点错一个，再选对；自己点过以后就不再演示 */
  const cc = $('.cc');
  if (cc) {
    const atoms = $$<HTMLElement>('.cc-atom', cc), prompt = $('.cc-prompt', cc), cursor = $('.cc-cursor', cc), stage = $('.cc-stage', cc);
    let touched = false, resetTimer = 0;
    const setState = (state: string): void => {
      cc.dataset.state = state;
      const words = state === 'pass' ? cc.dataset.pass || '' : state === 'fail' ? cc.dataset.fail || '' : cc.dataset.prompt || '';
      if (prompt.textContent !== words) prompt.textContent = words;
    };
    const take = (): void => { touched = true; cc.classList.remove('demo'); prompt.setAttribute('aria-live', 'polite'); };
    atoms.forEach(atom => atom.addEventListener('click', () => {
      take();
      if (cc.dataset.state !== 'idle') setState('idle');
      atom.setAttribute('aria-pressed', String(atom.getAttribute('aria-pressed') !== 'true'));
    }));
    $('.cc-verify', cc).addEventListener('click', () => {
      take();
      const ok = atoms.every(atom => (atom.getAttribute('aria-pressed') === 'true') === atom.hasAttribute('data-chiral'));
      setState(ok ? 'pass' : 'fail');
      clearTimeout(resetTimer);
      if (!ok) resetTimer = window.setTimeout(() => { if (cc.dataset.state === 'fail') setState('idle'); }, 1600);
    });
    tilt($('.cc-card', cc), [[stage, 11, 0]]);
    const script: [number, number, number[], string][] = [[.14, 3, [], 'idle'], [.24, 3, [3], 'idle'], [.36, 3, [3], 'fail'], [.46, 1, [], 'idle'], [.58, 1, [1], 'idle'], [.68, 2, [1], 'idle'], [.8, 2, [1, 2], 'idle'], [2, 2, [1, 2], 'pass']];
    let drawn: [number, number, number[], string] | null = null;
    scrub(cc, value => {
      const now = script.find(item => value < item[0])!;
      if (touched || now === drawn) return;
      drawn = now;
      const [, at, picked, state] = now, atom = atoms[at];
      const place = `translate3d(${atom.offsetLeft + atom.offsetWidth / 2}px,${atom.offsetTop + atom.offsetHeight / 2}px,0)`;
      cursor.style.setProperty('--at', place); cursor.style.transform = place;
      cc.classList.toggle('demo', state !== 'pass');
      press(atoms, item => picked.includes(atoms.indexOf(item as HTMLElement)));
      setState(state);
    }, { onRest: () => { if (touched) return; drawn = null; cc.classList.remove('demo'); press(atoms, () => false); setState('idle'); } });
  }
}
