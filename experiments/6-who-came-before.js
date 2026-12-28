// After 40 random letters, ask of all 26 letters: could you have come down just before the last one?
// usage: node 6-who-came-before.js close|asgood [samples]
require('../docs/mutate.js'); const test = process.argv[2] || 'close', T = +(process.argv[3] || 200), like = MK.likes(MK.people(), test, 5), rnd = n => Math.random() * n | 0;
let sum = 0, one = 0, truth = 0;
for (let t = 0; t < T; t++) { let a = MK.start(), prev = 0; for (let i = 0; i < 39; i++) a = MK.down(a, prev = rnd(26), like); a = MK.down(a, rnd(26), like); const who = new Set(); for (const r of MK.before(a, like)) for (let p = 0; p < 26; p++) if (!who.has(p) && MK.possible(MK.centre(r, p), like)) who.add(p); sum += who.size; one += who.size === 1; truth += who.has(prev); }
console.log(JSON.stringify({ test, samples: T, averageCandidates: +(sum / T).toFixed(2), onlyOneLeft: one, trueLetterAmongThem: truth }));
