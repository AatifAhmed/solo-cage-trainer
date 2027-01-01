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
for (const g of ['shapes', 'rotations', 'patterns', 'defend', 'restarts']) $(`#${g} .grid`).innerHTML = SCHOOL.filter(d => d.group === g).map(card).join('');
$('#technique .grid').innerHTML = TECH.map(card).join('');
$('#fly').innerHTML = vids(['q09HTybzyD0', 'n42Yzw36xes']).replace(/^<div class="vids">|<\/div>$/g, '');
$('#wGrid').innerHTML = WATCH.map(w => `<article class="drill"><h3>${w.who}</h3><p>${w.fact}</p><p class="cue">${w.task}</p>${w.link ? `<p><a href="${w.link[1]}" target="_blank" rel="noopener">${w.link[0]}</a></p>` : ''}${w.videos.length ? vids(w.videos) : ''}</article>`).join('');
const MAN = 'https://www.fifatrainingcentre.com/media/native/community-area-document/resources/futsal/FIFA_GFD_Futsal_Coaching_Manual_EN.pdf';
$('#rdGrid').innerHTML = [
  ['Futsal: Technical & Tactical Concepts', 'Berdejo-del-Fresno, Steel and Jennings, 2015. Free book, about 115 pages.', 'Read the attacking formations first, then the 25 rules for players near the end.', 'https://www.futsalfocus.net/wp-content/uploads/2016/06/Futsal-Technical-Tactical-Concepts.pdf', 'Open the book (PDF, 70 MB)'],
  ['FIFA futsal coaching manual', 'Free, and written for coaches. Long, so do not read it in order.', 'Go to section 11.2. Recovery (11.2.6) and counter-press (11.2.7) fit your problem.', MAN, 'Open the manual (PDF, 22 MB)'],
  ['Occupying spaces and positional fluidity', 'Simone Contran, Italian federation UEFA Pro course thesis, 2023/24. About 11-a-side.', 'Read pages 220 to 227. They explain futsal rotations in 11-a-side language.', 'https://www.figc.it/media/256232/thesis-occupying-spaces-and-positional-fluidity-ridotta.pdf', 'Open the thesis (PDF, 13 MB)'],
  ['UEFA: five themes from the 2023 finals', 'A short article on how the best clubs in Europe played.', 'Look for when Palma change from a 3-1 to a 4-0, and why.', 'https://www.uefa.com/uefafutsalchampionsleague/news/0281-18065d0d7c90-e6c0ab4ae43e-1000--tactical-insight-five-themes-from-the-uefa-futsal-champion/', 'Open the article'],
].map(([t, by, job, u, l]) => `<article class="drill"><h3>${t}</h3><p>${by}</p><p class="cue">${job}</p><p><a href="${u}" target="_blank" rel="noopener">${l}</a></p></article>`).join('');
$('#src').innerHTML = [
  ['Futsal: Technical & Tactical Concepts, for the shapes, figure of 8 and 1-3 (PDF)', 'https://www.futsalfocus.net/wp-content/uploads/2016/06/Futsal-Technical-Tactical-Concepts.pdf'],
  ['Italian federation thesis, for the X rotation (PDF)', 'https://www.figc.it/media/256232/thesis-occupying-spaces-and-positional-fluidity-ridotta.pdf'],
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
toHash();
}
