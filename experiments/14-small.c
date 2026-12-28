// Does agreeing on a pattern of word lengths help? Short alphabet, every message, followed exactly. Three made-up lists: 2, 3 and 4 letters long.
// usage: small MOVE WORDS_PER_LIST STEPS SEED < 10-letter like-table
#define main mk_main
#include "6-mutating-key.c"
#undef main
static long rk(const u8 *o) { long z = 0; for (int i = 0; i < N; i++) { int l = 0; for (int j = i + 1; j < N; j++) l += o[j] < o[i]; z = z * (N - i) + l; } return z; }
static void unrk(long q, u8 *k) { int d[26]; u8 p[26]; for (int i = 1; i <= N; i++) { d[N - i] = q % i; q /= i; } for (int i = 0; i < N; i++) p[i] = i; for (int i = 0; i < N; i++) { k[i] = p[d[i]]; memmove(p + d[i], p + d[i] + 1, N - d[i] - 1); } }
int main(int c, char **v) { N = 10; MV = atoi(v[1]); MID = 5; int V = atoi(v[2]), S = atoi(v[3]); srand(atoi(v[4])); for (int i = 0; i < 10; i++) for (int j = 0; j < 10; j++) { int t; if (scanf("%d", &t) != 1) return 1; like[i][j] = t; }
  long F = 3628800; int *to = malloc(4 * F * 10); for (long r = 0; r < F; r++) { u8 k[26], o[26]; unrk(r, k); for (int x = 0; x < 10; x++) { down(k, x, o); to[r * 10 + x] = rk(o); } }
  int w[3][64][4]; for (int q = 0; q < 3; q++) for (int i = 0; i < V; i++) { again:; for (int d = 0; d < 4; d++) w[q][i][d] = d < q + 2 ? rand() / 7 % 10 : -1; for (int j = 0; j < i; j++) if (!memcmp(w[q][i], w[q][j], 16)) goto again; }
  double *a = malloc(8 * F), *b = malloc(8 * F); const char *name[3] = { "always 3 letters", "pattern 2,3,4", "any length, no pattern" }; for (int kind = 0; kind < 3; kind++) { memset(a, 0, 8 * F); a[0] = 1; double tot = 1; for (int n = 0; n < S; n++) { memset(b, 0, 8 * F); int q0 = kind == 0 ? 1 : kind == 1 ? n % 3 : 0, q1 = kind == 2 ? 3 : q0 + 1; tot *= V * (q1 - q0);
      for (long r = 0; r < F; r++) if (a[r]) for (int q = q0; q < q1; q++) for (int i = 0; i < V; i++) { long z = r; for (int d = 0; d < q + 2; d++) z = to[z * 10 + w[q][i][d]]; b[z] += a[r]; } double *t = a; a = b; b = t; long one = 0; for (long r = 0; r < F; r++) one += a[r] == 1; printf("%s | %d words | %.2f\n", name[kind], n + 1, 100 * one / tot); } } return 0; }
