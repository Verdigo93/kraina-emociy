// Світ Страхосі: нічна кімната, гірлянда й клаптикова ковдра.
// Кожна гра засвічує одну лампочку гірлянди, і в кімнаті стає світліше. Клаптик ковдри = гра.
// Тексти: worlds/strakhosia/world.json. Спільні помічники (K) приходять із worlds.js.
Worlds.own.strakhosia = (C, hero, W, K) => {
  const { rnd, clamp, capture, middle, burst } = K, icon = C.icon, dir = "worlds/strakhosia/", TOTAL = W.games.length;
  const say = id => Sound.say(`${dir}say/${id}.m4a`);
  const store = K.store("lights-strakhosia"), trips = K.store("trip-strakhosia");
  const lit = () => W.games.filter(g => store.get().includes(g.id)).length;
  const mix = list => list.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
  const back = (label = "Назад") => `<button class="round js-back" aria-label="${label}">${icon("i-back")}</button>`;
  const hand = (cls, style = "") => `<svg class="guide ${cls}" style="${style}" aria-hidden="true"><use href="#i-hand"/></svg>`;
  const noHand = root => root.querySelectorAll(".guide").forEach(h => h.remove());
  const again = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  const HUES = ["#FFD45E", "#FF9DC4", "#8FD3FF", "#A8E88C", "#FFB067", "#C8A8FF", "#FFE9A0"];

  // значки на клаптиках ковдри: темно-фіолетові лінії
  const glyph = inner => `<svg class="stitchy" viewBox="0 0 64 64" aria-hidden="true">${inner}</svg>`;
  const ART = {
    shadow: glyph(`<path d="M10 12h18l-4 12H14z"/><path d="M19 24v6"/><path d="M34 56c0-14 4-26 12-26s10 10 10 26l-4-4-4 4-4-4-4 4z" fill="currentColor" stroke="none" opacity=".75"/><path d="M28 18l8 8"/>`),
    spider: glyph(`<path d="M32 4v18"/><circle cx="32" cy="36" r="10"/><path d="M23 31l-11-6M22 37H9M23 42l-10 8M41 31l11-6M42 37h13M41 42l10 8"/><circle cx="28.5" cy="35" r="1.5" fill="currentColor"/><circle cx="35.5" cy="35" r="1.5" fill="currentColor"/>`),
    heart: glyph(`<path d="M32 54C14 41 8 31 10 22s14-13 22-4c8-9 20-5 22 4s-4 19-22 32z"/><path d="M14 33h9l4-7 5 14 4-7h14"/>`),
    lights: glyph(`<path d="M4 14q28 18 56 0"/><path d="M16 21v5M32 23v5M48 21v5"/><path d="M12 26h8l-1 8a3 3 0 0 1-6 0zM28 28h8l-1 8a3 3 0 0 1-6 0zM44 26h8l-1 8a3 3 0 0 1-6 0z"/>`),
    lullaby: glyph(`<path d="M40 10A22 22 0 1 0 54 44 18 18 0 1 1 40 10z"/><path d="M42 22h8l-8 8h8M50 12h5l-5 5h5"/>`),
    sounds: glyph(`<path d="M20 42c0-6 4-8 4-14a10 10 0 0 1 20 0c0 6-6 8-6 14s-4 10-10 10"/><path d="M29 30a3 3 0 0 1 6 0"/><path d="M50 18c4 4 4 14 0 18M55 13c7 7 7 21 0 28"/>`),
    monster: glyph(`<path d="M14 54c-2-14 2-30 18-30s20 16 18 30l-6-4-6 4-6-4-6 4-6-4z"/><path d="M26 24l6-14 6 14"/><circle cx="26" cy="38" r="3"/><circle cx="38" cy="38" r="3"/><path d="M26 46q6 5 12 0"/>`),
  };

  // зірочки розлітаються з точки дотику
  function twinkle(box, x, y, n = 7) { burst(box, x, y, "t-star", n); }

  /* ---------- нічна кімната ---------- */
  function hub(fresh, glowing) {
    const done = [...store.get(), ...trips.get()], n = lit(), was = glowing ? n - 1 : n, calm = n === TOTAL;
    // лампочки висять на дроті: та сама крива, що й у svg (y = 6 + 80·t·(1 − t) з 40 одиниць висоти)
    const bulbs = W.games.map((g, i) => { const x = (i + .5) / TOTAL * 100, t = (x + 2) / 104; return `<i class="bulb ${store.get().includes(g.id) && !(glowing && g.id === fresh) ? "on" : ""}" data-id="${g.id}" style="left:${x.toFixed(1)}%;top:${((6 + 80 * t * (1 - t)) / 40 * 100).toFixed(1)}%;--c:${HUES[i]};--t:${rnd(-3, 0).toFixed(2)}s"></i>`; }).join("");
    const patch = (id, name, inner, k) => `<button class="patch js-open p${k % 5} ${done.includes(id) ? "done" : ""} ${id === fresh ? "fresh" : ""}" data-id="${id}">${inner}<span>${name}</span></button>`;
    const root = C.show(`nightly hub ${calm ? "calm" : ""}`, `
      <div class="dusk" style="--dark:${(1 - was / TOTAL).toFixed(3)}">
        <img class="back" src="${dir}pics/${calm ? "friend" : "room"}.webp" alt="">
        <div class="garland"><svg class="wire" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M-2 6Q50 46 102 6"/></svg>${bulbs}</div>
        <button class="peek js-doll" aria-label="Страхося"></button>
        <div class="bar"><button class="round js-home" aria-label="До всіх друзів">${icon("i-home")}</button><button class="round js-parents" aria-label="Для мами й тата">${icon("i-book")}</button></div>
        <p class="hush" aria-live="polite">${calm ? W.rest : W.hello}</p>
      </div>
      <div class="quilt">
        ${W.watch.map((v, k) => `<button class="patch photo js-watch p${(k + 2) % 5}" data-id="${v.id}"><span class="snap"><img src="${dir}${v.id}.webp" alt=""></span><span>${v.name}</span></button>`).join("")}
        ${W.games.map((g, k) => patch(g.id, g.name, ART[g.id], k)).join("")}${patch("body", W.body.name, `<img class="face" src="heroes/${hero.id}_s.webp" alt="">`, 7)}
      </div>`);
    let v = 0;
    root.querySelector(".js-doll").addEventListener("pointerdown", e => { say(W.voices[v++ % W.voices.length]); C.buzz(); twinkle(root, e.clientX, e.clientY, 5); });
    C.on(root, ".js-home", () => C.home()); C.on(root, ".js-parents", () => K.parents(() => hub()));
    C.on(root, ".js-watch", el => watch(el.dataset.id));
    C.on(root, ".js-open", el => { Sound.pop(); el.classList.add("tapped"); C.later(() => (el.dataset.id === "body" ? body() : play(el.dataset.id)), 300); });
    if (!fresh) return;
    const g = W.games.find(x => x.id === fresh), text = root.querySelector(".hush");
    text.textContent = g ? g.end : W.body.end;
    if (g) C.later(() => say(g.win), 400);
    if (!glowing) return;
    C.later(() => {
      const b = root.querySelector(`.bulb[data-id="${fresh}"]`); b.classList.add("on", "new");
      root.querySelector(".dusk").style.setProperty("--dark", (1 - n / TOTAL).toFixed(3)); Sound.bell(W.games.indexOf(g) + 1); C.buzz("ok"); twinkle(root, ...middle(b), 8);
    }, 900);
  }

  // усі лампочки світять: Страхося співає
  function finale() {
    const root = C.show("nightly starlit", `<img class="back" src="${dir}pics/friend.webp" alt=""><div class="tell">${W.bloom}</div>`);
    Sound.sing(`${dir}chorus.m4a`); C.buzz("ok");
    const shine = () => { const r = root.getBoundingClientRect(); for (let i = 0; i < 4; i++) twinkle(root, rnd(r.left + 30, r.right - 30), rnd(r.top + r.height * .3, r.bottom - 40), 4); };
    shine(); C.later(shine, 2600); C.later(shine, 5600); C.later(shine, 8800);
    let left = false; const go = () => { if (left) return; left = true; hub(); };
    C.later(go, 13500); C.later(() => root.addEventListener("click", go), 1800);
  }

  /* ---------- мультик ---------- */
  function watch(id) {
    const root = C.show("nightly movie", `<video class="reel" src="${dir}${id}.mp4" poster="${dir}${id}.webp" playsinline preload="auto"></video>
      <div class="bar">${back()}</div><button class="playbig js-toggle" aria-label="Грати">${icon("i-play")}</button><div class="line"><i></i></div>`);
    const v = root.querySelector("video"), b = root.querySelector(".js-toggle");
    const go = () => (v.paused ? v.play().catch(() => { /* лишається кнопка */ }) : v.pause());
    b.onclick = go; v.onclick = go;
    v.onplay = () => b.classList.add("off"); v.onpause = () => b.classList.remove("off");
    v.ontimeupdate = () => { root.querySelector(".line i").style.width = `${100 * v.currentTime / (v.duration || 1)}%`; };
    v.onended = () => { const r = root.getBoundingClientRect(); twinkle(root, r.width / 2, r.height * .6, 12); C.later(() => hub(), 1600); };
    C.on(root, ".js-back", () => hub()); go();
  }

  /* ---------- де живе страх: ку-ку з-під ковдри ---------- */
  function body() {
    const S = W.body.spots, root = C.show("nightly play peekaboo", `<div class="stage"><div class="sfig">${C.pic(hero.id)}<button class="blanket" aria-label="Ковдра"><i></i></button></div>${hand("tap", "left:50%;top:52%")}</div>
      <div class="bar">${back()}</div><div class="tell" aria-live="polite">${W.body.ask}</div>`);
    const blanket = root.querySelector(".blanket"), text = root.querySelector(".tell"); let n = 0;
    blanket.addEventListener("click", e => {
      if (n >= S.length) return;
      noHand(root); const s = S[n++];
      blanket.style.top = `${s.y}%`; text.textContent = s.text; if (s.say) say(s.say);
      Sound.tone(520, 0, .14, "sine", .14, 780); Sound.bell(n); C.buzz(); twinkle(root.querySelector(".stage"), e.clientX, e.clientY, 4);
      if (n < S.length) return;
      blanket.classList.add("off"); trips.add("body"); C.remember(hero.id);
      C.later(() => { text.textContent = W.body.end; say("hug"); }, 2800);
      C.later(() => hub("body"), 8000);
    });
    C.on(root, ".js-back", () => hub());
  }

  /* ---------- спільне для ігор ---------- */
  const play = id => GAMES[id](W.games.find(x => x.id === id));
  function scene(g, cls, html) {
    const root = C.show(`nightly play ${cls}`, `<div class="stage">${html}</div><div class="bar">${back()}</div><div class="tell" aria-live="polite">${g.ask}</div>`);
    C.on(root, ".js-back", () => hub()); C.later(() => say(g.say), 350);
    const won = (wait = 1800) => {
      if (root.won) return; root.won = true; Sound.win(); C.buzz("ok");
      const r = root.getBoundingClientRect(); for (let i = 0; i < 4; i++) C.later(() => twinkle(root, rnd(r.left + 40, r.right - 40), rnd(r.top + r.height * .3, r.bottom - 80), 5), i * 240);
      C.later(() => glowed(g), wait);
    };
    return [root, root.querySelector(".stage"), won];
  }
  function glowed(g) {
    const fresh = !store.get().includes(g.id); store.add(g.id); C.remember(hero.id);
    if (fresh && lit() === TOTAL) return finale();
    hub(g.id, fresh);
  }

  // звуки ночі з простих тонів
  const NOISE = {
    owl() { Sound.tone(420, 0, .34, "sine", .26, 385); Sound.tone(405, .5, .6, "sine", .26, 330); },
    wind() { Sound.whoosh(2, .32, 260, 900); },
    clock() { for (let i = 0; i < 6; i++) Sound.tone(i % 2 ? 1500 : 1900, i * .34, .045, "square", .06); },
    cat() { Sound.tone(470, 0, .26, "triangle", .2, 820); Sound.tone(820, .24, .45, "triangle", .18, 430); },
    drip() { for (let i = 0; i < 3; i++) Sound.tone(1500 - i * 120, i * .45, .1, "sine", .24, 520); },
    frog() { for (let i = 0; i < 2; i++) { Sound.tone(190, i * .3, .09, "square", .09, 140); Sound.tone(230, i * .3 + .1, .11, "square", .09, 150); } },
  };

  const GAMES = {
    // тіні на стіні: обери, хто їх відкидає, і світло вмикається
    shadow(g) {
      const rounds = mix(g.things).slice(0, 4);
      const [root, stage, won] = scene(g, "wall", `<div class="lamp"></div><div class="shade"><span></span></div><div class="choices"></div>`);
      const shade = root.querySelector(".shade span"), box = root.querySelector(".choices"), text = root.querySelector(".tell"); let n = 0;
      const round = () => {
        const t = rounds[n], opts = mix([t, ...mix(g.things.filter(x => x !== t)).slice(0, 2)]);
        stage.classList.remove("lit"); shade.textContent = t.pic; again(shade, "rise"); text.textContent = g.ask;
        box.innerHTML = opts.map(o => `<button class="choice" data-pic="${o.pic}">${o.pic}</button>`).join("");
        box.querySelectorAll(".choice").forEach(b => b.addEventListener("click", () => {
          if (stage.classList.contains("lit")) return;
          if (b.dataset.pic !== t.pic) { Sound.no(); C.buzz(); b.classList.add("off"); again(b, "nope"); return; }
          stage.classList.add("lit"); b.classList.add("yes"); text.textContent = `${g.found} ${t.name}!`; Sound.bell(n * 2 + 1); C.buzz(); twinkle(stage, ...middle(shade), 6);
          if (++n === rounds.length) { C.later(() => { text.textContent = g.end; }, 1800); won(3400); } else C.later(round, 2300);
        }));
      };
      round();
    },

    // павучок: крок, тільки коли він спокійний
    spider(g) {
      const STEPS = 5, [root, stage, won] = scene(g, "web", `<div class="silk"></div><div class="bug calm">${SPIDER}</div><div class="track">${Array.from({ length: STEPS }, (_, i) => `<i style="--i:${i}"></i>`).join("")}</div><div class="walker">${C.pic(hero.id)}</div><button class="step" aria-label="Крок">${"👣"}</button>${hand("tap", "left:50%;top:88%")}`);
      const bug = root.querySelector(".bug"), walker = root.querySelector(".walker"), btn = root.querySelector(".step"), text = root.querySelector(".tell"), dots = root.querySelectorAll(".track i"); let n = 0, calm = true;
      const mood = () => {
        if (root.won || n >= STEPS) return;
        calm = !calm; bug.classList.toggle("calm", calm); bug.classList.toggle("wiggle", !calm); btn.classList.toggle("wait", !calm);
        if (calm && text.textContent === g.wait) text.textContent = g.ask;
        C.later(mood, calm ? rnd(2200, 3400) : rnd(1100, 1700));
      };
      C.later(mood, 2600);
      const put = () => { walker.style.setProperty("--n", n / STEPS); };
      put();
      btn.addEventListener("click", () => {
        if (root.won || n >= STEPS) return;
        noHand(root);
        if (!calm) { text.textContent = g.wait; again(walker, "shiver"); Sound.no(); return; }
        dots[n].classList.add("on"); n++; put(); Sound.bell(n + 1); C.buzz();
        if (n < STEPS) return;
        bug.className = "bug calm chum"; btn.disabled = true; text.textContent = g.end;
        C.later(() => say("kind"), 600); C.later(() => { say("better"); twinkle(stage, ...middle(bug), 8); }, 3400); won(6400);
      });
    },

    // серденько: торкатися повільно, і стукіт сповільнюється
    heart(g) {
      const NEED = 8, [root, stage, won] = scene(g, "clinic", `<img class="back" src="${dir}doctor.webp" alt=""><div class="pace"></div><button class="ticker" aria-label="Серденько"><svg viewBox="0 0 100 92" aria-hidden="true"><path d="M50 88C18 66 4 50 6 30 8 12 30 2 50 20 70 2 92 12 94 30c2 20-12 36-44 58z"/></svg></button>${hand("tap", "left:50%;top:58%")}`);
      const heart = root.querySelector(".ticker"), text = root.querySelector(".tell"); let n = 0, last = 0, gap = 380, timer = 0;
      const beat = () => {
        if (!root.isConnected || root.calmed) return;
        again(heart, "thump"); Sound.tone(78, 0, .12, "sine", .5, 52); Sound.tone(70, .14, .12, "sine", .35, 48);
        timer = setTimeout(beat, gap);
      };
      heart.style.setProperty("--gap", `${gap}ms`); beat();
      heart.addEventListener("pointerdown", () => {
        if (root.calmed) return; noHand(root);
        const now = performance.now(), slow = now - last > 650; last = now;
        if (!slow) { text.textContent = g.fast; again(heart, "skip"); return; }
        n++; gap = 380 + n * 95; heart.style.setProperty("--gap", `${gap}ms`); root.style.setProperty("--k", n / NEED); text.textContent = g.ask; Sound.bell(n); C.buzz();
        if (n < NEED) return;
        root.calmed = true; clearTimeout(timer); text.textContent = g.end; heart.classList.add("calm");
        C.later(film, 2200);
      });
      function film() {
        stage.innerHTML = `<video class="back" src="${dir}doctor.mp4" poster="${dir}doctor.webp" playsinline></video>`;
        const v = stage.firstElementChild, end = () => won(1000);
        v.onended = end; v.onpause = () => v.ended && end(); C.later(end, 13000); // запас, якщо подія не прийде
        v.play().catch(() => { v.muted = true; v.play().catch(() => won()); });
      }
    },

    // гірлянда: протягнути дротик від лампочки до зірочки того ж кольору
    lights(g) {
      const COLS = ["#FFD45E", "#FF8FBE", "#7FCBFF", "#93E07A"], right = mix([0, 1, 2, 3]);
      const [root, stage, won] = scene(g, "fort", `<img class="back" src="${dir}pics/fort.webp" alt=""><div class="veil"></div><svg class="wires"></svg>
        ${COLS.map((c, i) => `<button class="plug" data-i="${i}" style="--c:${c};top:${30 + i * 15}%"></button>`).join("")}
        ${right.map((i, k) => `<div class="socket" data-i="${i}" style="--c:${COLS[i]};top:${30 + k * 15}%"><i></i></div>`).join("")}${hand("sweep2", "left:16%;top:30%")}`);
      const wires = root.querySelector(".wires"), sockets = [...root.querySelectorAll(".socket")]; let n = 0;
      const local = (x, y) => { const r = stage.getBoundingClientRect(); return [x - r.left, y - r.top]; };
      root.querySelectorAll(".plug").forEach(p => {
        let line = null, from = null;
        p.addEventListener("pointerdown", e => {
          if (p.classList.contains("on")) return; noHand(root); capture(p, e);
          from = local(...middle(p)); line = document.createElementNS("http://www.w3.org/2000/svg", "path"); line.setAttribute("class", "cord"); line.style.stroke = p.style.getPropertyValue("--c"); wires.append(line); Sound.pop(); draw(e);
        });
        const draw = e => { if (!line) return; const [x, y] = local(e.clientX, e.clientY); line.setAttribute("d", `M${from[0]} ${from[1]} Q${(from[0] + x) / 2} ${Math.max(from[1], y) + 50} ${x} ${y}`); };
        p.addEventListener("pointermove", draw);
        const drop = e => {
          if (!line) return;
          const s = sockets.find(o => { const r = o.getBoundingClientRect(); return e.clientX > r.left - 26 && e.clientX < r.right + 26 && e.clientY > r.top - 26 && e.clientY < r.bottom + 26; });
          if (!s || s.dataset.i !== p.dataset.i || s.classList.contains("on") || e.type === "pointercancel") { line.remove(); line = null; if (s) { Sound.no(); again(s, "nope"); } return; }
          const to = local(...middle(s)); line.setAttribute("d", `M${from[0]} ${from[1]} Q${(from[0] + to[0]) / 2} ${Math.max(from[1], to[1]) + 50} ${to[0]} ${to[1]}`); line.classList.add("on"); line = null;
          p.classList.add("on"); s.classList.add("on"); Sound.bell(n * 2 + 1); C.buzz(); twinkle(stage, e.clientX, e.clientY, 5);
          stage.style.setProperty("--k", ++n / COLS.length);
          if (n === COLS.length) { root.querySelector(".tell").textContent = g.end; won(2600); }
        };
        p.addEventListener("pointerup", drop); p.addEventListener("pointercancel", drop);
      });
    },

    // колискова: гойдати місяць-колиску, кожне гойдання — нота
    lullaby(g) {
      const SONG = [[523, 523], [784, 784], [880, 880], [784, 0], [698, 698], [659, 659], [587, 523]], SWINGS = SONG.length;
      const [root, stage, won] = scene(g, "starsky", `<div class="stars">${Array.from({ length: SWINGS }, (_, i) => `<i style="left:${[14, 80, 30, 66, 8, 90, 50][i]}%;top:${[20, 18, 30, 28, 40, 42, 16][i]}%"></i>`).join("")}</div><div class="cradle"><i class="rope"></i><div class="moon"><svg viewBox="0 0 200 120" aria-hidden="true"><path d="M8 20c10 54 50 90 92 90s82-36 92-90c-24 30-56 44-92 44S32 50 8 20z"/></svg><div class="sleeper">${C.pic(hero.id)}</div></div></div>${hand("sweep", "left:50%;top:76%")}`);
      const cradle = root.querySelector(".cradle"), stars = root.querySelectorAll(".stars i"); let n = 0, side = 0, from = null, angle = 0;
      const swing = e => {
        if (from === null || root.won) return;
        angle = clamp((e.clientX - from) / 3, -26, 26); cradle.style.transform = `rotate(${angle}deg)`;
        const now = angle > 12 ? 1 : angle < -12 ? -1 : 0;
        if (!now || now === side) return;
        if (side) { const [a, b] = SONG[n]; Sound.tone(a, 0, .55, "triangle", .15); if (b) Sound.tone(b, .32, .6, "triangle", .15); stars[n].classList.add("on"); C.buzz(); n++; }
        side = now;
        if (n === SWINGS) { from = null; cradle.style.transform = ""; cradle.classList.add("asleep"); root.querySelector(".tell").textContent = g.end; C.later(film, 1800); }
      };
      stage.addEventListener("pointerdown", e => { if (root.won) return; noHand(root); capture(stage, e); from = e.clientX; cradle.classList.add("held"); });
      stage.addEventListener("pointermove", swing);
      ["pointerup", "pointercancel"].forEach(t => stage.addEventListener(t, () => { from = null; cradle.classList.remove("held"); cradle.style.transform = ""; }));
      function film() {
        stage.insertAdjacentHTML("beforeend", `<video class="back dream" src="${dir}sleep.mp4" poster="${dir}sleep.webp" autoplay muted loop playsinline></video>`);
        won(5200);
      }
    },

    // що шумить: послухати й знайти
    sounds(g) {
      const rounds = mix(g.noises).slice(0, 4);
      const [root, stage, won] = scene(g, "listen", `<img class="back" src="${dir}window.webp" alt=""><div class="peephole"><span></span></div><button class="ear" aria-label="${g.again}"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M20 42c0-6 4-8 4-14a10 10 0 0 1 20 0c0 6-6 8-6 14s-4 10-10 10"/><path d="M29 30a3 3 0 0 1 6 0"/><path d="M50 18c4 4 4 14 0 18M55 13c7 7 7 21 0 28"/></svg>${g.again}</button><div class="choices"></div>`);
      const box = root.querySelector(".choices"), text = root.querySelector(".tell"), ear = root.querySelector(".ear"), frame = root.querySelector(".peephole span"); let n = 0, solved = false;
      const hear = () => { NOISE[rounds[n].id](); again(ear, "chime"); };
      ear.addEventListener("click", hear);
      const round = () => {
        const t = rounds[n], opts = mix([t, ...mix(g.noises.filter(x => x !== t)).slice(0, 2)]); solved = false;
        text.textContent = g.ask; frame.textContent = "?"; frame.parentElement.classList.remove("shown");
        box.innerHTML = opts.map(o => `<button class="choice" data-id="${o.id}" aria-label="${o.name}">${o.pic}</button>`).join("");
        C.later(hear, n ? 500 : 2600);
        box.querySelectorAll(".choice").forEach(b => b.addEventListener("click", () => {
          if (solved) return;
          if (b.dataset.id !== t.id) { Sound.no(); C.buzz(); b.classList.add("off"); again(b, "nope"); return; }
          solved = true; b.classList.add("yes"); frame.textContent = t.pic; frame.parentElement.classList.add("shown"); text.textContent = `${g.found} ${t.name}!`; C.buzz(); NOISE[t.id](); twinkle(stage, ...middle(frame), 6);
          if (++n === rounds.length) { C.later(() => { text.textContent = g.end; }, 1900); won(3600); } else C.later(round, 2600);
        }));
      };
      round();
    },

    // монстрик під ліжком: прикрасити, і він стає смішним
    monster(g) {
      const ITEMS = [["hat", "🎀"], ["eyes", "🕶️"], ["nose", "🍓"], ["balloon", "🎈"]];
      const [root, stage, won] = scene(g, "bedside", `<div class="bed"></div><div class="beast" style="--k:0">${BEAST}${ITEMS.map(([id]) => `<span class="trim ${id}"></span>`).join("")}</div><div class="choices">${mix(ITEMS).map(([id, pic]) => `<button class="choice" data-id="${id}">${pic}</button>`).join("")}</div>`);
      const beast = root.querySelector(".beast"); let n = 0;
      root.querySelectorAll(".choice").forEach(b => b.addEventListener("click", () => {
        if (b.classList.contains("used")) return;
        const spot = root.querySelector(`.trim.${b.dataset.id}`), [bx, by] = middle(b), [sx, sy] = middle(spot);
        b.classList.add("used"); const fly = document.createElement("span"); fly.className = "flyer"; fly.textContent = b.textContent;
        const s = stage.getBoundingClientRect(); fly.style.cssText = `left:${bx - s.left}px;top:${by - s.top}px`; stage.append(fly);
        requestAnimationFrame(() => { fly.style.left = `${sx - s.left}px`; fly.style.top = `${sy - s.top}px`; fly.style.scale = 1.2; });
        C.later(() => {
          fly.remove(); spot.textContent = b.textContent; spot.classList.add("on"); n++; beast.style.setProperty("--k", n / ITEMS.length); again(beast, "giggle");
          [0, 1, 2].forEach(i => Sound.tone(600 + i * 140 + n * 60, i * .1, .12, "triangle", .14)); C.buzz(); twinkle(stage, sx, sy, 4);
          if (n === 2) beast.classList.add("smile");
          if (n === ITEMS.length) { beast.classList.add("chum"); root.querySelector(".tell").textContent = g.end; won(2800); }
        }, 520);
      }));
    },
  };

  // павучок з великими добрими очима
  const SPIDER = `<svg viewBox="0 0 120 100" aria-hidden="true"><g class="legs" fill="none" stroke="#3A2550" stroke-width="5" stroke-linecap="round"><path d="M44 50Q24 34 10 44"/><path d="M44 58Q22 56 8 66"/><path d="M46 64Q30 78 18 90"/><path d="M50 68Q44 84 38 96"/><path d="M76 50Q96 34 110 44"/><path d="M76 58Q98 56 112 66"/><path d="M74 64Q90 78 102 90"/><path d="M70 68Q76 84 82 96"/></g><ellipse cx="60" cy="58" rx="22" ry="20" fill="#4B3168"/><circle cx="60" cy="38" r="17" fill="#5C3D7E"/><circle cx="53" cy="36" r="7" fill="#fff"/><circle cx="67" cy="36" r="7" fill="#fff"/><circle cx="54" cy="37" r="3.5" fill="#222"/><circle cx="66" cy="37" r="3.5" fill="#222"/><path class="grin" d="M53 46q7 6 14 0" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/><circle cx="47" cy="44" r="3" fill="#FF9DC4" opacity=".7"/><circle cx="73" cy="44" r="3" fill="#FF9DC4" opacity=".7"/></svg>`;
  // монстрик: пухнаста тінь, брови й рот змінюються, коли він стає добрим
  const BEAST = `<svg viewBox="0 0 220 200" aria-hidden="true"><path class="fur" d="M20 196c-8-60 0-120 40-150 12-28 30-38 50-24 20-14 38-4 50 24 40 30 48 90 40 150-14-10-24-10-36 0-12-10-24-10-36 0-12-10-24-10-36 0-12-10-24-10-36 0-12-10-22-10-36 0z"/><g class="eyeglow"><circle cx="82" cy="92" r="20"/><circle cx="138" cy="92" r="20"/></g><circle cx="86" cy="96" r="9" fill="#1A1030"/><circle cx="134" cy="96" r="9" fill="#1A1030"/><g class="brows" stroke="#1A1030" stroke-width="8" stroke-linecap="round"><path class="bl" d="M60 64l40 14"/><path class="br" d="M160 64l-40 14"/></g><path class="fangs" d="M76 140h68l-8 14-9-12-9 14-8-14-9 14-9-12-8 12z" fill="#fff" stroke="#1A1030" stroke-width="4" stroke-linejoin="round"/><path class="grin" d="M76 136q34 30 68 0" fill="#FF8FB0" stroke="#1A1030" stroke-width="5" stroke-linecap="round"/></svg>`;

  hub();
};
