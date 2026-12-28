// Unwind a message of three 5-letter words (15 letters) from the 26-letter key alone.
// 1. From the key, undo the last two letters every possible way ("would that have happened?" + "do any words end like that?").
// 2. Send down every pair of first words, then every start of a third word that could still fit, and see which land on one of those pasts.
// This covers all words^3 messages, so it finds EVERY explanation, not just the first.
// usage: three LIKE_TABLE WORD_LIST_SORTED JUMBLE_EVERY(0 or 5) MESSAGES SEED THREADS
#define main mk_main
#include "6-mutating-key.c"
#undef main
#include <pthread.h>
static int EV, W, T; static char (*w)[8];
static void jum(u8 *k) { u8 o[26]; for (int i = 0; i < 13; i++) { o[2*i] = k[i]; o[2*i+1] = k[13+i]; } memcpy(k, o, 26); }
static void unjum(u8 *k) { u8 o[26]; for (int i = 0; i < 13; i++) { o[i] = k[2*i]; o[13+i] = k[2*i+1]; } memcpy(k, o, 26); }
// same move as down(), without the slow parts
static inline void quick(const u8 *k, int x, u8 *o) { u8 dd[78]; memcpy(dd, k, 26); memcpy(dd + 26, k, 26); memcpy(dd + 52, k, 26); int at = 0; while (k[at] != x) at++; const u8 *q = dd + 26 + at, *L = like[x]; u8 aw[10]; int na = 0, p = 14; o[13] = x;
  for (int d = 6; d <= 12; d++) { u8 g = q[d]; int l = L[g]; o[p] = g; aw[na] = g; p += l; na += !l; } for (int i = 0; i < na; i++) o[p + i] = aw[i]; memcpy(o + 21, q + 1, 5);
  na = 0; p = 12; for (int d = 6; d <= 13; d++) { u8 g = q[-d]; int l = L[g]; o[p] = g; aw[na] = g; p -= l; na += !l; } for (int i = 0; i < na; i++) o[p - i] = aw[i]; for (int d = 1; d <= 5; d++) o[5 - d] = q[-d]; }
// The ten nearest letters end up side by side at the edges, so a past letter leaves a signature we can test before playing its move.
static uint32_t *sigmap; static inline uint32_t sig(int x, const u8 *right, const u8 *left) { u64 a = x; for (int i = 0; i < 5; i++) a = a << 5 | right[i]; for (int i = 0; i < 5; i++) a = a << 5 | left[i]; return (uint32_t)((a * 0x9E3779B97F4A7C15ULL) >> 36); } // 28 bits
static int triOK[26][26][26], ends3[26][26][26];
static int endsWith[26][26], nCand, *cand; static u8 endKey[26]; static int prevOK[26];
// the pasts, 13 letters in: a big yes/no map first, then an exact table
static uint32_t *bitmap; static u64 *B, capB = 1u << 26; static size_t nB;
#define BIT(h) ((h) >> 34) // 30 bits
static void addPast(const u8 *r, int last) { int any = 0; for (int a = 0; a < N; a++) { if (!ends3[r[a]][r[0]][last]) continue; u8 c[26]; for (int i = 0; i < N; i++) c[i] = r[((a + i - MID) % N + N) % N]; if (!possible(c)) continue; any = 1; triOK[r[a]][r[0]][last] = 1; uint32_t q = sig(r[a], c + 21, c); sigmap[q >> 5] |= 1u << (q & 31); } if (!any) return; u64 h = hring(r); bitmap[BIT(h) >> 5] |= 1u << (BIT(h) & 31); if (nB == capB) { fprintf(stderr, "too many pasts\n"); exit(1); } B[nB++] = h; }
static void ringsBefore(const u8 *k, int level) { int m[2] = { MID - MV, N - 1 - MID - MV }, nl[2]; u8 r[26]; r[0] = k[MID];
  for (int s = 0; s < 2; s++) { int dir = s ? 1 : -1; nl[s] = 0; for (int d = 1; d <= m[s]; d++) nl[s] += like[r[0]][k[MID + dir * d]]; for (int d = 1; d <= MV; d++) r[s ? d : N - d] = k[MID + dir * (m[s] + d)]; }
  for (int A = 0; A < 1 << m[0]; A++) if (__builtin_popcount(A) == nl[0]) { int l = 1, u = nl[0] + 1; for (int d = 0; d < m[0]; d++) r[N - (MV + 1 + d)] = k[MID - (A >> d & 1 ? l++ : u++)];
    for (int Q = 0; Q < 1 << m[1]; Q++) if (__builtin_popcount(Q) == nl[1]) { l = 1; u = nl[1] + 1; for (int d = 0; d < m[1]; d++) r[MV + 1 + d] = k[MID + (Q >> d & 1 ? l++ : u++)];
      if (level == 2) { addPast(r, endKey[MID]); continue; }
      for (int a = 0; a < N; a++) { if (!endsWith[r[a]][r[0]]) continue; u8 c[26]; for (int i = 0; i < N; i++) c[i] = r[((a + i - MID) % N + N) % N]; if (possible(c)) { prevOK[r[a]] = 1; ringsBefore(c, 2); } } } } }
