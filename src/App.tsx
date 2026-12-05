import { useState } from 'react';
import { BookOpen, Menu } from 'lucide-react';
import { UNITS, REFERENCE_DATA, findLessonById } from './data/index';
import type { LessonStageId } from './types/curriculum';
import { useProgress } from './hooks/useProgress';
import { useAudioPlayer } from './hooks/useAudioPlayer';
import { Sidebar } from './components/Sidebar';
import { UnitOverview } from './components/UnitOverview';
import { ReferenceDrawer, type ReferenceTab } from './components/ReferenceDrawer';
import { LessonPlayer } from './components/LessonPlayer';

export default function App() {
  const {
    state,
    isReturningSession,
    openOverview,
    openLesson,
    setStage,
    markStageComplete,
    recordExerciseScore,
    toggleLessonComplete,
    toggleBookmark,
    exportProgressJson,
    importProgressJson,
  } = useProgress();

  const audioPlayer = useAudioPlayer();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<ReferenceTab>('alphabet');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const handleOpenReference = (tab: ReferenceTab = 'alphabet') => {
    setDrawerTab(tab);
    setDrawerOpen(true);
  };

  const allLessons = UNITS.flatMap((unit) => unit.lessons);
  const currentMatch = findLessonById(state.activeLessonId) ?? (
    UNITS[0]?.lessons[0]
      ? { unit: UNITS[0], lesson: UNITS[0].lessons[0] }
      : undefined
  );

  const nextLesson = (() => {
    if (!currentMatch) return null;
    const idx = allLessons.findIndex((l) => l.id === currentMatch.lesson.id);
    if (idx >= 0 && idx + 1 < allLessons.length) {
      const upcoming = allLessons[idx + 1];
      return () => {
        audioPlayer.stop();
        openLesson(upcoming.id, 'goal');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      };
    }
    return null;
  })();

  const handleSelectLesson = (lessonId: string, stage?: typeof state.activeStage) => {
    if (lessonId !== state.activeLessonId) {
      audioPlayer.stop();
    }
    openLesson(lessonId, stage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="app-shell">
      <Sidebar
        units={UNITS}
        activeView={state.activeView}
        activeLessonId={state.activeLessonId}
        progressByLesson={state.lessons}
        bookmarksCount={state.bookmarks.length}
        isMobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onSelectOverview={() => {
          audioPlayer.stop();
          openOverview();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onSelectLesson={(lessonId) => handleSelectLesson(lessonId)}
        onOpenReference={handleOpenReference}
      />

      <div className="main-workspace">
        <header className="mobile-topbar">
          <button
            type="button"
            className="btn-icon-subtle"
            onClick={() => setMobileSidebarOpen(true)}
            aria-label="Open curriculum navigation"
            style={{
              backgroundColor: 'var(--rail-surface)',
              borderColor: 'var(--rail-border)',
              color: 'var(--rail-ink)',
            }}
          >
            <Menu size={17} />
          </button>

          <button
            type="button"
            onClick={openOverview}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--rail-ink)',
              fontWeight: 700,
              fontSize: '0.96rem',
              cursor: 'pointer',
            }}
          >
            Atelier Français · A1.1
          </button>

          <button
            type="button"
            className="btn btn-sm"
            onClick={() => handleOpenReference('alphabet')}
            style={{
              backgroundColor: 'var(--rail-surface)',
              borderColor: 'var(--rail-border)',
              color: 'var(--rail-ink)',
            }}
          >
            <BookOpen size={14} />
            Ref
          </button>
        </header>

        <main className="workspace-inner">
          {UNITS.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '36px 24px' }}>
              <h2 style={{ marginTop: 0 }}>Curriculum Loading</h2>
              <p style={{ margin: 0, color: 'var(--ink-secondary)' }}>
                Waiting for Édito A1.1 unit modules to load.
              </p>
            </div>
          ) : state.activeView === 'overview' || !currentMatch ? (
            <UnitOverview
              units={UNITS}
              activeLessonId={state.activeLessonId}
              progressByLesson={state.lessons}
              bookmarks={state.bookmarks}
              studyDays={state.studyDays}
              lastStudiedAt={state.lastStudiedAt}
              sessionsCount={state.sessionsCount}
              isReturningSession={isReturningSession}
              audioPlayer={audioPlayer}
              onSelectLesson={handleSelectLesson}
              onToggleBookmark={toggleBookmark}
              onOpenReference={handleOpenReference}
              onExportProgress={exportProgressJson}
              onImportProgress={importProgressJson}
            />
          ) : (
            <LessonPlayer
              lesson={currentMatch.lesson}
              unit={currentMatch.unit}
              progress={state.lessons[currentMatch.lesson.id]}
              activeStage={state.activeStage}
              onStageChange={(stage: LessonStageId) => setStage(stage)}
              onStageComplete={(stage: LessonStageId) => markStageComplete(currentMatch.lesson.id, stage)}
              onExerciseScore={(exerciseId: string, correct: number, total: number) =>
                recordExerciseScore(currentMatch.lesson.id, exerciseId, correct, total)
              }
              onToggleLessonComplete={(completed: boolean) =>
                toggleLessonComplete(currentMatch.lesson.id, completed)
              }
              onToggleBookmark={toggleBookmark}
              bookmarks={state.bookmarks}
              audioPlayer={audioPlayer}
              onNextLesson={nextLesson}
            />
          )}
        </main>
      </div>

      <ReferenceDrawer
        isOpen={drawerOpen}
        activeTab={drawerTab}
        onTabChange={setDrawerTab}
        onClose={() => setDrawerOpen(false)}
        referenceData={REFERENCE_DATA}
        bookmarks={state.bookmarks}
        audioPlayer={audioPlayer}
        onToggleBookmark={toggleBookmark}
        onJumpToLesson={(lessonId) => handleSelectLesson(lessonId)}
      />
    </div>
  );
}
