{
const $ = id => document.getElementById(id), L = i => String.fromCharCode(65 + i), code = w => [...w.toUpperCase()].map(c => c.charCodeAt(0) - 65), num = n => n.toLocaleString('en-US');
const still = matchMedia('(prefers-reduced-motion:reduce)').matches, MID = 13, like = MK.likes(MK.people(), 'close', 5), plain = like.map(r => [...r]);
// the key a message leaves, shuffling after every so many letters (0 = never)
const keyOf = (w, every) => code(w).reduce((k, x, i) => { const o = MK.down(k, x, like); return every && (i + 1) % every === 0 ? MK.jumble(o) : o; }, MK.start());
const names = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
const enter = {}, leave = {};

// ---- slides and the trail of crumbs ----
const slides = [...document.querySelectorAll('.slide')], LOOK = ['woods', 'woods', 'bulb', 'party', 'party', 'party', 'pit', 'pit', 'fix', 'fix', 'party', 'bulb', 'woods'], CRUMB = 'M4 9 8 3l6-1 5 4 1 6-4 6-7 1-6-4Z';
let at = -1;
$('trail').innerHTML = slides.map((s, i) => `<button data-go="${i + 1}" aria-label="Slide ${i + 1}: ${s.querySelector('h1,h2').textContent}"><svg viewBox="0 0 22 22" aria-hidden="true"><path d="${CRUMB}"/></svg></button>`).join('');
function show(i, first) {
  if (i === at) return; leave[at]?.(); document.documentElement.style.setProperty('--from', i < at ? '-28px' : '28px'); at = i;
  slides.forEach((s, j) => s.classList.toggle('on', j === i)); slides[i].scrollTop = 0; document.body.className = LOOK[i];
  [...$('trail').children].forEach((b, j) => { b.className = j <= i ? 'been' : ''; j === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); });
  $('prev').style.visibility = i ? '' : 'hidden'; $('next').textContent = i === slides.length - 1 ? 'Start again' : 'Next'; $('skip').hidden = i === slides.length - 1; enter[i]?.();
  if (!first) slides[i].querySelector('h1,h2').focus({ preventScroll: true });
}
const read = () => Math.min(slides.length, Math.max(1, parseInt(location.hash.slice(1)) || 1)) - 1, go = i => { if (i >= 0 && i < slides.length) location.hash = i + 1; };
addEventListener('hashchange', () => show(read())); $('prev').onclick = () => go(at - 1); $('next').onclick = () => go(at === slides.length - 1 ? 0 : at + 1);
document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go - 1); });
addEventListener('keydown', e => { if (e.target.closest('input,select') || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === 'ArrowRight' || e.key === 'PageDown') go(at + 1); if (e.key === 'ArrowLeft' || e.key === 'PageUp') go(at - 1); });
let sx, sy; $('deck').addEventListener('touchstart', e => { sx = e.target.closest('input,select') ? null : e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
$('deck').addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(dy)) go(at + (dx < 0 ? 1 : -1)); });

