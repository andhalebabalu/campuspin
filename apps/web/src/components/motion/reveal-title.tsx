import type { CSSProperties, ElementType } from 'react';

/**
 * A headline that rises into place word by word. `highlight` words are drawn in the brand green
 * (matched without punctuation, case-insensitively). Plain CSS, so it works in server components;
 * screen readers get the sentence as one piece.
 */
export function RevealTitle({
  text,
  highlight = [],
  as: Tag = 'h1',
  className = '',
  delayMs = 0,
  stepMs = 70,
}: {
  text: string;
  highlight?: string[];
  as?: ElementType;
  className?: string;
  delayMs?: number;
  stepMs?: number;
}) {
  const green = new Set(highlight.map((word) => word.toLowerCase()));
  const words = text.split(' ');
  return (
    <Tag className={className} aria-label={text}>
      {words.map((word, index) => (
        <span key={`${word}-${index}`} aria-hidden="true">
          <span
            className={`inline-block animate-word-up ${
              green.has(word.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase()) ? 'text-accent-600' : ''
            }`}
            style={{ animationDelay: `${delayMs + index * stepMs}ms` } as CSSProperties}
          >
            {word}
          </span>
          {index < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </Tag>
  );
}
