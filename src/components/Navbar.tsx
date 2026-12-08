import { Link } from 'react-router-dom';
import { Search, CheckCircle2, RotateCcw } from 'lucide-react';
import { ALL_PATTERNS, TOTAL_PROBLEMS_COUNT } from '../data/patterns';

interface NavbarProps {
  masteredCount: number;
  solvedCount: number;
  onOpenSearch: () => void;
  onResetProgress: () => void;
}

export function Navbar({
  masteredCount,
  solvedCount,
  onOpenSearch,
  onResetProgress,
}: NavbarProps) {
  const handleReset = () => {
    if (masteredCount === 0 && solvedCount === 0) return;
    if (window.confirm('Reset all completed patterns and solved problems?')) {
      onResetProgress();
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b-2 border-[#364659] bg-[#161c24]/95 backdrop-blur-md">
      {/* 3-color CSSBattle signature stripe */}
      <div className="flex h-1 w-full">
        <div className="w-[42%] bg-[#4dd4d0]" />
        <div className="w-[30%] bg-[#ffb074]" />
        <div className="w-[28%] bg-[#ff6b8b]" />
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-6 sm:py-3">
        {/* Brand */}
        <Link to="/" className="group flex min-w-0 items-center gap-2.5 sm:gap-3">
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-[#364659] bg-[#1f2833] shadow-[3px_3px_0px_#0d1218] transition-transform duration-150 group-hover:scale-105 sm:h-10 sm:w-10">
            <div className="grid grid-cols-2 gap-1">
              <span className="h-2 w-2 rounded-full bg-[#4dd4d0] sm:h-2.5 sm:w-2.5" />
              <span className="h-2 w-2 rounded-[3px] bg-[#ff6b8b] sm:h-2.5 sm:w-2.5" />
              <span className="h-2 w-2 rounded-tl-full bg-[#ffb074] sm:h-2.5 sm:w-2.5" />
              <span className="h-2 w-2 rounded-full border-2 border-[#7ce0a3] sm:h-2.5 sm:w-2.5" />
            </div>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="truncate font-display text-base font-bold tracking-tight text-[#f5efe6] sm:text-lg">
                DSA Patterns
              </span>
              <span className="rounded-md border border-[#4dd4d0]/40 bg-[#4dd4d0]/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#4dd4d0] sm:text-[11px]">
                C++
              </span>
            </div>
            <p className="hidden text-xs text-[#9bb0c4] sm:block">
              {ALL_PATTERNS.length} C++ Patterns
            </p>
          </div>
        </Link>

        {/* Right controls */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Live Mastery Pill */}
          <div className="hidden items-center gap-2 rounded-xl border-2 border-[#364659] bg-[#1f2833] px-3 py-1.5 font-mono text-xs md:flex">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#7ce0a3]" />
            <span className="font-semibold text-[#f5efe6]">
              {masteredCount}/{ALL_PATTERNS.length}
            </span>
            <span className="text-[#9bb0c4]">patterns</span>
            <span className="text-[#364659]">|</span>
            <span className="font-semibold text-[#ffb074]">
              {solvedCount}/{TOTAL_PROBLEMS_COUNT}
            </span>
            <span className="text-[#9bb0c4]">solved</span>
          </div>

          {/* Search trigger */}
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search patterns and problems"
            className="battle-btn flex cursor-pointer items-center gap-2 rounded-xl bg-[#1f2833] px-2.5 py-2 text-sm text-[#9bb0c4] hover:text-[#f5efe6] sm:px-3"
          >
            <Search className="h-4 w-4 text-[#4dd4d0]" />
            <span className="hidden sm:inline">Search...</span>
            <kbd className="hidden rounded-md border border-[#364659] bg-[#131920] px-1.5 py-0.5 font-mono text-[11px] text-[#ffb074] sm:inline">
              Ctrl K
            </kbd>
          </button>

          {(masteredCount > 0 || solvedCount > 0) && (
            <button
              type="button"
              onClick={handleReset}
              title="Reset local study progress"
              className="battle-btn flex cursor-pointer items-center justify-center rounded-xl bg-[#1f2833] p-2 text-[#9bb0c4] hover:text-[#ff6b8b]"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
