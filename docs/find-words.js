// Given only a key and what kind of words to expect, finds every message that explains it.
// Either 1 or 2 five-letter words, or a sentence: who (5 letters), did what (6), where (7).
// The plain question first ("would that have happened?"), then a second one: "is that even one of the words?"
// Used directly by the slides, and in the background by the workbench (unwind-words.js). Needs mutate.js, story.js and, for 5-letter words, words5.js.
{
const N = 26, MID = 13, MV = 5;
MK.findWords = ({ key, count, story, like, every = 0 }) => {
  const t0 = performance.now(), due = n => every > 0 && n % every === 0;
  const slots = (story ? STORY : Array(count).fill(W5)).map(list => [...list].sort().map(w => ({ w, c: [...w].map(ch => ch.charCodeAt(0) - 97) }))), size = slots.map(s => s[0].c.length), len = size.reduce((a, b) => a + b);
  const down = (k, x, o) => { let at = 0; while (k[at] !== x) at++; o[MID] = x; for (let s = 0; s < 2; s++) { const dir = s ? 1 : -1, l = s ? 12 : 13; let p = MID + dir, away = 0; for (let d = MV + 1; d <= l; d++) if (like[x][k[(at + dir * d + N) % N]]) away++; let q = p + dir * away; for (let d = MV + 1; d <= l; d++) { const g = k[(at + dir * d + N) % N]; if (like[x][g]) { o[p] = g; p += dir; } else { o[q] = g; q += dir; } } for (let d = 1; d <= MV; d++) { o[q] = k[(at + dir * d + N) % N]; q += dir; } } };
  const tmp = new Uint8Array(N), jumble = k => { for (let i = 0; i < 13; i++) { tmp[2 * i] = k[i]; tmp[2 * i + 1] = k[13 + i]; } k.set(tmp); };
  // 1. the last letter sits in the middle. 2. which letters could have come just before it?
  const end = due(len) ? MK.unjumble([...key]) : [...key], last = end[MID], prev = new Set();
  for (const r of MK.before(end, like)) for (let p = 0; p < N; p++) { let q = MK.centre(r, p); if (due(len - 1)) q = MK.unjumble(q); if (!prev.has(q[MID]) && MK.possible(q, like)) prev.add(q[MID]); }
  // 3. is it even one of the words?
  const all = slots.at(-1), endLast = all.filter(e => e.c.at(-1) === last), left = endLast.filter(e => prev.has(e.c.at(-2))), found = []; let tried = 0;
  // 4. send down every beginning with each last word still standing, and see which ones make this very key
  const run = (from, base, list, f) => { const n = list[0]?.c.length, st = Array.from({ length: n + 1 }, () => new Uint8Array(N)); st[0].set(from); let was = null; for (const e of list) { let s = 0; if (was) while (e.c[s] === was[s]) s++; for (let d = s; d < n; d++) { down(st[d], e.c[d], st[d + 1]); if (due(base + d + 1)) jumble(st[d + 1]); } was = e.c; f(st[n], e.w); } };
  const check = head => (k, w) => { tried++; for (let i = 0; i < N; i++) if (k[i] !== key[i]) return; found.push(head + w); };
  const go = (k, i, base, head) => i === slots.length - 1 ? left.length && run(k, base, left, check(head)) : run(k, base, slots[i], (o, w) => go(o, i + 1, base + size[i], `${head}${w} `));
  go(Uint8Array.from({ length: N }, (_, i) => i), 0, 0, '');
  return { found, tried, words: all.length, starts: slots.slice(0, -1).reduce((a, s) => a * s.length, 1), endLast: endLast.length, left: left.length, ms: performance.now() - t0 };
};
}
