{
const $ = id => document.getElementById(id), esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const press = (box, v) => box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(v)));
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const HUES = ['#ffd45e', '#8fd8ea', '#ffffff', '#ff9d5c', '#ffb9cd'];
const num = n => n.toLocaleString('en-US');

// ================= the room =================
$('bunting').innerHTML = '<path d="M0 6Q300 34 600 10T1200 6" fill="none" stroke="#54102e" stroke-width="3"/>' + Array.from({ length: 24 }, (_, i) => { const x = i * 50 + 6, y = 8 + Math.sin(i / 24 * Math.PI * 2) * 7 + 5; return `<path d="M${x} ${y}h36l-18 32z" fill="${HUES[i % 5]}"/>`; }).join('');
const guests = {};
[...BC.GUESTS].forEach((g, i) => {
  const d = document.createElement('div'), c = HUES[(i * 2) % 5], hat = HUES[(i * 2 + 1) % 5]; d.className = 'g';
  d.innerHTML = `<svg viewBox="0 0 60 112"><ellipse cx="30" cy="109" rx="24" ry="4" fill="#0003"/>${i % 3 ? `<path d="M19 21L31 0l10 21z" fill="${hat}"/><circle cx="31" cy="1" r="3.5" fill="#fff"/>` : `<path d="M14 24q16-18 32 0z" fill="${hat}"/>`}<circle cx="30" cy="34" r="16" fill="${c}"/><path d="M39 21a16 16 0 0 1-5 28.500a20 20 0 0 0 5-28.500z" fill="#0002"/><circle cx="24.500" cy="33" r="2.200" fill="#2b0d1c"/><circle cx="35.500" cy="33" r="2.200" fill="#2b0d1c"/><path d="M25 40q5 ${3 + i % 4} 10 0" fill="none" stroke="#2b0d1c" stroke-width="2" stroke-linecap="round"/><path d="M6 109V70q0-19 24-19t24 19v39z" fill="${c}"/><path d="M42 53q12 4 12 17v39H44z" fill="#0002"/><text x="29" y="93" fill="#2b0d1c">${g}</text></svg>`;
  $('guests').append(d); guests[g] = d;
});
function seatAll(key) { [...key].forEach((g, i) => { const s = guests[g].style, back = i < 13; s.left = (i % 13) * 7.692 + '%'; s.top = back ? '11%' : '49%'; s.zIndex = back ? 1 : 2; }); }

