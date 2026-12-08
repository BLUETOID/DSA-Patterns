import { TrackMeta } from '../types/pattern';

export const TRACKS: TrackMeta[] = [
  {
    id: 'linear',
    order: 1,
    code: 'TRACK 01',
    title: 'Linear Foundations',
    subtitle: "Two pointers, sliding windows, prefix sums, and Kadane's algorithm.",
    accent: 'cyan',
  },
  {
    id: 'search-stacks',
    order: 2,
    code: 'TRACK 02',
    title: 'Search, Intervals & Stacks',
    subtitle: 'Binary search, interval merging, and monotonic stacks/deques.',
    accent: 'peach',
  },
  {
    id: 'lists-heaps',
    order: 3,
    code: 'TRACK 03',
    title: 'Linked Lists & Heaps',
    subtitle: 'In-place pointer reversal, top-K heaps, and running medians.',
    accent: 'rose',
  },
  {
    id: 'trees-tries',
    order: 4,
    code: 'TRACK 04',
    title: 'Trees & Tries',
    subtitle: 'Tree BFS/DFS, BST ordering properties, and prefix tries.',
    accent: 'cyan',
  },
  {
    id: 'graphs-backtracking',
    order: 5,
    code: 'TRACK 05',
    title: 'Backtracking & Graphs',
    subtitle: 'Backtracking, BFS/DFS, topological sort, Dijkstra, DSU, and MST.',
    accent: 'rose',
  },
  {
    id: 'dp',
    order: 6,
    code: 'TRACK 06',
    title: 'Dynamic Programming',
    subtitle: '1D, Knapsack, 2D LCS/Grid, LIS Patience Sorting, Interval DP, State Machines, and Tree DP.',
    accent: 'peach',
  },
  {
    id: 'bits',
    order: 7,
    code: 'TRACK 07',
    title: 'Bit Manipulation',
    subtitle: 'XOR cancellation, Kernighan bit tricks, bitmask subset DP, and bitwise column counting.',
    accent: 'cyan',
  },
];

export const TRACK_BY_ID: Record<string, TrackMeta> = Object.fromEntries(
  TRACKS.map((t) => [t.id, t]),
);
