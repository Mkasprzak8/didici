"use strict";

/* ===================================================================
   1. KONFIGURACJA ZASOBÓW, KATALOGU OKAZÓW I BIBLIOTEKI STARTOWEJ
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

function getAssetUrl(key) {
  const file = ASSET_CONFIG[key] || "";
  if (!file) return "";
  if (file.startsWith("http")) return file;
  return encodeURI(ASSET_BASE_URL + file);
}

const SHELF_ORDER = ["plant", "gem", "butterfly", "shroom"];

const SHELF_META = {
  plant: { id: "plant", name: "Rośliny", accent: "#72a67a", stages: ["ziemia", "kiełek", "pąk", "rozkwit"] },
  gem: { id: "gem", name: "Minerały", accent: "#b58bd6", stages: ["surowa skała", "żyłki", "szlif", "lśniący kryształ"] },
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
  { id: "gem_0", category: "gem", slot: 0, name: "Ametyst Zmierzchu", color: "#8e55b5", accent: "#e3b8ff", desc: "Skupia rozproszoną uwagę niczym fioletowy pryzmat w oknie pracowni." },
  { id: "gem_1", category: "gem", slot: 1, name: "Kwarc Mleczny", color: "#d6dbe3", accent: "#ffffff", desc: "Przejrzysta, chłodna bryłka przypominająca siłę prostych definicji." },
  { id: "gem_2", category: "gem", slot: 2, name: "Piryt Alchemika", color: "#d6a444", accent: "#fff0aa", desc: "Metaliczne ścianki uczą odróżniać pozór od prawdziwej istoty zjawiska." },
  { id: "gem_3", category: "gem", slot: 3, name: "Opal Deszczowy", color: "#58b6c7", accent: "#ffd2f5", desc: "Mieni się barwami jak dobrze połączone wątki z różnych wykładów." },
  { id: "gem_4", category: "gem", slot: 4, name: "Cytryn", color: "#f0b932", accent: "#fff7cc", desc: "Kamień ciepłego światła świecy, dodający odwagi przy trudnych pytaniach." },
  { id: "gem_5", category: "gem", slot: 5, name: "Fluoryt", color: "#4db89c", accent: "#b6a3ff", desc: "Porządkuje chaos notatek w klarowny, dwubarwny schemat." },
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
            content: "Model pamięci wielomagazynowej (Atkinson i Shiffrin, 1968) dzieli pamięć na sensoryczną, krótkotrwałą oraz długotrwałą.",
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
  "Pamięć robocza (Baddeley, 1974) umożliwia jednoczesne przetwarzanie informacji.",
  "Przerwa 15 minut, do zobaczenia na następnych zajęciach."
].join("\n\n");

/* ===================================================================
   2. STAN, PERSYSTENCJA I AUDIO
   =================================================================== */
const assets = {
  bgImg: null,
  shelfImg: null,
  sprites: { plant: [], gem: [], butterfly: [], shroom: [] }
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
    savedQuizzes: [], // [{ id, sourceType: "book"|"notebook", sourceId, sourceTitle, createdAt, settings, questions }]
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
          session: createDefaultState().session
        };
      }
    }
    const dedicatedKey = localStorage.getItem(API_KEY_STORAGE);
    if (dedicatedKey && !state.geminiApiKey) {
      state.geminiApiKey = dedicatedKey;
    }
  } catch (_) {}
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

const AudioEngine = {
  ctx: null, ambientGain: null, ambientSource: null,
  ensureCtx() {
    try {
      if (!this.ctx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        this.ctx = new Ctx();
      }
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
      return this.ctx;
    } catch (_) { return null; }
  },
  playTone(freq, duration, type = "sine", gainPeak = 0.08, endFreq = null, delay = 0) {
    if (!state.soundEnabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(now); osc.stop(now + duration + 0.02);
  },
  plink() { this.playTone(620, 0.11, "triangle", 0.055, 760); },
  drop() { this.playTone(340, 0.18, "sine", 0.08, 920); },
  puff() {
    if (!state.soundEnabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.24), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass"; filter.frequency.value = 360;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.23);
    src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
    src.start();
  },
  woodThud() { this.playTone(155, 0.16, "triangle", 0.14, 58); },
  feather() { this.playTone(784, 0.14, "sine", 0.05, 1046); },
  rewardChord() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.playTone(f, 0.65, "triangle", 0.06, f * 1.005, i * 0.085)); },
  stopAmbient() {
    try { this.ambientSource?.stop(); } catch (_) {}
    this.ambientSource = null; this.ambientGain = null;
  },
  setAmbient(mode) {
    this.stopAmbient();
    if (mode === "off") return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const buf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const out = buf.getChannelData(0);
    for (let i = 0; i < out.length; i++) out[i] = (Math.random() * 2 - 1) * 0.18;
    const src = ctx.createBufferSource();
    src.buffer = buf; src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = mode === "rain" ? "bandpass" : "lowpass";
    filter.frequency.value = mode === "rain" ? 1150 : 260;
    const gain = ctx.createGain();
    gain.gain.value = Math.max(0.01, state.ambientVolume) * 0.18;
    src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
    src.start();
    this.ambientSource = src; this.ambientGain = gain;
  },
  updateAmbientVolume() {
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setTargetAtTime(Math.max(0.001, state.ambientVolume) * 0.18, this.ctx.currentTime, 0.08);
    }
  }
};

/* ===================================================================
   3. POMOCNIKI DANYCH, UI, TOASTY, DIALOGI I EKSPORT TXT
   =================================================================== */
