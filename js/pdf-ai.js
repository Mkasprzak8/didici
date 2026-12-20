"use strict";

window.Didici = window.Didici || {};

(function () {
  // Adres workera PDF.js oraz lista stabilnych modeli Gemini (z zapasem w razie 404)
  const PDF_WORKER_URL = ["https:", "", "cdnjs.cloudflare.com", "ajax", "libs", "pdf.js", "3.11.174", "pdf.worker.min.js"].join("/");
  const GEMINI_MODELS = ["gemini-2.5-flash", "gemini-2.0-flash"];

  // Wzorce szumu organizacyjnego usuwanego podczas lokalnego czyszczenia tekstu
  const NOISE_PATTERNS = [
    { reason: "Zasady zaliczenia / egzamin", rx: /\b(kolokwium|zaliczeni[aeu]|punktacj|procent|%\s*punkt|obecnoś[ćc]|frekwencj|termin\s+egzamin|poprawk|ocen[ay]\s+końcow|warunkiem\s+zaliczenia)\b/i },
    { reason: "Ogłoszenie organizacyjne", rx: /\b(uwaga\s+organizacyjna|przerwa\s+\d+|do\s+zobaczenia|następnych\s+zajęciach|konsultacj|dyżur|sala\s+\d+|godz\.\s*\d+|proszę\s+o\s+przesłanie|mail|e-?mail|teams|moodle)\b/i },
    { reason: "Literatura / bibliografia", rx: /^(bibliografia|literatura(\s+podstawowa|\s+uzupełniająca)?|źródła|polecane\s+lektury)\b/i },
    { reason: "Numeracja slajdu / strony", rx: /^(slajd|strona|str\.|page)\s*\d+(\s*\/\s*\d+)?$/i }
  ];

  /**
   * Odczytuje tekst z przesłanego pliku PDF lub TXT.
   */
  async function extractFromFile(file) {
    if (!file) throw new Error("Nie wybrano pliku.");
    const name = file.name || "";
    const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(name);
    const isTxt = file.type.startsWith("text/") || /\.txt$/i.test(name);

    if (isTxt) {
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
  }

  /**
   * Lokalnie odfiltrowuje fragmenty organizacyjne i zbyt krótkie nagłówki.
   */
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
    const detectedTopic = firstSentence.length > 65 ? firstSentence.slice(0, 62) + "…" : firstSentence;

    return {
      detectedTopic: detectedTopic || "Materiał do nauki",
      detectedScope: `Zachowano ${kept.length || blocks.length} fragmentów merytorycznych`,
      removedItems,
      rawText: raw,
      cleanText
    };
  }

  /**
   * Tasuje opcje odpowiedzi A–D z zachowaniem flagi poprawnej odpowiedzi.
   */
  function shuffleOptionsWithAnswer(options, correctIndex) {
    if (!Array.isArray(options) || options.length < 2) return null;
    const mapped = options.map((text, idx) => ({
      text: String(text || "").trim(),
      correct: idx === correctIndex
    }));
    for (let i = mapped.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [mapped[i], mapped[j]] = [mapped[j], mapped[i]];
    }
    return mapped;
  }

  /**
   * Buduje podstawowe fiszki lokalnie (tryb awaryjny lub bez klucza API).
   */
  function buildLocalFlashcards(cleanText, limit) {
    const paragraphs = cleanText
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter((p) => p.length >= 20);

    const source = paragraphs.length ? paragraphs : [cleanText];
    const capped = source.slice(0, Math.max(1, Math.min(50, limit || 12)));

    return capped.map((chunk, idx) => {
      const sentences = chunk.split(/(?<=[.!?])\s+/).filter(Boolean);
      const lead = sentences[0] || chunk;
      const titleWords = lead.replace(/[()[\]]/g, "").split(/\s+/).slice(0, 6).join(" ");
      const title = titleWords.length > 52 ? titleWords.slice(0, 49) + "…" : titleWords;

      return {
        id: `card-${Date.now()}-${idx}`,
        module: `Moduł ${Math.floor(idx / 5) + 1}`,
        title: title || `Zagadnienie ${idx + 1}`,
        content: chunk,
        question: `Wyjaśnij zagadnienie: ${title}?`,
        answer: chunk,
        explanation: "Fiszka wygenerowana lokalnie na podstawie oczyszczonego materiału.",
        mastered: false
      };
    });
  }

  /**
   * Wysyła zapytanie do Gemini API, próbując kolejno skonfigurowanych modeli.
   */
  async function callGeminiWithRetry(prompt, apiKey, onToast) {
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
        "v1beta", "models", `${model}:generateContent?key=${encodeURIComponent(apiKey)}`
      ].join("/");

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
          if (res.status === 404) continue;
          throw lastError;
        }
        const json = await res.json();
        const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) throw new Error("Pusta odpowiedź z Gemini API.");
        return JSON.parse(text);
      } catch (err) {
        lastError = err;
      }
    }
    throw lastError || new Error("Nieznany błąd połączenia z Gemini API.");
  }

  /**
   * Czyści materiał i generuje talię pytań A–D przez Gemini AI (lub fiszki lokalne).
   */
  async function cleanAndGenerateDeck({ rawText, apiKey, limit = 12, style = "zrozumienie", includeDates = false, includeNames = false, onToast } = {}) {
    const localReport = cleanNoiseLocal(rawText);
    const trimmedKey = String(apiKey || "").trim();

    if (!trimmedKey) {
      if (typeof onToast === "function") {
        onToast("Brak klucza Gemini API — utworzono zestaw w trybie Fiszek (pytania A–D wymagają klucza AI).", "info");
      }
      return {
        mode: "flashcard-only",
        cleaningReport: localReport,
        cards: buildLocalFlashcards(localReport.cleanText, limit)
      };
    }

    const prompt = [
      "Jesteś ekspertem dydaktyki akademickiej. Przeanalizuj poniższy tekst po polsku i zwróć WYŁĄCZNIE poprawny JSON.",
      `Wygeneruj maksymalnie ${Math.max(5, Math.min(50, limit))} kart nauki w stylu: ${style}.`,
      `Pytania o daty: ${includeDates ? "TAK" : "NIE (data może być tylko kontekstem w pytaniu, nigdy odpowiedzią)"}.`,
      `Pytania o nazwiska: ${includeNames ? "TAK" : "NIE (nazwisko może być tylko kontekstem w pytaniu, nigdy odpowiedzią)"}.`,
      "Zasady odpowiedzi A-D: dokładnie 4 warianty (1 poprawny + 3 wiarygodne dystraktory), identyczna forma gramatyczna i zbliżona długość wszystkich 4 opcji, brak słów-pułapek.",
      'Wymagany schemat JSON: {"cleaningReport":{"detectedTopic":"...","detectedScope":"...","removedItems":[{"reason":"...","text":"..."}],"cleanText":"..."},"cards":[{"title":"...","content":"...","question":"...","options":["A","B","C","D"],"correctIndex":0,"explanation":"..."}]}',
      "TEKST ŹRÓDŁOWY:",
      rawText.slice(0, 28000)
    ].join("\n\n");

    try {
      if (typeof onToast === "function") onToast("Odszumianie i generowanie pytań przez Gemini AI…", "info");
      const data = await callGeminiWithRetry(prompt, trimmedKey, onToast);

      const aiCards = Array.isArray(data.cards) ? data.cards : [];
      const mappedCards = aiCards
        .filter((c) => c && c.question && Array.isArray(c.options) && c.options.length === 4)
        .map((c, idx) => {
          const correctIdx = Number.isInteger(c.correctIndex) && c.correctIndex >= 0 && c.correctIndex < 4 ? c.correctIndex : 0;
          const mcqOptions = shuffleOptionsWithAnswer(c.options, correctIdx);
          return {
            id: `ai-${Date.now()}-${idx}`,
            module: `Moduł ${Math.floor(idx / 5) + 1}`,
            title: String(c.title || `Zagadnienie ${idx + 1}`),
            content: String(c.content || c.explanation || c.options[correctIdx]),
            question: String(c.question),
            answer: String(c.options[correctIdx]),
            explanation: String(c.explanation || ""),
            mcqOptions,
            mastered: false
          };
        });

      if (!mappedCards.length) throw new Error("AI nie zwróciło poprawnych pytań.");

      const report = data.cleaningReport
        ? {
            detectedTopic: data.cleaningReport.detectedTopic || localReport.detectedTopic,
            detectedScope: data.cleaningReport.detectedScope || localReport.detectedScope,
            removedItems: Array.isArray(data.cleaningReport.removedItems) ? data.cleaningReport.removedItems : localReport.removedItems,
            rawText: localReport.rawText,
            cleanText: data.cleaningReport.cleanText || localReport.cleanText
          }
        : localReport;

      if (typeof onToast === "function") onToast(`Utworzono ${mappedCards.length} pytań egzaminacyjnych A–D.`, "success");
      return { mode: "mcq", cleaningReport: report, cards: mappedCards };
    } catch (err) {
      console.warn("[Didici] Błąd Gemini API, przełączam na tryb lokalny:", err);
      if (typeof onToast === "function") {
        onToast(`Błąd Gemini API (${err.message}) — przełączono na Fiszki.`, "warning");
      }
      return {
        mode: "flashcard-only",
        cleaningReport: localReport,
        cards: buildLocalFlashcards(localReport.cleanText, limit)
      };
    }
  }

  window.Didici.PdfAI = {
    extractFromFile,
    cleanNoiseLocal,
    shuffleOptionsWithAnswer,
    cleanAndGenerateDeck
  };
})();
