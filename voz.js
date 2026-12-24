/* Voz: entender a fala do aluno (PT.listen, PT.sayBox) e a tela de teste.
   Teste de voz: confere, neste aparelho, a voz do Claude, o reconhecimento de fala e o microfone.
   PT.startVoiceTest() abre a tela (pelos Ajustes). Ao permitir o microfone, o Claude recarrega a página:
   por isso o teste guarda o andamento em sessionStorage e volta sozinho (PT.resumeVoiceTest, chamado depois do boot). */
(function () {
  const PT = window.PT;
  const { h, ICON } = PT;
  const KEY = "borafalar.teste-voz";
  const FRASE = "Bom dia! Eu queria um café com leite e um pão de queijo, por favor.";
  const DIGA = "Eu não quero falar com o irmão da Conceição amanhã";
  const VOZES = [["buttery", "Voz 1"], ["airy", "Voz 2"], ["glassy", "Voz 3"], ["rounded", "Voz 4"]];

  const read = () => { try { return JSON.parse(sessionStorage.getItem(KEY) || "null"); } catch (e) { return null; } };
  const write = (v) => { try { sessionStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* sem armazenamento */ } };
  const clear = () => { try { sessionStorage.removeItem(KEY); } catch (e) { /* nada */ } };

  /* ---------- entender a fala ---------- */
  const SAME = { ta: "esta", to: "estou", tava: "estava", pra: "para", ce: "voce", 0: "zero", 1: "um", 2: "dois", 3: "tres", 4: "quatro", 5: "cinco", 6: "seis", 7: "sete", 8: "oito", 9: "nove", 10: "dez" };
  const words = (s) => PT.stripAcc(PT.norm(s)).replace(/[-'’]/g, " ").split(/\s+/).filter(Boolean).map((w) => (Object.prototype.hasOwnProperty.call(SAME, w) ? SAME[w] : w));
  const shown = (s) => String(s).split(/\s+/).filter(Boolean);
  // Para cada palavra da frase (separada por espaço), diz se foi entendida, na ordem (maior subsequência em comum).
  PT.heardWords = function (target, heard) {
    const parts = shown(target).map(words), a = parts.flat(), b = words(heard), n = a.length, m = b.length;
    const t = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
    const ok = new Array(n).fill(false);
    for (let i = 0, j = 0; i < n && j < m;) { if (a[i] === b[j]) { ok[i] = true; i++; j++; } else if (t[i + 1][j] >= t[i][j + 1]) i++; else j++; }
    let k = 0;
    return parts.map((p) => p.map(() => ok[k++]).every(Boolean));
  };
  // Frases boas para conferir pela fala: curtas e sem números (o reconhecimento escreve "2", "duas", "15h"...).
  const NUM = /\d|\b(dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|treze|quatorze|catorze|quinze|vinte|trinta|quarenta|cinquenta|sessenta|setenta|oitenta|noventa|cem|cento|mil|dezess\w+|dezoito|dezenove|\w+centos|\w+centas)\b/;
  PT.speakable = (s) => { const n = shown(s).length; return n >= 2 && n <= 9 && !PT.isAbbrev(s) && !NUM.test(PT.stripAcc(String(s).toLowerCase())); };

  const SRC = () => window.SpeechRecognition || window.webkitSpeechRecognition;
  // Neste aparelho a fala já foi recusada? (No app do Claude, por exemplo.) Volta a valer quando uma fala funciona.
  const OFF = "borafalar.fala-off";
  const isOff = () => { try { return !!localStorage.getItem(OFF); } catch (e) { return false; } };
  const setOff = (v) => { try { if (v) localStorage.setItem(OFF, "1"); else localStorage.removeItem(OFF); } catch (e) { /* nada */ } };
  PT.canListen = () => !!SRC() && !isOff();
  PT.listenMsg = (err) => err === "not-allowed" || err === "service-not-allowed" ? "O microfone não está liberado aqui. Confira em Ajustes → Vozes e som → Teste de voz."
    : err === "audio-capture" ? "Não encontrei um microfone."
    : err === "network" ? "O reconhecimento de fala precisa de internet. Tente de novo."
    : err === "no-speech" || !err ? "Não ouvi nada. Chegue mais perto do microfone e tente de novo."
    : `Não consegui entender a fala (${err}).`;
  let live = null;
  PT.stopListen = () => { if (live) live.abort(); };
  // Ouve em português do Brasil até a pessoa parar de falar. done resolve com { text, err, aborted, alts }.
  // word: uma palavra só. Para no fim dela, e alts traz também as outras hipóteses do reconhecimento.
  PT.listen = function ({ onText, gap = 1800, first = 8000, max = 60000, word = false } = {}) {
    PT.hush();
    const r = new (SRC())();
    let text = "", alts = [], err = "", aborted = false, over = false, quiet = 0, cap = 0, res;
    const done = new Promise((x) => (res = x));
    const me = { done, stop() { try { r.stop(); } catch (e) { end(); } }, abort() { aborted = true; try { r.abort(); } catch (e) { /* nada */ } end(); } };
    function end() {
      if (over) return;
      over = true; clearTimeout(quiet); clearTimeout(cap);
      if (live === me) live = null;
      if (text) setOff(false);
      // Ao permitir o microfone a página recarrega; se ela continua aqui, é porque foi recusado mesmo.
      else if (err === "not-allowed" || err === "service-not-allowed") setTimeout(() => setOff(true), 4000);
      res({ text, err, aborted, alts });
    }
    const arm = (ms) => { clearTimeout(quiet); quiet = setTimeout(() => me.stop(), ms); };
    r.lang = "pt-BR"; r.interimResults = true; r.maxAlternatives = word ? 6 : 1;
    r.continuous = !word && !/Android/i.test(navigator.userAgent); // no Android o modo contínuo repete palavras
    r.onresult = (e) => {
      if (over) return;
      text = [...e.results].map((x) => x[0].transcript.trim()).filter(Boolean).join(" ");
      const last = e.results[e.results.length - 1];
      if (word && last) alts = [...last].map((x) => x.transcript.trim()).filter(Boolean);
      arm(gap);
      if (onText) onText(text);
    };
    r.onerror = (e) => { err = e.error || "erro"; };
    r.onend = end;
    live = me; arm(first); cap = setTimeout(() => me.stop(), max);
    try { r.start(); } catch (e) { err = "erro"; end(); }
    return me;
  };

  const MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
  const STOP = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>';
  PT.MIC = MIC; PT.STOP_ICON = STOP;

  // A frase, o botão de falar e o que foi entendido. Passa com cerca de dois terços das palavras.
  PT.sayBox = function (text, onPass) {
    const list = shown(text);
    const phrase = h("div", { class: "word-hero say-phrase" }, text);
    const status = h("div", { class: "rec-status", "aria-live": "polite" }, "Ouça e depois toque em Falar.");
    const btn = h("button", { class: "rec-btn", type: "button" });
    const draw = (on, label) => { btn.classList.toggle("on", on); btn.innerHTML = (on ? STOP : MIC) + `<span>${label}</span>`; };
    let cur = null, passed = false;
    draw(false, "Falar");
    btn.onclick = async () => {
      if (cur) { cur.stop(); return; }
      if (passed) return;
      const me = cur = PT.listen({ gap: 1600, onText: (t) => { status.textContent = `“${t}”`; } });
      status.textContent = "Ouvindo…"; draw(true, "Parar");
      const { text: got, err, aborted } = await me.done;
      if (cur === me) cur = null;
      if (!btn.isConnected) return;
      draw(false, "Falar de novo");
      if (aborted) { status.textContent = "Toque em Falar quando quiser."; return; }
      if (!got) { status.textContent = PT.listenMsg(err); return; }
      const ok = PT.heardWords(text, got), n = ok.filter(Boolean).length;
      PT.put(phrase, ...list.flatMap((w, i) => [h("span", { class: ok[i] ? "heard" : "missed" }, w), document.createTextNode(" ")]));
      if (n >= Math.ceil(list.length * 0.65)) {
        passed = true; btn.hidden = true;
        status.textContent = n === list.length ? "Entendi tudo!" : `Entendi ${n} de ${list.length} palavras.`;
        onPass({ n, total: list.length, heard: got });
      } else status.textContent = `Entendi: “${got}”. Tente de novo, com atenção às palavras em vermelho.`;
    };
    return {
      el: h("div", { class: "stack", style: "gap:14px;align-items:center;text-align:center;width:100%" }, phrase,
        h("div", { class: "row", style: "justify-content:center;gap:16px" }, PT.speakBtn(text, { lg: true }), PT.speakBtn(text, { slow: true })), btn, status),
      stop() { if (cur) cur.abort(); }
    };
  };

  PT.startVoiceTest = function () {
    const saved = read() || {};
    const R = { voz: saved.voz || "", fala: saved.fala || "", mic: saved.mic || "" };
    let alive = true, tts = null, reco = null, rec = null, take = null, timer = 0;
    write(R);

    const line = (init) => h("p", { class: "small muted", "aria-live": "polite" }, init);
    const step = (n, t, d, ...kids) => h("section", { class: "panel stack", style: "gap:12px" },
      h("div", {}, h("div", { class: "label" }, `Teste ${n} de 3`), h("h2", {}, t)), h("p", { class: "muted" }, d), ...kids);

    /* resultado, para copiar e mandar na conversa com o Claude */
    const out = h("p", { class: "small", style: "white-space:pre-line" });
    const copy = h("button", { class: "btn ghost block", type: "button" }, "Copiar resultado");
    const text = () => ["Teste de voz do Bora Falar", `Voz do Claude: ${R.voz || "não testada"}`, `Fala: ${R.fala || "não testada"}`, `Gravação: ${R.mic || "não testada"}`].join("\n");
    const note = (k, v) => { R[k] = v; if (alive) { write(R); out.textContent = text(); } };
    copy.onclick = async () => { try { await navigator.clipboard.writeText(text()); copy.textContent = "Copiado ✓"; } catch (e) { copy.textContent = "Não deu para copiar. Selecione o texto acima."; } };
    out.textContent = text();

    /* 1. voz do Claude */
    const vMsg = line("Procurando a voz do Claude…");
    let turn = 0;
    const vBtns = VOZES.map(([id, label]) => h("button", { class: "btn ghost sm", type: "button", disabled: true, onclick: async (e) => {
      const b = e.currentTarget, me = ++turn;
      PT.hush(); stopAll();
      vMsg.textContent = "Falando…";
      vBtns.forEach((x) => x.classList.remove("playing")); b.classList.add("playing");
      try {
        await tts.speak(FRASE, { voice: id, language: "pt-BR" });
        if (!alive || me !== turn) return;
        vMsg.textContent = "Funcionou. Qual voz soa melhor? Toque na sua preferida abaixo.";
        if (!/preferida/.test(R.voz)) note("voz", "funciona");
        prefs.hidden = false;
      } catch (err) {
        if (!alive || me !== turn) return;
        const c = (err && err.code) || "erro";
        vMsg.textContent = c === "rate_limited" ? "Muitas falas seguidas. Espere um pouco e tente de novo." : `A voz do Claude não funcionou aqui (${c}).`;
        note("voz", `falhou (${c})`);
      } finally { b.classList.remove("playing"); }
    } }, label));
    const devBtn = h("button", { class: "btn ghost sm", type: "button", disabled: !PT.tts.ok, onclick: async () => {
      const me = ++turn; stopAll();
      // espera a voz do Claude parar, para as duas não falarem juntas
      if (tts) { try { await Promise.race([tts.stop(), new Promise((r) => setTimeout(r, 1000))]); } catch (e) { /* nada */ } }
      if (alive && me === turn) PT.speakLines([{ text: FRASE }]);
    } }, "Voz do aparelho");
    const prefs = h("div", { class: "row", style: "gap:8px", hidden: !/funciona|preferida/.test(R.voz) }, [...VOZES.map(([id, l]) => [id, l]), ["aparelho", "Voz do aparelho"]].map(([id, l]) =>
      h("button", { class: "btn sm ghost", type: "button", onclick: () => { note("voz", `funciona, preferida: ${id}`); vMsg.textContent = `Anotado: você prefere a ${l}.`; } }, "⭐ " + l)));
    const cl = window.claude;
    (cl && typeof cl.use === "function" ? cl.use("tts").catch(() => null) : Promise.resolve(null)).then((t) => {
      if (!alive) return;
      tts = t;
      if (!t) { vMsg.textContent = "A voz do Claude não está disponível aqui."; note("voz", "não disponível"); return; }
      vMsg.textContent = "Toque em cada voz e compare com a do aparelho.";
      vBtns.forEach((b) => (b.disabled = false));
    });

    /* 2. reconhecimento de fala */
    const SR = SRC();
    const phrase = h("p", { style: "font-size:1.2rem;font-weight:700;line-height:1.5" }, DIGA + ".");
    const heard = line("Toque em Falar e leia a frase em voz alta.");
    const sBtn = h("button", { class: "btn block", type: "button" }, "🎙 Falar");
    const paint = (txt) => {
      const ok = PT.heardWords(DIGA, txt);
      PT.put(phrase, DIGA.split(" ").flatMap((w, i) => [h("span", { style: ok[i] ? "color:var(--good-deep, var(--good))" : "color:var(--bad);text-decoration:underline dotted" }, w), document.createTextNode(" ")]));
      return [ok.filter(Boolean).length, ok.length];
    };
    if (!SR) { sBtn.disabled = true; heard.textContent = "Este navegador não reconhece a fala. Use o Chrome."; note("fala", "navegador sem reconhecimento"); }
    sBtn.onclick = () => {
      if (reco) { reco.stop(); return; }
      stopAll();
      const r = reco = new SR();
      let got = "", err = "";
      r.lang = "pt-BR"; r.interimResults = true; r.maxAlternatives = 1; r.continuous = false;
      r.onresult = (e) => { got = [...e.results].map((x) => x[0].transcript).join(" ").trim(); if (alive) heard.textContent = `Entendi: “${got}”`; };
      r.onerror = (e) => { err = e.error || "erro"; };
      r.onend = () => {
        if (reco === r) reco = null;
        if (!alive) return;
        sBtn.textContent = "🎙 Falar de novo";
        if (got) { setOff(false); const [a, b] = paint(got); heard.textContent = `Entendi: “${got}” · ${a} de ${b} palavras`; note("fala", `funciona, ${a} de ${b} palavras`); return; }
        heard.textContent = err === "not-allowed" || err === "service-not-allowed" ? "O microfone não foi liberado para esta página. Se você acabou de permitir, a página recarrega e o teste volta aqui: toque em Falar outra vez."
          : err === "audio-capture" ? "Não encontrei um microfone."
          : err === "no-speech" || !err ? "Não ouvi nada. Chegue mais perto do microfone e tente de novo."
          : `Não consegui reconhecer a fala (${err}).`;
        note("fala", `falhou (${err || "sem fala"})`);
      };
      heard.textContent = "Ouvindo… leia a frase.";
      sBtn.textContent = "Parar";
      try { r.start(); } catch (e) { reco = null; sBtn.textContent = "🎙 Falar"; heard.textContent = "Não consegui abrir o microfone. Tente de novo."; }
    };

    /* 3. gravação (a mesma da Trilha de sons) */
    const mMsg = line("Grave qualquer frase e ouça a sua voz.");
    const mBtn = h("button", { class: "btn block", type: "button" }, "⏺ Gravar");
    const again = h("button", { class: "btn ghost block", type: "button", hidden: true, onclick: () => take && PT.rec.play(take) }, "▶ Ouvir de novo");
    const stopRec = async () => {
      clearTimeout(timer);
      const r = rec; rec = null;
      if (!r) return;
      mBtn.textContent = "⏺ Gravar de novo";
      const t = await r.stop();
      if (!alive) return;
      if (!t.blob.size || t.peak < 0.01) { mMsg.textContent = "Não ouvi nada na gravação. Chegue mais perto do microfone."; note("mic", "gravou em silêncio"); return; }
      take = t; again.hidden = false;
      mMsg.textContent = "Gravado. Você está ouvindo a sua voz.";
      note("mic", "funciona");
      PT.rec.play(t);
    };
    if (!PT.rec.can()) { mBtn.disabled = true; mMsg.textContent = "Não dá para gravar aqui."; note("mic", "não disponível"); }
    let opening = false;
    mBtn.onclick = async () => {
      if (opening) return;
      if (rec) { stopRec(); return; }
      stopAll(); opening = true; mMsg.textContent = "Abrindo o microfone…";
      try {
        const r = await PT.rec.start();
        if (!alive) { r.stop().catch(() => {}); PT.rec.close(); return; }
        rec = r; mBtn.textContent = "Parar"; mMsg.textContent = "Gravando… fale agora e toque em Parar.";
        timer = setTimeout(stopRec, 8000);
      } catch (e) {
        if (!alive) return;
        const n = (e && e.name) || "erro";
        mMsg.textContent = n === "NotAllowedError" ? "O microfone não foi liberado. Se você acabou de permitir, a página recarrega e o teste volta aqui: toque em Gravar outra vez."
          : n === "NotFoundError" ? "Não encontrei um microfone." : `Não consegui gravar (${n}).`;
        note("mic", `falhou (${n})`);
      } finally { opening = false; }
    };

    function stopAll() {
      PT.hush();
      if (tts) { try { tts.stop(); } catch (e) { /* nada */ } }
      if (reco) { try { reco.abort(); } catch (e) { /* nada */ } }
      if (rec) stopRec();
      PT.rec.stopPlay();
    }

    PT.focus((root) => root.append(h("div", { class: "stack", style: "gap:18px" },
      h("div", { class: "row", style: "flex-wrap:nowrap" },
        h("button", { class: "icon-btn", type: "button", "aria-label": "Voltar", html: ICON.back, onclick: () => PT.go("inicio") }),
        h("h1", {}, "Teste de voz")),
      h("p", { class: "muted" }, "Três testes rápidos para saber o que funciona neste aparelho. Na primeira vez, o Claude pede permissão para usar o microfone e recarrega a página; o teste volta sozinho."),
      step(1, "A voz do Claude", FRASE, h("div", { class: "row", style: "gap:8px" }, vBtns, devBtn), vMsg, prefs),
      step(2, "Falar e ser entendido", "Leia a frase em voz alta. As palavras entendidas ficam verdes.", phrase, sBtn, heard,
        h("p", { class: "small muted" }, "O navegador pode mandar o áudio para o serviço de reconhecimento de fala dele.")),
      step(3, "Gravar a sua voz", "A gravação fica só neste aparelho e some quando você sai.", mBtn, mMsg, again),
      h("section", { class: "panel stack", style: "gap:12px" }, h("h2", {}, "Resultado"), out, copy))));
    // PT.focus chama a limpeza da tela anterior, então a desta tela entra depois
    PT.cleanup = () => { alive = false; clearTimeout(timer); stopAll(); PT.rec.close(); clear(); };
  };
  PT.resumeVoiceTest = () => { if (read()) PT.startVoiceTest(); };
})();
