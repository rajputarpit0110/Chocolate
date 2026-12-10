import { Fragment } from 'react';

/** Splits text into .word > .char spans for GSAP letter animations. */
export default function SplitText({ text, className = '' }) {
  const words = text.split(' ');
  return (
    <span className={`split ${className}`}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="word">{[...w].map((c, j) => <span className="char" key={j}>{c}</span>)}</span>
          {i < words.length - 1 ? ' ' : ''}
        </Fragment>
      ))}
    </span>
  );
}
