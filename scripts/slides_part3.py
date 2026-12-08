"""
Slide renderers for Track 5 (Backtracking & Graphs) and Track 6 (Dynamic Programming).
Patterns 17..26.
"""

from __future__ import annotations
from typing import Dict
from slide_primitives import SlideCanvas, FONT_MONO, WIDTH


def make_slides_part3(out_dir: str) -> Dict[str, dict]:
    manifest: Dict[str, dict] = {}

    def run(pid: str, track: str, title: str, accent: str, preview_idx: int, steps: list) -> None:
        total = len(steps)
        entries = []
        for idx, (headline, caption, draw_fn) in enumerate(steps, start=1):
            c = SlideCanvas(track, title, idx, total, headline, accent=accent)
            draw_fn(c)
            rel = f"/slides/{pid}/step-{idx:02d}.png"
            c.save(f"{out_dir}/{pid}/step-{idx:02d}.png")
            entries.append({"image": rel, "title": headline, "caption": caption})
        manifest[pid] = {
            "previewImage": entries[min(preview_idx, total - 1)]["image"],
            "steps": entries,
        }

    # ------------------------------------------------------------------
    # 17. BACKTRACKING (Subsets of [1, 2])
    # ------------------------------------------------------------------
    bt_pos = {
        "r": (480, 185),
        "1": (315, 315), "e": (645, 315),
        "12": (225, 445), "1x": (405, 445), "2": (555, 445), "ex": (735, 445),
    }
    bt_lbl = {"r": "[]", "1": "[1]", "e": "[]", "12": "[1,2]", "1x": "[1]", "2": "[2]", "ex": "[]"}
    bt_edges = [
        ("r", "1", "+1"), ("r", "e", "skip"),
        ("1", "12", "+2"), ("1", "1x", "skip"),
        ("e", "2", "+2"), ("e", "ex", "skip"),
    ]
    def bt_step(nst: Dict[str, str], est: Dict[str, str], path: str, results: list, hud: list):
        def draw(c: SlideCanvas):
            nodes = [(k, x, y, bt_lbl[k], nst.get(k, "default"), None) for k, (x, y) in bt_pos.items()]
            edges = [(u, v, lbl, True, est.get(f"{u}-{v}", "muted"), 0.0) for u, v, lbl in bt_edges]
            c.draw_node_graph(nodes, edges, node_r=27)
            c.draw_side_panel(840, 155, 290, 345, "Collected Subsets", [(r, "leaf", "mint") for r in results] or [("(exploring...)", "", "dim")], accent="mint")
            c.draw_hud([("nums = [1, 2]", "default"), (f"path = {path}", "peach")] + hud)
        return draw

    run("backtracking", "Track 05 · Graphs & Search", "Backtracking (Subsets)", "rose", 2, [
        (
            "Start at root with empty path [] -> CHOOSE 1",
            "Every backtracking call follows 3 steps: Choose an option -> Explore recursively -> Undo (pop_back) to try the next branch.",
            bt_step({"r": "cyan", "1": "peach"}, {"r-1": "peach"}, "[1]", [], [("Action: path.push_back(1)", "peach")]),
        ),
        (
            "CHOOSE 2 -> hit leaf [1, 2] and record!",
            "Reaching idx == nums.size() means all decisions are made. Snapshot path [1, 2] into ans[].",
            bt_step({"r": "cyan", "1": "cyan", "12": "mint"}, {"r-1": "cyan", "1-12": "mint"}, "[1, 2]", ["[1, 2]"], [("RECORD [1, 2]", "mint")]),
        ),
        (
            "UNDO (pop 2) -> backtrack to [1] -> take SKIP branch -> record [1]",
            "Popping 2 restores path back to [1] in O(1) without copying arrays. Explore the skip-2 branch to record [1].",
            bt_step({"r": "cyan", "1": "peach", "12": "mint", "1x": "mint"}, {"r-1": "cyan", "1-1x": "peach"}, "[1]", ["[1, 2]", "[1]"], [("Action: path.pop_back()", "rose"), ("RECORD [1]", "mint")]),
        ),
        (
            "UNDO (pop 1) -> explore right half -> all 2^n = 4 subsets found!",
            "Backtracking systematically visits all 2^n leaves cleanly using only O(n) recursion stack space.",
            bt_step({"r": "mint", "1": "mint", "e": "mint", "12": "mint", "1x": "mint", "2": "mint", "ex": "mint"}, {"r-e": "mint", "e-2": "mint", "e-ex": "mint"}, "[]", ["[1, 2]", "[1]", "[2]", "[]"], [("TOTAL: 4 subsets", "mint_solid"), ("Time: O(n * 2^n)", "cyan")]),
        ),
    ])

    # ------------------------------------------------------------------
    # 18. GRAPH BFS (Unweighted Shortest Path from S=0)
    # ------------------------------------------------------------------
    gbfs_pos = {
        "0": (210, 290), "1": (395, 195), "2": (395, 385),
        "3": (595, 195), "4": (595, 385), "5": (775, 290),
    }
    gbfs_edges = [("0", "1"), ("0", "2"), ("1", "3"), ("2", "4"), ("1", "4"), ("3", "5"), ("4", "5")]
    def gbfs_step(nst: Dict[str, str], badges: Dict[str, str], est: Dict[str, str], q_items: list, hud: list):
        def draw(c: SlideCanvas):
            nodes = [(k, x, y, k, nst.get(k, "default"), badges.get(k)) for k, (x, y) in gbfs_pos.items()]
            edges = [(u, v, None, False, est.get(f"{u}-{v}", "muted"), 0.0) for u, v in gbfs_edges]
            c.draw_node_graph(nodes, edges, node_r=26)
            c.draw_side_panel(860, 155, 270, 305, "Distance dist[]", [(f"node {k}", badges.get(k, "inf"), nst.get(k, "default")) for k in ["0", "1", "2", "3", "4", "5"]], accent="cyan")
            c.draw_queue_strip(85, 466, 750, "BFS Queue", q_items, accent="cyan")
            c.draw_hud(hud)
        return draw

    run("graph-bfs", "Track 05 · Graphs & Search", "Graph BFS (Shortest Unweighted)", "rose", 2, [
        (
            "Start at source node 0: dist[0] = 0, push 0 into queue",
            "Mark source visited immediately upon enqueuing so no node is pushed twice. BFS explores in concentric distance waves.",
            gbfs_step({"0": "peach"}, {"0": "d=0"}, {}, [("0 (d=0)", "peach")], [("Wave 0", "cyan"), ("Guarantee: shortest hops", "mint")]),
        ),
        (
            "Pop 0 -> discover Wave 1 neighbors: nodes 1 and 2 (dist = 1)",
            "All nodes 1 hop from 0 enter the queue before any 2-hop node is processed.",
            gbfs_step({"0": "mint", "1": "cyan", "2": "cyan"}, {"0": "d=0", "1": "d=1", "2": "d=1"}, {"0-1": "cyan", "0-2": "cyan"}, [("1 (d=1)", "cyan"), ("2 (d=1)", "cyan")], [("Popped: 0", "mint"), ("Enqueued: 1, 2", "cyan")]),
        ),
        (
            "Pop 1 & 2 -> discover Wave 2 neighbors: nodes 3 and 4 (dist = 2)",
            "Node 4 is discovered via 1 (dist=2). When 2 later checks neighbor 4, 4 is already visited so it's skipped.",
            gbfs_step({"0": "mint", "1": "mint", "2": "mint", "3": "peach", "4": "peach"}, {"0": "d=0", "1": "d=1", "2": "d=1", "3": "d=2", "4": "d=2"}, {"0-1": "mint", "0-2": "mint", "1-3": "peach", "1-4": "peach"}, [("3 (d=2)", "peach"), ("4 (d=2)", "peach")], [("Wave 2 discovered", "peach"), ("Skipped already visited 4", "dim")]),
        ),
        (
            "Pop 3 -> reach target node 5 at shortest distance dist[5] = 3!",
            "First time BFS reaches node 5 is guaranteed to be the shortest path in an unweighted graph. Time: O(V + E).",
            gbfs_step({"0": "mint", "1": "mint", "2": "mint", "3": "mint", "4": "mint", "5": "mint"}, {"0": "d=0", "1": "d=1", "2": "d=1", "3": "d=2", "4": "d=2", "5": "d=3"}, {"0-1": "mint", "1-3": "mint", "3-5": "mint"}, [], [("SHORTEST 0->5 = 3 hops", "mint_solid"), ("Time: O(V + E)", "cyan")]),
        ),
    ])

    # ------------------------------------------------------------------
    # 19. GRAPH DFS & CYCLE DETECTION (3-Color Directed Graph)
    # ------------------------------------------------------------------
    gdfs_pos = {"0": (230, 300), "1": (450, 195), "2": (680, 300), "3": (450, 415)}
    gdfs_edges = [("0", "1"), ("1", "2"), ("2", "3"), ("3", "1")]
    def gdfs_step(nst: Dict[str, str], badges: Dict[str, str], est: Dict[str, str], legend: list, hud: list):
        def draw(c: SlideCanvas):
            nodes = [(k, x, y, k, nst.get(k, "default"), badges.get(k)) for k, (x, y) in gdfs_pos.items()]
            edges = [(u, v, None, True, est.get(f"{u}-{v}", "muted"), 0.0) for u, v in gdfs_edges]
            c.draw_node_graph(nodes, edges, node_r=28)
            c.draw_side_panel(825, 165, 305, 310, "3-Color DFS State", legend, accent="rose")
            c.draw_hud(hud)
        return draw

    run("graph-dfs", "Track 05 · Graphs & Search", "Graph DFS & Cycle Detection", "rose", 2, [
        (
            "Start DFS at node 0: mark state = 1 (VISITING / on stack)",
            "Directed cycle detection needs 3 states: 0 = Unvisited, 1 = Visiting (currently on recursion stack), 2 = Done.",
            gdfs_step({"0": "peach"}, {"0": "state=1"}, {}, [("0 : Unvisited", "1, 2, 3", "default"), ("1 : Visiting (Stack)", "0", "peach"), ("2 : Done (Safe)", "none", "mint"), ("Stack: [0]", "", "peach")], [("curr = 0", "peach"), ("Color[0] = 1", "peach")]),
        ),
        (
            "Dive deeper: 0 -> 1 -> 2 -> 3 (all marked state = 1)",
            "Nodes 0, 1, 2, 3 are all actively on the current DFS call stack (marked Peach = state 1).",
            gdfs_step({"0": "peach", "1": "peach", "2": "peach", "3": "peach"}, {"0": "1", "1": "1", "2": "1", "3": "1"}, {"0-1": "peach", "1-2": "peach", "2-3": "peach"}, [("0 : Unvisited", "none", "default"), ("1 : Visiting (Stack)", "0,1,2,3", "peach"), ("2 : Done (Safe)", "none", "mint"), ("Stack: [0,1,2,3]", "", "peach")], [("Active path: 0->1->2->3", "peach")]),
        ),
        (
            "Edge 3 -> 1 hits a state=1 ancestor -> BACK EDGE = CYCLE!",
            "Because neighbor 1 is STILL on the current recursion stack (state == 1), edge 3 -> 1 closes a directed cycle 1 -> 2 -> 3 -> 1!",
            gdfs_step({"0": "cyan", "1": "rose", "2": "rose", "3": "rose"}, {"0": "1", "1": "IN STACK!", "2": "1", "3": "curr"}, {"0-1": "cyan", "1-2": "rose", "2-3": "rose", "3-1": "rose"}, [("Edge 3 -> 1", "state[1]==1", "rose"), ("Back Edge Found!", "CYCLE", "rose"), ("Time: O(V + E)", "", "cyan")], [("CYCLE DETECTED: 1->2->3->1", "rose_solid"), ("Return true", "rose")]),
        ),
    ])

    # ------------------------------------------------------------------
    # 20. TOPOLOGICAL SORT (Kahn's BFS Algorithm)
    # ------------------------------------------------------------------
    topo_pos = {"0": (185, 220), "1": (185, 390), "2": (420, 305), "3": (645, 220), "4": (645, 390)}
    topo_edges = [("0", "2"), ("1", "2"), ("2", "3"), ("2", "4"), ("3", "4")]
    def topo_step(nst: Dict[str, str], indeg: Dict[str, int], est: Dict[str, str], q_items: list, order: list, hud: list):
        def draw(c: SlideCanvas):
            nodes = [(k, x, y, k, nst.get(k, "default"), f"in={indeg[k]}") for k, (x, y) in topo_pos.items()]
            edges = [(u, v, None, True, est.get(f"{u}-{v}", "muted"), 32.0 if (u, v) == ("3", "4") else 0.0) for u, v in topo_edges]
            c.draw_node_graph(nodes, edges, node_r=26)
            c.draw_side_panel(800, 150, 330, 290, "Topo Order Output", [(f"#{i+1}", f"node {v}", "mint") for i, v in enumerate(order)] or [("(building...)", "", "dim")], accent="mint")
            c.draw_queue_strip(85, 466, 1045, "In-Deg 0 Queue", q_items, accent="cyan")
            c.draw_hud(hud)
        return draw

    run("topological-sort", "Track 05 · Graphs & Search", "Topological Sort (Kahn's BFS)", "rose", 2, [
        (
            "Compute in-degrees; enqueue all nodes with in-degree == 0",
            "Nodes 0 and 1 have zero prerequisites (in-degree = 0), so they can execute first. Push [0, 1] into the queue.",
            topo_step({"0": "cyan", "1": "cyan"}, {"0": 0, "1": 0, "2": 2, "3": 1, "4": 2}, {}, [("0", "cyan"), ("1", "cyan")], [], [("Ready: indeg == 0", "cyan"), ("order = []", "default")]),
        ),
        (
            "Pop 0 & 1 -> decrement in-degree of neighbor 2 (2 -> 0)!",
            "Removing 0 and 1 satisfies both prerequisites of node 2! Its in-degree hits 0, so enqueue 2.",
            topo_step({"0": "mint", "1": "mint", "2": "peach"}, {"0": 0, "1": 0, "2": 0, "3": 1, "4": 2}, {"0-2": "mint", "1-2": "mint"}, [("2", "peach")], ["0", "1"], [("order = [0, 1]", "mint"), ("2 unlocked!", "peach")]),
        ),
        (
            "Pop 2 -> decrement 3 (1->0) and 4 (2->1); enqueue 3",
            "Node 3 now has in-degree 0 and enters the queue. Node 4 still waits on edge 3 -> 4 (in-degree = 1).",
            topo_step({"0": "mint", "1": "mint", "2": "mint", "3": "cyan"}, {"0": 0, "1": 0, "2": 0, "3": 0, "4": 1}, {"0-2": "mint", "1-2": "mint", "2-3": "cyan", "2-4": "cyan"}, [("3", "cyan")], ["0", "1", "2"], [("order = [0, 1, 2]", "mint"), ("4 still needs 3", "peach")]),
        ),
        (
            "Pop 3 -> unlock 4 -> pop 4! Valid order [0, 1, 2, 3, 4]",
            "All 5 nodes processed (order.size() == V), proving the graph is a DAG. If order.size() < V, a cycle exists!",
            topo_step({"0": "mint", "1": "mint", "2": "mint", "3": "mint", "4": "mint"}, {"0": 0, "1": 0, "2": 0, "3": 0, "4": 0}, {f"{u}-{v}": "mint" for u, v in topo_edges}, [], ["0", "1", "2", "3", "4"], [("TOPO ORDER: [0,1,2,3,4]", "mint_solid"), ("DAG verified!", "cyan")]),
        ),
    ])

    # ------------------------------------------------------------------
    # 21. DIJKSTRA'S SHORTEST PATH (Weighted non-negative graph)
    # ------------------------------------------------------------------
    dij_pos = {"A": (175, 310), "B": (405, 195), "C": (405, 425), "D": (655, 310)}
    dij_edges = [("A", "B", "4"), ("A", "C", "1"), ("C", "B", "2"), ("B", "D", "1"), ("C", "D", "5")]
    def dij_step(nst: Dict[str, str], dist: Dict[str, str], est: Dict[str, str], pq_rows: list, hud: list):
        def draw(c: SlideCanvas):
            nodes = [(k, x, y, k, nst.get(k, "default"), f"d={dist[k]}") for k, (x, y) in dij_pos.items()]
            edges = [(u, v, w, True, est.get(f"{u}-{v}", "muted"), 0.0) for u, v, w in dij_edges]
            c.draw_node_graph(nodes, edges, node_r=28)
            c.draw_side_panel(790, 155, 340, 335, "Min-Heap PQ (dist, node)", pq_rows, accent="peach")
            c.draw_hud(hud)
        return draw

    run("dijkstra", "Track 05 · Graphs & Search", "Dijkstra's Shortest Path", "rose", 2, [
        (
            "Initialize dist[A]=0, others=inf; push (0, A) into Min-Heap",
            "Dijkstra greedily settles the closest unvisited node using a min-priority queue. Works only for non-negative edge weights.",
            dij_step({"A": "peach"}, {"A": "0", "B": "inf", "C": "inf", "D": "inf"}, {}, [("(0, A)", "top", "peach")], [("Source = A", "peach"), ("All weights >= 0", "cyan")]),
        ),
        (
            "Pop (0, A): relax A->B (d=4) and A->C (d=1)",
            "Settle A. Push candidate distances (1, C) and (4, B). Min-heap puts C (dist=1) on top!",
            dij_step({"A": "mint", "B": "cyan", "C": "peach"}, {"A": "0", "B": "4", "C": "1", "D": "inf"}, {"A-B": "cyan", "A-C": "peach"}, [("(1, C)", "pop next", "peach"), ("(4, B)", "queued", "cyan")], [("Settled: {A}", "mint"), ("Next min: C (1)", "peach")]),
        ),
        (
            "Pop (1, C): relax C->B (1+2=3 < 4!) and C->D (1+5=6)",
            "Going A->C->B costs 3, beating direct A->B (4)! Update dist[B]=3 and push (3, B). Stale (4, B) will be skipped later.",
            dij_step({"A": "mint", "C": "mint", "B": "peach", "D": "cyan"}, {"A": "0", "B": "3", "C": "1", "D": "6"}, {"A-C": "mint", "C-B": "peach", "C-D": "cyan"}, [("(3, B)", "pop next", "peach"), ("(4, B)", "stale", "dim"), ("(6, D)", "queued", "cyan")], [("Improved B: 4 -> 3!", "peach"), ("Settled: {A, C}", "mint")]),
        ),
        (
            "Pop (3, B): relax B->D (3+1=4 < 6!) -> Shortest paths done!",
            "A->C->B->D gives dist[D] = 4! Stale entries (4,B) and (6,D) fail `if (d > dist[u]) continue;` and are ignored. Time: O((V+E) log V).",
            dij_step({"A": "mint", "C": "mint", "B": "mint", "D": "mint"}, {"A": "0", "B": "3", "C": "1", "D": "4"}, {"A-C": "mint", "C-B": "mint", "B-D": "mint"}, [("dist[A] = 0", "settled", "mint"), ("dist[C] = 1", "settled", "mint"), ("dist[B] = 3", "settled", "mint"), ("dist[D] = 4", "settled", "mint")], [("SHORTEST A->D = 4", "mint_solid"), ("Time: O((V+E) log V)", "cyan")]),
        ),
    ])

    # ------------------------------------------------------------------
    # 22. UNION-FIND (Disjoint Set Union with Path Compression)
    # ------------------------------------------------------------------
    def uf_step(nodes: list, edges: list, parents: list, hud: list, note: str):
        def draw(c: SlideCanvas):
            c.draw_node_graph(nodes, edges, node_r=25)
            c.draw_array(parents, y=428, cell_w=78, cell_h=54, gap=14, states={i: ("mint" if parents[i] == i else "cyan") for i in range(len(parents))}, label_left="parent", center_x=600)
            c.draw_pill(970, 215, note, state="peach", font_size=13, align="center", pad_x=14, pad_y=6)
            c.draw_hud(hud)
        return draw

    run("union-find", "Track 05 · Graphs & Search", "Union-Find (DSU)", "rose", 2, [
        (
            "Initialize: every node is its own root (parent[i] = i)",
            "We start with 5 disjoint components {0}, {1}, {2}, {3}, {4}. Each find(x) returns x itself.",
            uf_step(
                [(str(i), 210 + i * 145, 250, str(i), "mint", "root") for i in range(5)], [],
                [0, 1, 2, 3, 4], [("components = 5", "cyan"), ("parent[i] = i", "mint")], "5 separate singleton sets",
            ),
        ),
        (
            "union(0, 1) and union(1, 2) -> merge into component rooted at 0",
            "Attach smaller-rank root under larger-rank root. Now 0, 1, and 2 share root 0.",
            uf_step(
                [("0", 300, 195, "0", "mint", "root"), ("1", 230, 300, "1", "cyan", None), ("2", 370, 300, "2", "cyan", None),
                 ("3", 580, 250, "3", "mint", "root"), ("4", 720, 250, "4", "mint", "root")],
                [("1", "0", None, True, "cyan", 0.0), ("2", "0", None, True, "cyan", 0.0)],
                [0, 0, 0, 3, 4], [("components = 3", "cyan"), ("find(2) == find(0)", "mint")], "Union by rank keeps trees flat",
            ),
        ),
        (
            "union(3, 4), then union(2, 4): find(2)=0, find(4)=3 -> link 3 -> 0!",
            "Merging components {0,1,2} and {3,4} points root 3 to root 0. Path compression flattens 4 -> 0 directly on next find(4)!",
            uf_step(
                [("0", 420, 185, "0", "mint", "root"), ("1", 260, 300, "1", "cyan", None), ("2", 370, 300, "2", "cyan", None),
                 ("3", 500, 300, "3", "peach", None), ("4", 620, 300, "4", "peach", "compressed!")],
                [("1", "0", None, True, "cyan", 0.0), ("2", "0", None, True, "cyan", 0.0), ("3", "0", None, True, "peach", 0.0), ("4", "0", None, True, "mint", -25.0)],
                [0, 0, 0, 0, 0], [("components = 1", "mint_solid"), ("Amortized O(alpha(N)) ~ O(1)", "peach")], "Path compression: parent[x] = find(parent[x])",
            ),
        ),
    ])

    # ------------------------------------------------------------------
    # 23. MINIMUM SPANNING TREE (Kruskal's Algorithm)
    # ------------------------------------------------------------------
    mst_pos = {"0": (200, 220), "1": (470, 195), "2": (200, 415), "3": (470, 415), "4": (685, 305)}
    mst_edges = [("0", "1", "1"), ("2", "3", "2"), ("0", "2", "3"), ("1", "3", "4"), ("1", "4", "5"), ("3", "4", "6")]
    def mst_step(nst: Dict[str, str], est: Dict[str, str], rows: list, cost: int, hud: list):
        def draw(c: SlideCanvas):
            nodes = [(k, x, y, k, nst.get(k, "default"), None) for k, (x, y) in mst_pos.items()]
            edges = [(u, v, w, False, est.get(f"{u}-{v}", "muted"), 0.0) for u, v, w in mst_edges]
            c.draw_node_graph(nodes, edges, node_r=25)
            c.draw_side_panel(790, 150, 340, 345, "Sorted Edges (w: u-v)", rows, accent="peach")
            c.draw_hud([(f"MST Cost = {cost}", "mint")] + hud)
        return draw

    run("mst-kruskal", "Track 05 · Graphs & Search", "MST (Kruskal's + DSU)", "rose", 2, [
        (
            "Sort all edges by weight ascending; take lightest (0-1, w=1) & (2-3, w=2)",
            "Kruskal's greedily picks the cheapest edge that does NOT form a cycle (checked in ~O(1) via Union-Find).",
            mst_step({"0": "mint", "1": "mint", "2": "mint", "3": "mint"}, {"0-1": "mint", "2-3": "mint"},
                     [("w=1 : 0 - 1", "TAKE", "mint"), ("w=2 : 2 - 3", "TAKE", "mint"), ("w=3 : 0 - 2", "next", "peach"), ("w=4 : 1 - 3", "wait", "default"), ("w=5 : 1 - 4", "wait", "default"), ("w=6 : 3 - 4", "wait", "default")],
                     3, [("Edges taken: 2 / 4", "cyan")]),
        ),
        (
            "Take (0-2, w=3) -> SKIP (1-3, w=4) because it forms a cycle!",
            "After adding 0-2, nodes {0,1,2,3} are connected. Checking 1-3 sees find(1) == find(3), so skip it to avoid a cycle!",
            mst_step({"0": "mint", "1": "mint", "2": "mint", "3": "mint"}, {"0-1": "mint", "2-3": "mint", "0-2": "mint", "1-3": "rose"},
                     [("w=1 : 0 - 1", "TAKE", "mint"), ("w=2 : 2 - 3", "TAKE", "mint"), ("w=3 : 0 - 2", "TAKE", "mint"), ("w=4 : 1 - 3", "CYCLE! SKIP", "rose"), ("w=5 : 1 - 4", "next", "peach"), ("w=6 : 3 - 4", "wait", "default")],
                     6, [("find(1)==find(3) -> SKIP", "rose"), ("Edges: 3 / 4", "cyan")]),
        ),
        (
            "Take (1-4, w=5) -> V-1 = 4 edges chosen! Total MST Cost = 11",
            "All 5 vertices are now connected with minimum total weight 1 + 2 + 3 + 5 = 11. Stop early once edges == V - 1!",
            mst_step({"0": "mint", "1": "mint", "2": "mint", "3": "mint", "4": "mint"}, {"0-1": "mint", "2-3": "mint", "0-2": "mint", "1-3": "dim", "1-4": "mint", "3-4": "dim"},
                     [("w=1 : 0 - 1", "TAKE", "mint"), ("w=2 : 2 - 3", "TAKE", "mint"), ("w=3 : 0 - 2", "TAKE", "mint"), ("w=4 : 1 - 3", "SKIP", "dim"), ("w=5 : 1 - 4", "TAKE", "mint"), ("w=6 : 3 - 4", "STOP", "dim")],
                     11, [("MST COMPLETE (V-1=4)", "mint_solid"), ("Time: O(E log E)", "cyan")]),
        ),
    ])

    # ------------------------------------------------------------------
    # 24. 1D DYNAMIC PROGRAMMING (House Robber)
    # ------------------------------------------------------------------
    hr_nums = [2, 7, 9, 3, 1]
    def dp1d_step(dp_vals: list, cur: int, st: Dict[int, str], arrows: list, hud: list, formula: str):
        def draw(c: SlideCanvas):
            c.draw_array(hr_nums, y=185, cell_w=92, cell_h=58, gap=16, states={cur: "peach"}, label_left="nums", show_indices=False)
            centers = c.draw_array(dp_vals, y=335, cell_w=92, cell_h=64, gap=16, states=st, label_left="dp  ")
            for src, dst, col in arrows:
                sx, sy = centers[src]
                ex, ey = centers[dst]
                c.draw_curved_arrow(sx, sy - 34, (sx + ex) / 2, sy - 86, ex, ey - 36, color=col, width=2.6, head=9)
            c.draw_pill(WIDTH / 2, 472, formula, state="peach", font_size=14, align="center", pad_x=16, pad_y=6)
            c.draw_hud(hud)
        return draw

    run("dp-1d", "Track 06 · Dynamic Programming", "1D Dynamic Programming", "peach", 2, [
        (
            "Base cases: dp[0] = 2, dp[1] = max(2, 7) = 7",
            "Define state: dp[i] = max loot from houses 0..i without robbing two adjacent houses.",
            dp1d_step([2, 7, "?", "?", "?"], 1, {0: "cyan", 1: "cyan", 2: "dim", 3: "dim", 4: "dim"}, [], [("dp[0] = 2", "cyan"), ("dp[1] = 7", "cyan")], "Recurrence: dp[i] = max(dp[i-1], dp[i-2] + nums[i])"),
        ),
        (
            "Compute dp[2]: max(skip=7, rob=dp[0]+9 = 11) -> 11!",
            "Robbing house 2 adds 9 to dp[0]=2 (11), beating skipping house 2 (dp[1]=7).",
            dp1d_step([2, 7, 11, "?", "?"], 2, {0: "cyan", 1: "rose", 2: "mint", 3: "dim", 4: "dim"}, [(0, 2, "mint"), (1, 2, "rose")], [("skip = 7", "rose"), ("rob = 2 + 9 = 11", "mint")], "dp[2] = max(7, 2 + 9) = 11"),
        ),
        (
            "Compute dp[3]: max(skip=11, rob=7+3=10) -> 11",
            "Skipping house 3 keeps 11, which beats robbing house 3 (7+3=10).",
            dp1d_step([2, 7, 11, 11, "?"], 3, {0: "default", 1: "rose", 2: "mint", 3: "mint", 4: "dim"}, [(1, 3, "rose"), (2, 3, "mint")], [("skip = 11", "mint"), ("rob = 7 + 3 = 10", "rose")], "dp[3] = max(11, 7 + 3) = 11"),
        ),
        (
            "Compute dp[4]: max(skip=11, rob=11+1=12) -> Answer = 12!",
            "Since dp[i] only looks back 2 steps, we can compress the whole dp[] array into just two variables (prev2, prev1) for O(1) space!",
            dp1d_step([2, 7, 11, 11, 12], 4, {0: "default", 1: "default", 2: "cyan", 3: "rose", 4: "mint"}, [(2, 4, "mint"), (3, 4, "rose")], [("MAX LOOT = 12", "mint_solid"), ("Space optimizable to O(1)!", "cyan")], "dp[4] = max(11, 11 + 1) = 12"),
        ),
    ])

    # ------------------------------------------------------------------
    # 25. 0/1 KNAPSACK DP (Items: (w=1,v=1), (w=2,v=6), (w=3,v=10), Cap=4)
    # ------------------------------------------------------------------
    ks_cols = ["w=0", "w=1", "w=2", "w=3", "w=4"]
    ks_rows = ["0 items", "i1(1,1)", "i2(2,6)", "i3(3,10)"]
    def ks_step(grid: list, st: dict, arrows: list, note: str, hud: list):
        def draw(c: SlideCanvas):
            c.draw_dp_matrix(ks_rows, ks_cols, grid, states=st, arrows=arrows, x0=275, y0=175, cell_w=125, cell_h=64)
            c.draw_pill(WIDTH / 2, 476, note, state="peach", font_size=13.5, align="center", pad_x=16, pad_y=6)
            c.draw_hud(hud)
        return draw

    run("dp-knapsack", "Track 06 · Dynamic Programming", "0/1 & Unbounded Knapsack", "peach", 2, [
        (
            "Initialize row 0 (0 items -> value 0) and fill item 1 (w=1, v=1)",
            "dp[i][w] = max value using first i items within capacity w. Item 1 fits any capacity >= 1.",
            ks_step(
                [[0, 0, 0, 0, 0], [0, 1, 1, 1, 1], [0, "-", "-", "-", "-"], [0, "-", "-", "-", "-"]],
                {(1, 1): "cyan", (1, 2): "cyan", (1, 3): "cyan", (1, 4): "cyan"}, [],
                "For each item: dp[i][w] = max(skip: dp[i-1][w], take: val + dp[i-1][w-wt])",
                [("Capacity W = 4", "default"), ("Item 1: wt=1, val=1", "cyan")],
            ),
        ),
        (
            "Fill Item 2 (w=2, v=6): at cap=3, take gives 6 + dp[1][1] = 7!",
            "Taking item 2 uses 2 capacity and looks diagonally left to dp[1][3-2]=1 -> total 7, beating skip (1).",
            ks_step(
                [[0, 0, 0, 0, 0], [0, 1, 1, 1, 1], [0, 1, 6, 7, 7], [0, "-", "-", "-", "-"]],
                {(1, 1): "cyan", (1, 3): "rose", (2, 3): "mint", (2, 2): "peach", (2, 4): "peach"},
                [((1, 1), (2, 3), "mint"), ((1, 3), (2, 3), "rose")],
                "dp[2][3] = max(skip=1, take=6 + dp[1][1]=7) = 7",
                [("Item 2: wt=2, val=6", "peach"), ("Best at cap 3 = 7", "mint")],
            ),
        ),
        (
            "Fill Item 3 (w=3, v=10): at cap=4, take gives 10 + dp[2][1] = 11!",
            "0/1 Knapsack compresses to 1D by iterating capacity BACKWARDS (W down to wt). Iterate FORWARDS for Unbounded Knapsack!",
            ks_step(
                [[0, 0, 0, 0, 0], [0, 1, 1, 1, 1], [0, 1, 6, 7, 7], [0, 1, 6, 10, 11]],
                {(2, 1): "cyan", (2, 4): "rose", (3, 4): "mint", (3, 3): "peach"},
                [((2, 1), (3, 4), "mint"), ((2, 4), (3, 4), "rose")],
                "1D Space Trick: 0/1 loops w=W..wt (reverse); Unbounded loops w=wt..W (forward)",
                [("MAX VALUE = 11", "mint_solid"), ("Items {1, 3}: wt=4, val=11", "cyan")],
            ),
        ),
    ])

    # ------------------------------------------------------------------
    # 26. 2D GRID & STRING DP (LCS of "ACE" and "ABCDE" -> shortened "ACE" vs "ABCE")
    # ------------------------------------------------------------------
    lcs_cols = ["\"\"", "A", "B", "C", "E"]
    lcs_rows = ["\"\"", "A", "C", "E"]
    def lcs_step(grid: list, st: dict, arrows: list, note: str, hud: list):
        def draw(c: SlideCanvas):
            c.draw_dp_matrix(lcs_rows, lcs_cols, grid, states=st, arrows=arrows, x0=275, y0=175, cell_w=125, cell_h=64)
            c.draw_pill(WIDTH / 2, 476, note, state="peach", font_size=13.5, align="center", pad_x=16, pad_y=6)
            c.draw_hud(hud)
        return draw

    run("dp-2d-lcs", "Track 06 · Dynamic Programming", "2D String / Grid DP (LCS)", "peach", 2, [
        (
            "Initialize 0-borders for empty prefixes; match 'A' == 'A' diagonally!",
            "When s1[i-1] == s2[j-1], extend the diagonal subproblem: dp[i][j] = 1 + dp[i-1][j-1].",
            lcs_step(
                [[0, 0, 0, 0, 0], [0, 1, 1, 1, 1], [0, "-", "-", "-", "-"], [0, "-", "-", "-", "-"]],
                {(0, 0): "cyan", (1, 1): "mint", (1, 2): "default", (1, 3): "default", (1, 4): "default"},
                [((0, 0), (1, 1), "mint")],
                "Match ('A'=='A'): take diagonal + 1  ->  dp[1][1] = 1 + 0 = 1",
                [("s1 = \"ACE\"", "peach"), ("s2 = \"ABCE\"", "cyan"), ("Match -> diag + 1", "mint")],
            ),
        ),
        (
            "Row 'C': mismatch at 'B' takes max(up, left); match at 'C' jumps to 2!",
            "When characters differ, inherit the best prefix without one character: max(dp[i-1][j], dp[i][j-1]).",
            lcs_step(
                [[0, 0, 0, 0, 0], [0, 1, 1, 1, 1], [0, 1, 1, 2, 2], [0, "-", "-", "-", "-"]],
                {(1, 2): "cyan", (2, 1): "rose", (2, 2): "peach", (2, 3): "mint"},
                [((1, 2), (2, 3), "mint"), ((1, 2), (2, 2), "peach"), ((2, 1), (2, 2), "rose")],
                "Mismatch: max(up, left)  |  Match ('C'=='C'): dp[1][2] + 1 = 2",
                [("dp[2][2] = max(1,1) = 1", "peach"), ("dp[2][3] = 1 + 1 = 2", "mint")],
            ),
        ),
        (
            "Row 'E': match 'E' == 'E' at bottom-right -> LCS length = 3 (\"ACE\")!",
            "The bottom-right cell dp[m][n] = 3 gives the full LCS length in O(m * n) time. Trace diagonal matches to reconstruct \"ACE\".",
            lcs_step(
                [[0, 0, 0, 0, 0], [0, 1, 1, 1, 1], [0, 1, 1, 2, 2], [0, 1, 1, 2, 3]],
                {(1, 1): "mint", (2, 3): "mint", (3, 4): "mint", (2, 3): "mint"},
                [((0, 0), (1, 1), "mint"), ((1, 2), (2, 3), "mint"), ((2, 3), (3, 4), "mint")],
                "Final Answer: dp[3][4] = 3  ->  LCS = \"ACE\"",
                [("LCS LENGTH = 3", "mint_solid"), ("Time: O(m * n)", "cyan")],
            ),
        ),
    ])

    return manifest
