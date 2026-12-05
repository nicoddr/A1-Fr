import React, { useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Eye,
  EyeOff,
  HelpCircle,
  Link2,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { AudioPlayerController } from '../hooks/useAudioPlayer';
import type { BookmarkedPhrase } from '../hooks/useProgress';
import type { DialogueLine, Lesson, VoiceKey } from '../types/curriculum';
import { AudioBar } from './AudioBar';
import { RichText } from './RichText';

export interface DialogueStageProps {
  lesson: Lesson;
  audioPlayer: AudioPlayerController;
  bookmarks: BookmarkedPhrase[];
  onToggleBookmark: (item: BookmarkedPhrase) => void;
  onContinue: () => void;
}

function getVoiceAccentLabel(voice: VoiceKey): string | null {
  switch (voice) {
    case 'charline':
    case 'gerard':
      return 'BE';
    case 'ariane':
    case 'fabrice':
      return 'CH';
    default:
      return null;
  }
}

/**
 * Parses `{silent}` letters and `‿` liaison markers into styled React spans.
 */
function renderLiaisonMarkup(markup: string): React.ReactNode {
  const parts = markup.split(/(\{[^}]+\}|‿)/g);
  return parts.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith('{') && part.endsWith('}') && part.length > 2) {
      return (
        <span key={idx} className="silent-letter" title="Silent letter">
          {part.slice(1, -1)}
        </span>
      );
    }
    if (part === '‿') {
      return (
        <span key={idx} className="liaison-arc" title="Liaison: link sounds smoothly">
          ‿
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const DialogueStage: React.FC<DialogueStageProps> = ({
  lesson,
  audioPlayer,
  bookmarks,
  onToggleBookmark,
  onContinue,
}) => {
  const { dialogue } = lesson;

  const [blindListen, setBlindListen] = useState(false);
  const [showFrench, setShowFrench] = useState(true);
  const [showLiaisons, setShowLiaisons] = useState(true);
  const [showEnglish, setShowEnglish] = useState(true);

  const [selectedOptions, setSelectedOptions] = useState<Record<string, number>>({});
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});

  const isBookmarked = (lineId: string) =>
    bookmarks.some((b) => b.id === `${lesson.id}:${lineId}`);

  const handleBookmarkLine = (line: DialogueLine) => {
    onToggleBookmark({
      id: `${lesson.id}:${line.id}`,
      fr: line.fr,
      en: line.en,
      audioId: dialogue.audioId,
      audioVoice: line.voice,
      lessonId: lesson.id,
      lessonTitle: lesson.titleFr,
      ipa: line.phoneticsHint,
    });
  };

  const handleToggleBlind = () => {
    setBlindListen((prev) => !prev);
  };

  const handleToggleFrench = () => {
    if (blindListen) {
      setBlindListen(false);
      setShowFrench(true);
      return;
    }
    setShowFrench((prev) => !prev);
  };

  const handleToggleEnglish = () => {
    if (blindListen) {
      setBlindListen(false);
      setShowEnglish(true);
      return;
    }
    setShowEnglish((prev) => !prev);
  };

  const isSlowMode = audioPlayer.speed !== 'normal';

  const checkedCount = dialogue.comprehension.filter((item) => checkedItems[item.id]).length;
  const correctCount = dialogue.comprehension.filter(
    (item) => checkedItems[item.id] && selectedOptions[item.id] === item.answerIndex
  ).length;

  return (
    <div className="stage-stack">
      <div className="dialogue-sticky-strip">
        <AudioBar
          audioId={dialogue.audioId}
          title={dialogue.title}
          lines={dialogue.lines}
          audioPlayer={audioPlayer}
        >
          <button
            type="button"
            className={`toggle-chip ${blindListen ? 'is-on' : ''}`}
            onClick={handleToggleBlind}
            aria-pressed={blindListen}
          >
            {blindListen ? <EyeOff size={14} /> : <Eye size={14} />}
            Blind Listen
          </button>

          <button
            type="button"
            className={`toggle-chip ${!blindListen && showFrench ? 'is-on' : ''}`}
            onClick={handleToggleFrench}
            aria-pressed={!blindListen && showFrench}
          >
            Show French
          </button>

          <button
            type="button"
            className={`toggle-chip ${showLiaisons ? 'is-on-jade' : ''}`}
            onClick={() => setShowLiaisons((prev) => !prev)}
            aria-pressed={showLiaisons}
          >
            <Link2 size={14} />
            Liaison &amp; Silent Letters
          </button>

          <button
            type="button"
            className={`toggle-chip ${!blindListen && showEnglish ? 'is-on' : ''}`}
            onClick={handleToggleEnglish}
            aria-pressed={!blindListen && showEnglish}
          >
            Show English
          </button>
        </AudioBar>
      </div>

      <section className="card-subtle">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <h2 style={{ margin: '0 0 3px', fontSize: '1.04rem' }}>{dialogue.title}</h2>
            <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: '0.88rem' }}>
              <RichText text={dialogue.context} />
            </p>
          </div>
          {showLiaisons && !blindListen && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                fontSize: '0.8rem',
                color: 'var(--ink-secondary)',
              }}
            >
              <span>
                <span className="silent-letter">x</span> silent letter
              </span>
              <span>
                <span className="liaison-arc">‿</span> liaison link
              </span>
            </div>
          )}
        </div>
      </section>

      {blindListen ? (
        <div className="blind-listen-mask">
          <p style={{ margin: '0 0 6px', fontWeight: 700, color: 'var(--ink-primary)' }}>
            Blind Listen Mode — Listen with your ears first
          </p>
          <p style={{ margin: '0 0 14px', fontSize: '0.9rem', maxWidth: '54ch', marginInline: 'auto' }}>
            Play the dialogue once at Normal 1× to catch the rhythm and mood, then try Slow 0.75×
            before revealing the script.
          </p>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setBlindListen(false)}
          >
            <Eye size={14} />
            Reveal script
          </button>
        </div>
      ) : (
        <div className="dialogue-lines" role="list" aria-label="Dialogue transcript">
          {dialogue.lines.map((line) => {
            const isActive =
              audioPlayer.activeAudioId === dialogue.audioId &&
              audioPlayer.activeLineId === line.id;
            const isLinePlaying = isActive && audioPlayer.isPlaying;
            const accentRegion = getVoiceAccentLabel(line.voice);
            const saved = isBookmarked(line.id);

            return (
              <div
                key={line.id}
                role="button"
                tabIndex={0}
                aria-current={isActive ? 'true' : undefined}
                className={`dialogue-line ${isActive ? 'is-active' : ''} ${
                  isActive && isSlowMode ? 'is-slow' : ''
                }`}
                onClick={() => audioPlayer.playLine(dialogue.audioId, line.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    audioPlayer.playLine(dialogue.audioId, line.id);
                  }
                }}
              >
                <div className="dialogue-line-content">
                  <div className="dialogue-speaker-row">
                    <span className="dialogue-speaker">{line.speaker}</span>
                    {accentRegion && (
                      <span className="badge badge-neutral" style={{ padding: '1px 6px', fontSize: '0.7rem' }}>
                        {accentRegion}
                      </span>
                    )}
                    {isLinePlaying && (
                      <span
                        className={`badge ${isSlowMode ? 'badge-jade' : 'badge-cobalt'}`}
                        style={{ padding: '1px 7px', fontSize: '0.7rem' }}
                      >
                        <Volume2 size={11} />
                        Speaking
                      </span>
                    )}
                  </div>

                  {showFrench ? (
                    <div className="dialogue-fr">
                      {showLiaisons && line.liaisonMarkup
                        ? renderLiaisonMarkup(line.liaisonMarkup)
                        : line.fr}
                    </div>
                  ) : (
                    <div
                      className="dialogue-fr"
                      style={{ color: 'var(--ink-muted)', fontStyle: 'italic', fontSize: '0.92rem' }}
                    >
                      French hidden — click row to listen
                    </div>
                  )}

                  {showLiaisons && line.phoneticsHint && (
                    <div className="dialogue-phonetics">{line.phoneticsHint}</div>
                  )}

                  {showEnglish && (
                    <div className="dialogue-en">
                      <RichText text={line.en} />
                    </div>
                  )}
                </div>

                <div className="dialogue-line-actions">
                  <button
                    type="button"
                    className="btn-icon-subtle"
                    title="Replay this line"
                    aria-label={`Replay line by ${line.speaker}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      audioPlayer.playLine(dialogue.audioId, line.id);
                    }}
                  >
                    <RotateCcw size={14} />
                  </button>
                  <button
                    type="button"
                    className={`btn-icon-subtle ${saved ? 'is-bookmarked' : ''}`}
                    title={saved ? 'Remove from saved phrases' : 'Save phrase'}
                    aria-label={saved ? 'Remove from saved phrases' : 'Save phrase'}
                    aria-pressed={saved}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleBookmarkLine(line);
                    }}
                  >
                    <Bookmark size={14} fill={saved ? 'currentColor' : 'none'} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {dialogue.comprehension.length > 0 && (
        <section className="card">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              flexWrap: 'wrap',
              marginBottom: 14,
            }}
          >
            <div>
              <h2 style={{ margin: '0 0 2px', fontSize: '1.1rem' }}>Check your understanding</h2>
              <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
                Answer these quick questions about the dialogue before moving to the teacher notes.
              </p>
            </div>
            <span className="badge badge-neutral tabular-nums">
              {correctCount}/{dialogue.comprehension.length} verified
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {dialogue.comprehension.map((item, qIndex) => {
              const selected = selectedOptions[item.id];
              const isChecked = !!checkedItems[item.id];
              const isCorrect = isChecked && selected === item.answerIndex;
              const showHint = !!revealedHints[item.id];

              return (
                <div
                  key={item.id}
                  style={{
                    paddingTop: qIndex > 0 ? 16 : 0,
                    borderTop: qIndex > 0 ? '1px solid var(--border-hairline)' : 'none',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      gap: 10,
                      flexWrap: 'wrap',
                    }}
                  >
                    <p style={{ margin: 0, fontWeight: 600 }}>
                      {qIndex + 1}. <RichText text={item.prompt} />
                    </p>
                    {item.audioId && (
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className={`audio-mini-btn is-normal ${
                            audioPlayer.isClipPlaying(item.audioId) &&
                            audioPlayer.speed === 'normal'
                              ? 'is-playing'
                              : ''
                          }`}
                          onClick={() => audioPlayer.playClip(item.audioId!, 'normal')}
                        >
                          <Volume2 size={13} />
                          1×
                        </button>
                        <button
                          type="button"
                          className={`audio-mini-btn is-slow ${
                            audioPlayer.isClipPlaying(item.audioId) &&
                            audioPlayer.speed !== 'normal'
                              ? 'is-playing'
                              : ''
                          }`}
                          onClick={() => audioPlayer.playClip(item.audioId!, 'slow')}
                        >
                          <Volume2 size={13} />
                          0.75×
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="option-list">
                    {item.options.map((opt, optIdx) => {
                      const isSel = selected === optIdx;
                      let stateClass = '';
                      if (isChecked) {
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
                            setSelectedOptions((prev) => ({ ...prev, [item.id]: optIdx }));
                            if (isChecked) {
                              setCheckedItems((prev) => ({ ...prev, [item.id]: false }));
                            }
                          }}
                        >
                          <span>
                            <RichText text={opt} />
                          </span>
                          {isChecked && optIdx === item.answerIndex && (
                            <CheckCircle2 size={16} />
                          )}
                          {isChecked && isSel && optIdx !== item.answerIndex && (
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
                      disabled={selected === undefined}
                      onClick={() =>
                        setCheckedItems((prev) => ({ ...prev, [item.id]: true }))
                      }
                    >
                      Check answer
                    </button>

                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() =>
                        setRevealedHints((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                      }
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

                  {isChecked && (
                    <div className={`feedback-banner ${isCorrect ? 'is-correct' : 'is-wrong'}`}>
                      {isCorrect ? (
                        <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                      ) : (
                        <XCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                      )}
                      <div>
                        <strong>{isCorrect ? 'Exact ! ' : 'Pas tout à fait. '}</strong>
                        <RichText text={item.feedback} />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      <div className="stage-footer-nav">
        <span style={{ fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>
          {checkedCount > 0
            ? `${correctCount} of ${dialogue.comprehension.length} dialogue checks correct`
            : 'Click any dialogue line to jump audio straight to that speaker.'}
        </span>

        <button type="button" className="btn btn-primary" onClick={onContinue}>
          Continue to Teacher Notes
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
};
