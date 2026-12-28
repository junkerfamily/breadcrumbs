// How long a message can a 26-letter key hold, and can it be unwound, when only 100 words are allowed?
// Meets in the middle: send down every possible beginning, walk back every possible ending, and see where they touch.
// Every possible message is covered, so it finds EVERY explanation of the key, not just the first.
// Walking back multiplies the possible pasts about 10 to 30 times per letter, so it only goes back a few letters:
// 1. from each key, undo letters until only MEET are left, marking each possible past in a big yes/no map
// 2. send down every possible beginning of MEET letters and keep those that land on a mark
// 3. walk back again, join the exact matches, and replay each whole message to be sure.
// This version lets the agreed word length follow a pattern: with PATTERN 567 the words must be 5, 6, 7, 5, 6, 7 ... letters long.
// PATTERN 5 is the plain version. The search knows the pattern, so it always knows where each word starts and which list to use.
// usage: pattern LIKE_TABLE WORD_LIST WORDS_IN_MESSAGE MEET MAP_BITS THREADS MESSAGES SEED PATTERN
#define main mk_main
#include "6-mutating-key.c"
#undef main
#include <pthread.h>
static double now(void) { struct timespec t; clock_gettime(CLOCK_MONOTONIC, &t); return t.tv_sec + t.tv_nsec / 1e9; }
static int W, L, LEN5, MEET, LB, T; static char w[20000][8];
// trees of beginnings and endings
static int P, plen[9], lo[9], hi[9], wo[200], off[200], start_[40]; // per position: which word, which letter of it
#define CLS(i) ((i) % P)
#define WL(x) ((int)strlen(w[x]))
static int fk[60000][26], fn, fwd_[60000], fnk[60000], rk_[60000][26], rn, rwd[60000], isEnd[26];
static inline void quick(const u8 *k, int x, u8 *o) { u8 dd[78]; memcpy(dd, k, 26); memcpy(dd + 26, k, 26); memcpy(dd + 52, k, 26); int at = 0; while (k[at] != x) at++; const u8 *q = dd + 26 + at, *Lk = like[x]; u8 aw[10]; int na = 0, p = 14; o[13] = x;
  for (int d = 6; d <= 12; d++) { u8 g = q[d]; int l = Lk[g]; o[p] = g; aw[na] = g; p += l; na += !l; } for (int i = 0; i < na; i++) o[p + i] = aw[i]; memcpy(o + 21, q + 1, 5);
  na = 0; p = 12; for (int d = 6; d <= 13; d++) { u8 g = q[-d]; int l = Lk[g]; o[p] = g; aw[na] = g; p -= l; na += !l; } for (int i = 0; i < na; i++) o[p - i] = aw[i]; for (int d = 1; d <= 5; d++) o[5 - d] = q[-d]; }
static u8 flet[60000][26]; static u64 *map; static long marked;
static u64 *sigmap; // the ten letters nearest the one coming down end up at the two edges, so most beginnings can be ruled out before playing the move
static inline u64 sig(int x, const u8 *right, const u8 *left) { u64 a = x; for (int i = 0; i < 5; i++) a = a << 5 | right[i]; for (int i = 0; i < 5; i++) a = a << 5 | left[i]; return (a * 0x9E3779B97F4A7C15ULL) >> 31; }
static inline int marks(u64 h) { u64 a = h >> (64 - LB), b = (h * 0x9E3779B97F4A7C15ULL) >> (64 - LB); return (map[a >> 6] >> (a & 63) & 1) && (map[b >> 6] >> (b & 63) & 1); }
#define SPOT(h) ((h) >> (64 - LB))
#define SPOT2(h) (((h) * 0x9E3779B97F4A7C15ULL) >> (64 - LB))
// ---- endings kept ----
typedef struct { u64 h; int msg, node; short tail[12]; } Cand; static Cand *C; static long nC, capC = 60000000; static int *nxt; static uint32_t *head; static u64 *mini;
typedef struct { short m[12]; } Msg; static Msg *found_[64]; static int nF[64];
static u8 K[64][26]; static int truth_[64][12];
static pthread_mutex_t mu = PTHREAD_MUTEX_INITIALIZER;
static int phase, nTask, nextTask, taskD; typedef struct { u8 k[26]; int node, pos; short p[12]; } State; static State *Q; static int nQ;
static long joined;
static int cur;
static void join(const u8 *k, int node, const short *p) { u64 h = hk(k), z = h & 0xFFFFFFF; if (!(mini[z >> 6] >> (z & 63) & 1)) return; for (uint32_t i = head[h >> 40]; i; i = nxt[i - 1]) { Cand *c = &C[i - 1]; if (c->h != h) continue;
    int wm = wo[MEET - 1], cl = CLS(wm); for (int x = lo[cl]; x < hi[cl]; x++) { int q = off[MEET - 1], a = cl, b = cl; for (int d = 0; d <= q; d++) a = a < 0 ? a : (fk[a][w[x][d] - 'a'] ? fk[a][w[x][d] - 'a'] : -1); for (int d = plen[cl] - 1; d >= q; d--) b = b < 0 ? b : (rk_[b][w[x][d] - 'a'] ? rk_[b][w[x][d] - 'a'] : -1); if (a != c->node || b != node) continue;
      Msg m; int wi = wm; for (int i2 = 0; i2 < wi; i2++) m.m[i2] = c->tail[i2]; m.m[wi] = x; for (int i2 = wi + 1; i2 < L; i2++) m.m[i2] = p[i2];
      u8 a1[26], a2[26]; for (int j = 0; j < 26; j++) a1[j] = j; for (int j = 0; j < L; j++) for (int d = 0; d < WL(m.m[j]); d++) { quick(a1, w[m.m[j]][d] - 'a', a2); memcpy(a1, a2, 26); } if (memcmp(a1, K[cur], 26)) continue;
      pthread_mutex_lock(&mu); int dup = 0; for (int j = 0; j < nF[cur]; j++) dup |= !memcmp(&found_[cur][j], &m, sizeof(short) * L); if (!dup) { found_[cur] = realloc(found_[cur], sizeof(Msg) * (nF[cur] + 1)); found_[cur][nF[cur]++] = m; } pthread_mutex_unlock(&mu); } } }
