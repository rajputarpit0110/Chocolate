import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { OCCASIONS } from '../data/products.js';
import { artFor } from '../lib/hooks.js';
import Drip from './Drip.jsx';

export default function Gifts() {
  const root = useRef(null);
  useGSAP(() => {
    gsap.from('.occ', { y: 80, opacity: 0, rotation: (i) => (i % 2 ? 4 : -4), stagger: 0.08, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.occ-grid', start: 'top 85%' } });
  }, { scope: root });

  const go = (link) => { if (link !== 'bulk') setTimeout(() => dispatchEvent(new CustomEvent('cb:filter', { detail: link })), 600); };

  return (
    <section className="gifts" id="gifts" ref={root}>
      <Drip color="#1f110a" seed={2} />
      <div className="container">
        <div className="sec-head">
          <p className="eyebrow dark"><span className="line" /> Chocolate Gifting</p>
          <h2 className="sec-title">A box for <em>every occasion</em></h2>
          <p className="sec-sub">Festivals, birthdays, weddings or a simple thank you. We make the box, add your note and wrap it beautifully.</p>
        </div>
        <div className="occ-grid">
          {OCCASIONS.map((o, i) => (
            <a key={o.name} href={o.link === 'bulk' ? '#bulk' : '#shop'} className="occ" data-cursor="Explore" onClick={() => go(o.link)}>
              <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: artFor('occ' + i, o.art) }} />
              <h4>{o.name}</h4><p>{o.line}</p><span className="arrow">→</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
