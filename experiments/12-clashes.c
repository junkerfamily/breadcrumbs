// Counts clashes among ALL messages of a given number of words. Too many to hold at once, so each part looks at one slice of the keys.
// usage: clashes LIKE_TABLE WORD_LIST WORDS_IN_MESSAGE PART PARTS
#define main mk_main
#include "6-mutating-key.c"
#undef main
static int W, L; static char w[20000][8]; static long seen;
static void quick(const u8 *k, int x, u8 *o) { u8 dd[78]; memcpy(dd, k, 26); memcpy(dd + 26, k, 26); memcpy(dd + 52, k, 26); int at = 0; while (k[at] != x) at++; const u8 *q = dd + 26 + at, *Lk = like[x]; u8 aw[10]; int na = 0, p = 14; o[13] = x;
  for (int d = 6; d <= 12; d++) { u8 g = q[d]; int l = Lk[g]; o[p] = g; aw[na] = g; p += l; na += !l; } for (int i = 0; i < na; i++) o[p + i] = aw[i]; memcpy(o + 21, q + 1, 5);
  na = 0; p = 12; for (int d = 6; d <= 13; d++) { u8 g = q[-d]; int l = Lk[g]; o[p] = g; aw[na] = g; p -= l; na += !l; } for (int i = 0; i < na; i++) o[p - i] = aw[i]; for (int d = 1; d <= 5; d++) o[5 - d] = q[-d]; }
static void go(const u8 *from, int left) { if (!left) { seen++; u64 h = hk(from); if ((int)((h >> 20) % PARTS) == PART) H[nH++] = h; return; } u8 st[6][26]; memcpy(st[0], from, 26); for (int i = 0; i < W; i++) { int s = 0; if (i) while (w[i][s] == w[i - 1][s]) s++; for (int d = s; d < 5; d++) quick(st[d], w[i][d] - 'a', st[d + 1]); go(st[5], left - 1); } }
int main(int c, char **v) { N = 26; MV = 5; MID = 13; L = atoi(v[3]); PART = atoi(v[4]); PARTS = atoi(v[5]); FILE *f = fopen(v[1], "r"); for (int i = 0; i < 26; i++) for (int j = 0; j < 26; j++) { int t; if (fscanf(f, "%d", &t) != 1) return 1; like[i][j] = t; } fclose(f); f = fopen(v[2], "r"); while (fscanf(f, "%7s", w[W]) == 1) W++; seedz(); double tot = 1; for (int i = 0; i < L; i++) tot *= W; H = malloc(8 * (size_t)(tot / PARTS * 1.05 + 100000)); u8 st[26]; for (int i = 0; i < 26; i++) st[i] = i; go(st, L); qsort(H, nH, 8, cmp); size_t u = nH > 0; for (size_t i = 1; i < nH; i++) u += H[i] != H[i - 1]; printf("%d words: slice %d of %d: %zu messages, %zu keys, %zu clashes\n", L, PART, PARTS, nH, u, nH - u); return 0; }
