// The mutating key, as Dan described it. The key is always the same 26 letters.
// A letter coming down adds nothing: it only tells the key how to rearrange itself.
{
const N = 26, MID = 13, LEFT = 13, RIGHT = 12; // 13 seats left of the middle, 12 right
// ---- personalities: 10 traits, each at a level from 1 to 10 ----
function people(seed = 26, n = N) { let s = seed >>> 0; const r = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; return Array.from({ length: n }, () => Array.from({ length: 10 }, () => 1 + Math.floor(r() * 10))); }
// ---- what counts as being "like" the letter in the middle ----
const TESTS = {
  asgood: (me, mid) => me.filter((v, i) => v >= mid[i]).length,             // at least as strong as the middle letter
  close: (me, mid) => me.filter((v, i) => Math.abs(v - mid[i]) <= 2).length, // within 2 levels of the middle letter
};
// like[x][y] = 1 when y is like x
const likes = (folk, test = 'asgood', need = 5) => folk.map((x, i) => Uint8Array.from(folk, (y, j) => i !== j && TESTS[test](y, x) >= need ? 1 : 0));

// ---- one letter comes down. Works for any key length and any move distance. ----
function down(key, x, like, move = 5) {
  const n = key.length, mid = n >> 1, at = key.indexOf(x), ring = d => key[((at + d) % n + n) % n], out = new Array(n); out[mid] = x;
  for (const [dir, len] of [[-1, mid], [1, n - 1 - mid]]) {
    const near = [], toward = [], away = [];
    for (let d = 1; d <= len; d++) { const g = ring(dir * d); (d <= move ? near : like[x][g] ? toward : away).push(g); } // the nearest few step aside so nobody crosses the middle
    [...toward, ...away, ...near].forEach((g, i) => out[mid + dir * (i + 1)] = g);
  }
  return out;
}
// ---- "would that have happened?" Every key that could have come just before this one. ----
function weave(a, b) { if (!a.length) return [b]; if (!b.length) return [a]; return [...weave(a.slice(1), b).map(w => [a[0], ...w]), ...weave(a, b.slice(1)).map(w => [b[0], ...w])]; }
function possible(key, like, move = 5) { // could this key have just been made by the letter in its middle?
  const n = key.length, mid = n >> 1, x = key[mid];
  for (const [dir, len] of [[-1, mid], [1, n - 1 - mid]]) for (let d = 2; d <= len - move; d++) if (like[x][key[mid + dir * d]] && !like[x][key[mid + dir * (d - 1)]]) return false;
  return true;
}
function before(key, like, move = 5) { // rings (starting from the middle letter) that lead here
  const n = key.length, mid = n >> 1, x = key[mid]; if (!possible(key, like, move)) return [];
  const side = (dir, len) => { const s = Array.from({ length: len }, (_, i) => key[mid + dir * (i + 1)]), m = Math.max(0, len - move), go = s.slice(0, m), near = s.slice(m); return weave(go.filter(g => like[x][g]), go.filter(g => !like[x][g])).map(w => [...near, ...w]); };
  const L = side(-1, mid), R = side(1, n - 1 - mid), out = []; for (const l of L) for (const r of R) out.push([x, ...r, ...[...l].reverse()]); return out;
}
const centre = (ring, p) => { const n = ring.length, mid = n >> 1, at = ring.indexOf(p); return Array.from({ length: n }, (_, i) => ring[((at + i - mid) % n + n) % n]); };
// ---- the smart jumble: cut the key in half and interleave the halves. Always the same move, so it can be undone exactly. ----
function jumble(key) { const h = Math.ceil(key.length / 2), o = []; for (let i = 0; i < h; i++) { o.push(key[i]); if (h + i < key.length) o.push(key[h + i]); } return o; }
const unjumble = key => [...key.filter((_, i) => i % 2 === 0), ...key.filter((_, i) => i % 2)];
globalThis.MK = { N, jumble, unjumble, people, TESTS, likes, down, before, possible, centre, start: (n = N) => Array.from({ length: n }, (_, i) => i) };
}
