/* O mural de azulejos do perfil. Cada nível (e o Caminho B, e a Trilha de sons) é um painel com uma paisagem do Brasil,
   pintada de azul. Cada lição feita põe uma peça no lugar. Nada é guardado: o mural sai das lições que você já fez.
   PT.mural(id) → o painel com os botões. PT.tileWon(lição) → o cartão "Azulejo novo", no fim da lição. */
(function () {
  const PT = window.PT, COLS = 8;
  const PIC = { A1: "rio", A2: "salvador", B1: "sampa", B2: "minas", C1: "brasilia", C2: "sul", pathb: "amazonia", sons: "iguacu" };
  const isDone = (l) => !!(PT.S.lessons[l.id] || {}).done;
  const flat = (units) => units.flatMap((u) => u.lessons.map((l) => ({ id: l.id, t: l.t, e: l.e, u: u.t })));
  function sets() {
    const out = PT.LEVELS.filter((L) => L.units.length).map((L) => ({ id: L.id, t: L.id, name: `Mural do ${L.id}`, list: flat(L.units) }));
    PT.TRACKS.forEach((T) => out.push({ id: T.id, t: T.short, name: `Mural do ${T.short}`, list: flat(T.units) }));
    out.push({ id: "sons", t: "Sons", name: "Mural dos sons", list: flat(PT.SOUND_UNITS), sound: true });
    return out;
  }
  // Em que quadradinho fica cada lição: espalhado, mas sempre igual. O que sobra vira peça de enfeite, já no lugar.
  function plan(set) {
    const n = set.list.length, rows = Math.max(4, Math.ceil(n / COLS)), total = rows * COLS, last = total - COLS;
    const free = [0, COLS - 1, total - 1, last, last + 3, last + 4, last + 2, last + 5, 3, 4, 2, 5].slice(0, total - n), rest = [];
    for (let i = 0; i < total; i++) if (!free.includes(i)) rest.push(i);
    let s = 7;
    for (const c of set.id) s = (s * 33 + c.charCodeAt(0)) >>> 0;
    for (let i = rest.length - 1; i > 0; i--) { s = (s * 1103515245 + 12345) >>> 0; const j = Math.floor(s / 65536) % (i + 1); [rest[i], rest[j]] = [rest[j], rest[i]]; }
    const cells = new Array(total).fill(null);
    set.list.forEach((l, i) => { if (rest[i] != null) cells[rest[i]] = l; });
    let w = 384, hh = (w * rows) / COLS;
    if (hh > 232) { hh = 232; w = (hh * COLS) / rows; }
    return { cells, rows, box: [398 - w, 238 - hh, w, hh] };
  }
  const BIRDS = ([x, y, w]) => `<g fill="none" stroke="#1F4E96" stroke-width="2.600" stroke-linecap="round">${[[.285, 31, 1], [.4, 20, .8], [.535, 32, .8]].map(([k, dy, s]) => `<path transform="translate(${x + w * k} ${y + dy}) scale(${s})" d="M0 0q6-8 11 0q5-8 11 0"/>`).join("")}</g>`;
  const place = (set) => PIC[set.id] || "rio";
  // A pintura: a paisagem e o Caramelo, com o filtro que deixa tudo em tons de azul.
  function paint(set, box) {
    const dog = PT.caramelo("feliz").replace(/^<svg[^>]*>/, `<g class="dog" transform="translate(${box[0] + box[2] * 0.12} ${238 - 102}) scale(.88)">`).replace(/<\/svg>$/, "</g>");
    return `<svg viewBox="${box.map((x) => x.toFixed(2)).join(" ")}" preserveAspectRatio="none">${PT.sceneArt(place(set))}${BIRDS(box)}${dog}</svg>`;
  }
  const PAWTILE = '<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" fill="#F6FAFB"/><g fill="none" stroke="#2A62AE" stroke-width="2"><path d="M0 12A12 12 0 0 0 12 0M28 0a12 12 0 0 0 12 12M40 28a12 12 0 0 0-12 12M12 40A12 12 0 0 0 0 28"/></g><g fill="#FFC72E"><circle cx="0" cy="0" r="5"/><circle cx="40" cy="0" r="5"/><circle cx="0" cy="40" r="5"/><circle cx="40" cy="40" r="5"/></g><g fill="#2A62AE"><ellipse cx="20" cy="24" rx="6" ry="5"/><circle cx="12.500" cy="18.500" r="2.600"/><circle cx="17.200" cy="14" r="2.700"/><circle cx="22.800" cy="14" r="2.700"/><circle cx="27.500" cy="18.500" r="2.600"/></g></svg>';

  const count = (set) => set.list.filter(isDone).length;
  const starText = (n) => "★".repeat(n) + "☆".repeat(3 - n);
  PT.mural = function (first) {
    const { h } = PT, all = sets(), nl = PT.nextLesson();
    let cur = all.find((s) => s.id === first) || all.find((s) => s.list.some((l) => l.id === nl.id)) || all[0];
    const root = h("section", { class: "stack", id: "mural", style: "gap:10px" });
    const draw = () => {
      const { cells, rows, box } = plan(cur), n = count(cur), tot = cur.list.length;
      const note = h("div", { class: "mural-note", "aria-live": "polite" }, h("span", {}, n === tot ? "Mural completo! O Caramelo está muito orgulhoso." : n ? "Toque numa peça para ver a lição." : "Cada lição que você faz põe uma peça aqui."));
      const grid = h("div", { class: "tiles-grid", role: "img", "aria-label": `${cur.name}: ${n} de ${tot} peças no lugar` }, cells.map((l) => {
        const el = h("i", { class: !l ? "gift" : isDone(l) ? "on" : "off", html: l ? null : PAWTILE });
        if (l) el.onclick = () => {
          grid.querySelectorAll(".sel").forEach((x) => x.classList.remove("sel"));
          el.classList.add("sel");
          const ok = isDone(l), st = (PT.S.lessons[l.id] || {}).stars || 1;
          PT.put(note, h("span", {}, ok ? null : "Falta: ", h("b", {}, l.t), h("small", {}, ok ? `${l.u} · ${starText(st)}` : l.u)),
            ok ? h("button", { class: "btn ghost sm", type: "button", onclick: () => (cur.sound ? PT.startSound(l.id) : PT.startLesson(l.id)) }, "Praticar") : null);
        };
        return el;
      }));
      PT.put(root,
        h("div", { class: "row", style: "align-items:baseline" }, h("h2", { style: "margin-right:auto" }, "Seu mural"), h("span", { class: "lv-count" }, `${n}/${tot} azulejos`)),
        h("div", { class: "seg", role: "group", "aria-label": "Qual mural" }, all.map((s) => h("button", { type: "button", "aria-pressed": String(s === cur), onclick: () => { cur = s; draw(); } }, s.t))),
        h("div", { class: "mural", style: `--rows:${rows}` }, h("div", { class: "mural-in" }, h("div", { class: "mural-pic", "aria-hidden": "true", html: paint(cur, box) }), grid)),
        note);
    };
    draw();
    return root;
  };
  // No fim de uma lição nova: a peça que você acabou de ganhar.
  PT.tileWon = function (id) {
    const { h } = PT, set = sets().find((s) => s.list.some((l) => l.id === id));
    if (!set) return null;
    const { cells, rows, box } = plan(set), n = count(set), tot = set.list.length;
    return h("button", { class: "tile-won", type: "button", onclick: () => PT.go("perfil", set.id) },
      h("span", { class: "tile-pic", "aria-hidden": "true", style: `--rows:${rows}` }, h("span", { class: "mural-pic", html: paint(set, box) }),
        h("span", { class: "tiles-grid" }, cells.map((l) => h("i", { class: !l || isDone(l) ? "on" : "off" }, l && l.id === id ? h("i", { class: "drop" }) : null)))),
      h("span", { class: "tx" }, h("b", {}, n === tot ? `${set.name} completo! 🎉` : "Você ganhou um azulejo!"), h("small", {}, `${set.name} · ${n} de ${tot} peças`)),
      h("span", { class: "chev", "aria-hidden": "true", html: PT.ICON.chev }));
  };
})();
