// Does a smart (fixed, reversible) jumble after every Nth letter let us look further back?
// small N MOVE STEPS EVERY KIND : short key, every message. KIND 0 none, 1 card-style seat shuffle, 2 perfect mix of all keys
// count LEN EVERY PART PARTS    : 26-letter key, seat shuffle every EVERY letters (0 = never), clashes among all messages
#define main mk_main
#include "6-mutating-key.c"
#undef main
static void jumble(const u8 *k, u8 *o) { int h = (N + 1) / 2, j = 0; for (int i = 0; i < h; i++) { o[j++] = k[i]; if (h + i < N) o[j++] = k[h + i]; } } // cut the row in half and interleave
static long rk(const u8 *o) { long z = 0; for (int i = 0; i < N; i++) { int l = 0; for (int j = i + 1; j < N; j++) l += o[j] < o[i]; z = z * (N - i) + l; } return z; }
static void unrk(long q, u8 *k) { int d[26]; u8 p[26]; for (int i = 1; i <= N; i++) { d[N - i] = q % i; q /= i; } for (int i = 0; i < N; i++) p[i] = i; for (int i = 0; i < N; i++) { k[i] = p[d[i]]; memmove(p + d[i], p + d[i] + 1, N - d[i] - 1); } }
static int EV; static void walkj(const u8 *k, int done, int L) { if (done == L) { u64 h = hk(k); if ((int)(h % PARTS) == PART) H[nH++] = h; return; } u8 o[26], q[26]; for (int x = 0; x < N; x++) { down(k, x, o); if (EV && (done + 1) % EV == 0) { jumble(o, q); walkj(q, done + 1, L); } else walkj(o, done + 1, L); } }
int main(int c, char **v) { int small = !strcmp(v[1], "small"); N = small ? atoi(v[2]) : 26; MV = small ? atoi(v[3]) : 5; MID = N / 2; for (int i = 0; i < N; i++) for (int j = 0; j < N; j++) { int t; if (scanf("%d", &t) != 1) return 1; like[i][j] = t; } seedz(); u8 st[26]; for (int i = 0; i < N; i++) st[i] = i;
  if (!small) { int L = atoi(v[2]); EV = atoi(v[3]); PART = atoi(v[4]); PARTS = atoi(v[5]); double tot = 1; for (int i = 0; i < L; i++) tot *= N; H = malloc(8 * (size_t)(tot / PARTS * 1.05 + 1000)); walkj(st, 0, L); qsort(H, nH, 8, cmp); size_t u = nH > 0; for (size_t i = 1; i < nH; i++) u += H[i] != H[i - 1]; printf("%zu %zu\n", nH, u); return 0; }
  int steps = atoi(v[4]), kind = atoi(v[6]); EV = atoi(v[5]); long F = 1; for (int i = 2; i <= N; i++) F *= i; int *to = malloc(4 * F * N), *mix = malloc(4 * F); float *a = calloc(F, 4), *b = calloc(F, 4);
  for (long r = 0; r < F; r++) { u8 k[26], o[26]; unrk(r, k); for (int x = 0; x < N; x++) { down(k, x, o); to[r * N + x] = rk(o); } mix[r] = r; if (kind == 1) { jumble(k, o); mix[r] = rk(o); } }
  if (kind == 2) { u64 s = 88172645463325252ULL; for (long i = F - 1; i > 0; i--) { s ^= s << 13; s ^= s >> 7; s ^= s << 17; long j = s % (i + 1); int t = mix[i]; mix[i] = mix[j]; mix[j] = t; } }
  a[0] = 1; double tot = 1; for (int s = 1; s <= steps; s++) { tot *= N; memset(b, 0, 4 * F); int j = kind && s % EV == 0; for (long r = 0; r < F; r++) if (a[r]) for (int x = 0; x < N; x++) { long z = to[r * N + x]; b[j ? mix[z] : z] += a[r]; } long used = 0, one = 0; for (long r = 0; r < F; r++) { used += b[r] > 0; one += b[r] == 1; } printf("%d %ld %.2f\n", s, used, 100 * one / tot); float *t = a; a = b; b = t; } return 0; }
