// How much English fits in one 26-letter room? Independent test: 40 Harvard sentences (a 1960s speech-testing list).
require('../docs/words.js'); require('../docs/engine.js');
const S = `The birch canoe slid on the smooth planks
Glue the sheet to the dark blue background
It's easy to tell the depth of a well
These days a chicken leg is a rare dish
Rice is often served in round bowls
The juice of lemons makes fine punch
The box was thrown beside the parked truck
The hogs were fed chopped corn and garbage
Four hours of steady work faced us
A large size in stockings is hard to sell
The boy was there when the sun rose
A rod is used to catch pink salmon
The source of the huge river is the clear spring
Kick the ball straight and follow through
Help the woman get back to her feet
A pot of tea helps to pass the evening
Smoky fires lack flame and heat
The soft cushion broke the man's fall
The salt breeze came across from the sea
The girl at the booth sold fifty bonds
The small pup gnawed a hole in the sock
The fish twisted and turned on the bent hook
Press the pants and sew a button on the vest
The swan dive was far short of perfect
The beauty of the view stunned the young boy
Two blue fish swam in the tank
Her purse was full of useless trash
The colt reared and threw the tall rider
It snowed rained and hailed the same morning
Read verse out loud for pleasure
Hoist the load to your left shoulder
Take the winding path to reach the lake
Note closely the size of the gas tank
Wipe the grease off his dirty face
Mend the coat before you go out
The wrist was badly strained and hung limp
The stray cat gave birth to kittens
The young girl gave no clear response
The meal was cooked before the bell rang
What joy there is in living`.split('\n').map(BC.clean);
const all = S.join(' '), out = { sentences: S.length, avgLength: +(S.reduce((a, s) => a + s.length, 0) / S.length).toFixed(1), roomBits: BC.FULL };
for (const k of Object.keys(BC.parties)) {
  const fit = S.filter(s => BC.pack(s, k).length === 1).length, rooms = BC.pack(all, k);
  const ok = BC.unpack(rooms.map(r => r.key), k) === all;
  const P = BC.parties[k], bitsPer = BC.bits(BC.fill(P.steps(P.split(all))).x) / all.length;
  out[k] = { fitInOneRoom: fit, lettersPerRoom: +(all.length / rooms.length).toFixed(1), bitsPerLetter: +bitsPer.toFixed(2), recovered: ok };
}
require('fs').writeFileSync(__dirname + '/results-sentences.json', JSON.stringify(out, null, 1)); console.log(JSON.stringify(out, null, 1));
for (const s of ['i know the secret of the old house by the sea', 'meet me by the river at midnight and bring the money', 'if you can read this then the room remembered every word', 'the room remembers who came in and who they sat beside']) console.log(s.length, Object.keys(BC.parties).map(k => BC.pack(s, k).length + ':' + BC.bits(BC.fill(BC.parties[k].steps(BC.parties[k].split(s))).x).toFixed(1)).join('  '), s);
