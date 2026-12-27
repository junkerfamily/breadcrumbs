// The Party Room.
// A room is an arrangement of 26 guests. There are 26! arrangements, so an arrangement
// is the same thing as a whole number from 0 to 26!-1 (the "room number").
// Every arrival is a reversible step on that number, and the number's own remainder
// is the breadcrumb that says who arrived last.
{
const GUESTS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const factorial = n => { let r = 1n; for (let i = 2n; i <= BigInt(n); i++) r *= i; return r; };
const ROOMS = factorial(26);

// ---- room number <-> seating order (factorial number system) ----
function seat(n) {
  const left = [...GUESTS], out = [];
  for (let i = 25; i >= 0; i--) { const f = factorial(i); out.push(left.splice(Number(n / f), 1)[0]); n %= f; }
  return out.join('');
}
function unseat(order) {
  const left = [...GUESTS]; let n = 0n;
  [...order].forEach((g, k) => { const i = left.indexOf(g); if (i < 0) throw Error('not 26 different letters'); left.splice(i, 1); n += BigInt(i) * factorial(25 - k); });
  return n;
}

// ---- the reversible step ----
// A guest owns `f` out of every `M` room numbers, starting at `c`. Slot 0 is never owned,
// so 0 always means "nobody has arrived" and unwinding knows where to stop.
const arrive = (x, { f, c, M }) => (x / BigInt(f)) * BigInt(M) + BigInt(c) + x % BigInt(f);
const leave = (x, slot, { f, c, M }) => BigInt(f) * (x / BigInt(M)) + BigInt(slot - c);

// ---- how well the guests know each other ----
const CHARS = 'abcdefghijklmnopqrstuvwxyz ';
const LETTER_M = 1 << 9, WORD_M = 1 << 13; // small tables waste less room on the very first arrival
// Turn weights into whole-number shares of M-1 slots, biggest first, everyone at least 1.
function shares(weights, M) {
  const total = weights.reduce((a, w) => a + w, 0), room = M - 1 - weights.length;
  const t = weights.map((w, s) => ({ s, f: 1 + Math.floor(w / total * room) })).sort((a, b) => b.f - a.f || a.s - b.s);
  t[0].f += M - 1 - t.reduce((a, e) => a + e.f, 0);
  let c = 1; const by = [];
  for (const e of t) { e.c = c; e.M = M; c += e.f; by[e.s] = e; }
  return { by, order: t, M };
}
const look = (tab, slot) => { if (slot === 0) return null; let lo = 0, hi = tab.order.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (tab.order[m].c <= slot) lo = m; else hi = m - 1; } return tab.order[lo]; };

const WORDS = globalThis.BC_WORDS, rank = new Map(WORDS.map((w, i) => [w, i]));
const zipf = i => 1 / (i + 4);
// Letter friendships: who tends to follow whom, learned from the word list alone.
const follow = new Map(), bump = (k, s, w) => { let a = follow.get(k); if (!a) follow.set(k, a = new Float64Array(27)); a[s] += w; };
WORDS.forEach((w, i) => { const t = ' ' + w + ' ', p = Math.sqrt(zipf(i)); for (let j = 1; j < t.length; j++) { const s = CHARS.indexOf(t[j]); for (let o = 0; o <= 3 && o <= j; o++) bump(t.slice(j - o, j), s, p); } });
const mixes = new Map();
function mix(ctx) {
  if (mixes.has(ctx)) return mixes.get(ctx);
  const own = follow.get(ctx), low = ctx ? mix(ctx.slice(1)) : new Float64Array(27).fill(1 / 27);
  let out = low;
  if (own) { let n = 0, d = 0; for (const v of own) { n += v; if (v) d++; } const e = 0.04 * d; out = own.map((v, s) => (v + e * low[s]) / (n + e)); }
  mixes.set(ctx, out); return out;
}
const letterTabs = new Map(), GLUE = 27;
function letterTab(before, glue) {
  const ctx = before.slice(-3), k = ctx + (glue ? '+' : '');
  if (!letterTabs.has(k)) { const w = [...mix(ctx)]; if (glue) w.push(1 / 400); letterTabs.set(k, shares(w, LETTER_M)); }
  return letterTabs.get(k);
}
const SPELL = WORDS.length, mass = WORDS.reduce((a, w, i) => a + zipf(i), 0), alone = [...WORDS.map((w, i) => zipf(i) / mass * 0.92), 0.08];
// Word friendships: half the room is saved for the words that usually come next.
const wordTabs = new Map();
function wordTab(prev) {
  const pals = (BC_PAIRS[prev] || []).map(w => rank.get(w)).filter(i => i !== undefined), k = pals.length ? prev : '';
  if (!wordTabs.has(k)) { const w = alone.map(v => pals.length ? v / 2 : v), z = pals.reduce((a, _, i) => a + 1 / (i + 2), 0); pals.forEach((s, i) => w[s] += 0.5 / (i + 2) / z); wordTabs.set(k, shares(w, WORD_M)); }
  return wordTabs.get(k);
}

const clean = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’]/g, '').replace(/[^a-z]+/g, ' ').trim();

