import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  HelpCircle,
  MessageCircle,
  Mic,
  Play,
  Square,
  Users,
  Volume2,
} from 'lucide-react';
import type { AudioPlayerController } from '../hooks/useAudioPlayer';
import type { Lesson } from '../types/curriculum';
import { RichText } from './RichText';

export interface SpeakingStageProps {
  lesson: Lesson;
  isLessonCompleted: boolean;
  audioPlayer: AudioPlayerController;
  onToggleLessonComplete: (completed: boolean) => void;
  onBack: () => void;
  onNextLesson: (() => void) | null;
}

export const SpeakingStage: React.FC<SpeakingStageProps> = ({
  lesson,
  isLessonCompleted,
  audioPlayer,
  onToggleLessonComplete,
  onBack,
  onNextLesson,
}) => {
  const { speaking } = lesson;

  // MediaRecorder state for Listen & Repeat Studio
  const [recorderSupported] = useState<boolean>(
    () =>
      typeof window !== 'undefined' &&
      'MediaRecorder' in window &&
      Boolean(navigator.mediaDevices?.getUserMedia)
  );
  const [recordingDrillId, setRecordingDrillId] = useState<string | null>(null);
  const [recordedUrls, setRecordedUrls] = useState<Record<string, string>>({});
  const [playingUserDrillId, setPlayingUserDrillId] = useState<string | null>(null);
  const [micError, setMicError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const userAudioRef = useRef<HTMLAudioElement | null>(null);
  const recordedUrlsRef = useRef<Record<string, string>>({});

  // Mini-roleplay interactive turn state
  const [visibleTurns, setVisibleTurns] = useState(1);
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});
  const [revealedModels, setRevealedModels] = useState<Record<string, boolean>>({});

  useEffect(() => {
    recordedUrlsRef.current = recordedUrls;
  }, [recordedUrls]);

  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
      userAudioRef.current?.pause();
      Object.values(recordedUrlsRef.current).forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setRecordingDrillId(null);
  };

  const startRecording = async (drillId: string) => {
    if (!recorderSupported) return;

    audioPlayer.pause();
    userAudioRef.current?.pause();
    setPlayingUserDrillId(null);
    setMicError(null);

    if (recordingDrillId === drillId) {
      stopRecording();
      return;
    }

    if (recordingDrillId) {
      stopRecording();
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const mimeType = recorder.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const nextUrl = URL.createObjectURL(blob);

        setRecordedUrls((prev) => {
          if (prev[drillId]) {
            URL.revokeObjectURL(prev[drillId]);
          }
          return { ...prev, [drillId]: nextUrl };
        });

        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        setRecordingDrillId(null);
      };

      recorder.start();
      setRecordingDrillId(drillId);
    } catch (err) {
      const message =
        err instanceof Error && err.name === 'NotAllowedError'
          ? 'Microphone access was blocked. Allow mic permission in your browser to record yourself, or simply repeat aloud.'
          : 'Could not start microphone recording. You can still listen and repeat aloud.';
      setMicError(message);
      setRecordingDrillId(null);
    }
  };

  const playUserRecording = (drillId: string) => {
    const url = recordedUrls[drillId];
    if (!url) return;

    audioPlayer.pause();

    if (playingUserDrillId === drillId && userAudioRef.current) {
      userAudioRef.current.pause();
      setPlayingUserDrillId(null);
      return;
    }

    if (!userAudioRef.current) {
      userAudioRef.current = new Audio();
    }

    const audio = userAudioRef.current;
    audio.pause();
    audio.src = url;
    audio.onended = () => setPlayingUserDrillId(null);
    audio.onerror = () => setPlayingUserDrillId(null);
    audio
      .play()
      .then(() => setPlayingUserDrillId(drillId))
      .catch(() => setPlayingUserDrillId(null));
  };

  const renderAudioPair = (audioId: string, label: string) => {
    const isNormal = audioPlayer.isClipPlaying(audioId) && audioPlayer.speed === 'normal';
    const isSlow = audioPlayer.isClipPlaying(audioId) && audioPlayer.speed !== 'normal';

    return (
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
        <button
          type="button"
          className={`audio-mini-btn is-normal ${isNormal ? 'is-playing' : ''}`}
          onClick={() => audioPlayer.playClip(audioId, 'normal')}
          aria-label={`Play normal speed: ${label}`}
        >
          <Volume2 size={13} />
          1×
        </button>
        <button
          type="button"
          className={`audio-mini-btn is-slow ${isSlow ? 'is-playing' : ''}`}
          onClick={() => audioPlayer.playClip(audioId, 'slow')}
          aria-label={`Play slow speed: ${label}`}
        >
          <Volume2 size={13} />
          0.75×
        </button>
      </div>
    );
  };

  const handleCompleteAndContinue = () => {
    onToggleLessonComplete(true);
    if (onNextLesson) {
      onNextLesson();
    }
  };

  const turns = speaking.roleplay.turns;
  const shownTurns = turns.slice(0, visibleTurns);

  return (
    <div className="stage-stack">
      {/* 1. Listen & Repeat Studio */}
      <section className="card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            flexWrap: 'wrap',
            marginBottom: 12,
          }}
        >
          <div>
            <h2 style={{ margin: '0 0 2px', fontSize: '1.12rem' }}>Listen &amp; Repeat Studio</h2>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
              Listen at Slow 0.75× first, then Normal 1×, and record yourself to compare rhythm
              and intonation.
            </p>
          </div>
          {!recorderSupported && (
            <span className="badge badge-neutral">Mic recording unsupported here</span>
          )}
        </div>

        {micError && (
          <div className="feedback-banner is-wrong" style={{ marginBottom: 12 }} role="alert">
            <div>{micError}</div>
          </div>
        )}

        <div className="example-list" style={{ marginTop: 0 }}>
          {speaking.repeatDrills.map((drill) => {
            const isRec = recordingDrillId === drill.id;
            const userUrl = recordedUrls[drill.id];
            const isPlayingUser = playingUserDrillId === drill.id;

            return (
              <div
                key={drill.id}
                className="example-card"
                style={{ alignItems: 'flex-start', flexDirection: 'column', gap: 10 }}
              >
                <div
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: 12,
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ minWidth: 0, flex: '1 1 260px' }}>
                    <div style={{ fontWeight: 700, fontSize: '1.02rem' }}>{drill.fr}</div>
                    <div style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
                      <RichText text={drill.en} />
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    {renderAudioPair(drill.audioId, drill.fr)}

                    {recorderSupported && (
                      <button
                        type="button"
                        className={`btn btn-sm ${isRec ? 'btn-primary' : 'btn-outline'}`}
                        onClick={() => startRecording(drill.id)}
                        style={
                          isRec
                            ? {
                                backgroundColor: 'var(--rose)',
                                borderColor: 'var(--rose)',
                              }
                            : undefined
                        }
                      >
                        {isRec ? <Square size={13} fill="currentColor" /> : <Mic size={13} />}
                        {isRec ? 'Stop' : userUrl ? 'Re-record' : 'Record yourself'}
                      </button>
                    )}

                    {userUrl && (
                      <button
                        type="button"
                        className={`btn btn-sm ${isPlayingUser ? 'btn-emerald' : 'btn-outline'}`}
                        onClick={() => playUserRecording(drill.id)}
                      >
                        {isPlayingUser ? (
                          <Square size={12} fill="currentColor" />
                        ) : (
                          <Play size={12} fill="currentColor" />
                        )}
                        {isPlayingUser ? 'Stop playback' : 'Play my voice'}
                      </button>
                    )}
                  </div>
                </div>

                <div style={{ fontSize: '0.83rem', color: 'var(--jade)' }}>
                  <strong>Teacher tip:</strong> <RichText text={drill.tip} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Mini-Roleplay */}
      <section className="card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            flexWrap: 'wrap',
            marginBottom: 12,
          }}
        >
          <div>
            <h2 style={{ margin: '0 0 2px', fontSize: '1.12rem' }}>Mini-Roleplay</h2>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
              <RichText text={speaking.roleplay.scenario} />
            </p>
          </div>
          <span className="badge badge-cobalt tabular-nums">
            Turn {Math.min(visibleTurns, turns.length)} of {turns.length}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {shownTurns.map((turn, idx) => {
            const showHint = !!revealedHints[turn.id];
            const showModel = !!revealedModels[turn.id];

            return (
              <div
                key={turn.id}
                className="card-subtle"
                style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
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
                  <div>
                    <div
                      style={{
                        fontSize: '0.76rem',
                        fontWeight: 700,
                        color: 'var(--ink-secondary)',
                        marginBottom: 3,
                      }}
                    >
                      Turn {idx + 1} · Listen to partner
                    </div>
                    <div style={{ fontWeight: 600, fontSize: '1rem' }}>{turn.partnerLineFr}</div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                      <RichText text={turn.partnerLineEn} />
                    </div>
                  </div>
                  {renderAudioPair(turn.partnerAudioId, turn.partnerLineFr)}
                </div>

                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  <div
                    style={{
                      fontSize: '0.76rem',
                      fontWeight: 700,
                      color: 'var(--cobalt)',
                      marginBottom: 3,
                    }}
                  >
                    Your turn — say it aloud in French
                  </div>
                  <div style={{ fontSize: '0.92rem', color: 'var(--ink-primary)' }}>
                    <RichText text={turn.userPromptEn} />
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
                    {turn.hints.length > 0 && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() =>
                          setRevealedHints((prev) => ({ ...prev, [turn.id]: !prev[turn.id] }))
                        }
                      >
                        <HelpCircle size={14} />
                        {showHint ? 'Hide hints' : 'Hints'}
                      </button>
                    )}

                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() =>
                        setRevealedModels((prev) => ({ ...prev, [turn.id]: !prev[turn.id] }))
                      }
                    >
                      <Eye size={14} />
                      {showModel ? 'Hide model answer' : 'Reveal & listen to model answer'}
                    </button>
                  </div>

                  {showHint && turn.hints.length > 0 && (
                    <div className="hint-box">
                      <strong>Hints:</strong>{' '}
                      {turn.hints.map((hint, hIdx) => (
                        <React.Fragment key={hIdx}>
                          {hIdx > 0 && ' · '}
                          <RichText text={hint} />
                        </React.Fragment>
                      ))}
                    </div>
                  )}

                  {showModel && (
                    <div
                      className="feedback-banner is-correct"
                      style={{
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                      }}
                    >
                      <div>
                        <strong>Model answer:</strong> {turn.modelAnswerFr}
                      </div>
                      {renderAudioPair(turn.modelAnswerAudioId, turn.modelAnswerFr)}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {visibleTurns < turns.length && (
          <div style={{ marginTop: 12, display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setVisibleTurns((prev) => Math.min(turns.length, prev + 1))}
            >
              Next turn
              <ArrowRight size={14} />
            </button>
          </div>
        )}
      </section>

      {/* 3. Practice with Nico (2 min) */}
      <section className="nico-spotlight">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            flexWrap: 'wrap',
            marginBottom: 8,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <div className="teacher-callout-icon" aria-hidden="true">
              <Users size={17} />
            </div>
            <h2 style={{ margin: 0, fontSize: '1.14rem' }}>
              Practice with Nico (2 min) — <RichText text={speaking.practiceWithNico.title} />
            </h2>
          </div>
          <span className="badge badge-cobalt">Real-life prompt</span>
        </div>

        <p style={{ margin: '0 0 14px', color: 'var(--ink-secondary)', maxWidth: '70ch' }}>
          <RichText text={speaking.practiceWithNico.scenario} />
        </p>

        <div className="example-list" style={{ marginTop: 0 }}>
          {speaking.practiceWithNico.prompts.map((prompt, idx) => (
            <div key={idx} className="example-card">
              <div style={{ minWidth: 0, flex: '1 1 240px' }}>
                <div style={{ fontWeight: 600, fontSize: '0.98rem' }}>{prompt.fr}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>
                  <RichText text={prompt.en} />
                </div>
              </div>
              {prompt.audioId && renderAudioPair(prompt.audioId, prompt.fr)}
            </div>
          ))}
        </div>

        <div className="beyond-duolingo-box">
          <MessageCircle size={18} className="beyond-duolingo-icon" />
          <div style={{ fontSize: '0.9rem' }}>
            <strong style={{ color: 'var(--cobalt)' }}>Tip for Nico: </strong>
            <RichText text={speaking.practiceWithNico.tipForNico} />
          </div>
        </div>
      </section>

      <div className="stage-footer-nav">
        <button type="button" className="btn btn-ghost" onClick={onBack}>
          <ArrowLeft size={16} />
          Back to Practice
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          {isLessonCompleted && (
            <span className="badge badge-emerald">
              <CheckCircle2 size={13} />
              Completed
            </span>
          )}
          <button type="button" className="btn btn-emerald" onClick={handleCompleteAndContinue}>
            <CheckCircle2 size={16} />
            {onNextLesson ? 'Complete Lesson & Continue' : 'Complete Lesson'}
            {onNextLesson && <ArrowRight size={16} />}
          </button>
        </div>
      </div>
    </div>
  );
};
