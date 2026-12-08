import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ArrowUpRight,
  Clock,
  Filter,
  Layers,
} from 'lucide-react';
import { ALL_PATTERNS, TOTAL_PROBLEMS_COUNT } from '../data/patterns';
import { TRACKS } from '../data/tracks';
import { SLIDE_MANIFEST } from '../data/slideManifest';
import { AccentTone, Difficulty, TrackId } from '../types/pattern';

interface HomePageProps {
  masteredPatterns: string[];
  solvedProblems: string[];
  isPatternMastered: (id: string) => boolean;
  isProblemSolved: (id: string) => boolean;
}

const ACCENT_CHIP: Record<AccentTone, string> = {
  cyan: 'border-[#4dd4d0]/50 bg-[#4dd4d0]/15 text-[#4dd4d0]',
  peach: 'border-[#ffb074]/50 bg-[#ffb074]/15 text-[#ffb074]',
  rose: 'border-[#ff6b8b]/50 bg-[#ff6b8b]/15 text-[#ff6b8b]',
};

const DIFF_BADGE: Record<Difficulty, string> = {
  Easy: 'border-[#4dd4d0]/45 bg-[#4dd4d0]/15 text-[#4dd4d0]',
  Medium: 'border-[#ffb074]/45 bg-[#ffb074]/15 text-[#ffb074]',
  Hard: 'border-[#ff6b8b]/45 bg-[#ff6b8b]/15 text-[#ff6b8b]',
};