typedef struct { Cand *c; long n, cap, seen; } Bag;
static void ahead(const u8 *k, int node, int pos, short *p, Bag *g) { int from = off[pos] ? node : CLS(wo[pos]); u8 o[26];
  if (pos + 1 == MEET) { u8 e[36]; memcpy(e + 5, k, 26); memcpy(e, k + 21, 5); memcpy(e + 31, k, 5); int nk = fnk[from]; u64 qs[26]; u8 at_[26]; for (int i = 0; i < 26; i++) at_[k[i]] = i; g->seen += nk; for (int ci = 0; ci < nk; ci++) { int x = flet[from][ci], at = at_[x]; qs[ci] = sig(x, e + 6 + at, e + at); __builtin_prefetch(&sigmap[qs[ci] >> 6]); }
    for (int ci = 0; ci < nk; ci++) { u64 q = qs[ci]; if (!(sigmap[q >> 6] >> (q & 63) & 1)) continue; int x = flet[from][ci]; quick(k, x, o); u64 h = hk(o); if (!marks(h)) continue;
      if (g->n == g->cap) { g->cap = g->cap ? 2 * g->cap : 4096; g->c = realloc(g->c, sizeof(Cand) * g->cap); } Cand *c = &g->c[g->n++]; c->h = h; c->node = fk[from][x]; memcpy(c->tail, p, 24); } return; }
  for (int ci = 0; ci < fnk[from]; ci++) { int x = flet[from][ci], c = fk[from][x]; quick(k, x, o); if (pos + 1 == start_[wo[pos] + 1]) p[wo[pos]] = fwd_[c]; if (pos + 1 == taskD) { if (nQ >= 4000000) exit(1); State *s = &Q[nQ++]; memcpy(s->k, o, 26); s->node = c; s->pos = pos + 1; memcpy(s->p, p, 24); continue; } ahead(o, c, pos + 1, p, g); } }
