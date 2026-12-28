// If the last five letters unwind to a real word, are we on the right track?
// For random messages of 5-letter words, counts how many DIFFERENT real words could have been the last one:
// all five letters undone, each passing "would that have happened?". Every past is searched; nothing is skipped.
// Words that share an ending share the work (a tree of endings).
// With MARKERS=1 the message is word A word B word ..., and the letter just before the last word must be the right marker.
// usage: lastword LIKE_TABLE WORD_LIST WORDS_IN_MESSAGE SECONDS SEED [MARKERS]
#define main mk_main
#include "6-mutating-key.c"
#undef main
static int W; static char (*w)[8];
static int kid[60000][26], wordAt[60000], under[60000], left_[60000], up[60000], nNode = 1, canEnd[26]; static u8 isLast[20000]; 
// could letter r[a] have just come down, leaving this ring? likes then unlikes on each side, from the middle out
static inline int fits(const u8 *d, int a) { const u8 *q = d + 26 + a, *L = like[*q]; int seen = 0; for (int i = 6; i <= 12; i++) { int l = L[q[i - 5]]; if (l && seen) return 0; seen |= !l; } seen = 0; for (int i = 6; i <= 13; i++) { int l = L[q[5 - i]]; if (l && seen) return 0; seen |= !l; } return 1; }
static int sub8[9][70], n8[9], sub7[8][35], n7[8]; // which seats the "likes" could have filled
static void undo(const u8 *k, int node, int depth) { int m[2] = { MID - MV, N - 1 - MID - MV }, nl[2]; u8 r[78], pos[26], want[26]; int nw = 0; r[0] = k[MID]; pos[r[0]] = 0;
  for (int g = 0; g < 26; g++) if ((depth < 5 ? kid[node][g] && left_[kid[node][g]] : canEnd[g])) want[nw++] = g;
#define PUT(i, g) do { u8 g_ = (g); int i_ = (i); r[i_] = r[i_ + 26] = r[i_ + 52] = g_; pos[g_] = i_; } while (0)
  PUT(0, k[MID]); for (int s = 0; s < 2; s++) { int dir = s ? 1 : -1; nl[s] = 0; for (int d = 1; d <= m[s]; d++) nl[s] += like[r[0]][k[MID + dir * d]]; for (int d = 1; d <= MV; d++) PUT(s ? d : N - d, k[MID + dir * (m[s] + d)]); }
  for (int ia = 0; ia < n8[nl[0]]; ia++) { int A = sub8[nl[0]][ia], l = 1, u = nl[0] + 1; for (int d = 0; d < m[0]; d++) PUT(N - (MV + 1 + d), k[MID - (A >> d & 1 ? l++ : u++)]);
    for (int iq = 0; iq < n7[nl[1]]; iq++) { int Q = sub7[nl[1]][iq]; l = 1; u = nl[1] + 1; for (int d = 0; d < m[1]; d++) PUT(MV + 1 + d, k[MID + (Q >> d & 1 ? l++ : u++)]);
      for (int i = 0; i < nw; i++) { int g = want[i], a = pos[g]; if (!fits(r, a)) continue;
        if (depth == 5) { isLast[wordAt[node]] = 1; for (int n = node; n; n = up[n]) left_[n]--; left_[0]--; return; }
        int ch = kid[node][g]; if (!left_[ch]) continue; undo(r + 26 + a - MID, ch, depth + 1); if (!left_[node]) return; } } } }
int main(int c, char **v) { N = 26; MV = 5; MID = 13; int L = atoi(v[3]), MK_ = c > 6 && atoi(v[6]); double T = atof(v[4]); srand(atoi(v[5])); FILE *f = fopen(v[1], "r"); for (int i = 0; i < 26; i++) for (int j = 0; j < 26; j++) { int t; if (fscanf(f, "%d", &t) != 1) return 1; like[i][j] = t; } fclose(f); f = fopen(v[2], "r"); w = calloc(20000, 8); while (fscanf(f, "%7s", w[W]) == 1) W++; seedz();
  for (int i = 0; i < W; i++) { int n = 0; canEnd[w[i][4] - 'a'] = 1; under[0]++; for (int d = 4; d >= 0; d--) { int x = w[i][d] - 'a'; if (!kid[n][x]) { up[nNode] = n; kid[n][x] = nNode++; } n = kid[n][x]; under[n]++; } wordAt[n] = i; }
  for (int q = 0; q < 256; q++) { int b = __builtin_popcount(q); sub8[b][n8[b]++] = q; if (q < 128) sub7[b][n7[b]++] = q; }
  { u8 k[26], o[26], r[78]; for (int i = 0; i < 26; i++) k[i] = i; for (int i = 0; i < 300000; i++) { if (i % 3) { down(k, rand() / 7 % 26, o); memcpy(k, o, 26); } else { int a = rand() / 7 % 26, b = rand() / 7 % 26; u8 t = k[a]; k[a] = k[b]; k[b] = t; } for (int z = 0; z < 3; z++) memcpy(r + 26 * z, k, 26); if (fits(r, MID) != !!possible(k)) { puts("the quick test differs"); return 1; } } }
  if (MK_) for (int i = 0; i < 26; i++) canEnd[i] = i == L - 2; double sum = 0, endSum = 0; int M = 0, only = 0, missed = 0, lo = 1 << 30, hi = 0; clock_t t0 = clock(); while ((double)(clock() - t0) / CLOCKS_PER_SEC < T) { u8 k[26], o[26]; int t = 0; for (int i = 0; i < 26; i++) k[i] = i; for (int i = 0; i < L; i++) { if (i && MK_) { down(k, i - 1, o); memcpy(k, o, 26); } t = (rand() / 7) % W; for (int d = 0; d < 5; d++) { down(k, w[t][d] - 'a', o); memcpy(k, o, 26); } }
    memcpy(left_, under, sizeof left_); memset(isLast, 0, sizeof isLast); int top = kid[0][k[MID]], e = under[top]; undo(k, top, 1);
    int n = 0; char eg[90] = ""; for (int i = 0; i < W; i++) if (isLast[i]) { n++; if (i != t && strlen(eg) < 60) { strcat(eg, " "); strcat(eg, w[i]); } } M++; sum += n; endSum += e; only += n == 1; missed += !isLast[t]; if (n < lo) lo = n; if (n > hi) hi = n; printf("  true last word %s, %d other real words fit too:%s\n", w[t], n - isLast[t], eg); fflush(stdout); }
  printf("markers %d, %d words: %d messages | words ending in the middle letter, average %.0f | words passing all five letters, average %.1f (min %d, max %d) | only the true one %d times | true one missed %d\n", MK_, L, M, endSum / M, sum / M, lo, hi, only, missed); return 0; }
