/* Ouvir: história curta com perguntas de compreensão.
   A IA escreve um diálogo novo no seu nível; sem IA, o app usa as histórias prontas daqui. */
(function () {
  const PT = window.PT;
  const { h, shuffle, pick, ICON } = PT;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /* História: { nivel, titulo, vozes: { quem: "f" ou "m" }, linhas: [[quem, fala]], perguntas: [[pergunta, certa, errada, errada]] } */
  const BANK = [
    { nivel: "A1", titulo: "No mercado", vozes: { Cliente: "f", Vendedor: "m" }, linhas: [
      ["Cliente", "Bom dia! Quanto custa o quilo de tomate?"], ["Vendedor", "Oito reais. Hoje está barato!"],
      ["Cliente", "Então eu quero dois quilos. Tem banana?"], ["Vendedor", "Tem, sim. A dúzia custa seis reais."],
      ["Cliente", "Quero uma dúzia também. Posso pagar no Pix?"], ["Vendedor", "Pode! São vinte e dois reais."]],
      perguntas: [["Quanto custa o quilo de tomate?", "Oito reais", "Seis reais", "Vinte e dois reais"],
        ["O que mais o cliente compra?", "Uma dúzia de bananas", "Dois quilos de banana", "Um quilo de laranja"],
        ["Como o cliente vai pagar?", "No Pix", "Em dinheiro", "No cartão"]] },
    { nivel: "A1", titulo: "Convite para sábado", vozes: { Bia: "f", "Léo": "m" }, linhas: [
      ["Bia", "Oi, Léo! O que você vai fazer no sábado?"], ["Léo", "De manhã eu vou trabalhar. E você?"],
      ["Bia", "Eu vou fazer um churrasco em casa, às duas da tarde. Você vem?"], ["Léo", "Às duas eu posso! O que eu levo?"],
      ["Bia", "Traz um refrigerante. A carne eu já comprei."], ["Léo", "Combinado! Até sábado!"]],
      perguntas: [["Quando é o churrasco?", "No sábado, às duas da tarde", "No sábado de manhã", "No domingo, às duas"],
        ["O que o Léo vai fazer de manhã?", "Trabalhar", "Comprar carne", "Dormir"],
        ["O que o Léo vai levar?", "Um refrigerante", "A carne", "Uma sobremesa"]] },
    { nivel: "A1", titulo: "A família da Carla", linhas: [
      ["", "A Carla mora em Recife com a mãe e a avó."], ["", "Ela tem dois irmãos: o Pedro, que mora em São Paulo, e a Júlia, que mora em Portugal."],
      ["", "A Carla trabalha num hospital e estuda inglês à noite."], ["", "No domingo, a família toda almoça junta, e o Pedro liga por vídeo."]],
      perguntas: [["Com quem a Carla mora?", "Com a mãe e a avó", "Com os dois irmãos", "Sozinha"],
        ["Onde mora a Júlia?", "Em Portugal", "Em São Paulo", "Em Recife"],
        ["O que a Carla faz à noite?", "Estuda inglês", "Trabalha no hospital", "Liga para o Pedro"]] },
    { nivel: "A2", titulo: "Deu problema no apartamento", vozes: { Marina: "f", Jorge: "m" }, linhas: [
      ["Marina", "Alô, seu Jorge? É a Marina, do apartamento trezentos e dois."], ["Jorge", "Oi, Marina! Aconteceu alguma coisa?"],
      ["Marina", "O chuveiro quebrou ontem à noite e a pia da cozinha está entupida."], ["Jorge", "Nossa! Eu posso mandar o encanador amanhã de manhã. Você vai estar em casa?"],
      ["Marina", "De manhã eu trabalho. Pode ser depois das seis?"], ["Jorge", "Pode. Ele passa aí às seis e meia."]],
      perguntas: [["Qual é o problema?", "O chuveiro quebrou e a pia está entupida", "A geladeira parou de funcionar", "Acabou a luz no prédio"],
        ["Por que o encanador não vai de manhã?", "Porque a Marina trabalha de manhã", "Porque o encanador está doente", "Porque o seu Jorge vai viajar"],
        ["A que horas o encanador vai passar?", "Às seis e meia", "Às seis da manhã", "Ao meio-dia"]] },
    { nivel: "A2", titulo: "Quando eu era criança", vozes: { "": "m" }, linhas: [
      ["", "Quando eu era criança, eu morava numa cidade pequena no interior de Minas."], ["", "Todo dia eu ia para a escola a pé com o meu irmão."],
      ["", "Depois da aula, a gente jogava bola na rua até escurecer."], ["", "Um dia, eu caí da bicicleta e quebrei o braço."],
      ["", "Fiquei um mês sem jogar bola, mas li muitos gibis!"]],
      perguntas: [["Onde o narrador morava?", "Numa cidade pequena em Minas", "Numa cidade grande", "Na praia"],
        ["Como ele ia para a escola?", "A pé, com o irmão", "De ônibus", "De bicicleta"],
        ["O que aconteceu um dia?", "Ele caiu da bicicleta e quebrou o braço", "Ele perdeu a bola", "O irmão dele ficou doente"]] },
    { nivel: "A2", titulo: "Trocar um presente", vozes: { Cliente: "m", Vendedora: "f" }, linhas: [
      ["Cliente", "Boa tarde! Eu gostaria de trocar esta camisa."], ["Vendedora", "Claro! Qual é o problema?"],
      ["Cliente", "Ganhei de presente, mas ficou pequena. Tem um número maior?"], ["Vendedora", "Dessa cor, não tem. Tem em azul ou em preto."],
      ["Cliente", "Então eu vou levar a azul. Precisa da nota fiscal?"], ["Vendedora", "Precisa, sim. Ah, que bom, você trouxe!"]],
      perguntas: [["Por que o cliente quer trocar a camisa?", "Porque ficou pequena", "Porque veio com defeito", "Porque ele não gostou da cor"],
        ["Que camisa ele leva?", "A azul", "A preta", "A mesma, num número maior"],
        ["O que a loja pede para trocar?", "A nota fiscal", "O cartão de crédito", "Um documento com foto"]] }
  ];
  const SEEN_KEY = "borafalar.historias.vistas";
  function fromBank() {
    const lvl = PT.currentLevel().id, ok = BANK.filter((s) => lvl !== "A1" || s.nivel === "A1");
    let seen = [];
    try { seen = JSON.parse(localStorage.getItem(SEEN_KEY) || "[]"); } catch (e) { /* nada */ }
    let fresh = ok.filter((s) => !seen.includes(s.titulo));
    if (!fresh.length) { // já ouviu todas: recomeça, sem repetir a última logo em seguida
      const last = seen[seen.length - 1];
      seen = [];
      fresh = ok.filter((s) => s.titulo !== last);
      if (!fresh.length) fresh = ok;
    }
    const s = pick(fresh);
    try { localStorage.setItem(SEEN_KEY, JSON.stringify([...seen, s.titulo])); } catch (e) { /* nada */ }
    return s;
  }

  /* ---------- história nova, escrita pela IA ---------- */
  const TEMAS = ["um convite para o fim de semana", "uma compra numa loja", "um pedido num restaurante", "um problema em casa", "uma conversa sobre a família", "planos para uma viagem",
    "um telefonema para marcar uma consulta", "dois amigos falando do trabalho", "alguém pedindo informação na rua", "uma lembrança da infância", "o que alguém fez ontem", "uma conversa sobre o tempo e a praia"];
  const COMO = {
    A1: "Use só o presente, ir + verbo (vou viajar) e o passado mais comum (fui, fiz, comi). Frases curtas, de até 9 palavras. De 5 a 6 falas.",
    A2: "Use o presente, o passado (perfeito e imperfeito), ir + verbo e comparações. Frases curtas, com vocabulário frequente. De 6 a 8 falas."
  };
  function knownWords() {
    const m = PT.srs.wordMap();
    const ks = [...new Set(Object.keys(PT.S.cards).map((id) => id.split("|")[0]))].filter((k) => m[k]);
    return shuffle(ks).slice(0, 25).map((k) => m[k].w).join(", ");
  }
  async function fromAI(signal) {
    const cl = window.claude;
    if (!cl || typeof cl.use !== "function") return null;
    const sample = await cl.use("sample").catch(() => null);
    if (!sample) return null;
    const L = PT.currentLevel(), words = knownWords();
    const r = await sample.json(`Você escreve material de escuta para um aluno de português do Brasil que fala espanhol e está no nível ${L.id} do QECR.
Escreva um diálogo curto e natural (ou uma narração curta, se o tema pedir) sobre: ${pick(TEMAS)}.
${COMO[L.id] || "Use linguagem natural e variada, adequada ao nível " + L.id + ". De 7 a 9 falas."}
Num diálogo falam só duas pessoas: uma mulher e um homem, com nomes que deixem isso claro.
Escreva os números por extenso. Não use gíria rara, abreviações de internet nem emojis.${words ? `\nQuando couber, use algumas destas palavras que o aluno está estudando: ${words}.` : ""}
Depois faça 3 perguntas de compreensão, em português simples, cada uma com 3 opções curtas. A resposta certa tem que estar clara no texto, e as erradas têm que ser plausíveis mas erradas. As perguntas não podem ser respondidas sem ouvir o texto.
Responda só com JSON neste formato:
{"titulo": "até 5 palavras", "linhas": [{"quem": "nome de quem fala, ou vazio numa narração", "genero": "f" se é mulher, "m" se é homem, "" numa narração sem personagem, "fala": "a frase"}], "perguntas": [{"pergunta": "...", "opcoes": ["...", "...", "..."], "certa": 0}]}`, { modelTier: "default", cache: false, signal });
    if (!r || !Array.isArray(r.linhas) || !Array.isArray(r.perguntas)) return null;
    const linhas = r.linhas.filter((l) => l && typeof l.fala === "string" && l.fala.trim()).map((l) => [String(l.quem || "").slice(0, 24), l.fala.trim().slice(0, 240)]).slice(0, 12);
    const perguntas = r.perguntas.filter((q) => q && typeof q.pergunta === "string" && Array.isArray(q.opcoes) && q.opcoes.length === 3 && [0, 1, 2].includes(q.certa))
      .map((q) => { const o = q.opcoes.map((x) => String(x).slice(0, 120)); return [q.pergunta.slice(0, 200), o[q.certa], ...o.filter((x, i) => i !== q.certa)]; }).slice(0, 4);
    const vozes = {};
    r.linhas.forEach((l) => { const q = l && String(l.quem || "").slice(0, 24); if (l && (l.genero === "f" || l.genero === "m") && !vozes[q]) vozes[q] = l.genero; });
    if (linhas.length < 3 || perguntas.length < 2) return null;
    return { nivel: L.id, titulo: String(r.titulo || "História curta").slice(0, 60), linhas, perguntas, vozes, ai: true };
  }

  /* ---------- a sessão ---------- */
  PT.startStory = function () {
    let gone = false;
    const ctl = typeof AbortController === "function" ? new AbortController() : null;
    PT.focus((root) => {
      root.append(h("div", { class: "stack", style: "align-items:center;text-align:center;padding-top:60px;gap:18px" },
        h("div", { style: "font-size:3rem", "aria-hidden": "true" }, "📻"),
        h("h1", {}, "Preparando uma história…"),
        h("p", { class: "muted", style: "max-width:34ch" }, "Um texto novo, no seu nível, para ouvir sem ler."),
        h("button", { class: "btn ghost", onclick: () => PT.go("ouvir") }, "Cancelar")));
    });
    PT.cleanup = () => { gone = true; if (ctl) ctl.abort(); };
    // se a IA demorar ou não estiver disponível, entra uma história pronta
    const slow = new Promise((res) => setTimeout(() => res(null), 25000));
    Promise.race([fromAI(ctl && ctl.signal).catch(() => null), slow]).then((s) => { if (!gone) run(s || fromBank()); });
  };

  function run(S) {
    let alive = true;
    // Cada personagem fala com a voz de mulher ou de homem escolhida nos Ajustes; a narração, com a voz geral.
    const gOf = (q) => (S.vozes || {})[q];
    const play = (slow) => PT.speakLines(S.linhas.map(([q, fala]) => ({ text: fala, g: gOf(q) })), { slow, claude: true });
    const stop = () => PT.hush();
    const score = { n: 0, ok: 0 };
    const items = [{ type: "listen" }, ...S.perguntas.map((q) => ({ type: "q", q })), { type: "text" }];
    const again = () => h("div", { class: "row", style: "justify-content:center;gap:16px" },
      h("button", { class: "speak lg", type: "button", "aria-label": "Ouvir a história", html: ICON.speak, onclick: () => play(false) }),
      h("button", { class: "speak", type: "button", "aria-label": "Ouvir devagar", html: ICON.slow, onclick: () => play(true) }));

    PT.runSession({
      title: `História curta · ${S.nivel}`, back: "ouvir", again: false, doneTitle: "História entendida!",
      make: () => items,
      render(it, body, done, st) {
        if (it.type === "listen") {
          const go = () => { stop(); done({ ok: true, xp: 0 }); };
          st.onEnter = go;
          setTimeout(() => { if (alive && st.i === 0) play(false); }, 400);
          body.append(
            h("div", {}, h("div", { class: "label" }, S.ai ? "Escrita agora pela IA" : "História do app"), h("h1", {}, S.titulo)),
            h("div", { class: "panel flash", style: "min-height:220px" }, again(),
              h("p", { class: "muted small", style: "max-width:36ch" }, "Ouça sem ler, quantas vezes quiser. O texto aparece no final, depois das perguntas.")),
            Object.values(S.vozes || {}).includes("f") ? PT.voicePick() || "" : "",
            h("button", { class: "btn block", onclick: go }, `Responder às ${S.perguntas.length} perguntas`));
          return;
        }
        if (it.type === "text") {
          const go = () => { stop(); done({ ok: true, xp: 0 }); };
          st.onEnter = go;
          body.append(
            h("div", {}, h("div", { class: "label" }, "O texto"), h("h1", {}, S.titulo)),
            h("div", { class: "panel stack", style: "gap:10px" }, S.linhas.map(([quem, fala]) => h("div", { class: "gex" }, PT.speakBtn(fala, { g: gOf(quem) }), h("span", {}, quem ? h("strong", {}, quem + ": ") : null, fala)))),
            again(),
            h("button", { class: "btn block", onclick: go }, "Concluir"));
          return;
        }
        const [pergunta, certa, ...erradas] = it.q, opts = shuffle([certa, ...erradas]);
        let answered = false;
        const btns = opts.map((o, i) => h("button", { class: "opt", type: "button" }, h("span", { class: "k" }, i + 1), o));
        const choose = (i) => {
          if (answered || !btns[i]) return;
          answered = true; stop();
          const ok = opts[i] === certa;
          btns.forEach((b, j) => { b.disabled = true; if (opts[j] === certa) b.classList.add("right"); else if (j === i) b.classList.add("wrong"); });
          score.n++; if (ok) { score.ok++; PT.S.stats.listenOk++; }
          PT.S.stats.answers++; if (ok) PT.S.stats.correct++;
          PT.gain(ok ? 4 : 0, { o: 1 });
          body.append(PT.feedbackBar(ok, ok ? null : h("p", {}, "Resposta certa: ", h("strong", {}, certa)), () => done({ ok, xp: ok ? 4 : 0 }), st));
        };
        btns.forEach((b, i) => (b.onclick = () => choose(i)));
        st.onNum = (n) => choose(n - 1);
        body.append(h("div", { class: "prompt" }, pergunta), h("div", { class: "opts" }, btns),
          h("div", { class: "row", style: "justify-content:center;gap:10px;align-items:center" }, h("span", { class: "small muted" }, "Ouvir de novo:"),
            h("button", { class: "speak", type: "button", "aria-label": "Ouvir a história de novo", html: ICON.speak, onclick: () => play(false) }),
            h("button", { class: "speak", type: "button", "aria-label": "Ouvir devagar", html: ICON.slow, onclick: () => play(true) })));
      },
      summary: () => h("div", { class: "stack", style: "width:100%;gap:14px;align-items:center" },
        h("p", { class: "muted" }, `${score.ok} de ${score.n} perguntas certas.`),
        h("button", { class: "btn block", onclick: PT.startStory }, "Outra história"))
    });
    const base = PT.cleanup;
    PT.cleanup = () => { alive = false; PT.hush(); if (base) base(); };
  }

  PT.storyTile = () => h("button", { class: "tile", style: "grid-column:1/-1;min-height:0", onclick: PT.startStory, disabled: !PT.tts.ok },
    h("span", { class: "e" }, "📻"), h("b", {}, "História curta"),
    h("span", { class: "small muted" }, "Um diálogo novo no seu nível, para ouvir sem ler e responder a três perguntas."));
})();
