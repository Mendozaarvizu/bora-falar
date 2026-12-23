/* "Fale a diferença": você diz as duas palavras de um par (caro, carro) e o app mostra qual delas entendeu.
   O reconhecimento de fala também se engana com palavras soltas, então aqui nada conta como erro. */
(function () {
  const PT = window.PT;
  const { h, shuffle, pick, ICON, stripAcc } = PT;
  const LOG = "borafalar.pares-fala"; // as últimas tentativas, só neste aparelho: [palavra, a outra, resultado, o que entendeu]
  const read = () => { try { return JSON.parse(localStorage.getItem(LOG) || "[]"); } catch (e) { return []; } };
  const note = (row) => { try { localStorage.setItem(LOG, JSON.stringify([...read(), row].slice(-200))); } catch (e) { /* sem armazenamento local */ } };

  /* ---------- o que foi dito ---------- */
  // O reconhecimento escreve números com algarismos e escolhe uma grafia entre palavras que soam iguais.
  const SAME = { 12: "doze", mal: "mau", auto: "alto" };
  const toks = (s) => PT.norm(s).split(/[\s-]+/).filter(Boolean).map((w) => (Object.prototype.hasOwnProperty.call(SAME, w) ? SAME[w] : w));
  // "ok" (a palavra pedida), "other" (a outra do par) ou "none". Vale a primeira hipótese que decide entre as duas.
  PT.judgePair = function (alts, target, other) {
    // só os acentos separam as duas (metro, metrô)? Então eles contam; se não, tanto faz.
    const f = stripAcc(target) === stripAcc(other) ? (x) => x : stripAcc;
    for (const alt of alts) {
      const w = toks(alt).map(f), t = w.includes(f(target)), o = w.includes(f(other));
      if (t !== o) return t ? "ok" : "other";
    }
    return "none";
  };

  /* ---------- escolher os pares ---------- */
  const all = () => PT.SAY_PAIRS.flatMap((g) => g.ps.map((p) => ({ g, p })));
  function choose(n) {
    // primeiro, até dois pares que você confundiu de ouvido; depois, um de cada som
    const miss = new Set(PT.mistakes.pending()), out = shuffle(all().filter((x) => miss.has(PT.pairKey(...x.p)))).slice(0, 2);
    for (const g of shuffle(PT.SAY_PAIRS)) { if (out.length >= n) break; if (!out.some((x) => x.g === g)) out.push({ g, p: pick(g.ps) }); }
    return shuffle(out);
  }

  const chip = (w) => h("button", { class: "say", type: "button", "data-say": w, html: ICON.speak + PT.esc(w) });
  // Todas as tentativas guardadas, por par: para copiar e mandar na conversa com o Claude.
  function report() {
    const by = new Map();
    for (const [w, o, r, got] of read()) {
      const k = PT.pairKey(w, o);
      if (!by.has(k)) by.set(k, {});
      const x = (by.get(k)[w] = by.get(k)[w] || { n: 0, ok: 0, got: [] });
      x.n++; if (r === "ok") x.ok++; else x.got.push(got);
    }
    return ["Fale a diferença, Bora Falar", ...[...by.values()].map((p) => Object.entries(p).map(([w, x]) => `${w} ${x.ok}/${x.n}${x.got.length ? ` (entendeu: ${x.got.join(", ")})` : ""}`).join(" · "))].join("\n");
  }

  PT.startSayPairs = function () {
    let res = [];
    PT.runSession({
      title: "Fale a diferença", back: PT.from("praticar"), doneTitle: "Treino completo!",
      // as duas palavras de um par vêm seguidas, em qualquer ordem
      make: () => { res = []; return choose(4).flatMap(({ g, p }) => shuffle([0, 1]).map((i) => ({ g, p, i }))); },
      render(it, body, done, st) {
        const target = it.p[it.i], other = it.p[1 - it.i], row = { it, r: "skip", got: "" };
        let cur = null, tries = 0, over = false;
        res.push(row);
        const status = h("div", { class: "rec-status", "aria-live": "polite" }, "Ouça as duas e depois toque em Falar.");
        const btn = h("button", { class: "rec-btn", type: "button" });
        const draw = (on, label) => { btn.classList.toggle("on", on); btn.innerHTML = (on ? PT.STOP_ICON : PT.MIC) + `<span>${label}</span>`; };
        const leave = (xp) => { if (cur) cur.abort(); PT.gain(xp, { o: 1 }); done({ ok: row.r === "ok", xp }); };
        const skip = h("button", { class: "link small", type: "button", style: "align-self:center", onclick: () => { if (over) return; over = true; leave(0); } }, "Pular esta palavra");
        draw(false, "Falar");
        btn.onclick = async () => {
          if (over) return;
          if (cur) { cur.stop(); return; }
          const me = cur = PT.listen({ word: true, gap: 1200, first: 6000, max: 9000 });
          status.textContent = "Ouvindo…"; draw(true, "Parar");
          const { text, alts, err, aborted } = await me.done;
          if (cur === me) cur = null;
          if (over || !btn.isConnected) return;
          draw(false, "Falar de novo");
          if (aborted) { status.textContent = "Toque em Falar quando quiser."; return; }
          if (!text) { status.textContent = PT.listenMsg(err); return; }
          tries++;
          row.r = PT.judgePair(alts.length ? alts : [text], target, other);
          row.got = row.r === "other" ? other : text.toLowerCase().slice(0, 40);
          note([target, other, row.r, row.got]);
          if (row.r === "ok") {
            over = true; btn.hidden = skip.hidden = status.hidden = true;
            body.append(PT.feedbackBar(true, h("p", {}, "Entendi ", h("strong", {}, `“${target}”`), "."), () => leave(3), st));
          } else if (tries < 2) {
            status.textContent = `Entendi “${row.got}”. Ouça as duas de novo e tente mais uma vez.`;
          } else {
            over = true; btn.hidden = skip.hidden = status.hidden = true;
            const go = h("button", { class: "btn block", type: "button", onclick: () => leave(1) }, "Continuar");
            st.onEnter = () => leave(1);
            body.append(h("div", { class: "feedback" }, h("div", { class: "stack", style: "gap:8px" },
              h("p", {}, "Desta vez entendi ", h("strong", {}, `“${row.got}”`), "."),
              h("p", { class: "small muted" }, "Pode ser a pronúncia, mas o reconhecimento também se engana com palavras parecidas. Não conta como erro."),
              h("div", { class: "row" }, chip(target), chip(other))), go));
            go.focus({ preventScroll: true });
          }
        };
        st.onEnter = () => btn.click();
        body.append(
          h("div", { class: "prompt" }, "Diga esta palavra"),
          h("div", { style: "text-align:center" }, h("div", { class: "word-hero" }, target), h("p", { class: "small muted" }, `e não “${other}” · ${it.g.t}`)),
          h("div", { class: "row", style: "justify-content:center" }, chip(target), chip(other)),
          h("div", { class: "ctx" }, "💡 ", it.g[it.i ? "b" : "a"]),
          h("div", { class: "rec" }, btn, status), skip);
      },
      summary() {
        const pairs = [];
        res.forEach((x) => { const last = pairs[pairs.length - 1]; if (last && last[0].it.p === x.it.p) last.push(x); else pairs.push([x]); });
        const show = (x) => { const w = x.it.p[x.it.i]; return h("div", {}, h("strong", {}, w), x.r === "ok" ? " ✓" : x.r === "skip" ? " · pulou" : ` → entendi “${x.got}”`); };
        const copy = h("button", { class: "btn ghost sm", type: "button" }, "Copiar resultado");
        const out = h("p", { class: "small", style: "white-space:pre-line;text-align:left;user-select:text", hidden: true });
        copy.onclick = async () => { const t = report(); try { await navigator.clipboard.writeText(t); copy.textContent = "Copiado ✓"; } catch (e) { out.textContent = t; out.hidden = false; copy.textContent = "Selecione o texto abaixo"; } };
        return h("div", { class: "stack", style: "width:100%;gap:10px;align-items:center" },
          h("div", { class: "stack", style: "width:100%;gap:8px;text-align:left" }, pairs.map((p) => h("div", { class: "panel tight row", style: "flex-wrap:nowrap;align-items:flex-start" },
            h("span", { "aria-hidden": "true" }, p.every((x) => x.r === "ok") ? "✅" : "👂"),
            h("div", { style: "flex:1;min-width:0" }, h("div", { class: "small muted" }, p[0].it.g.t), p.map(show))))),
          h("p", { class: "small muted" }, "✅ quer dizer que o app separou bem as duas palavras na sua voz."),
          copy, out);
      }
    });
    const base = PT.cleanup;
    PT.cleanup = () => { PT.stopListen(); if (base) base(); };
  };
})();
