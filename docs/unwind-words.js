// Runs in the background. Given only a key and the number of 5-letter words (1 or 2), finds every message that explains it.
// The plain question first ("would that have happened?"), then a second one: "is that even a word?"
importScripts('mutate.js', 'words5.js');
const N = 26, MID = 13, MV = 5;
onmessage = ({ data: { key, count, like, id, every = 0 } }) => {
  const t0 = performance.now(), len = count * 5, due = n => every > 0 && n % every === 0, all = [...W5].sort().map(w => ({ w, c: [...w].map(ch => ch.charCodeAt(0) - 97) }));
  const down = (k, x, o) => { let at = 0; while (k[at] !== x) at++; o[MID] = x; for (let s = 0; s < 2; s++) { const dir = s ? 1 : -1, l = s ? 12 : 13; let p = MID + dir, away = 0; for (let d = MV + 1; d <= l; d++) if (like[x][k[(at + dir * d + N) % N]]) away++; let q = p + dir * away; for (let d = MV + 1; d <= l; d++) { const g = k[(at + dir * d + N) % N]; if (like[x][g]) { o[p] = g; p += dir; } else { o[q] = g; q += dir; } } for (let d = 1; d <= MV; d++) { o[q] = k[(at + dir * d + N) % N]; q += dir; } } };
  const tmp = new Uint8Array(N), jumble = k => { for (let i = 0; i < 13; i++) { tmp[2 * i] = k[i]; tmp[2 * i + 1] = k[13 + i]; } k.set(tmp); };
  // 1. the last letter sits in the middle. 2. which letters could have come just before it?
  const end = due(len) ? MK.unjumble([...key]) : [...key], last = end[MID], prev = new Set();
  for (const r of MK.before(end, like)) for (let p = 0; p < N; p++) { let q = MK.centre(r, p); if (due(len - 1)) q = MK.unjumble(q); if (!prev.has(q[MID]) && MK.possible(q, like)) prev.add(q[MID]); }
  // 3. is it even a word?
  const endLast = all.filter(e => e.c[4] === last), left = endLast.filter(e => prev.has(e.c[3])), found = []; let tried = 0;
  // 4. send down every beginning with each word still standing, and see which ones make this very key
  const run = (from, base, list, f) => { const st = Array.from({ length: 6 }, () => new Uint8Array(N)); st[0].set(from); let was = null; for (const e of list) { let s = 0; if (was) while (e.c[s] === was[s]) s++; for (let d = s; d < 5; d++) { down(st[d], e.c[d], st[d + 1]); if (due(base + d + 1)) jumble(st[d + 1]); } was = e.c; f(st[5], e.w); } };
  const check = head => (k, w) => { tried++; for (let i = 0; i < N; i++) if (k[i] !== key[i]) return; found.push(head + w); };
  const start = Uint8Array.from({ length: N }, (_, i) => i);
  if (count === 1) run(start, 0, left, check('')); else run(start, 0, all, (k, w) => run(k, 5, left, check(w + ' ')));
  postMessage({ id, found, tried, words: all.length, endLast: endLast.length, left: left.length, ms: performance.now() - t0 });
};
