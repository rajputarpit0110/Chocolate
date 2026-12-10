import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { CONFIG } from '../config.js';
import { contactLinks } from '../lib/utils.js';
import { useShare } from '../lib/hooks.js';
import { Brand } from './Icons.jsx';
import Drip from './Drip.jsx';

export default function Footer() {
  const root = useRef(null);
  const share = useShare();
  useGSAP(() => {
    gsap.from('.foot-big', { yPercent: 60, opacity: 0, duration: 1.2, ease: 'power4.out', scrollTrigger: { trigger: root.current, start: 'top 70%' } });
    gsap.from('.foot-grid > div', { y: 40, opacity: 0, stagger: 0.1, duration: 0.8, scrollTrigger: { trigger: '.foot-grid', start: 'top 90%' } });
  }, { scope: root });

  return (
    <footer className="footer" id="contact" ref={root}>
      <Drip color="#f6eee2" seed={3} />
      <div className="container">
        <div className="foot-cta">
          <h2 className="foot-big">Got a craving?</h2>
          <a href="#shop" className="btn btn-gold" data-magnetic><span>Order Now</span></a>
        </div>
        <div className="foot-grid">
          <div>
            <a href="#top" className="brand"><Brand /></a>
            <p className="foot-note">Handcrafted chocolates, made fresh to order in small batches with love.</p>
          </div>
          <div>
            <h5>Explore</h5>
            <a href="#shop">Shop</a><a href="#craft">Craft your own</a><a href="#gifts">Gifts &amp; hampers</a><a href="#bulk">Bulk orders</a>
          </div>
          <div>
            <h5>Contact</h5>
            <a href={contactLinks.wa} target="_blank" rel="noopener">WhatsApp: {CONFIG.phoneDisplay}</a>
            <a href={contactLinks.mail}>{CONFIG.email}</a>
            <a href={contactLinks.insta} target="_blank" rel="noopener">@{CONFIG.instagram}</a>
            <span>{CONFIG.city}</span>
          </div>
          <div>
            <h5>Share the love</h5>
            <p className="foot-note">Know a chocolate lover? Send them this site.</p>
            <button className="btn btn-ghost btn-sm" onClick={() => share('Look at these handmade chocolates 😍🍫')}><span>Share website</span></button>
          </div>
        </div>
        <p className="copy">© {new Date().getFullYear()} {CONFIG.brand} Homemade Chocolates · Made with ❤ &amp; cocoa</p>
      </div>
    </footer>
  );
}
