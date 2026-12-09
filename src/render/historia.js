// Historia: la página detrás de «Apaga la luz». Un clip por pantalla, diagramado como el Inicio con variaciones.
// Datos en src/data/historia.js, estilos en src/styles/historia.css, comportamiento en src/lib/historia.js.
// Sin granulado: los clips se ven limpios.
import { escenas, pelicula, librito } from '../data/historia.js';
import { esc, Folio } from './atoms.js';
import { ChapterTitle } from './molecules.js';

// El folio cuenta planos: una secuencia aporta uno por plano
const TOTAL = escenas.reduce((s, e) => s + (e.planos?.length ?? e.pliegos?.length ?? 1), 0);

// BLUR · FOCUS · LIT, con la fase de la escena encendida (como en el Inicio)
const fases = (fase) =>
  `<span class="escena__fases" aria-hidden="true">${['blur', 'focus', 'lit']
    .map((f) => `<span data-fase="${f}"${f === fase ? ' class="is-on"' : ''}>${f.toUpperCase()}</span>`)
    .join(' · ')}</span>`;

const control = (n, title, fase) => `<div class="escena__control" data-reveal style="--d:.3s">
      ${Folio({ n, total: TOTAL, title })}
      <span class="escena__progreso" aria-hidden="true"><span style="clip-path: inset(0 ${(100 - (n / TOTAL) * 100).toFixed(1)}% 0 0 round 999px)"></span></span>
      ${fases(fase)}
    </div>`;

const pad = (n) => String(n).padStart(2, '0');
// En una secuencia (data-plano) el clip no va en bucle: al terminar se funde con el siguiente plano
const video = (c, plano = false) =>
  `<video data-clip data-hd="${c.hd}" data-sd="${c.sd}" poster="${c.poster}" muted${plano ? ' data-plano' : ' loop'} playsinline preload="none" aria-hidden="true"></video>`;
const playBtn = (ctx) => `<button type="button" class="homereel__play escena__play" data-pelicula="${pelicula.src}" aria-label="${esc(ctx.t('story.playLabel'))}">
        <span class="homereel__nebula" aria-hidden="true"></span><span class="homereel__aro"></span>
        <span class="homereel__play-txt">${esc(ctx.t('story.play'))}</span>
      </button>`;

function fondo(e, ctx, plano) {
  // Las fotos, como polaroids sobre la mesa: marco crema con la franja de abajo más ancha y un giro leve cada una
  if (e.retratos) {
    return `<div class="escena__fondo escena__fondo--polaroids">${e.retratos
      .map((src, k) => `<figure class="recuerdo" style="--r:${['-6deg', '2.5deg', '-2deg'][k % 3]}"><img src="${src}" alt="" loading="lazy" decoding="async"></figure>`)
      .join('')}</div>`;
  }
  if (e.pendiente) {
    return `<div class="escena__fondo escena__fondo--pendiente"><span class="todo">${esc(ctx.t('story.todoDrawings'))}</span></div>`;
  }
  return `<div class="escena__fondo">
      ${video(e, plano)}
      <div class="escena__velo"></div>
    </div>`;
}

// Plano largo: los textos que se suceden mientras corre el clip, cada uno con su segundo de entrada
const textos = (e, t) => {
  if (!e.tiempos) return '';
  const lista = e.tiempos.map((s, k) => ({ s, txt: t(k ? `text${k + 1}` : 'text') }));
  return ` aria-live="polite" data-textos='${esc(JSON.stringify(lista))}'`;
};

