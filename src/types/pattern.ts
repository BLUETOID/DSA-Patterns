export type TrackId =
  | 'linear'
  | 'search-stacks'
  | 'lists-heaps'
  | 'trees-tries'
  | 'graphs-backtracking'
  | 'dp'
  | 'bits';

export type AccentTone = 'cyan' | 'peach' | 'rose';
export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface TrackMeta {
  id: TrackId;
  order: number;
  code: string;
  title: string;
  subtitle: string;
  accent: AccentTone;
}

export interface ProblemItem {
  id: string;
  number: number;
  title: string;
  url: string;
  difficulty: Difficulty;
  hint: string;
}

export interface PatternItem {
  id: string;
  number: number;
  track: TrackId;
  title: string;
  tagline: string;
  difficulty: Difficulty;
  timeComplexity: string;
  spaceComplexity: string;
  intuition: string;
  whenToUse: string[];
  cppTitle: string;
  cppCode: string;
  pitfalls: string[];
  problems: ProblemItem[];
  relatedPatterns: string[];
}
