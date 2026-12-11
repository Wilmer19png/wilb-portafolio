// Bloques HTML que se repiten entre páginas. Cada función recibe el contexto de la página:
// { page, lang, t(clave), url(id), alt, hrefs: { es, en } } y devuelve HTML.
// Las plantillas los llaman con <!--@nombre--> (plugins/i18n-pages.js).
import { projects, bySlug, loc } from '../data/projects.js';
import { esc, Tape, Grain, RakunEye, ButtonPrimary } from './atoms.js';
import { ChapterTitle, Credits, YouTubeLite, FieldLabel } from './molecules.js';
import { mediaFor } from '../data/media.js';
import { WHATSAPP } from '../data/contact.js';
import { Header, Footer, hasTone, HomeReel, WorksOverview, AllWorksPill, LogoIdent } from './organisms.js';
export * from './system.js';
export * from './historia.js';

// <head> común: título, descripción, enlaces entre idiomas (hreflang) y el tono guardado
export function head(ctx) {
  const project = ctx.page.project ? bySlug(ctx.page.project) : null;
  const TITLES = { home: 'home.title', trabajos: 'works.title', sobre: 'about.title', contacto: 'contact.title', privacidad: 'privacy.title', historia: 'story.title', sistema: 'system.title' };
  const name = project ? project.title : ctx.t(TITLES[ctx.page.id]);
  const title = ctx.page.id === 'home' ? name : `${name} · ${ctx.t('meta.siteName')}`;
  // El tono claro se aplica antes de pintar para que no parpadee
  const tone = hasTone(ctx)
    ? `<script>try{if(localStorage.getItem('wilb:tono')==='claro')document.documentElement.dataset.tono='claro'}catch(e){}</script>`
    : '';
  return `<script>document.documentElement.classList.add('js')</script>
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(ctx.t('meta.description'))}">
    <link rel="alternate" hreflang="es" href="${ctx.hrefs.es}">
    <link rel="alternate" hreflang="en" href="${ctx.hrefs.en}">
    <link rel="alternate" hreflang="x-default" href="${ctx.hrefs.es}">
    ${tone}`;
}

export const header = Header;
export const footer = Footer;

// Titular partido de cada página: <!--@title--> usa las claves <seccion>.left / .right
export function title(ctx) {
  const KEYS = { home: 'home', trabajos: 'works', sobre: 'about', contacto: 'contact', privacidad: 'privacy', sistema: 'system' };
  const k = KEYS[ctx.page.id];
  if (ctx.page.id === 'home') return ChapterTitle({ left: ctx.t('home.first'), right: ctx.t('home.last'), label: `${ctx.t('home.first')} ${ctx.t('home.last')}` });
  return ChapterTitle({ left: ctx.t(`${k}.left`), right: ctx.t(`${k}.right`) });
}

// Sobre mí: retrato en polaroid (sepia de marca, a color al pasar el mouse) con grano, frase editorial, texto, datos en mono,
// lo que hago en tres columnas y una cita que lleva a Contacto.
export function about(ctx) {
  const t = (k) => esc(ctx.t(`about.${k}`));
  const oficios = ['do1', 'do2', 'do3'];
  return `<article class="sobre">
    <div class="sobre__intro">
      <figure class="sobre__retrato" data-reveal>
        <div class="polaroid">
        ${Tape({ variant: 'marca' })}
        <span class="sobre__foto"><img src="/media/sobre/retrato-800.webp" srcset="/media/sobre/retrato-800.webp 800w, /media/sobre/retrato-1400.webp 1400w" sizes="(max-width: 760px) 92vw, 34vw" width="800" height="1067" alt="${t('portrait')}" decoding="async">${Grain()}</span>
        <figcaption class="polaroid__pie">Wil B</figcaption>
        </div>
      </figure>
      <div class="sobre__texto">
        <p class="sobre__lead" data-reveal style="--d:.1s">${t('lead')}</p>
        <p data-reveal style="--d:.18s">${t('body1')}</p>
        <p data-reveal style="--d:.24s">${t('body2')}</p>
      </div>
      <aside class="sobre__datos" data-reveal style="--d:.3s" aria-label="${t('facts')}">
        ${Credits({ items: [
          [ctx.t('about.origin'), ctx.t('about.originV')],
          [ctx.t('about.base'), ctx.t('about.baseV')],
          [ctx.t('about.craft'), ctx.t('about.craftV')],
          [ctx.t('about.studies'), ctx.t('about.studiesV')],
        ] })}
      </aside>
    </div>

    <section class="sobre__hago" aria-labelledby="sobre-hago">
      <h2 id="sobre-hago" class="sobre__h2" data-reveal>${t('doTitle')}</h2>
      <ol class="sobre__oficios">${oficios.map((k, i) => `
        <li data-reveal style="--d:${(i * 0.1).toFixed(1)}s"><span>0${i + 1}</span><b>${t(k)}</b><p>${t(`${k}Text`)}</p></li>`).join('')}
      </ol>
    </section>

    <section class="sobre__cierre" data-reveal>
      <p class="sobre__cita">“${t('quote')}”</p>
      ${ButtonPrimary({ label: ctx.t('about.cta'), href: ctx.url('contacto') })}
    </section>
  </article>`;
}

