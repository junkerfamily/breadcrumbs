// Do known markers between the words (word A word B word C ...) let a key hold more words?
// Short alphabet, every key and every message of made-up 3-letter words, followed exactly.
// usage: markers N MOVE WORDS_IN_LIST STEPS SEED < like-table.  KIND 0 none, 1 marker between words, 2 marker after every word
#define main mk_main
#include "6-mutating-key.c"
#undef main
static long rk(const u8 *o) { long z = 0; for (int i = 0; i < N; i++) { int l = 0; for (int j = i + 1; j < N; j++) l += o[j] < o[i]; z = z * (N - i) + l; } return z; }
static void unrk(long q, u8 *k) { int d[26]; u8 p[26]; for (int i = 1; i <= N; i++) { d[N - i] = q % i; q /= i; } for (int i = 0; i < N; i++) p[i] = i; for (int i = 0; i < N; i++) { k[i] = p[d[i]]; memmove(p + d[i], p + d[i] + 1, N - d[i] - 1); } }
static long F; static int *to;
static void rep(const double *a, double tot, int kind, int n) { long used = 0, one = 0; for (long r = 0; r < F; r++) { used += a[r] > 0; one += a[r] == 1; } printf("%d %d %ld %.2f\n", kind, n, used, 100 * one / tot); }
int main(int c, char **v) { N = atoi(v[1]); MV = atoi(v[2]); MID = N / 2; int V = atoi(v[3]), S = atoi(v[4]); srand(atoi(v[5])); for (int i = 0; i < N; i++) for (int j = 0; j < N; j++) { int t; if (scanf("%d", &t) != 1) return 1; like[i][j] = t; }
  F = 1; for (int i = 2; i <= N; i++) F *= i; to = malloc(4 * F * N); for (long r = 0; r < F; r++) { u8 k[26], o[26]; unrk(r, k); for (int x = 0; x < N; x++) { down(k, x, o); to[r * N + x] = rk(o); } }
  int all = N * N * N, *w = malloc(4 * all); for (int i = 0; i < all; i++) w[i] = i; for (int i = 0; i < V; i++) { int j = i + (rand() / 7) % (all - i), t = w[i]; w[i] = w[j]; w[j] = t; }
  double *a = malloc(8 * F), *b = malloc(8 * F); for (int kind = 0; kind < 3; kind++) { memset(a, 0, 8 * F); a[0] = 1; double tot = 1; for (int n = 1; n <= S; n++) {
      if (kind == 1 && n > 1) { memset(b, 0, 8 * F); for (long r = 0; r < F; r++) if (a[r]) b[to[r * N + (n - 2) % N]] += a[r]; double *t = a; a = b; b = t; }
      memset(b, 0, 8 * F); tot *= V; for (long r = 0; r < F; r++) if (a[r]) for (int i = 0; i < V; i++) { long z = to[r * N + w[i] / (N * N)]; z = to[z * N + w[i] / N % N]; b[to[z * N + w[i] % N]] += a[r]; } double *t = a; a = b; b = t;
      if (kind == 2) { memset(b, 0, 8 * F); for (long r = 0; r < F; r++) if (a[r]) b[to[r * N + (n - 1) % N]] += a[r]; t = a; a = b; b = t; }
      rep(a, tot, kind, n); } } return 0; }
