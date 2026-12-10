import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { CONFIG } from '../config.js';
import { useShop } from '../store/ShopContext.jsx';
import { contactLinks, mailLink, phoneOk, waLink } from '../lib/utils.js';
import { confetti } from '../lib/fx.js';
import Field from './Field.jsx';

const OCCASIONS = ['Wedding', 'Diwali / Festival', 'Corporate', 'Birthday / Party', 'Rakhi', 'Eid', 'Other'];

export default function Bulk() {
  const { toast } = useShop();
  const root = useRef(null);
  const [f, setF] = useState({ bName: '', bPhone: '', bOcc: OCCASIONS[0], bQty: '', bDate: '', bMsg: '' });
  const [err, setErr] = useState({});
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useGSAP(() => {
    gsap.from('.tiers li', { y: 40, opacity: 0, stagger: 0.12, duration: 0.8, scrollTrigger: { trigger: '.tiers', start: 'top 88%' } });
    gsap.from('.ccard', { y: 30, opacity: 0, stagger: 0.08, duration: 0.7, scrollTrigger: { trigger: '.contact-cards', start: 'top 90%' } });
    gsap.from('.bulk-form', { y: 80, opacity: 0, rotation: 2, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.bulk-form', start: 'top 85%' } });
  }, { scope: root });

  const submit = (e) => {
    e.preventDefault();
    const errors = { bName: f.bName.trim().length < 2, bPhone: !phoneOk(f.bPhone), bQty: !(+f.bQty >= 1) };
    setErr(errors);
    if (Object.values(errors).some(Boolean)) { toast('Please fill in name, phone & quantity'); return; }
    const msg = `📦 *Bulk Order Enquiry: ${CONFIG.brand}*\n\n👤 ${f.bName.trim()}\n📞 ${f.bPhone.trim()}\n🎉 Occasion: ${f.bOcc}\n🔢 Boxes: ${f.bQty}\n📅 Needed by: ${f.bDate || 'Flexible'}\n📝 ${f.bMsg.trim() || '-'}`;
    const via = e.nativeEvent.submitter?.dataset.via || 'wa';
    if (via === 'mail') location.href = mailLink('Bulk order enquiry', msg.replace(/\*/g, ''));
    else window.open(waLink(msg), '_blank');
    toast('Thank you! We\'ll get back to you shortly 💛');
    confetti(60);
  };

  const cards = [
    ['💬', 'WhatsApp', CONFIG.phoneDisplay, contactLinks.wa, true],
    ['📞', 'Call us', CONFIG.phoneDisplay, contactLinks.call],
    ['✉️', 'Email', CONFIG.email, contactLinks.mail],
    ['📸', 'Instagram', '@' + CONFIG.instagram, contactLinks.insta, true]
  ];

  return (
    <section className="bulk" id="bulk" ref={root}>
      <div className="container bulk-grid">
        <div className="bulk-copy">
          <p className="eyebrow dark"><span className="line" /> Bulk &amp; Corporate Orders</p>
          <h2 className="sec-title">Planning something <em>big?</em></h2>
          <p className="sec-sub">Weddings, return gifts, Diwali and corporate hampers, birthday party favours, or custom branded chocolates. We make bulk orders with your names, logos and colours.</p>
          <ul className="tiers">
            <li><strong>25+</strong><span>boxes</span><em>Special pricing</em></li>
            <li><strong>50+</strong><span>boxes</span><em>Custom packaging</em></li>
            <li><strong>100+</strong><span>boxes</span><em>Logo &amp; branding</em></li>
          </ul>
          <div className="contact-cards">
            {cards.map(([ic, l, v, href, ext]) => (
              <a key={l} className="ccard" href={href} data-magnetic {...(ext ? { target: '_blank', rel: 'noopener' } : {})}>
                <i>{ic}</i><span><small>{l}</small><b>{v}</b></span>
              </a>
            ))}
          </div>
        </div>
        <form className="bulk-form" noValidate onSubmit={submit}>
          <h3>Bulk order enquiry</h3>
          <p className="form-note">Tell us what you need and we'll reply within a few hours.</p>
          <Field id="bName" label="Your name" value={f.bName} onChange={set('bName')} error={err.bName} />
          <Field id="bPhone" label="Phone / WhatsApp" type="tel" value={f.bPhone} onChange={set('bPhone')} error={err.bPhone} />
          <div className="field-row">
            <Field id="bOcc" label="Occasion" as="select" fixed value={f.bOcc} onChange={set('bOcc')}>
              {OCCASIONS.map((o) => <option key={o}>{o}</option>)}
            </Field>
            <Field id="bQty" label="No. of boxes" type="number" min="1" value={f.bQty} onChange={set('bQty')} error={err.bQty} />
          </div>
          <Field id="bDate" label="Needed by" type="date" fixed value={f.bDate} onChange={set('bDate')} />
          <Field id="bMsg" label="Details: flavours, budget, branding" as="textarea" rows={3} value={f.bMsg} onChange={set('bMsg')} />
          <div className="form-actions">
            <button type="submit" className="btn btn-dark" data-via="wa" data-magnetic><span>Send on WhatsApp</span></button>
            <button type="submit" className="btn btn-outline-dark" data-via="mail" data-magnetic><span>Send by Email</span></button>
          </div>
        </form>
      </div>
    </section>
  );
}