// Contacto: formulario a la izquierda; correo, redes y datos a la derecha.
// El idioma viaja como campo oculto para saber en qué idioma responder (brief §10b).
export function contact(ctx) {
  const t = (k) => esc(ctx.t(`contact.${k}`));
  const redes = [['Instagram', 'https://www.instagram.com/wil_sin.titulo/', '@wil_sin.titulo']];
  return `<div class="contacto">
    <form class="contacto__form" name="contacto" method="POST" data-netlify="true" data-contact-form
      data-ok="${t('ok')}" data-err="${t('err')}" novalidate>
      <p class="contacto__lead" data-reveal>${t('lead')}</p>
      <input type="hidden" name="form-name" value="contacto">
      <input type="hidden" name="idioma" value="${ctx.lang}">
      <div class="contacto__fila" data-reveal style="--d:.1s">
        ${FieldLabel({ id: 'c-nombre', label: ctx.t('contact.name'), autocomplete: 'name', required: true })}
        ${FieldLabel({ id: 'c-correo', label: ctx.t('contact.email'), type: 'email', autocomplete: 'email', required: true })}
      </div>
      <div data-reveal style="--d:.16s">${FieldLabel({ id: 'c-tipo', label: ctx.t('contact.subject') })}</div>
      <div data-reveal style="--d:.22s">${FieldLabel({ id: 'c-mensaje', label: ctx.t('contact.message'), multiline: true })}</div>
      <label class="contacto__acepto" data-reveal style="--d:.25s">
        <input type="checkbox" name="autorizo" value="si" required>
        <span>${t('consent')} <a href="${ctx.url('privacidad')}" target="_blank">${t('consentLink')}</a>.</span>
      </label>
      <div class="contacto__enviar" data-reveal style="--d:.28s">
        ${ButtonPrimary({ label: ctx.t('contact.send'), type: 'submit' })}
        <button class="contacto__whatsapp" type="button" data-whatsapp="${WHATSAPP}"
          data-wa-hello="${t('waHello')}" data-wa-project="${t('waProject')}" data-wa-message="${t('waMessage')}">${t('whatsapp')} <span aria-hidden="true">↗</span></button>
        <p class="contacto__aviso" role="status" aria-live="polite"></p>
      </div>
    </form>

    <aside class="contacto__info" data-reveal style="--d:.2s">
      ${Tape({ variant: 'marca' })}
      <p class="contacto__rec"><span class="contacto__punto" aria-hidden="true"></span>${t('rec')}</p>
      <div class="contacto__bloque">
        <span class="contacto__k">${t('email')}</span>
        <a class="contacto__mail" href="mailto:${t('mail')}">${t('mail')}</a>
      </div>
      <div class="contacto__bloque">
        <span class="contacto__k">${t('social')}</span>
        <ul class="contacto__redes">${redes.map(([r, href, user]) => `<li><a href="${href}" target="_blank" rel="me noopener">${r} · ${user} <span aria-hidden="true">↗</span></a></li>`).join('')}</ul>
      </div>
      ${Credits({ items: [
        [ctx.t('contact.where'), ctx.t('contact.whereV')],
        [ctx.t('contact.availability'), ctx.t('contact.availabilityV')],
      ] })}
    </aside>
  </div>`;
}

