// Dan's filler rule, literally: after every step, is this room unique? If not, add filler until it is.
const N = 720, L = 6, RUNS = 3000, buckets = Array.from({ length: 12 }, () => [0, 0]);
const shuffle = () => { const a = Array.from({ length: N }, (_, i) => i); for (let i = N - 1; i; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const perStep = Array.from({ length: L + 1 }, () => [0, 0]); let unique = 0, homeless = 0, worst = 0, plain = 0;
for (let r = 0; r < RUNS; r++) {
  const c = shuffle(), filler = []; c.forEach((x, i) => filler[x] = c[(i + 1) % N]); // one reversible filler move that eventually visits every seating
  let rooms = [0];
  for (let k = 1; k <= L; k++) {
    const taken = new Uint8Array(N), next = []; let used = 0;
    for (let a = 0; a < 3; a++) { const rule = shuffle(); for (const x of rooms) {
      let y = rule[x], f = 0; if (used === N) { homeless++; continue; }
      while (taken[y]) { y = filler[y]; f++; }
      if (k === L) { const b = Math.floor(used / N * 12); buckets[b][0] += f; buckets[b][1]++; worst = Math.max(worst, f); }
      perStep[k][0] += f; perStep[k][1]++; taken[y] = 1; used++; next.push(y); } }
    rooms = next;
  }
  unique += rooms.length;
}
const out = { runs: RUNS, uniqueRoomsPerRun: unique / RUNS, homelessPerRun: homeless / RUNS, avgFillerByStep: perStep.slice(1).map(([a, b]) => +(a / b).toFixed(2)), avgFillerByFullness: buckets.map(([a, b]) => +(a / b).toFixed(2)), worst };
require('fs').writeFileSync(__dirname + '/results-filler.json', JSON.stringify(out, null, 1)); console.log(JSON.stringify(out));
