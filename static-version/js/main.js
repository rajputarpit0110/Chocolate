/* =========================================================
   CHOKO BERRY — main interactions
   ========================================================= */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const CFG = window.CONFIG;
  const G = window.gsap;
  const hasG = !!G;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmt = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
  const rand = (a, b) => a + Math.random() * (b - a);
  const PMAP = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
  if (hasG) G.registerPlugin(ScrollTrigger, Flip);

  /* ---------------- contacts ---------------- */
  const waLink = (text) => `https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent(text)}`;
  const mailLink = (subject, body) => `mailto:${CFG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  function wireContacts() {
    $$('.js-wa').forEach((a) => (a.href = waLink(`Hi ${CFG.brand}! I'd like to order some chocolates 🍫`)));
    $$('.js-call').forEach((a) => (a.href = `tel:+${CFG.whatsapp}`));
    $$('.js-mail').forEach((a) => (a.href = mailLink('Chocolate order enquiry', '')));
    $$('.js-insta').forEach((a) => (a.href = `https://instagram.com/${CFG.instagram}`));
    $$('.js-phone-text').forEach((e) => (e.textContent = CFG.phoneDisplay));
    $$('.js-email-text').forEach((e) => (e.textContent = CFG.email));
    $$('.js-insta-text').forEach((e) => (e.textContent = '@' + CFG.instagram));
    $$('.js-city-text').forEach((e) => (e.textContent = CFG.city));
    $('#year').textContent = new Date().getFullYear();
  }

  /* ---------------- toast / confetti ---------------- */
  let toastT;
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2400);
  }
  function confetti(n = 90) {
    if (!hasG || reduce) return;
    const box = $('#confetti'), cols = ['#d6ad60', '#f3d79a', '#6e3d24', '#3b1f14', '#e9a3b4', '#fff6e8'];
    for (let i = 0; i < n; i++) {
      const el = document.createElement('i');
      const w = rand(6, 12);
      el.style.cssText = `width:${w}px;height:${w * rand(.4, 1.4)}px;background:${cols[i % cols.length]};left:50%;top:40%;border-radius:${Math.random() > .5 ? '50%' : '2px'}`;
      box.appendChild(el);
      G.timeline({ onComplete: () => el.remove() })
        .to(el, { x: rand(-innerWidth / 1.8, innerWidth / 1.8), y: rand(-innerHeight * .45, -innerHeight * .1), rotation: rand(-360, 360), duration: rand(.5, .8), ease: 'power3.out' })
        .to(el, { y: `+=${innerHeight * rand(.7, 1.1)}`, rotation: `+=${rand(-540, 540)}`, opacity: 0, duration: rand(1.4, 2.2), ease: 'power1.in' });
    }
  }

  /* ---------------- share ---------------- */
  async function share(text) {
    const data = { title: `${CFG.brand} — Homemade Chocolates`, text, url: location.href };
    try {
      if (navigator.share) { await navigator.share(data); return; }
      await navigator.clipboard.writeText(`${text} ${location.href}`);
      toast('Link copied. Paste it to your friends! 💌');
    } catch (e) { /* user cancelled */ }
  }

  /* ---------------- products ---------------- */
  function renderProducts() {
    $('#productGrid').innerHTML = PRODUCTS.map((p) => `
      <article class="card" data-id="${p.id}" data-cats="${p.cats.join(' ')}">
        <div class="card-art">${Art.svg(p.art, p.id)}${p.tag ? `<span class="badge">${p.tag}</span>` : ''}</div>
        <div class="card-body">
          <h3>${p.name}</h3>
          <p class="sub">${p.sub}</p>
          <p class="desc">${p.desc}</p>
          <div class="card-foot">
            <span class="price">${fmt(p.price)}</span>
            <button class="add" data-add="${p.id}" data-cursor="Add"><i>+</i><span class="txt">Add</span></button>
          </div>
        </div>
      </article>`).join('');
  }

  /* ---------------- filters ---------------- */
  let revealKilled = false;
  function moveIndicator(btn, instant) {
    const ind = $('#chipIndicator');
    const props = { x: btn.offsetLeft - 6, width: btn.offsetWidth };
    if (hasG && !instant) G.to(ind, { ...props, duration: .55, ease: 'power3.out' });
    else { ind.style.width = props.width + 'px'; ind.style.transform = `translateX(${props.x}px)`; }
  }
  function applyFilter(f) {
    const btn = $(`.chip[data-filter="${f}"]`); if (!btn) return;
    $$('.chip').forEach((c) => c.classList.toggle('active', c === btn));
    moveIndicator(btn);
    const fl = $('#filters');
    fl.scrollTo({ left: btn.offsetLeft - fl.clientWidth / 2 + btn.offsetWidth / 2, behavior: 'smooth' });
    const cards = $$('.card');
    if (hasG && !revealKilled) { revealKilled = true; ScrollTrigger.getAll().filter((t) => t.vars.id === 'cards').forEach((t) => t.kill()); G.set(cards, { opacity: 1, y: 0 }); }
    const state = hasG ? Flip.getState(cards) : null;
    cards.forEach((c) => c.classList.toggle('hidden', f !== 'all' && !c.dataset.cats.split(' ').includes(f)));
    if (hasG) {
      Flip.from(state, {
        duration: .7, ease: 'power3.inOut', scale: true, absolute: true, stagger: .02,
        onEnter: (els) => G.fromTo(els, { opacity: 0, scale: .85 }, { opacity: 1, scale: 1, duration: .55 }),
        onLeave: (els) => G.to(els, { opacity: 0, scale: .85, duration: .4 }),
        onComplete: () => ScrollTrigger.refresh()
      });
    }
  }
  function wireFilters() {
    $('#filters').addEventListener('click', (e) => { const b = e.target.closest('.chip'); if (b) applyFilter(b.dataset.filter); });
    requestAnimationFrame(() => moveIndicator($('.chip.active'), true));
    addEventListener('resize', () => moveIndicator($('.chip.active'), true));
  }

  /* ---------------- cart ---------------- */
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem('cb_cart') || '[]'); } catch (e) { cart = []; }
  const saveCart = () => localStorage.setItem('cb_cart', JSON.stringify(cart));
  const cartCount = () => cart.reduce((a, c) => a + c.qty, 0);
  const subtotal = () => cart.reduce((a, c) => a + c.qty * c.price, 0);
  const itemArt = (c) => (c.artHtml ? c.artHtml : PMAP[c.id] ? Art.svg(PMAP[c.id].art, c.id + 'm') : '');

  function addItem(item) {
    const ex = cart.find((c) => c.key === item.key);
    if (ex) ex.qty += item.qty; else cart.push(item);
    saveCart(); renderCart(true);
  }
  function renderCart(bump) {
    const n = cartCount();
    ['#cartCount', '#cartCountFab'].forEach((s) => { const el = $(s); el.textContent = n; });
    if (bump) ['#cartBtn', '#cartFab'].forEach((s) => { const el = $(s); el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); });
    const list = $('#drawerItems');
    if (!cart.length) {
      list.innerHTML = `<div class="empty"><div class="big">🍫</div><p>Your box is empty</p><a href="#shop" class="btn btn-dark btn-sm" data-closecart><span>Start shopping</span></a></div>`;
    } else {
      list.innerHTML = cart.map((c, i) => `
        <div class="ditem" data-i="${i}">
          <div class="ditem-art">${itemArt(c)}</div>
          <div>
            <h5>${Art.escapeXml(c.name)}</h5>
            <small>${Art.escapeXml(c.sub || '')}</small>
            <div class="mini-qty"><button data-q="-1" aria-label="Less">−</button><span>${c.qty}</span><button data-q="1" aria-label="More">+</button></div>
          </div>
          <div><div class="ditem-price">${fmt(c.qty * c.price)}</div><button class="rm" data-rm>Remove</button></div>
        </div>`).join('');
    }
    const st = subtotal(), left = Math.max(0, CFG.freeDeliveryAbove - st);
    $('#subTotal').textContent = fmt(st);
    $('#freeText').textContent = left > 0 ? `Add ${fmt(left)} more for FREE delivery 🚚` : 'Yay! You get FREE delivery 🎉';
    $('#freeFill').style.width = Math.min(100, (st / CFG.freeDeliveryAbove) * 100) + '%';
    $('#checkoutBtn').disabled = !cart.length;
    $('#checkoutBtn').style.opacity = cart.length ? 1 : .5;
  }
  function wireDrawer() {
    $('#drawerItems').addEventListener('click', (e) => {
      const row = e.target.closest('.ditem');
      if (e.target.closest('[data-closecart]')) { closeAll(); return; }
      if (!row) return;
      const i = +row.dataset.i;
      const q = e.target.closest('[data-q]');
      if (q) { cart[i].qty += +q.dataset.q; if (cart[i].qty <= 0) cart.splice(i, 1); }
      else if (e.target.closest('[data-rm]')) {
        if (hasG) { G.to(row, { x: 80, opacity: 0, duration: .35, onComplete: () => { cart.splice(i, 1); saveCart(); renderCart(); } }); return; }
        cart.splice(i, 1);
      } else return;
      saveCart(); renderCart();
    });
    $('#cartBtn').addEventListener('click', openDrawer);
    $('#cartFab').addEventListener('click', openDrawer);
    $('#drawerClose').addEventListener('click', closeAll);
    $('#overlay').addEventListener('click', closeAll);
    $('#checkoutBtn').addEventListener('click', () => { if (cart.length) openCheckout(); });
  }
  function openDrawer() {
    $('#drawer').classList.add('open'); $('#overlay').classList.add('show'); document.body.classList.add('lock');
    if (hasG) G.from('.ditem', { x: 40, opacity: 0, stagger: .06, duration: .5, delay: .2, ease: 'power3.out' });
  }
  function closeAll() {
    $('#drawer').classList.remove('open'); $('#overlay').classList.remove('show');
    $$('.modal.show').forEach(closeModal);
    document.body.classList.remove('lock');
  }

  function flyToCart(srcEl) {
    if (!hasG || !srcEl) return;
    const target = getComputedStyle($('#cartFab')).display !== 'none' ? $('#cartFab') : $('#cartBtn');
    const r = srcEl.getBoundingClientRect(), t = target.getBoundingClientRect();
    const f = document.createElement('div'); f.className = 'fly';
    f.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
    f.innerHTML = srcEl.outerHTML; document.body.appendChild(f);
    const dx = t.left + t.width / 2 - (r.left + r.width / 2), dy = t.top + t.height / 2 - (r.top + r.height / 2);
    G.to(f, { x: dx, duration: .9, ease: 'power1.inOut' });
    G.to(f, { y: dy, duration: .9, ease: 'back.in(1.6)' });
    G.to(f, { scale: .08, rotation: 30, duration: .9, ease: 'power2.in', onComplete: () => f.remove() });
  }

  function wireAdd() {
    $('#productGrid').addEventListener('click', (e) => {
      const b = e.target.closest('[data-add]'); if (!b) return;
      const p = PMAP[b.dataset.add];
      addItem({ key: p.id, id: p.id, name: p.name, sub: p.sub, price: p.price, qty: 1 });
      flyToCart(b.closest('.card').querySelector('.choco-svg'));
      b.classList.add('added'); const txt = b.querySelector('.txt'), ic = b.querySelector('i');
      ic.textContent = '✓'; if (txt) txt.textContent = 'Added';
      setTimeout(() => { b.classList.remove('added'); ic.textContent = '+'; if (txt) txt.textContent = 'Add'; }, 1300);
      toast(`${p.name} added to your box 🍫`);
      if (navigator.vibrate) navigator.vibrate(20);
    });
  }

  /* ---------------- checkout ---------------- */
  let coupon = localStorage.getItem('cb_coupon') || '';
  const discountPct = () => (coupon && CFG.coupons[coupon]) || 0;
  function renderSummary() {
    const st = subtotal(), d = Math.round((st * discountPct()) / 100);
    $('#summary').innerHTML = cart.map((c) => `<div class="row"><span>${Art.escapeXml(c.name)} × ${c.qty}</span><span>${fmt(c.qty * c.price)}</span></div>`).join('') +
      (d ? `<div class="row disc"><span>Coupon ${coupon} (−${discountPct()}%)</span><span>−${fmt(d)}</span></div>` : '') +
      `<div class="row total"><span>Total</span><span>${fmt(st - d)}</span></div>` +
      `<div class="row" style="opacity:.6;font-size:.78rem"><span>${st >= CFG.freeDeliveryAbove ? 'Free delivery ✓' : 'Delivery: confirmed on WhatsApp'}</span></div>`;
  }
  function openModal(m) {
    m.classList.add('show'); m.setAttribute('aria-hidden', 'false'); document.body.classList.add('lock');
    if (hasG) G.fromTo(m.querySelector('.modal-card'), { y: 80, opacity: 0, scale: .96 }, { y: 0, opacity: 1, scale: 1, duration: .6, ease: 'power3.out' });
  }
  function closeModal(m) { m.classList.remove('show'); m.setAttribute('aria-hidden', 'true'); if (!$('#drawer').classList.contains('open')) document.body.classList.remove('lock'); }
  function openCheckout() {
    $('#drawer').classList.remove('open'); $('#overlay').classList.remove('show');
    $('#cCoupon').value = coupon;
    const d = new Date(Date.now() + 2 * 864e5); $('#cDate').min = new Date().toISOString().slice(0, 10); if (!$('#cDate').value) $('#cDate').value = d.toISOString().slice(0, 10);
    renderSummary(); openModal($('#checkoutModal'));
  }
  function validate(ids) {
    let ok = true;
    ids.forEach(([id, test]) => {
      const el = $(id), f = el.closest('.field'), good = test(el.value.trim());
      f.classList.toggle('err', !good); if (!good) ok = false;
    });
    return ok;
  }
  const phoneOk = (v) => v.replace(/\D/g, '').length >= 10;
  function wireCheckout() {
    $$('.modal [data-close]').forEach((b) => b.addEventListener('click', () => closeModal(b.closest('.modal'))));
    $$('.modal').forEach((m) => m.addEventListener('click', (e) => { if (e.target === m) closeModal(m); }));
    $('#applyCoupon').addEventListener('click', () => {
      const c = $('#cCoupon').value.trim().toUpperCase();
      if (CFG.coupons[c]) { coupon = c; localStorage.setItem('cb_coupon', c); toast(`Coupon ${c} applied: ${CFG.coupons[c]}% off 🎉`); }
      else { coupon = ''; toast('Hmm, that code doesn\'t work. Try snapping the bar! 😉'); }
      renderSummary();
    });
    $('#checkoutForm').addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validate([['#cName', (v) => v.length > 1], ['#cPhone', phoneOk], ['#cAddr', (v) => v.length > 8]])) { toast('Please fill in the highlighted fields'); return; }
      const st = subtotal(), d = Math.round((st * discountPct()) / 100), id = 'CB' + String(Date.now()).slice(-6);
      const lines = cart.map((c, i) => `${i + 1}. ${c.name}${c.sub ? ` (${c.sub})` : ''} × ${c.qty} = ${fmt(c.qty * c.price)}`).join('\n');
      const msg = `🍫 *New Order: ${CFG.brand}*\nOrder ID: ${id}\n\n${lines}\n\nSubtotal: ${fmt(st)}${d ? `\nCoupon ${coupon}: −${fmt(d)}` : ''}\n*Total: ${fmt(st - d)}*\n\n👤 ${$('#cName').value.trim()}\n📞 ${$('#cPhone').value.trim()}\n📍 ${$('#cAddr').value.trim()}\n📅 Delivery: ${$('#cDate').value || 'ASAP'}\n💳 ${$('#cPay').value}${$('#cNote').value.trim() ? `\n📝 Note: ${$('#cNote').value.trim()}` : ''}`;
      const wa = waLink(msg), mail = mailLink(`New order ${id}`, msg.replace(/\*/g, ''));
      window.open(wa, '_blank');
      $('#orderId').textContent = id; $('#successWa').href = wa; $('#successMail').href = mail;
      try { const hist = JSON.parse(localStorage.getItem('cb_orders') || '[]'); hist.push({ id, total: st - d, at: Date.now() }); localStorage.setItem('cb_orders', JSON.stringify(hist)); } catch (err) {}
      cart = []; saveCart(); renderCart();
      closeModal($('#checkoutModal')); openModal($('#successModal')); confetti(120);
    });
  }

  /* ---------------- craft your own ---------------- */
  const BASES = [['dark', 'Dark'], ['milk', 'Milk'], ['white', 'White'], ['pink', 'Strawberry'], ['ruby', 'Ruby'], ['caramel', 'Caramel'], ['mango', 'Mango'], ['pista', 'Pistachio']];
  const SHAPES = [['bar', 'Bar', 120, '▬'], ['heart', 'Heart', 150, '♥'], ['round', 'Round', 130, '●'], ['square', 'Square', 120, '■'], ['star', 'Star', 160, '★']];
  const TOPS = [['almond', 'Badaam', 20], ['pista', 'Pista', 25], ['cashew', 'Kaju', 20], ['hazel', 'Hazelnut', 30], ['cran', 'Cranberry', 20], ['rose', 'Rose', 20], ['kesar', 'Kesar', 30], ['kunafa', 'Kunafa', 60], ['gold', 'Gold flakes', 40], ['cookie', 'Biscoff', 30], ['oreo', 'Cookies', 25], ['sprinkle', 'Sprinkles', 15], ['chip', 'Choco chips', 15], ['coconut', 'Coconut', 15]];
  const craft = { base: 'dark', shape: 'heart', tops: ['almond', 'pista'], text: '', qty: 1 };
  const unitPrice = () => SHAPES.find((s) => s[0] === craft.shape)[2] + craft.tops.reduce((a, t) => a + TOPS.find((x) => x[0] === t)[2], 0) + (craft.text ? 30 : 0);

  function renderCraftControls() {
    $('#baseOpts').innerHTML = BASES.map(([k, n]) => `<button class="swatch ${k === craft.base ? 'active' : ''}" data-base="${k}"><i style="background:radial-gradient(circle at 35% 30%, ${Art.C[k][0]}, ${Art.C[k][1]} 55%, ${Art.C[k][2]})"></i>${n}</button>`).join('');
    $('#shapeOpts').innerHTML = SHAPES.map(([k, n, , ic]) => `<button class="opt ${k === craft.shape ? 'active' : ''}" data-shape="${k}"><span>${ic}</span>${n}</button>`).join('');
    $('#topOpts').innerHTML = TOPS.map(([k, n, p]) => `<button class="opt ${craft.tops.includes(k) ? 'active' : ''}" data-top="${k}">${Art.toppingIcon(k)}${n} <small style="opacity:.6">+₹${p}</small></button>`).join('');
  }
  function renderCraft(anim, top) {
    $('#craftPreview').innerHTML = Art.custom(craft);
    $('#craftPrice').textContent = fmt(unitPrice() * craft.qty);
    $('#craftQty span').textContent = craft.qty;
    if (!hasG) return;
    G.fromTo('#craftPrice', { scale: 1.25, color: '#fff' }, { scale: 1, color: '#f3d79a', duration: .5 });
    if (anim === 'shape') G.from('.cs-shape', { scale: .5, rotation: -14, opacity: 0, transformOrigin: '50% 50%', duration: .8, ease: 'back.out(1.8)' });
    if (anim === 'base') G.from('.cs-shape', { scale: .92, transformOrigin: '50% 50%', duration: .6, ease: 'elastic.out(1, .4)' });
    if (anim === 'top' && top) G.from(`.custom-svg .t-${top}`, { y: -280, opacity: 0, duration: .9, stagger: .025, ease: 'bounce.out' });
    if (anim === 'all') {
      G.from('.cs-shape', { scale: 0, rotation: 180, transformOrigin: '50% 50%', duration: .9, ease: 'back.out(1.4)' });
      G.from('.custom-svg .tp', { y: -260, opacity: 0, duration: .8, stagger: .006, delay: .3, ease: 'bounce.out' });
    }
    if (anim === 'text') G.from('.cs-text', { opacity: 0, duration: .3 });
  }
  function wireCraft() {
    renderCraftControls(); renderCraft();
    $('.craft-controls').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.base) { craft.base = b.dataset.base; renderCraftControls(); renderCraft('base'); }
      else if (b.dataset.shape) { craft.shape = b.dataset.shape; renderCraftControls(); renderCraft('shape'); }
      else if (b.dataset.top) {
        const t = b.dataset.top, i = craft.tops.indexOf(t);
        if (i > -1) { craft.tops.splice(i, 1); renderCraftControls(); renderCraft(); }
        else { if (craft.tops.length >= 5) { toast('Max 5 toppings. Keep it classy ✨'); return; } craft.tops.push(t); renderCraftControls(); renderCraft('top', t); }
      } else if (b.dataset.d) { craft.qty = Math.max(1, Math.min(50, craft.qty + +b.dataset.d)); renderCraft(); }
    });
    let tt;
    $('#craftText').addEventListener('input', (e) => { craft.text = e.target.value; clearTimeout(tt); tt = setTimeout(() => renderCraft('text'), 60); });
    $('#craftRandom').addEventListener('click', () => {
      craft.base = BASES[(Math.random() * BASES.length) | 0][0];
      craft.shape = SHAPES[(Math.random() * SHAPES.length) | 0][0];
      craft.tops = [...TOPS].sort(() => Math.random() - .5).slice(0, 1 + ((Math.random() * 3) | 0)).map((t) => t[0]);
      renderCraftControls(); renderCraft('all');
    });
    $('#craftAdd').addEventListener('click', () => {
      const sn = SHAPES.find((s) => s[0] === craft.shape)[1], bn = BASES.find((b) => b[0] === craft.base)[1];
      const tn = craft.tops.map((t) => TOPS.find((x) => x[0] === t)[1]).join(', ');
      addItem({
        key: 'custom-' + JSON.stringify([craft.base, craft.shape, craft.tops, craft.text]),
        name: `Custom ${bn} ${sn}`, sub: [tn, craft.text ? `"${craft.text}"` : ''].filter(Boolean).join(' · '),
        price: unitPrice(), qty: craft.qty, artHtml: Art.custom(craft)
      });
      flyToCart($('#craftPreview svg'));
      toast('Your creation is in the box! 🎨🍫');
      confetti(50);
    });
  }

  /* ---------------- snap & win ---------------- */
  let snapped = 0;
  const TOTAL = 12;
  function buildSnap() {
    $('#snapBar').innerHTML = Array.from({ length: TOTAL }, (_, i) => `<button class="piece" aria-label="Snap piece ${i + 1}"></button>`).join('');
    snapped = 0; updateSnap();
  }
  function updateSnap() { $('#snapCount').textContent = snapped; $('#snapFill').style.width = (snapped / TOTAL) * 100 + '%'; }
  function crumbs(x, y) {
    if (!hasG) return;
    for (let i = 0; i < 10; i++) {
      const c = document.createElement('i');
      c.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${rand(3, 7)}px;height:${rand(3, 7)}px;background:${['#3b1f14', '#5a3220', '#2a160d'][i % 3]};border-radius:2px;z-index:460;pointer-events:none`;
      document.body.appendChild(c);
      G.to(c, { x: rand(-60, 60), y: rand(20, 120), rotation: rand(-200, 200), opacity: 0, duration: rand(.6, 1), ease: 'power2.in', onComplete: () => c.remove() });
    }
  }
  function wireSnap() {
    buildSnap();
    $('#snapBar').addEventListener('click', (e) => {
      const p = e.target.closest('.piece'); if (!p || p.classList.contains('gone')) return;
      p.classList.add('gone'); snapped++; updateSnap();
      if (navigator.vibrate) navigator.vibrate(25);
      crumbs(e.clientX, e.clientY);
      if (hasG) {
        G.fromTo('#snapBar', { x: -3 }, { x: 0, duration: .3, ease: 'elastic.out(1, .3)' });
        G.to(p, { y: rand(350, 550), x: rand(-200, 200), rotation: rand(-400, 400), opacity: 0, duration: 1.1, ease: 'power2.in' });
      } else p.style.visibility = 'hidden';
      if (snapped === TOTAL) setTimeout(winSnap, 500);
    });
    $('#snapCode').addEventListener('click', async () => { try { await navigator.clipboard.writeText('SNAP10'); toast('Code copied: SNAP10 ✂️'); } catch (e) { toast('Your code: SNAP10'); } });
    $('#snapShare').addEventListener('click', () => share('I just snapped a chocolate bar and won 10% off at Choko Berry 🍫😍 Try it here:'));
    $('#snapReset').addEventListener('click', () => {
      if (hasG) G.to('#snapReward', { autoAlpha: 0, scale: .6, duration: .4 });
      buildSnap();
      if (hasG) G.from('.piece', { scale: 0, opacity: 0, stagger: { each: .04, from: 'random' }, duration: .5, ease: 'back.out(2)' });
    });
  }
  function winSnap() {
    coupon = 'SNAP10'; localStorage.setItem('cb_coupon', 'SNAP10');
    if (hasG) G.to('#snapReward', { autoAlpha: 1, scale: 1, duration: .9, ease: 'back.out(1.6)' });
    else { $('#snapReward').style.cssText = 'visibility:visible;opacity:1;transform:none'; }
    confetti(140);
    toast('🎉 You unlocked 10% OFF!');
  }

  /* ---------------- occasions / reviews / faq ---------------- */
  function renderOccasions() {
    $('#occGrid').innerHTML = OCCASIONS.map((o, i) => `
      <a href="${o.link === 'bulk' ? '#bulk' : '#shop'}" class="occ" data-link="${o.link}" data-cursor="Explore">
        ${Art.svg(o.art, 'occ' + i)}
        <h4>${o.name}</h4><p>${o.line}</p><span class="arrow">→</span>
      </a>`).join('');
    $('#occGrid').addEventListener('click', (e) => {
      const a = e.target.closest('.occ'); if (!a || a.dataset.link === 'bulk') return;
      setTimeout(() => applyFilter(a.dataset.link), 600);
    });
  }
  function renderReviews() {
    const card = (r) => `<div class="review"><div class="stars">★★★★★</div><p>“${r.t}”</p><b>${r.n}</b></div>`;
    const half = Math.ceil(REVIEWS.length / 2);
    const r1 = REVIEWS.slice(0, half).map(card).join(''), r2 = REVIEWS.slice(half).map(card).join('');
    $('#loveRow1').innerHTML = r1 + r1 + r1; $('#loveRow2').innerHTML = r2 + r2 + r2;
  }
  function renderFaq() {
    $('#faqList').innerHTML = FAQS.map((f) => `<div class="faq-item"><button class="faq-q">${f.q}<i></i></button><div class="faq-a"><p>${f.a}</p></div></div>`).join('');
    $('#faqList').addEventListener('click', (e) => {
      const q = e.target.closest('.faq-q'); if (!q) return;
      const item = q.parentElement, a = item.querySelector('.faq-a'), open = item.classList.contains('open');
      $$('.faq-item.open').forEach((it) => { if (it !== item) { it.classList.remove('open'); hasG ? G.to(it.querySelector('.faq-a'), { height: 0, duration: .45, ease: 'power3.inOut' }) : (it.querySelector('.faq-a').style.height = 0); } });
      item.classList.toggle('open', !open);
      if (hasG) G.to(a, { height: open ? 0 : 'auto', duration: .5, ease: 'power3.inOut', onComplete: () => ScrollTrigger.refresh() });
      else a.style.height = open ? 0 : 'auto';
    });
  }

  /* ---------------- bulk form ---------------- */
  function wireBulk() {
    $('#bulkForm').addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validate([['#bName', (v) => v.length > 1], ['#bPhone', phoneOk], ['#bQty', (v) => +v >= 1]])) { toast('Please fill in name, phone & quantity'); return; }
      const msg = `📦 *Bulk Order Enquiry: ${CFG.brand}*\n\n👤 ${$('#bName').value.trim()}\n📞 ${$('#bPhone').value.trim()}\n🎉 Occasion: ${$('#bOcc').value}\n🔢 Boxes: ${$('#bQty').value}\n📅 Needed by: ${$('#bDate').value || 'Flexible'}\n📝 ${$('#bMsg').value.trim() || '-'}`;
      const via = (e.submitter && e.submitter.dataset.via) || 'wa';
      if (via === 'mail') location.href = mailLink('Bulk order enquiry', msg.replace(/\*/g, ''));
      else window.open(waLink(msg), '_blank');
      toast('Thank you! We\'ll get back to you shortly 💛'); confetti(60);
    });
  }

  /* ---------------- hero art ---------------- */
  function heroArt() {
    $('#heroSlab').innerHTML = Art.svg({ type: 'slab', color: 'dark', tops: ['almond', 'pista', 'cran', 'gold', 'cashew', 'kunafa'], count: 64 }, 'hero-slab');
    const items = ['almond', 'pista', 'cashew', 'hazel', 'cran', 'almond', 'pista', 'gold', 'rose', 'hazel', 'cashew', 'pista'];
    const pos = [[4, 18], [88, 34], [10, 74], [82, 82], [50, 2], [92, 60], [22, 92], [64, 94], [0, 46], [70, 12], [30, 8], [58, 80]];
    $('#floaters').innerHTML = items.map((t, i) => {
      const s = rand(34, 62) * (window.innerWidth < 640 ? .7 : 1);
      return `<div class="floater" data-depth="${rand(.4, 1.6).toFixed(2)}" style="left:${pos[i][0]}%;top:${pos[i][1]}%;width:${s}px;height:${s}px"><svg viewBox="-9 -9 18 18">${Art.TOP[t](Math.random)}</svg></div>`;
    }).join('');
  }

  /* ---------------- process art ---------------- */
  function processArt() {
    $('#artMelt').innerHTML = `<svg viewBox="0 0 400 260"><defs><clipPath id="potClip"><path d="M92 112 h216 v84 a44 44 0 0 1 -44 44 h-128 a44 44 0 0 1 -44 -44Z"/></clipPath><linearGradient id="potG" x1="0" x2="1"><stop offset="0" stop-color="#5b5b5b"/><stop offset=".4" stop-color="#cfcfcf"/><stop offset="1" stop-color="#4a4a4a"/></linearGradient></defs>
      <g class="steam" stroke="#f3d79a" stroke-opacity=".5" fill="none" stroke-width="3" stroke-linecap="round"><path d="M160 92 q-12 -20 0 -40 q12 -20 0 -40"/><path d="M200 88 q-12 -20 0 -40 q12 -20 0 -40"/><path d="M240 92 q-12 -20 0 -40 q12 -20 0 -40"/></g>
      <path d="M60 140 q-24 0 -24 20 M340 140 q24 0 24 20" stroke="#888" stroke-width="10" fill="none" stroke-linecap="round"/>
      <path d="M86 108 h228 v90 a48 48 0 0 1 -48 48 h-132 a48 48 0 0 1 -48 -48Z" fill="url(#potG)"/>
      <g clip-path="url(#potClip)"><path class="wave" d="M-80 130 Q-50 116 -20 130 T40 130 T100 130 T160 130 T220 130 T280 130 T340 130 T400 130 T460 130 T520 130 V260 H-80Z" fill="#6a3c26"/><path class="wave" d="M-80 138 Q-50 128 -20 138 T40 138 T100 138 T160 138 T220 138 T280 138 T340 138 T400 138 T460 138 T520 138 V260 H-80Z" fill="#3b1f14" opacity=".7"/></g>
      <rect x="80" y="102" width="240" height="12" rx="6" fill="#d6ad60"/>
      <path class="spoon" d="M300 40 L230 150" stroke="#c9a46a" stroke-width="9" stroke-linecap="round"/></svg>`;
    $('#artMix').innerHTML = `<svg viewBox="0 0 400 260"><g class="mix-nuts"></g>
      <path d="M70 130 h260 a130 110 0 0 1 -260 0Z" fill="#e8dccb"/><path d="M70 130 h260" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
      <ellipse cx="200" cy="134" rx="124" ry="14" fill="#5a3220"/></svg>`;
    const g = $('#artMix .mix-nuts'), R = Art.rng('mix'), nuts = ['almond', 'pista', 'cashew', 'cran', 'kesar', 'rose', 'hazel'];
    g.innerHTML = Array.from({ length: 18 }, (_, i) => `<g class="mn" transform="translate(${110 + R() * 180} ${20 + R() * 40})"><g transform="scale(2.4) rotate(${R() * 360})">${Art.TOP[nuts[i % nuts.length]](R)}</g></g>`).join('');
    $('#artMould').innerHTML = Art.svg({ type: 'hearts', n: 6, colors: ['dark', 'ruby', 'milk', 'white', 'pink', 'dark'], tops: ['gold', 'rose'] }, 'mould');
    $('#artWrap').innerHTML = Art.svg({ type: 'hamper', label: 'For You' }, 'wrap');
  }

  /* ---------------- drips ---------------- */
  function drips() {
    $$('svg.drip').forEach((svg, k) => {
      const R = Art.rng('drip' + k), base = 28;
      let d = `M0 0 L0 ${base}`, x = 30;
      while (x < 1400) {
        const w = 26 + R() * 46, L = Math.min(w * 0.8 + R() * 90, 108), x0 = x, x1 = x + w, xc = x + w / 2, r = w * 0.3;
        d += ` L${x0} ${base} C${x0 + w * .3} ${base} ${xc - r} ${base + L * .4} ${xc - r} ${base + L - r} A${r} ${r} 0 0 0 ${xc + r} ${base + L - r} C${xc + r} ${base + L * .4} ${x1 - w * .3} ${base} ${x1} ${base}`;
        x = x1 + 30 + R() * 110;
      }
      d += ` L1440 ${base} L1440 0Z`;
      svg.innerHTML = `<path d="${d}" fill="${svg.dataset.drip}"/>`;
    });
  }

  /* ---------------- nav / menu ---------------- */
  function wireNav() {
    const nav = $('#nav'); let last = 0;
    addEventListener('scroll', () => {
      const y = scrollY;
      nav.classList.toggle('scrolled', y > 40);
      nav.classList.toggle('hide', y > last && y > 400 && !$('#mmenu').classList.contains('open'));
      last = y;
    }, { passive: true });
    const burger = $('#burger'), mm = $('#mmenu');
    const toggle = (open) => {
      mm.classList.toggle('open', open); burger.classList.toggle('open', open); document.body.classList.toggle('lock', open);
      mm.setAttribute('aria-hidden', String(!open));
      if (hasG) {
        if (open) {
          G.set(mm, { visibility: 'visible' });
          G.to(mm, { clipPath: 'circle(150% at calc(100% - 44px) 38px)', duration: .8, ease: 'power3.inOut' });
          G.fromTo('#mmenu nav a', { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: .06, delay: .25, duration: .6, ease: 'power3.out' });
        } else G.to(mm, { clipPath: 'circle(0% at calc(100% - 44px) 38px)', duration: .6, ease: 'power3.inOut', onComplete: () => G.set(mm, { visibility: 'hidden' }) });
      } else { mm.style.visibility = open ? 'visible' : 'hidden'; mm.style.clipPath = open ? 'none' : ''; }
    };
    burger.addEventListener('click', () => toggle(!mm.classList.contains('open')));
    $$('#mmenu a').forEach((a) => a.addEventListener('click', () => toggle(false)));
    addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeAll(); if (mm.classList.contains('open')) toggle(false); } });
    $('#shareSite').addEventListener('click', () => share('Look at these handmade chocolates 😍🍫'));
  }

  /* ---------------- cursor + magnetic + tilt ---------------- */
  function wirePointer() {
    if (!fine || !hasG) return;
    const cur = $('.cursor'), dot = $('.cursor-dot'), ring = $('.cursor-ring'), label = $('.cursor-label');
    const dx = G.quickTo(dot, 'x', { duration: .1 }), dy = G.quickTo(dot, 'y', { duration: .1 });
    const rx = G.quickTo(ring, 'x', { duration: .45, ease: 'power3' }), ry = G.quickTo(ring, 'y', { duration: .45, ease: 'power3' });
    let shown = false;
    addEventListener('mousemove', (e) => { if (!shown) { shown = true; G.set([dot, ring], { opacity: 1 }); } dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); });
    document.addEventListener('mouseover', (e) => {
      const l = e.target.closest('[data-cursor]'), h = e.target.closest('a, button, .piece, input, select, textarea');
      cur.classList.toggle('label', !!l); cur.classList.toggle('hover', !!h && !l);
      label.textContent = l ? l.dataset.cursor : '';
    });
    document.addEventListener('mouseleave', () => G.to([dot, ring], { opacity: 0 }));
    document.addEventListener('mouseenter', () => G.to([dot, ring], { opacity: 1 }));

    $$('[data-magnetic]').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        G.to(el, { x: (e.clientX - r.left - r.width / 2) * .3, y: (e.clientY - r.top - r.height / 2) * .35, duration: .4, ease: 'power3.out' });
      });
      el.addEventListener('mouseleave', () => G.to(el, { x: 0, y: 0, duration: .8, ease: 'elastic.out(1, .35)' }));
    });

    const tilt = (sel, amt) => document.addEventListener('mousemove', (e) => {
      const el = e.target.closest(sel); if (!el) return;
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      G.to(el, { rotationY: x * amt, rotationX: -y * amt, transformPerspective: 900, duration: .5, ease: 'power2.out' });
    });
    tilt('.card', 8); tilt('.occ', 12);
    document.addEventListener('mouseout', (e) => {
      const el = e.target.closest('.card, .occ'); if (el && !el.contains(e.relatedTarget)) G.to(el, { rotationY: 0, rotationX: 0, duration: .8, ease: 'elastic.out(1, .5)' });
    });

    // hero parallax
    const hero = $('#hero'), slab = $('#heroSlab'), fl = $$('.floater');
    hero.addEventListener('mousemove', (e) => {
      const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
      G.to(slab, { rotationY: x * 22, rotationX: -y * 16, transformPerspective: 1000, duration: 1, ease: 'power3.out' });
      fl.forEach((f) => G.to(f, { x: x * 80 * f.dataset.depth, y: y * 80 * f.dataset.depth, duration: 1.2, ease: 'power3.out' }));
    });
  }

  /* ---------------- text splitting ---------------- */
  function splitChars(el) {
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map((w) => `<span class="word">${[...w].map((c) => `<span class="char">${c}</span>`).join('')}</span>`).join(' ');
  }
  function splitWords(el) { el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(' '); }

  /* ---------------- animations ---------------- */
  function heroIntro() {
    if (!hasG) return;
    const tl = G.timeline({ defaults: { ease: 'power4.out' } });
    tl.from('.hero-title .char', { yPercent: 115, rotate: 10, duration: 1.1, stagger: .025 })
      .from('.hero-eyebrow', { opacity: 0, x: -30, duration: .8 }, '-=.9')
      .from('.hero-sub', { opacity: 0, y: 30, duration: .9 }, '-=.7')
      .from('.hero-ctas .btn', { opacity: 0, y: 30, stagger: .1, duration: .8 }, '-=.7')
      .from('.hero-tags li', { opacity: 0, y: 14, stagger: .08, duration: .6 }, '-=.6')
      .from('#heroSlab', { scale: .4, rotation: -40, opacity: 0, duration: 1.4, ease: 'back.out(1.4)' }, 0.1)
      .from('.hero-ring', { scale: .6, opacity: 0, stagger: .15, duration: 1.2 }, 0.2)
      .from('.floater', { scale: 0, opacity: 0, stagger: .05, duration: .8, ease: 'back.out(2.5)' }, .6)
      .from('.hero-badge', { scale: 0, rotation: -180, duration: 1, ease: 'back.out(1.7)' }, .9)
      .from('.nav > *', { y: -30, opacity: 0, stagger: .1, duration: .8 }, .2);
    // idle float
    $$('.floater').forEach((f) => G.to(f.firstElementChild, { y: rand(-18, 18), rotation: rand(-40, 40), duration: rand(2.2, 4), repeat: -1, yoyo: true, ease: 'sine.inOut', delay: rand(0, 1) }));
    G.to('#heroSlab .choco-svg', { y: -12, duration: 3, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  }

  function scrollAnims() {
    if (!hasG) return;
    // hero scroll-out
    G.to('.hero-visual', { yPercent: 18, scale: .9, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    G.to('.hero-copy', { yPercent: -12, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'center center', end: 'bottom top', scrub: true } });

    // marquee with velocity
    const mq = $('#marquee'); mq.innerHTML += mq.innerHTML;
    const mt = G.to(mq, { xPercent: -50, repeat: -1, duration: 28, ease: 'none' });
    const skewTo = G.quickTo(mq, 'skewX', { duration: .4 });
    ScrollTrigger.create({
      onUpdate: (s) => {
        const v = s.getVelocity();
        mt.timeScale(G.utils.clamp(1, 6, 1 + Math.abs(v) / 300));
        skewTo(G.utils.clamp(-10, 10, v / -150));
        clearTimeout(mt._t); mt._t = setTimeout(() => { G.to(mt, { timeScale: 1, duration: .8 }); skewTo(0); }, 120);
      }
    });

    // drips grow
    $$('svg.drip').forEach((d) => G.fromTo(d, { scaleY: .25 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: d.parentElement, start: 'top 95%', end: 'top 30%', scrub: true } }));

    // story words
    splitWords($('#storyText'));
    G.to('#storyText .w', { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '#storyText', start: 'top 80%', end: 'bottom 50%', scrub: true } });
    // counters
    $$('.feat-num').forEach((el) => {
      const to = +el.dataset.count, o = { v: 0 };
      ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => G.to(o, { v: to, duration: 2, ease: 'power3.out', onUpdate: () => (el.textContent = Math.round(o.v)) }) });
    });
    G.from('.feat', { y: 40, opacity: 0, stagger: .12, duration: .8, scrollTrigger: { trigger: '.story-feats', start: 'top 88%' } });
    // story floaters
    const sf = $('#storyFloats'), st = ['almond', 'pista', 'hazel', 'cashew', 'rose', 'almond'], sp = [[4, 20], [92, 16], [6, 70], [90, 66], [16, 44], [80, 40]];
    sf.innerHTML = st.map((t, i) => `<svg viewBox="-9 -9 18 18" style="left:${sp[i][0]}%;top:${sp[i][1]}%;width:${50 + i * 6}px" data-speed="${(i % 3) + 1}">${Art.TOP[t](Math.random)}</svg>`).join('');
    $$('#storyFloats svg').forEach((s) => G.to(s, { y: -120 * s.dataset.speed, rotation: 120 * (s.dataset.speed - 2), ease: 'none', scrollTrigger: { trigger: '.story', start: 'top bottom', end: 'bottom top', scrub: true } }));

    // section titles & eyebrows
    $$('.sec-title').forEach((t) => G.from(t, { y: 60, opacity: 0, duration: 1.1, ease: 'power4.out', scrollTrigger: { trigger: t, start: 'top 88%' } }));
    $$('.sec-head .eyebrow, .sec-sub').forEach((t) => G.from(t, { y: 24, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: t, start: 'top 92%' } }));
    G.from('.filters', { y: 30, opacity: 0, duration: .9, scrollTrigger: { trigger: '.filters', start: 'top 92%' } });

    // cards batch
    G.set('.card', { opacity: 0, y: 70 });
    ScrollTrigger.batch('.card', { id: 'cards', start: 'top 92%', once: true, onEnter: (b) => G.to(b, { opacity: 1, y: 0, stagger: .09, duration: .9, ease: 'power3.out', overwrite: true }) });

    // craft
    G.from('.craft-stage', { scale: .8, opacity: 0, rotation: -6, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.craft-grid', start: 'top 80%' } });
    G.from('.ctrl', { x: 50, opacity: 0, stagger: .1, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: '.craft-controls', start: 'top 85%' } });

    // process horizontal (desktop) / reveal (mobile)
    const mm = G.matchMedia();
    mm.add('(min-width: 901px)', () => {
      const track = $('#hTrack'), dist = () => track.scrollWidth - innerWidth;
      const tw = G.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.process', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 } });
      $$('.panel').forEach((p) => {
        G.from(p.querySelector('.panel-art svg'), { scale: .6, rotation: -8, opacity: 0, ease: 'power2.out', scrollTrigger: { trigger: p, containerAnimation: tw, start: 'left 95%', end: 'left 55%', scrub: true } });
        G.from(p.querySelector('.panel-num'), { xPercent: 80, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: tw, start: 'left right', end: 'right left', scrub: true } });
      });
    });
    mm.add('(max-width: 900px)', () => {
      G.from('.panel', { x: 80, opacity: 0, stagger: .15, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: '.h-track', start: 'top 85%' } });
    });
    // process loops
    G.to('.wave', { x: 120, duration: 2.4, repeat: -1, ease: 'none' });
    G.fromTo('.steam path', { y: 10, opacity: 0 }, { y: -20, opacity: 1, duration: 1.8, stagger: .4, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    G.to('.spoon', { rotation: 18, svgOrigin: '300 40', duration: 1.2, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    G.fromTo('.mn', { y: -60, opacity: 0 }, { y: 70, opacity: 1, duration: 1.6, stagger: { each: .15, repeat: -1 }, ease: 'power1.in' });

    // snap
    G.from('.snap-bar', { rotationX: 70, y: 100, opacity: 0, duration: 1.3, ease: 'power3.out', scrollTrigger: { trigger: '.snap', start: 'top 70%' } });
    G.from('.piece', { scale: 0, stagger: { each: .04, from: 'center', grid: [3, 4] }, duration: .6, ease: 'back.out(2)', scrollTrigger: { trigger: '.snap', start: 'top 65%' } });

    // occasions
    G.from('.occ', { y: 80, opacity: 0, rotation: (i) => (i % 2 ? 4 : -4), stagger: .08, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.occ-grid', start: 'top 85%' } });

    // reviews marquee
    const r1 = G.to('#loveRow1', { xPercent: -33.333, duration: 40, repeat: -1, ease: 'none' });
    const r2 = G.fromTo('#loveRow2', { xPercent: -33.333 }, { xPercent: 0, duration: 46, repeat: -1, ease: 'none' });
    $$('.love-row').forEach((row, i) => {
      const tw = i ? r2 : r1;
      row.addEventListener('mouseenter', () => G.to(tw, { timeScale: .1, duration: .6 }));
      row.addEventListener('mouseleave', () => G.to(tw, { timeScale: 1, duration: .6 }));
      row.addEventListener('touchstart', () => G.to(tw, { timeScale: .1, duration: .3 }), { passive: true });
      row.addEventListener('touchend', () => G.to(tw, { timeScale: 1, duration: .6 }));
    });

    // bulk
    G.from('.tiers li', { y: 40, opacity: 0, stagger: .12, duration: .8, scrollTrigger: { trigger: '.tiers', start: 'top 88%' } });
    G.from('.ccard', { y: 30, opacity: 0, stagger: .08, duration: .7, scrollTrigger: { trigger: '.contact-cards', start: 'top 90%' } });
    G.from('.bulk-form', { y: 80, opacity: 0, rotation: 2, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.bulk-form', start: 'top 85%' } });
    G.from('.faq-item', { y: 30, opacity: 0, stagger: .08, duration: .7, scrollTrigger: { trigger: '.faq-list', start: 'top 85%' } });

    // footer
    G.from('.foot-big', { yPercent: 60, opacity: 0, duration: 1.2, ease: 'power4.out', scrollTrigger: { trigger: '.footer', start: 'top 70%' } });
    G.from('.foot-grid > div', { y: 40, opacity: 0, stagger: .1, duration: .8, scrollTrigger: { trigger: '.foot-grid', start: 'top 90%' } });
  }

  /* ---------------- preloader ---------------- */
  function preloader(done) {
    const pre = $('#preloader');
    if (!hasG || reduce) { pre.remove(); document.body.classList.remove('is-loading'); done(); return; }
    const o = { v: 0 };
    G.to('#preFill', { x: -100, duration: 1.2, repeat: -1, ease: 'none' });
    const loaded = new Promise((r) => (document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true })));
    const tl = G.timeline();
    tl.to(o, { v: 100, duration: 1.8, ease: 'power2.inOut', onUpdate: () => { $('#preCount').textContent = Math.round(o.v); G.set('#preFill', { y: -o.v * 1.4 }); } });
    tl.add(() => { tl.pause(); loaded.then(() => tl.resume()); });
    tl.to('.pre-inner', { y: -40, opacity: 0, duration: .5, ease: 'power3.in' })
      .to('.pre-curtain', { scaleY: 1, duration: .6, ease: 'power3.inOut' }, '-=.2')
      .to(pre, { clipPath: 'inset(0 0 100% 0)', duration: .9, ease: 'power4.inOut' })
      .add(() => { pre.remove(); document.body.classList.remove('is-loading'); done(); ScrollTrigger.refresh(); }, '-=.5');
  }

  /* ---------------- init ---------------- */
  function init() {
    wireContacts();
    renderProducts(); renderOccasions(); renderReviews(); renderFaq();
    heroArt(); processArt(); drips();
    splitChars($$('.hero-title .split')[0]); splitChars($$('.hero-title .split')[1]);
    wireFilters(); wireAdd(); wireDrawer(); wireCheckout(); wireCraft(); wireSnap(); wireBulk(); wireNav();
    renderCart();
    if (localStorage.getItem('cb_coupon') === 'SNAP10') $('.snap-status').insertAdjacentHTML('afterend', '<p class="snap-status" style="color:#f3d79a;margin-top:6px">✓ SNAP10 already unlocked, play again for fun!</p>');
    if (hasG) {
      G.set('.hero-title .char', { yPercent: 115 });
      scrollAnims();
      wirePointer();
    }
    preloader(() => { if (hasG) { G.set('.hero-title .char', { clearProps: 'transform' }); heroIntro(); } });
    if (document.fonts) document.fonts.ready.then(() => hasG && ScrollTrigger.refresh());
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();