// El cuarto y el alma: un túnel de polaroids. La pantalla queda fija mientras se baja y la cámara avanza en
// profundidad (--cam); cada foto vive a su distancia (--z) y a un lado del camino (--x, --y), así se pasa entre ellas.
// Cada polaroid es un botón: al tocarla se voltea (frente: la foto y su pie; reverso: la nota a mano).
function alma(e, n, ctx) {
  const t = (k) => ctx.t(`story.escenas.alma.${k}`);
  let semilla = 11;
  const azar = () => ((semilla = (semilla * 9301 + 49297) % 233280) / 233280) * 2 - 1; // fijo en cada build
  // Dispersas: lados casi alternos (a veces repiten), más abiertas y más arriba/abajo, giros más fuertes,
  // tamaños distintos (--s) y la distancia entre una y otra no es pareja
  let lado = -1;
  const fotos = e.fotos.map((f, k) => {
    lado = azar() > -0.55 ? -lado : lado;
    const x = (lado * (14 + Math.abs(azar()) * 32)).toFixed(1);
    const y = (azar() * 25).toFixed(1);
    const r = (azar() * 15).toFixed(1);
    const s = (0.8 + Math.abs(azar()) * 0.32).toFixed(2);
    const z = Math.round(-900 - k * 430 + azar() * 140);
    return `<button type="button" class="memoria" data-memoria style="--x:${x};--y:${y};--r:${r};--s:${s};--z:${z}" aria-pressed="false" aria-label="${esc(t(`${f.id}.pie`))}. ${esc(t('voltear'))}">
        <span class="memoria__giro">
        <span class="memoria__cara memoria__frente"><img src="${f.img}" alt=""><span class="memoria__pie">${esc(t(`${f.id}.pie`))}</span></span>
        <span class="memoria__cara memoria__reverso"><span class="memoria__nota">${esc(t(`${f.id}.nota`))}</span><span class="memoria__fecha">${esc(t(`${f.id}.pie`))}</span></span>
        </span>
      </button>`;
  });
  return `<section id="${e.id}" class="escena escena--alma" data-escena="${e.id}" data-alma aria-labelledby="titulo-alma">
    <div class="alma__fijo">
      ${ChapterTitle({ left: t('left'), right: t('right'), tag: 'h2', label: `${t('left')} ${t('right')}` }).replace('<h2', '<h2 id="titulo-alma"')}
      <div class="alma__inicio" data-alma-inicio><p class="alma__pista">${esc(t('hint'))}</p></div>
      <div class="alma__mundo">
      ${fotos.join('\n      ')}
      </div>
      <div class="alma__bruma" aria-hidden="true"></div>
      <p class="alma__final" data-alma-final>${esc(t('final'))}</p>
      <div class="alma__cuaderno" data-alma-cuaderno aria-hidden="true"><span></span><span class="cuaderno__espiral"></span><div class="cuaderno__tapa">${tapaCuaderno(ctx)}</div></div>
      <div class="escena__bio" data-reveal style="--d:.2s"><b>${esc(t('label'))}</b><p>${esc(t('text'))}</p></div>
      ${control(n, t('name'), e.fase)}
    </div>
  </section>`;
}

// El cuaderno: se abre al final del túnel de polaroids. Cada pliego es una pantalla con dos páginas y la espiral
// al centro. Las fotos están pegadas con cinta: al pasar el mouse su clip corre (data-hover); al tocarlas se
// levantan como una solapa y dejan ver lo escrito debajo (data-pieza). Textos en story.cuaderno.<pliego>.
const nota = (ctx, k) => (k === 'cocina' ? ctx.t('story.escenas.cocina.text3') : k.includes('.') ? ctx.t(`story.${k}`) : ctx.t(`story.escenas.alma.${k}.nota`));
const hoverVideo = (c) =>
  `<video data-hover data-hd="${c.hd}" data-sd="${c.sd}" poster="${c.poster}" muted loop playsinline preload="none" aria-hidden="true"></video>`;

/** Una foto pegada en la página. Con nota: al tocarla se voltea como una carta y por detrás está el reverso del
 *  papel fotográfico (la foto en espejo, apenas transparentada, con la nota a mano). pie: lo que va escrito al lado. */
function pieza(p, ctx, { pie = '', libre = false, extra = '', dorso = pie } = {}) {
  const lugar = libre ? '' : ` style="--l:${p.l};--t:${p.t};--w:${p.w};--r:${p.r ?? 0}deg;--a:${p.a ?? '16/9'}"`;
  const medio = p.hd ? hoverVideo(p) : `<img src="${p.img}" alt="" loading="lazy" decoding="async">`;
  const cinta = '<span class="pieza__cinta" aria-hidden="true"></span>';
  const frente = `<span class="pieza__cara pieza__frente">${medio}${extra}</span>`;
  const foto = p.nota
    ? `<button type="button" class="pieza__foto" data-pieza aria-pressed="false" aria-label="${esc(pie || dorso || p.id)}. ${esc(ctx.t('story.cuaderno.levantar'))}">
            <span class="pieza__giro">${frente}<span class="pieza__cara pieza__reverso"><img class="pieza__espejo" src="${p.poster ?? p.img}" alt="" loading="lazy" decoding="async"><span class="pieza__nota">${esc(nota(ctx, p.nota))}</span>${dorso ? `<span class="pieza__fecha">— ${dorso}</span>` : ''}</span></span>${cinta}
          </button>`
    : `<div class="pieza__foto"><span class="pieza__giro">${frente}</span>${cinta}</div>`;
  return `<figure class="pieza${libre ? ' pieza--libre' : ''}${p.polaroid ? ' pieza--polaroid' : ''}"${lugar}>
          <div class="pieza__marco">${foto}</div>
          ${pie ? `<figcaption>${pie}</figcaption>` : ''}
        </figure>`;
}

