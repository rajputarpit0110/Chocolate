import { useCallback, useEffect, useRef } from 'react';
import { useShop } from '../store/ShopContext.jsx';
import { CONFIG } from '../config.js';
import { Art } from './art.js';

/** Re-triggers the CSS "bump" animation on an element whenever `signal` changes. */
export function useBumpRef(signal) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!signal || !el) return;
    el.classList.remove('bump');
    void el.offsetWidth;
    el.classList.add('bump');
  }, [signal]);
  return ref;
}

/** Native share sheet, falling back to copying the link. */
export function useShare() {
  const { toast } = useShop();
  return useCallback(async (text) => {
    const data = { title: `${CONFIG.brand} — Homemade Chocolates`, text, url: location.href };
    try {
      if (navigator.share) { await navigator.share(data); return; }
      await navigator.clipboard.writeText(`${text} ${location.href}`);
      toast('Link copied. Paste it to your friends! 💌');
    } catch { /* cancelled */ }
  }, [toast]);
}

/* Cache generated SVG markup so re-renders don't regenerate art. */
const artCache = new Map();
export function artFor(key, spec) {
  const k = key + JSON.stringify(spec);
  if (!artCache.has(k)) artCache.set(k, Art.svg(spec, key));
  return artCache.get(k);
}

/** Product visual: uploaded photo if present, otherwise the drawn SVG. Returns an HTML string. */
export function productVisual(p, keySuffix = '') {
  if (p.image) return `<img src="${Art.escapeXml(p.image)}" alt="" loading="lazy" />`;
  return artFor(p.id + keySuffix, p.art);
}
