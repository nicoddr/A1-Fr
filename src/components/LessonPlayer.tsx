import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  GraduationCap,
} from 'lucide-react';
import type { AudioPlayerController } from '../hooks/useAudioPlayer';
import type { BookmarkedPhrase, LessonProgress } from '../hooks/useProgress';
import type { Lesson, LessonStageId, Unit } from '../types/curriculum';
import { DialogueStage } from './DialogueStage';
import { TeacherNotesStage } from './TeacherNotesStage';
import { ExerciseEngine } from './ExerciseEngine';
import { SpeakingStage } from './SpeakingStage';
import { RichText } from './RichText';

export interface LessonPlayerProps {
  lesson: Lesson;
  unit: Unit;
  progress: LessonProgress | undefined;
  activeStage: LessonStageId;
  onStageChange: (stage: LessonStageId) => void;
  onStageComplete: (stage: LessonStageId) => void;
  onExerciseScore: (exerciseId: string, correct: number, total: number) => void;
  onToggleLessonComplete: (completed: boolean) => void;
  onToggleBookmark: (item: BookmarkedPhrase) => void;
  bookmarks: BookmarkedPhrase[];
  audioPlayer: AudioPlayerController;
  onNextLesson: (() => void) | null;
}

const STAGES: Array<{ id: LessonStageId; label: string }> = [
  { id: 'goal', label: 'Mise en route' },
  { id: 'dialogue', label: 'Écoute' },
  { id: 'teacher', label: 'Le prof' },
  { id: 'practice', label: 'Pratique' },
  { id: 'speaking', label: 'Parler' },
];

const formatBookPages = (s: string) =>
  /^pp?\.\s*/i.test(s.trim()) ? s.trim() : `p. ${s.trim()}`;

