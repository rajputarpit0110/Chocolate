import { useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { api, resizeImage } from './api.js';
import { ART_TYPES, BALL_STYLES, CATEGORIES, COLORS, TOPPINGS } from '../data/catalog.js';
import { Art } from '../lib/art.js';
import { productVisual } from '../lib/hooks.js';
import { fmt } from '../lib/utils.js';
import Toggle from './Toggle.jsx';

const TAGS = ['Bestseller', 'New', 'Trending', 'Premium', 'Festive', 'Custom', 'Gift', 'Limited', 'Must try', 'Bulk'];
const MAX_TOPS = 6;

/* Which design controls each art type uses */
const USES = {
  bars:    { colors: true, n: [1, 12, 7], rows: true, tops: true, kunafa: true },
  slab:    { color: true, tops: true },
  hearts:  { colors: true, n: [1, 12, 9], tops: true },
  balls:   { colors: true, n: [1, 10, 8], tops: true, style: true },
  lolli:   { colors: true, n: [2, 8, 6], tops: true },
  letters: { colors: true, text: true, tops: true },
  hamper:  { label: true },
  bouquet: {}, jar: {}, photo: {}
};

const unique = (a) => [...new Set(a)];

/** Turns a stored art spec into editable design fields. */
function designFromArt(a = {}) {
  const colors = unique(a.colors || (a.color ? [a.color] : ['dark']));
  return {
    type: a.type || 'slab',
    colors,
    color: a.color || colors[0] || 'dark',
    n: a.n ?? a.colors?.length ?? 7,
    rows: a.rows || 1,
    tops: a.tops || [],
    style: a.style || 'truffle',
    kunafa: a.cut != null,
    text: a.text || 'LOVE',
    label: a.label || 'With Love'
  };
}

/** Builds an art spec for the renderer from the design fields. */
function artFromDesign(d) {
  const u = USES[d.type];
  const art = { type: d.type };
  const n = u.n ? Math.min(u.n[1], Math.max(u.n[0], d.n || u.n[2])) : 0;
  const cycle = (len) => Array.from({ length: len }, (_, i) => d.colors[i % d.colors.length] || 'dark');
  if (u.tops && d.tops.length) art.tops = d.tops;
  if (d.type === 'bars') { art.colors = cycle(n); if (d.rows > 1) art.rows = d.rows; if (d.kunafa) art.cut = n - 1; }
  if (d.type === 'slab') { art.color = d.color; art.count = 36; }
  if (d.type === 'hearts' || d.type === 'lolli') { art.n = n; art.colors = cycle(n); }
  if (d.type === 'balls') { art.n = n; art.colors = cycle(n); art.style = d.style; if (d.style === 'bomb') art.noTray = true; }
  if (d.type === 'letters') { art.text = d.text; art.colors = d.colors.length ? d.colors : ['milk']; }
  if (d.type === 'hamper') art.label = d.label;
  return art;
}

const blank = { name: '', sub: '', desc: '', price: '', mrp: '', cats: [], tag: '', image: '', inStock: true, visible: true, art: { type: 'slab', color: 'dark', tops: ['almond', 'pista'], count: 36 } };

export default function ProductForm({ initial, onClose, onSaved }) {
  const isNew = !initial;
  const [f, setF] = useState(() => (initial ? { ...blank, ...initial, price: String(initial.price), mrp: initial.mrp ? String(initial.mrp) : '' } : blank));
  const [design, setDesign] = useState(() => designFromArt((initial || blank).art));
  const [designTouched, setDesignTouched] = useState(false);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState('');
  const dirty = useRef(false);
  const panel = useRef(null), fileRef = useRef(null);

  useGSAP(() => {
    gsap.from(panel.current, { xPercent: 100, duration: 0.55, ease: 'power3.out' });
    gsap.from('.ad-sec', { y: 20, opacity: 0, stagger: 0.05, delay: 0.2, duration: 0.4 });
  }, { scope: panel });

  const set = (k, v) => { dirty.current = true; setMsg(''); setErrors((e) => ({ ...e, [k]: false })); setF((s) => ({ ...s, [k]: v })); };
  const setD = (patch) => { dirty.current = true; setDesignTouched(true); setDesign((d) => ({ ...d, ...patch })); };
  const art = designTouched ? artFromDesign(design) : f.art;
  const preview = useMemo(() => ({ ...f, id: 'preview', art, price: Number(f.price) || 0, mrp: Number(f.mrp) || 0 }), [f, art]);
  const u = USES[design.type];

  const close = () => {
    if (dirty.current && !confirm('Discard your changes?')) return;
    gsap.to(panel.current, { xPercent: 100, duration: 0.35, ease: 'power2.in', onComplete: onClose });
  };

  const upload = async (file) => {
    if (!file) return;
    setUploading(true); setMsg('');
    try {
      const dataUrl = await resizeImage(file);
      const { url } = await api('/admin/upload', { method: 'POST', body: { dataUrl } });
      set('image', url);
    } catch (e) { setMsg(e.message); } finally { setUploading(false); if (fileRef.current) fileRef.current.value = ''; }
  };

  const save = async (e) => {
    e.preventDefault();
    const er = {
      name: !f.name.trim() && 'Name is required',
      price: !(Number(f.price) > 0) && 'Enter a price',
      mrp: f.mrp !== '' && Number(f.mrp) <= Number(f.price) && 'MRP should be higher than the price',
      cats: !f.cats.length && 'Pick at least one category'
    };
    setErrors(er);
    if (Object.values(er).some(Boolean)) { setMsg('Please fix the highlighted fields'); return; }
    setSaving(true); setMsg('');
    const body = { ...f, price: Number(f.price), mrp: f.mrp === '' ? null : Number(f.mrp), art };
    try {
      const p = isNew
        ? await api('/admin/products', { method: 'POST', body })
        : await api(`/admin/products/${initial.id}`, { method: 'PUT', body });
      dirty.current = false;
      onSaved(p, isNew);
    } catch (ex) { setMsg(ex.message); setSaving(false); }
  };

  const toggleIn = (list, v, max = 99) => (list.includes(v) ? list.filter((x) => x !== v) : list.length >= max ? list : [...list, v]);

  return (
    <div className="ad-modal ad-modal-side" onClick={(e) => e.target === e.currentTarget && close()}>
      <form className="ad-panel" ref={panel} onSubmit={save} noValidate>
        <div className="ad-panel-head">
          <h2>{isNew ? 'Add a product' : `Edit “${initial.name}”`}</h2>
          <button type="button" className="ad-x" onClick={close} aria-label="Close">✕</button>
        </div>

        <div className="ad-panel-body">
          <div className="ad-form">
            {/* ---- basics ---- */}
            <section className="ad-sec">
              <h3>Details</h3>
              <Input label="Product name *" value={f.name} onChange={(v) => set('name', v)} error={errors.name} placeholder="e.g. Pista Kunafa Bar" maxLength={80} />
              <Input label="Size / pieces / flavour" value={f.sub} onChange={(v) => set('sub', v)} placeholder="e.g. 100 g · Dark Chocolate" maxLength={80} />
              <div className="ad-field">
                <label>Description</label>
                <textarea rows={3} value={f.desc} maxLength={400} onChange={(e) => set('desc', e.target.value)} placeholder="What makes it special? Ingredients, taste, occasion…" />
                <small className="ad-count">{f.desc.length}/400</small>
              </div>
            </section>

            {/* ---- price ---- */}
            <section className="ad-sec">
              <h3>Price</h3>
              <div className="ad-grid2">
                <Input label="Selling price (₹) *" type="number" min="1" value={f.price} onChange={(v) => set('price', v)} error={errors.price} placeholder="250" />
                <Input label="MRP / original price (₹)" type="number" min="1" value={f.mrp} onChange={(v) => set('mrp', v)} error={errors.mrp} placeholder="Optional, shown crossed out" />
              </div>
              {Number(f.mrp) > Number(f.price) && Number(f.price) > 0 && <p className="ad-hint">Customers will see {Math.round((1 - f.price / f.mrp) * 100)}% off.</p>}
            </section>

            {/* ---- organise ---- */}
            <section className="ad-sec">
              <h3>Category &amp; badge</h3>
              <div className={`ad-chips ${errors.cats ? 'err' : ''}`}>
                {CATEGORIES.map(([k, l]) => (
                  <button type="button" key={k} className={`ad-chip ${f.cats.includes(k) ? 'on' : ''}`} onClick={() => set('cats', toggleIn(f.cats, k))}>{l}</button>
                ))}
              </div>
              {errors.cats && <p className="ad-error">{errors.cats}</p>}
              <div className="ad-field">
                <label>Badge on the card (optional)</label>
                <input list="ad-tags" value={f.tag} maxLength={20} onChange={(e) => set('tag', e.target.value)} placeholder="Bestseller, New, Festive…" />
                <datalist id="ad-tags">{TAGS.map((t) => <option key={t} value={t} />)}</datalist>
              </div>
            </section>

            {/* ---- status ---- */}
            <section className="ad-sec">
              <h3>Status</h3>
              <div className="ad-status">
                <Toggle on={f.inStock} label="In stock (customers can order)" onChange={(v) => set('inStock', v)} />
                <Toggle on={f.visible} label="Show on website" onChange={(v) => set('visible', v)} />
              </div>
            </section>

            {/* ---- photo ---- */}
            <section className="ad-sec">
              <h3>Photo</h3>
              <p className="ad-hint">Upload a real photo, or leave it empty and design a chocolate illustration below.</p>
              <div className="ad-photo">
                {f.image
                  ? <img src={f.image} alt="" />
                  : <div className="ad-photo-empty">No photo</div>}
                <div className="ad-photo-actions">
                  <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => upload(e.target.files[0])} />
                  <button type="button" className="ad-btn ad-btn-ghost" disabled={uploading} onClick={() => fileRef.current.click()}>{uploading ? 'Uploading…' : f.image ? 'Change photo' : 'Upload photo'}</button>
                  {f.image && <button type="button" className="ad-btn ad-btn-ghost" onClick={() => set('image', '')}>Remove photo</button>}
                </div>
              </div>
            </section>

            {/* ---- design ---- */}
            <section className={`ad-sec ${f.image ? 'muted' : ''}`}>
              <h3>Chocolate illustration {f.image && <small>(used if you remove the photo)</small>}</h3>
              <div className="ad-field">
                <label>Style</label>
                <div className="ad-chips">
                  {ART_TYPES.map(([k, l]) => <button type="button" key={k} className={`ad-chip ${design.type === k ? 'on' : ''}`} onClick={() => setD({ type: k })}>{l}</button>)}
                </div>
              </div>

              {u.color && (
                <div className="ad-field"><label>Chocolate</label>
                  <Swatches value={[design.color]} onPick={(k) => setD({ color: k })} />
                </div>
              )}
              {u.colors && (
                <div className="ad-field"><label>Chocolate colours <small>(tap several to mix)</small></label>
                  <Swatches value={design.colors} onPick={(k) => { const next = toggleIn(design.colors, k); setD({ colors: next.length ? next : design.colors }); }} />
                </div>
              )}
              {u.n && (
                <div className="ad-field"><label>Pieces: <b>{Math.min(u.n[1], design.n)}</b></label>
                  <input type="range" min={u.n[0]} max={u.n[1]} value={Math.min(u.n[1], Math.max(u.n[0], design.n))} onChange={(e) => setD({ n: +e.target.value })} />
                </div>
              )}
              {u.rows && (
                <div className="ad-field"><label>Layout</label>
                  <div className="ad-chips">
                    <button type="button" className={`ad-chip ${design.rows === 1 ? 'on' : ''}`} onClick={() => setD({ rows: 1 })}>One row</button>
                    <button type="button" className={`ad-chip ${design.rows === 2 ? 'on' : ''}`} onClick={() => setD({ rows: 2 })}>Two rows</button>
                  </div>
                </div>
              )}
              {u.style && (
                <div className="ad-field"><label>Type</label>
                  <div className="ad-chips">{BALL_STYLES.map(([k, l]) => <button type="button" key={k} className={`ad-chip ${design.style === k ? 'on' : ''}`} onClick={() => setD({ style: k })}>{l}</button>)}</div>
                </div>
              )}
              {u.kunafa && <Toggle on={design.kunafa} label="Show a cut piece with kunafa filling" onChange={(v) => setD({ kunafa: v })} />}
              {u.text && <Input label="Letters (max 6)" value={design.text} maxLength={6} onChange={(v) => setD({ text: v })} />}
              {u.label && <Input label="Text on the box" value={design.label} maxLength={18} onChange={(v) => setD({ label: v })} />}
              {u.tops && (
                <div className="ad-field"><label>Toppings <small>(up to {MAX_TOPS})</small></label>
                  <div className="ad-chips">
                    {TOPPINGS.map(([k, l]) => (
                      <button type="button" key={k} className={`ad-chip ${design.tops.includes(k) ? 'on' : ''}`} onClick={() => setD({ tops: toggleIn(design.tops, k, MAX_TOPS) })}>
                        <span dangerouslySetInnerHTML={{ __html: Art.toppingIcon(k) }} />{l}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* ---- live preview ---- */}
          <aside className="ad-preview">
            <p className="ad-preview-label">Live preview</p>
            <div className={`ad-card ${f.inStock ? '' : 'sold'}`}>
              <div className="ad-card-art" dangerouslySetInnerHTML={{ __html: productVisual(preview, 'pv') }} />
              {!f.inStock ? <span className="ad-badge grey">Sold out</span> : f.tag && <span className="ad-badge">{f.tag}</span>}
              <div className="ad-card-body">
                <h4>{f.name || 'Product name'}</h4>
                <p className="sub">{f.sub || 'Size · flavour'}</p>
                <p className="desc">{f.desc || 'Your description will appear here.'}</p>
                <div className="ad-card-foot">
                  <span>{fmt(Number(f.price) || 0)}{Number(f.mrp) > Number(f.price) && <s>{fmt(f.mrp)}</s>}</span>
                  <em>{f.inStock ? '+ Add' : 'Sold out'}</em>
                </div>
              </div>
            </div>
            {!f.visible && <p className="ad-hint">🙈 Hidden: customers won't see this product.</p>}
          </aside>
        </div>

        <div className="ad-panel-foot">
          {msg && <p className="ad-error">{msg}</p>}
          <button type="button" className="ad-btn ad-btn-ghost" onClick={close}>Cancel</button>
          <button className="ad-btn ad-btn-gold" disabled={saving || uploading}>{saving ? 'Saving…' : isNew ? 'Add product' : 'Save changes'}</button>
        </div>
      </form>
    </div>
  );
}

function Input({ label, error, onChange, ...rest }) {
  return (
    <div className={`ad-field ${error ? 'err' : ''}`}>
      <label>{label}</label>
      <input {...rest} onChange={(e) => onChange(e.target.value)} />
      {error && <small className="ad-error">{error}</small>}
    </div>
  );
}

function Swatches({ value, onPick }) {
  return (
    <div className="ad-swatches">
      {COLORS.map(([k, l]) => (
        <button type="button" key={k} title={l} className={`ad-sw ${value.includes(k) ? 'on' : ''}`} onClick={() => onPick(k)}>
          <i style={{ background: `radial-gradient(circle at 35% 30%, ${Art.C[k][0]}, ${Art.C[k][1]} 55%, ${Art.C[k][2]})` }} />
          <span>{l}</span>
        </button>
      ))}
    </div>
  );
}
