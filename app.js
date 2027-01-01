{
const $ = s => document.querySelector(s);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('cage:' + k)) ?? d } catch { return d } }, set(k, v) { try { localStorage.setItem('cage:' + k, JSON.stringify(v)) } catch {} } };

/* ---------- pitch boards ---------- */
const at = (a, b, c, t) => c ? [(1-t)*(1-t)*a[0]+2*t*(1-t)*c[0]+t*t*b[0], (1-t)*(1-t)*a[1]+2*t*(1-t)*c[1]+t*t*b[1]] : [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t];
const ease = t => t < .5 ? 2*t*t : 1 - 2*(1-t)*(1-t);

// Turn a drill into start positions plus from/to tracks for every step.
function compile(d) {
  const pos = { me: d.start.me, b: d.start.b };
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
function token(k, p, label) {
  const g = body => `<g data-k="${k}" transform="translate(${p[0]} ${p[1]})">${body}</g>`;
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
  el.innerHTML = `<div class="board"><svg role="img" aria-label="Diagram: ${d.name}" viewBox="${d.juggle ? '0 0 300 190' : '-10 -10 320 200'}"></svg><button>${still ? 'Next step' : 'Pause'}</button></div>`;
  const box = el.firstChild, svg = box.firstChild, btn = box.lastChild;
  const a = (d.juggle ? juggler : player)(svg, d, id, onStep);
  a.on = false; a.last = 0; a.paused = still;
  btn.onclick = () => { if (still) return a.step(); a.paused = !a.paused; a.last = 0; btn.textContent = a.paused ? 'Play' : 'Pause'; };
  live.set(box, a); seen.observe(box);
}

function player(svg, d, id, onStep) {
  const { start, steps } = compile(d);
  const lines = steps.map((s, i) => `<g data-s="${i}">` + s.tracks.filter(t => LOOK[t.style]).map(t => { const [c, w, dash] = LOOK[t.style], p = pathD(t); return p ? `<path d="${p}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash}" marker-end="url(#a${t.style}${id})"/>` : ''; }).join('') + '</g>').join('');
  const label = k => { const m = k.match(/^(opp|m|bag)(\d)$/); return m ? d.start[m[1]][m[2]][2] : ''; };
  const cones = (d.start.cones || []).map(([x, y]) => `<path d="M${x-5} ${y+5}L${x} ${y-7}L${x+5} ${y+5}z" fill="#ffd23e" stroke="#10231a" stroke-width=".8"/>`).join('');
  svg.innerHTML = pitch(id) + cones + lines + Object.keys(start).filter(k => k !== 'b').concat('b').map(k => token(k, start[k], label(k))).join('');
  const els = {}; svg.querySelectorAll('[data-k]').forEach(e => els[e.dataset.k] = e);
  const groups = [...svg.querySelectorAll('[data-s]')];
  const put = (k, p, s = 1) => els[k].setAttribute('transform', `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)}) scale(${s})`);
  let i = -1, t = 0;
  const HOLD = 1100;
  function enter(n) { i = n; t = 0; if (!n) for (const k in start) put(k, start[k]); groups.forEach((g, j) => g.style.opacity = j === i ? 1 : j < i ? .4 : .13); onStep?.(i, steps[i].text); }
  function draw(f) { for (const r of steps[i].tracks) put(r.who, at(r.from, r.to, r.c, r.style === 's' ? f : ease(f)), r.style === 'l' ? 1 + Math.sin(f*Math.PI)*.8 : 1); }
  enter(0); if (still) draw(1);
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

/* ---------- drill pages ---------- */
const vids = ids => `<div class="vids">${ids.map(v => { const [t, by, len] = VIDEOS[v]; return `<a class="vid" href="https://www.youtube.com/watch?v=${v}" target="_blank" rel="noopener"><img loading="lazy" alt="" src="https://i.ytimg.com/vi/${v}/mqdefault.jpg"><span>${t}</span><small>${by}, ${len}</small></a>`; }).join('')}</div>`;
const best = store.get('best', {});
const card = d => `<article class="drill" id="${d.id}"><h3>${d.name}</h3><div class="slot"></div>
  <ol>${d.steps.map(s => `<li>${s[0]}</li>`).join('')}</ol>
  <p class="cue">${d.cue || d.job}</p>
  ${d.goal ? `<p class="meta">${d.kit}. ${d.reps}.</p><p><b>Harder:</b> ${d.harder}</p>
  <div class="score"><span>Target: <b>${d.goal[0]}</b> ${d.goal[1]}. Your best:</span><button data-d="-1" aria-label="Lower best for ${d.name}">−</button><output>${best[d.id] ?? 0}</output><button data-d="1" aria-label="Raise best for ${d.name}">+</button></div>` : ''}
  ${vids(d.videos)}</article>`;
const KEEPER = `<div class="keeper"><svg viewBox="0 0 320 190" role="img" aria-label="Goal from the front with a rushing keeper and four finishing windows">
  <defs><pattern id="gn" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M0 0H9M0 0V9" stroke="#fff" stroke-width=".7" opacity=".45"/></pattern></defs>
  <rect width="320" height="190" fill="#0a3622"/><path d="M0 150H320V190H0z" fill="#136b42"/><rect x="35" y="28" width="250" height="125" fill="url(#gn)" stroke="#fff" stroke-width="6"/>
  <g stroke="#ffd23e" stroke-width="13" stroke-linecap="round" fill="none"><path d="M140 82L108 104M180 82L212 104"/><path d="M148 118L128 144 122 166M172 118L192 144 198 166" stroke="#10231a"/></g><path d="M138 74Q160 64 182 74L176 124H144z" fill="#ffd23e"/><circle cx="160" cy="55" r="14" fill="#f0c6a4"/><path d="M146 53Q148 39 160 39T174 53Q160 46 146 53z" fill="#10231a"/><circle cx="106" cy="106" r="8" fill="#fff"/><circle cx="214" cy="106" r="8" fill="#fff"/>
  ${[[70,136,'A'],[160,150,'B'],[250,136,'C'],[222,52,'D']].map(([x,y,l]) => `<circle cx="${x}" cy="${y}" r="14" fill="#ff6b1a" stroke="#fff" stroke-width="2"/><text x="${x}" y="${y+5}" style="fill:#1d0b00;font-size:15px">${l}</text>`).join('')}
  </svg><div><h3>Read the keeper, pick the window</h3><ul><li><b>Still running at you:</b> poke low past the nearest foot, A or C.</li><li><b>Set and wide:</b> shift the ball first, then A or C. Try B if the legs open.</li><li><b>Going down early:</b> dink over, D, or wait and go round.</li><li><b>Stays on the line:</b> use your strength. Shoot early from range.</li></ul></div></div>`;
$('#areas').innerHTML = AREAS.map(a => `<section class="band area" id="${a.id}"><h2>${a.name}</h2><p class="why">${a.why}</p>${a.id === 'finish' ? KEEPER : ''}<div class="grid">${DRILLS.filter(d => d.area === a.id).map(card).join('')}</div></section>`).join('');
$('#bGrid').innerHTML = BOARDS.map(card).join('');
for (const d of [...DRILLS, ...BOARDS]) {
  const el = document.getElementById(d.id), lis = el.querySelectorAll('ol li');
  mount(el.querySelector('.slot'), d, n => lis.forEach((l, j) => l.classList.toggle('on', j === n)));
  el.querySelector('.score')?.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; best[d.id] = Math.max(0, (best[d.id] ?? 0) + +b.dataset.d); el.querySelector('output').textContent = best[d.id]; store.set('best', best); });
}