// ---- 1 and 2: the woods ----
const tree = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-6" y="-14" width="12" height="16" fill="#0b211b"/><path d="M0-128 34-66H20L46-12H-46L-20-66H-34Z" fill="${c}" stroke="${c}" stroke-width="8" stroke-linejoin="round"/></g>`;
const house = (x, y) => `<g transform="translate(${x} ${y})"><rect x="-44" y="-62" width="88" height="62" fill="#b3245a"/><path d="M-58-58 0-108 58-58Z" fill="#4a0c26" stroke="#4a0c26" stroke-width="8" stroke-linejoin="round"/><rect x="24" y="-112" width="14" height="30" fill="#4a0c26"/><rect x="-32" y="-46" width="26" height="24" rx="3" fill="#ffd45e"/><rect x="8" y="-42" width="24" height="42" rx="3" fill="#4a0c26"/></g>`;
const walker = (x, y) => `<g id="walker" style="transform:translate(${x}px,${y}px)"><path d="M-17-30a17 17 0 0 1 34 0v22a8 8 0 0 1-8 8H-9a8 8 0 0 1-8-8Z" fill="#fff"/><circle cx="-6" cy="-31" r="2.6"/><circle cx="6" cy="-31" r="2.6"/><path d="M-5-22q5 5 10 0" fill="none" stroke="#2b0d1c" stroke-width="2.4" stroke-linecap="round"/></g>`;
const crumb = ([x, y], i, off) => `<path class="crumb${off ? ' off' : ''}" d="${CRUMB}" transform="translate(${x - 9} ${y - 9}) rotate(${i * 47} 11 11) scale(.85)"/>`;
const curve = p => p.slice(1).reduce((d, [x, y], i) => { const [a, b] = p[i], m = (a + x) / 2; return `${d}C${m} ${b} ${m} ${y} ${x} ${y}`; }, `M${p[0]}`);
const wood = (w, h, p, trees, hs, off, mode, extra) => `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="${mode}" aria-hidden="true"><rect width="${w}" height="${h}" fill="#1b463a"/>${extra}<path d="${curve(p)}" fill="none" stroke="#3a6b55" stroke-width="40" stroke-linecap="round"/>${house(...hs)}${p.slice(1).map((q, i) => crumb(q, i, off)).join('')}${trees.sort((a, b) => a[1] - b[1]).map(([x, y, s], i) => tree(x, y, s, i % 3 ? '#2c6b56' : '#37806a')).join('')}`;
const P1 = [[150, 250], [260, 300], [370, 330], [480, 300], [590, 255], [700, 270], [810, 325], [920, 345], [1030, 305], [1140, 265], [1250, 290]];
$('scene1').innerHTML = wood(1400, 420, P1, [[40, 200, 1], [260, 190, .9], [350, 215, 1.05], [450, 185, .8], [560, 178, 1], [680, 190, .85], [790, 215, 1.1], [900, 200, .9], [1010, 215, 1], [1120, 180, .9], [1230, 195, 1.05], [1350, 205, 1], [60, 395, 1.2], [330, 415, .9], [610, 410, 1.15], [760, 418, .8], [1080, 412, 1.1], [1330, 408, 1.2]], [140, 235], false, 'xMinYMax slice', '<rect width="1400" height="130" fill="#123028"/>') + walker(1250, 292) + '</svg>';
document.querySelector('#scene1 #walker').id = 'walker1';
const P2 = [[130, 160], [230, 185], [330, 150], [450, 165], [560, 215], [500, 285], [380, 290], [260, 320], [330, 395], [470, 400], [610, 380]];
$('scene2').innerHTML = wood(760, 480, P2, [[250, 125, .7], [390, 105, .75], [520, 130, .85], [640, 150, .95], [710, 250, .9], [640, 310, .75], [130, 300, .95], [60, 400, 1], [170, 440, .95], [430, 245, .6], [420, 370, .5], [560, 475, .8], [710, 465, 1]], [100, 150], true, 'xMidYMid slice', '') + walker(130, 170) + '</svg>';
{ const crumbs = [...$('scene2').querySelectorAll('.crumb')], me = $('scene2').querySelector('#walker'), put = i => me.style.transform = `translate(${P2[i][0]}px,${P2[i][1] + 8}px)`; let i = 0, dir = 1, t = 0;
  const label = () => { $('walk').textContent = dir > 0 ? 'Walk into the woods' : 'Find the way home'; };
  const stop = () => { clearInterval(t); t = 0; $('walk').disabled = false; };
  $('walk').onclick = () => { $('walk').disabled = true; $('walkSay').textContent = dir > 0 ? 'One crumb at every turn.' : 'Newest crumb first…'; t = setInterval(() => { i += dir; put(i); if (dir > 0) crumbs[i - 1].classList.remove('off'); else crumbs[i].classList.add('off'); if (i === (dir > 0 ? 10 : 0)) { stop(); $('walkSay').textContent = dir > 0 ? 'Deep in the woods, with ten crumbs behind you.' : 'Home. Every step was undone, in reverse.'; dir = -dir; label(); } }, still ? 300 : 520); };
  leave[1] = () => { stop(); i = 0; dir = 1; put(0); crumbs.forEach(c => c.classList.add('off')); $('walkSay').textContent = ''; label(); }; }

