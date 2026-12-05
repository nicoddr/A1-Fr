import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Download,
  GraduationCap,
  Target,
  TrendingUp,
  Upload,
  Volume2,
} from 'lucide-react';
import type { AudioPlayerController } from '../hooks/useAudioPlayer';
import type { BookmarkedPhrase, LessonProgress } from '../hooks/useProgress';
import type { Lesson, LessonStageId, Unit } from '../types/curriculum';
import type { ReferenceTab } from './ReferenceDrawer';
import { RichText } from './RichText';

const formatBookPages = (s: string) =>
  /^pp?\.\s*/i.test(s.trim()) ? s.trim() : `p. ${s.trim()}`;

export interface UnitOverviewProps {
  units: Unit[];
  activeLessonId: string;
  progressByLesson: Record<string, LessonProgress>;
  bookmarks: BookmarkedPhrase[];
  studyDays: string[];
  lastStudiedAt?: number;
  sessionsCount: number;
  isReturningSession: boolean;
  audioPlayer: AudioPlayerController;
  onSelectLesson: (lessonId: string, stage?: LessonStageId) => void;
  onToggleBookmark: (phrase: BookmarkedPhrase) => void;
  onOpenReference: (tab?: ReferenceTab) => void;
  onExportProgress: () => string;
  onImportProgress: (raw: string) => { ok: boolean; error?: string };
}

const STAGE_ORDER: Array<{ id: LessonStageId; label: string }> = [
  { id: 'goal', label: 'Mise en route' },
  { id: 'dialogue', label: 'Écoute' },
  { id: 'teacher', label: 'Le prof' },
  { id: 'practice', label: 'Pratique' },
  { id: 'speaking', label: 'Parler' },
];

const STAGE_LABELS: Record<LessonStageId, string> = {
  goal: 'Mise en route',
  dialogue: 'Écoute',
  teacher: 'Le prof',
  practice: 'Pratique',
  speaking: 'Parler',
};

