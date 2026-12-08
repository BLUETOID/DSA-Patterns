import { useState } from 'react';
import { Check, ExternalLink, Lightbulb, EyeOff } from 'lucide-react';
import { Difficulty, ProblemItem } from '../types/pattern';

interface ProblemListProps {
  problems: ProblemItem[];
  isProblemSolved: (id: string) => boolean;
  onToggleSolved: (id: string) => void;
}

const DIFF_STYLES: Record<Difficulty, string> = {
  Easy: 'border-[#4dd4d0]/50 bg-[#4dd4d0]/15 text-[#4dd4d0]',
  Medium: 'border-[#ffb074]/50 bg-[#ffb074]/15 text-[#ffb074]',
  Hard: 'border-[#ff6b8b]/50 bg-[#ff6b8b]/15 text-[#ff6b8b]',
};

export function ProblemList({
  problems,
  isProblemSolved,
  onToggleSolved,
}: ProblemListProps) {
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});

  const toggleHint = (id: string) => {
    setRevealedHints((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const solvedHere = problems.filter((p) => isProblemSolved(p.id)).length;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-end font-mono text-xs">
        <span className="font-bold text-[#7ce0a3]">
          {solvedHere} / {problems.length} solved
        </span>
      </div>

      {problems.map((prob) => {
        const solved = isProblemSolved(prob.id);
        const hintOpen = !!revealedHints[prob.id];

        return (
          <div
            key={prob.id}
            className={`battle-card rounded-xl p-4 transition-colors ${
              solved ? 'border-[#7ce0a3]/60 bg-[#1b2b29]' : ''
            }`}
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-start gap-3 sm:items-center">
                <button
                  type="button"
                  onClick={() => onToggleSolved(prob.id)}
                  aria-label={`Mark ${prob.title} as ${solved ? 'unsolved' : 'solved'}`}
                  className={`hover-scale flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-lg border-2 ${
                    solved
                      ? 'border-[#7ce0a3] bg-[#7ce0a3] text-[#131920]'
                      : 'border-[#495d75] bg-[#131920] text-transparent'
                  }`}
                >
                  <Check className="h-4 w-4 stroke-[3]" />
                </button>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[#9bb0c4]">
                      LC #{prob.number}
                    </span>
                    <a
                      href={prob.url}
                      target="_blank"
                      rel="noreferrer"
                      className={`group inline-flex items-center gap-1.5 font-display text-sm font-bold sm:text-base ${
                        solved
                          ? 'text-[#7ce0a3] line-through decoration-[#7ce0a3]/50'
                          : 'text-[#f5efe6] hover:text-[#4dd4d0]'
                      }`}
                    >
                      {prob.title}
                      <ExternalLink className="h-3.5 w-3.5 text-[#9bb0c4] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#4dd4d0]" />
                    </a>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pl-9 sm:shrink-0 sm:pl-0">
                <button
                  type="button"
                  onClick={() => toggleHint(prob.id)}
                  className={`hover-scale flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold ${
                    hintOpen
                      ? 'border-[#ffb074] bg-[#ffb074]/15 text-[#ffb074]'
                      : 'border-[#364659] bg-[#131920] text-[#9bb0c4] hover:text-[#ffb074]'
                  }`}
                >
                  {hintOpen ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      Hide Hint
                    </>
                  ) : (
                    <>
                      <Lightbulb className="h-3.5 w-3.5" />
                      Pattern Hint
                    </>
                  )}
                </button>

                <span
                  className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-bold ${DIFF_STYLES[prob.difficulty]}`}
                >
                  {prob.difficulty}
                </span>
              </div>
            </div>

            {hintOpen && (
              <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-[#ffb074]/35 bg-[#131920] px-3.5 py-2.5 text-sm text-[#e8d9c8]">
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#ffb074]" />
                <span>{prob.hint}</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
