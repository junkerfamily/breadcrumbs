// Does it really come back? Random and real text, all three parties, rooms read from the seating alone.
require('../docs/words.js'); require('../docs/engine.js');
const { BC, BC_WORDS } = globalThis, kinds = Object.keys(BC.parties);
let bad = 0, n = 0; const rnd = k => Math.floor(Math.random() * k);
for (let i = 0; i < 1000; i++) { const x = BigInt(Math.floor(Math.random() * 2 ** 50)) ** 2n % BC.ROOMS; if (BC.unseat(BC.seat(x)) !== x) bad++; }
const gens = [
  () => Array.from({ length: 1 + rnd(90) }, () => BC.CHARS[rnd(27)]).join(''),
  () => Array.from({ length: 1 + rnd(30) }, () => BC_WORDS[rnd(BC_WORDS.length)]).join(' '),
  () => Array.from({ length: 1 + rnd(12) }, () => rnd(3) ? BC_WORDS[rnd(200)] : Array.from({ length: 1 + rnd(30) }, () => BC.CHARS[rnd(26)]).join('')).join(' ')];
for (let i = 0; i < 6000; i++) { const t = BC.clean(gens[i % 3]()); if (!t) continue; for (const k of kinds) { n++; const r = BC.pack(t, k), back = BC.unpack(r.map(q => q.key), k); if (back !== t) { bad++; if (bad < 5) console.log(k, '\n ', t, '\n ', back); } } }
console.log(`words ${BC_WORDS.length}  room = ${BC.FULL.toFixed(2)} bits  round trips ${n}  failures ${bad}`);
for (const t of ['the quick brown fox jumps over the lazy dog', 'follow the trail of crumbs and you will find the way home'])
  for (const k of kinds) { const r = BC.pack(t, k); console.log(k.padEnd(11), r.length, r.map(q => q.key + ' ' + BC.bits(q.x).toFixed(1)).join(' | ')); }
