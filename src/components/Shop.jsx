import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
import { useGSAP } from '@gsap/react';
import { useShop } from '../store/ShopContext.jsx';
import { productVisual } from '../lib/hooks.js';
import { fmt } from '../lib/utils.js';
import { flyToCart } from '../lib/fx.js';

const FILTERS = [['all', 'All'], ['boxes', 'Signature Boxes'], ['dryfruit', 'Dry Fruit Bars'], ['kunafa', 'Kunafa'], ['shapes', 'Shapes & Fun'], ['gifts', 'Gifts & Hampers']];

/** Other components can switch the shop filter with: window.dispatchEvent(new CustomEvent('cb:filter', { detail: 'gifts' })) */
export default function Shop() {
  const root = useRef(null), filtersRef = useRef(null), indRef = useRef(null);
  const { products } = useShop();
  const [filter, setFilter] = useState('all');
  const flipState = useRef(null), batch = useRef(null), revealDone = useRef(false);

  useGSAP(() => {
    gsap.from('.filters', { y: 30, opacity: 0, duration: 0.9, scrollTrigger: { trigger: '.filters', start: 'top 92%' } });
  }, { scope: root });

  // card reveal (re-created when the live catalogue arrives)
  useGSAP(() => {
    if (revealDone.current) return;
    gsap.set('.card', { opacity: 0, y: 70 });
    batch.current = ScrollTrigger.batch('.card', { start: 'top 92%', once: true, onEnter: (b) => gsap.to(b, { opacity: 1, y: 0, stagger: 0.09, duration: 0.9, ease: 'power3.out', overwrite: true }) });
    ScrollTrigger.refresh();
  }, { scope: root, dependencies: [products], revertOnUpdate: true });

  const choose = (f) => {
    if (f === filter) return;
    const cards = root.current.querySelectorAll('.card');
    if (!revealDone.current) { revealDone.current = true; batch.current?.forEach((t) => t.kill()); gsap.set(cards, { opacity: 1, y: 0 }); }
    flipState.current = Flip.getState(cards);
    setFilter(f);
  };

  useEffect(() => {
    const on = (e) => choose(e.detail);
    addEventListener('cb:filter', on);
    return () => removeEventListener('cb:filter', on);
  });

  // animate the layout change after React re-renders
  useLayoutEffect(() => {
    const btn = filtersRef.current.querySelector('.chip.active');
    const move = (instant) => gsap.to(indRef.current, { x: btn.offsetLeft - 6, width: btn.offsetWidth, duration: instant ? 0 : 0.55, ease: 'power3.out' });
    move(!flipState.current);
    const fl = filtersRef.current;
    fl.scrollTo({ left: btn.offsetLeft - fl.clientWidth / 2 + btn.offsetWidth / 2, behavior: 'smooth' });
    if (flipState.current) {
      Flip.from(flipState.current, {
        duration: 0.7, ease: 'power3.inOut', scale: true, absolute: true, stagger: 0.02,
        onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.55 }),
        onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.85, duration: 0.4 }),
        onComplete: () => ScrollTrigger.refresh()
      });
      flipState.current = null;
    }
    const onResize = () => move(true);
    addEventListener('resize', onResize);
    return () => removeEventListener('resize', onResize);
  }, [filter]);

  return (
    <section className="shop" id="shop" ref={root}>
      <div className="container">
        <div className="sec-head">
          <p className="eyebrow dark"><span className="line" /> The Collection</p>
          <h2 className="sec-title">Rich Flavours. <em>Pure Ingredients.</em></h2>
          <p className="sec-sub">Every piece is made fresh after you order. Tap <b>Add</b> to fill your box.</p>
        </div>
        <div className="filters" ref={filtersRef} role="tablist">
          {FILTERS.map(([k, l]) => (
            <button key={k} data-filter={k} role="tab" aria-selected={filter === k} className={`chip ${filter === k ? 'active' : ''}`} onClick={() => choose(k)}>{l}</button>
          ))}
          <span className="chip-indicator" ref={indRef} />
        </div>
        <div className="grid">
          {products.map((p) => <ProductCard key={p.id} p={p} hidden={filter !== 'all' && !p.cats.includes(filter)} />)}
        </div>
      </div>
    </section>
  );
}

function ProductCard({ p, hidden }) {
  const { addItem, toast } = useShop();
  const [added, setAdded] = useState(false);
  const artRef = useRef(null);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);

  const soldOut = p.inStock === false;
  const add = () => {
    if (soldOut) return;
    addItem({ key: p.id, id: p.id, name: p.name, sub: p.sub, price: p.price, qty: 1 });
    flyToCart(artRef.current?.querySelector('svg, img'));
    setAdded(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1300);
    toast(`${p.name} added to your box 🍫`);
    navigator.vibrate?.(20);
  };

  return (
    <article className={`card ${hidden ? 'hidden' : ''} ${soldOut ? 'soldout' : ''}`} data-flip-id={p.id}>
      <div className="card-art" ref={artRef}>
        <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: productVisual(p) }} />
        {soldOut ? <span className="badge sold">Sold out</span> : p.tag && <span className="badge">{p.tag}</span>}
      </div>
      <div className="card-body">
        <h3>{p.name}</h3>
        <p className="sub">{p.sub}</p>
        <p className="desc">{p.desc}</p>
        <div className="card-foot">
          <span className="price">{fmt(p.price)}{p.mrp > p.price && <s className="mrp">{fmt(p.mrp)}</s>}</span>
          <button className={`add ${added ? 'added' : ''}`} data-cursor={soldOut ? 'Soon' : 'Add'} onClick={add} disabled={soldOut}>
            {soldOut ? <span className="txt-sold">Sold out</span> : <><i>{added ? '✓' : '+'}</i><span className="txt">{added ? 'Added' : 'Add'}</span></>}
          </button>
        </div>
      </div>
    </article>
  );
}
