/* =========================================================
   ART — draws every chocolate as SVG (no images needed)
   ========================================================= */

  let uidc = 0;

  const C = {
    dark:    ['#6a3c26', '#3b1f14', '#1f0f08'],
    milk:    ['#a8653d', '#74422a', '#4a2716'],
    white:   ['#fffbf2', '#f2e5c9', '#d6c09a'],
    pink:    ['#ffd0dc', '#f29db4', '#d27390'],
    mango:   ['#ffe48a', '#f4c242', '#d39a18'],
    caramel: ['#e6a868', '#bb7a3f', '#8a5226'],
    pista:   ['#e6f2c6', '#c4dc8f', '#97b55c'],
    orange:  ['#ffc286', '#f39a45', '#c86d1f'],
    ruby:    ['#ff9fb0', '#d9566f', '#9e2f47'],
    gold:    ['#fff0bf', '#e3bd63', '#a77b25']
  };
  const BASE_NAMES = Object.keys(C);

  function rng(seed) {
    let h = 1779033703 ^ seed.length;
    for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    return () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  }

  const lin = (id, k, vertical) => {
    const c = C[k] || C.dark;
    return `<linearGradient id="${id}" x1="0" y1="0" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}"><stop offset="0" stop-color="${c[0]}"/><stop offset=".5" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient>`;
  };
  const rad = (id, k) => {
    const c = C[k] || C.dark;
    return `<radialGradient id="${id}" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="${c[0]}"/><stop offset=".55" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></radialGradient>`;
  };

  /* ---------- toppings (drawn around 0,0) ---------- */
  const TOP = {
    almond:  () => `<ellipse rx="6.5" ry="3.6" fill="#e8c28c" stroke="#a8743c" stroke-width=".8"/><ellipse rx="3" ry="1.2" cx="-1" cy="-1" fill="#f6dfb7" opacity=".7"/>`,
    pista:   () => `<ellipse rx="4.2" ry="2.8" fill="#93c24e" stroke="#5f8a2a" stroke-width=".6"/><ellipse rx="1.6" ry="1" cx="-1" cy="-.6" fill="#c9e58f"/>`,
    cashew:  () => `<path d="M-6 0 A6 6 0 0 0 6 0 A4.3 4.3 0 0 1 -6 0Z" fill="#f2dcae" stroke="#c49a5c" stroke-width=".7"/>`,
    cran:    () => `<rect x="-2.4" y="-1.8" width="4.8" height="3.6" rx="1.1" fill="#a3162f"/>`,
    rose:    () => `<ellipse rx="3.8" ry="2.1" fill="#e3577c" opacity=".92"/>`,
    gold:    () => `<rect x="-1.8" y="-1.1" width="3.6" height="2.2" fill="#f2cf72"/>`,
    kesar:   () => `<path d="M-2.5 -.8 L2.5 .8" stroke="#d9541a" stroke-width="1.3" stroke-linecap="round"/>`,
    chip:    () => `<circle r="2.1" fill="#2b150b"/>`,
    coconut: () => `<rect x="-2" y="-.6" width="4" height="1.3" rx=".6" fill="#fffaf0"/>`,
    cookie:  () => `<rect x="-3" y="-2.4" width="6" height="4.8" rx="1.2" fill="#b0702f" stroke="#8a5222" stroke-width=".5"/>`,
    oreo:    () => `<rect x="-3" y="-2.4" width="6" height="4.8" rx="1.2" fill="#201816"/><circle r="1" fill="#fff" opacity=".7"/>`,
    coffee:  () => `<ellipse rx="3.4" ry="2.3" fill="#3d2216"/><path d="M-2.4 0 Q0 1 2.4 0" stroke="#7a4a32" stroke-width=".6" fill="none"/>`,
    orange:  () => `<rect x="-2" y="-1.5" width="4" height="3" rx=".8" fill="#ef8a22"/>`,
    mango:   () => `<rect x="-2.3" y="-1.8" width="4.6" height="3.6" rx="1" fill="#f6b52b" stroke="#d9901a" stroke-width=".4"/>`,
    kunafa:  () => `<path d="M-3 -1 L3 1 M-3 1 L2 -1" stroke="#e1ad48" stroke-width="1" stroke-linecap="round"/>`,
    hazel:   () => `<circle r="3.6" fill="#a8693a" stroke="#6e3f1d" stroke-width=".6"/><circle r="1.2" cx="-1" cy="-1" fill="#d39a64"/>`,
    sprinkle:(r) => `<rect x="-2" y="-.6" width="4" height="1.3" rx=".6" fill="${['#f7a8c1','#fff','#f2cf72','#9fd3f5','#b6e39a'][Math.floor(r() * 5)]}"/>`,
    straw:   () => `<path d="M0 -3 C3 -3 3 1 0 3 C-3 1 -3 -3 0 -3Z" fill="#d8344f"/>`,
    raisin:  () => `<ellipse rx="2.6" ry="1.9" fill="#4a1f2a"/>`
  };
  const topping = (t, x, y, s, r) =>
    `<g class="tp t-${t}"><g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(r() * 360) | 0}) scale(${s})">${(TOP[t] || TOP.chip)(r)}</g></g>`;

  function scatter(tops, x, y, w, h, count, s, r, pad = 5) {
    if (!tops || !tops.length) return '';
    let out = '';
    for (let i = 0; i < count; i++) {
      const t = tops[i % tops.length];
      out += topping(t, x + pad + r() * (w - pad * 2), y + pad + r() * (h - pad * 2), s * (0.8 + r() * 0.4), r);
    }
    return out;
  }

  const shadow = (cx = 200, cy = 280, rx = 160) =>
    `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="12" fill="#000" opacity=".18" filter="url(#blur)"/>`;

  function tray(x = 22, y = 42, w = 356, h = 236, glass = true) {
    return glass
      ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="20" fill="rgba(255,255,255,.38)" stroke="rgba(255,255,255,.85)" stroke-width="2"/><rect x="${x + 6}" y="${y + 6}" width="${w - 12}" height="10" rx="5" fill="#fff" opacity=".35"/>`
      : `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="#a9d4ea" stroke="#86bcd8" stroke-width="2"/><rect x="${x + 10}" y="${y + 10}" width="${w - 20}" height="${h - 20}" rx="8" fill="#e8f4fb"/>`;
  }

  /* ---------- renderers ---------- */
  function bars(o, u, R, defs) {
    const cols = o.colors, n = cols.length, rows = o.rows || 1, per = Math.ceil(n / rows);
    let s = shadow() + tray(22, 42, 356, 236, o.tray !== 'blue');
    const x0 = 40, y0 = 60, w = 320, h = 200, gap = 6, rg = 10;
    const bw = (w - (per - 1) * gap) / per, bh = (h - (rows - 1) * rg) / rows;
    cols.forEach((k, i) => {
      defs.add(k);
      const r = Math.floor(i / per), c = i % per, x = x0 + c * (bw + gap), y = y0 + r * (bh + rg);
      s += `<g class="bar">`;
      s += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="5" fill="url(#${u}-${k})"/>`;
      s += `<rect x="${x + 2}" y="${y + 2}" width="${bw - 4}" height="5" rx="2.5" fill="#fff" opacity=".18"/>`;
      s += `<rect x="${x}" y="${y + bh - 6}" width="${bw}" height="6" rx="3" fill="#000" opacity=".18"/>`;
      if (o.cut === i) {
        s += `<rect x="${x}" y="${y + bh * 0.55}" width="${bw}" height="${bh * 0.45}" rx="4" fill="#3b1f14"/>`;
        s += `<rect x="${x + 4}" y="${y + bh * 0.58}" width="${bw - 8}" height="${bh * 0.36}" rx="3" fill="#9cbf4a"/>`;
        for (let j = 0; j < 9; j++) s += `<path d="M${x + 5 + R() * (bw - 10)} ${y + bh * 0.6 + R() * bh * 0.3} l${4 + R() * 6} ${R() * 3}" stroke="#e5b553" stroke-width="1.4" stroke-linecap="round"/>`;
        s += `<rect x="${x}" y="${y}" width="${bw}" height="${bh * 0.52}" rx="4" fill="url(#${u}-${k})"/>`;
        s += scatter(o.tops, x, y, bw, bh * 0.5, 4, 1, R);
      } else {
        const cnt = Math.max(3, Math.round((bw * bh) / 520));
        const tops = (k === 'white' || k === 'pink' || k === 'mango') && o.lightTops ? o.lightTops : o.tops;
        s += scatter(tops, x, y, bw, bh, cnt, bw < 40 ? 0.9 : 1.15, R);
      }
      s += `</g>`;
    });
    return s;
  }

  function heartPath(cx, cy, sz) {
    return `M${cx} ${cy + sz * 0.95} C${cx - sz * 1.7} ${cy - sz * 0.05} ${cx - sz * 0.95} ${cy - sz * 1.35} ${cx} ${cy - sz * 0.45} C${cx + sz * 0.95} ${cy - sz * 1.35} ${cx + sz * 1.7} ${cy - sz * 0.05} ${cx} ${cy + sz * 0.95}Z`;
  }

  function hearts(o, u, R, defs) {
    const n = o.n || 9, cols = Math.ceil(Math.sqrt(n)), rows = Math.ceil(n / cols);
    let s = shadow() + tray(40, 34, 320, 246, o.tray !== 'blue');
    const cw = 300 / cols, ch = 226 / rows, sz = Math.min(cw, ch) * 0.36;
    for (let i = 0; i < n; i++) {
      const k = o.colors[i % o.colors.length]; defs.add(k);
      const cx = 50 + cw * (i % cols) + cw / 2, cy = 46 + ch * Math.floor(i / cols) + ch / 2 + 4;
      const id = `${u}-hc${i}`;
      s += `<clipPath id="${id}"><path d="${heartPath(cx, cy, sz)}"/></clipPath>`;
      s += `<path d="${heartPath(cx, cy, sz)}" fill="url(#${u}-${k})"/>`;
      s += `<path d="${heartPath(cx - 2, cy - 3, sz * 0.6)}" fill="#fff" opacity=".12"/>`;
      s += `<g clip-path="url(#${id})">${scatter(o.tops, cx - sz * 1.5, cy - sz, sz * 3, sz * 2, 5, 0.9, R)}</g>`;
    }
    return s;
  }

  function balls(o, u, R, defs) {
    const n = o.n || 8, cols = Math.ceil(n / 2), style = o.style || 'truffle';
    let s = shadow() + (o.noTray ? '' : tray(30, 50, 340, 220, o.tray !== 'blue'));
    const cw = 300 / cols, rr = Math.min(cw * 0.4, 44);
    for (let i = 0; i < n; i++) {
      const k = o.colors[i % o.colors.length]; defs.add(k);
      const cx = 50 + cw * (i % cols) + cw / 2, cy = (i < cols ? 112 : 206) + (style === 'bomb' ? 0 : 0);
      const id = `${u}-r${i}`;
      if (style === 'rocher') s += `<path d="M${cx - rr - 6} ${cy + 6} L${cx - rr + 4} ${cy + rr + 8} L${cx + rr - 4} ${cy + rr + 8} L${cx + rr + 6} ${cy + 6}Z" fill="#d9b25b" stroke="#a88232"/>`;
      s += `<radialGradient id="${id}" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="${C[k][0]}"/><stop offset=".55" stop-color="${C[k][1]}"/><stop offset="1" stop-color="${C[k][2]}"/></radialGradient>`;
      s += `<circle cx="${cx}" cy="${cy}" r="${rr}" fill="url(#${id})"/>`;
      if (style === 'rocher') { for (let j = 0; j < 18; j++) { const a = R() * 6.28, d = R() * rr * 0.85; s += topping('hazel', cx + Math.cos(a) * d, cy + Math.sin(a) * d, 0.55, R); } }
      if (style === 'truffle' || style === 'bomb') {
        const dc = k === 'white' || k === 'pink' ? '#4a2716' : (i % 2 ? '#f2e5c9' : '#f29db4');
        let d = `M${cx - rr * 0.8} ${cy - rr * 0.2}`;
        for (let j = 0; j < 5; j++) d += ` Q${cx - rr * 0.6 + j * rr * 0.35} ${cy - rr * (j % 2 ? 0.6 : -0.1)} ${cx - rr * 0.45 + j * rr * 0.32} ${cy - rr * 0.25}`;
        s += `<path d="${d}" stroke="${dc}" stroke-width="${style === 'bomb' ? 3 : 2}" fill="none" stroke-linecap="round"/>`;
        if (o.tops) s += scatter(o.tops, cx - rr * 0.5, cy - rr * 0.7, rr, rr * 0.5, 3, 0.8, R, 0);
      }
      if (style === 'emoji') {
        const ec = k === 'white' || k === 'mango' || k === 'pink' ? '#3b1f14' : '#f2e5c9';
        s += `<circle cx="${cx - rr * 0.32}" cy="${cy - rr * 0.18}" r="${rr * 0.1}" fill="${ec}"/><circle cx="${cx + rr * 0.32}" cy="${cy - rr * 0.18}" r="${rr * 0.1}" fill="${ec}"/>`;
        s += `<path d="M${cx - rr * 0.42} ${cy + rr * 0.2} Q${cx} ${cy + rr * 0.65} ${cx + rr * 0.42} ${cy + rr * 0.2}" stroke="${ec}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      }
      s += `<ellipse cx="${cx - rr * 0.35}" cy="${cy - rr * 0.45}" rx="${rr * 0.28}" ry="${rr * 0.14}" fill="#fff" opacity=".22" transform="rotate(-30 ${cx} ${cy})"/>`;
    }
    return s;
  }

  function slab(o, u, R, defs) {
    const k = o.color || 'dark'; defs.add(k);
    let s = shadow(200, 270, 150);
    s += `<g transform="rotate(-8 200 150)">`;
    s += `<rect x="58" y="52" width="290" height="190" rx="14" fill="${C[k][2]}"/>`;
    s += `<rect x="52" y="44" width="290" height="190" rx="14" fill="url(#${u}-${k})"/>`;
    for (let i = 1; i < 4; i++) s += `<line x1="${52 + i * 72.5}" y1="48" x2="${52 + i * 72.5}" y2="230" stroke="#000" stroke-opacity=".16" stroke-width="2"/>`;
    s += `<line x1="56" y1="139" x2="338" y2="139" stroke="#000" stroke-opacity=".16" stroke-width="2"/>`;
    s += `<rect x="58" y="49" width="278" height="8" rx="4" fill="#fff" opacity=".16"/>`;
    s += scatter(o.tops, 52, 44, 290, 190, o.count || 46, 1.7, R, 12);
    s += `</g>`;
    return s;
  }

  function letters(o, u, R, defs) {
    const txt = (o.text || 'LOVE').toUpperCase().slice(0, 6), n = txt.length, k = o.color || 'milk';
    defs.add(k); defs.add('dark');
    const tw = Math.min(80, 330 / n), x0 = 200 - (tw * n) / 2;
    let s = shadow(200, 260, 150);
    [...txt].forEach((ch, i) => {
      const x = x0 + i * tw, y = 90 + (i % 2) * 14, kk = (o.colors && o.colors[i % o.colors.length]) || k; defs.add(kk);
      s += `<rect x="${x + 4}" y="${y + 6}" width="${tw - 8}" height="${tw * 1.25}" rx="10" fill="#000" opacity=".15"/>`;
      s += `<rect x="${x + 2}" y="${y}" width="${tw - 8}" height="${tw * 1.25}" rx="10" fill="url(#${u}-${kk})"/>`;
      s += `<text x="${x + tw / 2 - 2}" y="${y + tw * 0.92}" text-anchor="middle" font-family="Cormorant Garamond, Georgia, serif" font-weight="700" font-size="${tw * 0.85}" fill="${kk === 'white' || kk === 'pink' || kk === 'mango' ? '#5a3220' : '#f6e3bf'}" opacity=".95">${escapeXml(ch)}</text>`;
    });
    if (o.tops) s += scatter(o.tops, x0, 70, tw * n, 40, 8, 1.2, R, 0);
    return s;
  }

  function lolli(o, u, R, defs) {
    const n = o.n || 6;
    let s = shadow(200, 278, 120);
    for (let i = 0; i < n; i++) {
      const a = -50 + (100 / (n - 1)) * i, k = o.colors[i % o.colors.length]; defs.add(k);
      const rad_ = (a * Math.PI) / 180, bx = 200, by = 270, L = 150 + (i % 2) * 20;
      const cx = bx + Math.sin(rad_) * L, cy = by - Math.cos(rad_) * L;
      s += `<line x1="${bx}" y1="${by}" x2="${cx}" y2="${cy}" stroke="#f7f1e6" stroke-width="5" stroke-linecap="round"/>`;
      s += `<circle cx="${cx}" cy="${cy}" r="34" fill="url(#${u}-${k})"/>`;
      s += `<circle cx="${cx - 10}" cy="${cy - 12}" r="9" fill="#fff" opacity=".18"/>`;
      s += scatter(o.tops, cx - 22, cy - 22, 44, 44, 7, 1, R, 0);
    }
    s += `<path d="M180 240 q20 -16 40 0 q-20 16 -40 0Z" fill="#e3577c"/><path d="M200 240 l-16 30 M200 240 l16 30" stroke="#e3577c" stroke-width="5" stroke-linecap="round"/>`;
    return s;
  }

  function bouquet(o, u, R, defs) {
    defs.add('dark'); defs.add('milk'); defs.add('white'); defs.add('gold');
    let s = shadow(200, 285, 110);
    s += `<path d="M120 120 L200 290 L280 120Z" fill="#f4c9d4"/><path d="M135 120 L200 290 L200 120Z" fill="#eab3c2"/>`;
    const pts = [[160, 110], [200, 95], [240, 110], [140, 140], [180, 135], [220, 135], [260, 140], [170, 70], [230, 70], [200, 52]];
    const ks = ['gold', 'dark', 'milk', 'white', 'gold', 'dark', 'gold', 'milk', 'white', 'gold'];
    pts.forEach(([x, y], i) => {
      s += `<path d="M${x - 8} ${y - 26} q-26 6 -12 30" fill="#6d9a46" opacity=".9"/>`;
    });
    pts.forEach(([x, y], i) => {
      const id = `${u}-b${i}`, k = ks[i];
      s += `<radialGradient id="${id}" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="${C[k][0]}"/><stop offset=".55" stop-color="${C[k][1]}"/><stop offset="1" stop-color="${C[k][2]}"/></radialGradient>`;
      s += `<circle cx="${x}" cy="${y}" r="22" fill="url(#${id})"/><circle cx="${x - 7}" cy="${y - 8}" r="6" fill="#fff" opacity=".3"/>`;
      if (k === 'gold') s += `<path d="M${x - 14} ${y} q14 8 28 0" stroke="#a77b25" stroke-width="1.2" fill="none"/>`;
    });
    s += `<path d="M178 200 q22 -18 44 0 q-22 18 -44 0Z" fill="#d6ad60"/><path d="M200 200 l-18 34 M200 200 l18 34" stroke="#d6ad60" stroke-width="6" stroke-linecap="round"/>`;
    return s;
  }

  function hamper(o, u, R, defs) {
    const bx = o.boxColor || '#3b1f14', rib = o.ribbon || '#d6ad60';
    defs.add('dark'); defs.add('milk'); defs.add('white'); defs.add('pink'); defs.add('gold');
    let s = shadow(200, 282, 160);
    // items poking out
    s += `<rect x="92" y="62" width="44" height="110" rx="6" fill="url(#${u}-dark)" transform="rotate(-12 114 117)"/>`;
    s += `<rect x="140" y="50" width="44" height="120" rx="6" fill="url(#${u}-white)" transform="rotate(-4 162 110)"/>`;
    s += `<rect x="226" y="56" width="44" height="116" rx="6" fill="url(#${u}-pink)" transform="rotate(8 248 114)"/>`;
    s += scatter(['almond', 'pista', 'cran'], 92, 62, 180, 50, 16, 1, R, 0);
    [[200, 112, 'gold'], [268, 120, 'milk'], [176, 128, 'gold']].forEach(([x, y, k], i) => {
      const id = `${u}-hb${i}`;
      s += `<radialGradient id="${id}" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="${C[k][0]}"/><stop offset=".55" stop-color="${C[k][1]}"/><stop offset="1" stop-color="${C[k][2]}"/></radialGradient><circle cx="${x}" cy="${y}" r="24" fill="url(#${id})"/>`;
    });
    // box
    s += `<rect x="60" y="150" width="280" height="124" rx="10" fill="${bx}"/>`;
    s += `<rect x="60" y="150" width="280" height="22" rx="8" fill="#000" opacity=".15"/>`;
    s += `<rect x="188" y="150" width="24" height="124" fill="${rib}"/>`;
    s += `<path d="M200 160 q-40 -36 -48 -6 q8 22 48 6Z M200 160 q40 -36 48 -6 q-8 22 -48 6Z" fill="${rib}" stroke="#a77b25"/>`;
    s += `<text x="270" y="232" text-anchor="middle" font-family="Cormorant Garamond, serif" font-style="italic" font-size="22" fill="${rib}">${escapeXml(o.label || 'With Love')}</text>`;
    return s;
  }

  function photo(o, u, R, defs) {
    defs.add('dark'); defs.add('white');
    let s = shadow(200, 272, 140);
    s += `<rect x="70" y="40" width="260" height="220" rx="16" fill="url(#${u}-dark)"/>`;
    s += `<rect x="88" y="58" width="224" height="184" rx="10" fill="url(#${u}-white)"/>`;
    s += `<circle cx="160" cy="130" r="26" fill="#d9a87e"/><path d="M118 220 q42 -64 84 0Z" fill="#c7866b"/>`;
    s += `<circle cx="240" cy="130" r="24" fill="#c98d6a"/><path d="M200 220 q40 -60 80 0Z" fill="#a8664c"/>`;
    s += `<path d="${heartPath(200, 96, 12)}" fill="#e3577c"/>`;
    s += `<text x="200" y="236" text-anchor="middle" font-family="Cormorant Garamond, serif" font-style="italic" font-size="20" fill="#5a3220">Your photo here</text>`;
    for (let i = 0; i < 8; i++) s += `<path d="M${60 + R() * 280} ${30 + R() * 240} l3 -8 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3Z" fill="#f2cf72" opacity=".9" class="spark"/>`;
    return s;
  }

  function jar(o, u, R, defs) {
    ['dark', 'milk', 'white', 'gold', 'pink'].forEach((k) => defs.add(k));
    let s = shadow(200, 284, 110);
    s += `<rect x="110" y="62" width="180" height="214" rx="30" fill="rgba(255,255,255,.35)" stroke="rgba(255,255,255,.9)" stroke-width="3"/>`;
    s += `<rect x="124" y="40" width="152" height="30" rx="8" fill="#d6ad60"/>`;
    const ks = ['dark', 'gold', 'milk', 'white', 'pink', 'gold', 'dark', 'milk', 'white', 'dark', 'gold', 'pink', 'milk', 'dark', 'gold'];
    let i = 0;
    for (let row = 0; row < 5; row++) for (let c = 0; c < 3; c++) {
      const x = 145 + c * 55 + (row % 2) * 10, y = 250 - row * 40, k = ks[i++ % ks.length], id = `${u}-j${i}`;
      s += `<radialGradient id="${id}" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="${C[k][0]}"/><stop offset=".55" stop-color="${C[k][1]}"/><stop offset="1" stop-color="${C[k][2]}"/></radialGradient><circle cx="${x}" cy="${y}" r="21" fill="url(#${id})"/>`;
    }
    s += `<rect x="124" y="74" width="10" height="190" rx="5" fill="#fff" opacity=".4"/>`;
    return s;
  }

  const R_MAP = { bars, hearts, balls, slab, letters, lolli, bouquet, hamper, photo, jar };

  function svg(spec, seed = 'x', extraClass = '') {
    const u = `a${++uidc}`, R = rng(seed + spec.type), defs = new Set();
    const body = (R_MAP[spec.type] || bars)(spec, u, R, defs);
    const d = [...defs].map((k) => lin(`${u}-${k}`, k, spec.type === 'slab' || spec.type === 'letters')).join('');
    return `<svg class="choco-svg ${extraClass}" viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true"><defs><filter id="blur"><feGaussianBlur stdDeviation="6"/></filter>${d}</defs>${body}</svg>`;
  }

  /* ---------- custom builder ---------- */
  function starPath(cx, cy, R1, R2) {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? R2 : R1, a = (Math.PI / 5) * i - Math.PI / 2;
      d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`;
    }
    return d + 'Z';
  }
  const SHAPES = {
    bar:    () => `M62 72 h276 a14 14 0 0 1 14 14 v128 a14 14 0 0 1 -14 14 h-276 a14 14 0 0 1 -14 -14 v-128 a14 14 0 0 1 14 -14Z`,
    heart:  () => heartPath(200, 150, 92),
    round:  () => `M200 40 a110 110 0 1 1 -0.1 0Z`,
    square: () => `M108 52 h184 a18 18 0 0 1 18 18 v164 a18 18 0 0 1 -18 18 h-184 a18 18 0 0 1 -18 -18 v-164 a18 18 0 0 1 18 -18Z`,
    star:   () => starPath(200, 156, 124, 54)
  };

  function custom(state) {
    const u = `c${++uidc}`, k = state.base, R = rng('custom' + state.tops.join('') + state.shape + k);
    const path = SHAPES[state.shape](), light = ['white', 'pink', 'mango', 'pista', 'orange', 'gold'].includes(k);
    let s = `<svg class="choco-svg custom-svg" viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><defs><filter id="${u}-bl"><feGaussianBlur stdDeviation="8"/></filter>`;
    s += `<radialGradient id="${u}-g" cx=".35" cy=".28" r=".85"><stop offset="0" stop-color="${C[k][0]}"/><stop offset=".55" stop-color="${C[k][1]}"/><stop offset="1" stop-color="${C[k][2]}"/></radialGradient>`;
    s += `<clipPath id="${u}-cl"><path d="${path}"/></clipPath></defs>`;
    s += `<ellipse cx="200" cy="282" rx="140" ry="12" fill="#000" opacity=".35" filter="url(#${u}-bl)"/>`;
    s += `<g class="cs-shape"><path d="${path}" fill="${C[k][2]}" transform="translate(5 8)"/>`;
    s += `<path d="${path}" fill="url(#${u}-g)"/>`;
    if (state.shape === 'bar') { s += `<g clip-path="url(#${u}-cl)" stroke="#000" stroke-opacity=".14" stroke-width="2">`; for (let i = 1; i < 4; i++) s += `<line x1="${48 + i * 76}" y1="60" x2="${48 + i * 76}" y2="240"/>`; s += `<line x1="40" y1="150" x2="360" y2="150"/></g>`; }
    s += `<path d="${path}" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="3" transform="translate(-2 -2)"/>`;
    s += `<g clip-path="url(#${u}-cl)">`;
    state.tops.forEach((t) => {
      for (let i = 0; i < 16; i++) s += topping(t, 50 + R() * 300, 40 + R() * 220, 2 + R() * 0.8, R);
    });
    s += `</g>`;
    if (state.text) {
      const fs = Math.max(26, 64 - state.text.length * 3);
      s += `<text x="200" y="${state.shape === 'heart' ? 150 : 162}" text-anchor="middle" font-family="Cormorant Garamond, Georgia, serif" font-style="italic" font-weight="700" font-size="${fs}" fill="${light ? '#4a2716' : '#f6e3bf'}" stroke="${light ? '#fff' : '#1f0f08'}" stroke-opacity=".35" stroke-width="1" class="cs-text">${escapeXml(state.text)}</text>`;
    }
    s += `</g></svg>`;
    return s;
  }
  function escapeXml(t) { return t.replace(/[<>&"']/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' }[c])); }

  function toppingIcon(t) {
    const R = rng(t);
    return `<svg viewBox="-12 -12 24 24" width="26" height="26">${topping(t, -3, -2, 1.3, R)}${topping(t, 4, 4, 1.1, R)}</svg>`;
  }

export const Art = { svg, custom, toppingIcon, C, BASE_NAMES, TOP, rng, escapeXml };
