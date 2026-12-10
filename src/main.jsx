import { createRoot } from 'react-dom/client';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
import { useGSAP } from '@gsap/react';
import './styles/style.css';

gsap.registerPlugin(ScrollTrigger, Flip, useGSAP);

const root = createRoot(document.getElementById('root'));

if (location.pathname.startsWith('/admin')) {
  // Admin panel: loaded separately so customers never download it
  document.body.classList.remove('is-loading');
  document.body.classList.add('admin-mode');
  document.title = 'Admin · Choko Berry';
  import('./admin/AdminApp.jsx').then(({ default: AdminApp }) => root.render(<AdminApp />));
} else {
  Promise.all([import('./App.jsx'), import('./store/ShopContext.jsx')]).then(([{ default: App }, { ShopProvider }]) =>
    root.render(<ShopProvider><App /></ShopProvider>));
}
