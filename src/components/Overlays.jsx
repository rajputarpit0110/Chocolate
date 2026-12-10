import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { CONFIG } from '../config.js';
import { useShop } from '../store/ShopContext.jsx';
import { productVisual, useBumpRef } from '../lib/hooks.js';
import { contactLinks, fmt, mailLink, phoneOk, waLink } from '../lib/utils.js';
import { confetti } from '../lib/fx.js';
import { BagIcon, WhatsAppIcon } from './Icons.jsx';
import Field from './Field.jsx';


/* ---------- floating buttons ---------- */
export function FloatingButtons() {
  const { count, bump, setDrawerOpen } = useShop();
  const ref = useBumpRef(bump);
  return (
    <>
      <a className="wa-float" href={contactLinks.wa} target="_blank" rel="noopener" aria-label="Chat on WhatsApp"><WhatsAppIcon /></a>
      <button className="cart-fab" id="cartFab" ref={ref} aria-label="Open cart" onClick={() => setDrawerOpen(true)}>
        <BagIcon sw={1.8} /><span className="cart-count" id="cartCountFab">{count}</span>
      </button>
    </>
  );
}

/* ---------- toast ---------- */
export function Toast() {
  const { toastMsg } = useShop();
  return <div className={`toast ${toastMsg.show ? 'show' : ''}`} role="status">{toastMsg.text}</div>;
}

/* ---------- cart drawer ---------- */
export function CartDrawer() {
  const { products, cart, drawerOpen, setDrawerOpen, changeQty, removeItem, subtotal, setModal, closeAll } = useShop();
  const byId = Object.fromEntries(products.map((p) => [p.id, p]));
  const itemArt = (c) => c.artHtml || (byId[c.id] ? productVisual(byId[c.id], 'm') : '');
  const listRef = useRef(null);
  const left = Math.max(0, CONFIG.freeDeliveryAbove - subtotal);

  useGSAP(() => {
    if (drawerOpen) gsap.from('.ditem', { x: 40, opacity: 0, stagger: 0.06, duration: 0.5, delay: 0.2, ease: 'power3.out' });
  }, { scope: listRef, dependencies: [drawerOpen] });

  const remove = (key, e) => {
    const row = e.currentTarget.closest('.ditem');
    gsap.to(row, { x: 80, opacity: 0, duration: 0.35, onComplete: () => removeItem(key) });
  };

  return (
    <>
      <div className={`overlay ${drawerOpen ? 'show' : ''}`} onClick={closeAll} />
      <aside className={`drawer ${drawerOpen ? 'open' : ''}`} aria-label="Your cart">
        <div className="drawer-head">
          <h3>Your Box</h3>
          <button className="x" aria-label="Close cart" onClick={() => setDrawerOpen(false)}>✕</button>
        </div>
        <div className="free-bar">
          <p>{left > 0 ? `Add ${fmt(left)} more for FREE delivery 🚚` : 'Yay! You get FREE delivery 🎉'}</p>
          <div><i style={{ width: `${Math.min(100, (subtotal / CONFIG.freeDeliveryAbove) * 100)}%` }} /></div>
        </div>
        <div className="drawer-items" ref={listRef}>
          {!cart.length ? (
            <div className="empty">
              <div className="big">🍫</div><p>Your box is empty</p>
              <a href="#shop" className="btn btn-dark btn-sm" onClick={closeAll}><span>Start shopping</span></a>
            </div>
          ) : cart.map((c) => (
            <div className="ditem" key={c.key}>
              <div className="ditem-art" dangerouslySetInnerHTML={{ __html: itemArt(c) }} />
              <div>
                <h5>{c.name}</h5>
                <small>{c.sub}</small>
                <div className="mini-qty">
                  <button aria-label="Less" onClick={() => changeQty(c.key, -1)}>−</button>
                  <span>{c.qty}</span>
                  <button aria-label="More" onClick={() => changeQty(c.key, 1)}>+</button>
                </div>
              </div>
              <div><div className="ditem-price">{fmt(c.qty * c.price)}</div><button className="rm" onClick={(e) => remove(c.key, e)}>Remove</button></div>
            </div>
          ))}
        </div>
        <div className="drawer-foot">
          <div className="row"><span>Subtotal</span><strong>{fmt(subtotal)}</strong></div>
          <p className="tiny">Delivery charges are confirmed on WhatsApp based on your location.</p>
          <button id="checkoutBtn" className="btn btn-gold btn-wide" disabled={!cart.length} style={{ opacity: cart.length ? 1 : 0.5 }}
            onClick={() => { setDrawerOpen(false); setModal('checkout'); }}><span>Checkout</span></button>
        </div>
      </aside>
    </>
  );
}

