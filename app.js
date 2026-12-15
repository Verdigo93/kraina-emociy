// «У світі емоцій»: великі картинки й одна велика кнопка на екрані.
// Відео, де героя озвучила Вероніка: voice/<id>.mp4 + id у списку voiceVideos (config.json).
// Тексти: content.json. Контакт для замовлення й посилання на відео: config.json.
(async () => {
  const app = document.getElementById("app");
  const [data, config] = await Promise.all(["content.json", "config.json"].map(f => fetch(f, { cache: "no-cache" }).then(r => r.json())));
  const heroes = data.heroes, byId = Object.fromEntries(heroes.map(h => [h.id, h]));
  const tg = () => window.Telegram && window.Telegram.WebApp;

  /* ---------- helpers ---------- */
  const icon = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
  const pic = (id, small) => `<img data-hero="${id}" src="heroes/${id}${small ? "_s" : ""}.webp" alt="">`;
  const mix = list => list.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
  const buzz = kind => { try { const h = tg().HapticFeedback; kind === "ok" ? h.notificationOccurred("success") : h.impactOccurred("light"); } catch (e) { /* not in Telegram */ } };

  const memory = {
    get() { try { return JSON.parse(localStorage.getItem("friends") || "[]"); } catch (e) { return []; } },
    add(id) { try { localStorage.setItem("friends", JSON.stringify([...new Set([...this.get(), id])])); } catch (e) { /* private mode */ } },
  };

  // Every screen change bumps `turn`, so late timers of the old screen do nothing.
  let turn = 0, timers = [];
  const later = (fn, ms) => { const t = turn; timers.push(setTimeout(() => t === turn && fn(), ms)); };

  function show(cls, html, style = "") {
    Sound.hush(); turn++; timers.forEach(clearTimeout); timers = [];
    app.innerHTML = `<section class="screen ${cls}" style="${style}">${html}</section>`;
    if (cls !== "sheet") Alive.scan(app);
    return app.firstElementChild;
  }
  const on = (root, sel, fn) => root.querySelectorAll(sel).forEach(el => el.addEventListener("click", e => { buzz(); fn(el, e); }));
  function party(root) {
    const kinds = ["t-star", "t-heart", "t-flower", "t-sun"];
    const box = document.createElement("div"); box.className = "party";
    box.innerHTML = Array.from({ length: 22 }, (_, i) => `<svg style="left:${Math.random() * 92}%;animation-delay:${Math.random() * .9}s"><use href="#${kinds[i % 4]}"/></svg>`).join("");
    root.append(box); buzz("ok"); setTimeout(() => box.remove(), 4000);
  }

  /* ---------- home ---------- */
  function home() {
    const known = memory.get(), greens = ["#A8D977", "#86C765", "#67B158", "#4FA052"];
    const rows = [heroes.slice(0, 3), heroes.slice(3, 6), heroes.slice(6, 9), heroes.slice(9)];
    const root = show("home", `
      <div class="top"><h1>У світі емоцій</h1></div>
      <div class="hills">${rows.map((row, r) => `<div class="hill" style="--g:${greens[r]}">${row.map(h => `
        <button class="friend" data-id="${h.id}" aria-label="${h.name}, ${h.emotion}">${pic(h.id, true)}<span>${h.name}</span>
          ${known.includes(h.id) ? `<svg class="got"><use href="#i-star"/></svg>` : ""}
          ${!known.length && h.id === "radusia" ? `<svg class="hand"><use href="#i-hand"/></svg>` : ""}
        </button>`).join("")}</div>`).join("")}</div>
      <div class="dock"><button class="big js-game">${icon("i-play")}Грати</button><button class="big light js-order">${icon("i-book")}Замовити збірник</button></div>`);
    on(root, ".friend", el => { el.classList.add("pop"); later(() => enter(byId[el.dataset.id]), 330); });
    on(root, ".js-game", () => startGame());
    on(root, ".js-order", () => parents());
  }

  // герой з власним світом (worlds/<id>) відкриває його, решта має коротке знайомство
  const ctx = { show, on, later, icon, pic, party, buzz, home, remember: id => memory.add(id), order: () => parents() };
  const enter = h => ((config.worlds || []).includes(h.id) ? Worlds.open(ctx, h).catch(() => friend(h, 0)) : friend(h, 0));

  /* ---------- one friend: hello, show, when, act, done ---------- */
  const STEPS = ["hello", "show", "when", "act", "done"];
  function friend(h, n) {
    const step = STEPS[n], clip = step === "when" && h.clip, voiced = step === "hello" && config.voiceVideos.includes(h.id);
    const text = step === "act" ? h.act.text : h[step];
    let stage = `<div class="body ${h.move}">${pic(h.id)}</div>`;
    if (voiced) stage = `<video class="window js-voice" src="voice/${h.id}.mp4" playsinline preload="auto"></video>`;
    else if (clip) stage = `<video class="window" src="scenes/${h.id}.mp4" poster="scenes/${h.id}.jpg" autoplay loop muted playsinline></video>`;
    else if (step === "when") stage += `<svg class="prop"><use href="#s-${h.icon}"/></svg>`;
    else if (step === "done") stage += `<svg class="award"><use href="#i-star"/></svg>`;
    const root = show("hero", `
      <div class="bar"><button class="round js-home" aria-label="До всіх друзів">${icon("i-home")}</button>
        <div class="steps" aria-hidden="true">${STEPS.map((_, i) => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</div>
        <span class="round-gap"></span></div>
      <div class="say" aria-live="polite">${text}</div>
      <div class="stage ${step === "when" && !clip ? "with-prop" : ""}">${stage}</div>
      <div class="foot"></div>`, `--bg:${h.bg};--ground:${h.ground}`);
    const body = root.querySelector(".body");
    if (body && (step === "show" || step === "done")) body.classList.add("go");
    const next = () => { const b = root.querySelector(".js-next"); if (b) b.classList.add("call"); };
    on(root, ".js-home", () => home());
    const button = () => {
      const last = step === "done";
      root.querySelector(".foot").innerHTML = `<button class="round next js-next" aria-label="${last ? "До всіх друзів" : "Далі"}">${icon(last ? "i-home" : "i-next")}</button>`;
      on(root, ".js-next", () => (last ? finish() : friend(h, n + 1)));
    };
    if (step === "act") {
      const won = () => { memory.add(h.id); party(root); later(() => friend(h, n + 1), 1300); };
      h.act.type === "breathe" ? breathe(root, won) : tapAll(root, h.act.item, won);
    } else {
      button();
      const voice = root.querySelector(".js-voice");
      if (!voice) return later(next, 2600);
      voice.onended = next;
      voice.onclick = () => (voice.paused ? voice.play() : voice.pause());
      voice.play().catch(next); // the phone may ask for one more tap
    }
  }
  function finish() { memory.get().length === heroes.length && !localStorage.getItem("all") ? allFriends() : home(); }

  function tapAll(root, item, won) {
    const stage = root.querySelector(".stage");
    const spots = mix([[2, 2], [77, 4], [0, 35], [78, 37], [5, 69], [73, 70], [39, 72]]).slice(0, 5);
    let left = spots.length;
    spots.forEach(([x, y], i) => {
      const b = document.createElement("button");
      b.className = "thing"; b.style.cssText = `left:${x}%;top:${y}%;animation-delay:${-i * .5}s`;
      b.setAttribute("aria-label", "Торкнись"); b.innerHTML = icon(`t-${item}`);
      b.addEventListener("pointerdown", () => {
        if (b.classList.contains("gone")) return;
        b.classList.add("gone"); buzz(); if (--left === 0) won();
      });
      // keyboard and switch access
      b.addEventListener("click", () => b.dispatchEvent(new Event("pointerdown")));
      stage.append(b);
    });
  }

  function breathe(root, won) {
    const stage = root.querySelector(".stage");
    const b = document.createElement("div"); b.className = "bubble"; b.textContent = "";
    stage.append(b);
    const cycle = left => {
      if (!left) return won();
      b.classList.add("in"); b.textContent = "Вдих"; buzz();
      later(() => { b.classList.remove("in"); b.textContent = "Видих"; }, 3700);
      later(() => cycle(left - 1), 7400);
    };
    later(() => cycle(3), 600);
  }

  /* ---------- guess game ---------- */
  function startGame() { round(mix(data.game.cards).slice(0, 5), 0); }
  function round(cards, n) {
    if (n === cards.length) return finale(data.game.end);
    const card = cards[n], h = byId[card.id];
    const others = mix(heroes.filter(x => x.id !== h.id && !card.not.includes(x.id))).slice(0, 2);
    const root = show("game", `
      <div class="bar"><button class="round js-home" aria-label="До всіх друзів">${icon("i-home")}</button>
        <div class="steps" aria-hidden="true">${cards.map((_, i) => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</div>
        <span class="round-gap"></span></div>
      <div class="say" aria-live="polite">${card.text}<br>${data.game.ask}</div>
      <div class="scene"><svg aria-hidden="true"><use href="#s-${h.icon}"/></svg></div>
      <div class="pick">${mix([h, ...others]).map(x => `<button data-id="${x.id}">${pic(x.id, true)}${x.name}</button>`).join("")}</div>`);
    const ask = root.querySelector(".say");
    let solved = false;
    on(root, ".js-home", () => home());
    on(root, ".pick button", el => {
      if (solved || el.classList.contains("no")) return;
      if (el.dataset.id !== h.id) { el.classList.add("no"); ask.textContent = data.game.no; return; }
      solved = true; el.classList.add("yes"); party(root);
      ask.textContent = `Так! Це ${h.name}!`;
      later(() => round(cards, n + 1), 2300);
    });
  }

  function finale(text) {
    const root = show("game", `
      <div class="bar"><button class="round js-home" aria-label="До всіх друзів">${icon("i-home")}</button></div>
      <div class="say">${text}</div>
      <div class="finale">${heroes.map((h, i) => `<img data-hero="${h.id}" src="heroes/${h.id}_s.webp" alt="" style="animation-delay:${-i * .13}s">`).join("")}</div>
      <div class="foot"><button class="round next call js-home" aria-label="До всіх друзів">${icon("i-home")}</button></div>`);
    on(root, ".js-home", () => home());
    party(root);
  }
  function allFriends() { try { localStorage.setItem("all", "1"); } catch (e) { /* private mode */ } finale(data.game.end); }

  /* ---------- page for parents ---------- */
  function open(url) {
    const t = tg();
    if (t && t.initData) return url.startsWith("https://t.me/") ? t.openTelegramLink(url) : t.openLink(url);
    window.open(url, "_blank", "noopener");
  }
  function parents() {
    const order = `https://t.me/${config.contact}?text=${encodeURIComponent(config.orderText)}`;
    const videos = heroes.filter(h => config.videos[h.id]);
    const root = show("sheet", `
      <div class="bar"><button class="round js-home" aria-label="Закрити">${icon("i-close")}</button></div>
      <img class="cover" src="cover.webp" alt="Обкладинка збірника «У світі емоцій»">
      <h2>Збірник «У світі емоцій»</h2>
      <p>Казки, завдання й поради для батьків про всі 11 емоцій. Це PDF на 256 сторінок, його можна роздрукувати вдома.</p>
      <p>Автор — Вероніка, соціальний педагог, «Мама навчить».</p>
      <a class="big" href="${order}">Написати Вероніці</a>
      <p class="note">Відкриється чат у Telegram. Повідомлення вже буде написане, залишиться його надіслати.</p>
      ${videos.length ? `<h3>Відео про емоції</h3><div class="links">${videos.map(h => `<a href="${config.videos[h.id]}">${pic(h.id, true)}${h.name}, ${h.emotion}</a>`).join("")}</div>` : ""}
      <h3>Більше ідей для занять</h3><div class="links"><a href="${config.instagram}">Instagram «Мама навчить»</a></div>`);
    on(root, ".js-home", () => home());
    on(root, "a", (el, e) => { e.preventDefault(); open(el.href); });
  }

  /* ---------- start ---------- */
  // якщо телефон відкрив стару збережену копію, один раз переходимо на свіжу
  const version = html => (html.match(/app\.js\?v=(\d+)/) || [])[1];
  fetch(`index.html?t=${Date.now()}`, { cache: "no-store" }).then(r => r.text()).then(html => {
    const fresh = version(html), mine = version(document.documentElement.innerHTML);
    if (!fresh || fresh === mine || new URLSearchParams(location.search).get("v") === fresh) return;
    location.replace(`${location.pathname}?v=${fresh}${location.hash}`);
  }).catch(() => { /* без інтернету грає збережена копія */ });
  // Telegram відкриває застосунок шторкою, яку можна стягнути пальцем донизу. Під час гри палець весь час
  // рухається, тож цей жест вимикаємо: кожен виклик окремо, щоб помилка одного не зупиняла інші.
  const setup = () => {
    const t = tg(); if (!t) return;
    for (const step of [() => t.ready(), () => t.expand(), () => t.disableVerticalSwipes(), () => t.setHeaderColor("#A9DCFF")]) {
      try { step(); } catch (e) { /* старий Telegram */ }
    }
  };
  setup(); window.addEventListener("load", setup);
  document.querySelector('script[src*="telegram-web-app"]').addEventListener("load", setup);
  app.addEventListener("pointerdown", setup, { once: true });
  // запасний захист: рух пальця прокручує тільки списки, решта екрана стоїть на місці
  document.addEventListener("touchmove", e => {
    const list = e.target.closest(".world, .sheet");
    if (!list || list.scrollHeight <= list.clientHeight || e.target.closest(".stage")) e.preventDefault();
  }, { passive: false });
  document.addEventListener("visibilitychange", () => { if (document.hidden) { Sound.hush(); app.querySelectorAll("video:not([loop])").forEach(v => v.pause()); } });
  location.hash === "#order" ? parents() : home();
})();