function escapeHtml(str) {
  return String(str ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function getAllShelves() {
  const merged = PRELOADED_LIBRARY.map((sh) => ({
    ...sh,
    books: sh.books.map((b) => {
      const ov = state.preloadedOverrides[b.id] || {};
      const chunks = normalizeBookChunks({ ...b, ...ov });
      return {
        ...b,
        title: ov.title || b.title,
        chunks,
        lastCleaningReport: ov.lastCleaningReport || b.lastCleaningReport || null
      };
    })
  }));
  state.userShelves.forEach((sh) => {
    if (!merged.some((m) => m.id === sh.id)) {
      merged.push({
        ...sh,
        isPreloaded: false,
        books: (sh.books || []).map((b) => ({ ...b, chunks: normalizeBookChunks(b) }))
      });
    }
  });
  return merged;
}

function findBookById(bookId) {
  for (const sh of getAllShelves()) {
    const book = sh.books.find((b) => b.id === bookId);
    if (book) return { book, shelf: sh };
  }
  return null;
}

function ensureActiveBookValid() {
  if (findBookById(state.activeBookId)) return;
  for (const sh of getAllShelves()) {
    if (sh.books.length) { state.activeBookId = sh.books[0].id; return; }
  }
}

function getQuizzesForSource(sourceType, sourceId) {
  return (state.savedQuizzes || []).filter((q) => q.sourceType === sourceType && q.sourceId === sourceId);
}

function getBookCleanSourceText(book) {
  if (!book) return "";
  if (book.lastCleaningReport?.cleanText) return book.lastCleaningReport.cleanText;
  return (book.chunks || []).map((c) => `${c.title}: ${c.content}`).join("\n\n");
}

function getNotebookSourceText() {
  return (state.notes || []).map((n) => `${n.title}\n${n.content}`).join("\n\n");
}

function showToast(message, type = "info") {
  const box = document.getElementById("toastContainer");
  if (!box) return;
  const el = document.createElement("div");
  const styles = {
    success: "bg-[#243d28] border-[#6fa175] text-[#f2f7ec]",
    warning: "bg-[#4a2b4f] border-[#b27cd4] text-[#f8edff]",
    error: "bg-[#4c201e] border-[#c4635c] text-[#ffeceb]",
    info: "bg-[#2c1d13] border-[#c69848] text-[#f7ebd0]"
  };
  el.className = `toast-item rounded-xl border px-3.5 py-2.5 shadow-2xl text-xs sm:text-sm font-medium ${styles[type] || styles.info}`;
  el.textContent = message;
  box.appendChild(el);
  setTimeout(() => { el.style.opacity = "0"; setTimeout(() => el.remove(), 260); }, 3600);
}

function promptMissingApiKey() {
  showToast("Brak klucza Gemini API — kliknij przycisk „api” w górnym pasku i wklej swój klucz.", "warning");
  const btn = document.getElementById("apiMenuBtn");
  const bar = document.getElementById("apiKeyBar");
  if (btn) {
    btn.classList.remove("api-pulse");
    void btn.offsetWidth;
    btn.classList.add("api-pulse");
  }
  if (bar && bar.classList.contains("hidden")) {
    bar.classList.remove("hidden");
    btn?.classList.add("is-open");
    document.getElementById("globalApiKeyInput")?.focus();
  }
}

function exportQuizToTxt(quiz) {
  if (!quiz || !window.Didici?.PdfAI?.formatQuizAsTxt) {
    showToast("Nie udało się wyeksportować testu.", "error");
    return;
  }
  const txt = window.Didici.PdfAI.formatQuizAsTxt(quiz);
  const blob = new Blob(["\uFEFF" + txt], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const safeName = String(quiz.sourceTitle || "test-didici")
    .toLowerCase()
    .replace(/[^a-z0-9ąćęłńóśźż_-]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "test-didici";
  const a = document.createElement("a");
  a.href = url;
  a.download = `${safeName}-test.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast("Pobrano plik testu (.txt).", "success");
}

function openDialogModal({ title, message, showInput = false, defaultValue = "", confirmLabel = "Zatwierdź", danger = false }) {
  return new Promise((resolve) => {
    activeDialogResolver = resolve;
    document.getElementById("dialogModalTitle").textContent = title;
    document.getElementById("dialogModalMessage").textContent = message;
    const inp = document.getElementById("dialogModalInput");
    inp.classList.toggle("hidden", !showInput);
    if (showInput) { inp.value = defaultValue; setTimeout(() => { inp.focus(); inp.select(); }, 30); }
    const okBtn = document.getElementById("dialogConfirmBtn");
    okBtn.textContent = confirmLabel;
    okBtn.className = danger ? "alch-btn alch-btn-danger text-xs sm:text-sm" : "alch-btn alch-btn-gold text-xs sm:text-sm";
    document.getElementById("dialogModal").classList.remove("hidden");
  });
}

function closeDialogModal(result) {
  document.getElementById("dialogModal").classList.add("hidden");
  const r = activeDialogResolver; activeDialogResolver = null;
  if (r) r(result);
}

function launchSparkFromTo(fromEl, toEl) {
  if (!fromEl || !toEl) return;
  const r1 = fromEl.getBoundingClientRect(), r2 = toEl.getBoundingClientRect();
  const layer = document.getElementById("sparkLayer");
  const dot = document.createElement("div");
  dot.className = "fx-particle rounded-sm";
  dot.style.cssText = `width:10px;height:10px;background:#ffe28a;box-shadow:0 0 10px #ffd16b;left:${r1.left + r1.width / 2}px;top:${r1.top + r1.height / 2}px;`;
  layer.appendChild(dot);
  dot.animate([
    { transform: "translate(-50%,-50%) scale(1)", opacity: 1 },
    { transform: `translate(${r2.left - r1.left}px,${r2.top - r1.top}px) scale(0.4)`, opacity: 0 }
  ], { duration: 480, fill: "forwards" }).onfinish = () => dot.remove();
}

function launchPuffCloud(targetEl) {
  const rect = targetEl ? targetEl.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0 };
  const layer = document.getElementById("sparkLayer");
  const tag = document.createElement("div");
  tag.className = "fx-particle font-display text-lg text-[#eed6ff]";
  tag.textContent = "puf!";
  tag.style.left = `${rect.left + rect.width / 2}px`;
  tag.style.top = `${rect.top}px`;
  layer.appendChild(tag);
  tag.animate([{ transform: "translate(-50%,0)", opacity: 1 }, { transform: "translate(-50%,-42px)", opacity: 0 }], { duration: 720, fill: "forwards" }).onfinish = () => tag.remove();
}

async function safeCopyToClipboard(text) {
  try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; } } catch (_) {}
  const ta = document.createElement("textarea");
  ta.value = text; ta.style.position = "fixed"; ta.style.left = "-9999px";
  document.body.appendChild(ta); ta.select();
  const ok = document.execCommand("copy");
  ta.remove();
  return ok;
}

/* ===================================================================
   4. SPRITY, USUWANIE RÓŻOWEGO TŁA I CANVAS 16:9
   =================================================================== */
function drawProceduralSpecimen(ctx, sp, size, frame) {
  const p = size / 16, bob = frame % 2 === 1 ? -0.5 : 0;
  const px = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x * p), Math.round(y * p), Math.max(1, Math.round(w * p)), Math.max(1, Math.round(h * p))); };
  if (sp.category === "plant") {
    px(5, 11, 6, 4, "#9e5435"); px(7.4, 7 + bob, 1.2, 3.2, "#3f7a47"); px(5.2, 3.2 + bob, 5.6, 4.2, sp.color); px(6.8, 4.4 + bob, 2.4, 1.8, sp.accent);
  } else if (sp.category === "gem") {
    px(4, 12.6, 8, 2, "#4b4139"); px(5, 4.5 + bob, 6, 5.5, sp.color); px(6.2, 4.8 + bob, 1.6, 4.2, sp.accent);
  } else if (sp.category === "butterfly") {
    const wy = frame % 2 === 0 ? 0 : 0.9;
    px(7.5, 4.5 + bob, 1, 7.2, "#2f2119"); px(2.2, 3.5 + wy + bob, 5.2, 4.8, sp.color); px(8.6, 3.5 + wy + bob, 5.2, 4.8, sp.color);
  } else {
    px(6.3, 8.2, 3.4, 6.2, "#e8d8b7"); px(3, 5 + bob, 10, 3.8, sp.color); px(7.6, 4.2 + bob, 1.6, 1.3, sp.accent);
  }
}

function drawSpecimenSprite(canvas, sp, frame = 0, locked = false, isRare = false) {
  if (!canvas || !sp) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.imageSmoothingEnabled = false;
  ctx.save();
  if (locked) { ctx.globalAlpha = 0.22; try { ctx.filter = "brightness(0.18) saturate(0)"; } catch (_) {} }
  ctx.translate(w / 2, h / 2 + (locked ? 0 : Math.sin(frame * 1.1) * 2.5));
  const tile = assets.sprites[sp.category]?.[sp.slot];
  if (tile && tile.width > 0) {
    const maxD = w * 0.78;
    ctx.drawImage(tile, -maxD / 2, -maxD / 2, maxD, maxD);
  } else {
    ctx.translate(-w * 0.39, -h * 0.39);
    drawProceduralSpecimen(ctx, sp, w * 0.78, frame);
  }
  ctx.restore();
  if (!locked && isRare) { ctx.strokeStyle = "#ffe494"; ctx.lineWidth = 2; ctx.strokeRect(2, 2, w - 4, h - 4); }
}

function getNextSpecimenForShelf(shelfId) {
  const cat = SPECIMEN_CATALOG.filter((s) => s.category === shelfId);
  return cat.find((s) => !state.discovered[s.id]) || cat[state.stars % cat.length];
}

function getCurrentGrowthStage() {
  if (state.session.view === "reward") return 4;
  if (state.session.view === "phase2") {
    const r = state.session.quizDoneCount / Math.max(1, state.session.quizTotalCount);
    return r >= 0.75 ? 4 : r >= 0.45 ? 3 : 2;
  }
  if (state.session.view === "phase1") {
    const r = state.session.readCompleted.length / Math.max(1, state.session.chunks.length);
    return r >= 0.75 ? 4 : r >= 0.45 ? 3 : r >= 0.2 ? 2 : 1;
  }
  return 1;
}

