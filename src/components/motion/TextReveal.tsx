import * as React from 'react';

/** Word-by-word blur/rise reveal. Server-safe; text stays in the DOM for SEO and AT. */
export function TextReveal({ text, delay = 0 }: { text: string; delay?: number }) {
  const words = text.split(' ');
  return (
    <span style={{ '--reveal-delay': `${delay}ms` } as React.CSSProperties}>
      {words.map((w, i) => (
        <React.Fragment key={i}>
          <span className="text-reveal-word" style={{ '--i': i } as React.CSSProperties}>
            {w}
          </span>
          {i < words.length - 1 && ' '}
        </React.Fragment>
      ))}
    </span>
  );
}
