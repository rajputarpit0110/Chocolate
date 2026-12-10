import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { api, getToken, setToken } from './api.js';
import { CATEGORIES } from '../data/catalog.js';
import { productVisual } from '../lib/hooks.js';
import { fmt } from '../lib/utils.js';
import ProductForm from './ProductForm.jsx';
import Toggle from './Toggle.jsx';
import './admin.css';

const CAT_LABEL = Object.fromEntries(CATEGORIES);

export default function AdminApp() {
  const [authed, setAuthed] = useState(!!getToken());
  useEffect(() => {
    const out = () => setAuthed(false);
    addEventListener('cb:logout', out);
    return () => removeEventListener('cb:logout', out);
  }, []);
  return authed
    ? <Dashboard onLogout={() => { setToken(null); setAuthed(false); }} />
    : <Login onLogin={() => setAuthed(true)} />;
}

/* ---------------- login ---------------- */
function Login({ onLogin }) {
  const [pw, setPw] = useState('');
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const card = useRef(null);

  useGSAP(() => { gsap.from(card.current, { y: 40, opacity: 0, duration: 0.8, ease: 'power3.out' }); });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr('');
    try {
      const { token } = await api('/admin/login', { method: 'POST', body: { password: pw } });
      setToken(token); onLogin();
    } catch (ex) {
      setErr(ex.message);
      gsap.fromTo(card.current, { x: -10 }, { x: 0, duration: 0.5, ease: 'elastic.out(1, .3)' });
    } finally { setBusy(false); }
  };

  return (
    <div className="ad-login">
      <form className="ad-login-card" ref={card} onSubmit={submit}>
        <span className="ad-mark">CB</span>
        <h1>Admin Panel</h1>
        <p>Choko Berry · Manage your products</p>
        <label className="ad-label" htmlFor="pw">Password</label>
        <div className="ad-pw">
          <input id="pw" type={show ? 'text' : 'password'} value={pw} onChange={(e) => setPw(e.target.value)} autoFocus autoComplete="current-password" />
          <button type="button" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button>
        </div>
        {err && <p className="ad-error">{err}</p>}
        <button className="ad-btn ad-btn-gold ad-btn-wide" disabled={busy || !pw}>{busy ? 'Checking…' : 'Log in'}</button>
        <a href="/" className="ad-back">← Back to website</a>
      </form>
    </div>
  );
}