// ---- 3: the lightbulb ----
$('guess').onclick = e => { const v = e.target.dataset.v; if (!v) return; const ok = v === '10'; $('zero').className = ok ? 'hit' : ''; $('rule').textContent = ok ? '× 10' : '?';
  $('guessSay').textContent = ok ? 'Yes, and the zero on the end gave it away. The change left its own crumb, so you can undo it. Now imagine a small key that unwinds, crumb by crumb, into a whole message.' : v === '5' ? 'That would have made 128, so it can’t be that. Try another.' : 'That would have made 61.5, so it can’t be that. Try another.'; };

// ---- 4 and 6: a small party ----
const PALS = ['AE', 'AH', 'BD', 'BG', 'CF', 'CI', 'DE', 'DG', 'EI', 'FH', 'BF', 'GI', 'CH'], pal = Array.from({ length: 9 }, (_, i) => Array.from({ length: 9 }, (_, j) => +PALS.some(p => p === L(i) + L(j) || p === L(j) + L(i))));
const guest = (g, happy) => `<svg viewBox="0 0 60 78" aria-hidden="true"><path class="body" d="M4 30a26 26 0 0 1 52 0v48H4Z"/><circle class="eye" cx="21" cy="24" r="3.2"/><circle class="eye" cx="39" cy="24" r="3.2"/><path class="face" d="${happy ? 'M22 32q8 7 16 0' : 'M24 35h12'}"/><text x="30" y="66">${L(g)}</text></svg>`;
const mood = (x, g) => g === x ? 'mid' : pal[x][g] ? 'friend' : 'other';
{ let line = MK.start(9); const el = line.map(g => { const b = document.createElement('button'); b.className = 'guest'; b.setAttribute('aria-label', `Call ${L(g)}`); b.onclick = () => call(g); $('room').append(b); return b; });
  const paint = x => line.forEach((g, i) => { el[g].style.left = i / 9 * 100 + '%'; el[g].className = 'guest ' + (x === undefined ? '' : mood(x, g)); const h = x === undefined || mood(x, g) !== 'other'; if (el[g].dataset.h !== String(h)) { el[g].innerHTML = guest(g, h); el[g].dataset.h = h; } });
  const call = x => { line = MK.down(line, x, pal, 0); paint(x); $('roomSay').textContent = `${L(x)} takes the middle. Friends ${names([...pal[x].keys()].filter(j => pal[x][j]).map(L))} come in close. Everyone else backs away.`; };
  paint(); $('roomSay').textContent = 'Nobody has been called yet, so they’re in alphabetical order.'; }
{ const good = code('HAEBDGCFI'), bad = code('EHABDGCFI'); $('pair').innerHTML = [bad, good].map((r, i) => `<button data-v="${i}" aria-label="Room ${i + 1}: ${r.map(L).join(' ')}">${r.map(g => `<span class="mini ${mood(3, g)}" data-g="${L(g)}">${guest(g, mood(3, g) !== 'other')}</span>`).join('')}</button>`).join('');
  $('pair').onclick = e => { const b = e.target.closest('button'); if (!b) return; const [no, yes] = $('pair').children; no.className = 'no'; yes.className = 'yes'; no.querySelector('[data-g=E]').classList.add('oops');
    $('pairSay').textContent = `${b.dataset.v === '1' ? 'Right.' : 'Not that one.'} In the top room E is D’s friend, but E is stuck at the back behind A and H. If D had just been called, E would have come in close. Ask that about every guest, over and over, and you can walk back to the start.`; }; }

