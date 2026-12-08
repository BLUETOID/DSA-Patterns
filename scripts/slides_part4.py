"""
Slide renderers for expanded Track 06 (DP: LIS, Interval DP, State-Machine DP, Tree DP)
and new Track 07 (Bit Manipulation: XOR, Bit Tricks, Bitmask DP, Bitwise Counting).
Patterns 27..34 + PWA/Extension PNG icon generator.
"""

from __future__ import annotations
import math
import os
from typing import Dict
import cairo
from slide_primitives import SlideCanvas, FONT_MONO, WIDTH, C


def generate_app_icons(icons_dir: str) -> None:
    """Render crisp CSSBattle-styled geometric PNG icons (128, 192, 512px) for PWA & Chrome Extension."""
    os.makedirs(icons_dir, exist_ok=True)
    for size in (128, 192, 512):
        surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, size, size)
        ctx = cairo.Context(surf)
        ctx.set_antialias(cairo.ANTIALIAS_BEST)
        s = size / 64.0
        ctx.scale(s, s)

        def rrect(x: float, y: float, w: float, h: float, r: float) -> None:
            ctx.new_sub_path()
            ctx.arc(x + w - r, y + r, r, -math.pi / 2, 0)
            ctx.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
            ctx.arc(x + r, y + h - r, r, math.pi / 2, math.pi)
            ctx.arc(x + r, y + r, r, math.pi, 3 * math.pi / 2)
            ctx.close_path()

        # Base rounded square
        rrect(0, 0, 64, 64, 14)
        ctx.set_source_rgb(*C["canvas"])
        ctx.fill()

        # Inner border
        rrect(4, 4, 56, 56, 11)
        ctx.set_source_rgb(*C["border"])
        ctx.set_line_width(2.5)
        ctx.stroke()

        # Top-left cyan circle
        ctx.arc(22, 22, 8, 0, math.tau)
        ctx.set_source_rgb(*C["cyan"])
        ctx.fill()

        # Top-right rose rounded square
        rrect(34, 14, 16, 16, 4)
        ctx.set_source_rgb(*C["rose"])
        ctx.fill()

        # Bottom-left peach triangle
        ctx.move_to(14, 48)
        ctx.line_to(30, 34)
        ctx.line_to(30, 48)
        ctx.close_path()
        ctx.set_source_rgb(*C["peach"])
        ctx.fill()

        # Bottom-right mint ring
        ctx.arc(42, 42, 8, 0, math.tau)
        ctx.set_source_rgb(*C["surface"])
        ctx.fill_preserve()
        ctx.set_source_rgb(*C["mint"])
        ctx.set_line_width(3.5)
        ctx.stroke()

        surf.write_to_png(os.path.join(icons_dir, f"icon-{size}.png"))


