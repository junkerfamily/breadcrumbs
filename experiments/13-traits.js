// Does the number of traits, or the 1-10 scale, matter? The key only ever sees a yes/no "alike" table, so first: what do they do to that table?
// usage: node 13-traits.js              prints how many pairs come out alike for different traits and scales
//        node 13-traits.js table P SEED [LETTERS]   writes a random alike-table where a share P of the pairs are alike
let s = 1; const rnd = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
if (process.argv[2] === 'table') { const p = +process.argv[3], n = +(process.argv[5] || 26); s = +process.argv[4] * 7919; const L = Array.from({ length: n }, () => Array(n).fill(0)); for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) L[i][j] = L[j][i] = +(rnd() < p); console.log(L.map(r => r.join(' ')).join('\n')); }
else for (const [T, top, near, need] of [[10,10,2,5],[4,10,2,2],[6,10,2,3],[20,10,2,10],[50,10,2,25],[10,3,2,5],[10,5,2,5],[10,20,2,5],[10,100,2,5],[10,100,22,5],[10,10,2,3],[10,10,2,7],[1,10,2,1]]) {
  let yes = 0, all = 0; for (let r = 0; r < 300; r++) { const P = Array.from({ length: 26 }, () => Array.from({ length: T }, () => 1 + rnd() * top | 0)); for (let i = 0; i < 26; i++) for (let j = 0; j < i; j++) { let c = 0; for (let t = 0; t < T; t++) c += Math.abs(P[i][t] - P[j][t]) <= near; yes += c >= need; all++; } }
  console.log(`${T} traits, scale 1-${top}, a match is within ${near}, alike needs ${need}: ${(100 * yes / all).toFixed(0)}% of pairs alike`); }
