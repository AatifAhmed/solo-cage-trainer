{
const KEEPER = `<div class="keeper"><svg viewBox="0 0 320 190" role="img" aria-label="Goal from the front with a rushing keeper and four finishing windows">
  <defs><pattern id="gn" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M0 0H9M0 0V9" stroke="#fff" stroke-width=".7" opacity=".45"/></pattern></defs>
  <rect width="320" height="190" fill="#0a3622"/><path d="M0 150H320V190H0z" fill="#136b42"/><rect x="35" y="28" width="250" height="125" fill="url(#gn)" stroke="#fff" stroke-width="6"/>
  <g stroke="#ffd23e" stroke-width="13" stroke-linecap="round" fill="none"><path d="M140 82L108 104M180 82L212 104"/><path d="M148 118L128 144 122 166M172 118L192 144 198 166" stroke="#10231a"/></g><path d="M138 74Q160 64 182 74L176 124H144z" fill="#ffd23e"/><circle cx="160" cy="55" r="14" fill="#f0c6a4"/><path d="M146 53Q148 39 160 39T174 53Q160 46 146 53z" fill="#10231a"/><circle cx="106" cy="106" r="8" fill="#fff"/><circle cx="214" cy="106" r="8" fill="#fff"/>
  ${[[70,136,'A'],[160,150,'B'],[250,136,'C'],[222,52,'D']].map(([x,y,l]) => `<circle cx="${x}" cy="${y}" r="14" fill="#ff6b1a" stroke="#fff" stroke-width="2"/><text x="${x}" y="${y+5}" style="fill:#1d0b00;font-size:15px">${l}</text>`).join('')}
  </svg><div><h3>Ask one question: what are the feet doing?</h3><p>You do not need to judge how good the keeper is. The feet give the same answer for everyone.</p><ul><li><b>Feet moving:</b> shoot now, low, A or C.</li><li><b>Feet planted, body tall:</b> move the ball first, then shoot. B is open if the legs are.</li><li><b>Body going down:</b> lift it, D, or wait and go round.</li><li><b>Foot reaching for the ball:</b> it is a tackle. Take the ball past it.</li></ul><p><b>Not sure?</b> Take one touch sideways and shoot low. That is already your best skill, and it works on all four.</p></div></div>
<div class="who"><h3>Who is in goal today?</h3><div class="seg" id="kTabs"></div><div class="keeper"><div id="kBoard"></div><div id="kPlan" class="drill"></div></div>
<p class="why"><b>Settle it before kick-off.</b> Watch the warm-up for two minutes. Look for gloves, for whether they drop or stay up, and for how far they come out. Take one early shot from range to test them. Then choose one plan and keep it until half-time. A miss does not change the plan. A new habit from the keeper does.</p></div>`;
$('#areas').innerHTML = AREAS.map(a => `<section class="band area" id="${a.id}"><h2>${a.name}</h2><p class="why">${a.why}</p>${a.id === 'finish' ? KEEPER : ''}<div class="grid">${DRILLS.filter(d => d.area === a.id).map(card).join('')}</div></section>`).join('');
$('#bGrid').innerHTML = BOARDS.map(card).join('');
fill([...DRILLS, ...BOARDS]);
const KT = KEEPERS.map(k => k.id);
function pickKeeper(id) {
  const k = KEEPERS.find(x => x.id === id); store.set('keeper', id);
  document.querySelectorAll('#kTabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === id));
  $('#kPlan').innerHTML = `<h3>${k.name}</h3><p>${k.tell}</p><p class="cue">${k.cue}</p><ol>${k.steps.map(x => `<li>${x[0]}</li>`).join('')}</ol><p><b>Why:</b> ${k.why}</p><p><b>Leave out:</b> ${k.avoid}</p>`;
  const lis = document.querySelectorAll('#kPlan li'); mount($('#kBoard'), k, n => lis.forEach((l, j) => l.classList.toggle('on', j === n)));
}
$('#kTabs').innerHTML = KEEPERS.map(k => `<button data-k="${k.id}">${k.tab}</button>`).join('');
$('#kTabs').onclick = e => { const b = e.target.closest('button'); if (b) pickKeeper(b.dataset.k); };
pickKeeper(KT.includes(store.get('keeper')) ? store.get('keeper') : 'k-standin');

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
  else { const day = new Date().getDate(), rest = AREAS.map(a => a.id).filter(a => a !== focus); pick = of(focus); pick = pick.map((_, i) => pick[(i+day) % pick.length]).slice(0, 3); for (let i = 0; pick.length < n; i++) pick.push(of(rest[i])[0]); }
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

build();
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
