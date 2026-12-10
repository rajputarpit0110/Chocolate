import { useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { Art } from '../lib/art.js';
import { useShop } from '../store/ShopContext.jsx';
import { fmt } from '../lib/utils.js';
import { flyToCart, confetti } from '../lib/fx.js';
import Drip from './Drip.jsx';

const BASES = [['dark', 'Dark'], ['milk', 'Milk'], ['white', 'White'], ['pink', 'Strawberry'], ['ruby', 'Ruby'], ['caramel', 'Caramel'], ['mango', 'Mango'], ['pista', 'Pistachio']];
const SHAPES = [['bar', 'Bar', 120, '▬'], ['heart', 'Heart', 150, '♥'], ['round', 'Round', 130, '●'], ['square', 'Square', 120, '■'], ['star', 'Star', 160, '★']];
const TOPS = [['almond', 'Badaam', 20], ['pista', 'Pista', 25], ['cashew', 'Kaju', 20], ['hazel', 'Hazelnut', 30], ['cran', 'Cranberry', 20], ['rose', 'Rose', 20], ['kesar', 'Kesar', 30], ['kunafa', 'Kunafa', 60], ['gold', 'Gold flakes', 40], ['cookie', 'Biscoff', 30], ['oreo', 'Cookies', 25], ['sprinkle', 'Sprinkles', 15], ['chip', 'Choco chips', 15], ['coconut', 'Coconut', 15]];
const TOP_ICONS = Object.fromEntries(TOPS.map(([k]) => [k, Art.toppingIcon(k)]));
const MAX_TOPS = 5;

export default function Craft() {
  const { addItem, toast } = useShop();
  const [st, setSt] = useState({ base: 'dark', shape: 'heart', tops: ['almond', 'pista'], text: '' });
  const [qty, setQty] = useState(1);
  const anim = useRef(null);
  const stageRef = useRef(null), root = useRef(null);

  const svg = useMemo(() => Art.custom(st), [st]);
  const unit = SHAPES.find((s) => s[0] === st.shape)[2] + st.tops.reduce((a, t) => a + TOPS.find((x) => x[0] === t)[2], 0) + (st.text ? 30 : 0);

  const update = (patch, a) => { anim.current = a; setSt((s) => ({ ...s, ...patch })); };

  // section entrance
  useGSAP(() => {
    gsap.from('.craft-stage', { scale: 0.8, opacity: 0, rotation: -6, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.craft-grid', start: 'top 80%' } });
    gsap.from('.ctrl', { x: 50, opacity: 0, stagger: 0.1, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '.craft-controls', start: 'top 85%' } });
  }, { scope: root });

  // animate the preview after every change
  useGSAP(() => {
    const a = anim.current; anim.current = null;
    if (!a) return;
    gsap.fromTo('.stage-price strong', { scale: 1.25, color: '#fff' }, { scale: 1, color: '#f3d79a', duration: 0.5 });
    if (a.type === 'shape') gsap.from('.cs-shape', { scale: 0.5, rotation: -14, opacity: 0, transformOrigin: '50% 50%', duration: 0.8, ease: 'back.out(1.8)' });
    if (a.type === 'base') gsap.from('.cs-shape', { scale: 0.92, transformOrigin: '50% 50%', duration: 0.6, ease: 'elastic.out(1, .4)' });
    if (a.type === 'top') gsap.from(`.custom-svg .t-${a.top}`, { y: -280, opacity: 0, duration: 0.9, stagger: 0.025, ease: 'bounce.out' });
    if (a.type === 'all') {
      gsap.from('.cs-shape', { scale: 0, rotation: 180, transformOrigin: '50% 50%', duration: 0.9, ease: 'back.out(1.4)' });
      gsap.from('.custom-svg .tp', { y: -260, opacity: 0, duration: 0.8, stagger: 0.006, delay: 0.3, ease: 'bounce.out' });
    }
  }, { scope: stageRef, dependencies: [svg, qty] });

  const toggleTop = (t) => {
    if (st.tops.includes(t)) update({ tops: st.tops.filter((x) => x !== t) }, null);
    else if (st.tops.length >= MAX_TOPS) toast('Max 5 toppings. Keep it classy ✨');
    else update({ tops: [...st.tops, t] }, { type: 'top', top: t });
  };
  const surprise = () => update({
    base: BASES[(Math.random() * BASES.length) | 0][0],
    shape: SHAPES[(Math.random() * SHAPES.length) | 0][0],
    tops: [...TOPS].sort(() => Math.random() - 0.5).slice(0, 1 + ((Math.random() * 3) | 0)).map((t) => t[0])
  }, { type: 'all' });
  const addToBox = () => {
    const sn = SHAPES.find((s) => s[0] === st.shape)[1], bn = BASES.find((b) => b[0] === st.base)[1];
    const tn = st.tops.map((t) => TOPS.find((x) => x[0] === t)[1]).join(', ');
    addItem({
      key: 'custom-' + JSON.stringify([st.base, st.shape, st.tops, st.text]),
      name: `Custom ${bn} ${sn}`, sub: [tn, st.text ? `"${st.text}"` : ''].filter(Boolean).join(' · '),
      price: unit, qty, artHtml: svg
    });
    flyToCart(stageRef.current.querySelector('.craft-preview svg'));
    toast('Your creation is in the box! 🎨🍫');
    confetti(50);
  };

  return (
    <section className="craft" id="craft" ref={root}>
      <Drip color="#f6eee2" seed={1} />
      <div className="container">
        <div className="sec-head light">
          <p className="eyebrow"><span className="line" /> Customised Chocolates</p>
          <h2 className="sec-title">Craft <em>your own</em> chocolate</h2>
          <p className="sec-sub">Pick a base, a shape and your toppings, then add a name or message. Watch it come together live.</p>
        </div>
        <div className="craft-grid">
          <div className="craft-stage" ref={stageRef}>
            <div className="stage-plate" />
            <div className="craft-preview" dangerouslySetInnerHTML={{ __html: svg }} />
            <div className="stage-price"><small>Your creation</small><strong>{fmt(unit * qty)}</strong></div>
            <button className="stage-random" data-cursor="Surprise" onClick={surprise}>🎲 Surprise me</button>
          </div>
          <div className="craft-controls">
            <div className="ctrl">
              <h4><span>01</span> Choose your base</h4>
              <div className="swatches">
                {BASES.map(([k, n]) => (
                  <button key={k} className={`swatch ${k === st.base ? 'active' : ''}`} onClick={() => update({ base: k }, { type: 'base' })}>
                    <i style={{ background: `radial-gradient(circle at 35% 30%, ${Art.C[k][0]}, ${Art.C[k][1]} 55%, ${Art.C[k][2]})` }} />{n}
                  </button>
                ))}
              </div>
            </div>
            <div className="ctrl">
              <h4><span>02</span> Pick a shape</h4>
              <div className="opts">
                {SHAPES.map(([k, n, , ic]) => (
                  <button key={k} data-shape={k} className={`opt ${k === st.shape ? 'active' : ''}`} onClick={() => update({ shape: k }, { type: 'shape' })}><span>{ic}</span>{n}</button>
                ))}
              </div>
            </div>
            <div className="ctrl">
              <h4><span>03</span> Add toppings <small>(tap to add or remove)</small></h4>
              <div className="opts tops">
                {TOPS.map(([k, n, p]) => (
                  <button key={k} data-top={k} className={`opt ${st.tops.includes(k) ? 'active' : ''}`} onClick={() => toggleTop(k)}>
                    <span style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: TOP_ICONS[k] }} />{n} <small style={{ opacity: 0.6 }}>+₹{p}</small>
                  </button>
                ))}
              </div>
            </div>
            <div className="ctrl">
              <h4><span>04</span> Write a name or message <small>(+₹30)</small></h4>
              <input id="craftText" type="text" maxLength={12} placeholder="e.g. Riya ❤" autoComplete="off" value={st.text} onChange={(e) => update({ text: e.target.value }, { type: 'text' })} />
            </div>
            <div className="ctrl ctrl-row">
              <div className="qty">
                <button aria-label="Decrease" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
                <span>{qty}</span>
                <button aria-label="Increase" onClick={() => setQty((q) => Math.min(50, q + 1))}>+</button>
              </div>
              <button id="craftAdd" className="btn btn-gold btn-wide" data-magnetic onClick={addToBox}><span>Add to Box</span></button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
