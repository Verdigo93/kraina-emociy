// Світ Сумусика: живий дощовий ліс замість сторінки з плитками.
// У рюкзачку лежать сльозинки, у кожній історія з грою. Зіграв, і сльозинка світиться, а дощ слабшає.
// Тексти: worlds/sumusyk/world.json. Спільні помічники (K) приходять із worlds.js.
Worlds.own.sumusyk = (C, hero, W, K) => {
  const { rnd, clamp, capture, middle, use, burst, svg } = K, icon = C.icon, dir = "worlds/sumusyk/", TOTAL = W.games.length;
  const say = id => Sound.say(`${dir}say/${id}.m4a`);
  const store = K.store("tears-sumusyk"), trips = K.store("trip-sumusyk");
  const weather = () => { const n = store.get().length; return n >= TOTAL - 1 ? 2 : n >= 3 ? 1 : 0; };
  const back = (label = "Назад") => `<button class="round js-back" aria-label="${label}">${icon("i-back")}</button>`;
  const sky = n => `<video class="sky-film" src="${dir}sky${n}.mp4" poster="${dir}sky${n}.webp" autoplay loop muted playsinline></video>`;
  const tear = (inner, cls = "") => `<span class="tear ${cls}"><i>${inner}</i></span>`;

  // теплі вогники повільно піднімаються вгору: тиха радість без салюту
  function fireflies(root, n = 16) {
    const box = document.createElement("div"); box.className = "flies"; box.setAttribute("aria-hidden", "true");
    box.innerHTML = Array.from({ length: n }, () => `<i style="left:${rnd(4, 94)}%;animation-delay:${rnd(0, 1.2)}s;--x:${rnd(-40, 40)}px;--s:${rnd(.6, 1.5)}"></i>`).join("");
    root.append(box); C.buzz("ok"); setTimeout(() => box.remove(), 4600);
  }

  /* ---------- ліс: головний екран ---------- */
  function forest() {
    const n = weather(), root = C.show(`rainy forest sky-${n}`, `${sky(n)}
      <div class="bar"><button class="round js-home" aria-label="До всіх друзів">${icon("i-home")}</button><button class="round js-parents" aria-label="Для мами й тата">${icon("i-book")}</button></div>
      <button class="touch js-doll" aria-label="Сумусик"></button>
      <p class="whisper">${W.hello}</p>
      <div class="ground">
        <button class="js-watch" data-id="hello">${tear(`<img src="${dir}hello.webp" alt="">`)}${W.watch[0].name}</button>
        <button class="bag js-bag" aria-label="Рюкзачок">${use("n-bag")}<b>${W.games.map(g => `<i class="${store.get().includes(g.id) ? "on" : ""}"></i>`).join("")}</b></button>
        <button class="js-watch" data-id="song">${tear(`<img src="${dir}pics/bridge.webp" alt="">`)}${W.watch[1].name}</button>
      </div>`);
    Sound.rain([.05, .02, 0][n]);
    let v = 0;
    root.querySelector(".js-doll").addEventListener("pointerdown", e => { say(W.voices[v++ % W.voices.length]); C.buzz(); burst(root, e.clientX, e.clientY, "t-drop", 5); });
    C.on(root, ".js-home", () => C.home()); C.on(root, ".js-parents", () => K.parents(forest));
    C.on(root, ".js-bag", () => bag()); C.on(root, ".js-watch", el => watch(el.dataset.id));
  }

  /* ---------- усередині рюкзачка ---------- */
  function bag(fresh) {
    const done = [...store.get(), ...trips.get()];
    const cell = (id, name, art) => `<button class="drop js-open ${done.includes(id) ? "lit" : ""} ${id === fresh ? "fresh" : ""}" data-id="${id}" style="--d:${rnd(-3, 0)}s">${tear(art)}${name}</button>`;
    const root = C.show("rainy inside", `<div class="bar">${back("У ліс")}<p>${W.bag}</p></div>
      <div class="drops">${W.games.map(g => cell(g.id, g.name, use(g.icon))).join("")}${cell("body", W.body.name, `<img class="face" src="heroes/${hero.id}_s.webp" alt="">`)}</div>`);
    C.on(root, ".js-back", forest);
    C.on(root, ".js-open", el => { Sound.pop(); el.classList.add("pick"); C.later(() => (el.dataset.id === "body" ? body() : play(el.dataset.id)), 320); });
  }

  /* ---------- мультик на весь екран ---------- */
  function watch(id) {
    const it = W.watch.find(v => v.id === id), root = C.show("rainy movie", `<video class="sky-film" src="${dir}${id}.mp4" poster="${dir}${it.pic}" playsinline preload="auto"></video>
      <div class="bar">${back()}</div><button class="playbig js-toggle" aria-label="Грати">${icon("i-play")}</button><div class="line"><i></i></div>`);
    const v = root.querySelector("video"), b = root.querySelector(".js-toggle");
    const go = () => (v.paused ? v.play().catch(() => { /* лишається кнопка */ }) : v.pause());
    b.onclick = go; v.onclick = go;
    v.onplay = () => b.classList.add("off"); v.onpause = () => b.classList.remove("off");
    v.ontimeupdate = () => { root.querySelector(".line i").style.width = `${100 * v.currentTime / (v.duration || 1)}%`; };
    v.onended = () => { fireflies(root); C.later(forest, 2400); };
    C.on(root, ".js-back", forest); go();
  }

  /* ---------- де живе сум: сльозинка мандрує згори вниз ---------- */
  function body() {
    const S = W.body.spots, root = C.show("rainy play traveler", `<div class="bar">${back()}</div><div class="tell" aria-live="polite">${W.body.ask}</div>
      <div class="stage"><div class="figure">${C.pic(hero.id)}<div class="thread"></div>${S.map(s => `<i class="place" style="top:${s.y}%"></i>`).join("")}<div class="rider">${use("t-drop")}</div></div></div>`);
    const fig = root.querySelector(".figure"), rider = root.querySelector(".rider"), places = root.querySelectorAll(".place"), text = root.querySelector(".tell");
    let y = 2, held = false, at = -1, finger = null;
    const put = () => { rider.style.top = `${y}%`; root.querySelector(".thread").style.height = `${y}%`; }; put();
    const move = e => {
      if (!held || root.done) return;
      finger = e;
      const r = fig.getBoundingClientRect(), goal = clamp((e.clientY - r.top) / r.height * 100, 2, 97);
      // за один рух не далі наступної зупинки, щоб дитина почула кожну
      y = Math.max(y, Math.min(goal, S[Math.min(at + 1, S.length - 1)].y)); put();
      const next = S[at + 1];
      if (!next || y < next.y - 1 || root.wait) return;
      at++; places[at].classList.add("lit"); text.textContent = next.text; Sound.bell(at); C.buzz(); if (next.say) say(next.say);
      root.wait = true; C.later(() => { root.wait = false; move(finger); }, 900);
      if (at < S.length - 1) return;
      root.done = true; trips.add("body"); C.later(() => { text.textContent = W.body.end; say("okay"); fireflies(root); }, 2600); C.later(() => bag("body"), 7600);
    };
    root.querySelector(".stage").addEventListener("pointerdown", e => { held = true; capture(root.querySelector(".stage"), e); rider.classList.add("held"); move(e); });
    root.querySelector(".stage").addEventListener("pointermove", move);
    ["pointerup", "pointercancel"].forEach(n => root.querySelector(".stage").addEventListener(n, () => { held = false; rider.classList.remove("held"); }));
    C.on(root, ".js-back", () => bag());
  }

  /* ---------- спільне для ігор ---------- */
  const play = id => GAMES[id](W.games.find(x => x.id === id));
  function scene(g, cls, html) {
    const root = C.show(`rainy play ${cls}`, `<div class="stage">${html}</div><div class="bar">${back()}</div><div class="tell" aria-live="polite">${g.ask}</div>`);
    C.on(root, ".js-back", () => bag()); C.later(() => say(g.say), 350);
    const won = (wait = 1800) => { if (root.won) return; root.won = true; Sound.win(); fireflies(root); C.later(() => collect(g), wait); };
    return [root, root.querySelector(".stage"), won];
  }
  const hand = (cls, style = "") => `<svg class="guide ${cls}" style="${style}" aria-hidden="true"><use href="#i-hand"/></svg>`;
  const noHand = root => root.querySelectorAll(".guide").forEach(h => h.remove());

  // сльозинка засвітилася й повертається в рюкзачок
  function collect(g) {
    const before = weather(), fresh = !store.get().includes(g.id), done = store.add(g.id), full = fresh && done.length === TOTAL, n = weather(); C.remember(hero.id);
    const root = C.show(`rainy collect ${full ? "full" : ""}`, `${sky(n)}<div class="tell">${full ? W.bloom : g.end}</div><div class="fly">${tear(use(g.icon), "gold")}</div><div class="bag">${use("n-bag")}</div>`);
    let left = false; const go = () => { if (left) return; left = true; full ? forest() : bag(g.id); };
    fireflies(root, n > before ? 30 : 14);
    if (full) { Sound.sing(`${dir}chorus.m4a`); C.later(() => fireflies(root, 30), 4000); C.later(go, 14000); } else { C.later(() => say(g.win), 300); C.later(go, 4600); }
    C.later(() => root.addEventListener("click", go), 1800);
  }

  const GAMES = {
    // гладити хмаринку: вона плаче, світлішає, а внизу виростають квіти
    cloud(g) {
      const [root, stage, won] = scene(g, "cloudy", `<div class="dawn"></div><div class="meadow"></div><div class="mate">${C.pic(hero.id)}</div><div class="puff">${use("n-cloud")}</div>${hand("rub", "left:50%;top:30%")}`);
      const puff = root.querySelector(".puff"), NEED = 2600; let sum = 0, last = null, drops = 0;
      const pet = e => {
        if (!last || root.won) return;
        const r = puff.getBoundingClientRect(), on = e.clientX > r.left - 20 && e.clientX < r.right + 20 && e.clientY > r.top - 20 && e.clientY < r.bottom + 20;
        if (on) sum += Math.min(60, Math.hypot(e.clientX - last[0], e.clientY - last[1]));
        last = [e.clientX, e.clientY]; const k = Math.min(1, sum / NEED);
        root.style.setProperty("--k", k);
        while (drops < k * 36) {
          const s = stage.getBoundingClientRect(), x = rnd(r.left + r.width * .16, r.right - r.width * .16) - s.left;
          const d = svg("rainfall", "t-drop"); d.style.cssText = `left:${x}px;top:${r.bottom - s.top - 24}px;--y:${s.height * .84 - (r.bottom - s.top)}px`; stage.append(d); setTimeout(() => d.remove(), 900);
          if (drops % 4 === 0) { C.buzz(); Sound.bell(drops / 4); const f = svg("sprout", ["w-bell", "w-daisy", "w-tulip"][drops / 4 % 3]); f.style.cssText = `left:${[8, 30, 78, 88, 52, 20, 70, 6, 90][drops / 4 % 9]}%;bottom:${[12, 2, 7, 14, 4, 10, 1, 8, 13][drops / 4 % 9]}%`; C.later(() => stage.append(f), 800); }
          drops++;
        }
        if (k >= 1) { puff.classList.add("light"); C.later(() => won(2600), 700); last = null; }
      };
      stage.addEventListener("pointerdown", e => { noHand(root); capture(stage, e); last = [e.clientX - 40, e.clientY]; pet(e); });
      stage.addEventListener("pointermove", pet);
      ["pointerup", "pointercancel"].forEach(n => stage.addEventListener(n, () => { last = null; }));
    },

    // дощ як арфа: сім струн над калюжею
    harp(g) {
      const N = 7, [root, stage, won] = scene(g, "harp", `<div class="back"></div>${Array.from({ length: N }, (_, i) => `<div class="string" style="--i:${i}"><i></i></div>`).join("")}<div class="pool"></div><div class="mate">${C.pic(hero.id)}</div>${hand("sweep", "left:50%;top:34%")}`);
      const strings = [...root.querySelectorAll(".string")], used = new Set(); let last = -1, notes = 0, held = false;
      const pluck = e => {
        if (!held) return;
        const r = stage.getBoundingClientRect(), i = clamp(Math.floor((e.clientX - r.left) / r.width * N), 0, N - 1);
        if (i === last) return;
        const path = last < 0 ? [i] : Array.from({ length: Math.abs(i - last) }, (_, k) => last + Math.sign(i - last) * (k + 1)); last = i;
        path.forEach((s, k) => C.later(() => {
          const el = strings[s]; el.classList.remove("ring"); void el.offsetWidth; el.classList.add("ring"); Sound.bell(s);
          stage.insertAdjacentHTML("beforeend", `<i class="ripple" style="left:${(s + .5) / N * 100}%"></i>`); const rp = stage.lastElementChild; setTimeout(() => rp.remove(), 1300);
        }, k * 45));
        path.forEach(s => used.add(s)); notes += path.length; C.buzz(); root.style.setProperty("--k", Math.min(1, notes / 28));
        if (notes >= 28 && used.size === N) won(2200);
      };
      stage.addEventListener("pointerdown", e => { noHand(root); capture(stage, e); held = true; last = -1; pluck(e); });
      stage.addEventListener("pointermove", pluck);
      ["pointerup", "pointercancel"].forEach(n => stage.addEventListener(n, () => { held = false; }));
    },

    // темний ліс: світло ходить за пальчиком
    lamp(g) {
      const lost = [["n-bear", 17, 40], ["t-ball", 85, 50], ["s-scooter", 22, 88]].map(l => [...l, Math.random()]).sort((a, b) => a[3] - b[3]);
      const [root, stage, won] = scene(g, "night", `<img class="back" src="${dir}pics/forest.webp" alt="">${lost.map(([s, x, y]) => `<svg class="lost" style="left:${x}%;top:${y}%" aria-hidden="true"><use href="#${s}"/></svg>`).join("")}<div class="dark"></div><svg class="lantern" aria-hidden="true"><use href="#n-lamp"/></svg>${hand("slide", "left:50%;top:66%")}`);
      const toys = [...root.querySelectorAll(".lost")]; let found = 0;
      const shine = (x, y) => { stage.style.setProperty("--x", `${x}px`); stage.style.setProperty("--y", `${y}px`); };
      shine(stage.clientWidth / 2, stage.clientHeight * .62);
      const look = e => {
        const r = stage.getBoundingClientRect(), y = e.clientY - 46; shine(e.clientX - r.left, y - r.top);
        toys.forEach(t => {
          if (t.classList.contains("found")) return;
          const [tx, ty] = middle(t); if (Math.hypot(tx - e.clientX, ty - y) > 62) return;
          t.classList.add("found"); Sound.bell(found * 2 + 2); C.buzz(); burst(stage, tx, ty, "t-star", 5);
          if (++found === toys.length) { stage.classList.add("dawned"); won(3000); }
        });
      };
      let held = false;
      stage.addEventListener("pointerdown", e => { noHand(root); capture(stage, e); held = true; look(e); });
      stage.addEventListener("pointermove", e => { if (held) look(e); });
      ["pointerup", "pointercancel"].forEach(n => stage.addEventListener(n, () => { held = false; }));
    },

    // зашити ведмедика: три шви, пальчик іде від ґудзика до ґудзика
    mend(g) {
      const seams = ["M92 252C112 234 132 264 152 246S190 258 208 242", "M36 172c16 6 6 22 20 28s6 22 18 28", "M180 48c18 2 14 18 30 22s10 18 24 22"];
      const [root, stage, won] = scene(g, "workshop", `<svg class="patient" viewBox="0 0 300 340"><use href="#n-bear" x="0" y="20" width="300" height="300"/>${seams.map(d => `<g class="seam"><path class="rip" d="${d}"/><path class="stitch" d="${d}"/></g>`).join("")}<circle class="knob" r="15"/></svg>${hand("poke")}`);
      const art = root.querySelector(".patient"), knob = root.querySelector(".knob"), groups = [...root.querySelectorAll(".seam")]; let n = 0, pos = 0, len = 0, path, held = false, cross = 0;
      const toScreen = p => new DOMPoint(p.x, p.y).matrixTransform(art.getScreenCTM());
      const place = () => { const p = path.getPointAtLength(pos); knob.setAttribute("cx", p.x); knob.setAttribute("cy", p.y); };
      const thread = () => { // хрестики вздовж пройденого шляху
        while (cross * 20 + 10 < pos) { const p = path.getPointAtLength(cross * 20 + 10); groups[n].insertAdjacentHTML("beforeend", `<path class="x" d="M${p.x - 7} ${p.y - 7}l14 14m0-14-14 14"/>`); Sound.bell(cross % 8); C.buzz(); cross++; }
      };
      const start = () => { path = groups[n].querySelector(".rip"); len = path.getTotalLength(); pos = 0; cross = 0; groups[n].classList.add("now"); place(); const h = root.querySelector(".guide"); if (h) { const p = toScreen(path.getPointAtLength(0)), s = stage.getBoundingClientRect(); h.style.left = `${p.x - s.left}px`; h.style.top = `${p.y - s.top}px`; } };
      const sew = e => {
        if (!held || n > 2) return;
        // найближча точка шва трохи попереду пальчика, промахнутися важко
        let best = pos, dist = 1e9;
        for (let l = pos; l <= Math.min(len, pos + 46); l += 4) { const p = toScreen(path.getPointAtLength(l)), d = Math.hypot(p.x - e.clientX, p.y - e.clientY); if (d < dist) { dist = d; best = l; } }
        if (dist > 70) return;
        pos = best; if (pos > len - 10) pos = len; place(); thread();
        if (pos < len) return;
        groups[n].classList.replace("now", "sewn"); Sound.win(); const p = toScreen(path.getPointAtLength(len / 2)); burst(stage, p.x, p.y, "t-heart", 5); held = false;
        if (++n < 3) C.later(start, 500); else { knob.remove(); art.classList.add("happy"); C.later(won, 500); }
      };
      C.later(start, 60);
      stage.addEventListener("pointerdown", e => { noHand(root); capture(stage, e); held = true; sew(e); });
      stage.addEventListener("pointermove", sew);
      ["pointerup", "pointercancel"].forEach(ev => stage.addEventListener(ev, () => { held = false; }));
    },

    // кораблики: кола на воді штовхають човник до Сумусика
    boat(g) {
      const load = ["t-heart", "t-flower", "t-star"], [root, stage, won] = scene(g, "river", `<img class="back" src="${dir}pics/bridge.webp" alt=""><div class="boat"><svg class="cargo"><use href="#t-heart"/></svg>${use("n-boat")}</div><div class="gifts">${load.map(l => `<svg><use href="#${l}"/></svg>`).join("")}</div>${hand("tap", "left:56%;top:86%")}`);
      const boat = root.querySelector(".boat"), gifts = root.querySelectorAll(".gifts svg"); let x = 50, y = 84, n = 0, busy = false;
      const put = () => { boat.style.left = `${x}%`; boat.style.top = `${y}%`; boat.style.setProperty("--s", .62 + (y - 50) / 34 * .5); }; put();
      stage.addEventListener("pointerdown", e => {
        noHand(root); const r = stage.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * 100, py = (e.clientY - r.top) / r.height * 100;
        stage.insertAdjacentHTML("beforeend", `<i class="ripple here" style="left:${px}%;top:${py}%"></i>`); const rp = stage.lastElementChild; setTimeout(() => rp.remove(), 1300);
        Sound.bell(Math.floor((84 - y) / 5)); C.buzz(); if (busy || root.won) return;
        const push = clamp((x - px) * .45, -9, 9), room = 8 + (y - 50) * .5; x = clamp(x + push, 52 - room, 52 + room); y -= 5; boat.style.setProperty("--r", `${push * 1.6}deg`); put();
        if (y > 54) return;
        busy = true; boat.classList.add("arrived"); Sound.win();
        C.later(() => { gifts[n].classList.add("on"); burst(stage, r.left + r.width * .5, r.top + r.height * .36, load[n], 6); }, 700);
        C.later(() => {
          if (++n === 3) { won(2200); return; }
          boat.classList.remove("arrived"); boat.classList.add("jump"); boat.querySelector(".cargo use").setAttribute("href", `#${load[n]}`); x = [50, 36, 64][n]; y = 84; put(); void boat.offsetWidth; boat.classList.remove("jump"); busy = false;
        }, 1700);
      });
    },

    // затишок: кожна річ повертає картинці тепло й колір
    cozy(g) {
      const things = [["n-lamp", 13, 36], ["n-plaid", 74, 64], ["n-bear", 62, 50], ["n-book", 14, 88]];
      const [root, stage, won] = scene(g, "cold", `<div class="room"><img class="grey" src="${dir}pics/cozy.webp" alt="" draggable="false">${things.map(([, x, y]) => `<img class="warmth" style="--x:${x}%;--y:${y}%" src="${dir}pics/cozy.webp" alt="" draggable="false">`).join("")}<img class="all" src="${dir}pics/cozy.webp" alt="" draggable="false"></div><div class="shelf">${things.map(([s], i) => `<div class="keepsake" data-i="${i}">${use(s)}</div>`).join("")}</div>${hand("lift", "left:16%;top:86%")}`);
      const room = root.querySelector(".room"), warm = root.querySelectorAll(".warmth"); let n = 0;
      root.querySelectorAll(".keepsake").forEach(t => {
        let from = null;
        t.addEventListener("pointerdown", e => { noHand(root); capture(t, e); from = [e.clientX, e.clientY]; t.classList.add("held"); Sound.pop(); });
        t.addEventListener("pointermove", e => { if (from) t.style.transform = `translate(${e.clientX - from[0]}px,${e.clientY - from[1] - 20}px) scale(1.25)`; });
        const drop = e => {
          if (!from) return; from = null; t.classList.remove("held"); const r = room.getBoundingClientRect(), [, cy] = middle(t);
          if (cy > r.bottom || e.type === "pointercancel") { t.style.transform = ""; Sound.no(); return; }
          t.classList.add("given"); warm[t.dataset.i].classList.add("on"); Sound.bell(n * 2); C.buzz(); burst(stage, e.clientX, e.clientY, "t-heart", 5);
          if (++n === things.length) { room.classList.add("cozy"); C.later(() => won(3200), 900); }
        };
        t.addEventListener("pointerup", drop); t.addEventListener("pointercancel", drop);
      });
    },

    // малюнок на мокрому склі: тут немає правильно чи неправильно
    draw(g) {
      const colors = ["#BFE4FF", "#FFD36B", "#FF9DB5", "#9BE8B4", "#C9A8FF"];
      const [root, stage, won] = scene(g, "glass", `<div class="back">${Array.from({ length: 26 }, () => `<i style="left:${rnd(4, 94)}%;top:${rnd(10, 92)}%;--s:${rnd(.4, 1.3)}"></i>`).join("")}</div><canvas></canvas><div class="frame" aria-hidden="true"></div><div class="paints">${colors.map((c, i) => `<button class="paint ${i ? "" : "on"}" style="--c:${c}" aria-label="Колір ${i + 1}"></button>`).join("")}<button class="round next js-ok" aria-label="Готово" hidden>${icon("i-ok")}</button></div>${hand("rub", "left:50%;top:44%")}`);
      const c = root.querySelector("canvas"), ok = root.querySelector(".js-ok"), dpr = Math.min(2, devicePixelRatio || 1), r0 = c.getBoundingClientRect(), x = c.getContext("2d"); let color = colors[0], last = null, total = 0, step = 0;
      c.width = r0.width * dpr; c.height = r0.height * dpr; x.scale(dpr, dpr); x.lineCap = x.lineJoin = "round";
      const line = e => {
        if (!last) return;
        const r = c.getBoundingClientRect(), p = [e.clientX - r.left, e.clientY - r.top], d = Math.hypot(p[0] - last[0], p[1] - last[1]);
        x.shadowColor = color; x.shadowBlur = 14 * dpr; x.strokeStyle = color; x.lineWidth = 13; x.beginPath(); x.moveTo(...last); x.lineTo(p[0] + .1, p[1]); x.stroke();
        last = p; total += d; if (total > step * 70) { Sound.bell(Math.floor((1 - p[1] / r.height) * 8)); step = Math.floor(total / 70) + 1; }
        if (total > 420 && ok.hidden) { ok.hidden = false; }
      };
      c.addEventListener("pointerdown", e => { noHand(root); capture(c, e); const r = c.getBoundingClientRect(); last = [e.clientX - r.left, e.clientY - r.top]; line(e); });
      c.addEventListener("pointermove", line); ["pointerup", "pointercancel"].forEach(n => c.addEventListener(n, () => { last = null; }));
      root.querySelectorAll(".paint").forEach((p, i) => p.addEventListener("pointerdown", () => { color = colors[i]; root.querySelectorAll(".paint").forEach(o => o.classList.toggle("on", o === p)); Sound.bell(i); C.buzz(); }));
      C.on(root, ".js-ok", () => { stage.classList.add("finished"); won(2600); });
    },

    // обійми: привести двох друзів, далі оживає мультик
    hug(g) {
      const [root, stage, won] = scene(g, "gather", `<img class="back" src="${dir}sky1.webp" alt=""><div class="mate middle">${C.pic(hero.id)}</div><div class="mate pal" data-x="-1">${C.pic("radusia")}</div><div class="mate pal" data-x="1">${C.pic("liubusia")}</div>${hand("invite")}`);
      let n = 0;
      root.querySelectorAll(".pal").forEach(p => {
        let from = null;
        p.addEventListener("pointerdown", e => { if (p.classList.contains("near")) return; noHand(root); capture(p, e); from = [e.clientX, e.clientY]; p.classList.add("held"); Sound.pop(); });
        p.addEventListener("pointermove", e => {
          if (!from) return;
          p.style.transform = `translate(${e.clientX - from[0]}px,${e.clientY - from[1]}px)`;
          const m = middle(root.querySelector(".middle")), a = middle(p); if (Math.hypot(m[0] - a[0], (m[1] - a[1]) * .6) > stage.clientWidth * .34) return;
          from = null; p.classList.remove("held"); p.classList.add("near"); p.style.transform = ""; Sound.win(); C.buzz(); burst(stage, a[0], a[1], "t-heart", 6);
          if (++n === 2) C.later(film, 1100);
        });
        const drop = () => { if (!from) return; from = null; p.classList.remove("held"); p.style.transform = ""; };
        p.addEventListener("pointerup", drop); p.addEventListener("pointercancel", drop);
      });
      function film() {
        stage.innerHTML = `<video class="back" src="${dir}hug.mp4" poster="${dir}hug.webp" playsinline></video>`; root.querySelector(".tell").remove();
        const v = stage.firstElementChild; v.onended = () => won(1600); v.play().catch(() => { v.muted = true; v.play().catch(() => won()); });
      }
    },
  };

  forest();
};
