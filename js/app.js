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
  shroom: "shroom.jpeg",
  cauldron: "cauldron.png",
  catSleep: "cat_sleep.png",
  catSit: "cat_sit.png",
  catStretch: "cat_stretch.png",
  catLick: "cat_lick.png",
  catStand: "cat_stand.png",
  catAndCauldron: "cat_and_cauldron.png",
  catCauldronBrew: "cat_cauldron_brew.gif"
};

const CAT_POSES = {
  sleep: "cat_sleep.png",
  sit: "cat_sit.png",
  stretch: "cat_stretch.png",
  lick: "cat_lick.png",
  stand: "cat_stand.png"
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
  const file = ASSET_CONFIG[key] || key;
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
const MATERIALS_MANIFEST_URL = `${ASSET_BASE_URL}materials/manifest.json`;
let remoteLibraryShelves = [];
let remotePreloadedQuizzes = [];

function normalizeMatchKey(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/ł/g, "l")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function slugifyShelfId(name) {
  return `shelf-${normalizeMatchKey(name) || "ogolna"}`;
}

function getBaseFileName(filePath) {
  const fileName = String(filePath || "").split("/").pop() || "";
  return fileName.replace(/\.(json|md|markdown|txt)$/i, "");
}

function parseStudyMaterialText(rawText, filePath) {
  let text = String(rawText || "").replace(/\r\n/g, "\n").trim();
  const baseName = getBaseFileName(filePath);
  const meta = {
    id: "",
    shelf: "",
    shelfId: "",
    title: "",
    format: filePath.toLowerCase().endsWith(".md") ? "MD" : "TXT"
  };

  // 1. Opcjonalny nagłówek YAML (--- ... ---)
  const fmMatch = text.match(/^---\s*\n([\s\S]*?)\n---\s*(?:\n|$)/);
  if (fmMatch) {
    fmMatch[1].split("\n").forEach((line) => {
      const m = line.match(/^\s*([a-zA-ZąćęłńóśźżĄĆĘŁŃÓŚŹŻ_-]+)\s*:\s*(.+?)\s*$/);
      if (!m) return;
      const key = m[1].toLowerCase();
      const val = m[2].replace(/^["']|["']$/g, "").trim();
      if (key === "id") meta.id = val;
      else if (key === "shelf" || key === "polka" || key === "półka") meta.shelf = val;
      else if (key === "shelfid") meta.shelfId = val;
      else if (key === "title" || key === "tytul" || key === "tytuł") meta.title = val;
    });
    text = text.slice(fmMatch[0].length).trim();
  }

  // 2. Opcjonalny tytuł H1 (# Tytuł) oraz linia "Półka: ..." przed pierwszą kartą
  const lines = text.split("\n");
  const bodyLines = [];
  let seenChunkHeader = false;
  for (const line of lines) {
    const t = line.trim();
    if (!seenChunkHeader && /^#\s+/.test(t) && !/^##/.test(t)) {
      if (!meta.title) meta.title = t.replace(/^#\s+/, "").trim();
      continue;
    }
    if (!seenChunkHeader && /^(?:półka|polka|shelf)\s*:/i.test(t)) {
      if (!meta.shelf) meta.shelf = t.replace(/^(?:półka|polka|shelf)\s*:/i, "").trim();
      continue;
    }
    if (/^##\s+/.test(t)) seenChunkHeader = true;
    bodyLines.push(line);
  }
  const cleanBody = bodyLines.join("\n").trim();

  // 3. Podział na karty (Tytuł + Treść z listami)
  const chunks = [];
  if (/^##\s+/m.test(cleanBody)) {
    const sections = cleanBody.split(/^##\s+/m).map((s) => s.trim()).filter(Boolean);
    sections.forEach((sec, idx) => {
      const nlIdx = sec.indexOf("\n");
      if (nlIdx === -1) return;
      const chunkTitle = sec.slice(0, nlIdx).trim().replace(/^[*_]+|[*_]+$/g, "");
      const chunkContent = sec.slice(nlIdx + 1).trim();
      if (chunkTitle && chunkContent) {
        chunks.push({ id: `c-${idx + 1}`, title: chunkTitle, content: chunkContent });
      }
    });
  } else {
    // Fallback: bloki oddzielone pustą linią (1. linia = tytuł, reszta = treść z listami)
    const blocks = cleanBody.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
    blocks.forEach((block, idx) => {
      const bLines = block.split("\n");
      if (bLines.length >= 2) {
        const chunkTitle = bLines[0]
          .trim()
          .replace(/^\d+[.)]\s*/, "")
          .replace(/^\*\*(.+?)\*\*$/, "$1")
          .replace(/[:\-–—]+$/, "")
          .trim();
        const chunkContent = bLines.slice(1).join("\n").trim();
        if (chunkTitle && chunkContent) {
          chunks.push({ id: `c-${idx + 1}`, title: chunkTitle, content: chunkContent });
        }
      }
    });
  }

  return {
    id: meta.id || `gh-${normalizeMatchKey(baseName)}`,
    shelf: meta.shelf || "Materiały startowe",
    shelfId: meta.shelfId || "",
    title: meta.title || baseName.replace(/[-_]+/g, " "),
    format: meta.format,
    chunks,
    quizzes: []
  };
}

function parseQuizText(rawText, filePath) {
  const text = String(rawText || "").replace(/\r\n/g, "\n").trim();
  const baseName = getBaseFileName(filePath);
  let title = "";
  let style = "zrozumienie";
  let book = "";
  let shuffle = false;

  const metaLines = [];
  const restLines = [];
  let inQuestions = false;

  for (const line of text.split("\n")) {
    const t = line.trim();
    if (!inQuestions && /^(?:tytuł|tytul|title|styl|style|księga|ksiega|book|shuffle|tasuj)\s*:/i.test(t)) {
      metaLines.push(t);
    } else {
      if (t) inQuestions = true;
      restLines.push(line);
    }
  }

  metaLines.forEach((line) => {
    const idx = line.indexOf(":");
    const key = line.slice(0, idx).trim().toLowerCase();
    const val = line.slice(idx + 1).trim();
    if (key === "tytuł" || key === "tytul" || key === "title") title = val;
    else if (key === "styl" || key === "style") style = val;
    else if (key === "księga" || key === "ksiega" || key === "book") book = val;
    else if (key === "shuffle" || key === "tasuj") shuffle = /^(tak|true|1|yes)$/i.test(val);
  });

  const blocks = restLines.join("\n").trim().split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  const questions = [];

  blocks.forEach((block) => {
    const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
    if (lines.length < 5) return;

    const qLines = [];
    const options = {};
    let correct = "";
    let explanation = "";

    lines.forEach((line) => {
      const optMatch = line.match(/^(\*?)\s*([A-D])[).:]\s+(.+)$/i);
      if (optMatch) {
        const letter = optMatch[2].toUpperCase();
        let optText = optMatch[3].trim();
        if (optMatch[1] === "*" || /\s*\[\s*x\s*\]$/i.test(optText) || /\s*\*$/.test(optText)) {
          correct = letter;
          optText = optText.replace(/\s*\[\s*x\s*\]$/i, "").replace(/\s*\*$/, "").trim();
        }
        options[letter] = optText;
        return;
      }

      const ansMatch = line.match(/^(?:poprawna(?:\s+odpowiedź|\s+odpowiedz)?|odpowiedź|odpowiedz|odp|correct|answer)\s*:\s*([A-D])/i);
      if (ansMatch) {
        correct = ansMatch[1].toUpperCase();
        return;
      }

      const expMatch = line.match(/^(?:wyjaśnienie|wyjasnienie|komentarz|explanation)\s*:\s*(.+)$/i);
      if (expMatch) {
        explanation = expMatch[1].trim();
        return;
      }

      if (!Object.keys(options).length) {
        qLines.push(line.replace(/^\d+[.)]\s*/, ""));
      }
    });

    const question = qLines.join(" ").trim();
    if (question && options.A && options.B && options.C && options.D && correct) {
      questions.push({ question, options, correct, explanation });
    }
  });

  return {
    title: title || `Test: ${baseName.replace(/[-_]+/g, " ")}`,
    style,
    book,
    shuffle,
    questions
  };
}

function normalizeRemoteQuiz(rawQuiz, bookId, bookTitle, qIdx) {
  const letters = ["A", "B", "C", "D"];
  const rawQuestions = Array.isArray(rawQuiz?.questions) ? rawQuiz.questions : [];

  const questions = rawQuestions
    .map((q, i) => {
      if (!q || !q.question || !q.options) return null;

      let optionTexts = [];
      if (Array.isArray(q.options)) {
        optionTexts = q.options.slice(0, 4).map((t) => String(t ?? "").trim());
      } else if (typeof q.options === "object") {
        optionTexts = letters.map((L) => String(q.options[L] ?? q.options[L.toLowerCase()] ?? "").trim());
      }
      if (optionTexts.length !== 4 || optionTexts.some((t) => !t)) return null;

      let correctIndex = -1;
      if (Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex < 4) {
        correctIndex = q.correctIndex;
      } else if (typeof q.correct === "number" && q.correct >= 0 && q.correct < 4) {
        correctIndex = q.correct;
      } else if (typeof q.correct === "string") {
        correctIndex = letters.indexOf(q.correct.trim().toUpperCase());
      }
      if (correctIndex < 0) return null;

      const shouldShuffle = Boolean(rawQuiz.shuffle || q.shuffle);
      const mcqOptions = shouldShuffle && window.Didici?.PdfAI?.shuffleOptionsWithAnswer
        ? window.Didici.PdfAI.shuffleOptionsWithAnswer(optionTexts, correctIndex)
        : optionTexts.map((text, idx) => ({ text, correct: idx === correctIndex }));

      if (!mcqOptions) return null;
      const correctText = mcqOptions.find((o) => o.correct)?.text || optionTexts[correctIndex];

      return {
        id: `ghq-${bookId}-${qIdx}-${i}`,
        question: String(q.question).trim(),
        mcqOptions,
        answer: correctText,
        explanation: String(q.explanation || "").trim()
      };
    })
    .filter(Boolean);

  if (!questions.length) return null;

  return {
    id: rawQuiz.id || `gh-quiz-${bookId}-${qIdx}`,
    title: String(rawQuiz.title || "").trim(),
    sourceType: "book",
    sourceId: bookId,
    sourceTitle: bookTitle,
    createdAt: String(rawQuiz.createdAt || "Gotowy test (GitHub)"),
    isPreloaded: true,
    settings: {
      count: questions.length,
      style: String(rawQuiz.style || "zrozumienie"),
      includeDates: Boolean(rawQuiz.includeDates),
      includeNames: Boolean(rawQuiz.includeNames)
    },
    questions
  };
}

function findMatchingBookForQuiz(rawQuiz, quizFilePath, booksIndex) {
  if (!booksIndex.length) return null;

  // 1. Jawne bookId
  if (rawQuiz?.bookId) {
    const byId = booksIndex.find((b) => b.id === String(rawQuiz.bookId).trim());
    if (byId) return byId;
  }

  // 2. Jawna nazwa księgi w polu "book"
  if (rawQuiz?.book) {
    const targetKey = normalizeMatchKey(rawQuiz.book);
    const byExplicit = booksIndex.find((b) => b._titleKey === targetKey || b._fileKey === targetKey);
    if (byExplicit) return byExplicit;
  }

  // 3. Dokładna zgodność nazwy pliku quizu z nazwą pliku lub tytułem księgi
  const quizKey = normalizeMatchKey(getBaseFileName(quizFilePath));
  if (!quizKey) return null;

  const exact = booksIndex.find((b) => b._fileKey === quizKey || b._titleKey === quizKey);
  if (exact) return exact;

  // 4. Wiele quizów o tej samej nazwie bazowej (np. instrukcja-didici-2.json, instrukcja-didici_egzamin.txt)
  const byLongestKey = booksIndex.slice().sort((a, b) => b._fileKey.length - a._fileKey.length);
  return byLongestKey.find(
    (b) =>
      (b._fileKey && quizKey.startsWith(`${b._fileKey}-`)) ||
      (b._titleKey && quizKey.startsWith(`${b._titleKey}-`))
  ) || null;
}

async function initExternalMaterials() {
  try {
    const bust = `t=${Math.floor(Date.now() / 60000)}`;
    const manifestRes = await fetch(`${MATERIALS_MANIFEST_URL}?${bust}`);
    if (!manifestRes.ok) return;
    const manifest = await manifestRes.json();

    // Obsługa zarówno nowego pola "materials", jak i dotychczasowego "files"
    const materialFiles = [
      ...(Array.isArray(manifest?.materials) ? manifest.materials : []),
      ...(Array.isArray(manifest?.files) ? manifest.files : [])
    ].filter((v, i, arr) => v && arr.indexOf(v) === i);

    const quizFiles = Array.isArray(manifest?.quizzes) ? manifest.quizzes : [];
    if (!materialFiles.length) return;

    // 1. Pobieranie materiałów (JSON, MD, TXT)
    const materialResults = await Promise.allSettled(
      materialFiles.map(async (file) => {
        const cleanPath = String(file).replace(/^\/+/, "");
        const url = cleanPath.includes("/")
          ? `${ASSET_BASE_URL}${cleanPath}?${bust}`
          : `${ASSET_BASE_URL}materials/${cleanPath}?${bust}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}: ${cleanPath}`);
        if (/\.json$/i.test(cleanPath)) {
          return { file: cleanPath, data: await res.json() };
        }
        const rawText = await res.text();
        return { file: cleanPath, data: parseStudyMaterialText(rawText, cleanPath) };
      })
    );

    const shelfMap = new Map();
    const booksIndex = [];
    const loadedQuizzes = [];

    materialResults.forEach((res, idx) => {
      if (res.status !== "fulfilled" || !res.value?.data) {
        console.warn("[Didici] Pominięto materiał z GitHuba:", materialFiles[idx], res.reason);
        return;
      }
      const { file, data } = res.value;
      const rawChunks = Array.isArray(data.chunks) ? data.chunks : [];
      if (!data.title || !rawChunks.length) return;

      const shelfName = String(data.shelf || "Materiały startowe").trim();
      const shelfId = String(data.shelfId || slugifyShelfId(shelfName));
      const bookId = String(data.id || `gh-book-${idx}-${normalizeMatchKey(data.title)}`);
      const bookTitle = String(data.title).trim();

      const chunks = rawChunks
        .filter((c) => c && (c.title || c.content))
        .map((c, ci) => ({
          id: String(c.id || `${bookId}-c${ci + 1}`),
          module: String(c.module || `Moduł ${Math.floor(ci / 5) + 1}`),
          title: String(c.title || `Zagadnienie ${ci + 1}`).trim(),
          content: String(c.content || "").trim(),
          mastered: false
        }));

      if (!chunks.length) return;

      if (!shelfMap.has(shelfId)) {
        shelfMap.set(shelfId, { id: shelfId, name: shelfName, isPreloaded: true, books: [] });
      }

      const bookObj = {
        id: bookId,
        title: bookTitle,
        format: String(data.format || "JSON").toUpperCase(),
        isPreloaded: true,
        lastCleaningReport: null,
        chunks
      };

      shelfMap.get(shelfId).books.push(bookObj);
      booksIndex.push({
        id: bookId,
        title: bookTitle,
        _fileKey: normalizeMatchKey(getBaseFileName(file)),
        _titleKey: normalizeMatchKey(bookTitle)
      });

      // Quizy osadzone bezpośrednio w pliku JSON księgi
      const embeddedQuizzes = Array.isArray(data.quizzes) ? data.quizzes : [];
      embeddedQuizzes.forEach((rq, qi) => {
        const normalized = normalizeRemoteQuiz(rq, bookId, bookTitle, `emb-${qi}`);
        if (normalized) loadedQuizzes.push(normalized);
      });
    });

    const shelves = Array.from(shelfMap.values());
    if (!shelves.length) return;

    // 2. Pobieranie i podpinanie osobnych plików quizów z folderu quizzes/
    if (quizFiles.length) {
      const quizResults = await Promise.allSettled(
        quizFiles.map(async (file) => {
          const cleanPath = String(file).replace(/^\/+/, "");
          const url = cleanPath.includes("/")
            ? `${ASSET_BASE_URL}${cleanPath}?${bust}`
            : `${ASSET_BASE_URL}quizzes/${cleanPath}?${bust}`;
          const res = await fetch(url);
          if (!res.ok) throw new Error(`HTTP ${res.status}: ${cleanPath}`);
          if (/\.json$/i.test(cleanPath)) {
            return { file: cleanPath, parsed: await res.json() };
          }
          const rawText = await res.text();
          return { file: cleanPath, parsed: parseQuizText(rawText, cleanPath) };
        })
      );

      quizResults.forEach((res, idx) => {
        if (res.status !== "fulfilled" || !res.value?.parsed) {
          console.warn("[Didici] Pominięto quiz z GitHuba:", quizFiles[idx], res.reason);
          return;
        }
        const { file, parsed } = res.value;
        const quizList = Array.isArray(parsed)
          ? parsed
          : (Array.isArray(parsed.quizzes) ? parsed.quizzes : [parsed]);

        quizList.forEach((rawQuiz, qi) => {
          const targetBook = findMatchingBookForQuiz(rawQuiz, file, booksIndex);
          if (!targetBook) {
            console.warn("[Didici] Nie znaleziono księgi pasującej do quizu:", file);
            return;
          }
          const normalized = normalizeRemoteQuiz(rawQuiz, targetBook.id, targetBook.title, `ext-${idx}-${qi}`);
          if (normalized) loadedQuizzes.push(normalized);
        });
      });
    }

    remoteLibraryShelves = shelves;
    remotePreloadedQuizzes = loadedQuizzes;

    ensureActiveBookValid();
    updateHeaderCountersAndTabs();
    if (state.activeTab === "pracownia" && state.session.view === "start") {
      renderStartDeckSelect();
    }
    if (state.activeTab === "biblioteka") {
      renderLibraryShelves();
    }
    if (state.activeTab === "notatki") {
      renderNotesView();
    }
  } catch (err) {
    console.warn("[Didici] Nie udało się pobrać materiałów z GitHuba — użyto zestawu lokalnego:", err);
  }
}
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
  shelfImg: null,
  sprites: { plant: [], gem: [], butterfly: [], shroom: [] }
};

const workshopEffects = {
  smokeAlpha: 0,
  flameTier: 0 // 0: bursztynowy, 1: błękitny (5+), 2: fioletowo-złoty (10+)
};
const workshopSpritePreloads = Object.create(null);
let workshopBrewTimerId = null;
let catMorphTimerId = null;
let lastWorkshopSceneView = null;

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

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
      catSparkCounter: 0,
      catSparkTarget: randomInt(2, 4),
      catSummoned: true,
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
  const frame = document.getElementById("workshopCanvasFrame");
  frame?.classList.toggle("is-flame-cool", workshopEffects.flameTier === 1);
  frame?.classList.toggle("is-flame-mystic", workshopEffects.flameTier === 2);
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
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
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
    filter.type = "bandpass";
    filter.frequency.value = 360;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.23);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  },
  woodThud() { this.playTone(155, 0.16, "triangle", 0.14, 58); },
  feather() { this.playTone(784, 0.14, "sine", 0.05, 1046); },
  catSpark() {
    this.playTone(784, 0.34, "triangle", 0.045, 1046);
    this.playTone(1174, 0.28, "sine", 0.018, 1318, 0.045);
  },
  rewardChord() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.playTone(f, 0.65, "triangle", 0.06, f * 1.005, i * 0.085)); },
  stopAmbient() {
    try { this.ambientSource?.stop(); } catch (_) {}
    this.ambientSource = null;
    this.ambientGain = null;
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
    src.buffer = buf;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = mode === "rain" ? "bandpass" : "lowpass";
    filter.frequency.value = mode === "rain" ? 1150 : 260;
    const gain = ctx.createGain();
    gain.gain.value = Math.max(0.01, state.ambientVolume) * 0.18;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
    this.ambientSource = src;
    this.ambientGain = gain;
  },
  updateAmbientVolume() {
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setTargetAtTime(Math.max(0.001, state.ambientVolume) * 0.18, this.ctx.currentTime, 0.08);
    }
  }
};

