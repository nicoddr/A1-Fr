import { useCallback, useEffect, useState } from 'react';
import type { LessonStageId, VoiceKey } from '../types/curriculum';

export interface BookmarkedPhrase {
  id: string;
  fr: string;
  en: string;
  audioId?: string;
  audioVoice?: VoiceKey;
  lessonId: string;
  lessonTitle: string;
  ipa?: string;
}

export interface ExerciseScore {
  correct: number;
  total: number;
  updatedAt: number;
}

export interface LessonProgress {
  completed: boolean;
  completedStages: LessonStageId[];
  exerciseScores: Record<string, ExerciseScore>;
  lastVisitedStage?: LessonStageId;
  updatedAt: number;
}

export interface ProgressState {
  version: 1;
  activeView: 'overview' | 'lesson';
  activeLessonId: string;
  activeStage: LessonStageId;
  lessons: Record<string, LessonProgress>;
  bookmarks: BookmarkedPhrase[];
  studyDays: string[];
  lastStudiedAt?: number;
  sessionsCount: number;
}

const STORAGE_KEY = 'atelier-francais-a11-progress-v1';
const SESSION_KEY = 'atelier-fr-session-active';

const DEFAULT_PROGRESS: ProgressState = {
  version: 1,
  activeView: 'overview',
  activeLessonId: 'u0-l1',
  activeStage: 'goal',
  lessons: {},
  bookmarks: [],
  studyDays: [],
  sessionsCount: 0,
};

const VALID_STAGES = new Set<LessonStageId>([
  'goal',
  'dialogue',
  'teacher',
  'practice',
  'speaking',
]);

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function withStudyActivity(days: string[] | undefined): {
  studyDays: string[];
  lastStudiedAt: number;
} {
  const today = getTodayIso();
  const current = Array.isArray(days) ? days : [];
  const nextDays = current.includes(today) ? current : [...current, today];
  return {
    studyDays: nextDays,
    lastStudiedAt: Date.now(),
  };
}

function normalizeParsedState(parsed: Partial<ProgressState>): ProgressState {
  return {
    version: 1,
    activeView: parsed.activeView === 'lesson' ? 'lesson' : 'overview',
    activeLessonId:
      typeof parsed.activeLessonId === 'string' && parsed.activeLessonId
        ? parsed.activeLessonId
        : 'u0-l1',
    activeStage:
      parsed.activeStage && VALID_STAGES.has(parsed.activeStage)
        ? parsed.activeStage
        : 'goal',
    lessons: parsed.lessons && typeof parsed.lessons === 'object' ? parsed.lessons : {},
    bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
    studyDays: Array.isArray(parsed.studyDays)
      ? parsed.studyDays.filter((d): d is string => typeof d === 'string')
      : [],
    lastStudiedAt:
      typeof parsed.lastStudiedAt === 'number' ? parsed.lastStudiedAt : undefined,
    sessionsCount:
      typeof parsed.sessionsCount === 'number' && parsed.sessionsCount >= 0
        ? parsed.sessionsCount
        : 0,
  };
}

interface InitialLoadResult {
  initialState: ProgressState;
  isReturningSession: boolean;
}

function loadInitialProgress(): InitialLoadResult {
  if (typeof window === 'undefined') {
    return { initialState: DEFAULT_PROGRESS, isReturningSession: false };
  }

  let base: ProgressState = DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ProgressState>;
      if (parsed && parsed.version === 1) {
        base = normalizeParsedState(parsed);
      }
    }
  } catch {
    base = DEFAULT_PROGRESS;
  }

  let wasSessionActive = false;
  try {
    wasSessionActive = window.sessionStorage.getItem(SESSION_KEY) === '1';
    window.sessionStorage.setItem(SESSION_KEY, '1');
  } catch {
    wasSessionActive = false;
  }

  const hasSavedProgress =
    Object.keys(base.lessons).length > 0 || base.bookmarks.length > 0;
  const isReturningSession = !wasSessionActive && hasSavedProgress;

  let hasExplicitUrlIntent = false;
  try {
    const params = new URLSearchParams(window.location.search);
    const viewParam = params.get('view');
    const lessonParam = params.get('lesson')?.trim();
    const stageParam = params.get('stage')?.trim() as LessonStageId | null;

    if (viewParam === 'overview') {
      hasExplicitUrlIntent = true;
      return {
        initialState: {
          ...base,
          activeView: 'overview',
          sessionsCount: isReturningSession ? base.sessionsCount + 1 : base.sessionsCount,
        },
        isReturningSession,
      };
    }

    if (lessonParam) {
      hasExplicitUrlIntent = true;
      const nextStage: LessonStageId =
        stageParam && VALID_STAGES.has(stageParam)
          ? stageParam
          : base.lessons[lessonParam]?.lastVisitedStage ?? 'goal';
      return {
        initialState: {
          ...base,
          activeView: 'lesson',
          activeLessonId: lessonParam,
          activeStage: nextStage,
          sessionsCount: isReturningSession ? base.sessionsCount + 1 : base.sessionsCount,
        },
        isReturningSession,
      };
    }
  } catch {
    // Ignore malformed query string
  }

  if (!hasExplicitUrlIntent && isReturningSession) {
    return {
      initialState: {
        ...base,
        activeView: 'overview',
        sessionsCount: base.sessionsCount + 1,
      },
      isReturningSession: true,
    };
  }

  return {
    initialState: {
      ...base,
      sessionsCount:
        !wasSessionActive && base.sessionsCount === 0 ? 1 : base.sessionsCount,
    },
    isReturningSession,
  };
}

