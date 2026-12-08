import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  Cpu,
  AlertTriangle,
  Compass,
  BookOpen,
  Code2,
  ListChecks,
  Presentation,
  GitBranch,
  ShieldCheck,
} from 'lucide-react';
import { ALL_PATTERNS, PATTERN_BY_ID } from '../data/patterns';
import { TRACK_BY_ID } from '../data/tracks';
import { SLIDE_MANIFEST } from '../data/slideManifest';
import { PATTERN_DEEP_DIVES } from '../data/patternDetails';
import { StepSlideCarousel } from '../components/StepSlideCarousel';
import { CodeBlock } from '../components/CodeBlock';
import { ProblemList } from '../components/ProblemList';
import { AccentTone, Difficulty } from '../types/pattern';

interface PatternDetailPageProps {
  isPatternMastered: (id: string) => boolean;
  onToggleMastered: (id: string) => void;
  isProblemSolved: (id: string) => boolean;
  onToggleSolved: (id: string) => void;
}

const ACCENT_BADGE: Record<AccentTone, string> = {
  cyan: 'border-[#4dd4d0]/50 bg-[#4dd4d0]/15 text-[#4dd4d0]',
  peach: 'border-[#ffb074]/50 bg-[#ffb074]/15 text-[#ffb074]',
  rose: 'border-[#ff6b8b]/50 bg-[#ff6b8b]/15 text-[#ff6b8b]',
};

const DIFF_BADGE: Record<Difficulty, string> = {
  Easy: 'border-[#4dd4d0]/50 bg-[#4dd4d0]/15 text-[#4dd4d0]',
  Medium: 'border-[#ffb074]/50 bg-[#ffb074]/15 text-[#ffb074]',
  Hard: 'border-[#ff6b8b]/50 bg-[#ff6b8b]/15 text-[#ff6b8b]',
};

