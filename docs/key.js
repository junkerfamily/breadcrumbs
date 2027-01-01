{
const CLASH = ['YVLNMW', 'YVNLMW'];
const $ = id => document.getElementById(id), L = i => String.fromCharCode(65 + i), num = n => n.toLocaleString('en-US'), folk = MK.people(), like = MK.likes(folk, 'close', 5), MID = 13;
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
// ---- the stage: 46 places, the key in the middle 26, the outskirts on both sides ----
$('stage').innerHTML = '<b style="left:7%">outskirts</b><b style="left:51.100%">middle</b><b style="left:93%">outskirts</b>'; const tiles = Array.from({ length: 26 }, (_, i) => { const t = document.createElement('div'); t.className = 't'; t.innerHTML = `<i>${L(i)}</i><small></small>`; $('stage').append(t); return t; });
const place = (g, d, cls = '', tag = '') => { const t = tiles[g]; t.style.left = (23 + d) / 46 * 100 + '%'; t.className = 't ' + cls; t.lastChild.textContent = tag; };
const due = n => every > 0 && n % every === 0, send = (k, x, n) => { const o = MK.down(k, x, like); return due(n) ? MK.jumble(o) : o; };
const LIST = new Set(W5), START = { letters: 'PARTY', words: 'PARTY CRUMB', story: 'QUEEN DANCED KINGDOM' };
STORY.forEach((list, i) => { $('s' + i).innerHTML = list.map(w => `<option value="${w.toUpperCase()}">${w}</option>`).join(''); $('s' + i).onchange = () => setMode('story', [0, 1, 2].map(j => $('s' + j).value).join(' ')); });
const press = (id, v) => $(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(v)));
let ready = true, mode = 'letters', typed = [], every = 0, word = [], key, step, phase, hist, timer = 0, job = 0;
const dist = (k, x) => { const at = k.indexOf(x), o = []; for (let d = -13; d <= 12; d++) o.push([k[(at + d + 26) % 26], d]); return o; };
const kinds = (x, d, g) => !d ? 'mid' : Math.abs(d) <= 5 ? 'near' : like[x][g] ? 'like' : 'un';
function paint() {
  const x = word[step], done = step >= word.length; let say;
  if (done || phase === 0) { key.forEach((g, i) => place(g, i - MID, step && i === MID && !due(step) ? 'mid' : '')); say = done ? (word.length ? `All ${word.length} letters have come down and the key is still 26 letters long. Scroll down to unwind it.` : 'Type some letters to send down.') : step ? `Next to come down: ${L(x)}.` : `The key starts in alphabetical order. First to come down: ${L(x)}.`; }
  else if (phase === 4) { const k = MK.down(key, x, like); k.forEach((g, i) => { place(g, (i < MID ? i * 2 : (i - MID) * 2 + 1) - MID, i < MID ? 'up' : 'low'); }); say = `Jumble time, after letter ${step + 1}. The key is cut in half: the left half goes up, the right half goes down, and they slide together like shuffled cards. It’s the same move every time, so it can be undone exactly.`; }
  else { const D = dist(key, x), sgn = Math.sign; for (const [g, d] of D) { const c = kinds(x, d, g);
      if (phase === 1) place(g, d, d ? '' : 'mid');
      else if (c === 'mid') place(g, 0, c); else if (c === 'near') place(g, d + sgn(d) * (d < 0 ? 18 : 17), c);
      else if (phase === 2) place(g, d, c); else place(g, c === 'like' ? d - sgn(d) * 5 : d + sgn(d) * 5, c); }
    const n = D.filter(([g, d]) => kinds(x, d, g) === 'like').length;
    say = phase === 1 ? `${L(x)} comes down. The key turns until ${L(x)} is in the middle.` : phase === 2 ? `The five nearest on each side wait on the outskirts, so nobody can cross the middle. Of the 15 left, ${n} are like ${L(x)} (blue) and ${15 - n} aren’t (orange).` : `Blue moves five seats toward ${L(x)}, orange moves five seats away. No two letters want the same seat.`; }
  $('say').textContent = say; $('key').textContent = key.map(L).join('');
  const starts = new Set(); if (mode !== 'letters') typed.reduce((n, w) => (starts.add(n + w.length), n + w.length), 0);
  $('drops').innerHTML = word.map((c, i) => `<button data-i="${i}" aria-pressed="${i === step && !done}" title="Go to this letter"${starts.has(i) ? ' class="gap"' : ''}>${L(c)}</button>`).join('');
  $('next').disabled = done; $('next').textContent = phase === 3 ? (due(step + 1) ? 'Jumble' : 'Close the gaps') : phase === 4 ? 'Finish the jumble' : 'Next move'; $('run').textContent = timer ? 'Pause' : 'Play all';
}
function advance() { if (step >= word.length) return halt(); if (phase < 3 || (phase === 3 && due(step + 1))) phase++; else { key = send(key, word[step], step + 1); hist.push(key); step++; phase = 0; } if (step >= word.length) halt(); paint(); }
function halt() { clearInterval(timer); timer = 0; }
const last = () => hist.length ? word.reduce((k, x, i) => send(k, x, i + 1), MK.start()) : MK.start();
function goto(i) { halt(); key = MK.start(); hist = [key]; for (let j = 0; j < i; j++) { key = send(key, word[j], j + 1); hist.push(key); } step = i; phase = 0; paint(); }
function load() {
  const W = mode === 'words', T = mode === 'story'; press('mode', mode); $('pick').hidden = !W && !T; $('pick').textContent = T ? 'Pick one for me' : 'Pick words for me'; $('perWord').hidden = !W; $('word').hidden = T; $('slots').hidden = !T; $('wordLabel').textContent = T ? 'Who, did what, where' : 'Letters coming down'; $('wordLabel').htmlFor = T ? 's0' : 'word'; if (T) $('word').value.split(' ').forEach((w, i) => $('s' + i).value = w); $('word').maxLength = T ? 20 : W ? 11 : 6; $('word').classList.toggle('wide', W);
  typed = $('word').value.toUpperCase().split(/[^A-Z]+/).filter(Boolean); const odd = W ? typed.filter(w => !LIST.has(w.toLowerCase())) : [];
  $('oops').hidden = !odd.length; $('oops').textContent = odd.length ? odd.map(w => w.length === 5 ? `${w} isn’t on the list of ${num(W5.length)} words.` : `${w} has ${w.length} letters, not 5.`).join(' ') : '';
  ready = W ? typed.length > 0 && typed.length < 3 && !odd.length : true; press('every', every); word = [...$('word').value.toUpperCase().replace(/[^A-Z]/g, '')].map(c => c.charCodeAt(0) - 65); job++; goto(word.length); $('found').textContent = `It gets the key, the personalities and ${T ? 'the three word lists' : `the number of ${W ? 'words' : 'letters'}`}. It is not told the message.`; $('unwind').disabled = word.length < 2 || !ready; $('funnel').hidden = true; who(); }