// ---- 5: hide a word in the small party ----
const small = (w, every) => code(w).reduce((k, x, i) => { const o = MK.down(k, x, pal, 0); return every && (i + 1) % every === 0 ? MK.jumble(o) : o; }, MK.start(9));
{ const WORD = code('ICE'), el = MK.start(9).map(g => { const d = document.createElement('div'); d.className = 'guest'; $('hideRoom').append(d); return d; }); let n = 0;
  const paint = () => { const x = n && n < 4 ? WORD[n - 1] : -1, done = n === 4, line = small('ICE'.slice(0, n), 0);
    line.forEach((g, i) => { el[g].style.left = i / 9 * 100 + '%'; el[g].className = 'guest ' + (x < 0 ? '' : mood(x, g)); el[g].innerHTML = guest(g, x < 0 || mood(x, g) !== 'other'); });
    $('hideDrops').innerHTML = WORD.map((c, i) => `<i class="${i === n - 1 ? 'now' : i < n ? 'in' : ''}">${L(c)}</i>`).join('');
    $('hide').textContent = n < 3 ? `Call ${L(WORD[n])}` : done ? 'Start over' : 'What’s the key?';
    $('hideSay').textContent = done ? `The key is just the order they’re standing in: ${line.map(L).join(' ')}. Nobody was added and nobody left, but ICE is hidden in there.` : n ? `${L(x)} takes the middle. Its friends are blue, and they come in close.` : 'Everyone starts in alphabetical order.'; };
  $('hide').onclick = () => { n = (n + 1) % 5; paint(); }; leave[4] = () => { n = 0; paint(); }; paint(); }

// ---- 7 and 9: two words, one key ----
const twins = every => { const W = ['ICE', 'DICE'], K = W.map(w => small(w, every)), same = K[0].every((g, i) => g === K[1][i]);
  return W.map((w, j) => `<div><div class="word">${[...w].map(c => `<i>${c}</i>`).join('')}</div><p class="cap">leaves this key</p><div class="line" role="img" aria-label="${K[j].map(L).join(' ')}">${K[j].map(g => `<span class="mini">${guest(g, true)}</span>`).join('')}</div></div>`).join('') + `<p class="verdict">${same ? 'Two words, one key.' : 'Two words, two keys.'}</p>`; };
$('clash').innerHTML = twins(0);
{ let on = false; const paint = () => { $('fixed').innerHTML = twins(on ? 3 : 0); $('shuffle').textContent = on ? 'Turn the shuffle off' : 'Turn the shuffle on'; $('shuffle').setAttribute('aria-pressed', on); $('shuffleSay').textContent = on ? 'Fixed. In the full 26-letter room, every six-letter message was tried with the shuffle on, and no two clashed.' : ''; }; $('shuffle').onclick = () => { on = !on; paint(); }; paint(); }

// ---- 8: old crumbs wear away ----
$('cols').innerHTML = [100, 100, 100, 97, 86, 37, 2, 0].map((v, i) => `<div><span>${v}%<u style="height:${v * .88}%"></u></span><em>${i + 1}</em></div>`).join('');

