// Diagram engine and drill cards, shared by index.html and school.html.
const $ = s => document.querySelector(s);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('cage:' + k)) ?? d } catch { return d } }, set(k, v) { try { localStorage.setItem('cage:' + k, JSON.stringify(v)) } catch {} } };

// Content is built by script, so the browser cannot find the #section itself. Jump now and again once images and fonts have loaded.
function toHash() {
  const go = () => document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
  if (!location.hash) return;
  let moved = false; for (const e of ['wheel', 'touchstart', 'keydown']) addEventListener(e, () => moved = true, { once: true, passive: true });
  const again = () => document.fonts.ready.then(() => requestAnimationFrame(() => moved || go()));
  go(); document.readyState === 'complete' ? again() : addEventListener('load', again, { once: true });
}
let autoplay = !still || store.get('play', false);

/* ---------- pitch boards ---------- */
const at = (a, b, c, t) => c ? [(1-t)*(1-t)*a[0]+2*t*(1-t)*c[0]+t*t*b[0], (1-t)*(1-t)*a[1]+2*t*(1-t)*c[1]+t*t*b[1]] : [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t];
const ease = t => t < .5 ? 2*t*t : 1 - 2*(1-t)*(1-t);

// Turn a drill into start positions plus from/to tracks for every step.
function compile(d) {
  const pos = {};
  for (const k of ['me', 'fl', 'fr', 'b']) if (d.start[k]) pos[k] = d.start[k];
  for (const k of ['opp', 'm', 'bag']) (d.start[k] || []).forEach((p, i) => pos[k + i] = p.slice(0, 2));
  const start = { ...pos };
  const steps = d.steps.map(([text, moves, ms]) => {
    const tracks = [];
    for (const [who, x, y, style, cx, cy] of moves) {
      const from = pos[who], to = [x, y], c = cx === undefined ? null : [cx, cy];
      tracks.push({ who, from, to, c, style });
      pos[who] = to;
      if (style === 'd') {
        const len = Math.hypot(x-from[0], y-from[1]) || 1;
        // Short "hold" moves keep the ball in front of the last direction.
        const off = len < 6 ? [pos.b[0]-from[0], pos.b[1]-from[1]] : [(x-from[0])/len*11, (y-from[1])/len*11];
        const ball = [x+off[0], y+off[1]];
        tracks.push({ who: 'b', from: pos.b, to: ball, style: 'j' });
        pos.b = ball;
      }
    }
    return { text, tracks, ms };
  });
  return { start, steps };
}
function pathD({ from, to, c, style }) {
  if (style !== 'd') return c ? `M${from}Q${c} ${to}` : `M${from}L${to}`;
  const L = Math.hypot(to[0]-from[0], to[1]-from[1]); if (L < 6) return '';
  const nx = -(to[1]-from[1])/L, ny = (to[0]-from[0])/L, n = Math.ceil(L/2), waves = Math.max(1, Math.round(L/13)); let s = '';
  for (let i = 0; i <= n; i++) { const t = i/n, p = at(from, to, null, t), w = Math.sin(t*waves*2*Math.PI)*3*(t > .9 ? 0 : 1); s += (i ? 'L' : 'M') + (p[0]+nx*w).toFixed(1) + ' ' + (p[1]+ny*w).toFixed(1); }
  return s;
}
const LOOK = { d: ['#fff', 2, ''], r: ['#ffd9c2', 2, '5 4'], p: ['#fff', 2, ''], s: ['#ff8a45', 3.2, ''], l: ['#ff8a45', 2.6, '2 4'] };
let uid = 0;
function pitch(id) {
  const stripes = [0,1,2,3,4,5].map(i => `<rect x="${i*50}" width="50" height="180" fill="${i%2 ? '#167649' : '#136b42'}"/>`).join('');
  const goal = x => `<rect x="${x}" y="66" width="10" height="48" fill="url(#net${id})" stroke="#fff" stroke-width="2"/>`;
  return `<defs><pattern id="net${id}" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 0H4M0 0V4" stroke="#fff" stroke-width=".7" opacity=".7"/></pattern>
  <pattern id="mesh${id}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H7M0 0V7" stroke="#8fb5a0" stroke-width="1"/></pattern>
  ${Object.keys(LOOK).map(k => `<marker id="a${k}${id}" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="${k==='s'?4:5.5}" markerHeight="${k==='s'?4:5.5}" orient="auto"><path d="M0 0L8 4L0 8z" fill="${LOOK[k][0]}"/></marker>`).join('')}</defs>
  <rect x="-10" y="-10" width="320" height="200" rx="5" fill="#0a3622"/><rect x="-10" y="-10" width="320" height="200" rx="5" fill="url(#mesh${id})" opacity=".55"/>
  ${stripes}<g fill="none" stroke="#fff" stroke-width="1.5" opacity=".6"><path d="M150 0V180M0 42A48 48 0 0 1 0 138M300 42A48 48 0 0 0 300 138"/><circle cx="150" cy="90" r="22"/><rect width="300" height="180"/></g>${goal(0)}${goal(290)}`;
}
function closeup(id) {
  return `<defs><marker id="ap${id}" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="4.5" markerHeight="4.5" orient="auto"><path d="M0 0L8 4L0 8z" fill="#fff"/></marker><marker id="ar${id}" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L8 4L0 8z" fill="#ffd9c2"/></marker><marker id="as${id}" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="#ff8a45"/></marker></defs>
  <rect x="-10" y="-10" width="320" height="200" fill="#136b42"/><path d="M-10 -10H70V190H-10zM150 -10H230V190H150z" fill="#167649"/><text x="262" y="182">Attack \u2192</text>`;
}
function token(k, p, label) {
  const g = body => `<g data-k="${k}" transform="translate(${p[0]} ${p[1]})">${body}</g>`;
  if (k === 'bb') return g(`<ellipse cy="4" rx="15" ry="14" fill="#0005"/><circle r="14" fill="#fff" stroke="#10231a" stroke-width="1.5"/><path d="M0-6L6-1.5 3.5 5.5H-3.5L-6-1.5z" fill="#10231a"/>`).replace('data-k="bb"', 'data-k="b"');
  if (k === 'fl' || k === 'fr') return g(`<path d="M-27 0C-27-10-16-12-4-10 8-13 27-11 28 0 27 11 8 13-4 10-16 12-27 10-27 0z" fill="${k === 'fr' ? '#ff6b1a' : '#ffb183'}" fill-opacity=".9" stroke="#10231a" stroke-width="1.5"/><text y="4" style="fill:#1d0b00">${k === 'fr' ? 'Right' : 'Left'}</text>`);
  if (k === 'me') return g(`<ellipse cy="3" rx="9" ry="8" fill="#0005"/><circle r="8.5" fill="#ff6b1a" stroke="#fff" stroke-width="1.5"/><text y="-12">You</text>`);
  if (k === 'b') return g(`<circle cy="1.5" r="4.6" fill="#0005"/><circle r="4.5" fill="#fff" stroke="#10231a"/><path d="M0-2.1L2 -.6 1.2 1.7H-1.2L-2-.6z" fill="#10231a"/>`);
  if (k.startsWith('bag')) return g(`<rect x="-6" y="-11" width="12" height="22" rx="4" fill="#10231a" stroke="#fff"/><path d="M-3-4H3M-3 4H3" stroke="#fff"/>${label ? `<text y="-15">${label}</text>` : ''}`);
  return g(`<circle r="8" fill="${k[0]==='o' ? '#10231a' : '#fff'}" stroke="#fff"/><text y="4" style="fill:${k[0]==='o' ? '#fff' : '#10231a'}">${label}</text>`);
}

