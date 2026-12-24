/* Núcleo: utilidades, estado, salvamento, voz, gamificação, navegação, início e perfil */
(function () {
  const PT = window.PT;

  /* ---------- utilidades ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    if (props) for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "text") el.textContent = v;
      else if (k === "html") el.innerHTML = v;
      else if (k === "style") el.style.cssText = v;
      else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (const kid of kids.flat(Infinity)) {
      if (kid == null || kid === false) continue;
      el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    }
    return el;
  }
  // replaceChildren sem os nulos (senão aparece "null" na tela)
  PT.put = (el, ...kids) => el.replaceChildren(...kids.flat(Infinity).filter((k) => k != null && k !== false));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ICON = {
    speak: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
    slow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16c0-5 3.5-9 8-9s6 3 6 6-2 3-4 3H4z"/><path d="M18 13h2.5a1.5 1.5 0 0 0 0-3H19"/><path d="M7 16v3M13 16v3"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>'
  };
  PT.wave = function () {
    const el = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    el.setAttribute("class", "wave wave-big");
    el.setAttribute("preserveAspectRatio", "none");
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = '<rect width="100%" height="100%" fill="url(#wv)"/>';
    return el;
  };
  function md(s) {
    return esc(s)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\[\[(.+?)\]\]/g, (m, t) => `<button class="say" data-say="${t}">${ICON.speak}${t}</button>`);
  }
  const plain = (s) => String(s || "").replace(/\*\*/g, "");
  // Definição sem a resposta: troca a própria palavra por ___ ("embora seja tarde" → "___ seja tarde").
  // Palavras muito curtas (há, já) só são trocadas dentro do negrito, para não estragar o resto do texto.
  function hideWord(d, ...words) {
    let out = String(d || "");
    for (const w of new Set(words.filter(Boolean))) {
      const src = w.trim().replace(/[?!.]+$/, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
        .replace(/ de$/, " (?:de|da|do|das|dos)").replace(/ em$/, " (?:em|na|no|nas|nos)");
      if (!src) continue;
      const re = new RegExp(`(^|[^\\p{L}\\p{N}])${src}(?![\\p{L}\\p{N}])`, "giu");
      const swap = (t) => t.replace(re, "$1___");
      out = w.trim().length <= 2 ? out.replace(/\*\*.+?\*\*/g, swap) : swap(out);
    }
    return out;
  }
  const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const stripAcc = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const norm = (s) => String(s).toLowerCase().replace(/[.,!?¿¡;:"“”()—–…]/g, " ").replace(/\s+/g, " ").trim();
  const ABBR = { vc: "você", tb: "também", pq: "porque", bjs: "beijos", td: "tudo", hj: "hoje", blz: "beleza", msg: "mensagem", obg: "obrigado", abs: "abraços" };
  const isAbbrev = (s) => /\b(vc|tb|pq|bjs|td|hj|blz|msg|obg|abs)\b|k{3,}/i.test(s);

  const pad = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const dayNum = (key) => { const [y, m, d] = key.split("-").map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
  const keyOf = (n) => new Date(n * 864e5).toISOString().slice(0, 10);
  const todayNum = () => dayNum(dayKey());

  // Ditado: "exact" (igual), "accent" (só acentos ou hifens diferentes), "typo" (uma letra errada numa palavra) ou "wrong".
  const loose = (s) => stripAcc(norm(s)).replace(/[-'’]/g, " ").replace(/\s+/g, " ").trim();
  function oneOff(a, b) {
    const la = a.length, lb = b.length;
    if (Math.abs(la - lb) > 1) return false;
    let i = 0;
    while (i < la && i < lb && a[i] === b[i]) i++;
    if (la === lb) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
    const [s, l] = la < lb ? [a, b] : [b, a];
    return s.slice(i) === l.slice(i + 1);
  }
  function dictCheck(typed, text) {
    if (norm(typed) === norm(text)) return "exact";
    const x = loose(typed), y = loose(text);
    if (x === y) return "accent";
    const xw = x.split(" "), yw = y.split(" ");
    if (xw.length !== yw.length) return "wrong";
    const diff = yw.map((w, i) => i).filter((i) => xw[i] !== yw[i]);
    return diff.length === 1 && yw[diff[0]].length >= 4 && oneOff(xw[diff[0]], yw[diff[0]]) ? "typo" : "wrong";
  }
  // Atalhos de teclado das lições e dos treinos: não valem com um aviso aberto, e o Enter num botão
  // secundário (fechar, voltar, pular) aperta esse botão em vez de avançar.
  const keysOff = (e) => !!document.querySelector(".modal-back") || (e.key === "Enter" && !!(e.target.closest && e.target.closest(".icon-btn, .link, .btn.ghost")));

  Object.assign(PT, { $, h, esc, md, plain, hideWord, ICON, shuffle, pick, stripAcc, norm, isAbbrev, dayKey, dayNum, keyOf, todayNum, dictCheck, keysOff });

  /* ---------- estado ---------- */
  const KEY = "borafalar.v1";
  function fresh() {
    return {
      v: 1, xp: 0, days: {}, lessons: {}, cards: {}, custom: {}, badges: {}, mistakes: {}, points: {},
      stats: { answers: 0, correct: 0, reviews: 0, listenOk: 0, dictOk: 0, msgs: 0, evals: 0, bestCombo: 0, ipaOk: 0 },
      settings: { goal: 150, rate: 1, voice: "", vozIA: "buttery", ptNotes: true, name: "", night: false, music: { on: false, track: "bossa", vol: 0.4 } },
      lastActive: null, updatedAt: 0, resetAt: 0
    };
  }
  function hydrate(o) {
    const f = fresh();
    if (!o || typeof o !== "object") return f;
    const out = { ...f, ...o, stats: { ...f.stats, ...(o.stats || {}) }, settings: { ...f.settings, ...(o.settings || {}) } };
    return out;
  }
  function readLocal() { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; } }
  function writeLocal() { try { localStorage.setItem(KEY, JSON.stringify(PT.S)); } catch (e) { /* sem armazenamento local */ } }
  PT.saveHere = writeLocal;
  PT.S = hydrate(readLocal());
  // Troca o estado sem trocar o objeto: quem guardou uma referência (uma lição aberta, os Ajustes) continua valendo.
  function setState(o) { for (const k of Object.keys(PT.S)) delete PT.S[k]; Object.assign(PT.S, o); }

  // Junta o progresso de dois aparelhos sem perder nada
  function merge(a, b) {
    // Depois de "Apagar todo o progresso", o lado que ainda não sabe disso é descartado (senão o progresso voltaria).
    const ra = a.resetAt || 0, rb = b.resetAt || 0;
    if (ra !== rb) { const kept = hydrate(JSON.parse(JSON.stringify(ra > rb ? a : b))); kept.updatedAt = Date.now(); return kept; }
    const newer = (a.updatedAt || 0) >= (b.updatedAt || 0) ? a : b;
    const out = hydrate(JSON.parse(JSON.stringify(newer)));
    out.xp = Math.max(a.xp || 0, b.xp || 0);
    out.days = {};
    for (const k of new Set([...Object.keys(a.days || {}), ...Object.keys(b.days || {})])) {
      const x = (a.days || {})[k] || {}, y = (b.days || {})[k] || {}, d = {};
      for (const f of new Set([...Object.keys(x), ...Object.keys(y)])) d[f] = Math.max(x[f] || 0, y[f] || 0);
      out.days[k] = d;
    }
    out.lessons = { ...(b.lessons || {}) };
    for (const [k, v] of Object.entries(a.lessons || {})) {
      const w = out.lessons[k];
      out.lessons[k] = !w ? v : { stars: Math.max(v.stars || 0, w.stars || 0), done: Math.max(v.done || 0, w.done || 0) };
    }
    out.cards = { ...(b.cards || {}) };
    for (const [k, v] of Object.entries(a.cards || {})) {
      const w = out.cards[k];
      if (!w || (v.reps || 0) > (w.reps || 0) || ((v.reps || 0) === (w.reps || 0) && (v.due || 0) > (w.due || 0))) out.cards[k] = v;
    }
    out.custom = { ...(b.custom || {}), ...(a.custom || {}) };
    // erros para praticar: vale o registro mais recente de cada um (um erro resolvido fica marcado, não some)
    out.mistakes = { ...(b.mistakes || {}) };
    for (const [k, v] of Object.entries(a.mistakes || {})) { const w = out.mistakes[k]; if (!w || (v.t || 0) >= (w.t || 0)) out.mistakes[k] = v; }
    out.points = { ...(b.points || {}) };
    for (const [k, v] of Object.entries(a.points || {})) { const w = out.points[k]; if (!w || (v.t || 0) >= (w.t || 0)) out.points[k] = v; }
    out.badges = { ...(a.badges || {}) };
    for (const [k, v] of Object.entries(b.badges || {})) out.badges[k] = Math.min(v, out.badges[k] || Infinity);
    for (const k of Object.keys(out.stats)) out.stats[k] = Math.max((a.stats || {})[k] || 0, (b.stats || {})[k] || 0);
    out.updatedAt = Date.now();
    return out;
  }

  const sync = { ref: null, cloud: false, timer: null, writing: false, again: false };
  PT.sync = sync;
  PT.save = function (now) {
    PT.S.updatedAt = Date.now();
    writeLocal();
    clearTimeout(sync.timer);
    sync.timer = setTimeout(flush, now ? 0 : 1500);
  };
  async function flush() {
    if (!sync.ref) return;
    if (sync.writing) { sync.again = true; return; }
    sync.writing = true;
    try { await sync.ref.set(JSON.parse(JSON.stringify(PT.S))); sync.cloud = true; }
    catch (e) {
      if (e && e.code === "unavailable") setTimeout(flush, 2500 + Math.random() * 2500);
      else if (e && (e.code === "revoked" || e.code === "invalid_argument")) { sync.cloud = false; sync.ref = null; }
    } finally {
      sync.writing = false;
      if (sync.again) { sync.again = false; flush(); }
    }
  }
  // Só grava na conta depois de ler o que está lá: sem isso, um progresso vazio poderia cobrir o salvo.
  async function connect(tries = 0) {
    const cl = window.claude;
    if (!cl || typeof cl.use !== "function") return;
    try {
      const [user, db] = await Promise.all([cl.use("user"), cl.use("db")]);
      if (!user || !db) return;
      const uid = await user.id();
      if (!uid) return;
      sync.ref = db.doc("data/users/" + uid + "/progress");
      await pull();
      sync.cloud = true;
      flush();
    } catch (e) {
      sync.cloud = false; sync.ref = null;
      if (tries < 5) setTimeout(() => connect(tries + 1), 4000 * (tries + 1));
    }
  }
  // Busca o que está na conta e junta com o que está aqui. Roda ao abrir e cada vez que a aba volta para a frente,
  // para uma aba aberta há dias não mostrar (nem salvar) um progresso velho.
  const stamp = (s) => JSON.stringify({ ...s, updatedAt: 0 }, (k, v) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map((x) => [x, v[x]])) : v));
  let lastPull = 0;
  async function pull() {
    if (!sync.ref) return;
    lastPull = Date.now();
    const snap = await sync.ref.get();
    // um “não existe” vindo do cache não prova que a conta está vazia
    if (!snap.exists) { if (snap.metadata && snap.metadata.fromCache) throw new Error("sem resposta da conta"); return; }
    const before = stamp(PT.S);
    setState(merge(PT.S, JSON.parse(JSON.stringify(snap.data()))));
    if (stamp(PT.S) === before) return;
    writeLocal();
    PT.applyTheme();
    if (PT.music) PT.music.refresh();
    PT.loadVoices();
    if (!document.body.classList.contains("focus") && !document.querySelector(".modal-back")) PT.go(PT.tab || "inicio");
    PT.updateHeader();
  }
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") { clearTimeout(sync.timer); flush(); return; }
    PT.updateHeader();
    if (sync.ref && Date.now() - lastPull > 20000) pull().then(flush, () => { /* tenta de novo na próxima vez */ });
  });

  // Dia por padrão; noite só quando a pessoa escolhe no Ajustes
  // e o céu das paisagens segue a hora: dia, fim de tarde ou noite
  PT.applyTheme = () => {
    const hr = new Date().getHours(), R = document.documentElement;
    R.setAttribute("data-mode", PT.S.settings.night ? "night" : "day");
    R.setAttribute("data-sky", hr >= 19 || hr < 5 ? "noite" : hr >= 17 || hr < 7 ? "tarde" : "dia");
  };

  /* ---------- voz ---------- */
  const tts = { ok: "speechSynthesis" in window, voices: [], voice: null, voicePT: null };
  PT.tts = tts;
  PT.loadVoices = function () {
    if (!tts.ok) return;
    let all = [];
    try { all = speechSynthesis.getVoices() || []; } catch (e) { /* sem vozes */ }
    tts.voices = all.filter((v) => /^pt/i.test(v.lang));
    const pref = PT.S.settings.voice;
    const br = tts.voices.filter((v) => /pt[-_]BR/i.test(v.lang));
    tts.voice = tts.voices.find((v) => v.voiceURI === pref)
      || br.find((v) => /Luciana|Google|Francisca|Thalita|Natural/i.test(v.name))
      || br[0] || tts.voices[0] || null;
    // voz de Portugal, só para comparar no Guia dos sons
    tts.voicePT = tts.voices.find((v) => /pt[-_]PT/i.test(v.lang)) || null;
    // uma voz de mulher e uma de homem, para os personagens (os aparelhos só dizem o nome da voz)
    const is = (g) => (v) => v && DEV[g].test(v.name), of = (g) => (is(g)(tts.voice) ? tts.voice : br.find(is(g)) || null);
    tts.byG = { f: of("f"), m: of("m") };
  };
  const DEV = { f: /Luciana|Google|Francisca|Thalita|Maria|Fernanda|Camila|Vit[oó]ria|Flo\b|Sandy|Shelley|Grandma/i, m: /Felipe|Ant[oô]nio|Daniel|Ricardo|Eddy|Reed|Rocko|Grandpa/i };
  // Fala com um pequeno atraso (ao abrir um exercício). Só existe uma fala marcada por vez,
  // e sair da tela (PT.hush) cancela a fala marcada e a que está tocando.
  let soon = 0;
  PT.speakSoon = function (text, ms = 250) { clearTimeout(soon); soon = setTimeout(() => PT.speak(text), ms); };
  /* Duas vozes: a do aparelho (palavras soltas, Portugal e reserva) e a do Claude (frases, conversa e histórias).
     A do Claude tem um limite por hora: quando ele acaba, ou quando ela demora, a do aparelho continua do mesmo ponto. */
  const cv = { t: null, denied: false, offUntil: 0, live: 0 }; // live: leituras do Claude pedidas e ainda não terminadas
  PT.claudeVoice = cv;
  PT.CLAUDE_VOICES = ["buttery", "airy", "glassy", "rounded"];
  PT.loadClaudeVoice = function () {
    const cl = window.claude;
    if (cl && typeof cl.use === "function") cl.use("tts").then((t) => { cv.t = t || null; }, () => { /* sem a voz do Claude */ });
  };
  // A voz de um personagem ("f" ou "m"). O Claude não informa qual das vozes dele é de mulher: a pessoa escolhe de
  // ouvido (PT.voicePick ou Ajustes). "" quer dizer a voz do aparelho, que vale para as mulheres até a escolha.
  PT.voiceFor = (g) => { const s = PT.S.settings; return !s.vozIA ? "" : g === "f" ? s.vozF || "" : g === "m" ? s.vozM || "buttery" : s.vozIA; };
  const claudeOk = () => !!(cv.t && !cv.denied && PT.S.settings.vozIA && Date.now() > cv.offUntil);
  let said = 0; // cada fala tem um número: uma fala nova, ou PT.hush, encerra a anterior
  const clean = (text) => String(text).replace(/\b(vc|tb|pq|bjs|td|hj|blz|msg|obg|abs)\b/gi, (m) => ABBR[m.toLowerCase()]).replace(/k{3,}/gi, "rá rá rá");
  /* Para a voz do Claude e espera ela confirmar (no máximo 1 s). Não basta olhar active(): uma leitura recém-pedida ainda
     não aparece ali, e um pedido novo recusado deixa a leitura anterior tocando. */
  const stopClaude = async (force) => {
    if (!cv.t) return;
    try { if (force || cv.live || cv.t.active()) await Promise.race([cv.t.stop(), new Promise((r) => setTimeout(r, 1000))]); } catch (e) { /* nada */ }
  };
  const stopDevice = () => { if (tts.ok) { try { speechSynthesis.cancel(); } catch (e) { /* nada */ } } };
  PT.hush = function () { clearTimeout(soon); said++; stopDevice(); stopClaude(); if (PT.stopListen) PT.stopListen(); };
  function deviceSay(text, opts) {
    return new Promise((resolve) => {
      if (!tts.ok) return resolve(false);
      try {
        const u = new SpeechSynthesisUtterance(clean(text));
        const voice = opts.pt && tts.voicePT ? tts.voicePT : (opts.g && tts.byG && tts.byG[opts.g]) || tts.voice;
        u.lang = voice ? voice.lang : "pt-BR";
        if (voice) u.voice = voice;
        u.rate = (opts.slow ? 0.62 : 0.95) * (PT.S.settings.rate || 1);
        u.onend = () => resolve(true);
        u.onerror = () => resolve(false);
        speechSynthesis.speak(u);
      } catch (e) { resolve(false); }
    });
  }
  // Lê as linhas com a voz do Claude. Devolve true (leu tudo), false (alguém parou) ou o número da linha onde falhou.
  async function claudeSay(lines, opts, me) {
    const t = cv.t;
    let at = 0, started = false, late = false;
    const off = t.onLine(({ id }) => { const [k, n] = String(id || "").split(":"); if (Number(k) === me) { started = true; at = Number(n); } });
    const timer = setTimeout(() => { if (!started && me === said) { late = true; t.stop().catch(() => {}); } }, 7000);
    cv.live++;
    try {
      await t.speak(lines.map((l, i) => ({ text: clean(l.text).slice(0, 2000), voice: l.voice || PT.S.settings.vozIA, id: `${me}:${i}`, gapBeforeMs: 250 })),
        { language: "pt-BR", rate: Math.max(0.7, (opts.slow ? 0.72 : 1) * (PT.S.settings.rate || 1)) });
      return true;
    } catch (e) {
      const c = (e && e.code) || "";
      if (me !== said) return false;
      if (late) { cv.offUntil = Date.now() + 60000; return at; }
      // a pessoa desligou a leitura em voz alta: não insistir com outra voz
      if (c === "not_granted") { cv.denied = true; PT.toast("🔇", "A voz do Claude está desligada. Escolha a voz do aparelho em Ajustes → Vozes e som."); return false; }
      if (c === "stopped" || c === "busy" || (c === "no_gesture" && e.retryAfterMs)) return false;
      if (c === "rate_limited") cv.offUntil = Date.now() + (e.retryAfterMs || 60000);
      else if (c === "unavailable" || c === "upstream_error") cv.offUntil = Date.now() + 120000;
      return at;
    } finally { cv.live--; clearTimeout(timer); off(); }
  }
  // Várias linhas seguidas: [{ text, g? }], g = "f" ou "m" para a voz de um personagem. Resolve com true quando leu tudo.
  // opts.only: é uma amostra de uma voz do Claude; se ela não puder falar agora, avisa em vez de usar a do aparelho.
  PT.speakLines = async function (lines, opts = {}) {
    clearTimeout(soon);
    const me = ++said, btn = opts.btn;
    if (PT.stopListen) PT.stopListen();
    stopDevice();
    if (btn) btn.classList.add("playing");
    try {
      const L = lines.map((l) => ({ ...l, voice: l.voice || PT.voiceFor(l.g) }));
      let claude = !!opts.claude, i = 0;
      const rest = () => { stopClaude(true); PT.toast("⏳", "A voz do Claude está descansando. Tente de novo daqui a pouco."); return false; };
      // a voz do aparelho só começa depois que a do Claude parou
      if (cv.t && (cv.live || cv.t.active()) && !(claude && claudeOk() && L[0].voice)) await stopClaude();
      while (i < L.length) {
        if (me !== said) return false;
        if (claude && L[i].voice && claudeOk()) {
          // as linhas seguidas com voz do Claude vão juntas, numa leitura só
          let end = i; while (end < L.length && L[end].voice) end++;
          const r = await claudeSay(L.slice(i, end), opts, me);
          if (r === false) return false;
          if (r === true) { i = end; continue; }
          if (opts.only) return rest();
          i += r; claude = false;
          await stopClaude(true);
          continue;
        }
        if (opts.only && L[i].voice && !cv.denied) return rest();
        if (!(await deviceSay(L[i].text, { ...opts, g: L[i].g }))) return false;
        i++;
        if (i < L.length) await new Promise((r) => setTimeout(r, 280));
      }
      return me === said;
    } finally { if (btn) btn.classList.remove("playing"); }
  };
  // Uma frase (três palavras ou mais) usa a voz do Claude; uma palavra solta, a do aparelho, que responde na hora.
  PT.speak = (text, opts = {}) => PT.speakLines([{ text, voice: opts.voice, g: opts.g }], { ...opts, claude: !opts.pt && String(text).trim().split(/\s+/).length >= 3 });
  // Pergunta uma vez só qual voz do Claude soa como mulher. null quando não precisa (já escolheu, ou não há voz do Claude).
  PT.voicePick = function () {
    const S = PT.S.settings;
    if (!cv.t || cv.denied || !S.vozIA || S.vozF !== undefined) return null;
    let cur = null;
    const box = h("div", { class: "notice stack", style: "gap:10px" });
    const use = h("button", { class: "btn sm", type: "button", hidden: true });
    const end = (v, msg) => { S.vozF = v; PT.save(); PT.hush(); PT.put(box, h("p", { class: "small" }, msg + " Você pode mudar em Ajustes → Vozes e som.")); };
    const btns = PT.CLAUDE_VOICES.map((v, i) => [v, i + 1]).filter(([v]) => v !== (S.vozM || "buttery")).map(([v, n]) => h("button", { class: "btn ghost sm", type: "button", onclick: (e) => {
      cur = v; use.hidden = false; use.textContent = `Usar a Voz ${n}`;
      PT.speakLines([{ text: "Oi! Eu sou a Ana. Tudo bem com você?", voice: v }], { claude: true, only: true, btn: e.currentTarget });
    } }, `▶ Voz ${n}`));
    use.onclick = () => end(cur, "Pronto! As personagens mulheres vão falar com essa voz.");
    box.append(h("p", {}, h("b", {}, "Qual destas vozes é de mulher? "), "Ouça e escolha a voz das personagens."),
      h("div", { class: "row", style: "gap:8px" }, btns), use,
      h("button", { class: "link small", type: "button", onclick: () => end("", "Certo: elas vão usar a voz do aparelho.") }, "Nenhuma: usar a voz do aparelho"));
    return box;
  };
  PT.speakBtn = function (text, o = {}) {
    const b = h("button", { class: "speak" + (o.lg ? " lg" : ""), type: "button", "aria-label": o.slow ? "Ouvir devagar" : "Ouvir", html: o.slow ? ICON.slow : ICON.speak });
    b.addEventListener("click", (e) => { e.stopPropagation(); PT.speak(typeof text === "function" ? text() : text, { slow: o.slow, voice: o.voice, g: o.g, btn: b }); });
    return b;
  };
  document.addEventListener("click", (e) => {
    const s = e.target.closest("[data-say], [data-say-pt]");
    if (s) { e.preventDefault(); if (s.dataset.sayPt) PT.speak(s.dataset.sayPt, { pt: true }); else PT.speak(s.dataset.say); }
  });

  /* ---------- gamificação ---------- */
  PT.levelOf = (xp) => { let L = 1; while (xp >= 50 * L * (L + 1)) L++; return L; };
  PT.levelBase = (L) => 50 * (L - 1) * L;
  PT.levelName = (L) => PT.LEVEL_NAMES[Math.min(L, PT.LEVEL_NAMES.length) - 1];
  PT.today = () => {
    const k = dayKey();
    const d = PT.S.days[k] || (PT.S.days[k] = { xp: 0, l: 0, r: 0, o: 0, c: 0 });
    return d;
  };
  const active = (n) => ((PT.S.days[keyOf(n)] || {}).xp || 0) >= 10;
  PT.streak = () => {
    let d = todayNum(), n = 0;
    if (!active(d)) d--;
    while (active(d)) { n++; d--; }
    return n;
  };
  const withUnit = (units) => units.flatMap((u) => u.lessons.map((l) => ({ ...l, unit: u })));
  // A trilha principal (que define o seu nível) e os caminhos opcionais de cada nível.
  PT.mainLessons = () => withUnit(PT.UNITS);
  PT.trackLessons = (T) => withUnit(T.units);
  PT.allLessons = () => PT.mainLessons().concat((PT.TRACKS || []).flatMap(PT.trackLessons));
  PT.lessonsDone = () => Object.values(PT.S.lessons).filter((x) => x.done > 0).length;

  const pending = [];
  PT.gain = function (xp, counts = {}) {
    const S = PT.S, k = dayKey(), t = PT.today();
    if (S.lastActive && S.lastActive !== k && dayNum(k) - dayNum(S.lastActive) - 1 >= 3) PT.award("saudade");
    const goal = S.settings.goal, hadGoal = t.xp >= goal, lv0 = PT.levelOf(S.xp);
    S.xp += xp; t.xp += xp;
    for (const [c, v] of Object.entries(counts)) t[c] = (t[c] || 0) + v;
    S.lastActive = k;
    const hr = new Date().getHours();
    if (hr >= 23) PT.award("coruja");
    if (hr < 7) PT.award("madrugador");
    if (!hadGoal && t.xp >= goal) {
      PT.toast("🎯", "Meta do dia batida! Que orgulho!");
      PT.confetti(160);
      PT.award("meta");
    }
    const lv = PT.levelOf(S.xp);
    if (lv > lv0) pending.push({ type: "level", lv });
    PT.checkBadges();
    PT.save();
    PT.updateHeader();
    if (!document.body.classList.contains("focus")) PT.flushPending();
  };
  PT.checkBadges = function () {
    const levelDone = (id) => { const L = PT.LEVELS.find((x) => x.id === id); return !!L && L.units.length > 0 && !L.partial && L.units.every((u) => u.lessons.every((l) => (PT.S.lessons[l.id] || {}).done)); };
    const S = PT.S, n = PT.lessonsDone(), st = S.stats, sk = PT.streak(), lv = PT.levelOf(S.xp);
    const allDone = (ls) => ls.length > 0 && ls.every((l) => (S.lessons[l.id] || {}).done);
    const rules = {
      primeira: n >= 1, cinco: n >= 5, quinze: n >= 15, trilha: allDone(PT.mainLessons()),
      nivelA1: levelDone("A1"), nivelA2: levelDone("A2"),
      dias3: sk >= 3, dias7: sk >= 7, dias30: sk >= 30,
      cartoes50: st.reviews >= 50, cartoes500: st.reviews >= 500,
      ouvido: st.listenOk >= 25, ditado: st.dictOk >= 20,
      papo1: st.msgs >= 1, papo50: st.msgs >= 50, avaliacao: st.evals >= 1, foneticista: (st.ipaOk || 0) >= 20,
      nivel5: lv >= 5, nivel10: lv >= 10
    };
    for (const T of PT.TRACKS || []) if (T.badge) rules[T.badge] = allDone(PT.trackLessons(T));
    for (const [id, ok] of Object.entries(rules)) if (ok) PT.award(id);
  };
  PT.award = function (id) {
    if (PT.S.badges[id]) return;
    const b = PT.BADGES.find((x) => x.id === id);
    if (!b) return;
    PT.S.badges[id] = Date.now();
    PT.toast(b.e, "Conquista: " + b.t);
    PT.confetti(70);
    PT.save();
  };
  PT.flushPending = function () {
    const p = pending.shift();
    if (!p) return;
    if (p.type === "level") {
      PT.confetti(200);
      const close = PT.modal(h("div", { class: "stack", style: "align-items:center;text-align:center" },
        h("div", { class: "level-dog", html: PT.caramelo("oculos") }),
        h("div", { class: "label" }, "Subiu de nível!"),
        h("div", { class: "level-hero", style: "flex-direction:column" },
          h("div", { class: "lv", style: "width:110px;height:110px;font-size:3rem;border-radius:30px" }, p.lv),
          h("h1", {}, PT.levelName(p.lv))),
        h("p", { class: "muted" }, "Continue assim. Cada dia de estudo conta!"),
        h("button", { class: "btn block", onclick: () => close() }, "Bora continuar!")
      ), { onClose: () => PT.flushPending() });
    }
  };

  /* ---------- toasts, confete e modais ---------- */
  PT.toast = function (emoji, text, ms = 2800) {
    const t = h("div", { class: "toast" }, h("span", { class: "e" }, emoji), h("span", {}, text));
    $("#toasts").append(t);
    setTimeout(() => t.remove(), ms);
  };
  let parts = [], raf = 0;
  PT.confetti = function (n = 120) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const c = $("#confetti"), ctx = c.getContext("2d"), dpr = window.devicePixelRatio || 1;
    c.width = innerWidth * dpr; c.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cols = ["#D4451B", "#FFC72E", "#0B7A57", "#1C9FB4", "#EE7FA3", "#FFFFFF", "#DB9A4E"];
    for (let i = 0; i < n; i++) parts.push({
      x: innerWidth / 2 + (Math.random() - 0.5) * 160, y: innerHeight * 0.4,
      vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 13 - 5, w: Math.random() * 7 + 5, hh: Math.random() * 5 + 3,
      c: pick(cols), paw: Math.random() < 0.22, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.4
    });
    if (raf) return;
    const step = () => {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      parts = parts.filter((p) => p.y < innerHeight + 20);
      for (const p of parts) {
        p.vy += 0.32; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.a += p.va;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c;
        if (p.paw) for (const [x, y, r] of [[0, 3, 5], [-6, -2, 2.5], [-2.2, -5.5, 2.5], [2.2, -5.5, 2.5], [6, -2, 2.5]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
        else ctx.fillRect(-p.w / 2, -p.hh / 2, p.w, p.hh);
        ctx.restore();
      }
      if (parts.length) raf = requestAnimationFrame(step);
      else { raf = 0; ctx.clearRect(0, 0, innerWidth, innerHeight); }
    };
    raf = requestAnimationFrame(step);
  };
  PT.modal = function (content, o = {}) {
    const back = h("div", { class: "modal-back" });
    const box = h("div", { class: "modal", role: "dialog", "aria-modal": "true" }, content);
    back.append(box);
    let closed = false;
    const onKey = (e) => { if (e.key === "Escape") close(); };
    function close() {
      if (closed) return; closed = true;
      back.remove(); document.removeEventListener("keydown", onKey);
      if (o.onClose) o.onClose();
    }
    back.addEventListener("click", (e) => { if (e.target === back) close(); });
    document.addEventListener("keydown", onKey);
    document.body.append(back);
    const f = box.querySelector("button, input, select, textarea");
    if (f) setTimeout(() => f.focus({ preventScroll: true }), 30);
    return close;
  };
  // Confirmação dentro da página (o visualizador bloqueia confirm())
  PT.confirm = function (title, text, yes, onYes) {
    const close = PT.modal(h("div", { class: "stack" },
      h("h2", {}, title), h("p", { class: "muted" }, text),
      h("div", { class: "grid2" },
        h("button", { class: "btn ghost", onclick: () => close() }, "Cancelar"),
        h("button", { class: "btn bad", onclick: () => { close(); onYes(); } }, yes))));
  };

  /* ---------- cabeçalho e navegação ---------- */
  PT.updateHeader = function () {
    PT.applyTheme();
    const S = PT.S, t = PT.today(), goal = S.settings.goal, sk = PT.streak();
    const st = $("#chip-streak");
    st.querySelector(".num").textContent = sk;
    st.classList.toggle("on", sk > 0);
    const frac = Math.min(1, t.xp / goal), C = 2 * Math.PI * 8;
    $("#chip-goal").innerHTML = `<svg class="ring" viewBox="0 0 22 22" style="transform:rotate(-90deg)"><circle class="track" cx="11" cy="11" r="8"/><circle class="fill" cx="11" cy="11" r="8" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - frac)}"/></svg><span>${t.xp}<span class="muted goal-max">/${goal}</span></span>`;
    $("#chip-level").textContent = "Nv " + PT.levelOf(S.xp);
  };
  PT.views = {};
  // Cinco abas, uma tarefa cada: Hoje (inicio), Trilha, Praticar, Conversa e Guia (estudo).
  // As outras telas moram dentro de uma delas; PARENT diz qual botão fica aceso.
  const PARENT = { cartoes: "praticar", tutor: "praticar", sons: "estudo", gram: "estudo" };
  const OLD = { ouvir: "praticar" }; // endereços de versões antigas
  // Para onde volta um treino: para o Hoje, se saiu dele; se não, para a tela indicada.
  PT.from = (tab) => (PT.tab === "inicio" ? "inicio" : tab);
  PT.backLink = (tab, label) => h("button", { class: "link small", type: "button", style: "text-decoration:none;align-self:flex-start", onclick: () => PT.go(tab) }, "← " + label);
  // Uma linha de lista que abre alguma coisa. o: { e, t, sub, go, done, off }
  PT.rowBtn = (o) => h("button", { class: "lrow" + (o.done ? " done" : ""), type: "button", onclick: o.go, disabled: !!o.off },
    h("span", { class: "e", "aria-hidden": "true" }, o.e),
    h("span", { class: "tx" }, h("b", {}, o.t), o.sub ? h("small", {}, o.sub) : null),
    o.done ? h("span", { class: "tick", role: "img", "aria-label": "Feito" }, "✓") : h("span", { class: "chev", "aria-hidden": "true", html: ICON.chev }));
  PT.go = function (tab, arg) {
    if (OLD[tab]) tab = OLD[tab];
    if (PT.cleanup) { try { PT.cleanup(); } catch (e) { /* nada */ } PT.cleanup = null; }
    PT.hush();
    document.body.classList.remove("focus");
    if (!PT.views[tab]) tab = "inicio";
    PT.tab = tab;
    document.body.dataset.tab = tab;
    const v = $("#view");
    PT.put(v);
    PT.views[tab](v, arg);
    const navTab = PARENT[tab] || tab;
    document.querySelectorAll(".nav button").forEach((b) => { if (b.dataset.tab === navTab) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
    try { if (location.hash.slice(1) !== tab) history.replaceState(null, "", "#" + tab); } catch (e) { /* sem histórico */ }
    window.scrollTo(0, 0);
    PT.updateHeader();
    PT.flushPending();
  };
  PT.focus = function (render) {
    if (PT.cleanup) { try { PT.cleanup(); } catch (e) { /* nada */ } PT.cleanup = null; }
    PT.hush();
    document.body.classList.add("focus");
    const v = $("#view");
    PT.put(v);
    render(v);
    window.scrollTo(0, 0);
  };

  /* ---------- ajustes ---------- */
  // Uma janela com duas páginas: os ajustes gerais e "Vozes e som". page: "vozes" abre direto na segunda.
  PT.openSettings = function (page) {
    const S = PT.S;
    const seg = (opts, cur, set) => h("div", { class: "seg" }, opts.map(([val, label]) => {
      const b = h("button", { type: "button", "aria-pressed": String(val === cur) }, label);
      b.onclick = () => { set(val); b.parentNode.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); PT.save(); PT.updateHeader(); };
      return b;
    }));
    const field = (label, ...kids) => h("div", { class: "field" }, h("span", { class: "label" }, label), ...kids);
    const closeBtn = () => h("button", { class: "icon-btn", type: "button", "aria-label": "Fechar", html: ICON.close, onclick: () => close() });
    const RATES = [[0.8, "Lenta"], [1, "Normal"], [1.15, "Rápida"]];
    const voiceName = (v) => (v ? `Claude · Voz ${PT.CLAUDE_VOICES.indexOf(v) + 1}` : "A voz do aparelho");
    const box = h("div", { class: "stack", style: "gap:18px" });
    const show = (draw, first) => {
      PT.hush();
      PT.put(box, draw());
      if (first) return;
      const m = box.closest(".modal"), f = box.querySelector("button");
      if (m) m.scrollTop = 0;
      if (f) f.focus({ preventScroll: true });
    };

    /* ---- página 1 ---- */
    function general() {
      const name = h("input", { id: "set-name", type: "text", maxlength: "30", value: S.settings.name, placeholder: "Como quer ser chamado?" });
      name.oninput = () => { S.settings.name = name.value.trim(); PT.save(); };
      const resetBox = h("div", {});
      const resetBtn = h("button", { class: "link", type: "button", style: "color:var(--bad)" }, "Apagar todo o progresso");
      resetBtn.onclick = () => {
        PT.put(resetBox, h("div", { class: "notice stack", style: "gap:10px" },
          h("b", {}, "Tem certeza? Isso apaga XP, cartões e conquistas."),
          h("div", { class: "grid2" },
            h("button", { class: "btn ghost sm", onclick: () => PT.put(resetBox, resetBtn) }, "Cancelar"),
            h("button", { class: "btn bad sm", onclick: () => { const keep = PT.S.settings; setState({ ...fresh(), settings: keep, resetAt: Date.now() }); PT.save(true); close(); PT.go("inicio"); PT.toast("🧹", "Progresso apagado."); } }, "Apagar tudo"))));
      };
      resetBox.append(resetBtn);
      const rate = (RATES.find(([v]) => v === S.settings.rate) || RATES[1])[1].toLowerCase();
      const voice = !tts.ok ? "Este navegador não fala" : !tts.voices.length ? "⚠️ Falta uma voz em português" : `${cv.t ? voiceName(S.settings.vozIA) : "A voz do aparelho"} · velocidade ${rate}`;
      return [
        h("div", { class: "row" }, h("h2", { style: "margin-right:auto" }, "Ajustes"), closeBtn()),
        h("label", { class: "field" }, h("span", { class: "label" }, "Seu nome (opcional)"), name),
        field("Meta diária", seg([[50, "Leve · 50"], [100, "Normal · 100"], [150, "Sério · 150"], [250, "Intenso · 250"]], S.settings.goal, (v) => (S.settings.goal = v)),
          h("span", { class: "small muted" }, "Para 30 minutos por dia, 150 XP é um bom alvo.")),
        field("Aparência", seg([[false, "☀️ Dia"], [true, "🌙 Noite"]], S.settings.night, (v) => { S.settings.night = v; PT.applyTheme(); })),
        field("Diferenças de Portugal 🇵🇹", seg([[true, "Mostrar"], [false, "Esconder"]], S.settings.ptNotes, (v) => (S.settings.ptNotes = v))),
        h("div", { class: "lrows" }, PT.rowBtn({ e: "🔊", t: "Vozes e som", sub: voice, go: () => show(voices) })),
        h("p", { class: "small muted" }, sync.cloud
          ? "☁️ Seu progresso fica salvo na sua conta e aparece em qualquer aparelho."
          : "💾 Seu progresso fica salvo só neste navegador."),
        resetBox
      ];
    }

    /* ---- página 2: Vozes e som ---- */
    function voices() {
      const AMOSTRA = "Oi! Tudo bem com você?";
      const pickRow = (sel, play) => { const b = h("button", { class: "speak", type: "button", "aria-label": "Ouvir", html: ICON.speak }); b.onclick = () => play(b); return h("div", { class: "row", style: "flex-wrap:nowrap" }, sel, b); };
      const select = (id, cur, device) => h("select", { id }, [...PT.CLAUDE_VOICES, ...(device ? [""] : [])].map((v) => h("option", { value: v, selected: v === cur }, voiceName(v))));
      let claude = null, device;
      if (cv.t) {
        const ps = select("set-vozia", S.settings.vozIA || "", true);
        const playP = (btn) => PT.speakLines([{ text: AMOSTRA }], { claude: true, only: true, btn });
        ps.onchange = () => { S.settings.vozIA = ps.value; cv.denied = false; PT.save(); playP(); };
        const who = (g, key, label) => {
          const cs = select("set-" + key.toLowerCase(), g === "m" ? S.settings.vozM || "buttery" : S.settings.vozF || "", g === "f");
          const play = (btn) => PT.speakLines([{ text: AMOSTRA, g }], { claude: true, only: true, btn });
          cs.onchange = () => { S.settings[key] = cs.value; PT.save(); play(); };
          return h("label", { class: "field" }, h("span", { class: "label" }, label), pickRow(cs, play));
        };
        claude = [
          h("label", { class: "field" }, h("span", { class: "label" }, "Frases e narração"), pickRow(ps, playP)),
          who("f", "vozF", "Personagens mulheres"),
          who("m", "vozM", "Personagens homens")
        ];
      }
      if (tts.voices.length) {
        const sel = h("select", { id: "set-voice" }, tts.voices.map((v) => h("option", { value: v.voiceURI, selected: tts.voice && v.voiceURI === tts.voice.voiceURI }, `${v.name} (${v.lang})`)));
        sel.onchange = () => { S.settings.voice = sel.value; PT.loadVoices(); PT.save(); PT.speakLines([{ text: AMOSTRA }]); };
        device = h("label", { class: "field" }, h("span", { class: "label" }, "Voz do aparelho"), pickRow(sel, (btn) => PT.speakLines([{ text: AMOSTRA }], { claude: false, btn })),
          h("span", { class: "small muted" }, cv.t ? "Fala as palavras soltas, e continua as frases se a voz do Claude chegar ao limite da hora." : "Fala as palavras e as frases."));
      } else {
        device = h("div", { class: "notice" }, tts.ok
          ? "Não encontrei uma voz em português neste aparelho. Instale uma voz em português (Brasil) nas configurações do sistema para ouvir a pronúncia certa."
          : "Este navegador não fala. Os exercícios de áudio ficam escondidos.");
      }
      return [
        h("div", { class: "row", style: "flex-wrap:nowrap" },
          h("button", { class: "icon-btn", type: "button", "aria-label": "Voltar para os Ajustes", html: ICON.back, onclick: () => show(general) }),
          h("h2", { style: "margin-right:auto" }, "Vozes e som"), closeBtn()),
        field("Velocidade", seg(RATES, S.settings.rate, (v) => (S.settings.rate = v))),
        claude, device,
        h("button", { class: "btn ghost block", type: "button", onclick: () => { close(); PT.startVoiceTest(); } }, "🎙 Teste de voz")
      ];
    }

    show(page === "vozes" ? voices : general, true);
    const close = PT.modal(box, { onClose: () => PT.hush() });
  };

  /* ---------- início ---------- */
  function greeting() {
    const hr = new Date().getHours();
    const g = hr < 12 ? "Bom dia" : hr < 18 ? "Boa tarde" : "Boa noite";
    return PT.S.settings.name ? `${g}, ${PT.S.settings.name}!` : `${g}!`;
  }
  PT.nextLesson = function () {
    const all = PT.mainLessons();
    return all.find((l) => !(PT.S.lessons[l.id] || {}).done)
      || all.slice().sort((a, b) => (PT.S.lessons[a.id].stars || 0) - (PT.S.lessons[b.id].stars || 0))[0];
  };
  const PAW = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><ellipse cx="12" cy="16" rx="5.500" ry="4.500"/><ellipse cx="4.800" cy="11" rx="2.200" ry="3"/><ellipse cx="9.200" cy="6.400" rx="2.200" ry="3"/><ellipse cx="14.800" cy="6.400" rx="2.200" ry="3"/><ellipse cx="19.200" cy="11" rx="2.200" ry="3"/></svg>';
  const PIN = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a7.500 7.500 0 0 0-7.500 7.500C4.500 15 12 22 12 22s7.500-7 7.500-12.500A7.500 7.500 0 0 0 12 2zm0 10.500a3 3 0 1 1 0-6 3 3 0 0 1 0 6z"/></svg>';
  PT.pin = (name) => h("span", { class: "place" }, h("span", { html: PIN }), name);
  function weekStrip() {
    const tn = todayNum(), goal = PT.S.settings.goal;
    return h("div", { class: "week" }, Array.from({ length: 7 }, (_, i) => {
      const n = tn - 6 + i, d = PT.S.days[keyOf(n)] || {}, xp = d.xp || 0;
      const wd = new Date(n * 864e5).getUTCDay();
      return h("div", { class: "d" + (i === 6 ? " today" : "") },
        h("span", { class: "dot" + (xp >= goal ? " met" : xp >= 10 ? " act" : ""), title: `${xp} XP` }, xp >= 10 ? h("span", { class: "paw", html: PAW }) : ""),
        PT.WEEKDAYS[wd]);
    }));
  }
  PT.views.inicio = function (root) {
    const S = PT.S, t = PT.today(), goal = S.settings.goal, sk = PT.streak();
    const frac = Math.min(1, t.xp / goal), C = 2 * Math.PI * 42;
    const phrase = PT.PHRASES[todayNum() % PT.PHRASES.length];
    const nl = PT.nextLesson(), again = !!(S.lessons[nl.id] || {}).done;
    const counts = PT.srs.counts(), reviewN = counts.due + counts.fresh;
    const wrong = PT.mistakes.pending().length, weak = PT.points.pending().length;
    // o treino de ouvido do dia alterna, para variar
    const ear = todayNum() % 2 ? { t: "Ditado", go: PT.startDictation } : { t: "Pares mínimos", go: PT.startPairs };

    const plan = [
      { e: "🃏", t: "Revisar cartões", sub: reviewN ? `${reviewN} para hoje` : counts.total ? "Tudo em dia" : "Faça uma lição antes",
        done: t.r >= 20 || (t.r > 0 && reviewN === 0), go: () => (reviewN ? PT.startReview() : PT.go("cartoes")) },
      { e: "👂", t: "Treinar o ouvido", sub: `${ear.t} · ≈ 5 min`, done: t.o >= 8, go: ear.go, off: !tts.ok },
      { e: "💬", t: "Conversar com a IA", sub: "≈ 10 min", done: t.c >= 6, go: () => PT.go("conversa") }
    ];
    const lesson = t.l >= 1, all = lesson && plan.every((p) => p.done);
    // Só aparece quando tem o que praticar; não conta no plano.
    const extra = wrong ? { e: "🎯", t: "Meus erros", sub: wrong === 1 ? "1 para praticar" : `${wrong} para praticar`, go: PT.startMistakes }
      : weak ? { e: "🧑‍🏫", t: "Seu tutor", sub: weak === 1 ? "1 ponto fraco para treinar" : `${weak} pontos fracos para treinar`, go: () => PT.go("tutor") } : null;

    // A paisagem é a parada da próxima lição; o Caramelo fala da sua meta, da sequência ou da saudade.
    const place = PT.placeOf(nl.unit, PT.UNITS.findIndex((u) => u.id === nl.unit.id));
    const [mood, says] = PT.dogSays({ goalMet: t.xp >= goal, started: S.xp > 0, away: sk === 0 && t.xp === 0 && S.xp > 0, hour: new Date().getHours(), xp: t.xp, left: goal - t.xp, streak: sk, place: place.name });

    const goalBox = h("section", { class: "panel goal", "aria-label": "Meta de hoje" },
        h("div", { class: "big-ring", html: `<svg viewBox="0 0 100 100"><circle class="track" cx="50" cy="50" r="42"/><circle class="fill" cx="50" cy="50" r="42" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - frac)}"/></svg><div class="mid"><div>${t.xp}<small>de ${goal}</small></div></div>` }),
        h("div", {},
          h("h2", {}, t.xp >= goal ? "Meta batida! 🎉" : `Faltam ${goal - t.xp} XP hoje`),
          h("p", { class: "muted small" }, sk > 0 ? `🔥 ${sk} ${sk === 1 ? "dia seguido" : "dias seguidos"}` : "Estude hoje para começar uma sequência."),
          weekStrip()));

    root.append(h("div", { class: "stack hoje" },
      h("section", { class: "hero" },
        h("div", { class: "hero-pic", html: PT.scene(place.id, "hero") }),
        h("div", { class: "hero-in" }, h("h1", {}, greeting()), PT.dogTalk(mood, says), PT.pin(place.name))),

      h("section", { class: "next-card", style: `--u:${nl.unit.c}` },
        h("div", {},
          h("div", { class: "label" }, again ? "Praticar de novo" : lesson ? "✓ Lição de hoje feita · Próxima" : `Próxima lição · ${nl.unit.lvl} · ${nl.unit.t}`),
          h("h2", {}, nl.t),
          h("button", { class: "btn", onclick: () => PT.startLesson(nl.id) }, again ? "Praticar" : "Começar lição")),
        h("div", { class: "e", "aria-hidden": "true" }, nl.e)),

      goalBox,

      h("section", { class: "stack", style: "gap:8px" },
        h("div", { class: "row" }, h("h2", { style: "margin-right:auto" }, "Depois da lição"),
          all ? h("span", { class: "small muted" }, "Plano de hoje completo ✓") : null),
        h("div", { class: "lrows" }, plan.map(PT.rowBtn), extra ? PT.rowBtn(extra) : null)),

      h("div", { class: "phrase" }, PT.speakBtn(phrase[0]),
        h("div", {}, h("div", { class: "label" }, "Frase do dia"), h("q", {}, phrase[0]), h("div", { class: "small muted" }, phrase[1])))
    ));
  };

  /* ---------- perfil ---------- */
  // arg: qual mural mostrar (o cartão "Você ganhou um azulejo!" abre direto no mural da lição)
  PT.views.perfil = function (root, arg) {
    const S = PT.S, L = PT.levelOf(S.xp), base = PT.levelBase(L), next = PT.levelBase(L + 1);
    const tn = todayNum(), goal = S.settings.goal, sk = PT.streak(), words = PT.srs.counts().words;
    const lessons = Object.values(S.lessons).filter((l) => l.done).length;
    const heat = h("div", { class: "heat", role: "img", "aria-label": "Últimos 28 dias" }, Array.from({ length: 28 }, (_, i) => {
      const xp = ((S.days[keyOf(tn - 27 + i)] || {}).xp) || 0;
      return h("i", { class: xp >= goal ? "l3" : xp >= goal / 2 ? "l2" : xp >= 10 ? "l1" : "", title: `${keyOf(tn - 27 + i)}: ${xp} XP` });
    }));
    const stat = (n, one, many) => h("div", { class: "stat" }, h("b", {}, n), h("span", {}, n === 1 ? one : many));
    // as que você já ganhou (a mais nova primeiro) aparecem; as outras ficam num grupo fechado, com o que falta fazer
    const got = PT.BADGES.filter((b) => S.badges[b.id]).sort((a, b) => S.badges[b.id] - S.badges[a.id]), miss = PT.BADGES.filter((b) => !S.badges[b.id]);
    root.append(h("div", { class: "stack", style: "gap:20px" },
      PT.backLink("inicio", "Hoje"),
      h("section", { class: "panel stack" },
        h("div", { class: "level-hero" }, h("div", { class: "lv" }, L),
          h("div", { style: "flex:1" }, h("div", { class: "label" }, "Nível " + L), h("h1", {}, PT.levelName(L)),
            h("p", { class: "small muted num" }, `${S.xp} XP · faltam ${next - S.xp} para o nível ${L + 1}`))),
        h("div", { class: "bar" }, h("i", { style: `width:${((S.xp - base) / (next - base)) * 100}%` }))),
      h("div", { class: "stat-row" }, stat(sk, "dia seguido", "dias seguidos"), stat(lessons, "lição feita", "lições feitas"), stat(words, "palavra", "palavras")),
      PT.mural(arg),
      h("section", { class: "stack", style: "gap:8px" },
        h("div", { class: "row", style: "align-items:baseline" }, h("h2", { style: "margin-right:auto" }, "Últimos 28 dias"), h("span", { class: "small muted" }, "Dourado: meta batida")), heat),
      h("section", { class: "stack", style: "gap:10px" },
        h("div", { class: "row", style: "align-items:baseline" }, h("h2", { style: "margin-right:auto" }, "Conquistas"), h("span", { class: "lv-count" }, `${got.length}/${PT.BADGES.length}`)),
        got.length ? h("div", { class: "badges" }, got.map((b) => h("button", { class: "badge", type: "button", title: b.d, onclick: () => PT.toast(b.e, b.d) }, h("span", { class: "e", "aria-hidden": "true" }, b.e), h("b", {}, b.t)))) : null,
        miss.length ? h("details", { class: "wgroup" },
          h("summary", {}, h("h3", { style: "flex:1" }, miss.length === 1 ? "Falta 1" : `Faltam ${miss.length}`), h("span", { class: "chev", "aria-hidden": "true", html: ICON.chev })),
          h("div", { class: "misses" }, miss.map((b) => h("div", {}, h("span", { class: "e", "aria-hidden": "true" }, b.e), h("span", {}, h("b", {}, b.t), h("small", {}, b.d)))))) : null)
    ));
    if (arg) requestAnimationFrame(() => { const m = $("#mural"), t = $(".top"); if (m) window.scrollTo(0, m.getBoundingClientRect().top + scrollY - (t ? t.offsetHeight : 0) - 24); });
  };

  /* ---------- início do app ---------- */
  PT.applyTheme();
  PT.boot = function () {
    document.querySelectorAll(".nav button").forEach((b) => (b.onclick = () => PT.go(b.dataset.tab)));
    $("#brand").onclick = () => PT.go("inicio");
    $("#chip-level").onclick = () => PT.go("perfil");
    $("#btn-settings").onclick = () => PT.openSettings();
    PT.loadVoices();
    PT.loadClaudeVoice();
    if (PT.tutorBoot) PT.tutorBoot();
    if (tts.ok) { try { speechSynthesis.addEventListener("voiceschanged", PT.loadVoices); } catch (e) { speechSynthesis.onvoiceschanged = PT.loadVoices; } }
    PT.go((location.hash || "").slice(1) || "inicio");
    if (PT.music) PT.music.init();
    connect();
  };
})();
