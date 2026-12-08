import { PatternItem } from '../../types/pattern';

export const TRACK_2_PATTERNS: PatternItem[] = [
  {
    id: 'binary-search',
    number: 6,
    track: 'search-stacks',
    title: 'Binary Search (Classic & On Answer)',
    tagline: 'Halve any monotonic array or feasibility space to pinpoint exact boundaries in O(log n).',
    difficulty: 'Medium',
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    intuition:
      'Binary search isn’t just for finding a number in a sorted array—it works on ANY monotonic boolean predicate `ok(x)` that transitions once from `False...False` to `True...True`. By testing `mid`, you discard half the search space every step, finding the exact boundary in at most ~30 iterations even for ranges up to 10^9.',
    whenToUse: [
      'Sorted or rotated sorted array lookup, first/last occurrence (`lower_bound` / `upper_bound`).',
      'Optimization prompts: "minimum maximum capacity", "k-th smallest", "minimum speed to finish in H hours" (Binary Search on Answer).',
      'Peak finding in bitonic arrays where local slope reveals which half contains a peak.',
    ],
    cppTitle: 'Boundary Binary Search (First True Template)',
    cppCode: `using namespace std;

class Solution {
public:
    // Finds smallest x in [lo, hi] where ok(x) == true
    int binarySearchOnAnswer(int lo, int hi, auto ok) {
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (ok(mid)) {
                hi = mid;       // mid works -> keep it, search left
            } else {
                lo = mid + 1;   // mid fails -> discard it, search right
            }
        }
        return lo;
    }

    int search(vector<int>& nums, int target) {
        int lo = 0, hi = (int)nums.size() - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) return mid;
            if (nums[mid] < target) lo = mid + 1;
            else hi = mid - 1;
        }
        return -1;
    }
};`,
    pitfalls: [
      'Infinite loop when writing `lo = mid` with floor division `lo + (hi - lo) / 2`—when searching for LAST True, use ceiling midpoint `lo + (hi - lo + 1) / 2`.',
      'Computing `(lo + hi) / 2` can overflow 32-bit `int`; always write `lo + (hi - lo) / 2`.',
      'Setting `hi` too small on Binary Search on Answer (e.g., forgetting `hi` can equal sum of all weights, not just max element).',
    ],
    problems: [
      { id: 'lc-704', number: 704, title: 'Binary Search', url: 'https://leetcode.com/problems/binary-search/', difficulty: 'Easy', hint: 'Standard inclusive [lo, hi] loop comparing nums[mid] against target.' },
      { id: 'lc-33', number: 33, title: 'Search in Rotated Sorted Array', url: 'https://leetcode.com/problems/search-in-rotated-sorted-array/', difficulty: 'Medium', hint: 'At least one half [lo..mid] or [mid..hi] is strictly sorted; check if target lies inside the sorted half.' },
      { id: 'lc-875', number: 875, title: 'Koko Eating Bananas', url: 'https://leetcode.com/problems/koko-eating-bananas/', difficulty: 'Medium', hint: 'Binary search speed k in [1, max(piles)] using predicate: total ceil(p/k) <= h.' },
      { id: 'lc-1011', number: 1011, title: 'Capacity To Ship Packages Within D Days', url: 'https://leetcode.com/problems/capacity-to-ship-packages-within-d-days/', difficulty: 'Medium', hint: 'Search capacity in [max(weights), sum(weights)] and greedily pack days in O(n) to check feasibility.' },
      { id: 'lc-4', number: 4, title: 'Median of Two Sorted Arrays', url: 'https://leetcode.com/problems/median-of-two-sorted-arrays/', difficulty: 'Hard', hint: 'Binary search the partition cut i on the smaller array so leftMax <= rightMin.' },
    ],
    relatedPatterns: ['two-pointers', 'bst-patterns'],
  },
  {
    id: 'merge-intervals',
    number: 7,
    track: 'search-stacks',
    title: 'Merge Intervals',
    tagline: 'Sort intervals by start time so all overlaps become adjacent and collapse in one sweep.',
    difficulty: 'Medium',
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    intuition:
      'Once intervals are sorted by `start`, any interval that overlaps the current merged block MUST appear immediately next. If `next.start <= cur.end`, extend `cur.end = max(cur.end, next.end)`; otherwise close the block and start a fresh one. For scheduling/room counting, sort by end time or sweep `+1/-1` events.',
    whenToUse: [
      'Merging overlapping time ranges, inserting a new interval, or finding interval intersections.',
      'Minimum meeting rooms required or minimum arrows to burst balloons.',
      'Calendar booking / timeline sweep-line problems.',
    ],
    cppTitle: 'Sort & Merge Overlapping Intervals',
    cppCode: `using namespace std;

class Solution {
public:
    vector<vector<int>> merge(vector<vector<int>>& intervals) {
        sort(intervals.begin(), intervals.end());
        vector<vector<int>> res;

        for (auto& iv : intervals) {
            if (res.empty() || iv[0] > res.back()[1]) {
                res.push_back(iv); // disjoint -> start new interval
            } else {
                // overlap -> extend current end
                res.back()[1] = max(res.back()[1], iv[1]);
            }
        }
        return res;
    }
};`,
    pitfalls: [
      'Forgetting `max(res.back()[1], iv[1])`—a shorter interval `[2, 4]` nested inside `[1, 10]` must NOT shrink the end back to 4!',
      'Clarify whether touching endpoints (`[1, 3]` and `[3, 5]`) count as overlapping (`<=` vs `<`).',
      'For "non-overlapping intervals" (max intervals kept), sort by END time, not start time.',
    ],
    problems: [
      { id: 'lc-56', number: 56, title: 'Merge Intervals', url: 'https://leetcode.com/problems/merge-intervals/', difficulty: 'Medium', hint: 'Sort by start; compare iv[0] <= res.back()[1] and extend end with max().' },
      { id: 'lc-57', number: 57, title: 'Insert Interval', url: 'https://leetcode.com/problems/insert-interval/', difficulty: 'Medium', hint: 'Three phases in O(n): add intervals ending before new, merge all overlapping, then append remaining.' },
      { id: 'lc-435', number: 435, title: 'Non-overlapping Intervals', url: 'https://leetcode.com/problems/non-overlapping-intervals/', difficulty: 'Medium', hint: 'Sort by END time; greedily keep intervals with the earliest end to leave maximum room.' },
      { id: 'lc-452', number: 452, title: 'Minimum Number of Arrows to Burst Balloons', url: 'https://leetcode.com/problems/minimum-number-of-arrows-to-burst-balloons/', difficulty: 'Medium', hint: 'Sort by end coordinate; shoot an arrow at the first end and skip all balloons starting <= arrow.' },
      { id: 'lc-986', number: 986, title: 'Interval List Intersections', url: 'https://leetcode.com/problems/interval-list-intersections/', difficulty: 'Medium', hint: 'Two pointers i, j: intersection is [max(s1,s2), min(e1,e2)] if valid; advance whichever ends earlier.' },
    ],
    relatedPatterns: ['kadane-greedy', 'two-pointers', 'top-k-elements'],
  },
  {
    id: 'monotonic-stack',
    number: 8,
    track: 'search-stacks',
    title: 'Monotonic Stack',
    tagline: 'Maintain a strictly increasing or decreasing stack of indices to find nearest greater/smaller elements in O(n).',
    difficulty: 'Medium',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    intuition:
      'Store indices whose values stay strictly monotonic (e.g., decreasing). Whenever a new element `nums[i]` violates that order (`nums[i] > nums[st.top()]`), pop the top—`nums[i]` is guaranteed to be its FIRST greater element to the right! Because each index is pushed once and popped at most once, the nested `while` runs in O(n) total.',
    whenToUse: [
      'Keywords: "next greater element", "previous smaller", "daily temperatures", "stock span".',
      'Histogram / matrix maximal rectangle (finding both previous smaller AND next smaller boundaries).',
      'Sum of subarray minimums/maximums (each element’s contribution span via nearest smaller left & right).',
    ],
    cppTitle: 'Next Greater Distance (Daily Temperatures)',
    cppCode: `using namespace std;

class Solution {
public:
    vector<int> dailyTemperatures(vector<int>& temp) {
        int n = temp.size();
        vector<int> ans(n, 0);
        stack<int> st; // stores indices with decreasing temperatures

        for (int i = 0; i < n; i++) {
            while (!st.empty() && temp[i] > temp[st.top()]) {
                int idx = st.top();
                st.pop();
                ans[idx] = i - idx; // i is the first warmer day for idx
            }
            st.push(i);
        }
        return ans;
    }
};`,
    pitfalls: [
      'Store INDICES on the stack, not values—indices give you both the value (`nums[idx]`) and the width/distance (`i - idx`).',
      'Watch strict (`>`) vs non-strict (`>=`) comparison when duplicates exist (critical in Sum of Subarray Minimums to avoid double counting!).',
      'In Largest Rectangle in Histogram, append a sentinel `0` height at the end to flush all remaining bars off the stack cleanly.',
    ],
    problems: [
      { id: 'lc-739', number: 739, title: 'Daily Temperatures', url: 'https://leetcode.com/problems/daily-temperatures/', difficulty: 'Medium', hint: 'Decreasing monotonic stack of indices; pop while temp[i] > temp[st.top()].' },
      { id: 'lc-496', number: 496, title: 'Next Greater Element I', url: 'https://leetcode.com/problems/next-greater-element-i/', difficulty: 'Easy', hint: 'Precompute next greater for nums2 into an unordered_map using a decreasing stack.' },
      { id: 'lc-503', number: 503, title: 'Next Greater Element II', url: 'https://leetcode.com/problems/next-greater-element-ii/', difficulty: 'Medium', hint: 'Circular array trick: loop i from 0 to 2*n - 1 using nums[i % n], pushing only when i < n.' },
      { id: 'lc-84', number: 84, title: 'Largest Rectangle in Histogram', url: 'https://leetcode.com/problems/largest-rectangle-in-histogram/', difficulty: 'Hard', hint: 'Increasing stack of indices; popping bar h means right boundary is i and left boundary is new st.top().' },
      { id: 'lc-907', number: 907, title: 'Sum of Subarray Minimums', url: 'https://leetcode.com/problems/sum-of-subarray-minimums/', difficulty: 'Medium', hint: 'Use strict < on one side and <= on the other to compute each element’s unique contribution count.' },
    ],
    relatedPatterns: ['monotonic-deque', 'sliding-window'],
  },
  {
    id: 'monotonic-deque',
    number: 9,
    track: 'search-stacks',
    title: 'Monotonic Deque (Window Max)',
    tagline: 'Combine a sliding window with a double-ended monotonic queue to query window extrema in O(1).',
    difficulty: 'Hard',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(k)',
    intuition:
      'A plain sliding window can’t remove a max element in O(1) when `L` leaves it behind. A Monotonic Deque keeps candidate indices in decreasing value order: pop expired indices from the FRONT (`dq.front() < i - k + 1`), pop dominated smaller indices from the BACK (`nums[dq.back()] <= nums[i]`), and read the window max right at `nums[dq.front()]`.',
    whenToUse: [
      'Maximum or minimum of every fixed-size sliding window in O(n) instead of O(n log k).',
      'Longest subarray where `max - min <= limit` (maintain one max-deque and one min-deque simultaneously).',
      'DP optimization where `dp[i]` takes `max(dp[j])` over a sliding window `j in [i-k, i-1]` (Jump Game VI).',
    ],
    cppTitle: 'Sliding Window Maximum (O(n) Deque)',
    cppCode: `using namespace std;

class Solution {
public:
    vector<int> maxSlidingWindow(vector<int>& nums, int k) {
        deque<int> dq; // decreasing values, storing indices
        vector<int> res;

        for (int i = 0; i < (int)nums.size(); i++) {
            // 1. Evict expired front index outside [i - k + 1, i]
            if (!dq.empty() && dq.front() <= i - k) {
                dq.pop_front();
            }
            // 2. Evict smaller elements from back (they can never win)
            while (!dq.empty() && nums[dq.back()] <= nums[i]) {
                dq.pop_back();
            }
            dq.push_back(i);

            // 3. Record window max once first full window forms
            if (i >= k - 1) {
                res.push_back(nums[dq.front()]);
            }
        }
        return res;
    }
};`,
    pitfalls: [
      'Checking `dq.front()` expiration BEFORE checking `!dq.empty()` causes undefined behavior.',
      'Storing values instead of indices breaks front expiration when duplicate values appear in the window.',
      'Remember to only push to `res` once `i >= k - 1`.',
    ],
    problems: [
      { id: 'lc-239', number: 239, title: 'Sliding Window Maximum', url: 'https://leetcode.com/problems/sliding-window-maximum/', difficulty: 'Hard', hint: 'Exact decreasing monotonic deque template: expire front, pop smaller from back, push i.' },
      { id: 'lc-1438', number: 1438, title: 'Longest Continuous Subarray With Absolute Diff <= Limit', url: 'https://leetcode.com/problems/longest-continuous-subarray-with-absolute-diff-less-than-or-equal-to-limit/', difficulty: 'Medium', hint: 'Maintain both a decreasing maxDq and increasing minDq; shrink L while max - min > limit.' },
      { id: 'lc-1696', number: 1696, title: 'Jump Game VI', url: 'https://leetcode.com/problems/jump-game-vi/', difficulty: 'Medium', hint: 'dp[i] = nums[i] + max(dp[i-k..i-1]); maintain sliding max of dp[] with a monotonic deque.' },
      { id: 'lc-862', number: 862, title: 'Shortest Subarray with Sum at Least K', url: 'https://leetcode.com/problems/shortest-subarray-with-sum-at-least-k/', difficulty: 'Hard', hint: 'Compute prefix sums; keep an INCREASING deque of prefix indices, popping front when pref[i] - pref[front] >= k.' },
    ],
    relatedPatterns: ['monotonic-stack', 'sliding-window', 'dp-1d'],
  },
];
