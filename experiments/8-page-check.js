// Runs the page's own word unwinder on random messages and checks what it finds. usage: node 8-page-check.js [seconds] [story]
require('../docs/mutate.js'); require('../docs/words5.js'); require('../docs/story.js'); require('../docs/find-words.js'); const src = require('fs').readFileSync(__dirname + '/../docs/unwind-words.js', 'utf8').replace(/importScripts\(.*\);/, '');
let got; const go = new Function('postMessage', src.replace('onmessage =', 'const go =') + '; return go;')(m => got = m), like = MK.likes(MK.people(), 'close', 5), rnd = n => Math.random() * n | 0;
const o = { tried: 0, trueFound: 0, onlyOne: 0, slowest: 0, leftAvg: 0 }, t0 = Date.now(), T = (+process.argv[2] || 20) * 1000;
while (Date.now() - t0 < T) { const story = process.argv[3] === 'story', count = rnd(8) ? 2 : 1, every = [0, 1, 3, 5][rnd(4)], w = story ? STORY.map(l => l[rnd(l.length)]) : Array.from({ length: count }, () => W5[rnd(W5.length)]); let k = MK.start(); [...w.join('')].forEach((c, i) => { k = MK.down(k, c.charCodeAt(0) - 97, like); if (every && (i + 1) % every === 0) k = MK.jumble(k); });
  go({ data: { key: k, count, story, like, id: 1, every } }); o.tried++; o.trueFound += got.found.includes(w.join(' ')); o.onlyOne += got.found.length === 1; o.slowest = Math.max(o.slowest, got.ms | 0); o.leftAvg += got.left; }
o.leftAvg = Math.round(o.leftAvg / o.tried); console.log(JSON.stringify(o));
