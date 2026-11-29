import React from 'react';

interface WordProps {
  word: string;
  typed: string;
  isActive: boolean;
  isPast: boolean;
  blindMode: boolean;
  wordRef?: (el: HTMLDivElement | null) => void;
}

export const Word = React.memo(function Word({
  word,
  typed,
  isActive,
  isPast,
  blindMode,
  wordRef,
}: WordProps) {
  const extraChars = typed.length > word.length ? typed.slice(word.length) : '';
  const hasWordError =
    isPast && !blindMode && (typed !== word);

  return (
    <div
      ref={wordRef}
      className={`inline-flex relative mr-[0.6em] mb-[0.35em] select-none ${
        hasWordError ? 'underline decoration-[var(--error-color)] decoration-2 underline-offset-4' : ''
      }`}
    >
      {word.split('').map((char, idx) => {
        const typedChar = typed[idx];
        let colorClass = 'text-[var(--sub-color)]';

        if (typedChar !== undefined) {
          if (blindMode || typedChar === char) {
            colorClass = 'text-[var(--text-color)]';
          } else {
            colorClass = 'text-[var(--error-color)]';
          }
        }

        return (
          <span
            key={idx}
            data-letter={idx}
            className={`${colorClass} transition-colors duration-75`}
          >
            {char}
          </span>
        );
      })}
      {extraChars.split('').map((char, idx) => (
        <span
          key={`extra-${idx}`}
          data-letter={word.length + idx}
          className={blindMode ? 'text-[var(--text-color)]' : 'text-[var(--error-extra-color)]'}
        >
          {char}
        </span>
      ))}
      {isActive && <span data-caret-anchor={typed.length} className="w-0 inline-block" />}
    </div>
  );
});