function formatLastStudied(ts?: number): string {
  if (!ts) return 'Not started yet';
  const now = new Date();
  const then = new Date(ts);
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startThen = new Date(then.getFullYear(), then.getMonth(), then.getDate()).getTime();
  const diffDays = Math.round((startToday - startThen) / 86_400_000);
  if (diffDays <= 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  return `${diffDays} days ago`;
}

export const UnitOverview: React.FC<UnitOverviewProps> = ({
  units,
  activeLessonId,
  progressByLesson,
  bookmarks,
  studyDays,
  lastStudiedAt,
  isReturningSession,
  audioPlayer,
  onSelectLesson,
  onToggleBookmark,
  onOpenReference,
  onExportProgress,
  onImportProgress,
}) => {
  const [activeTab, setActiveTab] = useState<'syllabus' | 'saved'>('syllabus');
  const [backupOpen, setBackupOpen] = useState(false);
  const [backupStatus, setBackupStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const allLessons: Array<{ unit: Unit; lesson: Lesson }> = units.flatMap((unit) =>
    unit.lessons.map((lesson) => ({ unit, lesson }))
  );

  const totalLessons = allLessons.length;
  const totalStages = totalLessons * 5;
  const completedCount = allLessons.filter(
    ({ lesson }) => progressByLesson[lesson.id]?.completed
  ).length;
  const completedStages = allLessons.reduce((sum, { lesson }) => {
    const lp = progressByLesson[lesson.id];
    if (!lp) return sum;
    return sum + (lp.completed ? 5 : lp.completedStages.length);
  }, 0);
  const overallPct = totalStages > 0 ? Math.round((completedStages / totalStages) * 100) : 0;

  let totalCorrect = 0;
  let totalQuestions = 0;
  let totalExercisesDone = 0;
  allLessons.forEach(({ lesson }) => {
    const scores = progressByLesson[lesson.id]?.exerciseScores;
    if (!scores) return;
    Object.values(scores).forEach((s) => {
      totalExercisesDone += 1;
      totalCorrect += s.correct;
      totalQuestions += s.total;
    });
  });
  const accuracyPct =
    totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : null;

  // Continue target: activeLessonId if incomplete, otherwise first incomplete lesson, otherwise activeLessonId
  const activeEntry = allLessons.find((entry) => entry.lesson.id === activeLessonId);
  const firstIncomplete = allLessons.find(
    (entry) => !progressByLesson[entry.lesson.id]?.completed
  );
  const continueEntry =
    activeEntry && !progressByLesson[activeEntry.lesson.id]?.completed
      ? activeEntry
      : firstIncomplete ?? activeEntry ?? allLessons[0];

  const continueProgress = continueEntry
    ? progressByLesson[continueEntry.lesson.id]
    : undefined;
  const continueStage = continueProgress?.lastVisitedStage ?? 'goal';
  const lastStudiedLabel = formatLastStudied(lastStudiedAt);

  const handleDownloadBackup = () => {
    const json = onExportProgress();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'atelier-francais-progress.json';
    a.click();
    URL.revokeObjectURL(url);
    setBackupStatus({
      ok: true,
      msg: 'Saved atelier-francais-progress.json to your downloads.',
    });
  };

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = onImportProgress(text);
      if (res.ok) {
        setBackupStatus({ ok: true, msg: 'Progress restored successfully.' });
      } else {
        setBackupStatus({ ok: false, msg: res.error ?? 'Could not restore backup.' });
      }
    } catch {
      setBackupStatus({ ok: false, msg: 'Could not read the selected file.' });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div>
      <header className="overview-header">
        <div>
          <h1 className="overview-title">Édito A1.1 — Structured French Atelier</h1>
          <p className="overview-subtitle">
            Step through five clear stages per lesson: listen at natural and slow teacher speed,
            learn why French works the way it does, practice official Méthode &amp; Cahier
            exercises, and speak aloud.
          </p>
        </div>

        <div className="overview-stats-row">
          <span className={`badge ${overallPct === 100 ? 'badge-emerald' : 'badge-cobalt'} tabular-nums`}>
            <TrendingUp size={13} />
            {overallPct}% A1.1 mastery
          </span>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => onOpenReference('alphabet')}
          >
            <BookOpen size={14} />
            Reference Toolbox
          </button>
        </div>
      </header>

      <section className="progress-margin-card" aria-label="A1.1 progression margin">
        <div className="progress-margin-top">
          <div>
            <h2 className="progress-margin-title">
              {isReturningSession ? 'Welcome back — Your A1.1 Progress' : 'Your A1.1 Progress'}
            </h2>
            <p className="progress-margin-sub tabular-nums">
              {completedStages === 0
                ? '75 guided stages across 5 units · Your progress saves automatically in this browser.'
                : `${completedStages} of ${totalStages} stages finished · Last studied: ${lastStudiedLabel}`}
            </p>
          </div>

          <div className="progress-margin-pct-wrap tabular-nums">
            <span className={`progress-margin-pct ${overallPct === 100 ? 'is-complete' : ''}`}>
              {overallPct}%
            </span>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setBackupOpen((v) => !v);
                setBackupStatus(null);
              }}
              aria-expanded={backupOpen}
            >
              <Download size={14} />
              Backup / Transfer
            </button>
          </div>
        </div>

        <div
          className="progress-track-lg"
          role="progressbar"
          aria-valuenow={overallPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Overall Édito A1.1 progression"
        >
          <div
            className={`progress-fill-lg ${overallPct === 100 ? 'is-complete' : ''}`}
            style={{ width: `${overallPct}%` }}
          />
        </div>

        <div className="progress-metrics-row">
          <div className="progress-metric-cell">
            <span className="progress-metric-icon">
              <CheckCircle2 size={15} />
            </span>
            <div className="progress-metric-text tabular-nums">
              <strong>
                {completedStages}/{totalStages} stages
              </strong>
              <span>
                {completedCount}/{totalLessons} lessons complete
              </span>
            </div>
          </div>

          <div className="progress-metric-cell">
            <span className="progress-metric-icon">
              <Target size={15} />
            </span>
            <div className="progress-metric-text tabular-nums">
              <strong>
                {accuracyPct !== null ? `${accuracyPct}% accuracy` : 'No exercises checked yet'}
              </strong>
              <span>
                {totalQuestions > 0
                  ? `${totalCorrect}/${totalQuestions} answers across ${totalExercisesDone} drills`
                  : 'Score tracks as you check Cahier drills'}
              </span>
            </div>
          </div>

          <div className="progress-metric-cell">
            <span className="progress-metric-icon">
              <Calendar size={15} />
            </span>
            <div className="progress-metric-text tabular-nums">
              <strong>
                {studyDays.length} {studyDays.length === 1 ? 'day' : 'days'} studied
              </strong>
              <span>Last active: {lastStudiedLabel}</span>
            </div>
          </div>
        </div>

        {backupOpen && (
          <div className="progress-backup-bar">
            <span className="progress-backup-hint">
              Moving between phone and laptop? Export or restore a JSON snapshot of your progress:
            </span>
            <div className="progress-backup-actions">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={handleDownloadBackup}
              >
                <Download size={14} />
                Download backup (.json)
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={14} />
                Restore backup
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleRestoreFile}
                className="sr-only"
                aria-label="Restore progress JSON file"
              />
            </div>
            {backupStatus && (
              <span
                className={`progress-backup-status ${
                  backupStatus.ok ? 'is-ok' : 'is-err'
                }`}
              >
                {backupStatus.msg}
              </span>
            )}
          </div>
        )}
      </section>

      {continueEntry && (
        <section className="overview-continue-card" aria-label="Continue learning">
          <div className="overview-continue-info">
            <h2 style={{ marginTop: 0 }}>
              {continueEntry.lesson.titleFr} — {continueEntry.lesson.titleEn}
            </h2>
            <div className="overview-continue-meta" style={{ marginBottom: 6 }}>
              <span className="badge badge-cobalt">
                Unité {continueEntry.unit.number} · Lesson {continueEntry.lesson.lessonNumber}
              </span>
              <span className="badge badge-neutral tabular-nums">
                {continueEntry.lesson.sourceRef}
              </span>
              <span>
                Stage: <strong>{STAGE_LABELS[continueStage]}</strong>
              </span>
            </div>
            <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: '0.9rem' }}>
              <RichText text={continueEntry.lesson.goal.situation} />
            </p>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onSelectLesson(continueEntry.lesson.id, continueStage)}
          >
            <span>
              {completedCount === 0 && !continueProgress
                ? 'Start Unité 0'
                : 'Continue lesson'}
            </span>
            <ArrowRight size={16} />
          </button>
        </section>
      )}

      <div className="overview-tabs" role="tablist" aria-label="Overview sections">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'syllabus'}
          className={`overview-tab-btn ${activeTab === 'syllabus' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('syllabus')}
        >
          <GraduationCap size={16} />
          <span>Syllabus (Units 0–4)</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'saved'}
          className={`overview-tab-btn ${activeTab === 'saved' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('saved')}
        >
          <Bookmark size={16} />
          <span>Saved Phrases ({bookmarks.length})</span>
        </button>
      </div>

      {activeTab === 'syllabus' ? (
        <div className="unit-list">
          {units.map((unit) => {
            const unitDone = unit.lessons.filter(
              (l) => progressByLesson[l.id]?.completed
            ).length;
            const unitTotalStages = unit.lessons.length * 5;
            const unitStagesDone = unit.lessons.reduce((sum, l) => {
              const lp = progressByLesson[l.id];
              if (!lp) return sum;
              return sum + (lp.completed ? 5 : lp.completedStages.length);
            }, 0);
            const unitPct =
              unitTotalStages > 0 ? Math.round((unitStagesDone / unitTotalStages) * 100) : 0;

            return (
              <section key={unit.id} className="unit-card">
                <div className="unit-card-head">
                  <div>
                    <h2 className="unit-card-title">
                      Unité {unit.number} — {unit.titleFr} ({unit.titleEn})
                    </h2>
                    <p className="unit-card-desc">
                      <RichText text={unit.subtitle} />
                    </p>
                  </div>
                  <div className="unit-card-meta-col">
                    <div className="overview-stats-row">
                      <span className="badge badge-neutral">
                        Méthode {formatBookPages(unit.bookPages.methode)} · Cahier{' '}
                        {formatBookPages(unit.bookPages.cahier)}
                      </span>
                      <span
                        className={`badge tabular-nums ${
                          unitPct === 100 && unit.lessons.length > 0
                            ? 'badge-emerald'
                            : 'badge-cobalt'
                        }`}
                      >
                        {unitPct}% · {unitDone}/{unit.lessons.length} lessons
                      </span>
                    </div>
                    <div className="unit-progress-track" aria-hidden="true">
                      <div
                        className={`unit-progress-fill ${unitPct === 100 ? 'is-complete' : ''}`}
                        style={{ width: `${unitPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="unit-lessons-body">
                  {unit.lessons.map((lesson) => {
                    const lp = progressByLesson[lesson.id];
                    const isDone = Boolean(lp?.completed);
                    const completedStageSet = new Set(lp?.completedStages ?? []);
                    const scores = lp ? Object.values(lp.exerciseScores) : [];
                    const lessonCorrect = scores.reduce((a, b) => a + b.correct, 0);
                    const lessonTotal = scores.reduce((a, b) => a + b.total, 0);

                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        className="unit-lesson-row"
                        onClick={() => onSelectLesson(lesson.id)}
                      >
                        <div className="unit-lesson-left">
                          <span
                            className={`unit-lesson-status-icon ${isDone ? 'is-done' : ''}`}
                          >
                            {isDone ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                          </span>
                          <div className="unit-lesson-titles">
                            <div className="unit-lesson-fr">
                              {unit.number}.{lesson.lessonNumber} · {lesson.titleFr}
                            </div>
                            <div className="unit-lesson-en">
                              {lesson.titleEn} · {lesson.sourceRef}
                            </div>
                          </div>
                        </div>

                        <div className="unit-lesson-right">
                          <div
                            className="lesson-stage-segs"
                            aria-label={`${isDone ? 5 : completedStageSet.size} of 5 stages complete`}
                            title={`${isDone ? 5 : completedStageSet.size}/5 stages complete`}
                          >
                            {STAGE_ORDER.map((st) => {
                              const done = isDone || completedStageSet.has(st.id);
                              return (
                                <span
                                  key={st.id}
                                  className={`lesson-stage-seg ${
                                    isDone ? 'is-complete' : done ? 'is-done' : ''
                                  }`}
                                  title={`${st.label}: ${done ? 'Done' : 'Pending'}`}
                                />
                              );
                            })}
                          </div>
                          {lessonTotal > 0 && (
                            <span className="badge badge-cobalt tabular-nums">
                              {lessonCorrect}/{lessonTotal}
                            </span>
                          )}
                          <span className="badge badge-neutral">
                            <Clock size={12} />
                            {lesson.durationMin} min
                          </span>
                          {isDone && <span className="badge badge-emerald">Completed</span>}
                          <ArrowRight size={15} color="var(--ink-muted)" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="saved-phrases-list">
          {bookmarks.length === 0 ? (
            <div className="card-subtle" style={{ textAlign: 'center', padding: '28px 20px' }}>
              <p style={{ margin: '0 0 6px', fontWeight: 600 }}>No saved phrases yet</p>
              <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: '0.88rem' }}>
                Click the bookmark icon next to any dialogue line or teacher example inside a
                lesson to keep your favorite French expressions handy for coffee with Nico.
              </p>
            </div>
          ) : (
            bookmarks.map((phrase) => (
              <div key={phrase.id} className="saved-phrase-row">
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '1rem' }}>{phrase.fr}</div>
                  {phrase.ipa && (
                    <div className="mono-ipa" style={{ color: 'var(--jade)' }}>
                      {phrase.ipa}
                    </div>
                  )}
                  <div style={{ color: 'var(--ink-secondary)', fontSize: '0.88rem' }}>
                    {phrase.en}
                  </div>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ paddingLeft: 0, marginTop: 4 }}
                    onClick={() => onSelectLesson(phrase.lessonId)}
                  >
                    From: {phrase.lessonTitle} →
                  </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  {phrase.audioId && (
                    <>
                      <button
                        type="button"
                        className={`audio-mini-btn is-normal ${
                          audioPlayer.isClipPlaying(phrase.audioId) &&
                          audioPlayer.speed === 'normal'
                            ? 'is-playing'
                            : ''
                        }`}
                        onClick={() => audioPlayer.playClip(phrase.audioId!, 'normal')}
                      >
                        <Volume2 size={13} />
                        1×
                      </button>
                      <button
                        type="button"
                        className={`audio-mini-btn is-slow ${
                          audioPlayer.isClipPlaying(phrase.audioId) &&
                          audioPlayer.speed !== 'normal'
                            ? 'is-playing'
                            : ''
                        }`}
                        onClick={() => audioPlayer.playClip(phrase.audioId!, 'slow')}
                      >
                        <Volume2 size={13} />
                        0.75×
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    className="btn-icon-subtle is-bookmarked"
                    onClick={() => onToggleBookmark(phrase)}
                    title="Remove from saved phrases"
                    aria-label="Remove from saved phrases"
                  >
                    <Bookmark size={15} fill="currentColor" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
