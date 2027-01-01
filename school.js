{
const F = 'https://www.fifatrainingcentre.com/en/game/tournaments/';
$('#bars').innerHTML = [['Settled attack', 30.9], ['Restarts', 22.4], ['Counter-attack', 16.6], ['Against a power play', 10.5]].map(([n, v]) => `<div class="bar"><span>${n}</span><i style="width:${v/30.9*100}%"></i><b>${v}%</b></div>`).join('');
$('#iGrid').innerHTML = [
  ['Pass and move', 'A pass alone changes nothing. The run after it moves a defender. Stand still and you mark yourself.'],
  ['Make the court big, then small', 'Spread out with the ball. Close together without it.'],
  ['Play in front, then behind', 'Short passes bring the defence up. That opens the space behind for a parallel or diagonal.'],
  ['Use the sole', 'The sole stops, hides and moves the ball without a big step. It buys time to look up.'],
  ['Always fill the far post', 'Most easy goals end there. The run costs five seconds of effort.'],
  ['Change roles at once', 'Win it: look forward first. Lose it: nearest presses, others recover to the middle.'],
].map(([h, p]) => `<div><h3>${h}</h3><p>${p}</p></div>`).join('');
for (const g of ['shapes', 'patterns', 'defend', 'restarts']) $(`#${g} .grid`).innerHTML = SCHOOL.filter(d => d.group === g).map(card).join('');
$('#technique .grid').innerHTML = TECH.map(card).join('');
$('#fly').innerHTML = vids(['q09HTybzyD0', 'n42Yzw36xes']).replace(/^<div class="vids">|<\/div>$/g, '');
$('#wGrid').innerHTML = WATCH.map(w => `<article class="drill"><h3>${w.who}</h3><p>${w.fact}</p><p class="cue">${w.task}</p>${w.link ? `<p><a href="${w.link[1]}" target="_blank" rel="noopener">${w.link[0]}</a></p>` : ''}${w.videos.length ? vids(w.videos) : ''}</article>`).join('');
$('#src').innerHTML = [
  ['FIFA: 2024 World Cup in five observations', F + 'ffwc/2024/understanding-fifa-futsal-world-cup-2024-in-5-key-observations.php'],
  ['FIFA: 2024 performance blueprint', F + 'ffwc/2024/performance-blueprint-fifa-futsal-world-cup-2024.php'],
  ['FIFA: Spain, patience in possession', F + 'ffwc/2024/spain-patience-in-possession.php'],
  ['FIFA: attacking phase, 2021 World Cup', F + 'fifa-futsal-world-cup/attacking-phase.php'],
  ['FIFA: build-up under pressure, 2021 World Cup', F + 'fifa-futsal-world-cup/opposed-build-up.php'],
  ['FIFA: role of the pivot in a 3-1', 'https://www.fifatrainingcentre.com/en/practice/futsal/block-5/3-1-system-role-of-the-pivot.php'],
  ['FIFA: defending the goal and the goal area', F + 'ffwwc/2025/defending-the-goal-and-defending-the-goal-area-the-key-differences.php'],
  ['FIFA: futsal goalkeeper manual (PDF)', 'https://www.fifatrainingcentre.com/media/native/community-area-document/resources/futsal/FIFA_GFD_Futsal_Goalkeeper_Manual_EN.pdf'],
  ['FIFA: block saves session (PDF)', 'https://www.fifatrainingcentre.com/media/native/test/futsal_block_saves.pdf'],
].map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join('');
fill([...SCHOOL, ...TECH]);
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