static int inB(u64 h) { size_t lo = 0, hi = nB; while (lo < hi) { size_t m = (lo + hi) / 2; if (B[m] < h) lo = m + 1; else hi = m; } return lo < nB && B[lo] == h; }
static pthread_mutex_t mu = PTHREAD_MUTEX_INITIALIZER; static char found_[64][20]; static int nF; static int nextW;
static void third(const u8 *k, int a, int b) { u8 st[6][26]; memcpy(st[0], k, 26); int was = -1; for (int c = 0; c < nCand; c++) { const char *x = w[cand[c]]; int s = 0; if (was >= 0) { const char *y = w[was]; while (s < 3 && x[s] == y[s]) s++; } was = cand[c]; for (int d = s; d < 2; d++) quick(st[d], x[d] - 'a', st[d + 1]);
    static __thread int hot; if (s < 3) { const u8 *q = st[2]; u8 e[36]; int y = x[2] - 'a', at = 0; memcpy(e + 5, q, 26); memcpy(e, q + 21, 5); memcpy(e + 31, q, 5); while (q[at] != y) at++; uint32_t g = sig(y, e + 5 + at + 1, e + at); hot = 0; if (!(sigmap[g >> 5] >> (g & 31) & 1)) continue; quick(st[2], y, st[3]); u64 h = hring(st[3]); hot = (bitmap[BIT(h) >> 5] >> (BIT(h) & 31) & 1) && inB(h); } if (!hot) continue;
    quick(st[3], x[3] - 'a', st[4]); quick(st[4], x[4] - 'a', st[5]); if (!memcmp(st[5], endKey, 26)) { pthread_mutex_lock(&mu); if (nF < 64) snprintf(found_[nF], 20, "%s %s %s", w[a], w[b], x); nF++; pthread_mutex_unlock(&mu); } } }
static void *work(void *z) { u8 s1[6][26], st[6][26]; for (int i = 0; i < 26; i++) s1[0][i] = i; for (;;) { int a = __sync_fetch_and_add(&nextW, 1); if (a >= W) return 0; for (int d = 0; d < 5; d++) quick(s1[d], w[a][d] - 'a', s1[d + 1]); memcpy(st[0], s1[5], 26); if (EV) jum(st[0]);
    for (int b = 0; b < W; b++) { int s = 0; if (b) while (w[b][s] == w[b-1][s]) s++; for (int d = s; d < 5; d++) quick(st[d], w[b][d] - 'a', st[d + 1]); u8 k[26]; memcpy(k, st[5], 26); if (EV) jum(k); third(k, a, b); } } }
int main(int c, char **v) { N = 26; MV = 5; MID = 13; EV = atoi(v[3]); int M = atoi(v[4]); srand(atoi(v[5])); T = atoi(v[6]); FILE *f = fopen(v[1], "r"); for (int i = 0; i < 26; i++) for (int j = 0; j < 26; j++) { int t; if (fscanf(f, "%d", &t) != 1) return 1; like[i][j] = t; } fclose(f); f = fopen(v[2], "r"); w = calloc(20000, 8); while (fscanf(f, "%7s", w[W]) == 1) W++; seedz(); for (int i = 0; i < W; i++) endsWith[w[i][3] - 'a'][w[i][4] - 'a'] = 1; for (int i = 0; i < W; i++) ends3[w[i][2] - 'a'][w[i][3] - 'a'][w[i][4] - 'a'] = 1; { u8 k[26], a[26], b[26]; for (int i = 0; i < 26; i++) k[i] = i; for (int i = 0; i < 200000; i++) { int x = rand() / 7 % 26; down(k, x, a); quick(k, x, b); if (memcmp(a, b, 26)) { puts("quick move differs"); return 1; } memcpy(k, a, 26); } } srand(atoi(v[5])); sigmap = malloc(1 << 25); bitmap = malloc(1 << 27); B = malloc(8 * capB); cand = malloc(4 * W);
  for (int m = 0; m < M; m++) { int t[3]; for (int i = 0; i < 3; i++) t[i] = (rand() / 7) % W; char truth[20]; snprintf(truth, 20, "%s %s %s", w[t[0]], w[t[1]], w[t[2]]); u8 k[26], o[26]; for (int i = 0; i < 26; i++) k[i] = i; for (int i = 0; i < 3; i++) { for (int d = 0; d < 5; d++) { down(k, w[t[i]][d] - 'a', o); memcpy(k, o, 26); } if (EV) jum(k); }
    // from here on only the finished key k is used
    struct timespec a, b; clock_gettime(CLOCK_MONOTONIC, &a); char shown[27] = {0}; for (int i = 0; i < 26; i++) shown[i] = 65 + k[i]; if (EV) unjum(k); memcpy(endKey, k, 26); memset(bitmap, 0, 1 << 27); memset(prevOK, 0, sizeof prevOK); memset(sigmap, 0, 1 << 25); memset(triOK, 0, sizeof triOK); nB = 0; ringsBefore(k, 1); qsort(B, nB, 8, cmp);
    nCand = 0; for (int i = 0; i < W; i++) if (w[i][4] - 'a' == k[MID] && triOK[w[i][2] - 'a'][w[i][3] - 'a'][w[i][4] - 'a']) cand[nCand++] = i; nF = nextW = 0; pthread_t th[32]; for (int i = 0; i < T; i++) pthread_create(&th[i], 0, work, 0); for (int i = 0; i < T; i++) pthread_join(th[i], 0); clock_gettime(CLOCK_MONOTONIC, &b);
    int ok = 0; for (int i = 0; i < nF && i < 64; i++) ok |= !strcmp(found_[i], truth); printf("jumble %d  key %s  truth [%s]  explanations %d [%s%s%s]  %s  last words left %d, pasts %zu, %.0fs\n", EV, shown, truth, nF, nF ? found_[0] : "", nF > 1 ? " / " : "", nF > 1 ? found_[1] : "", ok ? "TRUE ONE FOUND" : "MISSED", nCand, nB, b.tv_sec - a.tv_sec + (b.tv_nsec - a.tv_nsec) / 1e9); fflush(stdout); }
  return 0; }
