"""
Reusable Cairo drawing primitives for DSA Patterns PNG step-by-step slides.
Matches the CSSBattle-inspired deep navy-slate + cyan / rose / peach / mint palette.
"""

from __future__ import annotations
import math
import os
from typing import Any, Dict, List, Optional, Sequence, Tuple
import cairo

WIDTH = 1200
HEIGHT = 510
Y_SHIFT = -120.0

# Shared CSSBattle-inspired palette (RGB 0..1)
def hex_rgb(h: str) -> Tuple[float, float, float]:
    h = h.lstrip("#")
    return tuple(int(h[i : i + 2], 16) / 255.0 for i in (0, 2, 4))  # type: ignore

C = {
    "canvas": hex_rgb("#161c24"),
    "surface": hex_rgb("#1f2833"),
    "raised": hex_rgb("#283442"),
    "inset": hex_rgb("#131920"),
    "border": hex_rgb("#364659"),
    "border_bright": hex_rgb("#4f647d"),
    "shadow": hex_rgb("#0d1218"),
    "cyan": hex_rgb("#4dd4d0"),
    "cyan_bg": hex_rgb("#1c3c44"),
    "rose": hex_rgb("#ff6b8b"),
    "rose_bg": hex_rgb("#442130"),
    "peach": hex_rgb("#ffb074"),
    "peach_bg": hex_rgb("#443123"),
    "mint": hex_rgb("#7ce0a3"),
    "mint_bg": hex_rgb("#1e3d31"),
    "cream": hex_rgb("#f5efe6"),
    "muted": hex_rgb("#9bb0c4"),
    "dim": hex_rgb("#4a5c70"),
    "dim_bg": hex_rgb("#19212b"),
}

STATE_STYLES: Dict[str, Tuple[str, str, str]] = {
    # state: (fill_key, stroke_key, text_key)
    "default": ("raised", "border_bright", "cream"),
    "cyan": ("cyan_bg", "cyan", "cyan"),
    "cyan_solid": ("cyan", "cyan", "inset"),
    "rose": ("rose_bg", "rose", "rose"),
    "rose_solid": ("rose", "rose", "inset"),
    "peach": ("peach_bg", "peach", "peach"),
    "peach_solid": ("peach", "peach", "inset"),
    "mint": ("mint_bg", "mint", "mint"),
    "mint_solid": ("mint", "mint", "inset"),
    "dim": ("dim_bg", "border", "dim"),
}

FONT_SANS = "DejaVu Sans"
FONT_MONO = "JetBrainsMono Nerd Font"