export function PatternDetailPage({
  isPatternMastered,
  onToggleMastered,
  isProblemSolved,
  onToggleSolved,
}: PatternDetailPageProps) {
  const { id } = useParams<{ id: string }>();
  const pattern = id ? PATTERN_BY_ID[id] : undefined;

  if (!pattern) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="battle-card rounded-2xl p-10">
          <h1 className="font-display text-2xl font-bold text-[#f5efe6]">
            Pattern not found
          </h1>
          <Link
            to="/"
            className="battle-btn mt-6 inline-flex items-center gap-2 rounded-xl border-[#4dd4d0] bg-[#4dd4d0] px-5 py-2.5 font-display text-sm font-bold text-[#131920]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Patterns
          </Link>
        </div>
      </main>
    );
  }

  const track = TRACK_BY_ID[pattern.track];
  const slides = SLIDE_MANIFEST[pattern.id]?.steps ?? [];
  const deep = PATTERN_DEEP_DIVES[pattern.id];
  const mastered = isPatternMastered(pattern.id);

  const idxInCurriculum = ALL_PATTERNS.findIndex((p) => p.id === pattern.id);
  const prevPattern = idxInCurriculum > 0 ? ALL_PATTERNS[idxInCurriculum - 1] : null;
  const nextPattern =
    idxInCurriculum < ALL_PATTERNS.length - 1 ? ALL_PATTERNS[idxInCurriculum + 1] : null;

  return (
    <main className="mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6">
      {/* Top navigation & Done toggle */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#9bb0c4]">
          <Link
            to="/"
            className="hover-scale inline-flex items-center gap-1.5 rounded-lg border border-[#364659] bg-[#1f2833] px-2.5 py-1.5 font-bold text-[#f5efe6] hover:text-[#4dd4d0]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Patterns
          </Link>
          <span>/</span>
          <span
            className={`rounded-lg border px-2 py-1 font-bold ${ACCENT_BADGE[track.accent]}`}
          >
            {track.title}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onToggleMastered(pattern.id)}
          className={`battle-btn flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 font-display text-sm font-bold ${
            mastered
              ? 'border-[#7ce0a3] bg-[#7ce0a3] text-[#131920]'
              : 'bg-[#1f2833] text-[#f5efe6] hover:text-[#7ce0a3]'
          }`}
        >
          {mastered ? (
            <>
              <CheckCircle2 className="h-4 w-4" />
              Done
            </>
          ) : (
            <>
              <Circle className="h-4 w-4" />
              Mark Done
            </>
          )}
        </button>
      </div>

      {/* Main Grid: Minimal Sticky TOC + Rich DSA Content */}
      <div className="grid gap-10 lg:grid-cols-12">
        {/* Clean Borderless Sidebar Navigation */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 space-y-6">
            <div>
              <div className="mb-2.5 px-3 font-mono text-[11px] font-bold uppercase tracking-wider text-[#6f859c]">
                Sections
              </div>
              <nav className="space-y-1 text-sm">
                {[
                  { href: '#overview', label: 'How It Works & Invariant', icon: BookOpen },
                  { href: '#slides', label: 'Step-by-Step Diagram', icon: Presentation },
                  { href: '#variants', label: 'Pattern Variants', icon: GitBranch },
                  { href: '#cpp-code', label: 'C++ Code & Recipe', icon: Code2 },
                  { href: '#complexity', label: 'Complexity & Pitfalls', icon: AlertTriangle },
                  { href: '#problems', label: 'Practice Problems', icon: ListChecks },
                ].map(({ href, label, icon: Icon }) => (
                  <a
                    key={href}
                    href={href}
                    className="hover-scale flex items-center gap-2.5 rounded-xl px-3 py-2 font-medium text-[#b9c8d8] hover:bg-[#1f2833] hover:text-[#4dd4d0]"
                  >
                    <Icon className="h-4 w-4 shrink-0 text-[#6f859c]" />
                    {label}
                  </a>
                ))}
              </nav>
            </div>

            {pattern.relatedPatterns.length > 0 && (
              <div className="border-t border-[#283442] pt-5">
                <div className="mb-3 px-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#6f859c]">
                  Related Patterns
                </div>
                <div className="flex flex-wrap gap-2">
                  {pattern.relatedPatterns.map((rid) => {
                    const rel = PATTERN_BY_ID[rid];
                    if (!rel) return null;
                    return (
                      <Link
                        key={rid}
                        to={`/pattern/${rid}`}
                        className="hover-scale rounded-lg border border-[#364659] bg-[#1f2833] px-2.5 py-1 font-mono text-xs font-semibold text-[#c6d4e1] hover:text-[#4dd4d0]"
                      >
                        #{String(rel.number).padStart(2, '0')} {rel.title.split(' (')[0]}
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Main Content Column — min-w-0 prevents code/diagrams from overflowing mobile/tablet grids */}
        <div className="min-w-0 space-y-10 sm:space-y-12 lg:col-span-9">
          {/* 1. Title, How It Works, When to Use, Core Invariant */}
          <section id="overview" className="scroll-mt-24">
            <div className="mb-2.5 flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-[#9bb0c4]">
                #{String(pattern.number).padStart(2, '0')}
              </span>
              <span
                className={`rounded-md border px-2 py-0.5 font-mono text-xs font-bold ${DIFF_BADGE[pattern.difficulty]}`}
              >
                {pattern.difficulty}
              </span>
            </div>

            <h1 className="font-display text-2xl font-bold text-[#f5efe6] sm:text-4xl">
              {pattern.title}
            </h1>
            <p className="mt-2 text-sm text-[#b9c8d8] sm:text-base">{pattern.tagline}</p>

            {/* Mobile & Tablet quick-jump section strip */}
            <nav className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 py-1 lg:hidden">
              {[
                { href: '#slides', label: 'Diagram' },
                { href: '#variants', label: 'Variants' },
                { href: '#cpp-code', label: 'C++ Code' },
                { href: '#complexity', label: 'Complexity & Pitfalls' },
                { href: '#problems', label: 'Problems' },
              ].map((s) => (
                <a
                  key={s.href}
                  href={s.href}
                  className="hover-scale shrink-0 rounded-lg border border-[#364659] bg-[#1f2833] px-3 py-1.5 font-mono text-xs font-semibold text-[#c6d4e1]"
                >
                  {s.label}
                </a>
              ))}
            </nav>

            {/* Key Algorithmic Invariant */}
            {deep && (
              <div className="mt-5 flex items-start gap-3 rounded-xl border-l-4 border-[#4dd4d0] bg-[#1f2833] px-4 py-3.5">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#4dd4d0]" />
                <div>
                  <div className="font-mono text-xs font-bold uppercase tracking-wider text-[#4dd4d0]">
                    Core Invariant
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-[#f5efe6]">
                    {deep.invariant}
                  </p>
                </div>
              </div>
            )}

            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <div className="battle-card rounded-2xl p-5">
                <div className="mb-2 flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wide text-[#4dd4d0]">
                  <BookOpen className="h-4 w-4" />
                  How It Works
                </div>
                <p className="text-sm leading-relaxed text-[#d4e0eb]">
                  {pattern.intuition}
                </p>
              </div>

              <div className="battle-card rounded-2xl p-5">
                <div className="mb-2 flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wide text-[#ffb074]">
                  <Compass className="h-4 w-4" />
                  When to Use
                </div>
                <ul className="space-y-2 text-sm text-[#d4e0eb]">
                  {pattern.whenToUse.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ffb074]" />
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* 2. Clean Borderless Step-by-Step Diagram */}
          <section id="slides" className="scroll-mt-24">
            <div className="mb-4 flex items-center gap-2.5">
              <Presentation className="h-5 w-5 text-[#4dd4d0]" />
              <h2 className="font-display text-2xl font-bold text-[#f5efe6]">
                Step-by-Step Diagram
              </h2>
            </div>
            <StepSlideCarousel
              slides={slides}
              patternTitle={pattern.title}
              accent={track.accent}
            />
          </section>

          {/* 3. Pattern Variants Comparison */}
          {deep && (
            <section id="variants" className="scroll-mt-24">
              <div className="mb-4 flex items-center gap-2.5">
                <GitBranch className="h-5 w-5 text-[#ff6b8b]" />
                <h2 className="font-display text-2xl font-bold text-[#f5efe6]">
                  Pattern Variants
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {deep.variants.map((v, idx) => (
                  <div
                    key={v.name}
                    className="battle-card flex flex-col rounded-2xl p-4"
                  >
                    <div className="mb-2 flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#ff6b8b]">
                        0{idx + 1}
                      </span>
                      <h3 className="font-display text-base font-bold text-[#f5efe6]">
                        {v.name}
                      </h3>
                    </div>
                    <p className="text-xs leading-relaxed text-[#9bb0c4]">
                      <strong className="text-[#ffb074]">Use: </strong>
                      {v.useWhen}
                    </p>
                    <div className="mt-3 flex-1 rounded-lg bg-[#131920] px-3 py-2.5 font-mono text-xs leading-relaxed text-[#d4e0eb]">
                      {v.rule}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 4. Algorithm Recipe + C++ Code */}
          <section id="cpp-code" className="scroll-mt-24 space-y-5">
            <div className="flex items-center gap-2.5">
              <Code2 className="h-5 w-5 text-[#ffb074]" />
              <h2 className="font-display text-2xl font-bold text-[#f5efe6]">
                C++ Implementation
              </h2>
            </div>

            {deep && (
              <ol className="grid gap-2.5 sm:grid-cols-2">
                {deep.recipe.map((step, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 rounded-xl border border-[#2d3b4b] bg-[#1a222c] px-4 py-3 text-sm text-[#d4e0eb]"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#4dd4d0]/15 font-mono text-xs font-bold text-[#4dd4d0]">
                      {i + 1}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            )}

            <CodeBlock title={pattern.cppTitle} code={pattern.cppCode} />
          </section>

          {/* 5. Complexity Derivation (shown ONCE) & Pitfalls */}
          <section id="complexity" className="scroll-mt-24 space-y-5">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="h-5 w-5 text-[#ff6b8b]" />
              <h2 className="font-display text-2xl font-bold text-[#f5efe6]">
                Complexity & Pitfalls
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="battle-card rounded-2xl p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase text-[#4dd4d0]">
                    <Clock className="h-4 w-4" />
                    Time Complexity
                  </span>
                  <span className="font-mono text-base font-bold text-[#f5efe6]">
                    {pattern.timeComplexity}
                  </span>
                </div>
                {deep && (
                  <p className="mt-2.5 text-sm leading-relaxed text-[#b9c8d8]">
                    {deep.timeWhy}
                  </p>
                )}
              </div>

              <div className="battle-card rounded-2xl p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase text-[#ffb074]">
                    <Cpu className="h-4 w-4" />
                    Space Complexity
                  </span>
                  <span className="font-mono text-base font-bold text-[#f5efe6]">
                    {pattern.spaceComplexity}
                  </span>
                </div>
                {deep && (
                  <p className="mt-2.5 text-sm leading-relaxed text-[#b9c8d8]">
                    {deep.spaceWhy}
                  </p>
                )}
              </div>
            </div>

            <div className="battle-card rounded-2xl border-[#ff6b8b]/40 p-5">
              <div className="mb-3 font-mono text-xs font-bold uppercase tracking-wider text-[#ff6b8b]">
                Common Pitfalls & Edge Cases
              </div>
              <ul className="space-y-3 text-sm text-[#e2d9de]">
                {pattern.pitfalls.map((pit, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-[#ff6b8b]/50 bg-[#ff6b8b]/15 font-mono text-[11px] font-bold text-[#ff6b8b]">
                      !
                    </span>
                    <span className="leading-relaxed">{pit}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* 6. Practice Problems */}
          <section id="problems" className="scroll-mt-24">
            <div className="mb-4 flex items-center gap-2.5">
              <ListChecks className="h-5 w-5 text-[#7ce0a3]" />
              <h2 className="font-display text-2xl font-bold text-[#f5efe6]">
                Practice Problems
              </h2>
            </div>
            <ProblemList
              problems={pattern.problems}
              isProblemSolved={isProblemSolved}
              onToggleSolved={onToggleSolved}
            />
          </section>

          {/* Prev / Next Navigation */}
          <nav className="grid gap-4 border-t-2 border-[#283442] pt-8 sm:grid-cols-2">
            {prevPattern ? (
              <Link
                to={`/pattern/${prevPattern.id}`}
                className="battle-card battle-card-interactive flex items-center gap-3 rounded-2xl p-4"
              >
                <ArrowLeft className="h-5 w-5 shrink-0 text-[#4dd4d0]" />
                <div>
                  <div className="font-mono text-[11px] uppercase text-[#9bb0c4]">
                    Previous
                  </div>
                  <div className="font-display text-base font-bold text-[#f5efe6]">
                    #{String(prevPattern.number).padStart(2, '0')} {prevPattern.title}
                  </div>
                </div>
              </Link>
            ) : (
              <div />
            )}

            {nextPattern ? (
              <Link
                to={`/pattern/${nextPattern.id}`}
                className="battle-card battle-card-interactive flex items-center justify-end gap-3 rounded-2xl p-4 text-right"
              >
                <div>
                  <div className="font-mono text-[11px] uppercase text-[#9bb0c4]">
                    Next
                  </div>
                  <div className="font-display text-base font-bold text-[#f5efe6]">
                    #{String(nextPattern.number).padStart(2, '0')} {nextPattern.title}
                  </div>
                </div>
                <ArrowRight className="h-5 w-5 shrink-0 text-[#ffb074]" />
              </Link>
            ) : (
              <Link
                to="/"
                className="battle-card battle-card-interactive flex items-center justify-end gap-3 rounded-2xl p-4 text-right"
              >
                <div>
                  <div className="font-mono text-[11px] uppercase text-[#7ce0a3]">
                    End of List
                  </div>
                  <div className="font-display text-base font-bold text-[#f5efe6]">
                    Back to All {ALL_PATTERNS.length} Patterns
                  </div>
                </div>
                <ArrowRight className="h-5 w-5 shrink-0 text-[#7ce0a3]" />
              </Link>
            )}
          </nav>
        </div>
      </div>
    </main>
  );
}
