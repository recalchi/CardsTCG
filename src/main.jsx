import {cardSound} from "./card-sound";
import CardMusic, {AudioScene} from "./CardMusic";
import {PricePanel,DeckCostPanel,WishlistPanel,RelationDiagram} from "./Shopping";
import React, {
  useState,
  useEffect,
  useMemo,
  useRef,
  lazy,
  Suspense,
} from "react";
import { Capacitor } from "@capacitor/core";
import { createRoot } from "react-dom/client";
import {
  Search,
  Layers,
  BookOpen,
  Heart,
  Settings,
  Plus,
  Minus,
  X,
  Box,
  Maximize,
  Download,
  Upload,
  Save,
  Copy,
  Trash2,
  Cloud,
  Check,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Shield,
  SlidersHorizontal,
  RotateCcw,
  LogIn,
  LogOut,
  AlertTriangle,
  Menu,
} from "lucide-react";
import {
  addCard,
  removeCard,
  validateDeck,
  parseDeck,
  exportYdk,
  filterCards,
  sortCards,
  summaryFor,
  deckCount,
  banViolations,
  relatedCards,
} from "./domain";
import * as cloud from "./firebase";
import {heroCards, rememberCard} from "./home";
import {typeLabel, raceLabel} from "./localization";
import "./style.css";
const Card3D = lazy(() => import("./Card3D"));
const text = {
  pt: {
    catalog: "Atlas de cartas",
    decks: "Meus decks",
    guide: "Guia de duelo",
    settings: "Preferências",
    subtitle: "Conheça suas cartas. Crie sua estratégia.",
    search: "Buscar nome, arquétipo ou ID…",
    all: "Todas as cartas",
    favorites: "Favoritas",
    featured: "Em destaque",
    category: "Categoria",
    race: "Tipo",
    attribute: "Atributo",
    archetype: "Arquétipo",
    clear: "Limpar filtros",
    results: "cartas encontradas",
    more: "Próxima",
    previous: "Anterior",
    details: "Ver carta",
    add: "Adicionar",
    newDeck: "Novo deck",
    save: "Salvar no dispositivo",
    saved: "Salvo neste dispositivo",
    cloudSave: "Salvar na nuvem",
    cloudLoad: "Trazer da nuvem",
    duplicate: "Duplicar",
    delete: "Excluir",
    export: "Exportar",
    import: "Importar JSON / YDK",
    main: "Principal",
    extra: "Extra",
    side: "Reservas / Side",
    editor: "Construtor de deck",
    choose: "Escolha seu deck",
    select: "Abrir no editor",
    structure: "Conferência de estrutura",
    structureOk: "Estrutura básica conferida",
    legal:
      "Não certifica legalidade. Confira a banlist e as regras do formato.",
    simple: "Em poucas palavras",
    original: "Texto da carta",
    watch: "Preste atenção",
    reviewed: "Resumo editorial",
    unreviewed: "Leitura organizada · resumo ainda não revisado",
    summaryNote:
      "Explicação para consulta rápida. O texto da carta e as regras oficiais prevalecem.",
    noImage: "Imagem indisponível — verifique a conexão",
    official: "Consultar na Konami",
    noResults: "Nenhuma carta encontrada",
    trySearch: "Altere a busca ou limpe os filtros.",
    local: "Modo local",
    sync: "Sincronização Firebase",
    connect: "Entrar com Google",
    logout: "Sair",
    pending: "Firebase aguardando configuração",
    pendingHelp:
      "O editor e os favoritos funcionam neste dispositivo. A nuvem será habilitada quando o projeto Firebase for configurado.",
    motion: "Reduzir animações",
    motionHint: "Desativa movimentos decorativos e a rotação automática em 3D.",
    language: "Idioma da interface",
    data: "Sobre o catálogo",
    dataInfo:
      "Catálogo TCG/OCG da base independente YGOPRODeck, atualizado em 02/12/2026. TCG/OCG, Tokens e Skills; coleção Rush Duel não incluída. Imagens do catálogo carregadas online; 70 também disponíveis offline. Textos ausentes em PT aparecem em inglês.",
    summaryInfo:
      "41 cartas do Chaos Rá têm explicação simplificada revisada em PT/EN. As demais exibem o texto dividido para leitura, sem inventar interpretação.",
    view3d: "Inspecionar em 3D",
    view2d: "Imagem 2D",
    drag: "Arraste para girar · use a roda ou pinça para aproximar",
    close: "Fechar",
    full: "Tela cheia",
    cost: "Distribuição do Main Deck",
    monsters: "Monstros",
    spells: "Magias",
    traps: "Armadilhas",
    level: "Nível / Rank",
    format: "Formato",
    casual: "Casual / temático",
    advanced: "TCG Avançado",
    traditional: "TCG Tradicional",
    genesys: "Genesys",
    goat: "GOAT",
    rename: "Nome do deck",
    deckAdded: "Carta adicionada",
    maxCopies: "Limite de 3 cópias entre Main, Extra e Side.",
    wrongSection: "Essa carta não pertence a esta seção.",
    notDeckCard: "Fichas, Skills e cartas exclusivas de coleção não entram nos decks.",
    sectionFull: "Esta seção atingiu o limite de cartas.",
    mainSize: "O Main Deck precisa ter de 40 a 60 cartas.",
    reserveSize: "Extra e Side devem ter até 15 cartas cada.",
    unknownCard: "Há IDs desconhecidos no deck.",
    invalidImport: "Arquivo inválido ou contém IDs fora do catálogo.",
    loginRequired: "Entre para usar a nuvem.",
    error: "Não foi possível concluir. Seu deck local foi preservado.",
    confirmDelete:
      "Excluir este deck deste dispositivo? A cópia na nuvem não será apagada.",
    emptyDeck: "Adicione cartas pelo atlas ou importe uma lista.",
    chooseTarget: "Destino da carta",
    auto: "Automático",
    importOk: "Deck importado",
    cloudSaved: "Deck salvo no Firebase",
    cloudLoaded: "Decks da nuvem importados como cópias locais",
    storageError:
      "Não foi possível salvar no navegador. Exporte seu deck para preservar as alterações.",
    heroTitle: "Seu próximo deck\ncomeça aqui.",
    heroDesc:
      "Explore o universo de cartas, entenda cada efeito e encontre as peças da sua estratégia.",
    openDeck: "Continuar meu deck",
    collection: "Coleção recuperada",
    highlight: "Destaque da coleção",
    noTranslation: "Tradução PT indisponível; texto original em inglês.",
    copies: "cópias",
    device: "Dispositivo",
    loading: "Preparando seu atlas…",
    retry: "Tentar novamente",
    loadError: "Não foi possível carregar os dados do atlas.",
    deckName: "Meu novo deck",
    notes:
      "Lista temática preservada. Rá, suporte moderno e cartas clássicas coexistem por acordo da mesa.",
    guideTitle: "Entenda o formato antes do duelo.",
    guideDesc:
      "Carta oficial não significa carta permitida em todos os formatos.",
    source: "Fonte oficial",
    print: "Imprimir",
    localOnly:
      "Salvamento local automático. Exporte um backup para transportar seus decks.",
  },
  en: {
    catalog: "Card atlas",
    decks: "My decks",
    guide: "Duel guide",
    settings: "Preferences",
    subtitle: "Know your cards. Build your strategy.",
    search: "Search name, archetype or ID…",
    all: "All cards",
    favorites: "Favorites",
    featured: "Featured",
    category: "Category",
    race: "Type",
    attribute: "Attribute",
    archetype: "Archetype",
    clear: "Clear filters",
    results: "cards found",
    more: "Next",
    previous: "Previous",
    details: "View card",
    add: "Add",
    newDeck: "New deck",
    save: "Save on device",
    saved: "Saved on this device",
    cloudSave: "Save to cloud",
    cloudLoad: "Load from cloud",
    duplicate: "Duplicate",
    delete: "Delete",
    export: "Export",
    import: "Import JSON / YDK",
    main: "Main",
    extra: "Extra",
    side: "Reserves / Side",
    editor: "Deck builder",
    choose: "Choose your deck",
    select: "Open in builder",
    structure: "Structure check",
    structureOk: "Basic structure checked",
    legal: "Does not certify legality. Check the format’s banlist and rules.",
    simple: "At a glance",
    original: "Card text",
    watch: "Keep in mind",
    reviewed: "Editorial summary",
    unreviewed: "Organized reading · summary not yet reviewed",
    summaryNote:
      "A quick reading aid. Card text and official rules take precedence.",
    noImage: "Image unavailable — check your connection",
    official: "Look up on Konami",
    noResults: "No cards found",
    trySearch: "Change your search or clear the filters.",
    local: "Local mode",
    sync: "Firebase sync",
    connect: "Sign in with Google",
    logout: "Sign out",
    pending: "Firebase configuration pending",
    pendingHelp:
      "The builder and favorites work on this device. Cloud features will be enabled when the Firebase project is configured.",
    motion: "Reduce motion",
    motionHint: "Disables decorative animation and automatic 3D rotation.",
    language: "Interface language",
    data: "About the catalog",
    dataInfo:
      "TCG/OCG catalog from the independent YGOPRODeck database, updated December 2, 2026. TCG/OCG, Tokens and Skills; Rush Duel collection excluded. Catalog images loaded online; 70 also available offline. Missing PT text falls back to English.",
    summaryInfo:
      "41 Chaos Ra cards have reviewed simplified explanations in PT/EN. Other cards display organized text without inventing an interpretation.",
    view3d: "Inspect in 3D",
    view2d: "2D image",
    drag: "Drag to rotate · scroll or pinch to zoom",
    close: "Close",
    full: "Full screen",
    cost: "Main Deck breakdown",
    monsters: "Monsters",
    spells: "Spells",
    traps: "Traps",
    level: "Level / Rank",
    format: "Format",
    casual: "Casual / thematic",
    advanced: "TCG Advanced",
    traditional: "TCG Traditional",
    genesys: "Genesys",
    goat: "GOAT",
    rename: "Deck name",
    deckAdded: "Card added",
    maxCopies: "Maximum 3 copies across Main, Extra and Side.",
    wrongSection: "This card does not belong in this section.",
    notDeckCard: "Tokens, Skills and collector-only cards cannot be added to decks.",
    sectionFull: "This section has reached its card limit.",
    mainSize: "The Main Deck must contain 40–60 cards.",
    reserveSize: "Extra and Side may each contain up to 15 cards.",
    unknownCard: "The deck contains unknown IDs.",
    invalidImport: "Invalid file or IDs outside this catalog.",
    loginRequired: "Sign in to use cloud storage.",
    error: "Unable to finish. Your local deck was preserved.",
    confirmDelete:
      "Delete this deck from this device? Its cloud copy will not be deleted.",
    emptyDeck: "Add cards from the atlas or import a list.",
    chooseTarget: "Card destination",
    auto: "Automatic",
    importOk: "Deck imported",
    cloudSaved: "Deck saved to Firebase",
    cloudLoaded: "Cloud decks imported as local copies",
    storageError:
      "Browser storage failed. Export your deck to preserve changes.",
    heroTitle: "Your next deck\nstarts here.",
    heroDesc:
      "Explore the card universe, understand every effect and find the pieces of your strategy.",
    openDeck: "Continue my deck",
    collection: "Recovered collection",
    highlight: "Collection spotlight",
    noTranslation: "Portuguese unavailable; showing original English text.",
    copies: "copies",
    device: "Device",
    loading: "Preparing your atlas…",
    retry: "Try again",
    loadError: "Unable to load atlas data.",
    deckName: "My new deck",
    notes:
      "Preserved thematic list. Ra, modern support and classic cards coexist by agreement at the table.",
    guideTitle: "Know your format before you duel.",
    guideDesc: "An official card is not necessarily legal in every format.",
    source: "Official source",
    print: "Print",
    localOnly: "Automatic local saving. Export a backup to move your decks.",
  },
};
const STORAGE = "duel-atlas-v1";
const attr = {
  DARK: "TREVAS",
  LIGHT: "LUZ",
  WATER: "ÁGUA",
  FIRE: "FOGO",
  EARTH: "TERRA",
  WIND: "VENTO",
  DIVINE: "DIVINO",
};
async function download(name, data, type = "application/json") {
  if (Capacitor.isNativePlatform()) {
    try {
      const { Filesystem, Directory, Encoding } =
        await import("@capacitor/filesystem");
      const { Share } = await import("@capacitor/share");
      const path = name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
      const file = await Filesystem.writeFile({
        path,
        data,
        directory: Directory.Cache,
        encoding: Encoding.UTF8,
      });
      await Share.share({
        title: name,
        url: file.uri,
        dialogTitle: "Exportar deck / Export deck",
      });
    } catch (error) {
      if (!String(error?.message).toLowerCase().includes("cancel"))
        alert(
          "Não foi possível exportar. Tente novamente. / Export failed. Please retry.",
        );
    }
    return;
  }
  const u = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement("a");
  a.href = u;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 1000);
}
const artUrl = (id, images) =>
  images.has(id)
    ? `/cards/${id}.jpg`
    : `https://tcg-yugioh.web.app/art/${id}.webp`;
