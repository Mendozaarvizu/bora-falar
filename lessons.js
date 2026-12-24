/* Trilha e lições */
(function () {
  const PT = window.PT;
  const { h, md, plain, hideWord, shuffle, pick, norm, stripAcc, ICON } = PT;

  /* ---------- trilha ---------- */
  // Quais níveis ficam abertos é uma conveniência deste navegador; sem escolha salva, abre o nível atual.
  const OPEN_KEY = "borafalar.trilha.abertos";
  const readOpen = () => { try { return JSON.parse(localStorage.getItem(OPEN_KEY) || "{}"); } catch (e) { return {}; } };
  function saveOpen(id, open) {
    try { const m = readOpen(); m[id] = open; localStorage.setItem(OPEN_KEY, JSON.stringify(m)); } catch (e) { /* sem armazenamento local */ }
  }
  // Num nível com caminho opcional, qual caminho aparece (principal ou opcional) também é deste navegador.
  const PATH_KEY = "borafalar.trilha.caminho";
  const readPath = () => { try { return JSON.parse(localStorage.getItem(PATH_KEY) || "{}"); } catch (e) { return {}; } };
  function savePath(lv, id) {
    try { const m = readPath(); m[lv] = id; localStorage.setItem(PATH_KEY, JSON.stringify(m)); } catch (e) { /* sem armazenamento local */ }
  }
  const isDone = (l) => !!(PT.S.lessons[l.id] || {}).done;
  const unitLabel = (u) => (u.track ? `${u.lvl} · ${u.track.short}` : u.lvl);
  // O seu nível no QECR: o primeiro nível que ainda não está completo. Um nível só com parte das unidades
  // prontas ("partial") segura você nele; um nível sem unidades quer dizer que você já passou do anterior.
  PT.currentLevel = () => PT.LEVELS.find((L) => L.partial || !L.units.length || L.units.some((u) => u.lessons.some((l) => !isDone(l)))) || PT.LEVELS[PT.LEVELS.length - 1];

  // A aba tem dois lados: as lições e os sons (a trilha de pronúncia). side lembra o último enquanto o app está aberto.
  let side = "licoes";
  PT.views.trilha = function (root, arg) {
    if (arg === "sons" || arg === "licoes") side = arg;
    const nl = PT.nextLesson(), saved = readOpen(), cur = PT.currentLevel();
    const main = PT.mainLessons(), mainDone = main.filter(isDone).length;
    // os níveis que ainda não têm lições ficam juntos no fim (menos o seu, se você já chegou lá)
    const later = PT.LEVELS.filter((L) => !L.units.length && L !== cur), shown = PT.LEVELS.filter((L) => !later.includes(L));
    const snd = PT.soundLessons(), top = document.querySelector(".top");
    const sideBtn = (id, t, a, b) => h("button", { type: "button", "aria-pressed": String(side === id), onclick: () => { if (side !== id) PT.go("trilha", id); } }, h("b", {}, t), h("span", {}, `${a}/${b}`));
    root.append(h("div", { class: "stack" },
      h("h1", {}, "Trilha"),
      h("div", { class: "sides", role: "group", "aria-label": "O que aprender", style: `--top:${top ? top.offsetHeight : 0}px` },
        sideBtn("licoes", "Lições", mainDone, main.length), sideBtn("sons", "Sons", snd.filter(isDone).length, snd.length)),
      side === "sons" ? PT.soundPath() : [
        shown.map((L) => levelSection(L, L.id in saved ? saved[L.id] : L === cur, nl, cur)),
        later.length ? h("details", { class: "wgroup lv-later" },
          h("summary", {}, h("span", { class: "stack", style: "gap:0;flex:1;min-width:0" }, h("h3", {}, "Próximos níveis"), h("small", { class: "muted" }, `${later.map((L) => L.id).join(", ")} · em construção`)),
            h("span", { class: "chev", "aria-hidden": "true", html: ICON.chev })),
          h("div", { class: "stack", style: "gap:12px;padding:4px 12px 14px" }, later.map((L) => levelSection(L, false, nl, cur)))) : null]));
    // Abre já na sua próxima lição, em vez de no topo da página (se ela já aparece no topo, não precisa).
    setTimeout(() => {
      if (PT.tab !== "trilha" || document.body.classList.contains("focus")) return;
      const n = [...root.querySelectorAll(".node.next")].find((x) => x.offsetParent);
      if (n && n.getBoundingClientRect().bottom > innerHeight - 90) n.scrollIntoView({ block: "center" });
    }, 60);
  };

  function levelSection(L, open, nl, cur) {
    const lessons = L.units.flatMap((u) => u.lessons), soon = !lessons.length;
    const done = lessons.filter(isDone).length;
    const before = PT.LEVELS[PT.LEVELS.indexOf(L) - 1];
    const det = h("details", { class: "cefr" + (soon ? " soon" : ""), style: `--lv:${L.c}` },
      h("summary", {},
        h("span", { class: "lv-badge", "aria-hidden": "true" }, L.id),
        h("span", { class: "lv-text" },
          h("span", { class: "lv-top" }, h("span", { class: "lv-name" }, `${L.id} · ${L.t}`),
            soon ? h("span", { class: "lv-soon" }, "Em breve") : h("span", { class: "lv-count" }, `${done}/${lessons.length}`)),
          h("span", { class: "lv-desc" }, L.d),
          soon ? null : h("span", { class: "bar lv-bar", role: "img", "aria-label": `${done} de ${lessons.length} lições` }, h("i", { style: `width:${Math.round((done / lessons.length) * 100)}%` })),
          (L.tracks || []).map((T) => { const tl = PT.trackLessons(T); return h("span", { class: "lv-extra" }, `${T.e} Caminho opcional ${T.short} · ${tl.filter(isDone).length}/${tl.length}`); })),
        h("span", { class: "chev", "aria-hidden": "true", html: ICON.chev })),
      h("div", { class: "lv-body" },
        !soon && before && before.units.length && cur === before ? h("p", { class: "small muted", style: "text-align:center" }, `Dica: termine o ${before.id} antes. Mas você pode fazer qualquer lição.`) : null,
        pathPicker(L, h("div", { class: "lv-path" },
          canList(soon ? `No ${L.id}, você vai aprender a…` : `No fim do ${L.id}, você consegue…`, L.can, soon),
          soon ? null : h("div", { class: "units" }, L.units.map((u, i) => unitSection(u, i, nl))),
          soon ? h("div", { class: "lv-note" }, `🚧 O nível ${L.id} ainda está em construção.`)
            : L.partial ? h("div", { class: "lv-note" }, `🚧 Mais unidades do ${L.id} em breve.`) : null), done, lessons.length)));
    det.open = open;
    // só guarda quando é você que abre ou fecha
    det.firstChild.addEventListener("click", () => saveOpen(L.id, !det.open));
    return det;
  }
  // O que você aprende num nível ou caminho: fechado, para as lições virem logo.
  const canList = (title, list, open) => h("details", { class: "lv-can", open: !!open },
    h("summary", {}, h("span", {}, title), h("span", { class: "chev", "aria-hidden": "true", html: ICON.chev })), h("ul", {}, list.map((c) => h("li", {}, c))));

  // Um nível com caminhos opcionais ganha uma escolha no topo: a trilha principal ou um caminho opcional.
  function pathPicker(L, mainBox, done, total) {
    const tracks = L.tracks || [];
    if (!tracks.length) return mainBox;
    const boxes = [["main", mainBox], ...tracks.map((T) => [T.id, trackSection(T, L)])];
    const want = readPath()[L.id];
    let sel = boxes.some(([id]) => id === want) ? want : "main";
    const btns = boxes.map(([id]) => {
      const T = tracks.find((t) => t.id === id), tl = T ? PT.trackLessons(T) : null;
      return h("button", { type: "button", "data-path": id, style: T ? `--tk:${T.c}` : "" },
        h("span", { class: "pp-name" }, T ? `${T.e} ${T.short}` : "Trilha principal"),
        h("span", { class: "pp-sub" }, T ? `opcional · ${tl.filter(isDone).length}/${tl.length}` : `${done}/${total} lições`));
    });
    const show = () => {
      boxes.forEach(([id, box]) => (box.hidden = id !== sel));
      btns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.path === sel)));
    };
    btns.forEach((b) => (b.onclick = () => { sel = b.dataset.path; savePath(L.id, sel); show(); }));
    show();
    return h("div", { class: "stack", style: "gap:22px" },
      h("div", { class: "path-pick", role: "group", "aria-label": `Caminho do ${L.id}` }, btns),
      boxes.map(([, box]) => box));
  }

  function trackSection(T, L) {
    const ls = PT.trackLessons(T), done = ls.filter(isDone).length;
    const tnl = ls.find((l) => !isDone(l)) || {};
    return h("div", { class: "lv-path", style: `--lv:${T.c}` },
      h("div", { class: "track-intro" },
        h("div", { class: "row", style: "flex-wrap:nowrap;align-items:center" },
          h("span", { class: "track-e", "aria-hidden": "true" }, T.e),
          h("div", { style: "flex:1;min-width:0" }, h("div", { class: "label" }, `Caminho opcional · ${L.id}`), h("h2", {}, T.t)),
          h("span", { class: "lv-count" }, `${done}/${ls.length}`)),
        h("p", { class: "small" }, T.d),
        h("p", { class: "small muted" }, `É um reforço: não conta para completar o ${L.id}, mas as palavras vão para os seus cartões.`),
        h("span", { class: "bar lv-bar", role: "img", "aria-label": `${done} de ${ls.length} lições` }, h("i", { style: `width:${Math.round((done / ls.length) * 100)}%` }))),
      canList("Com este caminho, você aprende a…", T.can),
      h("div", { class: "units" }, T.units.map((u, i) => unitSection(u, i, tnl))));
  }

  /* Uma unidade, de lições ou de sons: fechada é uma linha; aberta mostra o caminho. Só a unidade da sua próxima
     lição vem aberta. O que você abre ou fecha vale enquanto o app está aberto (unitOpen).
     o: { label, i, nextId, pick(l), extra } */
  const unitOpen = new Map();
  PT.unitBox = function (u, o) {
    const n = u.lessons.length, done = u.lessons.filter(isDone).length, all = done === n;
    const key = u.lessons[0].id, here = !all && u.lessons.some((l) => l.id === o.nextId), place = PT.placeOf(u, o.i);
    const side = (j) => [0, 72, 0, -72][(j + o.i) % 4];
    const det = h("details", { class: "unit", style: `--u:${u.c}` },
      h("summary", { class: "unit-head" }, h("span", { class: "unit-pic" }, h("span", { html: PT.scene(place.id, "pic") }), PT.pin(place.name)),
        h("span", { class: "unit-t" }, h("span", { class: "label" }, `${o.label} · ${done}/${n}`), h("h2", {}, u.t), u.d ? h("span", { class: "unit-d" }, u.d) : null),
        all ? h("span", { class: "unit-check", role: "img", "aria-label": "Unidade completa" }, "✓") : null,
        h("span", { class: "chev", "aria-hidden": "true", html: ICON.chev })),
      h("div", { class: "path" }, u.lessons.map((l, j) => {
        const st = PT.S.lessons[l.id] || {}, isNext = o.nextId === l.id && !st.done;
        const off = side(j);
        return h("button", { class: "node" + (st.done ? " done" : "") + (isNext ? " next" : ""), type: "button", style: `transform:translateX(${off}px)`, onclick: () => o.pick(l) },
          isNext ? h("span", { class: "go" }, "Começar") : null,
          isNext ? h("span", { class: "node-dog" + (off > 0 ? " left" : ""), html: PT.caramelo("oi") }) : null,
          h("span", { class: "disc", "aria-hidden": "true" }, l.e),
          h("span", { class: "name" }, l.t, st.done ? h("span", { class: "stars", role: "img", "aria-label": `${st.stars} estrelas` }, "★".repeat(st.stars) + "☆".repeat(3 - st.stars)) : null));
      })),
      o.extra);
    road(det.querySelector(".path"), u.lessons.map((l) => isDone(l) || l.id === o.nextId));
    det.open = unitOpen.has(key) ? unitOpen.get(key) : here;
    det.firstChild.addEventListener("click", () => unitOpen.set(key, !det.open));
    return det;
  };
  /* O calçadão que liga as lições: medido e desenhado quando a unidade aparece ou muda de tamanho.
     O trecho até a sua próxima lição fica forte; o resto, apagado. */
  function road(box, reached) {
    const NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "road"); svg.setAttribute("aria-hidden", "true");
    box.prepend(svg);
    const draw = () => {
      if (!box.offsetWidth) return;
      const pts = [...box.querySelectorAll(".node")].map((n) => {
        const d = n.querySelector(".disc"), off = parseFloat((n.style.transform.match(/-?[\d.]+/) || [0])[0]);
        return [n.offsetLeft + n.offsetWidth / 2 + off, n.offsetTop + d.offsetTop + d.offsetHeight / 2];
      });
      let [x, y] = [box.offsetWidth / 2, -14];
      svg.innerHTML = pts.map(([a, b], i) => {
        const m = (y + b) / 2, d = `M${x} ${y}C${x} ${m} ${a} ${m} ${a} ${b}`;
        [x, y] = [a, b];
        return `<g class="${reached[i] ? "" : "far"}"><path class="edge" d="${d}"/><path class="stone" d="${d}"/></g>`;
      }).reverse().join("");
    };
    new ResizeObserver(draw).observe(box);
  }
  function unitSection(u, i, nl) {
    const scenes = (u.scenes || []).map((id) => u.track.scenes.find((s) => s.id === id)).filter(Boolean);
    return PT.unitBox(u, {
      label: u.track ? `Capítulo ${u.n}` : `Unidade ${i + 1}`, i, nextId: nl.id, pick: (l) => lessonSheet(l, u),
      extra: scenes.length ? h("div", { class: "unit-scenes" },
        h("div", { class: "label" }, "🎭 Cenas para praticar com a IA"),
        scenes.map((s) => h("button", { class: "scene", onclick: () => PT.startChat(s.id, "trilha") },
          h("span", { class: "e", "aria-hidden": "true" }, s.e),
          h("span", { class: "stack", style: "gap:4px" }, h("b", {}, s.t), h("span", { class: "small muted" }, `com ${s.who}`))))) : null
    });
  }

  function lessonSheet(l, u) {
    const st = PT.S.lessons[l.id] || {};
    const close = PT.modal(h("div", { class: "stack", style: `--u:${u.c}` },
      h("div", { class: "row" },
        h("span", { style: "font-size:2.6rem;line-height:1" }, l.e),
        h("div", { style: "flex:1" }, h("div", { class: "label" }, `${unitLabel(u)} · ${u.t}`), h("h2", {}, l.t)),
        h("button", { class: "icon-btn", "aria-label": "Fechar", html: ICON.close, onclick: () => close() })),
      st.done ? h("p", { class: "muted" }, `${"★".repeat(st.stars)}${"☆".repeat(3 - st.stars)} · feita ${st.done}× · praticar de novo vale XP.`) : h("p", { class: "muted" }, "Explicação, 8 palavras novas e cerca de 20 exercícios."),
      h("div", { class: "words" }, l.v.map((v) => h("span", { class: "wchip" }, h("span", {}, v[1]), v[0]))),
      h("button", { class: "btn block", onclick: () => { close(); PT.startLesson(l.id); } }, st.done ? "Praticar de novo" : "Começar"),
      st.done ? h("button", { class: "btn ghost block", onclick: () => { close(); PT.startLesson(l.id, { explain: true }); } }, "📖 Rever a explicação") : null,
      st.done ? PT.gramLinks(l.id, "📘 Na gramática", (x) => { close(); PT.go("gram", PT.gramPartArg(x)); }) : null
    ));
  }

  /* ---------- exercícios ---------- */
  function optionList(labels, api, emoji) {
    let sel = -1, locked = false;
    const btns = labels.map((o, i) => h("button", { class: "opt" + (emoji ? " emoji" : ""), type: "button" }, emoji ? null : h("span", { class: "k" }, i + 1), o));
    const choose = (i) => {
      if (locked || !btns[i]) return;
      sel = i;
      btns.forEach((b, j) => b.classList.toggle("sel", j === i));
      api.setReady(true);
    };
    btns.forEach((b, i) => (b.onclick = () => choose(i)));
    return {
      el: h("div", { class: "opts" + (emoji && labels.length === 4 ? " four-emoji" : "") }, btns),
      choose: (n) => choose(n - 1),
      get sel() { return sel; },
      mark(right) { locked = true; btns.forEach((b, j) => { if (j === right) b.classList.add("right"); else if (j === sel) b.classList.add("wrong"); b.disabled = true; }); }
    };
  }
  const others = (V, v, n = 3) => shuffle(V.filter((x) => x.w !== v.w)).slice(0, n);

  // Botões com as letras acentuadas, para quem não tem essas teclas à mão. A letra entra onde está o cursor.
  PT.accentRow = function (input) {
    return h("div", { class: "acc-row", role: "group", "aria-label": "Letras com acento" }, [..."áàâãéêíóôõúç"].map((c) =>
      h("button", { class: "acc", type: "button", tabindex: "-1", "aria-label": `Inserir ${c}`, onclick: () => {
        if (input.disabled) return;
        const a = input.selectionStart == null ? input.value.length : input.selectionStart, b = input.selectionEnd == null ? a : input.selectionEnd;
        input.value = input.value.slice(0, a) + c + input.value.slice(b);
        input.focus({ preventScroll: true });
        input.setSelectionRange(a + 1, a + 1);
        input.dispatchEvent(new Event("input"));
      } }, c)));
  };
  // Campo de escrever dos exercícios: a caixa, as letras com acento e uma dica opcional (primeiras letras).
  function typeBox(answer, api, placeholder) {
    const input = h("input", { class: "type-in", type: "text", autocomplete: "off", autocapitalize: "off", autocorrect: "off", spellcheck: "false", placeholder: placeholder || "Escreva aqui…" });
    input.oninput = () => api.setReady(input.value.trim().length > 0);
    setTimeout(() => input.focus({ preventScroll: true }), 250);
    const mask = answer.split(" ").map((w) => w[0] + "_".repeat(Math.max(0, [...w].length - 1))).join("  ");
    const hint = h("button", { class: "link small", type: "button", style: "align-self:center" }, "Preciso de uma dica");
    hint.onclick = () => { hint.replaceWith(h("div", { class: "type-hint", "aria-live": "polite" }, mask)); input.focus({ preventScroll: true }); };
    return {
      input, el: h("div", { class: "stack", style: "gap:10px" }, input, PT.accentRow(input), hint),
      // igual ao ditado: acento errado ou uma letra trocada contam como quase
      result(say) {
        input.disabled = true;
        const r = PT.dictCheck(input.value, answer);
        const note = r === "accent" ? "Quase perfeito! Confira os acentos: " + answer : r === "typo" ? "Quase! Tem uma letra errada. O certo é: " + answer : null;
        return { ok: r !== "wrong", correct: answer, say, note, given: input.value.trim() };
      }
    };
  }
  // Onde a palavra aparece, inteira, dentro da frase de exemplo (para tirar e pedir de volta).
  function findWord(v) {
    const x = v.x, i = x.toLowerCase().indexOf(v.w.toLowerCase());
    if (i < 0) return null;
    const letter = /[\p{L}\p{N}]/u, before = x[i - 1], after = x[i + v.w.length];
    if ((before && letter.test(before)) || (after && letter.test(after))) return null;
    return { pre: x.slice(0, i), word: x.slice(i, i + v.w.length), post: x.slice(i + v.w.length) };
  }

  // "Monte a frase": as peças vão em minúscula quando a maiúscula só existia por começar a frase,
  // para a primeira palavra não se entregar. Nomes próprios (Ana, Brasil, Rio) continuam com maiúscula:
  // são as palavras que aparecem com maiúscula no meio de alguma frase das lições.
  let PROPER = null;
  const startsSentence = (a, i) => i === 0 || /[.!?…]["”)]?$/.test(a[i - 1]);
  const bare = (w) => w.replace(/[.,!?;:]/g, "");
  function properNouns() {
    if (PROPER) return PROPER;
    PROPER = new Set();
    for (const l of PT.allLessons()) for (const t of [...l.s.map((x) => x[0]), ...l.v.map((v) => v[3])]) {
      const a = t.split(/\s+/).filter(Boolean);
      a.forEach((w, i) => { const c = bare(w); if (!startsSentence(a, i) && /^\p{Lu}/u.test(c)) PROPER.add(c); });
    }
    return PROPER;
  }
  function tilesOf(sentence) {
    const a = sentence.split(/\s+/).filter(Boolean);
    return a.map((w, i) => { const c = bare(w); return c && startsSentence(a, i) && !properNouns().has(c) ? c.charAt(0).toLowerCase() + c.slice(1) : c; }).filter(Boolean);
  }

  const RENDER = {
    "pick-word"(it, api) {
      const opts = shuffle([it.v, ...others(it.V, it.v)]);
      const ol = optionList(opts.map((o) => o.w), api);
      return {
        el: h("div", { class: "stack" }, h("div", { class: "prompt" }, "Qual é a palavra?"),
          h("div", { class: "big-emoji", "aria-hidden": "true" }, it.v.e), h("p", { style: "text-align:center;font-size:1.1rem", html: md(hideWord(it.v.d, it.v.w)) }), ol.el),
        choose: ol.choose,
        check() { const right = opts.indexOf(it.v); ol.mark(right); return { ok: ol.sel === right, correct: it.v.w, say: it.v.w, given: (opts[ol.sel] || {}).w, q: `Qual é a palavra? ${plain(it.v.d)}` }; }
      };
    },
    "pick-def"(it, api) {
      const opts = shuffle([it.v, ...others(it.V, it.v)]);
      const ol = optionList(opts.map((o) => h("span", { html: md(hideWord(o.d, o.w, it.v.w)) })), api);
      PT.speakSoon(it.v.w);
      return {
        el: h("div", { class: "stack" }, h("div", { class: "prompt" }, "O que quer dizer?"),
          h("div", { class: "row", style: "justify-content:center" }, h("div", { class: "word-hero" }, it.v.w), PT.speakBtn(it.v.w)), ol.el),
        choose: ol.choose,
        check() { const right = opts.indexOf(it.v); ol.mark(right); return { ok: ol.sel === right, correct: plain(it.v.d), say: it.v.w, given: plain((opts[ol.sel] || {}).d), q: `O que quer dizer “${it.v.w}”?` }; }
      };
    },
    listen(it, api) {
      const opts = shuffle([it.v, ...others(it.V, it.v)]);
      const ol = optionList(opts.map((o) => o.w), api);
      PT.speakSoon(it.v.w);
      return {
        el: h("div", { class: "stack" }, h("div", { class: "prompt" }, "O que você ouviu?"),
          h("div", { class: "row", style: "justify-content:center;gap:16px" }, PT.speakBtn(it.v.w, { lg: true }), PT.speakBtn(it.v.w, { slow: true })), ol.el),
        choose: ol.choose,
        check() { const right = opts.indexOf(it.v); ol.mark(right); return { ok: ol.sel === right, correct: it.v.w, say: it.v.w, given: (opts[ol.sel] || {}).w, q: "Ouvir uma palavra e escolher qual foi (a diferença pode ser de som ou de sentido)." }; }
      };
    },
    fill(it, api) {
      const s = it.s, opts = shuffle([s.blank, ...s.dis]);
      const ol = optionList(opts, api);
      const i = s.s.indexOf(s.blank);
      return {
        el: h("div", { class: "stack" }, h("div", { class: "prompt" }, "Complete a frase"),
          h("div", { class: "ctx" }, "💭 ", s.ctx),
          h("p", { style: "font-size:1.35rem;font-weight:700" }, s.s.slice(0, i), h("span", { class: "blank" }, "   "), s.s.slice(i + s.blank.length)), ol.el),
        choose: ol.choose,
        check() { const right = opts.indexOf(s.blank); ol.mark(right); return { ok: ol.sel === right, correct: s.s, say: s.s, given: opts[ol.sel], q: `Completar a frase: ${s.s.slice(0, i)}___${s.s.slice(i + s.blank.length)} (situação: ${s.ctx})` }; }
      };
    },
    order(it, api) {
      const s = it.s;
      const words = tilesOf(s.s);
      const extra = shuffle(it.L.s.flatMap((x) => tilesOf(x[0])).filter((w) => !words.some((x) => norm(x) === norm(w)))).slice(0, 2);
      const pool = shuffle([...words, ...extra]).map((w, i) => ({ w, i }));
      const answer = [];
      const line = h("div", { class: "answer-line", "aria-label": "Sua frase" });
      const bank = h("div", { class: "tiles" });
      let locked = false;
      const draw = () => {
        PT.put(line, ...answer.map((p) => h("button", { class: "tile-w", type: "button", onclick: () => { if (locked) return; answer.splice(answer.indexOf(p), 1); draw(); } }, p.w)));
        PT.put(bank, ...pool.map((p) => h("button", { class: "tile-w" + (answer.includes(p) ? " used" : ""), type: "button", tabindex: answer.includes(p) ? "-1" : null, onclick: () => { if (locked || answer.includes(p)) return; answer.push(p); draw(); } }, p.w)));
        api.setReady(answer.length > 0);
      };
      draw();
      PT.speakSoon(s.s);
      return {
        el: h("div", { class: "stack" }, h("div", { class: "prompt" }, "Monte a frase"),
          h("div", { class: "row", style: "flex-wrap:nowrap;align-items:flex-start" }, PT.tts.ok ? PT.speakBtn(s.s) : null, h("div", { class: "ctx" }, "💭 ", s.ctx)),
          line, bank),
        check() { locked = true; const given = answer.map((p) => p.w).join(" "); return { ok: norm(given) === norm(s.s), correct: s.s, say: s.s, given, q: `Montar a frase com as palavras (situação: ${s.ctx})` }; }
      };
    },
    // Produção: escrever a palavra a partir da definição, sem opções.
    "type-word"(it, api) {
      const box = typeBox(it.v.w, api, "Escreva a palavra…");
      return {
        el: h("div", { class: "stack" }, h("div", { class: "prompt" }, "Escreva a palavra"),
          h("div", { class: "big-emoji", "aria-hidden": "true" }, it.v.e), h("p", { style: "text-align:center;font-size:1.1rem", html: md(hideWord(it.v.d, it.v.w)) }), box.el),
        check() { return { ...box.result(it.v.w), q: `Escrever a palavra a partir da definição: ${plain(it.v.d)}` }; }
      };
    },
    // Produção: a palavra some da frase de exemplo e você escreve de volta.
    "type-fill"(it, api) {
      const box = typeBox(it.f.word, api, "Escreva a palavra que falta…");
      return {
        el: h("div", { class: "stack" }, h("div", { class: "prompt" }, "Escreva a palavra que falta"),
          h("p", { style: "font-size:1.35rem;font-weight:700" }, it.f.pre, h("span", { class: "blank" }, "   "), it.f.post),
          h("div", { class: "ctx" }, h("span", { "aria-hidden": "true" }, it.v.e), " ", h("span", { html: md(hideWord(it.v.d, it.v.w, it.f.word)) })), box.el),
        check() { return { ...box.result(it.v.x), q: `Escrever a palavra que falta: ${it.f.pre}___${it.f.post} (definição: ${plain(it.v.d)})` }; }
      };
    },
    // Falar a frase em voz alta. Falhar aqui não conta como erro: o reconhecimento também se engana.
    speak(it, api) {
      const box = PT.sayBox(it.s.s, () => setTimeout(() => api.autoDone(true), 500));
      PT.speakSoon(it.s.s);
      return {
        el: h("div", { class: "stack" }, h("div", { class: "prompt" }, "Fale a frase"), h("div", { class: "ctx" }, "💭 ", it.s.ctx), box.el,
          h("button", { class: "link small", type: "button", style: "align-self:center", onclick: () => { box.stop(); api.skip(); } }, "Agora não posso falar")),
        check() { return { ok: true }; }
      };
    },
    dictate(it, api) {
      const input = h("input", { class: "type-in", id: "dictate-in", type: "text", autocomplete: "off", autocapitalize: "off", spellcheck: "false", placeholder: "Escreva aqui…" });
      input.oninput = () => api.setReady(input.value.trim().length > 0);
      PT.speakSoon(it.text);
      setTimeout(() => input.focus({ preventScroll: true }), 250);
      return {
        el: h("div", { class: "stack" }, h("div", { class: "prompt" }, "Escreva o que você ouviu"),
          h("div", { class: "row", style: "justify-content:center;gap:16px" }, PT.speakBtn(it.text, { lg: true }), PT.speakBtn(it.text, { slow: true })), input, PT.accentRow(input)),
        check() {
          input.disabled = true;
          const r = PT.dictCheck(input.value, it.text);
          const note = r === "accent" ? "Quase perfeito! Confira os acentos e os hifens: " + it.text
            : r === "typo" ? "Quase! Tem uma letra errada. O certo é: " + it.text : null;
          return { ok: r !== "wrong", correct: it.text, say: it.text, note, given: input.value.trim(), q: "Ditado: escrever a frase que ouviu." };
        }
      };
    },
    match(it, api) {
      const left = shuffle(it.items), right = shuffle(it.items);
      let selL = null, selR = null, done = 0, mistakes = 0;
      const lb = left.map((v) => h("button", { class: "opt", type: "button" }, v.w));
      const rb = right.map((v) => h("button", { class: "opt emoji", type: "button", style: "font-size:1.9rem" }, v.e));
      const tryPair = () => {
        if (selL == null || selR == null) return;
        const a = left[selL], b = right[selR], A = lb[selL], B = rb[selR];
        if (a === b) {
          A.classList.remove("sel"); B.classList.remove("sel"); A.classList.add("right", "done"); B.classList.add("right", "done");
          PT.speak(a.w); done++;
          if (done === it.items.length) setTimeout(() => api.autoDone(mistakes <= 1), 350);
        } else {
          mistakes++;
          A.classList.add("wrong"); B.classList.add("wrong");
          setTimeout(() => { A.classList.remove("wrong", "sel"); B.classList.remove("wrong", "sel"); }, 450);
        }
        selL = selR = null;
      };
      lb.forEach((b, i) => (b.onclick = () => { lb.forEach((x) => x.classList.remove("sel")); b.classList.add("sel"); selL = i; tryPair(); }));
      rb.forEach((b, i) => (b.onclick = () => { rb.forEach((x) => x.classList.remove("sel")); b.classList.add("sel"); selR = i; tryPair(); }));
      return {
        el: h("div", { class: "stack" }, h("div", { class: "prompt" }, "Junte os pares"),
          h("div", { class: "match" }, h("div", { class: "opts" }, lb), h("div", { class: "opts" }, rb))),
        check() { return { ok: mistakes <= 1 }; }
      };
    }
  };

  // Primeiro vem o reconhecimento (escolher), uma vez por palavra. Depois, misturado com as frases, a produção:
  // escrever a palavra sem opções. Numa lição já feita ("praticar de novo"), tem menos escolher e mais escrever.
  function buildExercises(L, practice) {
    const V = L.v.map(([w, e, d, x, pt]) => ({ w, e, d, x, pt }));
    const audio = PT.tts.ok;
    const kinds = shuffle(["pick-word", "pick-word", "pick-word", "pick-def", "pick-def", "pick-def", audio ? "listen" : "pick-word", audio ? "listen" : "pick-def"]);
    let first = shuffle(V.map((v, i) => ({ type: kinds[i] === "listen" && PT.isAbbrev(v.w) ? "pick-word" : kinds[i], v, V })));
    if (practice) first = first.slice(0, 5);
    const rest = [];
    const typable = shuffle(V.filter((v) => !PT.isAbbrev(v.w) && v.w.length <= 24));
    const inCtx = typable.filter(findWord).slice(0, practice ? 2 : 1);
    inCtx.forEach((v) => rest.push({ type: "type-fill", v, f: findWord(v) }));
    typable.filter((v) => !inCtx.includes(v)).slice(0, practice ? 4 : 2).forEach((v) => rest.push({ type: "type-word", v }));
    // Revisão: três palavras de lições que você já fez voltam no meio desta, de preferência as mais fracas nos cartões.
    const old = PT.allLessons().filter((l) => l.id !== L.id && (PT.S.lessons[l.id] || {}).done)
      .flatMap((l) => l.v.map((v) => ({ w: v[0], Lr: l })))
      .filter((o) => !PT.isAbbrev(o.w) && !V.some((v) => v.w === o.w));
    const weakest = shuffle(old).sort((a, b) => PT.srs.strength(`${a.Lr.id}:${a.w}`) - PT.srs.strength(`${b.Lr.id}:${b.w}`)).slice(0, 12);
    shuffle(weakest).slice(0, 3).forEach((o, i) => {
      const Vr = o.Lr.v.map(([w, e, d, x, pt]) => ({ w, e, d, x, pt })), v = Vr.find((x) => x.w === o.w);
      const type = ["pick-def", v.w.length <= 24 ? "type-word" : "pick-word", audio ? "listen" : "pick-word"][i];
      rest.push({ type, v, V: Vr, review: true, Lr: o.Lr });
    });
    if (new Set(V.map((v) => v.e)).size === V.length) rest.push({ type: "match", items: shuffle(V).slice(0, 4) });
    shuffle(L.s).forEach((x, i) => rest.push({ type: i % 2 ? "order" : "fill", s: { s: x[0], blank: x[1], dis: x[2], ctx: x[3] }, L }));
    if (audio) {
      const pool = V.filter((v) => !PT.isAbbrev(v.x) && v.x.split(" ").length <= 7);
      if (pool.length) { const dv = pick(pool); rest.push({ type: "dictate", text: dv.x, v: dv }); }
    }
    if (PT.canListen()) shuffle(L.s.filter((x) => PT.speakable(x[0]))).slice(0, practice ? 2 : 1).forEach((x) => rest.push({ type: "speak", s: { s: x[0], ctx: x[3] } }));
    return [...first, ...shuffle(rest)];
  }

  /* ---------- meus erros ----------
     O que você erra nas lições (e na prática da gramática) fica guardado em PT.S.mistakes:
     "w:<lição>:<palavra>", "s:<lição>:<nº da frase>", "g:<tema>:<nº da pergunta>",
     "p:<palavra>|<palavra>" (par que você confundiu de ouvido) ou "z:<lição de som>:<palavra>" (que som tem?)
     → { t: quando, ok: 1 se já resolveu }.
     Um erro sai da lista quando você acerta na sessão "Meus erros" (um par, só com dois acertos: um pode ser sorte). */
  const M = () => (PT.S.mistakes = PT.S.mistakes || {});
  PT.mistakes = {
    add(key) { M()[key] = { t: Date.now() }; PT.save(); },
    resolve(key) { M()[key] = { t: Date.now(), ok: 1 }; PT.save(); },
    drop(key) { delete M()[key]; },
    // os de ouvido só contam se este aparelho tem voz
    pending() { return Object.entries(M()).filter(([k, m]) => !m.ok && (PT.tts.ok || !/^[pz]:/.test(k))).sort((a, b) => a[1].t - b[1].t).map(([k]) => k); },
    // os resolvidos ficam um tempo (para outro aparelho saber) e depois somem
    prune() { const old = Date.now() - 30 * 864e5; for (const [k, m] of Object.entries(M())) if (m.ok && m.t < old) delete M()[k]; }
  };
  function noteMistake(it, L) {
    if (it.s) PT.mistakes.add(`s:${L.id}:${L.s.findIndex((x) => x[0] === it.s.s)}`);
    else if (it.v) PT.mistakes.add(`w:${L.id}:${it.v.w}`);
  }
  // Transforma os erros guardados em exercícios. Palavras voltam como "escreva a palavra"; frases, como completar ou montar.
  function mistakeItems(max = 12) {
    const lessons = PT.allLessons(), out = [], again = [];
    for (const key of PT.mistakes.pending()) {
      if (out.length + again.length >= max) break;
      const [kind, id, ...r] = key.split(":"), rest = r.join(":");
      if (kind === "p") {
        const p = PT.pairOf(key);
        if (!p) { PT.mistakes.drop(key); continue; }
        // duas vezes na mesma sessão, a segunda no fim
        [out, again].forEach((list) => list.push({ type: "pair", p, target: Math.random() < 0.5 ? 0 : 1, key }));
        continue;
      }
      if (kind === "z") {
        const q = PT.soundQuestion(id, rest);
        if (q) out.push({ type: "sound", q, key }); else PT.mistakes.drop(key);
        continue;
      }
      if (kind === "g") {
        const q = PT.gramQuestion ? PT.gramQuestion(id, Number(rest)) : null;
        if (q) out.push({ type: "gram", q, key }); else PT.mistakes.drop(key);
        continue;
      }
      const L = lessons.find((l) => l.id === id);
      const V = L ? L.v.map(([w, e, d, x, pt]) => ({ w, e, d, x, pt })) : [];
      if (kind === "w") {
        const v = V.find((x) => x.w === rest);
        if (!v) { PT.mistakes.drop(key); continue; }
        out.push({ type: !PT.isAbbrev(v.w) && v.w.length <= 24 ? "type-word" : "pick-word", v, V, key, from: L.t });
      } else {
        const x = L && L.s[Number(rest)];
        if (!x) { PT.mistakes.drop(key); continue; }
        out.push({ type: Number(rest) % 2 ? "order" : "fill", s: { s: x[0], blank: x[1], dis: x[2], ctx: x[3] }, L, key, from: L.t });
      }
    }
    return [...out, ...again];
  }
  PT.startMistakes = function () {
    PT.mistakes.prune();
    let tries = {}, solved = new Set(); // por chave: os acertos de cada tentativa, e o que já saiu da lista
    PT.runSession({
      title: "Meus erros", back: PT.from("praticar"), doneTitle: "Erros praticados!",
      make: () => { tries = {}; solved = new Set(); return mistakeItems(); },
      render(it, body, done, st, items) {
        const finish = (ok, lines) => {
          const t = (tries[it.key] = [...(tries[it.key] || []), ok]), need = items.filter((x) => x.key === it.key).length;
          if (!ok) PT.mistakes.add(it.key); // errou de novo: volta para o fim da fila
          else if (t.length >= need && t.every(Boolean)) { PT.mistakes.resolve(it.key); solved.add(it.key); }
          if (it.type === "pair" || it.type === "sound") {
            if (ok) PT.S.stats.listenOk++;
            lines.append(h("p", { class: "small" }, solved.has(it.key) ? "Resolvido: saiu da sua lista." : ok && t.every(Boolean) ? "Boa! Este par volta mais uma vez nesta sessão." : "Continua na lista para a próxima vez."));
          }
          PT.S.stats.answers++; if (ok) PT.S.stats.correct++;
          PT.gain(ok ? 3 : 0);
          return PT.feedbackBar(ok, lines, () => done({ ok, xp: ok ? 3 : 0 }), st);
        };
        if (it.type === "gram") return PT.gramAsk(it.q, body, st, finish);
        if (it.type === "pair") return PT.pairAsk(it, body, st, finish);
        if (it.type === "sound") return PT.soundAsk(it.q, body, st, finish);
        let ready = false, checked = false;
        const checkBtn = h("button", { class: "btn block", disabled: true }, "Verificar");
        const foot = h("div", { class: "feedback" }, checkBtn);
        const api = { setReady(v) { ready = v; checkBtn.disabled = !v; }, autoDone() {} };
        const ex = RENDER[it.type](it, api);
        const doCheck = () => {
          if (!ready || checked) return;
          checked = true;
          const r = ex.check();
          foot.replaceWith(finish(r.ok, h("div", { class: "stack", style: "gap:8px" }, h("div", { class: "row", style: "flex-wrap:nowrap" },
            h("div", { style: "flex:1" },
              r.note ? h("p", { class: "small" }, r.note) : null,
              !r.ok && r.correct ? h("p", {}, "Resposta certa: ", h("strong", {}, r.correct)) : null,
              r.ok ? h("p", { class: "small" }, "Resolvido: saiu da sua lista.") : h("p", { class: "small" }, "Continua na lista para a próxima vez.")),
            r.say && PT.tts.ok ? PT.speakBtn(r.say) : null), r.ok ? null : PT.whyBox(r))));
          if (!r.ok && r.say) PT.speak(r.say);
        };
        checkBtn.onclick = doCheck;
        st.onEnter = doCheck;
        st.onNum = (n) => { if (!checked && ex.choose) ex.choose(n); };
        body.append(h("div", { class: "small muted" }, `Da lição “${it.from}”`), ex.el, foot);
      },
      summary(st, items) {
        const left = PT.mistakes.pending().length;
        const all = new Set(items.map((x) => x.key)).size;
        return h("p", { class: "muted" }, `${solved.size} de ${all} ${all === 1 ? "resolvido" : "resolvidos"}. ` + (left ? `Ainda ${left === 1 ? "tem 1 erro" : `tem ${left} erros`} na lista.` : "A lista está vazia!"));
      }
    });
  };

  /* ---------- lição ---------- */
  // o.explain: mostra a explicação e as palavras de novo, mesmo numa lição já feita.
  // a posição da unidade no seu caminho, para saber em que lugar do Brasil ela fica
  const unitIndex = (u) => (u.track ? u.track.units : (PT.LEVELS.find((L) => L.units.some((x) => x.id === u.id)) || { units: [] }).units).findIndex((x) => x.id === u.id);
  PT.startLesson = function (id, o) {
    const L = PT.allLessons().find((l) => l.id === id);
    if (L) PT.focus((root) => runLesson(root, L, o || {}));
  };

  function runLesson(root, L, o) {
    const S = PT.S, prev = S.lessons[L.id] || {}, practice = !!prev.done;
    const st = { queue: buildExercises(L, practice), idx: 0, total: 0, first: 0, errors: 0, combo: 0, best: 0, xp: 0, retried: new Set() };
    const walk = PT.walkBar();
    const place = PT.placeOf(L.unit, unitIndex(L.unit));
    const combo = h("div", { class: "combo", "aria-live": "polite" });
    const closeBtn = h("button", { class: "icon-btn", "aria-label": "Sair da lição", html: ICON.close });
    const top = h("div", { class: "lesson-top" }, closeBtn, walk.el, combo);
    const body = h("div", { class: "stack" });
    root.append(h("div", { class: "stack", style: `--u:${L.unit.c}` }, top, body));
    let onEnter = null, onNum = null, inEx = false;

    closeBtn.onclick = () => {
      if (inEx && st.idx > 0) PT.confirm("Sair da lição?", "Você perde o progresso desta lição (o XP que já ganhou fica).", "Sair", () => PT.go("trilha", "licoes"));
      else PT.go("trilha", "licoes");
    };
    const onKey = (e) => {
      if (PT.keysOff(e)) return;
      const typing = e.target.matches && e.target.matches("input, textarea");
      if (e.key === "Enter" && onEnter) { e.preventDefault(); onEnter(); }
      else if (!typing && /^[1-4]$/.test(e.key) && onNum) onNum(Number(e.key));
    };
    document.addEventListener("keydown", onKey);
    PT.cleanup = () => document.removeEventListener("keydown", onKey);
    const setBar = walk.set;

    function explain() {
      setBar(0);
      const next = h("button", { class: "btn block" }, "Ver as palavras");
      next.onclick = words;
      onEnter = words;
      PT.put(body, 
        h("div", { class: "lesson-hero" },
          h("div", { class: "unit-pic" }, h("span", { html: PT.scene(place.id, "pic") }), PT.pin(place.name)),
          h("span", { class: "lesson-e", "aria-hidden": "true" }, L.e),
          h("div", { class: "lesson-t" }, h("div", { class: "label" }, `${unitLabel(L.unit)} · ${L.unit.t}`), h("h1", {}, L.t))),
        h("div", { class: "panel explain" }, L.ex.map((p) => h("p", { html: md(p) }))),
        L.pt && S.settings.ptNotes ? h("div", { class: "pt-note", html: "🇵🇹 " + md(L.pt) }) : null,
        PT.gramLinks(L.id, "📘 Quer saber mais? A gramática", ({ T, p }) => PT.gramSheet(T, p)),
        next,
        h("button", { class: "link", style: "align-self:center", onclick: startEx }, "Pular para os exercícios"));
    }
    function words() {
      let i = 0;
      const show = () => {
        const [w, e, d, x, pt] = L.v[i];
        setBar((i / L.v.length) * 0.08);
        const next = h("button", { class: "btn", style: "flex:1" }, i === L.v.length - 1 ? "Começar exercícios" : "Próxima");
        next.onclick = () => { if (i < L.v.length - 1) { i++; show(); } else startEx(); };
        onEnter = () => next.click();
        PT.put(body, 
          h("div", { class: "label", style: "text-align:center" }, `Palavra ${i + 1} de ${L.v.length}`),
          h("div", { class: "panel vocab-card" },
            h("div", { class: "big-emoji", "aria-hidden": "true" }, e),
            h("div", { class: "row", style: "justify-content:center" }, h("div", { class: "word-hero" }, w), PT.speakBtn(w)),
            h("p", { class: "def", html: md(d) }),
            h("div", { class: "exm" }, PT.speakBtn(x), h("span", {}, x)),
            pt && S.settings.ptNotes ? h("div", { class: "pt-note", html: "🇵🇹 " + md(pt) }) : null),
          h("div", { class: "row", style: "flex-wrap:nowrap" },
            i > 0 ? h("button", { class: "btn ghost", onclick: () => { i--; show(); } }, "Anterior") : null, next));
        if (!PT.isAbbrev(w)) PT.speak(w);
      };
      show();
    }
    function startEx() { inEx = true; show(); }

    function show() {
      if (st.idx >= st.queue.length) return finishLesson();
      const it = st.queue[st.idx];
      setBar(0.08 + (st.idx / st.queue.length) * 0.92);
      let ready = false, checked = false;
      const checkBtn = h("button", { class: "btn block", disabled: true }, "Verificar");
      const foot = h("div", { class: "feedback" }, checkBtn);
      const api = { setReady(v) { ready = v; checkBtn.disabled = !v; }, autoDone(ok) { if (!checked && st.queue[st.idx] === it && body.isConnected) result({ ok }); }, skip() { if (!checked) nextItem(); } };
      const ex = RENDER[it.type](it, api);
      PT.put(body, it.review ? h("div", { class: "review-tag" }, `🔁 Revisão · da lição “${it.Lr.t}”`) : null, ex.el, foot);
      if (it.type === "match" || it.type === "speak") checkBtn.hidden = true;
      const doCheck = () => { if (ready && !checked) result(ex.check()); };
      checkBtn.onclick = doCheck;
      onEnter = () => (checked ? nextItem() : doCheck());
      onNum = (n) => { if (!checked && ex.choose) ex.choose(n); };

      function result(r) {
        checked = true;
        const firstTime = !it.retry;
        let gain = 0;
        S.stats.answers++;
        if (firstTime) st.total++;
        if (r.ok) {
          if (firstTime) st.first++;
          st.combo++; st.best = Math.max(st.best, st.combo);
          S.stats.correct++;
          gain = 2 + (st.combo >= 5 ? 1 : 0);
          st.xp += gain;
          PT.gain(gain);
          if (st.combo === 10) PT.award("combo10");
        } else {
          st.combo = 0; st.errors++;
          if (!it.retry) { st.queue.push({ ...it, retry: true }); noteMistake(it, it.Lr || L); }
        }
        combo.textContent = st.combo >= 3 ? `🔥 ${st.combo}` : "";
        combo.classList.remove("up");
        if (st.combo >= 3) { void combo.offsetWidth; combo.classList.add("up"); }
        walk.react(r.ok);
        // cinco, dez, quinze… acertos seguidos ganham uma festinha
        const party = r.ok && st.combo >= 5 && st.combo % 5 === 0;
        if (party) PT.confetti(36);
        const cont = h("button", { class: "btn block " + (r.ok ? "good" : "bad"), onclick: nextItem }, "Continuar");
        foot.className = "feedback " + (r.ok ? "ok" : "no");
        PT.put(foot, PT.peek(r.ok, st.combo),
          h("div", { class: "row", style: "flex-wrap:nowrap" },
            h("div", { style: "flex:1" },
              h("div", { class: "verdict" }, party ? `${st.combo} seguidas!` : r.ok ? pick(PT.PRAISE) : pick(PT.OOPS), gain ? h("span", { class: "xp-pop" }, `+${gain} XP`) : null),
              r.note ? h("p", { class: "small" }, r.note) : null,
              !r.ok && r.correct ? h("p", {}, "Resposta certa: ", h("strong", {}, r.correct)) : null,
              r.ok && st.combo >= 3 && !party ? h("p", { class: "small" }, `${st.combo} seguidas!`) : null),
            r.say ? PT.speakBtn(r.say) : null),
          r.ok ? null : PT.whyBox(r),
          cont);
        cont.focus({ preventScroll: true });
        if (!r.ok && r.say) PT.speak(r.say);
      }
    }
    function nextItem() { st.idx++; show(); }

    function finishLesson() {
      inEx = false; onEnter = null; onNum = null;
      setBar(1);
      const acc = st.total ? st.first / st.total : 1;
      const stars = acc >= 0.95 ? 3 : acc >= 0.8 ? 2 : 1;
      const perfect = st.errors === 0;
      const was = S.lessons[L.id] || prev;
      S.lessons[L.id] = { stars: Math.max(was.stars || 0, stars), done: (was.done || 0) + 1 };
      S.stats.bestCombo = Math.max(S.stats.bestCombo, st.best);
      const added = PT.srs.addLesson(L);
      const bonus = (practice ? 8 : 15) + (perfect ? 10 : 0);
      st.xp += bonus;
      PT.gain(bonus, { l: 1 });
      if (perfect) PT.award("perfeito");
      PT.confetti(perfect ? 180 : 110);
      // Na primeira vez, a lição pode abrir temas (ou partes novas) na gramática.
      const gram = !practice && !L.unit.track && PT.gramNewFor ? PT.gramNewFor(L.id) : [];

      // A próxima lição continua no mesmo caminho: na trilha principal ou no caminho opcional.
      const pool = L.unit.track ? PT.trackLessons(L.unit.track) : PT.mainLessons(), nl = pool.find((l) => !(S.lessons[l.id] || {}).done);
      // Acabou de completar a unidade? O Caramelo anuncia a próxima parada.
      const unitDone = !practice && L.unit.lessons.every((l) => (S.lessons[l.id] || {}).done);
      const nextPlace = unitDone && nl && nl.unit.id !== L.unit.id ? PT.placeOf(nl.unit, unitIndex(nl.unit)) : null;
      PT.put(body, h("div", { class: "results" },
        PT.endHero(perfect ? 1 : acc >= 0.6 ? 0.8 : 0.4, { unit: L.unit, i: unitIndex(L.unit), say: nextPlace ? `Parada completa! Próxima: ${nextPlace.name}!` : null }),
        h("div", { class: "label" }, unitDone ? `${L.unit.t} · unidade completa` : practice ? "Prática completa" : "Lição completa"),
        h("h1", {}, perfect ? "Sem nenhum erro!" : stars === 3 ? "Excelente!" : stars === 2 ? "Muito bem!" : "Lição feita!"),
        PT.starsBig(stars),
        h("div", { class: "xp-big" }, PT.countUp(st.xp, "+", " XP")),
        PT.goalStrip(st.xp),
        h("div", { class: "stat-row" },
          h("div", { class: "stat" }, h("b", {}, `${Math.round(acc * 100)}%`), h("span", {}, "acertos de primeira")),
          h("div", { class: "stat" }, h("b", {}, st.best), h("span", {}, "melhor sequência")),
          h("div", { class: "stat" }, h("b", {}, added), h("span", {}, "cartões novos"))),
        practice ? null : PT.tileWon(L.id),
        added ? h("p", { class: "muted small" }, "As palavras desta lição já estão nos seus cartões de revisão.") : null,
        gram.length ? h("button", { class: "gunlock", type: "button", onclick: () => (gram.length === 1 ? PT.go("gram", gram[0].id) : PT.go("estudo")) },
          h("span", { class: "label" }, "📘 Novo na gramática"),
          h("b", {}, gram.map((T) => T.t).join(" · ")),
          h("small", {}, "A explicação completa desta lição, com tabelas e mais exemplos.")) : null,
        h("div", { class: "stack", style: "width:100%;gap:10px" },
          nl ? h("button", { class: "btn block", onclick: () => PT.startLesson(nl.id) }, `Próxima: ${nl.t}`) : null,
          h("button", { class: "btn ghost block", onclick: () => PT.go("trilha", "licoes") }, "Voltar à trilha"))));
    }

    practice && !o.explain ? startEx() : explain();
  }
})();
