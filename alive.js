// Оживлює героїв: картинка лишається тією самою, а шейдер м'яко вигинає її частини.
// Кожен герой дихає і рухається по-своєму. Очі не чіпаємо: вони такі, як на малюнку. Якщо телефон не вміє WebGL
// або людина вимкнула анімації, лишається звичайна картинка.
window.Alive = (() => {
  const PAD = 0.06, GROW = 1 + PAD * 2; // запас довкола картинки, щоб рух не обрізався (у CSS: scale 1.12)
  const sin = Math.sin, TAU = Math.PI * 2;
  const ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  // 0 більшість часу і плавно 1 на `len` секунд раз на `every` секунд
  const burst = (t, every, len, shift = 0) => { const x = (t + shift) % every; return x > len ? 0 : ease(x / (len * .2)) * ease((len - x) / (len * .2)); };

  /* Координати в частках ширини й висоти картинки.
     parts: at: центр і радіуси частини; pivot: навколо чого крутиться; move(t) -> {rot, size, x, y}
     limb: рука окремим шаром. Вона обертається поверх малюнка й не тягне за собою обличчя:
       edge: контур руки, pivot: плече, bend: де згин починається і де рука вже рухається цілком */
  const HEROES = {
    radusia: {
      body: t => ({ breath: .012 * sin(t * 2.4), hop: .035 * Math.abs(sin(t * 3.4)) * burst(t, 6, 1.9, 2), lean: .018 * sin(t * 1.7) }),
      parts: [
        { at: [.84, .13, .2, .14], pivot: [.84, .14], move: t => ({ rot: .16 * sin(t * 1.9) }) },
      ],
      limb: { pivot: [.312, .58], bend: [.07, .15], edge: [[-.2, .4], [.1, .405], [.14, .432], [.17, .442], [.2, .475], [.24, .495], [.318, .511], [.318, .636], [.302, .654], [.25, .672], [-.2, .672]],
        move: t => .05 * sin(t * 2) + .17 * sin(t * 9) * burst(t, 4.2, 1.7) },
    },
    sumusyk: {
      body: t => ({ breath: .016 * sin(t * 1.3), lean: .012 * sin(t * .8) }),
      parts: [
        { at: [.5, .27, .75, .36], pivot: [.5, .53], move: t => ({ rot: .045 * sin(t * .9), y: .008 * sin(t * 1.3) }) },
        { at: [.545, .69, .13, .12], pivot: [.545, .62], move: t => ({ y: .012 + .012 * sin(t * 1.6), size: .06 * sin(t * 1.6) }) },
        { at: [.84, .72, .16, .18], pivot: [.8, .6], move: t => ({ rot: .07 * sin(t * 1.1) }) },
      ],
    },
    zliuchyk: {
      flame: 1,
      body: t => ({ breath: .016 * sin(t * 3.6), shake: .006 * sin(t * 46) * burst(t, 4.5, 1.1, 1) }),
      parts: [
        { at: [.47, .68, .16, .05], pivot: [.47, .68], move: t => ({ size: .12 * sin(t * 2.2) }) },
      ],
      limb: { pivot: [.765, .72], bend: [.06, .125], edge: [[.73, .715], [.78, .685], [.808, .661], [.828, .655], [.85, .62], [.872, .6], [1.2, .58], [1.2, .82], [.73, .82]],
        move: t => .05 * sin(t * 2.4) + .15 * sin(t * 15) * burst(t, 4.5, 1.3, 1) },
    },
    strakhosia: {
      body: t => ({ breath: .01 * sin(t * 4), shake: .005 * sin(t * 52) * (.25 + burst(t, 3.6, 1.6)) }),
      parts: [
        { at: [.1, .45, .2, .18], pivot: [.18, .36], move: t => ({ rot: .1 * sin(t * 2.1) }) },
        { at: [.9, .45, .2, .18], pivot: [.82, .36], move: t => ({ rot: -.1 * sin(t * 2.1 + .5) }) },
      ],
    },
    brydosia: {
      body: t => ({ breath: .011 * sin(t * 2), lean: .016 * sin(t * 1.1) }),
      parts: [
        { at: [.42, .3, .75, .37], pivot: [.45, .56], move: t => ({ rot: .035 * sin(t * 1.2) + .05 * sin(t * 13) * burst(t, 5, .9, 2) }) },
        { at: [.375, .55, .14, .09], pivot: [.42, .49], move: t => ({ rot: .22 * sin(t * 4.2), size: .08 * sin(t * 2.1) }) },
        { at: [.58, .06, .26, .12], pivot: [.53, .125], move: t => ({ rot: .1 * sin(t * 2.4 + 1) }) },
      ],
    },
    zazdryk: {
      body: t => ({ breath: .02 * sin(t * 1.9), lean: .02 * sin(t * .9) }),
      parts: [{ at: [.5, .55, .16, .06], pivot: [.5, .55], move: t => ({ size: .1 * sin(t * 1.9) }) }],
    },
    zdyvasyk: {
      body: t => ({ breath: .012 * sin(t * 2.6), hop: .045 * Math.abs(sin(t * 4)) * burst(t, 5, 1.57), lean: .01 * sin(t * 1.4) }),
      parts: [
        { at: [.5, .425, .13, .115], pivot: [.5, .425], move: t => ({ size: .07 * sin(t * 2.6) + .2 * burst(t, 5, 2) }) },
        { at: [.5, .63, .22, .1], pivot: [.5, .63], move: t => ({ y: .008 * sin(t * 5.2) }) },
      ],
    },
    soromchyk: {
      body: t => ({ breath: .011 * sin(t * 1.9), lean: .026 * sin(t * 1.25) }),
      parts: [
        { at: [.5, .24, .78, .33], pivot: [.5, .5], move: t => ({ rot: .035 * sin(t * 1.25 + .6) }) },
        { at: [.15, .09, .18, .12], pivot: [.22, .15], move: t => ({ rot: .25 * sin(t * 11) * burst(t, 3.8, .8) }) },
        { at: [.87, .08, .18, .12], pivot: [.82, .15], move: t => ({ rot: .25 * sin(t * 11) * burst(t, 3.8, .8, 1.9) }) },
      ],
    },
    obrazyk: {
      body: t => ({ breath: .022 * sin(t * 1.7), lean: .012 * sin(t * .85) }),
      parts: [
        { at: [.727, .485, .05, .052], pivot: [.727, .44], move: t => ({ y: .02 * ease((t % 3) / 2.6), size: .12 * sin(t * 2.1) }) },
        { at: [.53, .05, .24, .1], pivot: [.52, .1], move: t => ({ rot: .16 * sin(t * 2.2) }) },
      ],
    },
    liubusia: {
      body: t => ({ breath: .011 * sin(t * 2.2), lean: .018 * sin(t * 1.3) }),
      parts: [
        { at: [.49, .61, .36, .2], pivot: [.49, .62], move: t => { const b = (t * 1.15) % 1; return { size: .1 * Math.exp(-((b - .12) ** 2) / .004) + .07 * Math.exp(-((b - .36) ** 2) / .005) }; } },
        { at: [.18, .065, .2, .12], pivot: [.265, .155], move: t => ({ rot: .16 * sin(t * 2.6) }) },
        { at: [.78, .06, .2, .12], pivot: [.715, .15], move: t => ({ rot: .16 * sin(t * 2.6 + 1.3) }) },
      ],
    },
    nudynka: {
      body: t => ({ breath: .018 * sin(t * 1.1), lean: .01 * sin(t * .55) }),
      parts: [
        { at: [.5, .26, .85, .4], pivot: [.45, .56], move: t => ({ rot: .03 * sin(t * .55), y: .012 * burst(t, 6, 3) }) },
        { at: [.52, .85, .12, .07], pivot: [.6, .84], move: t => ({ rot: .2 * Math.max(0, sin(t * 7)) * burst(t, 4, 1.8) }) },
        { at: [.4, .475, .13, .05], pivot: [.4, .475], move: t => ({ size: .3 * burst(t, 6, 3) }) },
      ],
    },
  };

  const MAX = 6, SIDE = 1024;
  const VERT = "attribute vec2 a; varying vec2 uv; void main(){ uv = vec2(a.x*.5+.5, .5-a.y*.5); gl_Position = vec4(a,0.,1.); }";
  const FRAG = `precision highp float;
    varying vec2 uv; uniform sampler2D img; uniform float ratio, time, flame;
    uniform vec4 body;                       // breath, hop, lean, shake
    uniform vec4 at[${MAX}], how[${MAX}]; uniform vec2 shift[${MAX}];
    uniform sampler2D cut; uniform vec4 limb; uniform float turn;   // how: pivot x, pivot y, rot, size
    vec4 pick(vec2 p){ vec2 s = vec2(p.x/ratio, p.y); return (s.x<0.||s.x>1.||s.y<0.||s.y>1.) ? vec4(0.) : texture2D(img, s); }
    float arm(vec2 p){ vec2 s = vec2(p.x/ratio, p.y); return (s.x<0.||s.x>1.||s.y<0.||s.y>1.) ? 0. : texture2D(cut, s).a; }
    void main(){
      vec2 p = vec2((uv.x*${GROW} - ${PAD})*ratio, uv.y*${GROW} - ${PAD * 2});
      float up = 1. - p.y, mid = ratio*.5;
      p.y = 1. - (up - body.y)/(1. + body.x);
      p.x = mid + (p.x - mid - body.z*up*up - body.w)*(1. + body.x*.7);
      p.x += sin(p.y*24. + time*2.)*.0014*(1. - smoothstep(.7, 1., p.y));
      float f = flame*(1. - smoothstep(.0, .46, p.y));
      p.x += f*(sin(p.y*15. + time*6.5)*.016 + sin(p.y*31. + time*10.)*.006);
      p.y += f*sin(p.x*17. + time*5.)*.014;
      for (int i = 0; i < ${MAX}; i++) {
        float w = 1. - smoothstep(.3, 1., length((p - at[i].xy)/at[i].zw));
        vec2 q = p - shift[i]*w - how[i].xy;
        float r = -how[i].z*w, c = cos(r), s = sin(r);
        p = mix(p, vec2(c*q.x - s*q.y, s*q.x + c*q.y)/(1. + how[i].w*w) + how[i].xy, step(.0001, w));
      }
      vec4 rest = pick(p);
      if (limb.w > 0.) {
        vec2 q = p - limb.xy; float a = -turn*smoothstep(limb.z, limb.w, length(q)), c = cos(a), s = sin(a);
        q = vec2(c*q.x - s*q.y, s*q.x + c*q.y) + limb.xy;
        vec4 hand = pick(q)*arm(q);
        rest = hand + rest*min(1. - arm(p), 1. - hand.a);
      }
      gl_FragColor = rest;
    }`;

  let gl, where = {}, board, live = [], running = false, last = 0;
  const textures = {};

  function start() {
    if (gl !== undefined) return gl;
    gl = null;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return gl;
    board = document.createElement("canvas"); board.width = board.height = SIDE;
    const g = board.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!g) return gl;
    const prog = g.createProgram();
    for (const [type, src] of [[g.VERTEX_SHADER, VERT], [g.FRAGMENT_SHADER, FRAG]]) {
      const s = g.createShader(type); g.shaderSource(s, src); g.compileShader(s);
      if (!g.getShaderParameter(s, g.COMPILE_STATUS)) { console.warn("alive:", g.getShaderInfoLog(s)); return gl; }
      g.attachShader(prog, s);
    }
    g.linkProgram(prog); if (!g.getProgramParameter(prog, g.LINK_STATUS)) return gl;
    g.useProgram(prog);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
    const a = g.getAttribLocation(prog, "a"); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    for (const n of ["ratio", "time", "flame", "body", "at", "how", "shift", "cut", "limb", "turn"]) where[n] = g.getUniformLocation(prog, n);
    // якщо телефон забрав відеопам'ять, повертаємо звичайні картинки
    board.addEventListener("webglcontextlost", () => { gl = null; live.forEach(o => o.canvas.replaceWith(o.img)); live = []; });
    return (gl = g);
  }

  function texture(img) {
    const key = img.src;
    if (textures[key]) return textures[key];
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return (textures[key] = t);
  }

  // контур руки як м'яка маска
  function mask(name) {
    const key = `cut-${name}`, edge = HEROES[name].limb.edge;
    if (textures[key]) return textures[key];
    const c = document.createElement("canvas"), x = c.getContext("2d"); c.width = c.height = 512;
    x.beginPath(); edge.forEach(([a, b], i) => x[i ? "lineTo" : "moveTo"](a * 512, b * 512)); x.fill();
    c.src = key; return texture(c);
  }

  function adopt(img, hero) {
    if (!gl || !img.isConnected) return;
    const canvas = document.createElement("canvas"), ratio = img.naturalWidth / img.naturalHeight;
    canvas.className = "alive"; canvas.setAttribute("aria-hidden", "true"); canvas.style.cssText = img.style.cssText;
    const box = img.getBoundingClientRect(), sharp = Math.min(window.devicePixelRatio || 1, 2.5);
    const high = Math.min(box.height || 200, (box.width || 200) / ratio);
    const h = Math.min(SIDE, Math.round(high * GROW * sharp), Math.floor(SIDE / Math.max(1, ratio)));
    canvas.height = Math.max(60, h); canvas.width = Math.max(1, Math.round(canvas.height * ratio));
    const o = { canvas, img, ratio, hero: HEROES[hero], pen: canvas.getContext("2d"), tex: texture(img), cut: HEROES[hero].limb && mask(hero), shift: Math.random() * 20, joy: -9 };
    draw(o, performance.now() / 1000);
    img.replaceWith(canvas); live.push(o);
    const touch = canvas.closest("button, .body") || canvas;
    touch.addEventListener("pointerdown", () => { o.joy = performance.now() / 1000; });
    if (!running) { running = true; requestAnimationFrame(frame); }
  }

  function draw(o, now) {
    const { hero, ratio: r } = o, t = now + o.shift, joy = Math.max(0, 1 - (now - o.joy) / .9);
    const b = hero.body(t), lively = 1 + joy * .6;
    const at = new Float32Array(MAX * 4).fill(1), how = new Float32Array(MAX * 4), move = new Float32Array(MAX * 2);
    for (let i = 0; i < MAX; i++) at[i * 4] = -9;
    hero.parts.forEach((p, i) => {
      const m = p.move(t);
      at.set([p.at[0] * r, p.at[1], p.at[2] * r, p.at[3]], i * 4);
      how.set([p.pivot[0] * r, p.pivot[1], (m.rot || 0) * lively, m.size || 0], i * 4);
      move.set([(m.x || 0) * r, m.y || 0], i * 2);
    });
    const { width: w, height: h } = o.canvas;
    gl.viewport(0, 0, w, h);
    const l = hero.limb;
    if (l) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, o.cut); gl.uniform1i(where.cut, 1); gl.uniform1f(where.turn, l.move(t) * lively); }
    gl.uniform4f(where.limb, l ? l.pivot[0] * r : 0, l ? l.pivot[1] : 0, l ? l.bend[0] : 0, l ? l.bend[1] : 0);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, o.tex);
    gl.uniform1f(where.ratio, r); gl.uniform1f(where.time, t % (TAU * 200)); gl.uniform1f(where.flame, hero.flame ? lively : 0);
    gl.uniform4f(where.body, b.breath || 0, (b.hop || 0) + .075 * Math.abs(sin(joy * Math.PI * 2)) * joy, (b.lean || 0) * lively, b.shake || 0);
    gl.uniform4fv(where.at, at); gl.uniform4fv(where.how, how); gl.uniform2fv(where.shift, move);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    o.pen.clearRect(0, 0, w, h); o.pen.drawImage(board, 0, SIDE - h, w, h, 0, 0, w, h);
  }

  function frame(ms) {
    live = live.filter(o => o.canvas.isConnected);
    if (!live.length || !gl) { running = false; return; }
    requestAnimationFrame(frame);
    if (ms - last < 30) return; // близько 30 кадрів за секунду: плавно і не гріє телефон
    last = ms;
    for (const o of live) draw(o, ms / 1000);
  }

  // знаходить на екрані картинки з data-hero і оживлює їх
  function scan(root) {
    if (!start()) return;
    root.querySelectorAll("img[data-hero]").forEach(img => {
      const go = () => { try { adopt(img, img.dataset.hero); } catch (e) { console.warn("alive:", e); } };
      img.complete && img.naturalWidth ? go() : img.addEventListener("load", go, { once: true });
    });
  }
  return { scan, count: () => live.length };
})();
