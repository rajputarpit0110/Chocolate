import { useMemo, useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { Art } from '../lib/art.js';

function dripPath(seed) {
  const R = Art.rng('drip' + seed), base = 28;
  let d = `M0 0 L0 ${base}`, x = 30;
  while (x < 1400) {
    const w = 26 + R() * 46, L = Math.min(w * 0.8 + R() * 90, 108), x0 = x, x1 = x + w, xc = x + w / 2, r = w * 0.3;
    d += ` L${x0} ${base} C${x0 + w * 0.3} ${base} ${xc - r} ${base + L * 0.4} ${xc - r} ${base + L - r} A${r} ${r} 0 0 0 ${xc + r} ${base + L - r} C${xc + r} ${base + L * 0.4} ${x1 - w * 0.3} ${base} ${x1} ${base}`;
    x = x1 + 30 + R() * 110;
  }
  return d + ` L1440 ${base} L1440 0Z`;
}

/** Melted-chocolate edge at the top of a section; drips grow as you scroll. */
export default function Drip({ color, seed }) {
  const ref = useRef(null);
  const d = useMemo(() => dripPath(seed), [seed]);
  useGSAP(() => {
    gsap.fromTo(ref.current, { scaleY: 0.25 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: ref.current.parentElement, start: 'top 95%', end: 'top 30%', scrub: true } });
  });
  return (
    <svg ref={ref} className="drip drip-top" viewBox="0 0 1440 140" preserveAspectRatio="none" aria-hidden="true">
      <path d={d} fill={color} />
    </svg>
  );
}