const live = new Map(); // element -> tick(now)
const seen = new IntersectionObserver(es => es.forEach(e => { const a = live.get(e.target); if (a) { a.on = e.isIntersecting; if (!e.isIntersecting) a.last = 0; } }), { rootMargin: '60px' });
function loop(now) { for (const a of live.values()) if (a.on && !a.paused) { const dt = a.last ? Math.min(now-a.last, 60) : 0; a.last = now; a.tick(dt); } requestAnimationFrame(loop); }

function mount(el, d, onStep) {
  const old = el.querySelector('.board'); if (old) { seen.unobserve(old); live.delete(old); }
  const id = ++uid;
  el.innerHTML = `<div class="board"><svg role="img" aria-label="Diagram: ${d.name}" viewBox="${d.juggle ? '0 0 300 190' : '-10 -10 320 200'}"></svg><div class="ctl">${still ? '<button data-step>Next step</button>' : ''}<button data-play></button></div></div>`;
  const box = el.firstChild, svg = box.firstChild, btn = box.querySelector('[data-play]'), next = box.querySelector('[data-step]');
  const a = (d.juggle ? juggler : player)(svg, d, id, onStep);
  a.on = false; a.last = 0;
  a.pause = p => { a.paused = p; a.last = 0; btn.textContent = p ? 'Play' : 'Pause'; if (next) next.hidden = !p; };
  a.pause(!autoplay);
  if (next) next.onclick = () => a.step();
  // With Reduce Motion on, one press of Play starts every board, and the choice is saved.
  btn.onclick = () => { const p = !a.paused; if (!still) return a.pause(p); autoplay = !p; store.set('play', autoplay); live.forEach(x => x.pause(p)); };
  live.set(box, a); seen.observe(box);
}

