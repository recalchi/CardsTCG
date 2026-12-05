export const normalize = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
export const isExtra = (c) => /Fusion|Synchro|XYZ|Link/.test(c.type);
export const deckCount = (d) => d.main.length + d.extra.length + d.side.length;
export function addCard(deck, card, section = "auto") {
  if (card.catalog_only || /Token|Skill/.test(card.type)) throw Error("notDeckCard");
  const target =
    section === "auto" ? (isExtra(card) ? "extra" : "main") : section;
  if (!["main", "extra", "side"].includes(target)) throw Error("wrongSection");
  if (target !== "side" && (target === "extra") !== isExtra(card))
    throw Error("wrongSection");
  if (
    ["main", "extra", "side"]
      .flatMap((k) => deck[k])
      .filter((id) => id === card.id).length >= 3
  )
    throw Error("maxCopies");
  if (deck[target].length >= (target === "main" ? 60 : 15))
    throw Error("sectionFull");
  return { ...deck, [target]: [...deck[target], card.id] };
}
export function removeCard(deck, id, section) {
  const a = [...deck[section]],
    i = a.indexOf(id);
  if (i >= 0) a.splice(i, 1);
  return { ...deck, [section]: a };
}
export function validateDeck(deck, map) {
  const issues = [];
  if (deck.main.length < 40 || deck.main.length > 60) issues.push("mainSize");
  if (deck.extra.length > 15 || deck.side.length > 15)
    issues.push("reserveSize");
  const ids = ["main", "extra", "side"].flatMap((s) => deck[s]);
  if (new Set(ids.filter((id) => ids.filter((i) => i === id).length > 3)).size)
    issues.push("maxCopies");
  if (ids.some((id) => !map.has(id))) issues.push("unknownCard");
  if (ids.some((id) => map.get(id)?.catalog_only || /Token|Skill/.test(map.get(id)?.type || "")))
    issues.push("notDeckCard");
  if (
    deck.main.some((id) => map.has(id) && isExtra(map.get(id))) ||
    deck.extra.some((id) => map.has(id) && !isExtra(map.get(id)))
  )
    issues.push("wrongSection");
  return issues;
}
export function parseDeck(text, map) {
  if (typeof text !== "string" || text.length > 200000)
    throw Error("invalidImport");
  let d;
  if (text.trim().startsWith("{")) {
    try {
      d = JSON.parse(text);
    } catch {
      throw Error("invalidImport");
    }
  } else {
    d = { name: "Imported deck", main: [], extra: [], side: [] };
    let section = null;
    for (const line of text.split(/\r?\n/).map((s) => s.trim())) {
      if (line === "#main") section = "main";
      else if (line === "#extra") section = "extra";
      else if (line === "!side") section = "side";
      else if (/^\d+$/.test(line) && section) d[section].push(Number(line));
      else if (line && !line.startsWith("#")) throw Error("invalidImport");
    }
    if (!section) throw Error("invalidImport");
  }
  if (
    typeof d.name !== "string" ||
    !d.name.trim() ||
    d.name.length > 100 ||
    !["main", "extra", "side"].every(
      (k) =>
        Array.isArray(d[k]) &&
        d[k].length <= (k === "main" ? 60 : 15) &&
        d[k].every((id) => Number.isSafeInteger(id) && map.has(id)),
    )
  )
    throw Error("invalidImport");
  return {
    id: crypto.randomUUID(),
    name: d.name.trim(),
    format: ["casual", "advanced", "traditional", "genesys", "goat"].includes(
      d.format,
    )
      ? d.format
      : "casual",
    main: [...d.main],
    extra: [...d.extra],
    side: [...d.side],
  };
}
export const exportYdk = (d) =>
  [
    "#created by Duel Atlas",
    "#main",
    ...d.main,
    "#extra",
    ...d.extra,
    "!side",
    ...d.side,
  ].join("\n");
export function filterCards(
  cards,
  {
    query = "",
    category = "",
    race = "",
    attribute = "",
    archetype = "",
    favorites = [],
    onlyFavorites = false,
    hideModern = false,
    restriction = "",
    banlist = { entries: {} },
  } = {},
) {
  const q = normalize(query.trim());
  return cards.filter(
    (c) =>
      (!q ||
        (/^\d+$/.test(q)
          ? String(c.id) === String(Number(q))
          : normalize(
              [c.name, c.name_pt, c.id, c.archetype, ...(c.aliases||[]), ...(c.card_sets||[]).map(s=>s.set_code)].join(" "),
            ).includes(q))) &&
      (!category || c.type.includes(category)) &&
      (!race || c.race === race) &&
      (!attribute || c.attribute === attribute) &&
      (!archetype || c.archetype === archetype) &&
      (!hideModern || !/Synchro|XYZ/i.test(c.type)) &&
      (!restriction ||
        (restriction === "listed"
          ? Boolean(banlist.entries[c.id])
          : banlist.entries[c.id]?.advanced === restriction)) &&
      (!onlyFavorites || favorites.includes(c.id)),
  );
}
export function banViolations(deck, banlist) {
  const counts = new Map();
  for (const id of [...deck.main, ...deck.extra, ...deck.side])
    counts.set(id, (counts.get(id) || 0) + 1);
  const mode = deck.format === "traditional" ? "traditional" : "advanced";
  return [...counts].flatMap(([id, count]) => {
    const status = banlist.entries[id]?.[mode];
    const limit = { Forbidden: 0, Limited: 1, "Semi-Limited": 2 }[status] ?? 3;
    return count > limit ? [{ id, count, limit, status }] : [];
  });
}
export const relatedCards = (id, relations, map) =>
  (relations[id] || []).map((other) => map.get(other)).filter(Boolean);
export function summaryFor(card, lang, summaries) {
  const s = summaries[card.id]?.[lang];
  if (s) return { ...s, reviewed: true };
  const desc = lang === "pt" ? card.desc_pt || card.desc : card.desc;
  return { reviewed: false, text: desc || "", watch: "" };
}

export function sortCards(cards,order='name',lang='pt'){
 return [...cards].sort((a,b)=>{
  if(order==='id-asc'||order==='id-desc'){
   if(Boolean(a.catalog_only)!==Boolean(b.catalog_only))return a.catalog_only?1:-1;
   return order==='id-asc'?a.id-b.id:b.id-a.id;
  }
  if(order==='release-asc'||order==='release-desc'){
   const x=a.tcg_date,y=b.tcg_date;
   if(!x||!y)return x?-1:y?1:a.id-b.id;
   return (order==='release-asc'?x.localeCompare(y):y.localeCompare(x))||a.id-b.id;
  }
  return (lang==='pt'?a.name_pt||a.name:a.name).localeCompare(lang==='pt'?b.name_pt||b.name:b.name,lang);
 });
}
