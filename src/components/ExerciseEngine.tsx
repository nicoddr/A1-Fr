import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { AudioPlayerController } from '../hooks/useAudioPlayer';
import type { LessonProgress } from '../hooks/useProgress';
import type {
  FillBlankExercise,
  Lesson,
  ListeningChoiceExercise,
  MatchPairsExercise,
  MultipleChoiceExercise,
  SortCategoriesExercise,
} from '../types/curriculum';
import { FrenchAccentBar } from './FrenchAccentBar';
import { RichText } from './RichText';

export interface ExerciseEngineProps {
  lesson: Lesson;
  progress: LessonProgress | undefined;
  audioPlayer: AudioPlayerController;
  onExerciseScore: (exerciseId: string, correct: number, total: number) => void;
  onBack: () => void;
  onContinue: () => void;
}

function normalizeFrench(value: string): string {
  return value
    .trim()
    .replace(/[\u2018\u2019\u2032`]/g, "'")
    .replace(/\s+/g, ' ')
    .toLocaleLowerCase('fr-FR');
}

function stripAccents(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function renderWrongFeedback(expected: string | undefined, feedback: string): React.ReactNode {
  const trimmed = feedback.trim();
  const startsWithCorrige = /^corrig[ée]\b/i.test(trimmed);
  const includesExpected =
    Boolean(expected) &&
    normalizeFrench(trimmed).includes(normalizeFrench(expected as string));

  if (startsWithCorrige || includesExpected || !expected) {
    return <RichText text={trimmed} />;
  }

  return (
    <>
      <strong>Expected: {expected}</strong> — <RichText text={trimmed} />
    </>
  );
}

function deterministicShuffle<T extends { id: string }>(items: T[], seed: string): T[] {
  const hashStr = (str: string) => {
    let h = 2166136261;
    for (let i = 0; i < str.length; i += 1) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  };
  const copy = [...items];
  copy.sort((a, b) => hashStr(`${seed}:${a.id}`) - hashStr(`${seed}:${b.id}`));
  // Ensure order differs from original when length > 1
  if (copy.length > 1 && copy.every((item, idx) => item.id === items[idx].id)) {
    const first = copy.shift();
    if (first) copy.push(first);
  }
  return copy;
}

interface MiniAudioPairProps {
  audioId: string;
  label: string;
  audioPlayer: AudioPlayerController;
}

const MiniAudioPair: React.FC<MiniAudioPairProps> = ({ audioId, label, audioPlayer }) => {
  const isNormal = audioPlayer.isClipPlaying(audioId) && audioPlayer.speed === 'normal';
  const isSlow = audioPlayer.isClipPlaying(audioId) && audioPlayer.speed !== 'normal';

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
      <button
        type="button"
        className={`audio-mini-btn is-normal ${isNormal ? 'is-playing' : ''}`}
        onClick={(e) => {
          e.stopPropagation();
          audioPlayer.playClip(audioId, 'normal');
        }}
        aria-label={`Play normal speed: ${label}`}
      >
        <Volume2 size={13} />
        1×
      </button>
      <button
        type="button"
        className={`audio-mini-btn is-slow ${isSlow ? 'is-playing' : ''}`}
        onClick={(e) => {
          e.stopPropagation();
          audioPlayer.playClip(audioId, 'slow');
        }}
        aria-label={`Play slow speed: ${label}`}
      >
        <Volume2 size={13} />
        0.75×
      </button>
    </div>
  );
};

/* ==========================================================================
   1 & 4. CHOICE EXERCISE CARD (listening-choice & multiple-choice)
   ========================================================================== */

const ChoiceExerciseCard: React.FC<{
  exercise: ListeningChoiceExercise | MultipleChoiceExercise;
  audioPlayer: AudioPlayerController;
  onScore: (correct: number, total: number) => void;
}> = ({ exercise, audioPlayer, onScore }) => {
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [hints, setHints] = useState<Record<string, boolean>>({});

  const computeAndReport = (
    nextSelected: Record<string, number>,
    nextChecked: Record<string, boolean>
  ) => {
    const correct = exercise.items.filter(
      (item) => nextChecked[item.id] && nextSelected[item.id] === item.answerIndex
    ).length;
    onScore(correct, exercise.items.length);
  };

  const handleCheckItem = (itemId: string) => {
    const nextChecked = { ...checked, [itemId]: true };
    setChecked(nextChecked);
    computeAndReport(selected, nextChecked);
  };

  const handleCheckAll = () => {
    const nextChecked: Record<string, boolean> = {};
    for (const item of exercise.items) {
      if (selected[item.id] !== undefined) {
        nextChecked[item.id] = true;
      }
    }
    setChecked(nextChecked);
    computeAndReport(selected, nextChecked);
  };

  const checkedCount = exercise.items.filter((item) => checked[item.id]).length;
  const correctCount = exercise.items.filter(
    (item) => checked[item.id] && selected[item.id] === item.answerIndex
  ).length;

  return (
    <section className="exercise-card">
      <div className="exercise-header">
        <div>
          <h2 style={{ margin: '0 0 4px', fontSize: '1.05rem' }}>
            <RichText text={exercise.instruction} />
          </h2>
          <span className="badge badge-neutral">{exercise.source}</span>
        </div>
        {checkedCount > 0 && (
          <span
            className={`badge tabular-nums ${
              correctCount === exercise.items.length ? 'badge-emerald' : 'badge-cobalt'
            }`}
          >
            {correctCount}/{exercise.items.length}
          </span>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {exercise.items.map((item, idx) => {
          const sel = selected[item.id];
          const isItemChecked = !!checked[item.id];
          const isCorrect = isItemChecked && sel === item.answerIndex;
          const showHint = !!hints[item.id];
          const promptText =
            item.prompt ??
            (exercise.kind === 'listening-choice'
              ? `Listen to clip ${idx + 1} and choose the matching answer`
              : `Question ${idx + 1}`);

          return (
            <div
              key={item.id}
              style={{
                paddingTop: idx > 0 ? 14 : 0,
                borderTop: idx > 0 ? '1px solid var(--border-hairline)' : 'none',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  flexWrap: 'wrap',
                }}
              >
                <p style={{ margin: 0, fontWeight: 600 }}>
                  {idx + 1}. <RichText text={promptText} />
                </p>
                {item.audioId && (
                  <MiniAudioPair
                    audioId={item.audioId}
                    label={promptText}
                    audioPlayer={audioPlayer}
                  />
                )}
              </div>

              <div className="option-list">
                {item.options.map((opt, optIdx) => {
                  const isSel = sel === optIdx;
                  let stateClass = '';
                  if (isItemChecked) {
                    if (optIdx === item.answerIndex) stateClass = 'is-correct';
                    else if (isSel) stateClass = 'is-wrong';
                  } else if (isSel) {
                    stateClass = 'is-selected';
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      className={`option-btn ${stateClass}`}
                      onClick={() => {
                        setSelected((prev) => ({ ...prev, [item.id]: optIdx }));
                        if (isItemChecked) {
                          setChecked((prev) => ({ ...prev, [item.id]: false }));
                        }
                      }}
                    >
                      <span>
                        <RichText text={opt} />
                      </span>
                      {isItemChecked && optIdx === item.answerIndex && <CheckCircle2 size={16} />}
                      {isItemChecked && isSel && optIdx !== item.answerIndex && (
                        <XCircle size={16} />
                      )}
                    </button>
                  );
                })}
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  marginTop: 10,
                  flexWrap: 'wrap',
                }}
              >
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={sel === undefined}
                  onClick={() => handleCheckItem(item.id)}
                >
                  Check
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setHints((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
                >
                  <HelpCircle size={14} />
                  {showHint ? 'Hide hint' : 'Indice du prof'}
                </button>
              </div>

              {showHint && (
                <div className="hint-box">
                  <strong>Indice du prof :</strong> <RichText text={item.hint} />
                </div>
              )}

              {isItemChecked && (
                <div className={`feedback-banner ${isCorrect ? 'is-correct' : 'is-wrong'}`}>
                  {isCorrect ? (
                    <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                  ) : (
                    <XCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                  )}
                  <div>
                    {isCorrect ? (
                      <>
                        <strong>Correct ! </strong>
                        <RichText text={item.feedback} />
                      </>
                    ) : /^corrig[ée]\b/i.test(item.feedback.trim()) ? (
                      <RichText text={item.feedback} />
                    ) : (
                      <>
                        <strong>Corrigé : </strong>
                        <RichText text={item.feedback} />
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {exercise.items.length > 1 && (
        <div style={{ marginTop: 14, display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={handleCheckAll}
            disabled={Object.keys(selected).length === 0}
          >
            Check all selected
          </button>
        </div>
      )}
    </section>
  );
};

/* ==========================================================================
   2. MATCH PAIRS CARD
   ========================================================================== */

const MatchPairsCard: React.FC<{
  exercise: MatchPairsExercise;
  audioPlayer: AudioPlayerController;
  onScore: (correct: number, total: number) => void;
}> = ({ exercise, audioPlayer, onScore }) => {
  const rightColumn = useMemo(
    () => deterministicShuffle(exercise.pairs, exercise.id),
    [exercise.id, exercise.pairs]
  );

  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongPair, setWrongPair] = useState<{ leftId: string; rightId: string } | null>(null);
  const [mistakeIds, setMistakeIds] = useState<string[]>([]);
  const [lastFeedback, setLastFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const handleSelectLeft = (pairId: string) => {
    if (matchedIds.includes(pairId)) return;
    setWrongPair(null);
    setSelectedLeftId((prev) => (prev === pairId ? null : pairId));
  };

  const handleSelectRight = (rightPairId: string) => {
    if (matchedIds.includes(rightPairId) || !selectedLeftId) return;

    if (selectedLeftId === rightPairId) {
      const nextMatched = [...matchedIds, rightPairId];
      const matchedPair = exercise.pairs.find((p) => p.id === rightPairId);
      setMatchedIds(nextMatched);
      setSelectedLeftId(null);
      setWrongPair(null);
      setLastFeedback({
        ok: true,
        message: matchedPair?.explanation
          ? `${matchedPair.left} → ${matchedPair.right}: ${matchedPair.explanation}`
          : `Matched: ${matchedPair?.left ?? ''} → ${matchedPair?.right ?? ''}`,
      });

      if (nextMatched.length === exercise.pairs.length) {
        const cleanCount = Math.max(0, exercise.pairs.length - mistakeIds.length);
        onScore(cleanCount, exercise.pairs.length);
      }
    } else {
      const nextMistakes = mistakeIds.includes(selectedLeftId)
        ? mistakeIds
        : [...mistakeIds, selectedLeftId];
      setMistakeIds(nextMistakes);
      setWrongPair({ leftId: selectedLeftId, rightId: rightPairId });
      setLastFeedback({
        ok: false,
        message: 'Not a match yet — listen or read carefully and try another pair.',
      });
    }
  };

  const handleReset = () => {
    setSelectedLeftId(null);
    setMatchedIds([]);
    setWrongPair(null);
    setMistakeIds([]);
    setLastFeedback(null);
  };

  const allMatched = matchedIds.length === exercise.pairs.length;

  return (
    <section className="exercise-card">
      <div className="exercise-header">
        <div>
          <h2 style={{ margin: '0 0 4px', fontSize: '1.05rem' }}>
            <RichText text={exercise.instruction} />
          </h2>
          <span className="badge badge-neutral">{exercise.source}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className={`badge tabular-nums ${allMatched ? 'badge-emerald' : 'badge-cobalt'}`}>
            {matchedIds.length}/{exercise.pairs.length} matched
          </span>
          {matchedIds.length > 0 && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleReset}>
              <RotateCcw size={13} />
              Reset
            </button>
          )}
        </div>
      </div>

      <p style={{ margin: '0 0 12px', fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
        Click an item on the left, then click its match on the right.
      </p>

      <div className="match-columns">
        <div className="match-col">
          {exercise.pairs.map((pair) => {
            const isMatched = matchedIds.includes(pair.id);
            const isSelected = selectedLeftId === pair.id;
            const isWrong = wrongPair?.leftId === pair.id;

            return (
              <div
                key={pair.id}
                role="button"
                tabIndex={isMatched ? -1 : 0}
                aria-disabled={isMatched}
                aria-pressed={isSelected}
                className={`match-btn ${isMatched ? 'is-matched' : ''} ${
                  isSelected ? 'is-selected' : ''
                } ${isWrong ? 'is-wrong' : ''}`}
                onClick={() => handleSelectLeft(pair.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelectLeft(pair.id);
                  }
                }}
              >
                <span style={{ fontWeight: 600 }}>
                  <RichText text={pair.left} />
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  {pair.leftAudioId && (
                    <MiniAudioPair
                      audioId={pair.leftAudioId}
                      label={pair.left}
                      audioPlayer={audioPlayer}
                    />
                  )}
                  {isMatched && <CheckCircle2 size={16} />}
                </span>
              </div>
            );
          })}
        </div>

        <div className="match-col">
          {rightColumn.map((pair) => {
            const isMatched = matchedIds.includes(pair.id);
            const isWrong = wrongPair?.rightId === pair.id;

            return (
              <button
                key={pair.id}
                type="button"
                disabled={isMatched}
                className={`match-btn ${isMatched ? 'is-matched' : ''} ${
                  isWrong ? 'is-wrong' : ''
                }`}
                onClick={() => handleSelectRight(pair.id)}
              >
                <span>
                  <RichText text={pair.right} />
                </span>
                {isMatched && <CheckCircle2 size={16} />}
              </button>
            );
          })}
        </div>
      </div>

      {lastFeedback && (
        <div className={`feedback-banner ${lastFeedback.ok ? 'is-correct' : 'is-wrong'}`}>
          {lastFeedback.ok ? (
            <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 2 }} />
          ) : (
            <XCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
          )}
          <div>
            <RichText text={lastFeedback.message} />
          </div>
        </div>
      )}
    </section>
  );
};

/* ==========================================================================
   3. FILL-IN-THE-BLANK CARD (with FrenchAccentBar + smart accent feedback)
   ========================================================================== */

interface FillEval {
  status: 'correct' | 'accent-only' | 'wrong';
}

const FillBlankCard: React.FC<{
  exercise: FillBlankExercise;
  audioPlayer: AudioPlayerController;
  onScore: (correct: number, total: number) => void;
}> = ({ exercise, audioPlayer, onScore }) => {
  const [values, setValues] = useState<Record<string, string>>({});
  const [evals, setEvals] = useState<Record<string, FillEval>>({});
  const [hints, setHints] = useState<Record<string, boolean>>({});
  const [activeItemId, setActiveItemId] = useState<string>(exercise.items[0]?.id ?? '');

  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const evaluateItem = (item: FillBlankExercise['items'][number], raw: string): FillEval => {
    const userNorm = normalizeFrench(raw);
    if (!userNorm) return { status: 'wrong' };

    const exactMatch = item.answers.some((ans) => normalizeFrench(ans) === userNorm);
    if (exactMatch) return { status: 'correct' };

    const userStripped = stripAccents(userNorm);
    const accentMismatch = item.answers.some(
      (ans) => stripAccents(normalizeFrench(ans)) === userStripped
    );
    return { status: accentMismatch ? 'accent-only' : 'wrong' };
  };

  const handleInsertAccent = (char: string) => {
    const targetId = activeItemId || exercise.items[0]?.id;
    if (!targetId) return;

    const el = inputRefs.current[targetId];
    const current = values[targetId] ?? '';

    if (el) {
      const start = el.selectionStart ?? current.length;
      const end = el.selectionEnd ?? current.length;
      const updated = current.slice(0, start) + char + current.slice(end);
      setValues((prev) => ({ ...prev, [targetId]: updated }));
      if (evals[targetId]) {
        setEvals((prev) => {
          const next = { ...prev };
          delete next[targetId];
          return next;
        });
      }
      requestAnimationFrame(() => {
        el.focus();
        const cursor = start + char.length;
        el.setSelectionRange(cursor, cursor);
      });
    } else {
      setValues((prev) => ({ ...prev, [targetId]: current + char }));
    }
  };

  const handleWordChipClick = (word: string) => {
    const fallbackItem =
      exercise.items.find((it) => !(values[it.id] ?? '').trim()) ?? exercise.items[0];
    const targetId =
      activeItemId && exercise.items.some((it) => it.id === activeItemId)
        ? activeItemId
        : fallbackItem?.id;
    if (!targetId) return;

    setValues((prev) => ({ ...prev, [targetId]: word }));
    if (evals[targetId]) {
      setEvals((prev) => {
        const next = { ...prev };
        delete next[targetId];
        return next;
      });
    }
    requestAnimationFrame(() => {
      inputRefs.current[targetId]?.focus();
    });
  };

  const handleCheckAll = () => {
    const nextEvals: Record<string, FillEval> = {};
    let correct = 0;
    for (const item of exercise.items) {
      const res = evaluateItem(item, values[item.id] ?? '');
      nextEvals[item.id] = res;
      if (res.status === 'correct') correct += 1;
    }
    setEvals(nextEvals);
    onScore(correct, exercise.items.length);
  };

  const handleCheckSingle = (item: FillBlankExercise['items'][number]) => {
    const res = evaluateItem(item, values[item.id] ?? '');
    const nextEvals = { ...evals, [item.id]: res };
    setEvals(nextEvals);
    const correct = exercise.items.filter((it) => nextEvals[it.id]?.status === 'correct').length;
    onScore(correct, exercise.items.length);
  };

  const checkedCount = Object.keys(evals).length;
  const correctCount = exercise.items.filter((it) => evals[it.id]?.status === 'correct').length;

  return (
    <section className="exercise-card">
      <div className="exercise-header">
        <div>
          <h2 style={{ margin: '0 0 4px', fontSize: '1.05rem' }}>
            <RichText text={exercise.instruction} />
          </h2>
          <span className="badge badge-neutral">{exercise.source}</span>
        </div>
        {checkedCount > 0 && (
          <span
            className={`badge tabular-nums ${
              correctCount === exercise.items.length ? 'badge-emerald' : 'badge-cobalt'
            }`}
          >
            {correctCount}/{exercise.items.length}
          </span>
        )}
      </div>

      <FrenchAccentBar onInsert={handleInsertAccent} />

      {exercise.wordBank && exercise.wordBank.length > 0 && (
        <div className="word-bank" aria-label="Word bank">
          {exercise.wordBank.map((word, idx) => (
            <button
              key={`${word}-${idx}`}
              type="button"
              className="word-chip"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => handleWordChipClick(word)}
            >
              {word}
            </button>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {exercise.items.map((item, idx) => {
          const val = values[item.id] ?? '';
          const ev = evals[item.id];
          const showHint = !!hints[item.id];
          const inputStateClass =
            ev?.status === 'correct' ? 'is-correct' : ev ? 'is-wrong' : '';

          return (
            <div
              key={item.id}
              style={{
                paddingTop: idx > 0 ? 14 : 0,
                borderTop: idx > 0 ? '1px solid var(--border-hairline)' : 'none',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ fontSize: '0.98rem', lineHeight: 1.8 }}>
                  <span style={{ color: 'var(--ink-muted)', marginRight: 6, fontWeight: 600 }}>
                    {idx + 1}.
                  </span>
                  <span>
                    <RichText text={item.before} />
                  </span>
                  <input
                    ref={(el) => {
                      inputRefs.current[item.id] = el;
                    }}
                    type="text"
                    className={`blank-input ${inputStateClass}`}
                    value={val}
                    onFocus={() => setActiveItemId(item.id)}
                    onChange={(e) => {
                      const nextVal = e.target.value;
                      setValues((prev) => ({ ...prev, [item.id]: nextVal }));
                      if (evals[item.id]) {
                        setEvals((prev) => {
                          const next = { ...prev };
                          delete next[item.id];
                          return next;
                        });
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleCheckSingle(item);
                      }
                    }}
                    aria-label={`Blank ${idx + 1}: ${item.before} ... ${item.after}`}
                    placeholder="type French..."
                    autoComplete="off"
                    spellCheck={false}
                  />
                  <span>
                    <RichText text={item.after} />
                  </span>
                </div>

                {item.audioId && (
                  <MiniAudioPair
                    audioId={item.audioId}
                    label={item.audioText || item.answers[0] || `Item ${idx + 1}`}
                    audioPlayer={audioPlayer}
                  />
                )}
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  marginTop: 8,
                  flexWrap: 'wrap',
                }}
              >
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => handleCheckSingle(item)}
                  disabled={!val.trim()}
                >
                  Check line
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setHints((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
                >
                  <HelpCircle size={14} />
                  {showHint ? 'Hide hint' : 'Indice du prof'}
                </button>
              </div>

              {showHint && (
                <div className="hint-box">
                  <strong>Indice du prof :</strong> <RichText text={item.hint} />
                </div>
              )}

              {ev && (
                <div
                  className={`feedback-banner ${
                    ev.status === 'correct' ? 'is-correct' : 'is-wrong'
                  }`}
                >
                  {ev.status === 'correct' ? (
                    <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                  ) : (
                    <XCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                  )}
                  <div>
                    {ev.status === 'correct' && (
                      <>
                        <strong>Bravo ! </strong>
                        <RichText text={item.feedback} />
                      </>
                    )}
                    {ev.status === 'accent-only' && (
                      <>
                        <strong>Almost — check your accent! </strong>
                        {renderWrongFeedback(item.answers[0], item.feedback)}
                      </>
                    )}
                    {ev.status === 'wrong' && renderWrongFeedback(item.answers[0], item.feedback)}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 14, display: 'flex', justifyContent: 'flex-end' }}>
        <button type="button" className="btn btn-primary btn-sm" onClick={handleCheckAll}>
          Check all answers
        </button>
      </div>
    </section>
  );
};

/* ==========================================================================
   5. SORT CATEGORIES CARD
   ========================================================================== */

const SortCategoriesCard: React.FC<{
  exercise: SortCategoriesExercise;
  audioPlayer: AudioPlayerController;
  onScore: (correct: number, total: number) => void;
}> = ({ exercise, audioPlayer, onScore }) => {
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [placements, setPlacements] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);

  const unassignedItems = exercise.items.filter((item) => !placements[item.id]);

  const assignItem = (itemId: string, categoryId: string) => {
    setPlacements((prev) => ({ ...prev, [itemId]: categoryId }));
    setSelectedItemId(null);
    if (checked) setChecked(false);
  };

  const removeItem = (itemId: string) => {
    setPlacements((prev) => {
      const next = { ...prev };
      delete next[itemId];
      return next;
    });
    if (checked) setChecked(false);
  };

  const handleCheck = () => {
    setChecked(true);
    const correct = exercise.items.filter(
      (item) => placements[item.id] === item.categoryId
    ).length;
    onScore(correct, exercise.items.length);
  };

  const handleReset = () => {
    setPlacements({});
    setSelectedItemId(null);
    setChecked(false);
  };

  const placedCount = Object.keys(placements).length;
  const correctCount = exercise.items.filter(
    (item) => placements[item.id] === item.categoryId
  ).length;

  return (
    <section className="exercise-card">
      <div className="exercise-header">
        <div>
          <h2 style={{ margin: '0 0 4px', fontSize: '1.05rem' }}>
            <RichText text={exercise.instruction} />
          </h2>
          <span className="badge badge-neutral">{exercise.source}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {checked && (
            <span
              className={`badge tabular-nums ${
                correctCount === exercise.items.length ? 'badge-emerald' : 'badge-cobalt'
              }`}
            >
              {correctCount}/{exercise.items.length}
            </span>
          )}
          {placedCount > 0 && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleReset}>
              <RotateCcw size={13} />
              Reset
            </button>
          )}
        </div>
      </div>

      <p style={{ margin: '0 0 10px', fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
        Click an item pill below, then click the category box where it belongs (click a placed
        item to move it back).
      </p>

      {unassignedItems.length > 0 && (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 8,
            padding: 12,
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'var(--bg-subtle)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          {unassignedItems.map((item) => {
            const isSelected = selectedItemId === item.id;
            return (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                className={`match-btn ${isSelected ? 'is-selected' : ''}`}
                style={{ padding: '7px 11px', gap: 8 }}
                onClick={() =>
                  setSelectedItemId((prev) => (prev === item.id ? null : item.id))
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedItemId((prev) => (prev === item.id ? null : item.id));
                  }
                }}
              >
                <span style={{ fontWeight: 600 }}>
                  <RichText text={item.text} />
                </span>
                {item.audioId && (
                  <MiniAudioPair
                    audioId={item.audioId}
                    label={item.text}
                    audioPlayer={audioPlayer}
                  />
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="sort-buckets">
        {exercise.categories.map((cat) => {
          const itemsInCat = exercise.items.filter((item) => placements[item.id] === cat.id);
          const canDrop = Boolean(selectedItemId);

          return (
            <div
              key={cat.id}
              className="sort-bucket"
              role={canDrop ? 'button' : undefined}
              tabIndex={canDrop ? 0 : undefined}
              onClick={() => {
                if (selectedItemId) {
                  assignItem(selectedItemId, cat.id);
                }
              }}
              onKeyDown={(e) => {
                if (canDrop && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  if (selectedItemId) assignItem(selectedItemId, cat.id);
                }
              }}
              style={{
                borderColor: canDrop ? 'var(--cobalt)' : undefined,
                backgroundColor: canDrop ? 'var(--cobalt-tint)' : undefined,
                cursor: canDrop ? 'pointer' : 'default',
              }}
            >
              <div style={{ fontWeight: 700, fontSize: '0.92rem', marginBottom: 2 }}>
                <RichText text={cat.label} />
              </div>
              {cat.description && (
                <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)', marginBottom: 8 }}>
                  <RichText text={cat.description} />
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
                {itemsInCat.length === 0 ? (
                  <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                    {canDrop ? 'Click here to place selected item' : 'No items placed yet'}
                  </span>
                ) : (
                  itemsInCat.map((item) => {
                    const isRight = checked && item.categoryId === cat.id;
                    const isWrong = checked && item.categoryId !== cat.id;

                    return (
                      <div key={item.id}>
                        <div
                          role="button"
                          tabIndex={0}
                          className={`match-btn ${isRight ? 'is-matched' : ''} ${
                            isWrong ? 'is-wrong' : ''
                          }`}
                          style={{ padding: '7px 10px', width: '100%' }}
                          onClick={(e) => {
                            e.stopPropagation();
                            removeItem(item.id);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              e.stopPropagation();
                              removeItem(item.id);
                            }
                          }}
                        >
                          <span style={{ fontWeight: 600 }}>
                  <RichText text={item.text} />
                </span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            {item.audioId && (
                              <MiniAudioPair
                                audioId={item.audioId}
                                label={item.text}
                                audioPlayer={audioPlayer}
                              />
                            )}
                            {isRight && <CheckCircle2 size={15} />}
                            {isWrong && <XCircle size={15} />}
                          </span>
                        </div>
                        {checked && (
                          <div
                            style={{
                              fontSize: '0.78rem',
                              marginTop: 3,
                              color: isRight ? 'var(--emerald)' : 'var(--rose)',
                            }}
                          >
                            <RichText text={item.feedback} />
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          marginTop: 14,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          flexWrap: 'wrap',
        }}
      >
        <span style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
          {placedCount}/{exercise.items.length} placed
        </span>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          disabled={placedCount === 0}
          onClick={handleCheck}
        >
          Check sorting
        </button>
      </div>
    </section>
  );
};

/* ==========================================================================
   MAIN EXERCISE ENGINE
   ========================================================================== */

export const ExerciseEngine: React.FC<ExerciseEngineProps> = ({
  lesson,
  progress,
  audioPlayer,
  onExerciseScore,
  onBack,
  onContinue,
}) => {
  const scores = progress?.exerciseScores ?? {};
  const completedExCount = lesson.exercises.filter((ex) => Boolean(scores[ex.id])).length;
  const totalCorrect = Object.values(scores).reduce((sum, s) => sum + s.correct, 0);
  const totalPossible = Object.values(scores).reduce((sum, s) => sum + s.total, 0);

  return (
    <div className="stage-stack">
      <div className="practice-summary-bar">
        <div>
          <h2 style={{ margin: '0 0 2px', fontSize: '1.08rem' }}>Guided Édito Workbook Practice</h2>
          <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>
            {lesson.exercises.length} interactive exercises adapted from Méthode &amp; Cahier.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span className="badge badge-neutral tabular-nums">
            {completedExCount}/{lesson.exercises.length} checked
          </span>
          {totalPossible > 0 && (
            <span className="badge badge-emerald tabular-nums">
              Score: {totalCorrect}/{totalPossible}
            </span>
          )}
        </div>
      </div>

      {lesson.exercises.map((exercise) => {
        switch (exercise.kind) {
          case 'listening-choice':
          case 'multiple-choice':
            return (
              <ChoiceExerciseCard
                key={exercise.id}
                exercise={exercise}
                audioPlayer={audioPlayer}
                onScore={(correct, total) => onExerciseScore(exercise.id, correct, total)}
              />
            );
          case 'match-pairs':
            return (
              <MatchPairsCard
                key={exercise.id}
                exercise={exercise}
                audioPlayer={audioPlayer}
                onScore={(correct, total) => onExerciseScore(exercise.id, correct, total)}
              />
            );
          case 'fill-blank':
            return (
              <FillBlankCard
                key={exercise.id}
                exercise={exercise}
                audioPlayer={audioPlayer}
                onScore={(correct, total) => onExerciseScore(exercise.id, correct, total)}
              />
            );
          case 'sort-categories':
            return (
              <SortCategoriesCard
                key={exercise.id}
                exercise={exercise}
                audioPlayer={audioPlayer}
                onScore={(correct, total) => onExerciseScore(exercise.id, correct, total)}
              />
            );
          default:
            return null;
        }
      })}

      <div className="stage-footer-nav">
        <button type="button" className="btn btn-ghost" onClick={onBack}>
          <ArrowLeft size={16} />
          Back to Teacher Notes
        </button>

        <button type="button" className="btn btn-primary" onClick={onContinue}>
          Continue to Speaking
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
};