const emptyDeck = {
  id: "draft",
  name: "Meu deck / My deck",
  format: "casual",
  main: [],
  extra: [],
  side: [],
};
const statusLabel = (status, lang) =>
  lang === "pt"
    ? {
        Forbidden: "Proibida",
        Limited: "Limitada",
        "Semi-Limited": "Semilimitada",
      }[status] || "Sem restrição na lista"
    : status || "Not on list";
function CardArt({ card, images, className = "", label }) {
  const [bad, setBad] = useState(false);
  useEffect(() => setBad(false), [card.id]);
  return !bad ? (
    <img
      className={className}
      src={artUrl(card.id, images)}
      alt={card.name}
      loading="lazy"
      onError={() => setBad(true)}
    />
  ) : (
    <div className={`missing-art ${className}`}>
      <Layers />
      <b>{card.name}</b>
      <small>{label}</small>
    </div>
  );
}
function App() {
  const [payload, setPayload] = useState(null),
    [loadError, setLoadError] = useState(false),
    [attempt, setAttempt] = useState(0);
  const [lang, setLang] = useState("pt"),
    [reduceMotion, setReduceMotion] = useState(
      matchMedia("(prefers-reduced-motion: reduce)").matches,
    ),
    [view, setView] = useState("catalog"),
    [sortOrder,setSortOrder] = useState("name"),
    [decks, setDecks] = useState([]),
    [activeId, setActiveId] = useState("chaos-ra"),
    [favorites, setFavorites] = useState([]),
    [query, setQuery] = useState(""),
    [category, setCategory] = useState(""),
    [race, setRace] = useState(""),
    [attribute, setAttribute] = useState(""),
    [archetype, setArchetype] = useState(""),
    [scope, setScope] = useState("all"),
    [hideModern, setHideModern] = useState(true),
    [restriction, setRestriction] = useState(""),
    [density, setDensity] = useState("comfortable"),
    [page, setPage] = useState(0),
    [selected, setSelectedCard] = useState(null),
    [recent, setRecent] = useState([]),
    [pinned, setPinned] = useState([]),
    [heroMode, setHeroMode] = useState("auto"),
    [three, setThree] = useState(false),
    [mode, setMode] = useState("simple"),
    [section, setSection] = useState("main"),
    [target, setTarget] = useState("auto"),
    [toast, setToast] = useState(""),
    [user, setUser] = useState(null),
    [busy, setBusy] = useState(false),
    [mobileMenu, setMobileMenu] = useState(false),
    [editor, setEditor] = useState(false);
  const dialog = useRef(null),
    importRef = useRef(null),
    toastTimer = useRef(null);
  const t = (k) => text[lang][k] || k;
  const setSelected = c => { if(c)cardSound(); setSelectedCard(c); if(c) setRecent(history=>rememberCard(history,c.id)); };
  const pinHero = slot => {
    setPinned(previous=>{const next=[...previous];next[slot]=next[slot]===selected.id?null:selected.id;return next;});
    setHeroMode('custom');
    notice(lang==='pt'?'Destaque da Home atualizado':'Home highlight updated');
  };
  function notice(key) {
    setToast(text[lang][key] || key);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 4500);
  }
  useEffect(() => {
    const controller = new AbortController();
    setLoadError(false);
    Promise.all(
      [
        "cards",
        "images",
        "summaries",
        "banlist",
        "relations",
        "catalog-meta",
        "recipes",
        "catalog-audit",
      ].map((n) =>
        fetch(`/data/${n}.json`, { signal: controller.signal }).then((r) => {
          if (!r.ok) throw Error();
          return r.json();
        }),
      ),
    )
      .then(([cards, images, summaries, banlist, relations, meta, recipes, audit]) => {
        let saved;
        try {
          saved = JSON.parse(localStorage.getItem(STORAGE) || "null");
        } catch {}
        const map = new Map(cards.map((c) => [c.id, c]));
        let restored = [];
        if (saved?.decks)
          for (const d of saved.decks) {
            try {
              const valid = parseDeck(JSON.stringify(d), map);
              restored.push({
                ...valid,
                id:
                  typeof d.id === "string" && /^[\w-]+$/.test(d.id)
                    ? d.id
                    : valid.id,
              });
            } catch {}
          }
        setPayload({
          cards,
          images: new Set(images),
          summaries,
          map,
          banlist,
          relations,
          meta, recipes, audit,
        });
        if (["name","id-asc","id-desc","release-asc","release-desc"].includes(saved?.sortOrder)) setSortOrder(saved.sortOrder);
        setDecks(restored);
        setActiveId(restored.some(d=>d.id===saved?.activeId)?saved.activeId:restored[0]?.id || "draft");
        setRecent(Array.isArray(saved?.recent)?saved.recent.filter(id=>map.has(id)).slice(0,20):[]);
        setPinned(Array.isArray(saved?.pinned)?saved.pinned.slice(0,2).map(id=>map.has(id)?id:null):[]);
        if(['auto','recent','custom'].includes(saved?.heroMode))setHeroMode(saved.heroMode);
        if (["comfortable", "dense", "mini"].includes(saved?.density))
          setDensity(saved.density);
        if (typeof saved?.hideModern === "boolean")
          setHideModern(saved.hideModern);
        setFavorites(
          Array.isArray(saved?.favorites)
            ? saved.favorites.filter((id) => map.has(id))
            : [],
        );
        if (["pt", "en"].includes(saved?.lang)) setLang(saved.lang);
        if (typeof saved?.reduceMotion === "boolean")
          setReduceMotion(saved.reduceMotion);
      })
      .catch((e) => {
        if (e.name !== "AbortError") setLoadError(true);
      });
    return () => controller.abort();
  }, [attempt]);
  useEffect(() => cloud.watchUser(setUser), []);
  useEffect(() => {
    document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
    document.documentElement.dataset.motion = reduceMotion ? "reduced" : "full";
    if (payload)
      try {
        localStorage.setItem(
          STORAGE,
          JSON.stringify({
            decks,
            favorites,
            lang,
            reduceMotion,
            density,
            hideModern, activeId, recent, pinned, heroMode, sortOrder,
          }),
        );
      } catch {
        setToast(text[lang].storageError);
      }
  }, [decks, favorites, lang, reduceMotion, density, hideModern, activeId, recent, pinned, heroMode, sortOrder, payload]);
  useEffect(() => {
    if (selected && dialog.current) {
      dialog.current.showModal();
      dialog.current.scrollTop = 0;
      setThree(false);
      setMode("simple");
    }
  }, [selected]);
  useEffect(
    () => setPage(0),
    [
      query,
      category,
      race,
      attribute,
      archetype,
      scope,
      hideModern,
      restriction,
      density,
    ],
  );
  const deck = decks.find((d) => d.id === activeId) ||
    decks[0] || { ...emptyDeck, name: t("deckName") };
  const name = (c) => (lang === "pt" ? c.name_pt || c.name : c.name);
  const filtered = useMemo(
    () =>
      payload
        ? filterCards(
            scope === "featured"
              ? payload.cards.filter((c) => payload.images.has(c.id))
              : payload.cards,
            {
              query,
              category,
              race,
              attribute,
              archetype,
              favorites,
              onlyFavorites: scope === "favorites",
              hideModern,
              restriction,
              banlist: payload.banlist,
            },
          )
        : [],
    [
      payload,
      query,
      category,
      race,
      attribute,
      archetype,
      scope,
      favorites,
      hideModern,
      restriction,
    ],
  );
  const ordered = useMemo(()=>sortCards(filtered,sortOrder,lang),[filtered,sortOrder,lang]);
  const pageSize = density === "mini" ? 96 : density === "dense" ? 48 : 24,
    shown = ordered.slice(page * pageSize, (page + 1) * pageSize);
  const selectors = useMemo(
    () =>
      payload
        ? Object.fromEntries(
            ["race", "attribute", "archetype"].map((k) => [
              k,
              [
                ...new Set(payload.cards.map((c) => c[k]).filter(Boolean)),
              ].sort(),
            ]),
          )
        : {},
    [payload],
  );
  const update = (next) =>
    setDecks((ds) =>
      ds.some((d) => d.id === next.id)
        ? ds.map((d) => (d.id === next.id ? next : d))
        : [...ds, next],
    );
  const add = (c) => {
    try {
      update(addCard(deck, c, target));
      notice("deckAdded");
    } catch (e) {
      notice(e.message);
    }
  };
  const toggleFav = (id) =>
    setFavorites((a) =>
      a.includes(id) ? a.filter((x) => x !== id) : [...a, id],
    );
  function chooseDeck(d) {
    setActiveId(d.id);
    setView("decks");
    setEditor(true);
    setSection("main");
  }
  function createDeck() {
    const d = {
      id: crypto.randomUUID(),
      name: t("deckName"),
      format: "casual",
      main: [],
      extra: [],
      side: [],
    };
    setDecks((a) => [...a, d]);
    chooseDeck(d);
  }
  function duplicate() {
    const d = {
      ...deck,
      id: crypto.randomUUID(),
      name: deck.name.slice(0, 88) + (lang === "pt" ? " — cópia" : " — copy"),
    };
    setDecks((a) => [...a, d]);
    chooseDeck(d);
  }
  async function importFile(e) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    try {
      if (f.size > 200000) throw Error("invalidImport");
      const raw = await f.text();
      let backup;
      try {
        backup = JSON.parse(raw);
      } catch {}
      if (Array.isArray(backup?.decks)) {
        if (backup.decks.length > 100) throw Error("invalidImport");
        const imported = backup.decks.map((d) =>
          parseDeck(JSON.stringify(d), payload.map),
        );
        if (!imported.length) throw Error("invalidImport");
        setDecks((a) => [...a, ...imported]);
        if (Array.isArray(backup.favorites))
          setFavorites((a) => [
            ...new Set([
              ...a,
              ...backup.favorites.filter((id) => payload.map.has(id)),
            ]),
          ]);
        chooseDeck(imported[0]);
      } else {
        const d = parseDeck(raw, payload.map);
        setDecks((a) => [...a, d]);
        chooseDeck(d);
      }
      notice("importOk");
    } catch {
      notice("invalidImport");
    }
  }
  async function doCloud(action) {
    setBusy(true);
    try {
      if (action === "login") await cloud.login();
      if (action === "guest") await cloud.loginGuest();
      if (action === "logout") await cloud.logout();
      if (action === "save") {
        await cloud.saveCloud(user, deck);
        notice("cloudSaved");
      }
      if (action === "load") {
        const remote = await cloud.readCloud(user);
        const valid = remote.map((d) =>
          parseDeck(JSON.stringify(d), payload.map),
        );
        setDecks((a) => [...a, ...valid]);
        notice("cloudLoaded");
      }
    } catch {
      notice("error");
    } finally {
      setBusy(false);
    }
  }
  function reset() {
    setRestriction("");
    setHideModern(false);
    setQuery("");
    setCategory("");
    setRace("");
    setAttribute("");
    setArchetype("");
    setPage(0);
  }
  const nav = [
    ["catalog", Layers],
    ["decks", Box],
    ["guide", BookOpen],
    ["settings", Settings],
  ];
  if (!payload)
    return (
      <div className="boot">
        <div className="brand-symbol">◇</div>
        <h1>
          DUEL <span>ATLAS</span>
        </h1>
        <p>{loadError ? t("loadError") : t("loading")}</p>
        {loadError ? (
          <button onClick={() => setAttempt((a) => a + 1)}>{t("retry")}</button>
        ) : (
          <div className="loader" />
        )}
      </div>
    );
  const hero = heroCards(decks,activeId,recent,pinned,heroMode,payload.map);
  const issues = validateDeck(deck, payload.map);
  const violations = banViolations(deck, payload.banlist);
  const selectedSummary = selected
    ? summaryFor(selected, lang, payload.summaries)
    : null;
  const stats = {
    monsters: deck.main.filter((id) =>
      payload.map.get(id)?.type.includes("Monster"),
    ).length,
    spells: deck.main.filter((id) => payload.map.get(id)?.type === "Spell Card")
      .length,
    traps: deck.main.filter((id) => payload.map.get(id)?.type === "Trap Card")
      .length,
  };
  const grid = (list, compact = false) => (
    <div className={`card-grid ${compact ? "compact" : ""} density-${density}`}>
      {list.map((c) => (
        <article className="card-tile" key={c.id}>
          <button
            className={`fav ${favorites.includes(c.id) ? "is-fav" : ""}`}
            aria-label={`${t("favorites")}: ${name(c)}`}
            onClick={() => toggleFav(c.id)}
          >
            <Heart
              size={16}
              fill={favorites.includes(c.id) ? "currentColor" : "none"}
            />
          </button>
          <button
            className="art-button"
            onClick={() => setSelected(c)}
            aria-label={`${t("details")}: ${name(c)}`}
          >
            <CardArt card={c} images={payload.images} label={t("noImage")} />
          </button>
          <span
            className={`card-category ${c.type === "Spell Card" ? "spell" : c.type === "Trap Card" ? "trap" : ""}`}
          >
            {typeLabel(c.type,lang)}
          </span>
          <button className="card-name" onClick={() => setSelected(c)}>
            {name(c)}
          </button>
          {sortOrder.startsWith("release") && <small className="card-release">TCG · {c.tcg_date || (lang==='pt'?'Data indisponível':'Date unavailable')}</small>}
          {sortOrder.startsWith("id") && <small className="card-release">{c.passcode || `ID ${c.id}`}</small>}
          <div className="tile-bottom">
            <span>
              {c.atk != null ? `ATK ${c.atk < 0 ? "?" : c.atk}` : raceLabel(c.race,lang)}
            </span>
            <button
              onClick={() => add(c)}
              aria-label={`${t("add")}: ${name(c)}`}
            >
              <Plus size={17} />
            </button>
          </div>
        </article>
      ))}
    </div>
  );
  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "open" : ""}`}>
        <a
          className="brand"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            setView("catalog");
          }}
        >
          <span className="brand-symbol">◇</span>
          <div>
            DUEL <b>ATLAS</b>
            <small>YU-GI-OH! COMPANION</small>
          </div>
        </a>
        <div className="nav-label">
          {lang === "pt" ? "SEU UNIVERSO" : "YOUR UNIVERSE"}
        </div>
        <nav>
          {nav.map(([id, Icon]) => (
            <button
              key={id}
              className={view === id ? "active" : ""}
              onClick={() => {
                setView(id);
                setMobileMenu(false);
              }}
            >
              <Icon size={20} />
              {t(id)}
              {id === "decks" && (
                <span className="nav-count">{decks.length}</span>
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <Shield size={17} />
          <span>
            {t("local")}
            <small>{t("localOnly")}</small>
          </span>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <button
            className="mobile-menu icon-button"
            aria-label="Menu"
            onClick={() => setMobileMenu(!mobileMenu)}
          >
            <Menu />
          </button>
          <div className="breadcrumb">
            DUEL ATLAS <span>/</span> <b>{t(view)}</b>
          </div>
          <div className="top-actions">
            <button
              className="language-switch"
              onClick={() => setLang((l) => (l === "pt" ? "en" : "pt"))}
              aria-label="Português / English"
            >
              <span className={lang === "pt" ? "on" : ""}>PT</span>
              <span className={lang === "en" ? "on" : ""}>EN</span>
            </button>
            <button className="account" onClick={() => setView("settings")}>
              <span className="avatar">{user ? "✓" : "D"}</span>
              <span>
                {user
                  ? user.isAnonymous
                    ? lang === "pt"
                      ? "Visitante"
                      : "Guest"
                    : "Firebase"
                  : t("device")}
              </span>
            </button>
          </div>
        </header>
        <AudioScene scene={selected ? "card" : view === "catalog" ? "home" : null}/><main key={view} className="workspace enter">
          {view === "catalog" && (
            <>
              <section className="hero">
                <div className="hero-grid" />
                <div className="hero-copy">
                  <div className="eyebrow">
                    <span />
                    TCG · CARD DATABASE
                  </div>
                  <h1>
                    {t("heroTitle")
                      .split("\n")
                      .map((s, i) => (
                        <React.Fragment key={s}>
                          {i > 0 && <br />}
                          {s}
                        </React.Fragment>
                      ))}
                  </h1>
                  <p>{t("heroDesc")}</p>
                  <button className="primary" onClick={createDeck}>
                    <Layers size={18} />
                    {t("newDeck")}
                  </button>
                  <div className="hero-stats">
                    <span>
                      <b>{payload.cards.length.toLocaleString(lang)}</b>
                      {t("all")}
                    </span>
                    <span>
                      <b>PT / EN</b>
                      {t("language")}
                    </span>
                    <span>
                      <b>3D</b>
                      {t("details")}
                    </span>
                  </div>
                </div>
                <div className="hero-art">
                  <div className="orbital one" />
                  <div className="orbital two" />
                  {[hero[1],hero[0]].map((card,index)=><button key={index} className={`hero-card ${index===0?'behind':'front'}`} data-card-id={card?.id || ''} disabled={!card} aria-label={card?`${t('details')}: ${name(card)}`:(lang==='pt'?'Explore cartas para personalizar':'Explore cards to personalize')} onClick={()=>card && setSelected(card)}>
                    <img src={card?artUrl(card.id,payload.images):'/card-back.jpg'} alt={card?name(card):(lang==='pt'?'Verso da carta':'Card back')} onError={e=>{if(!e.currentTarget.src.endsWith('/card-back.jpg'))e.currentTarget.src='/card-back.jpg'}} />
                  </button>)}
                  <div className="hero-caption">
                    <Sparkles size={16} />
                    <span>
                      {t("highlight")}
                      <b>{hero[0]?name(hero[0]):lang==='pt'?'SUA COLEÇÃO, SEU ESTILO':'YOUR COLLECTION, YOUR STYLE'}</b>
                    </span>
                  </div>
                </div>
              </section>
              <p className="muted small catalog-scope">{lang==="pt"?"Catálogo TCG/OCG; não inclui Rush Duel. Novidades podem usar IDs provisórios.":"TCG/OCG catalog; excludes Rush Duel. New releases may use provisional IDs."} {payload.audit && `${payload.audit.matched}/${payload.audit.officialCount} ${lang==="pt"?"IDs do índice oficial PT conferidos":"official PT index IDs matched"}`}</p>
              <div className="home-preferences">
                <label>{lang==='pt'?'Cartas flutuantes da Home':'Floating Home cards'} <select aria-label="Home cards" value={heroMode} onChange={e=>setHeroMode(e.target.value)}>
                  <option value="auto">{lang==='pt'?'Meu deck → últimas vistas':'My deck → recently viewed'}</option>
                  <option value="recent">{lang==='pt'?'Últimas visualizadas':'Recently viewed'}</option>
                  <option value="custom">{lang==='pt'?'Escolha manual':'Pinned cards'}</option>
                </select></label>
                <small>{lang==='pt'?'Abra uma carta e use Destaque 1 ou 2 para fixar sua escolha.':'Open a card and use Highlight 1 or 2 to pin your choice.'}</small>
              </div>
              {scope === "favorites" && <WishlistPanel cards={favorites.map(id=>payload.map.get(id)).filter(Boolean)} lang={lang}/>}
              <div className="section-heading">
                <div>
                  <div className="eyebrow">{lang==='pt'?'EXPLORAR CARTAS':'CARD EXPLORER'}</div>
                  <h2>{t("catalog")}</h2>
                </div>
                <div className="scope-tabs">
                  {["featured", "all", "favorites"].map((s) => (
                    <button
                      key={s}
                      className={scope === s ? "active" : ""}
                      onClick={() => {
                        setScope(s);
                        setPage(0);
                      }}
                    >
                      {s === "favorites" && <Heart size={15} />} {t(s)}
                    </button>
                  ))}
                </div>
              </div>
              <div className="filters">
                <label className="searchbox">
                  <Search size={20} />
                  <input
                    aria-label={t("search")}
                    placeholder={t("search")}
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      if (scope === "featured") setScope("all");
                    }}
                  />
                </label>
                <label>
                  <span>{t("category")}</span>
                  <select
                    value={category}
                    onChange={(e) => {
                      setCategory(e.target.value);
                      if (/Synchro|XYZ/.test(e.target.value))
                        setHideModern(false);
                    }}
                  >
                    <option value="">{t("all")}</option>
                    {[
                      "Monster",
                      "Normal",
                      "Effect",
                      "Fusion",
                      "Ritual",
                      "Synchro",
                      "XYZ",
                      "Pendulum",
                      "Link",
                      "Tuner",
                      "Spell Card",
                      "Trap Card",
                      "Token",
                      "Skill Card",
                    ].map((x) => (
                      <option key={x} value={x}>
                        {typeLabel(x,lang)}
                      </option>
                    ))}
                  </select>
                </label>
                <details className="advanced-filters">
                  <summary>
                    <SlidersHorizontal size={17} />
                    {lang === "pt" ? "Mais filtros" : "More filters"}
                  </summary>
                  <div>
                    {[
                      ["race", race, setRace],
                      ["attribute", attribute, setAttribute],
                      ["archetype", archetype, setArchetype],
                    ].map(([k, v, set]) => (
                      <label key={k}>
                        {t(k)}
                        <select value={v} onChange={(e) => set(e.target.value)}>
                          <option value="">{t("all")}</option>
                          {selectors[k].map((x) => (
                            <option key={x} value={x}>
                              {k === "attribute" && lang === "pt"
                                ? attr[x] || x
                                : k === "race" ? raceLabel(x,lang) : x}
                            </option>
                          ))}
                        </select>
                      </label>
                    ))}
                    <button onClick={reset}>
                      <RotateCcw size={16} />
                      {t("clear")}
                    </button>
                  </div>
                </details>
              </div>
              <div className="catalog-controls">
                <label className="modern-switch">
                  <input
                    type="checkbox"
                    checked={!hideModern}
                    onChange={(e) => setHideModern(!e.target.checked)}
                  />
                  {lang === "pt"
                    ? "Incluir Sincro e Xyz"
                    : "Include Synchro and Xyz"}
                </label>
                <label>
                  {lang === "pt"
                    ? "Banlist oficial TCG"
                    : "Official TCG banlist"}
                  <select
                    aria-label="Banlist"
                    value={restriction}
                    onChange={(e) => {
                      setRestriction(e.target.value);
                      if (e.target.value) setHideModern(false);
                    }}
                  >
                    <option value="">{t("all")}</option>
                    <option value="listed">
                      {lang === "pt"
                        ? "Todas com restrição"
                        : "All restrictions"}
                    </option>
                    {["Forbidden", "Limited", "Semi-Limited"].map((x) => (
                      <option value={x} key={x}>
                        {statusLabel(x, lang)}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {lang === "pt" ? "Visualização" : "View"}
                  <select
                    aria-label="Grid density"
                    value={density}
                    onChange={(e) => setDensity(e.target.value)}
                  >
                    <option value="comfortable">
                      {lang === "pt" ? "Detalhada" : "Detailed"}
                    </option>
                    <option value="dense">
                      {lang === "pt" ? "Grade compacta" : "Compact grid"}
                    </option>
                    <option value="mini">
                      {lang === "pt" ? "Mini cartas" : "Mini cards"}
                    </option>
                  </select>
                </label>
              </div>
              <p className="muted small">
                {hideModern
                  ? lang === "pt"
                    ? "Filtro inicial ativo: Sincro e Xyz ocultos. "
                    : "Default filter: Synchro and Xyz hidden. "
                  : ""}
                <a
                  href={payload.banlist.source}
                  target="_blank"
                  rel="noreferrer"
                >
                  {payload.banlist.title}
                </a>
              </p>
              <div className="results-row">
                <span>
                  <b>{filtered.length.toLocaleString(lang)}</b> {t("results")}
                </span>
                <label>
                  {t("add")} →{" "}
                  <select
                    value={activeId}
                    onChange={(e) => setActiveId(e.target.value)}
                  >
                    {!decks.length && (
                      <option value="draft">
                        {lang === "pt"
                          ? "Novo deck ao adicionar"
                          : "New deck when adding"}
                      </option>
                    )}
                    {decks.map((d) => (
                      <option value={d.id} key={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="catalog-order">{lang==='pt'?'Ordenar por':'Sort by'}<select aria-label="Catalog order" value={sortOrder} onChange={e=>{setSortOrder(e.target.value);setPage(0);}}>
              <option value="name">{lang==='pt'?'Nome A–Z':'Name A–Z'}</option><option value="id-asc">{lang==='pt'?'Número crescente':'Number ascending'}</option><option value="id-desc">{lang==='pt'?'Número decrescente':'Number descending'}</option><option value="release-asc">{lang==='pt'?'Lançamento TCG: antigo → novo':'TCG release: oldest first'}</option><option value="release-desc">{lang==='pt'?'Lançamento TCG: novo → antigo':'TCG release: newest first'}</option></select></label>
              <p className="muted small">{lang==='pt'?'Número não indica cronologia. Datas refletem o primeiro lançamento TCG disponível; sem data ao final.':'Numbers are not chronological. Dates reflect the first known TCG release; undated cards appear last.'}</p>
              {shown.length ? (
                grid(shown)
              ) : (
                <div className="empty">
                  <Search />
                  <h3>{t("noResults")}</h3>
                  <p>{t("trySearch")}</p>
                  <button onClick={reset}>{t("clear")}</button>
                </div>
              )}
              <div className="pagination">
                <button
                  disabled={page === 0}
                  onClick={() => setPage((p) => p - 1)}
                >
                  <ChevronLeft size={18} />
                  {t("previous")}
                </button>
                <span>
                  {page + 1} /{" "}
                  {Math.max(1, Math.ceil(filtered.length / pageSize))}
                </span>
                <button
                  disabled={(page + 1) * pageSize >= filtered.length}
                  onClick={() => setPage((p) => p + 1)}
                >
                  {t("more")}
                  <ChevronRight size={18} />
                </button>
              </div>
            </>
          )}
          {view === "decks" && (
            <>
              <div className="section-heading">
                <div>
                  <div className="eyebrow">{lang==='pt'?'OFICINA DE DECKS':'DECK WORKSHOP'}</div>
                  <h1 className="page-title">
                    {editor ? t("editor") : t("choose")}
                  </h1>
                  <p>{t("notes")}</p>
                </div>
                <button className="primary" onClick={createDeck}>
                  <Plus size={18} />
                  {t("newDeck")}
                </button>
              </div>
              <div className="catalog-controls">
                {decks.some((d) => /^(chaos-ra|classic-\d+)$/.test(d.id)) && (
                  <button
                    className="danger"
                    onClick={() => {
                      if (
                        confirm(
                          lang === "pt"
                            ? "Remover os decks de exemplo deste dispositivo? Os decks da nuvem serão preservados."
                            : "Remove sample decks from this device? Cloud decks are preserved.",
                        )
                      ) {
                        setDecks((ds) =>
                          ds.filter(
                            (d) => !/^(chaos-ra|classic-\d+)$/.test(d.id),
                          ),
                        );
                        setEditor(false);
                      }
                    }}
                  >
                    {lang === "pt"
                      ? "Remover decks de exemplo"
                      : "Remove sample decks"}
                  </button>
                )}
                {!decks.length && (
                  <p>
                    {lang === "pt"
                      ? "Sua coleção começa vazia. Crie um deck ou carregue os seus decks da conta."
                      : "Your collection starts empty. Create a deck or load your account decks."}
                  </p>
                )}
              </div>
              <div className="deck-gallery">
                {decks.map((d, i) => (
                  <button
                    className={`deck-portal ${activeId === d.id && editor ? "selected" : ""}`}
                    key={d.id}
                    onClick={() => chooseDeck(d)}
                    style={{ "--deck-hue": `${i * 52 + 260}deg` }}
                  >
                    <div className="portal-bg" />
                    <div className="deck-box">
                      <div className="box-front">
                        <img
                          src={`/cards/${[10000010, 72989439, 77585513, 77585513, 10000010, 10000010][i % 6]}.jpg`}
                          onError={(e) =>
                            (e.currentTarget.src = "/cards/10000010.jpg")
                          }
                          alt=""
                        />
                        <span>
                          DUEL
                          <br />
                          ATLAS
                        </span>
                      </div>
                      <div className="box-side" />
                      <div className="box-top" />
                    </div>
                    <span className="portal-caption">
                      <b>{d.name}</b>
                      <small>
                        {d.main.length} MAIN · {d.extra.length} EXTRA ·{" "}
                        {d.side.length} SIDE
                      </small>
                    </span>
                  </button>
                ))}
              </div>
              {editor && (
                <div className="editor-layout">
                  <section className="deck-board">
                    <div className="board-head">
                      <label>
                        {t("rename")}
                        <input
                          value={deck.name}
                          maxLength={100}
                          onChange={(e) =>
                            update({ ...deck, name: e.target.value })
                          }
                          onBlur={() => {
                            if (!deck.name.trim())
                              update({ ...deck, name: t("deckName") });
                          }}
                        />
                      </label>
                      <label>
                        {t("format")}
                        <select
                          value={deck.format}
                          onChange={(e) =>
                            update({ ...deck, format: e.target.value })
                          }
                        >
                          {[
                            "casual",
                            "advanced",
                            "traditional",
                            "genesys",
                            "goat",
                          ].map((f) => (
                            <option value={f} key={f}>
                              {t(f)}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <div className="board-tabs">
                      {["main", "extra", "side"].map((s) => (
                        <button
                          className={section === s ? "active" : ""}
                          key={s}
                          onClick={() => setSection(s)}
                        >
                          {t(s)} <b>{deck[s].length}</b>
                        </button>
                      ))}
                    </div>
                    <div className="deck-card-grid">
                      {[...new Set(deck[section])].map((id) => {
                        const c = payload.map.get(id);
                        if (!c) return null;
                        return (
                          <article key={id} className="deck-card">
                            <button
                              className="deck-image"
                              onClick={() => setSelected(c)}
                            >
                              <CardArt
                                card={c}
                                images={payload.images}
                                label={t("noImage")}
                              />
                              <span className="quantity">
                                ×{deck[section].filter((x) => x === id).length}
                              </span>
                            </button>
                            <div className="quantity-control">
                              <button
                                aria-label={`${t("delete")} ${name(c)}`}
                                onClick={() =>
                                  update(removeCard(deck, id, section))
                                }
                              >
                                <Minus size={14} />
                              </button>
                              <span>{name(c)}</span>
                              <button
                                aria-label={`${t("add")} ${name(c)}`}
                                onClick={() => {
                                  try {
                                    update(addCard(deck, c, section));
                                  } catch (e) {
                                    notice(e.message);
                                  }
                                }}
                              >
                                <Plus size={14} />
                              </button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                    {!deck[section].length && (
                      <div className="empty">
                        <Layers />
                        <p>{t("emptyDeck")}</p>
                      </div>
                    )}
                    <button
                      className="add-slot"
                      onClick={() => {
                        setView("catalog");
                        setScope("all");
                        setTarget(section);
                      }}
                    >
                      <Plus size={20} />
                      {t("add")}
                    </button>
                    <div className="editor-tools">
                      <button
                        onClick={() => {
                          try {
                            localStorage.setItem(
                              STORAGE,
                              JSON.stringify({
                                decks,
                                favorites,
                                lang,
                                reduceMotion,
                              }),
                            );
                            notice("saved");
                          } catch {
                            notice("storageError");
                          }
                        }}
                      >
                        <Save size={16} />
                        {t("save")}
                      </button>
                      <button onClick={duplicate}>
                        <Copy size={16} />
                        {t("duplicate")}
                      </button>
                      <button
                        onClick={() =>
                          download(
                            deck.name + ".json",
                            JSON.stringify(deck, null, 2),
                          )
                        }
                      >
                        <Download size={16} />
                        JSON
                      </button>
                      <button
                        onClick={() =>
                          download(
                            deck.name + ".ydk",
                            exportYdk(deck),
                            "text/plain",
                          )
                        }
                      >
                        <Download size={16} />
                        YDK
                      </button>
                      <button onClick={() => importRef.current.click()}>
                        <Upload size={16} />
                        {t("import")}
                      </button>
                      <button
                        className="danger"
                        onClick={() => {
                          if (confirm(t("confirmDelete"))) {
                            const remaining = decks.filter(
                              (d) => d.id !== deck.id,
                            );
                            setDecks(remaining);
                            setActiveId(remaining[0]?.id || "draft");
                            setEditor(false);
                          }
                        }}
                      >
                        <Trash2 size={16} />
                        {t("delete")}
                      </button>
                    </div>
                  </section>
                  <aside className="deck-analysis">
                    <DeckCostPanel deck={deck} lang={lang}/>
                    <div className="panel">
                      <div className="eyebrow">{lang==='pt'?'VISÃO DO DECK':'DECK OVERVIEW'}</div>
                      <h2>
                        {deck.main.length}
                        <small> / 40–60</small>
                      </h2>
                      <h3>{t("cost")}</h3>
                      <div className="distribution">
                        {Object.entries(stats).map(([k, n]) => (
                          <span
                            key={k}
                            className={k}
                            style={{ flex: Math.max(n, 0.1) }}
                          />
                        ))}
                      </div>
                      {Object.entries(stats).map(([k, n]) => (
                        <div className="stat-line" key={k}>
                          <span>
                            <i className={k} />
                            {t(k)}
                          </span>
                          <b>{n}</b>
                        </div>
                      ))}
                      <hr />
                      <h3>
                        <Shield size={18} />
                        {t("structure")}
                      </h3>
                      {issues.length ? (
                        issues.map((i) => (
                          <p className="issue" key={i}>
                            <AlertTriangle size={15} />
                            {t(i)}
                          </p>
                        ))
                      ) : (
                        <p className="success">
                          <Check size={18} />
                          {t("structureOk")}
                        </p>
                      )}
                      <h3>
                        {lang === "pt"
                          ? "Restrições de cartas"
                          : "Card restrictions"}{" "}
                        ·{" "}
                        {deck.format === "traditional"
                          ? "Traditional"
                          : "TCG Advanced"}
                      </h3>
                      <p className="muted small">
                        {lang === "pt"
                          ? "Referência para consulta; seu deck casual é preservado. Outros formatos têm regras próprias."
                          : "Reference check; your casual deck is preserved. Other formats use separate rules."}
                      </p>
                      {violations.length ? (
                        violations.map((v) => (
                          <button
                            className="issue ban-issue"
                            key={v.id}
                            onClick={() => setSelected(payload.map.get(v.id))}
                          >
                            {name(payload.map.get(v.id))} —{" "}
                            {statusLabel(v.status, lang)} ({v.count}/{v.limit})
                          </button>
                        ))
                      ) : (
                        <p className="success">
                          {lang === "pt"
                            ? "Nenhum excesso na lista consultada."
                            : "No excess copies on the checked list."}
                        </p>
                      )}
                      <p className="muted small">
                        Extra: {deck.extra.length}/15 · Fusion / Synchro / Xyz /
                        Link
                      </p>
                      <p className="muted small">{payload.banlist.title}</p>
                      <p className="muted small">{t("legal")}</p>
                      <a
                        href="https://www.yugioh-card.com/en/limited/"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Konami · Forbidden & Limited
                      </a>
                    </div>
                    <div className="panel">
                      <Cloud size={23} />
                      <h3>{t("sync")}</h3>
                      {cloud.configured ? (
                        <>
                          <button
                            disabled={busy || !user}
                            onClick={() => doCloud("save")}
                          >
                            {t("cloudSave")}
                          </button>
                          <button
                            disabled={busy || !user}
                            onClick={() => doCloud("load")}
                          >
                            {t("cloudLoad")}
                          </button>
                          {!user && (
                            <button onClick={() => doCloud("login")}>
                              {t("connect")}
                            </button>
                          )}
                        </>
                      ) : (
                        <p className="muted">{t("pending")}</p>
                      )}
                    </div>
                  </aside>
                </div>
              )}
            </>
          )}
          {view === "guide" && <Guide lang={lang} t={t} />}
          {view === "settings" && (
            <>
              <div className="eyebrow">YOUR EXPERIENCE</div>
              <h1 className="page-title">{t("settings")}</h1>
              <div className="settings-grid"><CardMusic lang={lang}/>
                <section className="panel">
                  <h2>{t("language")}</h2>
                  <div className="scope-tabs">
                    {["pt", "en"].map((l) => (
                      <button
                        className={lang === l ? "active" : ""}
                        key={l}
                        onClick={() => setLang(l)}
                      >
                        {l === "pt" ? "Português" : "English"}
                      </button>
                    ))}
                  </div>
                  <hr />
                  <label className="switch-row">
                    <span>
                      <b>{t("motion")}</b>
                      <p>{t("motionHint")}</p>
                    </span>
                    <input
                      type="checkbox"
                      checked={reduceMotion}
                      onChange={(e) => setReduceMotion(e.target.checked)}
                    />
                  </label>
                </section>
                <section className="panel">
                  <Cloud />
                  <h2>{t("sync")}</h2>
                  {cloud.configured ? (
                    <>
                      <p>
                        {user ? "Firebase · " + t("cloudSave") : t("connect")}
                      </p>
                      <button
                        className="primary"
                        disabled={busy}
                        onClick={() => doCloud(user ? "logout" : "login")}
                      >
                        {user ? <LogOut size={18} /> : <LogIn size={18} />}{" "}
                        {user ? t("logout") : t("connect")}
                      </button>
                      {!user && (
                        <button
                          disabled={busy}
                          onClick={() => doCloud("guest")}
                        >
                          {lang === "pt"
                            ? "Entrar como visitante"
                            : "Continue as guest"}
                        </button>
                      )}
                      {user?.isAnonymous && (
                        <>
                          <p className="small">
                            {lang === "pt"
                              ? "Vincule ao Google para recuperar os decks em outro dispositivo."
                              : "Link Google to recover your decks on another device."}
                          </p>
                          <button
                            disabled={busy}
                            onClick={() => doCloud("login")}
                          >
                            {t("connect")}
                          </button>
                        </>
                      )}
                      {user && (
                        <button disabled={busy} onClick={() => doCloud("load")}>
                          {t("cloudLoad")}
                        </button>
                      )}
                    </>
                  ) : (
                    <>
                      <h3>{t("pending")}</h3>
                      <p>{t("pendingHelp")}</p>
                    </>
                  )}
                </section>
                <section className="panel">
                  <h2>{t("data")}</h2>
                  <p>{t("dataInfo")}</p>
                  <p>{t("summaryInfo")}</p>
                  <a
                    href="https://ygoprodeck.com/api-guide/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    YGOPRODeck
                  </a>
                </section>
                <section className="panel">
                  <h2>Backup</h2>
                  <p>{t("localOnly")}</p>
                  <button
                    onClick={() =>
                      download(
                        "duel-atlas-backup.json",
                        JSON.stringify({ decks, favorites, lang }, null, 2),
                      )
                    }
                  >
                    <Download size={18} /> {t("export")} ({decks.length} decks)
                  </button>
                  <button onClick={() => importRef.current.click()}>
                    <Upload size={18} />
                    {t("import")}
                  </button>
                </section>
              </div>
            </>
          )}
        </main>
        <footer className="footer">
          DUEL ATLAS{" "}
          <span>
            {lang === "pt"
              ? "Projeto de fã independente. Não afiliado à Konami."
              : "Independent fan project. Not affiliated with Konami."}
          </span>
          <span>
            DATA SNAPSHOT ·{" "}
            {new Date(payload.meta.checkedAt).toLocaleDateString(lang)}
          </span>
        </footer>
      </div>
      <input
        hidden
        type="file"
        ref={importRef}
        accept=".json,.ydk"
        onChange={importFile}
      />
      {selected && (
        <dialog
          className="card-dialog"
          ref={dialog}
          onClose={() => setSelected(null)}
          onCancel={() => setSelected(null)}
        >
          <div className="dialog-top">
            <span>
              DUEL ATLAS <b>/ {t("details")}</b>
            </span>
            <div>
              <button
                aria-label={t("full")}
                onClick={() => {
                  if (!document.fullscreenElement)
                    dialog.current.requestFullscreen?.().catch(() => {});
                  else document.exitFullscreen?.();
                }}
              >
                <Maximize size={19} />
              </button>
              <button
                aria-label={t("close")}
                onClick={() => dialog.current.close()}
              >
                <X size={24} />
              </button>
            </div>
          </div>
          <div className="detail-layout">
            <div className="detail-art">
              <div className="detail-orbit" />
              {three ? (
                <Suspense fallback={<div className="loader" />}>
                  <Card3D
                    lang={lang}
                    src={artUrl(selected.id, payload.images)}
                    reduceMotion={reduceMotion}
                    label={name(selected)}
                  />
                </Suspense>
              ) : (
                <CardArt
                  card={selected}
                  images={payload.images}
                  className="full-card"
                  label={t("noImage")}
                />
              )}
              <button
                className="view-toggle"
                onClick={() => setThree((v) => !v)}
              >
                <Box size={18} />
                {three ? t("view2d") : t("view3d")}
              </button>
              {three && <small>{t("drag")}</small>}
            </div>
            <div className="detail-content">
              <div className="eyebrow">
                {typeLabel(selected.type,lang)}
              </div>
              <h1>{name(selected)}</h1>
              {name(selected) !== selected.name && (
                <p className="english-name">{selected.name}</p>
              )}
              <div className="card-metadata">
                {selected.attribute && (
                  <span>
                    {lang === "pt"
                      ? attr[selected.attribute] || selected.attribute
                      : selected.attribute}
                  </span>
                )}
                <span>{raceLabel(selected.race,lang)}</span>
                {selected.level != null && <span>★ {selected.level}</span>}
                {selected.linkval && <span>LINK {selected.linkval}</span>}
                {selected.scale != null && (
                  <span>
                    {lang === "pt" ? "Escala" : "Scale"} {selected.scale}
                  </span>
                )}
                {selected.atk != null && (
                  <strong>
                    ATK {selected.atk < 0 ? "?" : selected.atk} / DEF{" "}
                    {selected.def == null
                      ? "—"
                      : selected.def < 0
                        ? "?"
                        : selected.def}
                  </strong>
                )}
              </div>
              <div className="effect-tabs">
                <button
                  className={mode === "simple" ? "active" : ""}
                  onClick={() => setMode("simple")}
                >
                  <Sparkles size={17} />
                  {t("simple")}
                </button>
                <button
                  className={mode === "original" ? "active" : ""}
                  onClick={() => setMode("original")}
                >
                  <BookOpen size={17} />
                  {t("original")}
                </button>
              </div>
              {mode === "simple" ? (
                <div className="effect-panel">
                  <div className="summary-label">
                    <Sparkles size={16} />
                    {t(selectedSummary.reviewed ? "reviewed" : "unreviewed")}
                  </div>
                  <div className="effect-text">
                    {selectedSummary.text
                      .split(/\r?\n|(?=●)/)
                      .filter((s) => s.trim())
                      .map((s, i) => (
                        <p key={i}>{s}</p>
                      ))}
                  </div>
                  {selectedSummary.watch && (
                    <div className="watch-box">
                      <b>
                        <AlertTriangle size={16} />
                        {t("watch")}
                      </b>
                      <p>{selectedSummary.watch}</p>
                    </div>
                  )}
                  <small>{t("summaryNote")}</small>
                </div>
              ) : (
                <div className="effect-panel">
                  <p className="original-text">
                    {lang === "pt"
                      ? selected.desc_pt || selected.desc
                      : selected.desc}
                  </p>
                  {lang === "pt" && !selected.desc_pt && (
                    <p className="muted small">{t("noTranslation")}</p>
                  )}
                </div>
              )}
              <div className="translation-info">
                {lang==='pt' && <p className="muted small">{selected.pt_source==='konami'?'Texto em português da base oficial Konami.':selected.pt_source==='machine'?'Tradução automática complementar para consulta; não é texto oficial. Confira o original em inglês.':selected.pt_source==='editorial'?'Tradução editorial complementar; não é texto oficial.':'Texto em português da base YGOPRODeck.'} {lang==='pt'?'A imagem preserva a impressão original em inglês.':''}</p>}
                <div className="home-pin-actions">{[0,1].map(slot=><button key={slot} aria-pressed={pinned[slot]===selected.id} onClick={()=>pinHero(slot)}>{pinned[slot]===selected.id?'✓ ':''}{lang==='pt'?'Destaque':'Highlight'} {slot+1}</button>)}</div>
              </div>
              {selected.catalog_only && <p className="issue">{lang === "pt" ? "Carta de coleção: não pode ser usada em duelos oficiais. ID interno, sem senha impressa confirmada. Arte indisponível nesta versão." : "Collector card: cannot be used in official Duels. Internal ID, no confirmed printed passcode. Artwork unavailable in this version."}</p>}
              <PricePanel card={selected} lang={lang}/>
              <section className="related-panel">
                <RelationDiagram card={selected} recipes={payload.recipes} map={payload.map} images={payload.images} lang={lang} onSelect={setSelected} artUrl={artUrl}/>
                <h3>
                  {lang === "pt" ? "Cartas relacionadas" : "Related cards"}
                </h3>
                <p className="muted small">
                  {lang === "pt"
                    ? "Ligações por nome citado no texto, nos dois sentidos. Não representam todas as combinações possíveis."
                    : "Links from exact names mentioned in either card text. Not every possible combination."}
                </p>
                <div className="related-links related-illustrated">
                  {relatedCards(
                    selected.id,
                    payload.relations,
                    payload.map,
                  ).map((c) => (
                    <button key={c.id} onClick={() => setSelected(c)}>
                      <img src={artUrl(c.id,payload.images)} alt="" loading="lazy" onError={e=>{e.currentTarget.src="/card-back.jpg";e.currentTarget.onerror=null;}}/><span>{name(c)} ↗</span>
                    </button>
                  ))}
                </div>
                {!relatedCards(selected.id, payload.relations, payload.map)
                  .length && (
                  <p className="muted small">
                    {lang === "pt"
                      ? "Nenhum vínculo nominal identificado."
                      : "No named relationship identified."}
                  </p>
                )}
                <p>
                  {statusLabel(
                    payload.banlist.entries[selected.id]?.advanced,
                    lang,
                  )}{" "}
                  · TCG Advanced
                </p>
              </section>
              <div className="detail-actions">
                <label>
                  {t("chooseTarget")}
                  <select
                    value={target}
                    onChange={(e) => setTarget(e.target.value)}
                  >
                    {["auto", "main", "extra", "side"].map((s) => (
                      <option value={s} key={s}>
                        {t(s)}
                      </option>
                    ))}
                  </select>
                </label>
                <button className="primary" onClick={() => add(selected)}>
                  <Plus size={18} />
                  {t("add")}
                </button>
                <button
                  aria-label={t("favorites")}
                  className={favorites.includes(selected.id) ? "is-fav" : ""}
                  onClick={() => toggleFav(selected.id)}
                >
                  <Heart
                    size={19}
                    fill={
                      favorites.includes(selected.id) ? "currentColor" : "none"
                    }
                  />
                </button>
              </div>
              <p className="muted small">{deck.name}</p>
              <a
                className="official-link"
                href={`https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=1&request_locale=${lang === "pt" ? "pt" : "en"}&keyword=${encodeURIComponent(name(selected))}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t("official")}
              </a>
            </div>
          </div>
        </dialog>
      )}
      {toast && (
        <div role="status" className="toast">
          <Check size={18} />
          {toast}
          <button aria-label={t("close")} onClick={() => setToast("")}>
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
function Guide({ lang, t }) {
  const pt = lang === "pt";
  const rows = [
    [
      "TCG · Advanced",
      pt
        ? "Main de 40–60 cartas; Extra e Side até 15. Máximo usual de 3 cópias do mesmo nome no conjunto, respeitando a lista vigente."
        : "40–60 Main Deck cards; up to 15 each in Extra and Side. Usually up to 3 copies of a name across all sections, subject to the current list.",
      "https://www.yugioh-card.com/en/limited/",
    ],
    [
      "TCG · Traditional",
      pt
        ? "Tem coluna própria na lista oficial. Proibidas no Avançado normalmente ficam limitadas a 1. Não significa liberar tudo."
        : "Has its own official list column. Cards Forbidden in Advanced are generally Limited to 1. It does not mean everything is unrestricted.",
      "https://www.yugioh-card.com/en/limited/",
    ],
    [
      "Genesys",
      pt
        ? "Sem Link e Pêndulo. Usa sistema de pontos em Main, Extra e Side em vez da banlist padrão. Teto padrão de 100, ajustável pelo evento."
        : "No Link or Pendulum monsters. Uses points across Main, Extra and Side instead of the standard banlist. Default cap is 100, adjustable by the event.",
      "https://www.yugioh-card.com/en/genesys/",
    ],
    [
      "Time Wizard · GOAT · Edison",
      pt
        ? "Formatos históricos exigem cartas, lista, regras e erratas do recorte escolhido. Time Travel usa o recorte de cartas e banlist, mas regras e textos atuais."
        : "Historical play requires cards, list, rules and errata from the chosen era. Time Travel uses the historical card pool and banlist with current rules and text.",
      "https://www.yugioh-card.com/en/play/alternate_format_tournaments/",
    ],
    [
      "Speed Duel",
      pt
        ? "Campo reduzido, Skills e cartas habilitadas para Speed Duel. Não transfira todo o catálogo TCG automaticamente."
        : "Smaller field, Skills and cards eligible for Speed Duel. Do not automatically transfer the whole TCG catalog.",
      "https://www.yugioh-card.com/eu/play/speed-duel-rulebook/",
    ],
    [
      "Rush Duel",
      pt
        ? "Jogo com cartas e regras próprias, incluindo recompor a mão até 5. Sua coleção não está neste catálogo."
        : "Separate cards and rules, including drawing back up to 5 cards. Its collection is not in this catalog.",
      "https://www.konami.com/yugioh/rushduel/howto/",
    ],
    [
      "OCG",
      pt
        ? "Lançamentos e banlist próprios para os mercados asiáticos. Confira a região do evento."
        : "Separate releases and banlist for Asian markets. Check the event region.",
      "https://www.yugioh-card.com/asia/play/forbidden-and-limited-list/",
    ],
    [
      pt ? "Casual / anime" : "Casual / anime",
      pt
        ? "Seu Chaos Rá é temático. Combine regras da mesa; habilidades do anime não passam automaticamente para as cartas físicas."
        : "Your Chaos Ra is thematic. Agree on house rules; anime powers do not automatically apply to physical cards.",
      "https://www.yugioh-card.com/en/rulebook/",
    ],
  ];
  return (
    <>
      <div className="eyebrow">DUEL KNOWLEDGE</div>
      <h1 className="page-title">{t("guideTitle")}</h1>
      <p>{t("guideDesc")}</p>
      <div className="guide-grid">
        {rows.map(([title, body, url]) => (
          <article className="panel" key={title}>
            <BookOpen className="lime" />
            <h2>{title}</h2>
            <p>{body}</p>
            <a href={url} target="_blank" rel="noopener noreferrer">
              {t("source")}
            </a>
          </article>
        ))}
      </div>
      <div className="panel">
        <h2>
          {pt ? "O turno e as invocações" : "Turn structure and summoning"}
        </h2>
        <div className="phases">
          {["DRAW", "STANDBY", "MAIN 1", "BATTLE", "MAIN 2", "END"].map((x) => (
            <span key={x}>{x}</span>
          ))}
        </div>
        <p>
          {pt
            ? "No TCG, normalmente são 8000 PV e cinco cartas iniciais. Quem começa não compra na primeira Draw Phase nem faz Battle Phase nesse turno. Uma Invocação-Normal/Baixar por turno é a regra geral; níveis 5–6 pedem um Tributo, 7+ dois, salvo texto."
            : "TCG normally starts with 8000 LP and five cards. The first player skips their first draw and cannot conduct a Battle Phase that turn. One Normal Summon/Set per turn is the general rule; levels 5–6 require one Tribute and 7+ require two, unless card text says otherwise."}
        </p>
        <p>
          {pt
            ? "Fusão: materiais e efeito apropriados. Sincro: Regulador e outros materiais com níveis exigidos. Xyz: materiais indicados, sobrepostos. Link: materiais e Valor Link, sem DEF. Ritual: siga o efeito de Ritual. Pêndulo: escalas, zonas e restrições específicas. Correntes resolvem da última ativação para a primeira."
            : "Fusion: proper materials and effect. Synchro: a Tuner and other materials with the required levels. Xyz: specified materials, stacked. Link: materials and Link Rating, no DEF. Ritual: follow the Ritual effect. Pendulum: scales, zones and specific restrictions. Chains resolve from the last activation to the first."}
        </p>
        <a
          href="https://www.yugioh-card.com/en/rulebook/"
          target="_blank"
          rel="noopener noreferrer"
        >
          {t("source")} · Rulebook
        </a>
      </div>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
if (import.meta.env.PROD && !Capacitor.isNativePlatform() && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch(error => console.warn('Offline cache unavailable', error));
}
