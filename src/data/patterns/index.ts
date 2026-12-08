import { PatternItem } from '../../types/pattern';
import { TRACK_1_PATTERNS } from './track1Linear';
import { TRACK_2_PATTERNS } from './track2SearchStacks';
import { TRACK_3_PATTERNS } from './track3ListsHeaps';
import { TRACK_4_PATTERNS } from './track4TreesTries';
import { TRACK_5_PATTERNS } from './track5GraphsBacktracking';
import { TRACK_6_PATTERNS } from './track6DP';
import { TRACK_7_PATTERNS } from './track7Bits';

export const ALL_PATTERNS: PatternItem[] = [
  ...TRACK_1_PATTERNS,
  ...TRACK_2_PATTERNS,
  ...TRACK_3_PATTERNS,
  ...TRACK_4_PATTERNS,
  ...TRACK_5_PATTERNS,
  ...TRACK_6_PATTERNS,
  ...TRACK_7_PATTERNS,
];

export const PATTERN_BY_ID: Record<string, PatternItem> = Object.fromEntries(
  ALL_PATTERNS.map((p) => [p.id, p]),
);

export const TOTAL_PROBLEMS_COUNT = ALL_PATTERNS.reduce(
  (acc, p) => acc + p.problems.length,
  0,
);
