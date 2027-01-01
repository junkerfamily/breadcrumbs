// The sender checks that a key is unique before sending it, and tries another way if it isn't. How much does that gain?
// Short alphabet of 10 letters (3,628,800 keys), every possible message of every length. A key counts only if one idea explains it.
// usage: node 6-table.js close 10 [personality seed] | check-first MOVE LONGEST
#define main mk_main
#include "6-mutating-key.c"
#undef main
#define F 3628800
static long rk(const u8 *o) { long z = 0; for (int i = 0; i < N; i++) { int l = 0; for (int j = i + 1; j < N; j++) l += o[j] < o[i]; z = z * (N - i) + l; } return z; }
static void unrk(long q, u8 *k) { int d[26]; u8 p[26]; for (int i = 1; i <= N; i++) { d[N - i] = q % i; q /= i; } for (int i = 0; i < N; i++) p[i] = i; for (int i = 0; i < N; i++) { k[i] = p[d[i]]; memmove(p + d[i], p + d[i] + 1, N - d[i] - 1); } }
static int *to, *J, *owner;
static void claim(int k, int idea) { if (owner[k] == -1) owner[k] = idea; else if (owner[k] != idea) owner[k] = -2; }
int main(int c, char **v) { N = 10; MV = atoi(v[1]); MID = 5; int S = atoi(v[2]); srandom(1); for (int i = 0; i < 10; i++) for (int j = 0; j < 10; j++) { int t; if (scanf("%d", &t) != 1) return 1; like[i][j] = t; }
  to = malloc(4L * F * 10); J = malloc(4L * F); owner = malloc(4L * F); for (long r = 0; r < F; r++) { u8 k[26], o[26]; unrk(r, k); for (int x = 0; x < 10; x++) { down(k, x, o); to[r * 10 + x] = rk(o); } for (int i = 0; i < 5; i++) { o[2 * i] = k[i]; o[2 * i + 1] = k[5 + i]; } J[r] = rk(o); }
  int *K[4], *was = NULL; int every[4] = { 0, 3, 2, 1 }; for (int s = 0; s < 4; s++) { K[s] = malloc(4); K[s][0] = 0; } char *okWas = malloc(1); okWas[0] = 1; long T = 1; (void)was;
  for (int L = 1; L <= S; L++) { T *= 10; for (int s = 0; s < 4; s++) { int *n = malloc(4 * T); for (long m = 0; m < T; m++) { int k = to[(long)K[s][m / 10] * 10 + m % 10]; n[m] = every[s] && L % every[s] == 0 ? J[k] : k; } free(K[s]); K[s] = n; }
    // no choice at all, and does a clash ever heal?
    memset(owner, -1, 4L * F); for (long m = 0; m < T; m++) claim(K[0][m], m); char *ok = malloc(T); long one = 0, healed = 0, old = 0; for (long m = 0; m < T; m++) { ok[m] = owner[K[0][m]] == m; one += ok[m]; healed += ok[m] && !okWas[m / 10]; old += !ok[m] && !okWas[m / 10]; } free(okWas); okWas = ok;
    printf("%d letters | messages %ld | no checking: unique %ld (%.2f%%) | clashes healed later %ld | clashes that began earlier %.1f%%\n", L, T, one, 100. * one / T, healed, one < T ? 100. * old / (T - one) : 0);
    // 1. rewording: ideas that can each be said W ways, every message used once, dealt at random
    int *P = malloc(4 * T); for (long i = 0; i < T; i++) P[i] = i; for (long i = T - 1; i > 0; i--) { long j = random() % (i + 1); int t = P[i]; P[i] = P[j]; P[j] = t; }
    printf("   rewording:"); for (int W = 2; W <= 8; W *= 2) { long I = T / W, g = 0; memset(owner, -1, 4L * F); for (long i = 0; i < T; i++) claim(K[0][P[i]], i / W); for (long i = 0; i < I; i++) { int y = 0; for (int w = 0; w < W; w++) y |= owner[K[0][P[i * W + w]]] == i; g += y; } printf(" %d ways %.2f%% (%ld ideas)", W, 100. * g / I, g); } printf("\n"); free(P);
    // 2. the sender picks the shuffle, the reader tries them all. First each shuffle alone, then a choice of 2 and of 4
    printf("   shuffle: "); for (int s = 1; s < 4; s++) { long g = 0; memset(owner, -1, 4L * F); for (long m = 0; m < T; m++) claim(K[s][m], m); for (long m = 0; m < T; m++) g += owner[K[s][m]] == m; printf(" only every %d %.2f%%", every[s], 100. * g / T); }
    for (int V = 2; V <= 4; V += 2) { long g = 0; memset(owner, -1, 4L * F); for (int s = 0; s < V; s++) for (long m = 0; m < T; m++) claim(K[s][m], m); for (long m = 0; m < T; m++) { int y = 0; for (int s = 0; s < V; s++) y |= owner[K[s][m]] == m; g += y; } printf(" | choice of %d %.2f%% (%ld)", V, 100. * g / T, g); } printf("\n");
    // 3. a guest book: messages in alphabetical order, each takes the first of its keys that is still free
    printf("   guest book:"); for (int V = 1; V <= 4; V *= 2) { long g = 0; memset(owner, -1, 4L * F); for (long m = 0; m < T; m++) for (int s = 0; s < V; s++) if (owner[K[s][m]] == -1) { owner[K[s][m]] = m; g++; break; } printf(" %d shuffle%s %.2f%% (%ld)", V, V > 1 ? "s" : "", 100. * g / T, g); } printf("\n");
    // 4. what rewording costs: 5 meanings with 2 letters each, against 5 meanings with 1 letter each
    long I = 1, a = 0, b = 0; for (int i = 0; i < L; i++) I *= 5; char *y = calloc(I, 1); memset(owner, -1, 4L * F);
    #define IDEA(m) ({ long q = m, z = 0, f = 1; for (int i = 0; i < L; i++) { z += (q % 10 / 2) * f; f *= 5; q /= 10; } z; })
    #define PLAIN(m) ({ long q = m; int e = 1; for (int i = 0; i < L; i++) { e &= q % 2 == 0; q /= 10; } e; })
    for (long m = 0; m < T; m++) claim(K[0][m], IDEA(m)); for (long m = 0; m < T; m++) { long i = IDEA(m); if (owner[K[0][m]] == i) y[i] = 1; } for (long i = 0; i < I; i++) a += y[i]; free(y);
    memset(owner, -1, 4L * F); for (long m = 0; m < T; m++) if (PLAIN(m)) claim(K[0][m], m); for (long m = 0; m < T; m++) if (PLAIN(m)) b += owner[K[0][m]] == m;
    printf("   same %ld ideas: two letters each and checking %.2f%%, one letter each and no checking %.2f%%\n", I, 100. * a / I, 100. * b / I); fflush(stdout); }
  return 0; }
