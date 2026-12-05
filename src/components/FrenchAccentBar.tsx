import React, { useState } from 'react';
import { Keyboard } from 'lucide-react';

export interface FrenchAccentBarProps {
  onInsert: (char: string) => void;
  disabled?: boolean;
}

const LOWERCASE_CHIPS = ['é', 'è', 'ê', 'ë', 'à', 'â', 'ç', 'ù', 'û', 'î', 'ï', 'ô', 'œ', '’'];
const UPPERCASE_CHIPS = ['É', 'È', 'Ê', 'Ë', 'À', 'Â', 'Ç', 'Ù', 'Û', 'Î', 'Ï', 'Ô', 'Œ', '’'];

export const FrenchAccentBar: React.FC<FrenchAccentBarProps> = ({
  onInsert,
  disabled = false,
}) => {
  const [uppercase, setUppercase] = useState(false);
  const chips = uppercase ? UPPERCASE_CHIPS : LOWERCASE_CHIPS;

  return (
    <div className="accent-bar" role="toolbar" aria-label="French accent character bar">
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 5,
          fontSize: '0.78rem',
          fontWeight: 600,
          color: 'var(--ink-secondary)',
          marginRight: 4,
        }}
      >
        <Keyboard size={14} />
        Accents
      </span>

      {chips.map((char) => (
        <button
          key={char}
          type="button"
          className="accent-chip"
          disabled={disabled}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onInsert(char)}
          aria-label={`Insert ${char}`}
          title={`Insert ${char}`}
        >
          {char}
        </button>
      ))}

      <button
        type="button"
        className={`toggle-chip ${uppercase ? 'is-on' : ''}`}
        disabled={disabled}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => setUppercase((prev) => !prev)}
        aria-pressed={uppercase}
        title="Toggle uppercase accents"
        style={{ marginLeft: 'auto', padding: '3px 9px', fontSize: '0.75rem' }}
      >
        {uppercase ? 'MAJ' : 'maj'}
      </button>
    </div>
  );
};
