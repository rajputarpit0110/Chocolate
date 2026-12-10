import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { useShop } from '../store/ShopContext.jsx';
import { useBumpRef } from '../lib/hooks.js';
import { contactLinks } from '../lib/utils.js';
import { BagIcon, Brand } from './Icons.jsx';

export const NAV_LINKS = [
  ['#shop', 'Shop'], ['#craft', 'Craft Your Own'], ['#gifts', 'Gifts'],
  ['#snap', 'Snap & Win'], ['#bulk', 'Bulk Orders'], ['#contact', 'Contact']
];

export default function Nav() {
  const { count, bump, setDrawerOpen, menuOpen, setMenuOpen } = useShop();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const cartRef = useBumpRef(bump);

  useEffect(() => {
    let last = 0;
    const on = () => { const y = scrollY; setScrolled(y > 40); setHidden(y > last && y > 400); last = y; };
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);

  return (
    <>
      <header className={`nav ${scrolled ? 'scrolled' : ''} ${hidden && !menuOpen ? 'hide' : ''}`}>
        <a href="#top" className="brand" data-magnetic><Brand /></a>
        <nav className="nav-links" aria-label="Primary">
          {NAV_LINKS.map(([h, l]) => <a key={h} href={h}>{l}</a>)}
        </nav>
        <div className="nav-actions">
          <button className="cart-btn" id="cartBtn" ref={cartRef} aria-label="Open cart" data-magnetic onClick={() => setDrawerOpen(true)}>
            <BagIcon /><span className="cart-count">{count}</span>
          </button>
          <button className={`burger ${menuOpen ? 'open' : ''}`} aria-label="Menu" onClick={() => setMenuOpen(!menuOpen)}><span /><span /></button>
        </div>
      </header>
      <MobileMenu />
    </>
  );
}

function MobileMenu() {
  const { menuOpen, setMenuOpen } = useShop();
  const ref = useRef(null);
  const first = useRef(true);

  useGSAP(() => {
    if (first.current) { first.current = false; return; }
    const el = ref.current;
    if (menuOpen) {
      gsap.set(el, { visibility: 'visible' });
      gsap.to(el, { clipPath: 'circle(150% at calc(100% - 44px) 38px)', duration: 0.8, ease: 'power3.inOut' });
      gsap.fromTo(el.querySelectorAll('nav a'), { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.06, delay: 0.25, duration: 0.6, ease: 'power3.out' });
    } else {
      gsap.to(el, { clipPath: 'circle(0% at calc(100% - 44px) 38px)', duration: 0.6, ease: 'power3.inOut', onComplete: () => gsap.set(el, { visibility: 'hidden' }) });
    }
  }, { dependencies: [menuOpen] });

  const close = () => setMenuOpen(false);
  return (
    <div className="mmenu" ref={ref} aria-hidden={!menuOpen}>
      <nav>{[...NAV_LINKS.slice(0, 2), ['#gifts', 'Gifts & Hampers'], ...NAV_LINKS.slice(3)].map(([h, l]) => <a key={h} href={h} onClick={close}>{l}</a>)}</nav>
      <div className="mmenu-foot">
        <a href={contactLinks.wa} target="_blank" rel="noopener">WhatsApp</a>
        <a href={contactLinks.call}>Call</a>
        <a href={contactLinks.insta} target="_blank" rel="noopener">Instagram</a>
      </div>
    </div>
  );
}
