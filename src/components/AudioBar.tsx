import React from 'react';
import { Loader2, Pause, Play, RotateCcw, Volume2 } from 'lucide-react';
import type { AudioPlayerController, AudioSpeed } from '../hooks/useAudioPlayer';
import type { DialogueLine } from '../types/curriculum';

export interface AudioBarProps {
  audioId: string;
  title?: string;
  lines?: DialogueLine[];
  audioPlayer: AudioPlayerController;
  compact?: boolean;
  children?: React.ReactNode;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export const AudioBar: React.FC<AudioBarProps> = ({
  audioId,
  title,
  lines,
  audioPlayer,
  compact = false,
  children,
}) => {
  const isCurrentTrack = audioPlayer.activeAudioId === audioId;
  const isPlaying = isCurrentTrack && audioPlayer.isPlaying;
  const isLoading = isCurrentTrack && audioPlayer.isLoading;
  const timing = audioPlayer.getTiming(audioId);
  const isSlowMode = audioPlayer.speed !== 'normal';

  const fallbackDuration = timing
    ? isSlowMode
      ? timing.slowDuration
      : timing.normalDuration
    : 0;

  const duration = isCurrentTrack
    ? audioPlayer.duration || fallbackDuration
    : fallbackDuration;
  const currentTime = isCurrentTrack ? audioPlayer.currentTime : 0;
  const progressPct = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  const activeLine =
    isCurrentTrack && audioPlayer.activeLineId && lines
      ? lines.find((line) => line.id === audioPlayer.activeLineId)
      : undefined;

  const handlePlayToggle = () => {
    if (isCurrentTrack) {
      audioPlayer.togglePlayPause(audioId);
    } else {
      audioPlayer.playDialogue(audioId);
    }
  };

  const handleReplay = () => {
    audioPlayer.playDialogue(audioId, audioPlayer.speed);
    if (isCurrentTrack && audioPlayer.currentTime > 0) {
      audioPlayer.seek(0);
    }
  };

  const handleSpeedSelect = (nextSpeed: AudioSpeed) => {
    audioPlayer.setSpeed(nextSpeed);
  };

  const handleScrub = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextTime = Number(event.target.value);
    if (!isCurrentTrack) {
      audioPlayer.playDialogue(audioId);
    }
    audioPlayer.seek(nextTime);
  };

  return (
    <div
      className={`audio-bar ${isSlowMode ? 'is-slow-mode' : 'is-normal-mode'} ${
        compact ? 'is-compact' : ''
      }`}
    >
      <div className="audio-bar-main">
        <div className="audio-bar-transport">
          <button
            type="button"
            className={`audio-play-btn ${isSlowMode ? 'is-jade' : 'is-cobalt'}`}
            onClick={handlePlayToggle}
            aria-label={isPlaying ? 'Pause audio' : 'Play audio'}
          >
            {isLoading ? (
              <Loader2 size={18} className="spin" />
            ) : isPlaying ? (
              <Pause size={18} fill="currentColor" />
            ) : (
              <Play size={18} fill="currentColor" />
            )}
          </button>

          <button
            type="button"
            className="btn-icon-subtle"
            onClick={handleReplay}
            title="Restart from beginning"
            aria-label="Restart audio from beginning"
          >
            <RotateCcw size={15} />
          </button>
        </div>

        <div className="audio-bar-scrubber-wrap">
          <div className="audio-bar-meta">
            <div className="audio-bar-title-group">
              <Volume2 size={14} className="audio-bar-vol-icon" />
              {title && <span className="audio-bar-title">{title}</span>}
              {activeLine && (
                <span className="audio-bar-active-speaker">
                  Speaking: <strong>{activeLine.speaker}</strong>
                </span>
              )}
            </div>
            <span className="audio-bar-time">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>

          <div className="audio-scrubber">
            <div
              className={`audio-scrubber-fill ${isSlowMode ? 'is-jade' : 'is-cobalt'}`}
              style={{ width: `${progressPct}%` }}
            />
            <input
              type="range"
              min={0}
              max={duration > 0 ? duration : 1}
              step={0.05}
              value={Math.min(currentTime, duration > 0 ? duration : 1)}
              onChange={handleScrub}
              className="audio-scrubber-input"
              aria-label="Seek audio position"
            />
          </div>
        </div>

        <div className="audio-speed-group" role="group" aria-label="Audio playback speed">
          <button
            type="button"
            className={`speed-pill ${audioPlayer.speed === 'normal' ? 'is-active-cobalt' : ''}`}
            onClick={() => handleSpeedSelect('normal')}
            aria-pressed={audioPlayer.speed === 'normal'}
          >
            Normal 1×
          </button>
          <button
            type="button"
            className={`speed-pill ${audioPlayer.speed === 'slow' ? 'is-active-jade' : ''}`}
            onClick={() => handleSpeedSelect('slow')}
            aria-pressed={audioPlayer.speed === 'slow'}
          >
            Lent 0.75×
          </button>
          <button
            type="button"
            className={`speed-pill ${audioPlayer.speed === 'ultraslow' ? 'is-active-jade' : ''}`}
            onClick={() => handleSpeedSelect('ultraslow')}
            aria-pressed={audioPlayer.speed === 'ultraslow'}
            title="Extra slow teacher articulation (0.6×)"
          >
            0.6×
          </button>
        </div>
      </div>

      {isCurrentTrack && audioPlayer.error && (
        <div className="audio-bar-error" role="alert">
          {audioPlayer.error}
        </div>
      )}

      {children && <div className="audio-bar-toolbar">{children}</div>}
    </div>
  );
};
