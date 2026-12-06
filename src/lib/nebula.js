// Nebulosa del fondo (Trabajos, Sobre mí, Contacto, proyectos): un mapa de manchas de color de la marca
// que se mueve lento, como agua con aceite. El mouse lo va revelando (la zona descubierta se apaga sola
// en un segundo y medio) y empuja las formas hacia afuera, como una bolita que repele el aceite.
// Encima, suave, un televisor viejo: líneas de barrido, rejilla RGB y bordes de color corridos.
// WebGL a media resolución; el grano lo pone la máscara CSS de .fondo-pinta.
// Devuelve null si no hay WebGL (paint.js usa entonces las manchas en CSS).

const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;   // en píxeles del canvas, origen abajo
uniform vec2 uVel;     // velocidad suavizada del mouse
uniform float uPush;   // 0..1: el mouse está dentro
uniform sampler2D uMask;
uniform float uCrt;    // 0..1: cuánto se nota el televisor viejo

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float reveal(vec2 fc, float edge){
  float mk = texture2D(uMask, fc / uRes).r;
  return smoothstep(.05, .75, mk + (edge - .5) * .3) * smoothstep(0., .05, mk);
}
float fbm(vec2 p){
  float v = 0., a = .5;
  mat2 r = mat2(.8, .6, -.6, .8);
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = r * p * 2.02; a *= .5; }
  return v;
}

