import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { FAQS } from '../data/products.js';

export default function Faq() {
  const root = useRef(null);
  const [open, setOpen] = useState(-1);
  const mounted = useRef(false);

  useGSAP(() => {
    gsap.from('.faq-item', { y: 30, opacity: 0, stagger: 0.08, duration: 0.7, scrollTrigger: { trigger: '.faq-list', start: 'top 85%' } });
  }, { scope: root });

  useGSAP(() => {
    if (!mounted.current) { mounted.current = true; return; }
    gsap.utils.toArray('.faq-a').forEach((a, i) =>
      gsap.to(a, { height: i === open ? 'auto' : 0, duration: 0.5, ease: 'power3.inOut', onComplete: () => ScrollTrigger.refresh() }));
  }, { scope: root, dependencies: [open] });

  return (
    <section className="faq" id="faq" ref={root}>
      <div className="container faq-grid">
        <div>
          <p className="eyebrow dark"><span className="line" /> Good to know</p>
          <h2 className="sec-title">Questions, <em>answered</em></h2>
        </div>
        <div className="faq-list">
          {FAQS.map((f, i) => (
            <div key={f.q} className={`faq-item ${open === i ? 'open' : ''}`}>
              <button className="faq-q" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>{f.q}<i /></button>
              <div className="faq-a"><p>{f.a}</p></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