const mano = (p, txt) => `<p class="cuaderno__mano" style="--l:${p.l};--t:${p.t};--w:${p.w};--r:${p.r ?? 0}deg">${esc(txt)}</p>`;

const boceto = (p) => `<img class="cuaderno__boceto" src="${p.boceto}" alt="" loading="lazy" decoding="async" style="--l:${p.l};--t:${p.t};--w:${p.w};--r:${p.r ?? 0}deg">`;

// La página: el cabezal (marca y número de pliego), lo de adentro y el folio de abajo
const pagina = (lado, cabeza, cuerpo, pie = '') => `<div class="cuaderno__pagina cuaderno__pagina--${lado}">
        <header class="cuaderno__cabezal">${cabeza}</header>
        <div class="cuaderno__hoja">${cuerpo}</div>
        ${pie ? `<footer class="cuaderno__pie">${pie}</footer>` : ''}
      </div>`;

function pliegoContenido(pl, ctx) {
  const c = (k) => esc(ctx.t(`story.cuaderno.${pl.id}.${k}`));
  const pieDe = (p) => esc(ctx.t(p.nota === 'cocina' ? 'story.escenas.cocina.label' : p.nota.includes('.') ? `story.${p.nota}Pie` : `story.escenas.alma.${p.nota}.pie`));
  const marca = esc(ctx.t('story.cuaderno.marca'));
  const titulo = `<h3 class="cuaderno__titulo"><span>${c('left')}</span> <em>${c('right')}</em></h3>`;
  const piezas = (lista) => lista.map((p) => (p.mano ? mano(p, ctx.t(`story.cuaderno.${pl.id}.${p.mano}`)) : p.boceto ? boceto(p) : pieza(p, ctx, { pie: p.pie ? c(p.pie) : pieDe(p) }))).join('\n        ');

  if (pl.id === 'vivido') {
    return [
      pagina('izq', `<span>${marca}</span><span>${c('kicker')}</span>`,
        `<div class="cuaderno__bloque">${titulo}<p class="cuaderno__entradilla">${c('intro')}</p><p class="cuaderno__instruccion">${c('uso')}</p></div>
        ${piezas(pl.izq)}`),
      pagina('der', `<span>${c('seccion')}</span><span>01</span>`, piezas(pl.der)),
    ];
  }
  if (pl.id === 'ordeno') {
    const coc = (k) => esc(ctx.t(`story.escenas.cocina.${k}`));
    return [
      pagina('izq', `<span>${marca}</span><span>${c('kicker')}</span>`,
        `<div class="cuaderno__bloque">${titulo}</div>
        ${piezas(pl.izq)}
        <ol class="cuaderno__lista"><li>${coc('text')}</li><li>${coc('text2')}</li></ol>`),
      pagina('der', `<span>${c('seccion')}</span><span>02</span>`,
        `<article class="cuaderno__escrito"><h4>${c('escritoTitulo')}</h4><p>${c('p1')}</p><p>${c('p2')}</p></article>
        ${piezas(pl.der)}`),
    ];
  }
  if (pl.id === 'redes') {
    return [
      pagina('izq', `<span>${marca}</span><span>${c('kicker')}</span>`,
        `<div class="cuaderno__bloque">${titulo}<p class="cuaderno__entradilla">${c('intro')}</p></div>
        ${piezas(pl.izq)}`),
      pagina('der', `<span>${c('seccion')}</span><span>03</span>`,
        `<article class="cuaderno__escrito redes__escrito"><h4>${c('escritoTitulo')}</h4><p>${c('p1')}</p><p>${c('p2')}</p></article>
        ${piezas(pl.der)}`),
    ];
  }
  if (pl.id === 'afectos') {
    return [
      pagina('izq', `<span>${marca}</span><span>${c('kicker')}</span>`,
        `<div class="cuaderno__bloque">${titulo}</div>
        ${piezas(pl.izq)}`),
      pagina('der', `<span>${c('seccion')}</span><span>05</span>`,
        piezas(pl.der)),
    ];
  }
  if (pl.id === 'viaje') {
    const t = (id, k) => ctx.t(`story.escenas.${id}.${k}`);
    const v = (k) => esc(t('viaje', k));
    const fig = ctx.t('story.fig');
    const figura = (cl, k, extra = '') => `<div class="viaje__fig viaje__fig--${k + 1}">${pieza(cl, ctx, { libre: true, extra, dorso: esc(t(cl.id, 'label')) })}
          <p class="viaje__leyenda"><b>${esc(fig)} ${pad(k + 1)} · ${esc(t(cl.id, 'label'))}</b> ${esc(t(cl.id, 'text'))}</p></div>`;
    const [a, b, d3, d] = pl.clips;
    return [
      pagina('izq', `<span>${v('revista')}</span><span>${v('numero')}</span>`,
        `<div class="viaje__fotos">${figura(a, 0)}${figura(b, 1)}${figura(d3, 2)}</div>`),
      pagina('der', `<span>${v('seccion')}</span><span>${v('label')}</span>`,
        `<div class="viaje__texto">
          <h3 class="viaje__titulo"><span>${v('left')}</span> <em>${v('right')}</em></h3>
          <p class="viaje__entradilla">${v('dek')}</p>
          <p class="viaje__firma">${v('firma')}</p>
          <div class="viaje__cuerpo"><p>${v('p1')}</p><p>${v('p2')}</p><p>${v('p3')}</p></div>
          <div class="viaje__cierre">
            <blockquote class="viaje__cita"><p>${v('cita')}</p></blockquote>
            ${figura(d, 3, `${playBtn(ctx)}<small class="viaje__corto">${esc(ctx.t('story.filmHint'))}</small>`)}
          </div>
        </div>`),
    ];
  }
  if (pl.id === 'librito') {
    return [
      pagina('izq', `<span>${marca}</span><span>${c('kicker')}</span>`,
        `<div class="cuaderno__poema">${titulo}${libritoNota(ctx)}</div>
        <div class="cuaderno__origen"><p class="cuaderno__mano cuaderno__mano--libre">${esc(ctx.t('story.escenas.alma.f12.nota'))}</p><p class="cuaderno__identidad">${esc(ctx.t('story.cuaderno.artista.final'))}</p><small>— ${esc(ctx.t('story.escenas.alma.f12.pie'))}</small></div>`),
      pagina('der', `<span>${c('seccion')}</span><span>07</span>`,
        `<div class="librito-mesa">
          <button type="button" class="librito-cerrado" data-abrir-librito aria-haspopup="dialog" aria-label="${c('abrirLabel')}">
            ${tapa(ctx)}
          </button>
          <p class="cuaderno__mano cuaderno__mano--libre librito-mesa__pista">${c('abrir')}</p>
        </div>`),
    ];
  }
  // artista: el poema (que me gusta muchísimo) completo en la página izquierda, a dos columnas; en la derecha, sola
  // y al centro, la nota a mano sobre dibujar anatomía
  const estrofas = ctx.t(`story.cuaderno.${pl.id}.poema`).split(/\n\n/).map((e) => `<p>${esc(e)}</p>`);
  const dek = esc(ctx.t(`story.cuaderno.${pl.id}.dek`)).replace(/\{(.+?)\}/, '<mark>$1</mark>');
  return [
    pagina('izq', `<span>${marca}</span><span>${c('kicker')}</span>`,
      `<div class="cuaderno__poema">${titulo}<p class="poema__dek">${dek}</p><div class="poema__versos poema__versos--cols">${estrofas.join('')}<p class="cuaderno__autor">${c('autor')}</p></div></div>`),
    pagina('der', `<span>${c('seccion')}</span><span>06</span>`,
      `<div class="poema__frase"><p class="cuaderno__mano cuaderno__mano--libre">${c('notaDibujo')}</p></div>`),
  ];
}