// ---- walking back ----
static int sub8[9][70], n8[9], sub7[8][35], n7[8];
static inline int fits(const u8 *d, int a) { const u8 *q = d + 26 + a, *Lk = like[*q]; int seen = 0; for (int i = 1; i <= 7; i++) { int l = Lk[q[i]]; if (l && seen) return 0; seen |= !l; } seen = 0; for (int i = 1; i <= 8; i++) { int l = Lk[q[-i]]; if (l && seen) return 0; seen |= !l; } return 1; }
static void behind(const u8 *k, int node, int pos, short *p, Bag *g) { // k is the row after pos letters; node says which ending of the current word is already known
  if (pos == MEET) { g->seen++; if (phase == 3) { join(k, node, p); return; } u64 h = hk(k), a = SPOT(h), b = SPOT2(h), q = sig(k[13], k + 21, k); __atomic_fetch_or(&map[a >> 6], 1ULL << (a & 63), __ATOMIC_RELAXED); __atomic_fetch_or(&map[b >> 6], 1ULL << (b & 63), __ATOMIC_RELAXED); if (!(sigmap[q >> 6] >> (q & 63) & 1)) __atomic_fetch_or(&sigmap[q >> 6], 1ULL << (q & 63), __ATOMIC_RELAXED); return; }
  if (taskD && pos == taskD) { if (nQ >= 12000000) { fprintf(stderr, "too many branches\n"); exit(1); } { State *s = &Q[nQ++]; memcpy(s->k, k, 26); s->node = node; s->pos = pos; memcpy(s->p, p, 24); } return; }
  int first = off[pos - 1] == 0; if (first) p[wo[pos - 1]] = rwd[node]; // the letter in the middle starts a word, so before it comes the end of another
  int from = first ? CLS(wo[pos - 1] - 1) : node, want[26], nw = 0; for (int i = 0; i < 26; i++) if (rk_[from][i]) want[nw++] = i;
  u8 r[78], at[26]; int nl[2] = { 0, 0 };
#define PUT(i, g) do { u8 g_ = (g); int i_ = (i); r[i_] = r[i_ + 26] = r[i_ + 52] = g_; at[g_] = i_; } while (0)
  PUT(0, k[13]); for (int d = 1; d <= 8; d++) nl[0] += like[r[0]][k[13 - d]]; for (int d = 1; d <= 7; d++) nl[1] += like[r[0]][k[13 + d]]; for (int d = 1; d <= 5; d++) { PUT(26 - d, k[5 - d]); PUT(d, k[20 + d]); }
  for (int ia = 0; ia < n8[nl[0]]; ia++) { int A = sub8[nl[0]][ia], l = 1, u = nl[0] + 1; for (int d = 0; d < 8; d++) PUT(20 - d, k[13 - (A >> d & 1 ? l++ : u++)]);
    for (int iq = 0; iq < n7[nl[1]]; iq++) { int B = sub7[nl[1]][iq]; l = 1; u = nl[1] + 1; for (int d = 0; d < 7; d++) PUT(6 + d, k[13 + (B >> d & 1 ? l++ : u++)]);
      for (int i = 0; i < nw; i++) { int a = at[want[i]]; if (fits(r, a)) behind(r + 26 + a - 13, rk_[from][want[i]], pos - 1, p, g); } } } }
static void *run(void *z) { Bag g = { 0 }; for (;;) { int t = __sync_fetch_and_add(&nextTask, 1); if (t >= nTask) break; State s = Q[t]; if (phase != 2) behind(s.k, s.node, s.pos, s.p, &g); else ahead(s.k, s.node, s.pos, s.p, &g); }
  pthread_mutex_lock(&mu); if (nC + g.n > capC) { fprintf(stderr, "too many beginnings kept\n"); exit(1); } for (long i = 0; i < g.n; i++) C[nC++] = g.c[i]; joined += g.seen; pthread_mutex_unlock(&mu); free(g.c); return 0; }
static void go(void) { taskD = 0; nTask = nQ; nextTask = 0; joined = 0; pthread_t th[32]; for (int i = 0; i < T; i++) pthread_create(&th[i], 0, run, 0); for (int i = 0; i < T; i++) pthread_join(th[i], 0); }
static void forward(void) { u8 st[26]; short p[12] = { 0 }; Bag g = { 0 }; for (int i = 0; i < 26; i++) st[i] = i; nQ = 0; phase = 2; taskD = MEET > 16 ? 12 : 5; ahead(st, 0, 0, p, &g); go(); }
static void backward(int m, int ph) { cur = m; phase = ph; short p[12] = { 0 }; Bag g = { 0 }; nQ = 0; State s0 = { .node = rk_[CLS(L - 1)][K[m][13]], .pos = LEN5 }; memcpy(s0.k, K[m], 26); Q[nQ++] = s0; int depth = LEN5;
  while (nQ < 60000 && depth - 1 > MEET) { depth--; int n = nQ; State *old = malloc(sizeof(State) * n); memcpy(old, Q, sizeof(State) * n); nQ = 0; taskD = depth; for (int i = 0; i < n; i++) { memcpy(p, old[i].p, 24); behind(old[i].k, old[i].node, old[i].pos, p, &g); } free(old); } go(); }
