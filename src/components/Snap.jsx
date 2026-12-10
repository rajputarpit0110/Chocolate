import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { useShop } from '../store/ShopContext.jsx';
import { useShare } from '../lib/hooks.js';
import { rand } from '../lib/utils.js';
import { confetti, crumbs } from '../lib/fx.js';

const TOTAL = 12;

/** Mini-game: snap all 12 pieces to unlock the SNAP10 coupon. */
export default function Snap() {
  const { setCoupon, coupon, toast } = useShop();
  const share = useShare();
  const root = useRef(null), barRef = useRef(null), rewardRef = useRef(null);
  const [gone, setGone] = useState(() => new Set());
  const [round, setRound] = useState(0);
  const [won, setWon] = useState(false);
  const [alreadyUnlocked] = useState(() => coupon === 'SNAP10');

  useGSAP(() => {
    gsap.from('.snap-bar', { rotationX: 70, y: 100, opacity: 0, duration: 1.3, ease: 'power3.out', scrollTrigger: { trigger: root.current, start: 'top 70%' } });
    gsap.from('.piece', { scale: 0, stagger: { each: 0.04, from: 'center', grid: [3, 4] }, duration: 0.6, ease: 'back.out(2)', scrollTrigger: { trigger: root.current, start: 'top 65%' } });
  }, { scope: root });

  // new round: pop pieces back in
  useGSAP(() => {
    if (round) gsap.from('.piece', { scale: 0, opacity: 0, stagger: { each: 0.04, from: 'random' }, duration: 0.5, ease: 'back.out(2)' });
  }, { scope: root, dependencies: [round] });

  useGSAP(() => {
    if (won) gsap.to(rewardRef.current, { autoAlpha: 1, scale: 1, duration: 0.9, ease: 'back.out(1.6)' });
  }, { dependencies: [won] });

  const snap = (i, e) => {
    if (gone.has(i)) return;
    const next = new Set(gone).add(i);
    setGone(next);
    navigator.vibrate?.(25);
    crumbs(e.clientX, e.clientY);
    gsap.fromTo(barRef.current, { x: -3 }, { x: 0, duration: 0.3, ease: 'elastic.out(1, .3)' });
    gsap.to(e.currentTarget, { y: rand(350, 550), x: rand(-200, 200), rotation: rand(-400, 400), opacity: 0, duration: 1.1, ease: 'power2.in' });
    if (next.size === TOTAL) setTimeout(() => { setWon(true); setCoupon('SNAP10'); confetti(140); toast('🎉 You unlocked 10% OFF!'); }, 500);
  };
  const reset = () => {
    gsap.to(rewardRef.current, { autoAlpha: 0, scale: 0.6, duration: 0.4 });
    setWon(false); setGone(new Set()); setRound((r) => r + 1);
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText('SNAP10'); toast('Code copied: SNAP10 ✂️'); } catch { toast('Your code: SNAP10'); }
  };

  return (
    <section className="snap" id="snap" ref={root}>
      <div className="container snap-grid">
        <div className="snap-copy">
          <p className="eyebrow"><span className="line" /> A little game</p>
          <h2 className="sec-title">Snap the bar. <em>Win a treat.</em></h2>
          <p className="sec-sub">Break off every piece to unlock a secret discount code. Go on, it's very satisfying.</p>
          <div className="snap-meter"><div className="snap-meter-fill" style={{ width: `${(gone.size / TOTAL) * 100}%` }} /></div>
          <p className="snap-status">{gone.size} / {TOTAL} pieces snapped</p>
          {alreadyUnlocked && <p className="snap-status" style={{ color: '#f3d79a', marginTop: 6 }}>✓ SNAP10 already unlocked, play again for fun!</p>}
        </div>
        <div className="snap-stage">
          <div className="snap-bar" ref={barRef} key={round} data-cursor="Snap!">
            {Array.from({ length: TOTAL }, (_, i) => (
              <button key={i} className={`piece ${gone.has(i) ? 'gone' : ''}`} aria-label={`Snap piece ${i + 1}`} onClick={(e) => snap(i, e)} />
            ))}
          </div>
          <div className="snap-reward" ref={rewardRef}>
            <p className="sr-kicker">You unlocked</p>
            <p className="sr-big">10% OFF</p>
            <button className="sr-code" data-cursor="Copy" onClick={copy}>SNAP10</button>
            <p className="sr-note">Applied automatically at checkout ✨</p>
            <div className="sr-actions">
              <button className="btn btn-gold btn-sm" onClick={() => share('I just snapped a chocolate bar and won 10% off at Choko Berry 🍫😍 Try it here:')}><span>Share with friends</span></button>
              <button className="btn btn-ghost btn-sm" onClick={reset}><span>Play again</span></button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
