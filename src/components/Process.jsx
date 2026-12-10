import { useMemo, useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { Art } from '../lib/art.js';

const MELT = `<svg viewBox="0 0 400 260"><defs><clipPath id="potClip"><path d="M92 112 h216 v84 a44 44 0 0 1 -44 44 h-128 a44 44 0 0 1 -44 -44Z"/></clipPath><linearGradient id="potG" x1="0" x2="1"><stop offset="0" stop-color="#5b5b5b"/><stop offset=".4" stop-color="#cfcfcf"/><stop offset="1" stop-color="#4a4a4a"/></linearGradient></defs>
  <g class="steam" stroke="#f3d79a" stroke-opacity=".5" fill="none" stroke-width="3" stroke-linecap="round"><path d="M160 92 q-12 -20 0 -40 q12 -20 0 -40"/><path d="M200 88 q-12 -20 0 -40 q12 -20 0 -40"/><path d="M240 92 q-12 -20 0 -40 q12 -20 0 -40"/></g>
  <path d="M60 140 q-24 0 -24 20 M340 140 q24 0 24 20" stroke="#888" stroke-width="10" fill="none" stroke-linecap="round"/>
  <path d="M86 108 h228 v90 a48 48 0 0 1 -48 48 h-132 a48 48 0 0 1 -48 -48Z" fill="url(#potG)"/>
  <g clip-path="url(#potClip)"><path class="wave" d="M-80 130 Q-50 116 -20 130 T40 130 T100 130 T160 130 T220 130 T280 130 T340 130 T400 130 T460 130 T520 130 V260 H-80Z" fill="#6a3c26"/><path class="wave" d="M-80 138 Q-50 128 -20 138 T40 138 T100 138 T160 138 T220 138 T280 138 T340 138 T400 138 T460 138 T520 138 V260 H-80Z" fill="#3b1f14" opacity=".7"/></g>
  <rect x="80" y="102" width="240" height="12" rx="6" fill="#d6ad60"/>
  <path class="spoon" d="M300 40 L230 150" stroke="#c9a46a" stroke-width="9" stroke-linecap="round"/></svg>`;

function mixArt() {
  const R = Art.rng('mix'), nuts = ['almond', 'pista', 'cashew', 'cran', 'kesar', 'rose', 'hazel'];
  const g = Array.from({ length: 18 }, (_, i) => `<g class="mn" transform="translate(${110 + R() * 180} ${20 + R() * 40})"><g transform="scale(2.4) rotate(${R() * 360})">${Art.TOP[nuts[i % nuts.length]](R)}</g></g>`).join('');
  return `<svg viewBox="0 0 400 260"><g>${g}</g><path d="M70 130 h260 a130 110 0 0 1 -260 0Z" fill="#e8dccb"/><path d="M70 130 h260" stroke="#fff" stroke-width="6" stroke-linecap="round"/><ellipse cx="200" cy="134" rx="124" ry="14" fill="#5a3220"/></svg>`;
}

const STEPS = [
  ['Melt', 'Premium couverture is melted slowly in a double boiler and tempered by hand until it\'s glossy and snaps cleanly.'],
  ['Mix', 'Freshly roasted badaam, pista, kaju, kesar strands, rose petals and crunchy kunafa are folded in by hand.'],
  ['Mould', 'Poured into bars, hearts, letters, lollipops and shapes, then left to set naturally.'],
  ['Wrap', 'Packed into gift‑ready boxes, sealed with a ribbon and a handwritten note, then sent to your door.']
];

export default function Process() {
  const root = useRef(null), track = useRef(null);
  const arts = useMemo(() => [
    MELT, mixArt(),
    Art.svg({ type: 'hearts', n: 6, colors: ['dark', 'ruby', 'milk', 'white', 'pink', 'dark'], tops: ['gold', 'rose'] }, 'mould'),
    Art.svg({ type: 'hamper', label: 'For You' }, 'wrap')
  ], []);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    // desktop: pinned horizontal scroll
    mm.add('(min-width: 901px)', () => {
      const dist = () => track.current.scrollWidth - innerWidth;
      const tw = gsap.to(track.current, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 } });
      gsap.utils.toArray('.panel').forEach((p) => {
        gsap.from(p.querySelector('.panel-art svg'), { scale: 0.6, rotation: -8, opacity: 0, ease: 'power2.out', scrollTrigger: { trigger: p, containerAnimation: tw, start: 'left 95%', end: 'left 55%', scrub: true } });
        gsap.from(p.querySelector('.panel-num'), { xPercent: 80, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: tw, start: 'left right', end: 'right left', scrub: true } });
      });
    });
    // mobile: native swipe + reveal
    mm.add('(max-width: 900px)', () => {
      gsap.from('.panel', { x: 80, opacity: 0, stagger: 0.15, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: track.current, start: 'top 85%' } });
    });
    // looping illustrations
    gsap.to('.wave', { x: 120, duration: 2.4, repeat: -1, ease: 'none' });
    gsap.fromTo('.steam path', { y: 10, opacity: 0 }, { y: -20, opacity: 1, duration: 1.8, stagger: 0.4, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    gsap.to('.spoon', { rotation: 18, svgOrigin: '300 40', duration: 1.2, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    gsap.fromTo('.mn', { y: -60, opacity: 0 }, { y: 70, opacity: 1, duration: 1.6, stagger: { each: 0.15, repeat: -1 }, ease: 'power1.in' });
    return () => mm.revert();
  }, { scope: root });

  return (
    <section className="process" id="process" ref={root}>
      <div className="process-head container">
        <p className="eyebrow"><span className="line" /> From pot to box</p>
        <h2 className="sec-title">How every bar is <em>born</em></h2>
      </div>
      <div className="h-wrap">
        <div className="h-track" ref={track}>
          {STEPS.map(([t, d], i) => (
            <article className="panel" key={t}>
              <div className="panel-art" dangerouslySetInnerHTML={{ __html: arts[i] }} />
              <span className="panel-num">0{i + 1}</span>
              <h3>{t}</h3>
              <p>{d}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
