// Світ Злючика: гнівометр і гарячі вуглинки. Кожна гра остуджує одну вуглинку, і стовпчик гнівометра опускається.
// Коли охолонуть усі, Злючик заспокоюється і співає пісеньку.
// Тексти: worlds/zliuchyk/world.json. Спільні помічники (K) приходять із worlds.js.
Worlds.own.zliuchyk = (C, hero, W, K) => {
  const { rnd, clamp, capture, middle, burst } = K, icon = C.icon, dir = "worlds/zliuchyk/", TOTAL = W.games.length;
  const say = id => Sound.say(`${dir}say/${id}.m4a`);
  const store = K.store("coals-zliuchyk"), trips = K.store("trip-zliuchyk");
  const heat = () => TOTAL - W.games.filter(g => store.get().includes(g.id)).length;
  const level = h => (h <= 0 ? 0 : Math.ceil(h / TOTAL * (W.meter.length - 1)));
  const mix = list => list.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
  const back = (label = "Назад") => `<button class="round js-back" aria-label="${label}">${icon("i-back")}</button>`;
  const hand = (cls, style = "") => `<svg class="guide ${cls}" style="${style}" aria-hidden="true"><use href="#i-hand"/></svg>`;
  const noHand = root => root.querySelectorAll(".guide").forEach(h => h.remove());
  const again = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

  // значки на вуглинках: прості лінії кремового кольору
  const glyph = inner => `<svg class="glyph" viewBox="0 0 64 64" aria-hidden="true">${inner}</svg>`;
  const rays = (n, r, cx, cy) => Array.from({ length: n }, (_, i) => {
    const a = i / n * Math.PI * 2 - Math.PI / 2, x = (cx + r * Math.cos(a)).toFixed(1), y = (cy + r * Math.sin(a)).toFixed(1);
    return `<path d="M${cx} ${cy}L${x} ${y}"/><circle cx="${x}" cy="${y}" r="2.4"/>`;
  }).join("");
  const ART = {
    puff: glyph(`<path d="M32 34v26M32 50c-6-2-10-6-11-12"/>${rays(10, 13, 32, 20)}`),
    stomp: glyph(`<ellipse cx="21" cy="44" rx="8" ry="11"/><ellipse cx="43" cy="30" rx="8" ry="11"/><path d="M14 27v1M21 25v1M28 27v1M36 13v1M43 11v1M50 13v1" stroke-width="6"/>`),
    rings: glyph(`<path d="M32 8v8"/><rect x="11" y="46" width="42" height="10" rx="5"/><rect x="16" y="35" width="32" height="10" rx="5"/><rect x="21" y="24" width="22" height="10" rx="5"/><path d="M27 23l5-8 5 8"/>`),
    gnat: glyph(`<path d="M18 24h28v26a7 7 0 0 1-7 7H25a7 7 0 0 1-7-7z"/><path d="M16 17h32"/><ellipse cx="32" cy="40" rx="5" ry="3"/><path d="M30 37l-6-6M34 37l6-6M27 40h-4M37 40h4"/>`),
    clay: glyph(`<path d="M13 40c-3-14 9-25 21-23s19 10 17 21-14 16-24 14-12-4-14-12z"/><path d="M26 33c3-4 9-4 12 0M24 40c5-5 13-5 17 0"/>`),
    sort: glyph(`<rect x="7" y="15" width="22" height="30" rx="4"/><rect x="35" y="15" width="22" height="30" rx="4"/><path d="M12 30l4 5 8-10M41 25l10 10M51 25 41 35"/>`),
    count: glyph(`<circle cx="15" cy="46" r="7"/><circle cx="32" cy="34" r="7"/><circle cx="49" cy="22" r="7"/><path d="M15 43v6M30 31h4l-4 6h4M47 19h4l-3 3c3 0 3 5-1 5"/>`),
  };

  // комарик: тонкі ніжки, смугасте черевце, крильця тріпочуть
  const GNAT = `<svg viewBox="0 0 72 52" aria-hidden="true"><g fill="none" stroke="#3B2C22" stroke-width="1.8" stroke-linecap="round"><path d="M36 29q-7 9-16 15M40 31q-2 9-7 17M45 30q5 8 12 14M38 28q-10 4-20 3"/><path d="M55 24l14 6" stroke-width="2"/></g><ellipse class="wing" cx="31" cy="13" rx="14" ry="8" fill="rgba(225,242,255,.9)" stroke="#7F98AE"/><ellipse class="wing" cx="40" cy="12" rx="12" ry="7" fill="rgba(225,242,255,.9)" stroke="#7F98AE"/><g transform="rotate(-12 22 26)"><ellipse cx="22" cy="26" rx="15" ry="6.5" fill="#6A5342"/><path d="M14 20v12M20 19.5v13M26 20v12" stroke="#3B2C22" stroke-width="2"/></g><circle cx="40" cy="24" r="7" fill="#3E2F25"/><circle cx="51" cy="22" r="5.5" fill="#3E2F25"/><circle cx="53" cy="20.5" r="2.2" fill="#fff"/><circle cx="53.6" cy="20.6" r="1.1" fill="#111"/></svg>`;

  // іскорки з точки дотику
  function sparks(box, x, y, n = 8) {
    const r = box.getBoundingClientRect();
    for (let i = 0; i < n; i++) {
      const s = document.createElement("i"); s.className = "ember";
      s.style.cssText = `left:${x - r.left}px;top:${y - r.top}px;--x:${rnd(-100, 100)}px;--y:${rnd(-170, -40)}px;--s:${rnd(.5, 1.3)}`;
      box.append(s); setTimeout(() => s.remove(), 1100);
    }
  }
  // пара здіймається над вуглинкою, що охолола
  function steam(box, n = 6) {
    for (let i = 0; i < n; i++) {
      const s = document.createElement("i"); s.className = "vapor"; s.style.cssText = `left:${rnd(20, 80)}%;animation-delay:${i * .12}s;--x:${rnd(-24, 24)}px`;
      box.append(s); setTimeout(() => s.remove(), 2400);
    }
  }

  /* ---------- головний екран: гнівометр і вуглинки ---------- */
  function hub(fresh, cooled) {
    const done = [...store.get(), ...trips.get()], h = heat(), was = cooled ? h + 1 : h, calm = !h;
    const cell = (id, name, inner) => `<button class="coal js-open ${done.includes(id) ? "cool" : ""} ${id === fresh && cooled ? "fresh" : ""}" data-id="${id}"><span class="stone" style="--d:${rnd(-3, 0).toFixed(2)}s">${inner}</span><span class="name">${name}</span></button>`;
    const root = C.show(`fiery hub ${calm ? "calm" : ""}`, `
      ${calm ? `<img class="back" src="${dir}pics/breath.webp" alt="">` : ""}<div class="heat" style="--h:${was / TOTAL}"></div>
      <div class="bar"><button class="round js-home" aria-label="До всіх друзів">${icon("i-home")}</button><button class="round js-parents" aria-label="Для мами й тата">${icon("i-book")}</button></div>
      <div class="middle">
        <div class="meter" style="--h:${was / TOTAL}" role="img" aria-label="Гнівометр: ${W.meter[level(h)]}"><div class="tube"><i></i></div><b></b><span>${W.meter[level(was)]}</span></div>
        <button class="hot js-doll" aria-label="Злючик">${calm ? "" : C.pic(hero.id)}</button>
        <div class="films">${W.watch.map(v => `<button class="flick js-watch" data-id="${v.id}"><span><img src="${dir}${v.id}.webp" alt=""></span>${v.name}</button>`).join("")}</div>
      </div>
      <p class="murmur" aria-live="polite">${calm ? W.rest : W.hello}</p>
      <div class="coals">${W.games.map(g => cell(g.id, g.name, ART[g.id])).join("")}${cell("body", W.body.name, `<img src="heroes/${hero.id}_s.webp" alt="">`)}</div>`);
    let v = 0;
    root.querySelector(".js-doll").addEventListener("pointerdown", e => { say(W.voices[v++ % W.voices.length]); C.buzz(); sparks(root, e.clientX, e.clientY, 9); });
    C.on(root, ".js-home", () => C.home()); C.on(root, ".js-parents", () => K.parents(() => hub()));
    C.on(root, ".js-watch", el => watch(el.dataset.id));
    C.on(root, ".js-open", el => { Sound.pop(); el.classList.add("pick"); C.later(() => (el.dataset.id === "body" ? body() : play(el.dataset.id)), 300); });
    if (!fresh) return;
    const g = W.games.find(x => x.id === fresh), text = root.querySelector(".murmur"), coal = root.querySelector(`.coal[data-id="${fresh}"]`);
    text.textContent = g ? g.end : W.body.end;
    if (g) C.later(() => say(g.win), 400);
    if (!cooled) return;
    C.later(() => {
      root.querySelectorAll(".heat, .meter").forEach(el => el.style.setProperty("--h", h / TOTAL));
      root.querySelector(".meter span").textContent = W.meter[level(h)]; steam(coal.querySelector(".stone")); Sound.whoosh(1.4, .18, 1800, 600); C.buzz("ok");
    }, 900);
  }

  // усі вуглинки охололи: Злючик співає
  function finale() {
    const root = C.show("fiery cooldown", `<img class="back" src="${dir}pics/friend.webp" alt=""><div class="tell">${W.bloom}</div>`);
    Sound.sing(`${dir}chorus.m4a`); C.buzz("ok");
    const glow = () => { const r = root.getBoundingClientRect(); for (let i = 0; i < 4; i++) sparks(root, rnd(r.left, r.right), r.bottom - 10, 6); };
    glow(); C.later(glow, 2500); C.later(glow, 5500); C.later(glow, 8500);
    let left = false; const go = () => { if (left) return; left = true; hub(); };
    C.later(go, 12500); C.later(() => root.addEventListener("click", go), 1800);
  }

  /* ---------- мультик ---------- */
  function watch(id) {
    const root = C.show("fiery movie", `<video class="reel" src="${dir}${id}.mp4" poster="${dir}${id}.webp" playsinline preload="auto"></video>
      <div class="bar">${back()}</div><button class="playbig js-toggle" aria-label="Грати">${icon("i-play")}</button><div class="line"><i></i></div>`);
    const v = root.querySelector("video"), b = root.querySelector(".js-toggle");
    const go = () => (v.paused ? v.play().catch(() => { /* лишається кнопка */ }) : v.pause());
    b.onclick = go; v.onclick = go;
    v.onplay = () => b.classList.add("off"); v.onpause = () => b.classList.remove("off");
    v.ontimeupdate = () => { root.querySelector(".line i").style.width = `${100 * v.currentTime / (v.duration || 1)}%`; };
    v.onended = () => { const r = root.getBoundingClientRect(); sparks(root, r.width / 2, r.height * .7, 16); C.later(() => hub(), 1600); };
    C.on(root, ".js-back", () => hub()); go();
  }

  /* ---------- де живе гнів: кожен вогник на своє місце ---------- */
  function body() {
    const S = W.body.spots, root = C.show("fiery play mapper", `<div class="stage"><div class="zfig">${C.pic(hero.id)}${S.map(s => `<i class="slot" data-id="${s.id}" style="left:${s.x}%;top:${s.y}%"><em>${s.pic}</em></i>`).join("")}</div>
      <div class="quiver">${mix(S).map(s => `<button class="flame" data-id="${s.id}" aria-label="${s.text}"><svg aria-hidden="true"><use href="#t-spark"/></svg><em>${s.pic}</em></button>`).join("")}</div>${hand("lift", "left:12%;top:86%")}</div>
      <div class="bar">${back()}</div><div class="tell" aria-live="polite">${W.body.ask}</div>`);
    const stage = root.querySelector(".stage"), text = root.querySelector(".tell"), slots = [...root.querySelectorAll(".slot")]; let n = 0;
    root.querySelectorAll(".flame").forEach(f => {
      let from = null;
      f.addEventListener("pointerdown", e => { noHand(root); capture(f, e); from = [e.clientX, e.clientY]; f.classList.add("held"); Sound.pop(); });
      f.addEventListener("pointermove", e => { if (from) f.style.transform = `translate(${e.clientX - from[0]}px,${e.clientY - from[1] - 24}px) scale(1.2)`; });
      const drop = e => {
        if (!from) return; from = null; f.classList.remove("held");
        const [x, y] = middle(f), near = slots.filter(s => !s.classList.contains("lit")).map(s => [s, Math.hypot(middle(s)[0] - x, middle(s)[1] - y)]).sort((a, b) => a[1] - b[1])[0];
        f.style.transform = "";
        if (!near || near[1] > 70 || e.type === "pointercancel") return;
        if (near[0].dataset.id !== f.dataset.id) { Sound.no(); again(near[0], "nope"); return; }
        const spot = S.find(s => s.id === f.dataset.id);
        f.classList.add("gone"); near[0].classList.add("lit"); text.textContent = spot.text; if (spot.say) say(spot.say);
        Sound.bell(n); C.buzz(); sparks(stage, ...middle(near[0]), 7);
        if (++n < S.length) return;
        trips.add("body"); C.remember(hero.id);
        C.later(() => { text.textContent = W.body.end; root.querySelector(".zfig").classList.add("cooled"); Sound.whoosh(2.4, .2, 900, 400); }, 2600);
        C.later(() => hub("body"), 7200);
      };
      f.addEventListener("pointerup", drop); f.addEventListener("pointercancel", drop);
    });
    C.on(root, ".js-back", () => hub());
  }

  /* ---------- спільне для ігор ---------- */
  const play = id => GAMES[id](W.games.find(x => x.id === id));
  function scene(g, cls, html) {
    const root = C.show(`fiery play ${cls}`, `<div class="stage">${html}</div><div class="bar">${back()}</div><div class="tell" aria-live="polite">${g.ask}</div>`);
    C.on(root, ".js-back", () => hub()); C.later(() => say(g.say), 350);
    const won = (wait = 1800) => {
      if (root.won) return; root.won = true; Sound.win(); C.buzz("ok");
      const r = root.getBoundingClientRect(); for (let i = 0; i < 5; i++) C.later(() => sparks(root, rnd(r.left + 40, r.right - 40), rnd(r.top + r.height * .3, r.bottom - 60), 8), i * 220);
      C.later(() => cooled(g), wait);
    };
    return [root, root.querySelector(".stage"), won];
  }
  function cooled(g) {
    const fresh = !store.get().includes(g.id); store.add(g.id); C.remember(hero.id);
    if (fresh && !heat()) return finale();
    hub(g.id, fresh);
  }

  const GAMES = {
    // кульбабка: притиснути пальчик (вдих) і повільно повести вгору (видих)
    puff(g) {
      const N = 40, seeds = Array.from({ length: N }, (_, i) => `<i class="seed" style="--a:${(i / N * 360 + rnd(-4, 4)).toFixed(1)}deg;--r:${rnd(.82, 1).toFixed(2)}"></i>`).join("");
      const [root, stage, won] = scene(g, "breathe", `<img class="back" src="${dir}pics/breath.webp" alt=""><div class="dandelion"><div class="head">${seeds}<b></b></div><i class="stem"></i></div>${hand("up", "left:60%;top:80%")}`);
      const head = root.querySelector(".head"), text = root.querySelector(".tell"), left = [...root.querySelectorAll(".seed")]; let from = null, t0 = 0;
      stage.addEventListener("pointerdown", e => { noHand(root); capture(stage, e); from = [e.clientX, e.clientY]; t0 = performance.now(); text.textContent = "Вдих…"; head.classList.add("inhale"); });
      const end = e => {
        if (!from || root.won) return;
        const dy = from[1] - e.clientY, ms = performance.now() - t0; from = null; head.classList.remove("inhale");
        if (dy < 50 || e.type === "pointercancel") { text.textContent = g.ask; return; }
        text.textContent = "Видих!";
        const n = clamp(Math.round(dy / 45 + ms / 500), 4, 10); // довший і повільніший рух здуває більше
        Sound.whoosh(clamp(.5 + ms / 1000, .6, 2), .24, 380, 1300); C.buzz();
        for (let k = 0; k < n && left.length; k++) {
          const s = left.splice(Math.floor(rnd(0, left.length)), 1)[0];
          s.style.setProperty("--fx", `${rnd(-30, 230).toFixed(0)}px`); s.style.setProperty("--fy", `${-rnd(200, 460).toFixed(0)}px`); s.style.animationDelay = `${k * 70}ms`; s.classList.add("off");
        }
        if (!left.length) { head.classList.add("bald"); C.later(() => { text.textContent = g.end; }, 600); won(2600); }
      };
      stage.addEventListener("pointerup", end); stage.addEventListener("pointercancel", end);
    },

    // тупотілка: ліва, права, ліва… сили виходять, вогник меншає
    stomp(g) {
      const NEED = 20, foot = side => `<button class="paw ${side} ${side === "left" ? "next" : ""}" data-i="${side === "left" ? 0 : 1}" aria-label="${side === "left" ? "Ліва" : "Права"} ніжка"><svg viewBox="0 0 120 90" aria-hidden="true"><ellipse cx="60" cy="56" rx="52" ry="32"/><circle cx="26" cy="22" r="13"/><circle cx="52" cy="14" r="14"/><circle cx="80" cy="16" r="13"/><circle cx="102" cy="28" r="11"/></svg></button>`;
      const [root, stage, won] = scene(g, "stomping", `<img class="back soft" src="${dir}pics/room.webp" alt=""><div class="energy"><i></i></div><div class="jumper">${C.pic(hero.id)}</div>${foot("left")}${foot("right")}${hand("tap", "left:22%;top:80%")}`);
      const feet = [...root.querySelectorAll(".paw")], jumper = root.querySelector(".jumper"); let want = 0, sum = 0;
      feet.forEach(f => f.addEventListener("pointerdown", () => {
        if (root.won) return; noHand(root);
        const i = +f.dataset.i; sum += i === want ? 1 : .35; want = 1 - i;
        feet.forEach((o, k) => o.classList.toggle("next", k === want)); again(f, "hit"); again(stage, "shake"); again(jumper, "hop");
        Sound.drum(1); C.buzz();
        const [x, y] = middle(f); for (let k = 0; k < 3; k++) { const d = document.createElement("i"); d.className = "dust"; d.style.cssText = `left:${x + rnd(-50, 50)}px;top:${y - 40}px;--x:${rnd(-60, 60)}px`; stage.append(d); setTimeout(() => d.remove(), 900); }
        const k = Math.min(1, sum / NEED); root.style.setProperty("--k", k);
        if (k >= 1) { jumper.classList.add("tired"); root.querySelector(".tell").textContent = g.end; won(2600); }
      }));
    },

    // пірамідка: найбільше кільце першим
    rings(g) {
      const COLORS = ["#E8453C", "#FF8A1F", "#FFC93C", "#4FBF62", "#3FA0E8"], SIZE = [.46, .39, .32, .25, .18];
      const spots = mix([[28, 21], [72, 27], [29, 34], [71, 40], [33, 47]]);
      const [root, stage, won] = scene(g, "tower", `<img class="back soft" src="${dir}pics/room.webp" alt=""><div class="pole"><i></i><b></b></div>${COLORS.map((c, i) => `<div class="ring" data-i="${i}" style="--c:${c};--w:${SIZE[i]};left:${spots[i][0]}%;top:${spots[i][1]}%;--r:${rnd(-24, 24).toFixed(0)}deg"></div>`).join("")}<div class="cap"></div>`);
      const pole = root.querySelector(".pole"), rings = [...root.querySelectorAll(".ring")]; let placed = 0;
      const slot = i => { const p = pole.getBoundingClientRect(), s = stage.getBoundingClientRect(); return [p.left + p.width / 2 - s.left, p.bottom - s.top - 35 - i * 30]; };
      const hint = () => again(rings[placed], "hint");
      rings.forEach(r => {
        let from = null, home = null;
        r.addEventListener("pointerdown", e => { if (r.classList.contains("set")) return; capture(r, e); from = [e.clientX, e.clientY]; home = [r.style.left, r.style.top]; r.classList.add("held"); Sound.pop(); });
        r.addEventListener("pointermove", e => { if (from) r.style.transform = `translate(calc(-50% + ${e.clientX - from[0]}px), calc(-50% + ${e.clientY - from[1]}px))`; });
        const drop = e => {
          if (!from) return; from = null; r.classList.remove("held");
          const [x, y] = middle(r), p = pole.getBoundingClientRect(), close = Math.abs(x - (p.left + p.width / 2)) < 90 && y > p.top - 120 && y < p.bottom + 30;
          r.style.transform = "";
          if (!close || e.type === "pointercancel") return;
          if (+r.dataset.i !== placed) { Sound.no(); C.buzz(); again(r, "nope"); hint(); return; }
          const [sx, sy] = slot(placed); r.style.left = `${sx}px`; r.style.top = `${sy}px`; r.classList.add("set");
          Sound.bell(placed * 2); C.buzz(); sparks(stage, x, y, 5);
          if (++placed < rings.length) return;
          const cap = root.querySelector(".cap"), [cx, cy] = slot(placed); cap.style.left = `${cx}px`; cap.style.top = `${cy - 10}px`; cap.classList.add("on");
          root.querySelector(".tell").textContent = g.end; won(2400);
        };
        r.addEventListener("pointerup", drop); r.addEventListener("pointercancel", drop);
      });
      C.later(hint, 2600);
    },

    // комарик: накрити баночкою й випустити у віконце
    gnat(g) {
      const [root, stage, won] = scene(g, "attic", `<img class="back" src="${dir}pics/workshop.webp" alt=""><button class="sash js-pane" aria-label="Віконце"><i></i><i></i></button><div class="gnat">${GNAT}</div><div class="jar"><i></i></div>${hand("lift", "left:50%;top:82%")}`);
      const gnat = root.querySelector(".gnat"), jar = root.querySelector(".jar"), pane = root.querySelector(".sash"), text = root.querySelector(".tell");
      let round = 0, caught = false, p = [0, 0], goal = [0, 0], from = null, raf = 0, last = 0;
      const box = () => stage.getBoundingClientRect();
      const put = () => { gnat.style.left = `${p[0]}px`; gnat.style.top = `${p[1]}px`; };
      const pick = () => { const b = box(); goal = [rnd(b.width * .12, b.width * .88), rnd(b.height * .26, b.height * .66)]; };
      function start(fromWindow) {
        caught = false; const b = box();
        if (fromWindow) { const w = pane.getBoundingClientRect(); p = [w.left + w.width / 2 - b.left, w.top + w.height / 2 - b.top]; } else p = [b.width * .51, b.height * .5];
        gnat.className = "gnat"; put(); pick(); jar.style.transform = ""; jar.classList.remove("full");
        const fly = ms => {
          if (caught || !root.isConnected) return;
          const dt = Math.min(50, ms - (last || ms)); last = ms;
          const speed = (round ? .1 : .075) * dt, dx = goal[0] - p[0], dy = goal[1] - p[1], d = Math.hypot(dx, dy);
          if (d < 12) { pick(); if (Math.random() < .5) Sound.tone(240, 0, .3, "sawtooth", .018, 250); } else { p[0] += dx / d * speed + rnd(-1.2, 1.2); p[1] += dy / d * speed + rnd(-1.2, 1.2); }
          gnat.style.setProperty("--flip", dx < 0 ? -1 : 1); put(); raf = requestAnimationFrame(fly);
        };
        last = 0; C.later(() => { raf = requestAnimationFrame(fly); }, fromWindow ? 200 : 1400);
      }
      jar.addEventListener("pointerdown", e => { noHand(root); capture(jar, e); from = [e.clientX, e.clientY, jar.style.transform]; Sound.pop(); });
      jar.addEventListener("pointermove", e => {
        if (!from) return; jar.style.transform = `translate(${e.clientX - from[0]}px,${e.clientY - from[1]}px)`;
        if (caught) return;
        const j = jar.getBoundingClientRect(), [gx, gy] = middle(gnat);
        if (Math.hypot(j.left + j.width / 2 - gx, j.top + j.height * .55 - gy) > 62) return;
        caught = true; cancelAnimationFrame(raf); jar.classList.add("full"); gnat.classList.add("inside"); jar.append(gnat); gnat.style.left = gnat.style.top = "";
        Sound.bell(4); C.buzz("ok"); text.textContent = g.jar; pane.classList.add("call");
      });
      // баночку можна піднести до віконця або просто торкнутися віконця
      ["pointerup", "pointercancel"].forEach(n => jar.addEventListener(n, () => {
        from = null; if (!caught) return;
        const j = jar.getBoundingClientRect(), w = pane.getBoundingClientRect();
        if (j.right > w.left && j.left < w.right && j.bottom > w.top && j.top < w.bottom) release();
      }));
      pane.addEventListener("click", () => { if (!caught || pane.classList.contains("open")) again(pane, "nope"); else release(); });
      function release() {
        if (pane.classList.contains("open")) return;
        pane.classList.remove("call"); pane.classList.add("open"); Sound.whoosh(.8, .16, 700, 1600);
        const b = box(), w = pane.getBoundingClientRect(), [gx, gy] = middle(gnat);
        stage.append(gnat); p = [gx - b.left, gy - b.top]; gnat.className = "gnat leaving"; put(); jar.classList.remove("full");
        C.later(() => { p = [w.left + w.width / 2 - b.left, w.top + w.height * .4 - b.top]; put(); gnat.classList.add("gone"); Sound.bell(6); }, 60);
        if (++round === 2) { C.later(() => { text.textContent = g.end; }, 900); won(2600); return; }
        C.later(() => { pane.classList.remove("open"); text.textContent = g.ask; jar.style.transform = ""; }, 1600);
        C.later(() => start(true), 2300);
      }
      C.later(() => start(false), 60);
    },

    // пластилін: потягнути й відпустити; за два рухи він стає новою фігуркою
    clay(g) {
      const COLORS = ["#E8453C", "#FF8A1F", "#4FBF62", "#3FA0E8"];
      const SHAPES = [
        `<circle cx="50" cy="52" r="36"/>`,
        `<path d="M50 88C20 68 8 52 10 35 12 19 30 11 42 19c4 3 6 6 8 10 2-4 4-7 8-10 12-8 30 0 32 16 2 17-10 33-40 53z"/>`,
        `<path d="M50 8l12 25 27 3-20 19 6 27-25-14-25 14 6-27-20-19 27-3z" stroke-linejoin="round" stroke-width="7"/>`,
        `${[0, 72, 144, 216, 288].map(a => `<circle cx="${(50 + 21 * Math.sin(a * Math.PI / 180)).toFixed(1)}" cy="${(52 - 21 * Math.cos(a * Math.PI / 180)).toFixed(1)}" r="17"/>`).join("")}`,
      ];
      const shape = i => `<svg viewBox="0 0 100 100" aria-hidden="true"><g style="fill:${COLORS[i]};stroke:${COLORS[i]}">${SHAPES[i]}</g><g class="shine">${SHAPES[i]}</g>${i === 3 ? `<circle cx="50" cy="52" r="11" fill="#FFD23F"/>` : ""}</svg>`;
      const [root, stage, won] = scene(g, "table", `<div class="mate">${C.pic(hero.id)}</div><div class="dough">${shape(0)}</div><div class="made"></div>${hand("pull", "left:50%;top:54%")}`);
      const dough = root.querySelector(".dough"), made = root.querySelector(".made"); let n = 0, pulls = 0, from = null, len = 0;
      dough.addEventListener("pointerdown", e => { if (root.won) return; noHand(root); capture(dough, e); from = middle(dough); dough.classList.remove("boing"); Sound.pop(); stretch(e); });
      const stretch = e => {
        if (!from) return;
        const dx = e.clientX - from[0], dy = e.clientY - from[1], a = Math.atan2(dy, dx) * 180 / Math.PI; len = Math.hypot(dx, dy);
        const k = Math.min(1.1, len / 130);
        dough.style.transform = `translate(${dx * .25}px,${dy * .25}px) rotate(${a}deg) scale(${1 + k},${1 / (1 + k * .55)}) rotate(${-a}deg)`;
      };
      dough.addEventListener("pointermove", stretch);
      const release = () => {
        if (!from) return; from = null; dough.style.transform = ""; again(dough, "boing");
        if (len < 50) return;
        Sound.tone(260, 0, .18, "sine", .2, 620); Sound.tone(620, .16, .3, "sine", .14, 300); C.buzz();
        if (++pulls % 2) return;
        made.insertAdjacentHTML("beforeend", `<span>${shape(n)}</span>`); n++; Sound.bell(n * 2);
        sparks(stage, ...middle(dough), 8);
        if (n === SHAPES.length) { dough.classList.add("gone"); root.querySelector(".tell").textContent = g.end; won(2600); return; }
        dough.innerHTML = shape(n); again(dough, "morph");
      };
      dough.addEventListener("pointerup", release); dough.addEventListener("pointercancel", release);
    },

    // можна чи ні: тягни картку вправо або вліво
    sort(g) {
      const good = mix(g.cards.filter(c => c.ok)).slice(0, 5), bad = mix(g.cards.filter(c => !c.ok)).slice(0, 3), deck = mix([...good, ...bad]);
      const [root, stage, won] = scene(g, "court", `<img class="back" src="${dir}pics/yard.webp" alt=""><div class="deck"></div><div class="bins"><button class="bin no" data-ok="0"><b>✕</b>${g.no}</button><button class="bin yes" data-ok="1"><b>✓</b>${g.yes}</button></div>${hand("slide", "left:50%;top:50%")}`);
      const holder = root.querySelector(".deck"), bins = root.querySelectorAll(".bin"); let n = 0, card = null, from = null;
      const next = () => {
        if (n === deck.length) { root.querySelector(".tell").textContent = g.end; won(2400); return; }
        const c = deck[n]; holder.innerHTML = `<div class="card"><span>${c.pic}</span><p>${c.text}</p></div>`; card = holder.firstElementChild;
        card.addEventListener("pointerdown", e => { noHand(root); capture(card, e); from = e.clientX; card.classList.add("held"); });
        card.addEventListener("pointermove", e => { if (from !== null) { const dx = e.clientX - from; card.style.transform = `translateX(${dx}px) rotate(${dx / 14}deg)`; bins.forEach(b => b.classList.toggle("near", (b.dataset.ok === "1") === dx > 0 && Math.abs(dx) > 40)); } });
        const drop = e => { if (from === null) return; const dx = e.clientX - from; from = null; card.classList.remove("held"); bins.forEach(b => b.classList.remove("near")); if (Math.abs(dx) > 80 && e.type !== "pointercancel") choose(dx > 0); else card.style.transform = ""; };
        card.addEventListener("pointerup", drop); card.addEventListener("pointercancel", drop);
      };
      const choose = yes => {
        const c = deck[n], bin = root.querySelector(`.bin[data-ok="${yes ? 1 : 0}"]`);
        if (yes !== c.ok) { Sound.no(); C.buzz(); card.style.transform = ""; again(card, "nope"); again(root.querySelector(`.bin[data-ok="${c.ok ? 1 : 0}"]`), "hint"); return; }
        card.style.transform = `translate(${yes ? 120 : -120}%, 40%) rotate(${yes ? 30 : -30}deg) scale(.3)`; card.classList.add("away"); again(bin, "got");
        Sound.bell(n); C.buzz(); n++; C.later(next, 450);
      };
      bins.forEach(b => b.addEventListener("click", () => { if (card && !card.classList.contains("away")) { noHand(root); choose(b.dataset.ok === "1"); } }));
      next();
    },

    // до десяти: камінці стежкою, по черзі
    count(g) {
      const P = [[50, 90], [27, 84], [18, 73], [37, 66], [62, 64], [81, 56], [66, 47], [42, 44], [22, 37], [44, 28]];
      const [root, stage, won] = scene(g, "path", `<video class="back" src="${dir}calm.mp4" poster="${dir}calm.webp" autoplay loop muted playsinline></video>${P.map(([x, y], i) => `<button class="pebble ${i ? "" : "next"}" data-i="${i}" style="left:${x}%;top:${y}%">${i + 1}</button>`).join("")}<svg class="marker" aria-hidden="true"><use href="#t-spark"/></svg>`);
      const stones = [...root.querySelectorAll(".pebble")], marker = root.querySelector(".marker"); let n = 0;
      const hop = i => { marker.style.left = `${P[i][0]}%`; marker.style.top = `${P[i][1]}%`; marker.style.setProperty("--s", 1 - i * .07); };
      marker.style.opacity = 0;
      stones.forEach(s => s.addEventListener("pointerdown", () => {
        if (root.won) return;
        const i = +s.dataset.i;
        if (i !== n) { if (i > n) { Sound.no(); again(s, "nope"); again(stones[n], "hint"); } return; }
        s.classList.replace("next", "lit"); marker.style.opacity = 1; hop(i); Sound.bell(i); C.buzz();
        if (++n < stones.length) { stones[n].classList.add("next"); return; }
        root.querySelector(".tell").textContent = g.end;
        C.later(hug, 1400);
      }));
      function hug() {
        stage.innerHTML = `<video class="back" src="${dir}hug.mp4" poster="${dir}hug.webp" playsinline></video>`;
        const v = stage.firstElementChild; v.onended = () => won(1200); v.play().catch(() => { v.muted = true; v.play().catch(() => won()); });
      }
    },
  };

  hub();
};
