"""
Slide renderers for Track 1 (Linear Foundations) and Track 2 (Search, Intervals & Stacks).
Patterns 1..9.
"""

from __future__ import annotations
from typing import Dict, List, Tuple
from slide_primitives import SlideCanvas, FONT_MONO, FONT_SANS, WIDTH


def make_slides_part1(out_dir: str) -> Dict[str, dict]:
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
    # 1. TWO POINTERS (Two Sum II on sorted array, target = 11)
    # ------------------------------------------------------------------
    arr1 = [1, 2, 4, 6, 8, 9, 14]
    def tp_step(l: int, r: int, st: Dict[int, str], hud: list, note: str = ""):
        def draw(c: SlideCanvas):
            c.draw_array(
                arr1, y=275, cell_w=88, cell_h=72, gap=14, states=st,
                top_pointers=[(l, "L", "cyan"), (r, "R", "rose")],
                label_left="nums",
            )
            if note:
                c.draw_pill(WIDTH / 2, 430, note, state="peach", font_size=14, align="center", pad_x=16, pad_y=7)
            c.draw_hud(hud)
        return draw

    run("two-pointers", "Track 01 · Linear", "Two Pointers (Converging)", "cyan", 2, [
        (
            "Initialize pointers at opposite ends (target = 11)",
            "Place L at index 0 and R at the last index n-1. Because the array is sorted, moving L increases the sum and moving R decreases it.",
            tp_step(0, 6, {0: "cyan", 6: "rose"}, [("target = 11", "peach"), ("L = 0 (val 1)", "cyan"), ("R = 6 (val 14)", "rose"), ("sum = 15", "default")], "1 + 14 = 15 > 11  ->  shrink from right"),
        ),
        (
            "Sum 15 > 11, so decrement R to reduce sum",
            "Since nums[L] + nums[R] exceeds the target, any larger partner for R would also be too big. Eliminate index 6 by moving R left.",
            tp_step(0, 5, {0: "cyan", 5: "rose", 6: "dim"}, [("target = 11", "peach"), ("L = 0 (val 1)", "cyan"), ("R = 5 (val 9)", "rose"), ("sum = 10", "default")], "1 + 9 = 10 < 11  ->  grow from left"),
        ),
        (
            "Sum 10 < 11, so increment L to increase sum",
            "Now 1 + 9 = 10 is too small. Index 0 paired with even the largest remaining value cannot reach 11, so move L right.",
            tp_step(1, 5, {0: "dim", 1: "cyan", 5: "rose", 6: "dim"}, [("target = 11", "peach"), ("L = 1 (val 2)", "cyan"), ("R = 5 (val 9)", "rose"), ("sum = 11", "mint")], "2 + 9 = 11 == target  ->  MATCH!"),
        ),
        (
            "Exact match found in O(n) time, O(1) space",
            "nums[1] + nums[5] = 2 + 9 = 11. Each pointer moved monotonically across the array, eliminating brute-force O(n^2) pairs.",
            tp_step(1, 5, {0: "dim", 1: "mint", 5: "mint", 6: "dim"}, [("FOUND: [1, 5]", "mint_solid"), ("2 + 9 = 11", "mint"), ("Steps: 3", "cyan"), ("Space: O(1)", "peach")]),
        ),
    ])

    # ------------------------------------------------------------------
    # 2. FAST & SLOW POINTERS (Floyd's Cycle Detection)
    # ------------------------------------------------------------------
    ll_vals = [3, 2, 0, -4, 7]
    def fs_step(slow: int, fast: int, st: Dict[int, str], hud: list, msg: str = ""):
        def draw(c: SlideCanvas):
            c.draw_linked_list(
                ll_vals, y=275, node_r=34, spacing=155,
                states=st, cycle_to=1, null_right=False,
                top_pointers=[(slow, "slow (+1)", "cyan"), (fast, "fast (+2)", "rose")],
            )
            if msg:
                c.draw_pill(WIDTH / 2, 468, msg, state="mint" if "MEET" in msg else "peach", font_size=13.5, align="center", pad_x=16, pad_y=6)
            c.draw_hud(hud)
        return draw

    run("fast-slow-pointers", "Track 01 · Linear", "Fast & Slow Pointers", "cyan", 2, [
        (
            "Start both slow and fast at head (node 3)",
            "Both pointers begin at the head. In each iteration, slow advances 1 node and fast advances 2 nodes.",
            fs_step(0, 0, {0: "peach"}, [("slow = 3", "cyan"), ("fast = 3", "rose"), ("step = 0", "default")], "Cycle loops from node 7 back to node 2"),
        ),
        (
            "Step 1: slow moves +1, fast jumps +2",
            "slow enters the cycle at node 2 while fast leaps ahead to node 0.",
            fs_step(1, 2, {1: "cyan", 2: "rose"}, [("slow = 2", "cyan"), ("fast = 0", "rose"), ("step = 1", "default")], "Relative speed inside cycle = 1 node/step"),
        ),
        (
            "Step 2: fast wraps around the cycle edge",
            "slow moves to node 0; fast moves from 0 -> -4 -> 7, approaching the cycle back-edge.",
            fs_step(2, 4, {2: "cyan", 4: "rose"}, [("slow = 0", "cyan"), ("fast = 7", "rose"), ("step = 2", "default")], "fast is now 2 steps behind slow inside the loop"),
        ),
        (
            "Step 3: fast wraps back to node 2, closing the gap",
            "slow moves to -4; fast hops 7 -> 2 -> 0 (only 1 node behind slow!).",
            fs_step(3, 2, {3: "cyan", 2: "rose"}, [("slow = -4", "cyan"), ("fast = 0", "rose"), ("step = 3", "default")], "Gap shrinks by 1 every iteration -> guaranteed collision"),
        ),
        (
            "Step 4: slow == fast at node 7 -> Cycle Detected!",
            "Both pointers collide at node 7. Resetting one pointer to head and moving both +1 will find the cycle entry (node 2).",
            fs_step(4, 4, {4: "mint"}, [("COLLISION at 7", "mint_solid"), ("Cycle = true", "mint"), ("Space: O(1)", "cyan")], "MEET! slow == fast proves a cycle exists"),
        ),
    ])

    # ------------------------------------------------------------------
    # 3. SLIDING WINDOW (Smallest subarray with sum >= 7)
    # ------------------------------------------------------------------
    sw_arr = [2, 3, 1, 2, 4, 3]
    def sw_step(l: int, r: int, cur_sum: int, best: str, st: Dict[int, str], w_col: str, w_lbl: str, action: str):
        def draw(c: SlideCanvas):
            c.draw_array(
                sw_arr, y=280, cell_w=92, cell_h=72, gap=14, states=st,
                window=(l, r, w_lbl, w_col),
                bottom_pointers=[(l, "L", "cyan"), (r, "R", "rose")],
                label_left="nums",
            )
            c.draw_pill(WIDTH / 2, 162, action, state=w_col, font_size=14, align="center", pad_x=16, pad_y=6)
            c.draw_hud([("target >= 7", "default"), (f"window [{l}..{r}]", "cyan"), (f"sum = {cur_sum}", w_col), (f"minLen = {best}", "mint")])
        return draw

    run("sliding-window", "Track 01 · Linear", "Sliding Window (Variable)", "cyan", 2, [
        (
            "Expand R right until window sum reaches target >= 7",
            "Grow the window by adding nums[R] into the running sum. At [0..2], sum is 2+3+1 = 6 < 7, so keep expanding.",
            sw_step(0, 2, 6, "inf", {0: "cyan", 1: "cyan", 2: "cyan"}, "cyan", "sum = 6 < 7", "Expand R to accumulate sum"),
        ),
        (
            "Valid window [0..3] with sum = 8 >= 7 -> record len 4",
            "Adding nums[3]=2 pushes sum to 8. Whenever the window is valid, record its length and shrink L from the left.",
            sw_step(0, 3, 8, "4", {0: "peach", 1: "peach", 2: "peach", 3: "peach"}, "peach", "sum = 8 >= 7 (len 4)", "Valid! Try shrinking L while sum >= 7"),
        ),
        (
            "Shrink L to index 1: sum drops to 6 < 7",
            "Removing nums[0]=2 brings sum down to 6. Window is invalid again, so resume expanding R.",
            sw_step(1, 3, 6, "4", {0: "dim", 1: "cyan", 2: "cyan", 3: "cyan"}, "cyan", "sum = 6 < 7", "Removed nums[0]=2 -> expand R next"),
        ),
        (
            "Expand R to 4 (val 4): sum = 10 -> shrink L to tighten",
            "Adding 4 gives sum = 10 on [1..4] (len 4). Shrinking L past index 1 (val 3) gives [2..4] with sum = 7 (len 3!).",
            sw_step(2, 4, 7, "3", {0: "dim", 1: "dim", 2: "peach", 3: "peach", 4: "peach"}, "peach", "sum = 7 >= 7 (len 3)", "New best minLen = 3 on [1, 2, 4]"),
        ),
        (
            "Expand R to 5 (val 3), shrink L to 4 -> Optimal len 2!",
            "After moving L to 3 (sum=6), adding nums[5]=3 gives sum=9 on [3..5], then shrinking L to 4 yields [4, 3] with sum = 7 and length 2.",
            sw_step(4, 5, 7, "2", {0: "dim", 1: "dim", 2: "dim", 3: "dim", 4: "mint", 5: "mint"}, "mint", "OPTIMAL: [4, 3] len = 2", "Each element enters & leaves once -> O(n)"),
        ),
    ])

    # ------------------------------------------------------------------
    # 4. PREFIX SUM (Range sum queries in O(1))
    # ------------------------------------------------------------------
    ps_nums = [3, 1, 4, 2, 5, 2]
    ps_pre = [0, 3, 4, 8, 10, 15, 17]
    def ps_step(built_to: int, query: Tuple[int, int] | None, hud: list, note: str):
        def draw(c: SlideCanvas):
            nst = {}
            if query:
                for i in range(query[0], query[1] + 1):
                    nst[i] = "peach"
            c.draw_array(ps_nums, y=195, cell_w=82, cell_h=62, gap=14, states=nst, label_left="nums")
            p_vals = [ps_pre[i] if i <= built_to else "?" for i in range(len(ps_pre))]
            pst = {}
            for i in range(len(ps_pre)):
                if i <= built_to:
                    pst[i] = "cyan" if i == built_to and not query else "default"
                else:
                    pst[i] = "dim"
            bot = []
            if query:
                l, r = query
                pst[l] = "rose"
                pst[r + 1] = "mint"
                bot = [(l, f"pref[{l}]={ps_pre[l]}", "rose"), (r + 1, f"pref[{r+1}]={ps_pre[r+1]}", "mint")]
            c.draw_array(p_vals, y=340, cell_w=82, cell_h=62, gap=14, states=pst, bottom_pointers=bot, label_left="pref")
            c.draw_pill(WIDTH / 2, 488, note, state="mint" if query else "cyan", font_size=13.5, align="center", pad_x=16, pad_y=6)
            c.draw_hud(hud)
        return draw

    run("prefix-sum", "Track 01 · Linear", "Prefix Sum", "cyan", 3, [
        (
            "Initialize prefix array of size n+1 with pref[0] = 0",
            "Using a leading 0 sentinel avoids boundary checks when querying ranges starting at index 0.",
            ps_step(0, None, [("pref[0] = 0", "cyan"), ("pref[i+1] = pref[i] + nums[i]", "peach")], "Sentinel 0 makes sum(L..R) = pref[R+1] - pref[L]"),
        ),
        (
            "Accumulate running sums left to right",
            "Each entry pref[i+1] stores the sum of nums[0..i]: pref[1]=3, pref[2]=4, pref[3]=8.",
            ps_step(3, None, [("pref[3] = 3 + 1 + 4 = 8", "cyan"), ("Build Time: O(n)", "default")], "Prefix table fills in a single linear pass"),
        ),
        (
            "Finish building complete prefix sum table",
            "All 7 entries are ready. Now ANY subarray sum [L..R] can be answered in O(1) without looping.",
            ps_step(6, None, [("pref = [0,3,4,8,10,15,17]", "cyan"), ("Ready for O(1) queries", "mint")], "Precomputation done -> O(1) per range query"),
        ),
        (
            "Query sum(L=2, R=4) in O(1): pref[5] - pref[2]",
            "Subtract everything before index 2 (pref[2]=4) from everything up to index 4 (pref[5]=15) to get 4+2+5 = 11.",
            ps_step(6, (2, 4), [("Query [2..4]", "peach"), ("pref[5] = 15", "mint"), ("pref[2] = 4", "rose"), ("15 - 4 = 11", "mint_solid")], "sum(2..4) = pref[5] - pref[2] = 15 - 4 = 11"),
        ),
    ])

    # ------------------------------------------------------------------
    # 5. KADANE'S & GREEDY (Max Subarray Sum)
    # ------------------------------------------------------------------
    kd_arr = [-2, 1, -3, 4, -1, 2, 1, -5]
    def kd_step(idx: int, sub: Tuple[int, int] | None, cur: int, best: int, st: Dict[int, str], msg: str):
        def draw(c: SlideCanvas):
            w = (sub[0], sub[1], f"active subarray (cur={cur})", "peach" if cur < best else "mint") if sub else None
            c.draw_array(kd_arr, y=285, cell_w=82, cell_h=68, gap=12, states=st, window=w, bottom_pointers=[(idx, f"i={idx}", "cyan")], label_left="nums")
            c.draw_pill(WIDTH / 2, 165, msg, state="peach", font_size=14, align="center", pad_x=16, pad_y=6)
            c.draw_hud([(f"i = {idx}", "cyan"), (f"cur = {cur}", "peach"), (f"best = {best}", "mint")])
        return draw

    run("kadane-greedy", "Track 01 · Linear", "Kadane's & Greedy", "cyan", 3, [
        (
            "Start at i=0: cur = -2, best = -2",
            "At every index, Kadane's greedy choice is: extend the previous subarray (cur + x) OR start fresh at x.",
            kd_step(0, (0, 0), -2, -2, {0: "rose"}, "cur = max(nums[i], cur + nums[i])"),
        ),
        (
            "At i=1 (val 1): cur + 1 = -1 < 1 -> restart fresh!",
            "Carrying a negative prefix (-2) only hurts future sums. Greedily discard it and start a new subarray at index 1.",
            kd_step(1, (1, 1), 1, 1, {0: "dim", 1: "mint"}, "Restart: max(1, -2 + 1) = 1"),
        ),
        (
            "At i=3 (val 4): prefix became -2 -> restart at 4!",
            "After i=2 (-3), cur dropped to -2. At i=3, starting fresh at 4 beats extending (-2+4=2). New best = 4.",
            kd_step(3, (3, 3), 4, 4, {0: "dim", 1: "dim", 2: "dim", 3: "mint"}, "Restart at index 3: cur = 4, best = 4"),
        ),
        (
            "Extend through -1, +2, +1 -> peak subarray [4, -1, 2, 1]",
            "Even though index 4 is -1, cur stays positive (3 > 0), so extending captures +2 and +1 for a peak sum of 6!",
            kd_step(6, (3, 6), 6, 6, {0: "dim", 1: "dim", 2: "dim", 3: "mint", 4: "peach", 5: "mint", 6: "mint"}, "Keep positive prefix: 4 + (-1) + 2 + 1 = 6"),
        ),
        (
            "At i=7 (-5): cur drops to 1, best stays 6",
            "Finished in a single O(n) pass with O(1) space. Maximum subarray sum is 6.",
            kd_step(7, (3, 6), 1, 6, {0: "dim", 1: "dim", 2: "dim", 3: "mint", 4: "mint", 5: "mint", 6: "mint", 7: "rose"}, "Answer: best = 6 on subarray [4, -1, 2, 1]"),
        ),
    ])

    # ------------------------------------------------------------------
    # 6. BINARY SEARCH (Classic & Search Space Halving, target = 23)
    # ------------------------------------------------------------------
    bs_arr = [3, 7, 11, 16, 20, 23, 31, 42]
    def bs_step(lo: int, mid: int, hi: int, st: Dict[int, str], note: str, found: bool = False):
        def draw(c: SlideCanvas):
            ptrs = [(lo, "lo", "cyan"), (mid, "mid", "mint" if found else "peach"), (hi, "hi", "rose")]
            c.draw_array(bs_arr, y=280, cell_w=82, cell_h=68, gap=12, states=st, top_pointers=ptrs, label_left="nums")
            c.draw_pill(WIDTH / 2, 430, note, state="mint" if found else "peach", font_size=14, align="center", pad_x=16, pad_y=6)
            c.draw_hud([("target = 23", "default"), (f"lo = {lo}", "cyan"), (f"mid = {mid} (val {bs_arr[mid]})", "mint" if found else "peach"), (f"hi = {hi}", "rose")])
        return draw

    run("binary-search", "Track 02 · Search & Stacks", "Binary Search", "peach", 1, [
        (
            "Initialize search bounds [lo=0, hi=7], compute mid=3",
            "Use mid = lo + (hi - lo) / 2 to avoid integer overflow. Compare nums[3] = 16 against target = 23.",
            bs_step(0, 3, 7, {3: "peach"}, "nums[3] = 16 < 23  ->  discard left half [0..3]"),
        ),
        (
            "Half the array eliminated! New bounds [lo=4, hi=7], mid=5",
            "Because the array is monotonic, nothing in [0..3] can be 23. Set lo = mid + 1 = 4 and recompute mid = 5.",
            bs_step(4, 5, 7, {0: "dim", 1: "dim", 2: "dim", 3: "dim", 5: "mint"}, "nums[5] = 23 == target  ->  FOUND!", found=True),
        ),
        (
            "Why Binary Search works on answers too (Predicate Monotonicity)",
            "Binary search applies to ANY monotonic boolean predicate F,F,F,T,T,T — find the first True boundary in O(log N).",
            lambda c: (
                c.draw_array(["F", "F", "F", "F", "T", "T", "T", "T"], y=260, cell_w=82, cell_h=64, gap=12,
                             states={0: "rose", 1: "rose", 2: "rose", 3: "rose", 4: "mint", 5: "cyan", 6: "cyan", 7: "cyan"},
                             top_pointers=[(4, "first True", "mint")], label_left="ok(x)"),
                c.draw_pill(WIDTH / 2, 415, "if ok(mid): hi = mid   else: lo = mid + 1", state="peach", font_size=14, align="center", pad_x=18, pad_y=7),
                c.draw_hud([("Search space halved each step", "cyan"), ("Iterations <= ceil(log2 N)", "mint"), ("Space: O(1)", "peach")]),
            ),
        ),
    ])

    # ------------------------------------------------------------------
    # 7. MERGE INTERVALS
    # ------------------------------------------------------------------
    def draw_intervals_slide(c: SlideCanvas, raw: list, merged: list, hud: list, note: str):
        # Timeline axis x: 140..1080 representing 0..16
        x0, x1 = 150.0, 1080.0
        scale = (x1 - x0) / 16.0
        axis_y = 485.0
        c.set_color("border_bright")
        c.ctx.set_line_width(2.0)
        c.ctx.move_to(x0, axis_y)
        c.ctx.line_to(x1, axis_y)
        c.ctx.stroke()
        for t in range(0, 17, 2):
            tx = x0 + t * scale
            c.set_color("border_bright")
            c.ctx.move_to(tx, axis_y - 6)
            c.ctx.line_to(tx, axis_y + 6)
            c.ctx.stroke()
            c.draw_text(str(t), tx, axis_y + 20, color="muted", family=FONT_MONO, size=12, align="center", valign="middle")

        c.draw_text("SORTED INPUT", 132, 225, color="muted", family=FONT_MONO, size=11.5, bold=True, align="right", valign="middle")
        for idx, (s, e, st) in enumerate(raw):
            bx = x0 + s * scale
            bw = (e - s) * scale
            by = 165 + idx * 42
            fill, stroke, fg = (
                ("cyan_bg", "cyan", "cyan") if st == "cyan" else
                ("peach_bg", "peach", "peach") if st == "peach" else
                ("rose_bg", "rose", "rose") if st == "rose" else
                ("mint_bg", "mint", "mint") if st == "mint" else
                ("dim_bg", "border", "dim") if st == "dim" else
                ("raised", "border_bright", "cream")
            )
            c.draw_box(bx, by, bw, 32, fill=fill, stroke=stroke, radius=8, stroke_width=2.2, shadow=2)
            c.draw_text(f"[{s}, {e}]", bx + bw / 2, by + 16, color=fg, family=FONT_MONO, size=13, bold=True, align="center", valign="middle")

        c.draw_text("MERGED", 132, 425, color="mint", family=FONT_MONO, size=12, bold=True, align="right", valign="middle")
        for s, e, st in merged:
            bx = x0 + s * scale
            bw = (e - s) * scale
            fill, stroke, fg = ("mint_bg", "mint", "mint") if st == "mint" else ("peach_bg", "peach", "peach")
            c.draw_box(bx, 408, bw, 36, fill=fill, stroke=stroke, radius=9, stroke_width=2.4, shadow=3)
            c.draw_text(f"[{s}, {e}]", bx + bw / 2, 426, color=fg, family=FONT_MONO, size=14, bold=True, align="center", valign="middle")

        c.draw_pill(WIDTH / 2, 355, note, state="peach", font_size=13, align="center", pad_x=14, pad_y=5)
        c.draw_hud(hud)

    run("merge-intervals", "Track 02 · Search & Stacks", "Merge Intervals", "peach", 2, [
        (
            "Step 1: Sort all intervals by start time",
            "Sorting by start ensures any overlapping intervals become adjacent. Seed merged[] with the first interval [1, 3].",
            lambda c: draw_intervals_slide(c, [(1, 3, "cyan"), (2, 6, "default"), (8, 10, "default"), (9, 13, "default")], [(1, 3, "mint")], [("Sorted by start", "cyan"), ("cur = [1, 3]", "mint")], "Compare next.start <= cur.end to check overlap"),
        ),
        (
            "Check [2, 6]: start 2 <= 3 -> Overlap! Extend end to max(3, 6)",
            "Because [2, 6] starts before [1, 3] ends, merge them into [1, 6] by updating the last merged interval's end.",
            lambda c: draw_intervals_slide(c, [(1, 3, "dim"), (2, 6, "peach"), (8, 10, "default"), (9, 13, "default")], [(1, 6, "peach")], [("2 <= 3 -> OVERLAP", "peach"), ("merged = [[1, 6]]", "mint")], "end = max(3, 6) = 6"),
        ),
        (
            "Check [8, 10]: start 8 > 6 -> Disjoint! Append new interval",
            "Since 8 > 6, [8, 10] does not overlap [1, 6]. Push it onto merged[] as the new active interval.",
            lambda c: draw_intervals_slide(c, [(1, 3, "dim"), (2, 6, "dim"), (8, 10, "cyan"), (9, 13, "default")], [(1, 6, "mint"), (8, 10, "peach")], [("8 > 6 -> DISJOINT", "cyan"), ("merged = [[1,6], [8,10]]", "mint")], "No overlap -> start a new merged block"),
        ),
        (
            "Check [9, 13]: start 9 <= 10 -> Merge into [8, 13] (Done!)",
            "Final result has 2 merged intervals. Overall time is O(n log n) due to sorting, linear scan afterward.",
            lambda c: draw_intervals_slide(c, [(1, 3, "dim"), (2, 6, "dim"), (8, 10, "dim"), (9, 13, "mint")], [(1, 6, "mint"), (8, 13, "mint")], [("RESULT: [[1,6], [8,13]]", "mint_solid"), ("Time: O(n log n)", "peach")], "All overlaps collapsed in a single pass"),
        ),
    ])

    # ------------------------------------------------------------------
    # 8. MONOTONIC STACK (Next Greater Element)
    # ------------------------------------------------------------------
    ms_arr = [2, 1, 5, 3, 6]
    def ms_step(idx: int, st: Dict[int, str], ans: list, stack_items: list, hud: list, note: str):
        def draw(c: SlideCanvas):
            c.draw_array(ms_arr, y=200, cell_w=84, cell_h=64, gap=12, states=st, top_pointers=[(idx, f"i={idx}", "cyan")], label_left="nums", center_x=470)
            ans_st = {i: ("mint" if ans[i] != -1 else "dim") for i in range(len(ans))}
            c.draw_array(ans, y=345, cell_w=84, cell_h=64, gap=12, states=ans_st, label_left="ans ", center_x=470)
            c.draw_stack_tray(890, 155, 225, 345, "Monotonic Stack", stack_items, accent="peach")
            c.draw_pill(470, 468, note, state="peach", font_size=13.5, align="center", pad_x=15, pad_y=6)
            c.draw_hud(hud)
        return draw

    run("monotonic-stack", "Track 02 · Search & Stacks", "Monotonic Stack", "peach", 2, [
        (
            "Push index 0 (val 2) onto empty decreasing stack",
            "We store indices in strictly decreasing order of value. Waiting elements sit on the stack until a bigger number arrives.",
            ms_step(0, {0: "cyan"}, [-1, -1, -1, -1, -1], [("idx 0 (val 2)", "cyan")], [("curr = 2", "cyan"), ("stack = [0]", "peach")], "Stack keeps unresolved indices (decreasing values)"),
        ),
        (
            "i=1 (val 1): 1 < top(2), so push index 1",
            "1 is smaller than 2, so it preserves the decreasing invariant. Push index 1 onto the stack.",
            ms_step(1, {0: "peach", 1: "cyan"}, [-1, -1, -1, -1, -1], [("idx 0 (val 2)", "default"), ("idx 1 (val 1)", "cyan")], [("curr = 1 < 2", "cyan"), ("stack = [0, 1]", "peach")], "Still decreasing: 2 > 1 -> push"),
        ),
        (
            "i=2 (val 5): 5 > 1 and 5 > 2 -> POP BOTH & resolve!",
            "5 breaks the decreasing order! Pop idx 1 (ans[1]=5) and pop idx 0 (ans[0]=5), then push idx 2.",
            ms_step(2, {0: "mint", 1: "mint", 2: "rose"}, [5, 5, -1, -1, -1], [("idx 2 (val 5)", "rose")], [("POP 1, 0 -> ans=5", "mint"), ("stack = [2]", "peach")], "Each element pushed & popped at most once -> O(n)"),
        ),
        (
            "i=3 (val 3): 3 < 5 -> push idx 3",
            "3 does not exceed stack top (5), so push idx 3 and continue.",
            ms_step(3, {0: "dim", 1: "dim", 2: "peach", 3: "cyan"}, [5, 5, -1, -1, -1], [("idx 2 (val 5)", "default"), ("idx 3 (val 3)", "cyan")], [("curr = 3 < 5", "cyan"), ("stack = [2, 3]", "peach")], "Stack holds [5, 3] waiting for next greater"),
        ),
        (
            "i=4 (val 6): 6 > 3 and 6 > 5 -> POP BOTH! ans = [5,5,6,6,-1]",
            "6 resolves both idx 3 and idx 2. Index 4 remains on the stack with no greater element to its right (-1).",
            ms_step(4, {0: "dim", 1: "dim", 2: "mint", 3: "mint", 4: "rose"}, [5, 5, 6, 6, -1], [("idx 4 (val 6)", "mint")], [("ans = [5, 5, 6, 6, -1]", "mint_solid"), ("Time: O(n)", "cyan")], "Remaining stack entries keep default -1"),
        ),
    ])

    # ------------------------------------------------------------------
    # 9. MONOTONIC DEQUE (Sliding Window Maximum, k = 3)
    # ------------------------------------------------------------------
    md_arr = [1, 3, -1, -3, 5, 3]
    def md_step(l: int, r: int, st: Dict[int, str], dq: list, out: list, note: str):
        def draw(c: SlideCanvas):
            c.draw_array(md_arr, y=195, cell_w=86, cell_h=64, gap=14, states=st, window=(l, r, f"window [{l}..{r}] (k=3)", "cyan"), label_left="nums")
            c.draw_queue_strip(110, 320, 980, "Deque (idx:val)", dq, accent="peach")
            c.draw_queue_strip(110, 405, 980, "Window Maxes", [(str(x), "mint") for x in out], accent="mint")
            c.draw_pill(WIDTH / 2, 495, note, state="peach", font_size=13.5, align="center", pad_x=16, pad_y=5)
            c.draw_hud([("k = 3", "default"), (f"front = max", "peach"), (f"output = {out}", "mint")])
        return draw

    run("monotonic-deque", "Track 02 · Search & Stacks", "Monotonic Deque (Window Max)", "peach", 2, [
        (
            "Fill first window [0..2]: pop smaller values from back",
            "When inserting 3, pop 1 from back because 1 can never be the max while 3 is in the window. Then push -1.",
            md_step(0, 2, {0: "dim", 1: "mint", 2: "cyan"}, [("1 : 3 (MAX)", "mint"), ("2 : -1", "cyan")], [3], "Front of deque always holds the current window maximum"),
        ),
        (
            "Slide to [1..3] (add -3): index 1 still in bounds -> max = 3",
            "-3 is smaller than back (-1), so push it to the back. Front index 1 is >= L (1), so window max stays 3.",
            md_step(1, 3, {0: "dim", 1: "mint", 2: "cyan", 3: "cyan"}, [("1 : 3 (MAX)", "mint"), ("2 : -1", "default"), ("3 : -3", "cyan")], [3, 3], "Check front expiration: idx < i - k + 1 -> pop_front()"),
        ),
        (
            "Slide to [2..4] (add 5): expire front 1, pop -3 & -1 from back!",
            "First pop expired index 1 from front. Then 5 beats both -3 and -1, clearing the back before pushing 5.",
            md_step(2, 4, {0: "dim", 1: "dim", 2: "dim", 3: "dim", 4: "mint"}, [("4 : 5 (MAX)", "mint")], [3, 3, 5], "5 dominates all older elements -> deque has just [4:5]"),
        ),
        (
            "Slide to [3..5] (add 3): 3 < 5 -> push back, max stays 5",
            "Final output [3, 3, 5, 5] computed in O(n) time because each index enters and leaves the deque at most once.",
            md_step(3, 5, {0: "dim", 1: "dim", 2: "dim", 3: "dim", 4: "mint", 5: "cyan"}, [("4 : 5 (MAX)", "mint"), ("5 : 3", "cyan")], [3, 3, 5, 5], "Complete! O(n) sliding window max without a heap"),
        ),
    ])

    return manifest