function playSound(name) {
  if (name === "puff") AudioEngine.puff();
  else if (name === "chord") AudioEngine.rewardChord();
  else if (name === "drop") AudioEngine.drop();
  else if (name === "woodThud") AudioEngine.woodThud();
  else if (name === "feather") AudioEngine.feather();
  else AudioEngine.plink();
}

/* ===================================================================
3. POMOCNIKI DANYCH, BEZPIECZNE FORMATOWANIE, TOASTY, DIALOGI I FX
   =================================================================== */
function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatInlineRichText(escapedLine) {
  return escapedLine
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[\s(])\*([^*\s][^*]*?)\*(?=[\s).,!?:;]|$)/g, "$1<em>$2</em>");
}

function formatRichContent(rawText) {
  const safe = escapeHtml(String(rawText || "").replace(/\r\n/g, "\n").trim());
  if (!safe) return "";

  // Rozbij inline punktory "•" na osobne wiersze, zachowując wcięcia istniejących linii
  const normalized = safe.replace(/([^\n])\s+•\s+/g, "$1\n• ");
  const rawLines = normalized.split("\n");

  const htmlParts = [];
  let listType = null; // "ul" | "ol"
  let listItems = [];  // { html, subItems: [{ type, html }] }

  const flushList = () => {
    if (!listItems.length) return;
    const tag = listType === "ol" ? "ol" : "ul";
    const cls = listType === "ol" ? "alch-rich-olist" : "alch-rich-list";
    const inner = listItems.map((item) => {
      if (!item.subItems.length) return `<li>${item.html}</li>`;
      const subTag = item.subItems[0].type === "ol" ? "ol" : "ul";
      const subCls = subTag === "ol" ? "alch-rich-subolist" : "alch-rich-sublist";
      const subHtml = item.subItems.map((s) => `<li>${s.html}</li>`).join("");
      return `<li>${item.html}<${subTag} class="${subCls}">${subHtml}</${subTag}></li>`;
    }).join("");
    htmlParts.push(`<${tag} class="${cls}">${inner}</${tag}>`);
    listItems = [];
    listType = null;
  };

  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      flushList();
      continue;
    }

    // Podpunkt (wcięty min. 2 spacjami lub tabulatorem)
    const subBullet = rawLine.match(/^(?: {2,}|\t+)(?:•|-|\*|–)\s+(.+)$/);
    const subOrdered = rawLine.match(/^(?: {2,}|\t+)(\d+)[.)]\s+(.+)$/);
    if ((subBullet || subOrdered) && listItems.length > 0) {
      const subText = (subBullet ? subBullet[1] : subOrdered[2]).trim();
      if (subText) {
        listItems[listItems.length - 1].subItems.push({
          type: subOrdered ? "ol" : "ul",
          html: formatInlineRichText(subText)
        });
      }
      continue;
    }

    // Punkt listy wypunktowanej
    const bulletMatch = trimmed.match(/^(?:•|-|\*|–)\s+(.+)$/);
    if (bulletMatch) {
      if (listType && listType !== "ul") flushList();
      listType = "ul";
      listItems.push({ html: formatInlineRichText(bulletMatch[1].trim()), subItems: [] });
      continue;
    }

    // Punkt listy numerowanej
    const orderedMatch = trimmed.match(/^(\d+)[.)]\s+(.+)$/);
    if (orderedMatch) {
      if (listType && listType !== "ol") flushList();
      listType = "ol";
      listItems.push({ html: formatInlineRichText(orderedMatch[2].trim()), subItems: [] });
      continue;
    }

    // Podnagłówek wewnątrz karty (### ...)
    const subheadMatch = trimmed.match(/^#{3,4}\s+(.+)$/);
    if (subheadMatch) {
      flushList();
      htmlParts.push(`<p class="alch-rich-subhead">${formatInlineRichText(subheadMatch[1].trim())}</p>`);
      continue;
    }

    // Zwykły akapit
    flushList();
    htmlParts.push(`<p>${formatInlineRichText(trimmed)}</p>`);
  }

  flushList();
  return `<div class="alch-rich-body">${htmlParts.join("")}</div>`;
}

