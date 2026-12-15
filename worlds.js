// Великий світ одного героя: ромашка, відео, «де я живу» і міні-ігри.
// Тексти й склад світу: worlds/<id>/world.json. Щоб додати героя, зроби таку саму папку
// і допиши його id у "worlds" в config.json.
window.Sound = (() => {
  let ac; const voice = new Audio(), song = new Audio(); song.loop = true;
  const wake = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); } catch (e) { /* без звуку */ } };
  addEventListener("pointerdown", wake, true);
  function tone(f, at = 0, len = .22, type = "sine", vol = .16, to = f) {
    if (!ac) return;
    const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + .02);
  }
  const SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319];
  const DRUMS = [
    () => { tone(900, 0, .05, "square", .05); tone(1300, .03, .05, "square", .04); },
    () => tone(180, 0, .16, "sine", .4, 60),
    () => tone(330, 0, .25, "sine", .2, 880),
    () => tone(1000, 0, .3, "sine", .1, 400),
  ];
  const play = (a, src, vol) => { a.pause(); a.src = src; a.volume = vol; a.play().catch(() => { /* телефон чекає дотику */ }); };
  voice.onended = () => { song.volume = .8; };
  // тихий шум дощу: 0 вимикає
  let wet, hiss;
  function rain(v) {
    if (!ac) { if (v) addEventListener("pointerdown", () => rain(v), { once: true }); return; }
    if (!hiss) {
      const b = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate), d = b.getChannelData(0), s = ac.createBufferSource(), f = ac.createBiquadFilter();
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      s.buffer = b; s.loop = true; f.type = "lowpass"; f.frequency.value = 1500; wet = ac.createGain(); wet.gain.value = 0; hiss = s; s.connect(f).connect(wet).connect(ac.destination); s.start();
    }
    wet.gain.setTargetAtTime(v, ac.currentTime, .4);
  }
  // короткий шум, що наростає й стихає: вітер, подих, видих
  function whoosh(len = 1.2, vol = .25, from = 500, to = 1400) {
    if (!ac) return;
    const t = ac.currentTime, b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = b.getChannelData(0), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    s.buffer = b; f.type = "bandpass"; f.Q.value = 1.2; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + len * .5); f.frequency.exponentialRampToValueAtTime(from, t + len);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + len * .4); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    s.connect(f).connect(g).connect(ac.destination); s.start(t);
  }
  return {
    rain, tone, whoosh,
    bell(i) { const f = [392, 440, 523, 587, 659, 784, 880, 1047][((Math.floor(i) % 8) + 8) % 8]; tone(f, 0, 1.3, "sine", .17); tone(f * 2, 0, .8, "sine", .05); tone(f * 3.01, 0, .3, "sine", .025); },
    say(src) { song.volume = .35; play(voice, src, 1); },
    sing(src) { play(song, src, .8); },
    hush() { voice.pause(); song.pause(); if (hiss) rain(0); },
    pop() { tone(420, 0, .13, "sine", .2, 900); },
    note(i) { const f = SCALE[i % SCALE.length]; tone(f, 0, .5, "triangle", .16); tone(f * 2, 0, .35, "sine", .05); },
    drum(i) { DRUMS[i % 4](); },
    win() { [0, 2, 3, 5].forEach((n, i) => tone(SCALE[n], i * .11, .45, "triangle", .15)); },
    no() { tone(260, 0, .2, "sine", .12, 200); },
  };
})();

