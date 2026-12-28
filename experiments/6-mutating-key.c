// Fast tests of the mutating key (same rule as docs/mutate.js). Reads the like-table on stdin.
// mode count N MOVE LEN PART PARTS : distinct 26-letter keys after LEN letters, trying every message
// mode small N MOVE STEPS          : short alphabet, every key and every message, followed exactly
// mode unwind LEN TRIALS SEED      : 26 letters. Take a key, ask "would that have happened?" back to the start,
//                                    and count EVERY message that explains it. Meets the start-side search in the middle.
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <time.h>
typedef uint8_t u8; typedef uint64_t u64;
static int N, MV, MID; static u8 like[26][26];
static void down(const u8 *k, int x, u8 *o) { int at = 0; while (k[at] != x) at++; o[MID] = x;
  for (int s = 0; s < 2; s++) { int dir = s ? 1 : -1, len = s ? N - 1 - MID : MID, near = len < MV ? len : MV, p = 1; u8 aw[26]; int na = 0;
    for (int d = near + 1; d <= len; d++) { u8 g = k[((at + dir * d) % N + N) % N]; if (like[x][g]) o[MID + dir * p++] = g; else aw[na++] = g; }
    for (int i = 0; i < na; i++) o[MID + dir * p++] = aw[i];
    for (int d = 1; d <= near; d++) o[MID + dir * p++] = k[((at + dir * d) % N + N) % N]; } }
static u64 Z[26][26];
static void seedz(void) { u64 s = 88172645463325252ULL; for (int i = 0; i < 26; i++) for (int j = 0; j < 26; j++) { s ^= s << 13; s ^= s >> 7; s ^= s << 17; Z[i][j] = s * 0x9E3779B97F4A7C15ULL; } }
static u64 hk(const u8 *k) { u64 h = 0; for (int i = 0; i < N; i++) h ^= Z[i][k[i]]; return h; }
// a ring's identity does not depend on where it starts: read it from letter 0
static u64 hring(const u8 *k) { int a = 0; while (k[a]) a++; u64 h = 0; for (int i = 0; i < N; i++) { int j = a + i; if (j >= N) j -= N; h ^= Z[i][k[j]]; } return h; }
static int cmp(const void *a, const void *b) { u64 x = *(u64 *)a, y = *(u64 *)b; return x < y ? -1 : x > y; }
static u64 *H; static size_t nH; static int PART, PARTS;
static void walk(const u8 *k, int left) { if (!left) { u64 h = hk(k); if ((int)(h % PARTS) == PART) H[nH++] = h; return; } u8 o[26]; for (int x = 0; x < N; x++) { down(k, x, o); walk(o, left - 1); } }
// ---- unwind ----
static u64 *TK; static uint32_t *TV; static u64 TM; static int FL; // table: ring -> message number (first FL letters)
static void put(u64 h, uint32_t v) { u64 i = h & TM; while (TV[i]) i = (i + 1) & TM; TK[i] = h; TV[i] = v + 1; }
static void fwd(const u8 *k, int left, uint32_t id) { if (!left) { put(hring(k), id); return; } u8 o[26]; for (int x = 0; x < N; x++) { down(k, x, o); fwd(o, left - 1, id * 26 + x); } }
static int msg[32], LEN; static long found, looks, right_; static int truth[32];
static void hit(uint32_t v) { int m[32]; for (int i = FL - 1; i >= 0; i--) { m[i] = v % 26; v /= 26; } int same = 1; for (int i = 0; i < LEN; i++) { int c = i < FL ? m[i] : msg[i]; if (c != truth[i]) same = 0; } found++; right_ += same; }
static int possible(const u8 *k) { int x = k[MID]; for (int s = 0; s < 2; s++) { int dir = s ? 1 : -1, len = s ? N - 1 - MID : MID; for (int d = 2; d <= len - MV; d++) if (like[x][k[MID + dir * d]] && !like[x][k[MID + dir * (d - 1)]]) return 0; } return 1; }
static void back(const u8 *k, int pos);
static void ringdone(const u8 *r, int pos) { // r[0] is the letter that came down as letter number pos
  if (pos == FL) { looks++; u64 h = hring(r), i = h & TM; while (TV[i]) { if (TK[i] == h) hit(TV[i] - 1); i = (i + 1) & TM; } return; }
  u8 c[26]; for (int a = 0; a < N; a++) { int x = r[a], ok = 1; // who was in the middle before? try all 26
    for (int s = 0; s < 2 && ok; s++) { int dir = s ? 1 : -1, len = s ? N - 1 - MID : MID, seen = 0; for (int d = 1; d <= len - MV; d++) { int j = a + dir * d; if (j >= N) j -= N; if (j < 0) j += N; if (like[x][r[j]]) { if (seen) { ok = 0; break; } } else seen = 1; } }
    if (!ok) continue; for (int i = 0; i < N; i++) c[i] = r[((a + i - MID) % N + N) % N]; msg[pos - 1] = x; back(c, pos - 1); } }