$('every').onclick = e => { const v = e.target.dataset.v; if (v === undefined) return; every = +v; load(); };
$('clash').onclick = () => { setMode('letters', CLASH[0]); $('back').scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); $('unwind').click(); };
$('next').onclick = () => { halt(); advance(); }; $('reset').onclick = () => goto(0); $('word').oninput = load;
$('run').onclick = () => { if (timer) { halt(); return paint(); } if (step >= word.length) goto(0); timer = setInterval(advance, still ? 1500 : mode === 'story' ? 450 : mode === 'words' ? 650 : 1100); advance(); };
$('drops').onclick = e => { if (e.target.dataset.i) { goto(+e.target.dataset.i); advance(); } };
// ---- would that have happened? ----
function who() {
  const n = word.length, k = due(n) ? MK.unjumble(last()) : last(); if (n < 2) { $('who').innerHTML = ''; $('whoSay').textContent = 'Send down at least two letters.'; return; }
  const yes = new Set(); for (const r of MK.before(k, like)) for (let p = 0; p < 26; p++) if (due(n - 1)) { const q = MK.unjumble(MK.centre(r, p)); if (!yes.has(q[MID]) && MK.possible(q, like)) yes.add(q[MID]); } else if (!yes.has(p) && MK.possible(MK.centre(r, p), like)) yes.add(p);
  $('who').innerHTML = Array.from({ length: 26 }, (_, i) => `<i class="${yes.has(i) ? 'yes' : ''}">${L(i)}</i>`).join('');
  const names = [...yes].sort((a, b) => a - b).map(L); $('whoSay').textContent = `${due(n) ? 'Undo the jumble first. Then ' : ''}${L(k[MID])} came last. Before it, ${names.length === 1 ? `only ${names[0]} passes` : `${names.length} of 26 letters pass: ${names.join(', ')}`}. The true answer is ${L(word[n - 2])}.${mode !== 'letters' && ready ? endings(k[MID], yes) : ''}`;
}
function endings(last, yes) { const T = mode === 'story', list = T ? STORY[2] : W5, n = list.filter(w => w.charCodeAt(w.length - 1) - 97 === last && yes.has(w.charCodeAt(w.length - 2) - 97)).length; return ` Then ask if it’s even ${T ? 'one of the places' : 'a word'}: only ${num(n)} of ${num(list.length)} ${n === 1 ? 'ends' : 'end'} that way.`; }
let worker, wordWorker;
$('unwind').onclick = () => {
  if (mode !== 'letters') return unwindWords();
  const id = ++job, k = last(); $('unwind').disabled = true; $('found').textContent = 'Asking the question all the way back to the alphabet…';
  worker ??= new Worker('unwind.js'); worker.onerror = () => { $('found').textContent = 'The search could not start in this browser.'; $('unwind').disabled = false; };
  worker.onmessage = ({ data }) => { if (data.id !== job) return; $('unwind').disabled = false; $('found').innerHTML = `${data.found.length === 1 ? 'One message explains this key' : `${data.found.length} messages explain this key`}: <b>${data.found.slice(0, 8).join(', ')}</b>. It checked ${num(data.checked)} possible pasts against ${num(data.starts)} possible beginnings in ${(data.ms / 1000).toFixed(1)} seconds.${data.found.length > 1 ? ' Try it again with the jumble on.' : ''}`; };
  worker.postMessage({ id, key: k, len: word.length, like: like.map(r => [...r]), every });
};
function unwindWords() {
  const id = ++job, k = last(), count = typed.length, T = mode === 'story'; $('unwind').disabled = true; $('funnel').hidden = true; $('found').textContent = `Asking both questions${T ? '' : '. This takes a few seconds'}…`;
  wordWorker ??= new Worker('unwind-words.js'); wordWorker.onerror = () => { $('found').textContent = 'The search could not start in this browser.'; $('unwind').disabled = false; };
  wordWorker.onmessage = ({ data: d }) => { if (d.id !== job) return; $('unwind').disabled = false; $('funnel').hidden = false;
    const w = n => Math.max(.004, n / d.words); $('funnel').innerHTML = [[T ? 'Possible places' : count > 1 ? 'Possible last words' : 'Possible words', d.words], ['End in the middle letter', d.endLast], ['Would that have happened?', d.left], [count > 1 ? 'Explain the whole key' : 'Explain the key', d.found.length, 1]].map(([l, v, hot]) => `<div${hot ? ' class="hot"' : ''}><label>${l}</label><span><i style="width:calc((100% - 70px) * ${w(v)})"></i><b>${num(v)}</b></span></div>`).join('');
    $('found').innerHTML = `${d.found.length === 1 ? `One ${T ? 'sentence' : 'message'} explains this key` : `${d.found.length} ${T ? 'sentences' : 'messages'} explain this key`}: <b>${d.found.slice(0, 8).join(', ').toUpperCase()}</b>. ${count > 1 ? `It tried ${T ? (d.left === 1 ? 'that one place' : `each of those ${num(d.left)} places`) : (d.left === 1 ? 'that one last word' : `each of those ${num(d.left)} last words`)} after all ${num(d.starts)} ${T ? 'ways to begin' : 'first words'}, ${num(d.tried)} ${T ? 'sentences' : 'messages'} in all, in` : 'It took'} ${(d.ms / 1000).toFixed(1)} seconds.`; };
  wordWorker.postMessage({ id, key: k, count, story: T, like: like.map(r => [...r]), every });
}
const setMode = (m, text) => { mode = m; if (m !== 'words' && every === 5) every = 0; $('word').value = text; load(); };
$('mode').onclick = e => { const v = e.target.dataset.v; if (v && v !== mode) setMode(v, START[v]); };
$('pick').onclick = () => { if (mode === 'story') return setMode('story', STORY.map(l => l[Math.random() * l.length | 0]).join(' ').toUpperCase()); const w = () => W5[Math.random() * W5_EVERYDAY | 0]; setMode('words', `${w()} ${w()}`.toUpperCase()); };
$('tryWords').onclick = () => { every = 5; setMode('words', START.words); $('back').scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); $('unwind').click(); };
$('tryStory').onclick = () => { setMode('story', START.story); $('back').scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); $('unwind').click(); };
$('agree').innerHTML = [['Any length, any order', 36], ['Agreed pattern of lengths', 97], ['Always the same length', 97]].map(([l, v]) => `<div${v < 50 ? ' class="hot"' : ''}><label>${l}</label><span><i style="width:calc((100% - 60px) * ${v / 100})"></i><b>${v}%</b></span></div>`).join('');
$('first').innerHTML = [['No checking', 37], ['Check, 2 ways to say it', 61], ['Check, 4 ways to say it', 85], ['Check, 8 ways to say it', 98]].map(([l, v], i) => `<div${i ? '' : ' class="hot"'}><label>${l}</label><span><i style="width:calc((100% - 60px) * ${v / 100})"></i><b>${v}%</b></span></div>`).join('');
$('reach').innerHTML = [['Any letters', 16], ['All 8,524 words', 30], ['3,000 words', 30], ['1,000 words', 40]].map(([l, v]) => `<div><label>${l}</label><span><i style="width:calc((100% - 100px) * ${v / 40})"></i><b>${v}${v > 16 ? ` (${v / 5} words)` : ''}</b></span></div>`).join('');
// ---- personalities ----
const TRAITS = ['Chews gum', 'Laughs loudly', 'Stays late', 'Likes dancing', 'Talks a lot', 'Loves cake', 'Tells jokes', 'Sings along', 'Wears hats', 'Shares snacks'];
$('pa').innerHTML = $('pb').innerHTML = folk.map((_, i) => `<option value="${i}">${L(i)}</option>`).join(''); $('pa').value = 15; $('pb').value = 4;
const compare = () => { const a = +$('pa').value, b = +$('pb').value, n = MK.TESTS.close(folk[b], folk[a]), at = v => 6 + (v - 1) / 9 * 88; $('traits').innerHTML = TRAITS.map((t, i) => { const x = folk[a][i], y = folk[b][i], s = Math.abs(x - y) <= 2; return `<div class="tr ${s ? '' : 'no'}"><span>${t}</span><div><u style="left:${at(x)}%">${L(a)}</u><u style="left:${at(y)}%;${x === y ? 'margin-left:9px' : ''}">${L(b)}</u></div><b>${s ? 'shared' : ''}</b></div>`; }).join('') + `<p class="find">${a === b ? 'Pick two different letters.' : `${n} of 10 shared, so ${L(b)} moves ${n >= 5 ? 'toward' : 'away from'} ${L(a)}.`}</p>`; };
$('pa').onchange = $('pb').onchange = compare; compare();
// ---- results ----
$('tests').innerHTML = [['1 to 5 letters', 'Every message tried, 11,881,376 at five letters. Each one left a different key.'], ['6 letters', 'All 308,915,776 tried. They left 308,915,768 different keys, so there were only eight clashes.'], ['7 letters', '8 of 8 random messages unwound to exactly one explanation, the true one.'], ['8 letters', '12 of 12 the same, each in about ten seconds or less.'], ['9 to 16', 'Expected to work for most messages, but the search gets dozens of times longer with each letter. Not tested.'], ['17 and up', 'Impossible for every message. Only 2<sup>79.8</sup> keys can ever pass the question, and there are more messages than that.']].map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('');
$('cliff').innerHTML = [100, 100, 100, 97, 86, 37, 2, 0].map((v, i) => `<div${v < 50 ? ' class="hot"' : ''}><label>${i + 1} letter${i ? 's' : ''}</label><span><i style="width:calc((100% - 60px) * ${v / 100})"></i><b>${v}%</b></span></div>`).join('');
load(); $('wrap').scrollLeft = ($('wrap').scrollWidth - $('wrap').clientWidth) / 2;
}