function drawWorkshopCanvas(t) {
  const canvas = document.getElementById("workshopCanvas");
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  if (rect.width < 10) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(rect.width * dpr)) {
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
  }
  const ctx = canvas.getContext("2d"), w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  if (assets.bgImg?.naturalWidth > 0) {
    ctx.drawImage(assets.bgImg, 0, 0, w, h);
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#1d140f"); g.addColorStop(0.7, "#352318"); g.addColorStop(1, "#24160d");
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#121c3c"; ctx.fillRect(w * 0.625, h * 0.11, w * 0.25, h * 0.44);
  }

  // Gwiazdki wyłącznie w szybie okna
  const winX = w * 0.625, winY = h * 0.11, winW = w * 0.25, winH = h * 0.44;
  ctx.save(); ctx.beginPath(); ctx.rect(winX, winY, winW, winH); ctx.clip();
  for (let i = 0; i < Math.min(workshopStarsSeed.length, state.stars); i++) {
    const s = workshopStarsSeed[i];
    ctx.fillStyle = `rgba(255,232,155,${0.55 + 0.45 * Math.sin(t * 0.004 + s.phase)})`;
    ctx.beginPath(); ctx.arc(winX + s.rx * winW, winY + s.ry * winH, s.size * (w / 520), 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  // Rosnący okaz na środku stołu
  const stage = getCurrentGrowthStage();
  const sp = state.session.pendingReward?.specimen || getNextSpecimenForShelf(state.activeShelfId);
  const spCanvas = document.createElement("canvas"); spCanvas.width = 96; spCanvas.height = 96;
  drawSpecimenSprite(spCanvas, sp, Math.floor(t / 350), false, stage === 4 && state.streak >= 3);
  const spSize = Math.round(h * (0.21 + stage * 0.038));
  ctx.save();
  try { ctx.filter = stage === 4 ? "none" : `blur(${(4 - stage) * 1.4}px) brightness(${0.28 + stage * 0.18})`; } catch (_) {}
  ctx.drawImage(spCanvas, w * 0.5 - spSize / 2, h * 0.655 - spSize, spSize, spSize);
  ctx.restore();
}

function startWorkshopLoop() {
  if (workshopRafId) return;
  const tick = (now) => { if (state.activeTab === "pracownia") drawWorkshopCanvas(now); workshopRafId = requestAnimationFrame(tick); };
  workshopRafId = requestAnimationFrame(tick);
}

function startCollectionAnimator() {
  if (collectionAnimTimerId) return;
  collectionAnimTimerId = setInterval(() => {
    collectionFrame = (collectionFrame + 1) % 12;
    if (state.activeTab === "kolekcja") {
      document.querySelectorAll("canvas[data-specimen-id]").forEach((cv) => {
        const id = cv.getAttribute("data-specimen-id");
        const sp = SPECIMEN_CATALOG.find((s) => s.id === id);
        if (sp) drawSpecimenSprite(cv, sp, collectionFrame, !state.discovered[id], !!state.discovered[id]?.isRare);
      });
    }
  }, 360);
}

function removeSpriteBackground(canvas) {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const w = canvas.width;
  const h = canvas.height;
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  const corners = [0, (w - 1) * 4, (h - 1) * w * 4, ((h - 1) * w + (w - 1)) * 4];
  let bgR = 0, bgG = 0, bgB = 0;
  corners.forEach((idx) => { bgR += data[idx]; bgG += data[idx + 1]; bgB += data[idx + 2]; });
  bgR /= 4; bgG /= 4; bgB /= 4;

  const isBgColor = (r, g, b) => {
    const dist = Math.abs(r - bgR) + Math.abs(g - bgG) + Math.abs(b - bgB);
    if (dist < 145) return true;
    if (r > 150 && b > 140 && g < 120 && (r - g) > 50 && (b - g) > 45) return true;
    return false;
  };

  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0, tail = 0;

  const enqueue = (x, y) => {
    if (x < 0 || x >= w || y < 0 || y >= h) return;
    const p = y * w + x;
    if (visited[p]) return;
    const i = p * 4;
    if (!isBgColor(data[i], data[i + 1], data[i + 2])) return;
    visited[p] = 1;
    queue[tail++] = p;
  };

  for (let x = 0; x < w; x++) { enqueue(x, 0); enqueue(x, h - 1); }
  for (let y = 0; y < h; y++) { enqueue(0, y); enqueue(w - 1, y); }

  while (head < tail) {
    const p = queue[head++];
    const x = p % w;
    const y = (p / w) | 0;
    data[p * 4 + 3] = 0;
    enqueue(x + 1, y); enqueue(x - 1, y); enqueue(x, y + 1); enqueue(x, y - 1);
  }

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) continue;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    if (r > 210 && b > 190 && g < 75) data[i + 3] = 0;
  }

  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const p = y * w + x;
      const i = p * 4;
      if (data[i + 3] === 0) continue;
      const nearTransparent =
        data[(p - 1) * 4 + 3] === 0 || data[(p + 1) * 4 + 3] === 0 ||
        data[(p - w) * 4 + 3] === 0 || data[(p + w) * 4 + 3] === 0;
      if (nearTransparent) {
        const r = data[i], g = data[i + 1], b = data[i + 2];
        if (r > g + 25 && b > g + 20) data[i + 3] = 0;
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

async function initExternalAssets() {
  const loadFile = (key) => new Promise((res) => {
    const url = getAssetUrl(key);
    if (!url) return res(null);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => res(img);
    img.onerror = () => res(null);
    img.src = url;
  });

  const [bg, shelf, plant, gem, butterfly, shroom] = await Promise.all([
    loadFile("background"), loadFile("shelf"), loadFile("plant"),
    loadFile("gem"), loadFile("butterfly"), loadFile("shroom")
  ]);

  if (bg) assets.bgImg = bg;
  if (shelf) assets.shelfImg = shelf;

  [["plant", plant], ["gem", gem], ["butterfly", butterfly], ["shroom", shroom]].forEach(([key, img]) => {
    if (!img || !img.naturalWidth) return;
    const cols = 3, rows = 2;
    const cw = Math.floor(img.naturalWidth / cols);
    const ch = Math.floor(img.naturalHeight / rows);
    const slices = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cv = document.createElement("canvas");
        cv.width = cw; cv.height = ch;
        cv.getContext("2d").drawImage(img, c * cw, r * ch, cw, ch, 0, 0, cw, ch);
        removeSpriteBackground(cv);
        slices.push(cv);
      }
    }
    assets.sprites[key] = slices;
  });

  renderStartShelfTiles();
  renderPracownia();
  if (state.activeTab === "kolekcja") renderCollectionShelves();
}

/* ===================================================================
   5. GLOBALNY PASEK KLUCZA API I NAWIGACJA
   =================================================================== */
function updateApiKeyUI() {
  const hasKey = Boolean(String(state.geminiApiKey || "").trim());
  const btn = document.getElementById("apiMenuBtn");
  const dot = document.getElementById("apiStatusDot");
  const inp = document.getElementById("globalApiKeyInput");
  const statusEl = document.getElementById("apiKeyStatusText");

  if (btn) btn.classList.toggle("has-key", hasKey);
  if (dot) dot.classList.toggle("is-active", hasKey);
  if (inp && document.activeElement !== inp) inp.value = state.geminiApiKey || "";
  if (statusEl) {
    statusEl.textContent = hasKey ? "Klucz API zapisany i gotowy" : "Brak zapisanego klucza";
    statusEl.className = hasKey ? "text-[11px] text-[#8be09b]" : "text-[11px] text-[#cbb48c]";
  }
}

function updateHeaderCountersAndTabs() {
  document.getElementById("navCollectionCount").textContent = `${Object.keys(state.discovered).length}/24`;
  document.getElementById("navNotesCount").textContent = `${state.notes.length}`;
  document.querySelectorAll(".nav-tab").forEach((b) => b.classList.toggle("is-active", b.dataset.tab === state.activeTab));
  document.getElementById("viewPracownia").classList.toggle("hidden", state.activeTab !== "pracownia");
  document.getElementById("viewKolekcja").classList.toggle("hidden", state.activeTab !== "kolekcja");
  document.getElementById("viewBiblioteka").classList.toggle("hidden", state.activeTab !== "biblioteka");
  document.getElementById("viewNotatki").classList.toggle("hidden", state.activeTab !== "notatki");
  updateApiKeyUI();
  updateSoundPopoverUI();
}

function updateSoundPopoverUI() {
  const btn = document.getElementById("uiSoundToggleBtn");
  btn.textContent = state.soundEnabled ? "Włączone" : "Wyłączone";
  document.getElementById("soundIconWave1").style.opacity = state.soundEnabled ? "1" : "0.15";
  document.getElementById("soundIconWave2").style.opacity = state.soundEnabled ? "1" : "0.15";
  document.querySelectorAll("#ambientOptions button").forEach((b) => {
    b.className = b.dataset.ambient === state.ambientMode
      ? "w-full text-left text-xs px-2.5 py-2 rounded-lg border border-[#e3b557] bg-[#4a321e] text-[#ffeaad] font-bold cursor-pointer"
      : "w-full text-left text-xs px-2.5 py-2 rounded-lg border border-[#563a25] bg-[#1e140e] text-[#d6c29d] cursor-pointer";
  });
  document.getElementById("ambientVolumeSlider").value = Math.round(state.ambientVolume * 100);
}

function switchTab(tabName) {
  state.activeTab = tabName;
  AudioEngine.plink();
  updateHeaderCountersAndTabs();
  if (tabName === "pracownia") renderPracownia();
  if (tabName === "kolekcja") renderCollectionShelves();
  if (tabName === "biblioteka") renderLibraryShelves();
  if (tabName === "notatki") renderNotesView();
  saveStateToStorage();
}

/* ===================================================================
   6. PRACOWNIA: START, NAUKA / FISZKI, QUIZ I PODWÓJNE NAGRODY
   =================================================================== */
function renderStartDeckSelect() {
  ensureActiveBookValid();
  const sel = document.getElementById("startDeckSelect");
  sel.innerHTML = "";
  for (const sh of getAllShelves()) {
    if (!sh.books.length) continue;
    const grp = document.createElement("optgroup"); grp.label = sh.name;
    sh.books.forEach((b) => {
      const opt = document.createElement("option");
      opt.value = b.id; opt.textContent = `${b.title} (${b.chunks.length} fragmentów)`;
      opt.selected = b.id === state.activeBookId;
      grp.appendChild(opt);
    });
    sel.appendChild(grp);
  }
}

function renderStartShelfTiles() {
  const box = document.getElementById("startShelfTiles");
  if (!box) return;
  box.innerHTML = "";
  SHELF_ORDER.forEach((cat) => {
    const meta = SHELF_META[cat];
    const owned = SPECIMEN_CATALOG.filter((s) => s.category === cat && state.discovered[s.id]).length;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `rounded-xl p-2.5 border text-center cursor-pointer flex flex-col items-center gap-1.5 ${state.activeShelfId === cat ? "bg-[#3f2a1b] border-[#f0c259]" : "bg-[#1f150f] border-[#593c27]"}`;
    btn.innerHTML = `<canvas width="52" height="52" class="w-12 h-12 pixelated"></canvas><span class="font-display text-sm text-[#f7dda0]">${meta.name}</span><span class="text-[11px] text-[#d9c192]">${owned}/6</span>`;
    btn.addEventListener("click", () => { state.activeShelfId = cat; AudioEngine.plink(); renderStartShelfTiles(); saveStateToStorage(); });
    box.appendChild(btn);
    drawSpecimenSprite(btn.querySelector("canvas"), getNextSpecimenForShelf(cat), 0, false, false);
  });
}