static void back(const u8 *k, int pos) { // k was made by letter number pos (0-based) in its middle; list every ring before it
  int len[2] = { MID, N - 1 - MID }, m[2] = { MID - MV, N - 1 - MID - MV }, nl[2]; u8 r[26]; r[0] = k[MID];
  for (int s = 0; s < 2; s++) { int dir = s ? 1 : -1; nl[s] = 0; for (int d = 1; d <= m[s]; d++) nl[s] += like[r[0]][k[MID + dir * d]]; for (int d = 1; d <= MV; d++) { u8 g = k[MID + dir * (m[s] + d)]; r[s ? d : N - d] = g; } }
  for (int A = 0; A < 1 << m[0]; A++) if (__builtin_popcount(A) == nl[0]) { int l = 1, u = nl[0] + 1; for (int d = 0; d < m[0]; d++) r[N - (MV + 1 + d)] = k[MID - (A >> d & 1 ? l++ : u++)];
    for (int B = 0; B < 1 << m[1]; B++) if (__builtin_popcount(B) == nl[1]) { l = 1; u = nl[1] + 1; for (int d = 0; d < m[1]; d++) r[MV + 1 + d] = k[MID + (B >> d & 1 ? l++ : u++)]; ringdone(r, pos); } } }
int main(int c, char **v) { const char *mode = v[1]; N = 26; MV = 5; if (strcmp(mode, "unwind")) { N = atoi(v[2]); MV = atoi(v[3]); } MID = N / 2; for (int i = 0; i < N; i++) for (int j = 0; j < N; j++) { int t; if (scanf("%d", &t) != 1) return 1; like[i][j] = t; } seedz(); u8 st[26]; for (int i = 0; i < N; i++) st[i] = i;
  if (!strcmp(mode, "count")) { int L = atoi(v[4]); PART = atoi(v[5]); PARTS = atoi(v[6]); double tot = 1; for (int i = 0; i < L; i++) tot *= N; H = malloc(8 * (size_t)(tot / PARTS * 1.05 + 1000)); walk(st, L); qsort(H, nH, 8, cmp); size_t u = nH > 0; for (size_t i = 1; i < nH; i++) u += H[i] != H[i - 1]; printf("%zu %zu\n", nH, u); }
  if (!strcmp(mode, "small")) { int S = atoi(v[4]); long F = 1; for (int i = 2; i <= N; i++) F *= i; float *a = calloc(F, 4), *b = calloc(F, 4); int *to = malloc(4 * F * N); // rank/unrank every key
    for (long r = 0; r < F; r++) { u8 k[26], o[26], pool[26]; long q = r; int d[26]; for (int i = 1; i <= N; i++) { d[N - i] = q % i; q /= i; } for (int i = 0; i < N; i++) pool[i] = i; for (int i = 0; i < N; i++) { k[i] = pool[d[i]]; memmove(pool + d[i], pool + d[i] + 1, N - d[i] - 1); }
      for (int x = 0; x < N; x++) { down(k, x, o); long z = 0; for (int i = 0; i < N; i++) { int less = 0; for (int j = i + 1; j < N; j++) less += o[j] < o[i]; z = z * (N - i) + less; } to[r * N + x] = z; } }
    a[0] = 1; double tot = 1; printf("keys %ld\n", F); for (int s = 1; s <= S; s++) { tot *= N; memset(b, 0, 4 * F); for (long r = 0; r < F; r++) if (a[r]) for (int x = 0; x < N; x++) b[to[r * N + x]] += a[r]; long used = 0, one = 0; for (long r = 0; r < F; r++) { used += b[r] > 0; one += b[r] == 1; } printf("%d messages %.0f keys %ld unwindable %.4f\n", s, tot, used, one / tot); float *t = a; a = b; b = t; } }
  if (!strcmp(mode, "unwind")) { LEN = atoi(v[2]); int T = atoi(v[3]); srand(atoi(v[4])); FL = atoi(v[5]); u64 sz = 1; double need = 1; for (int i = 0; i < FL; i++) need *= 26; while (sz < need * 1.6) sz *= 2; TM = sz - 1; TK = malloc(8 * sz); TV = calloc(sz, 4); fwd(st, FL, 0);
    for (int t = 0; t < T; t++) { u8 k[26], o[26]; memcpy(k, st, 26); for (int i = 0; i < LEN; i++) { truth[i] = rand() / 7 % 26; down(k, truth[i], o); memcpy(k, o, 26); } found = looks = right_ = 0; msg[LEN - 1] = k[MID]; clock_t c0 = clock(); back(k, LEN - 1 ); printf("len %d explanations %ld truth-found %ld pasts-checked %ld  %.1fs\n", LEN, found, right_, looks, (double)(clock() - c0) / CLOCKS_PER_SEC); fflush(stdout); } }
  return 0; }
