// Can we feed the output back in and shrink it again and again?
const z = require('zlib'), fs = require('fs'); let b = Buffer.from(fs.readFileSync(__dirname + '/../docs/words.js')), t = [b.length];
for (let i = 0; i < 6; i++) { b = z.brotliCompressSync(b, { params: { [z.constants.BROTLI_PARAM_QUALITY]: 11 } }); t.push(b.length); }
console.log('sizes after each pass:', t.join(' -> ')); fs.writeFileSync(__dirname + '/results-twice.json', JSON.stringify(t));
