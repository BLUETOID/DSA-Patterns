import { PatternItem } from '../../types/pattern';

export const TRACK_1_PATTERNS: PatternItem[] = [
  {
    id: 'two-pointers',
    number: 1,
    track: 'linear',
    title: 'Two Pointers (Converging)',
    tagline: 'Shrink a sorted or symmetric search space from both ends in a single linear pass.',
    difficulty: 'Easy',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    intuition:
      'Instead of testing all O(n^2) pairs with nested loops, place pointer L at the start and R at the end. When monotonicity holds (e.g., sorted array), comparing the current pair tells you with 100% certainty which pointer can never participate in a better answer—eliminating an entire row or column of pairs in O(1).',
    whenToUse: [
      'Input array or string is sorted (or you can sort it in O(n log n) without breaking indices).',
      'Looking for pairs/triplets matching a target sum (2Sum II, 3Sum, 4Sum).',
      'Palindrome verification, container water area, or in-place partitioning/deduplication.',
    ],
    cppTitle: 'Two Sum II — Converging Pointers Template',
    cppCode: `using namespace std;

class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        int l = 0, r = (int)nums.size() - 1;

        while (l < r) {
            int sum = nums[l] + nums[r];
            if (sum == target) {
                return {l + 1, r + 1}; // found exact match
            } else if (sum < target) {
                l++; // need a larger sum
            } else {
                r--; // need a smaller sum
            }
        }
        return {};
    }
};`,
    pitfalls: [
      'Using `while (l <= r)` when pairs must use two distinct indices—use `l < r` unless a single center element needs processing.',
      'Forgetting to skip duplicate values after finding a match in 3Sum / 4Sum (`while (l < r && nums[l] == nums[l-1]) l++;`).',
      'Integer overflow on `nums[l] + nums[r]` when values approach `INT_MAX`—cast to `long long` if constraints allow 10^9+.',
    ],
    problems: [
      { id: 'lc-167', number: 167, title: 'Two Sum II - Input Array Is Sorted', url: 'https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/', difficulty: 'Medium', hint: 'Classic converging L/R pointers: sum < target moves L++, sum > target moves R--.' },
      { id: 'lc-125', number: 125, title: 'Valid Palindrome', url: 'https://leetcode.com/problems/valid-palindrome/', difficulty: 'Easy', hint: 'Skip non-alphanumeric chars with inner while loops before comparing tolower(s[l]) vs tolower(s[r]).' },
      { id: 'lc-15', number: 15, title: '3Sum', url: 'https://leetcode.com/problems/3sum/', difficulty: 'Medium', hint: 'Sort array, fix i, then run converging Two Pointers on [i+1..n-1] while skipping duplicates.' },
      { id: 'lc-11', number: 11, title: 'Container With Most Water', url: 'https://leetcode.com/problems/container-with-most-water/', difficulty: 'Medium', hint: 'Always move the pointer pointing to the shorter vertical line—moving the taller one can never increase area.' },
      { id: 'lc-42', number: 42, title: 'Trapping Rain Water', url: 'https://leetcode.com/problems/trapping-rain-water/', difficulty: 'Hard', hint: 'Track leftMax and rightMax; whichever side has the smaller max determines the trapped water at that pointer.' },
    ],
    relatedPatterns: ['sliding-window', 'fast-slow-pointers', 'binary-search'],
  },
  {
    id: 'fast-slow-pointers',
    number: 2,
    track: 'linear',
    title: 'Fast & Slow Pointers',
    tagline: 'Detect cycles, find midpoints, and locate cycle entries in O(1) space using Floyd’s tortoise & hare.',
    difficulty: 'Easy',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    intuition:
      'Advance `slow` by 1 step and `fast` by 2 steps per iteration. In a linear list, when `fast` reaches the end, `slow` sits right at the midpoint. In a cyclic list, `fast` laps `slow` inside the loop, closing the gap by 1 node per step until they collide—without storing a visited hash set.',
    whenToUse: [
      'Detecting a cycle or finding where a cycle begins in a linked list or implicit functional graph (Happy Number, Duplicate Number).',
      'Finding the middle node of a linked list in a single pass (e.g., before splitting for merge sort or palindrome check).',
      'Finding the k-th node from the end using a fixed k-step lead gap.',
    ],
    cppTitle: 'Floyd’s Cycle Entry & Detection Template',
    cppCode: `using namespace std;

class Solution {
public:
    ListNode* detectCycle(ListNode* head) {
        ListNode* slow = head;
        ListNode* fast = head;

        // Phase 1: check whether fast laps slow
        while (fast && fast->next) {
            slow = slow->next;
            fast = fast->next->next;
            if (slow == fast) {
                // Phase 2: distance from head to entry == distance from meeting point
                slow = head;
                while (slow != fast) {
                    slow = slow->next;
                    fast = fast->next;
                }
                return slow;
            }
        }
        return nullptr; // no cycle
    }
};`,
    pitfalls: [
      'Always check BOTH `fast && fast->next` in the loop guard—checking only `fast` crashes on `fast->next->next`.',
      'For even-length midpoint splits (like merge sort), initialize `fast = head->next` if you need `slow` to stop at the left-middle node.',
      'In Phase 2 (finding cycle start), both pointers MUST move at speed +1, not +2.',
    ],
    problems: [
      { id: 'lc-141', number: 141, title: 'Linked List Cycle', url: 'https://leetcode.com/problems/linked-list-cycle/', difficulty: 'Easy', hint: 'Return true as soon as slow == fast inside the while (fast && fast->next) loop.' },
      { id: 'lc-142', number: 142, title: 'Linked List Cycle II', url: 'https://leetcode.com/problems/linked-list-cycle-ii/', difficulty: 'Medium', hint: 'After collision, reset one pointer to head and advance both +1 until they meet at the cycle entrance.' },
      { id: 'lc-876', number: 876, title: 'Middle of the Linked List', url: 'https://leetcode.com/problems/middle-of-the-linked-list/', difficulty: 'Easy', hint: 'When fast reaches nullptr or the tail, slow is sitting at the middle node.' },
      { id: 'lc-202', number: 202, title: 'Happy Number', url: 'https://leetcode.com/problems/happy-number/', difficulty: 'Easy', hint: 'Treat next(n) = sum of squared digits as a linked list pointer; cycle hits 1 if happy.' },
      { id: 'lc-287', number: 287, title: 'Find the Duplicate Number', url: 'https://leetcode.com/problems/find-the-duplicate-number/', difficulty: 'Medium', hint: 'Treat array index -> nums[index] as a functional graph; the duplicate value is the cycle entrance.' },
    ],
    relatedPatterns: ['two-pointers', 'linked-list-reversal'],
  },
  {
    id: 'sliding-window',
    number: 3,
    track: 'linear',
    title: 'Sliding Window (Fixed & Variable)',
    tagline: 'Maintain a dynamic contiguous range [L..R] by incrementally updating state as boundaries slide.',
    difficulty: 'Medium',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1) or O(k)',
    intuition:
      'Whenever you care about a contiguous subarray or substring, recomputing from scratch for each start index wastes O(n) work. Instead, expand `R` to incorporate one new element into your window state (sum, frequency map, distinct count), and shrink `L` only while the window violates (or satisfies) your target condition. Each index moves at most once.',
    whenToUse: [
      'Keywords: "contiguous subarray", "longest/shortest substring", "at most K distinct", "window of size K".',
      'Monotonic property holds: expanding R pushes the metric one way (e.g., positive array sums increase) and shrinking L reverses it.',
      'Anagram / permutation substring matching using a fixed-size frequency array `int cnt[26]`.',
    ],
    cppTitle: 'Variable-Size Sliding Window Template',
    cppCode: `using namespace std;

class Solution {
public:
    int minSubArrayLen(int target, vector<int>& nums) {
        int l = 0, sum = 0;
        int best = INT_MAX;

        for (int r = 0; r < (int)nums.size(); r++) {
            sum += nums[r]; // expand window with nums[r]

            // shrink from left while window satisfies condition
            while (sum >= target) {
                best = min(best, r - l + 1);
                sum -= nums[l];
                l++;
            }
        }
        return best == INT_MAX ? 0 : best;
    }
};`,
    pitfalls: [
      'Sliding window for sum targets BREAKS if the array contains negative numbers (shrinking L can increase the sum!). Use Prefix Sum + HashMap instead.',
      'Confusing "longest valid window" (shrink `while (invalid)`, update answer AFTER while) with "shortest valid window" (shrink `while (valid)`, update answer INSIDE while).',
      'Off-by-one window length: the count of elements in `[l..r]` is always `r - l + 1`.',
    ],
    problems: [
      { id: 'lc-209', number: 209, title: 'Minimum Size Subarray Sum', url: 'https://leetcode.com/problems/minimum-size-subarray-sum/', difficulty: 'Medium', hint: 'Expand R adding to sum; while sum >= target, record r - l + 1 and shrink L.' },
      { id: 'lc-3', number: 3, title: 'Longest Substring Without Repeating Characters', url: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/', difficulty: 'Medium', hint: 'Track char counts (or last seen index); shrink L whenever freq[s[r]] > 1.' },
      { id: 'lc-424', number: 424, title: 'Longest Repeating Character Replacement', url: 'https://leetcode.com/problems/longest-repeating-character-replacement/', difficulty: 'Medium', hint: 'Window is valid while (r - l + 1) - maxFreq <= k.' },
      { id: 'lc-567', number: 567, title: 'Permutation in String', url: 'https://leetcode.com/problems/permutation-in-string/', difficulty: 'Medium', hint: 'Fixed sliding window of size s1.size() comparing two int[26] frequency arrays.' },
      { id: 'lc-76', number: 76, title: 'Minimum Window Substring', url: 'https://leetcode.com/problems/minimum-window-substring/', difficulty: 'Hard', hint: 'Track `have == need` distinct chars satisfied; shrink L while all required characters are covered.' },
    ],
    relatedPatterns: ['two-pointers', 'prefix-sum', 'monotonic-deque'],
  },
  {
    id: 'prefix-sum',
    number: 4,
    track: 'linear',
    title: 'Prefix Sum & Hash Map',
    tagline: 'Precompute cumulative sums to answer range queries in O(1) and count arbitrary-sign subarrays in O(n).',
    difficulty: 'Easy',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    intuition:
      'Store `pref[i + 1] = nums[0] + ... + nums[i]` with `pref[0] = 0`. Any range sum `nums[L..R]` collapses to a single subtraction `pref[R + 1] - pref[L]`. Pairing running prefix sums with an `unordered_map` turns "count subarrays summing to K" (even with negative numbers!) into a 1-pass lookup for `curSum - k`.',
    whenToUse: [
      'Multiple immutable range sum queries `[L, R]` (1D or 2D matrix sub-rectangles).',
      'Subarray sum equals K, divisible by K, or balanced 0/1 count—especially when negative numbers rule out Sliding Window.',
      'Range increment updates offline (Difference Array: `diff[L] += v; diff[R+1] -= v;`).',
    ],
    cppTitle: 'Subarray Sum Equals K (Prefix + HashMap)',
    cppCode: `using namespace std;

class Solution {
public:
    int subarraySum(vector<int>& nums, int k) {
        unordered_map<int, int> seen;
        seen[0] = 1; // empty prefix handles subarrays starting at index 0

        int pref = 0, ans = 0;
        for (int x : nums) {
            pref += x;
            // If pref - k appeared before, the range between them sums to k
            if (seen.count(pref - k)) {
                ans += seen[pref - k];
            }
            seen[pref]++;
        }
        return ans;
    }
};`,
    pitfalls: [
      'Forgetting to seed `seen[0] = 1` (or `pref[0] = 0`), which misses every valid subarray starting at index 0.',
      'Updating `seen[pref]++` BEFORE checking `seen[pref - k]`—this falsely counts empty subarrays when `k == 0`.',
      'Negative modulo in C++ (`pref % k` can be negative): normalize using `((pref % k) + k) % k`.',
    ],
    problems: [
      { id: 'lc-303', number: 303, title: 'Range Sum Query - Immutable', url: 'https://leetcode.com/problems/range-sum-query-immutable/', difficulty: 'Easy', hint: 'Build pref of size n+1 with pref[0]=0; sumRange(l, r) returns pref[r+1] - pref[l].' },
      { id: 'lc-560', number: 560, title: 'Subarray Sum Equals K', url: 'https://leetcode.com/problems/subarray-sum-equals-k/', difficulty: 'Medium', hint: 'Count occurrences of (runningSum - k) in an unordered_map seeded with {0: 1}.' },
      { id: 'lc-525', number: 525, title: 'Contiguous Array', url: 'https://leetcode.com/problems/contiguous-array/', difficulty: 'Medium', hint: 'Replace 0 with -1; find the longest subarray with sum 0 by storing the FIRST index of each prefix sum.' },
      { id: 'lc-238', number: 238, title: 'Product of Array Except Self', url: 'https://leetcode.com/problems/product-of-array-except-self/', difficulty: 'Medium', hint: 'Multiply left prefix products on pass 1 and right suffix products on pass 2 without division.' },
      { id: 'lc-974', number: 974, title: 'Subarray Sums Divisible by K', url: 'https://leetcode.com/problems/subarray-sums-divisible-by-k/', difficulty: 'Medium', hint: 'Two prefixes with the same normalized remainder ((sum % k) + k) % k form a divisible subarray.' },
    ],
    relatedPatterns: ['sliding-window', 'kadane-greedy', 'dp-1d'],
  },
  {
    id: 'kadane-greedy',
    number: 5,
    track: 'linear',
    title: "Kadane's & Greedy Sweep",
    tagline: 'Make locally optimal running choices that provably never need to be undone.',
    difficulty: 'Easy',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    intuition:
      'In Kadane’s algorithm, at each element `x` you decide between extending the running subarray (`cur + x`) or discarding a negative prefix and restarting fresh at `x`. More broadly, linear greedy sweeps track a minimal summary invariant—like farthest reachable index (`Jump Game`) or minimum buy price (`Best Time to Buy & Sell Stock`).',
    whenToUse: [
      'Maximum (or minimum) contiguous subarray sum or product.',
      'Reachability / jump problems where keeping track of `farthest` covers all intermediate indices.',
      'Activity selection, gas station circuit, or stock trading with locally dominant decisions.',
    ],
    cppTitle: "Kadane's Maximum Subarray Template",
    cppCode: `using namespace std;

class Solution {
public:
    int maxSubArray(vector<int>& nums) {
        int cur = nums[0];
        int best = nums[0];

        for (int i = 1; i < (int)nums.size(); i++) {
            // Greedy choice: drop negative prefix by restarting at nums[i]
            cur = max(nums[i], cur + nums[i]);
            best = max(best, cur);
        }
        return best;
    }
};`,
    pitfalls: [
      'Initializing `best = 0` fails when ALL array elements are negative (returns 0 instead of the least-negative element). Always initialize with `nums[0]`.',
      'For Maximum Product Subarray, a negative number flips max into min—you must track BOTH `curMax` and `curMin`.',
      'Greedy only works when an exchange argument holds; if local choices block global optima (e.g., Coin Change with arbitrary coins), switch to DP.',
    ],
    problems: [
      { id: 'lc-53', number: 53, title: 'Maximum Subarray', url: 'https://leetcode.com/problems/maximum-subarray/', difficulty: 'Medium', hint: 'cur = max(x, cur + x); best = max(best, cur).' },
      { id: 'lc-121', number: 121, title: 'Best Time to Buy and Sell Stock', url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/', difficulty: 'Easy', hint: 'Track minPrice seen so far and update maxProfit = max(maxProfit, price - minPrice).' },
      { id: 'lc-55', number: 55, title: 'Jump Game', url: 'https://leetcode.com/problems/jump-game/', difficulty: 'Medium', hint: 'Maintain farthest = max(farthest, i + nums[i]); fail immediately if i > farthest.' },
      { id: 'lc-134', number: 134, title: 'Gas Station', url: 'https://leetcode.com/problems/gas-station/', difficulty: 'Medium', hint: 'Whenever tank dips below 0, none of the stations from start..i can work—reset start = i + 1.' },
      { id: 'lc-918', number: 918, title: 'Maximum Sum Circular Subarray', url: 'https://leetcode.com/problems/maximum-sum-circular-subarray/', difficulty: 'Medium', hint: 'Answer is max(maxKadane, totalSum - minKadane) unless all numbers are negative.' },
    ],
    relatedPatterns: ['prefix-sum', 'merge-intervals', 'dp-1d'],
  },
];