function renderPracownia() {
  const v = state.session.view;
  document.getElementById("studioStateStart").classList.toggle("hidden", v !== "start");
  document.getElementById("studioStatePhase1").classList.toggle("hidden", v !== "phase1");
  document.getElementById("studioStatePhase2").classList.toggle("hidden", v !== "phase2");
  document.getElementById("studioStateReward").classList.toggle("hidden", v !== "reward");
  document.getElementById("pillStreak").textContent = `Seria: ${state.streak}`;
  document.getElementById("pillStars").textContent = `★ ${state.stars}`;
  document.getElementById("pillStage").textContent = `${SHELF_META[state.activeShelfId].name} • ${getCurrentGrowthStage()}/4`;
  if (v === "start") { renderStartDeckSelect(); renderStartShelfTiles(); }
  if (v === "phase1") renderStudyChunkCard();
  if (v === "phase2") renderPhase2Step();
  if (v === "reward") renderRewardCard();
}

function launchStudySession(bookId) {
  const found = findBookById(bookId || state.activeBookId);
  if (!found || !found.book.chunks?.length) {
    showToast("Wybierz księgę zawierającą fragmenty wiedzy.", "warning");
    return;
  }
  state.activeBookId = found.book.id;
  state.activeTab = "pracownia";
  state.session = {
    ...createDefaultState().session,
    view: "phase1",
    bookId: found.book.id,
    shelfId: state.activeShelfId,
    chunks: found.book.chunks,
    readIndex: 0,
    readCompleted: [],
    flashcardContentRevealed: false
  };
  updateHeaderCountersAndTabs();
  renderPracownia();
  saveStateToStorage();
}

function launchSavedQuizSession(quiz) {
  if (!quiz || !Array.isArray(quiz.questions) || !quiz.questions.length) {
    showToast("Ten test nie zawiera pytań.", "warning");
    return;
  }
  state.activeTab = "pracownia";
  state.session = {
    ...createDefaultState().session,
    view: "phase2",
    bookId: quiz.sourceType === "book" ? quiz.sourceId : null,
    shelfId: state.activeShelfId,
    activeQuiz: quiz,
    quizQueue: quiz.questions.map((q) => ({ questionObj: q, isRetry: false })),
    quizDoneCount: 0,
    quizTotalCount: quiz.questions.length,
    quizMistakes: 0,
    currentFeedback: null
  };
  document.getElementById("quizConfigModal").classList.add("hidden");
  updateHeaderCountersAndTabs();
  renderPracownia();
}

function renderStudyChunkCard() {
  const s = state.session;
  const chunk = s.chunks[s.readIndex];
  if (!chunk) return;

  const found = findBookById(s.bookId);
  document.getElementById("phase1BookTitle").textContent = found ? found.book.title : "Księga";
  document.getElementById("phase1Counter").textContent = `${s.readIndex + 1} / ${s.chunks.length}`;
  document.getElementById("phase1CardTitle").textContent = chunk.title;

  // Przełącznik trybu Nauka / Fiszki
  document.getElementById("studyModeNaukaBtn").classList.toggle("is-active", state.studyMode === "nauka");
  document.getElementById("studyModeFiszkiBtn").classList.toggle("is-active", state.studyMode === "fiszki");

  const bodyBox = document.getElementById("phase1CardBodyBox");
  const bodyEl = document.getElementById("phase1CardBody");
  const hintEl = document.getElementById("phase1FlashcardHint");

  bodyEl.textContent = chunk.content;

  if (state.studyMode === "fiszki") {
    if (s.flashcardContentRevealed) {
      bodyBox.className = "flashcard-body-box is-revealed-fc magic-ink";
      bodyEl.classList.remove("hidden");
      hintEl.classList.add("hidden");
    } else {
      bodyBox.className = "flashcard-body-box is-masked";
      bodyEl.classList.add("hidden");
      hintEl.classList.remove("hidden");
    }
  } else {
    bodyBox.className = "flashcard-body-box";
    bodyEl.classList.remove("hidden");
    hintEl.classList.add("hidden");
  }

  // Złote Pióro — stan przypięcia do Notatek
  const featherBtn = document.getElementById("goldenFeatherBtn");
  const isSaved = state.notes.some((n) => n.chunkId === chunk.id);
  featherBtn.textContent = isSaved ? "✓ Zapisano w notatkach" : "🪶 Zapisz do notatek";

  // Pasek postępu
  const pct = Math.round((s.readCompleted.length / Math.max(1, s.chunks.length)) * 100);
  document.getElementById("phase1EssencePct").textContent = `${pct}%`;
  document.getElementById("phase1ProgressBar").style.width = `${pct}%`;

  const prevBtn = document.getElementById("phase1PrevBtn");
  prevBtn.disabled = s.readIndex <= 0;

  const allDone = s.readCompleted.length >= s.chunks.length;
  document.getElementById("phase1DidiciBtn").classList.toggle("hidden", allDone);
  document.getElementById("finishStudyRewardBtn").classList.toggle("hidden", !allDone);

  if (!allDone) {
    const btn = document.getElementById("phase1DidiciBtn");
    clearTimeout(chargeTimerId);
    phase1Charging = true;
    btn.disabled = true;
    btn.classList.add("is-charging");
    chargeTimerId = setTimeout(() => {
      phase1Charging = false;
      btn.disabled = false;
      btn.classList.remove("is-charging");
    }, 850);
  }
}

function renderPhase2Step() {
  const s = state.session;
  const quiz = s.activeQuiz;
  document.getElementById("phase2QuizTitle").textContent = quiz ? quiz.sourceTitle : "Test";
  document.getElementById("phase2Counter").textContent = `${s.quizDoneCount} / ${s.quizTotalCount}`;
  document.getElementById("phase2ProgressBar").style.width = `${Math.round((s.quizDoneCount / Math.max(1, s.quizTotalCount)) * 100)}%`;

  const entry = s.quizQueue[0];
  if (!entry) {
    finishSessionReward({
      sourceType: quiz?.sourceType === "notebook" ? "Test z Notatnika ukończony" : "Test z księgi ukończony",
      deckTitle: quiz?.sourceTitle || "Test",
      flawless: s.quizMistakes === 0
    });
    return;
  }

  const q = entry.questionObj;
  document.getElementById("phase2QuestionText").textContent = q.question;

  const mcqBox = document.getElementById("phase2McqContainer");
  const fbBox = document.getElementById("phase2FeedbackBox");

  if (s.currentFeedback) {
    mcqBox.classList.add("hidden");
    fbBox.classList.remove("hidden");
    document.getElementById("phase2FeedbackTitle").textContent = s.currentFeedback.correct
      ? "Esencja utrwalona!"
      : "Puf! Wrócimy do tego pytania.";
    document.getElementById("phase2FeedbackAnswer").textContent = `Poprawna odpowiedź: ${q.answer}`;
    document.getElementById("phase2FeedbackExplain").textContent = q.explanation || "";
    return;
  }

  fbBox.classList.add("hidden");
  mcqBox.classList.remove("hidden");
  mcqBox.innerHTML = "";

  const opts = q.mcqOptions || [];
  ["A", "B", "C", "D"].forEach((L, i) => {
    const opt = opts[i];
    if (!opt) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "w-full text-left flex items-start gap-3 p-3 rounded-xl border border-[#b4905a]/70 bg-[#fbf4e4] text-[#2c1d11] cursor-pointer hover:border-[#8f5e20]";
    btn.innerHTML = `<span class="w-7 h-7 rounded-lg bg-[#5b3d24] text-[#ffeaad] font-bold text-xs flex items-center justify-center shrink-0">${L}</span><span class="font-reading !text-[15.5px]">${escapeHtml(opt.text)}</span>`;
    btn.addEventListener("click", () => {
      if (opt.correct) {
        AudioEngine.drop();
        state.streak += 1;
        s.currentFeedback = { correct: true };
      } else {
        AudioEngine.puff();
        launchPuffCloud(btn);
        state.streak = 0;
        s.quizMistakes += 1;
        s.currentFeedback = { correct: false };
      }
      renderPhase2Step();
    });
    mcqBox.appendChild(btn);
  });
}

function finishSessionReward({ sourceType, deckTitle, flawless }) {
  const s = state.session;
  const specimen = getNextSpecimenForShelf(s.shelfId);
  const isRare = Boolean(flawless || Math.random() < 0.2);

  state.stars += 1;
  state.discovered[specimen.id] = {
    date: new Date().toLocaleDateString("pl-PL"),
    deckTitle: deckTitle || "Sesja nauki",
    isRare
  };

  s.pendingReward = {
    specimen,
    isRare,
    sourceType: sourceType || "Sesja ukończona",
    deckTitle: deckTitle || "Księga"
  };
  s.view = "reward";

  AudioEngine.rewardChord();
  saveStateToStorage();
  updateHeaderCountersAndTabs();
  renderPracownia();
}

function renderRewardCard() {
  const rew = state.session.pendingReward;
  if (!rew) return;
  document.getElementById("rewardSourceBadge").textContent = rew.sourceType;
  document.getElementById("rewardSpecimenName").textContent = rew.specimen.name;
  document.getElementById("rewardSpecimenDesc").textContent = rew.specimen.desc;
  drawSpecimenSprite(document.getElementById("rewardSpecimenCanvas"), rew.specimen, collectionFrame, false, rew.isRare);
}

