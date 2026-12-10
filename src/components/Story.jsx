import { useMemo, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Art } from '../lib/art.js';
import Drip from './Drip.jsx';

const TEXT = "It started in a small kitchen, with a double boiler, a slab of the finest couverture and a family that couldn't stop asking for more. Every bar is still melted, mixed, moulded and wrapped by hand — no factories, no shortcuts, just chocolate made the way it should be.";
const FEATS = [[45, '+', 'Flavours & fillings'], [100, '%', 'Handmade at home'], [0, '', 'Preservatives added'], [24, 'h', 'From kitchen to you']];
const FLOATS = [['almond', 4, 20], ['pista', 92, 16], ['hazel', 6, 70], ['cashew', 90, 66], ['rose', 16, 44], ['almond', 80, 40]];

export default function Story() {
  const root = useRef(null);
  const floats = useMemo(() => FLOATS.map(([t, l, tp]) => ({ html: Art.TOP[t](Math.random), l, tp })), []);

  useGSAP(() => {
    gsap.to('.story-text .w', { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '.story-text', start: 'top 80%', end: 'bottom 50%', scrub: true } });
    gsap.utils.toArray('.feat-num').forEach((el) => {
      const o = { v: 0 };
      ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => gsap.to(o, { v: +el.dataset.count, duration: 2, ease: 'power3.out', onUpdate: () => (el.textContent = Math.round(o.v)) }) });
    });
    gsap.from('.feat', { y: 40, opacity: 0, stagger: 0.12, duration: 0.8, scrollTrigger: { trigger: '.story-feats', start: 'top 88%' } });
    gsap.utils.toArray('.story-floats svg').forEach((s, i) => {
      const sp = (i % 3) + 1;
      gsap.to(s, { y: -120 * sp, rotation: 120 * (sp - 2), ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  }, { scope: root });

  return (
    <section className="story" id="story" ref={root}>
      <Drip color="#140a06" seed={0} />
      <div className="container story-inner">
        <p className="eyebrow dark"><span className="line" /> Our story</p>
        <p className="story-text">{TEXT.split(' ').map((w, i) => <span key={i}><span className="w">{w}</span> </span>)}</p>
        <div className="story-feats">
          {FEATS.map(([n, s, l]) => (
            <div className="feat" key={l}><span className="feat-num" data-count={n}>0</span><span className="feat-plus">{s}</span><p>{l}</p></div>
          ))}
        </div>
      </div>
      <div className="story-floats" aria-hidden="true">
        {floats.map((f, i) => <svg key={i} viewBox="-9 -9 18 18" style={{ left: `${f.l}%`, top: `${f.tp}%`, width: 50 + i * 6 }} dangerouslySetInnerHTML={{ __html: f.html }} />)}
      </div>
    </section>
  );
}