export function HomePage({
  masteredPatterns,
  solvedProblems,
  isPatternMastered,
  isProblemSolved,
}: HomePageProps) {
  const [selectedTrack, setSelectedTrack] = useState<TrackId | 'all'>('all');
  const [selectedDiff, setSelectedDiff] = useState<Difficulty | 'All'>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | 'remaining' | 'mastered'>('all');

  const masteredPct = Math.round((masteredPatterns.length / ALL_PATTERNS.length) * 100);
  const solvedPct = Math.round((solvedProblems.length / TOTAL_PROBLEMS_COUNT) * 100);

  const visibleTracks = useMemo(() => {
    return TRACKS.filter((t) => selectedTrack === 'all' || t.id === selectedTrack)
      .map((track) => {
        const patterns = ALL_PATTERNS.filter((p) => {
          if (p.track !== track.id) return false;
          if (selectedDiff !== 'All' && p.difficulty !== selectedDiff) return false;
          if (statusFilter === 'mastered' && !isPatternMastered(p.id)) return false;
          if (statusFilter === 'remaining' && isPatternMastered(p.id)) return false;
          return true;
        });
        return { track, patterns };
      })
      .filter((group) => group.patterns.length > 0);
  }, [selectedTrack, selectedDiff, statusFilter, isPatternMastered]);

  const totalVisible = visibleTracks.reduce((sum, g) => sum + g.patterns.length, 0);

  return (
    <main className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6">
      {/* Compact Header (no nested box-inside-box) */}
      <section className="mb-8 flex flex-col justify-between gap-6 border-b-2 border-[#283442] pb-7 lg:flex-row lg:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold leading-tight text-[#f5efe6] sm:text-4xl">
            <span className="text-[#4dd4d0]">DSA Patterns</span>{' '}
            in <span className="text-[#ffb074]">C++</span>
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#b9c8d8] sm:text-base">
            {ALL_PATTERNS.length} patterns from Two Pointers to Dijkstra, DP, and Bit Manipulation — loop invariants, pattern variants, step-by-step diagrams, C++17 templates, and {TOTAL_PROBLEMS_COUNT} LeetCode problems.
          </p>
        </div>

        {/* Clean inline progress bars (no nested card) */}
        <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center lg:w-auto lg:min-w-[340px]">
          <div className="flex-1">
            <div className="mb-1 flex items-center justify-between font-mono text-xs">
              <span className="text-[#9bb0c4]">Patterns</span>
              <span className="font-bold text-[#4dd4d0]">
                {masteredPatterns.length}/{ALL_PATTERNS.length}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-[#1f2833]">
              <div
                className="h-full rounded-full bg-[#4dd4d0] transition-all duration-300"
                style={{ width: `${masteredPct}%` }}
              />
            </div>
          </div>

          <div className="flex-1">
            <div className="mb-1 flex items-center justify-between font-mono text-xs">
              <span className="text-[#9bb0c4]">Problems</span>
              <span className="font-bold text-[#ffb074]">
                {solvedProblems.length}/{TOTAL_PROBLEMS_COUNT}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-[#1f2833]">
              <div
                className="h-full rounded-full bg-[#ffb074] transition-all duration-300"
                style={{ width: `${solvedPct}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Filter Bar — horizontal swipeable on phone, wrapped on tablet/desktop */}
      <section className="mb-8 space-y-3 sm:mb-10">
        <div className="no-scrollbar -mx-4 flex flex-nowrap items-center gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
          <button
            type="button"
            onClick={() => setSelectedTrack('all')}
            className={`battle-btn shrink-0 cursor-pointer rounded-xl px-3.5 py-1.5 font-mono text-xs font-bold ${
              selectedTrack === 'all'
                ? 'border-[#f5efe6] bg-[#f5efe6] text-[#131920]'
                : 'bg-[#1f2833] text-[#c6d4e1]'
            }`}
          >
            All ({ALL_PATTERNS.length})
          </button>
          {TRACKS.map((track) => {
            const active = selectedTrack === track.id;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => setSelectedTrack(track.id)}
                className={`battle-btn shrink-0 cursor-pointer rounded-xl px-3.5 py-1.5 font-mono text-xs font-bold ${
                  active
                    ? track.accent === 'cyan'
                      ? 'border-[#4dd4d0] bg-[#4dd4d0] text-[#131920]'
                      : track.accent === 'peach'
                        ? 'border-[#ffb074] bg-[#ffb074] text-[#131920]'
                        : 'border-[#ff6b8b] bg-[#ff6b8b] text-[#131920]'
                    : 'bg-[#1f2833] text-[#c6d4e1]'
                }`}
              >
                {track.title}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <Filter className="h-3.5 w-3.5 text-[#9bb0c4]" />
            {(['All', 'Easy', 'Medium', 'Hard'] as const).map((diff) => (
              <button
                key={diff}
                type="button"
                onClick={() => setSelectedDiff(diff)}
                className={`hover-scale cursor-pointer rounded-lg border px-2.5 py-1 font-mono text-xs font-bold ${
                  selectedDiff === diff
                    ? 'border-[#4dd4d0] bg-[#4dd4d0]/20 text-[#4dd4d0]'
                    : 'border-[#364659] bg-[#1f2833] text-[#9bb0c4] hover:text-[#f5efe6]'
                }`}
              >
                {diff}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ['all', 'All'],
                ['remaining', 'Todo'],
                ['mastered', 'Done'],
              ] as const
            ).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                onClick={() => setStatusFilter(val)}
                className={`hover-scale cursor-pointer rounded-lg border px-2.5 py-1 font-mono text-xs font-bold ${
                  statusFilter === val
                    ? 'border-[#ffb074] bg-[#ffb074]/20 text-[#ffb074]'
                    : 'border-[#364659] bg-[#1f2833] text-[#9bb0c4] hover:text-[#f5efe6]'
                }`}
              >
                {lbl}
              </button>
            ))}
            <span className="ml-1 font-mono text-xs text-[#6f859c]">
              {totalVisible} shown
            </span>
          </div>
        </div>
      </section>

      {/* Curriculum Track Groups */}
      {visibleTracks.length === 0 ? (
        <div className="battle-card rounded-2xl p-12 text-center">
          <Layers className="mx-auto mb-3 h-8 w-8 text-[#9bb0c4]" />
          <p className="font-display text-lg font-bold text-[#f5efe6]">
            No patterns match those filters
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedTrack('all');
              setSelectedDiff('All');
              setStatusFilter('all');
            }}
            className="battle-btn mt-4 cursor-pointer rounded-xl bg-[#283442] px-4 py-2 font-mono text-xs font-bold text-[#4dd4d0]"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="space-y-12">
          {visibleTracks.map(({ track, patterns }) => {
            const masteredInTrack = patterns.filter((p) => isPatternMastered(p.id)).length;
            return (
              <section key={track.id}>
                <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b-2 border-[#283442] pb-3">
                  <div>
                    <div className="mb-1 flex items-center gap-2.5">
                      <span
                        className={`rounded-lg border px-2 py-0.5 font-mono text-xs font-bold ${ACCENT_CHIP[track.accent]}`}
                      >
                        {track.code}
                      </span>
                      <h2 className="font-display text-2xl font-bold text-[#f5efe6]">
                        {track.title}
                      </h2>
                    </div>
                    <p className="text-sm text-[#9bb0c4]">{track.subtitle}</p>
                  </div>

                  <span className="font-mono text-xs font-semibold text-[#9bb0c4]">
                    {masteredInTrack} / {patterns.length} done
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
                  {patterns.map((pattern) => {
                    const slides = SLIDE_MANIFEST[pattern.id];
                    const mastered = isPatternMastered(pattern.id);
                    const solvedInPattern = pattern.problems.filter((pr) =>
                      isProblemSolved(pr.id),
                    ).length;

                    return (
                      <Link
                        key={pattern.id}
                        to={`/pattern/${pattern.id}`}
                        className="battle-card battle-card-interactive group flex flex-col overflow-hidden rounded-2xl"
                      >
                        {/* Clean Diagram Preview */}
                        <div className="relative overflow-hidden border-b-2 border-[#364659] bg-[#161c24]">
                          {slides && (
                            <img
                              src={slides.previewImage}
                              alt={`${pattern.title} diagram`}
                              loading="lazy"
                              className="block aspect-[1200/510] w-full object-cover"
                            />
                          )}
                          <div className="absolute left-3 top-2.5 flex items-center gap-1.5">
                            <span className="rounded-md bg-[#131920]/90 px-2 py-0.5 font-mono text-[11px] font-bold text-[#f5efe6]">
                              #{String(pattern.number).padStart(2, '0')}
                            </span>
                            <span
                              className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold backdrop-blur-sm ${DIFF_BADGE[pattern.difficulty]}`}
                            >
                              {pattern.difficulty}
                            </span>
                          </div>

                          {mastered && (
                            <div className="absolute right-3 top-2.5 flex items-center gap-1 rounded-md border border-[#7ce0a3] bg-[#131920]/95 px-2 py-0.5 font-mono text-[11px] font-bold text-[#7ce0a3]">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Done
                            </div>
                          )}
                        </div>

                        {/* Card Body */}
                        <div className="flex flex-1 flex-col p-4 sm:p-5">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-display text-lg font-bold text-[#f5efe6] group-hover:text-[#4dd4d0]">
                              {pattern.title}
                            </h3>
                            <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-[#9bb0c4] group-hover:text-[#4dd4d0]" />
                          </div>

                          <p className="mt-1.5 flex-1 text-sm leading-relaxed text-[#9bb0c4]">
                            {pattern.tagline}
                          </p>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#2d3b4b] pt-3 font-mono text-xs">
                            <span className="inline-flex items-center gap-1.5 text-[#ffb074]">
                              <Clock className="h-3.5 w-3.5" />
                              {pattern.timeComplexity}
                            </span>
                            <span
                              className={
                                solvedInPattern === pattern.problems.length
                                  ? 'font-bold text-[#7ce0a3]'
                                  : 'text-[#9bb0c4]'
                              }
                            >
                              {solvedInPattern}/{pattern.problems.length} solved
                            </span>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </main>
  );
}
