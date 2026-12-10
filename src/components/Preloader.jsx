import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { prefersReduced } from '../lib/utils.js';

export default function Preloader({ onDone }) {
  const root = useRef(null);
  const countRef = useRef(null);
  const [gone, setGone] = useState(false);

  useGSAP(() => {
    if (prefersReduced()) { setGone(true); onDone(); return; }
    const o = { v: 0 };
    gsap.to('.pre-fill', { x: -100, duration: 1.2, repeat: -1, ease: 'none' });
    const loaded = new Promise((r) => (document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true })));
    const tl = gsap.timeline();
    tl.to(o, {
      v: 100, duration: 1.8, ease: 'power2.inOut',
      onUpdate: () => { countRef.current.textContent = Math.round(o.v); gsap.set('.pre-fill', { y: -o.v * 1.4 }); }
    });
    tl.add(() => { tl.pause(); loaded.then(() => tl.resume()); });
    tl.to('.pre-inner', { y: -40, opacity: 0, duration: 0.5, ease: 'power3.in' })
      .to('.pre-curtain', { scaleY: 1, duration: 0.6, ease: 'power3.inOut' }, '-=.2')
      .to(root.current, { clipPath: 'inset(0 0 100% 0)', duration: 0.9, ease: 'power4.inOut' })
      .add(() => onDone(), '-=.5')
      .add(() => setGone(true));
  }, { scope: root });

  if (gone) return null;
  return (
    <div className="preloader" ref={root}>
      <div className="pre-inner">
        <svg className="pre-logo" viewBox="0 0 200 200" aria-hidden="true">
          <defs><clipPath id="preClip"><circle cx="100" cy="100" r="78" /></clipPath></defs>
          <circle cx="100" cy="100" r="80" fill="none" stroke="#d6ad60" strokeWidth="1.5" opacity=".5" />
          <g clipPath="url(#preClip)">
            <path className="pre-fill" d="M0 200 V140 Q25 128 50 140 T100 140 T150 140 T200 140 T250 140 V200Z" fill="#5a3220" />
          </g>
          <text x="100" y="112" textAnchor="middle" fontFamily="Cormorant Garamond, serif" fontSize="38" fontStyle="italic" fill="#f3d79a">CB</text>
        </svg>
        <p className="pre-count"><span ref={countRef}>0</span>%</p>
        <p className="pre-text">Melting the chocolate…</p>
      </div>
      <div className="pre-curtain" />
    </div>
  );
}