/* ---------- sound ---------- */
let ac;
function beep(f = 880, len = .18) { try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.35, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime+len); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime+len); } catch {} }
function speak(t) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'en-AU'; u.rate = 1.15; speechSynthesis.speak(u); } catch {} }
let lock; async function awake(on) { try { if (on) lock ??= await navigator.wakeLock.request('screen'); else if (!running && !calling) { await lock?.release(); lock = null; } } catch {} }

/* ---------- session ---------- */
const WARM = { start: { me: [35, 155], b: [44, 155] }, steps: [
  ['Jog with the ball. Touch it every second step.', [['me', 245, 155, 'd']], 2200],
  ['Roll it across the pitch with your soles.', [['me', 245, 35, 'd']], 1700],
  ['Inside, inside. Quick small touches.', [['me', 60, 35, 'd']], 2200],
  ['Turn and go again, a little faster each lap.', [['me', 40, 145, 'd']], 1200]], id: 'warm', name: 'Warm up', cue: 'Add leg swings and three faster runs before you shoot hard.' };
const GAME = { ...DRILLS.find(d => d.id === 'shift-finish'), id: 'game', name: 'Best of 10', cue: 'Ten attacks at match speed. A miss is a point to the keeper. Win 6-4.' };
const LEN = { 30: [4, 5], 45: [5, 7], 60: [5, 10] };
let mins = store.get('mins', 45), focus = store.get('focus', 'mix'); if (!LEN[mins]) mins = 45; if (focus !== 'mix' && !AREAS.some(a => a.id === focus)) focus = 'mix';
let plan = [], cur = 0, left = 0, ends = 0, running = false, calling = false;
function build() {
  const [n, len] = LEN[mins], of = a => DRILLS.filter(d => d.area === a);
  let pick;
  if (focus === 'mix') pick = ['finish', 'dribble', 'build', 'scrap', 'juggle'].slice(0, n).map(a => { const l = of(a); return l[new Date().getDate() % l.length]; });
  else { const rest = AREAS.map(a => a.id).filter(a => a !== focus); pick = of(focus).slice(0, 3); for (let i = 0; pick.length < n; i++) pick.push(of(rest[i])[0]); }
  plan = [{ d: WARM, m: 5 }, ...pick.map(d => ({ d, m: len })), { d: GAME, m: 5 }];
  running = false; show(0);
}
function show(i) {
  cur = i; left = plan[i].m * 60; ends = Date.now() + left*1000;
  const { d } = plan[i]; $('#sName').textContent = d.name; $('#sCue').textContent = d.cue;
  mount($('#sBoard'), d, (n, text) => { $('#sSay').textContent = text; });
  $('#plan').innerHTML = plan.map((b, j) => `<li><button data-i="${j}" ${j === i ? 'aria-current="step"' : ''} class="${j < i ? 'done' : ''}"><span>${b.d.name}</span><span>${b.m} min</span></button></li>`).join('');
  paint();
}
function paint() { $('#time').textContent = Math.floor(left/60) + ':' + String(left%60).padStart(2, '0'); $('#go').textContent = running ? 'Pause' : 'Start'; }
function toggle() { running = !running; ends = Date.now() + left*1000; if (running) beep(); awake(running); paint(); }
setInterval(() => { if (!running) return; const l = Math.max(0, Math.ceil((ends-Date.now())/1000)); if (l === left) return; left = l; if (l <= 3 && l > 0) beep(660, .1); if (!l) { beep(1040, .6); if (cur < plan.length-1) { show(cur+1); speak(plan[cur].d.name); } else { running = false; awake(false); speak('Session done'); $('#sCue').textContent = 'Session done. Log your best scores below.'; } } paint(); }, 200);
$('#sBoard').insertAdjacentHTML('afterend', '<p class="say" id="sSay"></p>');
$('#mins').innerHTML = Object.keys(LEN).map(m => `<button data-m="${m}" aria-pressed="${+m === mins}">${m} min</button>`).join('');
$('#focus').innerHTML = `<option value="mix">A bit of everything</option>` + AREAS.map(a => `<option value="${a.id}">${a.name}</option>`).join(''); $('#focus').value = focus;
$('#mins').onclick = e => { const b = e.target.closest('button'); if (!b) return; mins = +b.dataset.m; store.set('mins', mins); document.querySelectorAll('#mins button').forEach(x => x.setAttribute('aria-pressed', x === b)); build(); };
$('#focus').onchange = e => { focus = e.target.value; store.set('focus', focus); build(); };
$('#go').onclick = toggle; $('#next').onclick = () => show(Math.min(cur+1, plan.length-1)); $('#prev').onclick = () => show(Math.max(cur-1, 0));
$('#plan').onclick = e => { const b = e.target.closest('button'); if (b) show(+b.dataset.i); };

/* ---------- cue caller ---------- */
const sets = DRILLS.filter(d => d.calls); let timer, clear;
$('#callSet').innerHTML = sets.map(d => `<option value="${d.id}">${d.name}</option>`).join('');
function next() { const g = +$('#gap').value; timer = setTimeout(() => { const c = sets.find(d => d.id === $('#callSet').value).calls, w = c[Math.floor(Math.random()*c.length)]; $('#call').textContent = w; $('.callbox').classList.add('hit'); beep(); speak(w); clearTimeout(clear); clear = setTimeout(() => $('.callbox').classList.remove('hit'), 1200); next(); }, g*(.72+Math.random()*.56)*1000); }
$('#callGo').onclick = () => { calling = !calling; clearTimeout(timer); $('#callGo').textContent = calling ? 'Stop' : 'Start calling'; $('#call').textContent = calling ? 'Get moving' : 'Ready'; if (calling) { beep(); speak('Get moving'); next(); } awake(calling); };
document.addEventListener('visibilitychange', () => { if (!document.hidden && (running || calling)) { lock = null; awake(true); } });

build(); requestAnimationFrame(loop);
window.__cage = { compile, DRILLS, BOARDS };
}