def make_slides_part4(out_dir: str) -> Dict[str, dict]:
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
    # 27. LIS & PATIENCE SORTING DP (O(n log n) tails[] array)
    # ------------------------------------------------------------------
    lis_nums = [10, 9, 2, 5, 3, 7, 101]
    def lis_step(idx: int, tails: list, t_st: Dict[int, str], note: str, hud: list):
        def draw(c: SlideCanvas):
            nst = {i: ("mint" if i < idx else ("peach" if i == idx else "default")) for i in range(len(lis_nums))}
            c.draw_array(lis_nums, y=175, cell_w=82, cell_h=58, gap=14, states=nst, top_pointers=[(idx, f"x={lis_nums[idx]}", "peach")], label_left="nums", show_indices=False)
            c.draw_array(tails, y=335, cell_w=88, cell_h=64, gap=16, states=t_st, label_left="tails", show_indices=True)
            c.draw_pill(WIDTH / 2, 466, note, state="peach", font_size=13.5, align="center", pad_x=16, pad_y=6)
            c.draw_hud(hud)
        return draw

    run("dp-lis", "Track 06 · Dynamic Programming", "LIS & Patience Sorting", "peach", 2, [
        (
            "Keep smallest possible tail for every subsequence length",
            "tails[k] stores the smallest ending value of any increasing subsequence of length k+1. For 10 -> 9 -> 2, each replaces tails[0] via lower_bound.",
            lis_step(2, [2], {0: "cyan"}, "lower_bound(tails, 2) = idx 0  ->  replace 9 with smaller tail 2", [("tails = [2]", "cyan"), ("LIS len = 1", "mint")]),
        ),
        (
            "See 5 > back(2) -> append 5; LIS length grows to 2",
            "Because 5 exceeds every existing tail, it extends the longest subsequence so far. tails = [2, 5].",
            lis_step(3, [2, 5], {0: "default", 1: "mint"}, "5 > tails.back()  ->  tails.push_back(5)", [("tails = [2, 5]", "cyan"), ("LIS len = 2", "mint")]),
        ),
        (
            "See 3: lower_bound finds 5 -> replace 5 with 3 (better future!)",
            "Replacing 5 with 3 keeps length 2 intact while making it easier for future numbers (like 4 or 7) to extend!",
            lis_step(4, [2, 3], {0: "default", 1: "peach"}, "lower_bound(tails, 3) = idx 1  ->  tighten tails[1]: 5 -> 3", [("tails = [2, 3]", "peach"), ("Note: tails is sorted!", "cyan")]),
        ),
        (
            "See 7, then 101 -> append both! Final LIS length = 4",
            "Final tails = [2, 3, 7, 101] has length 4. Binary search on sorted tails drops O(n^2) DP down to O(n log n)!",
            lis_step(6, [2, 3, 7, 101], {0: "mint", 1: "mint", 2: "mint", 3: "mint"}, "Answer = tails.size() = 4  (Time: O(n log n))", [("LIS LENGTH = 4", "mint_solid"), ("O(n log n)", "cyan")]),
        ),
    ])

    # ------------------------------------------------------------------
    # 28. INTERVAL / PARTITION DP (Matrix Chain / Burst Balloons)
    # ------------------------------------------------------------------
    iv_cols = ["r=0", "r=1", "r=2", "r=3"]
    iv_rows = ["l=0", "l=1", "l=2", "l=3"]
    def iv_step(grid: list, st: dict, arrows: list, note: str, hud: list):
        def draw(c: SlideCanvas):
            c.draw_dp_matrix(iv_rows, iv_cols, grid, states=st, arrows=arrows, x0=310, y0=175, cell_w=132, cell_h=64)
            c.draw_pill(WIDTH / 2, 476, note, state="peach", font_size=13.5, align="center", pad_x=16, pad_y=6)
            c.draw_hud(hud)
        return draw

    run("dp-interval", "Track 06 · Dynamic Programming", "Interval / Partition DP", "peach", 2, [
        (
            "Base diagonal len=1: single elements cost 0 (dp[i][i] = 0)",
            "Interval DP fills the upper triangle diagonal-by-diagonal by increasing interval length `len`, ensuring smaller sub-intervals are ready first.",
            iv_step(
                [[0, "-", "-", "-"], ["", 0, "-", "-"], ["", "", 0, "-"], ["", "", "", 0]],
                {(0, 0): "cyan", (1, 1): "cyan", (2, 2): "cyan", (3, 3): "cyan"}, [],
                "Outer loop: for (int len = 2; len <= n; len++)",
                [("len = 1 ready", "cyan"), ("Only upper triangle used (l <= r)", "default")],
            ),
        ),
        (
            "Fill len=2 and len=3 diagonals by trying every split k in [l..r-1]",
            "For interval [0..2], split at k=0 (dp[0][0]+dp[1][2]) or k=1 (dp[0][1]+dp[2][2]) plus the merge cost.",
            iv_step(
                [[0, 12, 26, "-"], ["", 0, 18, 34], ["", "", 0, 15], ["", "", "", 0]],
                {(0, 1): "cyan", (1, 2): "cyan", (2, 3): "cyan", (0, 2): "peach", (1, 3): "peach"},
                [((0, 1), (0, 2), "mint"), ((2, 2), (0, 2), "rose")],
                "dp[l][r] = opt_k( dp[l][k] + dp[k+1][r] + mergeCost(l, k, r) )",
                [("len = 2, 3 computed", "peach"), ("Sub-intervals sit left & below", "cyan")],
            ),
        ),
        (
            "Fill full span dp[0][n-1] at top-right corner -> optimal cost!",
            "Every split k partitions [0..3] into left piece dp[0][k] (same row, left) and right piece dp[k+1][3] (same col, below). Time: O(n^3).",
            iv_step(
                [[0, 12, 26, 48], ["", 0, 18, 34], ["", "", 0, 15], ["", "", "", 0]],
                {(0, 1): "cyan", (2, 3): "rose", (0, 3): "mint"},
                [((0, 1), (0, 3), "cyan"), ((2, 3), (0, 3), "rose")],
                "Answer sits at top-right cell dp[0][n-1] = 48",
                [("dp[0][3] = 48", "mint_solid"), ("Time: O(n^3), Space: O(n^2)", "cyan")],
            ),
        ),
    ])

    # ------------------------------------------------------------------
    # 29. STATE-MACHINE DP (Best Time to Buy & Sell Stock with Cooldown)
    # ------------------------------------------------------------------
    sm_pos = {"rest": (235, 315), "hold": (560, 200), "sold": (560, 425)}
    def sm_step(day_lbl: str, nst: Dict[str, str], badges: Dict[str, str], est: Dict[str, str], rows: list, hud: list):
        def draw(c: SlideCanvas):
            nodes = [
                ("rest", 235, 315, "REST", nst.get("rest", "default"), badges.get("rest")),
                ("hold", 560, 205, "HOLD", nst.get("hold", "default"), badges.get("hold")),
                ("sold", 560, 425, "SOLD", nst.get("sold", "default"), badges.get("sold")),
            ]
            edges = [
                ("rest", "hold", "-price", True, est.get("rest-hold", "muted"), -22.0),
                ("hold", "sold", "+price", True, est.get("hold-sold", "muted"), 0.0),
                ("sold", "rest", "cooldown", True, est.get("sold-rest", "muted"), -22.0),
            ]
            c.draw_node_graph(nodes, edges, node_r=36)
            c.draw_side_panel(775, 160, 355, 320, f"State Values ({day_lbl})", rows, accent="peach")
            c.draw_hud(hud)
        return draw

    run("dp-state-machine", "Track 06 · Dynamic Programming", "State-Machine DP (Stocks)", "peach", 1, [
        (
            "Model 3 daily states: REST (free), HOLD (own stock), SOLD (cooldown)",
            "Instead of nested loops over buy/sell days, track the best profit achievable ending each day in each finite state.",
            sm_step("Day 0: price=1", {"rest": "cyan", "hold": "peach", "sold": "dim"},
                    {"rest": "0", "hold": "-1", "sold": "-inf"}, {"rest-hold": "peach"},
                    [("rest = 0", "do nothing", "cyan"), ("hold = -1", "buy @ 1", "peach"), ("sold = -inf", "impossible", "dim")],
                    [("prices = [1, 2, 3, 0, 2]", "default"), ("3 scalars -> O(1) space", "cyan")]),
        ),
        (
            "Day 2 (price=3): sell from HOLD -> sold = -1 + 3 = +2!",
            "Transitions on every day: newHold = max(hold, rest - p), newSold = hold + p, newRest = max(rest, sold).",
            sm_step("Day 2: price=3", {"rest": "cyan", "hold": "cyan", "sold": "mint"},
                    {"rest": "1", "hold": "-1", "sold": "+2"}, {"hold-sold": "mint"},
                    [("hold = max(-1, 0-3)", "-1", "cyan"), ("sold = -1 + 3", "+2", "mint"), ("rest = max(0, 1)", "+1", "cyan")],
                    [("HOLD -> SOLD (+3)", "mint"), ("Must cool down tomorrow", "peach")]),
        ),
        (
            "Day 3 cooldown (price=0) -> Day 4 (price=2): buy @ 0, sell @ 2 -> +3!",
            "Day 2 sells for +2, Day 3 cools down (rest=2) or buys @ 0 from prior rest=1 (hold=+1), and Day 4 sells @ 2 for max profit = 3!",
            sm_step("Day 4: price=2", {"rest": "mint", "hold": "cyan", "sold": "mint"},
                    {"rest": "2", "hold": "+1", "sold": "+3"}, {"sold-rest": "cyan", "hold-sold": "mint"},
                    [("Day 3 (p=0): rest=2", "cooldown", "cyan"), ("Day 3 buy (from r=1)", "hold=1", "peach"), ("Day 4 (p=2): sold", "+3 (MAX)", "mint")],
                    [("MAX PROFIT = 3", "mint_solid"), ("Time: O(n), Space: O(1)", "cyan")]),
        ),
    ])

    # ------------------------------------------------------------------
    # 30. TREE DP (House Robber III: return {take, skip} pair)
    # ------------------------------------------------------------------
    tdp_pos = {"3": (560, 185), "4": (375, 300), "5": (745, 300), "1": (275, 420), "3b": (475, 420), "1b": (845, 420)}
    tdp_lbl = {"3": "3", "4": "4", "5": "5", "1": "1", "3b": "3", "1b": "1"}
    tdp_edges = [("3", "4"), ("3", "5"), ("4", "1"), ("4", "3b"), ("5", "1b")]
    def tdp_step(nst: Dict[str, str], badges: Dict[str, str], hud: list, note: str):
        def draw(c: SlideCanvas):
            nodes = [(k, x, y, tdp_lbl[k], nst.get(k, "default"), badges.get(k)) for k, (x, y) in tdp_pos.items()]
            edges = [(u, v, None, False, "mint" if nst.get(v) == "mint" else "muted", 0.0) for u, v in tdp_edges]
            c.draw_node_graph(nodes, edges, node_r=26)
            c.draw_pill(WIDTH / 2, 492, note, state="peach", font_size=13.5, align="center", pad_x=16, pad_y=5)
            c.draw_hud(hud)
        return draw

    run("dp-tree", "Track 06 · Dynamic Programming", "Tree DP (Take / Skip Pair)", "peach", 1, [
        (
            "Leaves return {take = val, skip = 0} upward via postorder DFS",
            "Every node returns a 2-tuple `{take, skip}`: max loot in its subtree if we rob this node vs if we skip it.",
            tdp_step({"1": "mint", "3b": "mint", "1b": "mint"}, {"1": "{1,0}", "3b": "{3,0}", "1b": "{1,0}"},
                     [("pair = {take, skip}", "cyan"), ("Base null -> {0, 0}", "default")],
                     "Postorder computes children before parent"),
        ),
        (
            "Combine at internal nodes 4 and 5: take = val + L.skip + R.skip",
            "If we TAKE node 4, both children must be skipped: 4+0+0=4. If we SKIP node 4, each child chooses its own best: max(1,0)+max(3,0)=4!",
            tdp_step({"1": "mint", "3b": "mint", "1b": "mint", "4": "peach", "5": "peach"},
                     {"1": "{1,0}", "3b": "{3,0}", "1b": "{1,0}", "4": "{4,4}", "5": "{5,1}"},
                     [("node 4 -> {take=4, skip=4}", "peach"), ("node 5 -> {take=5, skip=1}", "peach")],
                     "skip = max(L.take, L.skip) + max(R.take, R.skip)"),
        ),
        (
            "Root 3 combines {4,4} and {5,1} -> {take=8, skip=9} -> Answer = 9!",
            "Skipping root 3 lets us rob children 4 and 5 (4 + 5 = 9), beating robbing root + grandchildren (3 + 4 + 1 = 8). Time: O(n), zero memo map needed!",
            tdp_step({"1": "mint", "3b": "mint", "1b": "mint", "4": "mint", "5": "mint", "3": "mint"},
                     {"1": "{1,0}", "3b": "{3,0}", "1b": "{1,0}", "4": "{4,4}", "5": "{5,1}", "3": "{8,9}"},
                     [("MAX LOOT = max(8, 9) = 9", "mint_solid"), ("Time: O(n), Space: O(h)", "cyan")],
                     "Returning {take, skip} avoids overlapping recursive calls completely"),
        ),
    ])

    # ------------------------------------------------------------------
    # 31. BIT MANIPULATION — XOR PROPERTIES & SINGLE NUMBER
    # ------------------------------------------------------------------
    xor_arr = [4, 1, 2, 1, 2]
    def xor_step(idx: int, acc: int, st: Dict[int, str], bits_a: str, bits_b: str, bits_r: str, hud: list):
        def draw(c: SlideCanvas):
            c.draw_array(xor_arr, y=168, cell_w=88, cell_h=58, gap=14, states=st, bottom_pointers=[(idx, f"i={idx}", "cyan")], label_left="nums", show_indices=False)
            # Bitwise XOR breakdown box
            c.draw_box(270, 298, 660, 178, fill="inset", stroke="border", radius=14, stroke_width=2.0)
            c.draw_text("BITWISE XOR OPERATION", 600, 324, color="cyan", family=FONT_MONO, size=12.5, bold=True, align="center", valign="middle")
            c.draw_text(bits_a, 600, 362, color="cream", family=FONT_MONO, size=18, bold=True, align="center", valign="middle")
            c.draw_text(bits_b, 600, 396, color="peach", family=FONT_MONO, size=18, bold=True, align="center", valign="middle")
            c.set_color("border_bright")
            c.ctx.set_line_width(1.6)
            c.ctx.move_to(380, 416)
            c.ctx.line_to(820, 416)
            c.ctx.stroke()
            c.draw_text(bits_r, 600, 444, color="mint", family=FONT_MONO, size=19, bold=True, align="center", valign="middle")
            c.draw_hud([(f"ans = {acc} ({acc:04b})", "mint")] + hud)
        return draw

    run("bit-xor", "Track 07 · Bit Manipulation", "XOR Self-Cancellation", "cyan", 2, [
        (
            "XOR laws: a ^ a = 0, a ^ 0 = a, and order doesn't matter",
            "XOR is commutative and associative: every duplicate pair cancels out to 0 regardless of where the two copies appear in the array.",
            xor_step(0, 4, {0: "cyan"}, "  acc = 0000 (0)", "^   4 = 0100 (4)", "= acc = 0100 (4)", [("a ^ 0 = a", "cyan"), ("a ^ a = 0", "peach")]),
        ),
        (
            "Fold 1 and 2 into acc: acc = 4 ^ 1 ^ 2 = 0111 (7)",
            "Bits accumulate temporarily; duplicates haven't arrived yet so 4, 1, and 2 are all encoded inside acc.",
            xor_step(2, 7, {0: "cyan", 1: "peach", 2: "peach"}, "  4^1 = 0101 (5)", "^   2 = 0010 (2)", "= acc = 0111 (7)", [("4 ^ 1 ^ 2 = 7", "peach")]),
        ),
        (
            "Second 1 and second 2 cancel their earlier copies -> acc = 4!",
            "XORing the second 1 (7^1=6) and second 2 (6^2=4) wipes both pairs back to 0, leaving ONLY the unique number 4 in O(n) time and O(1) space!",
            xor_step(4, 4, {0: "mint", 1: "dim", 2: "dim", 3: "dim", 4: "dim"}, "  6   = 0110 (6)", "^   2 = 0010 (2)", "= ans = 0100 (4)", [("UNIQUE = 4", "mint_solid"), ("Space: O(1)", "cyan")]),
        ),
    ])

    # ------------------------------------------------------------------
    # 32. BIT TRICKS & BRIAN KERNIGHAN'S ALGORITHM (n & (n - 1))
    # ------------------------------------------------------------------
    def bk_step(title_eq: str, top_bits: list, bot_bits: list, res_bits: list, top_st: dict, res_st: dict, note: str, hud: list):
        def draw(c: SlideCanvas):
            c.draw_array(top_bits, y=162, cell_w=64, cell_h=52, gap=10, states=top_st, label_left=title_eq.split("|")[0], show_indices=False)
            c.draw_array(bot_bits, y=242, cell_w=64, cell_h=52, gap=10, states={i: "peach" if b == 1 else "dim" for i, b in enumerate(bot_bits)}, label_left=title_eq.split("|")[1], show_indices=False)
            c.draw_array(res_bits, y=332, cell_w=64, cell_h=54, gap=10, states=res_st, label_left="result", show_indices=False)
            c.draw_pill(WIDTH / 2, 444, note, state="peach", font_size=13.5, align="center", pad_x=16, pad_y=6)
            c.draw_hud(hud)
        return draw

    run("bit-tricks", "Track 07 · Bit Manipulation", "Bit Tricks & Kernighan's n&(n-1)", "cyan", 1, [
        (
            "n = 12 (1100): subtracting 1 flips the lowest set bit & all trailing 0s",
            "Look at 12 (1100) vs 11 (1011): every bit ABOVE the rightmost 1 stays identical, while the rightmost 1 and everything below it invert!",
            bk_step("n=12  |n-1=11", [0, 0, 0, 0, 1, 1, 0, 0], [0, 0, 0, 0, 1, 0, 1, 1], [0, 0, 0, 0, 1, 0, 0, 0],
                    {4: "cyan", 5: "rose"}, {4: "mint", 5: "dim"},
                    "n & (n - 1) strips the rightmost 1-bit in O(1)!",
                    [("12 & 11 = 8", "mint"), ("Cleared bit 2", "rose"), ("count = 1", "cyan")]),
        ),
        (
            "Repeat on n = 8 (1000): 8 & 7 = 0 -> loop ends in just 2 steps!",
            "Brian Kernighan's loop runs strictly O(popcount(n)) times instead of 32. Bonus: `n > 0 && (n & (n - 1)) == 0` tests Power of Two in O(1)!",
            bk_step("n=8   |n-1=7 ", [0, 0, 0, 0, 1, 0, 0, 0], [0, 0, 0, 0, 0, 1, 1, 1], [0, 0, 0, 0, 0, 0, 0, 0],
                    {4: "rose"}, {i: "dim" for i in range(8)},
                    "n == 0 after 2 clears  ->  popcount(12) = 2  |  8 is a Power of Two!",
                    [("popcount = 2", "mint_solid"), ("Power of 2: (n&(n-1))==0", "cyan")]),
        ),
        (
            "Isolate lowest set bit with `n & -n` (used in Fenwick Trees & Single Num III)",
            "Two's complement `-n` equals `~n + 1`, keeping ONLY the rightmost 1-bit alive when ANDed with `n`!",
            bk_step("n=12  |-n    ", [0, 0, 0, 0, 1, 1, 0, 0], [1, 1, 1, 1, 0, 1, 0, 0], [0, 0, 0, 0, 0, 1, 0, 0],
                    {4: "cyan", 5: "mint"}, {5: "mint"},
                    "n & -n = 00000100 (4) isolates the lowest set bit!",
                    [("12 & -12 = 4", "mint_solid"), ("Clear LSB: n&(n-1)", "peach"), ("Keep LSB: n&-n", "cyan")]),
        ),
    ])

    # ------------------------------------------------------------------
    # 33. BITMASK SUBSETS & STATE-COMPRESSION DP
    # ------------------------------------------------------------------
    def bm_step(mask_bits: list, mask_int: int, items: list, ist: dict, transition: str, hud: list):
        def draw(c: SlideCanvas):
            c.draw_array(items, y=170, cell_w=110, cell_h=60, gap=18, states=ist, label_left="items", show_indices=True)
            bst = {i: ("mint" if b == 1 else "dim") for i, b in enumerate(mask_bits)}
            c.draw_array(mask_bits, y=300, cell_w=110, cell_h=60, gap=18, states=bst, label_left="mask ", show_indices=False)
            c.draw_pill(WIDTH / 2, 430, transition, state="peach", font_size=14, align="center", pad_x=16, pad_y=6)
            c.draw_hud([(f"mask = {mask_int} (0b{mask_int:04b})", "cyan")] + hud)
        return draw

    run("bit-mask-dp", "Track 07 · Bit Manipulation", "Bitmask Subsets & Bitmask DP", "cyan", 1, [
        (
            "Encode any subset of n <= 20 items as a single integer bitmask",
            "Bit `i` is 1 iff element `i` is chosen. Here mask = 0101 (5) compactly represents subset {A, C} with zero vector allocations!",
            bm_step([0, 1, 0, 1], 5, ["D (b3)", "C (b2)", "B (b1)", "A (b0)"], {0: "dim", 1: "mint", 2: "dim", 3: "mint"},
                    "Check bit i: (mask >> i) & 1    |    Total subsets: 1 << n",
                    [("Subset: {A, C}", "mint"), ("n <= 20 -> 2^n states", "peach")]),
        ),
        (
            "Transition in O(1): add item B (bit 1) via `nextMask = mask | (1 << 1)`",
            "Bitmask DP indexes `dp[mask]` directly by integer! Adding bit 1 turns 0101 (5) into 0111 (7) representing {A, B, C}.",
            bm_step([0, 1, 1, 1], 7, ["D (b3)", "C (b2)", "B (b1)", "A (b0)"], {0: "dim", 1: "mint", 2: "peach", 3: "mint"},
                    "dp[mask | (1 << i)] = opt(dp[mask | (1 << i)], dp[mask] + cost)",
                    [("5 | (1<<1) = 7", "peach"), ("Subset: {A, B, C}", "mint")]),
        ),
        (
            "Full mask `(1 << n) - 1` (1111 = 15) holds the final DP answer!",
            "Used in Traveling Salesman (dp[mask][last]), Shortest Path Visiting All Nodes, and Partition to K Equal Subsets. Submask loop: `for (sub=mask; sub; sub=(sub-1)&mask)`.",
            bm_step([1, 1, 1, 1], 15, ["D (b3)", "C (b2)", "B (b1)", "A (b0)"], {0: "mint", 1: "mint", 2: "mint", 3: "mint"},
                    "All items visited -> answer at dp[(1 << n) - 1]",
                    [("FULL MASK = 15", "mint_solid"), ("Time: O(n * 2^n)", "cyan")]),
        ),
    ])

    # ------------------------------------------------------------------
    # 34. BITWISE COUNTING & CARRY-FREE ARITHMETIC (Single Number II)
    # ------------------------------------------------------------------
    def bc_step(rows: list, col_sums: list, mod3: list, active_col: int, note: str, hud: list):
        def draw(c: SlideCanvas):
            c.draw_dp_matrix(["num 5", "num 5", "num 5", "num 3"], ["b3 (8)", "b2 (4)", "b1 (2)", "b0 (1)"], rows,
                             states={(r, active_col): ("peach" if rows[r][active_col] == 1 else "default") for r in range(4)},
                             x0=320, y0=158, cell_w=135, cell_h=44)
            c.draw_array(col_sums, y=354, cell_w=125, cell_h=44, gap=10,
                         states={active_col: "cyan"}, label_left="bitSum", show_indices=False, center_x=590)
            c.draw_array(mod3, y=412, cell_w=125, cell_h=44, gap=10,
                         states={i: ("mint" if v == 1 else "dim") for i, v in enumerate(mod3)}, label_left="mod 3 ", show_indices=False, center_x=590)
            c.draw_pill(WIDTH / 2, 476, note, state="peach", font_size=13, align="center", pad_x=15, pad_y=5)
            c.draw_hud(hud)
        return draw

    run("bit-counting", "Track 07 · Bit Manipulation", "Bitwise Counting (Mod 3 & Carries)", "cyan", 1, [
        (
            "Every number appears 3x except one: count set bits per column!",
            "XOR only cancels pairs (mod 2). For triples (mod 3), count how many numbers have bit `b` set independently across all 32 bit columns.",
            bc_step([[0, 1, 0, 1], [0, 1, 0, 1], [0, 1, 0, 1], [0, 0, 1, 1]], [0, 3, 1, 4], [0, 0, "?", "?"], 1,
                    "Column b2: three 5s give sum = 3  ->  3 % 3 = 0 (triples vanish!)",
                    [("nums = [5, 5, 5, 3]", "default"), ("bit 2: 3 % 3 = 0", "cyan")]),
        ),
        (
            "Column b1 (sum=1) and b0 (sum=4): mod 3 isolates unique bits!",
            "Triples contribute multiples of 3 to every column. Taking `bitSum % 3` leaves ONLY the bits of the unique number 3 (`0011`)!",
            bc_step([[0, 1, 0, 1], [0, 1, 0, 1], [0, 1, 0, 1], [0, 0, 1, 1]], [0, 3, 1, 4], [0, 0, 1, 1], 3,
                    "Reconstruct ans |= (1 << b) where (bitSum % 3) != 0  ->  0011 = 3!",
                    [("UNIQUE = 3 (0011)", "mint_solid"), ("Time: O(32*n) = O(n), Space: O(1)", "cyan")]),
        ),
        (
            "Bonus: Add two ints without `+` using XOR (sum) + AND<<1 (carry)",
            "In `a + b`, `a ^ b` computes sum without carries, and `(unsigned)(a & b) << 1` computes carries. Loop until carry == 0!",
            lambda c: (
                c.draw_box(210, 168, 780, 260, fill="inset", stroke="border", radius=14, stroke_width=2.0),
                c.draw_text("5 + 3  WITHOUT  '+'  OPERATOR", 600, 200, color="cyan", family=FONT_MONO, size=14, bold=True, align="center", valign="middle"),
                c.draw_text("Round 1:  a = 0101 (5),  b = 0011 (3)", 600, 248, color="cream", family=FONT_MONO, size=16, bold=True, align="center", valign="middle"),
                c.draw_text("sum = a ^ b = 0110 (6)   |   carry = (a & b) << 1 = 0010 (2)", 600, 286, color="peach", family=FONT_MONO, size=15, bold=True, align="center", valign="middle"),
                c.draw_text("Round 2:  6 ^ 2 = 0100 (4),  (6 & 2)<<1 = 0100 (4)", 600, 330, color="cream", family=FONT_MONO, size=15, bold=True, align="center", valign="middle"),
                c.draw_text("Round 3:  4 ^ 4 = 0000 (0),  (4 & 4)<<1 = 1000 (8)  ->  DONE = 8!", 600, 372, color="mint", family=FONT_MONO, size=15.5, bold=True, align="center", valign="middle"),
                c.draw_hud([("a ^ b = sum without carry", "cyan"), ("(a & b) << 1 = carry", "peach"), ("5 + 3 = 8", "mint_solid")]),
            ),
        ),
    ])

    return manifest