int main(int c, char **v) { N = 26; MV = 5; MID = 13; L = atoi(v[3]); MEET = atoi(v[4]); LB = atoi(v[5]); T = atoi(v[6]); int M = atoi(v[7]); P = strlen(v[9]); for (int i = 0; i < P; i++) plen[i] = v[9][i] - '0'; for (int i = 0; i < L; i++) { start_[i] = LEN5; for (int d = 0; d < plen[CLS(i)]; d++) { wo[LEN5] = i; off[LEN5++] = d; } } start_[L] = LEN5; FILE *f = fopen(v[1], "r"); for (int i = 0; i < 26; i++) for (int j = 0; j < 26; j++) { int t; if (fscanf(f, "%d", &t) != 1) return 1; like[i][j] = t; } fclose(f); f = fopen(v[2], "r"); { char t[64]; for (int q = 0; q < P; q++) { lo[q] = W; rewind(f); while (fscanf(f, "%63s", t) == 1) if ((int)strlen(t) == plen[q]) strcpy(w[W++], t); hi[q] = W; } } fclose(f); fn = rn = P; seedz(); srand(atoi(v[8]));
  for (int q = 0; q < P; q++) for (int i = lo[q]; i < hi[q]; i++) { int a = q, b = q; for (int d = 0; d < plen[q]; d++) { int x = w[i][d] - 'a', y = w[i][plen[q] - 1 - d] - 'a'; if (!fk[a][x]) fk[a][x] = fn++; a = fk[a][x]; if (!rk_[b][y]) rk_[b][y] = rn++; b = rk_[b][y]; } fwd_[a] = i; rwd[b] = i; }
  for (int q = 0; q < 256; q++) { int b = __builtin_popcount(q); sub8[b][n8[b]++] = q; if (q < 128) sub7[b][n7[b]++] = q; }
  { u8 k[26], a[26], b[26]; for (int i = 0; i < 26; i++) k[i] = i; for (int i = 0; i < 200000; i++) { int x = rand() / 7 % 26; down(k, x, a); quick(k, x, b); if (memcmp(a, b, 26)) { puts("quick move differs"); return 1; } memcpy(k, a, 26); } }
  for (int n = 0; n < fn; n++) for (int x = 0; x < 26; x++) if (fk[n][x]) flet[n][fnk[n]++] = x;
  srand(atoi(v[8])); for (int i = 0; i < 1000; i++) rand(); map = calloc(1ULL << (LB - 6), 8); sigmap = calloc(1 << 27, 8); Q = malloc(sizeof(State) * 12000000); C = malloc(sizeof(Cand) * capC); double t0 = now(); printf("%d words, %d letters, meeting at letter %d\n", L, LEN5, MEET);
  for (int m = 0; m < M; m++) { u8 o[26]; for (int i = 0; i < 26; i++) K[m][i] = i; for (int i = 0; i < L; i++) { int q = CLS(i); truth_[m][i] = lo[q] + rand() / 7 % (hi[q] - lo[q]); for (int d = 0; d < plen[q]; d++) { quick(K[m], w[truth_[m][i]][d] - 'a', o); memcpy(K[m], o, 26); } } }
  // from here on only the finished keys are used
  for (int m = 0; m < M; m++) { double a = now(); backward(m, 1); printf("  key %d: %ld pasts at letter %d, %.0fs\n", m + 1, joined, MEET, now() - a); fflush(stdout); }
  double t1 = now(); forward(); printf("  beginnings sent down: %ld, kept %ld, %.0fs\n", joined, nC, now() - t1); fflush(stdout);
  head = calloc(1 << 24, 4); nxt = malloc(4 * (nC + 1)); mini = calloc(1 << 22, 8); for (long i = 0; i < nC; i++) { u64 h = C[i].h, z = h & 0xFFFFFFF; mini[z >> 6] |= 1ULL << (z & 63); nxt[i] = head[h >> 40]; head[h >> 40] = i + 1; }
  for (int m = 0; m < M; m++) backward(m, 3);
  int good = 0, there = 0; for (int m = 0; m < M; m++) { int ok = 0; for (int j = 0; j < nF[m]; j++) { int s = 1; for (int i = 0; i < L; i++) s &= found_[m][j].m[i] == truth_[m][i]; ok |= s; } there += ok; good += ok && nF[m] == 1;
    printf("  "); for (int i = 0; i < 26; i++) putchar(65 + K[m][i]); printf(" [" ); for (int i = 0; i < L; i++) printf("%s%s", i ? " " : "", w[truth_[m][i]]); printf("] explanations %d %s\n", nF[m], ok ? "TRUE ONE FOUND" : "MISSED"); if (nF[m] > 1) for (int j = 0; j < nF[m] && j < 4; j++) { printf("      "); for (int i = 0; i < L; i++) printf(" %s", w[found_[m][j].m[i]]); puts(""); } }
  printf("%d words: %d of %d unwound to the true message only (true one found %d). total %.0fs\n", L, good, M, there, now() - t0); return 0; }
