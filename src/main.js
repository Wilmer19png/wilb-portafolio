// Entrada común de todas las páginas.
import '@fontsource/anton-sc/400.css';
import '@fontsource-variable/space-grotesk/wght.css';
import '@fontsource/space-mono/400.css';
import '@fontsource/space-mono/700.css';
import { currentLang } from './lib/i18n.js';
import { mountAll } from './lib/logo/mount';
import { initUI } from './lib/ui.js';
import { reveal } from './lib/reveal.js';
import { initLightsOff } from './lib/ident.js';

mountAll();
initUI();
initLightsOff();

// Historia: primero la apertura con el logo en el televisor; la página entra después
const ident = document.querySelector('[data-ident]');
if (ident) import('./lib/ident.js').then((m) => m.runIdent(ident)).then(() => reveal());
else reveal();

// Cada página carga solo lo que usa
const reel = document.querySelector('[data-homereel]');
if (reel) {
  import('./lib/home-reel.js').then((m) => m.initHomeReel(reel));
  import('./lib/paint.js').then((m) => m.initPaint(reel, m.PRESETS.home));
} else if (!document.querySelector('[data-ident]')) {
  // Resto de páginas: textos, logo y fondo granulado
  import('./lib/paint.js').then((m) => m.initPaint(document.body, m.PRESETS.pages));
}
const historia = document.querySelector('[data-historia]');
if (historia) import('./lib/historia.js').then((m) => m.initHistoria(historia));
const works = document.querySelector('[data-works]');
if (works) {
  import('./lib/works.js').then((m) => {
    m.initWorkCards(works);
    const pill = document.querySelector('[data-filtros]');
    if (pill) m.initFilters(pill, works);
  });
}
if (document.querySelector('.youtubelite, video[data-src]')) {
  import('./lib/project.js').then((m) => { m.initYouTubeLite(); m.initClips(); });
}

const KEY = 'wilb:lang';
const lang = currentLang();

// Recordar el idioma cuando la persona lo cambia a mano (brief §10b)
document.addEventListener('click', (e) => {
  const link = e.target.closest('[data-lang-switch]');
  if (link) {
    try { sessionStorage.setItem(KEY, link.getAttribute('hreflang')); } catch {}
  }
});

// Primera visita al inicio: si el navegador no está en español, pasar a inglés.
// Solo en la portada y solo una vez por visita; un enlace compartido siempre se respeta.
const onHome = location.pathname === '/' || location.pathname === '/en/';
let saved = null;
try { saved = sessionStorage.getItem(KEY); } catch {}
if (onHome && !saved) {
  const wanted = (navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en';
  try { sessionStorage.setItem(KEY, wanted); } catch {}
  if (wanted !== lang) {
    const alt = document.querySelector(`link[rel="alternate"][hreflang="${wanted}"]`);
    if (alt) location.replace(alt.getAttribute('href'));
  }
}

// Contacto: validación simple en el navegador (el envío real lo hace Netlify Forms)
const form = document.querySelector('[data-contact-form]');
if (form) {
  form.addEventListener('submit', (e) => {
    const aviso = form.querySelector('.contacto__aviso');
    const ok = form.elements['c-nombre'].value.trim() && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.elements['c-correo'].value) && form.elements.autorizo.checked;
    aviso.textContent = ok ? form.dataset.ok : form.dataset.err;
    aviso.className = `contacto__aviso ${ok ? 'is-ok' : 'is-err'}`;
    if (!ok || location.hostname === 'localhost') e.preventDefault();
  });

  // WhatsApp: abre el chat con un mensaje armado con lo que la persona escribió en el formulario
  const wa = form.querySelector('[data-whatsapp]');
  wa?.addEventListener('click', () => {
    const v = (id) => form.elements[id].value.trim();
    const d = wa.dataset;
    const lines = [
      v('c-nombre') ? `${d.waHello} ${v('c-nombre')}.` : d.waHello.replace(/,?\s*\S+$/, '.'),
      v('c-tipo') && `${d.waProject}: ${v('c-tipo')}`,
      v('c-mensaje') && `${d.waMessage}: ${v('c-mensaje')}`,
    ].filter(Boolean);
    window.open(`https://wa.me/${d.whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
  });
}
