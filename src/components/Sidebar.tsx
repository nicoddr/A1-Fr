import React from 'react';
import { BookOpen, CheckCircle2, Circle, LayoutGrid, PlayCircle, X } from 'lucide-react';
import type { LessonProgress } from '../hooks/useProgress';
import type { Unit } from '../types/curriculum';
import type { ReferenceTab } from './ReferenceDrawer';

const formatBookPages = (s: string) =>
  /^pp?\.\s*/i.test(s.trim()) ? s.trim() : `p. ${s.trim()}`;

export interface SidebarProps {
  units: Unit[];
  activeView: 'overview' | 'lesson';
  activeLessonId: string;
  progressByLesson: Record<string, LessonProgress>;
  bookmarksCount: number;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectOverview: () => void;
  onSelectLesson: (lessonId: string) => void;
  onOpenReference: (tab?: ReferenceTab) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  units,
  activeView,
  activeLessonId,
  progressByLesson,
  bookmarksCount,
  isMobileOpen,
  onCloseMobile,
  onSelectOverview,
  onSelectLesson,
  onOpenReference,
}) => {
  const allLessons = units.flatMap((u) => u.lessons);
  const totalLessons = allLessons.length;
  const completedLessons = allLessons.filter(
    (lesson) => progressByLesson[lesson.id]?.completed
  ).length;
  const totalStages = totalLessons * 5;
  const completedStages = allLessons.reduce((sum, lesson) => {
    const lp = progressByLesson[lesson.id];
    if (!lp) return sum;
    return sum + (lp.completed ? 5 : lp.completedStages.length);
  }, 0);
  const progressPct = totalStages > 0 ? Math.round((completedStages / totalStages) * 100) : 0;

  return (
    <>
      <div
        className={`sidebar-mobile-backdrop ${isMobileOpen ? 'is-open' : ''}`}
        onClick={onCloseMobile}
        aria-hidden={!isMobileOpen}
      />
      <aside
        className={`sidebar-rail ${isMobileOpen ? 'is-open' : ''}`}
        aria-label="Course curriculum navigation"
      >
        <div className="rail-brand">
          <div className="rail-brand-row">
            <div>
              <h1 className="rail-brand-title">Atelier Français</h1>
              <p className="rail-brand-sub">Édito A1.1 · Private Tutor</p>
            </div>
            {isMobileOpen && (
              <button
                type="button"
                className="btn-icon-subtle"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                style={{
                  backgroundColor: 'var(--rail-surface)',
                  borderColor: 'var(--rail-border)',
                  color: 'var(--rail-ink)',
                }}
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="rail-progress-wrap">
            <div className="rail-progress-meta">
              <span>A1.1 mastery</span>
              <span>
                {progressPct}% · {completedLessons}/{totalLessons} lessons
              </span>
            </div>
            <div className="rail-progress-track" aria-hidden="true">
              <div
                className={`rail-progress-fill ${progressPct === 100 ? 'is-complete' : ''}`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="rail-nav-top">
          <button
            type="button"
            className={`rail-overview-btn ${activeView === 'overview' ? 'is-active' : ''}`}
            onClick={() => {
              onSelectOverview();
              onCloseMobile();
            }}
          >
            <LayoutGrid size={16} />
            <span>Course Overview</span>
          </button>
        </div>

        <nav className="rail-units-scroll" aria-label="Units and lessons">
          {units.map((unit) => (
            <div key={unit.id} className="rail-unit-group">
              <div className="rail-unit-header">
                <span className="rail-unit-title">
                  Unité {unit.number} · {unit.titleFr.replace(/\s+\?$/u, '\u00A0?')}
                </span>
                <span className="rail-unit-pages">{formatBookPages(unit.bookPages.methode)}</span>
              </div>

              {unit.lessons.map((lesson) => {
                const lp = progressByLesson[lesson.id];
                const isActive = activeView === 'lesson' && activeLessonId === lesson.id;
                const isCompleted = Boolean(lp?.completed);
                const stagesDone = isCompleted ? 5 : lp?.completedStages.length ?? 0;

                return (
                  <button
                    key={lesson.id}
                    type="button"
                    className={`rail-lesson-btn ${isActive ? 'is-active' : ''} ${
                      isCompleted ? 'is-completed' : ''
                    }`}
                    onClick={() => {
                      onSelectLesson(lesson.id);
                      onCloseMobile();
                    }}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <span className="rail-lesson-icon">
                      {isCompleted ? (
                        <CheckCircle2 size={15} />
                      ) : isActive ? (
                        <PlayCircle size={15} />
                      ) : (
                        <Circle size={15} />
                      )}
                    </span>
                    <span className="rail-lesson-text">
                      <span className="rail-lesson-name">
                        {unit.number}.{lesson.lessonNumber} {lesson.titleFr}
                      </span>
                      <span className="rail-lesson-sub">
                        {stagesDone > 0 && !isCompleted
                          ? `${stagesDone}/5 stages · ${lesson.titleEn}`
                          : lesson.titleEn}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="rail-footer">
          <button
            type="button"
            className="rail-ref-btn"
            onClick={() => {
              onOpenReference('alphabet');
              onCloseMobile();
            }}
          >
            <span className="rail-ref-left">
              <BookOpen size={16} />
              <span>Reference Toolbox</span>
            </span>
            <span className="rail-bookmark-pill">{bookmarksCount} saved</span>
          </button>
        </div>
      </aside>
    </>
  );
};