/* ---------- modal shell ---------- */
function Modal({ open, onClose, className = '', children }) {
  const card = useRef(null);
  useGSAP(() => {
    if (open) gsap.fromTo(card.current, { y: 80, opacity: 0, scale: 0.96 }, { y: 0, opacity: 1, scale: 1, duration: 0.6, ease: 'power3.out' });
  }, { dependencies: [open] });
  return (
    <div className={`modal ${open ? 'show' : ''}`} aria-hidden={!open} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal-card ${className}`} ref={card}>
        <button className="x" aria-label="Close" onClick={onClose}>✕</button>
        {children}
      </div>
    </div>
  );
}

/* ---------- checkout ---------- */
const inDays = (d) => new Date(Date.now() + d * 864e5).toISOString().slice(0, 10);

export function CheckoutModal() {
  const { cart, modal, setModal, subtotal, discount, discountPct, coupon, setCoupon, clearCart, setLastOrder, toast } = useShop();
  const open = modal === 'checkout';
  const [f, setF] = useState({ cName: '', cPhone: '', cAddr: '', cDate: inDays(2), cPay: 'Cash on Delivery', cNote: '' });
  const [code, setCode] = useState(coupon);
  const [err, setErr] = useState({});
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  useEffect(() => { if (open) setCode(coupon); }, [open, coupon]);

  const apply = () => {
    const c = code.trim().toUpperCase();
    if (CONFIG.coupons[c]) { setCoupon(c); toast(`Coupon ${c} applied: ${CONFIG.coupons[c]}% off 🎉`); }
    else { setCoupon(''); toast('Hmm, that code doesn\'t work. Try snapping the bar! 😉'); }
  };

  const submit = (e) => {
    e.preventDefault();
    const errors = { cName: f.cName.trim().length < 2, cPhone: !phoneOk(f.cPhone), cAddr: f.cAddr.trim().length < 9 };
    setErr(errors);
    if (Object.values(errors).some(Boolean)) { toast('Please fill in the highlighted fields'); return; }
    const id = 'CB' + String(Date.now()).slice(-6);
    const lines = cart.map((c, i) => `${i + 1}. ${c.name}${c.sub ? ` (${c.sub})` : ''} × ${c.qty} = ${fmt(c.qty * c.price)}`).join('\n');
    const msg = `🍫 *New Order: ${CONFIG.brand}*\nOrder ID: ${id}\n\n${lines}\n\nSubtotal: ${fmt(subtotal)}${discount ? `\nCoupon ${coupon}: −${fmt(discount)}` : ''}\n*Total: ${fmt(subtotal - discount)}*\n\n👤 ${f.cName.trim()}\n📞 ${f.cPhone.trim()}\n📍 ${f.cAddr.trim()}\n📅 Delivery: ${f.cDate || 'ASAP'}\n💳 ${f.cPay}${f.cNote.trim() ? `\n📝 Note: ${f.cNote.trim()}` : ''}`;
    const wa = waLink(msg);
    window.open(wa, '_blank');
    setLastOrder({ id, wa, mail: mailLink(`New order ${id}`, msg.replace(/\*/g, '')) });
    clearCart();
    setModal('success');
    confetti(120);
  };

  return (
    <Modal open={open} onClose={() => setModal(null)}>
      <h3>Almost there 🍫</h3>
      <p className="form-note">Fill in your details. Your order goes straight to us on WhatsApp so we can confirm it.</p>
      <form id="checkoutForm" noValidate onSubmit={submit}>
        <Field id="cName" label="Full name" value={f.cName} onChange={set('cName')} error={err.cName} />
        <Field id="cPhone" label="Phone / WhatsApp" type="tel" value={f.cPhone} onChange={set('cPhone')} error={err.cPhone} />
        <Field id="cAddr" label="Delivery address with pincode" as="textarea" rows={2} value={f.cAddr} onChange={set('cAddr')} error={err.cAddr} />
        <div className="field-row">
          <Field id="cDate" label="Delivery date" type="date" fixed min={inDays(0)} value={f.cDate} onChange={set('cDate')} />
          <Field id="cPay" label="Payment" as="select" fixed value={f.cPay} onChange={set('cPay')}>
            <option>Cash on Delivery</option><option>UPI / GPay / PhonePe</option>
          </Field>
        </div>
        <Field id="cNote" label="Gift note / instructions (optional)" value={f.cNote} onChange={set('cNote')} />
        <div className="coupon">
          <input placeholder="Coupon code" value={code} onChange={(e) => setCode(e.target.value)} />
          <button type="button" onClick={apply}>Apply</button>
        </div>
        <div className="summary">
          {cart.map((c) => <div className="row" key={c.key}><span>{c.name} × {c.qty}</span><span>{fmt(c.qty * c.price)}</span></div>)}
          {discount > 0 && <div className="row disc"><span>Coupon {coupon} (−{discountPct}%)</span><span>−{fmt(discount)}</span></div>}
          <div className="row total"><span>Total</span><span>{fmt(subtotal - discount)}</span></div>
          <div className="row" style={{ opacity: 0.6, fontSize: '.78rem' }}><span>{subtotal >= CONFIG.freeDeliveryAbove ? 'Free delivery ✓' : 'Delivery: confirmed on WhatsApp'}</span></div>
        </div>
        <button type="submit" className="btn btn-gold btn-wide"><span>Place Order on WhatsApp</span></button>
      </form>
    </Modal>
  );
}

export function SuccessModal() {
  const { modal, setModal, lastOrder } = useShop();
  return (
    <Modal open={modal === 'success'} onClose={() => setModal(null)} className="success">
      <div className="success-icon">🎉</div>
      <h3>Order placed!</h3>
      <p>Your order <b>{lastOrder?.id}</b> is ready to send. If WhatsApp didn't open, use one of the buttons below.</p>
      <div className="form-actions">
        <a className="btn btn-gold" href={lastOrder?.wa} target="_blank" rel="noopener"><span>Send on WhatsApp</span></a>
        <a className="btn btn-outline-dark" href={lastOrder?.mail}><span>Send by Email</span></a>
      </div>
    </Modal>
  );
}

