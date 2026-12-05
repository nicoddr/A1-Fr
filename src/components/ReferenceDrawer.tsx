import React, { useEffect, useState } from 'react';
import { Bookmark, Search, Volume2, X } from 'lucide-react';
import type { AudioPlayerController } from '../hooks/useAudioPlayer';
import type { BookmarkedPhrase } from '../hooks/useProgress';
import type { ReferenceData } from '../types/curriculum';
import { RichText } from './RichText';

export type ReferenceTab = 'alphabet' | 'numbers' | 'verbs' | 'grammar' | 'saved';

export interface ReferenceDrawerProps {
  isOpen: boolean;
  activeTab: ReferenceTab;
  onTabChange: (tab: ReferenceTab) => void;
  onClose: () => void;
  referenceData: ReferenceData;
  bookmarks: BookmarkedPhrase[];
  audioPlayer: AudioPlayerController;
  onToggleBookmark: (item: BookmarkedPhrase) => void;
  onJumpToLesson: (lessonId: string) => void;
}

export const ReferenceDrawer: React.FC<ReferenceDrawerProps> = ({
  isOpen,
  activeTab,
  onTabChange,
  onClose,
  referenceData,
  bookmarks,
  audioPlayer,
  onToggleBookmark,
  onJumpToLesson,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();

  const renderAudioButtons = (audioId: string, label?: string) => {
    const playingNormal =
      audioPlayer.isClipPlaying(audioId) && audioPlayer.speed === 'normal';
    const playingSlow =
      audioPlayer.isClipPlaying(audioId) && audioPlayer.speed !== 'normal';

    return (
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
        <button
          type="button"
          className={`audio-mini-btn is-normal ${playingNormal ? 'is-playing' : ''}`}
          onClick={() => audioPlayer.playClip(audioId, 'normal')}
          aria-label={`Play ${label ?? audioId} at normal speed`}
        >
          <Volume2 size={12} />
          1×
        </button>
        <button
          type="button"
          className={`audio-mini-btn is-slow ${playingSlow ? 'is-playing' : ''}`}
          onClick={() => audioPlayer.playClip(audioId, 'slow')}
          aria-label={`Play ${label ?? audioId} at slow speed`}
        >
          <Volume2 size={12} />
          0.75×
        </button>
      </div>
    );
  };

  return (
    <div
      className="drawer-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        className="ref-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="French Reference Toolbox"
      >
        <div className="ref-drawer-head">
          <div>
            <h2 className="ref-drawer-title">Reference Toolbox</h2>
            <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
              Always-on A1.1 sounds, numbers, verbs &amp; saved expressions
            </p>
          </div>
          <button
            type="button"
            className="btn-icon-subtle"
            onClick={onClose}
            aria-label="Close Reference Toolbox"
          >
            <X size={16} />
          </button>
        </div>

        <div className="ref-tabs" role="tablist">
          {(
            [
              ['alphabet', 'Alphabet A–Z'],
              ['numbers', 'Numbers 0–100'],
              ['verbs', 'Verbs'],
              ['grammar', 'Grammar'],
              ['saved', `Saved Phrases (${bookmarks.length})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeTab === id}
              className={`ref-tab-btn ${activeTab === id ? 'is-active' : ''}`}
              onClick={() => {
                onTabChange(id);
                setQuery('');
              }}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="ref-drawer-body">
          {activeTab !== 'grammar' && (
            <div style={{ position: 'relative', marginBottom: 14 }}>
              <Search
                size={15}
                style={{
                  position: 'absolute',
                  left: 11,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--ink-muted)',
                }}
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Filter ${activeTab}...`}
                aria-label={`Filter ${activeTab}`}
                style={{
                  width: '100%',
                  padding: '8px 12px 8px 34px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-strong)',
                  backgroundColor: 'var(--bg-workspace)',
                  fontSize: '0.88rem',
                  color: 'var(--ink-primary)',
                }}
              />
            </div>
          )}

          {activeTab === 'alphabet' && (
            <div className="ref-alpha-grid">
              {referenceData.alphabet
                .filter(
                  (item) =>
                    !q ||
                    item.letter.toLowerCase().includes(q) ||
                    item.exampleFr.toLowerCase().includes(q) ||
                    item.exampleEn.toLowerCase().includes(q)
                )
                .map((item) => (
                  <div key={item.letter} className="ref-alpha-card">
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'baseline',
                        justifyContent: 'space-between',
                      }}
                    >
                      <strong style={{ fontSize: '1.15rem' }}>{item.letter}</strong>
                      <span className="mono-ipa" style={{ color: 'var(--jade)' }}>
                        {item.ipa}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
                      Cue: <strong>{item.phonetic}</strong>
                    </div>
                    <div style={{ fontSize: '0.84rem' }}>
                      {item.exampleFr}{' '}
                      <span style={{ color: 'var(--ink-muted)' }}>({item.exampleEn})</span>
                    </div>
                    {item.note && (
                      <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                        <RichText text={item.note} />
                      </div>
                    )}
                    <div style={{ marginTop: 4 }}>
                      {renderAudioButtons(item.audioId, `letter ${item.letter}`)}
                    </div>
                  </div>
                ))}
            </div>
          )}

          {activeTab === 'numbers' && (
            <div className="ref-number-grid">
              {referenceData.numbers
                .filter(
                  (item) =>
                    !q ||
                    String(item.value).includes(q) ||
                    item.fr.toLowerCase().includes(q) ||
                    (item.note && item.note.toLowerCase().includes(q))
                )
                .map((item) => (
                  <div key={item.value} className="ref-alpha-card">
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'baseline',
                        justifyContent: 'space-between',
                        gap: 6,
                      }}
                    >
                      <span
                        className="tabular-nums"
                        style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--cobalt)' }}
                      >
                        {item.value}
                      </span>
                      <span style={{ fontWeight: 600, fontSize: '0.92rem' }}>{item.fr}</span>
                    </div>
                    {item.note && (
                      <div style={{ fontSize: '0.76rem', color: 'var(--ink-secondary)' }}>
                        <RichText text={item.note} />
                      </div>
                    )}
                    <div style={{ marginTop: 4 }}>
                      {renderAudioButtons(item.audioId, item.fr)}
                    </div>
                  </div>
                ))}
            </div>
          )}

          {activeTab === 'verbs' && (
            <div>
              {referenceData.verbs
                .filter(
                  (verb) =>
                    !q ||
                    verb.infinitive.toLowerCase().includes(q) ||
                    verb.meaningEn.toLowerCase().includes(q)
                )
                .map((verb) => (
                  <div key={verb.id} className="ref-verb-card">
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                        flexWrap: 'wrap',
                        marginBottom: 6,
                      }}
                    >
                      <div>
                        <strong style={{ fontSize: '1.05rem' }}>{verb.infinitive}</strong>{' '}
                        <span style={{ color: 'var(--ink-secondary)', fontSize: '0.88rem' }}>
                          — {verb.meaningEn}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span className="badge badge-neutral">{verb.unitRef}</span>
                        {renderAudioButtons(verb.audioId, verb.infinitive)}
                      </div>
                    </div>

                    <p style={{ margin: '0 0 10px', fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                      <RichText text={verb.tip} />
                    </p>

                    <div className="note-table-wrap">
                      <table className="note-table">
                        <tbody>
                          {verb.forms.map((form) => (
                            <tr key={`${verb.id}-${form.pronoun}`}>
                              <td style={{ color: 'var(--ink-secondary)', width: '28%' }}>
                                {form.pronoun}
                              </td>
                              <td style={{ fontWeight: 600 }}>{form.fullFr}</td>
                              <td style={{ textAlign: 'right' }}>
                                {renderAudioButtons(form.audioId, form.fullFr)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
            </div>
          )}

          {activeTab === 'grammar' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {referenceData.grammarQuickRules.map((rule) => (
                <div key={rule.id} className="ref-verb-card" style={{ marginBottom: 0 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                      marginBottom: 6,
                    }}
                  >
                    <strong style={{ fontSize: '0.98rem' }}>{rule.title}</strong>
                    <span className="badge badge-neutral">{rule.unitRef}</span>
                  </div>
                  <p style={{ margin: '0 0 10px', fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
                    <RichText text={rule.summary} />
                  </p>
                  <div className="example-list" style={{ marginTop: 0 }}>
                    {rule.examples.map((ex) => (
                      <div key={ex.audioId} className="example-card">
                        <div>
                          <div style={{ fontWeight: 600 }}>{ex.fr}</div>
                          <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
                            {ex.en}
                          </div>
                        </div>
                        {renderAudioButtons(ex.audioId, ex.fr)}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'saved' && (
            <div className="saved-phrases-list">
              {bookmarks.length === 0 ? (
                <div className="card-subtle" style={{ textAlign: 'center', padding: '24px 16px' }}>
                  <p style={{ margin: '0 0 4px', fontWeight: 600 }}>No saved phrases yet</p>
                  <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                    Bookmark any line in a dialogue or teacher example to practice it here.
                  </p>
                </div>
              ) : (
                bookmarks
                  .filter(
                    (b) =>
                      !q ||
                      b.fr.toLowerCase().includes(q) ||
                      b.en.toLowerCase().includes(q)
                  )
                  .map((phrase) => (
                    <div key={phrase.id} className="saved-phrase-row">
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ fontWeight: 600 }}>{phrase.fr}</div>
                        {phrase.ipa && (
                          <div className="mono-ipa" style={{ color: 'var(--jade)' }}>
                            {phrase.ipa}
                          </div>
                        )}
                        <div style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                          {phrase.en}
                        </div>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          style={{ paddingLeft: 0, marginTop: 2 }}
                          onClick={() => {
                            onJumpToLesson(phrase.lessonId);
                            onClose();
                          }}
                        >
                          {phrase.lessonTitle} →
                        </button>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        {phrase.audioId && renderAudioButtons(phrase.audioId, phrase.fr)}
                        <button
                          type="button"
                          className="btn-icon-subtle is-bookmarked"
                          onClick={() => onToggleBookmark(phrase)}
                          aria-label="Remove bookmark"
                        >
                          <Bookmark size={14} fill="currentColor" />
                        </button>
                      </div>
                    </div>
                  ))
              )}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};
