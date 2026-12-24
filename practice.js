/* Cartões (revisão espaçada) e treino de escuta */
(function () {
  const PT = window.PT;
  const { h, md, plain, hideWord, shuffle, pick, norm, stripAcc, ICON } = PT;
  const DAY = 864e5, NEW_PER_DAY = 30, KNOWN_DAYS = 60;
  const sod = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };

  /* ---------- revisão espaçada ---------- */
  function wordMap() {
    const m = {};
    for (const L of PT.allLessons()) for (const [w, e, d, x, pt] of L.v) m[`${L.id}:${w}`] = { w, e, d, x, pt, group: L.t };
    for (const [k, c] of Object.entries(PT.S.custom)) m[k] = { ...c, group: "Das conversas" };
    return m;
  }
  function schedule(c, g) {
    const o = { ef: c.ef || 2.5, reps: c.reps || 0, lapses: c.lapses || 0, iv: c.iv || 0 };
    if (g === 1) {
      if (!c.n) o.lapses++;
      o.reps = 0; o.iv = 0; o.ef = Math.max(1.3, o.ef - 0.2); o.due = Date.now() + 60e3;
      return o;
    }
    if (g === 2) { o.iv = o.reps === 0 ? 1 : Math.max(1, Math.round(o.iv * 1.2)); o.ef = Math.max(1.3, o.ef - 0.15); }
    if (g === 3) o.iv = o.reps === 0 ? 1 : o.reps === 1 ? 3 : Math.max(o.iv + 1, Math.round(o.iv * o.ef));
    if (g === 4) { o.iv = o.reps === 0 ? 3 : o.reps === 1 ? 6 : Math.max(o.iv + 2, Math.round(o.iv * o.ef * 1.3)); o.ef = Math.min(3, o.ef + 0.15); }
    o.reps++;
    o.due = sod() + o.iv * DAY;
    return o;
  }
  const ivLabel = (o) => (o.iv === 0 ? "1 min" : o.iv < 30 ? `${o.iv} d` : `${Math.round(o.iv / 30)} m`);

  PT.srs = {
    wordMap,
    addLesson(L) {
      let n = 0;
      for (const dir of ["r", "p"]) for (const v of L.v) {
        const id = `${L.id}:${v[0]}|${dir}`;
        if (!PT.S.cards[id]) { PT.S.cards[id] = { n: 1 }; n++; }
      }
      return n;
    },
    addCustom(words) {
      let n = 0;
      for (const x of words) {
        if (!x || !x.w || !x.d) continue;
        const k = "c:" + String(x.w).toLowerCase().slice(0, 60);
        if (PT.S.custom[k]) continue;
        PT.S.custom[k] = { w: String(x.w).slice(0, 60), e: String(x.e || "💬").slice(0, 8), d: String(x.d).slice(0, 200), x: String(x.x || "").slice(0, 200) };
        for (const dir of ["r", "p"]) PT.S.cards[`${k}|${dir}`] = { n: 1 };
        n++;
      }
      PT.save();
      return n;
    },
    counts() {
      const now = Date.now(), cards = Object.entries(PT.S.cards);
      const introduced = PT.today().nw || 0;
      const due = cards.filter(([, c]) => !c.n && c.due <= now).length;
      const fresh = Math.min(cards.filter(([, c]) => c.n).length, Math.max(0, NEW_PER_DAY - introduced));
      const words = new Set(cards.filter(([, c]) => !c.n && c.reps > 0).map(([id]) => id.split("|")[0])).size;
      return { due, fresh, total: cards.length, words };
    },
    queue() {
      const now = Date.now(), cards = Object.entries(PT.S.cards);
      const due = cards.filter(([, c]) => !c.n && c.due <= now).sort((a, b) => a[1].due - b[1].due).map(([id]) => id);
      const nw = cards.filter(([, c]) => c.n).map(([id]) => id);
      const limit = Math.max(0, NEW_PER_DAY - (PT.today().nw || 0));
      const fresh = [...nw.filter((id) => id.endsWith("|r")), ...nw.filter((id) => id.endsWith("|p"))].slice(0, limit);
      return [...due, ...fresh].slice(0, 60);
    },
    strength(key) {
      const c = PT.S.cards[key + "|r"], d = PT.S.cards[key + "|p"];
      const iv = Math.min((c && c.iv) || 0, (d && d.iv) || 0), reps = ((c && c.reps) || 0) + ((d && d.reps) || 0);
      return iv >= 21 ? 3 : iv >= 4 ? 2 : reps > 0 ? 1 : 0;
    }
  };

  /* ---------- sessão genérica ---------- */
  function runSession(o) {
    PT.focus((root) => {
      const items = o.make();
      const st = { i: 0, ok: 0, xp: 0, onEnter: null, onNum: null, onSpace: null };
      const walk = PT.walkBar();
      st.walk = walk; st.run = 0;
      const counter = h("span", { class: "combo num", style: "color:var(--ink-3)" });
      const body = h("div", { class: "stack" });
      root.append(h("div", { class: "stack" },
        h("div", { class: "lesson-top" }, h("button", { class: "icon-btn", "aria-label": "Sair", html: ICON.close, onclick: () => PT.go(o.back, o.backArg) }), walk.el, counter),
        h("div", { class: "label" }, o.title), body));
      const onKey = (e) => {
        if (PT.keysOff(e)) return;
        const typing = e.target.matches && e.target.matches("input, textarea");
        if (e.key === "Enter" && st.onEnter) { e.preventDefault(); st.onEnter(); }
        else if (e.key === " " && !typing && st.onSpace) { e.preventDefault(); st.onSpace(); }
        else if (!typing && /^[1-5]$/.test(e.key) && st.onNum) st.onNum(Number(e.key));
      };
      document.addEventListener("keydown", onKey);
      PT.cleanup = () => document.removeEventListener("keydown", onKey);
      const next = () => {
        st.onEnter = st.onNum = st.onSpace = null;
        if (st.i >= items.length) return end();
        walk.set(st.i / items.length);
        counter.textContent = `${st.i + 1}/${items.length}`;
        PT.put(body);
        o.render(items[st.i], body, (r) => { if (r.ok) st.ok++; st.xp += r.xp || 0; st.i++; next(); }, st, items);
      };
      const end = () => {
        if (o.finish) o.finish(st, items);
        walk.set(1);
        counter.textContent = "";
        if (st.xp) PT.confetti(80);
        PT.put(body, h("div", { class: "results" },
          PT.endHero(st.ok / items.length, { unit: o.unit, i: o.unitIndex }),
          h("h1", {}, o.doneTitle || "Treino completo!"),
          h("div", { class: "xp-big" }, PT.countUp(st.xp, "+", " XP")),
          PT.goalStrip(st.xp),
          o.summary ? o.summary(st, items) : h("p", { class: "muted" }, `${st.ok} de ${items.length} certos.`),
          h("div", { class: "stack", style: "width:100%;gap:10px" },
            o.again === false ? null : h("button", { class: "btn block", onclick: () => runSession(o) }, "Mais uma rodada"),
            h("button", { class: "btn ghost block", onclick: () => PT.go(o.back, o.backArg) }, "Voltar"))));
      };
      if (!items.length) { body.append(h("p", { class: "muted" }, "Nada por aqui agora."), h("button", { class: "btn ghost", onclick: () => PT.go(o.back) }, "Voltar")); return; }
      next();
    });
  }

  PT.runSession = (o) => runSession(o);
  PT.feedbackBar = (...a) => feedbackBar(...a);
  function feedbackBar(ok, lines, onNext, st) {
    const cont = h("button", { class: "btn block " + (ok ? "good" : "bad"), onclick: onNext }, "Continuar");
    st.onEnter = onNext;
    if (st.walk) { st.walk.react(ok); st.run = ok ? st.run + 1 : 0; }
    setTimeout(() => cont.focus({ preventScroll: true }), 10);
    return h("div", { class: "feedback " + (ok ? "ok" : "no") }, PT.peek(ok, st.run),
      h("div", { class: "verdict" }, ok ? pick(PT.PRAISE) : pick(PT.OOPS)), lines, cont);
  }

  /* ---------- revisão de cartões ---------- */
  // A frase de exemplo com a palavra tirada, para o cartão "Qual é a palavra?" testar a palavra em contexto.
  function cloze(v) {
    if (!v.x) return null;
    const i = v.x.toLowerCase().indexOf(v.w.toLowerCase());
    if (i < 0) return null;
    const letter = /[\p{L}\p{N}]/u, a = v.x[i - 1], b = v.x[i + v.w.length];
    if ((a && letter.test(a)) || (b && letter.test(b))) return null;
    return { pre: v.x.slice(0, i), post: v.x.slice(i + v.w.length) };
  }
  // Uma rodada tem no máximo ROUND cartões; no fim, se ainda tiver cartões para hoje, a tela oferece mais uma.
  const ROUND = 20;
  PT.startReview = function () {
    runSession({
      title: "Revisão de cartões", back: PT.from("cartoes"), doneTitle: "Rodada feita!", again: false,
      make: () => PT.srs.queue().slice(0, ROUND),
      summary: (st) => {
        const left = PT.srs.queue().length;
        return h("div", { class: "stack", style: "width:100%;gap:14px;align-items:center" },
          h("p", { class: "muted" }, `${st.i} cartões revisados${st.known ? ` (${st.known} ${st.known === 1 ? "palavra que você já sabia" : "palavras que você já sabia"})` : ""}. As palavras voltam na hora certa, antes de você esquecer.`),
          left ? h("p", { class: "small muted" }, `Ainda ${left === 1 ? "tem 1 cartão" : `tem ${left} cartões`} para hoje. Pode parar aqui ou fazer mais uma rodada.`) : h("p", { class: "small muted" }, "Era tudo por hoje!"),
          left ? h("button", { class: "btn block", onclick: PT.startReview }, `Mais ${Math.min(ROUND, left)} cartões`) : null);
      },
      render(id, body, done, st, items) {
        const [key, dir] = id.split("|");
        const v = wordMap()[key];
        if (!v) { done({ ok: true }); return; }
        const card = h("div", { class: "panel flash" });
        // "Qual é a palavra?": a frase de exemplo com um espaço no lugar da palavra. Enquanto o cartão é novo,
        // a definição aparece junto; depois que você já sabe (intervalo de 4 dias ou mais), fica atrás de um toque.
        const pFront = () => {
          const cz = cloze(v), mature = ((PT.S.cards[id] || {}).iv || 0) >= 4;
          const def = h("p", { style: "font-size:1.1rem;max-width:34ch", html: md(hideWord(v.d, v.w)) });
          const showDef = h("button", { class: "link small", type: "button" }, "Mostrar a definição");
          showDef.onclick = () => showDef.replaceWith(def);
          return [h("div", { class: "label" }, cz ? "Qual é a palavra que falta?" : "Qual é a palavra?"), h("div", { class: "big-emoji" }, v.e),
            cz ? h("p", { class: "cloze" }, cz.pre, h("span", { class: "blank" }, "   "), cz.post) : null,
            cz && mature ? showDef : def];
        };
        const front = () => {
          PT.put(card, ...(dir === "r"
            ? [h("div", { class: "label" }, "O que quer dizer?"), h("div", { class: "row", style: "justify-content:center" }, h("div", { class: "word-hero" }, v.w), PT.speakBtn(v.w))]
            : pFront()));
          if (dir === "r" && !PT.isAbbrev(v.w)) PT.speakSoon(v.w, 200);
        };
        const reveal = h("button", { class: "btn block" }, "Mostrar resposta");
        const foot = h("div", { class: "feedback" }, reveal);
        const back = () => {
          card.classList.add("turn");
          PT.put(card, 
            h("div", { class: "big-emoji" }, v.e),
            h("div", { class: "row", style: "justify-content:center" }, h("div", { class: "word-hero" }, v.w), PT.speakBtn(v.w)),
            h("p", { style: "font-size:1.05rem;max-width:34ch", html: md(v.d) }),
            v.x ? h("div", { class: "vocab-card" }, h("div", { class: "exm" }, PT.speakBtn(v.x), h("span", {}, v.x))) : null,
            v.pt && PT.S.settings.ptNotes ? h("div", { class: "pt-note", html: "🇵🇹 " + md(v.pt) }) : null);
          if (dir === "p" && !PT.isAbbrev(v.w)) PT.speak(v.w);
          const c = PT.S.cards[id] || { n: 1 };
          const names = ["De novo", "Difícil", "Bom", "Fácil"], cls = ["bad", "ghost", "good", "gold"];
          const grade = (g) => {
            const wasNew = !!c.n;
            PT.S.cards[id] = schedule(c, g);
            if (wasNew) PT.today().nw = (PT.today().nw || 0) + 1;
            PT.S.stats.reviews++;
            PT.gain(2, { r: 1 });
            if (st.walk) st.walk.react(g > 1);
            if (g === 1) items.splice(Math.min(items.length, st.i + 4), 0, id);
            done({ ok: g > 1, xp: 2 });
          };
          // "Já sei": a palavra vira dominada nos dois sentidos e só volta daqui a KNOWN_DAYS dias.
          const known = () => {
            const isNew = (cid) => !!(PT.S.cards[cid] || {}).n;
            let freed = isNew(id) ? 1 : 0;
            for (let j = items.length - 1; j > st.i; j--) {
              if (items[j].split("|")[0] !== key) continue;
              if (isNew(items[j])) freed++;
              items.splice(j, 1);
            }
            for (const d of ["r", "p"]) {
              const cid = `${key}|${d}`;
              if (PT.S.cards[cid]) PT.S.cards[cid] = { ef: 2.5, reps: 3, lapses: 0, iv: KNOWN_DAYS, due: sod() + KNOWN_DAYS * DAY };
            }
            // As palavras novas que saíram da sessão dão lugar às próximas, para a cota do dia não diminuir.
            const inSession = new Set(items);
            const pool = Object.keys(PT.S.cards).filter((cid) => PT.S.cards[cid].n && !inSession.has(cid));
            items.push(...[...pool.filter((cid) => cid.endsWith("|r")), ...pool.filter((cid) => cid.endsWith("|p"))].slice(0, freed));
            st.known = (st.known || 0) + 1;
            // conta como uma revisão: dá XP e marca "Revisar os cartões" no plano do dia
            PT.S.stats.reviews++;
            PT.gain(2, { r: 1 });
            done({ ok: true, xp: 2 });
          };
          PT.put(foot, h("div", { class: "grades" }, [1, 2, 3, 4].map((g) =>
            h("button", { class: `btn ${cls[g - 1]}`, onclick: () => grade(g) }, names[g - 1], h("small", {}, ivLabel(schedule(c, g))))),
            h("button", { class: "btn known", title: "Você já conhece esta palavra: ela vira dominada e só volta para revisão daqui a 2 meses.", onclick: known }, "Já sei", h("small", {}, ivLabel({ iv: KNOWN_DAYS })))));
          st.onNum = (n) => (n === 5 ? known() : grade(n)); st.onSpace = null; st.onEnter = () => grade(3);
        };
        reveal.onclick = back;
        st.onSpace = back; st.onEnter = back;
        front();
        body.append(card, foot);
      }
    });
  };

  // Todas as suas palavras, por lição, num grupo fechado (continua aberto enquanto o app está aberto).
  let wordsOpen = false;
  function wordsBox(n, lists) {
    const det = h("details", { class: "fold" },
      h("summary", {}, h("h2", { style: "flex:1" }, "Suas palavras"), h("span", { class: "lv-count" }, n), h("span", { class: "chev", "aria-hidden": "true", html: ICON.chev })),
      h("div", { class: "stack", style: "gap:8px;padding-top:10px" },
        h("p", { class: "small muted dotkey" }, [["s1", "aprendendo"], ["s2", "firme"], ["s3", "dominada"]].map(([c, t]) => h("span", {}, h("i", { class: c }), t))),
        h("p", { class: "small muted" }, "Abra uma lição e toque numa palavra para ouvir."),
        lists));
    det.open = wordsOpen;
    det.firstChild.addEventListener("click", () => (wordsOpen = !det.open));
    return det;
  }
  PT.views.cartoes = function (root) {
    const c = PT.srs.counts(), m = wordMap(), n = c.due + c.fresh;
    const keys = [...new Set(Object.keys(PT.S.cards).map((id) => id.split("|")[0]))].filter((k) => m[k]);
    const groups = {};
    for (const k of keys) (groups[m[k].group] = groups[m[k].group] || []).push(k);
    const mastered = keys.filter((k) => PT.srs.strength(k) === 3).length;
    root.append(h("div", { class: "stack" },
      PT.tabHead("Cartões", "Cada palavra volta na hora certa, antes de você esquecer.", "cartao", c.total && !n ? "feliz" : "oi", PT.backLink("praticar", "Praticar")),
      c.total ? h("section", { class: "panel stack" },
        h("div", { class: "stat-row" },
          h("div", { class: "stat" }, h("b", {}, c.due), h("span", {}, "para revisar")),
          h("div", { class: "stat" }, h("b", {}, c.fresh), h("span", {}, "novos hoje")),
          h("div", { class: "stat" }, h("b", {}, mastered), h("span", {}, "dominadas"))),
        n ? h("button", { class: "btn block", onclick: PT.startReview }, n > 20 ? `Revisar agora · 20 de ${n}` : `Revisar agora · ${n}`)
          : h("p", { class: "muted", style: "text-align:center" }, "Tudo em dia! Volte amanhã ou faça uma lição nova."),
        // os atalhos são do teclado: num celular não aparecem
        n && matchMedia("(hover: hover)").matches ? h("p", { class: "small muted" }, "Atalhos: espaço mostra a resposta, 1–4 escolhe a nota e 5 é “Já sei”.") : null)
        : h("section", { class: "panel stack" },
          h("p", {}, "Você ainda não tem cartões. Cada lição completa adiciona as palavras dela aqui."),
          h("button", { class: "btn", onclick: () => PT.go("trilha", "licoes") }, "Ir para a trilha")),
      // As palavras de cada lição ficam escondidas até você abrir o grupo, para não entregar as respostas.
      keys.length ? wordsBox(keys.length, Object.entries(groups).map(([g, ks]) => h("details", { class: "wgroup" },
        h("summary", {},
          h("span", { class: "stack", style: "gap:0;flex:1;min-width:0" }, h("h3", {}, g), h("small", { class: "muted" }, `${ks.length} ${ks.length === 1 ? "palavra" : "palavras"}`)),
          h("span", { class: "dots", "aria-hidden": "true" }, ks.map((k) => h("i", { class: "s" + PT.srs.strength(k) }))),
          h("span", { class: "chev", "aria-hidden": "true", html: ICON.chev })),
        h("div", { class: "words" }, ks.map((k) => h("button", { class: "wchip s" + PT.srs.strength(k), type: "button", "data-say": m[k].w, title: plain(m[k].d) }, h("i"), h("span", {}, m[k].e), m[k].w)))))) : null
    ));
  };

  /* ---------- escuta ---------- */
  function sentencePool() {
    const all = PT.allLessons(), done = all.filter((l) => (PT.S.lessons[l.id] || {}).done);
    const src = done.length >= 2 ? done : all;
    const list = src.flatMap((l) => [...l.v.map((v) => v[3]), ...l.s.map((s) => s[0])]);
    return [...new Set(list)].filter((s) => !PT.isAbbrev(s) && s.split(" ").length <= 9);
  }

  // Os pares do treino: os clássicos (PT.PAIRS) mais todos os pares da Trilha de sons, sem repetir.
  function pairPool() {
    const seen = new Set(), out = [];
    const add = (a, b, hint) => { const k = [a, b].sort().join("|"); if (a !== b && !seen.has(k)) { seen.add(k); out.push([a, b, hint]); } };
    PT.PAIRS.forEach(([a, b, hint]) => add(a, b, hint));
    (PT.SOUND_UNITS || []).forEach((u) => u.lessons.forEach((l) => {
      if (l.pt || l.hide || !l.pairs) return;
      l.pairs.forEach(([a, b]) => { if (a.length <= 12 && b.length <= 12) add(a, b, l.t); });
    }));
    return out;
  }
  // As frases do "Repita comigo": as do app mais as frases das lições que você já fez.
  function phrasePool(n) {
    const mine = PT.allLessons().filter((l) => (PT.S.lessons[l.id] || {}).done)
      .flatMap((l) => l.s.map((x) => [x[0], x[3]])).filter(([t]) => t.split(" ").length <= 9 && !PT.isAbbrev(t));
    const own = shuffle(mine).slice(0, Math.min(mine.length, n - 3));
    return shuffle([...own, ...shuffle(PT.PHRASES).slice(0, n - own.length)]);
  }
  // Um par em "Meus erros": a ordem das duas palavras não importa.
  PT.pairKey = (a, b) => `p:${[a, b].sort().join("|")}`;
  // O par guardado numa chave, com a dica do que muda: [a, b, dica]
  PT.pairOf = function (key) {
    const [a, b] = key.slice(2).split("|");
    if (!a || !b) return null;
    const known = pairPool().find((p) => PT.pairKey(p[0], p[1]) === key);
    const L = known ? null : PT.SOUND_UNITS.flatMap((u) => u.lessons).find((l) => (l.pairs || []).some((p) => PT.pairKey(p[0], p[1]) === key));
    return known || [a, b, L ? L.t : ""];
  };
  // Mostra "Qual você ouviu?" para um par. finish(ok, linhas) devolve a barra de resposta.
  PT.pairAsk = function ({ p: [a, b, hint], target }, body, st, finish) {
    const word = [a, b][target], long = Math.max(a.length, b.length) > 10;
    let answered = false;
    const opts = [a, b].map((w) => h("button", { class: "opt", type: "button", style: `justify-content:center;text-align:center;font-size:${long ? 1.1 : 1.5}rem;font-weight:700;min-height:84px` }, w));
    const choose = (i) => {
      if (answered || !opts[i]) return;
      answered = true;
      const ok = i === target;
      opts.forEach((o, j) => { o.disabled = true; if (j === target) o.classList.add("right"); else if (j === i) o.classList.add("wrong"); });
      body.append(finish(ok, h("div", { class: "stack", style: "gap:8px" },
        hint ? h("p", {}, "A diferença: ", h("strong", {}, hint)) : null,
        h("div", { class: "row" }, [a, b].map((w) => h("button", { class: "say", type: "button", "data-say": w, html: ICON.speak + PT.esc(w) }))))));
    };
    opts.forEach((o, i) => (o.onclick = () => choose(i)));
    st.onNum = (n) => choose(n - 1);
    PT.speakSoon(word);
    body.append(h("div", { class: "prompt" }, "Qual você ouviu?"),
      h("div", { class: "row", style: "justify-content:center;gap:16px" }, PT.speakBtn(word, { lg: true }), PT.speakBtn(word, { slow: true })),
      h("div", { class: "grid2" }, opts));
  };
  PT.startPairs = function () {
    runSession({
      title: "Pares mínimos", back: PT.from("praticar"),
      make: () => shuffle(pairPool()).slice(0, 10).map((p) => ({ p, target: Math.random() < 0.5 ? 0 : 1 })),
      summary: (st, items) => h("p", { class: "muted" }, `${st.ok} de ${items.length} certos.` + (st.ok < items.length ? " Os pares que você errou foram para “Meus erros”, na aba Praticar." : "")),
      render(it, body, done, st) {
        PT.pairAsk(it, body, st, (ok, lines) => {
          if (ok) PT.S.stats.listenOk++; else PT.mistakes.add(PT.pairKey(it.p[0], it.p[1]));
          PT.gain(ok ? 3 : 0, { o: 1 });
          return feedbackBar(ok, lines, () => done({ ok, xp: ok ? 3 : 0 }), st);
        });
      }
    });
  };

  PT.startDictation = function () {
    runSession({
      title: "Ditado", back: PT.from("praticar"),
      make: () => shuffle(sentencePool()).slice(0, 8),
      render(text, body, done, st) {
        const input = h("input", { class: "type-in", id: "dict-in", type: "text", autocomplete: "off", autocapitalize: "off", spellcheck: "false", placeholder: "Escreva a frase…" });
        const check = h("button", { class: "btn block", disabled: true }, "Verificar");
        input.oninput = () => (check.disabled = !input.value.trim());
        const foot = h("div", { class: "feedback" }, check);
        const doCheck = () => {
          if (check.disabled) return;
          input.disabled = true;
          const a = norm(input.value), r = PT.dictCheck(input.value, text);
          const exact = r === "exact", close = r === "accent", typo = r === "typo";
          const ok = r !== "wrong", xp = exact ? 5 : ok ? 3 : 0;
          if (ok) { PT.S.stats.dictOk++; PT.S.stats.listenOk++; }
          PT.gain(xp, { o: 1 });
          const typed = new Set(a.split(" ").map(stripAcc));
          const marked = text.split(" ").map((w) => (typed.has(stripAcc(norm(w))) ? h("span", {}, w + " ") : h("strong", { style: "color:var(--bad)" }, w + " ")));
          foot.replaceWith(feedbackBar(ok, h("div", { class: "stack", style: "gap:6px" },
            close ? h("p", { class: "small" }, "Quase perfeito! Confira os acentos e os hifens.") : typo ? h("p", { class: "small" }, "Quase! Tem uma letra errada na palavra em vermelho.") : null,
            h("div", { class: "row", style: "flex-wrap:nowrap" }, PT.speakBtn(text), h("p", {}, ok && !typo ? text : marked))),
            () => done({ ok, xp }), st));
        };
        check.onclick = doCheck;
        st.onEnter = doCheck;
        PT.speakSoon(text);
        setTimeout(() => input.focus({ preventScroll: true }), 250);
        body.append(h("div", { class: "prompt" }, "Ouça e escreva"),
          h("div", { class: "row", style: "justify-content:center;gap:16px" }, PT.speakBtn(text, { lg: true }), PT.speakBtn(text, { slow: true })),
          input, PT.accentRow(input), foot);
      }
    });
  };

  PT.startRepeat = function () {
    runSession({
      title: "Repita comigo", back: PT.from("praticar"), doneTitle: "Boa conversa com o espelho!",
      make: () => phrasePool(8),
      summary: (st, items) => h("p", { class: "muted" }, `${items.length} frases praticadas em voz alta.`),
      render([text, ctx], body, done, st) {
        let graded = false;
        const grade = (xp, ok) => { if (graded) return; graded = true; if (box) box.stop(); PT.gain(xp, { o: 1 }); done({ ok, xp }); };
        const marks = h("div", { class: "grid2", style: "grid-template-columns:repeat(3,1fr)" },
          h("button", { class: "btn good", onclick: () => grade(3, true) }, "Consegui!"),
          h("button", { class: "btn ghost", onclick: () => grade(2, false) }, "Mais ou menos"),
          h("button", { class: "btn ghost", onclick: () => grade(1, false) }, "Difícil"));
        // Com o microfone, o app confere o que entendeu; sem ele (ou com números na frase), a nota é sua.
        const box = PT.canListen() && PT.speakable(text) ? PT.sayBox(text, () => {
          st.onNum = null;
          marks.replaceWith(feedbackBar(true, h("p", {}, "O app entendeu a sua fala."), () => grade(4, true), st));
        }) : null;
        st.onNum = (n) => n <= 3 && grade(4 - n, n === 1);
        PT.speakSoon(text);
        body.append(
          h("div", { class: "ctx" }, "💭 ", ctx),
          h("div", { class: "panel flash", style: "min-height:220px" },
            box ? box.el : [h("div", { class: "word-hero", style: "font-size:1.7rem" }, text),
              h("div", { class: "row", style: "justify-content:center;gap:16px" }, PT.speakBtn(text, { lg: true }), PT.speakBtn(text, { slow: true }))],
            h("p", { class: "muted small", style: "max-width:36ch" }, "Ouça, depois fale em voz alta. Tente copiar a melodia da frase, não só as palavras.")),
          marks);
      }
    });
  };

  /* ---------- a aba Praticar ---------- */
  PT.views.praticar = function (root) {
    const tts = PT.tts, c = PT.srs.counts(), n = c.due + c.fresh, off = !tts.ok, listen = PT.canListen();
    const wrong = PT.mistakes.pending().length, weak = PT.points.pending().length, gram = PT.gramCount().open;
    const warn = !tts.ok ? "Este navegador não tem voz. Tente abrir no Chrome, Safari ou Edge."
      : !tts.voice ? "Não encontrei uma voz em português neste aparelho. O áudio pode sair com sotaque estranho. Instale a voz 'Português (Brasil)' nas configurações do sistema."
        : null;
    const group = (title, rows) => h("section", { class: "stack", style: "gap:8px" }, h("h2", {}, title), h("div", { class: "lrows" }, rows.map(PT.rowBtn)));
    root.append(h("div", { class: "stack", style: "gap:24px" },
      PT.tabHead("Praticar", "Um pouco por dia já faz diferença.", "fones"),
      group("Lembrar", [
        { e: "🃏", t: "Cartões", sub: n ? `${n} para hoje` : c.total ? "Tudo em dia" : "As palavras das suas lições", go: () => PT.go("cartoes") },
        { e: "🎯", t: "Meus erros", sub: wrong ? `${wrong} para praticar` : "Nenhum erro na lista agora", go: PT.startMistakes, off: !wrong },
        { e: "🧑‍🏫", t: "Seu tutor", sub: weak ? (weak === 1 ? "1 ponto fraco para treinar" : `${weak} pontos fracos para treinar`) : "Um treino feito para você", go: () => PT.go("tutor") },
        { e: "📘", t: "Gramática", sub: gram ? "10 perguntas, um pouco de tudo" : "Faça a primeira lição para começar", go: () => PT.startGramQuiz(), off: !gram }
      ]),
      warn ? h("div", { class: "notice" }, warn) : null,
      group("Ouvir", [
        { e: "📻", t: "História curta", sub: "Ouça sem ler e responda", go: PT.startStory, off },
        { e: "✍️", t: "Ditado", sub: "Ouça frases e escreva", go: PT.startDictation, off },
        { e: "👂", t: "Pares mínimos", sub: "avó ou avô? pão ou pau?", go: PT.startPairs, off }
      ]),
      group("Falar", [
        { e: "🗣️", t: "Repita comigo", sub: listen ? "Fale e veja o que o app entendeu" : "Fale em voz alta e dê a sua nota", go: PT.startRepeat, off },
        { e: "↔️", t: "Fale a diferença", sub: listen ? "Diga carro. O app ouviu carro ou caro?" : "Precisa do Chrome e do microfone", go: PT.startSayPairs, off: !listen }
      ]),
      h("p", { class: "small muted" }, "Todo áudio tem um botão de tartaruga para ouvir devagar.")
    ));
  };
})();