export function useProgress() {
  const [{ initialState, isReturningSession }] = useState<InitialLoadResult>(loadInitialProgress);
  const [state, setState] = useState<ProgressState>(initialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota or private-browsing write failures cleanly
    }
  }, [state]);

  const openOverview = useCallback(() => {
    setState((prev) => ({
      ...prev,
      activeView: 'overview',
    }));
  }, []);

  const openLesson = useCallback((lessonId: string, stage?: LessonStageId) => {
    setState((prev) => {
      const existing = prev.lessons[lessonId];
      const nextStage: LessonStageId = stage ?? existing?.lastVisitedStage ?? 'goal';
      const activity = withStudyActivity(prev.studyDays);
      return {
        ...prev,
        activeView: 'lesson',
        activeLessonId: lessonId,
        activeStage: nextStage,
        ...activity,
        lessons: {
          ...prev.lessons,
          [lessonId]: {
            completed: existing?.completed ?? false,
            completedStages: existing?.completedStages ?? [],
            exerciseScores: existing?.exerciseScores ?? {},
            lastVisitedStage: nextStage,
            updatedAt: activity.lastStudiedAt,
          },
        },
      };
    });
  }, []);

  const setStage = useCallback((stage: LessonStageId) => {
    setState((prev) => {
      const lessonId = prev.activeLessonId;
      const existing = prev.lessons[lessonId];
      const activity = withStudyActivity(prev.studyDays);
      return {
        ...prev,
        activeStage: stage,
        ...activity,
        lessons: {
          ...prev.lessons,
          [lessonId]: {
            completed: existing?.completed ?? false,
            completedStages: existing?.completedStages ?? [],
            exerciseScores: existing?.exerciseScores ?? {},
            lastVisitedStage: stage,
            updatedAt: activity.lastStudiedAt,
          },
        },
      };
    });
  }, []);

  const markStageComplete = useCallback((lessonId: string, stage: LessonStageId) => {
    setState((prev) => {
      const activity = withStudyActivity(prev.studyDays);
      const existing = prev.lessons[lessonId] ?? {
        completed: false,
        completedStages: [],
        exerciseScores: {},
        updatedAt: activity.lastStudiedAt,
      };
      const hasStage = existing.completedStages.includes(stage);
      const nextStages = hasStage
        ? existing.completedStages
        : [...existing.completedStages, stage];
      return {
        ...prev,
        ...activity,
        lessons: {
          ...prev.lessons,
          [lessonId]: {
            ...existing,
            completedStages: nextStages,
            updatedAt: activity.lastStudiedAt,
          },
        },
      };
    });
  }, []);

  const recordExerciseScore = useCallback(
    (lessonId: string, exerciseId: string, correct: number, total: number) => {
      setState((prev) => {
        const activity = withStudyActivity(prev.studyDays);
        const existing = prev.lessons[lessonId] ?? {
          completed: false,
          completedStages: [],
          exerciseScores: {},
          updatedAt: activity.lastStudiedAt,
        };
        return {
          ...prev,
          ...activity,
          lessons: {
            ...prev.lessons,
            [lessonId]: {
              ...existing,
              exerciseScores: {
                ...existing.exerciseScores,
                [exerciseId]: {
                  correct,
                  total,
                  updatedAt: activity.lastStudiedAt,
                },
              },
              updatedAt: activity.lastStudiedAt,
            },
          },
        };
      });
    },
    []
  );

  const toggleLessonComplete = useCallback((lessonId: string, completed: boolean) => {
    setState((prev) => {
      const activity = withStudyActivity(prev.studyDays);
      const existing = prev.lessons[lessonId] ?? {
        completed: false,
        completedStages: [],
        exerciseScores: {},
        updatedAt: activity.lastStudiedAt,
      };
      const allStages: LessonStageId[] = ['goal', 'dialogue', 'teacher', 'practice', 'speaking'];
      return {
        ...prev,
        ...activity,
        lessons: {
          ...prev.lessons,
          [lessonId]: {
            ...existing,
            completed,
            completedStages: completed
              ? Array.from(new Set([...existing.completedStages, ...allStages]))
              : existing.completedStages,
            updatedAt: activity.lastStudiedAt,
          },
        },
      };
    });
  }, []);

  const toggleBookmark = useCallback((item: BookmarkedPhrase) => {
    setState((prev) => {
      const exists = prev.bookmarks.some((b) => b.id === item.id);
      return {
        ...prev,
        bookmarks: exists
          ? prev.bookmarks.filter((b) => b.id !== item.id)
          : [item, ...prev.bookmarks],
      };
    });
  }, []);

  const isBookmarked = useCallback(
    (id: string) => state.bookmarks.some((b) => b.id === id),
    [state.bookmarks]
  );

  const exportProgressJson = useCallback(() => {
    return JSON.stringify(state, null, 2);
  }, [state]);

  const importProgressJson = useCallback(
    (raw: string): { ok: boolean; error?: string } => {
      try {
        const parsed = JSON.parse(raw) as Partial<ProgressState>;
        if (!parsed || parsed.version !== 1 || typeof parsed.lessons !== 'object') {
          return {
            ok: false,
            error: 'Invalid backup file format (expected Atelier Français v1 JSON).',
          };
        }
        const normalized = normalizeParsedState(parsed);
        setState({
          ...normalized,
          activeView: 'overview',
        });
        return { ok: true };
      } catch {
        return { ok: false, error: 'Could not read JSON from this file.' };
      }
    },
    []
  );

  const resetProgress = useCallback(() => {
    setState(DEFAULT_PROGRESS);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  return {
    state,
    isReturningSession,
    openOverview,
    openLesson,
    setStage,
    markStageComplete,
    recordExerciseScore,
    toggleLessonComplete,
    toggleBookmark,
    isBookmarked,
    exportProgressJson,
    importProgressJson,
    resetProgress,
  };
}
