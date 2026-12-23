/* Tutor: guarda os pontos fracos do aluno, cria treinos com a IA em cima deles e explica as respostas erradas.
   PT.S.points: { chave: { w: errado, r: certo, y: porquê, g: tema, es: 1 se veio do espanhol, n: vezes, ok: acertos seguidos, t: quando, done: 1 } } */
(function () {
  const PT = window.PT;
  const { h, md, ICON, shuffle, norm } = PT;
  const NEED = 2; // acertos seguidos no treino para um ponto sair da lista
  const MAX = 80;

  /* ---------- IA ---------- */
  let sampleP = null;
  PT.ai = () => sampleP || (sampleP = window.claude && typeof window.claude.use === "function" ? window.claude.use("sample").catch(() => null) : Promise.resolve(null));
  PT.aiReady = false;
  PT.ai().then((s) => { PT.aiReady = !!s; });
  const OFF = ["not_granted", "sampling_disabled", "not_declared", "capability_disabled", "capability_removed"];
  const errText = (e) => {
    const c = e && e.code;
    return OFF.includes(c) ? "A IA não está disponível aqui." : c === "rate_limited" ? "Muitos pedidos seguidos. Espere um pouquinho e tente de novo." : "Não deu certo agora. Tente de novo.";
  };
  const one = (x, max = 160) => String(x == null ? "" : x).replace(/\s+/g, " ").trim().slice(0, max);

  /* ---------- pontos fracos ---------- */
  const P = () => (PT.S.points = PT.S.points || {});
  const theme = (id) => PT.GRAM.find((T) => T.id === id);
  PT.themeList = () => PT.GRAM.map((T) => `${T.id} (${T.t})`).join(", ") + ", vocabulario (palavra errada ou falso amigo), outro";
  PT.points = {
    key: (w, r) => `${norm(w)}>${norm(r)}`.slice(0, 120),
    add(e, silent) {
      const w = one(e.w, 100), r = one(e.r, 100);
      if (!w || !r || norm(w) === norm(r) && w === r) return;
      const k = PT.points.key(w, r), old = P()[k];
      if (old && (silent || old.done === 2)) return;
      P()[k] = { w, r, y: one(e.y), g: theme(e.g) || e.g === "vocabulario" ? e.g : "outro", es: e.es ? 1 : 0, n: ((old && old.n) || 0) + 1, ok: 0, t: Date.now() };
      const ks = Object.keys(P());
      // cheio: saem primeiro os resolvidos, depois os mais antigos
      if (ks.length > MAX) ks.sort((a, b) => (P()[b].done || 0) - (P()[a].done || 0) || P()[a].t - P()[b].t).slice(0, ks.length - MAX).forEach((x) => delete P()[x]);
      // na importação, não mexe na data do progresso: ela decide qual aparelho está mais atualizado
      if (silent) PT.saveHere(); else PT.save();
    },
    pending: () => Object.entries(P()).filter(([, p]) => !p.done).sort((a, b) => (b[1].n - b[1].ok) - (a[1].n - a[1].ok) || b[1].t - a[1].t),
    solved: () => Object.values(P()).filter((p) => p.done === 1).length,
    result(k, ok) {
      const p = P()[k];
      if (!p || p.done) return false;
      const q = { ...p, t: Date.now(), ok: ok ? p.ok + 1 : 0, n: ok ? p.n : p.n + 1 };
      if (q.ok >= NEED) q.done = 1;
      P()[k] = q; PT.save();
      return !!q.done;
    },
    // done: 2 = a pessoa tirou da lista; fica guardado para não voltar de outro aparelho
    remove(k) { if (P()[k]) { P()[k] = { ...P()[k], done: 2, t: Date.now() }; PT.save(); } }
  };
  // As correções das conversas antigas, guardadas neste navegador, entram na lista uma única vez.
  function seed() {
    const FLAG = "borafalar.tutor.inicio";
    try {
      if (localStorage.getItem(FLAG)) return;
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k || !k.startsWith("borafalar.chat.")) continue;
        const c = JSON.parse(localStorage.getItem(k) || "null");
        for (const m of (c && c.msgs) || []) for (const l of String(m.fix || "").split("\n")) {
          const x = l.replace(/\*\*/g, "").match(/❌\s*(.+?)\s*(?:→|->)\s*✅\s*(.+?)(?:\s+[—–-]\s+(.+))?$/);
          if (x) PT.points.add({ w: x[1].replace(/^["“]|["”]$/g, ""), r: x[2].replace(/^["“]|["”]$/g, ""), y: x[3], es: /portunhol/i.test(l), g: "outro" }, true);
        }
      }
      localStorage.setItem(FLAG, "1");
    } catch (e) { /* sem armazenamento local */ }
  }

  // Em que trabalhar: os pontos das conversas e alguns erros das lições e da gramática.
  function focus(max = 7) {
    const pts = PT.points.pending().slice(0, max - 2).map(([key, p]) => ({ key, text: `disse "${p.w}"; o certo é "${p.r}"${p.y ? ` (${p.y})` : ""}${theme(p.g) ? ` [tema: ${theme(p.g).t}]` : ""}` }));
    const map = PT.srs.wordMap(), ls = PT.allLessons(), out = [];
    for (const k of PT.mistakes.pending().reverse()) {
      if (pts.length + out.length >= max) break;
      const [kind, id, ...r] = k.split(":"), rest = r.join(":");
      if (kind === "w" && map[`${id}:${rest}`]) out.push({ text: `não lembrou a palavra "${rest}" (${map[`${id}:${rest}`].d})` });
      else if (kind === "s") { const L = ls.find((l) => l.id === id), x = L && L.s[Number(rest)]; if (x) out.push({ text: `errou a frase "${x[0]}" (a parte "${x[1]}")` }); }
      else if (kind === "g") { const q = PT.gramQuestion(id, Number(rest)); if (q) out.push({ text: `errou "${q.text}"; o certo é "${q.answer}" [tema: ${q.T.t}]` }); }
    }
    return [...pts, ...out];
  }
  // Para os pedidos da conversa: os pontos fracos em poucas linhas (vazio se ainda não há nada).
  PT.learnerNotes = (n = 5) => focus(n + 2).slice(0, n).map((f) => "- " + f.text).join("\n");

  /* ---------- "Por quê?" ---------- */
  // r: { q: o exercício, given: a resposta do aluno, correct: a certa }
  PT.whyBox = function (r) {
    if (!PT.aiReady || !r || !r.given || !r.correct) return null;
    const box = h("div", { class: "why", "aria-live": "polite" });
    const btn = h("button", { class: "btn ghost sm", type: "button" }, "🤔 Por quê?");
    box.append(btn);
    btn.onclick = async () => {
      const ctl = new AbortController(), out = h("div", { class: "why-text" }, h("span", { class: "thinking", "aria-label": "Pensando" }, h("i"), h("i"), h("i")));
      PT.put(box, out);
      const paint = (t) => PT.put(out, ...String(t).split("\n").filter((l) => l.trim()).map((l) => h("p", { html: md(l.trim()) })));
      try {
        const s = await PT.ai(), L = PT.currentLevel();
        if (!s) throw { code: "not_granted" };
        const { text } = await s(`Você é um professor de português do Brasil, paciente e direto. O aluno fala espanhol, está no nível ${L.id} do QECR e acabou de errar um exercício.

EXERCÍCIO: ${one(r.q, 400)}
RESPOSTA CERTA: ${one(r.correct, 300)}
RESPOSTA DO ALUNO: ${JSON.stringify(one(r.given, 300))}

Explique por que a resposta DELE não serve aqui, falando com ele (você).
- No máximo 3 frases curtas, em português ${L.id === "A1" ? "muito simples" : "simples"}. Não use inglês nem traduza frases inteiras.
- Fale do erro específico dele, não da regra em geral.
- Se o erro vem do espanhol, diga isso e mostre a diferença.
- Se a resposta dele também estiver certa, diga isso com clareza.
- Depois, numa linha nova, dê um exemplo novo começando com "Ex.:".
- Destaque só as palavras importantes com **negrito**. Sem títulos e sem listas.`, { modelTier: "default", signal: ctl.signal, onText: ({ text }) => { if (out.isConnected) paint(text); else ctl.abort(); } });
        paint(text);
      } catch (e) {
        if (!box.isConnected) return;
        btn.textContent = "Tentar de novo";
        PT.put(box, h("p", { class: "small" }, errText(e)), btn);
      }
    };
    return box;
  };

  /* ---------- o treino ---------- */
  const strs = (a) => (Array.isArray(a) ? a.map((x) => one(x, 80)).filter(Boolean) : []);
  // Só passam exercícios completos e sem duas opções iguais.
  function shape(x, n) {
    if (!x || typeof x !== "object") return null;
    const f = Number(x.foco), base = { foco: f >= 1 && f <= n ? f - 1 : -1, frase: one(x.frase, 220), certa: one(x.certa, 220), porque: one(x.porque, 220), ctx: one(x.contexto, 120) };
    if (!base.frase || !base.certa) return null;
    if (x.tipo === "escolher") {
      const err = strs(x.erradas).slice(0, 2), all = [base.certa, ...err];
      if (base.frase.split("___").length !== 2 || err.length !== 2 || new Set(all.map((o) => o.toLowerCase())).size !== 3) return null;
      return { ...base, tipo: "escolher", opts: shuffle(all) };
    }
    if (x.tipo === "corrigir") return /___/.test(base.frase) || base.frase === base.certa || norm(base.frase) === norm(base.certa) ? null : { ...base, tipo: "corrigir" };
    return null;
  }
  async function create(signal) {
    const s = await PT.ai();
    if (!s) throw { code: "not_granted" };
    const F = focus(), L = PT.currentLevel();
    const r = await s.json(`Você é professor particular de português do Brasil. O aluno fala espanhol e está no nível ${L.id} do QECR. Crie um treino curto só para os pontos fracos dele.

PONTOS FRACOS:
${F.map((f, i) => `${i + 1}. ${f.text}`).join("\n")}

Crie 9 exercícios: 6 do tipo "escolher" e 3 do tipo "corrigir". Use todos os pontos pelo menos uma vez; repita os primeiros, que são os mais importantes.
- Frases NOVAS, naturais, do dia a dia no Brasil, de até 12 palavras, no nível ${L.id}. Não copie as frases da lista.
- "escolher": a frase tem um único espaço ___. Dê a resposta certa e 2 erradas. Só UMA opção pode estar certa naquela frase: se outra também servir no português falado, troque. Uma das erradas deve ser o erro típico deste aluno ou de quem fala espanhol.
- "corrigir": a frase tem exatamente UM erro, parecido com o do aluno. "certa" é a frase inteira corrigida, mudando só o erro.
- "contexto": a situação, em até 8 palavras, sem dar a resposta.
- "porque": a explicação, em português simples, em até 18 palavras.
- O português falado do Brasil está certo: tá, pra, a gente, né, você com te.

Responda só com JSON:
{"exercicios": [{"foco": 1, "tipo": "escolher", "frase": "... ___ ...", "certa": "...", "erradas": ["...", "..."], "contexto": "...", "porque": "..."}, {"foco": 2, "tipo": "corrigir", "frase": "...", "certa": "...", "contexto": "...", "porque": "..."}]}`, { modelTier: "default", cache: false, signal });
    const items = ((r && Array.isArray(r.exercicios) && r.exercicios) || []).map((x) => shape(x, F.length)).filter(Boolean).slice(0, 10);
    if (items.length < 4) throw { code: "invalid_json" };
    // Outra leitura, sem ver as respostas: os exercícios em que ela não concorda ficam de fora.
    const v = await s.json(`Você revisa exercícios de português do Brasil para um aluno de nível ${L.id}. Seja rigoroso.
- Tipo A: diga o número da única opção que completa bem a frase. Se mais de uma servir no português falado do Brasil, ou nenhuma, responda 0.
- Tipo B: responda 1 se a frase original tem mesmo um erro e a correção está certa e natural; se não, responda 0.

${items.map((x, i) => (x.tipo === "escolher" ? `${i + 1}. [A] ${x.ctx ? `(${x.ctx}) ` : ""}${x.frase}\n   Opções: ${x.opts.map((o, j) => `${j + 1}) ${o}`).join("  ")}` : `${i + 1}. [B] Original: ${x.frase}\n   Correção: ${x.certa}`)).join("\n")}

Responda só com JSON, com ${items.length} números na ordem: {"respostas": [1, 0, 2]}`, { modelTier: "default", cache: false, signal });
    const a = v && Array.isArray(v.respostas) ? v.respostas.map(Number) : [];
    const good = items.filter((x, i) => (x.tipo === "escolher" ? x.opts[a[i] - 1] === x.certa : a[i] === 1)).slice(0, 8);
    if (good.length < 4) throw { code: "invalid_json" };
    good.forEach((x) => { x.key = x.foco >= 0 ? F[x.foco].key : null; });
    return good;
  }

  // Corrigir a frase: igual vale; só acento diferente vale, a não ser que o erro fosse o acento.
  function fixed(typed, x) {
    if (norm(typed) === norm(x.frase)) return "same";
    const r = PT.dictCheck(typed, x.certa), gap = PT.dictCheck(x.frase, x.certa);
    if (r === "exact") return "ok";
    if (r === "accent" && gap !== "accent") return "ok";
    if (r === "typo" && gap === "wrong") return "ok";
    return "other";
  }
  // Uma correção diferente da esperada também pode estar certa: a IA decide.
  async function judge(typed, x, signal) {
    const s = await PT.ai();
    const r = await s.json(`Um aluno de português do Brasil tinha que corrigir o erro desta frase.
FRASE COM ERRO: ${x.frase}
CORREÇÃO ESPERADA: ${x.certa}
O ALUNO ESCREVEU: ${JSON.stringify(one(typed, 240))}
A frase do aluno está correta em português do Brasil (vale o falado), sem o erro original e com o mesmo sentido? Responda só com JSON: {"certo": true ou false}`, { modelTier: "default", cache: false, signal });
    return !!(r && r.certo === true);
  }

  PT.startTutor = function () {
    let gone = false;
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 90000);
    PT.focus((root) => root.append(h("div", { class: "stack", style: "align-items:center;text-align:center;padding-top:60px;gap:18px" },
      h("div", { style: "font-size:3rem", "aria-hidden": "true" }, "🧑‍🏫"), h("h1", {}, "Preparando o seu treino…"),
      h("p", { class: "muted", style: "max-width:36ch" }, "O tutor escreve exercícios para os seus pontos fracos e confere cada um. Pode levar até um minuto."),
      h("span", { class: "thinking" }, h("i"), h("i"), h("i")),
      h("button", { class: "btn ghost", type: "button", onclick: () => PT.go("tutor") }, "Cancelar"))));
    PT.cleanup = () => { gone = true; clearTimeout(timer); ctl.abort(); };
    create(ctl.signal).then((items) => { clearTimeout(timer); if (!gone) run(items); }, (e) => {
      clearTimeout(timer);
      if (gone) return;
      PT.focus((root) => root.append(h("div", { class: "stack", style: "align-items:center;text-align:center;padding-top:60px;gap:18px" },
        h("h1", {}, "O treino não ficou pronto"), h("p", { class: "muted", style: "max-width:36ch" }, errText(e)),
        h("button", { class: "btn", type: "button", onclick: PT.startTutor }, "Tentar de novo"), h("button", { class: "btn ghost", type: "button", onclick: () => PT.go("tutor") }, "Voltar"))));
    });
  };

  function run(items) {
    const ctl = new AbortController();
    let solved = 0;
    PT.runSession({
      title: "Treino com o tutor", back: "tutor", doneTitle: "Treino feito!", again: false,
      make: () => items,
      render(x, body, done, st) {
        let answered = false;
        const end = (ok, given, note) => {
          answered = true; st.onNum = null;
          PT.S.stats.answers++; if (ok) PT.S.stats.correct++;
          PT.gain(ok ? 4 : 0);
          const out = x.key ? PT.points.result(x.key, ok) : false;
          if (out) solved++;
          const full = x.tipo === "escolher" ? x.frase.replace("___", x.certa) : x.certa;
          if (!ok) PT.speak(full);
          return PT.feedbackBar(ok, h("div", { class: "stack", style: "gap:8px" },
            note ? h("p", { class: "small" }, note) : null,
            h("div", { class: "row", style: "flex-wrap:nowrap" }, PT.tts.ok ? PT.speakBtn(full) : null, h("p", {}, h("strong", {}, full))),
            x.porque ? h("p", { class: "small" }, x.porque) : null,
            out ? h("p", { class: "small", style: "font-weight:700" }, "🎉 Ponto resolvido: saiu da sua lista.") : null,
            ok ? null : PT.whyBox({ q: x.tipo === "escolher" ? `Completar a frase: ${x.frase}` : `Corrigir o erro da frase: ${x.frase}`, given, correct: x.certa })),
            () => done({ ok, xp: ok ? 4 : 0 }), st);
        };
        const ctx = x.ctx ? h("div", { class: "ctx" }, "💭 ", x.ctx) : null;
        if (x.tipo === "escolher") {
          const [pre, post] = x.frase.split("___"), blank = h("span", { class: "blank" }, "   ");
          const btns = x.opts.map((o, i) => h("button", { class: "opt", type: "button" }, h("span", { class: "k" }, i + 1), o));
          const choose = (i) => {
            if (answered || !btns[i]) return;
            const ok = x.opts[i] === x.certa;
            btns.forEach((b, j) => { b.disabled = true; if (x.opts[j] === x.certa) b.classList.add("right"); else if (j === i) b.classList.add("wrong"); });
            blank.textContent = x.certa; blank.classList.add("filled");
            body.append(end(ok, x.opts[i]));
          };
          btns.forEach((b, i) => (b.onclick = () => choose(i)));
          st.onNum = (n) => choose(n - 1);
          body.append(h("div", { class: "prompt" }, "Escolha a forma certa"), ...[ctx].filter(Boolean), h("p", { style: "font-size:1.35rem;font-weight:700" }, pre, blank, post), h("div", { class: "opts" }, btns));
          return;
        }
        const input = h("input", { class: "type-in", type: "text", autocomplete: "off", autocapitalize: "off", autocorrect: "off", spellcheck: "false", "aria-label": "A frase corrigida", value: x.frase });
        const btn = h("button", { class: "btn block", type: "button" }, "Verificar"), foot = h("div", { class: "feedback" }, btn);
        let busy = false;
        const check = async () => {
          if (answered || busy || !input.value.trim()) return;
          const typed = input.value.trim(), r = fixed(typed, x);
          busy = true; input.disabled = true;
          let ok = r === "ok", note = ok && norm(typed) !== norm(x.certa) ? "Quase igual! Confira a escrita." : null;
          if (r === "other") {
            btn.disabled = true; btn.textContent = "Conferindo…";
            try { if (await judge(typed, x, ctl.signal)) { ok = true; note = "A sua também está certa! O tutor esperava esta:"; } } catch (e) { /* sem a IA, vale a esperada */ }
            if (!foot.isConnected) return;
          }
          foot.replaceWith(end(ok, typed, note));
        };
        btn.onclick = check; st.onEnter = check;
        body.append(h("div", { class: "prompt" }, "Tem um erro nesta frase. Corrija."), ...[ctx].filter(Boolean), h("p", { style: "font-size:1.35rem;font-weight:700" }, x.frase), input, PT.accentRow(input), foot);
        setTimeout(() => input.focus({ preventScroll: true }), 250);
      },
      summary: (st, its) => h("div", { class: "stack", style: "width:100%;gap:14px;align-items:center" },
        h("p", { class: "muted" }, `${st.ok} de ${its.length} certos.${solved ? ` ${solved === 1 ? "1 ponto resolvido" : `${solved} pontos resolvidos`}!` : ""}`),
        focus().length >= 2 ? h("button", { class: "btn block", type: "button", onclick: PT.startTutor }, "Outro treino") : null)
    });
    const base = PT.cleanup;
    PT.cleanup = () => { ctl.abort(); if (base) base(); };
  }

  /* ---------- a tela e o cartão do início ---------- */
  PT.tutorCard = function () {
    const n = PT.points.pending().length;
    if (!n && PT.mistakes.pending().filter((k) => !/^[pz]:/.test(k)).length < 3) return null;
    const top = PT.points.pending()[0];
    return h("button", { class: "gunlock", type: "button", onclick: () => PT.go("tutor") },
      h("span", { class: "label" }, "🧑‍🏫 Seu tutor"),
      h("b", {}, n ? (n === 1 ? "1 ponto fraco para treinar" : `${n} pontos fracos para treinar`) : "Um treino feito para você"),
      h("small", {}, top ? `Por exemplo: “${top[1].w}” → “${top[1].r}”` : "Exercícios novos, escritos a partir dos seus erros."));
  };
  PT.views.tutor = function (root) {
    const pts = PT.points.pending(), groups = new Map(), done = PT.points.solved(), can = focus().length >= 2;
    pts.forEach(([k, p]) => { const g = theme(p.g) || p.g === "vocabulario" ? p.g : "outro"; if (!groups.has(g)) groups.set(g, []); groups.get(g).push([k, p]); });
    const note = h("div", { class: "notice", hidden: true }, "O treino precisa da IA, que só funciona com o app aberto no Claude.");
    const start = h("button", { class: "btn block", type: "button", disabled: !can, onclick: PT.startTutor }, "Treinar agora");
    PT.ai().then((s) => { if (!s) { note.hidden = false; start.disabled = true; } });
    root.append(h("div", { class: "stack", style: "gap:20px" },
      h("div", {}, h("h1", {}, "Seu tutor"), h("p", { class: "muted" }, "Ele junta as correções das suas conversas e os erros dos exercícios, e escreve um treino novo só para você.")),
      note, start,
      can ? null : h("p", { class: "small muted" }, "Ainda faltam pistas. Converse com a IA ou faça uma lição, e o tutor começa a trabalhar."),
      pts.length ? h("section", { class: "stack", style: "gap:14px" },
        h("div", {}, h("h2", {}, "Seus pontos fracos"), h("p", { class: "small muted" }, `Acerte ${NEED} vezes seguidas no treino e o ponto sai da lista.${done ? ` Você já resolveu ${done}.` : ""}`)),
        [...groups].map(([g, list]) => {
          const T = theme(g), open = T && T.parts.some((p) => (PT.S.lessons[p.from] || {}).done);
          return h("div", { class: "panel stack", style: "gap:4px" },
            h("div", { class: "row" }, h("b", { style: "margin-right:auto" }, T ? `${T.e} ${T.t}` : g === "vocabulario" ? "💬 Vocabulário" : "🧰 Outros pontos"),
              open ? h("button", { class: "link small", type: "button", onclick: () => PT.go("gram", g) }, "Ver a gramática") : null),
            list.slice(0, 12).map(([k, p]) => {
              const row = h("div", { class: "point" },
                h("div", { style: "flex:1;min-width:0" },
                  h("div", {}, h("span", { class: "pw" }, p.w), " → ", h("strong", {}, p.r)),
                  h("div", { class: "small muted" }, [p.y, p.es && !/portunhol/i.test(p.y || "") ? "portunhol" : "", p.n > 1 ? `${p.n}×` : "", p.ok ? `${p.ok} de ${NEED} acertos` : ""].filter(Boolean).join(" · "))),
                h("button", { class: "icon-btn", type: "button", "aria-label": `Tirar “${p.w}” da lista`, title: "Tirar da lista", html: ICON.close, onclick: () => { PT.points.remove(k); row.remove(); } }));
              return row;
            }));
        })) : done ? h("p", { class: "muted" }, `Nenhum ponto das conversas agora. Você já resolveu ${done}!`) : null,
      PT.mistakesCard()));
  };
  PT.tutorBoot = seed;
})();
