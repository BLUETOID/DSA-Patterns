export interface PatternVariant {
  name: string;
  useWhen: string;
  rule: string;
}

export interface PatternDeepDive {
  invariant: string;
  variants: PatternVariant[];
  timeWhy: string;
  spaceWhy: string;
  recipe: string[];
}

export const PATTERN_DEEP_DIVES: Record<string, PatternDeepDive> = {
  'two-pointers': {
    invariant:
      'Every index outside [L, R] has already been proven unable to form a better answer with any remaining index inside [L, R].',
    variants: [
      {
        name: 'Opposite Ends (Converging)',
        useWhen: 'Sorted pair sum, palindrome check, trapping water / container area.',
        rule: 'L = 0, R = n - 1; move the side that cannot improve the objective.',
      },
      {
        name: 'Same-Direction Read / Write',
        useWhen: 'Remove duplicates in-place, move zeroes, compress strings.',
        rule: '`read` scans 0..n-1; write valid items to `nums[write++]`.',
      },
      {
        name: '3-Way Partition (Dutch Flag)',
        useWhen: 'Sort 3 distinct buckets (0/1/2) or partition around pivot in 1 pass.',
        rule: 'Maintain [0..lo-1] < pivot, [lo..mid-1] == pivot, [hi+1..n-1] > pivot.',
      },
    ],
    timeWhy: 'L only increments and R only decrements; together they execute at most n steps.',
    spaceWhy: 'Only two integer indices (L, R) are stored regardless of input size.',
    recipe: [
      'Confirm monotonicity (sorted input or shrinking bottleneck like shorter bar).',
      'Set L = 0, R = n - 1 and guard with while (L < R).',
      'Compare state(L, R) against target to decide strictly which pointer moves.',
      'For k-Sum (3Sum/4Sum), fix outer indices and skip adjacent duplicates.',
    ],
  },
  'fast-slow-pointers': {
    invariant:
      'If a cycle of length C exists, once slow enters the cycle, the gap between fast and slow decreases by 1 mod C every iteration until they meet.',
    variants: [
      {
        name: 'Cycle Detection (Boolean)',
        useWhen: 'Checking whether a linked list or next(x) sequence loops forever.',
        rule: 'Advance slow +1, fast +2; return true if slow == fast.',
      },
      {
        name: 'Cycle Entrance (Floyd Phase 2)',
        useWhen: 'Finding the exact first node of the loop (LC 142, Duplicate Number).',
        rule: 'After collision, reset slow = head; advance both +1 until slow == fast.',
      },
      {
        name: 'Middle / K-th From End',
        useWhen: 'Splitting a linked list in half or deleting the N-th node from tail.',
        rule: 'For middle: stop when !fast || !fast->next. For k-th: give fast a k-step head start.',
      },
    ],
    timeWhy: 'Slow traverses at most the tail + 1 full lap of the cycle (< 2n pointer hops).',
    spaceWhy: 'Avoids an O(n) hash set by using only two pointers.',
    recipe: [
      'Initialize slow = head, fast = head (or fast = head->next for left-middle).',
      'Loop while (fast && fast->next) before touching fast->next->next.',
      'On collision, prove distance(head -> entry) == distance(meet -> entry) mod C.',
      'Reset one pointer to head and step both by +1 to land on the cycle start.',
    ],
  },
  'sliding-window': {
    invariant:
      'As R advances from 0 to n-1, L only moves forward so [L..R] stays the minimal (or maximal) valid window ending at R.',
    variants: [
      {
        name: 'Fixed-Size Window (k)',
        useWhen: 'Max sum of size k, anagram / permutation substring match.',
        rule: 'Add nums[r]; when r >= k, subtract nums[r - k]; evaluate when r >= k - 1.',
      },
      {
        name: 'Variable — Longest Valid',
        useWhen: 'Longest substring with <= k distinct chars or <= k replacements.',
        rule: 'Expand r; shrink l `while (invalid)`; update `best = max(best, r - l + 1)` AFTER while.',
      },
      {
        name: 'Variable — Shortest Valid',
        useWhen: 'Minimum size subarray sum >= target, Minimum Window Substring.',
        rule: 'Expand r; `while (valid)` record `min(best, r - l + 1)` and shrink l.',
      },
    ],
    timeWhy: 'Both L and R move monotonically from 0 to n, so every element is added once and removed at most once (<= 2n ops).',
    spaceWhy: 'O(1) for running sum or fixed int[26] alphabet; O(k) for general hash map.',
    recipe: [
      'Pick minimal incremental window state (sum, freq[26], distinct count, have/need).',
      'Loop r from 0 to n-1 and incorporate nums[r] into window state.',
      'Shrink l in a while loop, undoing nums[l] from window state before l++.',
      'Verify non-negative / monotonic behavior (if negatives break monotonicity, use Prefix Sum).',
    ],
  },
  'prefix-sum': {
    invariant:
      'pref[i] equals the sum of nums[0..i-1], so every subarray sum nums[L..R] is identically pref[R+1] - pref[L].',
    variants: [
      {
        name: 'Immutable Range Queries (1D / 2D)',
        useWhen: 'Repeated sum(L, R) or submatrix sum(r1,c1,r2,c2) queries.',
        rule: '1D: pref[R+1] - pref[L]. 2D: P[r2+1][c2+1] - P[r1][c2+1] - P[r2+1][c1] + P[r1][c1].',
      },
      {
        name: 'Prefix + Hash Map Counting',
        useWhen: 'Count or find longest subarray with sum == k (works with negative numbers!).',
        rule: 'Seed map[0] = 1 (or first index = -1); look up `curSum - k` before inserting `curSum`.',
      },
      {
        name: 'Difference Array (Range Updates)',
        useWhen: 'Apply many offline `+val` updates to ranges [L, R] before reading final array.',
        rule: 'diff[L] += val; diff[R + 1] -= val; then take one prefix sum pass at the end.',
      },
    ],
    timeWhy: 'Single O(n) pass to build prefix sums or scan with O(1) average hash lookups.',
    spaceWhy: 'O(n) for prefix array or hash map of seen prefix values.',
    recipe: [
      'Use size n+1 with pref[0] = 0 (or seed seen[0] = 1) to handle ranges starting at index 0.',
      'For subarray count, store frequency of each prefix sum; for longest length, store EARLIEST index only.',
      'Check map for (pref - k) BEFORE updating map[pref] so k = 0 does not self-match.',
      'For modulo problems in C++, normalize negative remainders via ((pref % k) + k) % k.',
    ],
  },
  'kadane-greedy': {
    invariant:
      'At index i, `cur` is the maximum sum of any non-empty subarray ending strictly at index i.',
    variants: [
      {
        name: "Classic Kadane's (Max Sum)",
        useWhen: 'Maximum contiguous subarray sum with positive and negative values.',
        rule: 'cur = max(nums[i], cur + nums[i]); best = max(best, cur).',
      },
      {
        name: 'Max Product Subarray',
        useWhen: 'Multiplying negatives flips sign between max and min.',
        rule: 'Track both curMax and curMin; swap(curMax, curMin) whenever nums[i] < 0.',
      },
      {
        name: 'Greedy Reach / Reset Sweep',
        useWhen: 'Jump Game (farthest reachable) or Gas Station (reset start when tank < 0).',
        rule: 'Discard any prefix state that is strictly worse than starting fresh at i.',
      },
    ],
    timeWhy: 'Visits each element once doing O(1) comparisons.',
    spaceWhy: 'Stores only running summary scalars (cur, best) in O(1) memory.',
    recipe: [
      'Initialize cur = nums[0] and best = nums[0] (never 0, in case all inputs are negative).',
      'Decide at each i: extend previous subarray (cur + nums[i]) vs start fresh (nums[i]).',
      'Update global best immediately after updating cur.',
      'If asked for indices, update tempStart = i whenever nums[i] > cur + nums[i].',
    ],
  },
  'binary-search': {
    invariant:
      'The target answer always remains inside the active search interval [lo, hi], which shrinks by half every iteration.',
    variants: [
      {
        name: 'Exact Lookup',
        useWhen: 'Find exact index of target in sorted (or rotated sorted) array.',
        rule: 'while (lo <= hi): mid = lo + (hi - lo) / 2; adjust lo = mid + 1 or hi = mid - 1.',
      },
      {
        name: 'First True (Lower Bound)',
        useWhen: 'Smallest x where ok(x) is true (F,F,F,T,T,T) — e.g. Koko Bananas, Ship Capacity.',
        rule: 'while (lo < hi): if (ok(mid)) hi = mid; else lo = mid + 1.',
      },
      {
        name: 'Last True (Upper Bound)',
        useWhen: 'Largest x where ok(x) is true (T,T,T,F,F,F) — e.g. max ribbon length.',
        rule: 'Use ceiling mid = lo + (hi - lo + 1) / 2; if (ok(mid)) lo = mid; else hi = mid - 1.',
      },
    ],
    timeWhy: 'Each step discards half the search space: O(log N), or O(n log(maxVal)) when ok(mid) scans an array.',
    spaceWhy: 'Iterative bounds use O(1) extra memory.',
    recipe: [
      'Identify the monotonic predicate ok(x) and verify whether it is F..F->T..T or T..T->F..F.',
      'Set tight safe bounds [lo, hi] that are guaranteed to contain the answer.',
      'Match midpoint rounding to update rule: floor mid with `hi = mid`, ceil mid with `lo = mid`.',
      'After loop terminates at lo == hi, verify ok(lo) if "no solution" is possible.',
    ],
  },
  'merge-intervals': {
    invariant:
      'After sorting by start time, every interval in `res` is pairwise disjoint and sorted; only `res.back()` can overlap the next interval.',
    variants: [
      {
        name: 'Merge Overlapping Ranges',
        useWhen: 'Collapse overlapping segments into minimal disjoint ranges.',
        rule: 'Sort by start; overlap iff `iv[0] <= res.back()[1]`, then `end = max(end, iv[1])`.',
      },
      {
        name: 'Max Non-Overlapping / Min Arrows',
        useWhen: 'Keep maximum compatible meetings or burst balloons with minimum shots.',
        rule: 'Sort by END time ascending; greedily pick intervals that finish earliest.',
      },
      {
        name: 'Sweep-Line Events (+1 / -1)',
        useWhen: 'Peak concurrency (Meeting Rooms II, My Calendar III).',
        rule: 'Emit (start, +1) and (end, -1); sort events (process -1 before +1 on ties) and track max active.',
      },
    ],
    timeWhy: 'O(n log n) dominated by sorting; the linear merge/sweep pass afterward is O(n).',
    spaceWhy: 'O(n) for output vector (or O(log n) auxiliary sort stack if modifying in-place).',
    recipe: [
      'Choose sort key carefully: by START for merging/sweeping, by END for maximum scheduling.',
      'Confirm boundary semantics: does [1, 3] overlap [3, 5]? (<= vs <).',
      'When merging, ALWAYS use max(curEnd, nextEnd) to handle fully nested intervals like [1, 10] & [2, 5].',
      'For two already-sorted lists (LC 986), use two pointers instead of re-sorting.',
    ],
  },
  'monotonic-stack': {
    invariant:
      'Indices currently on the stack have values in strictly monotonic order, and none of them have found their next greater/smaller trigger yet.',
    variants: [
      {
        name: 'Next Greater Element',
        useWhen: 'Daily Temperatures, Stock Span, Next Greater I/II.',
        rule: 'Maintain DECREASING stack; pop while `nums[i] > nums[st.top()]`.',
      },
      {
        name: 'Previous & Next Smaller (Histogram)',
        useWhen: 'Largest Rectangle in Histogram, Maximal Rectangle.',
        rule: 'Maintain INCREASING stack; when bar `h` pops at `i`, right = i, left = new st.top().',
      },
      {
        name: 'Subarray Min/Max Contribution',
        useWhen: 'Sum of Subarray Minimums / Ranges.',
        rule: 'Use strict `<` on one boundary and `<=` on the other so equal elements are not double-counted.',
      },
    ],
    timeWhy: 'Every index is pushed onto the stack once and popped at most once -> amortized O(n) total.',
    spaceWhy: 'Worst case (already monotonic input) holds all n indices on the stack: O(n).',
    recipe: [
      'Decide monotonic direction: decreasing finds Next Greater; increasing finds Next Smaller.',
      'Push INDICES (not raw values) so you can compute widths `i - idx` and look up `nums[idx]`.',
      'Inside `while (!st.empty() && breaksOrder)`, pop and finalize the popped index’s answer.',
      'For circular arrays, iterate i from 0 to 2*n - 1 with `i % n` and only push when `i < n`.',
    ],
  },
  'monotonic-deque': {
    invariant:
      'Indices in the deque stay in increasing index order AND decreasing value order, so `dq.front()` is always the max in [i - k + 1, i].',
    variants: [
      {
        name: 'Fixed Window Max / Min',
        useWhen: 'Sliding Window Maximum (LC 239) in O(n).',
        rule: 'Pop front if `<= i - k`; pop back while `nums[back] <= nums[i]`; push_back(i).',
      },
      {
        name: 'Dual Deque (Max - Min <= Limit)',
        useWhen: 'Longest subarray whose max minus min stays within a bound (LC 1438).',
        rule: 'Maintain one decreasing maxDq and one increasing minDq; advance L when diff > limit.',
      },
      {
        name: 'DP Window Optimization',
        useWhen: 'dp[i] = val[i] + max(dp[i-k .. i-1]) (Jump Game VI).',
        rule: 'Store dp indices in a monotonic deque to drop O(n*k) DP down to O(n).',
      },
    ],
    timeWhy: 'Each index enters the back once and exits either front or back at most once -> O(n).',
    spaceWhy: 'Deque holds at most k indices belonging to the active window -> O(k).',
    recipe: [
      'Store indices in `deque<int> dq`.',
      'Step 1 (Expire front): if `!dq.empty() && dq.front() <= i - k`, call `dq.pop_front()`.',
      'Step 2 (Maintain order): while `!dq.empty() && nums[dq.back()] <= nums[i]`, call `dq.pop_back()`.',
      'Step 3 (Push & read): `dq.push_back(i)`; once `i >= k - 1`, answer is `nums[dq.front()]`.',
    ],
  },
  'linked-list-reversal': {
    invariant:
      'At the start of every loop iteration, `prev` is the head of the already-reversed prefix and `curr` is the head of the untouched suffix.',
    variants: [
      {
        name: 'Full List Reversal',
        useWhen: 'Reverse Linked List (LC 206) or reversing second half for Palindrome / Reorder List.',
        rule: 'Save nxt = curr->next; curr->next = prev; prev = curr; curr = nxt.',
      },
      {
        name: 'Sublist [left, right] Reversal',
        useWhen: 'Reverse Linked List II (LC 92) without breaking outer links.',
        rule: 'Use `ListNode dummy(0, head)`, walk to node before `left`, head-insert `right - left` times.',
      },
      {
        name: 'K-Group Reversal',
        useWhen: 'Reverse Nodes in k-Group (LC 25).',
        rule: 'Probe k steps ahead first; only reverse if full k nodes exist, then stitch group tails.',
      },
    ],
    timeWhy: 'Visits every node once with constant pointer assignments -> O(n).',
    spaceWhy: 'Iterative reversal rewires pointers in-place using O(1) memory (recursive uses O(n) stack).',
    recipe: [
      'Use a dummy node whenever the head itself might change.',
      'Always save `nxt = curr->next` BEFORE mutating `curr->next = prev`.',
      'Track `groupPrev` and `subTail` when stitching a reversed middle segment back into the list.',
      'Verify the new tail points to `nullptr` (or `nextGroup`) so you never leave a cycle.',
    ],
  },
  'top-k-elements': {
    invariant:
      'The bounded min-heap always contains the K largest elements seen so far, with the K-th largest sitting directly at `pq.top()`.',
    variants: [
      {
        name: 'K Largest (Min-Heap of size K)',
        useWhen: 'Kth Largest Element, Top K Frequent Elements.',
        rule: 'Use `priority_queue<int, vector<int>, greater<int>>`; pop whenever `size() > k`.',
      },
      {
        name: 'K Smallest (Max-Heap of size K)',
        useWhen: 'K Closest Points to Origin, K smallest distances.',
        rule: 'Use default max-heap `priority_queue<T>`; pop largest whenever `size() > k`.',
      },
      {
        name: 'K-Way Merge (Min-Heap of size K)',
        useWhen: 'Merge K Sorted Lists / Arrays, Kth Smallest in Sorted Matrix.',
        rule: 'Push 1st item of each of the K sorted streams; pop min and push its successor.',
      },
    ],
    timeWhy: 'Each of the n elements performs at most one push/pop on a heap of size k -> O(n log k).',
    spaceWhy: 'Heap never stores more than k + 1 entries -> O(k).',
    recipe: [
      'Pick the OPPOSITE heap of your goal (min-heap for K largest, max-heap for K smallest).',
      'Push each item (or {metric, id} pair) and immediately pop if `pq.size() > k`.',
      'For frequency problems, aggregate counts in an `unordered_map` first (or bucket sort in O(n)).',
      'When k is close to n, Quickselect averages O(n) if only the single K-th element is needed.',
    ],
  },
  'two-heaps': {
    invariant:
      'Every value in `left` (max-heap) <= every value in `right` (min-heap), and `0 <= left.size() - right.size() <= 1`.',
    variants: [
      {
        name: 'Streaming Median',
        useWhen: 'Find Median from Data Stream (LC 295).',
        rule: 'Push to left -> move left.top() to right -> if left.size() < right.size(), move right.top() back.',
      },
      {
        name: 'Lazy-Deletion Sliding Median',
        useWhen: 'Sliding Window Median (LC 480) where outgoing elements must be deleted.',
        rule: 'Record outgoing elements in `delayed[val]++` and prune stale tops before reading median.',
      },
      {
        name: 'Dual Priority Unlock (IPO)',
        useWhen: 'Unlock items by min cost and select by max profit (LC 502).',
        rule: 'Drain affordable projects from min-cost heap into max-profit heap each round.',
      },
    ],
    timeWhy: 'Each insertion does at most 3 heap push/pops -> O(log n); median lookup reads tops in O(1).',
    spaceWhy: 'All n stream elements are partitioned across the two heaps -> O(n).',
    recipe: [
      'Declare `left` as max-heap (smaller half) and `right` as min-heap (larger half).',
      'Always route new values through `left` then bounce `left.top()` into `right` to guarantee ordering.',
      'Rebalance size so `left` holds either equal elements or 1 extra element.',
      'Compute even median with `/ 2.0` (floating-point division, not integer `/ 2`).',
    ],
  },
  'tree-bfs': {
    invariant:
      'At the start of each outer loop iteration, the queue contains ALL and ONLY the nodes at the current depth `d` from left to right.',
    variants: [
      {
        name: 'Level Grouping / Right View',
        useWhen: 'Level Order, Average of Levels, Right Side View, Zigzag Order.',
        rule: 'Snapshot `int sz = q.size()` before the inner loop; right view is `i == sz - 1`.',
      },
      {
        name: 'Shortest Depth to Leaf',
        useWhen: 'Minimum Depth of Binary Tree (LC 111).',
        rule: 'Return `depth` the instant you pop a node with `!node->left && !node->right`.',
      },
      {
        name: 'Indexed Level Width',
        useWhen: 'Maximum Width of Binary Tree (LC 662) including null gaps.',
        rule: 'Store `(node, idx)` with children `2*idx` and `2*idx+1`, rebasing `idx -= levelFirst`.',
      },
    ],
    timeWhy: 'Each node is enqueued and dequeued exactly once -> O(n).',
    spaceWhy: 'Queue holds at most one full level; worst case is the bottom level of a full tree (~n/2 = O(n)).',
    recipe: [
      'Guard immediately with `if (!root) return {};`.',
      'Push `root` and loop `while (!q.empty())`.',
      'Lock `int sz = q.size();` before iterating `for (int i = 0; i < sz; i++)`.',
      'Push non-null `node->left` and `node->right` children for the next level.',
    ],
  },
  'tree-dfs': {
    invariant:
      'Postorder recursion guarantees both `dfs(node->left)` and `dfs(node->right)` have returned valid subtree summaries before evaluating `node`.',
    variants: [
      {
        name: 'Bottom-Up Aggregation (Postorder)',
        useWhen: 'Height, Diameter, Balanced Tree, Max Path Sum, LCA.',
        rule: 'Return single-branch metric to parent while updating global split-path answer at `node`.',
      },
      {
        name: 'Top-Down Context (Preorder)',
        useWhen: 'Root-to-leaf Path Sum, Good Nodes, Depth tracking.',
        rule: 'Pass accumulated state (remaining sum, maxSoFar) down as function arguments.',
      },
      {
        name: 'Subtree Comparison / Structural',
        useWhen: 'Same Tree, Symmetric Tree, Subtree of Another Tree.',
        rule: 'Recurse on pairs `same(p->left, q->left) && same(p->right, q->right)`.',
      },
    ],
    timeWhy: 'Visits every node once with O(1) work per node -> O(n).',
    spaceWhy: 'Recursion call stack depth equals tree height O(h): O(log n) balanced, O(n) skewed.',
    recipe: [
      'Define base case first: what should `dfs(nullptr)` return (0, true, nullptr)?',
      'Separate clearly what a call RETURNS upward vs what it updates globally (e.g. Diameter/Max Path Sum).',
      'Check leaf nodes explicitly via `!node->left && !node->right` (never assume null child = leaf).',
      'When mutating a shared `path` vector top-down, pop_back() before returning.',
    ],
  },
  'bst-patterns': {
    invariant:
      'For every node in a valid BST, all keys in its left subtree lie strictly in (lo, node->val) and all keys in its right subtree lie in (node->val, hi).',
    variants: [
      {
        name: 'O(h) Guided Search / LCA',
        useWhen: 'Search, Insert, Delete, Lowest Common Ancestor in BST.',
        rule: 'Compare with `curr->val` to eliminate one entire subtree each step.',
      },
      {
        name: 'Range-Bound Validation',
        useWhen: 'Validate BST (LC 98) or build BST from preorder with upper bound.',
        rule: 'Pass `(lo, hi)` using `LLONG_MIN / LLONG_MAX` and tighten bounds on each branch.',
      },
      {
        name: 'Iterative Inorder Stream',
        useWhen: 'Kth Smallest in BST, BST Iterator, Recover Swapped BST.',
        rule: 'Push all left spine nodes onto stack; pop visits nodes in exact sorted order.',
      },
    ],
    timeWhy: 'Guided path visits 1 node per level: O(h). Full inorder visits all nodes once: O(n).',
    spaceWhy: 'Iterative search uses O(1); recursion or inorder stack uses O(h).',
    recipe: [
      'Never validate a BST by checking only immediate children—always carry ancestor `(lo, hi)` bounds.',
      'Use 64-bit `LLONG_MIN` / `LLONG_MAX` so nodes holding `INT_MIN` or `INT_MAX` pass cleanly.',
      'For Kth Smallest, iterative inorder stops as soon as `k == 0` in O(h + k) time.',
      'For Delete Node with 2 children, swap with inorder successor (leftmost node of right subtree).',
    ],
  },
  trie: {
    invariant:
      'Every path from `root` to a node represents a unique prefix, and `node->isEnd` is true iff that exact prefix was inserted as a complete word.',
    variants: [
      {
        name: 'Lowercase Array Trie (`child[26]`)',
        useWhen: 'Standard dictionary words, autocomplete, Word Search II.',
        rule: 'Index via `c - \'a\'` with zero-initialized `Node* child[26] = {}`.',
      },
      {
        name: 'Wildcard DFS Trie',
        useWhen: 'Add and Search Words with `.` wildcard (LC 211).',
        rule: 'On `.`, branch recursively over all 26 non-null children.',
      },
      {
        name: 'Bitwise Binary Trie (`child[2]`)',
        useWhen: 'Maximum XOR of two numbers or subarray XOR queries (LC 421).',
        rule: 'Insert bits from MSB (30) down to LSB (0); greedily walk opposite bit `1 - bit`.',
      },
    ],
    timeWhy: 'Insert, search, and startsWith walk at most L edges for a word of length L -> O(L), independent of dictionary size.',
    spaceWhy: 'O(total characters across unique prefixes * alphabet size).',
    recipe: [
      'Zero-initialize `Node* child[26] = {};` and `bool isEnd = false;`.',
      'Walk character-by-character allocating missing children only during `insert()`.',
      'Return `cur->isEnd` for `search()`, and `true` for `startsWith()`.',
      'In Word Search II, store full `word` string at end nodes and clear it on first match to deduplicate.',
    ],
  },
  backtracking: {
    invariant:
      'Upon returning from every recursive call, shared mutable state (`path`, `used[]`, `board`) is restored identically to how it looked before entering.',
    variants: [
      {
        name: 'Subsets / Combinations (Order Irrelevant)',
        useWhen: 'Subsets, Combination Sum, Combinations of size k.',
        rule: 'Loop `i = start .. n-1`; recurse `i + 1` (no reuse) or `i` (unlimited reuse).',
      },
      {
        name: 'Permutations (Order Matters)',
        useWhen: 'Permutations I/II where every element appears once in every slot.',
        rule: 'Loop `i = 0 .. n-1` skipping `used[i]`; mark `used[i] = true`, recurse, reset `false`.',
      },
      {
        name: 'Constraint Pruning (Grid / N-Queens)',
        useWhen: 'Sudoku, N-Queens, Word Search where invalid partial states fail early.',
        rule: 'Validate O(1) bitmask/array constraints BEFORE recursing to prune huge subtrees.',
      },
    ],
    timeWhy: 'Exponential in branching factor: O(n * 2^n) for subsets, O(n * n!) for permutations (includes copying leaf paths).',
    spaceWhy: 'O(n) recursion depth and active `path` vector (excluding output storage).',
    recipe: [
      'Draw the decision tree first: what is one level of recursion, and what are the branches?',
      'Sort input upfront if duplicates exist, then skip with `if (i > start && nums[i] == nums[i-1]) continue;`.',
      'Strictly pair every mutation (push_back / mark visited) with its exact undo right after the recursive call.',
      'Prune early whenever remaining target < 0 or remaining items cannot reach required size k.',
    ],
  },
  'graph-bfs': {
    invariant:
      'All nodes currently in the queue have distance `d` or `d + 1`, so the first time any node is discovered is guaranteed to be its shortest hop distance.',
    variants: [
      {
        name: 'Single-Source Unweighted Shortest Path',
        useWhen: 'Shortest path in maze, Word Ladder, Open the Lock.',
        rule: 'Push source with dist=0, mark visited on PUSH, increment dist once per `sz` wave.',
      },
      {
        name: 'Multi-Source Simultaneous BFS',
        useWhen: 'Rotting Oranges, 01 Matrix (nearest 0), Walls & Gates.',
        rule: 'Seed the queue with ALL sources at t=0 before starting the BFS loop.',
      },
      {
        name: '0-1 BFS (Deque)',
        useWhen: 'Edges have weights strictly in {0, 1} (faster than Dijkstra!).',
        rule: 'Push weight-0 neighbors to `dq.push_front()` and weight-1 neighbors to `dq.push_back()`.',
      },
    ],
    timeWhy: 'Every vertex is enqueued once and every edge is inspected at most twice -> O(V + E).',
    spaceWhy: 'O(V) for visited/dist array and queue.',
    recipe: [
      'Mark `visited[v] = true` (or set `dist[v] = dist[u] + 1`) BEFORE calling `q.push(v)`, never on pop.',
      'For grid BFS, define `int dirs[4][2] = {{1,0},{-1,0},{0,1},{0,-1}};` and bounds-check every neighbor.',
      'For multi-source problems, enqueue all starting cells upfront so waves expand simultaneously.',
      'If edges have arbitrary positive weights > 1, switch from BFS to Dijkstra.',
    ],
  },
  'graph-dfs': {
    invariant:
      'In 3-color directed DFS, `state[u] == 1` iff `u` is an active ancestor on the current recursion call stack.',
    variants: [
      {
        name: 'Connected Components / Flood Fill',
        useWhen: 'Number of Islands, Max Area of Island, Clone Graph.',
        rule: 'Loop all vertices/cells; launch DFS from each unvisited node to mark its whole component.',
      },
      {
        name: 'Directed Cycle Detection (3-Color)',
        useWhen: 'Course Schedule, Eventual Safe States.',
        rule: '0=unvisited, 1=visiting (on stack), 2=done; edge to state 1 proves a directed cycle.',
      },
      {
        name: 'Undirected Cycle Detection',
        useWhen: 'Graph Valid Tree (connected + no cycles + E == V - 1).',
        rule: 'Pass `parent`; hitting a visited neighbor `v != parent` proves an undirected cycle.',
      },
    ],
    timeWhy: 'Visits each vertex once and traverses each adjacency list once -> O(V + E).',
    spaceWhy: 'O(V) for state array and worst-case recursion depth.',
    recipe: [
      'Always wrap DFS in an outer loop over all vertices `0..V-1` to cover disconnected graphs.',
      'For directed graphs, NEVER use a 2-state boolean visited array for cycle detection—use 0/1/2.',
      'In grid flood-fill, mutating `grid[r][c] = 0` avoids a separate visited matrix when mutation is allowed.',
      'For very deep graphs (V > 10^5 chain), use an explicit stack to prevent call-stack overflow.',
    ],
  },
  'topological-sort': {
    invariant:
      'The queue always holds every unprocessed vertex whose incoming dependencies have all been emitted into `order`.',
    variants: [
      {
        name: "Kahn's BFS (In-Degree Peeling)",
        useWhen: 'Course Schedule II, Recipe dependencies, cycle check (`order.size() == V`).',
        rule: 'Enqueue `indeg[i] == 0`; on pop `u`, decrement `indeg[v]` and enqueue when it hits 0.',
      },
      {
        name: 'Lexicographically Smallest Topo Order',
        useWhen: 'Tie-breaking tasks by smallest ID or alphabetical order.',
        rule: 'Replace `queue<int>` with min-heap `priority_queue<int, vector<int>, greater<int>>`.',
      },
      {
        name: 'Parallel Rounds / DAG Longest Path',
        useWhen: 'Minimum semesters to finish all courses (critical path in DAG).',
        rule: 'Use level-order `int sz = q.size()` waves in Kahn’s, or relax `dp[v] = max(dp[v], dp[u] + 1)`.',
      },
    ],
    timeWhy: 'Computes in-degrees in O(E) and processes each vertex and edge exactly once -> O(V + E).',
    spaceWhy: 'O(V + E) for adjacency list, in-degree array, and queue.',
    recipe: [
      'Double-check edge direction: if `a` depends on `b`, edge is `b -> a` and `indeg[a]++`.',
      'Initialize queue with ALL vertices having `indeg[i] == 0`.',
      'Pop `u`, push to `order`, and for every neighbor `v` do `if (--indeg[v] == 0) q.push(v);`.',
      'Check `order.size() == n` at the end—fewer nodes means a cycle trapped the remaining vertices.',
    ],
  },
  dijkstra: {
    invariant:
      'When `(d, u)` is popped from the min-heap with `d == dist[u]`, no path through any remaining unsettled vertex can yield a smaller distance to `u` (requires weights >= 0).',
    variants: [
      {
        name: 'Standard Shortest Path',
        useWhen: 'Network Delay Time, weighted road maps with non-negative weights.',
        rule: 'Relax `if (d + w < dist[v]) { dist[v] = d + w; pq.push({dist[v], v}); }`.',
      },
      {
        name: 'Minimax / Bottleneck Path',
        useWhen: 'Path With Minimum Effort, Swim in Rising Water.',
        rule: 'Replace `d + w` with `max(d, edgeCost)` — still monotonic, so Dijkstra holds!',
      },
      {
        name: 'State-Space Dijkstra `(u, k)`',
        useWhen: 'Shortest path with at most K discounts, fuel stops, or keys collected.',
        rule: 'Expand distance table to `dist[u][state]` and store `{d, u, state}` in the min-heap.',
      },
    ],
    timeWhy: 'Each edge relaxation pushes at most one entry to the heap of size <= E -> O((V + E) log V).',
    spaceWhy: 'O(V + E) for weighted adjacency list, `dist[]`, and priority queue.',
    recipe: [
      'Verify all edge weights are >= 0 (if negative edges exist, use Bellman-Ford).',
      'Put `{distance, node}` FIRST in the pair so C++ min-heap orders by distance.',
      'Immediately skip stale entries with `if (d > dist[u]) continue;` right after `pq.pop()`.',
      'Stop early if you only need shortest distance to a single target `u == dst`.',
    ],
  },
  'union-find': {
    invariant:
      'Every element `x` belongs to the equivalence class identified by its unique root `find(x)` where `parent[root] == root`.',
    variants: [
      {
        name: 'Dynamic Connectivity & Component Count',
        useWhen: 'Number of Provinces, Network Operations to Connect, Number of Islands II.',
        rule: 'Start `components = n`; decrement `components--` only when `unite(a, b)` merges two distinct roots.',
      },
      {
        name: 'Undirected Cycle / Redundant Edge',
        useWhen: 'Redundant Connection (LC 684), Kruskal’s MST cycle filter.',
        rule: 'If `find(u) == find(v)` BEFORE uniting, edge (u, v) closes a cycle.',
      },
      {
        name: 'Equivalence Grouping (Accounts / Equations)',
        useWhen: 'Accounts Merge, Satisfiability of Equality Equations.',
        rule: 'Unite all `==` pairs first; then group items by `find(i)` or test `!=` contradictions.',
      },
    ],
    timeWhy: 'Path compression + union by size/rank bounds m operations to O(m * alpha(n)), where alpha(n) <= 4 in practice (~O(1)).',
    spaceWhy: 'Two integer arrays `parent[n]` and `sz[n]` -> O(n).',
    recipe: [
      'Initialize `parent[i] = i` (`iota`), `sz[i] = 1`, and `components = n`.',
      'Implement `find(x)` with path compression: `return parent[x] == x ? x : parent[x] = find(parent[x]);`.',
      'In `unite(a, b)`, always resolve roots first (`a = find(a); b = find(b);`), return false if `a == b`.',
      'Attach smaller root under larger root (`if (sz[a] < sz[b]) swap(a, b);`) to keep trees flat.',
    ],
  },
  'mst-kruskal': {
    invariant:
      'By the Cut Property, the minimum-weight edge crossing between two disconnected components is always safe to include in a Minimum Spanning Tree.',
    variants: [
      {
        name: "Kruskal's (Sort Edges + DSU)",
        useWhen: 'Sparse graphs or explicit edge lists (Connecting Cities, Critical Edges).',
        rule: 'Sort edges by weight; add edge if `dsu.unite(u, v)` succeeds; stop at `n - 1` edges.',
      },
      {
        name: "Prim's Algorithm (Grow One Tree)",
        useWhen: 'Dense complete graphs (`E ~ V^2`, e.g. Min Cost to Connect All Points).',
        rule: 'Maintain `minDist[v]` to current tree; pick closest unvisited node in O(V^2) without sorting E edges.',
      },
      {
        name: 'Virtual Super-Node Trick',
        useWhen: 'Vertices have individual activation costs (e.g., Optimize Water Distribution: wells vs pipes).',
        rule: 'Add dummy node `0` with edges `(0, i, wellCost[i])` and run standard MST on `n + 1` nodes.',
      },
    ],
    timeWhy: 'Sorting E edges takes O(E log E); DSU checks add O(E * alpha(V)).',
    spaceWhy: 'O(V + E) for storing the edge list and DSU arrays.',
    recipe: [
      'Store edges as `{weight, u, v}` so default `std::sort` orders by weight.',
      'Initialize `DSU dsu(n)`, `cost = 0`, and `used = 0`.',
      'Scan sorted edges: if `dsu.unite(u, v)` succeeds, add `w` to `cost` and break once `++used == n - 1`.',
      'After the loop, if `used < n - 1`, the graph is disconnected (no spanning tree exists).',
    ],
  },
  'dp-1d': {
    invariant:
      'Before computing `dp[i]`, every smaller subproblem `dp[0..i-1]` is already finalized with its optimal value.',
    variants: [
      {
        name: 'Constant-Lookback Rolling DP',
        useWhen: 'Climbing Stairs, House Robber, Decode Ways, Min Cost Climbing Stairs.',
        rule: '`dp[i]` depends only on `dp[i-1]` and `dp[i-2]` -> compress array to two variables for O(1) space.',
      },
      {
        name: 'All-Predecessors O(n^2) DP',
        useWhen: 'Longest Increasing Subsequence (LIS), Word Break, Perfect Squares.',
        rule: 'Try every `j < i` satisfying the condition: `dp[i] = opt(dp[i], transition(dp[j]))`.',
      },
      {
        name: 'State-Machine 1D DP',
        useWhen: 'Buy & Sell Stock with Cooldown / Transaction Fee.',
        rule: 'Keep 2–3 state arrays/scalars per day (`hold`, `sold`, `rest`) transitioning from day `i-1`.',
      },
    ],
    timeWhy: 'O(n) when each state checks O(1) predecessors; O(n^2) when each state scans all `j < i`.',
    spaceWhy: 'O(n) for full table; O(1) when rolling fixed lookback window.',
    recipe: [
      'Write the exact meaning of `dp[i]` in plain words before coding (prefix best vs ending at i).',
      'Write the recurrence tying `dp[i]` strictly to strictly smaller indices.',
      'Seed base cases (`dp[0]`, `dp[1]`) and choose safe sentinel `INF` (not `INT_MAX` if adding 1).',
      'Optimize `dp[]` down to rolling scalars only after the 1D table recurrence is verified.',
    ],
  },
  'dp-knapsack': {
    invariant:
      'After processing item `i`, `dp[w]` holds the optimal value (or ways/reachability) using any valid subset of items `0..i` within budget `w`.',
    variants: [
      {
        name: '0/1 Knapsack (Each Item <= 1 Time)',
        useWhen: 'Partition Equal Subset Sum, Target Sum, Last Stone Weight II.',
        rule: 'Outer loop over items; inner loop capacity BACKWARDS (`w = W; w >= wt; w--`).',
      },
      {
        name: 'Unbounded Combinations (Order Irrelevant)',
        useWhen: 'Coin Change II (number of ways to make amount with unlimited coins).',
        rule: 'Outer loop over coins; inner loop capacity FORWARDS (`w = coin; w <= W; w++`).',
      },
      {
        name: 'Unbounded Permutations (Order Matters)',
        useWhen: 'Combination Sum IV (`[1,2]` and `[2,1]` count separately).',
        rule: 'Outer loop over capacity `w = 1..W`; inner loop over all coins `<= w`.',
      },
    ],
    timeWhy: 'Nested loops over n items and capacity W -> O(n * W) pseudo-polynomial time.',
    spaceWhy: '1D rolling capacity array reduces O(n * W) table down to O(W).',
    recipe: [
      'Identify whether each item can be picked once (0/1) or infinitely (Unbounded).',
      'Initialize `dp[0]` carefully: `1` for counting/boolean reachability, `0` for max value / min coins.',
      'Check inner loop direction: REVERSE for 0/1, FORWARD for Unbounded.',
      'For counting problems, double-check loop nesting: items-outer = combinations, budget-outer = permutations.',
    ],
  },
  'dp-2d-lcs': {
    invariant:
      '`dp[i][j]` holds the optimal solution for prefixes `s1[0..i-1]` and `s2[0..j-1]` (or subgrid ending at cell `(i, j)`).',
    variants: [
      {
        name: 'Two-Sequence Alignment',
        useWhen: 'Longest Common Subsequence, Edit Distance, Distinct Subsequences.',
        rule: 'Pad table to `(m+1) x (n+1)`; match uses diagonal `dp[i-1][j-1]`, mismatch uses top/left.',
      },
      {
        name: '2D Grid Path DP',
        useWhen: 'Unique Paths, Minimum Path Sum, Maximal Square.',
        rule: 'Combine top `dp[r-1][c]` and left `dp[r][c-1]` (plus diagonal for Maximal Square).',
      },
      {
        name: 'Interval DP (`dp[l][r]`)',
        useWhen: 'Longest Palindromic Subsequence, Burst Balloons, Stone Game.',
        rule: 'Iterate by substring length `len = 2..n` so inner intervals `[l+1..r-1]` are computed first.',
      },
    ],
    timeWhy: 'Fills an m x n table with O(1) work per cell -> O(m * n).',
    spaceWhy: 'O(m * n) full table; reducible to O(min(m, n)) by keeping only current & previous row.',
    recipe: [
      'Allocate `(m + 1) x (n + 1)` so row 0 and col 0 cleanly represent empty prefixes.',
      'Seed base row/col properly (all 0s for LCS; `dp[0][j] = j, dp[i][0] = i` for Edit Distance).',
      'Remember 1-indexed DP maps to 0-indexed string chars `s1[i - 1]` and `s2[j - 1]`.',
      'If reconstructing the actual LCS string, walk backward from `(m, n)` following matches diagonally.',
    ],
  },
  'dp-lis': {
    invariant:
      '`tails` stays strictly sorted, and `tails[k]` always equals the minimum possible ending value of any increasing subsequence of length `k + 1` seen so far.',
    variants: [
      {
        name: 'O(n log n) Patience Sorting (Length)',
        useWhen: 'Need only the LIS length (LC 300, Russian Doll Envelopes).',
        rule: '`lower_bound` for strictly increasing (`<`); `upper_bound` for non-decreasing (`<=`).',
      },
      {
        name: '2D Dominance (Envelopes / Box Stacking)',
        useWhen: 'Items have 2+ dimensions `(w, h)` that must both strictly increase.',
        rule: 'Sort by `w` ascending, tie-break `h` DESCENDING so equal widths never chain, then LIS on `h`.',
      },
      {
        name: 'O(n^2) Count / Reconstruction DP',
        useWhen: 'Number of LIS (LC 673), Largest Divisible Subset, or printing exact sequence.',
        rule: 'Maintain `len[i]` plus `cnt[i]` (or `parent[i]`) over all valid `j < i`.',
      },
    ],
    timeWhy: 'Each of the n numbers performs one binary search on `tails` (size <= n) -> O(n log n).',
    spaceWhy: '`tails` holds at most n elements -> O(n).',
    recipe: [
      'Decide whether strict (`lower_bound`) or non-strict (`upper_bound`) order is required.',
      'For each `x`, find `it = lower_bound(tails.begin(), tails.end(), x)`.',
      'If `it == tails.end()` push_back `x`; otherwise tighten `*it = x`.',
      'Return `tails.size()` (never read `tails` itself as the actual LIS sequence!).',
    ],
  },
  'dp-interval': {
    invariant:
      'When filling `dp[l][r]` for interval length `len`, every strictly shorter sub-interval `[l..k]` and `[k+1..r]` is already finalized.',
    variants: [
      {
        name: 'Closed-Interval Split (MCM / Polygon)',
        useWhen: 'Matrix Chain Multiplication, Minimum Score Triangulation.',
        rule: '`dp[l][r] = min_k (dp[l][k] + dp[k+1][r] + mergeCost)`.',
      },
      {
        name: 'Open-Interval Last Action (Burst Balloons / Cuts)',
        useWhen: 'Removing an element changes its neighbors (Burst Balloons, Cut a Stick).',
        rule: 'Pad ends; define `dp[l][r]` strictly inside `(l, r)` and pick `k` as the LAST action.',
      },
      {
        name: 'Two-Player Game Theory (Stone Game)',
        useWhen: 'Players pick from either end `l` or `r` to maximize score advantage.',
        rule: '`dp[l][r] = max(a[l] - dp[l+1][r], a[r] - dp[l][r-1])`.',
      },
    ],
    timeWhy: 'O(n^2) interval states `(l, r)`, each scanning O(n) split points `k` -> O(n^3).',
    spaceWhy: '2D DP table of size `n x n` -> O(n^2).',
    recipe: [
      'Decide open `(l, r)` vs closed `[l, r]` interval and pad boundary sentinels if needed.',
      'Seed base lengths (`len = 1` or `len = 2` -> `0`).',
      'Always put `len` in the OUTER loop so shorter sub-intervals are computed first.',
      'In Burst Balloons style problems, reverse your thinking: pick the LAST item removed.',
    ],
  },
  'dp-state-machine': {
    invariant:
      'After processing day `i`, each scalar state variable holds the maximum profit ending day `i` in that exact mode.',
    variants: [
      {
        name: '2-State Unlimited Trades (+ Optional Fee)',
        useWhen: 'Buy & Sell Stock II / with Transaction Fee (LC 714).',
        rule: '`hold = max(hold, cash - p); cash = max(cash, hold + p - fee);`.',
      },
      {
        name: '3-State Cooldown Machine',
        useWhen: 'Cooldown day required after every sell (LC 309).',
        rule: 'Separate `sold` (just sold today) from `rest` (cooldown finished); only `rest` can transition to `hold`.',
      },
      {
        name: 'At Most K Transactions',
        useWhen: 'Stock III (`k=2`) or Stock IV (arbitrary `k`).',
        rule: 'Track `buy[t] = max(buy[t], sell[t-1] - p)` and `sell[t] = max(sell[t], buy[t] + p)` for `t=1..k`.',
      },
    ],
    timeWhy: 'Each day updates a constant number of states (O(n)), or k states per day (O(n * k)).',
    spaceWhy: 'Rolling scalars use O(1) memory (or O(k) for k-transaction cap).',
    recipe: [
      'Draw the states as circles and legal daily actions as directed arrows before writing code.',
      'Initialize unreachable day-0 states (`hold`, `sold`) to `INT_MIN / 2` to prevent subtraction overflow.',
      'Snapshot yesterday’s state values before updating so no state illegally reads today’s updates.',
      'Return the maximum over all terminal cash states (`max(rest, sold)`).',
    ],
  },
  'dp-tree': {
    invariant:
      'Postorder DFS guarantees every child subtree returns its complete optimal state tuple before its parent combines them.',
    variants: [
      {
        name: 'Bottom-Up Tuple DP (`{take, skip}`)',
        useWhen: 'House Robber III, Binary Tree Cameras, independent set on trees.',
        rule: 'Return fixed-size tuple from `dfs(node)` instead of storing an `unordered_map<TreeNode*, int>`.',
      },
      {
        name: 'Rerooting DP (All-Roots Tree Answers)',
        useWhen: 'Sum of Distances in Tree (LC 834), Minimum Height Trees.',
        rule: 'Pass 1 computes subtree sizes & root answer; Pass 2 shifts root `u -> v` in O(1) per edge.',
      },
      {
        name: 'Implicit DAG Memoization',
        useWhen: 'Longest Increasing Path in a Matrix (LC 329) where strict inequality guarantees acyclicity.',
        rule: 'Standard top-down DFS caching `memo[r][c]` visits every node and edge once.',
      },
    ],
    timeWhy: 'Every tree node (or DAG vertex/edge) is evaluated once -> O(n) or O(V + E).',
    spaceWhy: 'Recursion stack O(h) on trees (no hash map needed when returning tuples), or O(V) memo table on DAGs.',
    recipe: [
      'List all discrete states a subtree root can be in (e.g., robbed vs skipped, camera vs covered).',
      'Return those states together as a `pair` or `array<int, 3>` from postorder `dfs(node)`.',
      'Check how parent state constrains children (e.g., taking parent forces children to skip, skipping parent lets children take max).',
      'For undirected adjacency-list trees, pass `parent` to avoid walking back up.',
    ],
  },
  'bit-xor': {
    invariant:
      'Because `x ^ x = 0` and XOR is commutative/associative, any multiset XOR equals the XOR of elements with ODD frequency.',
    variants: [
      {
        name: 'Single Unique Element / Missing Number',
        useWhen: 'Every number appears twice except one (LC 136, LC 268, LC 389).',
        rule: 'Fold `ans ^= x` across all values (and indices `0..n` for Missing Number).',
      },
      {
        name: 'Two Unique Elements (LSB Bucket Split)',
        useWhen: 'Every number appears twice except TWO distinct numbers `a` and `b` (LC 260).',
        rule: 'Take `diff = xorAll & -xorAll` (cast to `long long`/`uint32_t`); XOR numbers with `(x & diff)` vs without.',
      },
      {
        name: 'Prefix XOR Range Queries',
        useWhen: 'Repeated subarray XOR queries or counting subarrays with XOR == K.',
        rule: '`xor(L..R) = pref[R+1] ^ pref[L]` (XOR is its own inverse, just like subtraction for sums!).',
      },
    ],
    timeWhy: 'Single linear pass performing O(1) CPU XOR instructions -> O(n).',
    spaceWhy: 'Only scalar accumulators needed -> O(1).',
    recipe: [
      'Confirm duplicate multiplicity is EVEN (2x, 4x); XOR will NOT cancel 3x duplicates.',
      'Parenthesize bitwise checks cleanly: `if ((x & bit) != 0)`.',
      'Cast to `unsigned int` or `long long` before computing `x & -x` to avoid `INT_MIN` negation UB.',
      'For subarray XOR == K, use the exact same HashMap pattern as Prefix Sum (`seen[pref ^ k]`).',
    ],
  },
  'bit-tricks': {
    invariant:
      'For any `n > 0`, `n & (n - 1)` clears strictly the lowest set bit, and `n & -n` isolates strictly that same lowest set bit.',
    variants: [
      {
        name: 'Kernighan Popcount Loop',
        useWhen: 'Counting 1-bits (`Number of 1 Bits`, `Hamming Distance`).',
        rule: 'Loop `while (n) { n &= (n - 1); cnt++; }` — iterates only once per 1-bit.',
      },
      {
        name: 'O(1) Power-of-Two / Four Tests',
        useWhen: 'Checking if an integer has exactly one set bit (LC 231, LC 342).',
        rule: 'Power of 2: `n > 0 && (n & (n - 1)) == 0`. Power of 4 adds `&& (n & 0x55555555) != 0`.',
      },
      {
        name: 'Bitwise DP (`Counting Bits 0..n`)',
        useWhen: 'Popcount for every number from 0 to n in O(n) total (LC 338).',
        rule: '`dp[i] = dp[i >> 1] + (i & 1)` or `dp[i] = dp[i & (i - 1)] + 1`.',
      },
    ],
    timeWhy: 'Kernighan runs in O(popcount(n)) <= 32 iterations; Power-of-2 is O(1); Counting Bits DP is O(n).',
    spaceWhy: 'O(1) for single-number operations; O(n) for the output array of `0..n`.',
    recipe: [
      'Use `uint32_t` whenever shifting right so negative sign bits never sign-extend.',
      'Remember the two twin identities: `n & (n - 1)` CLEARS LSB; `n & -n` KEEPS LSB.',
      'In C++ contests/LeetCode, `__builtin_popcount(x)` and `__builtin_ctz(x)` are built-in O(1) intrinsics.',
      'Guard `n > 0` before checking `(n & (n - 1)) == 0`.',
    ],
  },
  'bit-mask-dp': {
    invariant:
      'Every integer `mask` in `[0, (1 << n) - 1]` uniquely encodes a subset of elements, and `mask < (mask | (1 << i))` ensures smaller subsets are always solved before supersets.',
    variants: [
      {
        name: 'Subset Partition DP (`dp[mask]`)',
        useWhen: 'Partition to K Equal Subsets, Work Sessions, Smallest Sufficient Team (`n <= 20`).',
        rule: 'Iterate `mask = 0..(1<<n)-1`; transition to `mask | (1 << i)` for each unset bit `i`.',
      },
      {
        name: 'Hamiltonian / TSP State (`dp[mask][last]`)',
        useWhen: 'Shortest Path Visiting All Nodes (LC 847), Traveling Salesman.',
        rule: 'Track both visited subset `mask` AND current endpoint `last` (BFS for unweighted, DP for weighted).',
      },
      {
        name: 'Submask Enumeration (`O(3^n)`)',
        useWhen: 'Splitting a mask into two disjoint submasks `sub` and `mask ^ sub` (LC 1723 / LC 2305).',
        rule: '`for (int sub = mask; sub > 0; sub = (sub - 1) & mask)` visits all subsets of `mask` in O(3^n) total.',
      },
    ],
    timeWhy: 'O(n * 2^n) for 1D `dp[mask]`, O(n^2 * 2^n) for `dp[mask][last]`, and O(3^n) for iterating submasks of all masks.',
    spaceWhy: 'O(2^n) or O(n * 2^n) flat DP array.',
    recipe: [
      'Spot the constraint trigger first: `n <= 15..20` almost always signals Bitmask DP or Meet-in-the-Middle.',
      'Master the 4 O(1) primitives: test `(mask >> i) & 1`, set `mask | (1 << i)`, clear `mask & ~(1 << i)`, flip `mask ^ (1 << i)`.',
      'Skip unreachable masks (`if (dp[mask] == INF) continue;`) inside the outer loop.',
      'Check final answer at full mask `(1 << n) - 1`.',
    ],
  },
  'bit-counting': {
    invariant:
      'Bit positions `0..31` never interfere with one another under AND, OR, XOR, or mod-k frequency counting, so each column can be solved independently.',
    variants: [
      {
        name: 'Column Frequency Mod K',
        useWhen: 'Every number appears `k` times except one (Single Number II where `k = 3`).',
        rule: 'For `b = 0..31`, count `(x >> b) & 1`; set `ans |= (1U << b)` iff `bitSum % k != 0`.',
      },
      {
        name: 'Carry-Free Binary Addition',
        useWhen: 'Add/subtract two integers without `+` or `-` (LC 371).',
        rule: 'Loop `carry = (unsigned)(a & b) << 1; a ^= b; b = carry;` until `b == 0`.',
      },
      {
        name: 'Common Binary Prefix (Range AND)',
        useWhen: 'Bitwise AND of every integer in `[left, right]` (LC 201).',
        rule: 'Any differing suffix flips at least once -> ANDs to 0; strip LSB via `while (right > left) right &= right - 1;`.',
      },
    ],
    timeWhy: 'Fixed 32 bit columns across n elements -> O(32 * n) = O(n); Range AND & Carry Addition run in O(32) = O(1).',
    spaceWhy: 'Uses only constant scalar counters -> O(1).',
    recipe: [
      'Loop `b` from `0` to `31` and extract bit `b` with `(x >> b) & 1`.',
      'ALWAYS use `1U << b` (unsigned) so shifting into bit 31 never triggers signed overflow UB in C++.',
      'For pairwise bit-sum problems (Total Hamming Distance), multiply `ones * (n - ones)` per column instead of O(n^2) pairs.',
      'For Carry-Free Sum with negative inputs, cast `(a & b)` to `unsigned int` before shifting left by 1.',
    ],
  },
};
