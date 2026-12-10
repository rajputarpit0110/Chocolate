import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { REVIEWS } from '../data/products.js';

const Card = ({ r }) => <div className="review"><div className="stars">★★★★★</div><p>“{r.t}”</p><b>{r.n}</b></div>;

export default function Reviews() {
  const row1 = useRef(null), row2 = useRef(null), tweens = useRef([]);
  const half = Math.ceil(REVIEWS.length / 2);
  const rows = [REVIEWS.slice(0, half), REVIEWS.slice(half)];

  useGSAP(() => {
    tweens.current = [
      gsap.to(row1.current, { xPercent: -33.333, duration: 40, repeat: -1, ease: 'none' }),
      gsap.fromTo(row2.current, { xPercent: -33.333 }, { xPercent: 0, duration: 46, repeat: -1, ease: 'none' })
    ];
  });
  const slow = (i, s) => () => gsap.to(tweens.current[i], { timeScale: s, duration: 0.5 });

  return (
    <section className="love" id="love">
      <div className="container sec-head light">
        <p className="eyebrow"><span className="line" /> Sweet words</p>
        <h2 className="sec-title">Loved in <em>every bite</em></h2>
      </div>
      <div className="love-rows">
        {rows.map((list, i) => (
          <div key={i} ref={i ? row2 : row1} className={`love-row ${i ? 'reverse' : ''}`}
            onMouseEnter={slow(i, 0.1)} onMouseLeave={slow(i, 1)} onTouchStart={slow(i, 0.1)} onTouchEnd={slow(i, 1)}>
            {[...list, ...list, ...list].map((r, j) => <Card key={j} r={r} />)}
          </div>
        ))}
      </div>
    </section>
  );
}
