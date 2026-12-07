/* Hero: gradiente granulado gerado em tempo real (WebGL 1, sem libs).
   Dobras de "seda" claras (Sage/Bone) sobre Ink/Graphite, com grão de filme.
   O campo flui devagar sozinho; o mouse curva o fluxo em volta do cursor com inércia.
   Sem WebGL: entra a arte estática (img/hero-*.webp). Com movimento reduzido: um quadro parado. */
(() => {
  const bg = document.querySelector('.hero-bg');
  if (!bg) return;
  const hero = bg.parentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- ajustes ---- */
  const SPEED = 0.045;        // velocidade do fluxo
  const MOUSE_PULL = 0.22;    // quanto o mouse curva o campo
  const GRAIN = 0.11;         // intensidade do grão
  const DPR = Math.min(devicePixelRatio || 1, 2) * .6;   // fluido suave não precisa de resolução cheia; o grão fica com cara de filme

  const fallbackArt = () => {
    if (bg.querySelector('picture')) return;
    bg.insertAdjacentHTML('afterbegin',
      '<picture><source media="(max-width: 760px)" srcset="img/hero-mobile.webp" type="image/webp">' +
      '<img src="img/hero-desktop.webp" srcset="img/hero-desktop.webp 1920w, img/hero-desktop-2880.webp 2880w" sizes="100vw" alt="" decoding="async"></picture>');
    bg.classList.add('has-art');
  };

  const canvas = document.createElement('canvas');
  canvas.className = 'hero-gl';
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl) { fallbackArt(); return; }

  const VS = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }';
  const FS = `precision highp float;
uniform vec2 res; uniform float t; uniform vec2 mouse; uniform float pull;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0., a = .5; mat2 r = mat2(.8, .6, -.6, .8);
  for (int i = 0; i < 4; i++){ v += a * noise(p); p = r * p * 2.03 + 17.1; a *= .5; }
  return v;
}
float hgt(vec2 p, vec2 q){ return fbm(p + 1.9 * q); }

void main(){
  vec2 uv = gl_FragCoord.xy / res;
  float asp = res.x / res.y;
  vec2 p = (uv - .5) * vec2(asp, 1.) * 1.1;

  // mouse: redemoinho suave em volta do cursor
  vec2 m = (mouse - .5) * vec2(asp, 1.) * 1.1;
  vec2 d = p - m; float fall = exp(-dot(d, d) * 3.);
  p += vec2(-d.y, d.x) * fall * pull + d * fall * pull * .3;

  float tt = t * ${SPEED.toFixed(3)};
  vec2 q = vec2(fbm(p * .8 + vec2(0., tt)), fbm(p * .8 + vec2(5.2, 1.3) - tt * .8)) - .35;

  // superfície de tecido: altura + normal -> luz difusa e brilho acetinado
  float h0 = hgt(p, q), e = .008;
  float hx = hgt(p + vec2(e, 0.), q) - h0, hy = hgt(p + vec2(0., e), q) - h0;
  vec3 n = normalize(vec3(-hx / e * .55, -hy / e * .55, 1.));
  vec3 L = normalize(vec3(-.35, .55, .75));
  float dif  = max(dot(n, L), 0.);
  float spec = pow(max(dot(reflect(-L, n), vec3(0., 0., 1.)), 0.), 20.);
  float hn   = clamp((h0 - .22) / .32, 0., 1.);
  float mask = smoothstep(.30, .80, hn);
  float light = mask * (pow(dif, 3.) * 1.05 + spec * 1.1) + spec * .15;

  // mais luz embaixo, como na arte; topo mais calmo pro menu
  light *= mix(.5, 1.2, smoothstep(1., .15, uv.y));

  vec3 ink = vec3(.051, .051, .047), gra = vec3(.141, .137, .122), sto = vec3(.651, .635, .588),
       sag = vec3(.847, .839, .729), bon = vec3(.953, .941, .906);
  vec3 col = mix(ink, gra, smoothstep(.0, .3, light) * .7);
  col = mix(col, sto, smoothstep(.15, .6, light) * .8);
  col = mix(col, sag, smoothstep(.45, .95, light));
  col = mix(col, bon, smoothstep(.9, 1.3, light) * .7);

  // vinheta
  vec2 vv = uv - .5; col *= 1. - dot(vv, vv) * .55;

  // grão de filme (muda a cada quadro)
  float g = hash(mod(gl_FragCoord.xy, 397.) + floor(fract(t * 7.31) * 9.) * vec2(31.7, 17.3)) - .5;
  col += g * ${GRAIN.toFixed(3)};
  gl_FragColor = vec4(col, 1.);
}`;

  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(s); return s; };
  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.bindAttribLocation(prog, 0, 'p'); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw gl.getProgramInfoLog(prog);
  } catch (e) { console.warn('[lura] fundo WebGL desligado:', e); fallbackArt(); return; }
  gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(prog, n);
  const uRes = U('res'), uT = U('t'), uMouse = U('mouse'), uPull = U('pull');

  bg.insertBefore(canvas, bg.querySelector('.hero-grain'));

  const resize = () => {
    const r = bg.getBoundingClientRect();
    canvas.width = Math.max(1, Math.round(r.width * DPR)); canvas.height = Math.max(1, Math.round(r.height * DPR));
    gl.viewport(0, 0, canvas.width, canvas.height);
    if (reduce) draw(performance.now());
  };

  /* mouse com inércia; o puxão cresce quando o mouse anda e relaxa quando para */
  let tx = .5, ty = .45, mx = .5, my = .45, pull = .25, tpull = .25, last = 0;
  hero.addEventListener('pointermove', e => {
    const r = bg.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width, ny = 1 - (e.clientY - r.top) / r.height;
    const sp = Math.hypot(nx - tx, ny - ty);
    tx = nx; ty = ny; tpull = Math.min(1, .45 + sp * 30); last = performance.now(); start();
  }, { passive: true });

  const t0 = performance.now() - 40000;  // começa já "aberto", não do zero
  function draw(now) {
    if (now - last > 900) tpull = .3;
    mx += (tx - mx) * .045; my += (ty - my) * .045; pull += (tpull - pull) * .04;
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uT, (now - t0) / 1000);
    gl.uniform2f(uMouse, mx, my);
    gl.uniform1f(uPull, pull * MOUSE_PULL);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!bg.classList.contains('gl')) bg.classList.add('gl');
  }

  let raf = 0, visible = true;
  function frame(now) { raf = 0; if (!visible || document.hidden) return; draw(now); raf = requestAnimationFrame(frame); }
  function start() { if (!reduce && !raf) raf = requestAnimationFrame(frame); }
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) start(); }).observe(hero);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  addEventListener('resize', resize);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; canvas.remove(); bg.classList.remove('gl'); fallbackArt(); });

  resize();
  if (reduce) draw(performance.now()); else start();
})();
