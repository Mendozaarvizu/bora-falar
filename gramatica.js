/* Aba "Sons e gramática": o Laboratório de sons e a gramática, que cresce com a trilha principal */
(function () {
  const PT = window.PT;
  const { h, md, ICON } = PT;

  /* ---------- o que já foi liberado ---------- */
  const done = (id) => !!(PT.S.lessons[id] || {}).done;
  const lessonOf = (id) => PT.mainLessons().find((l) => l.id === id);
  const open = (T) => T.parts.filter((p) => done(p.from));
  const keyOf = (T, p) => `${T.id}:${T.parts.indexOf(p)}`;
  // Quais partes você já abriu é uma conveniência deste navegador (serve só para a etiqueta "Novo").
  const SEEN_KEY = "borafalar.gram.vistos";
  const readSeen = () => { try { return JSON.parse(localStorage.getItem(SEEN_KEY) || "{}"); } catch (e) { return {}; } };
  const markSeen = (keys) => { try { const m = readSeen(); keys.forEach((k) => (m[k] = 1)); localStorage.setItem(SEEN_KEY, JSON.stringify(m)); } catch (e) { /* sem armazenamento local */ } };
  const fresh = (T, seen) => open(T).filter((p) => !seen[keyOf(T, p)]);

  // As partes da gramática que explicam esta lição: [{ T, p }]. Os caminhos opcionais não têm.
  PT.gramPartsFor = (lessonId) => PT.GRAM.flatMap((T) => T.parts.filter((p) => p.from === lessonId).map((p) => ({ T, p })));
  PT.gramPartArg = (x) => keyOf(x.T, x.p);
  // Temas que ganham conteúdo com esta lição (para avisar no fim da lição).
  PT.gramNewFor = (lessonId) => PT.GRAM.filter((T) => T.parts.some((p) => p.from === lessonId));
  PT.gramCount = () => ({ open: PT.GRAM.filter((T) => open(T).length).length, total: PT.GRAM.length });

  /* ---------- prática ---------- */
  // Uma pergunta pronta para mostrar. idx é a posição em PT.GRAM_QUIZ[tema] (serve de chave em "Meus erros").
  PT.gramQuestion = function (topicId, idx) {
    const T = PT.GRAM.find((x) => x.id === topicId), row = ((PT.GRAM_QUIZ || {})[topicId] || [])[idx];
    if (!T || !row) return null;
    const [part, text, answer, wrong] = row;
    return { T, idx, part: T.parts[part], text, answer, wrong, key: `g:${topicId}:${idx}` };
  };
  const questions = (T) => ((PT.GRAM_QUIZ || {})[T.id] || []).map((r, i) => PT.gramQuestion(T.id, i)).filter((q) => q.part && done(q.part.from));
  // Mostra uma pergunta de escolher. finish(ok, linhas) devolve a barra de resposta (com o botão Continuar).
  PT.gramAsk = function (q, body, st, finish) {
    const [pre, post] = q.text.split("___");
    const opts = PT.shuffle([q.answer, ...q.wrong]);
    const full = q.text.includes("→") ? q.answer : q.text.replace("___", q.answer).replace(/\s*\([^)]*\)/g, "").replace(/^—\s*/, "").trim();
    let answered = false;
    const btns = opts.map((o, i) => h("button", { class: "opt", type: "button" }, h("span", { class: "k" }, i + 1), o));
    const choose = (i) => {
      if (answered || !btns[i]) return;
      answered = true;
      const ok = opts[i] === q.answer;
      btns.forEach((b, j) => { b.disabled = true; if (opts[j] === q.answer) b.classList.add("right"); else if (j === i) b.classList.add("wrong"); });
      blank.textContent = q.answer; blank.classList.add("filled");
      body.append(finish(ok, h("div", { class: "stack", style: "gap:6px" },
        h("div", { class: "row", style: "flex-wrap:nowrap" }, PT.tts.ok ? PT.speakBtn(full) : null, h("p", {}, h("strong", {}, full))),
        ok ? h("p", { class: "small" }, `${q.T.t} · ${q.part.h}`)
          : h("button", { class: "link small", type: "button", style: "align-self:flex-start;text-align:left", onclick: () => PT.gramSheet(q.T, q.part) }, `📘 Ver a explicação: ${q.part.h}`),
        ok ? null : PT.whyBox({ q: `Completar: ${q.text}`, given: opts[i], correct: q.answer }))));
      if (!ok) PT.speak(full);
    };
    btns.forEach((b, i) => (b.onclick = () => choose(i)));
    st.onNum = (n) => choose(n - 1);
    const blank = h("span", { class: "blank" }, "   ");
    body.append(
      h("div", { class: "prompt" }, "Escolha a forma certa"),
      h("div", { class: "small muted" }, `${q.T.e} ${q.T.t}`),
      h("p", { style: "font-size:1.35rem;font-weight:700" }, pre, blank, post),
      h("div", { class: "opts" }, btns));
  };
  // Prática de um tema (id) ou de tudo o que já foi liberado (sem id).
  PT.startGramQuiz = function (topicId) {
    const T = topicId ? PT.GRAM.find((x) => x.id === topicId) : null;
    const pool = T ? questions(T) : PT.GRAM.flatMap(questions);
    PT.runSession({
      title: T ? `Gramática · ${T.t}` : "Gramática · um pouco de tudo",
      back: T ? "gram" : "estudo", backArg: T ? T.id : undefined, doneTitle: "Prática completa!",
      make: () => PT.shuffle(pool).slice(0, T ? 8 : 10),
      render(q, body, done, st) {
        PT.gramAsk(q, body, st, (ok, lines) => {
          if (!ok) PT.mistakes.add(q.key);
          PT.S.stats.answers++; if (ok) PT.S.stats.correct++;
          PT.gain(ok ? 3 : 0);
          return PT.feedbackBar(ok, lines, () => done({ ok, xp: ok ? 3 : 0 }), st);
        });
      },
      summary: (st, items) => h("p", { class: "muted" }, `${st.ok} de ${items.length} certas.` + (st.ok < items.length ? " As que você errou foram para “Meus erros”, na tela inicial." : ""))
    });
  };

  /* ---------- a aba ---------- */
  PT.views.estudo = function (root) {
    const seen = readSeen(), c = PT.gramCount();
    const partsOpen = PT.GRAM.reduce((n, T) => n + open(T).length, 0), partsAll = PT.GRAM.reduce((n, T) => n + T.parts.length, 0);
    const found = h("div", { class: "stack", style: "gap:8px", hidden: true });
    const input = h("input", { class: "search", type: "search", enterkeyhint: "search", autocomplete: "off", spellcheck: "false", "aria-label": "Procurar nos sons e na gramática", placeholder: "Procurar: fiz, por ou para, nh…", value: keepQ });
    const home = h("div", { class: "stack", style: "gap:26px" });
    const search = () => {
      const q = input.value.trim(), on = q.length > 1;
      found.hidden = !on; home.hidden = on;
      if (on) PT.put(found, ...results(q));
    };
    input.oninput = search;
    root.append(h("div", { class: "stack", style: "gap:20px" },
      h("div", {}, h("h1", {}, "Sons e gramática"), h("p", { class: "muted" }, "O que está por trás das lições: como o português soa e como ele funciona.")),
      input, found, home));
    keepQ = "";
    PT.put(home,

      h("section", { class: "stack", style: "gap:12px" },
        h("div", {}, h("h2", {}, "Laboratório de sons"), h("p", { class: "muted small" }, "A trilha de pronúncia e o guia de todos os sons, do Brasil e de Portugal.")),
        PT.soundCard(),
        h("div", { class: "grid2" },
          h("button", { class: "tile", onclick: () => PT.go("sons", "intro") }, h("span", { class: "e" }, "🔤"), h("b", {}, "Guia dos sons"), h("span", { class: "small muted" }, "O AFI, as vogais, as nasais e as consoantes")),
          h("button", { class: "tile", onclick: () => PT.go("sons", "brpt") }, h("span", { class: "e" }, "🌍"), h("b", {}, "Brasil × Portugal"), h("span", { class: "small muted" }, "As diferenças de pronúncia, lado a lado")))),

      h("section", { class: "stack", style: "gap:14px" },
        h("div", {},
          h("div", { class: "row", style: "flex-wrap:nowrap;align-items:baseline" }, h("h2", { style: "flex:1" }, "Gramática"), h("span", { class: "lv-count" }, `${c.open}/${c.total} temas`)),
          h("p", { class: "muted small" }, "Cada tema aparece quando você faz a lição da trilha principal que ensina aquilo, e ganha mais partes conforme você avança. Aqui a explicação é mais completa, com tabelas e mais exemplos."),
          h("span", { class: "bar", style: "margin-top:10px", role: "img", "aria-label": `${partsOpen} de ${partsAll} partes liberadas` }, h("i", { style: `width:${Math.round((partsOpen / partsAll) * 100)}%` }))),
        c.open === 0 ? h("div", { class: "lv-note" }, "Ainda não tem nada aqui. Faça a primeira lição da trilha e a gramática começa a aparecer.")
          : h("button", { class: "btn block", onclick: () => PT.startGramQuiz() }, "Praticar um pouco de tudo · 10 perguntas"),
        PT.GRAM_GROUPS.map(([gid, title]) => {
          const ts = PT.GRAM.filter((T) => T.g === gid);
          return h("div", { class: "stack", style: "gap:8px" },
            h("div", { class: "label" }, title),
            ts.map((T) => card(T, seen)));
        })),

      h("p", { class: "small muted", style: "text-align:center" }, "A gramática acompanha a trilha principal. Os caminhos opcionais não liberam temas."));
    search();
  };

  /* ---------- procurar ---------- */
  let keepQ = ""; // a busca volta quando você sai de um resultado pelo link "← Sons e gramática"
  const clean = (s) => PT.plain(s).replace(/\[\[(.+?)\]\]/g, "$1");
  const fold = (s) => PT.stripAcc(String(s).toLowerCase());
  const wordsOf = (s) => String(s).toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) || [];
  let INDEX = null;
  // Cada entrada tem um título e linhas de texto; as linhas com exemplos e tabelas também contam.
  function index() {
    if (INDEX) return INDEX;
    const out = [];
    const add = (o, title, lines) => out.push({ ...o, title: clean(title), lines: lines.filter(Boolean).map(clean) });
    PT.GRAM.forEach((T) => T.parts.forEach((p) => add({ kind: "gram", T, p }, `${T.t} · ${p.h}`,
      [...p.p, ...(p.table || []).slice(1).map((r) => r.filter(Boolean).join(" · ")), ...(p.ex || []), p.es, p.pt])));
    PT.SOUND_UNITS.forEach((u) => u.lessons.forEach((l) => add({ kind: "lesson", l, e: l.e, sub: `Trilha de sons · ${u.t}` }, l.t, l.ex)));
    PT.VOWELS.forEach((v) => add({ kind: "guide", e: "👄", arg: `vogais:${v.s}`, sub: "Guia dos sons · Vogais" }, `[${v.s}] ${v.n}`, [v.how, v.note, v.ex.map((x) => x[0]).join(" · ")]));
    PT.CONSONANTS.forEach((c) => add({ kind: "guide", e: "👅", arg: `consoantes:${c.s}`, sub: "Guia dos sons · Consoantes" }, `[${c.s}] ${c.n}`, [`Letras: ${c.l}`, c.how, c.br, c.pt, c.ex.join(" · ")]));
    add({ kind: "guide", e: "👃", arg: "nasais", sub: "Guia dos sons · Nasais" }, "Vogais e ditongos nasais", PT.NASALS.map((n) => `${n.n}: ${n.ex.join(", ")}. ${n.how}`));
    PT.BRPT.forEach(([t, w, , , ex]) => add({ kind: "guide", e: "🌍", arg: "brpt", sub: "Brasil × Portugal" }, `${t}: ${w}`, [ex]));
    const tok = (s) => wordsOf(s).map((w) => [w, fold(w)]);
    out.forEach((o) => { o.tt = tok(o.title); o.lt = o.lines.map(tok); });
    return (INDEX = out);
  }
  // Quanto a palavra procurada combina com este texto: igual, igual sem acento (vale menos se você digitou o acento),
  // ou só o começo (a partir de 3 letras).
  const hit = (toks, q, f) => { let best = 0; for (const [w, x] of toks) { const s = w === q ? 4 : x === f ? (q === f ? 3 : 1.5) : f.length >= 3 && x.startsWith(f) ? 1.5 : 0; if (s > best) best = s; } return best; };
  PT.gramSearch = function (query) {
    // Palavras pequenas ajudam na ordem dos resultados, mas não são obrigatórias quando há outras.
    const SMALL = new Set(["ou", "e", "x", "o", "a", "os", "as", "um", "uma", "de", "do", "da", "em", "no", "na", "com", "que"]);
    const qs = wordsOf(query), some = qs.some((w) => !SMALL.has(w));
    if (!qs.length) return [];
    const phrase = ` ${qs.map(fold).join(" ")} `, has = (toks) => qs.length > 1 && ` ${toks.map((x) => x[1]).join(" ")} `.includes(phrase); // as palavras juntas valem mais
    const Q = qs.map((w) => [w, fold(w)]), must = qs.map((w) => !some || !SMALL.has(w)), res = [];
    for (const o of index()) {
      const t = Q.map(([q, f]) => hit(o.tt, q, f)), sum = (x) => x.reduce((n, y) => n + y, 0);
      // todas as palavras procuradas têm que estar no título ou na mesma linha
      const ls = o.lt.map((toks) => { const l = Q.map(([q, f]) => hit(toks, q, f)); return l.every((x, i) => x || t[i] || !must[i]) ? sum(l) + (has(toks) ? 4 : 0) : 0; });
      const top = Math.max(0, ...ls);
      if (!top && !t.every((x, i) => x || !must[i])) continue;
      const many = Math.min(3, ls.filter((x) => x && x === top).length * 0.5); // o tema que fala mais disso vem primeiro
      res.push({ o, score: sum(t) * 3 + (has(o.tt) ? 8 : 0) + top + many, line: top ? o.lines[ls.indexOf(top)] : o.lines[0] || "" });
    }
    return res.sort((a, b) => b.score - a.score).slice(0, 20).map((r) => ({ ...r, Q }));
  };
  // A linha com as palavras procuradas marcadas, cortada em volta da primeira.
  function snippet(line, Q) {
    const re = /[\p{L}\p{M}\p{N}]+/gu, marks = [];
    let m;
    while ((m = re.exec(line))) if (Q.some(([q, f]) => hit([[m[0].toLowerCase(), fold(m[0])]], q, f))) marks.push([m.index, m.index + m[0].length]);
    let a = 0, b = line.length;
    if (line.length > 130) {
      const at = marks.length ? marks[0][0] : 0;
      a = at > 50 ? line.lastIndexOf(" ", at - 35) + 1 : 0;
      b = a + 130 < line.length ? line.lastIndexOf(" ", a + 130) : line.length;
    }
    const el = h("small", {}, a ? "… " : null);
    let i = a;
    marks.filter(([x, y]) => x >= a && y <= b).forEach(([x, y]) => { el.append(line.slice(i, x), h("mark", {}, line.slice(x, y))); i = y; });
    el.append(line.slice(i, b) + (b < line.length ? " …" : ""));
    return el;
  }
  function results(q) {
    const rs = PT.gramSearch(q);
    if (!rs.length) return [h("div", { class: "lv-note" }, `Não encontrei nada com “${q}”. Tente uma palavra só, em português.`)];
    return [h("div", { class: "label", role: "status" }, rs.length === 20 ? "Os 20 melhores resultados" : rs.length === 1 ? "1 resultado" : `${rs.length} resultados`),
      ...rs.map(({ o, line, Q }) => {
        const locked = o.kind === "gram" && !done(o.p.from), L = o.kind === "gram" ? lessonOf(o.p.from) : null;
        const go = () => {
          if (locked) return lockedSheet(o.T, L);
          if (o.kind === "lesson") return PT.soundSheet(o.l);
          keepQ = q;
          if (o.kind === "gram") PT.go("gram", keyOf(o.T, o.p)); else PT.go("sons", o.arg);
        };
        return h("button", { class: "gcard" + (locked ? " locked" : ""), type: "button", onclick: go },
          h("span", { class: "e", "aria-hidden": "true" }, locked ? "🔒" : o.kind === "gram" ? o.T.e : o.e),
          h("span", { class: "gtxt" },
            h("span", { class: "small muted" }, o.kind === "gram" ? `Gramática · ${o.T.t}` : o.sub),
            h("b", {}, o.kind === "gram" ? o.p.h : o.title),
            locked ? h("small", {}, L ? `Abre depois da lição “${L.t}” · ${L.unit.lvl}` : "Em breve") : snippet(line, Q)));
      })];
  }

  function card(T, seen) {
    const op = open(T), nw = fresh(T, seen).length;
    if (!op.length) {
      // a lição mais cedo da trilha entre as que abrem este tema
      const order = PT.mainLessons().map((l) => l.id);
      const L = lessonOf(T.parts.map((p) => p.from).sort((x, y) => order.indexOf(x) - order.indexOf(y))[0]);
      return h("button", { class: "gcard locked", type: "button", onclick: () => lockedSheet(T, L) },
        h("span", { class: "e", "aria-hidden": "true" }, "🔒"),
        h("span", { class: "gtxt" }, h("b", {}, T.t), h("small", {}, L ? `Depois da lição “${L.t}” · ${L.unit.lvl}` : "Em breve")));
    }
    return h("button", { class: "gcard", type: "button", onclick: () => PT.go("gram", T.id) },
      h("span", { class: "e", "aria-hidden": "true" }, T.e),
      h("span", { class: "gtxt" }, h("b", {}, T.t), h("small", {}, T.d)),
      h("span", { class: "gmeta" },
        nw ? h("span", { class: "gnew" }, nw === op.length ? "Novo" : `+${nw}`) : null,
        h("span", { class: "gcount num" }, `${op.length}/${T.parts.length}`)));
  }

  function lockedSheet(T, L) {
    const close = PT.modal(h("div", { class: "stack" },
      h("div", { class: "row" },
        h("span", { style: "font-size:2.2rem;line-height:1" }, T.e),
        h("div", { style: "flex:1" }, h("div", { class: "label" }, "Gramática · ainda fechado"), h("h2", {}, T.t)),
        h("button", { class: "icon-btn", "aria-label": "Fechar", html: ICON.close, onclick: () => close() })),
      h("p", { class: "muted" }, T.d),
      L ? h("p", {}, "Este tema abre quando você fizer a lição ", h("strong", {}, `“${L.t}”`), ` (${L.unit.lvl} · ${L.unit.t}).`) : null,
      L ? h("button", { class: "btn block", onclick: () => { close(); PT.startLesson(L.id); } }, "Fazer essa lição agora") : null));
  }

  /* ---------- um tema ---------- */
  const table = (rows) => h("div", { class: "gtable-wrap" }, h("table", { class: "gtable" },
    h("thead", {}, h("tr", {}, rows[0].map((c) => h("th", { scope: "col", html: md(c) })))),
    h("tbody", {}, rows.slice(1).map((r) => h("tr", {}, r.map((c, i) => h(i === 0 ? "th" : "td", i === 0 ? { scope: "row", html: md(c) } : { html: md(c) })))))));
  const example = (s) => h("div", { class: "gex" }, PT.tts.ok ? PT.speakBtn(s) : null, h("span", {}, s));

  const partBody = (p) => [
    h("div", { class: "explain" }, p.p.map((x) => h("p", { html: md(x) }))),
    p.table ? table(p.table) : null,
    p.ex && p.ex.length ? h("div", { class: "stack", style: "gap:6px" }, h("div", { class: "label" }, "Exemplos"), p.ex.map(example)) : null,
    p.es ? h("div", { class: "pt-note gnote", html: "🇪🇸 <strong>Para quem fala espanhol:</strong> " + md(p.es) }) : null,
    p.pt && PT.S.settings.ptNotes ? h("div", { class: "pt-note gnote", html: "🇵🇹 <strong>Em Portugal:</strong> " + md(p.pt) }) : null];

  // Uma parte da gramática por cima da tela atual, para consultar sem sair da lição ou da prática.
  PT.gramSheet = function (T, p) {
    const close = PT.modal(h("div", { class: "stack gpart" },
      h("div", { class: "row", style: "flex-wrap:nowrap" },
        h("div", { style: "flex:1;min-width:0" }, h("div", { class: "label" }, `${T.e} ${T.t}`), h("h2", {}, p.h)),
        h("button", { class: "icon-btn", "aria-label": "Fechar", html: ICON.close, onclick: () => close() })),
      partBody(p),
      h("button", { class: "btn block", onclick: () => close() }, "Voltar")), { onClose: () => PT.hush() });
  };
  // Botões para as partes da gramática de uma lição. onPick recebe { T, p }.
  PT.gramLinks = function (lessonId, title, onPick) {
    const xs = PT.gramPartsFor(lessonId);
    return xs.length ? h("div", { class: "stack", style: "gap:8px" }, h("div", { class: "label" }, title),
      h("div", { class: "glinks" }, xs.map((x) => h("button", { class: "glink", type: "button", onclick: () => onPick(x) }, h("span", { "aria-hidden": "true" }, x.T.e), h("span", {}, x.p.h))))) : null;
  };

  // arg: "tema" ou "tema:parte" (a posição da parte), para abrir já no lugar certo.
  PT.views.gram = function (root, arg) {
    const [id, at] = String(arg || "").split(":");
    const T = PT.GRAM.find((x) => x.id === id);
    if (!T || !open(T).length) return PT.go("estudo");
    const seen = readSeen(), op = open(T);
    const group = (PT.GRAM_GROUPS.find((g) => g[0] === T.g) || [])[1];
    const locked = T.parts.filter((p) => !done(p.from));
    root.append(h("div", { class: "stack", style: "gap:18px" },
      h("div", {},
        h("button", { class: "link small", style: "text-decoration:none", onclick: () => PT.go("estudo") }, "← Sons e gramática"),
        h("div", { class: "label", style: "margin-top:8px" }, `Gramática · ${group}`),
        h("div", { class: "row", style: "flex-wrap:nowrap;align-items:center" }, h("span", { style: "font-size:2.2rem;line-height:1", "aria-hidden": "true" }, T.e), h("h1", {}, T.t)),
        h("p", { class: "muted", style: "margin-top:6px" }, T.d),
        questions(T).length ? h("button", { class: "btn block", style: "margin-top:12px", onclick: () => PT.startGramQuiz(T.id) }, `Praticar · ${Math.min(8, questions(T).length)} perguntas`) : null),
      op.map((p) => {
        const L = lessonOf(p.from), isNew = !seen[keyOf(T, p)];
        return h("section", { class: "panel stack gpart", "data-part": T.parts.indexOf(p) },
          h("div", {},
            h("div", { class: "row", style: "flex-wrap:nowrap;align-items:center" }, h("h2", { style: "flex:1" }, p.h), isNew ? h("span", { class: "gnew" }, "Novo") : null),
            L ? h("div", { class: "small muted" }, `Da lição “${L.t}”`) : null),
          partBody(p));
      }),
      locked.length ? h("div", { class: "lv-note", style: "text-align:left" },
        h("div", { style: "font-weight:700;color:var(--ink-2);margin-bottom:6px" }, "🔒 Este tema ainda vai crescer:"),
        locked.map((p) => { const L = lessonOf(p.from); return h("div", {}, `${p.h}${L ? ` · depois da lição “${L.t}”` : ""}`); })) : null,
      questions(T).length ? h("button", { class: "btn block", onclick: () => PT.startGramQuiz(T.id) }, "Praticar este tema") : null,
      h("button", { class: "btn ghost block", onclick: () => PT.go("estudo") }, "Voltar para a gramática")));
    markSeen(op.map((p) => keyOf(T, p)));
    const target = at ? root.querySelector(`[data-part="${Number(at)}"]`) : null;
    if (target) setTimeout(() => { if (target.isConnected) { target.classList.add("found"); target.scrollIntoView({ block: "start" }); } }, 0);
  };
})();