function readFriends(x, cap) {
  let out = '', b = null, prev = '', glued = false;
  while (x > 0n && out.length < cap) {
    const tab = b === null ? wordTab(prev) : letterTab(b, true), slot = Number(x % BigInt(tab.M)), e = look(tab, slot);
    glued = false;
    if (!e) { out += '\u00b7'; break; }                     // slot 0: a room that cannot happen
    x = leave(x, slot, e);
    if (b === null) { if (e.s === SPELL) { b = ' '; prev = ''; } else { out += WORDS[e.s] + ' '; prev = WORDS[e.s]; } }
    else if (e.s === GLUE) { b = null; glued = true; }
    else { out += CHARS[e.s]; b = e.s === 26 ? null : b + CHARS[e.s]; }
  }
  return { out, glued };
}

// ---- three kinds of party. Each turns text into a list of arrivals, and can read them back. ----
const parties = {
  // Everyone is a stranger: 27 symbols, all equally likely. x -> 27x + s.
  strangers: {
    split: t => [...t],
    steps: parts => parts.map(ch => ({ show: ch, f: 1, c: CHARS.indexOf(ch) + 1, M: 27 })),
    read(x, cap) { let out = ''; while (x > 0n && out.length < cap) { const s = Number((x - 1n) % 27n); out += CHARS[s]; x = (x - BigInt(s) - 1n) / 27n; } return out; },
  },
  // Q is best friends with U: a guest who was expected takes up less room.
  friends: {
    split: t => [...t],
    steps: parts => { let b = ' '; return parts.map(ch => { const e = letterTab(b, false).by[CHARS.indexOf(ch)]; b += ch; return { ...e, show: ch }; }); },
    read(x, cap) { let out = '', b = ' '; while (x > 0n && out.length < cap) { const tab = letterTab(b, false), slot = Number(x % BigInt(tab.M)), e = look(tab, slot); if (!e) { out += '\u00b7'; break; } x = leave(x, slot, e); out += CHARS[e.s]; b += CHARS[e.s]; } return out; },
  },
  // Old friends: common words arrive as a group; anything else is spelled out.
  oldfriends: {
    split: t => t.split(' ').filter(Boolean),
    steps(parts) {
      const out = []; let prev = '';
      parts.forEach((w, i) => {
        const glued = w.endsWith('+'), word = glued ? w.slice(0, -1) : w, last = i === parts.length - 1;
        if (!glued && rank.has(word)) { out.push({ ...wordTab(prev).by[rank.get(word)], show: word + ' ' }); prev = word; return; }
        out.push({ ...wordTab(prev).by[SPELL], show: '' }); prev = '';
        let b = ' ';
        for (const ch of word) { out.push({ ...letterTab(b, true).by[CHARS.indexOf(ch)], show: ch }); b += ch; }
        if (!last || glued) out.push({ ...letterTab(b, true).by[glued ? GLUE : 26], show: glued ? '' : ' ' });
      });
      return out;
    },
    read: (x, cap) => readFriends(x, cap).out,
  },
};

// Arrivals go in last-first, so that guests leave in reading order.
function fill(steps) { let x = 0n; const trail = [{ x, show: '' }]; for (let i = steps.length - 1; i >= 0; i--) { x = arrive(x, steps[i]); trail.push({ x, show: steps[i].show }); } return { x, trail }; }
const bits = x => { if (x <= 0n) return 0; const s = x.toString(2); return s.length - 1 + Math.log2(parseInt(s.slice(0, 50), 2) / 2 ** (Math.min(50, s.length) - 1)); };
const FULL = bits(ROOMS);

// Pack a message into as few rooms as it takes; each room holds the longest run that fits.
function pack(text, kind) {
  const P = parties[kind], queue = P.split(clean(text)), rooms = [];
  while (queue.length) {
    let good = null, k = 0;
    for (let n = 1; n <= queue.length; n++) { const r = fill(P.steps(queue.slice(0, n))); if (r.x >= ROOMS) break; good = r; k = n; }
    if (!good) { const w = queue.shift().replace(/\+$/, m => { queue.glue = m; return ''; }), h = w.length >> 1; queue.unshift(w.slice(0, h) + '+', w.slice(h) + (queue.glue || '')); queue.glue = ''; continue; }
    const parts = queue.splice(0, k);
    rooms.push({ ...good, parts, key: seat(good.x), join: queue.length > 0 && kind === 'oldfriends' && !parts[k - 1].endsWith('+') });
  }
  return rooms;
}
// Read rooms back using nothing but the seating orders.
function unpack(keys, kind) {
  let out = '';
  keys.forEach((k, i) => {
    let t = parties[kind].read(unseat(k), 400);
    if (kind === 'oldfriends' && i < keys.length - 1 && !t.endsWith(' ') && !readFriends(unseat(k), 400).glued) t += ' ';
    out += t;
  });
  return out.replace(/ $/, '');
}
// Keep cramming people in after the room is full: the number wraps and the oldest crumbs are lost.
function cram(text, kind) { const P = parties[kind], parts = P.split(clean(text)), r = fill(P.steps(parts)); const x = r.x % ROOMS; return { x, key: seat(x), need: bits(r.x), trail: r.trail, back: P.read(x, Math.max(60, clean(text).length + 20)).trimEnd() }; }

globalThis.BC = { GUESTS, CHARS, ROOMS, FULL, seat, unseat, clean, parties, fill, pack, unpack, cram, bits, factorial, mix };
}
