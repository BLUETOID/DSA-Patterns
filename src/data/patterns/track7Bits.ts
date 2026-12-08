import { PatternItem } from '../../types/pattern';

export const TRACK_7_PATTERNS: PatternItem[] = [
  {
    id: 'bit-xor',
    number: 31,
    track: 'bits',
    title: 'XOR Properties & Single Number',
    tagline: 'Cancel duplicate pairs in O(1) space using XOR self-inverse, commutativity, and LSB partitioning.',
    difficulty: 'Easy',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    intuition:
      'XOR obeys three algebraic laws: `a ^ a = 0` (self-cancellation), `a ^ 0 = a` (identity), and associativity/commutativity (order does not matter). Folding XOR across an array wipes every even-frequency element to zero, leaving the unique survivor. When TWO elements `a, b` are unique (Single Number III), `xorAll = a ^ b != 0`—any set bit (like `diff = xorAll & -xorAll`) splits the array into two buckets separating `a` from `b`!',
    whenToUse: [
      'Every element appears twice except one (Single Number) or except two (Single Number III).',
      'Missing Number in `[0..n]` or Find the Difference between two shuffled strings.',
      'Subarray XOR equals K (Prefix XOR + Hash Map, since `pref[R+1] ^ pref[L] == K`).',
    ],
    cppTitle: 'Single Number III (Two Unique Elements via LSB Split)',
    cppCode: `using namespace std;

class Solution {
public:
    vector<int> singleNumber(vector<int>& nums) {
        long long xorAll = 0;
        for (int x : nums) xorAll ^= x; // equals a ^ b

        // Isolate rightmost bit where a and b differ
        long long diffBit = xorAll & -xorAll;

        int a = 0, b = 0;
        for (int x : nums) {
            if (x & diffBit) a ^= x; // bucket 1 (bit is 1)
            else             b ^= x; // bucket 2 (bit is 0)
        }
        return {a, b};
    }
};`,
    pitfalls: [
      'Computing `xorAll & -xorAll` on signed 32-bit `int` invokes undefined behavior when `xorAll == INT_MIN`! Cast to `unsigned int` or `long long` first.',
      'Bitwise operator precedence in C++: `&`, `^`, `|` bind LOOSER than `==` and `!=`! Always parenthesize `(x & mask) != 0`.',
      'XOR only cancels EVEN counts (mod 2); if duplicates appear 3 times, switch to Bitwise Column Counting (mod 3).',
    ],
    problems: [
      { id: 'lc-136', number: 136, title: 'Single Number', url: 'https://leetcode.com/problems/single-number/', difficulty: 'Easy', hint: 'XOR every element into ans = 0; all duplicate pairs cancel to 0.' },
      { id: 'lc-260', number: 260, title: 'Single Number III', url: 'https://leetcode.com/problems/single-number-iii/', difficulty: 'Medium', hint: 'Compute xorAll = a ^ b, partition nums by rightmost set bit (xorAll & -xorAll), and XOR each bucket.' },
      { id: 'lc-268', number: 268, title: 'Missing Number', url: 'https://leetcode.com/problems/missing-number/', difficulty: 'Easy', hint: 'XOR all indices 0..n with all nums[i]; every present number cancels its matching index.' },
      { id: 'lc-389', number: 389, title: 'Find the Difference', url: 'https://leetcode.com/problems/find-the-difference/', difficulty: 'Easy', hint: 'XOR all characters of s and t together; the extra added character survives.' },
      { id: 'lc-1310', number: 1310, title: 'XOR Queries of a Subarray', url: 'https://leetcode.com/problems/xor-queries-of-a-subarray/', difficulty: 'Medium', hint: 'Build prefix XOR array; range XOR(L..R) = pref[R+1] ^ pref[L] in O(1).' },
    ],
    relatedPatterns: ['bit-tricks', 'bit-counting', 'prefix-sum'],
  },
  {
    id: 'bit-tricks',
    number: 32,
    track: 'bits',
    title: "Bit Tricks & Kernighan's n&(n-1)",
    tagline: 'Strip or isolate lowest set bits in O(1) for popcount, powers of two, and DP bit counting.',
    difficulty: 'Easy',
    timeComplexity: 'O(popcount(n)) or O(1)',
    spaceComplexity: 'O(1)',
    intuition:
      'Subtracting 1 from any positive integer `n` flips its rightmost `1` bit to `0` and all trailing `0`s to `1`, leaving higher bits untouched. Therefore `n & (n - 1)` strips the rightmost set bit in one CPU instruction! Repeating until `n == 0` counts set bits in `O(set bits)` (Brian Kernighan’s algorithm), while `(n & (n - 1)) == 0` tests Power of Two in O(1), and `n & -n` isolates that same lowest set bit.',
    whenToUse: [
      'Counting set bits (`Number of 1 Bits`, `Hamming Distance`, `Counting Bits` for `0..n`).',
      'Testing Power of Two (`n > 0 && (n & (n - 1)) == 0`) or Power of Four (`&& (n & 0x55555555)`).',
      'Fenwick Trees / Binary Indexed Trees (`i += i & -i` and `i -= i & -i`).',
    ],
    cppTitle: "Kernighan Popcount + Counting Bits DP",
    cppCode: `using namespace std;

class Solution {
public:
    // Count set bits in a single integer in O(number of 1-bits)
    int hammingWeight(uint32_t n) {
        int cnt = 0;
        while (n) {
            n &= (n - 1); // strip lowest set bit
            cnt++;
        }
        return cnt;
    }

    // Popcount for every integer 0..n in O(n) total using DP
    vector<int> countBits(int n) {
        vector<int> dp(n + 1, 0);
        for (int i = 1; i <= n; i++) {
            dp[i] = dp[i & (i - 1)] + 1; // or dp[i >> 1] + (i & 1)
        }
        return dp;
    }
};`,
    pitfalls: [
      'For Power of Two, forgetting `n > 0` returns `true` for `n == 0` (and `INT_MIN` overflows `n - 1` on signed `int`!).',
      'Right-shifting negative signed integers in C++ performs arithmetic sign-extension; use `uint32_t` whenever shifting bits.',
      'In C++, `__builtin_popcount(x)` and `__builtin_popcountll(x)` compile to a single hardware `POPCNT` instruction.',
    ],
    problems: [
      { id: 'lc-191', number: 191, title: 'Number of 1 Bits', url: 'https://leetcode.com/problems/number-of-1-bits/', difficulty: 'Easy', hint: 'Loop n &= (n - 1) incrementing cnt until n == 0.' },
      { id: 'lc-338', number: 338, title: 'Counting Bits', url: 'https://leetcode.com/problems/counting-bits/', difficulty: 'Easy', hint: 'O(n) DP: dp[i] = dp[i >> 1] + (i & 1) or dp[i & (i - 1)] + 1.' },
      { id: 'lc-231', number: 231, title: 'Power of Two', url: 'https://leetcode.com/problems/power-of-two/', difficulty: 'Easy', hint: 'Return n > 0 && (n & (n - 1)) == 0.' },
      { id: 'lc-190', number: 190, title: 'Reverse Bits', url: 'https://leetcode.com/problems/reverse-bits/', difficulty: 'Easy', hint: 'Loop 32 times: res = (res << 1) | (n & 1); n >>= 1.' },
      { id: 'lc-461', number: 461, title: 'Hamming Distance', url: 'https://leetcode.com/problems/hamming-distance/', difficulty: 'Easy', hint: 'XOR x ^ y to mark differing bit positions, then count its 1-bits with Kernighan’s loop.' },
    ],
    relatedPatterns: ['bit-xor', 'bit-mask-dp', 'dp-1d'],
  },
  {
    id: 'bit-mask-dp',
    number: 33,
    track: 'bits',
    title: 'Bitmask Subsets & Bitmask DP',
    tagline: 'Compress subsets of n <= 20 items into integer bitmasks to index DP tables and BFS states in O(1).',
    difficulty: 'Hard',
    timeComplexity: 'O(n * 2^n) or O(n^2 * 2^n)',
    spaceComplexity: 'O(2^n) or O(n * 2^n)',
    intuition:
      'Whenever constraints say `n <= 16..20` and state depends on WHICH subset of items/nodes has been used, represent that subset as an integer `mask` from `0` to `(1 << n) - 1`. Checking membership (`(mask >> i) & 1`), adding an item (`mask | (1 << i)`), or removing one (`mask ^ (1 << i)`) takes 1 cycle and lets you index `dp[mask]` or `dp[mask][last]` as a flat array instead of a hash map of sets.',
    whenToUse: [
      'Tight constraint signal: `n <= 15..20` (e.g., Partition to K Equal Subsets, Matchsticks to Square, Fair Distribution of Cookies).',
      'Traveling Salesman / Hamiltonian path / Shortest Path Visiting All Nodes (`BFS/DP` on `(mask, currentNode)`).',
      'Enumerating all submasks of every mask in `O(3^n)` total via `for (int sub = mask; sub; sub = (sub - 1) & mask)`.',
    ],
    cppTitle: 'Partition to K Equal Sum Subsets (1D Bitmask DP)',
    cppCode: `using namespace std;

class Solution {
public:
    bool canPartitionKSubsets(vector<int>& nums, int k) {
        int total = accumulate(nums.begin(), nums.end(), 0);
        if (total % k != 0) return false;
        int target = total / k, n = nums.size();

        // dp[mask] = current partial bucket sum mod target, or -1 if unreachable
        vector<int> dp(1 << n, -1);
        dp[0] = 0;

        for (int mask = 0; mask < (1 << n); mask++) {
            if (dp[mask] == -1) continue;
            for (int i = 0; i < n; i++) {
                if (mask & (1 << i)) continue; // item i already used
                if (dp[mask] + nums[i] <= target) {
                    int nxt = mask | (1 << i);
                    dp[nxt] = (dp[mask] + nums[i]) % target;
                }
            }
        }
        return dp[(1 << n) - 1] == 0;
    }
};`,
    pitfalls: [
      'Bit-shift overflow: `(1 << 31)` overflows signed 32-bit `int`—use `1LL << i` if `i >= 31`.',
      'Always check `n <= 20` before reaching for bitmask DP (`2^20 ≈ 10^6` fits; `2^25` will TLE/MLE).',
      'Remember `mask` iterations from `0` to `(1 << n) - 1` naturally visit every smaller subset before its supersets (`mask < (mask | (1 << i))`), so iterative bottom-up DP works directly!',
    ],
    problems: [
      { id: 'lc-698', number: 698, title: 'Partition to K Equal Sum Subsets', url: 'https://leetcode.com/problems/partition-to-k-equal-sum-subsets/', difficulty: 'Medium', hint: 'dp[mask] stores current partial bucket sum mod target; transition by adding unused item i if sum + nums[i] <= target.' },
      { id: 'lc-847', number: 847, title: 'Shortest Path Visiting All Nodes', url: 'https://leetcode.com/problems/shortest-path-visiting-all-nodes/', difficulty: 'Hard', hint: 'Multi-source BFS over state (node, visitedMask) starting from all (i, 1 << i) until mask == (1 << n) - 1.' },
      { id: 'lc-78-bit', number: 78, title: 'Subsets (Iterative Bitmask)', url: 'https://leetcode.com/problems/subsets/', difficulty: 'Medium', hint: 'Loop mask from 0 to (1 << n) - 1; include nums[i] whenever (mask >> i) & 1.' },
      { id: 'lc-1986', number: 1986, title: 'Minimum Number of Work Sessions to Finish the Tasks', url: 'https://leetcode.com/problems/minimum-number-of-work-sessions-to-finish-the-tasks/', difficulty: 'Medium', hint: 'dp[mask] = {minSessions, usedTimeInCurrentSession}; transition over every unused task i.' },
      { id: 'lc-1125', number: 1125, title: 'Smallest Sufficient Team', url: 'https://leetcode.com/problems/smallest-sufficient-team/', difficulty: 'Hard', hint: 'Map each skill to a bit 0..m-1; 0/1 bitmask DP over dp[skillMask] storing minimum team bitmask.' },
    ],
    relatedPatterns: ['backtracking', 'dp-knapsack', 'graph-bfs'],
  },
  {
    id: 'bit-counting',
    number: 34,
    track: 'bits',
    title: 'Bitwise Column Counting & Arithmetic',
    tagline: 'Solve bit positions 0..31 independently for mod-k frequencies, carry-free addition, and range AND.',
    difficulty: 'Medium',
    timeComplexity: 'O(32 * n) = O(n)',
    spaceComplexity: 'O(1)',
    intuition:
      'Many bitwise problems become trivial when you stop viewing integers as whole numbers and inspect each of the 32 bit columns independently. If every duplicate appears `k` times (e.g., 3x in Single Number II), summing bit `b` across all numbers and taking `bitSum % k` cancels every k-tuple cleanly! Similarly, bitwise addition separates sum-without-carry (`a ^ b`) from carry (`(a & b) << 1`), and Bitwise AND of `[left, right]` simply finds their common binary prefix.',
    whenToUse: [
      'Every number appears 3 (or k) times except one (Single Number II).',
      'Total Hamming Distance across all pairs (for bit b: `ones * (n - ones)`!).',
      'Sum of Two Integers without `+`/`-`, or Bitwise AND of Numbers Range `[left, right]`.',
    ],
    cppTitle: 'Single Number II (32-Bit Column Mod 3) + Carry-Free Sum',
    cppCode: `using namespace std;

class Solution {
public:
    // Every element appears 3 times except one
    int singleNumber(vector<int>& nums) {
        int ans = 0;
        for (int b = 0; b < 32; b++) {
            int bitSum = 0;
            for (int x : nums) {
                bitSum += (x >> b) & 1;
            }
            if (bitSum % 3 != 0) {
                ans |= (1U << b); // unsigned shift avoids UB at b == 31
            }
        }
        return ans;
    }

    // Add two integers without '+' or '-'
    int getSum(int a, int b) {
        while (b != 0) {
            unsigned int carry = (unsigned int)(a & b) << 1;
            a = a ^ b;
            b = (int)carry;
        }
        return a;
    }
};`,
    pitfalls: [
      'Writing `1 << 31` on signed `int` is undefined behavior in C++ (triggers UBSan on LeetCode!). Always use `1U << b`.',
      'In `getSum(a, b)`, casting `(a & b)` to `unsigned int` BEFORE `<< 1` is required in C++ when negative numbers set the sign bit.',
      'In Bitwise AND of Numbers Range `[left, right]`, never loop `i = left..right` (up to 2^31 iterations -> TLE!). Shift both right until `left == right`, or strip LSB from `right` via `while (right > left) right &= (right - 1);`.',
    ],
    problems: [
      { id: 'lc-137', number: 137, title: 'Single Number II', url: 'https://leetcode.com/problems/single-number-ii/', difficulty: 'Medium', hint: 'Count set bits at each column b = 0..31; set bit b in ans iff bitSum % 3 != 0.' },
      { id: 'lc-371', number: 371, title: 'Sum of Two Integers', url: 'https://leetcode.com/problems/sum-of-two-integers/', difficulty: 'Medium', hint: 'Repeat: carry = (unsigned)(a & b) << 1; a ^= b; b = carry; until b == 0.' },
      { id: 'lc-201', number: 201, title: 'Bitwise AND of Numbers Range', url: 'https://leetcode.com/problems/bitwise-and-of-numbers-range/', difficulty: 'Medium', hint: 'Common binary prefix of left and right: strip lowest 1-bit from right (`right &= right - 1`) while right > left.' },
      { id: 'lc-477', number: 477, title: 'Total Hamming Distance', url: 'https://leetcode.com/problems/total-hamming-distance/', difficulty: 'Medium', hint: 'Process each bit column 0..31 independently: it contributes `ones * (n - ones)` to the total.' },
    ],
    relatedPatterns: ['bit-xor', 'bit-tricks'],
  },
];
