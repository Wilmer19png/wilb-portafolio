// Historia (la puerta escondida detrás de «Apaga la luz»): un clip por pantalla, a pantalla completa.
// Cada escena se diagrama como el Inicio (titular partido, bloque de texto en mono, folio con barra y BLUR · FOCUS · LIT),
// y la variación es dónde cae cada bloque: siempre en las zonas oscuras del clip (cortinas, siluetas, sombras).
// Los textos viven en src/i18n (story.escenas.<id>). Los clips, en public/media/historia/<clip>-1080.mp4 / -720.mp4 / .jpg
//
// layout (ver src/styles/historia.css):
//   arriba     titular arriba, texto abajo a la izquierda, folio abajo a la derecha (como el Inicio)
//   cortinas   cada palabra del titular en una cortina; texto y folio abajo, dentro de las cortinas
//   invertida  texto y folio arriba en las cortinas; el titular cae al pie
//   franja     el texto baja por la franja oscura en diagonal; el folio angosto en el borde izquierdo
//   secuencia  varios planos en la misma pantalla (cada uno con su layout); se funden al terminar o al bajar
//   alma       un túnel de polaroids viejas: al bajar se avanza entre ellas (3D, parallax de profundidad).
//              Al tocar una se voltea y por detrás tiene una nota escrita a mano (story.escenas.alma.f<n>)
//   viaje      los cuatro planos del viaje en una sola página, como un pliego de revista:
//              grilla de planos + columna de texto con notas numeradas y el Play del corto
//
// tiempos: en un plano largo, el párrafo cambia con el clip (text, text2, text3… en i18n)

const clip = (name) => ({
  hd: `/media/historia/${name}-1080.mp4`,
  sd: `/media/historia/${name}-720.mp4`,
  poster: `/media/historia/${name}.jpg`,
});

// BLUR = despierto · FOCUS = intento ver el mundo · LIT = desde que salí
export const escenas = [
  { id: 'despierto', fase: 'blur', layout: 'arriba', ...clip('01-despierto') },
  // Secuencia: los dos planos del cuarto en una sola pantalla. Corren seguidos y se funden; al bajar se adelanta
  {
    id: 'cuarto', fase: 'focus', layout: 'secuencia',
    planos: [
      { id: 'ventana', layout: 'cortinas', ...clip('02-ventana') },
      { id: 'silueta', layout: 'invertida', ...clip('03-silueta') },
    ],
  },
  // Un plano largo (23 s, completo): el texto cambia mientras corre. tiempos = segundo en que entra cada texto (text, text2, text3)
  { id: 'lluvia', fase: 'focus', layout: 'franja', tiempos: [0, 8, 16], ...clip('04-lluvia') },
  // El cuarto y el alma: polaroids viejas en un túnel. Cada una: foto (img) y, en i18n, su pie (frente) y su nota (reverso).
  // TODO: las fotos y las notas definitivas las elige Wilmer; estas son provisionales
  {
    id: 'alma', fase: 'focus', layout: 'alma',
    fotos: [
      { id: 'f1', img: '/media/historia/01-despierto.jpg' },
      { id: 'f2', img: '/media/historia/02-ventana.jpg' },
      { id: 'f3', img: '/media/historia/retrato-1.webp' },
      { id: 'f4', img: '/media/historia/04-lluvia.jpg' },
      { id: 'f5', img: '/media/historia/03-silueta.jpg' },
      { id: 'f6', img: '/media/historia/retrato-2.webp' },
      { id: 'f7', img: '/media/historia/05-lanchas.jpg' },
      { id: 'f8', img: '/media/historia/portada-sd.webp' },
      { id: 'f9', img: '/media/historia/06-muelle.jpg' },
      { id: 'f10', img: '/media/historia/retrato-3.webp' },
      { id: 'f11', img: '/media/historia/07-playa.jpg' },
      { id: 'f12', img: '/media/historia/08-orilla.jpg' },
    ],
  },
  // El viaje: una sola página editorial con sus cuatro planos (los textos de cada uno en story.escenas.<id>)
  {
    id: 'viaje', fase: 'lit', layout: 'viaje',
    clips: [
      // Tramos seguidos del corto (segundos): lanchas 6.5–10.7 · muelle 13.4–16.4 · playa 23.1–27 · orilla 37.3–42.5
      { id: 'lanchas', ...clip('05-lanchas') },
      { id: 'muelle', ...clip('06-muelle') },
      { id: 'playa', ...clip('07-playa') },
      { id: 'orilla', ...clip('08-orilla') }, // el último lleva el Play del corto completo
    ],
  },
  // TODO: el clip de los dibujos (Wilmer lo envía)
  { id: 'arte', fase: 'lit', layout: 'arriba', pendiente: true },
  { id: 'suenos', fase: 'lit', layout: 'arriba', retratos: ['/media/historia/retrato-1.webp', '/media/historia/retrato-2.webp', '/media/historia/retrato-3.webp'] },
];

/** El corto completo del viaje: se abre con el Play del último plano del viaje (con sonido). */
export const pelicula = { src: '/media/historia/el-arte-de-observar.mp4', poster: '/media/historia/08-orilla.jpg' };