// El librito: la nota (en el pliego y al lado del librito abierto) y su tapa (escaneo o, mientras llega, un título)
const libritoNota = (ctx) => {
  const c = (k) => esc(ctx.t(`story.cuaderno.librito.${k}`));
  return `<div class="librito-nota"><p>${c('n1')}</p><p>${c('n2')}</p><p>${c('n3')}</p><p class="librito-nota__firma">${c('firma')}</p></div>`;
};
const tapa = (ctx, src = librito.portada) => src
  ? `<img src="${src}" alt="" loading="lazy" decoding="async">`
  : `<span class="librito__tapa-vacia"><b>${esc(ctx.t('story.cuaderno.librito.nombre'))}</b><small>${esc(ctx.t('story.cuaderno.librito.pendiente'))}</small></span>`;

/** El librito abierto en grande: pliegos [—, tapa], [1, 2], [3, 4]…, [contratapa, —] y la nota al lado. */
function libritoCapa(ctx) {
  const c = (k) => esc(ctx.t(`story.cuaderno.librito.${k}`));
  const pag = (contenido, extra = '') => `<div class="librito__pagina${extra}">${contenido}</div>`;
  const er = librito.errata;
  // el círculo a mano alrededor de la errata (se dibuja al llegar a su pliego)
  const errata = (src) => (er && src === er.src
    ? `<svg class="librito__errata" style="--l:${er.l};--t:${er.t};--w:${er.w};--h:${er.h}" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M58 3 C30 1 4 7 4 20 C4 33 32 38 56 37 C82 36 97 29 96 18 C95 8 76 2 50 4 C40 5 33 7 29 9"/></svg>`
    : '');
  const papel = (src) => (er?.nota && src === er.nota.src
    ? `<div class="librito__papel" style="--l:${er.nota.l};--t:${er.nota.t};--w:${er.nota.w};--r:${er.nota.r}deg"><span class="pieza__cinta" aria-hidden="true"></span><p class="librito__papel-marca">← ${c('errataMarca')}</p><p>${c('errata1')}</p><p>${c('errata2')}</p></div>`
    : '');
  const interior = (src, k) => pag(src ? `<img src="${src}" alt="" loading="lazy" decoding="async">${errata(src)}${papel(src)}` : `<span class="librito__vacia">${c('pagina')} ${k + 1}<small>${c('pendiente')}</small></span>`);
  const pliegos = [[pag('', ' is-nada'), pag(tapa(ctx), ' librito__pagina--tapa')]];
  for (let k = 0; k < librito.paginas.length; k += 2) pliegos.push([interior(librito.paginas[k], k), interior(librito.paginas[k + 1], k + 1)]);
  pliegos.push([pag(librito.contraportada ? `<img src="${librito.contraportada}" alt="">` : '', ' librito__pagina--tapa librito__pagina--contra'), pag('', ' is-nada')]);
  return `<div class="librito-capa" data-librito-capa hidden role="dialog" aria-modal="true" aria-label="${c('name')}">
    <div class="librito-capa__libro">
      <div class="librito__lado librito__lado--izq">${pliegos.map((p) => p[0]).join('')}</div>
      <div class="librito__lado librito__lado--der">${pliegos.map((p) => p[1]).join('')}</div>
    </div>
    <aside class="librito-capa__nota">
      <p class="librito-capa__kicker">${c('seccion')} · ${c('nombre')}</p>
      <h2 class="cuaderno__titulo"><span>${c('left')}</span> <em>${c('right')}</em></h2>
      ${libritoNota(ctx)}
      <div class="librito-capa__pasar">
        <button type="button" class="cuaderno__pasar" data-hojear="-1" aria-label="${c('anterior')}">←</button>
        <span data-librito-cuenta></span>
        <button type="button" class="cuaderno__pasar" data-hojear="1" aria-label="${c('siguiente')}">→</button>
      </div>
    </aside>
    <button type="button" class="historia__cerrar" data-cerrar-librito>${esc(ctx.t('story.close'))}</button>
  </div>`;
}