function placeRewardOnShelf(goToCollection) {
  AudioEngine.woodThud();
  state.session.pendingReward = null;
  state.session.view = "start";
  updateHeaderCountersAndTabs();
  saveStateToStorage();
  if (goToCollection) switchTab("kolekcja");
  else renderPracownia();
}

/* ===================================================================
   7. KOLEKCJA, BIBLIOTEKA (IKONA KSIĄŻKI I ?), MODALE I NOTATKI
   =================================================================== */
function renderCollectionShelves() {
  const grid = document.getElementById("collectionShelvesGrid");
  grid.innerHTML = "";
  const list = Object.values(state.discovered);
  document.getElementById("collectionTotalBadge").textContent = `Odkryto: ${list.length} / 24`;
  document.getElementById("collectionRareBadge").textContent = `Rzadkie: ${list.filter((d) => d.isRare).length}`;

  SHELF_ORDER.forEach((cat) => {
    const meta = SHELF_META[cat], items = SPECIMEN_CATALOG.filter((s) => s.category === cat);
    const sec = document.createElement("div"); sec.className = "alch-panel overflow-hidden";
    sec.innerHTML = `<div class="px-4 py-3 border-b border-[#5b3d28]/70 bg-[#251811]"><h2 class="font-display text-xl text-[#f5d68a]">${meta.name}</h2></div><div class="p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3.5" data-row></div><div class="h-3.5 wood-plank"></div>`;
    const row = sec.querySelector("[data-row]");
    items.forEach((sp) => {
      const rec = state.discovered[sp.id];
      const btn = document.createElement("button"); btn.type = "button"; btn.className = "flex flex-col items-center gap-1 bg-transparent border-0 cursor-pointer";
      btn.innerHTML = `<div class="cloche-dome w-full aspect-square max-w-[128px] flex items-center justify-center p-2 ${!rec ? "is-locked" : ""}"><canvas data-specimen-id="${sp.id}" width="80" height="80" class="w-full h-full pixelated"></canvas></div><span class="text-xs text-[#f2e0ba]">${rec ? escapeHtml(sp.name) : "Nieodkryty"}</span>`;
      btn.addEventListener("click", () => {
        if (!rec) { showToast("Ten okaz czeka jeszcze na odkrycie.", "info"); return; }
        document.getElementById("specimenModalName").textContent = sp.name;
        document.getElementById("specimenModalCategory").textContent = `Półka: ${meta.name}`;
        document.getElementById("specimenModalDesc").textContent = sp.desc;
        document.getElementById("specimenModalDate").textContent = rec.date || "";
        document.getElementById("specimenModalDeck").textContent = rec.deckTitle || "";
        document.getElementById("specimenModal").classList.remove("hidden");
        drawSpecimenSprite(document.getElementById("specimenModalCanvas"), sp, collectionFrame, false, !!rec.isRare);
      });
      row.appendChild(btn);
      drawSpecimenSprite(btn.querySelector("canvas"), sp, collectionFrame, !rec, !!rec?.isRare);
    });
    grid.appendChild(sec);
  });
}

function renderLibraryShelves() {
  const container = document.getElementById("libraryShelvesContainer");
  container.innerHTML = "";

  getAllShelves().forEach((sh) => {
    const panel = document.createElement("div");
    panel.className = "alch-panel overflow-hidden flex flex-col";
    panel.innerHTML = `
      <div class="px-4 py-3 border-b border-[#5b3d28]/70 bg-[#251811] flex items-center justify-between gap-2">
        <h2 class="font-display text-xl text-[#f5d68a]">${escapeHtml(sh.name)}</h2>
        <button type="button" data-add class="alch-btn alch-btn-gold !min-h-[34px] text-xs">+ Dodaj księgę</button>
      </div>
      <div class="p-4 flex gap-4 overflow-x-auto no-scrollbar items-end" data-slider></div>
      <div class="h-4 wood-plank"></div>`;

    const slider = panel.querySelector("[data-slider]");
    if (!sh.books.length) {
      const emptyEl = document.createElement("p");
      emptyEl.className = "text-xs text-[#cbb48c] italic py-4";
      emptyEl.textContent = "Ta półka jest jeszcze pusta. Kliknij „+ Dodaj księgę”.";
      slider.appendChild(emptyEl);
    }

    sh.books.forEach((b, i) => {
      const pal = BOOK_16BIT_PALETTES[i % BOOK_16BIT_PALETTES.length];
      const savedCount = getQuizzesForSource("book", b.id).length;

      const slot = document.createElement("div");
      slot.className = "book-shelf-slot";

      const bookBtn = document.createElement("button");
      bookBtn.type = "button";
      bookBtn.className = `book-item-card rounded-lg p-2.5 flex flex-col justify-between text-left cursor-pointer ${b.id === state.activeBookId ? "is-selected" : ""}`;
      bookBtn.style.cssText = `width:124px;height:152px;border:2px solid ${pal.band};background:linear-gradient(145deg,${pal.bg},${pal.dark});`;
      bookBtn.title = b.title;
      bookBtn.innerHTML = `
        <span class="text-[9px] font-bold text-[#ffe8ad] uppercase">${escapeHtml(b.format || "TXT")}</span>
        <span class="font-display text-xs text-[#fff3d6] line-clamp-4">${escapeHtml(b.title)}</span>
        <span class="text-[10px] text-[#f0d8a0]">${b.chunks.length} fragm.</span>`;
      bookBtn.addEventListener("click", () => openBookPreviewModal(b.id));

      const actionBar = document.createElement("div");
      actionBar.className = "book-action-bar";

      // Ikonka książki -> Nauka / Fiszki w Pracowni
      const studyBtn = document.createElement("button");
      studyBtn.type = "button";
      studyBtn.className = "book-action-icon-btn";
      studyBtn.title = "Nauka i Fiszki";
      studyBtn.setAttribute("aria-label", `Ucz się z księgi ${b.title}`);
      studyBtn.innerHTML = `
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
          <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
        </svg>`;
      studyBtn.addEventListener("click", () => launchStudySession(b.id));

      // Ikonka znaku zapytania (?) -> Generator i zapisane testy
      const quizBtn = document.createElement("button");
      quizBtn.type = "button";
      quizBtn.className = "book-action-icon-btn is-quiz-btn";
      quizBtn.title = "Testy i generator quizu (?)";
      quizBtn.setAttribute("aria-label", `Testy dla księgi ${b.title}`);
      quizBtn.innerHTML = `<span>?</span>${savedCount > 0 ? `<span class="quiz-count-dot">${savedCount}</span>` : ""}`;
      quizBtn.addEventListener("click", () => openQuizConfigModal("book", b.id));

      actionBar.appendChild(studyBtn);
      actionBar.appendChild(quizBtn);
      slot.appendChild(bookBtn);
      slot.appendChild(actionBar);
      slider.appendChild(slot);
    });

    panel.querySelector("[data-add]").addEventListener("click", () => openAddBookModal(sh.id));
    container.appendChild(panel);
  });
}

/* ===================================================================
   8. MODAL: DODAWANIE KSIĘGI (INGESTION + ODSZUMIANIE + CHUNKING)
   =================================================================== */
function openAddBookModal(defaultShelfId = null) {
  const sel = document.getElementById("bookShelfSelect");
  sel.innerHTML = "";
  getAllShelves().forEach((sh) => {
    const opt = document.createElement("option");
    opt.value = sh.id;
    opt.textContent = sh.name;
    opt.selected = sh.id === defaultShelfId;
    sel.appendChild(opt);
  });
  document.getElementById("bookTitleInput").value = "";
  document.getElementById("bookRawTextInput").value = "";
  document.getElementById("rawCharCounter").textContent = "0 znaków";
  document.getElementById("pdfFileInfo").textContent = "Możesz też wkleić tekst poniżej";
  document.getElementById("pdfFileInfo").dataset.format = "TXT";
  document.getElementById("cleaningReportBox").classList.add("hidden");
  currentCleaningDraft = null;
  document.getElementById("addBookModal").classList.remove("hidden");
}

function renderCleaningPreviewPane(report, tab, paneEl, selector) {
  document.querySelectorAll(selector).forEach((b) => {
    const k = b.dataset.cleanTab;
    b.className = "clean-tab-btn alch-btn text-xs " + (k === tab ? "alch-btn-gold" : "alch-btn-wood");
  });
  if (!report) { paneEl.textContent = "Brak raportu."; return; }
  if (tab === "raw") paneEl.textContent = report.rawText || "";
  else if (tab === "removed") paneEl.textContent = (report.removedItems || []).map((x, i) => `${i + 1}. [${x.reason}] ${x.text}`).join("\n\n") || "Brak odrzuconych fragmentów.";
  else paneEl.textContent = report.cleanText || "";
}

