import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { isFinePointer } from '../lib/utils.js';

/** Custom cursor + magnetic buttons + 3D card tilt (mouse devices only). */
export default function Cursor() {
  const root = useRef(null), dot = useRef(null), ring = useRef(null), label = useRef(null);

  useGSAP(() => {
    if (!isFinePointer()) return;
    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.1 }), dy = gsap.quickTo(dot.current, 'y', { duration: 0.1 });
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.45, ease: 'power3' }), ry = gsap.quickTo(ring.current, 'y', { duration: 0.45, ease: 'power3' });
    let shown = false, mag = null;

    const onMove = (e) => {
      if (!shown) { shown = true; gsap.set([dot.current, ring.current], { opacity: 1 }); }
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);

      // magnetic
      const m = e.target.closest?.('[data-magnetic]');
      if (mag && mag !== m) gsap.to(mag, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, .35)' });
      mag = m;
      if (m) {
        const r = m.getBoundingClientRect();
        gsap.to(m, { x: (e.clientX - r.left - r.width / 2) * 0.3, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.4, ease: 'power3.out' });
      }
      // tilt
      const t = e.target.closest?.('.card, .occ');
      if (t) {
        const r = t.getBoundingClientRect(), amt = t.classList.contains('occ') ? 12 : 8;
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        gsap.to(t, { rotationY: x * amt, rotationX: -y * amt, transformPerspective: 900, duration: 0.5, ease: 'power2.out' });
      }
    };
    const onOver = (e) => {
      const l = e.target.closest?.('[data-cursor]'), h = e.target.closest?.('a, button, .piece, input, select, textarea');
      root.current.classList.toggle('label', !!l);
      root.current.classList.toggle('hover', !!h && !l);
      label.current.textContent = l ? l.dataset.cursor : '';
    };
    const onOut = (e) => {
      const t = e.target.closest?.('.card, .occ');
      if (t && !t.contains(e.relatedTarget)) gsap.to(t, { rotationY: 0, rotationX: 0, duration: 0.8, ease: 'elastic.out(1, .5)' });
    };
    const hide = () => gsap.to([dot.current, ring.current], { opacity: 0 });
    const show = () => shown && gsap.to([dot.current, ring.current], { opacity: 1 });

    addEventListener('mousemove', onMove);
    document.addEventListener('mouseover', onOver);
    document.addEventListener('mouseout', onOut);
    document.addEventListener('mouseleave', hide);
    document.addEventListener('mouseenter', show);
    return () => {
      removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseover', onOver);
      document.removeEventListener('mouseout', onOut);
      document.removeEventListener('mouseleave', hide);
      document.removeEventListener('mouseenter', show);
    };
  }, []);

  return (
    <div className="cursor" ref={root} aria-hidden="true">
      <div className="cursor-dot" ref={dot} />
      <div className="cursor-ring" ref={ring}><span className="cursor-label" ref={label} /></div>
    </div>
  );
}