// Política de privacidad: tratamiento de los datos del formulario (Ley 1581 de 2012) y derechos de autor
export function privacy(ctx) {
  const t = (k) => ctx.t(`privacy.${k}`);
  const secciones = ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8'];
  return `<div class="legal">
    <p class="legal__lead" data-reveal>${esc(t('lead'))}</p>
    <p class="legal__fecha" data-reveal>${esc(t('updated'))}</p>
    ${secciones.map((k, i) => `<section class="legal__bloque" data-reveal style="--d:${(0.04 * i).toFixed(2)}s">
      <h2><span>${String(i + 1).padStart(2, '0')}</span>${esc(t(`${k}h`))}</h2>
      <div class="legal__texto">${t(`${k}p`).split('\n').map((p) => `<p>${esc(p).replace('{mail}', `<a href="mailto:${esc(ctx.t('contact.mail'))}">${esc(ctx.t('contact.mail'))}</a>`)}</p>`).join('')}</div>
    </section>`).join('')}
  </div>`;
}

export const homeReel = HomeReel;
export const logoIdent = LogoIdent;
export const worksOverview = WorksOverview;
export const allWorksPill = AllWorksPill;

// Página de un proyecto (ProjectTemplate, brief §2.3): titular partido, video a sangre (YouTube lite),
// sinopsis, créditos en mono, fotogramas en movimiento, lo que aprendí, «Una producción RAKÜN», anterior / siguiente.
export function project(ctx) {
  const i = projects.findIndex((p) => p.slug === ctx.page.project);
  const p = projects[i];
  const m = mediaFor(p.slug);
  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];
  const play = ctx.t('project.play');

  const video = m.reels
    ? `<div class="proyecto__reels">${m.reels.map((r, n) => YouTubeLite({ id: r.youtube, poster: r.poster, title: `${p.title} · Reel ${n + 1}`, playLabel: play, vertical: true })).join('')}</div>`
    : YouTubeLite({ id: p.youtube, poster: m.poster, title: p.title, playLabel: play });

  const clips = (m.clips ?? []).length
    ? `<section class="proyecto__cuadros" data-reveal aria-label="${esc(ctx.t('project.frames'))}">${m.clips.map((c) => `
        <div class="proyecto__cuadro"><video data-src="${c.sd}" muted loop playsinline preload="none" poster="${c.poster}" aria-hidden="true"></video>${Grain()}</div>`).join('')}
      </section>`
    : '';

  return `<article class="proyecto">
    ${ChapterTitle({ left: p.title, right: ctx.t(`categories.${p.category}`) })}
    <div class="proyecto__video" data-reveal style="--d:.2s">${video}</div>

    <div class="proyecto__cuerpo">
      <div class="proyecto__texto" data-reveal>
        <p class="proyecto__sinopsis">${esc(loc(p.summary, ctx.lang))}</p>
        ${p.description ? `<p class="proyecto__descripcion">${esc(loc(p.description, ctx.lang))}</p>` : ''}
      </div>
      <aside class="proyecto__creditos" data-reveal style="--d:.12s">
        ${Tape({ variant: 'marca' })}
        ${Credits({ items: [
          [ctx.t('project.format'), loc(p.format, ctx.lang)],
          [ctx.t('project.client'), loc(p.client, ctx.lang)],
          [ctx.t('project.year'), p.year ? String(p.year) : ''],
          [ctx.t('project.role'), loc(p.role, ctx.lang)],
        ] })}
      </aside>
    </div>

    ${clips}

    <section class="proyecto__aprendi" data-reveal>
      <h2>${esc(ctx.t('project.learned'))}</h2>
      ${p.learned ? `<p class="proyecto__aprendi-texto">${esc(loc(p.learned, ctx.lang))}</p>` : `<span class="todo">${esc(ctx.t('project.todoLearned'))}</span>`}
    </section>

    <p class="proyecto__rakun">${esc(ctx.t('project.production'))} RAKÜN ${RakunEye()}</p>

    <nav class="proyecto__nav" data-reveal aria-label="${esc(ctx.t('project.more'))}">
      <a href="${ctx.url(`proyecto:${prev.slug}`)}" rel="prev"><span>← ${esc(ctx.t('project.prev'))}</span><b>${esc(prev.title)}</b></a>
      <a href="${ctx.url(`proyecto:${next.slug}`)}" rel="next"><span>${esc(ctx.t('project.next'))} →</span><b>${esc(next.title)}</b></a>
    </nav>
  </article>`;
}