let kind = 'oldfriends', when = 'more', rooms = [], ri = 0, cram = null, at = 0, timer = 0, roomKey = '';
const cur = () => cram && when === 'cram' ? cram : rooms[ri];
function compute() {
  stop(); const t = BC.clean($('msg').value);
  rooms = BC.pack(t, kind); ri = 0; cram = rooms.length > 1 ? BC.cram(t, kind) : null;
  $('over').hidden = !cram; press($('kind'), kind); press($('when'), when);
  $('tabs').innerHTML = cram && when === 'more' ? rooms.map((_, i) => `<button data-i="${i}">Room ${i + 1}</button>`).join('') : '';
  openRoom();
}
function openRoom() {
  const r = cur(); $('scrub').max = r ? r.trail.length - 1 : 0; at = r ? r.trail.length - 1 : 0;
  $('tabs').querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', i === ri)); show();
}
function show() {
  const r = cur(), isCram = r && r === cram; $('scrub').value = at;
  if (!r) { roomKey = BC.seat(0n); seatAll(roomKey); $('key').textContent = roomKey; $('line').innerHTML = '<span>Nobody has arrived. The room is in alphabetical order.</span>'; $('status').textContent = 'Type a message to start the party.'; $('fillbar').style.width = 0; $('back').hidden = true; song(); return; }
  const n = r.trail.length - 1, shows = r.trail.slice(1).map(t => t.show).reverse(), x = r.trail[at].x, used = BC.bits(x);
  roomKey = BC.seat(x % BC.ROOMS); seatAll(roomKey); $('key').textContent = roomKey;
  const out = shows.slice(0, n - at).join(''), inside = shows.slice(n - at).join('');
  $('line').innerHTML = `<b>${esc(out)}</b><span>${esc(inside)}</span>`;
  const pct = used / BC.FULL * 100; $('fillbar').style.width = Math.min(100, pct) + '%'; $('fillbar').parentNode.classList.toggle('full', pct > 100);
  const len = rooms.reduce((a, q) => a + q.trail.slice(1).map(t => t.show).join('').length, 0);
  $('status').textContent = at === 0 ? 'Everyone has left and the room is back in alphabetical order. That is how it knows to stop.'
    : at < n ? `Bright letters have left the party, faded ones are still in the room. The room is ${pct.toFixed(0)}% full.`
    : isCram ? `This needs ${pct.toFixed(0)}% of the room. The number has wrapped around and earlier arrivals are gone.`
    : rooms.length > 1 ? `Too long for one room, so it takes ${rooms.length}. This one is ${pct.toFixed(0)}% full and holds ${shows.join('').trimEnd().length} characters.`
    : `${shows.join('').trimEnd().length} characters in one room, ${pct.toFixed(0)}% full. Only letters and spaces are kept.`;
  $('back').hidden = !isCram;
  if (isCram) { const want = BC.clean($('msg').value); let k = 0; while (k < want.length && r.back[k] === want[k]) k++; $('back').innerHTML = `What comes back out: ${esc(r.back.slice(0, k))}<mark>${esc(r.back.slice(k, k + 90)) || '(nothing more)'}</mark>`; }
  $('play').textContent = timer ? 'Pause' : at === 0 ? 'Send them in' : at === n ? 'Unwind the room' : dir < 0 ? 'Keep unwinding' : 'Keep filling';
  $('play').disabled = isCram; $('scrub').disabled = isCram;
  if (!timer) song();
}
let dir = -1;
function stop() { clearInterval(timer); timer = 0; }
$('play').onclick = () => {
  if (timer) { stop(); show(); return; }
  const n = cur()?.trail.length - 1; if (!n) return;
  if (at === n) dir = -1; if (at === 0) dir = 1;
  timer = setInterval(() => { at += dir; if (at <= 0 || at >= n) stop(); show(); }, still ? 500 : 330); at += dir; if (at <= 0 || at >= n) stop(); show();
};
$('scrub').oninput = e => { stop(); const v = +e.target.value; dir = v < at ? -1 : 1; at = v; show(); };
$('msg').oninput = compute;
$('kind').onclick = e => { if (e.target.dataset.v) { kind = e.target.dataset.v; compute(); readKey(); } };
$('when').onclick = e => { if (e.target.dataset.v) { when = e.target.dataset.v; compute(); } };
$('tabs').onclick = e => { if (e.target.dataset.i) { stop(); ri = +e.target.dataset.i; openRoom(); } };
$('copy').onclick = async () => { let ok = true; try { await navigator.clipboard.writeText(roomKey); } catch { ok = false; } $('copy').textContent = ok ? 'Copied' : 'Select it to copy'; setTimeout(() => $('copy').textContent = 'Copy', 1500); };
function readKey() { const k = $('paste').value.toUpperCase().replace(/[^A-Z]/g, ''); if (!k) { $('read').textContent = ''; return; } if (k.length !== 26 || new Set(k).size !== 26) { $('read').textContent = `${new Set(k).size} of 26 different letters`; return; } $('read').textContent = '“' + BC.unpack([k], kind) + '”'; }
$('paste').oninput = readKey;

// ================= the trick =================
{ let x = 0n, rows = ''; for (const ch of 'dna') { const s = BC.CHARS.indexOf(ch) + 1, was = x; x = x * 27n + BigInt(s); rows += `<div><strong>${ch.toUpperCase()}</strong><p style="margin:0">${num(was)} × 27 + ${s} = <b>${num(x)}</b><small>${ch.toUpperCase()} is letter ${s}. Undo: ${num(x)} ÷ 27 = ${num(was)}, remainder <u>${s}</u></small></p></div>`; }
  $('steps').innerHTML = rows + `<div><strong>=</strong><p style="margin:0"><code>${BC.seat(x)}</code><small>Seating number ${num(x)}. Only the last few guests have moved, because the room is nearly empty.</small></p></div>`; }

