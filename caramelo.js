/* Caramelo (o vira-lata que viaja com você) e as paisagens das paradas. Tudo é desenhado aqui em SVG.
   PT.caramelo(humor) → SVG do cachorro. Humores: "oi", "feliz", "oculos", "curioso", "triste", "sono".
   PT.placeOf(unidade, i) → { id, name, short }. PT.scene(id, "hero" | "pic") → SVG da paisagem. */
(function () {
  const PT = window.PT;

  /* ---------- o cachorro ---------- */
  const EYES = {
    oi: '<circle cx="41" cy="31" r="4"/><circle cx="63" cy="31" r="4"/><circle cx="42.400" cy="29.600" r="1.400" fill="#fff"/><circle cx="64.400" cy="29.600" r="1.400" fill="#fff"/><path class="ln br" d="M36 22q4-3 8-1m16 0q4-2 8 1"/>',
    feliz: '<path class="ln" d="M36 33q5-7 10 0m12 0q5-7 10 0"/><path class="ln br" d="M36 22q4-3 8-1m16 0q4-2 8 1"/>',
    triste: '<circle cx="41" cy="33" r="4"/><circle cx="63" cy="33" r="4"/><circle cx="42.400" cy="31.400" r="1.400" fill="#fff"/><circle cx="64.400" cy="31.400" r="1.400" fill="#fff"/><path class="ln br" d="M35 26q5-1 8-5m18 0q3 4 8 5"/>',
    sono: '<path class="ln" d="M36 32q5 4 10 0m12 0q5 4 10 0"/><path class="ln br" d="M36 24h8m16 0h8"/>',
    oculos: '<path d="M31 25h42l-2 9q-1 5-7 5h-2q-6 0-7-6h-6q-1 6-7 6h-2q-6 0-7-5z" fill="#20262B"/><path d="M36 29l5-1m17 1l5-1" stroke="#fff" stroke-width="2" stroke-linecap="round"/>'
  };
  EYES.curioso = EYES.oi;
  const MOUTH = {
    oi: '<path d="M46 50q6 16 12 0z" fill="#F0627A"/><path class="ln" d="M52 43v5m0 0q-6 6-11 1m11-1q6 6 11 1"/>',
    triste: '<path class="ln" d="M52 43v5m-7 5q7-7 14 0"/>',
    sono: '<path class="ln" d="M52 43v5m-5 2q5 3 10 0"/>',
    curioso: '<path class="ln" d="M52 43v5m-6 1q6 5 12 0"/>'
  };
  // O que ele usa em cada tela: fones, óculos de leitura, capelo de formatura (na cabeça), um cartão ou um balão (à parte).
  const HAT = {
    fones: '<path d="M25 34C22 2 82 2 79 34" fill="none" stroke="#D4451B" stroke-width="5"/><rect x="17" y="27" width="13" height="20" rx="6" fill="#D4451B"/><rect x="74" y="27" width="13" height="20" rx="6" fill="#D4451B"/>',
    leitura: '<g fill="rgba(255,255,255,.35)" stroke="#34210F" stroke-width="2.600"><circle cx="41" cy="31" r="8.500"/><circle cx="63" cy="31" r="8.500"/><path d="M49.500 30q2.500-2 5 0" fill="none"/></g>',
    capelo: '<path d="M36 10v9q16 7 32 0v-9z" fill="#34506B"/><path d="M52-3l32 11-32 11L20 8z" fill="#20364C"/><path d="M52 8l25 4v11" fill="none" stroke="#FFC72E" stroke-width="2.200"/><circle cx="77" cy="25" r="3" fill="#FFC72E"/>'
  };
  const HOLD = {
    cartao: '<g transform="translate(52 91) rotate(-7)"><rect x="-15" y="-17" width="30" height="34" rx="5" fill="#fff" stroke="#34210F" stroke-width="2"/><path d="M0 9C-14-1-7-10 0-4 7-10 14-1 0 9z" fill="#D4451B"/></g>',
    papo: '<path d="M80 2h24q6 0 6 6v10q0 6-6 6H92l-8 7v-7h-4q-6 0-6-6V8q0-6 6-6z" fill="#fff" stroke="#34210F" stroke-width="2"/><g fill="#D4451B"><circle cx="84" cy="13" r="2.300"/><circle cx="92" cy="13" r="2.300"/><circle cx="100" cy="13" r="2.300"/></g>'
  };
  const headOf = (mood, prop) => `<g class="head"><ellipse cx="52" cy="36" rx="28" ry="25" fill="#DB9A4E"/><path class="ear" d="M28 18C10 18 6 44 16 54c10-4 12-18 18-30z" fill="#9E5D26"/><path class="ear r" d="M76 18c18 0 22 26 12 36-10-4-12-18-18-30z" fill="#9E5D26"/>
<ellipse cx="52" cy="46" rx="16" ry="12" fill="#F6D49E"/>${MOUTH[mood] || MOUTH.oi}<ellipse cx="52" cy="40" rx="6" ry="4.200" fill="#2A1A10"/><g fill="#2A1A10">${EYES[mood] || EYES.oi}</g>${HAT[prop] || ""}</g>`;
  PT.caramelo = (mood = "oi", prop) => `<svg class="dog dog-${mood}" viewBox="0 0 108 114" aria-hidden="true">
<g class="tail"><path d="M74 90C96 86 100 66 91 56" fill="none" stroke="#C5803A" stroke-width="10" stroke-linecap="round"/></g>
<path d="M27 108C22 72 36 56 52 56s31 16 26 52z" fill="#DB9A4E"/><ellipse cx="52" cy="82" rx="13" ry="18" fill="#F6D49E"/>
<rect x="33" y="84" width="13" height="25" rx="6.500" fill="#E3A65C"/><rect x="58" y="84" width="13" height="25" rx="6.500" fill="#E3A65C"/><ellipse cx="39.500" cy="107" rx="8" ry="4.500" fill="#F6D49E"/><ellipse cx="64.500" cy="107" rx="8" ry="4.500" fill="#F6D49E"/>
<path d="M36 60q16 9 32 0" fill="none" stroke="#D4451B" stroke-width="6" stroke-linecap="round"/><circle cx="52" cy="69" r="4.500" fill="#FFC72E"/>
${headOf(mood, prop)}${HOLD[prop] || ""}
${mood === "sono" ? '<text class="zz" x="84" y="22" font-size="17">z</text><text class="zz b" x="95" y="10" font-size="12">z</text>' : ""}</svg>`;

  /* ---------- as paisagens ---------- */
  // Desenho em 400 × 250. O chão e o horizonte seguem muito além das bordas, para cobrir telas largas.
  // As cores com classe (s-…) mudam no modo noite; o resto fica dentro de .lm, que escurece à noite.
  const wide = (cls, y, hh) => `<rect class="${cls}" x="-1600" y="${y}" width="3600" height="${hh}"/>`;
  const waves = (cls, y, step, amp, bottom) => { let d = `M-1600 ${y}`; for (let x = -1600; x < 2000; x += step) d += `q${step / 2} ${-amp * 2} ${step} 0`; return `<path class="${cls}" d="${d}V${bottom}H-1600z"/>`; };
  // repete um desenho de 400 em 400, à esquerda e à direita (e no meio, se mid)
  const around = (f, mid) => [-3, -2, -1, 0, 1, 2, 3].filter((k) => k || mid).map((k) => `<g transform="translate(${k * 400} 0)">${f(k + 3)}</g>`).join("");
  const sand = '<path class="s-sand" d="M-1600 224q100-12 200 0t200 0 200 0 200 0 200 0 200 0 200 0 200 0 200 0 200 0 200 0 200 0 200 0 200 0 200 0 200 0 200 0 200 0V262H-1600z"/>';
  const sky = around(() => '<g class="s-cloud"><path d="M70 46q2-16 18-14 8-14 22-6 14-4 16 10 12 0 12 10z"/><path d="M262 88q2-10 12-9 6-9 15-4 10-2 11 7 8 0 8 6z"/></g><g class="s-star"><circle cx="40" cy="30" r="1.600"/><circle cx="118" cy="62" r="1.300"/><circle cx="196" cy="24" r="1.800"/><circle cx="258" cy="70" r="1.300"/><circle cx="384" cy="96" r="1.600"/></g>', true) + '<circle class="s-sun" cx="336" cy="44" r="23"/>';
  const palm = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0C4-30 0-50 9-72" stroke="#8A5A2B" stroke-width="8" fill="none"/><path d="M9-70c-12-15-29-7-33 9 17-9 28-5 33-9-7 11-11 22-9 34C15-46 15-58 9-70c15-11 29-4 35 11-13-9-24-9-35-11z" fill="#2B8C68"/><path d="M9-70C2-88-14-92-24-84c14 0 24 8 33 14 6-14 18-20 30-12-14-2-22 4-30 12z" fill="#3FA97C"/></g>`;
  const windows = (x, y, w, hh, c) => { let o = ""; for (let i = x; i < x + w - 5; i += 11) for (let j = y; j < y + hh - 6; j += 14) o += `<rect x="${i}" y="${j}" width="5.500" height="7" fill="${c}"/>`; return o; };

  const HOUSE = ["#EE7FA3", "#4DB6E5", "#FFC72E", "#4FB286", "#F08A3C", "#9C7BD8", "#F4F0E6"];
  const houses = (k) => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
    const x = i * 50, c = HOUSE[(i * 3 + k * 2) % 7], top = 118 + ((i * 7 + k * 5) % 4) * 9;
    return `<rect x="${x}" y="${top}" width="50" height="${210 - top}" fill="${c}"/><path d="M${x - 2} ${top}h54v-7h-54z" fill="#B4532F"/><g fill="#fff"><rect x="${x + 7}" y="${top + 11}" width="14" height="22" rx="7"/><rect x="${x + 29}" y="${top + 11}" width="14" height="22" rx="7"/><rect x="${x + 6}" y="${top + 48}" width="16" height="60"/></g><rect x="${x + 9}" y="${top + 51}" width="10" height="60" fill="#2F6E8E"/><rect x="${x + 29}" y="${top + 50}" width="14" height="16" fill="#2F6E8E" stroke="#fff" stroke-width="2.500"/>`;
  }).join("");
  const city = (k) => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const x = i * 50, t = 84 + ((i * 37 + k * 23) % 62), c = ["#7F8FC4", "#A7B4DC", "#5F74B0", "#92A8D8"][(i + k) % 4]; return `<rect x="${x + 2}" y="${t}" width="45" height="${206 - t}" fill="${c}"/>${windows(x + 8, t + 9, 38, 200 - t, "#FFE59A")}`; }).join("");
  const trees = (k) => [0, 1, 2, 3, 4].map((i) => { const x = i * 80 + ((k * 17 + i * 29) % 26), r = 34 + ((i * 13 + k * 7) % 16), c = ["#1F7A55", "#2F9968", "#176B49"][(i + k) % 3]; return `<path d="M${x + 30} 200v-60" stroke="#6E4A28" stroke-width="7"/><circle cx="${x + 30}" cy="${142 - r / 3}" r="${r}" fill="${c}"/><circle cx="${x + 12}" cy="${152 - r / 4}" r="${r * .7}" fill="${c}"/><circle cx="${x + 52}" cy="${154 - r / 4}" r="${r * .7}" fill="${c}"/>`; }).join("");
  const pine = (x, s) => `<g transform="translate(${x} 206) scale(${s})"><path d="M0 0v-92" stroke="#6E4A28" stroke-width="7"/><path d="M-38-88q38 22 76 0-6-16-20-12-8-14-18-14t-18 14q-14-4-20 12z" fill="#1F6B4B"/><path d="M-22-64q22 12 44 0-6-10-22-10t-22 10z" fill="#2B8C68"/></g>`;
  const flags = (y) => { const c = ["#EE7FA3", "#FFC72E", "#4DB6E5", "#4FB286", "#F08A3C"]; let o = ""; for (let i = 0; i < 16; i++) { const x = i * 25 + 4, dy = Math.sin((i / 16) * Math.PI) * 18; o += `<path d="M${x} ${y + dy}h16v21l-8-7-8 7z" fill="${c[i % 5]}"/>`; } return `<path d="M0 ${y}q200 38 400 0" fill="none" stroke="#7A5230" stroke-width="1.600"/>${o}`; };
  const cactus = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="#2F7D4F" stroke-width="15" stroke-linecap="round"><path d="M0 0v-84M0-28h-24v-26M0-42h24v-22"/><circle cx="0" cy="-94" r="4" fill="#EE4F7B" stroke="none"/></g>`;

  const lm = (s) => `<g class="lm">${s}</g>`;
  const SCENES = {
    rio: ["Rio de Janeiro", () => waves("s-hill2", 190, 200, 34, 210) + '<path class="s-hill1" d="M206 194c14-70 32-112 56-112 27 0 42 54 66 112z"/><path class="s-hill1" d="M330 194c14-26 42-34 78-4v6z"/>' + lm('<path d="M146 160L262 84" stroke="#0D4A57" stroke-width="1.600"/><rect x="194" y="121" width="18" height="11" rx="3.500" fill="#D4451B"/>') +
      wide("s-sea", 188, 50) + around(() => '<path class="s-foam" d="M0 204q12-6 24 0t24 0 24 0 24 0M200 210q12-6 24 0t24 0 24 0"/>', true) + sand + lm('<path d="M352 232v-54" stroke="#fff" stroke-width="4"/><path d="M314 186c8-28 68-28 76 0z" fill="#D4451B"/><path d="M339 186c2-22 24-22 26 0z" fill="#fff"/>')],
    salvador: ["Salvador", () => lm(around(houses, true) + '<path d="M262 212V104h70v108z" fill="#F4F0E6"/><path d="M262 104V78h20v26zm50 0V78h20v26z" fill="#F4F0E6"/><path d="M260 78l12-18 12 18zm50 0l12-18 12 18z" fill="#4DB6E5"/><path d="M282 104q15-26 30 0z" fill="#F4F0E6"/><path d="M297 74v14m-5-9h10" stroke="#7A5230" stroke-width="2.500"/><rect x="286" y="168" width="22" height="46" rx="11" fill="#2F6E8E"/><circle cx="297" cy="132" r="9" fill="#4DB6E5"/>' + wide("s-stone", 208, 24)) + sand],
    sampa: ["São Paulo", () => lm(around(city, true) + '<path d="M216 206V120h14v86zm126 0V120h14v86z" fill="#D4451B"/><rect x="210" y="112" width="152" height="12" fill="#D4451B"/><rect x="222" y="130" width="128" height="40" fill="#E9EEF2"/><path d="M222 142h128M222 157h128M254 130v40m32-40v40m32-40v40" stroke="#8FA3B5" stroke-width="2"/>' + wide("s-road", 204, 26)) + around(() => '<path d="M10 217h40m60 0h40m60 0h40m60 0h40" stroke="#FFE59A" stroke-width="3" fill="none"/>', true) + sand],
    amazonia: ["Amazônia", () => lm(around(trees, true)) + wide("s-sea", 188, 50) + around(() => '<path class="s-foam" d="M20 202q12-5 24 0t24 0M320 208q12-5 24 0t24 0"/>', true) + lm('<path d="M226 194h112l-16 20h-82z" fill="#D4451B"/><path d="M226 194h112l-4 6h-104z" fill="#fff"/><path d="M246 194v-30m72 30v-30" stroke="#7A5230" stroke-width="4"/><path d="M234 166q48-24 96 0z" fill="#FFC72E"/><ellipse cx="190" cy="216" rx="17" ry="5" fill="#4FB286"/><ellipse cx="362" cy="212" rx="14" ry="4" fill="#4FB286"/><path d="M190 214q-6-9 0-12 6 3 0 12z" fill="#EE7FA3"/>') + sand],
    lencois: ["Lençóis Maranhenses", () => waves("s-dune1", 182, 260, 32, 240) + waves("s-dune2", 204, 180, 18, 240) + '<g class="s-sea"><path d="M196 206q50-22 124-6 26 8-8 13-70 9-116-7z"/><path d="M-150 206q60-20 130-4 20 9-20 12-70 6-110-8zM560 206q60-20 130-4 20 9-20 12-70 6-110-8z"/></g>' + lm(palm(344, 214, 1.25) + palm(318, 212, .85)) + sand],
    minas: ["Ouro Preto", () => waves("s-hill2", 176, 240, 38, 230) + waves("s-hill1", 204, 170, 20, 236) + lm('<path d="M246 206v-74h84v74z" fill="#F4F0E6"/><path d="M240 206V96h22v110zm74 0V96h22v110z" fill="#FFF9EC"/><path d="M238 96q13-26 26 0zm74 0q13-26 26 0z" fill="#C9772B"/><path d="M262 132q26-40 52 0z" fill="#FFF9EC" stroke="#C9772B" stroke-width="4"/><path d="M288 92v18m-7-11h14" stroke="#7A5230" stroke-width="3"/><rect x="277" y="168" width="22" height="38" rx="11" fill="#1F7A55"/><circle cx="288" cy="146" r="8" fill="#4DB6E5"/><g fill="#4DB6E5"><rect x="246" y="118" width="10" height="16" rx="5"/><rect x="320" y="118" width="10" height="16" rx="5"/></g><path d="M240 96v110m96-110v110" stroke="#C9772B" stroke-width="3"/><path d="M350 206v-34h44v34z" fill="#FFC72E"/><path d="M344 172l28-18 28 18z" fill="#B4532F"/><rect x="366" y="184" width="12" height="22" fill="#2F6E8E"/>') + sand],
    iguacu: ["Foz do Iguaçu", () => lm(around(() => '<path d="M0 116q50-14 100 0t100 0 100 0 100 0v96H0z" fill="#7A5B45"/><path d="M0 118q50-28 100-2t100 0 100 0 100 2v12q-50-10-100 0t-100 0-100 0-100 0z" fill="#2F9968"/><g fill="#E8F8FC"><path d="M24 122h38v90H24zM96 122h22v90H96zM214 122h58v90h-58zM290 122h30v90h-30zM346 122h22v90h-22z"/></g><path d="M34 128v80m14-76v70m178-74v84m14-80v72m14-70v78m44-80v80" stroke="#9FDDEC" stroke-width="4"/>', true)) + '<g fill="none" stroke-width="6" opacity=".85"><path d="M196 208a78 78 0 0 1 156 0" stroke="#EE7FA3"/><path d="M202 208a72 72 0 0 1 144 0" stroke="#FFC72E"/><path d="M208 208a66 66 0 0 1 132 0" stroke="#4DB6E5"/></g>' + wide("s-sea", 200, 40) + around(() => '<g fill="#fff" opacity=".85"><ellipse cx="44" cy="204" rx="40" ry="8"/><ellipse cx="244" cy="205" rx="52" ry="9"/><ellipse cx="350" cy="203" rx="30" ry="7"/></g>', true) + sand],
    brasilia: ["Brasília", () => waves("s-hill2", 200, 400, 8, 236) + lm('<rect x="196" y="172" width="190" height="14" fill="#fff"/><rect x="210" y="186" width="162" height="20" fill="#CFE0EA"/><path d="M282 172V74h13v98zm18 0V74h13v98z" fill="#F4F8FA"/><path d="M295 116h5v10h-5z" fill="#F4F8FA"/><path d="M286 82v86m18-86v86" stroke="#9DB8C8" stroke-width="2.500"/><path d="M212 172q24-30 48 0z" fill="#fff"/><path d="M328 152q24 32 50 0z" fill="#fff"/><path d="M326 152h54" stroke="#9DB8C8" stroke-width="2.500"/>') + lm(around(() => '<path d="M150 208v-36" stroke="#6E4A28" stroke-width="7"/><g fill="#FFC72E"><circle cx="150" cy="152" r="22"/><circle cx="132" cy="164" r="15"/><circle cx="168" cy="164" r="15"/></g>', true)) + wide("s-hill1", 206, 26) + sand],
    sertao: ["Sertão da Paraíba", () => waves("s-red1", 192, 260, 24, 236) + waves("s-red2", 210, 180, 12, 236) + lm(cactus(222, 214, 1.05) + cactus(366, 210, .72) + '<path d="M254 212v-52h66v52z" fill="#F4F0E6"/><path d="M246 162l41-26 41 26z" fill="#B4532F"/><rect x="264" y="176" width="18" height="36" fill="#4DB6E5"/><rect x="294" y="176" width="16" height="16" fill="#4DB6E5"/>' + around(() => flags(96), true)) + sand],
    sul: ["Serra Gaúcha", () => waves("s-hill2", 178, 300, 44, 236) + waves("s-hill1", 206, 200, 16, 236) + lm(around(() => pine(40, 1) + pine(110, .8) + pine(330, 1.05), false) + pine(214, 1.15) + pine(374, .9) + '<path d="M256 208v-46h84v46z" fill="#F4E3C4"/><path d="M244 164l54-44 54 44z" fill="#8A4B2A"/><path d="M256 208v-46h84v46M298 162v46M256 184h84" stroke="#8A4B2A" stroke-width="4" fill="none"/><rect x="268" y="168" width="18" height="14" fill="#4DB6E5"/><rect x="310" y="168" width="18" height="14" fill="#4DB6E5"/><rect x="306" y="188" width="16" height="20" fill="#D4451B"/><path d="M322 136v-20h11v28" fill="#B4532F"/>') + sand]
  };
  const ORDER = Object.keys(SCENES);
  // Cada unidade da trilha principal tem a sua parada; as outras (sons, Caminho B) seguem a ordem.
  const AT = { u11: "rio", u1: "sul", u2: "amazonia", u12: "salvador", u6: "brasilia", u3: "minas", u13: "sampa", u14: "iguacu", u7: "lencois", u4: "sertao",
    u15: "minas", u16: "sampa", u17: "salvador", u18: "brasilia", u19: "amazonia", u20: "iguacu", u21: "sul", u5: "sertao", u8: "lencois", u9: "rio", u10: "sampa" };
  PT.placeOf = (u, i = 0) => { const id = AT[u.id] || ORDER[i % ORDER.length]; return { id, name: SCENES[id][0] }; };
  // "hero": a cena inteira, no alto do Hoje. "pic": de perto, para as unidades (faixa larga ou quadradinho).
  PT.scene = (id, kind) => `<svg class="scene-svg" viewBox="${kind === "pic" ? "204 74 180 152" : "0 0 400 250"}" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${sky}${SCENES[id][1]()}</svg>`;

  PT.sceneArt = (id) => sky + SCENES[id][1]();

  /* ---------- o alto das telas: o título e o Caramelo, com alguma coisa a ver com a tela ---------- */
  PT.tabHead = (title, sub, prop, mood = "oi", back) => PT.h("div", { class: "tab-head" },
    PT.h("div", { class: "stack", style: "gap:4px;flex:1;min-width:0" }, back || null, PT.h("h1", {}, title), sub ? PT.h("p", { class: "muted small" }, sub) : null),
    PT.h("span", { class: "tab-dog", "aria-hidden": "true", html: PT.caramelo(mood, prop) }));
  // Uma tela de espera (ou de erro): o Caramelo grande no meio.
  PT.dogWait = (mood, prop) => PT.h("div", { class: "dog-wait", "aria-hidden": "true", html: PT.caramelo(mood, prop) });

  /* ---------- o que o Caramelo diz no Hoje ---------- */
  const CARINHO = ["Au au!", "Isso! Mais carinho, por favor.", "Cadê o meu pão de queijo?", "Adoro viajar com você!", "Bora falar mais um pouquinho?", "Você já bebeu água hoje?"];
  PT.dogSays = function (o) {
    if (o.goalMet) return ["oculos", "Meta batida! Que orgulho!"];
    if (!o.started) return ["oi", "Oi! Eu sou o Caramelo. Bora falar?"];
    if (o.away) return ["triste", "Que saudade! Bora voltar?"];
    if (o.hour >= 22 || o.hour < 5) return ["sono", "Que sono… Só mais um pouquinho?"];
    if (o.xp > 0) return ["feliz", `Faltam só ${o.left} XP!`];
    return ["oi", o.streak > 1 ? `${o.streak} dias seguidos! Bora?` : `Bora conhecer ${o.place}?`];
  };
  // O Caramelo com o balão. Toque nele para fazer carinho.
  PT.dogTalk = function (mood, text) {
    const { h } = PT;
    let n = Math.floor(Math.random() * CARINHO.length), back = 0;
    const say = h("p", { class: "dog-say", "aria-live": "polite" }, text);
    const dog = h("button", { class: "dog-btn", type: "button", "aria-label": "Fazer carinho no Caramelo", html: PT.caramelo(mood) });
    dog.onclick = () => {
      clearTimeout(back);
      say.textContent = CARINHO[n++ % CARINHO.length];
      dog.innerHTML = PT.caramelo("feliz");
      dog.classList.remove("jump"); void dog.offsetWidth; dog.classList.add("jump");
      back = setTimeout(() => { say.textContent = text; dog.innerHTML = PT.caramelo(mood); dog.classList.remove("jump"); }, 2600);
    };
    return h("div", { class: "dog-talk" }, dog, say);
  };

  /* ---------- nas lições e nos treinos ---------- */
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const replay = (el, cls) => { el.classList.remove("yes", "no"); void el.offsetWidth; el.classList.add(cls); };
  // Só a cabeça: na barra de progresso e espiando por cima da barra de resposta.
  const face = (mood) => `<svg class="dog dog-${mood}" viewBox="4 6 96 58" aria-hidden="true">${headOf(mood)}</svg>`;

  // A barra de progresso: o calçadão, com o Caramelo andando até o fim. set(0 a 1) e react(acertou).
  PT.walkBar = function () {
    const { h } = PT;
    const fill = h("i"), dog = h("span", { class: "walk-dog", html: face("oi") });
    const el = h("div", { class: "walk", "aria-hidden": "true" }, h("div", { class: "walk-road" }, fill), dog);
    let back = 0;
    return {
      el,
      set(f) { el.style.setProperty("--f", Math.max(0, Math.min(1, f))); },
      react(ok) {
        clearTimeout(back);
        dog.innerHTML = face(ok ? "feliz" : "curioso");
        replay(dog, ok ? "yes" : "no");
        back = setTimeout(() => (dog.innerHTML = face("oi")), 1500);
      }
    };
  };

  // O Caramelo espiando por cima da barra de resposta. run: quantos acertos seguidos.
  PT.peek = (ok, run = 0) => PT.h("span", { class: "peek", "aria-hidden": "true", html: `<span class="peek-in">${face(ok ? (run >= 5 ? "oculos" : "feliz") : "curioso")}</span><i></i><i></i>` });

  /* O alto da tela final: uma paisagem, o Caramelo e o que ele diz. score: de 0 a 1. */
  const pickOne = (a) => a[Math.floor(Math.random() * a.length)];
  const END = {
    top: ["Sem nenhum erro! Que orgulho!", "Perfeito! Você arrasou!"],
    good: ["Mandou bem! Ganhei até um petisco!", "Boa! Adorei estudar com você!", "Isso aí! Bora pra próxima?"],
    ok: ["Valeu o esforço! Amanhã sai melhor.", "Errar faz parte. Bora de novo?"]
  };
  PT.endHero = function (score, o = {}) {
    const { h } = PT;
    const u = o.unit || PT.nextLesson().unit, i = o.i != null ? o.i : PT.UNITS.findIndex((x) => x.id === u.id), place = PT.placeOf(u, Math.max(0, i));
    const kind = score >= 1 ? "top" : score >= 0.6 ? "good" : "ok";
    return h("section", { class: "hero end-hero" },
      h("div", { class: "hero-pic", html: PT.scene(place.id, "hero") }),
      h("div", { class: "hero-in" }, PT.dogTalk(kind === "top" ? "oculos" : kind === "good" ? "feliz" : "curioso", o.say || pickOne(END[kind])), PT.pin(place.name)));
  };
  // Um número que sobe até o valor final.
  PT.countUp = function (n, before = "", after = "") {
    const el = PT.h("span", { class: "num" }, `${before}${n}${after}`);
    if (calm() || n < 2) return el;
    const t0 = performance.now(), ms = 900;
    const step = (t) => {
      const k = Math.min(1, Math.max(0, (t - t0 - 350) / ms));
      el.textContent = `${before}${Math.round(n * (1 - Math.pow(1 - k, 3)))}${after}`;
      if (k < 1 && el.isConnected) requestAnimationFrame(step); else el.textContent = `${before}${n}${after}`;
    };
    setTimeout(() => { if (el.isConnected) requestAnimationFrame(step); }, 0);
    return el;
  };
  // Quanto a sessão ajudou na meta de hoje: a barra sai de onde estava e chega onde está.
  PT.goalStrip = function (gained) {
    const { h } = PT, xp = PT.today().xp, goal = PT.S.settings.goal, pc = (x) => `${Math.max(0, Math.min(100, (x / goal) * 100))}%`;
    const met = xp >= goal, fill = h("i", { style: `width:${pc(met && xp - gained >= goal ? goal : xp - gained)}` });
    setTimeout(() => (fill.style.width = pc(xp)), 500);
    return h("div", { class: "panel goal-strip" },
      h("div", { class: "row", style: "flex-wrap:nowrap" }, h("b", { style: "flex:1;text-align:left" }, met ? "Meta de hoje batida! 🎉" : "Meta de hoje"), h("span", { class: "num" }, `${xp} de ${goal} XP`)),
      h("div", { class: "bar" }, fill));
  };
  PT.starsBig = (n) => PT.h("div", { class: "stars-big", role: "img", "aria-label": `${n} de 3 estrelas` }, [1, 2, 3].map((k) => PT.h("span", { class: k <= n ? "on" : "", style: `--d:${k}`, html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.800l3.100 6.500 7.100.900-5.200 4.900 1.300 7.100L12 17.700l-6.300 3.500L7 14.100 1.800 9.200l7.100-.900z"/></svg>' })));
})();
