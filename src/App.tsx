import { useEffect, useState } from 'react';
import { BrowserRouter, HashRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { CommandSearchModal } from './components/CommandSearchModal';
import { HomePage } from './pages/HomePage';
import { PatternDetailPage } from './pages/PatternDetailPage';
import { useProgress } from './hooks/useProgress';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

function AppShell() {
  const [searchOpen, setSearchOpen] = useState(false);
  const {
    masteredPatterns,
    solvedProblems,
    togglePatternMastered,
    toggleProblemSolved,
    resetProgress,
    isPatternMastered,
    isProblemSolved,
  } = useProgress();

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="min-h-screen">
      <ScrollToTop />
      <Navbar
        masteredCount={masteredPatterns.length}
        solvedCount={solvedProblems.length}
        onOpenSearch={() => setSearchOpen(true)}
        onResetProgress={resetProgress}
      />

      <Routes>
        <Route
          path="/"
          element={
            <HomePage
              masteredPatterns={masteredPatterns}
              solvedProblems={solvedProblems}
              isPatternMastered={isPatternMastered}
              isProblemSolved={isProblemSolved}
            />
          }
        />
        <Route
          path="/pattern/:id"
          element={
            <PatternDetailPage
              isPatternMastered={isPatternMastered}
              onToggleMastered={togglePatternMastered}
              isProblemSolved={isProblemSolved}
              onToggleSolved={toggleProblemSolved}
            />
          }
        />
      </Routes>

      <CommandSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}

export default function App() {
  const isExtensionOrFile =
    window.location.protocol === 'chrome-extension:' ||
    window.location.protocol === 'file:';

  if (isExtensionOrFile) {
    return (
      <HashRouter>
        <AppShell />
      </HashRouter>
    );
  }

  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