async function runCleaningPreviewInModal() {
  const raw = document.getElementById("bookRawTextInput").value.trim();
  if (!raw || !window.Didici?.PdfAI) {
    showToast("Wklej tekst lub wgraj plik PDF/TXT.", "warning");
    return null;
  }

  const apiKey = String(state.geminiApiKey || "").trim();
  const btn = document.getElementById("previewCleaningBtn");
  const prevLabel = btn ? btn.textContent : "";

  if (btn && apiKey) {
    btn.disabled = true;
    btn.textContent = "AI analizuje szum…";
  }

  try {
    const rep = apiKey
      ? await window.Didici.PdfAI.cleanNoiseWithAI(raw, apiKey, showToast)
      : window.Didici.PdfAI.cleanNoiseLocal(raw);

    currentCleaningDraft = rep;
    document.getElementById("cleaningReportBox").classList.remove("hidden");
    const modeTag = rep.cleanedByAi ? "[AI] " : "[Lokalnie] ";
    document.getElementById("cleaningScopeSummary").textContent = `${modeTag}Temat: ${rep.detectedTopic} • ${rep.detectedScope}`;
    document.getElementById("cleaningRemovedCountBadge").textContent = `Odrzucono: ${(rep.removedItems || []).length}`;
    renderCleaningPreviewPane(rep, currentCleanPreviewTab, document.getElementById("cleaningPreviewPane"), ".clean-tab-btn");
    return rep;
  } finally {
    if (btn) {
      btn.disabled = false;
      if (prevLabel) btn.textContent = prevLabel;
    }
  }
}

async function handlePdfOrTxtFile(file) {
  try {
    const res = await window.Didici.PdfAI.extractFromFile(file);
    document.getElementById("bookRawTextInput").value = res.text;
    document.getElementById("rawCharCounter").textContent = `${res.text.length} znaków`;
    document.getElementById("pdfFileInfo").dataset.format = res.format;
    document.getElementById("pdfFileInfo").textContent = `Plik: ${file.name}${res.numPages ? ` • Stron: ${res.numPages}` : ""} • ${res.text.length} znaków`;
    if (!document.getElementById("bookTitleInput").value.trim()) {
      document.getElementById("bookTitleInput").value = file.name.replace(/\.(pdf|txt)$/i, "");
    }
  } catch (err) {
    showToast(err.message, "error");
  }
}

async function saveNewBookFromModal() {
  const raw = document.getElementById("bookRawTextInput").value.trim();
  if (!raw) {
    showToast("Wklej tekst lub wgraj plik PDF/TXT.", "warning");
    return;
  }

  const saveBtn = document.getElementById("saveNewBookBtn");
  const prevText = saveBtn.textContent;
  saveBtn.disabled = true;
  saveBtn.textContent = "Przetwarzam księgę…";

  try {
    const apiKey = String(state.geminiApiKey || "").trim();

    // 1. Odszumianie (ponownie wykorzystaj raport z podglądu, jeśli dotyczy tego samego tekstu)
    let report = currentCleaningDraft && currentCleaningDraft.rawText === raw ? currentCleaningDraft : null;
    if (!report) {
      report = apiKey
        ? await window.Didici.PdfAI.cleanNoiseWithAI(raw, apiKey, showToast)
        : window.Didici.PdfAI.cleanNoiseLocal(raw);
    }

    // 2. Podział oczyszczonego tekstu na krótkie chunki wiedzy
    const chunks = await window.Didici.PdfAI.chunkKnowledgeText({
      cleanText: report.cleanText || raw,
      apiKey,
      onToast: showToast
    });

    if (!chunks.length) {
      showToast("Nie udało się utworzyć fragmentów wiedzy z tego materiału.", "error");
      return;
    }

    const shelfId = document.getElementById("bookShelfSelect").value;
    let targetShelf = state.userShelves.find((s) => s.id === shelfId);
    if (!targetShelf) {
      const preloadedMatch = PRELOADED_LIBRARY.find((s) => s.id === shelfId);
      targetShelf = {
        id: `user-${shelfId}`,
        name: preloadedMatch ? `${preloadedMatch.name} (moje)` : "Moje księgi",
        books: []
      };
      const existingByName = state.userShelves.find((s) => s.id === targetShelf.id);
      if (existingByName) targetShelf = existingByName;
      else state.userShelves.push(targetShelf);
    }

    const newBook = {
      id: `book-${Date.now()}`,
      title: document.getElementById("bookTitleInput").value.trim() || report.detectedTopic || "Nowa księga",
      format: document.getElementById("pdfFileInfo").dataset.format || "TXT",
      isPreloaded: false,
      lastCleaningReport: report,
      chunks
    };

    targetShelf.books.push(newBook);
    state.activeBookId = newBook.id;
    AudioEngine.woodThud();
    saveStateToStorage();
    document.getElementById("addBookModal").classList.add("hidden");
    renderLibraryShelves();
    renderStartDeckSelect();
    showToast(`Dodano księgę „${newBook.title}” (${chunks.length} fragmentów wiedzy).`, "success");
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = prevText;
  }
}

/* ===================================================================
   9. MODAL: GENERATOR TESTÓW I ZAPISANE TESTY (?)
   =================================================================== */
function openQuizConfigModal(sourceType, sourceId) {
  let sourceTitle = "Notatki";
  if (sourceType === "book") {
    const found = findBookById(sourceId);
    if (!found) { showToast("Nie znaleziono wybranej księgi.", "error"); return; }
    sourceTitle = found.book.title;
  } else {
    if (!state.notes.length && !getQuizzesForSource("notebook", "notebook").length) {
      showToast("Notatnik jest pusty. Zapisz najpierw fragmenty Złotym Piórem podczas nauki.", "info");
      return;
    }
    sourceTitle = "Złote Notatki";
  }

  currentQuizModalContext = { sourceType, sourceId, sourceTitle };
  document.getElementById("quizConfigTitle").textContent = sourceType === "notebook"
    ? "Testy z Notatnika"
    : "Testy z księgi";
  document.getElementById("quizConfigSourceLabel").textContent = `Źródło: ${sourceTitle}`;
  renderSavedQuizzesList();
  document.getElementById("quizConfigModal").classList.remove("hidden");
}

function renderSavedQuizzesList() {
  const { sourceType, sourceId } = currentQuizModalContext;
  const list = getQuizzesForSource(sourceType, sourceId);
  const section = document.getElementById("savedQuizzesSection");
  const container = document.getElementById("savedQuizzesList");
  container.innerHTML = "";

  if (!list.length) {
    section.classList.add("hidden");
    return;
  }

  section.classList.remove("hidden");
  list.slice().reverse().forEach((quiz) => {
    const item = document.createElement("div");
    item.className = "rounded-xl border border-[#61422b] bg-[#1a110c] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5";
    const metaDates = quiz.settings?.includeDates ? "Tak" : "Nie";
    const metaNames = quiz.settings?.includeNames ? "Tak" : "Nie";
    item.innerHTML = `
      <div class="space-y-0.5">
        <p class="text-sm font-semibold text-[#f5d68a]">${quiz.questions.length} pytań A–D <span class="text-[11px] font-normal text-[#cbb48c]">• ${escapeHtml(quiz.createdAt)}</span></p>
        <p class="text-[11px] text-[#cbb48c]">Styl: ${escapeHtml(quiz.settings?.style || "zrozumienie")} • Daty: ${metaDates} • Nazwiska: ${metaNames}</p>
      </div>
      <div class="flex flex-wrap gap-1.5">
        <button type="button" data-run class="alch-btn alch-btn-gold !min-h-[32px] !px-3 text-xs">Rozwiąż</button>
        <button type="button" data-txt class="alch-btn alch-btn-wood !min-h-[32px] !px-2.5 text-xs">Pobierz test (.txt)</button>
        <button type="button" data-del class="alch-btn alch-btn-danger !min-h-[32px] !px-2.5 text-xs" title="Usuń test">✕</button>
      </div>`;

    item.querySelector("[data-run]").addEventListener("click", () => launchSavedQuizSession(quiz));
    item.querySelector("[data-txt]").addEventListener("click", () => exportQuizToTxt(quiz));
    item.querySelector("[data-del]").addEventListener("click", async () => {
      const ok = await openDialogModal({
        title: "Usuń zapisany test",
        message: "Czy na pewno chcesz usunąć ten wygenerowany test?",
        confirmLabel: "Usuń",
        danger: true
      });
      if (!ok) return;
      state.savedQuizzes = state.savedQuizzes.filter((q) => q.id !== quiz.id);
      saveStateToStorage();
      renderSavedQuizzesList();
      renderLibraryShelves();
      renderNotesView();
      showToast("Usunięto zapisany test.", "info");
    });

    container.appendChild(item);
  });
}

