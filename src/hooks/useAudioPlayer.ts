import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import rawTimings from '../data/audioTimings.json';
import type {
  AudioTimingEntry,
  AudioTimingManifest,
  DialogueTimingEntry,
} from '../types/curriculum';

export type AudioSpeed = 'normal' | 'slow' | 'ultraslow';

export interface AudioPlayerController {
  activeAudioId: string | null;
  activeLineId: string | null;
  speed: AudioSpeed;
  isPlaying: boolean;
  isLoading: boolean;
  currentTime: number;
  duration: number;
  error: string | null;
  playClip: (audioId: string, speedOverride?: AudioSpeed) => void;
  playDialogue: (audioId: string, speedOverride?: AudioSpeed) => void;
  playLine: (audioId: string, lineId: string, speedOverride?: AudioSpeed) => void;
  togglePlayPause: (audioId?: string) => void;
  pause: () => void;
  stop: () => void;
  seek: (seconds: number) => void;
  setSpeed: (nextSpeed: AudioSpeed) => void;
  isClipPlaying: (audioId: string, lineId?: string) => boolean;
  getTiming: (audioId: string) => AudioTimingEntry | undefined;
}

const AUDIO_TIMINGS = rawTimings as unknown as AudioTimingManifest;

function getAudioSrc(audioId: string, speed: AudioSpeed): string {
  const fileVariant = speed === 'normal' ? 'normal' : 'slow';
  const base = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`;
  return `${base}audio/${audioId}_${fileVariant}.mp3`;
}

function getPlaybackRate(speed: AudioSpeed): number {
  return speed === 'ultraslow' ? 0.8 : 1.0;
}

function isSlowFile(speed: AudioSpeed): boolean {
  return speed !== 'normal';
}

function getLineBounds(entry: DialogueTimingEntry, speed: AudioSpeed): [number, number] {
  return isSlowFile(speed)
    ? [entry.slowStart, entry.slowEnd]
    : [entry.normalStart, entry.normalEnd];
}

function findLineAtTime(
  lines: DialogueTimingEntry[] | undefined,
  time: number,
  speed: AudioSpeed
): DialogueTimingEntry | undefined {
  if (!lines || lines.length === 0) return undefined;
  for (let i = 0; i < lines.length; i += 1) {
    const [start, end] = getLineBounds(lines[i], speed);
    if (time >= start - 0.06 && time <= end + 0.06) {
      return lines[i];
    }
  }
  // If between lines (during inter-line silence), return the next upcoming line or last passed line
  for (let i = lines.length - 1; i >= 0; i -= 1) {
    const [start] = getLineBounds(lines[i], speed);
    if (time >= start) {
      return lines[i];
    }
  }
  return lines[0];
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function useAudioPlayer(): AudioPlayerController {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const activeAudioIdRef = useRef<string | null>(null);
  const speedRef = useRef<AudioSpeed>('normal');
  const pendingSeekRef = useRef<number | null>(null);
  const shouldPlayOnLoadRef = useRef<boolean>(false);

  const [activeAudioId, setActiveAudioId] = useState<string | null>(null);
  const [activeLineId, setActiveLineId] = useState<string | null>(null);
  const [speed, setSpeedState] = useState<AudioSpeed>('normal');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const syncLineFromTime = useCallback((audioId: string | null, time: number, spd: AudioSpeed) => {
    if (!audioId) {
      setActiveLineId(null);
      return;
    }
    const manifestEntry = AUDIO_TIMINGS[audioId];
    if (!manifestEntry?.lines?.length) {
      setActiveLineId(null);
      return;
    }
    const matched = findLineAtTime(manifestEntry.lines, time, spd);
    setActiveLineId(matched ? matched.lineId : null);
  }, []);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audioRef.current = audio;

    const handleLoadedMetadata = () => {
      setIsLoading(false);
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
      }
      audio.playbackRate = getPlaybackRate(speedRef.current);

      if (pendingSeekRef.current !== null) {
        const target = clamp(
          pendingSeekRef.current,
          0,
          Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : pendingSeekRef.current
        );
        pendingSeekRef.current = null;
        audio.currentTime = target;
        setCurrentTime(target);
        syncLineFromTime(activeAudioIdRef.current, target, speedRef.current);
      }

      if (shouldPlayOnLoadRef.current) {
        shouldPlayOnLoadRef.current = false;
        audio.play().catch((err: unknown) => {
          setIsPlaying(false);
          setError(err instanceof Error ? err.message : 'Unable to play audio clip.');
        });
      }
    };

    const handleTimeUpdate = () => {
      const t = audio.currentTime || 0;
      setCurrentTime(t);
      syncLineFromTime(activeAudioIdRef.current, t, speedRef.current);
    };

    const handlePlay = () => {
      setIsPlaying(true);
      setIsLoading(false);
      setError(null);
    };

    const handlePause = () => {
      setIsPlaying(false);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setActiveLineId(null);
    };

    const handleError = () => {
      setIsLoading(false);
      setIsPlaying(false);
      shouldPlayOnLoadRef.current = false;
      pendingSeekRef.current = null;
      const id = activeAudioIdRef.current;
      setError(id ? `Audio clip unavailable (${id}).` : 'Audio clip unavailable.');
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    return () => {
      audio.pause();
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
      audio.src = '';
    };
  }, [syncLineFromTime]);

  // Smooth active-line polling while playing (timeupdate fires ~4Hz; 90ms feels instant for dialogue sync)
  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => {
      const audio = audioRef.current;
      if (!audio) return;
      const t = audio.currentTime || 0;
      setCurrentTime(t);
      syncLineFromTime(activeAudioIdRef.current, t, speedRef.current);
    }, 90);
    return () => window.clearInterval(interval);
  }, [isPlaying, syncLineFromTime]);

  const loadAndPlay = useCallback(
    (audioId: string, startSeconds: number, targetSpeed: AudioSpeed, autoPlay: boolean) => {
      const audio = audioRef.current;
      if (!audio) return;

      const nextSrc = getAudioSrc(audioId, targetSpeed);
      const isSameSource =
        activeAudioIdRef.current === audioId &&
        isSlowFile(speedRef.current) === isSlowFile(targetSpeed) &&
        audio.src.endsWith(nextSrc);

      activeAudioIdRef.current = audioId;
      speedRef.current = targetSpeed;
      setActiveAudioId(audioId);
      setSpeedState(targetSpeed);
      setError(null);

      const entry = AUDIO_TIMINGS[audioId];
      if (entry) {
        setDuration(isSlowFile(targetSpeed) ? entry.slowDuration : entry.normalDuration);
      }

      if (isSameSource && audio.readyState >= 1) {
        audio.playbackRate = getPlaybackRate(targetSpeed);
        if (startSeconds >= 0) {
          audio.currentTime = clamp(
            startSeconds,
            0,
            Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : startSeconds
          );
          setCurrentTime(audio.currentTime);
        }
        syncLineFromTime(audioId, audio.currentTime, targetSpeed);
        if (autoPlay) {
          audio.play().catch((err: unknown) => {
            setIsPlaying(false);
            setError(err instanceof Error ? err.message : 'Unable to play audio.');
          });
        }
        return;
      }

      audio.pause();
      setIsPlaying(false);
      setIsLoading(true);
      pendingSeekRef.current = startSeconds > 0 ? startSeconds : 0;
      shouldPlayOnLoadRef.current = autoPlay;
      audio.src = nextSrc;
      audio.load();
    },
    [syncLineFromTime]
  );

  const playClip = useCallback(
    (audioId: string, speedOverride?: AudioSpeed) => {
      const targetSpeed = speedOverride ?? speedRef.current;
      setActiveLineId(null);
      loadAndPlay(audioId, 0, targetSpeed, true);
    },
    [loadAndPlay]
  );

  const playDialogue = useCallback(
    (audioId: string, speedOverride?: AudioSpeed) => {
      const targetSpeed = speedOverride ?? speedRef.current;
      const audio = audioRef.current;
      const resumeSame =
        activeAudioIdRef.current === audioId &&
        speedOverride === undefined &&
        audio &&
        audio.readyState >= 1 &&
        !audio.ended;

      if (resumeSame && audio) {
        if (audio.paused) {
          audio.play().catch(() => {});
        } else {
          audio.pause();
        }
        return;
      }

      loadAndPlay(audioId, 0, targetSpeed, true);
    },
    [loadAndPlay]
  );

  const playLine = useCallback(
    (audioId: string, lineId: string, speedOverride?: AudioSpeed) => {
      const targetSpeed = speedOverride ?? speedRef.current;
      const entry = AUDIO_TIMINGS[audioId];
      const lineTiming = entry?.lines?.find((l) => l.lineId === lineId);
      const startSeconds = lineTiming ? getLineBounds(lineTiming, targetSpeed)[0] : 0;
      setActiveLineId(lineId);
      loadAndPlay(audioId, startSeconds, targetSpeed, true);
    },
    [loadAndPlay]
  );

  const togglePlayPause = useCallback(
    (audioId?: string) => {
      const audio = audioRef.current;
      if (!audio) return;

      if (audioId && activeAudioIdRef.current !== audioId) {
        loadAndPlay(audioId, 0, speedRef.current, true);
        return;
      }

      if (!activeAudioIdRef.current) return;

      if (audio.paused) {
        if (audio.ended) {
          audio.currentTime = 0;
        }
        audio.play().catch((err: unknown) => {
          setError(err instanceof Error ? err.message : 'Unable to resume audio.');
        });
      } else {
        audio.pause();
      }
    },
    [loadAndPlay]
  );

  const pause = useCallback(() => {
    audioRef.current?.pause();
  }, []);

  const stop = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
    shouldPlayOnLoadRef.current = false;
    pendingSeekRef.current = null;
    setIsPlaying(false);
    setCurrentTime(0);
    setActiveLineId(null);
  }, []);

  const seek = useCallback(
    (seconds: number) => {
      const audio = audioRef.current;
      if (!audio || !activeAudioIdRef.current) return;
      const maxDur =
        Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : duration;
      const clamped = clamp(seconds, 0, maxDur || seconds);
      audio.currentTime = clamped;
      setCurrentTime(clamped);
      syncLineFromTime(activeAudioIdRef.current, clamped, speedRef.current);
    },
    [duration, syncLineFromTime]
  );

  const setSpeed = useCallback(
    (nextSpeed: AudioSpeed) => {
      const prevSpeed = speedRef.current;
      if (prevSpeed === nextSpeed) return;

      const audio = audioRef.current;
      const currentAudioId = activeAudioIdRef.current;

      if (!audio || !currentAudioId) {
        speedRef.current = nextSpeed;
        setSpeedState(nextSpeed);
        return;
      }

      // Same MP3 file (slow <-> ultraslow): keep exact position and just adjust playbackRate
      if (isSlowFile(prevSpeed) === isSlowFile(nextSpeed)) {
        speedRef.current = nextSpeed;
        setSpeedState(nextSpeed);
        audio.playbackRate = getPlaybackRate(nextSpeed);
        return;
      }

      // Different MP3 file (normal <-> slow/ultraslow): map exact active line timestamp!
      const wasPlaying = !audio.paused && !audio.ended;
      const currentPos = audio.currentTime || 0;
      const entry = AUDIO_TIMINGS[currentAudioId];

      let targetTime = 0;
      if (entry?.lines?.length) {
        const matchedLine =
          (activeLineId && entry.lines.find((l) => l.lineId === activeLineId)) ||
          findLineAtTime(entry.lines, currentPos, prevSpeed);
        if (matchedLine) {
          const [prevStart, prevEnd] = getLineBounds(matchedLine, prevSpeed);
          const [nextStart, nextEnd] = getLineBounds(matchedLine, nextSpeed);
          const span = prevEnd - prevStart;
          const ratio = span > 0 ? clamp((currentPos - prevStart) / span, 0, 1) : 0;
          targetTime = nextStart + ratio * (nextEnd - nextStart);
        }
      } else if (entry) {
        const prevDur = isSlowFile(prevSpeed) ? entry.slowDuration : entry.normalDuration;
        const nextDur = isSlowFile(nextSpeed) ? entry.slowDuration : entry.normalDuration;
        if (prevDur > 0 && nextDur > 0) {
          targetTime = clamp(currentPos / prevDur, 0, 1) * nextDur;
        }
      } else if (audio.duration > 0) {
        const ratio = clamp(currentPos / audio.duration, 0, 1);
        targetTime = ratio * audio.duration;
      }

      loadAndPlay(currentAudioId, targetTime, nextSpeed, wasPlaying);
    },
    [activeLineId, loadAndPlay]
  );

  const isClipPlaying = useCallback(
    (audioId: string, lineId?: string) => {
      if (!isPlaying || activeAudioId !== audioId) return false;
      if (lineId !== undefined) return activeLineId === lineId;
      return true;
    },
    [activeAudioId, activeLineId, isPlaying]
  );

  const getTiming = useCallback((audioId: string) => AUDIO_TIMINGS[audioId], []);

  return useMemo(
    () => ({
      activeAudioId,
      activeLineId,
      speed,
      isPlaying,
      isLoading,
      currentTime,
      duration,
      error,
      playClip,
      playDialogue,
      playLine,
      togglePlayPause,
      pause,
      stop,
      seek,
      setSpeed,
      isClipPlaying,
      getTiming,
    }),
    [
      activeAudioId,
      activeLineId,
      speed,
      isPlaying,
      isLoading,
      currentTime,
      duration,
      error,
      playClip,
      playDialogue,
      playLine,
      togglePlayPause,
      pause,
      stop,
      seek,
      setSpeed,
      isClipPlaying,
      getTiming,
    ]
  );
}