void main(){
  vec2 frag = gl_FragCoord.xy;
  vec2 uv = frag / uRes.y;
  vec2 m = uMouse / uRes.y;
  float t = uTime * .035;

  // la bolita: empuja el aceite hacia afuera y lo arrastra un poco al moverse
  vec2 d = uv - m;
  float dist = length(d) + 1e-4;
  float fall = exp(-dist * dist / .045);
  vec2 p = uv * 1.5;
  p -= (d / dist) * .22 * fall * uPush;
  p -= uVel * fall * 1.4;

  // deformación encadenada (domain warping): manchas que se estiran y se separan
  vec2 q = vec2(fbm(p + vec2(0., t)), fbm(p + vec2(5.2, 1.3) - t));
  vec2 r = vec2(fbm(p + 3.2 * q + vec2(1.7, 9.2) + t * 1.4), fbm(p + 3.2 * q + vec2(8.3, 2.8) - t));
  float f = fbm(p + 3.2 * r);

  // solo los colores de la identidad (tokens.css); entre uno y otro el color se apaga,
  // así la mezcla no inventa tonos (azul + rojo daría morado)
  vec3 azul = vec3(.122, .247, .749);     // #1f3fbf
  vec3 rojo = vec3(.839, .157, .157);     // #d62828
  vec3 naranja = vec3(.949, .478, .102);  // #f27a1a
  vec3 amarillo = vec3(.961, .773, .094); // #f5c518

  float sR = smoothstep(.42, .62, r.y);
  float sN = smoothstep(.56, .74, f);
  float sY = smoothstep(.72, .86, f);
  vec3 col = mix(azul, rojo, sR);
  col = mix(col, naranja, sN);
  col = mix(col, amarillo, sY);
  float seam = 1. - .85 * (4. * sR * (1. - sR)) - .5 * (4. * sN * (1. - sN));
  col *= max(seam, .1);

  // cuerpo de las manchas: entre una y otra quedan huecos oscuros
  float body = smoothstep(.38, .64, f) * (.55 + .45 * smoothstep(.2, .7, length(q)));

  // revelado: lo que el mouse ha descubierto, con un borde irregular
  float edge = fbm(uv * 2.5 + vec2(t * 4., -t * 3.));
  // un poco corrido por canal: en el borde de lo revelado el color se separa como en un tubo viejo
  float rev = reveal(frag, edge);
  float revR = reveal(frag + vec2(1.6, 0.), edge);
  float revB = reveal(frag - vec2(1.6, 0.), edge);
  vec3 a3 = clamp(body * vec3(revR, rev, revB), 0., 1.);

  // televisor viejo, suave: líneas de barrido, rejilla de fósforo RGB y una franja de luz que baja
  vec3 c = col * a3;
  float scan = 1. - uCrt * .22 * (.5 + .5 * cos(frag.y * 3.14159));
  float gm = mod(frag.x, 3.);
  vec3 grille = gm < 1. ? vec3(1., .78, .78) : gm < 2. ? vec3(.78, 1., .78) : vec3(.78, .78, 1.);
  grille = mix(vec3(1.), grille, uCrt);
  float band = 1. + uCrt * .08 * smoothstep(.0, .5, .5 - abs(fract(frag.y / uRes.y * .6 + uTime * .05) - .5) * 6.);
  c *= scan * grille * band;
  float a = max(max(a3.r, a3.g), a3.b);
  gl_FragColor = vec4(c, a);
}`;

export function createNebula() {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false });
  if (!gl) return null;

  const sh = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const vs = sh(gl.VERTEX_SHADER, VERT);
  const fs = sh(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = (n) => gl.getUniformLocation(prog, n);
  const u = { res: U('uRes'), time: U('uTime'), mouse: U('uMouse'), vel: U('uVel'), push: U('uPush'), mask: U('uMask'), crt: U('uCrt') };

  // Máscara de revelado: una grilla pequeña donde el mouse pinta y que se apaga sola, de forma lineal
  // (llega a cero de verdad; un canvas de 8 bits se quedaba pegado con un residuo)
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.uniform1i(u.mask, 0);
  const CRT = 0.6; // televisor viejo: 0 = nada, 1 = marcado
  gl.uniform1f(u.crt, CRT);

  const SCALE = 0.5; // la nebulosa es borrosa: media resolución basta
  const MW = 160;    // ancho de la grilla de la máscara
  const FADE = 0.008; // cuánto se apaga por cuadro (además se difumina)
  let MH = 1, k = 1, field = new Float32Array(1), tmp = new Float32Array(1), bytes = new Uint8Array(1);
  const resize = () => {
    canvas.width = Math.max(1, Math.round(innerWidth * SCALE));
    canvas.height = Math.max(1, Math.round(innerHeight * SCALE));
    gl.viewport(0, 0, canvas.width, canvas.height);
    k = MW / innerWidth;
    MH = Math.max(1, Math.round(innerHeight * k));
    field = new Float32Array(MW * MH);
    tmp = new Float32Array(MW * MH);
    bytes = new Uint8Array(MW * MH);
  };
  resize();
  addEventListener('resize', resize);

  // pincel suave en la grilla (y = 0 abajo, como en WebGL)
  const stamp = (cx, cy, rad, amount) => {
    const x0 = Math.max(0, Math.floor(cx - rad)), x1 = Math.min(MW - 1, Math.ceil(cx + rad));
    const y0 = Math.max(0, Math.floor(cy - rad)), y1 = Math.min(MH - 1, Math.ceil(cy + rad));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = Math.hypot(x - cx, y - cy) / rad;
        if (d >= 1) continue;
        const i = y * MW + x;
        field[i] = Math.min(1, field[i] + amount * (1 - d * d) * (1 - d * d));
      }
    }
  };

  // lo revelado se esparce un poco cada cuadro: se difumina como humo mientras se apaga
  const diffuse = () => {
    for (let y = 0; y < MH; y++) {
      for (let x = 0; x < MW; x++) {
        const i = y * MW + x;
        const l = x > 0 ? field[i - 1] : field[i], r = x < MW - 1 ? field[i + 1] : field[i];
        const d = y > 0 ? field[i - MW] : field[i], u = y < MH - 1 ? field[i + MW] : field[i];
        tmp[i] = field[i] * 0.6 + (l + r + d + u) * 0.1;
      }
    }
    [field, tmp] = [tmp, field];
  };

  const start = performance.now();
  let last = { x: null, y: null };

  /** Un cuadro. mouse en px de pantalla; push 0..1; vel en px/cuadro (suavizada por paint.js).
   *  Devuelve true mientras quede algo revelado. */
  function draw(mouse, push, vel) {
    let alive = false;
    diffuse();
    for (let i = 0; i < field.length; i++) {
      const v = field[i] > FADE ? field[i] - FADE : 0;
      field[i] = v;
      if (v) alive = true;
    }
    if (push > 0.02) {
      // revela según la velocidad: quieto deja solo un halo tenue; trazo continuo aunque vaya rápido
      const x = mouse.x * k, y = (innerHeight - mouse.y) * k;
      const from = last.x === null ? { x, y } : last;
      const speed = Math.hypot(vel.x, vel.y);
      const amount = push * (0.025 + Math.min(speed / 18, 1) * 0.12);
      const steps = Math.max(1, Math.ceil(Math.hypot(x - from.x, y - from.y) / 1.5));
      for (let i = 1; i <= steps; i++) {
        stamp(from.x + ((x - from.x) * i) / steps, from.y + ((y - from.y) * i) / steps, 16, amount / Math.sqrt(steps));
      }
      last = { x, y };
      alive = true;
    } else last = { x: null, y: null };

    for (let i = 0; i < field.length; i++) bytes[i] = field[i] * 255;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, MW, MH, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, bytes);
    gl.uniform2f(u.res, canvas.width, canvas.height);
    gl.uniform1f(u.time, (performance.now() - start) / 1000);
    gl.uniform2f(u.mouse, mouse.x * SCALE, canvas.height - mouse.y * SCALE);
    gl.uniform2f(u.vel, vel.x / innerHeight, -vel.y / innerHeight);
    gl.uniform1f(u.push, push);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return alive;
  }

  return { canvas, draw };
}