async function handleGenerateQuizSubmit() {
  const apiKey = String(state.geminiApiKey || "").trim();
  if (!apiKey) {
    promptMissingApiKey();
    return;
  }

  const { sourceType, sourceId, sourceTitle } = currentQuizModalContext;
  let sourceText = "";
  if (sourceType === "book") {
    const found = findBookById(sourceId);
    sourceText = getBookCleanSourceText(found?.book);
  } else {
    if (!state.notes.length) {
      showToast("Notatnik jest pusty — najpierw zapisz notatki Złotym Piórem.", "warning");
      return;
    }
    sourceText = getNotebookSourceText();
  }

  if (!sourceText.trim()) {
    showToast("Brak treści źródłowej do wygenerowania pytań.", "warning");
    return;
  }

  const count = Number(document.getElementById("quizCountSlider").value) || 10;
  const style = document.getElementById("quizStyleSelect").value;
  const includeDates = document.querySelector('#quizConfigModal [data-yn="dates"][data-val="yes"]').classList.contains("is-active-yes");
  const includeNames = document.querySelector('#quizConfigModal [data-yn="names"][data-val="yes"]').classList.contains("is-active-yes");

  const btn = document.getElementById("generateQuizBtn");
  const prevLabel = btn.textContent;
  btn.disabled = true;
  btn.textContent = "Generuję pytania AI…";

  try {
    const questions = await window.Didici.PdfAI.generateQuizWithAI({
      sourceText, count, style, includeDates, includeNames, apiKey, onToast: showToast
    });

    const newQuiz = {
      id: `quiz-${Date.now()}`,
      sourceType,
      sourceId,
      sourceTitle,
      createdAt: new Date().toLocaleString("pl-PL", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }),
      settings: { count, style, includeDates, includeNames },
      questions
    };

    state.savedQuizzes.push(newQuiz);
    saveStateToStorage();
    renderLibraryShelves();
    renderNotesView();
    showToast(`Zapisano test (${questions.length} pytań A–D).`, "success");
    launchSavedQuizSession(newQuiz);
  } catch (err) {
    showToast(`Nie udało się wygenerować testu: ${err.message}`, "error");
  } finally {
    btn.disabled = false;
    btn.textContent = prevLabel;
  }
}

/* ===================================================================
   10. PODGLĄD KSIĘGI I NOTATKI
   =================================================================== */
function openBookPreviewModal(bookId) {
  const found = findBookById(bookId);
  if (!found) return;
  currentPreviewBookId = bookId;
  document.getElementById("previewModalTitle").textContent = found.book.title;
  document.getElementById("previewScopeLine").textContent = found.book.lastCleaningReport
    ? `Temat: ${found.book.lastCleaningReport.detectedTopic} • Fragmentów: ${found.book.chunks.length} • Odrzucono szumu: ${(found.book.lastCleaningReport.removedItems || []).length}`
    : `${found.book.chunks.length} fragmentów wiedzy`;
  document.getElementById("deleteBookPreviewBtn").classList.toggle("hidden", !!found.book.isPreloaded);
  document.getElementById("bookPreviewModal").classList.remove("hidden");
  renderPreviewOutlineList();
}

function renderPreviewOutlineList() {
  const found = findBookById(currentPreviewBookId);
  if (!found) return;
  const list = document.getElementById("outlineListContainer");
  list.innerHTML = "";
  found.book.chunks.forEach((chunk, i) => {
    const el = document.createElement("article");
    el.className = "rounded-xl border border-[#61422b] bg-[#1e140e] p-3.5 space-y-1.5";
    el.innerHTML = `<h4 class="font-display text-base text-[#f5e1b5]">#${i + 1} ${escapeHtml(chunk.title)}</h4><p class="font-reading !text-sm text-[#e0cda8]">${escapeHtml(chunk.content)}</p>`;
    list.appendChild(el);
  });
}

function renderNotesView() {
  const box = document.getElementById("notesListContainer");
  box.innerHTML = "";
  const savedNbCount = getQuizzesForSource("notebook", "notebook").length;
  const badge = document.getElementById("notebookQuizCountBadge");
  if (badge) {
    badge.textContent = savedNbCount > 0 ? `(${savedNbCount})` : "";
  }

  if (!state.notes.length) {
    box.innerHTML = `<div class="parchment-card p-6 text-center text-sm">Brak notatek. Kliknij <strong>🪶 Zapisz do notatek</strong> podczas nauki w Pracowni, a następnie wygeneruj test przyciskiem <strong>?</strong>.</div>`;
    return;
  }

  state.notes.forEach((n) => {
    const el = document.createElement("article");
    el.className = "parchment-card p-4 space-y-2";
    el.innerHTML = `
      <div class="flex items-start justify-between gap-2">
        <h3 class="font-display text-xl text-[#3d2612]">${escapeHtml(n.title)}</h3>
        <button type="button" data-del-note class="text-xs px-2 py-1 rounded bg-[#d9c192] text-[#3d2612] cursor-pointer" title="Usuń notatkę">✕</button>
      </div>
      <p class="font-reading !text-sm text-[#2c1e12]">${escapeHtml(n.content)}</p>`;
    el.querySelector("[data-del-note]").addEventListener("click", () => {
      state.notes = state.notes.filter((x) => x.id !== n.id);
      updateHeaderCountersAndTabs();
      saveStateToStorage();
      renderNotesView();
    });
    box.appendChild(el);
  });
}

/* ===================================================================
   11. PODPIĘCIE ZDARZEŃ I START APLIKACJI
   =================================================================== */
