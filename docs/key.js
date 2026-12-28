{
const $ = id => document.getElementById(id), L = i => String.fromCharCode(65 + i), num = n => n.toLocaleString('en-US'), folk = MK.people(), like = MK.likes(folk, 'close', 5), MID = 13;
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
// ---- the stage: 46 places, the key in the middle 26, the outskirts on both sides ----
$('stage').innerHTML = '<b style="left:7%">outskirts</b><b style="left:51.100%">middle</b><b style="left:93%">outskirts</b>'; const tiles = Array.from({ length: 26 }, (_, i) => { const t = document.createElement('div'); t.className = 't'; t.innerHTML = `<i>${L(i)}</i><small></small>`; $('stage').append(t); return t; });
const place = (g, d, cls = '', tag = '') => { const t = tiles[g]; t.style.left = (23 + d) / 46 * 100 + '%'; t.className = 't ' + cls; t.lastChild.textContent = tag; };
let word = [], key, step, phase, hist, timer = 0, job = 0;
const dist = (k, x) => { const at = k.indexOf(x), o = []; for (let d = -13; d <= 12; d++) o.push([k[(at + d + 26) % 26], d]); return o; };
const kinds = (x, d, g) => !d ? 'mid' : Math.abs(d) <= 5 ? 'near' : like[x][g] ? 'like' : 'un';
function paint() {
  const x = word[step], done = step >= word.length; let say;
  if (done || phase === 0) { key.forEach((g, i) => place(g, i - MID, step && i === MID ? 'mid' : '')); say = done ? (word.length ? `All ${word.length} letters have come down and the key is still 26 letters long. Scroll down to unwind it.` : 'Type some letters to send down.') : step ? `Next to come down: ${L(x)}.` : `The key starts in alphabetical order. First to come down: ${L(x)}.`; }
  else { const D = dist(key, x), sgn = Math.sign; for (const [g, d] of D) { const c = kinds(x, d, g);
      if (phase === 1) place(g, d, d ? '' : 'mid');
      else if (c === 'mid') place(g, 0, c); else if (c === 'near') place(g, d + sgn(d) * (d < 0 ? 18 : 17), c);
      else if (phase === 2) place(g, d, c); else place(g, c === 'like' ? d - sgn(d) * 5 : d + sgn(d) * 5, c); }
    const n = D.filter(([g, d]) => kinds(x, d, g) === 'like').length;
    say = phase === 1 ? `${L(x)} comes down. The key turns until ${L(x)} is in the middle.` : phase === 2 ? `The five nearest on each side wait on the outskirts, so nobody can cross the middle. Of the 15 left, ${n} are like ${L(x)} (blue) and ${15 - n} aren’t (orange).` : `Blue moves five seats toward ${L(x)}, orange moves five seats away. No two letters want the same seat.`; }
  $('say').textContent = say; $('key').textContent = key.map(L).join('');
  $('drops').innerHTML = word.map((c, i) => `<button data-i="${i}" aria-pressed="${i === step && !done}" title="Go to this letter">${L(c)}</button>`).join('');
  $('next').disabled = done; $('next').textContent = phase === 3 ? 'Close the gaps' : 'Next move'; $('run').textContent = timer ? 'Pause' : 'Play all';
}
function advance() { if (step >= word.length) return halt(); if (phase < 3) phase++; else { key = MK.down(key, word[step], like); hist.push(key); step++; phase = 0; } if (step >= word.length) halt(); paint(); }
function halt() { clearInterval(timer); timer = 0; }
const last = () => hist.length ? word.reduce((k, x) => MK.down(k, x, like), MK.start()) : MK.start();
function goto(i) { halt(); key = MK.start(); hist = [key]; for (let j = 0; j < i; j++) { key = MK.down(key, word[j], like); hist.push(key); } step = i; phase = 0; paint(); }
function load() { word = [...$('word').value.toUpperCase().replace(/[^A-Z]/g, '')].map(c => c.charCodeAt(0) - 65); job++; goto(word.length); $('found').textContent = 'It gets the key, the personalities and the number of letters. It is not told the message.'; $('unwind').disabled = word.length < 2; who(); }
$('next').onclick = () => { halt(); advance(); }; $('reset').onclick = () => goto(0); $('word').oninput = load;
$('run').onclick = () => { if (timer) { halt(); return paint(); } if (step >= word.length) goto(0); timer = setInterval(advance, still ? 1500 : 1100); advance(); };
$('drops').onclick = e => { if (e.target.dataset.i) { goto(+e.target.dataset.i); advance(); } };
// ---- would that have happened? ----
function who() {
  const k = last(), n = word.length; if (n < 2) { $('who').innerHTML = ''; $('whoSay').textContent = 'Send down at least two letters.'; return; }
  const yes = new Set(); for (const r of MK.before(k, like)) for (let p = 0; p < 26; p++) if (!yes.has(p) && MK.possible(MK.centre(r, p), like)) yes.add(p);
  $('who').innerHTML = Array.from({ length: 26 }, (_, i) => `<i class="${yes.has(i) ? 'yes' : ''}">${L(i)}</i>`).join('');
  const names = [...yes].sort((a, b) => a - b).map(L); $('whoSay').textContent = `${L(k[MID])} came last. Before it, ${names.length === 1 ? `only ${names[0]} passes` : `${names.length} of 26 letters pass: ${names.join(', ')}`}. The true answer is ${L(word[n - 2])}.`;
}
let worker;
$('unwind').onclick = () => {
  const id = ++job, k = last(); $('unwind').disabled = true; $('found').textContent = 'Asking the question all the way back to the alphabet…';
  worker ??= new Worker('unwind.js'); worker.onerror = () => { $('found').textContent = 'The search could not start in this browser.'; $('unwind').disabled = false; };
  worker.onmessage = ({ data }) => { if (data.id !== job) return; $('unwind').disabled = false; $('found').innerHTML = `${data.found.length === 1 ? 'One message explains this key' : `${data.found.length} messages explain this key`}: <b>${data.found.slice(0, 8).join(', ')}</b>. It checked ${num(data.checked)} possible pasts against ${num(data.starts)} possible beginnings in ${(data.ms / 1000).toFixed(1)} seconds.`; };
  worker.postMessage({ id, key: k, len: word.length, like: like.map(r => [...r]) });
};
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
