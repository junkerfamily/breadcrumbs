// The ace in the hole: does a brand new rule for every step get past the ceiling?
// Small room we can check completely: 6 guests = 720 seatings. 3 letters, 6-letter messages = 729 messages.
// Every letter's rule at every step is a random *reversible* shuffle of the 720 seatings.
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const N = 720, L = 6;
if (!isMainThread) {
  let s = workerData.seed >>> 0; const rnd = k => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return Math.floor(s / 4294967296 * k); };
  const deck = Uint16Array.from({ length: N }, (_, i) => i), hist = new Int32Array(N + 1), first = new Int32Array(L + 2);
  const rule = n => { for (let i = 0; i < n; i++) { const j = i + rnd(N - i), t = deck[i]; deck[i] = deck[j]; deck[j] = t; } return deck; };
  for (let r = 0; r < workerData.runs; r++) {
    let rooms = [0], hit = 0; const fixed = workerData.fresh ? null : [0, 1, 2].map(() => rule(N).slice());
    for (let k = 1; k <= L; k++) {
      const seen = new Uint8Array(N), next = [];
      for (let a = 0; a < 3; a++) {
        if (fixed) for (const x of rooms) { const y = fixed[a][x]; if (!seen[y]) { seen[y] = 1; next.push(y); } }
        else { const p = rule(rooms.length); for (let i = 0; i < rooms.length; i++) { const y = p[i]; if (!seen[y]) { seen[y] = 1; next.push(y); } } }
      }
      if (!hit && next.length < 3 ** k) hit = k;
      rooms = next;
    }
    hist[rooms.length]++; first[hit || L + 1]++;
  }
  parentPort.postMessage({ hist, first });
} else (async () => {
  const runs = 125000, W = 8, res = {};
  for (const fresh of [false, true]) {
    const hist = new Array(N + 1).fill(0), first = new Array(L + 2).fill(0);
    await Promise.all(Array.from({ length: W }, (_, i) => new Promise(ok => new Worker(__filename, { workerData: { seed: 9001 + i * 7919 + fresh, runs, fresh } }).on('message', m => { m.hist.forEach((v, j) => hist[j] += v); m.first.forEach((v, j) => first[j] += v); ok(); }))));
    const n = runs * W, mean = hist.reduce((a, v, i) => a + v * i, 0) / n, max = hist.findLastIndex(v => v), min = hist.findIndex(v => v);
    const bins = {}; hist.forEach((v, i) => { if (v) { const b = Math.floor(i / 10) * 10; bins[b] = (bins[b] || 0) + v; } });
    res[fresh ? 'fresh' : 'same'] = { n, mean: +mean.toFixed(1), min, max, firstCollisionStep: first, bins };
  }
  require('fs').writeFileSync(__dirname + '/results-rulebooks.json', JSON.stringify(res, null, 1)); console.log(JSON.stringify(res));
})();