/* ---------------- dashboard ---------------- */
function Dashboard({ onLogout }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadErr, setLoadErr] = useState('');
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const [status, setStatus] = useState('all');
  const [editing, setEditing] = useState(null); // product | 'new' | null
  const [deleting, setDeleting] = useState(null);
  const [toast, setToast] = useState('');
  const listRef = useRef(null);
  const toastT = useRef();

  const notify = useCallback((m) => { setToast(m); clearTimeout(toastT.current); toastT.current = setTimeout(() => setToast(''), 2600); }, []);

  const load = useCallback(async () => {
    setLoading(true); setLoadErr('');
    try { setItems(await api('/admin/products')); } catch (e) { setLoadErr(e.message); } finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return items.filter((p) =>
      (cat === 'all' || p.cats.includes(cat)) &&
      (status === 'all' || (status === 'soldout' && p.inStock === false) || (status === 'hidden' && p.visible === false) || (status === 'live' && p.visible !== false && p.inStock !== false)) &&
      (!s || `${p.name} ${p.sub} ${p.tag} ${p.desc}`.toLowerCase().includes(s)));
  }, [items, q, cat, status]);

  useGSAP(() => {
    if (!loading) gsap.from('.ad-row', { y: 16, opacity: 0, stagger: 0.025, duration: 0.45, ease: 'power2.out', clearProps: 'all' });
  }, { scope: listRef, dependencies: [loading] });

  const stats = [
    ['Total products', items.length],
    ['Live on website', items.filter((p) => p.visible !== false && p.inStock !== false).length],
    ['Sold out', items.filter((p) => p.inStock === false).length],
    ['Hidden', items.filter((p) => p.visible === false).length]
  ];

  const quick = async (p, patch, msg) => {
    setItems((l) => l.map((x) => (x.id === p.id ? { ...x, ...patch } : x)));
    try { const u = await api(`/admin/products/${p.id}`, { method: 'PUT', body: patch }); setItems((l) => l.map((x) => (x.id === p.id ? u : x))); notify(msg); }
    catch (e) { setItems((l) => l.map((x) => (x.id === p.id ? p : x))); notify('⚠️ ' + e.message); }
  };

  const saved = (p, isNew) => {
    setItems((l) => (isNew ? [p, ...l] : l.map((x) => (x.id === p.id ? p : x))));
    setEditing(null);
    notify(isNew ? `“${p.name}” added ✨` : `“${p.name}” updated ✓`);
  };

  const confirmDelete = async () => {
    const p = deleting;
    try {
      await api(`/admin/products/${p.id}`, { method: 'DELETE' });
      setItems((l) => l.filter((x) => x.id !== p.id));
      notify(`“${p.name}” deleted`);
    } catch (e) { notify('⚠️ ' + e.message); }
    setDeleting(null);
  };

  return (
    <div className="ad">
      <header className="ad-top">
        <div className="ad-brand"><span className="ad-mark sm">CB</span><div><b>Choko Berry</b><small>Admin panel</small></div></div>
        <div className="ad-top-actions">
          <a className="ad-btn ad-btn-ghost" href="/" target="_blank" rel="noopener">View website ↗</a>
          <button className="ad-btn ad-btn-ghost" onClick={onLogout}>Log out</button>
        </div>
      </header>

      <main className="ad-main">
        <div className="ad-head">
          <div><h1>Products</h1><p>Add, edit, hide or delete the chocolates shown on your website.</p></div>
          <button className="ad-btn ad-btn-gold" onClick={() => setEditing('new')}>＋ Add product</button>
        </div>

        <div className="ad-stats">
          {stats.map(([l, v]) => <div className="ad-stat" key={l}><b>{v}</b><span>{l}</span></div>)}
        </div>

        <div className="ad-toolbar">
          <input className="ad-search" placeholder="Search products…" value={q} onChange={(e) => setQ(e.target.value)} />
          <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Category">
            <option value="all">All categories</option>
            {CATEGORIES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
            <option value="all">All status</option><option value="live">Live</option><option value="soldout">Sold out</option><option value="hidden">Hidden</option>
          </select>
        </div>

        <div className="ad-list" ref={listRef}>
          {loading && <p className="ad-empty">Loading products…</p>}
          {loadErr && <div className="ad-empty"><p>⚠️ {loadErr}</p><button className="ad-btn ad-btn-ghost" onClick={load}>Try again</button></div>}
          {!loading && !loadErr && !shown.length && <p className="ad-empty">No products match. <button className="ad-link" onClick={() => setEditing('new')}>Add one?</button></p>}
          {!loading && shown.map((p) => (
            <div className={`ad-row ${p.visible === false ? 'is-hidden' : ''}`} key={p.id}>
              <div className="ad-thumb" dangerouslySetInnerHTML={{ __html: productVisual(p, 'ad') }} />
              <div className="ad-info">
                <b>{p.name}</b>
                <small>{p.sub}</small>
                <div className="ad-tags">
                  {p.cats.map((c) => <span key={c}>{CAT_LABEL[c] || c}</span>)}
                  {p.tag && <span className="gold">{p.tag}</span>}
                </div>
              </div>
              <div className="ad-price">{fmt(p.price)}{p.mrp ? <s>{fmt(p.mrp)}</s> : null}</div>
              <div className="ad-toggles">
                <Toggle on={p.inStock !== false} label="In stock" onChange={(v) => quick(p, { inStock: v }, v ? `${p.name} is back in stock` : `${p.name} marked sold out`)} />
                <Toggle on={p.visible !== false} label="On website" onChange={(v) => quick(p, { visible: v }, v ? `${p.name} is now visible` : `${p.name} hidden from website`)} />
              </div>
              <div className="ad-actions">
                <button className="ad-btn ad-btn-ghost sm" onClick={() => setEditing(p)}>Edit</button>
                <button className="ad-btn ad-btn-danger sm" onClick={() => setDeleting(p)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </main>

      {editing && <ProductForm initial={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={saved} />}
      {deleting && <Confirm product={deleting} onCancel={() => setDeleting(null)} onConfirm={confirmDelete} />}
      <div className={`ad-toast ${toast ? 'show' : ''}`} role="status">{toast}</div>
    </div>
  );
}

function Confirm({ product, onCancel, onConfirm }) {
  const [busy, setBusy] = useState(false);
  const ref = useRef(null);
  useGSAP(() => { gsap.from(ref.current, { scale: 0.9, opacity: 0, duration: 0.35, ease: 'back.out(1.6)' }); });
  return (
    <div className="ad-modal" onClick={(e) => e.target === e.currentTarget && onCancel()}>
      <div className="ad-confirm" ref={ref}>
        <div className="ad-confirm-ico">🗑️</div>
        <h3>Delete “{product.name}”?</h3>
        <p>It will be removed from the website straight away. This can't be undone.<br />Tip: switch off <b>On website</b> instead if you only want to hide it for now.</p>
        <div className="ad-confirm-actions">
          <button className="ad-btn ad-btn-ghost" onClick={onCancel}>Cancel</button>
          <button className="ad-btn ad-btn-danger" disabled={busy} onClick={async () => { setBusy(true); await onConfirm(); }}>{busy ? 'Deleting…' : 'Yes, delete'}</button>
        </div>
      </div>
    </div>
  );
}
