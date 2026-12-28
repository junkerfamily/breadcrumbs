// Writes the who-is-like-whom table for the C program. usage: node 6-table.js close|asgood [letters] [personality seed] [traits that must match, default 5]
require('../docs/mutate.js'); const n = +(process.argv[3] || 26), L = MK.likes(MK.people(+(process.argv[4] || 26)), process.argv[2] || 'close', +(process.argv[5] || 5));
for (let i = 0; i < n; i++) console.log([...L[i]].slice(0, n).join(' '));