function getAllShelves() {
  const baseShelves = remoteLibraryShelves.length ? remoteLibraryShelves : PRELOADED_LIBRARY;
  const merged = baseShelves.map((sh) => ({
    ...sh,
    isPreloaded: true,
    books: (sh.books || []).map((b) => {
      const ov = state.preloadedOverrides[b.id] || {};
      const chunks = normalizeBookChunks({ ...b, ...ov });
      return {
        ...b,
        isPreloaded: true,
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

function getSpecimensForShelf(shelfId) {
  return SPECIMEN_CATALOG.filter((s) => s.category === shelfId);
}

function findBookById(bookId) {
  if (!bookId) return null;
  for (const sh of getAllShelves()) {
    const book = sh.books.find((b) => b.id === bookId);
    if (book) return { book, shelf: sh };
  }
  return null;
}

function ensureActiveBookValid() {
  if (findBookById(state.activeBookId)) return;
  for (const sh of getAllShelves()) {
    if (sh.books.length) {
      state.activeBookId = sh.books[0].id;
      return;
    }
  }
  state.activeBookId = null;
}

function getQuizzesForSource(sourceType, sourceId) {
  const remote = remotePreloadedQuizzes.filter(
    (q) => q.sourceType === sourceType && q.sourceId === sourceId
  );
  const local = (state.savedQuizzes || []).filter(
    (q) => q.sourceType === sourceType && q.sourceId === sourceId
  );
  return [...remote, ...local];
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
  setTimeout(() => {
    el.style.opacity = "0";
    setTimeout(() => el.remove(), 260);
  }, 3600);
}

// Eksport toastu dla skryptu diagnostycznego w index.html (Faza 2)
window.showDidiciToast = showToast;

const ALCHEMIST_LOADING_STATUSES = [
  "Chowaniec miesza w kociołku — warzymy Twoją miksturę wiedzy…",
  "Destylujemy najważniejsze pojęcia z notatek…",
  "Odsiewamy wykładowy szum i krystalizujemy pytania…",
  "Esencja materiału dojrzewa nad alchemicznym płomieniem…"
];

const ALCHEMIST_LOADING_TIPS = [
  "Najwięcej zapominamy w pierwszych godzinach po nauce — krótka powtórka tego samego dnia działa jak tarcza dla pamięci.",
  "Aktywne przypominanie (fiszki i quizy) utrwala wiedzę znacznie skuteczniej niż wielokrotne bierne czytanie tekstu.",
  "Błąd w quizie to nie porażka — natychmiastowa informacja zwrotna tworzy silniejszy ślad pamięciowy niż łatwe trafienie.",
  "Mózg lepiej zapamiętuje 15 minut codziennej nauki niż jeden wielogodzinny maraton przed egzaminem.",
  "Sen to część nauki: to właśnie w nocy mózg przenosi świeże informacje do pamięci długotrwałej.",
  "Jeśli potrafisz wyjaśnić pojęcie jednym prostym zdaniem, naprawdę je rozumiesz (technika Feynmana).",
  "Przeplatanie różnych zagadnień zamiast powtarzania w kółko jednego tematu uczy mózg szybszego dopasowywania wiedzy.",
  "Krótka przerwa bez ekranu po sesji pomaga mózgowi uporządkować świeżo przyswojone informacje.",
  "Zapisywanie trudnych fragmentów Złotym Piórem zmusza umysł do głębszego przetwarzania treści.",
  "Podział materiału na krótkie karty zmniejsza obciążenie poznawcze i chroni przed szybkim zmęczeniem."
];

const AlchemistLoader = (() => {
  let activeOperations = 0;
  let statusTimerId = null;
  let tipTimerId = null;
  let tipFadeTimerId = null;
  let hideTimerId = null;
  let statusIndex = 0;
  let previousTipIndex = -1;
  let tipBag = [];

  function getElements() {
    return {
      overlay: document.getElementById("alchemistLoadingOverlay"),
      status: document.getElementById("alchemistLoaderStatus"),
      tip: document.getElementById("alchemistLoaderTip")
    };
  }

  function renderStatus(text) {
    const { status } = getElements();
    if (status) status.textContent = text;
  }

  function setStatus(text) {
    if (statusTimerId) {
      clearInterval(statusTimerId);
      statusTimerId = null;
    }
    if (typeof text === "string" && text.trim()) renderStatus(text.trim());
  }

  function nextTip() {
    if (!tipBag.length) {
      tipBag = ALCHEMIST_LOADING_TIPS
        .map((_, index) => index)
        .filter((index) => index !== previousTipIndex);
      for (let index = tipBag.length - 1; index > 0; index--) {
        const swapIndex = Math.floor(Math.random() * (index + 1));
        [tipBag[index], tipBag[swapIndex]] = [tipBag[swapIndex], tipBag[index]];
      }
    }
    previousTipIndex = tipBag.pop();
    return ALCHEMIST_LOADING_TIPS[previousTipIndex];
  }

  function rotateTip(fade = true) {
    const { tip } = getElements();
    if (!tip) return;
    const text = nextTip();
    if (!fade || !tip.textContent) {
      tip.textContent = text;
      return;
    }
    tip.classList.add("is-fading");
    clearTimeout(tipFadeTimerId);
    tipFadeTimerId = window.setTimeout(() => {
      tip.textContent = text;
      requestAnimationFrame(() => tip.classList.remove("is-fading"));
    }, 220);
  }

  function stopTimers() {
    clearInterval(statusTimerId);
    clearInterval(tipTimerId);
    clearTimeout(tipFadeTimerId);
    statusTimerId = null;
    tipTimerId = null;
    tipFadeTimerId = null;
  }

  async function show(initialStatusText) {
    const { overlay } = getElements();
    const firstOperation = activeOperations === 0;
    activeOperations += 1;
    if (hideTimerId) {
      clearTimeout(hideTimerId);
      hideTimerId = null;
    }

    if (overlay) {
      overlay.classList.remove("hidden", "is-hiding");
      if (firstOperation) overlay.classList.remove("is-visible");
      overlay.setAttribute("aria-hidden", "false");
      overlay.setAttribute("aria-busy", "true");
    }

    if (firstOperation) {
      stopTimers();
      rotateTip(false);
      tipTimerId = window.setInterval(() => rotateTip(true), 5500);
      if (typeof initialStatusText === "string" && initialStatusText.trim()) {
        renderStatus(initialStatusText.trim());
      } else {
        statusIndex = 0;
        renderStatus(ALCHEMIST_LOADING_STATUSES[statusIndex]);
        statusTimerId = window.setInterval(() => {
          statusIndex = (statusIndex + 1) % ALCHEMIST_LOADING_STATUSES.length;
          renderStatus(ALCHEMIST_LOADING_STATUSES[statusIndex]);
        }, 4000);
      }
    } else if (typeof initialStatusText === "string" && initialStatusText.trim()) {
      setStatus(initialStatusText);
    }

    await new Promise((resolve) => requestAnimationFrame(resolve));
    if (firstOperation && overlay) overlay.classList.add("is-visible");
    await new Promise((resolve) => requestAnimationFrame(resolve));
  }

  function hide() {
    if (activeOperations === 0) return;
    activeOperations -= 1;
    if (activeOperations > 0) return;

    stopTimers();
    const { overlay } = getElements();
    if (!overlay) return;
    overlay.setAttribute("aria-busy", "false");
    overlay.setAttribute("aria-hidden", "true");
    overlay.classList.remove("is-visible");
    overlay.classList.add("is-hiding");
    hideTimerId = window.setTimeout(() => {
      if (activeOperations === 0) {
        overlay.classList.add("hidden");
        overlay.classList.remove("is-hiding");
      }
      hideTimerId = null;
    }, 300);
  }

  return Object.freeze({ show, setStatus, hide });
})();

window.AlchemistLoader = AlchemistLoader;

function initAlchemistLoaderImage() {
  const image = document.getElementById("alchemistLoaderCatGif");
  if (!image) return;
  image.onerror = () => {
    if (image.dataset.fallbackApplied !== "true") {
      image.dataset.fallbackApplied = "true";
      image.hidden = false;
      image.src = getAssetUrl("catAndCauldron");
    } else {
      image.hidden = true;
    }
  };
  image.src = getAssetUrl("catCauldronBrew");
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
    if (showInput) {
      inp.value = defaultValue;
      setTimeout(() => { inp.focus(); inp.select(); }, 30);
    }
    const okBtn = document.getElementById("dialogConfirmBtn");
    okBtn.textContent = confirmLabel;
    okBtn.className = danger ? "alch-btn alch-btn-danger text-xs sm:text-sm" : "alch-btn alch-btn-gold text-xs sm:text-sm";
    document.getElementById("dialogModal").classList.remove("hidden");
  });
}

function closeDialogModal(result) {
  document.getElementById("dialogModal").classList.add("hidden");
  const r = activeDialogResolver;
  activeDialogResolver = null;
  if (r) r(result);
}

/* Lot iskier po łuku do środka #workshopCanvas (Faza 2) */
function launchSparksToWorkshop(sourceEl, count = 4) {
  const layer = document.getElementById("sparkLayer");
  const canvas = document.getElementById("workshopCanvas");
  if (!layer || !canvas) return;

  const targetRect = canvas.getBoundingClientRect();
  if (targetRect.width < 10) return;

  const srcRect = sourceEl
    ? sourceEl.getBoundingClientRect()
    : { left: window.innerWidth / 2, top: window.innerHeight * 0.7, width: 0, height: 0 };

  const startX = srcRect.left + srcRect.width / 2;
  const startY = srcRect.top + srcRect.height / 2;
  const endX = targetRect.left + targetRect.width / 2;
  const endY = targetRect.top + targetRect.height * 0.58;

  for (let i = 0; i < count; i++) {
    const spark = document.createElement("span");
    spark.className = "spark-pixel";
    layer.appendChild(spark);

    const cpX = (startX + endX) / 2 + (Math.random() - 0.5) * 140;
    const cpY = Math.min(startY, endY) - 60 - Math.random() * 60;
    const duration = 480 + i * 55;
    const startTime = performance.now() + i * 35;

    function step(now) {
      const t = (now - startTime) / duration;
      if (t < 0) {
        requestAnimationFrame(step);
        return;
      }
      if (t >= 1) {
        spark.remove();
        return;
      }
      const u = 1 - t;
      const x = u * u * startX + 2 * u * t * cpX + t * t * endX;
      const y = u * u * startY + 2 * u * t * cpY + t * t * endY;
      spark.style.transform = `translate(${x}px, ${y}px) scale(${1 - t * 0.35})`;
      spark.style.opacity = String(1 - t * 0.25);
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
}

function getFillingVialIndex(completed, total) {
  const progress = total > 0 ? Math.max(0, Math.min(1, completed / total)) : 0;
  return Math.max(0, Math.min(3, Math.ceil(progress * 4) - 1));
}

function getQuizCompletedCount(session) {
  return session.quizRuneStates.filter((status) => status === "correct").length;
}

function updateAlchemyVials(completed, total, mode) {
  const dock = document.getElementById("alchemyVialsDock");
  if (!dock) return;

  const startMode = mode === "start";
  const safeTotal = startMode ? 0 : Math.max(0, Number(total) || 0);
  const safeCompleted = startMode ? 0 : Math.max(0, Math.min(safeTotal, Number(completed) || 0));
  const progress = safeTotal > 0 ? safeCompleted / safeTotal : 0;
  const description = startMode
    ? "Naczynia destylacyjne gotowe na esencję"
    : `Postęp destylacji: ${safeCompleted} z ${safeTotal}`;

  dock.title = description;
  dock.setAttribute("aria-label", description);
  dock.classList.toggle("is-start", startMode);
  const caption = dock.querySelector(".alchemy-vials-caption");
  if (caption) {
    caption.textContent = startMode
      ? "Naczynia destylacyjne gotowe na esencję"
      : "Esencja transmutacji wypełnia naczynia";
  }

  dock.querySelectorAll(".alchemy-vial").forEach((vial, index) => {
    const fill = Math.max(0, Math.min(1, progress * 4 - index)) * 100;
    vial.dataset.fillTarget = `${fill}%`;
    if (vial.dataset.sparkPending !== "true") {
      const liquid = vial.querySelector(".vial-liquid");
      if (liquid) liquid.style.height = `${fill}%`;
    }
    vial.classList.toggle("is-full", fill >= 99.9);
    vial.classList.toggle("is-active", !startMode && progress < 1 && index === Math.min(3, Math.floor(progress * 4)));
  });
}

function launchSparkToVial(sourceElement, vialIndex) {
  const dock = document.getElementById("alchemyVialsDock");
  const vials = dock ? Array.from(dock.querySelectorAll(".alchemy-vial")) : [];
  const targetVial = vials[Math.max(0, Math.min(vials.length - 1, vialIndex))];
  if (!sourceElement || !targetVial) return;

  const sourceRect = sourceElement.getBoundingClientRect();
  const targetRect = targetVial.getBoundingClientRect();
  if (sourceRect.width < 1 || targetRect.width < 1) return;

  const startX = sourceRect.left + sourceRect.width / 2;
  const startY = sourceRect.top + sourceRect.height / 2;
  const endX = targetRect.left + targetRect.width / 2;
  const endY = targetRect.top + targetRect.height / 2;
  const controlX = (startX + endX) / 2 - 48;
  const controlY = Math.min(startY, endY) - 78;
  const layer = document.getElementById("sparkLayer");
  if (!layer) return;

  targetVial.dataset.sparkPending = "true";
  for (let index = 0; index < 5; index++) {
    const spark = document.createElement("span");
    const isMainSpark = index === 0;
    spark.className = `alchemy-flight-spark${isMainSpark ? "" : " is-trail"}`;
    spark.style.setProperty("--spark-size", isMainSpark ? "10px" : `${4 + (index % 2)}px`);
    layer.appendChild(spark);

    const offsetX = isMainSpark ? 0 : (index % 2 ? -1 : 1) * (5 + index * 2);
    const offsetY = isMainSpark ? 0 : 4 + index * 3;
    const duration = 590 + (index % 3) * 25;
    const animation = spark.animate([
      { transform: `translate3d(${startX + offsetX}px, ${startY + offsetY}px, 0) scale(0.55)`, opacity: 0 },
      { transform: `translate3d(${controlX + offsetX}px, ${controlY + offsetY}px, 0) scale(1)`, opacity: 1, offset: 0.48 },
      { transform: `translate3d(${endX}px, ${endY}px, 0) scale(0.25)`, opacity: 0.1 }
    ], {
      duration,
      delay: index * 24,
      easing: "cubic-bezier(0.24, 0.72, 0.3, 1)",
      fill: "forwards"
    });

    animation.onfinish = () => {
      spark.remove();
      if (!isMainSpark) return;
      const liquid = targetVial.querySelector(".vial-liquid");
      targetVial.dataset.sparkPending = "false";
      if (liquid) liquid.style.height = targetVial.dataset.fillTarget || "0%";
      targetVial.classList.remove("vial-pulse", "vial-splash");
      void targetVial.offsetWidth;
      targetVial.classList.add("vial-pulse", "vial-splash");
      window.setTimeout(() => targetVial.classList.remove("vial-pulse", "vial-splash"), 720);
    };
  }
}

function rippleWrongAnswerOverVial() {
  const dock = document.getElementById("alchemyVialsDock");
  const vials = dock ? Array.from(dock.querySelectorAll(".alchemy-vial")) : [];
  if (!vials.length) return;

  const progress = state.session.view === "phase1"
    ? state.session.readCompleted.length / Math.max(1, state.session.chunks.length)
    : getQuizCompletedCount(state.session) / Math.max(1, state.session.quizTotalCount);
  const index = Math.min(3, Math.floor(Math.max(0, Math.min(1, progress)) * 4));
  const activeVial = vials[index];
  activeVial.classList.remove("vial-mist");
  void activeVial.offsetWidth;
  activeVial.classList.add("vial-mist");
  window.setTimeout(() => activeVial.classList.remove("vial-mist"), 600);
}

function triggerWrongSmokePuff() {
  workshopEffects.smokeAlpha = 0.9;
  playSound("puff");
}

function launchPuffCloud(targetEl) {
  const rect = targetEl ? targetEl.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0 };
  const layer = document.getElementById("sparkLayer");
  if (!layer) return;
  const tag = document.createElement("div");
  tag.className = "fx-particle font-display text-lg text-[#d8b4fe] drop-shadow";
  tag.textContent = "puf!";
  tag.style.left = `${rect.left + rect.width / 2}px`;
  tag.style.top = `${rect.top}px`;
  layer.appendChild(tag);
  tag.animate(
    [
      { transform: "translate(-50%, 0) scale(0.95)", opacity: 1 },
      { transform: "translate(-50%, -42px) scale(1.12)", opacity: 0 }
    ],
    { duration: 720, fill: "forwards" }
  ).onfinish = () => tag.remove();
}

async function safeCopyToClipboard(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (_) {}
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.left = "-9999px";
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch (_) {
    ok = false;
  }
  ta.remove();
  return ok;
}

/* ===================================================================
4. SPRITY, PALETA MINERAŁÓW, USUWANIE RÓŻOWEGO TŁA I CANVAS 16:9
   =================================================================== */
function drawProceduralSpecimen(ctx, sp, size, frame) {
  const p = size / 16;
  const bob = frame % 2 === 1 ? -0.5 : 0;
  const px = (x, y, w, h, col) => {
    ctx.fillStyle = col;
    ctx.fillRect(Math.round(x * p), Math.round(y * p), Math.max(1, Math.round(w * p)), Math.max(1, Math.round(h * p)));
  };

  if (sp.category === "plant") {
    px(5, 11, 6, 4, "#9e5435");
    px(7.4, 7 + bob, 1.2, 3.2, "#3f7a47");
    px(5.2, 3.2 + bob, 5.6, 4.2, sp.color);
    px(6.8, 4.4 + bob, 2.4, 1.8, sp.accent);
  } else if (sp.category === "gem") {
    // Rozjaśniony kryształ o wyraźnym fioletowym konturze (Faza 1)
    const baseCol = sp.id === "gem_0" ? MINERAL_PALETTE.base : sp.color;
    const midCol = sp.id === "gem_0" ? MINERAL_PALETTE.mid : sp.color;
    const lightCol = sp.id === "gem_0" ? MINERAL_PALETTE.light : sp.accent;
    px(3.5, 12.2, 9, 2.2, "#64566e");
    px(4.5, 11.4, 7, 1.2, "#877694");
    // Kontur kryształu
    px(4.5, 4.2 + bob, 7, 7.6, MINERAL_PALETTE.outline);
    px(6, 2.4 + bob, 4, 2.4, MINERAL_PALETTE.outline);
    // Wnętrze i fasetki
    px(5.3, 4.8 + bob, 5.4, 6.4, baseCol);
    px(6.5, 3.2 + bob, 3, 2, midCol);
    px(5.8, 4.6 + bob, 2.2, 5.2, lightCol);
    px(6.2, 3.6 + bob, 1.4, 2, MINERAL_PALETTE.highlight);
    // Chłodny boczny kryształ kwarcu
    px(2.4, 7.6 + bob, 2.6, 4.4, MINERAL_PALETTE.outline);
    px(3, 8.2 + bob, 1.5, 3.2, MINERAL_PALETTE.accent);
  } else if (sp.category === "butterfly") {
    const wy = frame % 2 === 0 ? 0 : 0.9;
    px(7.5, 4.5 + bob, 1, 7.2, "#2f2119");
    px(2.2, 3.5 + wy + bob, 5.2, 4.8, sp.color);
    px(8.6, 3.5 + wy + bob, 5.2, 4.8, sp.color);
    px(3.4, 4.7 + wy + bob, 2, 2, sp.accent);
    px(10.6, 4.7 + wy + bob, 2, 2, sp.accent);
  } else {
    px(6.3, 8.2, 3.4, 6.2, "#e8d8b7");
    px(3, 5 + bob, 10, 3.8, sp.color);
    px(7.6, 4.2 + bob, 1.6, 1.3, sp.accent);
  }
}

function drawSpecimenSprite(canvas, sp, frame = 0, locked = false, isRare = false) {
  if (!canvas || !sp) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.imageSmoothingEnabled = false;
  ctx.save();
  if (locked) {
    ctx.globalAlpha = 0.22;
    try { ctx.filter = "brightness(0.18) saturate(0)"; } catch (_) {}
  }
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
  if (!locked && isRare) {
    ctx.strokeStyle = "#ffe494";
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, w - 4, h - 4);
  }
}

function getNextSpecimenForShelf(shelfId) {
  const cat = getSpecimensForShelf(shelfId);
  if (!cat.length) return SPECIMEN_CATALOG[0];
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
  const nextW = Math.round(rect.width * dpr);
  const nextH = Math.round(rect.height * dpr);
  if (canvas.width !== nextW || canvas.height !== nextH) {
    canvas.width = nextW;
    canvas.height = nextH;
  }
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Gwiazdki wyłącznie w szybie okna
  const winX = w * 0.625;
  const winY = h * 0.11;
  const winW = w * 0.25;
  const winH = h * 0.44;
  ctx.save();
  ctx.beginPath();
  ctx.rect(winX, winY, winW, winH);
  ctx.clip();
  for (let i = 0; i < Math.min(workshopStarsSeed.length, state.stars); i++) {
    const s = workshopStarsSeed[i];
    ctx.fillStyle = `rgba(255,232,155,${0.55 + 0.45 * Math.sin(t * 0.004 + s.phase)})`;
    ctx.beginPath();
    ctx.arc(winX + s.rx * winW, winY + s.ry * winH, s.size * (w / 520), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Delikatne fioletowe „puf” dymu po błędnej odpowiedzi w quizie
  if (workshopEffects.smokeAlpha > 0.01) {
    ctx.save();
    const cx = w * 0.5;
    const cy = h * 0.54 - (1 - workshopEffects.smokeAlpha) * (h * 0.14);
    const r = Math.min(w, h) * 0.24;
    const smoke = ctx.createRadialGradient(cx, cy, 6, cx, cy, r);
    smoke.addColorStop(0, `rgba(196, 154, 245, ${workshopEffects.smokeAlpha * 0.48})`);
    smoke.addColorStop(1, "transparent");
    ctx.fillStyle = smoke;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    workshopEffects.smokeAlpha = Math.max(0, workshopEffects.smokeAlpha - 0.032);
  }
}

function startWorkshopLoop() {
  if (workshopRafId) return;
  const tick = (now) => {
    if (state.activeTab === "pracownia") drawWorkshopCanvas(now);
    workshopRafId = requestAnimationFrame(tick);
  };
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

/**
 * Usuwa jednolite tło (np. różowe/magenta z plików JPEG) ze sprite'ów,
 * zachowując fioletowe i purpurowe elementy (np. kryształy w gem.jpeg).
 */
function removeSpriteBackground(canvas) {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const w = canvas.width;
  const h = canvas.height;
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  // Próbkuj kolor tła z 4 narożników kafelka
  const corners = [
    0,
    (w - 1) * 4,
    (h - 1) * w * 4,
    ((h - 1) * w + (w - 1)) * 4
  ];
  let bgR = 0, bgG = 0, bgB = 0;
  corners.forEach((idx) => {
    bgR += data[idx];
    bgG += data[idx + 1];
    bgB += data[idx + 2];
  });
  bgR /= 4;
  bgG /= 4;
  bgB /= 4;

  // Sprawdź, czy tło kafelka jest faktycznie jaskrawo-różowe (magenta)
  const isMagentaBg = bgR > 180 && bgB > 170 && bgG < 110;

  // Ścisłe dopasowanie koloru tła (pochłania artefakty JPEG, ale zatrzymuje się na fiolecie kryształu)
  const isBgColor = (r, g, b) => {
    const dist = Math.abs(r - bgR) + Math.abs(g - bgG) + Math.abs(b - bgB);
    if (dist < 78) return true;
    if (isMagentaBg && r > 215 && b > 195 && g < 75) return true;
    return false;
  };

  // 1. Flood-fill od krawędzi kafelka
  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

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
    enqueue(x + 1, y);
    enqueue(x - 1, y);
    enqueue(x, y + 1);
    enqueue(x, y - 1);
  }

  // 2. Usunięcie ewentualnych zamkniętych oczek czystej magenty w środku obiektu
  if (isMagentaBg) {
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] === 0) continue;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      if (r > 225 && b > 205 && g < 60) {
        data[i + 3] = 0;
      }
    }
  }

  // 3. Jednoprzebiegowe czyszczenie 1px obwódki JPEG (na kopii maski alfa — bez efektu domina!)
  const alphaSnapshot = new Uint8Array(w * h);
  for (let p = 0; p < w * h; p++) {
    alphaSnapshot[p] = data[p * 4 + 3];
  }

  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const p = y * w + x;
      if (alphaSnapshot[p] === 0) continue;

      const nearTransparent =
        alphaSnapshot[p - 1] === 0 ||
        alphaSnapshot[p + 1] === 0 ||
        alphaSnapshot[p - w] === 0 ||
        alphaSnapshot[p + w] === 0;

      if (nearTransparent) {
        const i = p * 4;
        const r = data[i], g = data[i + 1], b = data[i + 2];
        const dist = Math.abs(r - bgR) + Math.abs(g - bgG) + Math.abs(b - bgB);
        // Usuń wyłącznie piksel obwódki bardzo zbliżony do koloru tła (nie dotykaj ciemnego fioletu kryształu)
        if (dist < 115 && (!isMagentaBg || (r > 185 && b > 165 && g < 115))) {
          data[i + 3] = 0;
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

function preloadWorkshopImages() {
  const files = [
    ASSET_CONFIG.background,
    ...Object.values(CAT_POSES),
    ASSET_CONFIG.cauldron,
    ASSET_CONFIG.catAndCauldron,
    ASSET_CONFIG.catCauldronBrew
  ];

  [...new Set(files)].forEach((file) => {
    const image = new Image();
    image.onerror = () => {};
    image.src = getAssetUrl(file);
    workshopSpritePreloads[file] = image;
  });
}

function setCatPose(nextPose, withTransition = true) {
  const cat = document.getElementById("workshopCatSprite");
  if (!cat) return;
  const poseName = CAT_POSES[nextPose] ? nextPose : "sleep";
  if (cat.dataset.pose === poseName && !withTransition) return;
  const anchor = cat.closest(".workshop-cat-anchor");
  if (anchor) anchor.style.setProperty("--cat-offset-x", `${withTransition ? randomInt(-12, 12) : 0}px`);
  clearTimeout(catMorphTimerId);
  cat.classList.remove("cat-morphing");
  if (withTransition) {
    void cat.offsetWidth;
    cat.classList.add("cat-morphing");
    catMorphTimerId = window.setTimeout(() => cat.classList.remove("cat-morphing"), 240);
  }
  cat.dataset.pose = poseName;
  cat.hidden = false;
  cat.src = getAssetUrl(CAT_POSES[poseName]);
}

function getRestingCatPose() {
  return state.session.view === "phase1" ? "sit" : state.session.view === "start" ? "sleep" : "stand";
}

function deactivateWorkshopBrewing() {
  const frame = document.getElementById("workshopCanvasFrame");
  if (!frame) return;
  const wasBrewing = frame.classList.contains("is-brewing");
  clearTimeout(workshopBrewTimerId);
  frame.classList.remove("is-brewing", "cat-brew-flash", "is-unbrewing");
  setCatPose(getRestingCatPose(), false);
  if (wasBrewing) {
    frame.classList.add("is-unbrewing");
    workshopBrewTimerId = window.setTimeout(() => {
      frame.classList.remove("is-unbrewing");
      workshopBrewTimerId = null;
    }, 280);
  } else {
    workshopBrewTimerId = null;
  }
}

function activateWorkshopBrewing(duration = 4500) {
  const frame = document.getElementById("workshopCanvasFrame");
  if (!frame) return;
  clearTimeout(workshopBrewTimerId);
  frame.classList.remove("is-unbrewing");
  frame.classList.add("is-brewing");
  frame.classList.remove("cat-brew-flash");
  void frame.offsetWidth;
  frame.classList.add("cat-brew-flash");
  window.setTimeout(() => frame.classList.remove("cat-brew-flash"), 540);
  workshopBrewTimerId = window.setTimeout(() => {
    deactivateWorkshopBrewing();
  }, duration);
}

function pickNextCatPose(currentStreak) {
  const currentPose = document.getElementById("workshopCatSprite")?.dataset.pose || "sleep";
  const activePoses = ["sit", "stand", "stretch", "lick"];
  if (currentStreak >= 3) {
    const activeChoices = activePoses.filter((pose) => pose !== currentPose);
    if (activeChoices.length && (currentPose !== "sleep" || Math.random() < 0.85)) {
      return activeChoices[randomInt(0, activeChoices.length - 1)];
    }
    if (currentPose !== "sleep") return "sleep";
  }
  const choices = Object.keys(CAT_POSES).filter((pose) => pose !== currentPose);
  return choices[randomInt(0, choices.length - 1)];
}

function burstCatSparkAt(cat) {
  const layer = document.getElementById("sparkLayer");
  const rect = cat.getBoundingClientRect();
  if (!layer || rect.width < 1 || rect.height < 1) return;

  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const sparkCount = randomInt(8, 12);
  for (let index = 0; index < sparkCount; index++) {
    const angle = (Math.PI * 2 * index) / sparkCount + (Math.random() - 0.5) * 0.22;
    const distance = randomInt(28, 62);
    const spark = document.createElement("span");
    spark.className = "cat-spark-burst";
    spark.style.setProperty("--spark-size", `${randomInt(4, 8)}px`);
    layer.appendChild(spark);
    const endX = centerX + Math.cos(angle) * distance;
    const endY = centerY + Math.sin(angle) * distance;
    const animation = spark.animate([
      { transform: `translate3d(${centerX}px, ${centerY}px, 0) scale(0.35)`, opacity: 0 },
      { transform: `translate3d(${endX}px, ${endY}px, 0) scale(1)`, opacity: 1, offset: 0.28 },
      { transform: `translate3d(${endX * 1.08}px, ${endY * 1.08}px, 0) scale(0.1)`, opacity: 0 }
    ], { duration: 450, easing: "ease-out", fill: "forwards" });
    animation.onfinish = () => spark.remove();
  }
}

function triggerCatDopamineBoost(sourceElement, currentStreak) {
  const cat = document.getElementById("workshopCatSprite");
  const layer = document.getElementById("sparkLayer");
  if (!sourceElement || !cat || cat.hidden || !layer) return;

  const sourceRect = sourceElement.getBoundingClientRect();
  const catRect = cat.getBoundingClientRect();
  if (sourceRect.width < 1 || catRect.width < 1 || catRect.height < 1) return;

  const startX = sourceRect.left + sourceRect.width / 2;
  const startY = sourceRect.top + sourceRect.height / 2;
  const endX = catRect.left + catRect.width / 2;
  const endY = catRect.top + catRect.height / 2;
  const controlX = (startX + endX) / 2 + (endX - startX) * 0.12;
  const controlY = Math.min(startY, endY) - 112;
  const isQuizMilestone = state.session.view === "phase2" && currentStreak > 0 && currentStreak % 5 === 0;
  const isFinalStudyAction = state.session.view === "phase1"
    && state.session.chunks.length > 0
    && state.session.readCompleted.length >= state.session.chunks.length;

  for (let index = 0; index < 6; index++) {
    const spark = document.createElement("span");
    const isMainSpark = index === 0;
    spark.className = `cat-spark-flight${isMainSpark ? "" : " is-trail"}`;
    spark.style.setProperty("--spark-size", isMainSpark ? "12px" : `${randomInt(4, 7)}px`);
    layer.appendChild(spark);
    const offsetX = isMainSpark ? 0 : (Math.random() - 0.5) * 20;
    const offsetY = isMainSpark ? 0 : 6 + index * 3;
    const animation = spark.animate([
      { transform: `translate3d(${startX + offsetX}px, ${startY + offsetY}px, 0) scale(0.45)`, opacity: 0 },
      { transform: `translate3d(${controlX + offsetX}px, ${controlY + offsetY}px, 0) scale(1.15)`, opacity: 1, offset: 0.5 },
      { transform: `translate3d(${endX}px, ${endY}px, 0) scale(0.2)`, opacity: 0.12 }
    ], {
      duration: 600,
      delay: index * 18,
      easing: "cubic-bezier(0.2, 0.72, 0.25, 1)",
      fill: "forwards"
    });

    animation.onfinish = () => {
      spark.remove();
      if (!isMainSpark) return;
      burstCatSparkAt(cat);
      AudioEngine.catSpark();
      setCatPose(pickNextCatPose(currentStreak), true);
      if (isQuizMilestone || isFinalStudyAction) activateWorkshopBrewing(4500);
    };
  }
}

function registerCorrectActionForCat(sourceElement, currentStreak) {
  const session = state.session;
  if (!session.catSummoned || session.onboardingInProgress) return;

  session.catSparkCounter += 1;
  const quizMilestone = session.view === "phase2" && currentStreak > 0 && currentStreak % 5 === 0;
  const studyComplete = session.view === "phase1"
    && session.chunks.length > 0
    && session.readCompleted.length >= session.chunks.length;
  if (session.catSparkCounter < session.catSparkTarget && !quizMilestone && !studyComplete) return;

  session.catSparkCounter = 0;
  session.catSparkTarget = randomInt(2, 4);
  triggerCatDopamineBoost(sourceElement, currentStreak);
}

function initWorkshopSceneSprites() {
  preloadWorkshopImages();

  const background = document.getElementById("workshopBackgroundSprite");
  const cauldron = document.getElementById("workshopCauldronSprite");
  const cat = document.getElementById("workshopCatSprite");
  const combined = document.getElementById("workshopCatCauldronSprite");
  if (background) background.src = getAssetUrl("background");
  if (cat) cat.onerror = () => { cat.hidden = true; };
  if (cauldron) {
    cauldron.onerror = () => { cauldron.hidden = true; };
    cauldron.src = getAssetUrl("cauldron");
  }
  if (combined) {
    combined.onerror = () => {
      if (combined.dataset.fallbackApplied !== "true") {
        combined.dataset.fallbackApplied = "true";
        combined.hidden = false;
        combined.src = getAssetUrl("catAndCauldron");
      } else {
        combined.hidden = true;
        document.getElementById("workshopCanvasFrame")?.classList.remove("is-brewing");
      }
    };
    combined.src = getAssetUrl("catCauldronBrew");
  }
}

/**
 * Ładuje zewnętrzne zasoby graficzne półki oraz arkusze sprite'ów 3x2
 * i wycina z nich tło za pomocą removeSpriteBackground.
 */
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

  const [shelf, plant, gem, butterfly, shroom] = await Promise.all([
    loadFile("shelf"), loadFile("plant"),
    loadFile("gem"), loadFile("butterfly"), loadFile("shroom")
  ]);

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
        cv.width = cw;
        cv.height = ch;
        cv.getContext("2d").drawImage(img, c * cw, r * ch, cw, ch, 0, 0, cw, ch);
        removeSpriteBackground(cv);
        slices.push(cv);
      }
    }
    assets.sprites[key] = slices;
  });

  renderStartShelfTiles();
  renderNextSpecimenTarget();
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
    statusEl.className = hasKey ? "text-[11px] text-[#8be09b] mr-auto" : "text-[11px] text-[#cbb48c] mr-auto";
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
  if (tabName !== "pracownia") deactivateWorkshopBrewing();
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
6. PRACOWNIA: START, CEL POLOWANIA, NAUKA / FISZKI, QUIZ I UNBOXING
   =================================================================== */
function syncCompactWorkshopMobile(studioState) {
  const panel = document.getElementById("workshopCanvasPanel");
  if (!panel) return;
  const isCompact = studioState === "phase1" || studioState === "phase2";
  panel.classList.toggle("is-study-compact", isCompact);
}

function setStudioState(viewName) {
  state.session.view = viewName;
  syncCompactWorkshopMobile(viewName);
  renderPracownia();
}

function updateWorkshopPills() {
  const streakEl = document.getElementById("pillStreakText");
  const starsEl = document.getElementById("pillStarsText");
  const stageEl = document.getElementById("pillStage");
  if (streakEl) streakEl.textContent = `Płomień: ${state.streak}`;
  if (starsEl) starsEl.textContent = `${state.stars}`;
  if (stageEl) {
    const meta = SHELF_META[state.activeShelfId] || SHELF_META.plant;
    stageEl.textContent = `${meta.name} • ${getCurrentGrowthStage()}/4`;
  }
}

function renderStartDeckSelect() {
  ensureActiveBookValid();
  const sel = document.getElementById("startDeckSelect");
  if (!sel) return;
  sel.innerHTML = "";
  for (const sh of getAllShelves()) {
    if (!sh.books.length) continue;
    const grp = document.createElement("optgroup");
    grp.label = sh.name;
    sh.books.forEach((b) => {
      const opt = document.createElement("option");
      opt.value = b.id;
      opt.textContent = `${b.title} (${b.chunks.length} fragmentów)`;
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
    const owned = getSpecimensForShelf(cat).filter((s) => state.discovered[s.id]).length;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `rounded-xl p-2.5 border text-center cursor-pointer flex flex-col items-center gap-1.5 transition-colors ${state.activeShelfId === cat ? "bg-[#3f2a1b] border-[#f0c259]" : "bg-[#1f150f] border-[#593c27] hover:border-[#8a613c]"}`;
    btn.innerHTML = `<div class="shelf-tile-icon-wrap" data-category="${escapeHtml(cat)}"><canvas width="48" height="48" class="w-12 h-12 pixelated"></canvas></div><span class="font-display text-sm text-[#f7dda0]">${escapeHtml(meta.name)}</span><span class="text-[11px] text-[#d9c192]">${owned}/6</span>`;
    btn.addEventListener("click", () => {
      state.activeShelfId = cat;
      AudioEngine.plink();
      renderStartShelfTiles();
      renderNextSpecimenTarget();
      updateWorkshopPills();
      saveStateToStorage();
    });
    box.appendChild(btn);
    drawSpecimenSprite(btn.querySelector("canvas"), getNextSpecimenForShelf(cat), 0, false, false);
  });
}

function renderNextSpecimenTarget() {
  const shelfId = state.activeShelfId || "plant";
  const shelfMeta = SHELF_META[shelfId] || SHELF_META.plant;
  const shelfSpecimens = getSpecimensForShelf(shelfId);
  const discoveredCount = shelfSpecimens.filter((sp) => Boolean(state.discovered[sp.id])).length;
  const nextSpecimen = shelfSpecimens.find((sp) => !state.discovered[sp.id]) || shelfSpecimens[0];
  const isComplete = discoveredCount >= shelfSpecimens.length;

  const nameEl = document.getElementById("nextSpecimenShelfName");
  const pillEl = document.getElementById("nextSpecimenProgressPill");
  const qMarkEl = document.getElementById("nextSpecimenQuestionMark");
  const canvas = document.getElementById("nextSpecimenSilhouette");

  if (nameEl) nameEl.textContent = shelfMeta.name;
  if (pillEl) pillEl.textContent = `${discoveredCount}/${shelfSpecimens.length}`;
  if (qMarkEl) qMarkEl.classList.toggle("hidden", isComplete);
  if (canvas) {
    canvas.classList.toggle("specimen-silhouette", !isComplete);
    if (nextSpecimen) drawSpecimenSprite(canvas, nextSpecimen, 0, false, isComplete);
  }
}

function renderPracownia() {
  const v = state.session.view;
  if (lastWorkshopSceneView !== null && lastWorkshopSceneView !== v) deactivateWorkshopBrewing();
  lastWorkshopSceneView = v;
  syncCompactWorkshopMobile(v);
  setCatPose(v === "start" ? "sleep" : v === "phase1" ? "sit" : "stand", false);
  if (v === "phase1") {
    updateAlchemyVials(state.session.readCompleted.length, state.session.chunks.length, v);
  } else if (v === "phase2") {
    updateAlchemyVials(getQuizCompletedCount(state.session), state.session.quizTotalCount, v);
  } else if (v === "reward" && state.session.activeQuiz) {
    updateAlchemyVials(getQuizCompletedCount(state.session), state.session.quizTotalCount, v);
  } else if (v === "reward") {
    updateAlchemyVials(state.session.readCompleted.length, state.session.chunks.length, v);
  } else {
    updateAlchemyVials(0, 0, "start");
  }
  document.getElementById("studioStateStart").classList.toggle("hidden", v !== "start");
  document.getElementById("studioStatePhase1").classList.toggle("hidden", v !== "phase1");
  document.getElementById("studioStatePhase2").classList.toggle("hidden", v !== "phase2");
  document.getElementById("studioStateReward").classList.toggle("hidden", v !== "reward");
  updateWorkshopPills();
  if (v === "start") {
    renderStartDeckSelect();
    renderStartShelfTiles();
    renderNextSpecimenTarget();
  }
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
  lastChargedChunkKey = null;
  state.session = {
    ...createDefaultState().session,
    view: "phase1",
    bookId: found.book.id,
    shelfId: state.activeShelfId,
    chunks: found.book.chunks.map((c) => ({ ...c })),
    readIndex: 0,
    readCompleted: [],
    flashcardContentRevealed: false
  };
  updateAlchemyVials(0, state.session.chunks.length, "phase1");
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
    quizQueue: quiz.questions.map((q, idx) => ({ questionObj: q, originalIndex: idx, isRetry: false })),
    quizDoneCount: 0,
    quizTotalCount: quiz.questions.length,
    quizMistakes: 0,
    quizCorrectCount: 0,
    quizRuneStates: new Array(quiz.questions.length).fill(""),
    quizBonusStarAwarded: false,
    currentFeedback: null
  };
  updateAlchemyVials(0, state.session.quizTotalCount, "phase2");
  document.getElementById("quizConfigModal").classList.add("hidden");
  updateHeaderCountersAndTabs();
  renderPracownia();
}

function updateGoldenFeatherUI(isSaved) {
  const btn = document.getElementById("goldenFeatherBtn");
  if (!btn) return;
  if (isSaved) {
    btn.innerHTML = `${UI_ICONS.check}<span>Zapisano w notatkach</span>`;
    btn.classList.remove("alch-btn-gold");
    btn.classList.add("alch-btn-saved");
  } else {
    btn.innerHTML = `${UI_ICONS.feather}<span>Zapisz do notatek</span>`;
    btn.classList.remove("alch-btn-saved");
    btn.classList.add("alch-btn-gold");
  }
}

function updateFlashcardActionsUI(allDone) {
  const repeatBtn = document.getElementById("phase1RepeatLaterBtn");
  const didiciBtn = document.getElementById("phase1DidiciBtn");
  const didiciLabel = document.getElementById("phase1DidiciLabel");
  const nextNeutralBtn = document.getElementById("phase1NextNeutralBtn");
  const finishBtn = document.getElementById("finishStudyRewardBtn");

  didiciBtn.classList.toggle("hidden", allDone);
  finishBtn.classList.toggle("hidden", !allDone);
  if (nextNeutralBtn) nextNeutralBtn.classList.toggle("hidden", allDone);

  if (allDone) {
    repeatBtn.classList.add("hidden");
    return;
  }

  const isFlashcards = state.studyMode === "fiszki";
  const isRevealed = Boolean(state.session.flashcardContentRevealed);

  if (isFlashcards && isRevealed) {
    repeatBtn.classList.remove("hidden");
    if (didiciLabel) didiciLabel.textContent = "Didici (Umiem)";
  } else {
    repeatBtn.classList.add("hidden");
    if (didiciLabel) didiciLabel.textContent = "Didici";
  }
}

function updatePhase1ProgressUI(doneCount, totalCount) {
  const pct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
  const bar = document.getElementById("phase1ProgressBar");
  const dropsEl = document.getElementById("phase1EssenceDrops");
  const quizLabelEl = document.getElementById("phase1OpenQuizLabel");

  updateAlchemyVials(doneCount, totalCount, "phase1");
  if (bar) bar.style.width = `${pct}%`;
  if (dropsEl) dropsEl.textContent = `${doneCount} / ${totalCount} kropli esencji`;
  if (quizLabelEl) {
    quizLabelEl.textContent = doneCount >= totalCount
      ? "Sprawdź wiedzę (szansa na rzadki okaz)"
      : "Test";
  }
}

function toggleFlashcardReveal() {
  if (state.studyMode !== "fiszki") return;
  state.session.flashcardContentRevealed = !state.session.flashcardContentRevealed;
  AudioEngine.plink();
  renderStudyChunkCard();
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

  bodyEl.innerHTML = formatRichContent(chunk.content || "");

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

  // Złote Pióro — stan przypięcia do Notatek (stonowany po zapisaniu)
  const isSaved = state.notes.some((n) => n.chunkId === chunk.id);
  updateGoldenFeatherUI(isSaved);

  // Pasek postępu alembika i licznik kropli
  const allDone = s.readCompleted.length >= s.chunks.length;
  updatePhase1ProgressUI(s.readCompleted.length, s.chunks.length);

  document.getElementById("phase1PrevBtn").disabled = s.readIndex <= 0;
  const nextNeutralBtn = document.getElementById("phase1NextNeutralBtn");
  if (nextNeutralBtn) nextNeutralBtn.disabled = s.readIndex >= s.chunks.length - 1;

  updateFlashcardActionsUI(allDone);
  updateWorkshopPills();

  // Opóźnienie ładowania uruchamiaj wyłącznie przy wejściu na nowy fragment
  if (!allDone) {
    const chunkKey = `${s.bookId || "x"}:${chunk.id}:${s.readIndex}`;
    if (lastChargedChunkKey !== chunkKey) {
      lastChargedChunkKey = chunkKey;
      const btn = document.getElementById("phase1DidiciBtn");
      clearTimeout(chargeTimerId);
      phase1Charging = true;
      btn.disabled = true;
      btn.classList.add("is-charging");
      chargeTimerId = setTimeout(() => {
        phase1Charging = false;
        btn.disabled = false;
        btn.classList.remove("is-charging");
      }, 650);
    }
  } else {
    clearTimeout(chargeTimerId);
    phase1Charging = false;
  }
}

function updatePhase2ProgressUI(currentOriginalIdx, totalCount, correctCount, runeStates) {
  const counterEl = document.getElementById("phase2Counter");
  const correctTextEl = document.getElementById("phase2CorrectCountText");
  const runesEl = document.getElementById("phase2RunesContainer");
  const barWrap = document.getElementById("phase2BarWrapper");
  const barEl = document.getElementById("phase2ProgressBar");

  const displayNum = Math.min(state.session.quizDoneCount + 1, Math.max(totalCount, 1));
  updateAlchemyVials(getQuizCompletedCount(state.session), totalCount, "phase2");
  if (counterEl) counterEl.textContent = `Pytanie ${displayNum} / ${totalCount}`;
  if (correctTextEl) correctTextEl.textContent = `${correctCount}`;

  if (totalCount <= 20 && runesEl && barWrap) {
    runesEl.classList.remove("hidden");
    barWrap.classList.add("hidden");
    runesEl.innerHTML = runeStates
      .map((st, idx) => {
        const cls = st === "correct" ? "is-correct" : st === "wrong" ? "is-wrong" : "";
        const cur = idx === currentOriginalIdx ? "is-current" : "";
        return `<span class="quiz-rune ${cls} ${cur}" title="Pytanie ${idx + 1}"></span>`;
      })
      .join("");
  } else if (runesEl && barWrap && barEl) {
    runesEl.classList.add("hidden");
    barWrap.classList.remove("hidden");
    const pct = Math.max(Math.round((displayNum / Math.max(totalCount, 1)) * 100), 4);
    barEl.style.width = `${pct}%`;
  }
}

function handleQuizMilestone(streak) {
  syncFlameTierFromStreak(streak);
  updateWorkshopPills();

  if (streak > 0 && streak % 5 === 0) {
    showToast(`Kamień milowy! Płomień ${streak} — ogień pod kociołkiem zmienia barwę.`, "success");
  }

  if (streak >= 10 && !state.session.quizBonusStarAwarded) {
    state.session.quizBonusStarAwarded = true;
    state.stars = (state.stars || 0) + 1;
    updateWorkshopPills();
    saveStateToStorage();
    showToast("Seria 10+! Dodatkowa gwiazdka zapłonęła w oknie pracowni.", "success");
  }
}

function computeRewardRarity(source, accuracyPct) {
  if (source === "phase1") return false; // Faza 1: zawsze Zwykły okaz
  if (accuracyPct >= 100) return true;   // 100% w Quizie: gwarantowany Wariant Alchemiczny
  return Math.random() < 0.30;           // Quiz: 30% szansy na Wariant Alchemiczny
}

function openRewardUnboxing({ specimen, shelfMeta, isRare, sourceType, deckTitle }) {
  state.stars += 1;
  const prevRec = state.discovered[specimen.id];
  state.discovered[specimen.id] = {
    date: prevRec?.date || new Date().toLocaleDateString("pl-PL"),
    deckTitle: deckTitle || prevRec?.deckTitle || "Sesja nauki",
    isRare: Boolean(prevRec?.isRare || isRare)
  };

  state.session.pendingReward = {
    specimen,
    shelfMeta,
    isRare: Boolean(isRare),
    sourceType: sourceType || "Transmutacja udana!",
    deckTitle: deckTitle || "Księga",
    revealed: false
  };

  saveStateToStorage();
  updateHeaderCountersAndTabs();
  setStudioState("reward");
}

function renderPhase2Step() {
  const s = state.session;
  const quiz = s.activeQuiz;
  document.getElementById("phase2QuizTitle").textContent = quiz ? quiz.sourceTitle : "Test";

  const entry = s.quizQueue[0];
  if (!entry) {
    const accuracyPct = s.quizMistakes === 0
      ? 100
      : Math.max(0, Math.round(((s.quizTotalCount - Math.min(s.quizMistakes, s.quizTotalCount)) / Math.max(1, s.quizTotalCount)) * 100));
    const shelfMeta = SHELF_META[s.shelfId] || SHELF_META.plant;
    const specimen = getNextSpecimenForShelf(shelfMeta.id);
    const isRare = computeRewardRarity("phase2", accuracyPct);
    openRewardUnboxing({
      specimen,
      shelfMeta,
      isRare,
      sourceType: quiz?.sourceType === "notebook" ? "Test z Notatnika ukończony" : "Test z księgi ukończony",
      deckTitle: quiz?.sourceTitle || "Test"
    });
    return;
  }

  updatePhase2ProgressUI(entry.originalIndex, s.quizTotalCount, s.quizCorrectCount, s.quizRuneStates);
  updateWorkshopPills();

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
    btn.className = "w-full text-left flex items-start gap-3 p-3 rounded-xl border border-[#b4905a]/70 bg-[#fbf4e4] text-[#2c1d11] cursor-pointer hover:border-[#8f5e20] transition-colors";
    btn.innerHTML = `<span class="w-7 h-7 rounded-lg bg-[#5b3d24] text-[#ffeaad] font-bold text-xs flex items-center justify-center shrink-0">${L}</span><span class="font-reading !text-[15.5px]">${escapeHtml(opt.text)}</span>`;
    btn.addEventListener("click", () => {
      if (opt.correct) {
        AudioEngine.drop();
        state.streak += 1;
        if (!entry.isRetry) s.quizCorrectCount += 1;
        s.quizRuneStates[entry.originalIndex] = "correct";
        s.currentFeedback = { correct: true };
        const completedQuestions = getQuizCompletedCount(s);
        launchSparkToVial(btn, getFillingVialIndex(completedQuestions, s.quizTotalCount));
        updateAlchemyVials(completedQuestions, s.quizTotalCount, "phase2");
        registerCorrectActionForCat(btn, state.streak);
        handleQuizMilestone(state.streak);
      } else {
        triggerWrongSmokePuff();
        launchPuffCloud(btn);
        rippleWrongAnswerOverVial();
        state.streak = 0;
        syncFlameTierFromStreak(0);
        s.quizMistakes += 1;
        if (s.quizRuneStates[entry.originalIndex] !== "correct") {
          s.quizRuneStates[entry.originalIndex] = "wrong";
        }
        s.currentFeedback = { correct: false };
      }
      saveStateToStorage();
      renderPhase2Step();
    });
    mcqBox.appendChild(btn);
  });
}

function populateRevealedRewardStage(rew) {
  const badge = document.getElementById("rewardRarityBadge");
  if (badge) {
    badge.textContent = rew.isRare ? "Wariant Alchemiczny" : "Zwykły";
    badge.className = `inline-block text-xs font-semibold px-3 py-1 rounded-full ${rew.isRare ? "rarity-badge-rare" : "rarity-badge-common"}`;
  }
  document.getElementById("rewardSpecimenName").textContent = rew.specimen.name;
  document.getElementById("rewardSpecimenDesc").textContent = rew.specimen.desc || "";

  const canvas = document.getElementById("rewardSpecimenCanvas");
  if (canvas) drawSpecimenSprite(canvas, rew.specimen, collectionFrame, false, rew.isRare);

  const shelfSpecimens = getSpecimensForShelf(rew.shelfMeta.id);
  const count = shelfSpecimens.filter((sp) => Boolean(state.discovered[sp.id])).length;
  const remaining = Math.max(0, shelfSpecimens.length - count);
  const progText = document.getElementById("rewardShelfProgressText");
  const progBar = document.getElementById("rewardShelfProgressBar");

  if (progText) {
    progText.textContent = remaining > 0
      ? `Półka ${rew.shelfMeta.name}: ${count}/${shelfSpecimens.length} — jeszcze ${remaining} do kompletu`
      : `Półka ${rew.shelfMeta.name}: ${count}/${shelfSpecimens.length} — komplet zdobyty!`;
  }
  if (progBar) {
    progBar.style.width = `${Math.round((count / Math.max(1, shelfSpecimens.length)) * 100)}%`;
  }
}

function renderRewardCard() {
  const rew = state.session.pendingReward;
  if (!rew) return;
  document.getElementById("rewardSourceBadge").textContent = "Transmutacja udana!";
  const mystery = document.getElementById("rewardStageMystery");
  const revealed = document.getElementById("rewardStageRevealed");

  if (rew.revealed) {
    mystery.classList.add("hidden");
    revealed.classList.remove("hidden");
    populateRevealedRewardStage(rew);
  } else {
    mystery.classList.remove("hidden");
    revealed.classList.add("hidden");
  }
}

function placeRewardOnShelf(goToCollection) {
  AudioEngine.woodThud();
  state.session.pendingReward = null;
  updateHeaderCountersAndTabs();
  saveStateToStorage();
  if (goToCollection) switchTab("kolekcja");
  else setStudioState("start");
}

/* ===================================================================
7. KOLEKCJA I BIBLIOTEKA (HOVER, TOOLTIPY, EDYCJA/USUWANIE PÓŁEK)
   =================================================================== */
function renderCollectionShelves() {
  const grid = document.getElementById("collectionShelvesGrid");
  grid.innerHTML = "";
  const list = Object.values(state.discovered);
  document.getElementById("collectionTotalBadge").textContent = `Odkryto: ${list.length} / 24`;
  document.getElementById("collectionRareBadge").textContent = `Rzadkie: ${list.filter((d) => d.isRare).length}`;

  SHELF_ORDER.forEach((cat) => {
    const meta = SHELF_META[cat];
    const items = getSpecimensForShelf(cat);
    const sec = document.createElement("div");
    sec.className = "alch-panel overflow-hidden";
    sec.innerHTML = `<div class="px-4 py-3 border-b border-[#5b3d28]/70 bg-[#251811]"><h2 class="font-display text-xl text-[#f5d68a]">${escapeHtml(meta.name)}</h2></div><div class="p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3.5" data-row></div><div class="h-3.5 wood-plank"></div>`;
    const row = sec.querySelector("[data-row]");
    items.forEach((sp) => {
      const rec = state.discovered[sp.id];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "flex flex-col items-center gap-1 bg-transparent border-0 cursor-pointer";
      btn.innerHTML = `<div class="cloche-dome w-full aspect-square max-w-[128px] flex items-center justify-center p-2 ${!rec ? "is-locked" : ""}"><canvas data-specimen-id="${sp.id}" width="80" height="80" class="w-full h-full pixelated"></canvas></div><span class="text-xs text-[#f2e0ba]">${rec ? escapeHtml(sp.name) : "Nieodkryty"}</span>`;
      btn.addEventListener("click", () => {
        if (!rec) {
          showToast("Ten okaz czeka jeszcze na odkrycie.", "info");
          return;
        }
        document.getElementById("specimenModalName").textContent = sp.name;
        document.getElementById("specimenModalCategory").textContent = `Półka: ${meta.name}${rec.isRare ? " • Wariant Alchemiczny" : ""}`;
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

function renderShelfHeaderControls(shelf, booksInShelfCount) {
  if (shelf.isPreloaded) return "";
  const canDelete = booksInShelfCount === 0;
  return `
    <div class="flex items-center gap-1">
      <button
        type="button"
        class="note-icon-btn !min-w-[32px] !min-h-[32px] js-rename-shelf"
        data-shelf-id="${escapeHtml(shelf.id)}"
        title="Zmień nazwę półki"
        aria-label="Zmień nazwę półki"
      >${UI_ICONS.pencil}</button>
      ${canDelete ? `
        <button
          type="button"
          class="note-icon-btn is-danger !min-w-[32px] !min-h-[32px] js-delete-shelf"
          data-shelf-id="${escapeHtml(shelf.id)}"
          title="Usuń pustą półkę"
          aria-label="Usuń pustą półkę"
        >${UI_ICONS.trash}</button>` : ""}
    </div>`;
}

function renderLibraryShelves() {
  const container = document.getElementById("libraryShelvesContainer");
  container.innerHTML = "";

  getAllShelves().forEach((sh) => {
    const panel = document.createElement("div");
    panel.className = "alch-panel overflow-hidden flex flex-col";
    panel.innerHTML = `
      <div class="px-4 py-3 border-b border-[#5b3d28]/70 bg-[#251811] flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2.5 min-w-0">
          <h2 class="font-display text-xl text-[#f5d68a] truncate">${escapeHtml(sh.name)}</h2>
          ${renderShelfHeaderControls(sh, sh.books.length)}
        </div>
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
      bookBtn.className = `book-item-card library-book-card hover:-translate-y-1 transition rounded-lg p-2.5 flex flex-col justify-between text-left cursor-pointer ${b.id === state.activeBookId ? "is-selected" : ""}`;
      bookBtn.style.cssText = `width:132px;height:162px;border:2px solid ${pal.band};background:linear-gradient(145deg,${pal.bg},${pal.dark});`;
      bookBtn.title = b.title;
      bookBtn.innerHTML = `
        <span class="text-[9px] font-bold text-[#ffe8ad] uppercase">${escapeHtml(b.format || "TXT")}</span>
        <span class="book-cover-title text-[#fff3d6]">${escapeHtml(b.title)}</span>
        <span class="text-[10px] text-[#f0d8a0]">${b.chunks.length} fragm.</span>`;
      bookBtn.addEventListener("click", () => openBookPreviewModal(b.id));

      const actionBar = document.createElement("div");
      actionBar.className = "book-action-bar";
      actionBar.innerHTML = `
        <button type="button" class="alch-btn alch-btn-gold !min-h-[34px] !px-2 flex-1 inline-flex items-center justify-center text-xs js-book-study" data-book-id="${escapeHtml(b.id)}" title="Ucz się / Fiszki" aria-label="Ucz się / Fiszki">
          ${UI_ICONS.book}
        </button>
        <button type="button" class="relative alch-btn alch-btn-sage !min-h-[34px] !px-2.5 inline-flex items-center justify-center text-xs js-book-quiz" data-book-id="${escapeHtml(b.id)}" title="Generuj i uruchamiaj testy AI" aria-label="Generuj i uruchamiaj testy AI">
          ${UI_ICONS.quiz}
          ${savedCount > 0 ? `<span class="quiz-count-dot">${savedCount}</span>` : ""}
        </button>
        <button type="button" class="alch-btn alch-btn-wood !min-h-[34px] !px-2.5 inline-flex items-center justify-center text-xs js-book-preview" data-book-id="${escapeHtml(b.id)}" title="Podgląd księgi" aria-label="Podgląd księgi">
          ${UI_ICONS.eye}
        </button>`;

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
  if (!report) {
    paneEl.textContent = "Brak raportu.";
    return;
  }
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
  const loader = window.AlchemistLoader;
  let loaderStarted = false;

  if (btn && apiKey) {
    btn.disabled = true;
    btn.textContent = "AI analizuje szum…";
  }

  try {
    if (loader) {
      loaderStarted = true;
      await loader.show(apiKey ? "Gemini AI oczyszcza tekst z wykładowego szumu…" : "Oczyszczamy tekst z materiału…");
    }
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
  } catch (err) {
    showToast(`Nie udało się oczyścić tekstu: ${err.message}`, "error");
    return null;
  } finally {
    if (loaderStarted) loader.hide();
    if (btn) {
      btn.disabled = false;
      if (prevLabel) btn.textContent = prevLabel;
    }
  }
}

async function handlePdfOrTxtFile(file) {
  const loader = window.AlchemistLoader;
  let loaderStarted = false;
  try {
    if (loader) {
      loaderStarted = true;
      await loader.show(/\.pdf$/i.test(file?.name || "") ? "Odczytujemy strony z pliku PDF…" : "Odczytujemy plik tekstowy…");
    }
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
  } finally {
    if (loaderStarted) loader.hide();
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
  const loader = window.AlchemistLoader;
  let loaderStarted = false;

  try {
    if (loader) {
      loaderStarted = true;
      await loader.show("Przygotowujemy materiał do nauki…");
    }
    const apiKey = String(state.geminiApiKey || "").trim();

    let report = currentCleaningDraft && currentCleaningDraft.rawText === raw ? currentCleaningDraft : null;
    if (!report) {
      loader?.setStatus(apiKey ? "Gemini AI oczyszcza tekst z wykładowego szumu…" : "Oczyszczamy tekst lokalnie…");
      report = apiKey
        ? await window.Didici.PdfAI.cleanNoiseWithAI(raw, apiKey, showToast)
        : window.Didici.PdfAI.cleanNoiseLocal(raw);
    }

    loader?.setStatus(apiKey ? "Gemini AI tworzy krótkie fragmenty wiedzy…" : "Dzielimy materiał na krótkie fragmenty wiedzy…");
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
     const preloadedMatch = getAllShelves().find((s) => s.id === shelfId && s.isPreloaded);
      targetShelf = {
        id: `user-${shelfId}`,
        name: preloadedMatch ? `${preloadedMatch.name} (moje)` : "Moje księgi",
        books: []
      };
      const existingById = state.userShelves.find((s) => s.id === targetShelf.id);
      if (existingById) targetShelf = existingById;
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
  } catch (err) {
    showToast(`Nie udało się przetworzyć materiału: ${err.message}`, "error");
  } finally {
    if (loaderStarted) loader.hide();
    saveBtn.disabled = false;
    saveBtn.textContent = prevText;
  }
}

/* ===================================================================
   9. MODAL: GENERATOR TESTÓW I ZAPISANE TESTY
   =================================================================== */
function openQuizConfigModal(sourceType, sourceId) {
  let sourceTitle = "Notatki";
  if (sourceType === "book") {
    const found = findBookById(sourceId);
    if (!found) {
      showToast("Nie znaleziono wybranej księgi.", "error");
      return;
    }
    sourceTitle = found.book.title;
  } else {
    if (!state.notes.length && !getQuizzesForSource("notebook", "notebook").length) {
      showToast("Notatnik jest pusty. Zapisz najpierw fragmenty przyciskiem „Zapisz do notatek” podczas nauki.", "info");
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
    const heading = quiz.title
      ? `${escapeHtml(quiz.title)} (${quiz.questions.length} pyt.)`
      : `${quiz.questions.length} pytań A–D`;
    const ghBadge = quiz.isPreloaded
      ? `<span class="ml-1.5 px-1.5 py-0.5 rounded bg-[#2e4e34] border border-[#629b6a] text-[10px] font-semibold text-[#e6f7e8]">GitHub</span>`
      : "";
    item.innerHTML = `
      <div class="space-y-0.5">
        <p class="text-sm font-semibold text-[#f5d68a]">${heading}${ghBadge} <span class="text-[11px] font-normal text-[#cbb48c]">• ${escapeHtml(quiz.createdAt)}</span></p>
        <p class="text-[11px] text-[#cbb48c]">Styl: ${escapeHtml(quiz.settings?.style || "zrozumienie")} • Daty: ${metaDates} • Nazwiska: ${metaNames}</p>
      </div>
      <div class="flex flex-wrap gap-1.5">
        <button type="button" data-run class="alch-btn alch-btn-gold !min-h-[32px] !px-3 text-xs">Rozwiąż</button>
        <button type="button" data-txt class="alch-btn alch-btn-wood !min-h-[32px] !px-2.5 text-xs inline-flex items-center gap-1">${UI_ICONS.download}<span>.txt</span></button>
        ${quiz.isPreloaded ? "" : `<button type="button" data-del class="alch-btn alch-btn-danger !min-h-[32px] !px-2.5 text-xs inline-flex items-center justify-center" title="Usuń test" aria-label="Usuń test">${UI_ICONS.trash}</button>`}
      </div>`;

    item.querySelector("[data-run]").addEventListener("click", () => launchSavedQuizSession(quiz));
    item.querySelector("[data-txt]").addEventListener("click", () => exportQuizToTxt(quiz));
    const delBtn = item.querySelector("[data-del]");
    if (delBtn) {
      delBtn.addEventListener("click", async () => {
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
    }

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
      showToast("Notatnik jest pusty — najpierw zapisz notatki podczas nauki.", "warning");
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
  const loader = window.AlchemistLoader;
  let loaderStarted = false;

  try {
    if (loader) {
      loaderStarted = true;
      await loader.show("Gemini AI destyluje pytania z materiału…");
    }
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
    if (loaderStarted) loader.hide();
    btn.disabled = false;
    btn.textContent = prevLabel;
  }
}
/* ===================================================================
10. PODGLĄD KSIĘGI I ZŁOTE NOTATKI (BADGE, KOPIOWANIE, USUWANIE)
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
    el.innerHTML = `<h4 class="font-editorial text-base text-[#f5e1b5]">#${i + 1} ${escapeHtml(chunk.title)}</h4><div class="font-reading !text-sm text-[#e0cda8]">${formatRichContent(chunk.content)}</div>`;
    list.appendChild(el);
  });
}

function updateNotebookQuizBadge(quizCount) {
  const badge = document.getElementById("notebookQuizCountBadge");
  if (!badge) return;
  if (quizCount > 0) {
    badge.textContent = String(quizCount);
    badge.classList.remove("hidden");
  } else {
    badge.textContent = "";
    badge.classList.add("hidden");
  }
}

function resolveNoteBookTitle(note) {
  if (note.bookTitle) return note.bookTitle;
  if (note.deckTitle) return note.deckTitle;
  if (note.bookId) {
    const found = findBookById(note.bookId);
    if (found?.book?.title) return found.book.title;
  }
  if (note.chunkId) {
    for (const sh of getAllShelves()) {
      const book = sh.books.find((b) => (b.chunks || []).some((c) => c.id === note.chunkId));
      if (book) return book.title;
    }
  }
  return "Księga ogólna";
}

function renderNoteCardHtml(note) {
  const bookName = escapeHtml(resolveNoteBookTitle(note));
  const noteTitle = escapeHtml(note.title || "Notatka");
  const bodyHtml = formatRichContent(note.content || note.body || "");

  return `
    <article class="alch-panel p-4 space-y-2.5" data-note-id="${escapeHtml(note.id)}">
      <div class="flex items-start justify-between gap-3">
        <div class="space-y-1.5 min-w-0">
          <span class="note-source-badge">${bookName}</span>
          <h3 class="note-card-title text-base text-[#f5d68a]">${noteTitle}</h3>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            class="note-icon-btn js-copy-single-note"
            data-note-id="${escapeHtml(note.id)}"
            title="Kopiuj notatkę"
            aria-label="Kopiuj notatkę"
          >${UI_ICONS.copy}</button>
          <button
            type="button"
            class="note-icon-btn is-danger js-delete-single-note"
            data-note-id="${escapeHtml(note.id)}"
            title="Usuń notatkę"
            aria-label="Usuń notatkę"
          >${UI_ICONS.trash}</button>
        </div>
      </div>
      <div class="font-reading !text-sm text-[#e6d2ad]">${bodyHtml}</div>
    </article>`;
}

function renderNotesView() {
  const box = document.getElementById("notesListContainer");
  const savedNbCount = getQuizzesForSource("notebook", "notebook").length;
  updateNotebookQuizBadge(savedNbCount);

  if (!state.notes.length) {
    box.innerHTML = `<div class="parchment-card p-6 text-center text-sm">Brak notatek. Kliknij <strong>Zapisz do notatek</strong> podczas nauki w Pracowni, a następnie wygeneruj test przyciskiem <strong>Test z notatek</strong>.</div>`;
    return;
  }

  box.innerHTML = state.notes.map((n) => renderNoteCardHtml(n)).join("");
}

/* ===================================================================
11. PODPIĘCIE ZDARZEŃ, SKRÓTY KLAWISZOWE I START APLIKACJI
   =================================================================== */
function bindAllEvents() {
  // Nawigacja główna
  document.getElementById("logoHomeBtn").addEventListener("click", () => switchTab("pracownia"));
  document.querySelectorAll(".nav-tab").forEach((b) => b.addEventListener("click", () => switchTab(b.dataset.tab)));

  // Globalny pasek klucza API + przełącznik widoczności hasła (oko)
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
  document.getElementById("toggleApiKeyVisibilityBtn").addEventListener("click", () => {
    const input = document.getElementById("globalApiKeyInput");
    const eyeOpen = document.getElementById("apiEyeIconOpen");
    const eyeClosed = document.getElementById("apiEyeIconClosed");
    const btn = document.getElementById("toggleApiKeyVisibilityBtn");
    if (!input) return;
    const isPassword = input.type === "password";
    input.type = isPassword ? "text" : "password";
    eyeOpen?.classList.toggle("hidden", isPassword);
    eyeClosed?.classList.toggle("hidden", !isPassword);
    btn?.setAttribute("aria-label", isPassword ? "Ukryj klucz API" : "Pokaż klucz API");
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
  const sBtn = document.getElementById("soundMenuBtn");
  const sPop = document.getElementById("soundPopover");
  sBtn.addEventListener("click", (e) => { e.stopPropagation(); sPop.classList.toggle("hidden"); });
  document.addEventListener("click", (e) => { if (!sPop.contains(e.target) && !sBtn.contains(e.target)) sPop.classList.add("hidden"); });
  document.getElementById("uiSoundToggleBtn").addEventListener("click", () => { state.soundEnabled = !state.soundEnabled; updateSoundPopoverUI(); saveStateToStorage(); });
  document.querySelectorAll("#ambientOptions button").forEach((b) => b.addEventListener("click", () => { state.ambientMode = b.dataset.ambient; AudioEngine.setAmbient(state.ambientMode); updateSoundPopoverUI(); saveStateToStorage(); }));
  document.getElementById("ambientVolumeSlider").addEventListener("input", (e) => { state.ambientVolume = Number(e.target.value) / 100; AudioEngine.updateAmbientVolume(); saveStateToStorage(); });

  // Pracownia — Start
  document.getElementById("startDeckSelect").addEventListener("change", (e) => { state.activeBookId = e.target.value; saveStateToStorage(); });
  document.getElementById("openLibraryShortcutBtn").addEventListener("click", () => switchTab("biblioteka"));
  document.getElementById("previewSelectedDeckBtn").addEventListener("click", () => openBookPreviewModal(state.activeBookId));
  document.getElementById("startPhase1Btn").addEventListener("click", () => launchStudySession(state.activeBookId));
  document.getElementById("startPhase2DirectBtn").addEventListener("click", () => openQuizConfigModal("book", state.activeBookId));

  // Pracownia — Faza 1: Nauka / Fiszki
  document.getElementById("phase1BackBtn").addEventListener("click", () => setStudioState("start"));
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
  document.getElementById("phase1CardBodyBox").addEventListener("click", toggleFlashcardReveal);
  document.getElementById("goldenFeatherBtn").addEventListener("click", () => {
    const chunk = state.session.chunks[state.session.readIndex];
    if (!chunk) return;
    const existsIdx = state.notes.findIndex((n) => n.chunkId === chunk.id);
    if (existsIdx >= 0) {
      state.notes.splice(existsIdx, 1);
      showToast("Usunięto z Notatek.", "info");
    } else {
      const found = findBookById(state.session.bookId);
      state.notes.unshift({
        id: `n-${Date.now()}`,
        chunkId: chunk.id,
        bookId: state.session.bookId || null,
        bookTitle: found?.book?.title || "Księga ogólna",
        title: chunk.title,
        content: chunk.content
      });
      AudioEngine.feather();
      const notesTab = document.querySelector('.nav-tab[data-tab="notatki"]');
      if (notesTab) {
        notesTab.classList.remove("tab-pulse");
        void notesTab.offsetWidth;
        notesTab.classList.add("tab-pulse");
      }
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
  document.getElementById("phase1NextNeutralBtn").addEventListener("click", () => {
    const s = state.session;
    if (s.readIndex < s.chunks.length - 1) {
      s.readIndex += 1;
      s.flashcardContentRevealed = false;
      AudioEngine.plink();
      renderStudyChunkCard();
    }
  });
  document.getElementById("phase1RepeatLaterBtn").addEventListener("click", () => {
    const s = state.session;
    const queue = s.chunks;
    if (!Array.isArray(queue) || queue.length <= 1) {
      showToast("To ostatnia karta w kolejce.", "info");
      return;
    }
    const [movedCard] = queue.splice(s.readIndex, 1);
    queue.push(movedCard);
    if (s.readIndex >= queue.length) s.readIndex = 0;
    s.flashcardContentRevealed = false;
    lastChargedChunkKey = null;
    AudioEngine.plink();
    showToast("Karta przeniesiona na koniec kolejki.", "info");
    renderStudyChunkCard();
  });
  document.getElementById("phase1DidiciBtn").addEventListener("click", (ev) => {
    if (phase1Charging) return;
    const s = state.session;
    const chunk = s.chunks[s.readIndex];
    if (!chunk) return;
    AudioEngine.drop();
    const isNewCompletion = !s.readCompleted.includes(chunk.id);
    if (isNewCompletion) s.readCompleted.push(chunk.id);
    if (isNewCompletion) {
      launchSparkToVial(ev.currentTarget, getFillingVialIndex(s.readCompleted.length, s.chunks.length));
      registerCorrectActionForCat(ev.currentTarget, state.streak);
    }
    updateAlchemyVials(s.readCompleted.length, s.chunks.length, "phase1");

    if (s.readCompleted.length < s.chunks.length) {
      // Przejdź do następnej nieprzyswojonej karty (z zawijaniem kolejki)
      let nextIdx = -1;
      for (let step = 1; step <= s.chunks.length; step++) {
        const cand = (s.readIndex + step) % s.chunks.length;
        if (!s.readCompleted.includes(s.chunks[cand].id)) {
          nextIdx = cand;
          break;
        }
      }
      if (nextIdx >= 0) s.readIndex = nextIdx;
      s.flashcardContentRevealed = false;
    }
    renderStudyChunkCard();
  });
  document.getElementById("finishStudyRewardBtn").addEventListener("click", () => {
    const found = findBookById(state.session.bookId);
    const shelfMeta = SHELF_META[state.session.shelfId] || SHELF_META.plant;
    const specimen = getNextSpecimenForShelf(shelfMeta.id);
    const isRare = computeRewardRarity("phase1", 0);
    openRewardUnboxing({
      specimen,
      shelfMeta,
      isRare,
      sourceType: state.studyMode === "fiszki" ? "Sesja Fiszek ukończona" : "Nauka księgi ukończona",
      deckTitle: found?.book.title || "Księga"
    });
  });
  document.getElementById("phase1OpenQuizBtn").addEventListener("click", () => {
    openQuizConfigModal("book", state.session.bookId || state.activeBookId);
  });

  // Pracownia — Faza 2: Quiz A–D
  document.getElementById("phase2BackBtn").addEventListener("click", () => setStudioState("start"));
  document.getElementById("phase2ExportTxtBtn").addEventListener("click", () => {
    if (state.session.activeQuiz) exportQuizToTxt(state.session.activeQuiz);
  });
  document.getElementById("phase2ConfirmDidiciBtn").addEventListener("click", () => {
    const s = state.session;
    const entry = s.quizQueue.shift();
    if (s.currentFeedback?.correct) {
      s.quizDoneCount += 1;
    } else if (entry) {
      s.quizQueue.push({ questionObj: entry.questionObj, originalIndex: entry.originalIndex, isRetry: true });
    }
    s.currentFeedback = null;
    renderPhase2Step();
  });

  // Nagroda — 2-etapowy unboxing
  document.getElementById("revealSpecimenBtn").addEventListener("click", (ev) => {
    const rew = state.session.pendingReward;
    if (!rew) return;
    rew.revealed = true;
    launchSparksToWorkshop(ev.currentTarget, 5);
    AudioEngine.rewardChord();
    document.getElementById("rewardStageMystery").classList.add("hidden");
    document.getElementById("rewardStageRevealed").classList.remove("hidden");
    populateRevealedRewardStage(rew);
  });
  document.getElementById("placeOnShelfBtn").addEventListener("click", () => placeRewardOnShelf(false));
  document.getElementById("rewardGoCollectionBtn").addEventListener("click", () => placeRewardOnShelf(true));

  // Modal dodawania księgi
  const dropZone = document.getElementById("pdfDropZone");
  const fileInput = document.getElementById("pdfFileInput");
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

  // Modal konfiguracji quizu
  document.getElementById("quizCountSlider").addEventListener("input", (e) => {
    document.getElementById("quizCountValue").textContent = `${e.target.value} / 50`;
  });
  document.querySelectorAll("#quizConfigModal [data-yn]").forEach((b) => b.addEventListener("click", () => {
    const g = b.dataset.yn;
    const v = b.dataset.val;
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

  // Kolekcja, Dialog
  document.getElementById("closeSpecimenModalBtn").addEventListener("click", () => document.getElementById("specimenModal").classList.add("hidden"));
  document.getElementById("dialogCancelBtn").addEventListener("click", () => closeDialogModal(null));
  document.getElementById("dialogConfirmBtn").addEventListener("click", () => {
    const inp = document.getElementById("dialogModalInput");
    closeDialogModal(inp.classList.contains("hidden") ? true : inp.value);
  });

  // Biblioteka — nowa półka + delegacja zdarzeń (nauka, testy, podgląd, zmiana nazwy, usuwanie pustej półki)
  document.getElementById("addShelfBtn").addEventListener("click", async () => {
    const name = await openDialogModal({ title: "Nowa półka", message: "Nazwa przedmiotu:", showInput: true, confirmLabel: "Utwórz" });
    if (name && name.trim()) {
      state.userShelves.push({ id: `s-${Date.now()}`, name: name.trim(), books: [] });
      saveStateToStorage();
      renderLibraryShelves();
      showToast(`Dodano półkę „${name.trim()}”.`, "success");
    }
  });

  document.getElementById("libraryShelvesContainer").addEventListener("click", async (ev) => {
    const studyBtn = ev.target.closest(".js-book-study");
    if (studyBtn) {
      launchStudySession(studyBtn.getAttribute("data-book-id"));
      return;
    }

    const quizBtn = ev.target.closest(".js-book-quiz");
    if (quizBtn) {
      openQuizConfigModal("book", quizBtn.getAttribute("data-book-id"));
      return;
    }

    const previewBtn = ev.target.closest(".js-book-preview");
    if (previewBtn) {
      openBookPreviewModal(previewBtn.getAttribute("data-book-id"));
      return;
    }

    const renameBtn = ev.target.closest(".js-rename-shelf");
    if (renameBtn) {
      const shelfId = renameBtn.getAttribute("data-shelf-id");
      const shelf = state.userShelves.find((s) => s.id === shelfId);
      if (!shelf) return;
      const newName = await openDialogModal({
        title: "Zmień nazwę półki",
        message: "Wpisz nową nazwę dla wybranej półki:",
        showInput: true,
        defaultValue: shelf.name,
        confirmLabel: "Zapisz"
      });
      if (newName === null) return;
      const trimmed = String(newName).trim();
      if (!trimmed) {
        showToast("Nazwa półki nie może być pusta.", "error");
        return;
      }
      shelf.name = trimmed;
      saveStateToStorage();
      renderLibraryShelves();
      renderStartDeckSelect();
      showToast("Zmieniono nazwę półki.", "success");
      return;
    }

    const deleteBtn = ev.target.closest(".js-delete-shelf");
    if (deleteBtn) {
      const shelfId = deleteBtn.getAttribute("data-shelf-id");
      const shelf = state.userShelves.find((s) => s.id === shelfId);
      if (!shelf || (shelf.books && shelf.books.length > 0)) return;
      const ok = await openDialogModal({
        title: "Usuń pustą półkę",
        message: `Czy na pewno chcesz usunąć półkę „${shelf.name}”?`,
        confirmLabel: "Usuń",
        danger: true
      });
      if (!ok) return;
      state.userShelves = state.userShelves.filter((s) => s.id !== shelfId);
      saveStateToStorage();
      renderLibraryShelves();
      renderStartDeckSelect();
      showToast("Usunięto pustą półkę.", "info");
    }
  });

  // Notatki — test, kopiuj wszystkie + delegacja kopiowania i usuwania pojedynczej notatki
  document.getElementById("notebookQuizBtn").addEventListener("click", () => openQuizConfigModal("notebook", "notebook"));
  document.getElementById("copyAllNotesBtn").addEventListener("click", async () => {
    if (!state.notes.length) {
      showToast("Brak notatek do skopiowania.", "info");
      return;
    }
    const ok = await safeCopyToClipboard(state.notes.map((n) => `${n.title}\n${n.content}`).join("\n\n"));
    showToast(ok ? "Skopiowano wszystkie notatki." : "Nie udało się skopiować do schowka.", ok ? "success" : "error");
  });

  document.getElementById("notesListContainer").addEventListener("click", async (ev) => {
    const copyBtn = ev.target.closest(".js-copy-single-note");
    if (copyBtn) {
      const noteId = copyBtn.getAttribute("data-note-id");
      const note = state.notes.find((n) => String(n.id) === String(noteId));
      if (!note) return;
      const plain = `${note.title || ""}\n${note.content || note.body || ""}`.trim();
      const ok = await safeCopyToClipboard(plain);
      showToast(ok ? "Skopiowano notatkę." : "Nie udało się skopiować do schowka.", ok ? "success" : "error");
      return;
    }

    const delBtn = ev.target.closest(".js-delete-single-note");
    if (delBtn) {
      const noteId = delBtn.getAttribute("data-note-id");
      state.notes = state.notes.filter((n) => String(n.id) !== String(noteId));
      updateHeaderCountersAndTabs();
      saveStateToStorage();
      renderNotesView();
      showToast("Usunięto notatkę.", "info");
    }
  });

  // Zamykanie modali kliknięciem w ciemne tło (backdrop)
  document.querySelectorAll('[data-modal-backdrop="true"]').forEach((modal) => {
    modal.addEventListener("click", (ev) => {
      if (ev.target !== modal) return;
      if (modal.id === "dialogModal") closeDialogModal(null);
      else modal.classList.add("hidden");
    });
  });

  // Globalne skróty klawiszowe (Escape, ArrowLeft, ArrowRight, Space, Enter, 1–4 / A–D)
  document.addEventListener("keydown", (ev) => {
    const modals = Array.from(document.querySelectorAll('[data-modal-backdrop="true"]'));
    const openModal = modals.find((m) => !m.classList.contains("hidden"));

    if (ev.key === "Escape") {
      if (openModal) {
        ev.preventDefault();
        if (openModal.id === "dialogModal") closeDialogModal(null);
        else openModal.classList.add("hidden");
        return;
      }
      if (!sPop.classList.contains("hidden")) {
        sPop.classList.add("hidden");
        return;
      }
      return;
    }

    if (openModal) {
      if (openModal.id === "dialogModal" && ev.key === "Enter" && ev.target?.id === "dialogModalInput") {
        ev.preventDefault();
        document.getElementById("dialogConfirmBtn")?.click();
      }
      return;
    }

    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (state.activeTab !== "pracownia") return;

    const isPhase1 = !document.getElementById("studioStatePhase1")?.classList.contains("hidden");
    const isPhase2 = !document.getElementById("studioStatePhase2")?.classList.contains("hidden");
    const isReward = !document.getElementById("studioStateReward")?.classList.contains("hidden");

    if (isPhase1) {
      if (ev.key === "ArrowLeft") {
        ev.preventDefault();
        document.getElementById("phase1PrevBtn")?.click();
      } else if (ev.key === "ArrowRight") {
        ev.preventDefault();
        document.getElementById("phase1NextNeutralBtn")?.click();
      } else if (ev.code === "Space" && state.studyMode === "fiszki") {
        ev.preventDefault();
        toggleFlashcardReveal();
      } else if (ev.key === "Enter" && tag !== "BUTTON") {
        ev.preventDefault();
        const finishBtn = document.getElementById("finishStudyRewardBtn");
        if (finishBtn && !finishBtn.classList.contains("hidden")) finishBtn.click();
        else document.getElementById("phase1DidiciBtn")?.click();
      }
    } else if (isPhase2) {
      const feedbackVisible = !document.getElementById("phase2FeedbackBox")?.classList.contains("hidden");
      if (ev.key === "Enter" && feedbackVisible) {
        ev.preventDefault();
        document.getElementById("phase2ConfirmDidiciBtn")?.click();
        return;
      }
      if (!feedbackVisible) {
        const keyMap = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 };
        const idx = keyMap[ev.key.toLowerCase()];
        if (idx !== undefined) {
          const btns = document.querySelectorAll("#phase2McqContainer button");
          if (btns[idx]) btns[idx].click();
        }
      }
    } else if (isReward && ev.key === "Enter" && tag !== "BUTTON") {
      const mysteryVisible = !document.getElementById("rewardStageMystery")?.classList.contains("hidden");
      if (mysteryVisible) {
        ev.preventDefault();
        document.getElementById("revealSpecimenBtn")?.click();
      }
    }
  });
}

window.onload = function () {
  loadStateFromStorage();
  ensureActiveBookValid();
  bindAllEvents();
  updateHeaderCountersAndTabs();
  initAlchemistLoaderImage();
  initWorkshopSceneSprites();
  renderPracownia();
  startWorkshopLoop();
  startCollectionAnimator();
  initExternalAssets();
   initExternalMaterials();
};
