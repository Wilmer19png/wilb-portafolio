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
//   cuaderno   el cuaderno al final del túnel: pliegos de dos páginas con las fotos pegadas (ver abajo)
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
      { id: 'f13', img: '/media/historia/cuarto.webp' },
      { id: 'f1', img: '/media/historia/01-despierto.jpg' },
      { id: 'f3', img: '/media/historia/retrato-1.webp' },
      { id: 'f4', img: '/media/historia/04-lluvia.jpg' },
      { id: 'f5', img: '/media/historia/03-silueta.jpg' },
      { id: 'f6', img: '/media/historia/retrato-2.webp' },
      { id: 'f14', img: '/media/historia/cocina.jpg' },
      { id: 'f15', img: '/media/historia/09-redes.jpg' },
      { id: 'f16', img: '/media/historia/10-vuelvo.jpg' },
      { id: 'f7', img: '/media/historia/05-lanchas.jpg' },
      { id: 'f8', img: '/media/historia/portada-sd.webp' },
      { id: 'f9', img: '/media/historia/06-muelle.jpg' },
      { id: 'f11', img: '/media/historia/07-playa.jpg' },
      { id: 'f17', img: '/media/historia/perro-2.webp' },
      { id: 'f10', img: '/media/historia/retrato-3.webp' },
      { id: 'f18', img: '/media/historia/perro-3.webp' },
      { id: 'f19', img: '/media/historia/silueta-naranja.webp' },
      { id: 'f20', img: '/media/historia/amigos.webp' },
      { id: 'f12', img: '/media/historia/08-orilla.jpg' },
    ],
  },
  // El cuaderno: al final del túnel de polaroids se abre un cuaderno (espiral al centro, dos páginas por pliego)
  // con todas las fotos pegadas. Cada pieza es un marco: al pasar el mouse su clip corre; al tocarla se levanta
  // (como una solapa con cinta) y deja ver lo que está escrito debajo (story.escenas.alma.<nota>.nota).
  // La cocina («me levanto y ordeno») ya no es una escena aparte: vive en el segundo pliego.
  // Piezas en la página: l/t = esquina en % de la página, w = ancho en %, r = giro, a = proporción (16/9 por defecto)
  // TODO: clips nuevos de Wilmer (aún no están en Clips/), el poema y los dibujos de anatomía
  {
    id: 'cuaderno', fase: 'focus', layout: 'cuaderno',
    pliegos: [
      // 1 · Todo lo que vivo: el collage con las fotos del túnel
      {
        id: 'vivido', fase: 'focus',
        izq: [
          { id: 'despierto', nota: 'f1', ...clip('01-despierto'), l: 33, t: 47, w: 38, r: 3 },
          // el cuarto desordenado, al principio, como polaroid en blanco y negro (Clips/sasdad.jpeg)
          { id: 'cuarto', nota: 'cuaderno.ordeno.cuarto', polaroid: true, img: '/media/historia/cuarto.webp', a: '1', l: 64, t: 12, w: 26, r: 5 },
          { boceto: '/media/historia/dibujos/gesto-mujer-2-2.webp', l: 74, t: 51, w: 24, r: 3 },
          { boceto: '/media/historia/dibujos/gesto-mujer-1.webp', l: 57, t: 77, w: 38, r: -2 },
          { id: 'retrato1', nota: 'f3', img: '/media/historia/retrato-1.webp', a: '1', l: 3, t: 45, w: 26, r: -5 },
          { mano: 'm1', l: 4, t: 88, w: 50, r: -2 },
        ],
        der: [
          { id: 'retrato2', nota: 'f6', img: '/media/historia/retrato-2.webp', a: '1', l: 66, t: 2, w: 28, r: 6 },
          { id: 'lluvia', nota: 'f4', ...clip('04-lluvia'), l: 36, t: 46, w: 58, r: 2.5 },
          { id: 'silueta', nota: 'f5', ...clip('03-silueta'), l: 3, t: 6, w: 56, r: -3 },
          { mano: 'm2', l: 44, t: 86, w: 52, r: 2 },
        ],
      },
      // 2 · Me levanto y ordeno: la cocina (sus tres frases a mano) y un escrito
      {
        id: 'ordeno', fase: 'focus',
        izq: [
          { boceto: '/media/historia/dibujos/gesto-hombre-1.webp', l: 80, t: 2, w: 14, r: 2 },
          { id: 'cocina', nota: 'cocina', ...clip('cocina'), l: 5, t: 24, w: 88, r: -1.5 },
        ],
        der: [
          { id: 'portada', nota: 'f8', img: '/media/historia/portada-sd.webp', a: '3/4', l: 66, t: 40, w: 28, r: 5 },
          { id: 'retrato3', nota: 'f10', img: '/media/historia/retrato-3.webp', a: '1', l: 8, t: 52, w: 30, r: -6 },
          { boceto: '/media/historia/dibujos/figura-sentada.webp', l: 36, t: 38, w: 26, r: 3 },
        ],
      },
      // 3 · Me pierdo en las redes: busco «inspiración» en el celular, me saturo de lo ajeno y vuelvo a donde empecé.
      //     A la izquierda el plano del celular; a la derecha la silueta tras la persiana
      {
        id: 'redes', fase: 'focus',
        izq: [
          { boceto: '/media/historia/dibujos/gesto-mujer-3.webp', l: 78, t: 22, w: 16, r: -2 },
          { id: 'celular', nota: 'cuaderno.redes.d1', ...clip('09-redes'), l: 10, t: 40, w: 66, r: -1.5 },
          { mano: 'm1', l: 10, t: 89, w: 80, r: -2 },
        ],
        der: [
          { id: 'vuelvo', nota: 'cuaderno.redes.d2', ...clip('10-vuelvo'), l: 4, t: 33, w: 76, r: 1.5 },
          { boceto: '/media/historia/dibujos/gesto-mujer-1.webp', l: 2, t: 75, w: 30, r: -2 },
          { mano: 'm2', l: 34, t: 88, w: 62, r: -1.5 },
        ],
      },
      // 4 · Salí más allá: la revista del viaje (los cuatro planos del corto; el último lleva el Play)
      {
        id: 'viaje', fase: 'lit',
        clips: [
          { id: 'lanchas', nota: 'f7', ...clip('05-lanchas') },
          { id: 'muelle', nota: 'f9', ...clip('06-muelle') },
          { id: 'playa', nota: 'f11', ...clip('07-playa') },
          { id: 'orilla', ...clip('08-orilla') },
        ],
      },
      // 5 · Lo que guardo: mi perro (tres fotos y el reflejo en sus ojitos), mi silueta y la gente que ya no está pero sigue
      //     teniendo un espacio (fotos de Clips/WhatsApp Unknown 2026-12-08…)
      {
        id: 'afectos', fase: 'lit',
        izq: [
          { id: 'perro2', img: '/media/historia/perro-2.webp', a: '4/5', pie: 'p2', l: 3, t: 22, w: 40, r: -2 },
          { id: 'perro1', img: '/media/historia/perro-1.webp', a: '4/5', pie: 'p1', l: 55, t: 17, w: 26, r: 4 },
          { id: 'perro3', img: '/media/historia/perro-3.webp', a: '4/5', pie: 'p3', l: 52, t: 55, w: 30, r: -3 },
          { mano: 'm1', l: 4, t: 76, w: 46, r: -2 },
        ],
        der: [
          { id: 'siluetaNaranja', img: '/media/historia/silueta-naranja.webp', a: '9/16', pie: 'p4', l: 4, t: 2, w: 27, r: -3 },
          { mano: 'm2', l: 3, t: 64, w: 30, r: -2 },
          { id: 'amigos', nota: 'cuaderno.afectos.amigos', img: '/media/historia/amigos.webp', a: '9/10', pie: 'p5', l: 42, t: 10, w: 50, r: 2 },
        ],
      },
      // 6 · El poema completo en una página; en la otra, sola y al centro, la nota sobre dibujar anatomía
      {
        id: 'artista', fase: 'lit',
        // alrededor de la frase de la anatomía, los dibujos sueltos y desordenados (sin tocar el texto)
        bocetos: {
          der: [
            { boceto: '/media/historia/dibujos/gesto-hombre-3.webp', l: 2, t: 1, w: 27, r: -3 },
            { boceto: '/media/historia/dibujos/gesto-mujer-2-2.webp', l: 33, t: 4, w: 32, r: -4 },
            { boceto: '/media/historia/dibujos/gesto-hombre-1.webp', l: 68, t: 0, w: 12, r: 3 },
            { boceto: '/media/historia/dibujos/gesto-mujer-3.webp', l: 84, t: 3, w: 12, r: -2 },
            { boceto: '/media/historia/dibujos/figura-pie.webp', l: 2, t: 38, w: 12, r: -4 },
            { boceto: '/media/historia/dibujos/gesto-hombre-2.webp', l: 86, t: 37, w: 12, r: 4 },
            { boceto: '/media/historia/dibujos/gesto-mujer-1.webp', l: 2, t: 74, w: 38, r: 3 },
            { boceto: '/media/historia/dibujos/gesto-acostado.webp', l: 40, t: 80, w: 34, r: -2 },
            { boceto: '/media/historia/dibujos/figura-sentada.webp', l: 76, t: 71, w: 20, r: 2 },
          ],
        },
      },
      // 7 · El librito: el cierre del cuaderno. Un librito editorial que Wilmer hizo; se abre en grande (ver librito)
      { id: 'librito', fase: 'lit' },
    ],
  },

  { id: 'suenos', fase: 'lit', layout: 'arriba', retratos: ['/media/historia/retrato-1.webp', '/media/historia/retrato-2.webp', '/media/historia/retrato-3.webp'] },
];

/** El corto completo del viaje: se abre con el Play del último plano del viaje (con sonido). */
export const pelicula = { src: '/media/historia/el-arte-de-observar.mp4', poster: '/media/historia/08-orilla.jpg' };

/** El librito del último pliego: «¡Ve Qué Tan Bueno! Palestina», un trabajo editorial de Wilmer (20 páginas,
 *  de D:/WILMER/Portafolio/que-tan-bueno). Tapa p01, interiores p02–p19 en pliegos de dos, contratapa p20. */
const lib = (n) => `/media/historia/librito/p${String(n).padStart(2, '0')}.webp`;
export const librito = {
  portada: lib(1),
  contraportada: lib(20),
  paginas: Array.from({ length: 18 }, (_, k) => lib(k + 2)),
  // La errata de la página 15 («Escvanea»): se encierra a mano en blanco y su nota va en un papel blanco pegado en la
  // página de enfrente (story.cuaderno.librito.errata*). l/t/w/h: la palabra, en % de su página; nota: el papel
  errata: { src: lib(16), l: 10.9, t: 54.6, w: 19.5, h: 4.2, nota: { src: lib(17), l: 3, t: 44, w: 54, r: -3 } },
};
