/* Imperative one-shot effects (confetti, fly-to-cart, crumbs) */
import { gsap } from 'gsap';
import { rand, prefersReduced } from './utils.js';

export function confetti(n = 90) {
  if (prefersReduced()) return;
  const box = document.getElementById('confetti');
  if (!box) return;
  const cols = ['#d6ad60', '#f3d79a', '#6e3d24', '#3b1f14', '#e9a3b4', '#fff6e8'];
  for (let i = 0; i < n; i++) {
    const el = document.createElement('i');
    const w = rand(6, 12);
    el.style.cssText = `width:${w}px;height:${w * rand(0.4, 1.4)}px;background:${cols[i % cols.length]};left:50%;top:40%;border-radius:${Math.random() > 0.5 ? '50%' : '2px'}`;
    box.appendChild(el);
    gsap.timeline({ onComplete: () => el.remove() })
      .to(el, { x: rand(-innerWidth / 1.8, innerWidth / 1.8), y: rand(-innerHeight * 0.45, -innerHeight * 0.1), rotation: rand(-360, 360), duration: rand(0.5, 0.8), ease: 'power3.out' })
      .to(el, { y: `+=${innerHeight * rand(0.7, 1.1)}`, rotation: `+=${rand(-540, 540)}`, opacity: 0, duration: rand(1.4, 2.2), ease: 'power1.in' });
  }
}

export function flyToCart(srcEl) {
  if (!srcEl) return;
  const fab = document.getElementById('cartFab');
  const target = fab && getComputedStyle(fab).display !== 'none' ? fab : document.getElementById('cartBtn');
  if (!target) return;
  const r = srcEl.getBoundingClientRect(), t = target.getBoundingClientRect();
  const f = document.createElement('div');
  f.className = 'fly';
  f.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
  f.innerHTML = srcEl.outerHTML;
  if (srcEl.tagName === 'IMG') f.firstChild.style.cssText = 'width:100%;height:100%;object-fit:cover;border-radius:16px';
  document.body.appendChild(f);
  const dx = t.left + t.width / 2 - (r.left + r.width / 2), dy = t.top + t.height / 2 - (r.top + r.height / 2);
  gsap.to(f, { x: dx, duration: 0.9, ease: 'power1.inOut' });
  gsap.to(f, { y: dy, duration: 0.9, ease: 'back.in(1.6)' });
  gsap.to(f, { scale: 0.08, rotation: 30, duration: 0.9, ease: 'power2.in', onComplete: () => f.remove() });
}

export function crumbs(x, y) {
  for (let i = 0; i < 10; i++) {
    const c = document.createElement('i');
    c.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${rand(3, 7)}px;height:${rand(3, 7)}px;background:${['#3b1f14', '#5a3220', '#2a160d'][i % 3]};border-radius:2px;z-index:460;pointer-events:none`;
    document.body.appendChild(c);
    gsap.to(c, { x: rand(-60, 60), y: rand(20, 120), rotation: rand(-200, 200), opacity: 0, duration: rand(0.6, 1), ease: 'power2.in', onComplete: () => c.remove() });
  }
}