// La tapa del cuaderno, cerrado: cartón oscuro con una etiqueta y el título
function tapaCuaderno(ctx) {
  const t = (k) => esc(ctx.t(`story.cuaderno.tapa.${k}`));
  return `<div class="cuaderno__tapa-cara"><div class="cuaderno__etiqueta">
          <p class="cuaderno__etiqueta-kicker">${t('kicker')}</p>
          <p class="cuaderno__etiqueta-titulo"><span>${t('left')}</span> <em>${t('right')}</em></p>
          <p class="cuaderno__etiqueta-firma">${t('firma')}</p>
        </div></div>`;
}

// Una sola pantalla: las páginas izquierdas apiladas a un lado de la espiral y las derechas al otro; se ve el
// pliego activo. Al pasar de pliego una hoja gira sobre la espiral (src/lib/historia.js). En celular no hay giro:
// las páginas van una bajo la otra en su orden (--o).
function cuaderno(e, n, ctx) {
  const lados = { izq: [], der: [] };
  const controles = [];
  e.pliegos.forEach((pl, k) => {
    // los bocetos sueltos de un pliego con diagramación propia (pl.bocetos.izq / .der) van al fondo de su hoja
    const conBocetos = (html, lado) => (pl.bocetos?.[lado] ? html.replace('<div class="cuaderno__hoja">', `<div class="cuaderno__hoja">${pl.bocetos[lado].map(boceto).join('')}`) : html);
    const [izq, der] = pliegoContenido(pl, ctx).map((html, j) => conBocetos(html, j ? 'der' : 'izq'));
    const marca = (html, lado, o) => html.replace(`class="cuaderno__pagina cuaderno__pagina--${lado}"`,
      `class="cuaderno__pagina cuaderno__pagina--${lado}" data-pliego="${k + 1}" style="--o:${o}"${pl.id === 'viaje' && lado === 'izq' ? ' id="viaje"' : ''}`);
    lados.izq.push(marca(izq, 'izq', 2 * k));
    lados.der.push(marca(der, 'der', 2 * k + 1));
    const name = ctx.t(`story.cuaderno.${pl.id}.name`);
    controles.push(`<div class="cuaderno__folio" data-pliego="${k + 1}">${control(n + k, name, pl.fase)}</div>`);
  });
  // el pliego 0 es el cuaderno cerrado: a la izquierda nada, a la derecha la tapa. Se abre solo al llegar
  lados.izq.unshift('<div class="cuaderno__pagina cuaderno__pagina--izq cuaderno__pagina--nada is-activa" data-pliego="0" aria-hidden="true"></div>');
  lados.der.unshift(`<div class="cuaderno__pagina cuaderno__pagina--der cuaderno__tapa is-activa" data-pliego="0" style="--o:-1">${tapaCuaderno(ctx)}</div>`);
  controles.unshift(`<div class="cuaderno__folio is-activa" data-pliego="0">${control(n, ctx.t('story.cuaderno.tapa.name'), e.pliegos[0].fase)}</div>`);
  const t = (k) => esc(ctx.t(`story.cuaderno.${k}`));
  return `<section id="cuaderno" class="escena escena--cuaderno" data-escena="cuaderno" data-cuaderno aria-label="${t('titulo')}" aria-roledescription="${t('rol')}">
    <div class="cuaderno__libro" data-libro>
      <div class="cuaderno__lado cuaderno__lado--izq">${lados.izq.join('')}</div>
      <div class="cuaderno__espiral" aria-hidden="true"></div>
      <div class="cuaderno__lado cuaderno__lado--der">${lados.der.join('')}</div>
    </div>
    <div class="cuaderno__control">
      <button type="button" class="cuaderno__pasar" data-pasar="-1" aria-label="${t('anterior')}" disabled>←</button>
      <div class="cuaderno__folios" aria-live="polite">${controles.join('')}</div>
      <button type="button" class="cuaderno__pasar" data-pasar="1" aria-label="${t('siguiente')}">→</button>
    </div>
  </section>`;
}

