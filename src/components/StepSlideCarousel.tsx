import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { SlideStep } from '../data/slideManifest';
import { AccentTone } from '../types/pattern';

interface StepSlideCarouselProps {
  slides: SlideStep[];
  patternTitle: string;
  accent: AccentTone;
}

const ACCENT_STYLES: Record<
  AccentTone,
  {
    activePill: string;
    progressBar: string;
    nextBtn: string;
    stepNum: string;
  }
> = {
  cyan: {
    activePill: 'border-[#4dd4d0] bg-[#4dd4d0] text-[#131920]',
    progressBar: 'bg-[#4dd4d0]',
    nextBtn: 'border-[#4dd4d0] bg-[#4dd4d0] text-[#131920] hover:bg-[#6ae0dc]',
    stepNum: 'text-[#4dd4d0]',
  },
  peach: {
    activePill: 'border-[#ffb074] bg-[#ffb074] text-[#131920]',
    progressBar: 'bg-[#ffb074]',
    nextBtn: 'border-[#ffb074] bg-[#ffb074] text-[#131920] hover:bg-[#ffc291]',
    stepNum: 'text-[#ffb074]',
  },
  rose: {
    activePill: 'border-[#ff6b8b] bg-[#ff6b8b] text-[#131920]',
    progressBar: 'bg-[#ff6b8b]',
    nextBtn: 'border-[#ff6b8b] bg-[#ff6b8b] text-[#131920] hover:bg-[#ff859f]',
    stepNum: 'text-[#ff6b8b]',
  },
};

export function StepSlideCarousel({
  slides,
  patternTitle,
  accent,
}: StepSlideCarouselProps) {
  const [index, setIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const total = slides.length;
  const styles = ACCENT_STYLES[accent];

  useEffect(() => {
    setIndex(0);
  }, [slides]);

  // Preload all frames so Next/Prev switches instantaneously
  useEffect(() => {
    slides.forEach((s) => {
      const img = new Image();
      img.src = s.image;
    });
  }, [slides]);

  // Keyboard arrow navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        setIndex((i) => Math.min(total - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [total]);

  if (total === 0) return null;
  const current = slides[index];
  const isFirst = index === 0;
  const isLast = index === total - 1;
  const progressPct = ((index + 1) / total) * 100;

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const dx = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) < 40) return;
    if (dx < 0) {
      setIndex((i) => Math.min(total - 1, i + 1));
    } else {
      setIndex((i) => Math.max(0, i - 1));
    }
  };

  return (
    <div className="battle-card overflow-hidden rounded-2xl">
      {/* Full-bleed borderless PNG diagram with touch swipe support */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="touch-pan-y bg-[#161c24]"
      >
        <img
          src={current.image}
          alt={`${patternTitle} — Step ${index + 1}: ${current.title}`}
          className="block h-auto w-full select-none"
        />
      </div>

      {/* Thin step progress indicator */}
      <div className="h-1 w-full bg-[#131920]">
        <div
          className={`h-full transition-all duration-300 ${styles.progressBar}`}
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Caption + GFG-style Prev / Step Pills / Next controls */}
      <div className="bg-[#1f2833] px-4 py-4 sm:px-6 sm:py-5">
        <div className="mb-4">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="font-display text-sm font-bold text-[#f5efe6] sm:text-lg">
              <span className={`mr-1.5 font-mono text-xs sm:mr-2 sm:text-sm ${styles.stepNum}`}>
                [{index + 1}/{total}]
              </span>
              {current.title}
            </h3>
            <span className="hidden shrink-0 font-mono text-[11px] text-[#6f859c] sm:inline">
              ← / → keys
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#c6d4e1] sm:text-sm">
            {current.caption}
          </p>
        </div>

        {/* Responsive controls: stacked on tiny phones, single row on sm+ */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center justify-center gap-1.5 sm:order-2">
            {slides.map((s, i) => {
              const active = i === index;
              const visited = i < index;
              return (
                <button
                  key={s.image}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Go to step ${i + 1}`}
                  className={`hover-scale h-8 w-8 cursor-pointer rounded-lg border-2 font-mono text-xs font-bold ${
                    active
                      ? `${styles.activePill} shadow-[2px_2px_0px_#0d1218]`
                      : visited
                        ? 'border-[#7ce0a3]/50 bg-[#7ce0a3]/15 text-[#7ce0a3]'
                        : 'border-[#364659] bg-[#131920] text-[#9bb0c4] hover:text-[#f5efe6]'
                  }`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-2 sm:contents">
            <div className="flex items-center gap-2 sm:order-1">
              <button
                type="button"
                disabled={isFirst}
                onClick={() => setIndex((i) => Math.max(0, i - 1))}
                className="battle-btn flex cursor-pointer items-center gap-1 rounded-xl bg-[#283442] px-3.5 py-2 text-xs font-semibold text-[#f5efe6] disabled:cursor-not-allowed disabled:opacity-40 sm:gap-1.5 sm:px-4 sm:text-sm"
              >
                <ChevronLeft className="h-4 w-4" />
                Prev
              </button>

              {index > 0 && (
                <button
                  type="button"
                  onClick={() => setIndex(0)}
                  title="Restart from Step 1"
                  className="battle-btn flex cursor-pointer items-center justify-center rounded-xl bg-[#131920] p-2 text-[#9bb0c4] hover:text-[#ffb074]"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => (isLast ? setIndex(0) : setIndex((i) => i + 1))}
              className={`battle-btn flex cursor-pointer items-center gap-1 rounded-xl px-4 py-2 text-xs font-bold sm:order-3 sm:gap-1.5 sm:px-5 sm:text-sm ${
                isLast
                  ? 'border-[#7ce0a3] bg-[#7ce0a3] text-[#131920] hover:bg-[#95ebb6]'
                  : styles.nextBtn
              }`}
            >
              {isLast ? (
                <>
                  <RotateCcw className="h-4 w-4" />
                  Replay
                </>
              ) : (
                <>
                  Next Step
                  <ChevronRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