class SlideCanvas:
    def __init__(
        self,
        track_label: str,
        pattern_title: str,
        step_index: int,
        total_steps: int,
        step_headline: str,
        accent: str = "cyan",
    ):
        self.surface = cairo.ImageSurface(cairo.FORMAT_ARGB32, WIDTH, HEIGHT)
        self.ctx = cairo.Context(self.surface)
        self.ctx.set_antialias(cairo.ANTIALIAS_BEST)
        self.accent = accent
        self._draw_chrome(track_label, pattern_title, step_index, total_steps, step_headline)
        # Shift stage content upward now that redundant header chrome is removed
        self.ctx.translate(0, Y_SHIFT)

    # ---------- low-level helpers ----------
    def set_color(self, key: str, alpha: float = 1.0) -> None:
        r, g, b = C[key]
        self.ctx.set_source_rgba(r, g, b, alpha)

    def rounded_rect(self, x: float, y: float, w: float, h: float, r: float) -> None:
        ctx = self.ctx
        r = min(r, w / 2.0, h / 2.0)
        ctx.new_sub_path()
        ctx.arc(x + w - r, y + r, r, -math.pi / 2, 0)
        ctx.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
        ctx.arc(x + r, y + h - r, r, math.pi / 2, math.pi)
        ctx.arc(x + r, y + r, r, math.pi, 3 * math.pi / 2)
        ctx.close_path()

    def draw_box(
        self,
        x: float,
        y: float,
        w: float,
        h: float,
        fill: str = "raised",
        stroke: str = "border",
        radius: float = 10,
        stroke_width: float = 2.0,
        shadow: float = 0.0,
        fill_alpha: float = 1.0,
    ) -> None:
        ctx = self.ctx
        if shadow > 0:
            self.rounded_rect(x + shadow, y + shadow, w, h, radius)
            self.set_color("shadow", 0.9)
            ctx.fill()
        self.rounded_rect(x, y, w, h, radius)
        self.set_color(fill, fill_alpha)
        ctx.fill_preserve()
        if stroke_width > 0:
            self.set_color(stroke)
            ctx.set_line_width(stroke_width)
            ctx.stroke()
        else:
            ctx.new_path()

    def set_font(self, family: str, size: float, bold: bool = False) -> None:
        weight = cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL
        self.ctx.select_font_face(family, cairo.FONT_SLANT_NORMAL, weight)
        self.ctx.set_font_size(size)

    def text_size(self, text: str) -> Tuple[float, float]:
        ext = self.ctx.text_extents(text)
        return ext.width, ext.height

    def draw_text(
        self,
        text: str,
        x: float,
        y: float,
        color: str = "cream",
        family: str = FONT_SANS,
        size: float = 16,
        bold: bool = False,
        align: str = "left",
        valign: str = "baseline",
        alpha: float = 1.0,
    ) -> Tuple[float, float]:
        ctx = self.ctx
        self.set_font(family, size, bold)
        ext = ctx.text_extents(text)
        tx = x
        if align == "center":
            tx = x - (ext.width / 2.0 + ext.x_bearing)
        elif align == "right":
            tx = x - (ext.width + ext.x_bearing)
        ty = y
        if valign == "middle":
            ty = y - (ext.height / 2.0 + ext.y_bearing)
        elif valign == "top":
            ty = y - ext.y_bearing
        self.set_color(color, alpha)
        ctx.move_to(tx, ty)
        ctx.show_text(text)
        return ext.width, ext.height

    def draw_pill(
        self,
        x: float,
        y: float,
        text: str,
        state: str = "cyan",
        font_size: float = 13,
        mono: bool = True,
        pad_x: float = 12,
        pad_y: float = 6,
        align: str = "left",
        shadow: float = 0.0,
    ) -> float:
        family = FONT_MONO if mono else FONT_SANS
        self.set_font(family, font_size, True)
        tw, _ = self.text_size(text)
        w = tw + pad_x * 2
        h = font_size + pad_y * 2
        bx = x if align == "left" else (x - w / 2.0 if align == "center" else x - w)
        fill, stroke, fg = STATE_STYLES.get(state, STATE_STYLES["default"])
        self.draw_box(bx, y, w, h, fill=fill, stroke=stroke, radius=h / 2.0, stroke_width=1.8, shadow=shadow)
        self.draw_text(text, bx + w / 2.0, y + h / 2.0, color=fg, family=family, size=font_size, bold=True, align="center", valign="middle")
        return w

    def draw_arrow(
        self,
        x1: float,
        y1: float,
        x2: float,
        y2: float,
        color: str = "muted",
        width: float = 2.6,
        head: float = 10.0,
        dashed: bool = False,
        alpha: float = 1.0,
    ) -> None:
        ctx = self.ctx
        angle = math.atan2(y2 - y1, x2 - x1)
        # shorten line slightly so tip ends cleanly at (x2, y2)
        lx2 = x2 - math.cos(angle) * (head * 0.65)
        ly2 = y2 - math.sin(angle) * (head * 0.65)

        ctx.save()
        self.set_color(color, alpha)
        ctx.set_line_width(width)
        ctx.set_line_cap(cairo.LINE_CAP_ROUND)
        if dashed:
            ctx.set_dash([7.0, 6.0])
        ctx.move_to(x1, y1)
        ctx.line_to(lx2, ly2)
        ctx.stroke()
        ctx.set_dash([])

        # Arrowhead triangle
        p1x = x2 - head * math.cos(angle - math.pi / 6.5)
        p1y = y2 - head * math.sin(angle - math.pi / 6.5)
        p2x = x2 - head * math.cos(angle + math.pi / 6.5)
        p2y = y2 - head * math.sin(angle + math.pi / 6.5)
        ctx.move_to(x2, y2)
        ctx.line_to(p1x, p1y)
        ctx.line_to(p2x, p2y)
        ctx.close_path()
        ctx.fill()
        ctx.restore()

    def draw_curved_arrow(
        self,
        x1: float,
        y1: float,
        cx: float,
        cy: float,
        x2: float,
        y2: float,
        color: str = "peach",
        width: float = 2.4,
        head: float = 9.5,
        dashed: bool = False,
    ) -> None:
        ctx = self.ctx
        ctx.save()
        self.set_color(color)
        ctx.set_line_width(width)
        ctx.set_line_cap(cairo.LINE_CAP_ROUND)
        if dashed:
            ctx.set_dash([6.0, 5.0])
        # Quadratic Bezier via cubic control points
        c1x = x1 + 2.0 / 3.0 * (cx - x1)
        c1y = y1 + 2.0 / 3.0 * (cy - y1)
        c2x = x2 + 2.0 / 3.0 * (cx - x2)
        c2y = y2 + 2.0 / 3.0 * (cy - y2)
        ctx.move_to(x1, y1)
        ctx.curve_to(c1x, c1y, c2x, c2y, x2, y2)
        ctx.stroke()
        ctx.set_dash([])

        angle = math.atan2(y2 - cy, x2 - cx)
        p1x = x2 - head * math.cos(angle - math.pi / 6.5)
        p1y = y2 - head * math.sin(angle - math.pi / 6.5)
        p2x = x2 - head * math.cos(angle + math.pi / 6.5)
        p2y = y2 - head * math.sin(angle + math.pi / 6.5)
        ctx.move_to(x2, y2)
        ctx.line_to(p1x, p1y)
        ctx.line_to(p2x, p2y)
        ctx.close_path()
        ctx.fill()
        ctx.restore()

    # ---------- chrome ----------
    def _draw_chrome(
        self,
        _track_label: str,
        _pattern_title: str,
        _step_index: int,
        _total_steps: int,
        _step_headline: str,
    ) -> None:
        ctx = self.ctx
        # Clean borderless diagram canvas (no repeated titles, step counts, or nested frames)
        self.set_color("canvas")
        ctx.rectangle(0, 0, WIDTH, HEIGHT)
        ctx.fill()

        # Subtle dot grid
        self.set_color("cyan", 0.075)
        for gx in range(28, WIDTH, 32):
            for gy in range(24, HEIGHT, 32):
                ctx.arc(gx, gy, 1.05, 0, math.tau)
                ctx.fill()

    # ---------- HUD bar ----------
    def draw_hud(self, chips: Sequence[Tuple[str, str]]) -> None:
        """Draw live algorithm state pills along a clean bottom divider (no nested box)."""
        # Subtle divider line in shifted coordinates (556 - 120 = 436)
        self.set_color("border", 0.7)
        self.ctx.set_line_width(1.5)
        self.ctx.move_to(40, 556)
        self.ctx.line_to(WIDTH - 40, 556)
        self.ctx.stroke()

        # Measure total width to center chips cleanly
        widths = []
        for text, _ in chips:
            self.set_font(FONT_MONO, 13.5, True)
            tw, _ = self.text_size(text)
            widths.append(tw + 26)
        total_w = sum(widths) + max(0, len(widths) - 1) * 12
        cx = max(44.0, (WIDTH - total_w) / 2.0)
        for text, state in chips:
            w = self.draw_pill(cx, 572, text, state=state, font_size=13.5, mono=True, pad_x=13, pad_y=6)
            cx += w + 12

    # ---------- High-level visual primitives ----------
    def draw_array(
        self,
        values: Sequence[Any],
        y: float = 290,
        cell_w: float = 78,
        cell_h: float = 68,
        gap: float = 12,
        states: Optional[Dict[int, str]] = None,
        top_pointers: Optional[Sequence[Tuple[int, str, str]]] = None,
        bottom_pointers: Optional[Sequence[Tuple[int, str, str]]] = None,
        window: Optional[Tuple[int, int, str, str]] = None,
        label_left: Optional[str] = None,
        show_indices: bool = True,
        center_x: float = WIDTH / 2.0,
    ) -> List[Tuple[float, float]]:
        """Draw a styled horizontal array and return center (x, y) of each cell."""
        n = len(values)
        total_w = n * cell_w + max(0, n - 1) * gap
        start_x = center_x - total_w / 2.0
        states = states or {}

        if label_left:
            self.draw_text(
                label_left,
                start_x - 18,
                y + cell_h / 2.0,
                color="muted",
                family=FONT_MONO,
                size=14,
                bold=True,
                align="right",
                valign="middle",
            )

        # Optional window highlight frame behind cells
        if window is not None:
            w_l, w_r, w_label, w_color = window
            if 0 <= w_l <= w_r < n:
                wx = start_x + w_l * (cell_w + gap) - 10
                ww = (w_r - w_l + 1) * cell_w + (w_r - w_l) * gap + 20
                wy = y - 14
                wh = cell_h + 28
                bg_key = f"{w_color}_bg" if f"{w_color}_bg" in C else "raised"
                self.draw_box(wx, wy, ww, wh, fill=bg_key, stroke=w_color, radius=14, stroke_width=2.4, fill_alpha=0.45)
                if w_label:
                    self.draw_pill(wx + ww / 2.0, wy - 30, w_label, state=w_color, font_size=12, align="center", pad_x=10, pad_y=4)

        centers: List[Tuple[float, float]] = []
        for i, val in enumerate(values):
            cx = start_x + i * (cell_w + gap)
            st = states.get(i, "default")
            fill, stroke, fg = STATE_STYLES.get(st, STATE_STYLES["default"])
            self.draw_box(cx, y, cell_w, cell_h, fill=fill, stroke=stroke, radius=11, stroke_width=2.4, shadow=3.5)
            txt = str(val)
            fsize = 21 if len(txt) <= 3 else (17 if len(txt) <= 5 else 14)
            self.draw_text(txt, cx + cell_w / 2.0, y + cell_h / 2.0, color=fg, family=FONT_MONO, size=fsize, bold=True, align="center", valign="middle")
            if show_indices:
                self.draw_text(str(i), cx + cell_w / 2.0, y + cell_h + 17, color="muted", family=FONT_MONO, size=12, align="center", valign="middle")
            centers.append((cx + cell_w / 2.0, y + cell_h / 2.0))

        # Top pointers (staggered if sharing index)
        if top_pointers:
            per_idx: Dict[int, int] = {}
            for idx, lbl, col in top_pointers:
                if 0 <= idx < n:
                    slot = per_idx.get(idx, 0)
                    per_idx[idx] = slot + 1
                    px = centers[idx][0]
                    py = y - 48 - slot * 34
                    self.draw_pill(px, py, lbl, state=f"{col}_solid", font_size=12.5, align="center", pad_x=10, pad_y=4, shadow=2)
                    if slot == 0:
                        self.draw_arrow(px, py + 23, px, y - 5, color=col, width=2.4, head=8.0)

        # Bottom pointers
        if bottom_pointers:
            per_idx_b: Dict[int, int] = {}
            for idx, lbl, col in bottom_pointers:
                if 0 <= idx < n:
                    slot = per_idx_b.get(idx, 0)
                    per_idx_b[idx] = slot + 1
                    px = centers[idx][0]
                    base_y = y + cell_h + (36 if show_indices else 18)
                    py = base_y + 18 + slot * 34
                    self.draw_pill(px, py, lbl, state=f"{col}_solid", font_size=12.5, align="center", pad_x=10, pad_y=4, shadow=2)
                    if slot == 0:
                        self.draw_arrow(px, py - 2, px, y + cell_h + (26 if show_indices else 6), color=col, width=2.4, head=8.0)

        return centers

    def draw_linked_list(
        self,
        values: Sequence[Any],
        y: float = 310,
        node_r: float = 32,
        spacing: float = 152,
        states: Optional[Dict[int, str]] = None,
        edges: Optional[Dict[int, str]] = None,  # idx -> 'right' | 'left' | 'none' | 'active_right' | 'active_left'
        cycle_to: Optional[int] = None,
        top_pointers: Optional[Sequence[Tuple[int, str, str]]] = None,
        bottom_pointers: Optional[Sequence[Tuple[int, str, str]]] = None,
        null_left: bool = False,
        null_right: bool = True,
    ) -> List[Tuple[float, float]]:
        n = len(values)
        total_w = (n - 1) * spacing
        start_x = WIDTH / 2.0 - total_w / 2.0
        states = states or {}
        edges = edges or {i: "right" for i in range(n - 1)}

        centers = [(start_x + i * spacing, y) for i in range(n)]

        # Optional NULL badges
        if null_left:
            nx = start_x - 108
            self.draw_box(nx - 32, y - 16, 64, 32, fill="inset", stroke="border", radius=8, stroke_width=1.6)
            self.draw_text("NULL", nx, y, color="muted", family=FONT_MONO, size=12, bold=True, align="center", valign="middle")
            if edges.get(-1) == "left":
                self.draw_arrow(centers[0][0] - node_r - 4, y, nx + 35, y, color="mint", width=2.8, head=9)

        if null_right and cycle_to is None:
            nx = centers[-1][0] + 108
            self.draw_box(nx - 32, y - 16, 64, 32, fill="inset", stroke="border", radius=8, stroke_width=1.6)
            self.draw_text("NULL", nx, y, color="muted", family=FONT_MONO, size=12, bold=True, align="center", valign="middle")
            if edges.get(n - 1, "right") != "none":
                self.draw_arrow(centers[-1][0] + node_r + 4, y, nx - 35, y, color="muted", width=2.4, head=8.5)

        # Draw edges between consecutive nodes
        for i in range(n - 1):
            mode = edges.get(i, "right")
            x1, y1 = centers[i]
            x2, y2 = centers[i + 1]
            if mode == "right":
                self.draw_arrow(x1 + node_r + 5, y1, x2 - node_r - 5, y2, color="muted", width=2.6, head=9)
            elif mode == "active_right":
                self.draw_arrow(x1 + node_r + 5, y1, x2 - node_r - 5, y2, color="peach", width=3.2, head=10)
            elif mode == "left":
                self.draw_arrow(x2 - node_r - 5, y2, x1 + node_r + 5, y1, color="mint", width=3.0, head=10)
            elif mode == "active_left":
                self.draw_arrow(x2 - node_r - 5, y2, x1 + node_r + 5, y1, color="rose", width=3.2, head=10)
            elif mode == "dashed_right":
                self.draw_arrow(x1 + node_r + 5, y1, x2 - node_r - 5, y2, color="dim", width=2.0, head=8, dashed=True)

        # Cycle back-edge
        if cycle_to is not None and 0 <= cycle_to < n:
            sx, sy = centers[-1]
            tx, ty = centers[cycle_to]
            mid_x = (sx + tx) / 2.0
            self.draw_curved_arrow(sx, sy + node_r + 4, mid_x, sy + 145, tx, ty + node_r + 6, color="rose", width=2.8, head=10)
            self.draw_pill(mid_x, sy + 102, "cycle edge", state="rose", font_size=11.5, align="center", pad_x=9, pad_y=3)

        # Draw nodes
        ctx = self.ctx
        for i, val in enumerate(values):
            cx, cy = centers[i]
            st = states.get(i, "default")
            fill, stroke, fg = STATE_STYLES.get(st, STATE_STYLES["default"])
            # Shadow
            ctx.arc(cx + 3.5, cy + 3.5, node_r, 0, math.tau)
            self.set_color("shadow", 0.9)
            ctx.fill()
            # Circle
            ctx.arc(cx, cy, node_r, 0, math.tau)
            self.set_color(fill)
            ctx.fill_preserve()
            self.set_color(stroke)
            ctx.set_line_width(2.8)
            ctx.stroke()
            self.draw_text(str(val), cx, cy, color=fg, family=FONT_MONO, size=20, bold=True, align="center", valign="middle")

        # Pointers (supports index == -1 for NULL_LEFT or n for NULL_RIGHT)
        def ptr_x(idx: int) -> float:
            if idx == -1:
                return start_x - 108
            if idx == n:
                return centers[-1][0] + 108
            return centers[idx][0]

        if top_pointers:
            per_idx: Dict[int, int] = {}
            for idx, lbl, col in top_pointers:
                slot = per_idx.get(idx, 0)
                per_idx[idx] = slot + 1
                px = ptr_x(idx)
                py = y - node_r - 52 - slot * 34
                self.draw_pill(px, py, lbl, state=f"{col}_solid", font_size=12.5, align="center", pad_x=10, pad_y=4, shadow=2)
                if slot == 0:
                    target_y = (y - 20) if (idx == -1 or idx == n) else (y - node_r - 5)
                    self.draw_arrow(px, py + 23, px, target_y, color=col, width=2.4, head=8.5)

        if bottom_pointers:
            per_idx_b: Dict[int, int] = {}
            for idx, lbl, col in bottom_pointers:
                slot = per_idx_b.get(idx, 0)
                per_idx_b[idx] = slot + 1
                px = ptr_x(idx)
                py = y + node_r + 30 + slot * 34
                self.draw_pill(px, py, lbl, state=f"{col}_solid", font_size=12.5, align="center", pad_x=10, pad_y=4, shadow=2)
                if slot == 0:
                    self.draw_arrow(px, py - 2, px, y + node_r + 6, color=col, width=2.4, head=8.5)

        return centers

    def draw_node_graph(
        self,
        nodes: Sequence[Tuple[str, float, float, str, str, Optional[str]]],
        edges: Sequence[Tuple[str, str, Optional[str], bool, str, float]],
        node_r: float = 27.0,
    ) -> None:
        """
        nodes: [(id, x, y, label, state, optional_badge_above)]
        edges: [(u_id, v_id, optional_weight_or_label, directed, state_color, curve_offset)]
        """
        pos = {nid: (x, y) for nid, x, y, _, _, _ in nodes}

        # Draw edges first
        for u, v, w_lbl, directed, color, curve in edges:
            x1, y1 = pos[u]
            x2, y2 = pos[v]
            dx, dy = x2 - x1, y2 - y1
            dist = math.hypot(dx, dy) or 1.0
            ux, uy = dx / dist, dy / dist
            sx, sy = x1 + ux * (node_r + 3), y1 + uy * (node_r + 3)
            ex, ey = x2 - ux * (node_r + 4), y2 - uy * (node_r + 4)
            width = 3.2 if color in ("cyan", "rose", "peach", "mint") else 2.2
            dashed = color == "dim"

            if abs(curve) > 1e-3:
                mx, my = (x1 + x2) / 2.0 - uy * curve, (y1 + y2) / 2.0 + ux * curve
                if directed:
                    self.draw_curved_arrow(sx, sy, mx, my, ex, ey, color=color, width=width, head=9.5, dashed=dashed)
                else:
                    ctx = self.ctx
                    ctx.save()
                    self.set_color(color)
                    ctx.set_line_width(width)
                    if dashed:
                        ctx.set_dash([6.0, 5.0])
                    ctx.move_to(sx, sy)
                    ctx.curve_to(sx + 2/3*(mx-sx), sy + 2/3*(my-sy), ex + 2/3*(mx-ex), ey + 2/3*(my-ey), ex, ey)
                    ctx.stroke()
                    ctx.restore()
                lx, ly = (sx + 2 * mx + ex) / 4.0, (sy + 2 * my + ey) / 4.0
            else:
                if directed:
                    self.draw_arrow(sx, sy, ex, ey, color=color, width=width, head=9.5, dashed=dashed)
                else:
                    ctx = self.ctx
                    ctx.save()
                    self.set_color(color)
                    ctx.set_line_width(width)
                    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
                    if dashed:
                        ctx.set_dash([6.0, 5.0])
                    ctx.move_to(sx, sy)
                    ctx.line_to(ex, ey)
                    ctx.stroke()
                    ctx.restore()
                lx, ly = (x1 + x2) / 2.0, (y1 + y2) / 2.0

            if w_lbl is not None:
                pill_st = color if color in ("cyan", "rose", "peach", "mint") else "default"
                self.draw_pill(lx, ly - 12, str(w_lbl), state=pill_st, font_size=12, align="center", pad_x=8, pad_y=3)

        # Draw nodes on top
        ctx = self.ctx
        for nid, x, y, lbl, st, badge in nodes:
            fill, stroke, fg = STATE_STYLES.get(st, STATE_STYLES["default"])
            ctx.arc(x + 3, y + 3, node_r, 0, math.tau)
            self.set_color("shadow", 0.9)
            ctx.fill()
            ctx.arc(x, y, node_r, 0, math.tau)
            self.set_color(fill)
            ctx.fill_preserve()
            self.set_color(stroke)
            ctx.set_line_width(2.8)
            ctx.stroke()
            fsize = 18 if len(lbl) <= 2 else (14 if len(lbl) <= 4 else 11.5)
            self.draw_text(lbl, x, y, color=fg, family=FONT_MONO, size=fsize, bold=True, align="center", valign="middle")
            if badge:
                b_col = st.replace("_solid", "") if st != "default" else "muted"
                b_state = b_col if b_col in ("cyan", "rose", "peach", "mint") else "default"
                self.draw_pill(x, y - node_r - 27, badge, state=b_state, font_size=11, align="center", pad_x=7, pad_y=2.5)

    def draw_side_panel(
        self,
        x: float,
        y: float,
        w: float,
        h: float,
        title: str,
        rows: Sequence[Tuple[str, str, str]],  # (left_text, right_text, state)
        accent: str = "cyan",
    ) -> None:
        self.draw_box(x, y, w, h, fill="inset", stroke="border", radius=12, stroke_width=1.8)
        self.draw_text(title.upper(), x + 16, y + 22, color=accent, family=FONT_MONO, size=12, bold=True, valign="middle")
        # separator
        self.set_color("border")
        self.ctx.set_line_width(1.2)
        self.ctx.move_to(x + 12, y + 36)
        self.ctx.line_to(x + w - 12, y + 36)
        self.ctx.stroke()

        ry = y + 48
        row_h = min(38.0, (h - 58) / max(1, len(rows)))
        for left_t, right_t, st in rows:
            fill, stroke, fg = STATE_STYLES.get(st, STATE_STYLES["default"])
            self.draw_box(x + 12, ry, w - 24, row_h - 6, fill=fill, stroke=stroke, radius=7, stroke_width=1.5)
            self.draw_text(left_t, x + 22, ry + (row_h - 6) / 2.0, color=fg, family=FONT_MONO, size=13, bold=True, valign="middle")
            if right_t:
                self.draw_text(right_t, x + w - 22, ry + (row_h - 6) / 2.0, color=fg, family=FONT_MONO, size=13, bold=True, align="right", valign="middle")
            ry += row_h

    def draw_stack_tray(
        self,
        x: float,
        y: float,
        w: float,
        h: float,
        title: str,
        items: Sequence[Tuple[str, str]],  # bottom to top: (label, state)
        accent: str = "peach",
    ) -> None:
        self.draw_box(x, y, w, h, fill="inset", stroke="border", radius=12, stroke_width=1.8)
        self.draw_text(title.upper(), x + w / 2.0, y + 20, color=accent, family=FONT_MONO, size=12, bold=True, align="center", valign="middle")
        item_h = 36.0
        gap = 7.0
        base_y = y + h - 14 - item_h
        for i, (lbl, st) in enumerate(items):
            iy = base_y - i * (item_h + gap)
            fill, stroke, fg = STATE_STYLES.get(st, STATE_STYLES["default"])
            self.draw_box(x + 14, iy, w - 28, item_h, fill=fill, stroke=stroke, radius=8, stroke_width=2.0, shadow=2)
            self.draw_text(lbl, x + w / 2.0, iy + item_h / 2.0, color=fg, family=FONT_MONO, size=14, bold=True, align="center", valign="middle")
        if not items:
            self.draw_text("(empty)", x + w / 2.0, y + h / 2.0 + 8, color="dim", family=FONT_MONO, size=13, align="center", valign="middle")

    def draw_queue_strip(
        self,
        x: float,
        y: float,
        w: float,
        title: str,
        items: Sequence[Tuple[str, str]],
        accent: str = "cyan",
    ) -> None:
        h = 62.0
        self.draw_box(x, y, w, h, fill="inset", stroke="border", radius=11, stroke_width=1.8)
        tw, _ = self.draw_text(title.upper(), x + 16, y + h / 2.0, color=accent, family=FONT_MONO, size=12.5, bold=True, valign="middle")
        cx = x + 16.0 + tw + 22.0
        for lbl, st in items:
            iw = max(46.0, len(lbl) * 10 + 22)
            fill, stroke, fg = STATE_STYLES.get(st, STATE_STYLES["default"])
            self.draw_box(cx, y + 12, iw, 38, fill=fill, stroke=stroke, radius=8, stroke_width=1.8)
            self.draw_text(lbl, cx + iw / 2.0, y + 31, color=fg, family=FONT_MONO, size=13.5, bold=True, align="center", valign="middle")
            cx += iw + 10
        if not items:
            self.draw_text("(empty)", cx, y + h / 2.0, color="dim", family=FONT_MONO, size=13, valign="middle")

    def draw_dp_matrix(
        self,
        row_labels: Sequence[str],
        col_labels: Sequence[str],
        grid: Sequence[Sequence[Any]],
        states: Optional[Dict[Tuple[int, int], str]] = None,
        arrows: Optional[Sequence[Tuple[Tuple[int, int], Tuple[int, int], str]]] = None,
        x0: float = 210,
        y0: float = 175,
        cell_w: float = 76,
        cell_h: float = 52,
    ) -> None:
        states = states or {}
        rows = len(grid)
        cols = len(grid[0]) if rows else 0

        # Column headers
        for j, cl in enumerate(col_labels):
            cx = x0 + j * cell_w + cell_w / 2.0
            self.draw_text(cl, cx, y0 - 16, color="cyan", family=FONT_MONO, size=14, bold=True, align="center", valign="middle")

        # Row headers + cells
        for i in range(rows):
            if i < len(row_labels):
                self.draw_text(row_labels[i], x0 - 16, y0 + i * cell_h + cell_h / 2.0, color="peach", family=FONT_MONO, size=14, bold=True, align="right", valign="middle")
            for j in range(cols):
                st = states.get((i, j), "default")
                fill, stroke, fg = STATE_STYLES.get(st, STATE_STYLES["default"])
                cx = x0 + j * cell_w
                cy = y0 + i * cell_h
                self.draw_box(cx + 3, cy + 3, cell_w - 6, cell_h - 6, fill=fill, stroke=stroke, radius=8, stroke_width=2.0)
                val = str(grid[i][j])
                self.draw_text(val, cx + cell_w / 2.0, cy + cell_h / 2.0, color=fg, family=FONT_MONO, size=16, bold=True, align="center", valign="middle")

        if arrows:
            for (r1, c1), (r2, c2), col in arrows:
                sx = x0 + c1 * cell_w + cell_w / 2.0
                sy = y0 + r1 * cell_h + cell_h / 2.0
                ex = x0 + c2 * cell_w + cell_w / 2.0
                ey = y0 + r2 * cell_h + cell_h / 2.0
                dx, dy = ex - sx, ey - sy
                d = math.hypot(dx, dy) or 1.0
                self.draw_arrow(sx + dx / d * 18, sy + dy / d * 14, ex - dx / d * 18, ey - dy / d * 14, color=col, width=2.8, head=8.5)

    def save(self, path: str) -> None:
        os.makedirs(os.path.dirname(path), exist_ok=True)
        self.surface.write_to_png(path)
