import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight, ExternalLink, Layers } from 'lucide-react';
import { ALL_PATTERNS, TOTAL_PROBLEMS_COUNT } from '../data/patterns';
import { TRACK_BY_ID } from '../data/tracks';

interface CommandSearchModalProps {
  open: boolean;
  onClose: () => void;
}

type SearchResult =
  | {
      kind: 'pattern';
      id: string;
      title: string;
      subtitle: string;
      badge: string;
      patternId: string;
    }
  | {
      kind: 'problem';
      id: string;
      title: string;
      subtitle: string;
      badge: string;
      patternId: string;
      url: string;
    };

export function CommandSearchModal({ open, onClose }: CommandSearchModalProps) {
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIdx(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase();
    const out: SearchResult[] = [];

    for (const p of ALL_PATTERNS) {
      const track = TRACK_BY_ID[p.track];
      const matchesPattern =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        track.title.toLowerCase().includes(q) ||
        p.whenToUse.some((w) => w.toLowerCase().includes(q));

      if (matchesPattern) {
        out.push({
          kind: 'pattern',
          id: `p-${p.id}`,
          title: `#${String(p.number).padStart(2, '0')} ${p.title}`,
          subtitle: `${track.code} · ${track.title}`,
          badge: p.difficulty,
          patternId: p.id,
        });
      }
    }

    if (q) {
      for (const p of ALL_PATTERNS) {
        for (const prob of p.problems) {
          if (
            prob.title.toLowerCase().includes(q) ||
            String(prob.number).includes(q) ||
            prob.hint.toLowerCase().includes(q)
          ) {
            out.push({
              kind: 'problem',
              id: `prob-${p.id}-${prob.id}`,
              title: `LC #${prob.number} · ${prob.title}`,
              subtitle: `Pattern: ${p.title}`,
              badge: prob.difficulty,
              patternId: p.id,
              url: prob.url,
            });
          }
        }
      }
    }

    return out.slice(0, 14);
  }, [query]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIdx((i) => Math.min(results.length - 1, i + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIdx((i) => Math.max(0, i - 1));
      } else if (e.key === 'Enter' && results[selectedIdx]) {
        e.preventDefault();
        const item = results[selectedIdx];
        navigate(`/pattern/${item.patternId}`);
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, results, selectedIdx, navigate, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#0b0f14]/80 px-3 pt-4 backdrop-blur-sm sm:px-4 sm:pt-20"
      onClick={onClose}
    >
      <div
        className="battle-card w-full max-w-2xl overflow-hidden rounded-2xl border-[#4dd4d0]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b-2 border-[#364659] bg-[#131920] px-4 py-3.5">
          <Search className="h-5 w-5 text-[#4dd4d0]" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search patterns or LeetCode problems..."
            className="w-full bg-transparent text-sm text-[#f5efe6] placeholder-[#6f859c] focus:outline-none sm:text-base"
          />
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1 text-[#9bb0c4] hover:bg-[#1f2833] hover:text-[#f5efe6]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[72vh] overflow-y-auto p-2 sm:max-h-[60vh]">
          {results.length === 0 ? (
            <div className="py-12 text-center text-sm text-[#9bb0c4]">
              No matching patterns or LeetCode problems for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            results.map((item, idx) => {
              const active = idx === selectedIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelectedIdx(idx)}
                  onClick={() => {
                    navigate(`/pattern/${item.patternId}`);
                    onClose();
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition-colors ${
                    active
                      ? 'bg-[#283442] text-[#f5efe6]'
                      : 'text-[#c6d4e1] hover:bg-[#222c38]'
                  }`}
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                        item.kind === 'pattern'
                          ? 'border-[#4dd4d0]/40 bg-[#4dd4d0]/15 text-[#4dd4d0]'
                          : 'border-[#ffb074]/40 bg-[#ffb074]/15 text-[#ffb074]'
                      }`}
                    >
                      {item.kind === 'pattern' ? (
                        <Layers className="h-4 w-4" />
                      ) : (
                        <ExternalLink className="h-4 w-4" />
                      )}
                    </div>
                    <div className="truncate">
                      <div className="truncate font-display text-sm font-bold text-[#f5efe6]">
                        {item.title}
                      </div>
                      <div className="truncate font-mono text-xs text-[#9bb0c4]">
                        {item.subtitle}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <span className="rounded-md border border-[#364659] bg-[#131920] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#ffb074]">
                      {item.badge}
                    </span>
                    <ArrowRight
                      className={`h-4 w-4 ${active ? 'text-[#4dd4d0]' : 'text-[#5c728a]'}`}
                    />
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t-2 border-[#364659] bg-[#131920] px-4 py-2 font-mono text-[11px] text-[#9bb0c4]">
          <span>↑ ↓ navigate · Enter open · Esc close</span>
          <span>
            {ALL_PATTERNS.length} patterns · {TOTAL_PROBLEMS_COUNT} problems indexed
          </span>
        </div>
      </div>
    </div>
  );
}