export const LessonPlayer: React.FC<LessonPlayerProps> = ({
  lesson,
  unit,
  progress,
  activeStage,
  onStageChange,
  onStageComplete,
  onExerciseScore,
  onToggleLessonComplete,
  onToggleBookmark,
  bookmarks,
  audioPlayer,
  onNextLesson,
}) => {
  const completedStages = progress?.completedStages ?? [];
  const isLessonComplete = Boolean(progress?.completed);

  const navigateStage = (nextStage: LessonStageId, markDone?: LessonStageId) => {
    if (markDone) {
      onStageComplete(markDone);
    }
    onStageChange(nextStage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div>
      <header className="lesson-header">
        <div className="lesson-header-top">
          <div className="lesson-header-titles">
            <h1 className="lesson-title-fr">{lesson.titleFr}</h1>
            <p className="lesson-title-en">{lesson.titleEn}</p>
            <div className="lesson-meta-row" style={{ marginTop: 4 }}>
              <span className="badge badge-cobalt">
                Unité {unit.number} · Leçon {lesson.lessonNumber}
              </span>
              <span className="badge badge-neutral">
                <BookOpen size={12} />
                {lesson.sourceRef ||
                  `Méthode ${formatBookPages(unit.bookPages.methode)} · Cahier ${formatBookPages(
                    unit.bookPages.cahier
                  )}`}
              </span>
              <span className="badge badge-neutral tabular-nums">
                <Clock size={12} />
                ~{lesson.durationMin} min
              </span>
            </div>
          </div>

          <div className="lesson-header-actions">
            <button
              type="button"
              className={`btn btn-sm ${isLessonComplete ? 'btn-emerald' : 'btn-outline'}`}
              onClick={() => onToggleLessonComplete(!isLessonComplete)}
              aria-pressed={isLessonComplete}
            >
              <CheckCircle2 size={15} />
              {isLessonComplete ? 'Lesson complete' : 'Mark complete'}
            </button>
          </div>
        </div>

        <nav className="stage-stepper" aria-label="Lesson stages">
          {STAGES.map((stage, idx) => {
            const isActive = activeStage === stage.id;
            const isDone = completedStages.includes(stage.id);

            return (
              <button
                key={stage.id}
                type="button"
                className={`stage-pill ${isActive ? 'is-active' : ''} ${
                  isDone ? 'is-done' : ''
                }`}
                onClick={() => navigateStage(stage.id)}
                aria-current={isActive ? 'step' : undefined}
              >
                {isDone ? (
                  <Check size={13} strokeWidth={2.5} />
                ) : (
                  <span className="stage-num">{idx + 1}.</span>
                )}
                <span>{stage.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {activeStage === 'goal' && (
        <div className="stage-stack">
          <section className="card">
            <h2 style={{ margin: '0 0 8px', fontSize: '1.15rem' }}>Real-life situation</h2>
            <p style={{ margin: '0 0 16px', color: 'var(--ink-secondary)', maxWidth: '70ch' }}>
              <RichText text={lesson.goal.situation} />
            </p>

            <h3 style={{ margin: '0 0 10px', fontSize: '0.96rem', color: 'var(--ink-primary)' }}>
              What you will master in this lesson
            </h3>
            <ul
              style={{
                margin: 0,
                padding: 0,
                listStyle: 'none',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              {lesson.goal.objectives.map((obj, idx) => (
                <li
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 9,
                    color: 'var(--ink-primary)',
                  }}
                >
                  <CheckCircle2
                    size={16}
                    style={{ color: 'var(--cobalt)', flexShrink: 0, marginTop: 3 }}
                  />
                  <span>
                    <RichText text={obj} />
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="teacher-callout">
            <div className="teacher-callout-icon" aria-hidden="true">
              <GraduationCap size={18} />
            </div>
            <div>
              <h3 style={{ margin: '0 0 4px', fontSize: '1rem', color: 'var(--ink-primary)' }}>
                Teacher&apos;s note before you begin
              </h3>
              <p style={{ margin: 0, color: 'var(--ink-primary)', fontSize: '0.93rem', maxWidth: '70ch' }}>
                <RichText text={lesson.goal.teacherIntro} />
              </p>
            </div>
          </section>

          {lesson.goal.cultureNote && (
            <section className="culture-card">
              <Compass size={19} className="culture-card-icon" />
              <div>
                <h3 style={{ margin: '0 0 4px', fontSize: '0.98rem', color: 'var(--ink-primary)' }}>
                  <RichText text={lesson.goal.cultureNote.title} />
                </h3>
                <p style={{ margin: 0, color: 'var(--ink-primary)', fontSize: '0.9rem', maxWidth: '70ch' }}>
                  <RichText text={lesson.goal.cultureNote.body} />
                </p>
              </div>
            </section>
          )}

          <div className="stage-footer-nav">
            <span style={{ fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>
              Édito A1.1 · Méthode {formatBookPages(unit.bookPages.methode)} · Cahier{' '}
              {formatBookPages(unit.bookPages.cahier)}
            </span>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigateStage('dialogue', 'goal')}
            >
              Start listening
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {activeStage === 'dialogue' && (
        <DialogueStage
          key={lesson.id}
          lesson={lesson}
          audioPlayer={audioPlayer}
          bookmarks={bookmarks}
          onToggleBookmark={onToggleBookmark}
          onContinue={() => navigateStage('teacher', 'dialogue')}
        />
      )}

      {activeStage === 'teacher' && (
        <TeacherNotesStage
          key={lesson.id}
          lesson={lesson}
          audioPlayer={audioPlayer}
          bookmarks={bookmarks}
          onToggleBookmark={onToggleBookmark}
          onBack={() => navigateStage('dialogue')}
          onContinue={() => navigateStage('practice', 'teacher')}
        />
      )}

      {activeStage === 'practice' && (
        <ExerciseEngine
          key={lesson.id}
          lesson={lesson}
          progress={progress}
          audioPlayer={audioPlayer}
          onExerciseScore={onExerciseScore}
          onBack={() => navigateStage('teacher')}
          onContinue={() => navigateStage('speaking', 'practice')}
        />
      )}

      {activeStage === 'speaking' && (
        <SpeakingStage
          key={lesson.id}
          lesson={lesson}
          isLessonCompleted={isLessonComplete}
          audioPlayer={audioPlayer}
          onToggleLessonComplete={onToggleLessonComplete}
          onBack={() => navigateStage('practice')}
          onNextLesson={onNextLesson}
        />
      )}
    </div>
  );
};
