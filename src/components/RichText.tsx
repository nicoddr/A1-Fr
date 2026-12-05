import React from 'react';

export interface RichTextProps {
  text: string;
  className?: string;
}

function tokenizeRichText(input: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let i = 0;
  let buf = '';
  let tokenIdx = 0;

  const flushBuf = () => {
    if (buf) {
      nodes.push(buf);
      buf = '';
    }
  };

  while (i < input.length) {
    // Paired **bold**
    if (input[i] === '*' && input[i + 1] === '*') {
      const nextChar = input[i + 2];
      if (nextChar !== undefined && nextChar !== '*' && !/\s/.test(nextChar)) {
        let closeIdx = input.indexOf('**', i + 2);
        while (closeIdx !== -1) {
          const prevChar = input[closeIdx - 1];
          const newlineIdx = input.indexOf('\n', i + 2);
          if (newlineIdx !== -1 && newlineIdx < closeIdx) {
            closeIdx = -1;
            break;
          }
          if (prevChar && !/\s/.test(prevChar)) {
            break;
          }
          closeIdx = input.indexOf('**', closeIdx + 2);
        }
        if (closeIdx > i + 2) {
          flushBuf();
          const inner = input.slice(i + 2, closeIdx);
          nodes.push(
            <strong key={`${keyPrefix}-b-${tokenIdx++}`}>
              {tokenizeRichText(inner, `${keyPrefix}-b-${tokenIdx}`)}
            </strong>
          );
          i = closeIdx + 2;
          continue;
        }
      }
    }

    // Paired *italic* (leaves unpaired linguistic markers like *faisez literal)
    if (input[i] === '*' && input[i + 1] !== '*') {
      const nextChar = input[i + 1];
      if (nextChar !== undefined && !/\s/.test(nextChar) && nextChar !== '*') {
        let closeIdx = i + 2;
        let found = -1;
        while (closeIdx < input.length) {
          if (input[closeIdx] === '\n') break;
          if (input[closeIdx] === '*') {
            if (input[closeIdx + 1] === '*') {
              closeIdx += 2;
              continue;
            }
            const prevChar = input[closeIdx - 1];
            if (prevChar && !/\s/.test(prevChar) && prevChar !== '*') {
              found = closeIdx;
              break;
            }
          }
          closeIdx += 1;
        }
        if (found > i + 1) {
          flushBuf();
          const inner = input.slice(i + 1, found);
          nodes.push(
            <em key={`${keyPrefix}-i-${tokenIdx++}`}>
              {tokenizeRichText(inner, `${keyPrefix}-i-${tokenIdx}`)}
            </em>
          );
          i = found + 1;
          continue;
        }
      }
    }

    // Paired `code` -> subtle French highlight chip
    if (input[i] === '`') {
      const closeIdx = input.indexOf('`', i + 1);
      const newlineIdx = input.indexOf('\n', i + 1);
      if (closeIdx > i + 1 && (newlineIdx === -1 || newlineIdx > closeIdx)) {
        flushBuf();
        const inner = input.slice(i + 1, closeIdx);
        nodes.push(
          <span key={`${keyPrefix}-c-${tokenIdx++}`} className="inline-fr-chip">
            {inner}
          </span>
        );
        i = closeIdx + 1;
        continue;
      }
    }

    buf += input[i];
    i += 1;
  }

  flushBuf();
  return nodes;
}

export const RichText: React.FC<RichTextProps> = ({ text, className }) => {
  if (!text) return null;
  const content = tokenizeRichText(text, 'rt');
  return className ? <span className={className}>{content}</span> : <>{content}</>;
};