function bindAllEvents() {
  // Nawigacja główna
  document.getElementById("logoHomeBtn").addEventListener("click", () => switchTab("pracownia"));
  document.querySelectorAll(".nav-tab").forEach((b) => b.addEventListener("click", () => switchTab(b.dataset.tab)));

  // Globalny pasek klucza API
  const apiBtn = document.getElementById("apiMenuBtn");
  const apiBar = document.getElementById("apiKeyBar");
  apiBtn.addEventListener("click", () => {
    const willOpen = apiBar.classList.contains("hidden");
    apiBar.classList.toggle("hidden", !willOpen);
    apiBtn.classList.toggle("is-open", willOpen);
    if (willOpen) {
      document.getElementById("globalApiKeyInput").value = state.geminiApiKey || "";
      document.getElementById("globalApiKeyInput").focus();
    }
  });
  document.getElementById("saveGlobalApiKeyBtn").addEventListener("click", () => {
    const val = document.getElementById("globalApiKeyInput").value.trim();
    if (!val) {
      showToast("Wklej klucz Gemini API przed zapisaniem.", "warning");
      return;
    }
    state.geminiApiKey = val;
    saveStateToStorage();
    updateApiKeyUI();
    apiBar.classList.add("hidden");
    apiBtn.classList.remove("is-open");
    AudioEngine.plink();
    showToast("Klucz Gemini API został zapisany na stałe.", "success");
  });
  document.getElementById("clearGlobalApiKeyBtn").addEventListener("click", () => {
    state.geminiApiKey = "";
    document.getElementById("globalApiKeyInput").value = "";
    saveStateToStorage();
    updateApiKeyUI();
    showToast("Usunięto zapisany klucz API.", "info");
  });

  // Dźwięk
  const sBtn = document.getElementById("soundMenuBtn"), sPop = document.getElementById("soundPopover");
  sBtn.addEventListener("click", (e) => { e.stopPropagation(); sPop.classList.toggle("hidden"); });
  document.addEventListener("click", (e) => { if (!sPop.contains(e.target) && e.target !== sBtn) sPop.classList.add("hidden"); });
  document.getElementById("uiSoundToggleBtn").addEventListener("click", () => { state.soundEnabled = !state.soundEnabled; updateSoundPopoverUI(); saveStateToStorage(); });
  document.querySelectorAll("#ambientOptions button").forEach((b) => b.addEventListener("click", () => { state.ambientMode = b.dataset.ambient; AudioEngine.setAmbient(state.ambientMode); updateSoundPopoverUI(); saveStateToStorage(); }));
  document.getElementById("ambientVolumeSlider").addEventListener("input", (e) => { state.ambientVolume = Number(e.target.value) / 100; AudioEngine.updateAmbientVolume(); saveStateToStorage(); });

  // Pracownia — Start
  document.getElementById("startDeckSelect").addEventListener("change", (e) => { state.activeBookId = e.target.value; saveStateToStorage(); });
  document.getElementById("openLibraryShortcutBtn").addEventListener("click", () => switchTab("biblioteka"));
  document.getElementById("previewSelectedDeckBtn").addEventListener("click", () => openBookPreviewModal(state.activeBookId));
  document.getElementById("startPhase1Btn").addEventListener("click", () => launchStudySession(state.activeBookId));
  document.getElementById("startPhase2DirectBtn").addEventListener("click", () => openQuizConfigModal("book", state.activeBookId));

  // Pracownia — Nauka / Fiszki
  document.getElementById("phase1BackBtn").addEventListener("click", () => { state.session.view = "start"; renderPracownia(); });
  document.getElementById("studyModeNaukaBtn").addEventListener("click", () => {
    state.studyMode = "nauka";
    state.session.flashcardContentRevealed = false;
    AudioEngine.plink();
    saveStateToStorage();
    renderStudyChunkCard();
  });
  document.getElementById("studyModeFiszkiBtn").addEventListener("click", () => {
    state.studyMode = "fiszki";
    state.session.flashcardContentRevealed = false;
    AudioEngine.plink();
    saveStateToStorage();
    renderStudyChunkCard();
  });
  document.getElementById("phase1CardBodyBox").addEventListener("click", () => {
    if (state.studyMode !== "fiszki") return;
    state.session.flashcardContentRevealed = !state.session.flashcardContentRevealed;
    AudioEngine.plink();
    renderStudyChunkCard();
  });
  document.getElementById("goldenFeatherBtn").addEventListener("click", () => {
    const chunk = state.session.chunks[state.session.readIndex];
    if (!chunk) return;
    const existsIdx = state.notes.findIndex((n) => n.chunkId === chunk.id);
    if (existsIdx >= 0) {
      state.notes.splice(existsIdx, 1);
      showToast("Usunięto z Notatek.", "info");
    } else {
      state.notes.unshift({ id: `n-${Date.now()}`, chunkId: chunk.id, title: chunk.title, content: chunk.content });
      AudioEngine.feather();
      const notesTab = document.querySelector('.nav-tab[data-tab="notatki"]');
      if (notesTab) { notesTab.classList.remove("tab-pulse"); void notesTab.offsetWidth; notesTab.classList.add("tab-pulse"); }
      showToast("Przypięto do Notatek.", "success");
    }
    updateHeaderCountersAndTabs();
    saveStateToStorage();
    renderStudyChunkCard();
  });
  document.getElementById("phase1PrevBtn").addEventListener("click", () => {
    if (state.session.readIndex > 0) {
      state.session.readIndex -= 1;
      state.session.flashcardContentRevealed = false;
      AudioEngine.plink();
      renderStudyChunkCard();
    }
  });
  document.getElementById("phase1DidiciBtn").addEventListener("click", () => {
    if (phase1Charging) return;
    const s = state.session, chunk = s.chunks[s.readIndex];
    if (!chunk) return;
    AudioEngine.drop();
    launchSparkFromTo(document.getElementById("phase1DidiciBtn"), document.getElementById("alembicLiquidRect"));
    if (!s.readCompleted.includes(chunk.id)) s.readCompleted.push(chunk.id);
    if (s.readIndex < s.chunks.length - 1) {
      s.readIndex += 1;
      s.flashcardContentRevealed = false;
    }
    renderStudyChunkCard();
  });
  document.getElementById("finishStudyRewardBtn").addEventListener("click", () => {
    const found = findBookById(state.session.bookId);
    finishSessionReward({
      sourceType: state.studyMode === "fiszki" ? "Sesja Fiszek ukończona" : "Nauka księgi ukończona",
      deckTitle: found?.book.title || "Księga",
      flawless: true
    });
  });
  document.getElementById("phase1OpenQuizBtn").addEventListener("click", () => {
    openQuizConfigModal("book", state.session.bookId || state.activeBookId);
  });

  // Pracownia — Quiz (Phase 2)
  document.getElementById("phase2BackBtn").addEventListener("click", () => { state.session.view = "start"; renderPracownia(); });
  document.getElementById("phase2ExportTxtBtn").addEventListener("click", () => {
    if (state.session.activeQuiz) exportQuizToTxt(state.session.activeQuiz);
  });
  document.getElementById("phase2ConfirmDidiciBtn").addEventListener("click", () => {
    const s = state.session, e = s.quizQueue.shift();
    if (s.currentFeedback?.correct) s.quizDoneCount += 1;
    else if (e) s.quizQueue.push({ questionObj: e.questionObj, isRetry: true });
    s.currentFeedback = null;
    renderPhase2Step();
  });

  // Nagroda
  document.getElementById("placeOnShelfBtn").addEventListener("click", () => placeRewardOnShelf(false));
  document.getElementById("rewardGoCollectionBtn").addEventListener("click", () => placeRewardOnShelf(true));

  // Modal dodawania księgi
  const dropZone = document.getElementById("pdfDropZone"), fileInput = document.getElementById("pdfFileInput");
  dropZone.addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", (e) => { if (e.target.files?.[0]) handlePdfOrTxtFile(e.target.files[0]); e.target.value = ""; });
  dropZone.addEventListener("dragover", (e) => e.preventDefault());
  dropZone.addEventListener("drop", (e) => { e.preventDefault(); if (e.dataTransfer?.files?.[0]) handlePdfOrTxtFile(e.dataTransfer.files[0]); });

  document.getElementById("bookRawTextInput").addEventListener("input", (e) => {
    document.getElementById("rawCharCounter").textContent = `${e.target.value.length} znaków`;
  });
  document.getElementById("loadExampleTextBtn").addEventListener("click", () => {
    document.getElementById("bookRawTextInput").value = EXAMPLE_LECTURE_TEXT;
    document.getElementById("rawCharCounter").textContent = `${EXAMPLE_LECTURE_TEXT.length} znaków`;
  });
  document.querySelectorAll(".clean-tab-btn").forEach((b) => b.addEventListener("click", () => {
    currentCleanPreviewTab = b.dataset.cleanTab;
    renderCleaningPreviewPane(currentCleaningDraft, currentCleanPreviewTab, document.getElementById("cleaningPreviewPane"), ".clean-tab-btn");
  }));
  document.getElementById("previewCleaningBtn").addEventListener("click", runCleaningPreviewInModal);
  document.getElementById("saveNewBookBtn").addEventListener("click", saveNewBookFromModal);
  document.getElementById("closeAddBookModalBtn").addEventListener("click", () => document.getElementById("addBookModal").classList.add("hidden"));
  document.getElementById("cancelAddBookBtn").addEventListener("click", () => document.getElementById("addBookModal").classList.add("hidden"));

  // Modal konfiguracji quizu (?)
  document.getElementById("quizCountSlider").addEventListener("input", (e) => {
    document.getElementById("quizCountValue").textContent = `${e.target.value} / 50`;
  });
  document.querySelectorAll("#quizConfigModal [data-yn]").forEach((b) => b.addEventListener("click", () => {
    const g = b.dataset.yn, v = b.dataset.val;
    document.querySelectorAll(`#quizConfigModal [data-yn="${g}"]`).forEach((x) => x.classList.remove("is-active-yes", "is-active-no"));
    b.classList.add(v === "yes" ? "is-active-yes" : "is-active-no");
    AudioEngine.plink();
  }));
  document.getElementById("generateQuizBtn").addEventListener("click", handleGenerateQuizSubmit);
  document.getElementById("closeQuizConfigModalBtn").addEventListener("click", () => document.getElementById("quizConfigModal").classList.add("hidden"));
  document.getElementById("cancelQuizConfigBtn").addEventListener("click", () => document.getElementById("quizConfigModal").classList.add("hidden"));

  // Modal podglądu księgi
  document.getElementById("closeBookPreviewBtn").addEventListener("click", () => document.getElementById("bookPreviewModal").classList.add("hidden"));
  document.getElementById("toggleOutlineSectionBtn").addEventListener("click", () => document.getElementById("outlineSectionWrapper").classList.toggle("hidden"));
  document.getElementById("previewLaunchStudyBtn").addEventListener("click", () => {
    document.getElementById("bookPreviewModal").classList.add("hidden");
    launchStudySession(currentPreviewBookId);
  });
  document.getElementById("previewLaunchQuizBtn").addEventListener("click", () => {
    document.getElementById("bookPreviewModal").classList.add("hidden");
    openQuizConfigModal("book", currentPreviewBookId);
  });
  document.getElementById("deleteBookPreviewBtn").addEventListener("click", async () => {
    const found = findBookById(currentPreviewBookId);
    if (!found || found.book.isPreloaded) return;
    const ok = await openDialogModal({
      title: "Usuń księgę",
      message: `Czy na pewno chcesz usunąć księgę „${found.book.title}”?`,
      confirmLabel: "Usuń",
      danger: true
    });
    if (!ok) return;
    state.userShelves.forEach((sh) => {
      sh.books = (sh.books || []).filter((b) => b.id !== currentPreviewBookId);
    });
    state.savedQuizzes = state.savedQuizzes.filter((q) => !(q.sourceType === "book" && q.sourceId === currentPreviewBookId));
    ensureActiveBookValid();
    saveStateToStorage();
    document.getElementById("bookPreviewModal").classList.add("hidden");
    renderLibraryShelves();
    renderStartDeckSelect();
    showToast("Usunięto księgę z półki.", "info");
  });

  // Kolekcja, Biblioteka, Notatki, Dialog
  document.getElementById("closeSpecimenModalBtn").addEventListener("click", () => document.getElementById("specimenModal").classList.add("hidden"));
  document.getElementById("dialogCancelBtn").addEventListener("click", () => closeDialogModal(null));
  document.getElementById("dialogConfirmBtn").addEventListener("click", () => {
    const inp = document.getElementById("dialogModalInput");
    closeDialogModal(inp.classList.contains("hidden") ? true : inp.value);
  });
  document.getElementById("addShelfBtn").addEventListener("click", async () => {
    const name = await openDialogModal({ title: "Nowa półka", message: "Nazwa przedmiotu:", showInput: true });
    if (name?.trim()) {
      state.userShelves.push({ id: `s-${Date.now()}`, name: name.trim(), books: [] });
      saveStateToStorage();
      renderLibraryShelves();
    }
  });
  document.getElementById("notebookQuizBtn").addEventListener("click", () => openQuizConfigModal("notebook", "notebook"));
  document.getElementById("copyAllNotesBtn").addEventListener("click", async () => {
    if (!state.notes.length) { showToast("Brak notatek do skopiowania.", "info"); return; }
    const ok = await safeCopyToClipboard(state.notes.map((n) => `${n.title}: ${n.content}`).join("\n\n"));
    showToast(ok ? "Skopiowano notatki." : "Błąd kopiowania.", ok ? "success" : "error");
  });
}

window.onload = function () {
  loadStateFromStorage();
  ensureActiveBookValid();
  bindAllEvents();
  updateHeaderCountersAndTabs();
  renderPracownia();
  startWorkshopLoop();
  startCollectionAnimator();
  initExternalAssets();
};
