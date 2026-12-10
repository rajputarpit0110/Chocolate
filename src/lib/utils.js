import { CONFIG } from '../config.js';

export const fmt = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
export const rand = (a, b) => a + Math.random() * (b - a);
export const isFinePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
export const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const phoneOk = (v) => v.replace(/\D/g, '').length >= 10;

export const waLink = (text) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;
export const mailLink = (subject, body = '') =>
  `mailto:${CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
export const contactLinks = {
  wa: waLink(`Hi ${CONFIG.brand}! I'd like to order some chocolates 🍫`),
  call: `tel:+${CONFIG.whatsapp}`,
  mail: mailLink('Chocolate order enquiry'),
  insta: `https://instagram.com/${CONFIG.instagram}`
};

/** Smoothly scroll to a section id, e.g. "#shop". */
export const scrollToId = (id) => document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' });
