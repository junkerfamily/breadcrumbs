// Is it worth giving the sender a choice of wording and a check for uniqueness? Same question on keys of 8 to 12 letters, every message.
// An idea is sendable if at least one of its wordings leaves a key that no other idea could have left.
// Slots: 'a' any letter means itself | 't' two letters per meaning (the sender picks) | 'o' the same meanings, but only one letter each
// usage: node 6-table.js close KEY_LETTERS [personality seed] | growing-key KEY_LETTERS MOVE SLOTS      e.g. 10 2 tttttt
#define main mk_main
#include "6-mutating-key.c"
#undef main
typedef uint32_t u32;
static u32 rk(const u8 *o) { u32 z = 0, seen = 0; for (int i = 0; i < N; i++) { int l = o[i] - __builtin_popcount(seen & ((1u << o[i]) - 1)); seen |= 1u << o[i]; z = z * (N - i) + l; } return z; }
static void unrk(u32 q, u8 *k) { int d[26]; u8 p[26]; for (int i = 1; i <= N; i++) { d[N - i] = q % i; q /= i; } for (int i = 0; i < N; i++) p[i] = i; for (int i = 0; i < N; i++) { k[i] = p[d[i]]; memmove(p + d[i], p + d[i] + 1, N - d[i] - 1); } }
int main(int c, char **v) { N = atoi(v[1]); MV = atoi(v[2]); MID = N / 2; const char *sl = v[3]; for (int i = 0; i < N; i++) for (int j = 0; j < N; j++) { int t; if (scanf("%d", &t) != 1) return 1; like[i][j] = t; }
  long F = 1; for (int i = 2; i <= N; i++) F *= i; u32 *own = malloc(4 * F), *K = malloc(4), *D = malloc(4); u8 a[26]; for (int i = 0; i < N; i++) a[i] = i; K[0] = rk(a); D[0] = 0; long T = 1, I = 1;
  for (int L = 1; sl[L - 1]; L++) { char q = sl[L - 1]; int use = q == 'o' ? N / 2 : N, mean = q == 'a' ? N : N / 2; long T2 = T * use; u32 *k2 = malloc(4 * T2), *d2 = malloc(4 * T2);
    for (long m = 0; m < T; m++) { u8 k[26], o[26]; unrk(K[m], k); for (int y = 0; y < use; y++) { int x = q == 'o' ? 2 * y : y; down(k, x, o); k2[m * use + y] = rk(o); d2[m * use + y] = D[m] * mean + (q == 'a' ? y : x / 2); } } free(K); free(D); K = k2; D = d2; T = T2; I *= mean;
    memset(own, 255, 4 * F); for (long m = 0; m < T; m++) { u32 *w = own + K[m]; if (*w == ~0u) *w = D[m]; else if (*w != D[m]) *w = ~1u; }
    u8 *good = calloc(I, 1); for (long r = 0; r < F; r++) if (own[r] < ~1u) good[own[r]] = 1; long g = 0; for (long i = 0; i < I; i++) g += good[i]; free(good);
    printf("key %d | %s | %d letters | ideas %ld | sendable %.4f%% | failed %ld | messages per key %.4f\n", N, sl, L, I, 100. * g / I, I - g, (double)T / F); fflush(stdout); } return 0; }
