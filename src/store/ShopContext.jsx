import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { CONFIG } from '../config.js';
import { PRODUCTS as FALLBACK } from '../data/products.js';

const ShopCtx = createContext(null);
export const useShop = () => useContext(ShopCtx);

const load = (k, fallback) => {
  try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; }
};

export function ShopProvider({ children }) {
  const [cart, setCart] = useState(() => load('cb_cart', []));
  const [coupon, setCoupon] = useState(() => localStorage.getItem('cb_coupon') || '');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [modal, setModal] = useState(null); // 'checkout' | 'success' | null
  const [lastOrder, setLastOrder] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [bump, setBump] = useState(0);
  const [toastMsg, setToastMsg] = useState({ text: '', show: false });
  const toastTimer = useRef();
  const [products, setProducts] = useState(FALLBACK);

  // live catalogue from the API (falls back to the bundled list if the server is offline)
  useEffect(() => {
    let alive = true;
    fetch('/api/products')
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((list) => {
        if (!alive || !Array.isArray(list)) return;
        setProducts(list);
        const byId = Object.fromEntries(list.map((p) => [p.id, p]));
        // keep the cart in sync: drop removed / sold-out items, refresh prices
        setCart((c) => c
          .filter((x) => x.artHtml || (byId[x.id] && byId[x.id].inStock !== false))
          .map((x) => (x.artHtml ? x : { ...x, name: byId[x.id].name, sub: byId[x.id].sub, price: byId[x.id].price })));
      })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  useEffect(() => { localStorage.setItem('cb_cart', JSON.stringify(cart)); }, [cart]);
  useEffect(() => { coupon ? localStorage.setItem('cb_coupon', coupon) : localStorage.removeItem('cb_coupon'); }, [coupon]);
  useEffect(() => { document.body.classList.toggle('lock', drawerOpen || !!modal || menuOpen); }, [drawerOpen, modal, menuOpen]);

  const toast = useCallback((text) => {
    setToastMsg({ text, show: true });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg((t) => ({ ...t, show: false })), 2400);
  }, []);

  const addItem = useCallback((item) => {
    setCart((c) => {
      const ex = c.find((x) => x.key === item.key);
      return ex ? c.map((x) => (x.key === item.key ? { ...x, qty: x.qty + item.qty } : x)) : [...c, item];
    });
    setBump((b) => b + 1);
  }, []);
  const changeQty = useCallback((key, d) => setCart((c) => c.map((x) => (x.key === key ? { ...x, qty: x.qty + d } : x)).filter((x) => x.qty > 0)), []);
  const removeItem = useCallback((key) => setCart((c) => c.filter((x) => x.key !== key)), []);
  const clearCart = useCallback(() => setCart([]), []);

  const count = cart.reduce((a, c) => a + c.qty, 0);
  const subtotal = cart.reduce((a, c) => a + c.qty * c.price, 0);
  const discountPct = (coupon && CONFIG.coupons[coupon]) || 0;
  const discount = Math.round((subtotal * discountPct) / 100);

  const closeAll = useCallback(() => { setDrawerOpen(false); setModal(null); }, []);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') { closeAll(); setMenuOpen(false); } };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [closeAll]);

  const value = useMemo(() => ({
    products, cart, addItem, changeQty, removeItem, clearCart, count, subtotal, discount, discountPct,
    coupon, setCoupon, drawerOpen, setDrawerOpen, modal, setModal, closeAll, lastOrder, setLastOrder,
    menuOpen, setMenuOpen, bump, toast, toastMsg
  }), [products, cart, addItem, changeQty, removeItem, clearCart, count, subtotal, discount, discountPct, coupon, drawerOpen, modal, closeAll, lastOrder, menuOpen, bump, toast, toastMsg]);

  return <ShopCtx.Provider value={value}>{children}</ShopCtx.Provider>;
}