/** Una escena: su clip a pantalla completa con titular, texto y folio. En una secuencia es un plano (div). */
function escena(e, n, ctx, { plano = false, activo = false } = {}) {
  const t = (k) => ctx.t(`story.escenas.${e.id}.${k}`);
  const tag = plano ? 'div' : 'section';
  return `<${tag} id="${e.id}" class="escena escena--${e.layout}${activo ? ' is-activo' : ''}" data-escena="${e.id}" aria-label="${esc(t('name'))}">
    ${fondo(e, ctx, plano)}
    ${ChapterTitle({ left: t('left'), right: t('right'), tag: 'h2', label: `${t('left')} ${t('right')}` })}
    <div class="escena__bio" data-reveal style="--d:.2s"><b>${esc(t('label'))}</b><p${textos(e, t)}>${esc(t('text'))}</p></div>
    ${control(n, t('name'), e.fase)}
  </${tag}>`;
}

// Secuencia: varios planos en la misma pantalla. Corren seguidos y se funden; al bajar se adelanta al siguiente
function secuencia(e, n, ctx) {
  return `<section id="${e.id}" class="escena escena--secuencia" data-secuencia>
    ${e.planos.map((p, k) => escena({ fase: e.fase, ...p }, n + k, ctx, { plano: true, activo: k === 0 })).join('\n    ')}
  </section>`;
}