// ================= which rules can be undone =================
const perms = (a) => a.length < 2 ? [a] : a.flatMap((g, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [g, ...p]));
const P720 = perms([...'ADNQUZ']), P = (r, g) => r.indexOf(g), swap = (r, i, j) => { const o = [...r]; [o[i], o[j]] = [o[j], o[i]]; return o; };
const put = (r, g, at) => { const o = r.filter(q => q !== g); o.splice(at, 0, g); return o; };
const RULES = [
  ['Q sits down right beside U', r => { const o = r.filter(g => g !== 'Q'); o.splice(P(o, 'U') + 1, 0, 'Q'); return o; }],
  ['Q and U swap seats', r => swap(r, P(r, 'Q'), P(r, 'U'))],
  ['Z moves 3 seats right and stops at the wall', r => put(r, 'Z', Math.min(5, P(r, 'Z') + 3))],
  ['Z moves 3 seats right and loops round the room', r => put(r, 'Z', (P(r, 'Z') + 3) % 6)],
  ['If Z is next to Q, Z trades places with A', r => Math.abs(P(r, 'Z') - P(r, 'Q')) === 1 ? swap(r, P(r, 'Z'), P(r, 'A')) : r],
  ['Whoever is left of U trades with the guest by the door', r => P(r, 'U') ? swap(r, 0, P(r, 'U') - 1) : r],
  ['Everyone between Q and U turns around in order', r => { const [a, b] = [P(r, 'Q'), P(r, 'U')].sort((x, y) => x - y); return [...r.slice(0, a + 1), ...r.slice(a + 1, b).reverse(), ...r.slice(b)]; }],
  ['Everyone lines up in alphabetical order', r => [...r].sort()],
].map(([name, f]) => { const seen = new Map(); let clash = null; for (const r of P720) { const k = f(r).join(''); if (seen.has(k)) clash ??= [seen.get(k), r]; else seen.set(k, r); } return { name, f, n: seen.size, clash }; });
$('rules').innerHTML = RULES.map((r, i) => `<button data-v="${i}"><span>${r.name}</span><em>${r.n === 720 ? '✓ reversible' : '✕ ' + r.n + ' of 720'}</em></button>`).join('');
const seats = r => `<div class="seats">${[...r].map(g => `<i style="background:${HUES['ADNQUZ'.indexOf(g) % 5]};${g === 'Z' ? 'background:#c9b6ff' : g === 'N' ? 'box-shadow:inset 0 0 0 1.5px #2b0d1c55' : ''}">${g}</i>`).join('')}</div>`;
$('scene').innerHTML = `<h3>Before</h3>${seats('AUDZN')}<h3>Q walks in</h3>${seats('ZADNQU')}<p>U is suddenly at Q’s side and Z is as far away as possible. The room itself says who came in.</p>`;
function rule(i) { const r = RULES[i]; press($('rules'), i);
  const [a, b] = r.clash || [[...'NQDZUA']]; $('ex').innerHTML = r.clash
    ? `<h3>One room</h3>${seats(a)}<h3>A different room</h3>${seats(b)}<h3>Both end up like this</h3>${seats(r.f(a))}<p><b>Stuck.</b> 720 rooms went in and only ${r.n} came out, so some starting rooms can’t be recovered.</p>`
    : `<h3>Before</h3>${seats(a)}<h3>After</h3>${seats(r.f(a))}<p><b>Safe to undo.</b> 720 rooms went in and 720 different rooms came out.</p>`; }
$('rules').onclick = e => { const b = e.target.closest('button'); if (b) rule(+b.dataset.v); }; rule(0);

