// Proyectos reales (brief §11). Fuente: rakun-web, trabajo/seed.js.
// Los nombres propios no se traducen; el tipo y los textos sí.
// TODO: reescribir summary y description en primera persona («dirigí», no «asumimos») y revisar el inglés.

export const projects = [
  {
    slug: 'amor-de-calle',
    title: 'Amor de calle',
    category: 'videoclip',
    format: { es: 'Videoclip', en: 'Music video' },
    client: 'Apostol',
    year: 2026,
    role: { es: 'Dirección, foto, post', en: 'Direction, cinematography, post' },
    youtube: '4RtfGuRQXYw',
    featured: true,
    summary: { es: 'La crudeza urbana contada sin filtros.', en: 'Urban rawness, told without filters.' },
    learned: { es: 'Aprendí a trabajar con el entorno y con la luz natural, y a darle intención a cada escena según la hora en que se graba: la misma calle no cuenta lo mismo al mediodía que al atardecer.', en: 'I learned to work with the surroundings and with natural light, and to give each scene an intention depending on the hour it’s shot: the same street doesn’t tell the same thing at noon as it does at dusk.' },
  },
  {
    slug: 'donde-la-musica-muere',
    title: 'Donde la música muere',
    category: 'ficcion',
    format: { es: 'Cortometraje', en: 'Short film' },
    client: { es: 'Proyecto de semestre', en: 'Semester project' },
    year: 2024,
    role: { es: 'Dirección, foto, cámara, post', en: 'Direction, cinematography, camera, post' },
    youtube: 'dAaUGrENSRQ',
    featured: true,
    summary: { es: 'Una reinterpretación del universo de ¡Que viva la música!', en: 'A reinterpretation of the world of ¡Que viva la música!' },
    learned: { es: 'Aprendí que reinterpretar un universo ajeno es encontrar en él lo que es mío: rendirle homenaje sin copiarlo.', en: 'I learned that reinterpreting someone else’s world means finding what is mine in it: paying tribute without copying it.' },
  },
  {
    slug: 'el-pregon-de-la-plaza',
    title: 'El pregón de la plaza',
    category: 'documental',
    format: { es: 'Documental', en: 'Documentary' },
    client: { es: 'Proyecto transmedia', en: 'Transmedia project' },
    year: 2026,
    role: { es: 'Dirección, cámara, post', en: 'Direction, camera, post' },
    youtube: '9jISh5-TYGk',
    featured: true,
    summary: { es: 'El «caos con sentido» de los mercados de Pereira, como patrimonio vivo.', en: 'The «meaningful chaos» of Pereira’s markets, as living heritage.' },
    learned: { es: 'Aprendí a grabar sin interrumpir: en la plaza la historia ya está pasando, y mi trabajo es estar atento y dejar que la gente se cuente sola.', en: 'I learned to film without interrupting: in the market the story is already happening, and my job is to pay attention and let people tell it themselves.' },
  },
  {
    slug: 'otro-amanecer',
    title: 'Otro amanecer',
    category: 'videoclip',
    format: { es: 'Videoclip', en: 'Music video' },
    client: 'Apostol',
    year: 2026,
    role: { es: 'Dirección, foto, post', en: 'Direction, cinematography, post' },
    youtube: 'Yv687H7gZnk',
    featured: true,
    summary: { es: 'El paso de la oscuridad a la luz como un despertar visceral.', en: 'Going from darkness to light as a visceral awakening.' },
    learned: { es: 'Aprendí a contar con la luz: el paso de la oscuridad al día puede ser la historia entera, sin decir una sola palabra.', en: 'I learned to tell a story with light: going from darkness to day can be the whole story, without a single word.' },
  },
  {
    slug: 'nos-fui-pues-mijo',
    title: 'Nos fui ¡Pues mijo!',
    category: 'formatos',
    format: { es: 'Magazine', en: 'Magazine' },
    client: 'UCC Pereira',
    year: 2025,
    role: { es: 'Dirección, cámara, post', en: 'Direction, camera, post' },
    youtube: 'pH4I3-CPcwU',
    featured: false,
    summary: { es: 'Un magazine sobre la vida del campo con una historia que lo une.', en: 'A magazine about country life, held together by one story.' },
    learned: { es: 'Aprendí a sostener un formato largo con un solo hilo: varias secciones se sienten como una cuando una historia las une.', en: 'I learned to hold a long format together with a single thread: several segments feel like one when a story ties them together.' },
  },
  {
    slug: 'doc-mariana-hoyos',
    title: 'Doc Mariana Hoyos',
    category: 'formatos',
    format: { es: 'Reels', en: 'Reels' },
    client: { es: 'Veterinaria', en: 'Veterinary clinic' },
    year: null,
    role: { es: 'Estrategia, grabación, edición', en: 'Strategy, shooting, editing' },
    reels: ['u6wRut-pz0s', 'rlkpU8R4dfY', 'Dr49vCa60ug'],
    featured: false,
    summary: { es: 'Estrategia, grabación y edición para redes.', en: 'Strategy, shooting and editing for social media.' },
    learned: { es: 'Aprendí que en redes la estrategia va antes que la cámara: pensar a quién le hablo cambia cómo grabo y cómo corto.', en: 'I learned that on social media strategy comes before the camera: thinking about who I’m talking to changes how I shoot and how I cut.' },
  },
];

// Valor en el idioma pedido (acepta texto plano o { es, en })
export const loc = (v, lang) => (v && typeof v === 'object' ? v[lang] ?? v.es : v);

export const bySlug = (slug) => projects.find((p) => p.slug === slug);