function player(svg, d, id, onStep) {
  const { start, steps } = compile(d);
  const lines = steps.map((s, i) => `<g data-s="${i}">` + s.tracks.filter(t => LOOK[t.style]).map(t => { const [c, w, dash] = LOOK[t.style], p = pathD(t); return p ? `<path d="${p}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash}" marker-end="url(#a${t.style}${id})"/>` : ''; }).join('') + '</g>').join('');
  const label = k => { const m = k.match(/^(opp|m|bag)(\d)$/); return m ? d.start[m[1]][m[2]][2] : ''; };
  const cones = (d.start.cones || []).map(([x, y]) => `<path d="M${x-5} ${y+5}L${x} ${y-7}L${x+5} ${y+5}z" fill="#ffd23e" stroke="#10231a" stroke-width=".8"/>`).join('');
  const keys = Object.keys(start).filter(k => k !== 'b');
  svg.innerHTML = d.feet ? closeup(id) + lines + token('bb', start.b) + keys.map(k => token(k, start[k])).join('')
    : pitch(id) + cones + lines + keys.concat('b').map(k => token(k, start[k], label(k))).join('');
  const els = {}; svg.querySelectorAll('[data-k]').forEach(e => els[e.dataset.k] = e);
  const groups = [...svg.querySelectorAll('[data-s]')];
  const put = (k, p, s = 1) => els[k].setAttribute('transform', `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)}) scale(${s})`);
  let i = -1, t = 0;
  const HOLD = 1100;
  function enter(n) { i = n; t = 0; if (!n) for (const k in start) put(k, start[k]); groups.forEach((g, j) => g.style.opacity = j === i ? 1 : j < i ? .4 : .13); onStep?.(i, steps[i].text); }
  function draw(f) { for (const r of steps[i].tracks) put(r.who, at(r.from, r.to, r.c, r.style === 's' ? f : ease(f)), r.style === 'l' ? 1 + Math.sin(f*Math.PI)*.8 : 1); }
  enter(0); if (!autoplay) draw(1);
  return { tick(dt) { t += dt; const s = steps[i]; draw(Math.max(0, Math.min(1, (t-350)/s.ms))); if (t > 350 + s.ms + HOLD + (i === steps.length-1 ? 700 : 0)) enter((i+1) % steps.length); },
           step() { enter((i+1) % steps.length); draw(1); } };
}

