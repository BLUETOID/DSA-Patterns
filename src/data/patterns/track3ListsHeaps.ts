import { PatternItem } from '../../types/pattern';

export const TRACK_3_PATTERNS: PatternItem[] = [
  {
    id: 'linked-list-reversal',
    number: 10,
    track: 'lists-heaps',
    title: 'In-Place Linked List Reversal',
    tagline: 'Flip node pointers using three local cursors (prev, curr, next) in O(n) time and O(1) extra memory.',
    difficulty: 'Easy',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    intuition:
      'Because a singly linked list only traverses forward, pointing `curr->next = prev` loses the rest of the list unless you save `nxt = curr->next` first. Repeat those four pointer updates until `curr == nullptr`, and `prev` becomes the new head. Add a dummy head node to reverse sublists or k-groups without edge-case branches.',
    whenToUse: [
      'Reversing an entire linked list or a sublist `[left, right]` in-place without allocating new nodes.',
      'Reversing nodes in k-Group or reordering a list (`L0 -> Ln -> L1 -> Ln-1`).',
      'Checking linked list palindrome in O(1) space (find middle with Fast/Slow, reverse second half, compare).',
    ],
    cppTitle: 'Iterative In-Place Reversal Template',
    cppCode: `using namespace std;

class Solution {
public:
    ListNode* reverseList(ListNode* head) {
        ListNode* prev = nullptr;
        ListNode* curr = head;

        while (curr != nullptr) {
            ListNode* nxt = curr->next; // 1. save remaining list
            curr->next = prev;          // 2. reverse pointer
            prev = curr;                // 3. advance prev
            curr = nxt;                 // 4. advance curr
        }
        return prev; // prev is the new head
    }
};`,
    pitfalls: [
      'Overwriting `curr->next` before saving `nxt = curr->next` drops the rest of the list.',
      'In sublist reversal (`left..right`), use a `ListNode dummy(0, head)` so reversing starting at `left == 1` needs zero special cases.',
      'Forgetting to reconnect the original sublist head (now its tail!) to the node after `right`, causing an infinite cycle.',
    ],
    problems: [
      { id: 'lc-206', number: 206, title: 'Reverse Linked List', url: 'https://leetcode.com/problems/reverse-linked-list/', difficulty: 'Easy', hint: 'Core 4-line prev/curr/nxt loop; return prev.' },
      { id: 'lc-92', number: 92, title: 'Reverse Linked List II', url: 'https://leetcode.com/problems/reverse-linked-list-ii/', difficulty: 'Medium', hint: 'Walk to node before `left` using a dummy head, then head-insert nodes `right - left` times.' },
      { id: 'lc-25', number: 25, title: 'Reverse Nodes in k-Group', url: 'https://leetcode.com/problems/reverse-nodes-in-k-group/', difficulty: 'Hard', hint: 'Verify k nodes exist first; reverse those k nodes and stitch prevGroupTail -> newHead.' },
      { id: 'lc-234', number: 234, title: 'Palindrome Linked List', url: 'https://leetcode.com/problems/palindrome-linked-list/', difficulty: 'Easy', hint: 'Find middle via Fast & Slow pointers, reverse the second half in-place, then compare both halves.' },
      { id: 'lc-143', number: 143, title: 'Reorder List', url: 'https://leetcode.com/problems/reorder-list/', difficulty: 'Medium', hint: 'Split at middle, reverse second half, then zip-merge alternating nodes from both halves.' },
    ],
    relatedPatterns: ['fast-slow-pointers', 'two-pointers'],
  },
  {
    id: 'top-k-elements',
    number: 11,
    track: 'lists-heaps',
    title: 'Top-K Elements (Heap)',
    tagline: 'Track the K largest or smallest items from a stream in O(n log k) using a bounded priority queue.',
    difficulty: 'Medium',
    timeComplexity: 'O(n log k)',
    spaceComplexity: 'O(k)',
    intuition:
      'Sorting takes O(n log n), which is overkill when you only need the top K items. Use the OPPOSITE heap type of what you want: a MIN-heap of size K for the K largest elements (and MAX-heap for K smallest). Whenever heap size exceeds K, popping the root immediately evicts the weakest candidate in O(log k).',
    whenToUse: [
      'Keywords: "Kth largest", "top K frequent", "K closest points", "smallest K pairs".',
      'Streaming inputs where `n` is huge (or infinite) and `k << n`.',
      'Task scheduling / greedy selection where you repeatedly pick the highest-priority or most-frequent item.',
    ],
    cppTitle: 'Kth Largest Element (Min-Heap of Size K)',
    cppCode: `using namespace std;

class Solution {
public:
    int findKthLargest(vector<int>& nums, int k) {
        // Min-heap: smallest of the top-k sits at pq.top()
        priority_queue<int, vector<int>, greater<int>> pq;

        for (int x : nums) {
            pq.push(x);
            if ((int)pq.size() > k) {
                pq.pop(); // evict smallest -> keep only top k
            }
        }
        return pq.top();
    }
};`,
    pitfalls: [
      'C++ `priority_queue<int>` is a MAX-heap by default! Always specify `priority_queue<T, vector<T>, greater<T>>` for a MIN-heap.',
      'Choosing a Max-heap of size N instead of a Min-heap of size K wastes O(n log n) time and O(n) space.',
      'For custom comparator structs in `priority_queue`, remember `operator()` returning `true` puts `a` BELOW `b` (inverted from `std::sort`).',
    ],
    problems: [
      { id: 'lc-215', number: 215, title: 'Kth Largest Element in an Array', url: 'https://leetcode.com/problems/kth-largest-element-in-an-array/', difficulty: 'Medium', hint: 'Push each element into a min-heap; pop whenever size > k. Return pq.top().' },
      { id: 'lc-347', number: 347, title: 'Top K Frequent Elements', url: 'https://leetcode.com/problems/top-k-frequent-elements/', difficulty: 'Medium', hint: 'Count frequencies in unordered_map, then keep top k {freq, val} pairs in a min-heap (or bucket sort in O(n)).' },
      { id: 'lc-973', number: 973, title: 'K Closest Points to Origin', url: 'https://leetcode.com/problems/k-closest-points-to-origin/', difficulty: 'Medium', hint: 'Keep a MAX-heap of size k keyed by x*x + y*y (no sqrt needed!) so farthest points get evicted.' },
      { id: 'lc-621', number: 621, title: 'Task Scheduler', url: 'https://leetcode.com/problems/task-scheduler/', difficulty: 'Medium', hint: 'Max-heap of remaining task frequencies + cooldown queue tracking (readyTime, count).' },
      { id: 'lc-23', number: 23, title: 'Merge k Sorted Lists', url: 'https://leetcode.com/problems/merge-k-sorted-lists/', difficulty: 'Hard', hint: 'Push the head of each non-empty list into a min-heap; pop min node and push its node->next.' },
    ],
    relatedPatterns: ['two-heaps', 'dijkstra', 'merge-intervals'],
  },
  {
    id: 'two-heaps',
    number: 12,
    track: 'lists-heaps',
    title: 'Two Heaps (Running Median)',
    tagline: 'Split a dynamic data stream into a lower Max-Heap and upper Min-Heap for O(1) median queries.',
    difficulty: 'Hard',
    timeComplexity: 'O(log n) add, O(1) median',
    spaceComplexity: 'O(n)',
    intuition:
      'Finding the median only requires instant access to the middle one or two elements. Keep the smaller half in a MAX-heap (`left`) and the larger half in a MIN-heap (`right`), maintaining two invariants: (1) every element in `left <=` every element in `right`, and (2) `left.size()` equals `right.size()` or `right.size() + 1`. Then the median is always sitting right on the heap tops!',
    whenToUse: [
      'Finding the running median of a number stream or sliding window.',
      'Scheduling / maximizing capital (IPO) by moving newly affordable projects from a min-heap (by cost) into a max-heap (by profit).',
      'Any problem splitting data dynamically around an order statistic (median / percentile).',
    ],
    cppTitle: 'Find Median from Data Stream (Two Heaps)',
    cppCode: `using namespace std;

class MedianFinder {
    priority_queue<int> left;                             // max-heap (smaller half)
    priority_queue<int, vector<int>, greater<int>> right; // min-heap (larger half)

public:
    void addNum(int num) {
        left.push(num);
        // Ensure ordering: max(left) <= min(right)
        right.push(left.top());
        left.pop();

        // Maintain size invariant: left.size() >= right.size()
        if (left.size() < right.size()) {
            left.push(right.top());
            right.pop();
        }
    }

    double findMedian() {
        if (left.size() > right.size()) return left.top();
        return (left.top() + right.top()) / 2.0;
    }
};`,
    pitfalls: [
      'Returning `(left.top() + right.top()) / 2` uses integer division in C++! Divide by `2.0` for `double`.',
      'Pushing directly to `left` or `right` without enforcing `left.top() <= right.top()` breaks the partition; the push-left -> bounce-to-right -> rebalance 3-step guarantees both invariants cleanly.',
      'For Sliding Window Median (needs deletion), either use lazy deletion hash maps or two `multiset<int>` containers.',
    ],
    problems: [
      { id: 'lc-295', number: 295, title: 'Find Median from Data Stream', url: 'https://leetcode.com/problems/find-median-from-data-stream/', difficulty: 'Hard', hint: 'Exact left max-heap + right min-heap template; bounce every insert through left -> right -> rebalance.' },
      { id: 'lc-502', number: 502, title: 'IPO', url: 'https://leetcode.com/problems/ipo/', difficulty: 'Hard', hint: 'Min-heap (or sorted array) by required capital; pour unlocked projects into a max-heap by profit.' },
      { id: 'lc-480', number: 480, title: 'Sliding Window Median', url: 'https://leetcode.com/problems/sliding-window-median/', difficulty: 'Hard', hint: 'Use two heaps with lazy-deletion counts (or two C++ multisets) to support removing outgoing nums[i-k].' },
      { id: 'lc-436', number: 436, title: 'Find Right Interval', url: 'https://leetcode.com/problems/find-right-interval/', difficulty: 'Medium', hint: 'Pair a max-heap of ends with a max-heap of starts (or sort + binary search).' },
    ],
    relatedPatterns: ['top-k-elements', 'binary-search'],
  },
];
