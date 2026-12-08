import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'dsa-patterns-progress-v1';

interface ProgressState {
  masteredPatterns: string[];
  solvedProblems: string[];
}

const DEFAULT_STATE: ProgressState = {
  masteredPatterns: [],
  solvedProblems: [],
};

function readStorage(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      masteredPatterns: Array.isArray(parsed.masteredPatterns) ? parsed.masteredPatterns : [],
      solvedProblems: Array.isArray(parsed.solvedProblems) ? parsed.solvedProblems : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function useProgress() {
  const [state, setState] = useState<ProgressState>(readStorage);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }, [state]);

  const togglePatternMastered = useCallback((patternId: string) => {
    setState((prev) => {
      const exists = prev.masteredPatterns.includes(patternId);
      return {
        ...prev,
        masteredPatterns: exists
          ? prev.masteredPatterns.filter((id) => id !== patternId)
          : [...prev.masteredPatterns, patternId],
      };
    });
  }, []);

  const toggleProblemSolved = useCallback((problemId: string) => {
    setState((prev) => {
      const exists = prev.solvedProblems.includes(problemId);
      return {
        ...prev,
        solvedProblems: exists
          ? prev.solvedProblems.filter((id) => id !== problemId)
          : [...prev.solvedProblems, problemId],
      };
    });
  }, []);

  const resetProgress = useCallback(() => {
    setState(DEFAULT_STATE);
  }, []);

  const isPatternMastered = useCallback(
    (patternId: string) => state.masteredPatterns.includes(patternId),
    [state.masteredPatterns],
  );

  const isProblemSolved = useCallback(
    (problemId: string) => state.solvedProblems.includes(problemId),
    [state.solvedProblems],
  );

  return {
    masteredPatterns: state.masteredPatterns,
    solvedProblems: state.solvedProblems,
    togglePatternMastered,
    toggleProblemSolved,
    resetProgress,
    isPatternMastered,
    isProblemSolved,
  };
}
