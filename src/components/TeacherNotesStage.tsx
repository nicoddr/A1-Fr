import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  AudioLines,
  Bookmark,
  BookOpen,
  Globe,
  Lightbulb,
  MessageSquare,
  Volume2,
} from 'lucide-react';
import type { AudioPlayerController } from '../hooks/useAudioPlayer';
import type { BookmarkedPhrase } from '../hooks/useProgress';
import type { Lesson, TeacherNote, TeacherNoteExample } from '../types/curriculum';
import { RichText } from './RichText';

export interface TeacherNotesStageProps {
  lesson: Lesson;
  audioPlayer: AudioPlayerController;
  bookmarks: BookmarkedPhrase[];
  onToggleBookmark: (item: BookmarkedPhrase) => void;
  onBack: () => void;
  onContinue: () => void;
}

const NOTE_KIND_META: Record<
  TeacherNote['kind'],
  { label: string; badgeClass: string; Icon: React.ComponentType<{ size?: number }> }
> = {
  grammar: { label: 'Grammar', badgeClass: 'badge-cobalt', Icon: BookOpen },
  vocab: { label: 'Vocabulary', badgeClass: 'badge-neutral', Icon: MessageSquare },
  phonetics: { label: 'Phonetics', badgeClass: 'badge-jade', Icon: AudioLines },
  culture: { label: 'Culture', badgeClass: 'badge-emerald', Icon: Globe },
};

export const TeacherNotesStage: React.FC<TeacherNotesStageProps> = ({
  lesson,
  audioPlayer,
  bookmarks,
  onToggleBookmark,
  onBack,
  onContinue,
}) => {
  const isBookmarked = (id: string) => bookmarks.some((b) => b.id === id);

  const handleToggleExampleBookmark = (noteId: string, ex: TeacherNoteExample) => {
    const bookmarkId = `${lesson.id}:${noteId}:${ex.audioId}`;
    onToggleBookmark({
      id: bookmarkId,
      fr: ex.fr,
      en: ex.en,
      audioId: ex.audioId,
      audioVoice: ex.audioVoice,
      lessonId: lesson.id,
      lessonTitle: lesson.titleFr,
      ipa: ex.ipa,
    });
  };

  const renderAudioButtons = (audioId: string, label: string) => {
    const isPlayingNormal =
      audioPlayer.isClipPlaying(audioId) && audioPlayer.speed === 'normal';
    const isPlayingSlow =
      audioPlayer.isClipPlaying(audioId) && audioPlayer.speed !== 'normal';

    return (
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
        <button
          type="button"
          className={`audio-mini-btn is-normal ${isPlayingNormal ? 'is-playing' : ''}`}
          onClick={() => audioPlayer.playClip(audioId, 'normal')}
          aria-label={`Play normal speed: ${label}`}
        >
          <Volume2 size={13} />
          1×
        </button>
        <button
          type="button"
          className={`audio-mini-btn is-slow ${isPlayingSlow ? 'is-playing' : ''}`}
          onClick={() => audioPlayer.playClip(audioId, 'slow')}
          aria-label={`Play slow speed: ${label}`}
        >
          <Volume2 size={13} />
          0.75×
        </button>
      </div>
    );
  };

  return (
    <div className="stage-stack">
      {lesson.teacherNotes.map((note) => {
        const meta = NOTE_KIND_META[note.kind];
        const KindIcon = meta.Icon;
        const hasAudioRows = Boolean(note.table?.rows.some((r) => r.audioId));

        return (
          <section key={note.id} className="card">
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
              <h2 style={{ margin: 0, fontSize: '1.15rem', letterSpacing: '-0.015em' }}>
                <RichText text={note.title} />
              </h2>
              <span className={`badge ${meta.badgeClass}`}>
                <KindIcon size={12} />
                {meta.label}
              </span>
            </div>

            <p style={{ margin: 0, color: 'var(--ink-secondary)', maxWidth: '72ch' }}>
              <RichText text={note.explanation} />
            </p>

            {note.beyondDuolingo && (
              <div className="beyond-duolingo-box">
                <Lightbulb size={18} className="beyond-duolingo-icon" />
                <div style={{ fontSize: '0.9rem', color: 'var(--ink-primary)' }}>
                  <strong style={{ color: 'var(--cobalt)' }}>Beyond Duolingo: </strong>
                  <RichText text={note.beyondDuolingo} />
                </div>
              </div>
            )}

            {note.table && (
              <div className="note-table-wrap">
                <table className="note-table">
                  <thead>
                    <tr>
                      {note.table.headers.map((header, hIdx) => (
                        <th key={hIdx}>{header}</th>
                      ))}
                      {hasAudioRows && <th style={{ textAlign: 'right' }}>Listen</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {note.table.rows.map((row, rIdx) => (
                      <tr key={rIdx}>
                        {row.cells.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            style={{
                              fontWeight: cIdx === 0 ? 600 : 400,
                              color: cIdx === 0 ? 'var(--ink-primary)' : 'var(--ink-secondary)',
                            }}
                          >
                            <RichText text={cell} />
                          </td>
                        ))}
                        {hasAudioRows && (
                          <td style={{ textAlign: 'right' }}>
                            {row.audioId
                              ? renderAudioButtons(row.audioId, row.audioText || row.cells[0] || '')
                              : null}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {note.examples.length > 0 && (
              <div className="example-list">
                {note.examples.map((ex) => {
                  const bookmarkId = `${lesson.id}:${note.id}:${ex.audioId}`;
                  const saved = isBookmarked(bookmarkId);

                  return (
                    <div key={ex.audioId} className="example-card">
                      <div style={{ minWidth: 0, flex: '1 1 240px' }}>
                        <div style={{ fontWeight: 600, fontSize: '0.98rem', color: 'var(--ink-primary)' }}>
                          {ex.fr}
                        </div>
                        {ex.ipa && (
                          <div className="mono-ipa" style={{ color: 'var(--jade)', marginTop: 2 }}>
                            {ex.ipa}
                          </div>
                        )}
                        <div style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)', marginTop: 2 }}>
                          <RichText text={ex.en} />
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        {renderAudioButtons(ex.audioId, ex.fr)}
                        <button
                          type="button"
                          className={`btn-icon-subtle ${saved ? 'is-bookmarked' : ''}`}
                          onClick={() => handleToggleExampleBookmark(note.id, ex)}
                          title={saved ? 'Remove from saved phrases' : 'Save phrase'}
                          aria-label={saved ? 'Remove from saved phrases' : 'Save phrase'}
                          aria-pressed={saved}
                        >
                          <Bookmark size={14} fill={saved ? 'currentColor' : 'none'} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}

      <div className="stage-footer-nav">
        <button type="button" className="btn btn-ghost" onClick={onBack}>
          <ArrowLeft size={16} />
          Back to Dialogue
        </button>

        <button type="button" className="btn btn-primary" onClick={onContinue}>
          Continue to Guided Practice
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
};