// ---- 10: agree first ----
{ const SENT = ['queen', 'danced', 'kingdom'], key = keyOf(SENT.join(''), 0), last = key[MID], prev = new Set(); for (const r of MK.before(key, like)) for (let p = 0; p < 26; p++) if (MK.possible(MK.centre(r, p), like)) prev.add(p);
  const c = (w, i) => w.charCodeAt(w.length + i) - 97, ends = STORY[2].filter(w => c(w, -1) === last), pass = ends.filter(w => prev.has(c(w, -2))), box = document.querySelectorAll('.slots b'); let n = 0;
  const SAY = ['Here are the 100 places it could be.', `${L(last)} is in the middle of the room, so the place ends in ${L(last)}. That leaves ${ends.length} of 100.`, `Would that have happened? Only ${pass.length} pass: ${names(pass)}.`, 'Only one sentence leads all the way back to A, B, C: queen danced kingdom.'], ASK = ['Who’s in the middle?', 'Would that have happened?', 'Follow the trail to the start', 'Start over'];
  const paint = () => { const keep = [STORY[2], ends, pass, [SENT[2]]][n]; $('places').innerHTML = STORY[2].map(w => `<i class="${n && keep.includes(w) ? 'in' : n ? 'out' : ''}">${w}</i>`).join(''); $('narrow').textContent = ASK[n]; $('narrowSay').textContent = SAY[n]; box.forEach((b, i) => b.textContent = n === 3 ? SENT[i] : '?'); };
  $('narrow').onclick = () => { n = (n + 1) % 4; paint(); }; leave[9] = () => { n = 0; paint(); }; paint(); }

// ---- 11: the working example ----
{ const WORD = code('PARTY'), EVERY = 3, tiles = MK.start().map(g => { const t = document.createElement('div'); t.className = 't'; t.innerHTML = `<i>${L(g)}</i>`; $('stage').append(t); return t; });
  const F = []; let key = MK.start(); const add = (order, cls, say, i) => F.push({ order: order.map((g, s) => [g, s, cls(g, s)]), say, i });
  add(key, () => '', 'Everyone starts in alphabetical order. That’s home.', -1);
  WORD.forEach((x, i) => { const near = new Set(), turned = MK.centre(key, x), kind = g => g === x ? 'mid' : like[x][g] ? 'friend' : 'other'; for (let d = 1; d <= 5; d++) { near.add(turned[MID - d]); near.add(turned[MID + d]); }
    add(turned, g => g === x ? 'mid' : '', `${L(x)} is called. The line turns until ${L(x)} is in the middle.`, i);
    add(turned, g => near.has(g) ? 'aside up' : kind(g), `The five nearest on each side step out of the way. Blue letters are ${L(x)}’s friends. Orange ones aren’t.`, i);
    key = MK.down(key, x, like); add(key, g => near.has(g) ? 'aside' : kind(g), 'Friends slide in close and the others back off. The ones who stepped aside go to the ends.', i);
    if ((i + 1) % EVERY === 0) { const cut = key; add(cut, (g, s) => s < 13 ? 'up' : 'low', 'Shuffle! Cut the line in half…', i); key = MK.jumble(cut); add(key, (g, s) => s % 2 ? 'low' : 'up', '…and slide the two halves together, like a deck of cards.', i); } });
  add(key, () => '', 'That’s the key. It’s still just 26 letters, but PARTY is hidden in the order. Can the page get it back?', 5);
  let f = 0, dir = 1, t = 0, known = 5; const END = F.length - 1;
  const paint = say => { const { order, i, say: own } = F[f]; for (const [g, s, cls] of order) { tiles[g].style.left = s * 3.7 + 1.9 + '%'; tiles[g].className = 't ' + cls; } $('stageSay').textContent = say ?? own;
    $('drops').innerHTML = WORD.map((x, j) => `<i class="${dir > 0 ? (j === i ? 'now' : j < i ? 'in' : '') : (j === known ? 'now' : j > known ? 'in' : '')}">${dir > 0 || j >= known ? L(x) : '?'}</i>`).join('');
    $('play').textContent = t ? 'Pause' : dir > 0 ? (f === END ? 'Unwind it' : 'Play') : f ? 'Keep unwinding' : 'Play again'; $('step').disabled = dir > 0 ? f === END : f === 0; };
  const halt = () => { clearInterval(t); t = 0; };
  const move = () => { f += dir; const { i } = F[f]; if (dir < 0) known = Math.max(0, Math.min(known, i)); if (f === (dir > 0 ? END : 0)) halt();
    paint(dir > 0 ? undefined : f === 0 ? 'Home again, in alphabetical order. The page was given only the key, and it found PARTY.' : `${L(WORD[known])} was in the middle, so ${L(WORD[known])} was called ${known === 4 ? 'last' : 'before ' + L(WORD[known + 1])}. Put everyone back where they were…`); };
  const roll = () => { t = setInterval(move, dir > 0 ? 1500 : 650); move(); };
  let w, wait; const search = () => { $('play').disabled = $('step').disabled = true; $('stageSay').textContent = 'Asking “would that have happened?” all the way back…'; w ??= new Worker('unwind.js'); const fail = () => { clearTimeout(wait); w?.terminate(); w = null; if (at !== 10) return; $('play').disabled = false; $('stageSay').textContent = 'The search didn’t finish. Press “Unwind it” to try again.'; }; w.onerror = fail; clearTimeout(wait); wait = setTimeout(fail, 15000);
    w.onmessage = ({ data }) => { clearTimeout(wait); if (at !== 10) return; $('play').disabled = false; if (data.found.length !== 1 || data.found[0] !== 'PARTY') return fail(); dir = -1; known = 5; roll(); }; w.postMessage({ id: 1, key, len: 5, like: plain, every: EVERY }); };
  $('play').onclick = () => { if (t) { halt(); return paint($('stageSay').textContent); } if (dir > 0 && f === END) return search(); if (dir < 0 && f === 0) { dir = 1; known = 5; } roll(); };
  $('step').onclick = () => { halt(); move(); };
  leave[10] = () => { halt(); f = 0; dir = 1; known = 5; $('play').disabled = false; paint(); }; paint(); }

