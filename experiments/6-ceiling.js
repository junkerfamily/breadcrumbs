// How many keys can the mutating rule ever produce? A key only passes "would that have happened?" if, on each side,
// letters like the middle one come before the others. Count those exactly, and compare with every message length.
require('../docs/mutate.js');
const P = (n, k) => { let r = 1n; for (let i = 0; i < k; i++) r *= BigInt(n - i); return k > n ? 0n : r; }, F = n => P(n, n), C = (n, k) => k < 0 || k > n ? 0n : P(n, k) / F(k), lg = b => { const s = b.toString(2); return s.length - 1 + Math.log2(parseInt(s.slice(0, 40), 2) / 2 ** (Math.min(40, s.length) - 1)); };
for (const [test, n, mv] of [['close', 26, 5], ['asgood', 26, 5], ['close', 9, 2], ['close', 10, 2]]) {
  const L = MK.likes(MK.people(), test, 5).slice(0, n).map(r => [...r].slice(0, n).reduce((a, b) => a + b, 0)), mid = n >> 1, a = mid - mv, b = n - 1 - mid - mv; let ok = 0n;
  for (const l of L) { const u = n - 1 - l; for (let i = 0; i <= a; i++) for (let j = 0; j <= b; j++) ok += P(l, i) * P(u, a - i) * P(l - i, j) * P(Math.max(0, u - a + i), b - j) * F(2 * mv) * (u - a + i >= 0 ? 1n : 0n); }
  console.log(test, 'letters', n, 'all keys', F(n) < 10n ** 9n ? String(F(n)) : lg(F(n)).toFixed(1) + ' bits', 'keys that pass', ok < 10n ** 9n ? String(ok) : lg(ok).toFixed(1) + ' bits', '-> at most', (lg(ok) / Math.log2(n)).toFixed(2), 'letters;', '20-letter messages per passing key (at least)', n === 26 ? (2 ** (20 * Math.log2(26) - lg(ok))).toExponential(1) : '');
}
