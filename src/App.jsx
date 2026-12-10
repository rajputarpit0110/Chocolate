import { useEffect, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Preloader from './components/Preloader.jsx';
import Cursor from './components/Cursor.jsx';
import Nav from './components/Nav.jsx';
import Hero from './components/Hero.jsx';
import Marquee from './components/Marquee.jsx';
import Story from './components/Story.jsx';
import Shop from './components/Shop.jsx';
import Craft from './components/Craft.jsx';
import Process from './components/Process.jsx';
import Snap from './components/Snap.jsx';
import Gifts from './components/Gifts.jsx';
import Reviews from './components/Reviews.jsx';
import Bulk from './components/Bulk.jsx';
import Faq from './components/Faq.jsx';
import Footer from './components/Footer.jsx';
import { CartDrawer, CheckoutModal, FloatingButtons, SuccessModal, Toast } from './components/Overlays.jsx';

export default function App() {
  const [ready, setReady] = useState(false);

  // shared reveal animations for section headings
  useGSAP(() => {
    gsap.utils.toArray('.sec-title').forEach((t) =>
      gsap.from(t, { y: 60, opacity: 0, duration: 1.1, ease: 'power4.out', scrollTrigger: { trigger: t, start: 'top 88%' } }));
    gsap.utils.toArray('.sec-head .eyebrow, .sec-sub').forEach((t) =>
      gsap.from(t, { y: 24, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: t, start: 'top 92%' } }));
  });

  useEffect(() => {
    if (!ready) return;
    document.body.classList.remove('is-loading');
    ScrollTrigger.refresh();
  }, [ready]);

  useEffect(() => { document.fonts?.ready.then(() => ScrollTrigger.refresh()); }, []);

  return (
    <>
      <Preloader onDone={() => setReady(true)} />
      <Cursor />
      <Nav />
      <main id="top">
        <Hero ready={ready} />
        <Marquee />
        <Story />
        <Shop />
        <Craft />
        <Process />
        <Snap />
        <Gifts />
        <Reviews />
        <Bulk />
        <Faq />
      </main>
      <Footer />
      <FloatingButtons />
      <CartDrawer />
      <CheckoutModal />
      <SuccessModal />
      <Toast />
      <div className="confetti" id="confetti" aria-hidden="true" />
    </>
  );
}
