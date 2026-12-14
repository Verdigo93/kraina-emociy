// Оживлює героїв: картинка лишається тією самою, а шейдер м'яко вигинає її частини.
// Кожен герой кліпає, дихає і рухається по-своєму. Якщо телефон не вміє WebGL
// або людина вимкнула анімації, лишається звичайна картинка.
window.Alive = (() => {
  const PAD = 0.06, GROW = 1 + PAD * 2; // запас довкола картинки, щоб рух не обрізався (у CSS: scale 1.12)
  const sin = Math.sin, TAU = Math.PI * 2;
  const ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  // 0 більшість часу і плавно 1 на `len` секунд раз на `every` секунд
  const burst = (t, every, len, shift = 0) => { const x = (t + shift) % every; return x > len ? 0 : ease(x / (len * .2)) * ease((len - x) / (len * .2)); };

  /* Координати в частках ширини й висоти картинки.
     eyes: [x, y, радіус x, радіус y]; lid: чистий шматок хутра, з якого «шиється» повіка.
     parts: at: центр і радіуси частини; pivot: навколо чого крутиться; move(t) -> {rot, size, x, y} */
  const HEROES = {
    radusia: {
      eyes: [[.365, .293, .072, .054], [.668, .277, .074, .056]], lid: [.5, .19], blink: [2, 4],
      body: t => ({ breath: .012 * sin(t * 2.4), hop: .035 * Math.abs(sin(t * 3.4)) * burst(t, 6, 1.9, 2), lean: .018 * sin(t * 1.7) }),
      parts: [
        { at: [.1, .53, .24, .17], pivot: [.23, .62], move: t => ({ rot: .06 * sin(t * 2) + .2 * sin(t * 9) * burst(t, 4.2, 1.7) }) },
        { at: [.84, .13, .2, .14], pivot: [.84, .14], move: t => ({ rot: .16 * sin(t * 1.9) }) },
      ],
    },
    sumusyk: {
      eyes: [[.345, .325, .112, .07], [.705, .325, .112, .07]], lid: [.5, .19], blink: [2.6, 5], lidTime: .42,
      body: t => ({ breath: .016 * sin(t * 1.3), lean: .012 * sin(t * .8) }),
      parts: [
        { at: [.5, .27, .75, .36], pivot: [.5, .53], move: t => ({ rot: .045 * sin(t * .9), y: .008 * sin(t * 1.3) }) },
        { at: [.545, .69, .13, .12], pivot: [.545, .62], move: t => ({ y: .012 + .012 * sin(t * 1.6), size: .06 * sin(t * 1.6) }) },
        { at: [.84, .72, .16, .18], pivot: [.8, .6], move: t => ({ rot: .07 * sin(t * 1.1) }) },
      ],
    },
    zliuchyk: {
      eyes: [[.325, .555, .112, .054], [.605, .555, .112, .054]], lid: [.47, .44], blink: [2.5, 5], flame: 1,
      body: t => ({ breath: .016 * sin(t * 3.6), shake: .006 * sin(t * 46) * burst(t, 4.5, 1.1, 1) }),
      parts: [
        { at: [.9, .69, .2, .14], pivot: [.74, .75], move: t => ({ rot: .05 * sin(t * 2.4) + .17 * sin(t * 15) * burst(t, 4.5, 1.3, 1) }) },
        { at: [.47, .68, .16, .05], pivot: [.47, .68], move: t => ({ size: .12 * sin(t * 2.2) }) },
      ],
    },
    strakhosia: {
      eyes: [[.39, .31, .092, .086], [.61, .31, .092, .086]], lid: [.5, .19], blink: [1.2, 3],
      look: [[.42, .313], [.585, .31]], lookSize: [.085, .085], gaze: t => [.026 * Math.sign(sin(t * 1.5)) * ease(Math.abs(sin(t * 1.5)) * 5) - .006, .004 * sin(t * 3)],
      body: t => ({ breath: .01 * sin(t * 4), shake: .005 * sin(t * 52) * (.25 + burst(t, 3.6, 1.6)) }),
      parts: [
        { at: [.1, .45, .2, .18], pivot: [.18, .36], move: t => ({ rot: .1 * sin(t * 2.1) }) },
        { at: [.9, .45, .2, .18], pivot: [.82, .36], move: t => ({ rot: -.1 * sin(t * 2.1 + .5) }) },
      ],
    },
    brydosia: {
      eyes: [[.255, .372, .094, .034], [.505, .37, .1, .04]], lid: [.25, .45], blink: [2, 4.5],
      body: t => ({ breath: .011 * sin(t * 2), lean: .016 * sin(t * 1.1) }),
      parts: [
        { at: [.42, .3, .75, .37], pivot: [.45, .56], move: t => ({ rot: .035 * sin(t * 1.2) + .05 * sin(t * 13) * burst(t, 5, .9, 2) }) },
        { at: [.375, .55, .14, .09], pivot: [.42, .49], move: t => ({ rot: .22 * sin(t * 4.2), size: .08 * sin(t * 2.1) }) },
        { at: [.58, .06, .26, .12], pivot: [.53, .125], move: t => ({ rot: .1 * sin(t * 2.4 + 1) }) },
      ],
    },
    zazdryk: {
      eyes: [[.35, .4, .118, .068], [.66, .4, .112, .066]], lid: [.5, .22], blink: [2.6, 5],
      look: [[.4, .385], [.7, .385]], lookSize: [.095, .078], gaze: t => [-.062 * burst(t, 5.2, 2.4, 1), 0],
      body: t => ({ breath: .02 * sin(t * 1.9), lean: .01 * sin(t * .9) }),
      parts: [{ at: [.5, .55, .16, .06], pivot: [.5, .55], move: t => ({ size: .1 * sin(t * 1.9) }) }],
    },
    zdyvasyk: {
      eyes: [[.32, .225, .128, .11], [.68, .225, .128, .11]], lid: [.5, .085], blink: [1.6, 3.6],
      look: [[.365, .235], [.632, .235]], lookSize: [.11, .085], gaze: t => [.016 * sin(t * 1.3), -.018 * burst(t, 5, 2)],
      body: t => ({ breath: .012 * sin(t * 2.6), hop: .045 * Math.abs(sin(t * 4)) * burst(t, 5, 1.57), lean: .01 * sin(t * 1.4) }),
      parts: [
        { at: [.5, .425, .16, .15], pivot: [.5, .425], move: t => ({ size: .07 * sin(t * 2.6) + .2 * burst(t, 5, 2) }) },
        { at: [.5, .63, .22, .1], pivot: [.5, .63], move: t => ({ y: .008 * sin(t * 5.2) }) },
      ],
    },
    soromchyk: {
      eyes: [[.43, .29, .1, .058], [.755, .278, .092, .058]], lid: [.6, .19], blink: [1.6, 3.6], lidTime: .3,
      look: [[.452, .292], [.765, .275]], lookSize: [.08, .052], gaze: t => [-.034 * burst(t, 4.6, 2, 1), .006 * burst(t, 4.6, 2, 1)],
      body: t => ({ breath: .011 * sin(t * 1.9), lean: .026 * sin(t * 1.25) }),
      parts: [
        { at: [.5, .24, .78, .33], pivot: [.5, .5], move: t => ({ rot: .035 * sin(t * 1.25 + .6) }) },
        { at: [.15, .09, .18, .12], pivot: [.22, .15], move: t => ({ rot: .25 * sin(t * 11) * burst(t, 3.8, .8) }) },
        { at: [.87, .08, .18, .12], pivot: [.82, .15], move: t => ({ rot: .25 * sin(t * 11) * burst(t, 3.8, .8, 1.9) }) },
      ],
    },
    obrazyk: {
      eyes: [[.35, .398, .106, .07], [.645, .398, .106, .07]], lid: [.5, .2], blink: [2.4, 4.6],
      look: [[.365, .39], [.615, .39]], lookSize: [.085, .065], gaze: t => [.022 * burst(t, 5.6, 2.2), 0],
      body: t => ({ breath: .022 * sin(t * 1.7), lean: .012 * sin(t * .85) }),
      parts: [
        { at: [.727, .478, .06, .065], pivot: [.727, .44], move: t => ({ y: .02 * ease((t % 3) / 2.6), size: .12 * sin(t * 2.1) }) },
        { at: [.53, .05, .24, .1], pivot: [.52, .1], move: t => ({ rot: .16 * sin(t * 2.2) }) },
      ],
    },
    liubusia: {
      eyes: [[.318, .365, .096, .06], [.67, .365, .096, .06]], lid: [.5, .24], blink: [2, 4],
      body: t => ({ breath: .011 * sin(t * 2.2), lean: .018 * sin(t * 1.3) }),
      parts: [
        { at: [.49, .61, .36, .2], pivot: [.49, .62], move: t => { const b = (t * 1.15) % 1; return { size: .1 * Math.exp(-((b - .12) ** 2) / .004) + .07 * Math.exp(-((b - .36) ** 2) / .005) }; } },
        { at: [.18, .065, .2, .12], pivot: [.265, .155], move: t => ({ rot: .16 * sin(t * 2.6) }) },
        { at: [.78, .06, .2, .12], pivot: [.715, .15], move: t => ({ rot: .16 * sin(t * 2.6 + 1.3) }) },
      ],
    },
    nudynka: {
      eyes: [[.245, .388, .09, .042], [.58, .372, .118, .048]], lid: [.42, .16], blink: [1.6, 3.4], lidTime: 1.1,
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
    varying vec2 uv; uniform sampler2D img; uniform float ratio, time, flame, lid;
    uniform vec4 body;                       // breath, hop, lean, shake
    uniform vec4 at[${MAX}], how[${MAX}]; uniform vec2 shift[${MAX}];   // how: pivot x, pivot y, rot, size
    uniform vec4 eye[2], look[2]; uniform vec2 gaze, fur;
    vec4 pick(vec2 p){ vec2 s = vec2(p.x/ratio, p.y); return (s.x<0.||s.x>1.||s.y<0.||s.y>1.) ? vec4(0.) : texture2D(img, s); }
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
      vec2 g = p;
      for (int i = 0; i < 2; i++) {
        float w = 1. - smoothstep(.45, 1., length((p - look[i].xy)/look[i].zw));
        g -= gaze*w;
      }
      vec4 col = pick(g);
      for (int i = 0; i < 2; i++) {
        vec2 e = (p - eye[i].xy)/eye[i].zw; float d = length(e);
        if (d < 1. && lid > .001) {
          float line = -1.05 + lid*(1.75 + .3*(1. - e.x*e.x));
          vec4 skin = pick(fur + (p - eye[i].xy)*vec2(.55, .4));
          // тінь тим самим кольором хутра, а не сірим
          vec3 deep = skin.rgb*skin.rgb;
          skin.rgb = mix(skin.rgb, deep, .18 + .22*smoothstep(-1., .9, e.y));
          float lash = (1. - smoothstep(.04, .13, abs(e.y - min(line - .07, .22 + .34*(1. - e.x*e.x)))))*(1. - smoothstep(.7, .92, abs(e.x)));
          skin.rgb = mix(skin.rgb, deep*deep*.22, lash*.88);
          col = mix(col, skin, (1. - smoothstep(-.04, .04, e.y - line))*(1. - smoothstep(.82, 1., d)));
        }
      }
      gl_FragColor = col;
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
    for (const n of ["ratio", "time", "flame", "lid", "body", "at", "how", "shift", "eye", "look", "gaze", "fur"]) where[n] = g.getUniformLocation(prog, n);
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

  function adopt(img, hero) {
    if (!gl || !img.isConnected) return;
    const canvas = document.createElement("canvas"), ratio = img.naturalWidth / img.naturalHeight;
    canvas.className = "alive"; canvas.setAttribute("aria-hidden", "true"); canvas.style.cssText = img.style.cssText;
    const box = img.getBoundingClientRect(), sharp = Math.min(window.devicePixelRatio || 1, 2.5);
    const high = Math.min(box.height || 200, (box.width || 200) / ratio);
    const h = Math.min(SIDE, Math.round(high * GROW * sharp), Math.floor(SIDE / Math.max(1, ratio)));
    canvas.height = Math.max(60, h); canvas.width = Math.max(1, Math.round(canvas.height * ratio));
    const o = { canvas, img, ratio, hero: HEROES[hero], pen: canvas.getContext("2d"), tex: texture(img), shift: Math.random() * 20, blinkAt: performance.now() / 1000 + .6 + Math.random() * 3, joy: -9 };
    draw(o, performance.now() / 1000);
    img.replaceWith(canvas); live.push(o);
    const touch = canvas.closest("button, .body") || canvas;
    touch.addEventListener("pointerdown", () => { o.joy = performance.now() / 1000; o.blinkAt = o.joy + .1; });
    if (!running) { running = true; requestAnimationFrame(frame); }
  }

  function eyelid(o, now) {
    const len = o.hero.lidTime || .24, x = now - o.blinkAt;
    if (x < 0) return 0;
    if (x > len) { const [a, b] = o.hero.blink; o.blinkAt = now + (Math.random() < .18 ? .12 : a + Math.random() * (b - a)); return 0; }
    return Math.min(1, 1.35 * sin(Math.PI * x / len));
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
    const eyes = hero.eyes.flatMap(e => [e[0] * r, e[1], e[2] * r, e[3]]);
    const looks = hero.look ? hero.look.flatMap(l => [l[0] * r, l[1], hero.lookSize[0] * r, hero.lookSize[1]]) : [-9, -9, 1, 1, -9, -9, 1, 1];
    const gaze = hero.gaze ? hero.gaze(t) : [0, 0];
    const { width: w, height: h } = o.canvas;
    gl.viewport(0, 0, w, h); gl.bindTexture(gl.TEXTURE_2D, o.tex);
    gl.uniform1f(where.ratio, r); gl.uniform1f(where.time, t % (TAU * 200)); gl.uniform1f(where.flame, hero.flame ? lively : 0); gl.uniform1f(where.lid, eyelid(o, now));
    gl.uniform4f(where.body, b.breath || 0, (b.hop || 0) + .075 * Math.abs(sin(joy * Math.PI * 2)) * joy, (b.lean || 0) * lively, b.shake || 0);
    gl.uniform4fv(where.at, at); gl.uniform4fv(where.how, how); gl.uniform2fv(where.shift, move);
    gl.uniform4fv(where.eye, eyes); gl.uniform4fv(where.look, looks);
    gl.uniform2f(where.gaze, gaze[0] * r, gaze[1]); gl.uniform2f(where.fur, hero.lid[0] * r, hero.lid[1]);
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
