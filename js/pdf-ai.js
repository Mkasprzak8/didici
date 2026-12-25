"use strict";

window.Didici = window.Didici || {};

(function () {
  const PDF_WORKER_URL = [
    "https:", "", "cdnjs.cloudflare.com", "ajax", "libs",
    "pdf.js", "3.11.174", "pdf.worker.min.js"
  ].join("/");

  const GEMINI_MODELS = ["gemini-3.8-flash"];

  const NOISE_PATTERNS = [
    { reason: "Zasady zaliczenia / egzamin", rx: /\b(kolokwium|zaliczeni[aeu]|punktacj|procent|%\s*punkt|obecnoś[ćc]|frekwencj|termin\s+egzamin|poprawk|ocen[ay]\s+końcow|warunkiem\s+zaliczenia)\b/i },
    { reason: "Ogłoszenie organizacyjne", rx: /\b(uwaga\s+organizacyjna|przerwa\s+\d+|do\s+zobaczenia|następnych\s+zajęciach|konsultacj|dyżur|sala\s+\d+|godz\.\s*\d+|proszę\s+o\s+przesłanie|mail|e-?mail|teams|moodle)\b/i },
    { reason: "Literatura / bibliografia", rx: /^(bibliografia|literatura(\s+podstawowa|\s+uzupełniająca)?|źródła|polecane\s+lektury)\b/i },
    { reason: "Numeracja slajdu / strony", rx: /^(slajd|strona|str\.|page)\s*\d+(\s*\/\s*\d+)?$/i }
  ];

  async function withAlchemistLoader(statusText, operation) {
    const loader = window.AlchemistLoader;
    if (!loader) return operation();

    let loaderStarted = false;
    try {
      const ready = loader.show(statusText);
      loaderStarted = true;
      await ready;
      return await operation();
    } finally {
      if (loaderStarted) loader.hide();
    }
  }

  /* ===================================================================
     0. POMOCNIKI TYTUŁÓW I GRANIC WYRAZÓW (FAZA 1)
     =================================================================== */
  function truncateAtWordBoundary(text, maxLen = 64) {
    const clean = String(text || "").replace(/\s+/g, " ").trim();
    if (clean.length <= maxLen) return clean;
    const sliced = clean.slice(0, maxLen);
    const lastSpace = sliced.lastIndexOf(" ");
    const base = lastSpace > Math.floor(maxLen * 0.45) ? sliced.slice(0, lastSpace) : sliced;
    return base.replace(/[,;:\-–—]+$/, "").trim() + "…";
  }

  function extractTitleAndBody(rawChunk, fallbackIndex = 0) {
    const text = String(rawChunk || "").replace(/\r\n/g, "\n").trim();
    if (!text) {
      return { title: `Zagadnienie #${fallbackIndex + 1}`, body: "" };
    }

    // 1. Wielowierszowy fragment — pierwszy krótki wiersz jako tytuł (bez dublowania w treści)
    const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean);
    if (lines.length >= 2 && lines[0].length <= 90) {
      const heading = lines[0].replace(/[:•\-–—]+$/, "").trim();
      const rest = lines.slice(1).join("\n").trim();
      if (heading.length >= 2 && rest.length >= 6) {
        return {
          title: truncateAtWordBoundary(heading, 72),
          body: rest
        };
      }
    }

    // 2. Nagłówek przed ":" lub "•" — usuń duplikat z początku treści
    const sepMatch = text.match(/^([^:•\n]{3,72})\s*([:•])\s+([\s\S]+)$/);
    if (sepMatch) {
      const heading = sepMatch[1].trim();
      const sep = sepMatch[2];
      const rest = sepMatch[3].trim();
      if (rest.length >= 12) {
        return {
          title: truncateAtWordBoundary(heading, 72),
          body: sep === "•" ? `• ${rest}` : rest
        };
      }
    }

    // 3. Zwykły akapit — tytuł cięty wyłącznie na granicy pełnego wyrazu
    const firstSentence = text.split(/(?<=[.!?])\s+/)[0] || text;
    const strippedLead = firstSentence.replace(/\(.*?\)/g, "").replace(/\s+/g, " ").trim();
    const title = truncateAtWordBoundary(strippedLead || firstSentence, 64);

    // Jeśli akapit ma kolejne zdania, a całe pierwsze zdanie posłużyło za tytuł — nie dubluj
    if (text.length > firstSentence.length + 12 && !title.endsWith("…")) {
      return {
        title,
        body: text.slice(firstSentence.length).trim()
      };
    }

    return {
      title: title || `Zagadnienie #${fallbackIndex + 1}`,
      body: text
    };
  }

  function stripDuplicateHeading(title, body) {
    const cleanTitle = String(title || "").replace(/…$/, "").trim();
    const cleanBody = String(body || "").trim();
    if (!cleanTitle || !cleanBody) return cleanBody;

    const escaped = cleanTitle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const dupRx = new RegExp(`^${escaped}\\s*[:•\\-–—]\\s+`, "i");
    const stripped = cleanBody.replace(dupRx, "").trim();
    return stripped.length >= 12 ? stripped : cleanBody;
  }

  /* ===================================================================
     1. EKSTRAKCJA PDF / TXT PO STRONIE PRZEGLĄDARKI
     =================================================================== */
  async function extractFromFile(file) {
    return withAlchemistLoader("Odczytujemy strony z pliku PDF…", async () => {
      if (!file) throw new Error("Nie wybrano pliku.");
      const name = file.name || "";
      const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(name);
      const isTxt = file.type.startsWith("text/") || /\.txt$/i.test(name);

      if (isTxt) {
        window.AlchemistLoader?.setStatus("Odczytujemy tekst z pliku…");
        const text = (await file.text()).trim();
        if (!text) throw new Error("Plik TXT jest pusty.");
        return { text, format: "TXT", numPages: 0 };
      }

      if (!isPdf) {
        throw new Error("Obsługiwane są wyłącznie pliki PDF oraz TXT.");
      }

      if (!window.pdfjsLib) {
        throw new Error("Biblioteka PDF.js nie została załadowana.");
      }

      window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDF_WORKER_URL;

      const buffer = await file.arrayBuffer();
      const pdf = await window.pdfjsLib.getDocument({ data: buffer }).promise;
      const pages = [];

      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        window.AlchemistLoader?.setStatus(`Odczytujemy stronę ${pageNum} z ${pdf.numPages}…`);
        const page = await pdf.getPage(pageNum);
        const content = await page.getTextContent();
        const pageText = content.items
          .map((item) => (typeof item.str === "string" ? item.str : ""))
          .join(" ")
          .replace(/[ \t]+/g, " ")
          .trim();
        if (pageText) pages.push(pageText);
      }

      const fullText = pages.join("\n\n").trim();
      if (!fullText) {
        throw new Error("Nie udało się odczytać tekstu z tego pliku PDF (może to być skan bez warstwy tekstowej).");
      }

      return { text: fullText, format: "PDF", numPages: pdf.numPages };
    });
  }

  /* ===================================================================
     2. KOMUNIKACJA Z GEMINI API (RETRY DLA 503 / 429)
     =================================================================== */
  function parseGeminiJson(rawText) {
    const cleaned = String(rawText || "")
      .trim()
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();
    return JSON.parse(cleaned);
  }

  async function callGeminiWithRetryCore(prompt, apiKey, onToast) {
    const trimmedKey = String(apiKey || "").trim();
    if (!trimmedKey) {
      throw new Error("Brak klucza Gemini API.");
    }

    const body = JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.3
      }
    });

    let lastError = null;
    for (const model of GEMINI_MODELS) {
      const endpoint = [
        "https:", "", "generativelanguage.googleapis.com",
        "v1beta", "models", `${model}:generateContent?key=${encodeURIComponent(trimmedKey)}`
      ].join("/");

      const maxAttempts = 3;
      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
          const res = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body
          });

          if (!res.ok) {
            const errText = await res.text().catch(() => "");
            let shortMsg = `HTTP ${res.status}`;
            try {
              const parsedErr = JSON.parse(errText);
              if (parsedErr?.error?.message) shortMsg = `${res.status}: ${parsedErr.error.message}`;
            } catch (_) {}

            lastError = new Error(shortMsg);

            // Błędy nieodwracalne (klucz, uprawnienia, brak modelu) — nie ponawiamy
            if (res.status === 400 || res.status === 401 || res.status === 403 || res.status === 404) {
              break;
            }

            // Błędy przejściowe (503 / 429 / 5xx) — ponawiamy z opóźnieniem
            if ((res.status === 503 || res.status === 429 || res.status >= 500) && attempt < maxAttempts) {
              const waitMs = attempt * 1300;
              if (typeof onToast === "function") {
                onToast(
                  res.status === 429
                    ? `Limit zapytań Gemini (429) — ponawiam próbę (${attempt + 1}/${maxAttempts})…`
                    : `Serwer Gemini chwilowo przeciążony (${res.status}) — ponawiam (${attempt + 1}/${maxAttempts})…`,
                  "info"
                );
              }
              await new Promise((r) => setTimeout(r, waitMs));
              continue;
            }
            throw lastError;
          }

          const json = await res.json();
          const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (!text) throw new Error("Pusta odpowiedź z Gemini API.");
          return parseGeminiJson(text);
        } catch (err) {
          lastError = err;
          if (attempt < maxAttempts && !/^40[0134]:/.test(String(err.message || ""))) {
            if (typeof onToast === "function") {
              onToast(`Ponawiam połączenie z Gemini API (${attempt + 1}/${maxAttempts})…`, "info");
            }
            await new Promise((r) => setTimeout(r, attempt * 1100));
          } else {
            break;
          }
        }
      }
    }
    throw lastError || new Error("Nieznany błąd połączenia z Gemini API.");
  }

  async function callGeminiWithRetry(prompt, apiKey, onToast, statusText = "Gemini AI przygotowuje odpowiedź…") {
    return withAlchemistLoader(statusText, () => callGeminiWithRetryCore(prompt, apiKey, onToast));
  }

  /* ===================================================================
     3. ODSZUMIANIE (KONTEKSTOWE AI + FALLBACK LOKALNY)
     =================================================================== */
  function cleanNoiseLocal(rawText) {
    const raw = String(rawText || "").replace(/\r\n/g, "\n").trim();
    const blocks = raw
      .split(/\n{2,}|(?<=[.!?])\s+(?=[A-ZĄĆĘŁŃÓŚŹŻ])/)
      .map((b) => b.trim())
      .filter(Boolean);

    const kept = [];
    const removedItems = [];

    for (const block of blocks) {
      if (block.length < 18) {
        removedItems.push({ reason: "Zbyt krótki fragment / nagłówek", text: block });
        continue;
      }
      const matched = NOISE_PATTERNS.find((p) => p.rx.test(block));
      if (matched) {
        removedItems.push({ reason: matched.reason, text: block });
      } else {
        kept.push(block);
      }
    }

    const cleanText = (kept.length ? kept : blocks).join("\n\n");
    const firstSentence = (kept[0] || blocks[0] || "Materiał do nauki").split(/[.!?]/)[0].trim();
    const detectedTopic = truncateAtWordBoundary(firstSentence, 64);

    return {
      cleanedByAi: false,
      detectedTopic: detectedTopic || "Materiał do nauki",
      detectedScope: `Zachowano ${kept.length || blocks.length} fragmentów merytorycznych`,
      removedItems,
      rawText: raw,
      cleanText
    };
  }

  async function cleanNoiseWithAIInternal(rawText, apiKey, onToast) {
    const raw = String(rawText || "").replace(/\r\n/g, "\n").trim();
    const trimmedKey = String(apiKey || "").trim();
    if (!trimmedKey) return cleanNoiseLocal(raw);

    const prompt = [
      "Jesteś inteligentnym redaktorem materiałów edukacyjnych. Przeanalizuj poniższy tekst jako całość i samodzielnie, kontekstowo zdecyduj, które fragmenty są wartościową wiedzą merytoryczną, a które są szumem.",
      "NIE stosuj sztywnych reguł ani mechanicznych list słów-kluczy — oceniaj sens każdego fragmentu w kontekście głównego tematu dokumentu. Jako szum traktuj wyłącznie to, co realnie nie wnosi wiedzy do nauki (np. wtrącenia organizacyjne, zasady zaliczenia, dygresje, metadane, powtórzone nagłówki/stopki, numery stron, luźne komentarze poboczne), ale zachowuj definicje, mechanizmy, daty, nazwiska, kontekst i przykłady ilustrujące temat.",
      'Zwróć WYŁĄCZNIE poprawny JSON w schemacie: {"detectedTopic":"krótki temat materiału","detectedScope":"1-zdaniowe podsumowanie zakresu merytorycznego","removedItems":[{"reason":"krótkie uzasadnienie Twojej decyzji","text":"dokładny odrzucony fragment"}],"cleanText":"pełny oczyszczony tekst gotowy do nauki"}',
      "TEKST ŹRÓDŁOWY:",
      raw.slice(0, 32000)
    ].join("\n\n");

    try {
      if (typeof onToast === "function") onToast("AI analizuje tekst i oddziela szum od treści…", "info");
      const data = await callGeminiWithRetry(prompt, trimmedKey, onToast, "Gemini AI oczyszcza tekst z wykładowego szumu…");
      return {
        cleanedByAi: true,
        detectedTopic: truncateAtWordBoundary(String(data.detectedTopic || "Materiał do nauki"), 72),
        detectedScope: String(data.detectedScope || "Oczyszczono kontekstowo przez AI"),
        removedItems: Array.isArray(data.removedItems) ? data.removedItems : [],
        rawText: raw,
        cleanText: String(data.cleanText || raw).trim()
      };
    } catch (err) {
      console.warn("[Didici] Błąd odszumiania AI, użyto trybu lokalnego:", err);
      if (typeof onToast === "function") {
        onToast(`Błąd odszumiania AI (${err.message}) — użyto filtru lokalnego.`, "warning");
      }
      return cleanNoiseLocal(raw);
    }
  }

  async function cleanNoiseWithAI(rawText, apiKey, onToast) {
    return withAlchemistLoader("Oczyszczamy tekst z materiału…", () => cleanNoiseWithAIInternal(rawText, apiKey, onToast));
  }

  /* ===================================================================
     4. PODZIAŁ NA KRÓTKIE CHUNKI WIEDZY I FALLBACK FISZEK (AI + LOKALNY)
     =================================================================== */
  function buildLocalKnowledgeChunks(cleanText) {
    const normalized = String(cleanText || "").replace(/\r\n/g, "\n").trim();
    if (!normalized) return [];

    const rawParagraphs = normalized
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter((p) => p.length >= 12);

    const blocks = [];
    for (const para of rawParagraphs.length ? rawParagraphs : [normalized]) {
      // Jeśli akapit zawiera pary Pytanie | Odpowiedź, zachowaj każdą linię osobno
      if (para.includes("|")) {
        para.split(/\n+/).map((l) => l.trim()).filter(Boolean).forEach((line) => blocks.push(line));
        continue;
      }

      // Zachowaj bloki listowe z punktorami w całości, jeśli nie są ekstremalnie długie
      const hasBullets = /(?:^|\n)\s*(?:•|-)\s+/.test(para) || /\s+•\s+/.test(para);
      if (para.length <= 420 || (hasBullets && para.length <= 680)) {
        blocks.push(para);
      } else {
        const sentences = para.split(/(?<=[.!?])\s+/).filter(Boolean);
        let acc = "";
        for (const s of sentences) {
          if (acc && acc.length + s.length + 1 > 340) {
            blocks.push(acc.trim());
            acc = s;
          } else {
            acc = acc ? `${acc} ${s}` : s;
          }
        }
        if (acc.trim()) blocks.push(acc.trim());
      }
    }

    return blocks.map((chunk, idx) => {
      // Obsługa formatu Pytanie | Odpowiedź | (opcjonalne) Wyjaśnienie
      if (chunk.includes("|")) {
        const parts = chunk.split("|").map((p) => p.trim());
        if (parts[0] && parts[1]) {
          return {
            id: `chunk-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
            module: `Moduł ${Math.floor(idx / 5) + 1}`,
            title: truncateAtWordBoundary(parts[0], 72),
            content: parts[1],
            mastered: false
          };
        }
      }

      const { title, body } = extractTitleAndBody(chunk, idx);
      return {
        id: `chunk-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
        module: `Moduł ${Math.floor(idx / 5) + 1}`,
        title: title || `Zagadnienie ${idx + 1}`,
        content: body || chunk,
        mastered: false
      };
    });
  }

  function buildFlashcardsFallback(rawText, limit = 30) {
    const normalized = String(rawText || "").replace(/\r\n/g, "\n").trim();
    if (!normalized) return [];

    const items = [];
    const lines = normalized.split(/\n+/).map((l) => l.trim()).filter(Boolean);

    for (const line of lines) {
      if (items.length >= limit) break;

      if (line.includes("|")) {
        const [q, a, exp] = line.split("|").map((p) => p.trim());
        if (q && a) {
          items.push({
            title: truncateAtWordBoundary(q, 72),
            content: a,
            question: q,
            answer: a,
            explanation: exp || "Karta z pary Pytanie | Odpowiedź.",
            options: null,
            correctIndex: null
          });
          continue;
        }
      }

      const sents = line.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter((s) => s.length >= 24);
      for (const sent of sents) {
        if (items.length >= limit) break;
        const { title, body } = extractTitleAndBody(sent, items.length);
        items.push({
          title,
          content: body || sent,
          question: `Wyjaśnij własnymi słowami: ${title}?`,
          answer: body || sent,
          explanation: "Tryb fiszek (bez generowania testu A–D bez klucza AI).",
          options: null,
          correctIndex: null
        });
      }
    }

    return items;
  }

  async function chunkKnowledgeTextInternal({ cleanText, apiKey, onToast } = {}) {
    const text = String(cleanText || "").trim();
    if (!text) return [];
    const trimmedKey = String(apiKey || "").trim();

    if (!trimmedKey) {
      return buildLocalKnowledgeChunks(text);
    }

    const prompt = [
      "Jesteś ekspertem dydaktyki i projektowania mikro-lekcji. Podziel CAŁY poniższy oczyszczony tekst edukacyjny na krótkie, przyswajalne fragmenty wiedzy (chunki), aby student nie czytał ściany tekstu.",
      "Zasady:",
      "1. Nie pomijaj żadnej ważnej informacji merytorycznej z tekstu — pokryj cały materiał od początku do końca.",
      "2. Każdy chunk musi mieć zwięzły, konkretny tytuł (`title`, 2–7 słów, bez dwukropka na końcu) oraz krótką, klarowną treść (`content`, 1–3 zdania lub lista z punktorami `• `, po polsku). Nie powtarzaj tytułu na początku treści.",
      '3. Przykład dobrego chunku: {"title":"Model wielomagazynowy pamięci","content":"Model pamięci wielomagazynowej (Atkinson i Shiffrin, 1968) dzieli pamięć na sensoryczną, krótkotrwałą oraz długotrwałą."}',
      'Zwróć WYŁĄCZNIE poprawny JSON w schemacie: {"chunks":[{"title":"...","content":"..."}]}',
      "OCZYSZCZONY TEKST:",
      text.slice(0, 32000)
    ].join("\n\n");

    try {
      if (typeof onToast === "function") onToast("AI dzieli materiał na krótkie fragmenty wiedzy…", "info");
      const data = await callGeminiWithRetry(prompt, trimmedKey, onToast, "Gemini AI tworzy krótkie fragmenty wiedzy…");
      const list = Array.isArray(data.chunks) ? data.chunks : [];
      const mapped = list
        .filter((c) => c && String(c.content || "").trim())
        .map((c, idx) => {
          const title = truncateAtWordBoundary(String(c.title || `Zagadnienie ${idx + 1}`).replace(/[:•\-–—]+$/, "").trim(), 72);
          const content = stripDuplicateHeading(title, String(c.content || "").trim());
          return {
            id: `chunk-ai-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
            module: `Moduł ${Math.floor(idx / 5) + 1}`,
            title,
            content,
            mastered: false
          };
        });

      if (!mapped.length) throw new Error("AI nie zwróciło poprawnych fragmentów wiedzy.");
      return mapped;
    } catch (err) {
      console.warn("[Didici] Błąd podziału na chunki przez AI, użyto podziału lokalnego:", err);
      if (typeof onToast === "function") {
        onToast(`Błąd podziału AI (${err.message}) — użyto podziału lokalnego.`, "warning");
      }
      return buildLocalKnowledgeChunks(text);
    }
  }

  async function chunkKnowledgeText(options = {}) {
    return withAlchemistLoader("Przygotowujemy krótkie fragmenty wiedzy…", () => chunkKnowledgeTextInternal(options));
  }

  /* ===================================================================
     5. GENERATOR TESTÓW A–D (DLA KSIĄG ORAZ NOTATNIKA)
     =================================================================== */
  function shuffleOptionsWithAnswer(options, correctIndex) {
    if (!Array.isArray(options) || options.length !== 4) return null;
    const mapped = options.map((text, idx) => ({
      text: String(text || "").trim(),
      correct: idx === Number(correctIndex)
    }));
    if (mapped.some((o) => !o.text) || !mapped.some((o) => o.correct)) return null;

    for (let i = mapped.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [mapped[i], mapped[j]] = [mapped[j], mapped[i]];
    }
    return mapped;
  }

  async function generateQuizWithAIInternal({
    sourceText,
    count = 10,
    style = "zrozumienie",
    includeDates = false,
    includeNames = false,
    apiKey,
    onToast
  } = {}) {
    const text = String(sourceText || "").trim();
    const trimmedKey = String(apiKey || "").trim();
    if (!trimmedKey) {
      throw new Error("Brak klucza Gemini API. Wklej klucz w górnym pasku (przycisk „api”).");
    }
    if (!text) {
      throw new Error("Brak treści źródłowej do wygenerowania testu.");
    }

    const safeCount = Math.max(5, Math.min(50, Number(count) || 10));
    const dateRule = includeDates
      ? "TAK — możesz tworzyć pytania dotyczące dat, lat i okresów występujących w tekście."
      : "NIE — zakaz pytania wprost o datę lub rok jako odpowiedź; data może wystąpić wyłącznie jako kontekst w treści pytania.";
    const nameRule = includeNames
      ? "TAK — możesz tworzyć pytania o nazwiska autorów, badaczy lub postaci z tekstu."
      : "NIE — zakaz pytania wprost o nazwisko jako odpowiedź; nazwisko może wystąpić wyłącznie jako kontekst w treści pytania.";

    const prompt = [
      "Jesteś ekspertem dydaktyki akademickiej. Wygeneruj po polsku zestaw pytań testowych jednokrotnego wyboru (A–D) WYŁĄCZNIE na podstawie dostarczonego tekstu.",
      `Liczba pytań: dokładnie ${safeCount} (lub maksymalnie tyle, na ile pozwala materiał, jeśli tekst jest bardzo krótki).`,
      `Styl pytań: ${style}.`,
      `Daty: ${dateRule}`,
      `Nazwiska: ${nameRule}`,
      "Zasady opcji A–D:",
      "1. Dokładnie 4 warianty w tablicy `options` (1 poprawna odpowiedź pod `correctIndex` 0..3 + 3 wiarygodne dystraktory).",
      "2. Identyczna forma gramatyczna i zbliżona długość wszystkich 4 odpowiedzi — poprawna opcja nie może wyróżniać się długością ani stylem.",
      "3. Brak słów-pułapek typu 'zawsze', 'nigdy', 'wyłącznie' tylko w błędnych opcjach.",
      "4. Do każdego pytania dodaj krótkie, konkretne wyjaśnienie (`explanation`).",
      'Zwróć WYŁĄCZNIE poprawny JSON w schemacie: {"questions":[{"question":"...","options":["...","...","...","..."],"correctIndex":0,"explanation":"..."}]}',
      "MATERIAŁ ŹRÓDŁOWY:",
      text.slice(0, 32000)
    ].join("\n\n");

    if (typeof onToast === "function") onToast("Gemini AI przygotowuje pytania testowe A–D…", "info");
    const data = await callGeminiWithRetry(prompt, trimmedKey, onToast, "Gemini AI destyluje pytania…");
    const rawList = Array.isArray(data.questions) ? data.questions : [];

    const mapped = rawList
      .filter((q) => q && q.question && Array.isArray(q.options) && q.options.length === 4)
      .slice(0, safeCount)
      .map((q, idx) => {
        const correctIdx = Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex < 4 ? q.correctIndex : 0;
        const mcqOptions = shuffleOptionsWithAnswer(q.options, correctIdx);
        const correctText = mcqOptions ? (mcqOptions.find((o) => o.correct)?.text || q.options[correctIdx]) : q.options[correctIdx];
        return {
          id: `q-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
          question: String(q.question).trim(),
          mcqOptions,
          answer: String(correctText).trim(),
          explanation: String(q.explanation || "").trim()
        };
      })
      .filter((q) => Array.isArray(q.mcqOptions) && q.mcqOptions.length === 4);

    if (!mapped.length) {
      throw new Error("AI nie zwróciło poprawnych pytań A–D.");
    }
    return mapped;
  }

  async function generateQuizWithAI(options = {}) {
    return withAlchemistLoader("Gemini AI destyluje pytania…", () => generateQuizWithAIInternal(options));
  }

  /* ===================================================================
     6. FORMATOWANIE TESTU DO EKSPORTU PLIKU TEKSTOWEGO (.TXT)
     =================================================================== */
  function formatQuizAsTxt(quiz) {
    const letters = ["A", "B", "C", "D"];
    const lines = [];
    lines.push("DIDICI — TEST WIEDZY");
    lines.push(`Źródło: ${quiz.sourceTitle || "Materiał"}`);
    lines.push(`Data utworzenia: ${quiz.createdAt || new Date().toLocaleString("pl-PL")}`);
    lines.push(`Liczba pytań: ${(quiz.questions || []).length}`);
    lines.push("=".repeat(60));
    lines.push("");

    const keyLines = [];
    (quiz.questions || []).forEach((q, idx) => {
      const num = idx + 1;
      lines.push(`${num}. ${q.question}`);
      let correctLetter = "?";
      let correctText = q.answer || "";
      (q.mcqOptions || []).forEach((opt, oi) => {
        const L = letters[oi] || String(oi + 1);
        lines.push(`   ${L}) ${opt.text}`);
        if (opt.correct) {
          correctLetter = L;
          correctText = opt.text;
        }
      });
      lines.push("");

      let keyEntry = `${num}. ${correctLetter} — ${correctText}`;
      if (q.explanation) keyEntry += `\n   Wyjaśnienie: ${q.explanation}`;
      keyLines.push(keyEntry);
    });

    lines.push("=".repeat(60));
    lines.push("KLUCZ ODPOWIEDZI");
    lines.push("=".repeat(60));
    lines.push("");
    lines.push(...keyLines);
    lines.push("");

    return lines.join("\n");
  }

  window.Didici.PdfAI = {
    extractFromFile,
    cleanNoiseLocal,
    cleanNoiseWithAI,
    truncateAtWordBoundary,
    extractTitleAndBody,
    buildLocalKnowledgeChunks,
    buildFlashcardsFallback,
    chunkKnowledgeText,
    shuffleOptionsWithAnswer,
    generateQuizWithAI,
    formatQuizAsTxt
  };
})();
