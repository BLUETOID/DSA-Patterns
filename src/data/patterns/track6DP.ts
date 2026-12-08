import { PatternItem } from '../../types/pattern';

export const TRACK_6_PATTERNS: PatternItem[] = [
  {
    id: 'dp-1d',
    number: 24,
    track: 'dp',
    title: '1D Dynamic Programming',
    tagline: 'Solve linear optimization and counting recurrences by caching subproblem answers in dp[i].',
    difficulty: 'Medium',
    timeComplexity: 'O(n) or O(n^2)',
    spaceComplexity: 'O(n) -> O(1)',
    intuition:
      'Every 1D DP boils down to three clear sentences: (1) State — what does `dp[i]` mean? (e.g., max loot from `0..i`, or longest increasing subsequence ending at `i`); (2) Transition — how does `dp[i]` build from earlier states `dp[i-1], dp[i-2]` (or all `j < i`); and (3) Base Case — seed `dp[0]` (and `dp[1]`). When `dp[i]` only references a fixed window of predecessors, roll variables down to O(1) space.',
    whenToUse: [
      'Keywords: "maximum/minimum cost to reach end", "number of ways to climb/decode", "cannot pick adjacent".',
      'Greedy fails because a locally bigger pick blocks a better global combination (House Robber, Coin Change).',
      'Longest Increasing Subsequence (LIS), Word Break, or Decode Ways.',
    ],
    cppTitle: 'House Robber (O(1) Space Rolling 1D DP)',
    cppCode: `using namespace std;

class Solution {
public:
    int rob(vector<int>& nums) {
        int prev2 = 0; // dp[i - 2]
        int prev1 = 0; // dp[i - 1]

        for (int x : nums) {
            // Transition: max(skip current house, rob current + dp[i-2])
            int cur = max(prev1, prev2 + x);
            prev2 = prev1;
            prev1 = cur;
        }
        return prev1;
    }
};`,
    pitfalls: [
      'Vague state definitions lead to buggy transitions—always write in a comment whether `dp[i]` means "ending AT index i" or "best anywhere in prefix 0..i".',
      'For minimization DP (like Coin Change), initialize `dp` with `INF` (e.g. `amount + 1` or `1e9`), NEVER `INT_MAX` because `INT_MAX + 1` overflows to negative!',
      'Handle empty / length-1 edge cases cleanly (rolling `prev2 = 0, prev1 = 0` handles `n = 1` automatically).',
    ],
    problems: [
      { id: 'lc-70', number: 70, title: 'Climbing Stairs', url: 'https://leetcode.com/problems/climbing-stairs/', difficulty: 'Easy', hint: 'dp[i] = dp[i-1] + dp[i-2] with rolling O(1) variables.' },
      { id: 'lc-198', number: 198, title: 'House Robber', url: 'https://leetcode.com/problems/house-robber/', difficulty: 'Medium', hint: 'cur = max(prev1, prev2 + x); roll prev2 = prev1, prev1 = cur.' },
      { id: 'lc-322', number: 322, title: 'Coin Change', url: 'https://leetcode.com/problems/coin-change/', difficulty: 'Medium', hint: 'dp[a] = min(dp[a], 1 + dp[a - coin]) for every coin <= a; initialize with amount + 1.' },
      { id: 'lc-300', number: 300, title: 'Longest Increasing Subsequence', url: 'https://leetcode.com/problems/longest-increasing-subsequence/', difficulty: 'Medium', hint: 'O(n^2): dp[i] = 1 + max(dp[j]) for j < i with nums[j] < nums[i]. O(n log n): patience sorting + lower_bound.' },
      { id: 'lc-139', number: 139, title: 'Word Break', url: 'https://leetcode.com/problems/word-break/', difficulty: 'Medium', hint: 'dp[i] = true if some j < i has dp[j] == true and s.substr(j, i - j) is in dictionary.' },
    ],
    relatedPatterns: ['dp-knapsack', 'dp-2d-lcs', 'kadane-greedy'],
  },
  {
    id: 'dp-knapsack',
    number: 25,
    track: 'dp',
    title: '0/1 & Unbounded Knapsack DP',
    tagline: 'Decide take-vs-skip over items and capacity budgets, with a 1-line loop-direction flip for reuse.',
    difficulty: 'Medium',
    timeComplexity: 'O(n * W)',
    spaceComplexity: 'O(W)',
    intuition:
      'At each item `(wt, val)` and remaining capacity `w`, compare skipping (`dp[w]`) against taking (`val + dp[w - wt]`). The single most important trick in DP: compressing 2D `dp[i][w]` into 1D `dp[w]` requires iterating capacity **BACKWARDS (`W` down to `wt`) for 0/1 Knapsack** (so each item is used at most once), and **FORWARDS (`wt` up to `W`) for Unbounded Knapsack** (unlimited reuse)!',
    whenToUse: [
      'Subset sum, Partition Equal Subset Sum, or Target Sum (+/- signs).',
      'Coin Change II (number of combinations — outer loop over coins, inner loop forward over amount).',
      'Budget/weight constrained optimization: "pick items with total weight <= W maximizing value".',
    ],
    cppTitle: '0/1 Knapsack (Partition Equal Subset Sum)',
    cppCode: `using namespace std;

class Solution {
public:
    bool canPartition(vector<int>& nums) {
        int total = accumulate(nums.begin(), nums.end(), 0);
        if (total % 2 != 0) return false;
        int target = total / 2;

        vector<char> dp(target + 1, 0);
        dp[0] = 1; // sum 0 is always achievable

        for (int x : nums) {
            // Iterate BACKWARDS so each element x is used at most ONCE (0/1)
            for (int w = target; w >= x; w--) {
                dp[w] = dp[w] || dp[w - x];
            }
        }
        return dp[target];
    }
};`,
    pitfalls: [
      'Looping `w` FORWARDS in 1D 0/1 Knapsack accidentally allows using the same item multiple times (turning it into Unbounded Knapsack!).',
      'In Unbounded counting problems: `for coin -> for amount` counts **combinations** (order doesn’t matter, Coin Change II), whereas `for amount -> for coin` counts **permutations** (Combination Sum IV).',
      'Watch negative indices `w - x < 0`: bound the inner loop directly at `w >= x`.',
    ],
    problems: [
      { id: 'lc-416', number: 416, title: 'Partition Equal Subset Sum', url: 'https://leetcode.com/problems/partition-equal-subset-sum/', difficulty: 'Medium', hint: '0/1 subset sum to total / 2 iterating capacity backwards.' },
      { id: 'lc-494', number: 494, title: 'Target Sum', url: 'https://leetcode.com/problems/target-sum/', difficulty: 'Medium', hint: 'Algebra trick: P - N = target and P + N = sum -> count subsets summing to (sum + target) / 2.' },
      { id: 'lc-518', number: 518, title: 'Coin Change II', url: 'https://leetcode.com/problems/coin-change-ii/', difficulty: 'Medium', hint: 'Unbounded Knapsack: outer loop coins, inner loop amount FORWARD from coin..amount.' },
      { id: 'lc-1049', number: 1049, title: 'Last Stone Weight II', url: 'https://leetcode.com/problems/last-stone-weight-ii/', difficulty: 'Medium', hint: 'Equivalent to splitting stones into two groups with minimum difference: 0/1 knapsack closest to total / 2.' },
      { id: 'lc-474', number: 474, title: 'Ones and Zeroes', url: 'https://leetcode.com/problems/ones-and-zeroes/', difficulty: 'Medium', hint: '2-budget 0/1 knapsack: dp[z][o] iterating BOTH z and o backwards for every string.' },
    ],
    relatedPatterns: ['dp-1d', 'dp-2d-lcs', 'backtracking'],
  },
  {
    id: 'dp-2d-lcs',
    number: 26,
    track: 'dp',
    title: '2D Grid & String DP (LCS)',
    tagline: 'Align two sequences or traverse grids using a 2D state table with diagonal, top, and left transitions.',
    difficulty: 'Medium',
    timeComplexity: 'O(m * n)',
    spaceComplexity: 'O(m * n) -> O(min(m, n))',
    intuition:
      'When comparing two strings `s1[0..i-1]` and `s2[0..j-1]`, define `dp[i][j]` with an extra 0-padded row and column for empty prefixes. At `(i, j)`, either the last characters match (take the diagonal `dp[i-1][j-1] + 1`) or they differ (branch to `dp[i-1][j]` / `dp[i][j-1]`, representing delete/skip/replace). The exact same 2D geometry solves Unique Paths, Min Path Sum, and Edit Distance.',
    whenToUse: [
      'Two-string alignment: Longest Common Subsequence (LCS), Edit Distance, Distinct Subsequences, Interleaving String.',
      'Single-string interval DP: Longest Palindromic Subsequence (LCS of `s` and `reverse(s)`!).',
      'Grid path counting / cost minimization with constrained moves (right / down).',
    ],
    cppTitle: 'Longest Common Subsequence (2D Table Template)',
    cppCode: `using namespace std;

class Solution {
public:
    int longestCommonSubsequence(string s1, string s2) {
        int m = s1.size(), n = s2.size();
        // Extra row & col of 0s cleanly handles empty string prefixes
        vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));

        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                if (s1[i - 1] == s2[j - 1]) {
                    dp[i][j] = 1 + dp[i - 1][j - 1]; // diagonal match
                } else {
                    dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]); // skip one char
                }
            }
        }
        return dp[m][n];
    }
};`,
    pitfalls: [
      'Off-by-one string indexing: when `dp` is `(m + 1) x (n + 1)`, row `i` corresponds to character `s1[i - 1]`, NOT `s1[i]`!',
      'In Edit Distance, don’t forget to initialize the base row `dp[0][j] = j` and base col `dp[i][0] = i` (cost of inserting/deleting into an empty string).',
      'When space-optimizing 2D DP to 1D `dp[j]`, save `prevDiag = dp[j]` BEFORE overwriting `dp[j]` so diagonal reads stay intact.',
    ],
    problems: [
      { id: 'lc-1143', number: 1143, title: 'Longest Common Subsequence', url: 'https://leetcode.com/problems/longest-common-subsequence/', difficulty: 'Medium', hint: 'Exact 2D match->diag+1, mismatch->max(up, left) template.' },
      { id: 'lc-72', number: 72, title: 'Edit Distance', url: 'https://leetcode.com/problems/edit-distance/', difficulty: 'Medium', hint: 'If chars match: dp[i-1][j-1]; else 1 + min({dp[i-1][j], dp[i][j-1], dp[i-1][j-1]}) for delete/insert/replace.' },
      { id: 'lc-62', number: 62, title: 'Unique Paths', url: 'https://leetcode.com/problems/unique-paths/', difficulty: 'Medium', hint: 'Grid DP: dp[r][c] = dp[r-1][c] + dp[r][c-1] with first row and column seeded to 1.' },
      { id: 'lc-516', number: 516, title: 'Longest Palindromic Subsequence', url: 'https://leetcode.com/problems/longest-palindromic-subsequence/', difficulty: 'Medium', hint: 'Either compute LCS(s, reverse(s)) directly or run interval DP on dp[l][r].' },
      { id: 'lc-115', number: 115, title: 'Distinct Subsequences', url: 'https://leetcode.com/problems/distinct-subsequences/', difficulty: 'Hard', hint: 'dp[i][j] = dp[i-1][j] + (s[i-1]==t[j-1] ? dp[i-1][j-1] : 0); use unsigned long long to avoid overflow.' },
    ],
    relatedPatterns: ['dp-1d', 'dp-knapsack', 'dp-interval'],
  },
  {
    id: 'dp-lis',
    number: 27,
    track: 'dp',
    title: 'LIS & Patience Sorting DP',
    tagline: 'Track the smallest possible tail value per subsequence length to compute LIS in O(n log n).',
    difficulty: 'Medium',
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    intuition:
      'Naive LIS DP checks every earlier `j < i` in O(n^2). Instead, maintain a strictly sorted `tails[]` array where `tails[k]` holds the smallest ending value of any increasing subsequence of length `k + 1`. For each number `x`, binary search (`lower_bound`) for the first entry `>= x`: if none exists, append `x` (extending the LIS); otherwise overwrite that slot with `x` to leave more room for future elements.',
    whenToUse: [
      'Longest Increasing Subsequence, Russian Doll Envelopes (sort width asc, height desc -> LIS on height!).',
      'Minimum removals to make an array mountain-shaped (prefix LIS + suffix LIS).',
      'Counting total LIS or finding Largest Divisible Subset (stick to O(n^2) DP when counting/reconstructing).',
    ],
    cppTitle: 'O(n log n) LIS with Patience Sorting + lower_bound',
    cppCode: `using namespace std;

class Solution {
public:
    int lengthOfLIS(vector<int>& nums) {
        vector<int> tails; // tails[k] = min tail of increasing subseq of len k+1

        for (int x : nums) {
            // Use upper_bound instead of lower_bound for non-decreasing (<=)
            auto it = lower_bound(tails.begin(), tails.end(), x);
            if (it == tails.end()) {
                tails.push_back(x);
            } else {
                *it = x; // tighten tail for better future extensions
            }
        }
        return tails.size();
    }
};`,
    pitfalls: [
      '`tails[]` has the exact LENGTH of the LIS, NOT necessarily the actual LIS elements themselves! Reconstructing the sequence requires parent pointers.',
      'For strictly increasing (`<`) use `lower_bound`; for non-decreasing (`<=`) use `upper_bound`.',
      'In 2D Russian Doll Envelopes, sorting equal widths by height DESCENDING is mandatory so two equal-width envelopes cannot both enter the same LIS.',
    ],
    problems: [
      { id: 'lc-300-lis', number: 300, title: 'Longest Increasing Subsequence', url: 'https://leetcode.com/problems/longest-increasing-subsequence/', difficulty: 'Medium', hint: 'Exact lower_bound patience-sorting template on tails[].' },
      { id: 'lc-354', number: 354, title: 'Russian Doll Envelopes', url: 'https://leetcode.com/problems/russian-doll-envelopes/', difficulty: 'Hard', hint: 'Sort by width ascending, and tie-break height DESCENDING; then run O(n log n) LIS on heights.' },
      { id: 'lc-673', number: 673, title: 'Number of Longest Increasing Subsequence', url: 'https://leetcode.com/problems/number-of-longest-increasing-subsequence/', difficulty: 'Medium', hint: 'O(n^2) DP tracking both len[i] and cnt[i] for every index i.' },
      { id: 'lc-368', number: 368, title: 'Largest Divisible Subset', url: 'https://leetcode.com/problems/largest-divisible-subset/', difficulty: 'Medium', hint: 'Sort nums; O(n^2) LIS where transition requires nums[i] % nums[j] == 0, plus prev[] array to rebuild subset.' },
      { id: 'lc-1671', number: 1671, title: 'Minimum Number of Removals to Make Mountain Array', url: 'https://leetcode.com/problems/minimum-number-of-removals-to-make-mountain-array/', difficulty: 'Hard', hint: 'Compute prefix LIS from left and suffix LIS from right; maximize lis[i] + lds[i] - 1 where both > 1.' },
    ],
    relatedPatterns: ['dp-1d', 'binary-search'],
  },
  {
    id: 'dp-interval',
    number: 28,
    track: 'dp',
    title: 'Interval / Partition DP',
    tagline: 'Solve subarray range problems dp[l][r] by iterating over increasing lengths and trying every split k.',
    difficulty: 'Hard',
    timeComplexity: 'O(n^3)',
    spaceComplexity: 'O(n^2)',
    intuition:
      'When combining adjacent elements or splitting a range `[l..r]` changes how neighbors interact (Burst Balloons, Matrix Chain Multiplication, Cut a Stick), linear left-to-right DP breaks. Define `dp[l][r]` for the closed (or open) interval between `l` and `r`, iterate by increasing span length `len`, and try every partition point `k` splitting `[l..r]` into two already-solved sub-intervals.',
    whenToUse: [
      'Burst Balloons (think in reverse: pick which balloon `k` bursts LAST inside open range `(l, r)` so boundaries `l` and `r` stay fixed!).',
      'Minimum Cost to Cut a Stick, Matrix Chain Multiplication, Minimum Score Triangulation of Polygon.',
      'Palindrome Partitioning / Strange Printer / Predict the Winner (Stone Game on `[l..r]`).',
    ],
    cppTitle: 'Burst Balloons (Open-Interval Partition DP)',
    cppCode: `using namespace std;

class Solution {
public:
    int maxCoins(vector<int>& nums) {
        int n = nums.size();
        // Pad both ends with 1 so boundary balloons never go out of bounds
        vector<int> a(n + 2, 1);
        for (int i = 0; i < n; i++) a[i + 1] = nums[i];

        // dp[l][r] = max coins from bursting all balloons strictly inside (l, r)
        vector<vector<int>> dp(n + 2, vector<int>(n + 2, 0));

        for (int len = 2; len <= n + 1; len++) {
            for (int l = 0; l + len <= n + 1; l++) {
                int r = l + len;
                // Choose k as the LAST balloon burst inside (l, r)
                for (int k = l + 1; k < r; k++) {
                    dp[l][r] = max(dp[l][r],
                        dp[l][k] + dp[k][r] + a[l] * a[k] * a[r]);
                }
            }
        }
        return dp[0][n + 1];
    }
};`,
    pitfalls: [
      'Iterating `l` forward from `0..n-1` and `r` forward fails because `dp[k+1][r]` (larger `l`!) has NOT been computed yet. Always iterate outer loop by `len` ascending (or `l` descending, `r` ascending).',
      'In Burst Balloons, choosing the FIRST balloon to burst couples the left and right subproblems; choosing the LAST balloon decouples `(l, k)` and `(k, r)` completely.',
      'For minimization problems (Cut a Stick, MCM), initialize `dp[l][r] = INF` (not `0`) before taking `min(...)`.',
    ],
    problems: [
      { id: 'lc-312', number: 312, title: 'Burst Balloons', url: 'https://leetcode.com/problems/burst-balloons/', difficulty: 'Hard', hint: 'Pad with 1s; pick balloon k to burst LAST in open interval (l, r): dp[l][k] + dp[k][r] + a[l]*a[k]*a[r].' },
      { id: 'lc-1547', number: 1547, title: 'Minimum Cost to Cut a Stick', url: 'https://leetcode.com/problems/minimum-cost-to-cut-a-stick/', difficulty: 'Hard', hint: 'Add 0 and n to cuts, sort them, and run open-interval DP adding cost (cuts[r] - cuts[l]) for first cut k.' },
      { id: 'lc-1039', number: 1039, title: 'Minimum Score Triangulation of Polygon', url: 'https://leetcode.com/problems/minimum-score-triangulation-of-polygon/', difficulty: 'Medium', hint: 'Pick middle vertex k between i and j forming triangle (i, k, j): dp[i][k] + dp[k][j] + v[i]*v[k]*v[j].' },
      { id: 'lc-877', number: 877, title: 'Stone Game / Predict the Winner (LC 486)', url: 'https://leetcode.com/problems/predict-the-winner/', difficulty: 'Medium', hint: 'dp[l][r] = max(nums[l] - dp[l+1][r], nums[r] - dp[l][r-1]) tracks score difference for current player.' },
    ],
    relatedPatterns: ['dp-2d-lcs', 'dp-1d'],
  },
  {
    id: 'dp-state-machine',
    number: 29,
    track: 'dp',
    title: 'State-Machine DP (Stocks)',
    tagline: 'Model constrained action sequences as transitions between a small finite set of daily states.',
    difficulty: 'Medium',
    timeComplexity: 'O(n) or O(n * k)',
    spaceComplexity: 'O(1) or O(k)',
    intuition:
      'Instead of enumerating buy/sell pairs, draw the finite state machine of valid positions at the end of day `i`—for example `HOLD` (owning a share), `SOLD` (just sold today, entering cooldown), and `REST` (cash in hand, free to buy). Each day updates every state from yesterday’s states in O(1), collapsing complex cooldown/fee/k-transaction constraints into 3–5 clean lines.',
    whenToUse: [
      'Entire Best Time to Buy and Sell Stock family (Cooldown, Transaction Fee, At Most 2 or K Transactions).',
      'Problems with discrete modes/cooldowns (Student Attendance Record II, Paint House, Knight Dialer).',
      'Any linear sequence DP where legal actions at step `i` depend only on a tiny mode from step `i-1`.',
    ],
    cppTitle: 'Buy & Sell Stock with Cooldown (3-State O(1) DP)',
    cppCode: `using namespace std;

class Solution {
public:
    int maxProfit(vector<int>& prices) {
        int hold = INT_MIN / 2; // max profit holding a stock
        int sold = INT_MIN / 2; // max profit having JUST sold today
        int rest = 0;           // max profit with no stock & ready to buy

        for (int p : prices) {
            int prevHold = hold;
            int prevSold = sold;
            int prevRest = rest;

            hold = max(prevHold, prevRest - p); // keep holding or buy today
            sold = prevHold + p;                // sell held stock today
            rest = max(prevRest, prevSold);     // stay resting or finish cooldown
        }
        return max(sold, rest);
    }
};`,
    pitfalls: [
      'Overwriting `hold` in-place BEFORE computing `sold = hold + p` allows buying and selling on the same day—save previous day values first (`prevHold`, `prevSold`, `prevRest`).',
      'Initializing impossible states (`hold`, `sold`) to `INT_MIN` overflows on `INT_MIN - p`! Always use `INT_MIN / 2` (or `-1e9`).',
      'In At Most K Transactions (`LC 188`), if `k >= n / 2` you can take every positive price delta greedily in O(n) without allocating an O(k) table.',
    ],
    problems: [
      { id: 'lc-309', number: 309, title: 'Best Time to Buy and Sell Stock with Cooldown', url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock-with-cooldown/', difficulty: 'Medium', hint: 'Exact 3-state machine: hold, sold, rest updated from yesterday’s values.' },
      { id: 'lc-714', number: 714, title: 'Best Time to Buy and Sell Stock with Transaction Fee', url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock-with-transaction-fee/', difficulty: 'Medium', hint: '2 states: hold = max(hold, cash - p), cash = max(cash, hold + p - fee).' },
      { id: 'lc-123', number: 123, title: 'Best Time to Buy and Sell Stock III', url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock-iii/', difficulty: 'Hard', hint: '4 scalars: buy1, sell1, buy2, sell2 updated in one O(n) pass.' },
      { id: 'lc-188', number: 188, title: 'Best Time to Buy and Sell Stock IV', url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock-iv/', difficulty: 'Hard', hint: 'Generalize LC 123 to vectors buy[k+1] and sell[k+1] for t = 1..k.' },
    ],
    relatedPatterns: ['dp-1d', 'kadane-greedy'],
  },
  {
    id: 'dp-tree',
    number: 30,
    track: 'dp',
    title: 'Tree & DAG DP',
    tagline: 'Compute subtree state tuples in postorder DFS so each node combines children in O(1) without recomputation.',
    difficulty: 'Medium',
    timeComplexity: 'O(n) or O(V + E)',
    spaceComplexity: 'O(h) or O(V)',
    intuition:
      'Trees have no cycles, so postorder DFS automatically visits every subtree before its parent! By returning a small state struct/pair (e.g., `{take, skip}` for House Robber III, or `{covered, hasCamera, needsCover}` for Binary Tree Cameras), each node solves its optimal subtree values in a single O(n) pass with zero hash-map memoization overhead. On general DAGs (like Longest Increasing Path in a Matrix), standard DFS + memo table gives O(V + E).',
    whenToUse: [
      'House Robber III (cannot rob adjacent parent & child), Binary Tree Cameras, Distribute Coins.',
      'Rerooting DP (Sum of Distances in Tree: pass 1 computes subtree sizes & root answer; pass 2 shifts root to every child in O(1)!).',
      'Longest Increasing Path in a Matrix (implicit DAG directed from smaller cell -> larger neighbor).',
    ],
    cppTitle: 'House Robber III (Postorder {take, skip} Tree DP)',
    cppCode: `using namespace std;

class Solution {
    // Returns {maxLootIfRobbingNode, maxLootIfSkippingNode}
    pair<int, int> dfs(TreeNode* node) {
        if (!node) return {0, 0};

        auto [lTake, lSkip] = dfs(node->left);
        auto [rTake, rSkip] = dfs(node->right);

        int take = node->val + lSkip + rSkip;
        int skip = max(lTake, lSkip) + max(rTake, rSkip);
        return {take, skip};
    }

public:
    int rob(TreeNode* root) {
        auto [take, skip] = dfs(root);
        return max(take, skip);
    }
};`,
    pitfalls: [
      'Naive recursion calling `rob(root->left->left)` directly recomputes overlapping subtrees exponentially unless you memoize OR return `{take, skip}` together.',
      'Forgetting that skipping `node` does NOT force you to rob its children—each child independently chooses `max(childTake, childSkip)`.',
      'In Rerooting DP on undirected trees, always pass `parent` into DFS so edges don’t bounce back upward.',
    ],
    problems: [
      { id: 'lc-337', number: 337, title: 'House Robber III', url: 'https://leetcode.com/problems/house-robber-iii/', difficulty: 'Medium', hint: 'Postorder DFS returning {take, skip}: take = val + lSkip + rSkip; skip = max(L) + max(R).' },
      { id: 'lc-968', number: 968, title: 'Binary Tree Cameras', url: 'https://leetcode.com/problems/binary-tree-cameras/', difficulty: 'Hard', hint: '3 postorder states: 0 = needs camera, 1 = has camera, 2 = covered; place camera greedily when any child returns 0.' },
      { id: 'lc-834', number: 834, title: 'Sum of Distances in Tree', url: 'https://leetcode.com/problems/sum-of-distances-in-tree/', difficulty: 'Hard', hint: '2-pass rerooting DP: ans[child] = ans[parent] - sz[child] + (n - sz[child]).' },
      { id: 'lc-329', number: 329, title: 'Longest Increasing Path in a Matrix', url: 'https://leetcode.com/problems/longest-increasing-path-in-a-matrix/', difficulty: 'Hard', hint: 'Strictly increasing neighbors form a DAG—run DFS + memo[r][c] in O(m * n).' },
    ],
    relatedPatterns: ['tree-dfs', 'dp-1d', 'topological-sort'],
  },
];