// ---- 13: the tool ----
{ const S = [0, 1, 2].map(i => $('s' + i)), EVERY = 3; S.forEach((s, i) => { s.innerHTML = [...STORY[i]].sort().map(w => `<option>${w}</option>`).join(''); s.onchange = () => paint(); });
  let key; const HELP = 'Send the key to a friend. They can read it here.', paint = () => { key = keyOf(S.map(s => s.value).join(''), EVERY).map(L).join(''); $('myStrip').innerHTML = [...key].map(c => `<i>${c}</i>`).join(''); $('makeSay').textContent = HELP; };
  const pick = () => { S.forEach((s, i) => s.value = STORY[i][Math.random() * STORY[i].length | 0]); paint(); }; $('surprise').onclick = pick; ['queen', 'danced', 'kingdom'].forEach((w, i) => S[i].value = w); paint();
  $('copy').onclick = async () => { try { await navigator.clipboard.writeText(key); $('makeSay').textContent = `Copied: ${key}`; } catch { $('makeSay').textContent = `Your key is ${key}`; } };
  document.querySelector('.tabs').onclick = e => { const v = e.target.dataset.v; if (!v) return; for (const b of e.currentTarget.children) b.setAttribute('aria-pressed', b.dataset.v === v); $('make').hidden = v !== 'make'; $('read').hidden = v !== 'read'; if (v === 'read') $('paste').focus(); };
  // quick enough (well under a second) to run right here, so there is no background helper to wait for
  const open = () => { const k = code($('paste').value.replace(/[^a-z]/gi, '')), n = new Set(k).size; if (k.length !== 26 || n !== 26) { $('readSay').textContent = k.length === 26 ? 'A key uses each letter once. This one repeats a letter.' : `A key has 26 letters. This one has ${k.length}.`; return; }
    $('readSay').textContent = 'Following the crumbs…'; setTimeout(() => { const { found } = MK.findWords({ key: k, story: true, like: plain, every: EVERY }); if (found.length) $('readSay').innerHTML = `The key says <b>${found.join(', ')}</b>`; else $('readSay').textContent = 'No sentence leads to this key. Check that every letter was copied.'; }, 60); };
  $('unwind').onclick = open; $('paste').onkeydown = e => { if (e.key === 'Enter') open(); }; }

show(read(), true);
}
