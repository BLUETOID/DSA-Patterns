import { PatternItem } from '../../types/pattern';

export const TRACK_5_PATTERNS: PatternItem[] = [
  {
    id: 'backtracking',
    number: 17,
    track: 'graphs-backtracking',
    title: 'Backtracking (Subsets / Permutations)',
    tagline: 'Systematically explore combinatorial decision trees via Choose -> Explore -> Undo with pruning.',
    difficulty: 'Medium',
    timeComplexity: 'O(n * 2^n) or O(n * n!)',
    spaceComplexity: 'O(n) stack',
    intuition:
      'Backtracking builds candidate solutions incrementally along a single mutable `path` vector. At each recursive state, loop through valid choices: (1) CHOOSE (`path.push_back`), (2) EXPLORE (`dfs(nextState)`), and (3) UNDO (`path.pop_back`) so the shared `path` is cleanly restored for the next sibling branch. Sorting the input lets you skip duplicates in one line.',
    whenToUse: [
      'Generating all subsets, combinations, permutations, valid parentheses, or palindrome partitions.',
      'Constraint satisfaction puzzles: N-Queens, Sudoku Solver, Word Search on a 2D board.',
      'Small input constraints (`n <= 15..20`) asking for "all possible ways" rather than just a count.',
    ],
    cppTitle: 'Subsets & Combinations Backtracking Template',
    cppCode: `using namespace std;

class Solution {
    vector<vector<int>> res;
    vector<int> path;

    void dfs(int start, vector<int>& nums) {
        res.push_back(path); // every node in the tree is a valid subset

        for (int i = start; i < (int)nums.size(); i++) {
            // Skip duplicates at the SAME recursion depth (requires sorted nums):
            // if (i > start && nums[i] == nums[i - 1]) continue;

            path.push_back(nums[i]); // 1. Choose
            dfs(i + 1, nums);        // 2. Explore (use i instead of i+1 if reuse allowed)
            path.pop_back();         // 3. Undo
        }
    }

public:
    vector<vector<int>> subsets(vector<int>& nums) {
        dfs(0, nums);
        return res;
    }
};`,
    pitfalls: [
      'Forgetting `path.pop_back()` (or failing to unmark `visited[r][c]`) corrupts every subsequent branch.',
      'Passing `start + 1` instead of `i + 1` inside the `for (int i = start; ...)` loop generates duplicate combinations.',
      'Duplicate-skipping guard must be `i > start && nums[i] == nums[i - 1]` (NOT `i > 0`), otherwise you block valid same-value picks at deeper levels.',
    ],
    problems: [
      { id: 'lc-78', number: 78, title: 'Subsets', url: 'https://leetcode.com/problems/subsets/', difficulty: 'Medium', hint: 'Record path at every recursion entry and iterate i from start..n-1 with dfs(i + 1).' },
      { id: 'lc-39', number: 39, title: 'Combination Sum', url: 'https://leetcode.com/problems/combination-sum/', difficulty: 'Medium', hint: 'Allow reusing the same element by recursing with `i` instead of `i + 1`; prune when rem < 0.' },
      { id: 'lc-46', number: 46, title: 'Permutations', url: 'https://leetcode.com/problems/permutations/', difficulty: 'Medium', hint: 'Use a `used[n]` boolean array (or swap-in-place) to pick any unused element at each slot.' },
      { id: 'lc-79', number: 79, title: 'Word Search', url: 'https://leetcode.com/problems/word-search/', difficulty: 'Medium', hint: '4-direction grid DFS; temporarily overwrite board[r][c] = `#` before recursing and restore on backtrack.' },
      { id: 'lc-51', number: 51, title: 'N-Queens', url: 'https://leetcode.com/problems/n-queens/', difficulty: 'Hard', hint: 'Place one queen per row; track occupied columns, (r-c) diagonals, and (r+c) anti-diagonals in O(1).' },
    ],
    relatedPatterns: ['tree-dfs', 'trie', 'graph-dfs'],
  },
  {
    id: 'graph-bfs',
    number: 18,
    track: 'graphs-backtracking',
    title: 'Graph BFS (Unweighted Shortest Path)',
    tagline: 'Expand outward in concentric hop-waves to guarantee shortest paths on unweighted graphs and grids.',
    difficulty: 'Medium',
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    intuition:
      'Whenever every edge or grid move has unit cost `1`, BFS explores all nodes at distance `d` before touching any node at `d + 1`. Thus the FIRST moment you discover a node is provably its shortest path! Multi-source BFS simply pushes ALL starting cells (e.g., all rotten oranges) into the queue at `dist = 0` before starting the loop.',
    whenToUse: [
      'Shortest path / minimum moves on an unweighted graph, 2D maze, or state-transition graph (Word Ladder, Open the Lock).',
      'Multi-source propagation: Rotting Oranges, 01 Matrix (distance to nearest 0), Walls and Gates.',
      'Checking bipartiteness (2-coloring a graph layer by layer).',
    ],
    cppTitle: 'Multi-Source / Grid Shortest Path BFS Template',
    cppCode: `using namespace std;

class Solution {
public:
    int shortestPathBinaryMatrix(vector<vector<int>>& grid) {
        int n = grid.size();
        if (grid[0][0] == 1 || grid[n - 1][n - 1] == 1) return -1;

        queue<pair<int, int>> q;
        q.push({0, 0});
        grid[0][0] = 1; // mark visited immediately on enqueue!

        int dirs[8][2] = {{-1,-1},{-1,0},{-1,1},{0,-1},{0,1},{1,-1},{1,0},{1,1}};
        int dist = 1;

        while (!q.empty()) {
            int sz = q.size();
            while (sz--) {
                auto [r, c] = q.front();
                q.pop();
                if (r == n - 1 && c == n - 1) return dist;

                for (auto& d : dirs) {
                    int nr = r + d[0], nc = c + d[1];
                    if (nr >= 0 && nr < n && nc >= 0 && nc < n && grid[nr][nc] == 0) {
                        grid[nr][nc] = 1; // mark BEFORE pushing
                        q.push({nr, nc});
                    }
                }
            }
            dist++;
        }
        return -1;
    }
};`,
    pitfalls: [
      'Marking a node visited when POPPING instead of when ENQUEUING causes the same node to be pushed multiple times, triggering TLE/MLE on dense grids!',
      'Using BFS on a weighted graph with varying positive weights gives WRONG shortest paths—switch to Dijkstra (or 0-1 BFS deque for weights in {0, 1}).',
      'Always handle disconnected components or unreachable targets by returning `-1`.',
    ],
    problems: [
      { id: 'lc-994', number: 994, title: 'Rotting Oranges', url: 'https://leetcode.com/problems/rotting-oranges/', difficulty: 'Medium', hint: 'Multi-source BFS: push all initially rotten cells into queue at minute 0 and count fresh oranges left.' },
      { id: 'lc-542', number: 542, title: '01 Matrix', url: 'https://leetcode.com/problems/01-matrix/', difficulty: 'Medium', hint: 'Start multi-source BFS from all 0-cells simultaneously rather than running BFS from every 1-cell.' },
      { id: 'lc-1091', number: 1091, title: 'Shortest Path in Binary Matrix', url: 'https://leetcode.com/problems/shortest-path-in-binary-matrix/', difficulty: 'Medium', hint: '8-directional grid BFS marking cells visited on push.' },
      { id: 'lc-127', number: 127, title: 'Word Ladder', url: 'https://leetcode.com/problems/word-ladder/', difficulty: 'Hard', hint: 'BFS over implicit graph where neighbors differ by 1 letter (try a..z at each char index against an unordered_set).' },
      { id: 'lc-752', number: 752, title: 'Open the Lock', url: 'https://leetcode.com/problems/open-the-lock/', difficulty: 'Medium', hint: 'Treat each 4-digit string as a node with 8 neighbors (+1/-1 per wheel); mark deadends as visited upfront.' },
    ],
    relatedPatterns: ['tree-bfs', 'graph-dfs', 'dijkstra', 'topological-sort'],
  },
  {
    id: 'graph-dfs',
    number: 19,
    track: 'graphs-backtracking',
    title: 'Graph DFS & Cycle Detection',
    tagline: 'Explore connected components, flood-fill islands, and detect directed cycles using 3-color states.',
    difficulty: 'Medium',
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    intuition:
      'For undirected components or grid flood-fill, a simple `visited[]` boolean suffices. For DIRECTED cycle detection, 2 states fail on diamond DAGs (`A->B->D`, `A->C->D`) because `D` is visited twice without any cycle! The 3-color DFS pattern solves this cleanly: `0 = Unvisited`, `1 = Visiting (on current recursion stack)`, `2 = Done`. Hitting a `state == 1` node is a guaranteed back-edge cycle.',
    whenToUse: [
      'Counting islands / connected components, cloning graphs, or flood-fill on 2D grids.',
      'Detecting cycles in directed graphs (Course Schedule) or undirected graphs (tracking `parent` to ignore the immediate back-edge).',
      'Reachability from borders (Pacific Atlantic Water Flow, Surrounded Regions).',
    ],
    cppTitle: 'Directed Cycle Detection (3-Color DFS)',
    cppCode: `using namespace std;

class Solution {
    // state: 0 = unvisited, 1 = visiting (in stack), 2 = finished
    bool hasCycle(int u, vector<vector<int>>& adj, vector<int>& state) {
        state[u] = 1; // enter recursion stack
        for (int v : adj[u]) {
            if (state[v] == 1) return true; // back-edge -> cycle!
            if (state[v] == 0 && hasCycle(v, adj, state)) return true;
        }
        state[u] = 2; // completely explored, safe
        return false;
    }

public:
    bool canFinish(int numCourses, vector<vector<int>>& prereqs) {
        vector<vector<int>> adj(numCourses);
        for (auto& e : prereqs) adj[e[1]].push_back(e[0]);

        vector<int> state(numCourses, 0);
        for (int i = 0; i < numCourses; i++) {
            if (state[i] == 0 && hasCycle(i, adj, state)) return false;
        }
        return true;
    }
};`,
    pitfalls: [
      'Using a single `visited[]` boolean for directed cycle detection causes false positives on DAG diamonds—always use 3 states (`0 / 1 / 2`).',
      'Forgetting an outer `for (int i = 0; i < V; i++)` loop misses disconnected graph components.',
      'In undirected cycle detection, remember to pass `parent` so traversing back along the edge you just arrived on isn’t mistaken for a cycle.',
    ],
    problems: [
      { id: 'lc-200', number: 200, title: 'Number of Islands', url: 'https://leetcode.com/problems/number-of-islands/', difficulty: 'Medium', hint: 'Loop all cells; on each `1`, increment count and flood-fill its entire island to `0` via DFS.' },
      { id: 'lc-133', number: 133, title: 'Clone Graph', url: 'https://leetcode.com/problems/clone-graph/', difficulty: 'Medium', hint: 'Map original Node* -> cloned Node* BEFORE recursing on neighbors to handle cycles cleanly.' },
      { id: 'lc-207', number: 207, title: 'Course Schedule', url: 'https://leetcode.com/problems/course-schedule/', difficulty: 'Medium', hint: 'Run 3-color DFS (or Kahn’s Topo Sort) to check if the prerequisite graph contains a directed cycle.' },
      { id: 'lc-417', number: 417, title: 'Pacific Atlantic Water Flow', url: 'https://leetcode.com/problems/pacific-atlantic-water-flow/', difficulty: 'Medium', hint: 'Reverse flow! Run DFS inward uphill from Pacific border cells and Atlantic border cells, then intersect.' },
      { id: 'lc-802', number: 802, title: 'Find Eventual Safe States', url: 'https://leetcode.com/problems/find-eventual-safe-states/', difficulty: 'Medium', hint: 'Nodes that finish with state == 2 (never reach a state == 1 cycle) are the exact safe nodes.' },
    ],
    relatedPatterns: ['graph-bfs', 'topological-sort', 'union-find', 'backtracking'],
  },
  {
    id: 'topological-sort',
    number: 20,
    track: 'graphs-backtracking',
    title: "Topological Sort (Kahn's BFS)",
    tagline: 'Linearize a DAG respecting all dependencies by repeatedly peeling off zero-indegree nodes.',
    difficulty: 'Medium',
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V + E)',
    intuition:
      'In any dependency graph (DAG), a task with `indegree == 0` has no unmet prerequisites and can run right now. Push all zero-indegree nodes into a queue. Whenever you pop `u`, append `u` to the order and decrement `indegree[v]` for each outgoing edge `u -> v`; whenever a neighbor hits `0`, enqueue it. Bonus: if `order.size() < V` at the end, the leftover nodes prove a cycle exists!',
    whenToUse: [
      'Course scheduling, build systems, package resolution, or task execution order with prerequisites.',
      'Alien Dictionary (infer character edges from adjacent sorted words, then topologically sort).',
      'Longest path or DP on a DAG (process states in topological order so all predecessors are ready).',
    ],
    cppTitle: "Kahn's Algorithm (Course Schedule II)",
    cppCode: `using namespace std;

class Solution {
public:
    vector<int> findOrder(int n, vector<vector<int>>& prereqs) {
        vector<vector<int>> adj(n);
        vector<int> indeg(n, 0);

        for (auto& e : prereqs) {
            int course = e[0], pre = e[1];
            adj[pre].push_back(course);
            indeg[course]++;
        }

        queue<int> q;
        for (int i = 0; i < n; i++) {
            if (indeg[i] == 0) q.push(i);
        }

        vector<int> order;
        while (!q.empty()) {
            int u = q.front();
            q.pop();
            order.push_back(u);

            for (int v : adj[u]) {
                if (--indeg[v] == 0) q.push(v);
            }
        }
        return (int)order.size() == n ? order : vector<int>{};
    }
};`,
    pitfalls: [
      'Reversing edge direction: in LeetCode Course Schedule, `[a, b]` means `b` is a prerequisite of `a`, so the directed edge is `b -> a` (NOT `a -> b`).',
      'Forgetting the cycle check `order.size() == n` returns a partial invalid order when a cycle traps nodes with `indegree > 0`.',
      'If a problem asks for the lexicographically smallest topological order, simply swap `queue<int>` for a min-heap `priority_queue<int, vector<int>, greater<int>>`!',
    ],
    problems: [
      { id: 'lc-210', number: 210, title: 'Course Schedule II', url: 'https://leetcode.com/problems/course-schedule-ii/', difficulty: 'Medium', hint: 'Direct Kahn’s BFS template; return empty vector if order.size() != numCourses.' },
      { id: 'lc-207-t', number: 207, title: 'Course Schedule', url: 'https://leetcode.com/problems/course-schedule/', difficulty: 'Medium', hint: 'Return order.size() == numCourses from Kahn’s algorithm.' },
      { id: 'lc-2115', number: 2115, title: 'Find All Possible Recipes from Given Supplies', url: 'https://leetcode.com/problems/find-all-possible-recipes-from-given-supplies/', difficulty: 'Medium', hint: 'Edges go ingredient -> recipe; seed queue with initial supplies and unlock recipes as in-degree hits 0.' },
      { id: 'lc-1136', number: 1136, title: 'Parallel Courses (or Minimum Semesters)', url: 'https://leetcode.com/problems/course-schedule-iv/', difficulty: 'Medium', hint: 'Process Kahn’s queue level-by-level (`int sz = q.size()`) to count minimum parallel rounds.' },
      { id: 'lc-1203', number: 1203, title: 'Sort Items by Groups Respecting Dependencies', url: 'https://leetcode.com/problems/sort-items-by-groups-respecting-dependencies/', difficulty: 'Hard', hint: 'Run Kahn’s topological sort twice: once on the item graph and once on the group dependency graph.' },
    ],
    relatedPatterns: ['graph-bfs', 'graph-dfs', 'dp-1d'],
  },
  {
    id: 'dijkstra',
    number: 21,
    track: 'graphs-backtracking',
    title: "Dijkstra's Shortest Path",
    tagline: 'Compute single-source shortest paths on non-negative weighted graphs using a Min-Heap.',
    difficulty: 'Medium',
    timeComplexity: 'O((V + E) log V)',
    spaceComplexity: 'O(V + E)',
    intuition:
      'Maintain `dist[u]` initialized to `INF` (`dist[src] = 0`) and a min-priority queue storing `{distance, node}`. Repeatedly pop the unsettled node with the smallest tentative distance. Because all edge weights are non-negative, no future detour can make `d` smaller—so `u` is permanently settled! Relax every outgoing edge `u -> v`: if `d + w < dist[v]`, update `dist[v]` and push `{dist[v], v}`.',
    whenToUse: [
      'Shortest path / minimum travel time / minimum effort on a graph or grid with NON-NEGATIVE weights.',
      'Maximum probability path (flip min-heap to max-heap and multiply probabilities in `[0, 1]`).',
      'State-space shortest path where node is `(u, fuelLeft)` or `(r, c, obstaclesBroken)`.',
    ],
    cppTitle: "Dijkstra's Algorithm (Network Delay Time)",
    cppCode: `using namespace std;

class Solution {
public:
    int networkDelayTime(vector<vector<int>>& times, int n, int k) {
        vector<vector<pair<int, int>>> adj(n + 1);
        for (auto& e : times) {
            adj[e[0]].push_back({e[1], e[2]}); // {neighbor, weight}
        }

        const int INF = 1e9;
        vector<int> dist(n + 1, INF);
        dist[k] = 0;

        // Min-heap of {distance, node}
        priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> pq;
        pq.push({0, k});

        while (!pq.empty()) {
            auto [d, u] = pq.top();
            pq.pop();
            if (d > dist[u]) continue; // skip stale heap entries!

            for (auto [v, w] : adj[u]) {
                if (d + w < dist[v]) {
                    dist[v] = d + w;
                    pq.push({dist[v], v});
                }
            }
        }

        int ans = *max_element(dist.begin() + 1, dist.end());
        return ans == INF ? -1 : ans;
    }
};`,
    pitfalls: [
      'Forgetting `if (d > dist[u]) continue;` causes redundant re-expansions of stale PQ entries and can blow up to O(V * E) TLE!',
      'Using Dijkstra when negative edge weights exist yields WRONG answers—use Bellman-Ford or SPFA instead.',
      'Putting `{node, dist}` instead of `{dist, node}` in the `pair` sorts the priority queue by node ID instead of distance!',
    ],
    problems: [
      { id: 'lc-743', number: 743, title: 'Network Delay Time', url: 'https://leetcode.com/problems/network-delay-time/', difficulty: 'Medium', hint: 'Textbook Dijkstra from node k; answer is max(dist[1..n]) or -1 if any node is unreachable.' },
      { id: 'lc-1631', number: 1631, title: 'Path With Minimum Effort', url: 'https://leetcode.com/problems/path-with-minimum-effort/', difficulty: 'Medium', hint: 'Grid Dijkstra where edge cost is abs(h[nr][nc] - h[r][c]) and path cost is max(d, edgeCost) instead of sum.' },
      { id: 'lc-1514', number: 1514, title: 'Path with Maximum Probability', url: 'https://leetcode.com/problems/path-with-maximum-probability/', difficulty: 'Medium', hint: 'Max-heap Dijkstra storing {prob, node}; relax when prob * edgeProb > best[v].' },
      { id: 'lc-787', number: 787, title: 'Cheapest Flights Within K Stops', url: 'https://leetcode.com/problems/cheapest-flights-within-k-stops/', difficulty: 'Medium', hint: 'Track stops[u] (or run Bellman-Ford for k+1 rounds) because a costlier path with fewer stops may win later.' },
      { id: 'lc-778', number: 778, title: 'Swim in Rising Water', url: 'https://leetcode.com/problems/swim-in-rising-water/', difficulty: 'Hard', hint: 'Minimax Dijkstra from (0,0) to (n-1,n-1) minimizing max elevation along the path.' },
    ],
    relatedPatterns: ['graph-bfs', 'top-k-elements', 'mst-kruskal'],
  },
  {
    id: 'union-find',
    number: 22,
    track: 'graphs-backtracking',
    title: 'Union-Find (Disjoint Set Union)',
    tagline: 'Track dynamic connectivity and merge equivalence classes in nearly O(1) amortized time.',
    difficulty: 'Medium',
    timeComplexity: 'O(alpha(n)) ~ O(1) / op',
    spaceComplexity: 'O(n)',
    intuition:
      'Maintain a forest where each connected component is represented by a single root (`parent[r] == r`). Combining two optimizations—Path Compression (`parent[x] = find(parent[x])`) and Union by Rank/Size (attach smaller tree under larger)—keeps tree depth practically constant (inverse Ackermann `alpha(n) <= 4` for all realistic inputs).',
    whenToUse: [
      'Dynamic connectivity: adding edges one by one and asking "are u and v connected?" or "how many components remain?".',
      'Detecting a redundant edge / cycle in an undirected graph (`if (!dsu.unite(u, v)) return edge;`).',
      'Grouping equivalent items (Accounts Merge by shared emails, Equations Satisfiability) and Kruskal’s MST.',
    ],
    cppTitle: 'DSU with Path Compression & Union by Size',
    cppCode: `using namespace std;

struct DSU {
    vector<int> parent, sz;
    int components;

    DSU(int n) : parent(n), sz(n, 1), components(n) {
        iota(parent.begin(), parent.end(), 0);
    }

    int find(int x) {
        if (parent[x] == x) return x;
        return parent[x] = find(parent[x]); // path compression
    }

    bool unite(int a, int b) {
        a = find(a);
        b = find(b);
        if (a == b) return false; // already connected (cycle!)
        if (sz[a] < sz[b]) swap(a, b); // union by size
        parent[b] = a;
        sz[a] += sz[b];
        components--;
        return true;
    }
};`,
    pitfalls: [
      'Comparing `parent[a] == parent[b]` instead of `find(a) == find(b)` fails because `parent[]` is only compressed lazily!',
      'Using DSU for directed cycle detection doesn’t work (DSU models undirected equivalence relations); use 3-color DFS or Kahn’s Topo Sort.',
      'Watch 1-indexed vs 0-indexed node IDs when initializing `DSU(n + 1)`.',
    ],
    problems: [
      { id: 'lc-684', number: 684, title: 'Redundant Connection', url: 'https://leetcode.com/problems/redundant-connection/', difficulty: 'Medium', hint: 'Iterate edges in order; the first edge where dsu.unite(u, v) returns false closes the cycle.' },
      { id: 'lc-547', number: 547, title: 'Number of Provinces', url: 'https://leetcode.com/problems/number-of-provinces/', difficulty: 'Medium', hint: 'Unite every pair (i, j) with isConnected[i][j] == 1 and return dsu.components.' },
      { id: 'lc-721', number: 721, title: 'Accounts Merge', url: 'https://leetcode.com/problems/accounts-merge/', difficulty: 'Medium', hint: 'Map each email to the first account index that owns it; unite any duplicate email’s account with that owner.' },
      { id: 'lc-990', number: 990, title: 'Satisfiability of Equality Equations', url: 'https://leetcode.com/problems/satisfiability-of-equality-equations/', difficulty: 'Medium', hint: 'Pass 1: unite all `a==b` variables. Pass 2: verify no `a!=b` pair shares the same find() root.' },
      { id: 'lc-1319', number: 1319, title: 'Number of Operations to Make Network Connected', url: 'https://leetcode.com/problems/number-of-operations-to-make-network-connected/', difficulty: 'Medium', hint: 'Need at least n-1 cables total; if enough cables exist, answer is simply (dsu.components - 1).' },
    ],
    relatedPatterns: ['mst-kruskal', 'graph-dfs', 'graph-bfs'],
  },
  {
    id: 'mst-kruskal',
    number: 23,
    track: 'graphs-backtracking',
    title: "Minimum Spanning Tree (Kruskal's)",
    tagline: 'Connect all vertices with minimum total edge weight by greedily taking cheapest non-cycle edges.',
    difficulty: 'Medium',
    timeComplexity: 'O(E log E)',
    spaceComplexity: 'O(V + E)',
    intuition:
      'A spanning tree of `V` vertices needs exactly `V - 1` edges with zero cycles. Kruskal’s algorithm sorts all edges by ascending weight and scans them: if `dsu.unite(u, v)` succeeds, add the edge’s weight to the MST; if `u` and `v` are already connected, skip it because adding it would create a heavier cycle. Stop early once `used == V - 1`. (For dense complete graphs, Prim’s O(V^2) avoids materializing all edges.)',
    whenToUse: [
      'Connecting all cities / points / servers with minimum total cable cost (Min Cost to Connect All Points).',
      'Optimizing water distribution (add a virtual node `0` connected to each house with well cost!).',
      'Finding critical / pseudo-critical MST edges or bottleneck spanning trees.',
    ],
    cppTitle: "Kruskal's MST with DSU (Min Cost to Connect All Points)",
    cppCode: `using namespace std;

class Solution {
    struct DSU {
        vector<int> p;
        DSU(int n) : p(n) { iota(p.begin(), p.end(), 0); }
        int find(int x) { return p[x] == x ? x : p[x] = find(p[x]); }
        bool unite(int a, int b) {
            a = find(a); b = find(b);
            if (a == b) return false;
            p[b] = a;
            return true;
        }
    };

public:
    int minCostConnectPoints(vector<vector<int>>& pts) {
        int n = pts.size();
        vector<array<int, 3>> edges; // {weight, u, v}
        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                int w = abs(pts[i][0] - pts[j][0]) + abs(pts[i][1] - pts[j][1]);
                edges.push_back({w, i, j});
            }
        }
        sort(edges.begin(), edges.end());

        DSU dsu(n);
        int cost = 0, used = 0;
        for (auto& [w, u, v] : edges) {
            if (dsu.unite(u, v)) {
                cost += w;
                if (++used == n - 1) break; // MST complete!
            }
        }
        return cost;
    }
};`,
    pitfalls: [
      'Forgetting to check if `used == n - 1` at the end when the input graph might be disconnected (return `-1` if not all vertices can be connected).',
      'On dense graphs with `n = 1000` (500k edges), Prim’s without heap (`O(V^2)`) can be even faster and use O(V) memory compared to sorting `V^2` edges in Kruskal’s.',
      'Remember MST minimizes TOTAL edge sum, NOT shortest path from a single source (that’s Dijkstra!).',
    ],
    problems: [
      { id: 'lc-1584', number: 1584, title: 'Min Cost to Connect All Points', url: 'https://leetcode.com/problems/min-cost-to-connect-all-points/', difficulty: 'Medium', hint: 'Build Manhattan-distance edges and run Kruskal’s + DSU (or O(V^2) Prim’s).' },
      { id: 'lc-1489', number: 1489, title: 'Find Critical and Pseudo-Critical Edges in MST', url: 'https://leetcode.com/problems/find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree/', difficulty: 'Hard', hint: 'Compute base MST weight; an edge is critical if skipping it raises MST weight, pseudo-critical if forcing it keeps base weight.' },
      { id: 'lc-1579', number: 1579, title: 'Remove Max Number of Edges to Keep Graph Fully Traversable', url: 'https://leetcode.com/problems/remove-max-number-of-edges-to-keep-graph-fully-traversable/', difficulty: 'Hard', hint: 'Kruskal-style greedy: process Type 3 (shared) edges FIRST across Alice & Bob DSUs before Type 1 & Type 2.' },
      { id: 'lc-1135', number: 1135, title: 'Connecting Cities With Minimum Cost', url: 'https://leetcode.com/problems/connecting-cities-with-minimum-cost/', difficulty: 'Medium', hint: 'Direct Kruskal’s MST; return -1 if used edges < n - 1.' },
    ],
    relatedPatterns: ['union-find', 'dijkstra', 'kadane-greedy'],
  },
];
