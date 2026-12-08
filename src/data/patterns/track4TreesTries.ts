import { PatternItem } from '../../types/pattern';

export const TRACK_4_PATTERNS: PatternItem[] = [
  {
    id: 'tree-bfs',
    number: 13,
    track: 'trees-tries',
    title: 'Binary Tree BFS (Level Order)',
    tagline: 'Process a tree level-by-level using a FIFO queue and snapshot `int sz = q.size()` per depth.',
    difficulty: 'Easy',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(w) <= O(n)',
    intuition:
      'A FIFO queue visits all nodes at depth `d` before any node at depth `d + 1`. Snapshot `int sz = q.size()` at the top of each `while (!q.empty())` iteration so the inner loop processes one exact level—making zigzag order, right-side view, and minimum depth straightforward.',
    whenToUse: [
      'Level-order traversal, zigzag level order, or average of each level.',
      'Binary Tree Right Side View (last node when `i == sz - 1`) or connecting next-right pointers.',
      'Minimum depth of a binary tree (first leaf encountered by BFS is guaranteed shallowest).',
    ],
    cppTitle: 'Level-Order BFS Template',
    cppCode: `using namespace std;

class Solution {
public:
    vector<vector<int>> levelOrder(TreeNode* root) {
        vector<vector<int>> res;
        if (!root) return res;

        queue<TreeNode*> q;
        q.push(root);

        while (!q.empty()) {
            int sz = q.size(); // lock exact node count for current level
            vector<int> level;
            level.reserve(sz);

            for (int i = 0; i < sz; i++) {
                TreeNode* node = q.front();
                q.pop();
                level.push_back(node->val);
                if (node->left)  q.push(node->left);
                if (node->right) q.push(node->right);
            }
            res.push_back(move(level));
        }
        return res;
    }
};`,
    pitfalls: [
      'Writing `for (int i = 0; i < q.size(); i++)` directly inside the loop breaks level boundaries because `q.size()` grows as you push children!',
      'Forgetting the `if (!root) return res;` guard pushes `nullptr` into the queue and crashes on `node->val`.',
      'For Zigzag order, simply allocate `vector<int> level(sz)` and write to index `leftToRight ? i : sz - 1 - i` instead of reversing afterward.',
    ],
    problems: [
      { id: 'lc-102', number: 102, title: 'Binary Tree Level Order Traversal', url: 'https://leetcode.com/problems/binary-tree-level-order-traversal/', difficulty: 'Medium', hint: 'Exact snapshot-sz BFS queue template.' },
      { id: 'lc-199', number: 199, title: 'Binary Tree Right Side View', url: 'https://leetcode.com/problems/binary-tree-right-side-view/', difficulty: 'Medium', hint: 'Run level-order BFS and record node->val when i == sz - 1.' },
      { id: 'lc-103', number: 103, title: 'Binary Tree Zigzag Level Order Traversal', url: 'https://leetcode.com/problems/binary-tree-zigzag-level-order-traversal/', difficulty: 'Medium', hint: 'Pre-size level(sz) and place elements at i or (sz - 1 - i), flipping direction bool each level.' },
      { id: 'lc-111', number: 111, title: 'Minimum Depth of Binary Tree', url: 'https://leetcode.com/problems/minimum-depth-of-binary-tree/', difficulty: 'Easy', hint: 'Return depth immediately when popping the first node with !node->left && !node->right.' },
      { id: 'lc-662', number: 662, title: 'Maximum Width of Binary Tree', url: 'https://leetcode.com/problems/maximum-width-of-binary-tree/', difficulty: 'Medium', hint: 'Queue (node, index); normalize indices per level by subtracting levelStart to prevent 64-bit overflow.' },
    ],
    relatedPatterns: ['tree-dfs', 'graph-bfs'],
  },
  {
    id: 'tree-dfs',
    number: 14,
    track: 'trees-tries',
    title: 'Binary Tree DFS (Paths & Recursion)',
    tagline: 'Solve tree problems cleanly by passing context top-down or aggregating subtree results bottom-up.',
    difficulty: 'Easy',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(h)',
    intuition:
      'Almost every recursive tree problem fits one of two mental models: (1) Top-Down (Preorder) — pass state like running path sum or valid min/max bounds down to children; or (2) Bottom-Up (Postorder) — ask left and right children for their answers (height, max single-branch sum, LCA pointer) and combine them at the current node.',
    whenToUse: [
      'Computing tree height, diameter, balanced check, or maximum path sum (bottom-up postorder).',
      'Root-to-leaf path sums, target path enumeration, or Lowest Common Ancestor (LCA).',
      'Serializing, inverting, or comparing two trees structurally.',
    ],
    cppTitle: 'Bottom-Up Postorder DFS (Diameter of Binary Tree)',
    cppCode: `using namespace std;

class Solution {
    int best = 0;

    // Returns height of subtree rooted at node while updating global diameter
    int dfs(TreeNode* node) {
        if (!node) return 0;

        int L = dfs(node->left);
        int R = dfs(node->right);

        best = max(best, L + R);   // path passing through current node
        return 1 + max(L, R);      // single branch returned to parent
    }

public:
    int diameterOfBinaryTree(TreeNode* root) {
        dfs(root);
        return best;
    }
};`,
    pitfalls: [
      'Confusing what the recursive function RETURNS to its parent (a single straight branch) vs what it UPDATES globally (a split path going through both `left` and `right`).',
      'In Max Path Sum with negative nodes, clamp negative child contributions with `max(0, dfs(child))` and initialize `best = INT_MIN`.',
      'Checking leaf condition: a leaf requires BOTH `!node->left && !node->right`, not just hitting `nullptr` (a node with 1 child is NOT a leaf!).',
    ],
    problems: [
      { id: 'lc-104', number: 104, title: 'Maximum Depth of Binary Tree', url: 'https://leetcode.com/problems/maximum-depth-of-binary-tree/', difficulty: 'Easy', hint: 'Return node ? 1 + max(maxDepth(left), maxDepth(right)) : 0.' },
      { id: 'lc-543', number: 543, title: 'Diameter of Binary Tree', url: 'https://leetcode.com/problems/diameter-of-binary-tree/', difficulty: 'Easy', hint: 'Postorder DFS returning height 1+max(L,R) while updating global ans = max(ans, L+R).' },
      { id: 'lc-236', number: 236, title: 'Lowest Common Ancestor of a Binary Tree', url: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/', difficulty: 'Medium', hint: 'If root is null, p, or q return root; if both left & right return non-null, root is the LCA!' },
      { id: 'lc-124', number: 124, title: 'Binary Tree Maximum Path Sum', url: 'https://leetcode.com/problems/binary-tree-maximum-path-sum/', difficulty: 'Hard', hint: 'Take L = max(0, dfs(left)), R = max(0, dfs(right)); update ans = max(ans, val + L + R); return val + max(L, R).' },
      { id: 'lc-113', number: 113, title: 'Path Sum II', url: 'https://leetcode.com/problems/path-sum-ii/', difficulty: 'Medium', hint: 'Top-down DFS with backtracking path vector; record when at a leaf and remaining == node->val.' },
    ],
    relatedPatterns: ['tree-bfs', 'bst-patterns', 'backtracking'],
  },
  {
    id: 'bst-patterns',
    number: 15,
    track: 'trees-tries',
    title: 'BST Search & Inorder Properties',
    tagline: 'Exploit the Left < Root < Right ordering invariant for O(h) pruning and sorted inorder scans.',
    difficulty: 'Medium',
    timeComplexity: 'O(h) search / O(n) inorder',
    spaceComplexity: 'O(h)',
    intuition:
      'A Binary Search Tree gives you two key properties: (1) Value comparison eliminates an entire subtree at every step—giving O(h) search, insertion, and LCA; and (2) Inorder traversal (`Left -> Root -> Right`) visits nodes in strictly ascending order, directly solving Kth Smallest and Validate BST.',
    whenToUse: [
      'Validating a BST (pass `(minBound, maxBound)` limits down, or verify monotonic inorder).',
      'Finding Kth smallest / largest element, successor/predecessor, or range sum `[low, high]`.',
      'Lowest Common Ancestor in a BST (walk down while both `p` and `q` lie on the same side of `curr`).',
    ],
    cppTitle: 'Validate BST (Range Bounds) + Iterative Kth Smallest',
    cppCode: `using namespace std;

class Solution {
    bool valid(TreeNode* node, long long lo, long long hi) {
        if (!node) return true;
        if (node->val <= lo || node->val >= hi) return false;
        return valid(node->left, lo, node->val) &&
               valid(node->right, node->val, hi);
    }

public:
    bool isValidBST(TreeNode* root) {
        return valid(root, LLONG_MIN, LLONG_MAX);
    }
};`,
    pitfalls: [
      'Classic trap: ONLY checking `node->left->val < node->val < node->right->val` is WRONG! A node deep in the left subtree could still exceed an ancestor—always pass full `(lo, hi)` bounds.',
      'Using `INT_MIN` / `INT_MAX` as initial bounds fails when a valid node actually has value `INT_MIN` or `INT_MAX`. Use `LLONG_MIN` / `LLONG_MAX`!',
      'Remember BST worst-case height is `O(n)` on a skewed tree, not `O(log n)`.',
    ],
    problems: [
      { id: 'lc-98', number: 98, title: 'Validate Binary Search Tree', url: 'https://leetcode.com/problems/validate-binary-search-tree/', difficulty: 'Medium', hint: 'Pass strict (lo, hi) long long bounds recursively, tightening hi on left and lo on right.' },
      { id: 'lc-230', number: 230, title: 'Kth Smallest Element in a BST', url: 'https://leetcode.com/problems/kth-smallest-element-in-a-bst/', difficulty: 'Medium', hint: 'Iterative inorder traversal with a stack; decrement k on every pop and return when k == 0.' },
      { id: 'lc-235', number: 235, title: 'Lowest Common Ancestor of a BST', url: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/', difficulty: 'Medium', hint: 'Walk iteratively: if both p,q < curr go left; if both > curr go right; else curr is the split point (LCA).' },
      { id: 'lc-450', number: 450, title: 'Delete Node in a BST', url: 'https://leetcode.com/problems/delete-node-in-a-bst/', difficulty: 'Medium', hint: 'If node has 2 children, replace its value with its inorder successor (min of right subtree) and delete that successor.' },
    ],
    relatedPatterns: ['tree-dfs', 'binary-search'],
  },
  {
    id: 'trie',
    number: 16,
    track: 'trees-tries',
    title: 'Trie (Prefix Tree)',
    tagline: 'Store strings character-by-character so shared prefixes collapse and lookups run in O(L).',
    difficulty: 'Medium',
    timeComplexity: 'O(L) per op',
    spaceComplexity: 'O(total chars)',
    intuition:
      'Instead of hashing whole strings, a Trie branches one character per edge from a root node. Words sharing a prefix (`"cat"`, `"car"`) share the same upper path, giving O(L) insertion, exact word lookup (`isEnd == true`), prefix checks (`startsWith`), wildcard DFS search, and direct pruning in Word Search II.',
    whenToUse: [
      'Autocomplete, spell checkers, or checking if any stored word starts with a given prefix.',
      'Searching many dictionary words simultaneously on a 2D character grid (Word Search II).',
      'Bitwise Trie (binary 0/1 edges from MSB to LSB) for Maximum XOR of Two Numbers in O(32 * n).',
    ],
    cppTitle: 'Array-Backed Prefix Tree (Fast LeetCode Trie)',
    cppCode: `using namespace std;

class Trie {
    struct Node {
        Node* child[26] = {};
        bool isEnd = false;
    };
    Node* root = new Node();

public:
    void insert(const string& word) {
        Node* cur = root;
        for (char c : word) {
            int i = c - 'a';
            if (!cur->child[i]) cur->child[i] = new Node();
            cur = cur->child[i];
        }
        cur->isEnd = true;
    }

    bool search(const string& word) {
        Node* cur = root;
        for (char c : word) {
            int i = c - 'a';
            if (!cur->child[i]) return false;
            cur = cur->child[i];
        }
        return cur->isEnd; // must terminate an actual inserted word
    }

    bool startsWith(const string& prefix) {
        Node* cur = root;
        for (char c : prefix) {
            int i = c - 'a';
            if (!cur->child[i]) return false;
            cur = cur->child[i];
        }
        return true;
    }
};`,
    pitfalls: [
      'Returning `true` in `search()` without checking `cur->isEnd` wrongly matches prefixes that were never inserted as full words.',
      'Forgetting `= {}` zero-initialization on `Node* child[26]` leaves garbage pointers that segfault immediately.',
      'Using `unordered_map<char, Node*>` per node is much slower and more memory-heavy than `Node* child[26]` when the alphabet is lowercase a-z.',
    ],
    problems: [
      { id: 'lc-208', number: 208, title: 'Implement Trie (Prefix Tree)', url: 'https://leetcode.com/problems/implement-trie-prefix-tree/', difficulty: 'Medium', hint: 'Exact child[26] + isEnd Trie class template.' },
      { id: 'lc-211', number: 211, title: 'Design Add and Search Words Data Structure', url: 'https://leetcode.com/problems/design-add-and-search-words-data-structure/', difficulty: 'Medium', hint: 'Standard Trie insert; on wildcard `.` during search, DFS across all non-null children.' },
      { id: 'lc-212', number: 212, title: 'Word Search II', url: 'https://leetcode.com/problems/word-search-ii/', difficulty: 'Hard', hint: 'Insert all target words into a Trie, then run grid backtracking pruning immediately when child[ch] is null.' },
      { id: 'lc-421', number: 421, title: 'Maximum XOR of Two Numbers in an Array', url: 'https://leetcode.com/problems/maximum-xor-of-two-numbers-in-an-array/', difficulty: 'Medium', hint: 'Bitwise Trie (child[2]) from bit 30 down to 0; greedily follow the opposite bit (1 - bit) whenever present.' },
    ],
    relatedPatterns: ['tree-dfs', 'backtracking'],
  },
];
