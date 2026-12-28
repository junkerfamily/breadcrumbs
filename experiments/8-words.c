// Every message of two 5-letter words on the 26-letter key: does each leave its own key?
// usage: words LIKE_TABLE WORD_LIST_SORTED JUMBLE_EVERY PART PARTS
#define main mk_main
#include "6-mutating-key.c"
#undef main
static int EV, W; static char (*w)[8];
static void jum(u8 *k) { u8 o[26]; for (int i = 0; i < 13; i++) { o[2*i] = k[i]; o[2*i+1] = k[13+i]; } memcpy(k, o, 26); }
// stack of keys so words sharing a beginning share the work
static void words(const u8 *from, int base, void (*f)(const u8 *, int)) { u8 st[6][26]; memcpy(st[0], from, 26); int ok = 0; for (int i = 0; i < W; i++) { int s = 0; if (i) while (s < ok && w[i][s] == w[i-1][s]) s++; for (int d = s; d < 5; d++) { down(st[d], w[i][d] - 'a', st[d+1]); if (EV && (base + d + 1) % EV == 0) jum(st[d+1]); } ok = 5; f(st[5], i); } }
static void leaf(const u8 *k, int i) { u64 h = hk(k); if ((int)(h % PARTS) == PART) H[nH++] = h; }
static void first(const u8 *k, int i) { words(k, 5, leaf); }
int main(int c, char **v) { N = 26; MV = 5; MID = 13; EV = atoi(v[3]); PART = atoi(v[4]); PARTS = atoi(v[5]); FILE *f = fopen(v[1], "r"); for (int i = 0; i < 26; i++) for (int j = 0; j < 26; j++) { int t; if (fscanf(f, "%d", &t) != 1) return 1; like[i][j] = t; } fclose(f); f = fopen(v[2], "r"); w = calloc(20000, 8); while (fscanf(f, "%7s", w[W]) == 1) W++; seedz(); u8 st[26]; for (int i = 0; i < 26; i++) st[i] = i; H = malloc(8 * (size_t)((double)W * W / PARTS * 1.05 + 1000)); words(st, 0, first); qsort(H, nH, 8, cmp); size_t u = nH > 0; for (size_t i = 1; i < nH; i++) u += H[i] != H[i-1]; printf("%zu %zu\n", nH, u); return 0; }