/** <!--@story-->: la entrada, las escenas y la salida («Enciende la luz»). */
export function story(ctx) {
  const t = (k) => esc(ctx.t(`story.${k}`));
  let n = 0;
  const cuerpo = escenas.map((e) => {
    const k = n + 1;
    n += e.planos?.length ?? e.pliegos?.length ?? 1;
    if (e.layout === 'cuaderno') return cuaderno(e, k, ctx);
    if (e.layout === 'alma') return alma(e, k, ctx);
    if (e.planos) return secuencia(e, k, ctx);
    return escena(e, k, ctx);
  });
  return `<div class="historia" data-historia>
  <header class="historia__barra">
    <a href="${ctx.url('home')}">${t('brand')}</a>
    <a href="${ctx.url('home')}" class="historia__luz"><i aria-hidden="true"></i>${t('lightsOn')}</a>
  </header>

  <section class="escena escena--entrada" data-linterna aria-label="${t('first')} ${t('last')}">
    <div class="escena__fondo">
      ${video(escenas.find((e) => e.id === 'lluvia'))}
      <div class="oscuro__noche" aria-hidden="true"></div>
      <div class="escena__portada" data-reveal>
        <img src="/media/historia/portada.webp" srcset="/media/historia/portada-sd.webp 825w, /media/historia/portada.webp 1200w" sizes="(max-width: 900px) 100vw, 75vh" alt="${t('portrait')}" fetchpriority="high" decoding="async">
      </div>
      <div class="escena__velo"></div>
    </div>
    <div class="portada__col">
      <p class="portada__kicker" data-reveal>${t('kicker')}</p>
      ${ChapterTitle({ left: ctx.t('story.first'), right: ctx.t('story.last'), label: ctx.t('story.fullName') })}
      <p class="portada__nombre" data-reveal style="--d:.1s">${t('fullName')}</p>
      <div class="escena__bio" data-reveal style="--d:.2s"><b>${t('label')}</b><p>${t('intro')}</p></div>
      <dl class="portada__ficha" data-reveal style="--d:.25s">
        ${[1, 2, 3].map((k) => `<div><dt>${t(`f${k}k`)}</dt><dd>${t(`f${k}v`)}</dd></div>`).join('')}
      </dl>
      <div class="escena__control" data-reveal style="--d:.3s">
        ${Folio({ n: 0, total: TOTAL, title: ctx.t('story.start') })}
        <span class="escena__progreso" aria-hidden="true"></span>
        ${fases('')}
      </div>
      <p class="escena__baja" aria-hidden="true">${t('down')} ↓ <span class="oscuro__pista"><span class="oscuro__mouse">· ${t('oscuroPista')}</span><span class="oscuro__tacto">· ${t('oscuroPistaTacto')}</span></span></p>
    </div>
  </section>

  ${cuerpo.join('\n  ')}

  <a class="historia__salida" href="${ctx.url('home')}">
    <span>${t('lightsOn')}</span><small>${t('back')} →</small>
  </a>
  ${libritoCapa(ctx)}
  <div class="historia__pelicula" data-pelicula-capa hidden>
    <video controls playsinline preload="none" poster="${pelicula.poster}"></video>
    <button type="button" class="historia__cerrar" data-cerrar-pelicula>${t('close')}</button>
  </div>
</div>`;
}
