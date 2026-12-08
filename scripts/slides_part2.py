"""
Slide renderers for Track 3 (Lists & Heaps) and Track 4 (Trees & Tries).
Patterns 10..16.
"""

from __future__ import annotations
from typing import Dict
from slide_primitives import SlideCanvas, FONT_MONO, WIDTH


def make_slides_part2(out_dir: str) -> Dict[str, dict]:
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
    # 10. IN-PLACE LINKED LIST REVERSAL
    # ------------------------------------------------------------------
    rev_vals = [1, 2, 3, 4]
    def rev_step(prev_i: int, curr_i: int, nxt_i: int | None, edges: Dict[int, str], st: Dict[int, str], hud: list, note: str):
        def draw(c: SlideCanvas):
            top = [(prev_i, "prev", "mint"), (curr_i, "curr", "peach")]
            if nxt_i is not None:
                top.append((nxt_i, "next", "cyan"))
            c.draw_linked_list(rev_vals, y=300, node_r=34, spacing=175, states=st, edges=edges, top_pointers=top, null_left=True, null_right=True)
            c.draw_pill(WIDTH / 2, 462, note, state="peach", font_size=13.5, align="center", pad_x=16, pad_y=6)
            c.draw_hud(hud)
        return draw

    run("linked-list-reversal", "Track 03 · Lists & Heaps", "In-Place Linked List Reversal", "rose", 2, [
        (
            "Initialize prev = NULL, curr = head (node 1)",
            "Before redirecting curr->next, always save nxt = curr->next so you don't lose the rest of the list.",
            rev_step(-1, 0, 1, {0: "right", 1: "right", 2: "right"}, {0: "peach", 1: "cyan"}, [("prev = NULL", "mint"), ("curr = 1", "peach"), ("next = 2", "cyan")], "Save next = curr->next before flipping pointer"),
        ),
        (
            "Flip node 1's pointer to prev (NULL), then advance",
            "Execute curr->next = prev (1 now points to NULL). Then slide prev = curr and curr = next.",
            rev_step(0, 1, 2, {-1: "left", 0: "none", 1: "right", 2: "right"}, {0: "mint", 1: "peach", 2: "cyan"}, [("1 -> NULL", "mint"), ("prev = 1", "mint"), ("curr = 2", "peach")], "1 is reversed; advance prev & curr forward"),
        ),
        (
            "Flip node 2 -> 1 and advance to node 3",
            "Save next=3, set 2->next = 1, then move prev=2 and curr=3. Reversed prefix grows while original suffix shrinks.",
            rev_step(1, 2, 3, {-1: "left", 0: "active_left", 1: "none", 2: "right"}, {0: "mint", 1: "mint", 2: "peach", 3: "cyan"}, [("2 -> 1 -> NULL", "mint"), ("curr = 3", "peach"), ("next = 4", "cyan")], "Invariant: prev is head of reversed part"),
        ),
        (
            "Flip node 3 -> 2, then node 4 -> 3; curr reaches NULL",
            "When curr becomes NULL, prev points to node 4 — the new head of the reversed list! O(n) time, O(1) extra space.",
            rev_step(3, 4, None, {-1: "left", 0: "left", 1: "left", 2: "left", 3: "none"}, {0: "mint", 1: "mint", 2: "mint", 3: "mint"}, [("NEW HEAD: prev = 4", "mint_solid"), ("4 -> 3 -> 2 -> 1 -> NULL", "mint"), ("Space: O(1)", "cyan")], "Return prev when curr == NULL"),
        ),
    ])

    # ------------------------------------------------------------------
    # 11. TOP-K ELEMENTS (Min-Heap of size k=3)
    # ------------------------------------------------------------------
    tk_stream = [5, 12, 3, 9, 18, 7]
    def tk_step(idx: int, st: Dict[int, str], heap: list, hud: list, note: str):
        def draw(c: SlideCanvas):
            c.draw_array(tk_stream, y=170, cell_w=76, cell_h=56, gap=12, states=st, bottom_pointers=[(idx, f"x={tk_stream[idx]}", "cyan")], label_left="nums", center_x=430)
            # Draw min-heap tree on right
            c.draw_box(760, 145, 360, 355, fill="inset", stroke="border", radius=14, stroke_width=1.8)
            c.draw_text("MIN-HEAP (SIZE <= 3)", 940, 172, color="rose", family=FONT_MONO, size=13, bold=True, align="center", valign="middle")
            coords = [(940, 245), (855, 355), (1025, 355)]
            nodes = []
            edges = []
            for hi, (val, hst) in enumerate(heap):
                x, y = coords[hi]
                badge = "MIN (root)" if hi == 0 else None
                nodes.append((str(hi), x, y, str(val), hst, badge))
                if hi > 0:
                    edges.append(("0", str(hi), None, False, "muted", 0.0))
            if nodes:
                c.draw_node_graph(nodes, edges, node_r=28)
            c.draw_pill(430, 360, note, state="peach", font_size=13.5, align="center", pad_x=16, pad_y=6)
            c.draw_hud(hud)
        return draw

    run("top-k-elements", "Track 03 · Lists & Heaps", "Top-K Elements (Min-Heap)", "rose", 2, [
        (
            "Fill min-heap with first k=3 elements: [5, 12, 3]",
            "To find the K largest elements, maintain a MIN-heap of size K so the smallest of the top K sits at the root for O(1) comparison.",
            tk_step(2, {0: "cyan", 1: "cyan", 2: "cyan"}, [(3, "rose"), (12, "default"), (5, "default")], [("k = 3", "default"), ("heap root = 3", "rose"), ("size = 3", "cyan")], "Heap holds {3, 5, 12} with min 3 on top"),
        ),
        (
            "See 9: 9 > root(3) -> pop 3, push 9!",
            "9 beats the smallest member of our top-3 (3). Pop 3 and insert 9; heap re-balances with 5 at the root.",
            tk_step(3, {0: "cyan", 1: "cyan", 2: "dim", 3: "peach"}, [(5, "rose"), (12, "default"), (9, "peach")], [("9 > 3 -> REPLACE", "peach"), ("heap = {5, 9, 12}", "cyan")], "Evicted 3 -> top-3 is now {5, 9, 12}"),
        ),
        (
            "See 18: 18 > root(5) -> pop 5, push 18!",
            "18 enters the top-3 and evicts 5. Root becomes 9. Every push/pop costs only O(log k).",
            tk_step(4, {0: "dim", 1: "cyan", 2: "dim", 3: "cyan", 4: "mint"}, [(9, "rose"), (12, "default"), (18, "mint")], [("18 > 5 -> REPLACE", "mint"), ("heap = {9, 12, 18}", "mint")], "Top-3 updated to {9, 12, 18}"),
        ),
        (
            "See 7: 7 < root(9) -> ignore! Final Top-3 = {9, 12, 18}",
            "7 cannot beat the 3rd-largest element (9), so skip it. Total time O(n log k) — far faster than O(n log n) sorting when k << n.",
            tk_step(5, {0: "dim", 1: "mint", 2: "dim", 3: "mint", 4: "mint", 5: "dim"}, [(9, "mint"), (12, "mint"), (18, "mint")], [("TOP-3: {9, 12, 18}", "mint_solid"), ("3rd largest = 9", "cyan"), ("Time: O(n log k)", "peach")], "Root = K-th largest; entire heap = Top-K"),
        ),
    ])

    # ------------------------------------------------------------------
    # 12. TWO HEAPS (Running Median)
    # ------------------------------------------------------------------
    def th_step(stream_hi: int, left_h: list, right_h: list, med: str, note: str):
        def draw(c: SlideCanvas):
            vals = [5, 15, 1, 3, 8]
            st = {i: ("mint" if i < stream_hi else ("peach" if i == stream_hi else "dim")) for i in range(len(vals))}
            c.draw_array(vals, y=148, cell_w=74, cell_h=50, gap=12, states=st, label_left="stream", show_indices=False)

            # Left Max-Heap box
            c.draw_box(95, 232, 460, 230, fill="inset", stroke="cyan", radius=14, stroke_width=2.0)
            c.draw_text("SMALLER HALF · MAX-HEAP", 325, 258, color="cyan", family=FONT_MONO, size=13, bold=True, align="center", valign="middle")
            lcoords = [(325, 320), (230, 410), (420, 410)]
            lnodes, ledges = [], []
            for i, v in enumerate(left_h):
                lnodes.append((str(i), lcoords[i][0], lcoords[i][1], str(v), "cyan" if i == 0 else "default", "MAX" if i == 0 else None))
                if i > 0:
                    ledges.append(("0", str(i), None, False, "muted", 0.0))
            if lnodes:
                c.draw_node_graph(lnodes, ledges, node_r=26)

            # Right Min-Heap box
            c.draw_box(645, 232, 460, 230, fill="inset", stroke="rose", radius=14, stroke_width=2.0)
            c.draw_text("LARGER HALF · MIN-HEAP", 875, 258, color="rose", family=FONT_MONO, size=13, bold=True, align="center", valign="middle")
            rcoords = [(875, 320), (780, 410), (970, 410)]
            rnodes, redges = [], []
            for i, v in enumerate(right_h):
                rnodes.append((str(i), rcoords[i][0], rcoords[i][1], str(v), "rose" if i == 0 else "default", "MIN" if i == 0 else None))
                if i > 0:
                    redges.append(("0", str(i), None, False, "muted", 0.0))
            if rnodes:
                c.draw_node_graph(rnodes, redges, node_r=26)

            c.draw_pill(WIDTH / 2, 488, note, state="peach", font_size=13.5, align="center", pad_x=16, pad_y=5)
            c.draw_hud([(f"left.size = {len(left_h)}", "cyan"), (f"right.size = {len(right_h)}", "rose"), (f"median = {med}", "mint_solid")])
        return draw

    run("two-heaps", "Track 03 · Lists & Heaps", "Two Heaps (Running Median)", "rose", 2, [
        (
            "Add 5 -> push to Left Max-Heap (median = 5.0)",
            "Maintain two balanced heaps: Left (max-heap) holds the smaller half, Right (min-heap) holds the larger half.",
            th_step(0, [5], [], "5.0", "Invariant: 0 <= left.size - right.size <= 1"),
        ),
        (
            "Add 15: push Left -> move max (15) to Right -> balanced!",
            "Even count (2 elements): median is the average of the two tops (5 + 15) / 2 = 10.0 in O(1) time.",
            th_step(1, [5], [15], "10.0", "Even size -> median = (left.top + right.top) / 2"),
        ),
        (
            "Add 1, then 3: rebalance so Left={3, 1}, Right={5, 15}",
            "After pushing 1 and 3, moving 5 to Right keeps every element in Left <= every element in Right.",
            th_step(3, [3, 1], [5, 15], "4.0", "Sorted order split cleanly in the middle: [1, 3 | 5, 15]"),
        ),
        (
            "Add 8: goes to Right, rebalance moves 5 to Left -> median = 5.0",
            "Odd count (5 elements): Left has 1 extra element, so Left.top() = 5 is immediately the median!",
            th_step(4, [5, 1, 3], [8, 15], "5.0", "addNum() = O(log n), findMedian() = O(1)"),
        ),
    ])

    # ------------------------------------------------------------------
    # 13. BINARY TREE BFS (Level Order)
    # ------------------------------------------------------------------
    tree_pos = {
        "3": (560, 195), "9": (390, 295), "20": (730, 295),
        "15": (645, 395), "7": (815, 395),
    }
    tree_edges = [("3", "9"), ("3", "20"), ("20", "15"), ("20", "7")]
    def tbfs_step(nst: Dict[str, str], level_y: float | None, q_items: list, levels: str, hud: list):
        def draw(c: SlideCanvas):
            if level_y is not None:
                c.draw_box(230, level_y - 36, 740, 72, fill="cyan_bg", stroke="cyan", radius=14, stroke_width=1.8, fill_alpha=0.35)
            nodes = [(k, x, y, k, nst.get(k, "default"), None) for k, (x, y) in tree_pos.items()]
            edges = [(u, v, None, False, "cyan" if nst.get(v) in ("cyan", "mint") else "muted", 0.0) for u, v in tree_edges]
            c.draw_node_graph(nodes, edges, node_r=26)
            c.draw_queue_strip(110, 456, 980, "FIFO Queue", q_items, accent="cyan")
            c.draw_hud(hud + [(f"levels = {levels}", "mint")])
        return draw

    run("tree-bfs", "Track 04 · Trees & Tries", "Binary Tree BFS (Level Order)", "cyan", 1, [
        (
            "Seed queue with root [3] (Level 0)",
            "Push root into a FIFO queue. Capture sz = q.size() at the start of each outer loop to process one full level at a time.",
            tbfs_step({"3": "peach"}, 195, [("3", "peach")], "[]", [("Level 0", "cyan"), ("sz = 1", "peach")]),
        ),
        (
            "Pop 3, enqueue its children 9 and 20 -> Level 0 done!",
            "Node 3 is added to level 0. Its children 9 and 20 wait in the queue as the exact contents of Level 1.",
            tbfs_step({"3": "mint", "9": "cyan", "20": "cyan"}, 295, [("9", "cyan"), ("20", "cyan")], "[[3]]", [("Level 1", "cyan"), ("sz = 2", "peach")]),
        ),
        (
            "Process Level 1 (sz=2): pop 9 & 20, enqueue 15 and 7",
            "Loop exactly sz=2 times so Level 1 finishes cleanly before touching Level 2 nodes (15 and 7).",
            tbfs_step({"3": "mint", "9": "mint", "20": "mint", "15": "cyan", "7": "cyan"}, 395, [("15", "cyan"), ("7", "cyan")], "[[3], [9,20]]", [("Level 2", "cyan"), ("sz = 2", "peach")]),
        ),
        (
            "Process Level 2: pop 15 & 7 -> Queue empty, BFS complete!",
            "Every node was visited exactly once in level-by-level order: O(n) time and O(w) space (max tree width).",
            tbfs_step({"3": "mint", "9": "mint", "20": "mint", "15": "mint", "7": "mint"}, None, [], "[[3],[9,20],[15,7]]", [("DONE", "mint_solid"), ("Time: O(n)", "cyan")]),
        ),
    ])

    # ------------------------------------------------------------------
    # 14. BINARY TREE DFS (Max Depth / Postorder Aggregation)
    # ------------------------------------------------------------------
    def tdfs_step(nst: Dict[str, str], badges: Dict[str, str], stack_items: list, hud: list):
        def draw(c: SlideCanvas):
            nodes = [(k, x - 90, y + 10, k, nst.get(k, "default"), badges.get(k)) for k, (x, y) in tree_pos.items()]
            edges = [(u, v, None, False, "peach" if nst.get(v) == "peach" else ("mint" if nst.get(v) == "mint" else "muted"), 0.0) for u, v in tree_edges]
            c.draw_node_graph(nodes, edges, node_r=26)
            c.draw_stack_tray(860, 155, 255, 345, "Call Stack", stack_items, accent="peach")
            c.draw_hud(hud)
        return draw

    run("tree-dfs", "Track 04 · Trees & Tries", "Binary Tree DFS (Recursion)", "cyan", 2, [
        (
            "Recurse down left branch: dfs(3) -> dfs(9)",
            "DFS plunges deep into the left subtree first. Leaf node 9 has two NULL children (returning 0), so dfs(9) = 1.",
            tdfs_step({"3": "peach", "9": "mint"}, {"9": "ret=1"}, [("dfs(3)", "peach"), ("dfs(9) -> 1", "mint")], [("Action: visit left", "cyan"), ("dfs(9) = 1", "mint")]),
        ),
        (
            "Backtrack to 3, explore right subtree: dfs(20) -> dfs(15)",
            "After finishing left child 9, dfs(3) recurses right into 20, then dives into leaf 15 (returns 1).",
            tdfs_step({"3": "peach", "9": "mint", "20": "peach", "15": "mint"}, {"9": "1", "15": "ret=1"}, [("dfs(3)", "default"), ("dfs(20)", "peach"), ("dfs(15) -> 1", "mint")], [("Left of 20 = 1", "mint"), ("Stack depth = 3", "peach")]),
        ),
        (
            "Visit dfs(7) -> combine at node 20: 1 + max(1, 1) = 2",
            "Postorder combination computes node 20's height from its left & right return values before unwinding.",
            tdfs_step({"3": "peach", "9": "mint", "20": "mint", "15": "mint", "7": "mint"}, {"9": "1", "15": "1", "7": "1", "20": "ret=2"}, [("dfs(3)", "peach"), ("dfs(20) -> 2", "mint")], [("dfs(20) = 1 + max(1,1) = 2", "mint")]),
        ),
        (
            "Root combines left(1) and right(2) -> Max Depth = 3!",
            "dfs(3) returns 1 + max(1, 2) = 3. Total time O(n), call stack space O(h) where h is tree height.",
            tdfs_step({"3": "mint", "9": "mint", "20": "mint", "15": "mint", "7": "mint"}, {"9": "1", "15": "1", "7": "1", "20": "2", "3": "ans=3"}, [("dfs(3) -> 3", "mint")], [("MAX DEPTH = 3", "mint_solid"), ("Time: O(n), Space: O(h)", "cyan")]),
        ),
    ])

    # ------------------------------------------------------------------
    # 15. BST PATTERNS (Search target = 13 + Inorder property)
    # ------------------------------------------------------------------
    bst_pos = {
        "10": (600, 185), "5": (410, 285), "15": (790, 285),
        "2": (315, 390), "7": (505, 390), "13": (695, 390), "20": (885, 390),
    }
    bst_edges = [("10", "5"), ("10", "15"), ("5", "2"), ("5", "7"), ("15", "13"), ("15", "20")]
    def bst_step(nst: Dict[str, str], est: Dict[str, str], note: str, hud: list):
        def draw(c: SlideCanvas):
            nodes = [(k, x, y, k, nst.get(k, "default"), None) for k, (x, y) in bst_pos.items()]
            edges = [(u, v, None, False, est.get(f"{u}-{v}", "muted"), 0.0) for u, v in bst_edges]
            c.draw_node_graph(nodes, edges, node_r=25)
            c.draw_pill(WIDTH / 2, 475, note, state="peach", font_size=13.5, align="center", pad_x=16, pad_y=6)
            c.draw_hud(hud)
        return draw

    run("bst-patterns", "Track 04 · Trees & Tries", "BST Search & Inorder", "cyan", 1, [
        (
            "Compare target 13 with root 10: 13 > 10 -> prune entire left subtree!",
            "BST invariant guarantees every node in the left subtree is < 10. Eliminate half the tree in a single comparison.",
            bst_step({"10": "peach", "5": "dim", "2": "dim", "7": "dim", "15": "cyan"}, {"10-15": "cyan"}, "13 > 10  ->  go RIGHT (left subtree pruned)", [("target = 13", "default"), ("curr = 10", "peach"), ("Pruned: {2,5,7}", "dim")]),
        ),
        (
            "Compare target 13 with node 15: 13 < 15 -> go LEFT",
            "Since 13 < 15, prune the right child 20 and step left toward node 13.",
            bst_step({"10": "cyan", "5": "dim", "2": "dim", "7": "dim", "15": "peach", "20": "dim", "13": "cyan"}, {"10-15": "cyan", "15-13": "cyan"}, "13 < 15  ->  go LEFT", [("curr = 15", "peach"), ("Pruned: {20}", "dim")]),
        ),
        (
            "Found 13 in O(h) steps! Plus: Inorder yields sorted sequence",
            "Found 13 in 3 comparisons. Inorder traversal of a BST also visits [2, 5, 7, 10, 13, 15, 20] in sorted order.",
            bst_step({"10": "cyan", "15": "cyan", "13": "mint", "5": "dim", "2": "dim", "7": "dim", "20": "dim"}, {"10-15": "mint", "15-13": "mint"}, "Inorder(BST) = [2, 5, 7, 10, 13, 15, 20] (strictly sorted!)", [("FOUND 13", "mint_solid"), ("Search: O(h)", "cyan"), ("Kth smallest = Inorder", "peach")]),
        ),
    ])

    # ------------------------------------------------------------------
    # 16. TRIE (Prefix Tree: insert "cat", "car", search "car")
    # ------------------------------------------------------------------
    trie_pos = {
        "root": (600, 180),
        "c": (600, 275),
        "a": (600, 365),
        "t": (490, 455),
        "r": (710, 455),
    }
    def trie_step(visible: set, nst: Dict[str, str], est: Dict[str, str], badges: Dict[str, str], hud: list, note: str):
        def draw(c: SlideCanvas):
            all_edges = [("root", "c", "c"), ("c", "a", "a"), ("a", "t", "t"), ("a", "r", "r")]
            nodes = [(k, x, y, "★" if k == "root" else k, nst.get(k, "default"), badges.get(k)) for k, (x, y) in trie_pos.items() if k in visible]
            edges = [(u, v, lbl, True, est.get(f"{u}-{v}", "muted"), 0.0) for u, v, lbl in all_edges if u in visible and v in visible]
            c.draw_node_graph(nodes, edges, node_r=24)
            c.draw_pill(970, 230, note, state="peach", font_size=13, align="center", pad_x=14, pad_y=6)
            c.draw_hud(hud)
        return draw

    run("trie", "Track 04 · Trees & Tries", "Trie (Prefix Tree)", "cyan", 2, [
        (
            "Insert \"cat\": create path root -> c -> a -> t (mark isEnd)",
            "Start at root and allocate missing child nodes for each character. Mark the final node 't' with isEnd = true.",
            trie_step({"root", "c", "a", "t"}, {"root": "cyan", "c": "cyan", "a": "cyan", "t": "mint"}, {"root-c": "cyan", "c-a": "cyan", "a-t": "mint"}, {"t": "isEnd"}, [("insert(\"cat\")", "cyan"), ("Time: O(L)", "peach")], "Prefix c-a-t stored"),
        ),
        (
            "Insert \"car\": reuse shared prefix c -> a, branch only at 'r'!",
            "Characters 'c' and 'a' already exist! Only one new node 'r' is allocated and marked isEnd = true.",
            trie_step({"root", "c", "a", "t", "r"}, {"root": "cyan", "c": "cyan", "a": "cyan", "t": "default", "r": "peach"}, {"root-c": "cyan", "c-a": "cyan", "a-r": "peach"}, {"t": "isEnd", "r": "isEnd"}, [("insert(\"car\")", "peach"), ("Shared prefix: \"ca\"", "cyan")], "Zero duplication of prefix \"ca\""),
        ),
        (
            "startsWith(\"ca\") -> true, search(\"ca\") -> false!",
            "Walking root -> c -> a succeeds, so startsWith(\"ca\") is true. Because node 'a' has isEnd=false, exact search(\"ca\") is false.",
            trie_step({"root", "c", "a", "t", "r"}, {"root": "cyan", "c": "cyan", "a": "rose", "t": "default", "r": "default"}, {"root-c": "cyan", "c-a": "rose"}, {"a": "isEnd=F", "t": "isEnd", "r": "isEnd"}, [("startsWith(\"ca\") = true", "mint"), ("search(\"ca\") = false", "rose")], "isEnd distinguishes words vs prefixes"),
        ),
        (
            "search(\"car\") -> reaches 'r' with isEnd=true -> MATCH!",
            "All Trie operations depend only on word length L, completely independent of how many thousands of words are stored.",
            trie_step({"root", "c", "a", "t", "r"}, {"root": "mint", "c": "mint", "a": "mint", "r": "mint", "t": "dim"}, {"root-c": "mint", "c-a": "mint", "a-r": "mint"}, {"r": "isEnd=T"}, [("search(\"car\") = true", "mint_solid"), ("O(L) lookup!", "cyan")], "Exact word match confirmed"),
        ),
    ])

    return manifest