window.Worlds = (() => {
  const SVG = "http://www.w3.org/2000/svg";
  const cache = {}, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const load = id => cache[id] || (cache[id] = fetch(`worlds/${id}/world.json`, { cache: "no-cache" }).then(r => r.json()).catch(e => { delete cache[id]; throw e; }));
  const capture = (el, e) => { try { el.setPointerCapture(e.pointerId); } catch (x) { /* старий браузер */ } };
  const middle = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const use = (sym, cls = "") => `<svg class="${cls}" aria-hidden="true"><use href="#${sym}"/></svg>`;

  // кілька маленьких картинок розлітаються з точки дотику
  function burst(box, cx, cy, sym, n = 6) {
    const r = box.getBoundingClientRect();
    for (let i = 0; i < n; i++) {
      const s = document.createElementNS(SVG, "svg"); s.setAttribute("class", "bit"); s.innerHTML = `<use href="#${sym}"/>`;
      s.style.cssText = `left:${cx - r.left}px;top:${cy - r.top}px;--x:${rnd(-110, 110)}px;--y:${rnd(-150, -40)}px;--r:${rnd(-90, 90)}deg`;
      box.append(s); setTimeout(() => s.remove(), 1100);
    }
  }

  const own = {}; // герої з власним оформленням: файл <id>.js додає сюди свою функцію
  const svg = (cls, sym) => { const s = document.createElementNS(SVG, "svg"); s.setAttribute("class", cls); s.innerHTML = `<use href="#${sym}"/>`; return s; };
  // пам'ять зіграного на цьому телефоні
  function store(key) {
    let mem = [];
    return {
      get() { try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch (e) { return mem; } },
      add(id) { mem = [...new Set([...this.get(), id])]; try { localStorage.setItem(key, JSON.stringify(mem)); } catch (e) { /* приватний режим */ } return mem; },
    };
  }
  function parentsPage(C, hero, W, back) {
    const P = W.parents, icon = C.icon, root = C.show("sheet", `<div class="bar"><button class="round js-back" aria-label="Закрити">${icon("i-close")}</button></div><h2>${hero.name}. Для мами й тата</h2><p>${P.intro}</p>
      ${P.blocks.map(b => `<h3>${b.title}</h3><ul>${b.list.map(x => `<li>${x}</li>`).join("")}</ul>`).join("")}<p class="care">${P.note}</p><button class="big js-order">${icon("i-book")}Про збірник</button>`);
    C.on(root, ".js-back", back); C.on(root, ".js-order", () => C.order());
  }

  // C: помічники з app.js (show, on, later, icon, pic, party, buzz, home, remember, order)
  async function open(C, hero) {
    const W = await load(hero.id);
    if (own[hero.id]) return own[hero.id](C, hero, W, { rnd, clamp, capture, middle, use, burst, svg, store, parents: back => parentsPage(C, hero, W, back) });
    const dir = `worlds/${hero.id}/`, icon = C.icon;
    const say = id => Sound.say(`${dir}say/${id}.m4a`);
    const petals = store(`petals-${hero.id}`);

    // ромашка росте разом з іграми: одна гра, одна пелюстка
    const daisy = (done, fresh) => `<svg class="daisy" viewBox="0 0 120 120" role="img" aria-label="Пелюсток: ${done.length} із ${W.games.length}">${W.games.map((g, i) => `<g transform="rotate(${i * 360 / W.games.length} 60 60)"><ellipse class="petal ${done.includes(g.id) ? "on" : ""} ${g.id === fresh ? "fresh" : ""}" cx="60" cy="27" rx="15.5" ry="23"/></g>`).join("")}<circle cx="60" cy="60" r="17" fill="#FFC21F" stroke="#E9A100" stroke-width="3"/></svg>`;
    const top = (title = "") => `<div class="bar"><button class="round js-back" aria-label="Назад">${icon("i-back")}</button>${title ? `<h2>${title}</h2>` : ""}<span class="round-gap"></span></div>`;
    const doll = (cls = "") => `<div class="body ${cls}">${C.pic(hero.id)}</div>`;
    const dancer = `<img class="dancer" src="${dir}dance.webp" alt="" draggable="false">`;

    /* ---------- головна сторінка світу ---------- */
    const ART = {
      hug: () => C.pic(hero.id, true) + use("t-heart", "a1") + use("t-heart", "a2"),
      meadow: () => use("w-daisy", "a3") + use("w-tulip", "a4") + use("w-fly", "a5"),
      window: () => `<img class="full" src="${dir}pics/winter.webp" alt=""><i class="frosty"></i>`,
      hide: () => C.pic(hero.id, true) + use("w-bush", "a6"),
      dance: () => `<img src="${dir}dance.webp" alt="">` + use("w-note", "a1") + use("w-note", "a2"),
      catch: () => `<img class="low" src="${dir}dance.webp" alt="">` + use("w-daisy", "a1") + use("t-star", "a7") + use("t-heart", "a2"),
      puzzle: () => `<img class="full" src="${dir}when/family.webp" alt=""><svg class="cuts" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 0v22c-14-7-14 20 0 13v65M0 50h22c-7 14 20 14 13 0h65"/></svg>`,
    };
    let scrolled = 0;
    function hub() {
      const done = petals.get(), bands = ["#FF8A8A", "#FFC06B", "#FFE66B", "#9BE08A", "#8CCBFF"];
      const root = C.show("world", `
        <div class="yard"><svg class="rainbow" viewBox="0 0 200 170" aria-hidden="true">${bands.map((c, i) => `<path d="M${6 + i * 7} 170v-66a${94 - i * 7} ${94 - i * 7} 0 0 1 ${188 - i * 14} 0v66" stroke="${c}"/>`).join("")}</svg>
          <div class="bar"><button class="round js-home" aria-label="До всіх друзів">${icon("i-home")}</button><div class="pot">${daisy(done)}</div></div>
          ${doll("js-doll")}
          <p class="hi">${W.hello}</p></div>
        <div class="rooms">
          <h2>Познайомся</h2>
          <div class="tiles">
            ${W.watch.map(v => `<button class="tile js-watch" data-id="${v.id}"><span class="art"><img class="full" src="${dir}${v.pic}" alt=""><i class="playbig">${icon("i-play")}</i></span>${v.name}</button>`).join("")}
            <button class="tile js-body"><span class="art t-body">${C.pic(hero.id, true)}<b></b><b></b><b></b></span>${W.body.name}</button>
            <button class="tile js-when"><span class="art"><img class="full" src="${dir}when/friend.webp" alt=""></span>${W.when.name}</button>
          </div>
          <h2>Пограй</h2>
          <div class="tiles">${W.games.map(g => `<button class="tile js-play" data-id="${g.id}"><span class="art t-${g.id}">${ART[g.id]()}</span>${g.name}${done.includes(g.id) ? use("w-daisy", "got") : ""}</button>`).join("")}
            <button class="tile js-parents"><span class="art t-parents">${icon("i-book")}</span>Для мами й тата</button></div>
        </div>`);
      root.scrollTop = scrolled;
      const keep = fn => el => { scrolled = root.scrollTop; fn(el); };
      let v = 0;
      root.querySelector(".js-doll").addEventListener("pointerdown", e => { say(W.voices[v++ % W.voices.length]); C.buzz(); burst(root.querySelector(".yard"), e.clientX, e.clientY, "t-heart", 5); });
      C.on(root, ".js-home", () => C.home());
      C.on(root, ".js-watch", keep(el => watch(el.dataset.id)));
      C.on(root, ".js-body", keep(() => body()));
      C.on(root, ".js-when", keep(() => when(0)));
      C.on(root, ".js-play", keep(el => play(el.dataset.id)));
      C.on(root, ".js-parents", keep(() => parentsPage(C, hero, W, hub)));
    }

    /* ---------- відео ---------- */
    function watch(id) {
      const it = W.watch.find(v => v.id === id);
      const root = C.show("cinema", `${top(it.name)}<div class="film"><video src="${dir}${id}.mp4" poster="${dir}${it.pic}" playsinline preload="auto"></video><button class="playbig js-toggle" aria-label="Грати">${icon("i-play")}</button></div><div class="line"><i></i></div>`);
      const v = root.querySelector("video"), b = root.querySelector(".js-toggle");
      const go = () => (v.paused ? v.play().catch(() => { /* лишається кнопка */ }) : v.pause());
      b.onclick = go; v.onclick = go;
      v.onplay = () => b.classList.add("off"); v.onpause = () => b.classList.remove("off");
      v.ontimeupdate = () => { root.querySelector(".line i").style.width = `${100 * v.currentTime / (v.duration || 1)}%`; };
      v.onended = () => { C.party(root); C.later(hub, 2600); };
      C.on(root, ".js-back", hub); go();
    }

    /* ---------- коли я приходжу: живі картки ---------- */
    function when(n) {
      const list = W.when.cards, c = list[n], last = n === list.length - 1;
      const root = C.show("cinema", `<div class="bar"><button class="round js-back" aria-label="Назад">${icon("i-back")}</button><div class="steps" aria-hidden="true">${list.map((_, i) => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</div><span class="round-gap"></span></div>
        <div class="film"><video src="${dir}when/${c.id}.mp4" poster="${dir}when/${c.id}.webp" autoplay loop muted playsinline></video></div><div class="say flat">${c.text}</div>
        <div class="foot"><button class="round next js-next" aria-label="${last ? "Готово" : "Далі"}">${icon(last ? "i-ok" : "i-next")}</button></div>`);
      C.on(root, ".js-back", hub); C.on(root, ".js-next", () => (last ? hub() : when(n + 1)));
      Sound.note(n); C.later(() => root.querySelector(".js-next").classList.add("call"), 3500);
    }

    /* ---------- де я живу ---------- */
    function body() {
      const root = C.show("field sky", `${top()}<div class="say" aria-live="polite">${W.body.ask}</div>
        <div class="stage"><div class="figure">${doll()}${W.body.spots.map((s, i) => `<button class="spot" data-i="${i}" style="left:${s.x}%;top:${s.y}%" aria-label="${s.text}"></button>`).join("")}</div></div>`);
      const seen = new Set(), text = root.querySelector(".say");
      C.on(root, ".js-back", hub);
      C.on(root, ".spot", el => {
        const s = W.body.spots[el.dataset.i]; seen.add(el.dataset.i); el.classList.add("lit");
        text.textContent = s.text; Sound.note(seen.size); burst(root.querySelector(".stage"), ...middle(el), s.fx, 9);
        if (seen.size < W.body.spots.length || root.done) return;
        root.done = true;
        C.later(() => { text.textContent = W.body.end; Sound.win(); say("bright"); C.party(root); }, 3200); C.later(hub, 8800);
      });
    }

    /* ---------- спільне для ігор ---------- */
    const play = id => GAMES[id](W.games.find(x => x.id === id), 0);
    function arena(g, n, html, cls) {
      const root = C.show(`field ${cls}`, `${top()}<div class="say" aria-live="polite">${g.ask}</div><div class="stage">${html}</div>`);
      C.on(root, ".js-back", hub); if (!n) C.later(() => say(g.say), 250);
      const won = () => { if (root.won) return; root.won = true; Sound.win(); C.party(root); C.later(() => prize(g), 1500); };
      return [root, root.querySelector(".stage"), won];
    }
    const hand = (cls, style = "") => `<svg class="guide ${cls}" style="${style}" aria-hidden="true"><use href="#i-hand"/></svg>`;
    const noHand = root => root.querySelectorAll(".guide").forEach(h => h.remove());
    const lamps = n => `<div class="lamps" aria-hidden="true">${"<i></i>".repeat(n)}</div>`;
    function prize(g) {
      const fresh = !petals.get().includes(g.id), done = petals.add(g.id); C.remember(hero.id);
      const full = done.length === W.games.length, next = W.games.find(x => !done.includes(x.id)) || W.games[(W.games.indexOf(g) + 1) % W.games.length];
      const root = C.show("field sky prize", `${top()}<div class="say">${g.end}${fresh ? `<br>${full ? W.bloom : W.petal}` : ""}</div>
        <div class="stage">${dancer}<div class="reward ${full ? "full" : ""}">${daisy(done, fresh ? g.id : "")}</div></div>
        <div class="foot"><button class="round next js-next call" aria-label="Наступна гра">${icon("i-next")}</button></div>`);
      C.on(root, ".js-back", hub); C.on(root, ".js-next", () => play(next.id));
      if (full && fresh) { Sound.sing(`${dir}chorus.m4a`); C.party(root); C.later(() => C.party(root), 3000); } else C.later(() => say(g.win), 300);
    }

    const GAMES = {
      // тримати пальчик: Радуся гріється, сяйво за нею росте
      hug(g) {
        const [root, stage, won] = arena(g, 0, `<div class="glow"></div>${doll("huggy")}${hand("press")}`, "warm");
        const who = root.querySelector(".huggy"), glow = root.querySelector(".glow"); let heat = 0, held = false, t0 = 0, beat = 0;
        const tick = t => {
          if (!root.isConnected || root.won) return;
          requestAnimationFrame(tick);
          const dt = Math.min(.1, (t - (t0 || t)) / 1000); t0 = t; heat = clamp(heat + (held ? dt / 5 : -dt / 40), 0, 1);
          glow.style.transform = `scale(${.35 + heat * 1.15})`; glow.style.opacity = .35 + heat * .65; who.style.transform = `scale(${1 + heat * .1 + (held ? .02 : 0)})`;
          if (held && t - beat > 520) { beat = t; C.buzz(); Sound.note(Math.floor(heat * 7)); burst(stage, ...middle(who), "t-heart", 3); }
          if (heat >= 1) won();
        };
        stage.addEventListener("pointerdown", e => { held = true; heat = Math.min(1, heat + .05); noHand(root); capture(stage, e); });
        ["pointerup", "pointercancel", "lostpointercapture"].forEach(n => stage.addEventListener(n, () => { held = false; }));
        requestAnimationFrame(tick);
      },

      // торкатися будь-де: там виростає квітка
      meadow(g) {
        const [root, stage, won] = arena(g, 0, `<div class="lawn"></div>${hand("tap", "left:50%;top:58%")}`, "grass");
        const kinds = ["w-daisy", "w-tulip", "w-bell", "w-daisy", "w-poppy"]; let n = 0;
        stage.addEventListener("pointerdown", e => {
          if (root.won) return;
          noHand(root);
          const r = stage.getBoundingClientRect(), x = clamp(e.clientX - r.left, 34, r.width - 34), y = clamp(e.clientY - r.top, r.height * .36, r.height - 8), size = 64 + 62 * y / r.height;
          stage.insertAdjacentHTML("beforeend", `<svg class="flower" style="left:${x}px;top:${y}px;width:${size}px;height:${size * 1.5}px;z-index:${Math.round(y)};--t:${rnd(-9, 9)}deg" viewBox="0 0 60 90" aria-hidden="true"><path d="M30 88C28 70 32 56 30 34" stroke="#3E9A4E" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M30 70c-12 0-17-7-18-14 10 0 17 4 18 14M30 62c10 0 15-6 16-12-9 0-15 4-16 12" fill="#4DB05F"/><use href="#${kinds[n % kinds.length]}" x="6" y="2" width="48" height="48"/></svg>`);
          Sound.note(n); C.buzz(); n++;
          if (n % 4 === 0) stage.insertAdjacentHTML("beforeend", `<svg class="flutter" style="left:${x}px;top:${y - size}px;--x:${rnd(-120, 120)}px" aria-hidden="true"><use href="#w-fly"/></svg>`);
          if (n === 14) { stage.insertAdjacentHTML("beforeend", `<div class="visitor">${dancer}</div>`); won(); }
        });
      },

      // терти: під інеєм, папером і хмаркою ховаються картинки
      window(g, n) {
        const p = g.pics[n], [root, , won] = arena(g, n, `<div class="pane"><img src="${dir}pics/${p.pic}.webp" alt="" draggable="false"><canvas></canvas></div>${hand("rub")}`, "sky");
        const c = root.querySelector("canvas"), img = root.querySelector(".pane img"), COLS = 8, ROWS = 11;
        const ready = () => {
          const r = c.getBoundingClientRect(); if (!r.width) return;
          const w = c.width = Math.round(r.width), h = c.height = Math.round(r.height), x = c.getContext("2d"), seen = new Set(); let last = null, open = false;
          cover(x, w, h, p.cover);
          x.globalCompositeOperation = "destination-out"; x.lineCap = "round"; x.strokeStyle = "#000"; x.lineWidth = Math.max(66, w / 4.2);
          const rub = e => {
            if (open) return;
            const b = c.getBoundingClientRect(), px = e.clientX - b.left, py = e.clientY - b.top, from = last || [px, py];
            x.beginPath(); x.moveTo(...from); x.lineTo(px + .1, py); x.stroke();
            const steps = Math.ceil(Math.hypot(px - from[0], py - from[1]) / 12) + 1;
            for (let i = 0; i <= steps; i++) for (const [dx, dy] of [[0, 0], [-22, 0], [22, 0], [0, -22], [0, 22]]) {
              const cx = Math.floor((from[0] + (px - from[0]) * i / steps + dx) / w * COLS), cy = Math.floor((from[1] + (py - from[1]) * i / steps + dy) / h * ROWS);
              if (cx < 0 || cy < 0 || cx >= COLS || cy >= ROWS || seen.has(cy * COLS + cx)) continue;
              seen.add(cy * COLS + cx); if (seen.size % 6 === 0) Sound.note(Math.floor(seen.size / 6));
            }
            last = [px, py];
            if (seen.size > COLS * ROWS * .58) { open = true; c.classList.add("melt"); Sound.win(); C.buzz(); n + 1 < g.pics.length ? C.later(() => GAMES.window(g, n + 1), 2600) : C.later(won, 1400); }
          };
          c.addEventListener("pointerdown", e => { noHand(root); last = null; capture(c, e); rub(e); });
          c.addEventListener("pointermove", e => { if (last) rub(e); });
          ["pointerup", "pointercancel"].forEach(ev => c.addEventListener(ev, () => { last = null; }));
        };
        img.complete && img.naturalWidth ? ready() : (img.onload = ready);
      },

      // шукати: кущів стає більше, схованка трохи шурхотить
      hide(g, n) {
        const spots = [[[27, 66], [73, 66]], [[24, 46], [76, 50], [50, 84]], [[25, 42], [75, 46], [26, 80], [75, 85]]][n], who = Math.floor(Math.random() * spots.length);
        const [root, stage, won] = arena(g, n, `<div class="lawn"></div>${spots.map(([x, y], i) => `<button class="nook" data-i="${i}" style="left:${x}%;top:${y}%;z-index:${y}" aria-label="Кущик">${i === who ? `<img src="heroes/${hero.id}_s.webp" alt="">` : use(["w-fly", "t-flower", "t-ball"][i % 3], "guest")}${use("w-bush", "bush")}</button>`).join("")}`, "grass");
        const nooks = [...root.querySelectorAll(".nook")], text = root.querySelector(".say"); let found = false;
        const rustle = () => { if (found) return; nooks[who].classList.remove("rustle"); void nooks[who].offsetWidth; nooks[who].classList.add("rustle"); C.later(rustle, 2400); };
        C.later(rustle, 900);
        C.on(root, ".nook", el => {
          if (found || el.classList.contains("open")) return;
          el.classList.add("open");
          if (+el.dataset.i !== who) { Sound.pop(); text.textContent = "Тут її немає. Шукай далі!"; return; }
          found = true; Sound.win(); burst(stage, ...middle(el), "t-heart", 8); text.textContent = "Ось я!"; say("itsme");
          n < 2 ? C.later(() => GAMES.hide(g, n + 1), 2300) : C.later(won, 1700);
        });
      },

      // танцювати: чотири рухи під пісеньку
      dance(g) {
        const moves = [["clap", "i-clap", "Плескай", "#D6336C"], ["stomp", "i-foot", "Тупай", "#B45A00"], ["jump", "i-up", "Стрибай", "#2B7D43"], ["spin", "i-spin", "Крутись", "#2A6FB8"]]; let n = 0;
        const [root, stage, won] = arena(g, 0, `<div class="disco"></div><div class="dancing">${dancer}</div>${lamps(12)}`, "stagey");
        root.insertAdjacentHTML("beforeend", `<div class="pads">${moves.map(([, ic, name, c], i) => `<button class="pad" data-i="${i}" style="--c:${c}">${icon(ic)}${name}</button>`).join("")}</div>`);
        const d = root.querySelector(".dancing"), pads = [...root.querySelectorAll(".pad")], lights = root.querySelectorAll(".lamps i");
        const hint = () => pads.forEach((p, i) => p.classList.toggle("call", i === n % 4)); hint();
        C.later(() => Sound.sing(`${dir}chorus.m4a`), 2700);
        pads.forEach(p => p.addEventListener("pointerdown", e => {
          e.preventDefault(); d.className = "dancing"; void d.offsetWidth; d.classList.add(moves[p.dataset.i][0]); Sound.drum(+p.dataset.i); C.buzz();
          burst(stage, ...middle(d), "w-note", 4); if (n < 12) lights[n].classList.add("on");
          n++; hint(); if (n === 12) C.later(won, 900);
        }));
      },

      // ловити: Радуся бігає за пальчиком
      catch(g) {
        const [root, stage, won] = arena(g, 0, `<div class="lawn"></div><div class="runner">${dancer}</div>${lamps(10)}${hand("slide")}`, "grass");
        const who = root.querySelector(".runner"), lights = root.querySelectorAll(".lamps i"), kinds = ["w-daisy", "t-heart", "t-star", "w-tulip"];
        let x = .5, goal = .5, got = 0, t0 = 0, born = 0, k = 0, items = [];
        const move = e => { const r = stage.getBoundingClientRect(); goal = clamp((e.clientX - r.left) / r.width, .16, .84); };
        stage.addEventListener("pointerdown", e => { noHand(root); capture(stage, e); move(e); });
        stage.addEventListener("pointermove", move);
        const tick = t => {
          if (!root.isConnected || root.won) return;
          requestAnimationFrame(tick);
          const dt = Math.min(.1, (t - (t0 || t)) / 1000), h = stage.clientHeight, w = stage.clientWidth; t0 = t;
          const dx = (goal - x) * Math.min(1, dt * 9); x += dx; who.style.transform = `translateX(${(x - .5) * w}px) rotate(${clamp(dx * 260, -10, 10)}deg)`;
          if (t - born > 1250 && items.length < 4) {
            born = t; const el = document.createElementNS(SVG, "svg"); el.setAttribute("class", "falling"); el.innerHTML = `<use href="#${kinds[k++ % 4]}"/>`; stage.append(el);
            items.push({ el, x: rnd(.14, .86), y: -60, r: rnd(-40, 40) });
          }
          items = items.filter(o => {
            o.y += dt * h * .24; o.el.style.transform = `translate(${o.x * w - 29}px,${o.y}px) rotate(${o.r + o.y * .25}deg)`;
            if (o.y > h) { o.el.remove(); return false; }
            if (o.y < h * .48 || o.y > h * .86 || Math.abs(o.x - x) > .2) return true;
            const at = middle(o.el); o.el.remove(); if (got < 10) lights[got].classList.add("on");
            Sound.note(got); C.buzz(); burst(stage, ...at, "t-star", 4); got++;
            who.firstElementChild.animate([{ transform: "none" }, { transform: "translateY(-7%) scale(1.05)" }, { transform: "none" }], 260);
            if (got === 10) won();
            return false;
          });
        };
        requestAnimationFrame(tick);
      },

      // складати: 4 шматочки, потім 6
      puzzle(g, n) {
        const rows = n + 2, total = rows * 2, src = dir + g.pics[n];
        const [root, stage, won] = arena(g, n, `<div class="board" style="--rows:${rows}"><img src="${src}" alt="" draggable="false"></div><div class="tray"></div>`, "sky jigsaw");
        const board = root.querySelector(".board"), tray = root.querySelector(".tray"); let done = 0;
        C.later(() => {
          const s = stage.getBoundingClientRect(), b = board.getBoundingClientRect(), t = tray.getBoundingClientRect(), w = b.width / 2, h = b.height / rows;
          const order = [...Array(total).keys()].sort(() => Math.random() - .5), cols = total > 4 ? 3 : total, lines = total / cols, small = Math.min(1, (t.width / cols - 12) / w, (t.height / lines - 12) / h);
          order.forEach((i, slot) => {
            const p = document.createElement("div"), cx = i % 2, cy = Math.floor(i / 2); let grab = false, at = null; p.className = "piece"; p.dataset.i = i;
            p.style.cssText = `width:${w}px;height:${h}px;background-image:url(${src});background-size:${b.width}px ${b.height}px;background-position:${-cx * w}px ${-cy * h}px`;
            const rest = [t.left - s.left + (slot % cols + .5) * t.width / cols - w / 2, t.top - s.top + (Math.floor(slot / cols) + .5) * t.height / lines - h / 2, small], home = [b.left - s.left + cx * w, b.top - s.top + cy * h, 1];
            const put = ([x, y, k]) => { p.style.transform = `translate(${x}px,${y}px) scale(${k})`; };
            const drag = e => { if (!grab) return; const r = stage.getBoundingClientRect(); at = [e.clientX - r.left - w / 2, e.clientY - r.top - h / 2 - 14, 1]; put(at); };
            const drop = () => {
              if (!grab) return;
              grab = false; p.classList.remove("held");
              if (Math.hypot(at[0] - home[0], at[1] - home[1]) > Math.max(w, h) * .55) { put(rest); Sound.no(); return; }
              put(home); p.classList.add("set"); Sound.note(done); C.buzz();
              if (++done < total) return;
              board.classList.add("whole"); Sound.win(); n === 0 ? C.later(() => GAMES.puzzle(g, 1), 2400) : C.later(won, 900);
            };
            p.addEventListener("pointerdown", e => { if (p.classList.contains("set")) return; noHand(root); capture(p, e); grab = true; p.classList.add("held"); Sound.pop(); drag(e); });
            p.addEventListener("pointermove", drag); p.addEventListener("pointerup", drop); p.addEventListener("pointercancel", drop);
            put(rest); stage.append(p);
          });
          if (!n) stage.insertAdjacentHTML("beforeend", hand("lift", `left:${t.left - s.left + t.width * .1}px;top:${t.top - s.top + t.height * .35}px`));
        }, 120);
      },
    };

    hub();
  }

  // малює шар, який дитина стирає пальчиком
  function cover(x, w, h, kind) {
    const tone = { frost: ["#DDF1FF", "#A9D3F5"], paper: ["#FF9DB5", "#F7708F"], cloud: ["#FFFFFF", "#CFE6FA"] }[kind], grad = x.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, tone[0]); grad.addColorStop(1, tone[1]); x.fillStyle = grad; x.fillRect(0, 0, w, h);
    x.lineCap = "round"; x.lineWidth = 4; x.strokeStyle = "rgba(255,255,255,.9)"; x.fillStyle = kind === "cloud" ? "rgba(140,200,240,.35)" : "rgba(255,255,255,.85)";
    for (let i = 0; i < 15; i++) {
      x.save(); x.translate((i % 3 + .5) * w / 3 + (Math.floor(i / 3) % 2 ? 16 : -16), (Math.floor(i / 3) + .5) * h / 5); x.beginPath();
      if (kind === "frost") { for (let k = 0; k < 6; k++) { x.rotate(Math.PI / 3); x.moveTo(0, 0); x.lineTo(0, 24); x.moveTo(0, 15); x.lineTo(7, 21); x.moveTo(0, 15); x.lineTo(-7, 21); } x.stroke(); }
      else if (kind === "paper") { x.moveTo(0, 16); x.bezierCurveTo(-30, -6, -12, -24, 0, -9); x.bezierCurveTo(12, -24, 30, -6, 0, 16); x.fill(); }
      else { x.arc(-16, 4, 14, 0, 7); x.arc(2, -5, 19, 0, 7); x.arc(20, 5, 13, 0, 7); x.fill(); }
      x.restore();
    }
  }
  return { open, own };
})();
