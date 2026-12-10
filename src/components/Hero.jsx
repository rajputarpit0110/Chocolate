import { useMemo, useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { Art } from '../lib/art.js';
import { rand, isFinePointer } from '../lib/utils.js';
import SplitText from './SplitText.jsx';

const ITEMS = ['almond', 'pista', 'cashew', 'hazel', 'cran', 'almond', 'pista', 'gold', 'rose', 'hazel', 'cashew', 'pista'];
const POS = [[4, 18], [88, 34], [10, 74], [82, 82], [50, 2], [92, 60], [22, 92], [64, 94], [0, 46], [70, 12], [30, 8], [58, 80]];

export default function Hero({ ready }) {
  const root = useRef(null);
  const slab = useMemo(() => Art.svg({ type: 'slab', color: 'dark', tops: ['almond', 'pista', 'cran', 'gold', 'cashew', 'kunafa'], count: 64 }, 'hero-slab'), []);
  const floaters = useMemo(() => ITEMS.map((t, i) => ({
    html: Art.TOP[t](Math.random), depth: rand(0.4, 1.6),
    size: rand(34, 62) * (innerWidth < 640 ? 0.7 : 1), left: POS[i][0], top: POS[i][1]
  })), []);

  // on mount: hide letters, scroll-out, mouse parallax
  useGSAP(() => {
    gsap.set('.hero-title .char', { yPercent: 115, rotate: 10 });
    gsap.to('.hero-visual', { yPercent: 18, scale: 0.9, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-copy', { yPercent: -12, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: root.current, start: 'center center', end: 'bottom top', scrub: true } });

    if (!isFinePointer()) return;
    const fl = gsap.utils.toArray('.floater');
    const onMove = (e) => {
      const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      gsap.to('.hero-slab', { rotationY: x * 22, rotationX: -y * 16, transformPerspective: 1000, duration: 1, ease: 'power3.out' });
      fl.forEach((f) => gsap.to(f, { x: x * 80 * f.dataset.depth, y: y * 80 * f.dataset.depth, duration: 1.2, ease: 'power3.out' }));
    };
    root.current.addEventListener('mousemove', onMove);
    return () => root.current?.removeEventListener('mousemove', onMove);
  }, { scope: root });

  // intro once the preloader finishes
  useGSAP(() => {
    if (!ready) return;
    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    tl.to('.hero-title .char', { yPercent: 0, rotate: 0, duration: 1.1, stagger: 0.025 })
      .from('.hero-eyebrow', { opacity: 0, x: -30, duration: 0.8 }, '-=.9')
      .from('.hero-sub', { opacity: 0, y: 30, duration: 0.9 }, '-=.7')
      .from('.hero-ctas .btn', { opacity: 0, y: 30, stagger: 0.1, duration: 0.8 }, '-=.7')
      .from('.hero-tags li', { opacity: 0, y: 14, stagger: 0.08, duration: 0.6 }, '-=.6')
      .from('.hero-slab', { scale: 0.4, rotation: -40, opacity: 0, duration: 1.4, ease: 'back.out(1.4)' }, 0.1)
      .from('.hero-ring', { scale: 0.6, opacity: 0, stagger: 0.15, duration: 1.2 }, 0.2)
      .from('.floater', { scale: 0, opacity: 0, stagger: 0.05, duration: 0.8, ease: 'back.out(2.5)' }, 0.6)
      .from('.hero-badge', { scale: 0, rotation: -180, duration: 1, ease: 'back.out(1.7)' }, 0.9)
      .from(document.querySelectorAll('.nav > *'), { y: -30, opacity: 0, stagger: 0.1, duration: 0.8 }, 0.2);
    gsap.utils.toArray('.floater').forEach((f) =>
      gsap.to(f.firstElementChild, { y: rand(-18, 18), rotation: rand(-40, 40), duration: rand(2.2, 4), repeat: -1, yoyo: true, ease: 'sine.inOut', delay: rand(0, 1) }));
    gsap.to('.hero-slab .choco-svg', { y: -12, duration: 3, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  }, { scope: root, dependencies: [ready] });

  return (
    <section className="hero" id="hero" ref={root}>
      <div className="hero-bg"><div className="glow g1" /><div className="glow g2" /><div className="grain" /></div>
      <div className="hero-grid">
        <div className="hero-copy">
          <p className="eyebrow hero-eyebrow"><span className="line" /> Handcrafted in small batches</p>
          <h1 className="hero-title">
            <SplitText text="Melted at home." />
            <SplitText text="Mixed with love." className="italic gold" />
          </h1>
          <p className="hero-sub">Premium chocolate, slow‑melted in our kitchen and folded with roasted badaam, pista, kaju, kesar, rose and Dubai‑style kunafa. Gift boxes, custom name chocolates, hampers and more.</p>
          <div className="hero-ctas">
            <a href="#shop" className="btn btn-gold" data-magnetic data-cursor="Shop"><span>Shop the Collection</span></a>
            <a href="#craft" className="btn btn-ghost" data-magnetic data-cursor="Create"><span>Craft Your Own</span></a>
          </div>
          <ul className="hero-tags"><li>100% Homemade</li><li>No Preservatives</li><li>Made Fresh to Order</li></ul>
        </div>
        <div className="hero-visual">
          <div className="hero-ring" /><div className="hero-ring r2" />
          <div className="hero-slab" dangerouslySetInnerHTML={{ __html: slab }} />
          <div className="floaters">
            {floaters.map((f, i) => (
              <div key={i} className="floater" data-depth={f.depth.toFixed(2)} style={{ left: `${f.left}%`, top: `${f.top}%`, width: f.size, height: f.size }}>
                <svg viewBox="-9 -9 18 18" dangerouslySetInnerHTML={{ __html: f.html }} />
              </div>
            ))}
          </div>
          <div className="hero-badge" data-cursor="Kunafa!">
            <svg viewBox="0 0 120 120"><defs><path id="circ" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" /></defs><text><textPath href="#circ">✦ DUBAI KUNAFA ✦ NOW AVAILABLE </textPath></text></svg>
            <span>NEW</span>
          </div>
        </div>
      </div>
      <a href="#story" className="scroll-hint" aria-label="Scroll down"><span>Scroll</span><i /></a>
    </section>
  );
}
