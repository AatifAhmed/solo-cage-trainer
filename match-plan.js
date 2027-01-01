{
const cells = list => list.map(([h, p]) => `<div><h3>${h}</h3><p>${p}</p></div>`).join('');
// Tab row that swaps one animated board and its text.
function picker(tabs, board, text, list, body, key) {
  const show = id => {
    const d = list.find(x => x.id === id) || list[0]; store.set(key, d.id);
    $(tabs).innerHTML = list.map(x => `<button data-k="${x.id}" aria-pressed="${x === d}">${x.tab}</button>`).join('');
    $(text).innerHTML = body(d); const lis = $(text).querySelectorAll('li');
    mount($(board), d, n => lis.forEach((l, j) => l.classList.toggle('on', j === n)));
  };
  $(tabs).onclick = e => { const b = e.target.closest('button'); if (b) { show(b.dataset.k); $(tabs).querySelector(`[data-k=${b.dataset.k}]`).focus(); } };
  show(store.get(key));
}
const steps = d => `<ol>${d.steps.map(s => `<li>${s[0]}</li>`).join('')}</ol>`;
picker('#cTabs', '#cBoard', '#cText', COUNTER, d => `<h2>${d.name}</h2>${steps(d)}`, 'counter');
picker('#aTabs', '#aBoard', '#aText', ADAPT, d => `<h3>${d.name}</h3><p><b>The sign:</b> ${d.sign}</p><p class="cue">${d.plan}</p>${steps(d)}<p><b>At the top level:</b> ${d.pro}</p>${vids(d.videos)}`, 'adapt');

$('#rGrid').innerHTML = cells([
  ['Set the lock', 'One player stays in the middle, behind the ball and goal-side of their highest attacker. They are also your safe pass back.'],
  ['Three checks before a shot', 'Is the lane clear? Is someone at the far post? Is the lock set? Two yeses are not enough. Recycle.'],
  ['Finish the attack', 'Shoot low across goal. A miss becomes a tap-in or goes out. In the Brazilian data below, only 2% of counters began with the keeper\'s restart.'],
  ['One presses, three run back', 'The nearest player presses for three seconds. The others sprint to the middle first, then find a marker.'],
  ['The lock delays', 'Back off, protect the middle and show them wide. Do not dive in. Two seconds is enough for help to arrive.'],
  ['And do not rely on fouls', 'Under official rules, the sixth team foul in a half gives a free shot from 10 m. Save them. Check your league\'s rule.'],
]);

$('#dGrid').innerHTML = cells([
  ['Delay', 'The nearest player slows the ball. Stand in the forward lane. You do not need to win it.'],
  ['Deny', 'Everyone else runs goal-side through the middle. Close the pass across goal first.'],
  ['Dictate', 'The presser looks at where team-mates are, then steers the ball. With no help yet, send it to the sideline.'],
  ['Chase from behind', 'Beaten? Keep running at them. The manual notes that a dribbler who feels someone behind them gets distracted.'],
  ['Press in numbers, or delay', 'Try to win it back at once only if a team-mate is close enough to help. Alone, just delay.'],
]);

const LEAKS = [['pass', 'Our pass was intercepted', 'Your leak is the pass, not the shot. Play fewer square passes in front of their players. Move before you receive, and use the lock as the way out.'],
  ['drib', 'We were tackled', 'Your leak is dribbling in the wrong place. Take players on wide and with the lock set. In the middle, use one or two touches.'],
  ['block', 'Our shot was blocked', 'You were right about the half chances. Use the three checks. Move the ball one touch to clear the lane, or recycle.'],
  ['save', 'Their keeper saved and released', 'Your leak is the run back after the shot. The shooter blocks the keeper\'s throw, and the others turn at once.'],
  ['set', 'Our corner or kick-in broke down', 'Keep two players back on restarts. Agree who they are before the match.']];
let log = store.get('leaks', []); if (!Array.isArray(log)) log = [];
function tally() {
  const n = k => log.filter(x => x === k).length, max = Math.max(1, ...LEAKS.map(l => n(l[0])));
  $('#tGrid').innerHTML = LEAKS.map(([k, t]) => `<button class="leak" data-k="${k}"><span>${t}</span><i><em style="width:${n(k)/max*100}%"></em></i><b>${n(k)}</b></button>`).join('');
  const top = LEAKS.filter(l => n(l[0]) === max && log.length);
  $('#tSay').textContent = !log.length ? 'Nothing logged yet. Ten entries will tell you more than any opinion.' : top.length > 1 ? `${log.length} logged. No clear leader yet.` : top[0][2] + (log.length < 10 ? ` (${log.length} logged, so treat this as a hint.)` : '');
  $('#tUndo').disabled = $('#tClear').disabled = !log.length; store.set('leaks', log);
}
$('#tGrid').onclick = e => { const b = e.target.closest('button'); if (b) { log.push(b.dataset.k); tally(); $(`#tGrid [data-k=${b.dataset.k}]`).focus(); } };
$('#tUndo').onclick = () => { log.pop(); tally(); };
let sure; $('#tClear').onclick = e => { if (!sure) { e.target.textContent = 'Tap again to clear'; sure = setTimeout(() => { sure = 0; e.target.textContent = 'Start again'; }, 2500); return; } clearTimeout(sure); sure = 0; e.target.textContent = 'Start again'; log = []; tally(); };
tally();

$('#tr').innerHTML = [
  ['Rest defence', 'The lock', 'One player, not three. So the timing matters more than the number.'],
  ['Counter-press', 'One presses, three recover', 'If two press and miss, half your outfield is gone.'],
  ['Offside line', 'None', 'Their attacker can wait behind you, and so can you. Always know who is behind the lock.'],
  ['Half-space', 'The gap behind the first defender', 'It opens for about a second. Arrive, do not stand.'],
  ['Overlap', 'Parallel', 'The ball goes down the line as the runner goes.'],
  ['Inside forward', 'Diagonal', 'Same run, but the pass must cross the whole defence at once.'],
  ['Third-man run', 'Pivot sets, winger shoots', 'The most useful idea to bring with you. It suits your one-touch game.'],
  ['False nine', 'The 4-0 shape', 'Nobody up front, so everyone can run behind.'],
  ['Cross to the back post', 'Low ball to the far post', 'On the floor and hard. Just guide it in.'],
  ['Switch of play', 'Two quick passes across', 'The court is narrow. A slow switch moves nobody.'],
  ['Keeper as extra passer', 'Limited', 'After a pass, the keeper cannot touch it again in your half until an opponent does.'],
  ['Substitutions', 'Rolling waves', 'A tired fixo is an open door. Change after three or four minutes.'],
].map(r => `<tr>${r.map((c, i) => `<td data-l="${['', 'Futsal', 'Change'][i]}">${i ? c : `<b>${c}</b>`}</td>`).join('')}</tr>`).join('');

$('#lg').innerHTML = [['Settled attack', 27.7, 23.3], ['Counter-attack', 26.8, 24.2], ['Restarts', 24, 26]].map(([n, s, i]) => `<div class="pair"><h3>${n}</h3><div class="bar"><span>Spain</span><i style="width:${s/28*100}%"></i><b>${s}%</b></div><div class="bar it"><span>Italy</span><i style="width:${i/28*100}%"></i><b>${i}%</b></div></div>`).join('');
$('#fGrid').innerHTML = cells([
  ['Counters start deep', 'In Brazil\'s play-offs, 80% of counters began in the countering team\'s own half. So they begin while you attack, as yours do.'],
  ['Most counters fail', 'Only 6% ended in a goal, and 53% never reached a shot. Slow them down and the numbers are on your side.'],
  ['The game gets more direct', 'A study of 806 goals at six Futsal EUROs, 2012 to 2026, found slightly shorter attacks with fewer passes over time.'],
  ['Settled attack still wins finals', 'At the 2026 Champions League finals, 11 of 26 goals came from settled attacks and 4 from transitions. More than half came from the central area nearest goal.'],
  ['Champions change shape', 'Palma used a 3-1 to score and a 4-0 to rest on the ball when ahead. UEFA praised their coach for choosing when to switch.'],
  ['Pressure beats possession', 'In a study of 828 attacks by one professional team, goals came from shots near goal without pressure. Keeping the ball did not raise the odds by itself.'],
]);
$('#gGrid').innerHTML = cells([
  ['Counter goals count double', 'Play 4v4 with keepers for 10 minutes. A goal within 8 seconds of winning the ball is worth two. Your team will find the lock by itself.'],
  ['3v2 and a chaser', 'Three attack two. A third defender starts 5 m behind the ball. The two delay until the chaser arrives. Swap after six.'],
  ['Call "lock"', 'In a normal game, nobody may shoot until the lock shouts "set". Use this for 10 minutes only. It builds the habit.'],
]);
$('#pv').innerHTML = vids(['qbm1cj4FXl4', 'BdQ8P9yFzQU', 'DCX9heQSI44', 'd9UJVLLIPuE']).replace(/^<div class="vids">|<\/div>$/g, '');
const U = 'https://www.uefa.com/', F = 'https://www.fifatrainingcentre.com/';
$('#src').innerHTML = [
  ['Spanish and Italian league goals, 2014-15 (Frontiers in Psychology, 2021)', 'https://www.frontiersin.org/articles/10.3389/fpsyg.2021.578332/full'],
  ['1,043 counters in Brazil\'s national league, 2019-20 (Motrivivência, 2022, Portuguese)', 'https://periodicos.ufsc.br/index.php/motrivivencia/article/view/85835'],
  ['Ten elite coaches read defensive situations (Motricidade)', 'https://revistas.rcaap.pt/motricidade/article/view/37005'],
  ['828 attacks and ball possession (open access study)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11382775/'],
  ['806 goals at six Futsal EUROs, 2012 to 2026', 'https://dergipark.org.tr/en/pub/rses/article/2015696'],
  ['UEFA: five themes from the 2023 Champions League finals', U + 'uefafutsalchampionsleague/news/0281-18065d0d7c90-e6c0ab4ae43e-1000--tactical-insight-five-themes-from-the-uefa-futsal-champion/'],
  ['UEFA: Futsal EURO 2022 tactical trends', U + 'futsaleuro/news/0272-146551a8bcee-910be4f64801-1000--futsal-euro-tactical-trends'],
  ['UEFA: football and futsal, the key differences', U + 'futsaleuro/news/02a1-1fb24e8f7cf0-770f187e1dd7-1000--football-vs-futsal-the-key-differences'],
  ['Italian federation: 2026 Champions League finals data', 'https://www.figc.it/en/figc/news/uefa-futsal-champions-league-2026-all-the-details-from-the-event-in-pesaro-from-statistics-to-sustainability-kf0cm8tm'],
  ['FIFA: futsal coaching manual, source of the "door lock" (PDF)', F + 'media/native/community-area-document/resources/futsal/FIFA_GFD_Futsal_Coaching_Manual_EN.pdf'],
  ['Futsal: Technical & Tactical Concepts, source of the three team rules (free book, PDF)', 'https://www.futsalfocus.net/wp-content/uploads/2016/06/Futsal-Technical-Tactical-Concepts.pdf'],
  ['FIFA: recovery after losing the ball', F + 'en/game/tournaments/fifa-futsal-world-cup/recovery.php'],
].map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join('');
toHash();
}
