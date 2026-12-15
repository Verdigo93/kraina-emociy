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
  const HUES = ["#FFD45E", "#FF9DC4", "#8FD3FF", "#A8E88C", "#FFB067", "#C8A8FF", "#FFE9A0", "#7FE0D2", "#FF8F8F", "#B8F06A"];

  // значки на клаптиках ковдри: темно-фіолетові лінії
  const glyph = inner => `<svg class="stitchy" viewBox="0 0 64 64" aria-hidden="true">${inner}</svg>`;
  const ART = {
    shadow: glyph(`<path d="M10 12h18l-4 12H14z"/><path d="M19 24v6"/><path d="M34 56c0-14 4-26 12-26s10 10 10 26l-4-4-4 4-4-4-4 4z" fill="currentColor" stroke="none" opacity=".75"/><path d="M28 18l8 8"/>`),
    spider: glyph(`<path d="M32 4v18"/><circle cx="32" cy="36" r="10"/><path d="M23 31l-11-6M22 37H9M23 42l-10 8M41 31l11-6M42 37h13M41 42l10 8"/><circle cx="28.5" cy="35" r="1.5" fill="currentColor"/><circle cx="35.5" cy="35" r="1.5" fill="currentColor"/>`),
    heart: glyph(`<path d="M32 54C14 41 8 31 10 22s14-13 22-4c8-9 20-5 22 4s-4 19-22 32z"/><path d="M14 33h9l4-7 5 14 4-7h14"/>`),
    lights: glyph(`<path d="M4 14q28 18 56 0"/><path d="M16 21v5M32 23v5M48 21v5"/><path d="M12 26h8l-1 8a3 3 0 0 1-6 0zM28 28h8l-1 8a3 3 0 0 1-6 0zM44 26h8l-1 8a3 3 0 0 1-6 0z"/>`),
    lullaby: glyph(`<path d="M40 10A22 22 0 1 0 54 44 18 18 0 1 1 40 10z"/><path d="M42 22h8l-8 8h8M50 12h5l-5 5h5"/>`),
    fireflies: glyph(`<ellipse cx="32" cy="40" rx="9" ry="12" fill="currentColor" opacity=".35"/><ellipse cx="32" cy="40" rx="9" ry="12"/><circle cx="32" cy="22" r="6"/><path d="M28 17l-4-7M36 17l4-7"/><path d="M24 32q-14-10-16 4 2 8 16 0M40 32q14-10 16 4-2 8-16 0"/><path d="M12 52l-3 3M52 52l3 3M32 58v4"/>`),
    doctor: glyph(`<path d="M18 8v16a12 12 0 0 0 24 0V8"/><path d="M30 36v8a10 10 0 0 0 20 0v-6"/><circle cx="50" cy="34" r="5"/><path d="M14 8h8M38 8h8"/>`),
    teeth: glyph(`<path d="M16 12c6-4 12 2 16 2s10-6 16-2c8 6 4 18 0 26-2 6-3 16-7 16s-4-12-9-12-5 12-9 12-5-10-7-16c-4-8-8-20 0-26z"/><path d="M46 6l4-4M52 12l5-2"/>`),
    count: glyph(`<path d="M10 52V14l-6 6"/><path d="M24 22a8 8 0 0 1 16 0c0 8-16 16-16 30h16"/><path d="M50 14h10l-8 12a8 8 0 1 1-4 14"/>`),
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
        ${W.watch.map((v, k) => `<button class="patch photo js-watch p${(k + 2) % 5}" data-id="${v.id}" style="grid-column:span ${12 / W.watch.length}"><span class="snap"><img src="${dir}${v.id}.webp" alt=""></span><span>${v.name}</span></button>`).join("")}
        ${[...W.games.map((g, k) => patch(g.id, g.name, ART[g.id], k)), patch("body", W.body.name, `<img class="face" src="heroes/${hero.id}_s.webp" alt="">`, 7)].map((p, k, all) => { const tail = all.length % 4, last = k >= all.length - tail; return last ? p.replace("<button", `<button style="grid-column:span ${12 / tail}"`) : p; }).join("")}
      </div>`);
    let v = 0;
    root.querySelector(".js-doll").addEventListener("pointerdown", e => { say(W.voices[v++ % W.voices.length]); C.buzz(); twinkle(root, e.clientX, e.clientY, 5); });
    C.on(root, ".js-home", () => C.home()); C.on(root, ".js-parents", () => K.parents(() => hub()));
    C.on(root, ".js-watch", el => watch(el.dataset.id));
    C.on(root, ".js-open", el => { Sound.pop(); el.classList.add("tapped"); C.later(() => (el.dataset.id === "body" ? body() : play(el.dataset.id)), 300); });
    if (!fresh) return;
    const g = W.games.find(x => x.id === fresh), text = root.querySelector(".hush");
    text.textContent = g ? g.end : W.body.end;
    if (g && g.win) C.later(() => say(g.win), 400);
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
    C.on(root, ".js-back", () => hub()); if (g.say) C.later(() => say(g.say), 350);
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
        C.later(() => { say("better"); twinkle(stage, ...middle(bug), 8); }, 700); won(3800);
      });
    },

    // серденько: торкатися повільно, і стукіт сповільнюється
    heart(g) {
      const NEED = 8, [root, stage, won] = scene(g, "clinic", `<img class="back" src="${dir}pics/hug.webp" alt=""><div class="pace"></div><button class="ticker" aria-label="Серденько"><svg viewBox="0 0 100 92" aria-hidden="true"><path d="M50 88C18 66 4 50 6 30 8 12 30 2 50 20 70 2 92 12 94 30c2 20-12 36-44 58z"/></svg></button>${hand("tap", "left:50%;top:58%")}`);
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
        root.style.setProperty("--k", 1.4); C.later(() => heart.classList.add("gone"), 1600); won(4200);
      });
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

    // світлячки в лісі: у кожному вогнику хтось ховається, знайти пару
    fireflies(g) {
      const SIZES = [3, 4], [root, stage, won] = scene(g, "woods", `<img class="back" src="${dir}pics/forest.webp" alt=""><div class="glade"></div><div class="caught"></div>`);
      const field = root.querySelector(".glade"), shelf = root.querySelector(".caught"), text = root.querySelector(".tell"); let round = 0;
      const deal = () => {
        const pairs = mix(g.pairs).slice(0, SIZES[round]), cards = mix([...pairs, ...pairs]); let open = [], left = pairs.length, busy = false;
        const cols = cards.length > 6 ? 4 : 3;
        field.style.setProperty("--cols", cols);
        field.innerHTML = cards.map((c, i) => `<button class="orb" data-pic="${c.pic}" style="--t:${rnd(-4, 0).toFixed(2)}s;--d:${rnd(3.2, 4.6).toFixed(2)}s" aria-label="Світлячок"><span>${c.pic}</span></button>`).join("");
        if (!round) field.insertAdjacentHTML("beforeend", hand("tap", "left:50%;top:50%"));
        field.querySelectorAll(".orb").forEach(o => o.addEventListener("click", () => {
          if (busy || o.classList.contains("open")) return;
          noHand(root); o.classList.add("open"); open.push(o); Sound.tone(880 + open.length * 220, 0, .25, "sine", .14, 1320);
          if (open.length < 2) return;
          const [a, b] = open; open = []; busy = true;
          if (a.dataset.pic !== b.dataset.pic) { C.later(() => { Sound.no(); a.classList.remove("open"); b.classList.remove("open"); busy = false; }, 1100); return; }
          const pair = g.pairs.find(p => p.pic === a.dataset.pic);
          text.textContent = `${pair.name[0].toUpperCase()}${pair.name.slice(1)}!`; C.buzz(); Sound.bell(4 - left + round * 3);
          C.later(() => {
            [a, b].forEach(x => { twinkle(stage, ...middle(x), 5); x.classList.add("found"); });
            shelf.insertAdjacentHTML("beforeend", `<i>${a.dataset.pic}</i>`); busy = false;
            if (--left) return;
            if (++round < SIZES.length) { C.later(() => { text.textContent = g.ask; field.classList.add("swap"); C.later(() => { field.classList.remove("swap"); deal(); }, 500); }, 1200); return; }
            stage.classList.add("bright"); text.textContent = g.end; won(2600);
          }, 600);
        }));
      };
      deal();
    },

    // у лікаря: дитина сама лікар, тягне інструмент до вогника на Страхосі
    doctor(g) {
      const [root, stage, won] = scene(g, "checkup", `<div class="checkee">${C.pic(hero.id)}<i class="aim"></i></div><div class="kit">${g.tools.map(t => `<button class="tool" data-id="${t.id}">${t.pic}</button>`).join("")}</div><img class="visit" src="${dir}pics/clinic.webp" alt="">`);
      const aim = root.querySelector(".aim"), patient = root.querySelector(".checkee"), text = root.querySelector(".tell"), tools = [...root.querySelectorAll(".tool")]; let n = 0;
      const next = () => {
        const t = g.tools[n]; aim.style.left = `${t.x}%`; aim.style.top = `${t.y}%`; aim.classList.add("on"); text.textContent = t.ask;
        tools.forEach(b => b.classList.toggle("now", b.dataset.id === t.id));
        if (t.id === "scope") C.later(() => say("listen"), n ? 200 : 2600);
        if (!n) patient.insertAdjacentHTML("beforeend", hand("slide", "left:50%;top:50%"));
      };
      const react = (t, tool) => {
        const [x, y] = middle(aim);
        if (t.id === "scope") for (let i = 0; i < 4; i++) { Sound.tone(78, i * .5, .12, "sine", .5, 52); Sound.tone(70, i * .5 + .14, .12, "sine", .35, 48); C.later(() => burst(stage, x, y, "t-heart", 2), i * 500); }
        if (t.id === "thermo") { patient.insertAdjacentHTML("beforeend", `<b class="degree" style="left:${t.x}%;top:${t.y - 14}%">36,6</b>`); [0, 1, 2].forEach(i => Sound.tone(700 + i * 160, i * .25, .14, "sine", .14)); }
        if (t.id === "light") { patient.insertAdjacentHTML("beforeend", `<i class="beam" style="left:${t.x}%;top:${t.y}%"></i>`); Sound.tone(300, 0, .9, "triangle", .1, 360); }
        if (t.id === "patch") { patient.insertAdjacentHTML("beforeend", `<i class="plaster" style="left:${t.x}%;top:${t.y}%"></i>`); twinkle(stage, x, y, 6); }
        C.later(() => { tool.classList.add("used"); patient.querySelectorAll(".beam").forEach(b => b.remove()); }, 1900);
      };
      tools.forEach(tool => {
        let from = null, dx = 0, dy = 0;
        tool.addEventListener("pointerdown", e => { if (!tool.classList.contains("now") || root.won) return; noHand(root); capture(tool, e); from = [e.clientX, e.clientY]; tool.classList.add("held"); Sound.pop(); });
        tool.addEventListener("pointermove", e => { if (!from) return; dx = e.clientX - from[0]; dy = e.clientY - from[1]; tool.style.translate = `${dx}px ${dy}px`; });
        const drop = e => {
          if (!from) return; from = null; tool.classList.remove("held");
          const [ax, ay] = middle(aim), t = g.tools[n];
          if (Math.hypot(e.clientX - ax, e.clientY - ay) > 70 || e.type === "pointercancel") { tool.style.translate = ""; dx = dy = 0; return; }
          const [tx, ty] = middle(tool); tool.style.translate = `${dx + ax - tx}px ${dy + ay - ty}px`;
          aim.classList.remove("on"); tool.classList.remove("now"); text.textContent = t.done; C.buzz(); Sound.bell(n * 2 + 1); react(t, tool);
          if (++n < g.tools.length) { C.later(next, 2400); return; }
          C.later(() => { root.querySelector(".visit").classList.add("on"); text.textContent = g.end; }, 2300); won(5200);
        };
        tool.addEventListener("pointerup", drop); tool.addEventListener("pointercancel", drop);
      });
      next();
    },

    // зубки: видавити пасту, прогнати мікробів щіткою, прополоскати
    teeth(g) {
      const GERMS = [[22, 34], [42, 30], [62, 31], [80, 36], [30, 66], [56, 68], [74, 64]];
      const [root, stage, won] = scene(g, "brushing", `<div class="mouth">${MOUTH}${GERMS.map(([x, y], i) => `<i class="germ" style="left:${x}%;top:${y}%;--t:${(i * -.37).toFixed(2)}s">${GERM}</i>`).join("")}<i class="rinse"></i></div>
        <button class="pastetube" aria-label="Паста"><i></i></button><div class="brush"><i class="paste"></i></div><button class="cup" aria-label="Склянка"></button>${hand("press", "left:24%;top:80%")}`);
      const text = root.querySelector(".tell"), tube = root.querySelector(".pastetube"), brush = root.querySelector(".brush"), mouth = root.querySelector(".mouth"), cup = root.querySelector(".cup");
      const germs = [...root.querySelectorAll(".germ")].map(el => ({ el, hp: 12 }));
      text.textContent = g.paste;
      // 1. паста: тримати тюбик
      let paste = 0, squeeze = 0;
      const grow = () => { paste = Math.min(1, paste + .025); brush.style.setProperty("--p", paste); if (paste >= 1) return ready(); squeeze = requestAnimationFrame(grow); };
      tube.addEventListener("pointerdown", e => { if (paste >= 1) return; noHand(root); capture(tube, e); tube.classList.add("held"); Sound.tone(220, 0, .3, "sine", .1, 330); squeeze = requestAnimationFrame(grow); });
      ["pointerup", "pointercancel"].forEach(t => tube.addEventListener(t, () => { tube.classList.remove("held"); cancelAnimationFrame(squeeze); }));
      // 2. чистити: щітка ходить за пальцем
      let left = germs.length, scrub = 0;
      function ready() {
        cancelAnimationFrame(squeeze); tube.classList.add("used"); brush.classList.add("go"); text.textContent = g.ask; Sound.bell(3); C.buzz();
        stage.insertAdjacentHTML("beforeend", hand("rub", "left:50%;top:44%"));
        stage.addEventListener("pointerdown", e => { if (!brush.classList.contains("go")) return; noHand(root); capture(stage, e); move(e); });
        stage.addEventListener("pointermove", move);
      }
      function move(e) {
        if (!brush.classList.contains("go") || !e.buttons && e.pointerType === "mouse") return;
        const s = stage.getBoundingClientRect(); brush.style.left = `${e.clientX - s.left}px`; brush.style.top = `${e.clientY - s.top}px`;
        const now = performance.now(); if (now - scrub > 140) { scrub = now; Sound.whoosh(.12, .08, 1800, 2600); foam(e.clientX, e.clientY); }
        germs.forEach(gm => {
          if (gm.hp <= 0) return; const [x, y] = middle(gm.el);
          if (Math.hypot(e.clientX - x, e.clientY - y) > 46) return;
          gm.hp--; again(gm.el, "wince");
          if (gm.hp > 0) return;
          gm.el.classList.add("gone"); Sound.tone(900, 0, .2, "square", .08, 300); C.buzz(); mouth.style.setProperty("--clean", 1 - --left / germs.length);
          if (!left) { brush.classList.remove("go"); brush.classList.add("done"); text.textContent = g.rinse; cup.classList.add("on"); Sound.bell(5); }
        });
      }
      function foam(x, y) {
        const s = stage.getBoundingClientRect(), b = document.createElement("i"); b.className = "foam";
        b.style.cssText = `left:${x - s.left + rnd(-24, 24)}px;top:${y - s.top + rnd(-16, 16)}px;--s:${rnd(.5, 1.2).toFixed(2)}`; stage.append(b); setTimeout(() => b.remove(), 1200);
      }
      // 3. полоскати: торкнутися склянки
      cup.addEventListener("click", () => {
        if (!cup.classList.contains("on") || root.won) return;
        cup.classList.remove("on"); cup.classList.add("tilt"); mouth.classList.add("wash"); stage.querySelectorAll(".foam").forEach(f => f.remove());
        Sound.whoosh(1.2, .2, 400, 1200); C.later(() => { mouth.classList.add("sparkly"); text.textContent = g.end; twinkle(stage, ...middle(mouth), 10); }, 1200);
        won(4000);
      });
    },

    // порахуй: скільки предметів, і де більше (для 2–5 років: до п'яти, цифра з крапочками)
    count(g) {
      const [root, stage, won] = scene(g, "abacus", `<div class="tally"></div><div class="digits"></div><div class="progress">${g.rounds.map(() => "<i></i>").join("")}</div>`);
      const tally = root.querySelector(".tally"), digits = root.querySelector(".digits"), text = root.querySelector(".tell"), marks = root.querySelectorAll(".progress i"); let n = 0, busy = false;
      const dots = k => `<span class="pips">${"<i></i>".repeat(k)}</span>`;
      const pile = (k, pic) => Array.from({ length: k }, (_, i) => `<span class="toy" style="--i:${i}">${pic}</span>`).join("");
      // по черзі підсвітити кожен предмет і показати номер: так дитина бачить, як лічити
      const tellOver = (box, done) => {
        const items = [...box.querySelectorAll(".toy")];
        items.forEach((it, i) => C.later(() => { it.classList.add("counted"); it.dataset.k = i + 1; Sound.tone(523 * 2 ** (i / 12 * 2), 0, .22, "triangle", .16); }, 380 * i));
        C.later(done, 380 * items.length + 900);
      };
      const finish = () => {
        marks[n].classList.add("on"); n++; busy = false;
        if (n < g.rounds.length) return round();
        tally.innerHTML = ""; digits.innerHTML = ""; text.textContent = g.end; twinkle(stage, ...middle(stage), 12); won(2600);
      };
      const round = () => {
        const r = g.rounds[n]; again(tally, "enter");
        if (r.type === "count") {
          const others = mix([1, 2, 3, 4, 5].filter(k => k !== r.n)).slice(0, 2), opts = mix([r.n, ...others]);
          text.textContent = g.ask; tally.className = "tally one enter"; tally.innerHTML = `<div class="bunch">${pile(r.n, r.pic)}</div>`;
          digits.innerHTML = opts.map(k => `<button class="digit" data-k="${k}"><b>${k}</b>${dots(k)}</button>`).join("");
          digits.querySelectorAll(".digit").forEach(b => b.addEventListener("click", () => {
            if (busy) return;
            if (+b.dataset.k !== r.n) { Sound.no(); C.buzz(); b.classList.add("off"); again(b, "nope"); return; }
            busy = true; b.classList.add("yes"); C.buzz(); tellOver(tally, finish);
          }));
        } else {
          text.textContent = g.more; tally.className = "tally two enter"; digits.innerHTML = "";
          tally.innerHTML = [r.a, r.b].map(k => `<button class="bunch box" data-k="${k}">${pile(k, r.pic)}</button>`).join("");
          tally.querySelectorAll(".box").forEach(b => b.addEventListener("click", () => {
            if (busy) return;
            if (+b.dataset.k !== Math.max(r.a, r.b)) { Sound.no(); C.buzz(); again(b, "nope"); return; }
            busy = true; b.classList.add("yes"); C.buzz(); tellOver(b, finish);
          }));
        }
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
  // ротик Страхосі: фіолетові губки, зубки спершу жовтуваті, після чищення білі
  const MOUTH = `<svg viewBox="0 0 300 200" aria-hidden="true"><path d="M10 70C40 10 260 10 290 70c10 90-60 124-140 124S0 160 10 70z" fill="#8A55BF"/><path d="M34 74c26-34 206-34 232 0 6 64-46 96-116 96S28 138 34 74z" fill="#5A1E3A"/><path d="M80 150c20-30 120-30 140 0-20 18-120 18-140 0z" fill="#F28AA8"/><g class="teeth">${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${52 + i * 33}" y="${i === 0 || i === 5 ? 58 : 50}" width="30" height="${i === 0 || i === 5 ? 30 : 38}" rx="9"/>`).join("")}${[0, 1, 2, 3, 4].map(i => `<rect x="${70 + i * 33}" y="${i === 0 || i === 4 ? 116 : 112}" width="30" height="${i === 0 || i === 4 ? 26 : 32}" rx="9"/>`).join("")}</g></svg>`;
  const GERM = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4c5 0 6 4 9 4s7 2 7 7-3 5-3 8 3 5 1 9-6 4-9 3-4 2-6 2-4-2-7-2-7 0-8-4 2-6 2-8-4-4-3-8 5-6 8-6 4-5 9-5z" fill="#9BD34A" stroke="#4E7A1E" stroke-width="2"/><circle cx="15" cy="18" r="3.5" fill="#fff"/><circle cx="25" cy="18" r="3.5" fill="#fff"/><circle cx="15.5" cy="18.5" r="1.8"/><circle cx="25.5" cy="18.5" r="1.8"/><path d="M14 27q6 4 12 0" fill="none" stroke="#2E4A10" stroke-width="2" stroke-linecap="round"/></svg>`;
  // монстрик: пухнаста тінь, брови й рот змінюються, коли він стає добрим
  const BEAST = `<svg viewBox="0 0 220 200" aria-hidden="true"><path class="fur" d="M20 196c-8-60 0-120 40-150 12-28 30-38 50-24 20-14 38-4 50 24 40 30 48 90 40 150-14-10-24-10-36 0-12-10-24-10-36 0-12-10-24-10-36 0-12-10-24-10-36 0-12-10-22-10-36 0z"/><g class="eyeglow"><circle cx="82" cy="92" r="20"/><circle cx="138" cy="92" r="20"/></g><circle cx="86" cy="96" r="9" fill="#1A1030"/><circle cx="134" cy="96" r="9" fill="#1A1030"/><g class="brows" stroke="#1A1030" stroke-width="8" stroke-linecap="round"><path class="bl" d="M60 64l40 14"/><path class="br" d="M160 64l-40 14"/></g><path class="fangs" d="M76 140h68l-8 14-9-12-9 14-8-14-9 14-9-12-8 12z" fill="#fff" stroke="#1A1030" stroke-width="4" stroke-linejoin="round"/><path class="grin" d="M76 136q34 30 68 0" fill="#FF8FB0" stroke="#1A1030" stroke-width="5" stroke-linecap="round"/></svg>`;

  hub();
};
