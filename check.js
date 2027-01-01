// Geometry and content checks: node check.js
const fs = require('fs'), vm = require('vm');
const c = vm.createContext({}); vm.runInContext(fs.readFileSync(__dirname + '/drills.js', 'utf8') + ';this.o={VIDEOS,DRILLS,BOARDS}', c);
const src = fs.readFileSync(__dirname + '/app.js', 'utf8'); const fn = src.slice(src.indexOf('function compile'), src.indexOf('function pathD'));
vm.runInContext(fn + ';this.compile=compile', c);
const { VIDEOS, DRILLS, BOARDS } = c.o; let bad = 0; const fail = m => { bad++; console.log('FAIL', m); };
const used = new Set();
for (const d of [...DRILLS, ...BOARDS]) {
  d.videos.forEach(v => { used.add(v); if (!VIDEOS[v]) fail(d.id + ' missing video ' + v); });
  if (d.juggle) continue;
  const { start, steps } = c.compile(d), pos = { ...start };
  steps.forEach((s, i) => {
    for (const t of s.tracks) {
      if (t.to[0] < 0 || t.to[0] > 300 || t.to[1] < 0 || t.to[1] > 180) fail(`${d.id} step ${i+1} ${t.who} leaves pitch`);
      if (t.style === 's' && t.to[0] > 285 && d.id !== 'scrap-ball' && (t.to[1] < 68 || t.to[1] > 112)) fail(`${d.id} shot misses`);
      if (t.who === 'b' && 'ps'.includes(t.style)) for (const k in pos) if (/opp|bag/.test(k)) {
        const end = s.tracks.find(x => x.who === k)?.to || pos[k];
        for (let u = 0.05; u < 1; u += .02) { const x = t.from[0]+(t.to[0]-t.from[0])*u, y = t.from[1]+(t.to[1]-t.from[1])*u; const hit = k[0] === 'b' ? Math.abs(x-end[0]) < 9 && Math.abs(y-end[1]) < 14 : Math.hypot(x-end[0], y-end[1]) < 12; if (hit) { fail(`${d.id} step ${i+1} ball hits ${k}`); break; } }
      }
    }
    s.tracks.forEach(t => pos[t.who] = t.to);
  });
}
for (const v in VIDEOS) if (!used.has(v)) console.log('unused', v);
console.log(bad ? bad + ' failures' : `OK: ${DRILLS.length} drills, ${BOARDS.length} boards, ${used.size} videos`); process.exit(bad ? 1 : 0);
