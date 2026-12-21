"use strict";

/* ===================================================================
   1. KONFIGURACJA ZASOBÓW, IKON SVG, PALET I BIBLIOTEKI STARTOWEJ
   =================================================================== */
const STORAGE_KEY_V2 = "didici_alchemist_state_v2";
const STORAGE_KEY_V1 = "didici_alchemist_state_v1";
const API_KEY_STORAGE = "didici_gemini_api_key";

const ASSET_BASE_URL = "https://raw.githubusercontent.com/Mkasprzak8/didici/main/";

const ASSET_CONFIG = {
  background: "background.jpeg",
  shelf: "shelf.jpeg",
  bookFront: "book_front.jpeg",
  bookSpine: "book_spine.jpeg",
  plant: "plant.jpeg",
  gem: "gem.jpeg",
  butterfly: "butterfly.jpeg",
  shroom: "shroom.jpeg"
};

/* Centralny słownik lekkich, spójnych ikon inline SVG (Faza 3) */
const UI_ICONS = {
  quiz: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"></rect><path d="m9 12 2 2 4-4"></path></svg>`,
  feather: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"></path><line x1="16" y1="8" x2="2" y2="22"></line><line x1="17.5" y1="15" x2="9" y2="15"></line></svg>`,
  check: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg>`,
  copy: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"></rect><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path></svg>`,
  trash: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>`,
  pencil: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"></path></svg>`,
  book: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"></path></svg>`,
  eye: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"></path><circle cx="12" cy="12" r="3"></circle></svg>`,
  download: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>`
};

/* Rozjaśniona paleta pikseli dla kategorii Minerały (Faza 1) */
const MINERAL_PALETTE = {
  outline: "#4c1d95",
  base: "#a855f7",
  mid: "#c084fc",
  light: "#e9d5ff",
  highlight: "#f5f3ff",
  accent: "#7dd3fc"
};

function getAssetUrl(key) {
  const file = ASSET_CONFIG[key] || "";
  if (!file) return "";
  if (file.startsWith("http")) return file;
  return encodeURI(ASSET_BASE_URL + file);
}

const SHELF_ORDER = ["plant", "gem", "butterfly", "shroom"];

const SHELF_META = {
  plant: { id: "plant", name: "Rośliny", accent: "#72a67a", stages: ["ziemia", "kiełek", "pąk", "rozkwit"] },
  gem: { id: "gem", name: "Minerały", accent: "#c084fc", stages: ["surowa skała", "żyłki", "szlif", "lśniący kryształ"] },
  butterfly: { id: "butterfly", name: "Motyle", accent: "#6fb3d2", stages: ["kokon", "ciepły blask", "pierwsze skrzydła", "lot"] },
  shroom: { id: "shroom", name: "Grzyby", accent: "#e39d52", stages: ["grzybnia", "zawiązek", "młody kapelusz", "pełny owocnik"] }
};

const SPECIMEN_CATALOG = [
  { id: "plant_0", category: "plant", slot: 0, name: "Świecący Mech", color: "#5cd68d", accent: "#d4ff96", desc: "Ciepła poduszeczka mchu, która rozjaśnia strony grimuaru podczas nocnej nauki." },
  { id: "plant_1", category: "plant", slot: 1, name: "Księżycowa Paproć", color: "#7aa7c7", accent: "#e2f2ff", desc: "Delikatne srebrnobłękitne liście rozwijają się najpełniej, gdy myśli są spokojne." },
  { id: "plant_2", category: "plant", slot: 2, name: "Złoty Mak", color: "#f0b429", accent: "#fff0b3", desc: "Płatki o barwie płynnego bursztynu — symbol nagłej jasności i zrozumienia." },
  { id: "plant_3", category: "plant", slot: 3, name: "Rosiczka Gwiaździsta", color: "#df6f8b", accent: "#ffe3a8", desc: "Na jej włoskach skrzą się kropelki niczym utrwalone w pamięci skojarzenia." },
  { id: "plant_4", category: "plant", slot: 4, name: "Lawenda Snu", color: "#9c7ac9", accent: "#eedbff", desc: "Łagodny aromat uspokaja tempo oddechu przed ważnym egzaminem." },
  { id: "plant_5", category: "plant", slot: 5, name: "Mandragora", color: "#8f6948", accent: "#7ec46b", desc: "Ciekawski korzeń z bujną koroną liści, oddany towarzysz wytrwałych żaków." },
  { id: "gem_0", category: "gem", slot: 0, name: "Ametyst Zmierzchu", color: MINERAL_PALETTE.base, accent: MINERAL_PALETTE.light, desc: "Skupia rozproszoną uwagę niczym fioletowy pryzmat w oknie pracowni." },
  { id: "gem_1", category: "gem", slot: 1, name: "Kwarc Mleczny", color: "#e2e8f0", accent: "#ffffff", desc: "Przejrzysta, chłodna bryłka przypominająca siłę prostych definicji." },
  { id: "gem_2", category: "gem", slot: 2, name: "Piryt Alchemika", color: "#f0bc42", accent: "#fff4b8", desc: "Metaliczne ścianki uczą odróżniać pozór od prawdziwej istoty zjawiska." },
  { id: "gem_3", category: "gem", slot: 3, name: "Opal Deszczowy", color: "#67d2e5", accent: "#ffdbf8", desc: "Mieni się barwami jak dobrze połączone wątki z różnych wykładów." },
  { id: "gem_4", category: "gem", slot: 4, name: "Cytryn", color: "#fbbf24", accent: "#fef9c3", desc: "Kamień ciepłego światła świecy, dodający odwagi przy trudnych pytaniach." },
  { id: "gem_5", category: "gem", slot: 5, name: "Fluoryt", color: "#5eead4", accent: "#ddd6fe", desc: "Porządkuje chaos notatek w klarowny, dwubarwny schemat." },
  { id: "butterfly_0", category: "butterfly", slot: 0, name: "Ćma Księżycowa", color: "#92cfb0", accent: "#f2ffe0", desc: "Bezgłośnie unosi się przy lampie, gdy pracujesz nad ostatnim akapitem." },
  { id: "butterfly_1", category: "butterfly", slot: 1, name: "Modraszek Mglisty", color: "#689bd9", accent: "#e2f0ff", desc: "Lekki jak pierwsza myśl po rozwiązaniu trudnego zadania." },
  { id: "butterfly_2", category: "butterfly", slot: 2, name: "Paź Bursztynowy", color: "#e8a538", accent: "#4f3218", desc: "Złociste skrzydła przypominają o sile systematycznych powtórek." },
  { id: "butterfly_3", category: "butterfly", slot: 3, name: "Rusałka Szronowa", color: "#80bfd9", accent: "#f0f9ff", desc: "Wzór na skrzydłach lśni chłodną elegancją logicznego dowodu." },
  { id: "butterfly_4", category: "butterfly", slot: 4, name: "Pawica Leśna", color: "#a66c4f", accent: "#f5c25b", desc: "Jej oczy na skrzydłach symbolizują uważną obserwację bez pośpiechu." },
  { id: "butterfly_5", category: "butterfly", slot: 5, name: "Błękitek", color: "#4a92e0", accent: "#bce4ff", desc: "Krótki, świetlisty błysk inspiracji pojawiający się w dobrym momencie." },
  { id: "shroom_0", category: "shroom", slot: 0, name: "Muchomor Gwiezdny", color: "#c44943", accent: "#ffeaa8", desc: "Kropki na kapeluszu układają się w mapę wieczornych gwiazd za oknem." },
  { id: "shroom_1", category: "shroom", slot: 1, name: "Kurka Złocista", color: "#e8a930", accent: "#ffe8a3", desc: "Ciepła, skromna i niezawodna — jak notatki robione własnymi słowami." },
  { id: "shroom_2", category: "shroom", slot: 2, name: "Borowik Mchowy", color: "#8c5c39", accent: "#ebd3a7", desc: "Solidny fundament wiedzy wyrosły ze spokojnej, uważnej lektury." },
  { id: "shroom_3", category: "shroom", slot: 3, name: "Czernidłak Atramentowy", color: "#58566e", accent: "#dfdcf0", desc: "Ulubieniec skrybów — jego krople przypominają magiczny atrament." },
  { id: "shroom_4", category: "shroom", slot: 4, name: "Smardz Poranny", color: "#a8794d", accent: "#e8cfa9", desc: "Labirynt komór na kapeluszu przywodzi na myśl sieć neuronów." },
  { id: "shroom_5", category: "shroom", slot: 5, name: "Grzyb Lampionowy", color: "#f08f3c", accent: "#ffefa3", desc: "Rozsiewa łagodne ciepło po półce, nawet gdy za oknem zapada zmrok." }
];

const BOOK_16BIT_PALETTES = [
  { bg: "#5d2224", dark: "#3a1214", band: "#e3b659" },
  { bg: "#244c38", dark: "#132c20", band: "#d8aa51" },
  { bg: "#223454", dark: "#121e33", band: "#e5c470" },
  { bg: "#8a5a26", dark: "#573612", band: "#f2ce78" },
  { bg: "#4b2c52", dark: "#2b1630", band: "#e0b768" },
  { bg: "#4e3422", dark: "#2e1c10", band: "#d9a94e" }
];

const PRELOADED_LIBRARY = [
  {
    id: "shelf-psychologia",
    name: "Psychologia poznawcza",
    isPreloaded: true,
    books: [
      {
        id: "preload-pamiec-uwaga",
        title: "Zestaw startowy: Pamięć i uwaga",
        format: "TXT",
        isPreloaded: true,
        lastCleaningReport: {
          cleanedByAi: false,
          detectedTopic: "Pamięć robocza, uwaga i krzywa zapominania",
          detectedScope: "Modele pamięci, pojemność 7±2, krzywa zapominania, efekt testowania",
          removedItems: [],
          rawText: "Model pamięci wielomagazynowej (Atkinson i Shiffrin, 1968) dzieli pamięć na sensoryczną, krótkotrwałą oraz długotrwałą.\n\nGeorge Miller (1956) wykazał, że pojemność pamięci krótkotrwałej wynosi przeciętnie około 7 ± 2 elementów.\n\nHermann Ebbinghaus (1885) opisał krzywą zapominania — największa utrata informacji zachodzi krótko po nauce.\n\nAktywne odtwarzanie wiedzy wzmacnia ślady pamięciowe skuteczniej niż bierne czytanie.",
          cleanText: "Model pamięci wielomagazynowej (Atkinson i Shiffrin, 1968) dzieli pamięć na sensoryczną, krótkotrwałą oraz długotrwałą.\n\nGeorge Miller (1956) wykazał, że pojemność pamięci krótkotrwałej wynosi przeciętnie około 7 ± 2 elementów.\n\nHermann Ebbinghaus (1885) opisał krzywą zapominania — największa utrata informacji zachodzi krótko po nauce.\n\nAktywne odtwarzanie wiedzy wzmacnia ślady pamięciowe skuteczniej niż bierne czytanie."
        },
        chunks: [
          {
            id: "mem-1",
            module: "Moduł 1",
            title: "Model wielomagazynowy pamięci",
            content: "Model pamięci wielomagazynowej (Atkinson i Shiffrin, 1968) dzieli pamięć na:\n• pamięć sensoryczną\n• pamięć krótkotrwałą\n• pamięć długotrwałą",
            mastered: false
          },
          {
            id: "mem-2",
            module: "Moduł 1",
            title: "Pojemność pamięci krótkotrwałej",
            content: "George Miller (1956) wykazał, że pojemność pamięci krótkotrwałej wynosi przeciętnie około 7 ± 2 elementów.",
            mastered: false
          },
          {
            id: "mem-3",
            module: "Moduł 1",
            title: "Krzywa zapominania",
            content: "Hermann Ebbinghaus (1885) opisał krzywą zapominania — największa utrata informacji zachodzi krótko po nauce.",
            mastered: false
          },
          {
            id: "mem-4",
            module: "Moduł 1",
            title: "Efekt testowania",
            content: "Aktywne odtwarzanie wiedzy wzmacnia ślady pamięciowe skuteczniej niż bierne czytanie.",
            mastered: false
          }
        ]
      }
    ]
  }
];

const EXAMPLE_LECTURE_TEXT = [
  "Uwaga organizacyjna: kolokwium odbędzie się w przyszły wtorek, wymagane jest 60% punktów.",
  "Pamięć sensoryczna przechowuje obraz bodźca przez ułamek sekundy do kilku sekund.",
  "Hermann Ebbinghaus (1885) zbadał krzywą zapominania, wykazując największy spadek tuż po nauce.",
  "George Miller (1956) opisał pojemność pamięci krótkotrwałej jako około 7 ± 2 elementów.",
  "Pamięć robocza (Baddeley, 1974) umożliwia jednoczesne przetwarzanie informacji:\n• pętla fonologiczna\n• szkicownik wzrokowo-przestrzenny\n• centralny wykonawca",
  "Przerwa 15 minut, do zobaczenia na następnych zajęciach."
].join("\n\n");

/* ===================================================================
   2. STAN, EFEKTY PRACOWNI, PERSYSTENCJA I AUDIO
   =================================================================== */
const assets = {
  bgImg: null,
  shelfImg: null,
  sprites: { plant: [], gem: [], butterfly: [], shroom: [] }
};

const workshopEffects = {
  flashAlpha: 0,
  smokeAlpha: 0,
  flameTier: 0, // 0: bursztynowy, 1: błękitny (5+), 2: fioletowo-złoty (10+)
  familiarBoostUntil: 0
};

function createDefaultState() {
  return {
    version: 3,
    activeTab: "pracownia",
    activeShelfId: "plant",
    activeBookId: "preload-pamiec-uwaga",
    stars: 0,
    streak: 0,
    studyMode: "nauka", // "nauka" | "fiszki"
    soundEnabled: true,
    ambientMode: "off",
    ambientVolume: 0.35,
    geminiApiKey: "",
    discovered: {},
    notes: [],
    userShelves: [],
    preloadedOverrides: {},
    savedQuizzes: [],
    session: {
      view: "start", // "start" | "phase1" | "phase2" | "reward"
      bookId: null,
      shelfId: "plant",
      chunks: [],
      readIndex: 0,
      readCompleted: [],
      flashcardContentRevealed: false,
      activeQuiz: null,
      quizQueue: [],
      quizDoneCount: 0,
      quizTotalCount: 0,
      quizMistakes: 0,
      quizCorrectCount: 0,
      quizRuneStates: [],
      quizBonusStarAwarded: false,
      currentFeedback: null,
      pendingReward: null
    }
  };
}

let state = createDefaultState();
let currentCleaningDraft = null;
let currentCleanPreviewTab = "clean";
let currentPreviewBookId = null;
let currentQuizModalContext = { sourceType: "book", sourceId: null, sourceTitle: "" };
let chargeTimerId = null;
let phase1Charging = false;
let lastChargedChunkKey = null;
let workshopRafId = null;
let collectionAnimTimerId = null;
let collectionFrame = 0;
let activeDialogResolver = null;
let workshopStarsSeed = generateStarsSeed(60);

function generateStarsSeed(count) {
  const list = [];
  let seed = 4219;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = 0; i < count; i++) {
    list.push({ rx: 0.08 + rand() * 0.84, ry: 0.08 + rand() * 0.72, size: rand() > 0.7 ? 2.6 : 1.7, phase: rand() * Math.PI * 2 });
  }
  return list;
}

function normalizeBookChunks(book) {
  if (Array.isArray(book.chunks) && book.chunks.length) return book.chunks;
  if (Array.isArray(book.cards) && book.cards.length) {
    return book.cards.map((c, idx) => ({
      id: c.id || `chunk-mig-${idx}`,
      module: c.module || `Moduł ${Math.floor(idx / 5) + 1}`,
      title: c.title || `Zagadnienie ${idx + 1}`,
      content: c.content || c.answer || "",
      mastered: !!c.mastered
    }));
  }
  return [];
}

function loadStateFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_V2) || localStorage.getItem(STORAGE_KEY_V1);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        state = {
          ...createDefaultState(),
          ...parsed,
          version: 3,
          savedQuizzes: Array.isArray(parsed.savedQuizzes) ? parsed.savedQuizzes : [],
          notes: Array.isArray(parsed.notes) ? parsed.notes : [],
          userShelves: Array.isArray(parsed.userShelves) ? parsed.userShelves : [],
          session: createDefaultState().session
        };
      }
    }
    const dedicatedKey = localStorage.getItem(API_KEY_STORAGE);
    if (dedicatedKey && !state.geminiApiKey) {
      state.geminiApiKey = dedicatedKey;
    }
  } catch (_) {}
  syncFlameTierFromStreak(state.streak);
}

function saveStateToStorage() {
  try {
    const { session, ...rest } = state;
    localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(rest));
    if (state.geminiApiKey) {
      localStorage.setItem(API_KEY_STORAGE, state.geminiApiKey);
    } else {
      localStorage.removeItem(API_KEY_STORAGE);
    }
  } catch (_) {}
}

function syncFlameTierFromStreak(streak) {
  if (streak >= 10) workshopEffects.flameTier = 2;
  else if (streak >= 5) workshopEffects.flameTier = 1;
  else workshopEffects.flameTier = 0;
}

const AudioEngine = {
  ctx: null,
  ambientGain: null,
  ambientSource: null,
  ensureCtx() {
    try {
      if (!this.ctx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        this.ctx = new Ctx();
      }
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
      return
