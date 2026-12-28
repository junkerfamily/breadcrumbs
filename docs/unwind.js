// Runs in the background. Given only a key, the number of letters and the personalities, finds every message that explains it.
importScripts('mutate.js');
const N = 26, MID = 13, MV = 5;
onmessage = ({ data: { key, len, like, id, every = 0 } }) => {
  const t0 = performance.now(), FL = Math.min(len - 1, len > 5 ? 4 : 3);
  const Z = Array.from({ length: N * N * 2 }, (_, i) => Math.imul(i + 1, 0x9E3779B1) ^ Math.imul((i + 7) * 31, 0x85EBCA6B) >>> 5 ^ Math.imul(i * i + 3, 0xC2B2AE35)).map(v => v | 0), h2 = [0, 0];
  const ring = r => { let a = 0; while (r[a]) a++; let x = 0, y = 0; for (let i = 0; i < N; i++) { const j = a + i < N ? a + i : a + i - N, z = i * N + r[j]; x ^= Z[z]; y ^= Z[z + N * N]; } h2[0] = x >>> 0; h2[1] = y >>> 0; return (x >>> 0) * 1048576 + ((y >>> 0) & 1048575); };
  const due = n => every > 0 && n % every === 0; // was there a jumble after n letters?
  const jumble = k => { const o = new Uint8Array(N); for (let i = 0; i < 13; i++) { o[2 * i] = k[i]; o[2 * i + 1] = k[13 + i]; } return o; }, unjumble = k => { const o = new Uint8Array(N); for (let i = 0; i < 13; i++) { o[i] = k[2 * i]; o[13 + i] = k[2 * i + 1]; } return o; };
  // every way a message could begin
  const table = new Map(); const fwd = (k, left, m) => { if (!left) { const h = ring(k), was = table.get(h); if (was) was.push(m); else table.set(h, [m]); return; } for (let x = 0; x < N; x++) { const o = down(k, x); fwd(due(FL - left + 1) ? jumble(o) : o, left - 1, m * N + x); } };
  function down(k, x) { const o = new Uint8Array(N); let at = 0; while (k[at] !== x) at++; o[MID] = x; for (let s = 0; s < 2; s++) { const dir = s ? 1 : -1, l = s ? 12 : 13, aw = []; let p = 1; for (let d = MV + 1; d <= l; d++) { const g = k[(at + dir * d + N) % N]; if (like[x][g]) o[MID + dir * p++] = g; else aw.push(g); } for (const g of aw) o[MID + dir * p++] = g; for (let d = 1; d <= MV; d++) o[MID + dir * p++] = k[(at + dir * d + N) % N]; } return o; }
  fwd(Uint8Array.from({ length: N }, (_, i) => i), FL, 0);
  // now walk backwards: who could have been in the middle before?
  const msg = [], found = []; let checked = 0; const masks = (m, n) => { const o = []; for (let a = 0; a < 1 << m; a++) { let c = 0; for (let b = a; b; b &= b - 1) c++; if (c === n) o.push(a); } return o; };
  const wasMiddle = (r, a) => { const x = r[a]; for (let s = 0; s < 2; s++) { const dir = s ? 1 : -1, l = s ? 7 : 8; let gap = false; for (let d = 1; d <= l; d++) { if (like[x][r[(a + dir * d + N) % N]]) { if (gap) return false; } else gap = true; } } return true; };
  const back = (k, pos) => { const x = k[MID], r = new Uint8Array(N); r[0] = x; let nl = 0, nr = 0; for (let d = 1; d <= 8; d++) nl += like[x][k[MID - d]]; for (let d = 1; d <= 7; d++) nr += like[x][k[MID + d]]; for (let d = 1; d <= MV; d++) { r[N - d] = k[MID - 8 - d]; r[d] = k[MID + 7 + d]; }
    const R = masks(7, nr); for (const A of masks(8, nl)) { let l = 1, u = nl + 1; for (let d = 0; d < 8; d++) r[N - 6 - d] = k[MID - (A >> d & 1 ? l++ : u++)];
      for (const B of R) { l = 1; u = nr + 1; for (let d = 0; d < 7; d++) r[6 + d] = k[MID + (B >> d & 1 ? l++ : u++)]; past(r, pos); } } };
  const past = (r, pos) => { if (pos === FL) { checked++; const hit = table.get(ring(r)); if (hit) for (let m of hit) { const w = msg.slice(); for (let i = FL - 1; i >= 0; i--) { w[i] = m % N; m = Math.floor(m / N); } found.push(w.map(i => String.fromCharCode(65 + i)).join('')); } return; }
    if (due(pos)) { for (let a = 0; a < N; a++) { const t = new Uint8Array(N); for (let i = 0; i < N; i++) t[i] = r[(a + i) % N]; const k = unjumble(t); if (wasMiddle(k, MID)) { msg[pos - 1] = k[MID]; back(k, pos - 1); } } return; } // undo the jumble first, then ask
    for (let a = 0; a < N; a++) if (wasMiddle(r, a)) { const k = new Uint8Array(N); for (let i = 0; i < N; i++) k[i] = r[(a + i - MID + N) % N]; msg[pos - 1] = r[a]; back(k, pos - 1); } };
  const end = due(len) ? unjumble(key) : Uint8Array.from(key); msg[len - 1] = end[MID]; back(end, len - 1);
  postMessage({ id, found: [...new Set(found)], checked, starts: N ** FL, ms: performance.now() - t0 });
};