/* Front view. The figure's right side is drawn on the viewer's left. */
function juggler(svg, d, id, onStep) {
  const P = { R: [122, 142], L: [178, 142], RT: [132, 104], LT: [168, 104], Hands: [150, 84] };
  const hops = d.hops.map(h => ({ k: h.replace('^', ''), high: h.endsWith('^') }));
  svg.innerHTML = `<rect width="300" height="190" fill="#136b42"/><rect width="300" height="122" fill="#0a3622"/>
  <defs><pattern id="mesh${id}" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H12M0 0V12" stroke="#8fb5a0"/></pattern></defs><rect width="300" height="122" fill="url(#mesh${id})" opacity=".4"/>
  <path d="M0 122H300" stroke="#fff" opacity=".6"/><ellipse cx="150" cy="171" rx="46" ry="6" fill="#0005"/>
  <g stroke-linecap="round" stroke-linejoin="round" fill="none"><path data-l="R" stroke="#f0c6a4" stroke-width="10"/><path data-l="L" stroke="#f0c6a4" stroke-width="10"/><path data-f="R" stroke="#fff" stroke-width="9"/><path data-f="L" stroke="#fff" stroke-width="9"/>
  <path data-arm="R" stroke="#f0c6a4" stroke-width="7"/><path data-arm="L" stroke="#f0c6a4" stroke-width="7"/></g>
  <path d="M132 58Q150 50 168 58L165 100H135z" fill="#ff6b1a"/><path d="M134 97H166L169 117H152L150 108 148 117H131z" fill="#10231a"/><circle cx="150" cy="38" r="12" fill="#f0c6a4"/><path d="M138 36Q139 24 150 24T162 36Q150 29 138 36z" fill="#10231a"/>
  <text x="80" y="152">Right</text><text x="220" y="152">Left</text>
  <g data-k="b"><circle r="8" fill="#fff" stroke="#10231a" stroke-width="1.5"/><path d="M0-4L4-1 2.4 3.4H-2.4L-4-1z" fill="#10231a"/></g>
  <text data-c x="58" y="44" style="font-size:20px"></text>`;
  const q = s => svg.querySelector(s), ball = q('[data-k]'), cap = q('[data-c]');
  const NAMES = { R: 'Right', L: 'Left', RT: 'R thigh', LT: 'L thigh', Hands: 'Catch' };
  // lift: 0 standing, 1 contact height
  function leg(s, foot, thigh) {
    const m = s === 'R' ? -1 : 1, hip = [150+m*9, 112];
    const knee = [150+m*(14+6*thigh+4*foot), 139-thigh*24-foot*6], an = [150+m*(15+12*foot+4*thigh), 166-foot*15-thigh*18];
    q(`[data-l=${s}]`).setAttribute('d', `M${hip}L${knee}L${an}`); q(`[data-f=${s}]`).setAttribute('d', `M${an}l${m*9} 2`);
  }
  function arms(f) { for (const s of ['R', 'L']) { const m = s === 'R' ? -1 : 1; q(`[data-arm=${s}]`).setAttribute('d', `M${150+m*17} 62L${150+m*(32-6*f)} ${80+4*f}L${150+m*(38-27*f)} ${96-6*f}`); } }
  let i = 0, t = 0, shown = -1;
  const dur = () => hops[i].high ? 1150 : 640;
  function draw() {
    const a = hops[i], b = hops[(i+1) % hops.length], f = Math.min(1, t/dur()), A = P[a.k], B = P[b.k], peak = a.high ? 134 : a.k === 'Hands' ? 6 : 34;
    ball.setAttribute('transform', `translate(${(A[0]+(B[0]-A[0])*f).toFixed(1)} ${(A[1]+(B[1]-A[1])*f-4*peak*f*(1-f)).toFixed(1)}) rotate(${f*180})`);
    const near = k => Math.max(a.k === k ? 1-f*2.6 : 0, b.k === k ? (f-.62)*2.63 : 0, 0);
    leg('R', near('R'), near('RT')); leg('L', near('L'), near('LT')); arms(near('Hands'));
    cap.textContent = f < .6 ? NAMES[a.k] : '';
    const n = d.steps.findIndex(([, [x, y]]) => i >= x && i <= y);
    if (n !== shown) { shown = n; onStep?.(n, d.steps[n][0]); }
  }
  draw();
  return { tick(dt) { t += dt; if (t >= dur()) { t = 0; i = (i+1) % hops.length; } draw(); }, step() { i = (i+1) % hops.length; t = 0; draw(); } };
}

/* ---------- cards ---------- */
const vids = ids => `<div class="vids">${ids.map(v => { const [t, by, len] = VIDEOS[v]; return `<a class="vid" href="https://www.youtube.com/watch?v=${v}" target="_blank" rel="noopener"><img loading="lazy" alt="" src="https://i.ytimg.com/vi/${v}/mqdefault.jpg"><span>${t}</span><small>${by}, ${len}</small></a>`; }).join('')}</div>`;
const best = store.get('best', {});
const card = d => `<article class="drill" id="${d.id}"><h3>${d.name}</h3><div class="slot"></div>
  <ol>${d.steps.map(s => `<li>${s[0]}</li>`).join('')}</ol>
  <p class="cue">${d.cue || d.job}</p>
  ${d.when ? `<p><b>Use it when:</b> ${d.when}</p>` : ''}${d.avoid ? `<p><b>Common mistake:</b> ${d.avoid}</p>` : ''}${d.solo ? `<p>Train it alone: <a href="index.html#${d.solo[0]}">${d.solo[1]}</a></p>` : ''}
  ${d.goal ? `<p class="meta">${d.kit}. ${d.reps}.</p><p><b>Harder:</b> ${d.harder}</p>
  <div class="score"><span>Target: <b>${d.goal[0]}</b> ${d.goal[1]}. Your best:</span><button data-d="-1" aria-label="Lower best for ${d.name}">−</button><output>${best[d.id] ?? 0}</output><button data-d="1" aria-label="Raise best for ${d.name}">+</button></div>` : ''}
  ${vids(d.videos)}</article>`;

function fill(list) {
  for (const d of list) {
    const el = document.getElementById(d.id), lis = el.querySelectorAll('ol li');
    mount(el.querySelector('.slot'), d, n => lis.forEach((l, j) => l.classList.toggle('on', j === n)));
    el.querySelector('.score')?.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; best[d.id] = Math.max(0, (best[d.id] ?? 0) + +b.dataset.d); el.querySelector('output').textContent = best[d.id]; store.set('best', best); });
  }
}
requestAnimationFrame(loop);