// ================= 720 seats =================
const shuffled = n => { const a = Uint16Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i; i--) { const j = Math.random() * (i + 1) | 0, t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
let books, mode = 'random';
const roll = () => { const cyc = shuffled(720), filler = []; cyc.forEach((x, i) => filler[x] = cyc[(i + 1) % 720]); const same = [0, 1, 2].map(() => shuffled(720)); books = { filler, same, fresh: Array.from({ length: 6 }, () => [0, 1, 2].map(() => shuffled(720))) }; };
$('grid').innerHTML = '<i></i>'.repeat(720); const cells = [...$('grid').children];
function party(k) {
  let list = [{ x: 0, m: '' }], moves = 0;
  for (let s = 0; s < k; s++) { const taken = new Set(), next = [];
    for (let a = 0; a < 3; a++) for (const p of list) {
      let x = mode === 'tidy' ? (p.x * 3 + a) % 720 : (mode === 'fresh' ? books.fresh[s] : books.same)[a][p.x];
      if (mode === 'filler' && taken.size < 720) while (taken.has(x)) { x = books.filler[x]; moves++; }
      taken.add(x); next.push({ x, m: p.m + 'ABC'[a] }); }
    list = next; }
  return { list, moves };
}
function drawGrid() {
  const k = +$('k').value, { list, moves } = party(k), by = new Map(); list.forEach(p => by.set(p.x, [...(by.get(p.x) || []), p.m]));
  let lost = 0; cells.forEach((c, i) => { const m = by.get(i); c.className = !m ? '' : m.length > 1 ? 'bad' : 'ok'; c.title = m ? `Seating ${P720[i].join('')}: ${m.slice(0, 4).join(', ') || 'start'}${m.length > 4 ? '…' : ''}` : ''; if (m && m.length > 1) lost += m.length; });
  $('kOut').textContent = k; press($('mode'), mode);
  $('gridSay').textContent = `${num(list.length)} ${list.length === 1 ? 'story' : 'stories'}, ${by.size} of 720 seatings used. ` + (lost ? `${lost} stories share a seating with another and can’t be told apart.` : 'Every story can be unwound.') + (moves ? ` Filler moves needed: ${num(moves)}.` : '');
}
$('mode').onclick = e => { if (e.target.dataset.v) { mode = e.target.dataset.v; drawGrid(); } }; $('reroll').onclick = () => { roll(); drawGrid(); }; $('k').oninput = drawGrid; roll(); drawGrid();

// ================= a million rulebooks =================
const BINS = { 190: 1, 200: 1, 280: 1, 290: 8, 300: 17, 310: 32, 320: 85, 330: 339, 340: 894, 350: 1420, 360: 1031, 370: 399, 380: 210, 390: 602, 400: 2187, 410: 7350, 420: 20422, 430: 54866, 440: 140718, 450: 262103, 460: 289567, 470: 166902, 480: 45293, 490: 5293, 500: 256, 510: 3 };
let mine = [];
function hist() {
  const s = $('hist'), W = Math.max(300, s.clientWidth), H = 290, L = 8, R = 14, top = 58, base = H - 46, X = v => L + (v - 180) / 560 * (W - L - R), Y = n => base - n / 300000 * (base - top); s.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const w = X(190) - X(180), mid = W < 560;
  s.innerHTML = `<rect x="${X(720)}" y="${top}" width="${X(740) - X(720)}" height="${base - top}" fill="var(--none)"/>`
    + Object.entries(BINS).map(([b, n]) => `<rect x="${X(+b) + 1}" y="${Math.min(Y(n), base - 1)}" width="${Math.max(1, w - 2)}" height="${Math.max(1, base - Y(n))}" rx="2" fill="var(--ok)"><title>${b} to ${+b + 9} rooms: ${num(n)} rulebooks</title></rect>`).join('')
    + `<path d="M${L} ${base}H${W - R}" stroke="var(--ink)"/><path d="M${X(720)} ${top - 8}V${base}" stroke="var(--bad)" stroke-width="3"/>`
    + `<text x="${X(720) - 8}" y="${top + 8}" text-anchor="end" font-weight="700">Ceiling: 720</text>${mid ? '' : `<text x="${X(720) - 8}" y="${top + 27}" text-anchor="end">nothing gets past here</text>`}`
    + `<path d="M${X(511)} ${base - 4}V${base - 40}" stroke="var(--ink)"/><text x="${X(511) + 6}" y="${base - 30}">Best: 511</text><text x="${X(458)}" y="${top - 22}" text-anchor="middle">Average 458</text>`
    + (mine.length ? `<circle cx="${X(Math.max(...mine))}" cy="${base}" r="6" fill="var(--bad)" stroke="var(--tint)" stroke-width="2"/>` : '')
    + [200, 300, 400, 500, 600, 700].map(v => `<text x="${X(v)}" y="${base + 20}" text-anchor="middle">${v}</text>`).join('') + `<text x="${L}" y="${H - 6}">Different rooms reached, out of 729 stories</text>`;
}
const histRO = new ResizeObserver(hist); histRO.observe($('hist'));
$('roll').onclick = () => {
  const deck = shuffled(720);
  for (let r = 0; r < 2000; r++) { let list = [0]; for (let k = 0; k < 6; k++) { const seen = new Uint8Array(720), next = []; for (let a = 0; a < 3; a++) for (let i = 0; i < list.length; i++) { const j = i + (Math.random() * (720 - i) | 0), t = deck[i]; deck[i] = deck[j]; deck[j] = t; if (!seen[deck[i]]) { seen[deck[i]] = 1; next.push(deck[i]); } } list = next; } mine.push(list.length); }
  $('rollSay').textContent = `You have tried ${num(mine.length)}. Best: ${Math.max(...mine)}, average ${(mine.reduce((a, b) => a + b) / mine.length).toFixed(0)}. The orange dot marks your best.`; hist();
};

// ================= bars =================
const bars = (id, rows, max, fmt = v => v) => $(id).innerHTML = rows.map(([l, v, hot, w]) => `<div${hot ? ' class="hot"' : ''}><label>${l}</label><span><i style="width:calc((100% - 92px) * ${(w ?? v / max).toFixed(4)})"></i><b>${fmt(v)}</b></span></div>`).join('');
bars('fill', [['Under a third full', 0], ['About 40% full', .55], ['About 55% full', 1.07], ['About 63% full', 1.58], ['About 70% full', 3.8], ['About 80% full', 7.53], ['About 88% full', 20.17], ['The last 8% of seats', 123.04, 1]], 123.04, v => v < 10 ? v.toFixed(1) : Math.round(v));
bars('cap', [['Strangers', 18], ['Letter friends', 29.8], ['Word friends', 30.4], ['The sentence at the top', 57], ['Someone who knows English perfectly', 88, 1]], 88, v => Math.round(v));
bars('ladder', [['One sentence', 1], ['Short story, 5,000 words', 311], ['Novel, 80,000 words', 4978], ['Three-minute song', 260687], ['Human genome', 69131724], ['Two-hour film', 452580842]].map(([l, v], i) => [l, v, i === 0, Math.max(.01, Math.log10(v) / 8.7)]), 1, v => v < 1e6 ? num(v) : (v / 1e6).toFixed(0) + ' million');
$('after').innerHTML = [...BC.GUESTS].map(g => `<option${g === 'Q' ? ' selected' : ''}>${g}</option>`).join('');
const next = () => { const p = BC.mix($('after').value.toLowerCase()); bars('next', [...p].map((v, i) => [i === 26 ? 'end of the word' : BC.CHARS[i].toUpperCase(), v]).sort((a, b) => b[1] - a[1]).slice(0, 5), 1, v => (v * 100).toFixed(0) + '%'); }; $('after').onchange = next; next();
$('six').innerHTML = [['DNA', 'the molecule'], ['DAN', 'who had this idea'], ['AND', 'a word'], ['NAD', 'a molecule that powers your cells'], ['ADN', 'DNA, in Spanish and French'], ['NDA', 'a promise to keep a secret']].map(([a, b]) => `<div${a === 'DAN' ? ' class="me"' : ''}><b>${a}</b>${b}</div>`).join('');

// ================= one key, one song =================
let tune = null, songKey = '', audio = null, ticker = 0;
function write(key) {
  let n = BC.unseat(key); const s = [0, 0, 0, 0].map(() => { const v = Number(n & 0xffffffffn); n >>= 32n; return v | 0; }); s[3] ^= 0x9e3779b9;
  const r = () => { const t = (s[0] + s[1] | 0) + s[3] | 0; s[3] = s[3] + 1 | 0; s[0] = s[1] ^ s[1] >>> 9; s[1] = s[2] + (s[2] << 3) | 0; s[2] = (s[2] << 21 | s[2] >>> 11) + t | 0; return (t >>> 0) / 4294967296; }; for (let i = 0; i < 20; i++) r();
  const pick = a => a[r() * a.length | 0], bpm = 84 + (r() * 48 | 0), beat = 60 / bpm, root = 48 + (r() * 10 | 0), scale = pick([[0, 2, 4, 5, 7, 9, 11], [0, 2, 3, 5, 7, 8, 10], [0, 2, 3, 5, 7, 9, 10], [0, 2, 4, 5, 7, 9, 10]]);
  const pitch = d => root + 12 * Math.floor(d / 7) + scale[(d % 7 + 7) % 7], notes = [], bars = Math.round(180 / (beat * 4));
  const section = () => { const ch = [0, pick([3, 4, 5]), pick([1, 3, 5]), pick([4, 3])]; let d = 7 + (r() * 5 | 0); const riff = Array.from({ length: 4 }, () => { const out = []; let t = 0; while (t < 4) { const len = pick([.5, .5, 1, 1, 1.5, 2]); d = Math.max(5, Math.min(16, d + pick([-2, -1, -1, 0, 1, 1, 2, 3]))); if (r() < .86) out.push([t, d, Math.min(len, 4 - t)]); t += len; } return out; }); return { ch, riff, arp: pick([[0, 2, 4, 2], [0, 4, 2, 4], [4, 2, 0, 2]]) }; };
  const A = section(), B = section(), C = section(), form = [A, A, B, A, C, B, A];
  for (let b = 0; b < bars; b++) { const q = form[Math.min(6, Math.floor(b / bars * 7))], c = q.ch[b % 4], t0 = b * 4 * beat; notes.push([t0, pitch(c - 7), beat * 1.9, 0], [t0 + 2 * beat, pitch(c - 7 + (r() < .5 ? 4 : 0)), beat * 1.9, 0]); for (let i = 0; i < 8; i++) if (b > 1) notes.push([t0 + i * beat / 2, pitch(c + q.arp[i % 4]), beat * .45, 1]); if (b > 3) for (const [t, d, l] of q.riff[b % 4]) { let e = d; if (t % 1 === 0 && r() < .5) e = c + 7 + 2 * Math.round((d - c - 7) / 2); notes.push([t0 + t * beat, pitch(e), l * beat * .92, 2]); } }
  return { notes: notes.sort((a, b) => a[0] - b[0]), end: bars * 4 * beat, bpm };
}
function drawSong(pos = -1) {
  const s = $('roll2'), W = Math.max(280, s.clientWidth), H = 220; s.setAttribute('viewBox', `0 0 ${W} ${H}`); if (!tune) return;
  const lo = Math.min(...tune.notes.map(n => n[1])), hi = Math.max(...tune.notes.map(n => n[1])), C = ['#8fd8ea', '#ff8fb0', '#ffd45e'];
  if (pos < 0 || !s.querySelector('#head')) s.innerHTML = tune.notes.map(([t, p, d, v]) => `<rect x="${(t / tune.end * W).toFixed(1)}" y="${(H - 14 - (p - lo) / (hi - lo) * (H - 30)).toFixed(1)}" width="${Math.max(1.2, d / tune.end * W - .4).toFixed(1)}" height="${v === 2 ? 5 : 3}" fill="${C[v]}"/>`).join('') + `<rect id="head" x="-4" y="0" width="2" height="${H}" fill="#fff"/>`;
  if (pos >= 0) s.querySelector('#head').setAttribute('x', pos / tune.end * W);
}
function song(key = roomKey) { if (key === songKey) return; hush(); songKey = key; tune = write(key); $('skey').textContent = key; drawSong(); $('songSay').textContent = `${num(tune.notes.length)} notes at ${tune.bpm} beats a minute, lasting ${Math.floor(tune.end / 60)}:${String(Math.round(tune.end % 60)).padStart(2, '0')}. Yellow is the tune, pink the chords, blue the bass.`; }
function hush() { clearInterval(ticker); ticker = 0; if (audio) { audio.close(); audio = null; } $('sing').textContent = 'Play it'; $('roll2').querySelector('#head')?.setAttribute('x', -4); }
$('sing').onclick = () => {
  if (audio) return hush();
  audio = new (window.AudioContext || window.webkitAudioContext)(); const out = audio.createDynamicsCompressor(), t0 = audio.currentTime + .1; out.connect(audio.destination); let i = 0; $('sing').textContent = 'Stop';
  const tick = () => { const now = audio.currentTime - t0; while (i < tune.notes.length && tune.notes[i][0] < now + 1.5) { const [t, p, d, v] = tune.notes[i++], when = Math.max(audio.currentTime, t0 + t), o = audio.createOscillator(), g = audio.createGain(), loud = [.2, .06, .15][v]; o.type = ['triangle', 'sine', 'triangle'][v]; o.frequency.value = 440 * 2 ** ((p - 69) / 12); g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(loud, when + .015); g.gain.exponentialRampToValueAtTime(.001, when + d + .12); o.connect(g).connect(out); o.start(when); o.stop(when + d + .15); } drawSong(Math.max(0, now)); if (now > tune.end + .5) hush(); };
  tick(); ticker = setInterval(tick, 100);
};
$('swap').onclick = () => { const k = [...songKey], i = Math.random() * 26 | 0, j = (i + 1 + (Math.random() * 25 | 0)) % 26; [k[i], k[j]] = [k[j], k[i]]; song(k.join('')); };
const songRO = new ResizeObserver(() => drawSong()); songRO.observe($('roll2'));

compute();
}
