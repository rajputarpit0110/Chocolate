import { Fragment, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

const WORDS = ['Badaam', 'Pista', 'Kaju', 'Kunafa', 'Kesar', 'Rose', 'Biscoff', 'Fruit & Nut', 'Hazelnut', 'Coffee'];

export default function Marquee() {
  const track = useRef(null);
  useGSAP(() => {
    const tw = gsap.to(track.current, { xPercent: -50, repeat: -1, duration: 28, ease: 'none' });
    const skewTo = gsap.quickTo(track.current, 'skewX', { duration: 0.4 });
    let t;
    // speeds up & skews with scroll velocity
    ScrollTrigger.create({
      onUpdate: (s) => {
        const v = s.getVelocity();
        tw.timeScale(gsap.utils.clamp(1, 6, 1 + Math.abs(v) / 300));
        skewTo(gsap.utils.clamp(-10, 10, v / -150));
        clearTimeout(t);
        t = setTimeout(() => { gsap.to(tw, { timeScale: 1, duration: 0.8 }); skewTo(0); }, 120);
      }
    });
    return () => clearTimeout(t);
  });
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track" ref={track}>
        {[...WORDS, ...WORDS].map((w, i) => <Fragment key={i}><span>{w}</span><b>✦</b></Fragment>)}
      </div>
    </div>
  );
}
