/* Os rostos dos personagens das conversas, desenhados em SVG. PT.faceOf(quem, gênero) → SVG.
   Cada pessoa é uma ficha em WHO: pele, cabelo (cor e corte), roupa, fundo e detalhes (óculos, barba, boné…). */
(function () {
  const PT = window.PT;
  const INK = "#2A1A10";
  // cortes: [o que fica atrás do rosto, o que fica na frente]
  const curls = (pts, r) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("");
  const PARTED = '<path d="M29 47C24 24 37 16 50 16s26 8 21 31c-2-10-9-17-21-20-12 3-19 10-21 20z"/>';
  const HAIR = {
    curto: ["", '<path d="M29 45C25 22 37 15 50 15s25 7 21 30c-1-8-4-12-7-15-9 4-21 4-28 0-3 3-6 7-7 15z"/>'],
    lado: ["", '<path d="M28 47C24 22 39 13 54 15c15 2 20 13 18 32-1-9-4-13-7-16-12 2-23 0-29-5-4 5-7 12-8 21z"/>'],
    coque: ['<circle cx="50" cy="12" r="10"/>', PARTED],
    longo: ['<path d="M22 86C18 40 24 13 50 13s32 27 28 73c-6 3-12 2-16-1H38c-4 3-10 4-16 1z"/>', PARTED],
    chanel: ['<path d="M23 62C18 26 33 13 50 13s32 13 27 49c-3 6-8 6-12 4H35c-4 2-9 2-12-4z"/>', '<path d="M29 41C27 22 39 17 50 17s23 5 21 24c-8-8-34-9-42 0z"/>'],
    cachos: [curls([[27, 30], [22, 42], [21, 55], [25, 68], [73, 30], [78, 42], [79, 55], [75, 68], [38, 17], [50, 13], [62, 17]], 11), curls([[33, 27], [42, 22], [52, 21], [61, 23], [68, 29]], 7)],
    cachinhos: [curls([[28, 30], [26, 42], [72, 30], [74, 42], [38, 18], [50, 14], [62, 18]], 10), curls([[33, 27], [42, 22], [52, 21], [61, 23], [68, 29]], 7)],
    black: ['<circle cx="50" cy="33" r="28"/>', '<path d="M30 42C29 26 40 21 50 21s21 5 20 21c-5-9-12-12-20-12s-15 3-20 12z"/>'],
    dreads: ['<g fill="none" stroke-width="7" stroke-linecap="round"><path d="M30 26C22 40 24 54 21 70M37 20C27 34 30 60 29 74M70 26c8 14 6 28 9 44M63 20c10 14 7 40 8 54"/></g>', '<path d="M28 44C25 22 37 14 50 14s25 8 22 30c-4-10-12-15-22-15s-18 5-22 15z"/>'],
    rabo: ['<path d="M62 20C84 14 90 36 82 62c-2 6-8 6-9 0 1-14-1-24-9-32z"/>', PARTED],
    trancas: ['<g fill="none" stroke-width="9" stroke-linecap="round" stroke-dasharray="1 8"><path d="M29 34C22 50 24 66 24 86M71 34c7 16 5 32 5 52"/></g>', PARTED],
    careca: ['<circle cx="29" cy="44" r="6"/><circle cx="71" cy="44" r="6"/>', ""]
  };
  const X = {
    oculos: '<g fill="rgba(255,255,255,.25)" stroke="#34210F" stroke-width="2"><circle cx="41" cy="45" r="7"/><circle cx="59" cy="45" r="7"/><path d="M48 45h4M34 44l-5-2m37 2l5-2" fill="none"/></g>',
    brincos: '<g fill="#FFC72E"><circle cx="29.500" cy="56" r="3"/><circle cx="70.500" cy="56" r="3"/></g>',
    argolas: '<g fill="none" stroke="#FFC72E" stroke-width="2"><circle cx="29" cy="58" r="4.500"/><circle cx="71" cy="58" r="4.500"/></g>',
    fone: '<path d="M28 44C26 8 74 8 72 44" fill="none" stroke="#34210F" stroke-width="4"/><rect x="24" y="40" width="8" height="14" rx="4" fill="#34210F"/><rect x="68" y="40" width="8" height="14" rx="4" fill="#34210F"/><path d="M28 53q2 12 15 11" fill="none" stroke="#34210F" stroke-width="2.500"/><circle cx="44" cy="64" r="2.500" fill="#34210F"/>',
    bone: (c) => `<path d="M28 34C28 12 72 12 72 34z" fill="${c}"/><path d="M26 34q24-9 54 1 4 4-2 5-26-7-51-1z" fill="${c}"/><path d="M28 34q22-8 44 0" fill="none" stroke="rgba(0,0,0,.22)" stroke-width="2"/>`,
    gorro: (c) => `<circle cx="50" cy="9" r="6" fill="#fff"/><path d="M28 34C26 8 74 8 72 34z" fill="${c}"/><rect x="26" y="29" width="48" height="9" rx="4.500" fill="#fff"/>`,
    gravata: '<path d="M43 77l7 8 7-8 4 6-7 8h-8l-7-8z" fill="#fff"/><path d="M47 85h6l3 19H44z" fill="#D4451B"/>',
    jaleco: '<path d="M37 77l13 20 13-20 8 3v24H29V80z" fill="#fff"/><path d="M64 90h8m-4-4v8" stroke="#D4451B" stroke-width="2.600"/>'
  };
  const WHO = {
    "Dona Cida": { p: "#C98F64", h: "#C9C4C0", k: "coque", r: "#EE7FA3", f: "#FFE3A0", x: ["oculos", "brincos"], v: 1 },
    "Rafa": { p: "#D9A072", h: "#2B1B14", k: "curto", r: "#2B8C68", f: "#BFE6E9", bone: "#D4451B", barba: .35 },
    "Bia": { p: "#A8693F", h: "#2E1A12", k: "cachos", r: "#FFC72E", f: "#FFC9BC", x: ["argolas"] },
    "Léo": { p: "#7A4A2C", h: "#1D120D", k: "dreads", r: "#F4F0E6", f: "#FFD98A", barba: 1 },
    "Tia Lurdes": { p: "#EBB98F", h: "#A8402A", k: "chanel", r: "#7A4FC0", f: "#D7F0DC", x: ["argolas"], v: 1 },
    "Seu Zé": { p: "#C68A5D", h: "#EDEAE4", k: "careca", r: "#20262B", f: "#D5DCE4", bigode: 1, v: 1 },
    "Ana": { p: "#F1C6A0", h: "#8A5426", k: "longo", r: "#1C9FB4", f: "#CDEBD6" },
    "Márcia": { p: "#B87B50", h: "#2B1B14", k: "rabo", r: "#1C9FB4", f: "#FFDCD2", x: ["jaleco"] },
    "Seu Valdir": { p: "#BF8455", h: "#5B5048", k: "curto", r: "#2F5BD3", f: "#FFE3A0", bone: "#2F5BD3", bigode: 1, v: 1 },
    "Roberto": { p: "#E6B48C", h: "#7D7873", k: "lado", r: "#34506B", f: "#D5DCE4", x: ["gravata", "oculos"] },
    "Duda": { p: "#D9A072", h: "#3A2417", k: "curto", r: "#D4451B", f: "#CFE6F7", gorro: "#1C9FB4" },
    "Patrícia": { p: "#EDBE97", h: "#3A2417", k: "chanel", r: "#C2185B", f: "#BFE6E9", x: ["fone"] },
    "Professora Clara": { p: "#8A5533", h: "#231510", k: "cachinhos", r: "#FFC72E", f: "#CDEBD6", x: ["oculos", "brincos"] },
    "Júlia": { p: "#F4CFB0", h: "#C4622D", k: "longo", r: "#2B8C68", f: "#FFE3A0", sardas: 1 },
    "Marcos": { p: "#6B4027", h: "#17100C", k: "black", r: "#4DB6E5", f: "#FFD3B8" },
    "Seu Augusto": { p: "#E3AE84", h: "#B9B4AE", k: "lado", r: "#4A5A6A", f: "#E9DDF5", x: ["gravata"], barba: 1, v: 1 },
    "Fernanda": { p: "#93592F", h: "#20130D", k: "trancas", r: "#2B8C68", f: "#FFC9BC", x: ["fone"] },
    "Bruno": { p: "#D49A6A", h: "#4A2C1A", k: "lado", r: "#EE7FA3", f: "#CFE6F7", barba: .9 }
  };
  // Alguém sem ficha ganha um rosto simples, sempre o mesmo para o mesmo nome.
  function anyone(who, g) {
    let n = 0;
    for (const c of who) n = (n * 31 + c.charCodeAt(0)) >>> 0;
    const of = (a, k) => a[Math.floor(n / k) % a.length];
    return { p: of(["#F1C6A0", "#D9A072", "#A8693F", "#7A4A2C"], 1), h: of(["#2B1B14", "#5B3A20", "#17100C"], 5), k: g === "m" ? of(["curto", "lado", "black"], 17) : of(["longo", "chanel", "cachos", "rabo"], 17), r: of(["#D4451B", "#1C9FB4", "#2B8C68", "#FFC72E"], 71), f: of(["#FFE3A0", "#BFE6E9", "#CDEBD6"], 293) };
  }
  PT.faceOf = function (who, g) {
    const key = String(who || "").split(",")[0], o = WHO[key] || anyone(key, g), [back, front] = HAIR[o.k], x = o.x || [];
    const hair = (s) => (s ? `<g fill="${o.h}" stroke="${o.h}" stroke-width="0">${s.replace("<g fill=\"none\"", `<g fill="none" stroke="${o.h}"`)}</g>` : "");
    const top = o.bone ? X.bone(o.bone) : o.gorro ? X.gorro(o.gorro) : "";
    return `<svg class="face" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="${o.f}"/><g class="fin">${hair(back)}
<path d="M12 106C12 84 30 77 50 77s38 7 38 29z" fill="${o.r}"/><path d="M42 60h16v17q-8 9-16 0z" fill="${o.p}"/><path d="M42 66q8 7 16 0v5q-8 6-16 0z" fill="rgba(60,20,0,.18)"/>${x.includes("gravata") ? X.gravata : ""}${x.includes("jaleco") ? X.jaleco : ""}
<circle cx="30" cy="47" r="4.500" fill="${o.p}"/><circle cx="70" cy="47" r="4.500" fill="${o.p}"/><path d="M30 42c0-14 9-20 20-20s20 6 20 20c0 16-8 27-20 27S30 58 30 42z" fill="${o.p}"/>
${o.barba ? `<path d="M30 46c1 18 9 26 20 26s19-8 20-26c-2 6-5 8-8 8-4-3-20-3-24 0-3 0-6-2-8-8z" fill="${o.h}" opacity="${o.barba}"/>` : ""}
<g fill="#E8604C" opacity=".22"><circle cx="36" cy="54" r="4.500"/><circle cx="64" cy="54" r="4.500"/></g>${o.sardas ? '<g fill="#B5622F" opacity=".6"><circle cx="35" cy="51" r=".9"/><circle cx="38" cy="53" r=".9"/><circle cx="62" cy="53" r=".9"/><circle cx="65" cy="51" r=".9"/></g>' : ""}
${o.v ? '<path d="M33 49q-2 1-3 3m37-3q2 1 3 3" fill="none" stroke="rgba(60,20,0,.35)" stroke-width="1.200" stroke-linecap="round"/>' : ""}
<g class="feyes" fill="${INK}"><circle cx="41" cy="45" r="2.900"/><circle cx="59" cy="45" r="2.900"/><circle cx="42" cy="44" r=".9" fill="#fff"/><circle cx="60" cy="44" r=".9" fill="#fff"/></g>
<path d="M36 38.500q5-3.500 9-.8m10 0q4-2.700 9 .8" fill="none" stroke="${o.h}" stroke-width="2.200" stroke-linecap="round"/><path d="M50 47q2.500 4-1 5" fill="none" stroke="rgba(60,20,0,.35)" stroke-width="1.700" stroke-linecap="round"/>
<g class="fm"><path d="M42 57h16q-1 8.500-8 8.500T42 57z" fill="#7A2230"/><path d="M43 57h14q-.5 2.800-7 2.800T43 57z" fill="#fff"/></g>${o.bigode ? `<path d="M50 53.500c-5-2-10 0-12 4 5 1 9 0 12-1.500 3 1.500 7 2.500 12 1.500-2-4-7-6-12-4z" fill="${o.h}"/>` : ""}
${hair(front)}${top}${["oculos", "brincos", "argolas", "fone"].filter((k) => x.includes(k)).map((k) => X[k]).join("")}</g></svg>`;
  };
  // O rosto numa bolinha; e, se tiver, o emoji da cena no canto.
  PT.avatar = (who, g, e) => PT.h("span", { class: "avatar", "aria-hidden": "true" }, PT.h("span", { class: "av-in", html: PT.faceOf(who, g) }), e ? PT.h("span", { class: "av-e" }, e) : null);
})();
