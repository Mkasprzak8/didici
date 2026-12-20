"use strict";

/* =====================================================================
   DIDICI — MODUŁ PDF, ODSZUMIANIA I GENEROWANIA PYTAŃ EGZAMINACYJNYCH
   Plik: js/pdf-ai.js
   ===================================================================== */
window.DidiciPdfAI = (function () {
  const NOISE_RULES = [
    { re: /(zaliczeni|kolokw|egzamin|poprawk|próg\s+punkt|punktów|pkt\.?\b|ocen[ayęą]\s+\d|na\s+\d[.,]\d)/i, reason: "Zasady zaliczenia / egzamin" },
    { re: /(obecnoś|lista\s+obecności|nieobecnoś|spóźnieni|frekwencj)/i, reason: "Obecność na zajęciach" },
    { re: /(sylabus|harmonogram|dyżur|konsultacj|prowadząc|e-?mail|@|teams|moodle|usos|sala\s+\d|link\s+do|ogłoszeni)/i, reason: "Informacja organizacyjna" },
    { re: /(żart|dowcip|suchar|kawał|haha|hehe|hihi|dygresj|mój\s+kot|kawę|żartował)/i, reason: "Żart / dygresja" },
    { re: /(nie\s+będzie\s+na\s+egzaminie|to\s+nie\s+wchodzi|przerwa\s+\d|do\s+zobaczenia|życzę\s+powodzenia|dziękuję\s+za\s+uwagę|na\s+następnych\s+zajęciach|slajd\s+\d)/i, reason: "Komunikat poboczny wykładu" }
  ];

  const POLISH_STOPWORDS = new Set([
    "oraz", "jest", "są", "jako", "przez", "który", "która", "które", "których", "tego", "tym",
    "tylko", "bardzo", "wtedy", "gdzie", "kiedy", "ponieważ", "dlatego", "również", "czyli",
    "może", "mogą", "będzie", "było", "była", "były", "między", "przed", "ponad", "podczas",
    "według", "sprawę", "wielu", "własny", "własne", "jednak", "zatem", "właśnie", "często",
    "także", "taki", "takie", "sobie", "swoje", "swoich", "każdy", "należy", "polega"
  ]);

  /* -------------------------------------------------------------------
     1. LOKALNE ODSZUMIANIE I WYKRYWANIE TEMATU
     ------------------------------------------------------------------- */
  function cleanNoiseAndExtractTopic(rawText) {
    const normalized = String(rawText || "").replace(/\r\n/g, "\n").trim();
    if (!normalized) {
      return {
        rawText: "",
        cleanText: "",
        detectedTopic: "Brak materiału",
        detectedScope: "Wklej tekst lub wgraj plik PDF.",
        removedItems: []
      };
    }

    const rawChunks = normalized
      .split(/\n{2,}|\n/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const kept = [];
    const removedItems = [];

    for (const chunk of rawChunks) {
      if (chunk.includes("|") && chunk.split("|").length >= 2) {
        kept.push(chunk);
        continue;
      }
      let hitReason = null;
      for (const rule of NOISE_RULES) {
        if (rule.re.test(chunk)) {
          hitReason = rule.reason;
          break;
        }
      }
      if (hitReason) {
        removedItems.push({ text: chunk, reason: hitReason });
      } else if (chunk.length >= 16) {
        kept.push(chunk);
      }
    }

    const cleanText = kept.length > 0 ? kept.join("\n\n") : normalized;

    const freq = {};
    const words = cleanText
      .toLowerCase()
      .replace(/[^a-ząćęłńóśźż0-9\s-]/gi, " ")
      .split(/\s+/);

    for (const w of words) {
      if (w.length < 5 || POLISH_STOPWORDS.has(w) || /^\d+$/.test(w)) continue;
      freq[w] = (freq[w] || 0) + 1;
    }

    const topKeywords = Object.entries(freq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([w]) => w);

    const firstTitleHint = kept[0]
      ? kept[0].replace(/\|.*$/, "").split(/[.!?]/)[0].slice(0, 72).trim()
      : "Materiał źródłowy";

    const detectedTopic = topKeywords.length > 0
      ? topKeywords.slice(0, 2).map((k) => k[0].toUpperCase() + k.slice(1)).join(" i ")
      : firstTitleHint;

    const detectedScope = topKeywords.length > 0
      ? `Kluczowe wątki: ${topKeywords.join(", ")} (${kept.length} akapitów merytorycznych)`
      : `${kept.length} fragmentów merytorycznych`;

    return {
      rawText: normalized,
      cleanText,
      detectedTopic,
      detectedScope,
      removedItems
    };
  }

  function detectDateInText(text) {
    const mRange = text.match(/(1[0-9]{3}|20[0-9]{2})\s*[–-]\s*(1[0-9]{3}|20[0-9]{2})/);
    if (mRange) return mRange[0];
    const mYear = text.match(/(^|[^0-9])(1[0-9]{3}|20[0-9]{2})(\s*r\.?)?([^0-9]|$)/i);
    if (mYear) return mYear[2];
    const mCent = text.match(/\b([IVXLCDM]{1,5})\s*w\./);
    if (mCent) return `${mCent[1]} w.`;
    return null;
  }

  function detectPersonNameInText(text) {
    const regex = /([A-ZĄĆĘŁŃÓŚŹŻ][a-ząćęłńóśźż]{2,}\s+[A-ZĄĆĘŁŃÓŚŹŻ][a-ząćęłńóśźż]{2,})/g;
    const blacklist = /^(Model|Prawo|Efekt|Zestaw|Moduł|Teoria|Pamięć|Krzywa|Układ|Rozdział|Uwaga|Kontakt|Przerwa|Dwie|Złote|Sceptyczny|Wprowadzenie|Historia|Psychologia|Pytanie|Odpowiedź)/;
    let match;
    while ((match = regex.exec(text)) !== null) {
      const candidate = match[1].trim();
      if (!blacklist.test(candidate)) return candidate;
    }
    return null;
  }

  function shortenTitleFromSentence(sentence) {
    const cleaned = sentence.replace(/\(.*?\)/g, "").replace(/\s+/g, " ").trim();
    const words = cleaned.split(" ").slice(0, 5).join(" ");
    return words.length > 48 ? words.slice(0, 45) + "…" : words;
  }

  function removeParentheticalTerm(text, term) {
    if (!term) return text;
    const esc = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return text
      .replace(new RegExp(`\\(\\s*${esc}(\\s*r\\.?)?\\s*\\)`, "gi"), "")
      .replace(new RegExp(esc, "gi"), "…")
      .replace(/\s{2,}/g, " ")
      .trim();
  }

  /* -------------------------------------------------------------------
     2. SILNIK LOKALNY (BEZ KLUCZA API — BEZPIECZNE FISZKI)
     ------------------------------------------------------------------- */
  function generateStudyDeckLocal(cleaningReport, options) {
    const limit = Math.max(5, Math.min(50, Number(options.limit) || 12));
    const style = options.style || "zrozumienie";
    const includeDates = !!options.includeDates;
    const includeNames = !!options.includeNames;

    const lines = cleaningReport.cleanText.split(/\n+/).map((l) => l.trim()).filter(Boolean);
    const manualCards = [];
    const rawSentences = [];

    for (const line of lines) {
      if (line.includes("|")) {
        const parts = line.split("|").map((p) => p.trim());
        if (parts.length >= 2 && parts[0] && parts[1]) {
          manualCards.push({
            title: parts[0].length > 52 ? parts[0].slice(0, 49) + "…" : parts[0],
            content: `${parts[0]} — ${parts[1]}${parts[2] ? " (" + parts[2] + ")" : ""}`,
            question: parts[0],
            answer: parts[1],
            explanation: parts[2] || "Karta utworzona bezpośrednio z wprowadzonej pary Pytanie | Odpowiedź.",
            options: null,
            correctIndex: 0
          });
          continue;
        }
      }
      const sents = line.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter((s) => s.length >= 24);
      if (sents.length > 0) rawSentences.push(...sents);
      else if (line.length >= 24) rawSentences.push(line);
    }

    const scored = rawSentences.map((text, idx) => {
      let score = 0;
      if (/(polega na|oznacza|jest|dzielimy|składa się|powoduje|wykazał|sformułował|opisał|wprowadził|definicja|zjawisko)/i.test(text)) score += 3;
      if (detectDateInText(text)) score += includeDates ? 3 : 1;
      if (detectPersonNameInText(text)) score += includeNames ? 3 : 1;
      if (text.length >= 45 && text.length <= 240) score += 2;
      if (/\d/.test(text)) score += 1;
      return { text, idx, score };
    });

    const chosenSents = scored
      .sort((a, b) => b.score - a.score || a.idx - b.idx)
      .slice(0, Math.max(0, limit - manualCards.length))
      .sort((a, b) => a.idx - b.idx)
      .map((x) => x.text);

    const generated = [...manualCards];

    chosenSents.forEach((sent, i) => {
      const dateFound = detectDateInText(sent);
      const nameFound = detectPersonNameInText(sent);
      const isDef = sent.match(/^([^,.()]{3,52}?)\s+(polega na|oznacza|to|jest|obejmuje|składa się z|dzielimy na)\s+(.+)$/i);

      let question = "";
      let answer = "";
      let explanation = sent;

      if (includeDates && dateFound && i % 2 === 0) {
        const masked = removeParentheticalTerm(sent, dateFound);
        question = `W którym roku lub okresie miało miejsce wydarzenie/odkrycie opisane jako: „${masked.slice(0, 145)}”?`;
        answer = dateFound;
        explanation = `W materiale źródłowym: ${sent}`;
      } else if (includeNames && nameFound && i % 2 === 1) {
        const masked = removeParentheticalTerm(sent, nameFound);
        question = `Kto odpowiada za koncepcję lub odkrycie opisane jako: „${masked.slice(0, 145)}”?`;
        answer = nameFound;
        explanation = `Postać wskazana w materiale: ${nameFound}.`;
      } else {
        const contextBits = [];
        if (!includeDates && dateFound) contextBits.push(`${dateFound}${/^\d{4}$/.test(dateFound) ? " r." : ""}`);
        if (!includeNames && nameFound) contextBits.push(nameFound);
        const ctxSuffix = contextBits.length > 0 ? ` (${contextBits.join(", ")})` : "";

        if (isDef) {
          const subj = isDef[1].replace(/\(.*?\)/g, "").trim();
          const predicate = isDef[2].toLowerCase();
          const body = isDef[3].replace(/\.$/, "").trim();
          if (style === "definicje") question = `Czym jest lub co oznacza: ${subj}${ctxSuffix}?`;
          else if (style === "zastosowanie") question = `Jakie znaczenie lub działanie ma zagadnienie „${subj}”${ctxSuffix}?`;
          else question = `Na czym polega lub co wyjaśnia „${subj}”${ctxSuffix}?`;
          answer = body.length > 150 ? body.slice(0, 147) + "…" : body;
          explanation = `Kluczowy związek: ${subj} ${predicate} ${body}.`;
        } else {
          const cleanSent = sent.replace(/\.$/, "");
          const splitParts = cleanSent.split(/,|—|:/);
          if (splitParts.length >= 2 && splitParts[1].trim().length >= 16) {
            const head = splitParts[0].replace(/\(.*?\)/g, "").trim();
            const tail = splitParts.slice(1).join(",").trim();
            question = style === "zastosowanie"
              ? `Co wynika z faktu opisanego dla zagadnienia „${head}”${ctxSuffix}?`
              : `Jak materiał wyjaśnia kwestię: „${head}”${ctxSuffix}?`;
            answer = tail.length > 150 ? tail.slice(0, 147) + "…" : tail;
          } else {
            const topicLabel = shortenTitleFromSentence(sent);
            question = style === "definicje"
              ? `Jak zdefiniujesz lub streścisz pojęcie „${topicLabel}”${ctxSuffix}?`
              : `Jaki jest główny wniosek dotyczący: „${topicLabel}”${ctxSuffix}?`;
            answer = cleanSent.length > 150 ? cleanSent.slice(0, 147) + "…" : cleanSent;
          }
          explanation = "Na podstawie oczyszczonego fragmentu materiału (tryb lokalny).";
        }
      }

      generated.push({
        title: shortenTitleFromSentence(sent),
        content: sent,
        question,
        answer,
        explanation,
        options: null,
        correctIndex: 0
      });
    });

    return generated.slice(0, limit).map((card, idx) => ({
      id: `c-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      module: `Moduł ${Math.floor(idx / 6) + 1}`,
      title: card.title || `Zagadnienie #${idx + 1}`,
      content: card.content,
      question: card.question,
      answer: card.answer,
      explanation: card.explanation,
      options: null, // brak sztucznie wycinanych dystraktorów — w trybie lokalnym zalecane są Fiszki
      correctIndex: 0,
      generatedBy: "local",
      mastered: false
    }));
  }

  /* -------------------------------------------------------------------
     3. GEMINI API — ODSZUMIANIE + PYTANIA EGZAMINACYJNE A–D (POPRAWNA GRAMATYKA)
     ------------------------------------------------------------------- */
  async function generateStudyDeckGemini(apiKey, cleaningReport, options) {
    const limit = Math.max(5, Math.min(50, Number(options.limit) || 12));
    const dateRule = options.includeDates
      ? "TAK — część pytań może pytać wprost o konkretną datę, rok lub okres (wszystkie 4 opcje A–D muszą być wtedy realistycznymi datami z tej samej epoki)."
      : "NIE — zabrania się pytać wprost o samą datę/rok. Jeśli w tekście jest data, używaj jej wyłącznie jako kontekstu w treści pytania (np. „W modelu opublikowanym w 1968 r.…”), nigdy jako odpowiedzi.";
    const nameRule = options.includeNames
      ? "TAK — część pytań może pytać wprost o konkretne nazwisko/badacza (wszystkie 4 opcje A–D muszą być wtedy realistycznymi nazwiskami z tej samej dziedziny)."
      : "NIE — zabrania się pytać wprost o samo nazwisko/postać. Nazwisko może pojawiać się wyłącznie jako kontekst w treści pytania, nigdy jako odpowiedź.";

    const sourceText = (cleaningReport.rawText || cleaningReport.cleanText || "").slice(0, 22000);

    const prompt = [
      "Jesteś wymagającym wykładowcą akademickim i autorem pytań egzaminacyjnych. Odpowiadaj WYŁĄCZNIE poprawną polszczyzną w formacie JSON.",
      "",
      "ETAP A — ODSZUMIANIE I ZAKRES:",
      "1. Zidentyfikuj główny temat (`detectedTopic`) i zakres merytoryczny (`detectedScope`).",
      "2. Odrzuć cały szum niemerytoryczny: zasady zaliczenia, punktację, obecność, terminy kolokwiów, ogłoszenia organizacyjne, żarty, dygresje, literaturę i podziękowania.",
      "3. Wypisz odrzucone fragmenty w `removedItems` jako obiekty `{ text, reason }` oraz zwróć oczyszczony tekst merytoryczny w `cleanText`.",
      "",
      `ETAP B — BAZA PYTAŃ EGZAMINACYJNYCH (od 5 do maksymalnie ${limit} pozycji):`,
      `Charakter pytań: ${options.style}.`,
      `Zasada dotycząca DAT: ${dateRule}`,
      `Zasada dotycząca NAZWISK: ${nameRule}`,
      "",
      "RYGORYSTYCZNE ZASADY TWORZENIA 4 ODPOWIEDZI A–D (`options` + `correctIndex`):",
      "1. ZGODNOŚĆ GRAMATYCZNA I SKŁADNIOWA: Wszystkie 4 warianty w `options` MUSZĄ pasować do pytania w tym samym przypadku, liczbie, rodzaju i czasie gramatycznym. Jeśli pytanie pyta „Dlaczego…?”, wszystkie 4 opcje muszą być zdaniami przyczynowymi w identycznej formie. Jeśli pytanie kończy się „…prowadzi do:”, wszystkie 4 opcje muszą być w dopełniaczu.",
      "2. ZBLIŻONA DŁUGOŚĆ I STYL: Poprawna odpowiedź NIE MOŻE być wyraźnie dłuższa, bardziej szczegółowa ani bardziej „naukowa” niż 3 błędne odpowiedzi.",
      "3. WIARYGODNOŚĆ EGZAMINACYJNA: 3 błędne odpowiedzi (dystraktory) muszą być realistycznymi błędami studentów: pomyleniem pojęć pokrewnych, odwróceniem zależności przyczynowo-skutkowej lub prawdziwymi faktami z tekstu, które jednak nie odpowiadają na zadane pytanie. ZAKAZ tworzenia odpowiedzi absurdalnych lub kopiowania losowych zdań.",
      "4. BRAK SŁÓW-PUŁAPEK: Nie używaj słów absolutnych („zawsze”, „nigdy”, „wyłącznie”) tylko w błędnych opcjach i nie powtarzaj rzadkich słów z pytania wyłącznie w poprawnej odpowiedzi.",
      "5. ZWRÓĆ DOKŁADNIE 4 stringi w `options` oraz `correctIndex` (liczba całkowita 0, 1, 2 lub 3). Pole `answer` musi być identyczne z `options[correctIndex]`.",
      "",
      "SCHEMAT JSON:",
      "{",
      '  "detectedTopic": "string",',
      '  "detectedScope": "string",',
      '  "cleanText": "string",',
      '  "removedItems": [{ "text": "string", "reason": "string" }],',
      '  "items": [{',
      '    "title": "krótki tytuł zagadnienia (do 6 słów)",',
      '    "content": "2–3 zdania pigułki wiedzy do czytania w Grimuarze",',
      '    "question": "jasne pytanie egzaminacyjne",',
      '    "options": ["wariant 1", "wariant 2", "wariant 3", "wariant 4"],',
      '    "correctIndex": 0,',
      '    "answer": "dokładna treść poprawnej opcji",',
      '    "explanation": "1–2 zdania wyjaśnienia dydaktycznego"',
      "  }]",
      "}",
      "",
      "--- MATERIAŁ ŹRÓDŁOWY ---",
      sourceText
    ].join("\n");

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${encodeURIComponent(apiKey.trim())}`;
    const body = {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.35
      }
    };

    let lastError = null;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const resp = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body)
        });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const data = await resp.json();
        const rawTxt = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
        const cleanJson = rawTxt.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
        const parsed = JSON.parse(cleanJson);

        if (!parsed || !Array.isArray(parsed.items) || parsed.items.length === 0) {
          throw new Error("Pusta odpowiedź AI");
        }

        // Aktualizujemy raport oczyszczania wynikami z AI
        if (parsed.detectedTopic) cleaningReport.detectedTopic = String(parsed.detectedTopic);
        if (parsed.detectedScope) cleaningReport.detectedScope = String(parsed.detectedScope);
        if (parsed.cleanText && String(parsed.cleanText).trim().length > 20) {
          cleaningReport.cleanText = String(parsed.cleanText).trim();
        }
        if (Array.isArray(parsed.removedItems) && parsed.removedItems.length > 0) {
          cleaningReport.removedItems = parsed.removedItems
            .filter((r) => r && r.text)
            .map((r) => ({ text: String(r.text), reason: String(r.reason || "Szum informacyjny") }));
        }

        return parsed.items.slice(0, limit).map((it, idx) => {
          const validOptions = Array.isArray(it.options)
            ? it.options.map((o) => String(o || "").trim()).filter(Boolean)
            : [];
          const hasFour = validOptions.length === 4;
          const ci = Number.isInteger(it.correctIndex) && it.correctIndex >= 0 && it.correctIndex < 4
            ? it.correctIndex
            : 0;
          const answerText = hasFour ? validOptions[ci] : String(it.answer || "");

          return {
            id: `ai-${Date.now()}-${idx}`,
            module: `Moduł ${Math.floor(idx / 6) + 1}`,
            title: String(it.title || `Zagadnienie #${idx + 1}`),
            content: String(it.content || answerText || ""),
            question: String(it.question || ""),
            answer: answerText,
            explanation: String(it.explanation || ""),
            options: hasFour ? validOptions : null,
            correctIndex: hasFour ? ci : 0,
            generatedBy: "gemini",
            mastered: false
          };
        });
      } catch (err) {
        lastError = err;
        await new Promise((r) => setTimeout(r, 700 * (attempt + 1)));
      }
    }
    throw lastError || new Error("Błąd komunikacji z Gemini API");
  }

  /* -------------------------------------------------------------------
     4. EKSTRAKCJA PDF PO STRONIE PRZEGLĄDARKI (PDF.js)
     ------------------------------------------------------------------- */
  async function extractTextFromPdfArrayBuffer(arrayBuffer) {
    if (!window.pdfjsLib) {
      throw new Error("Biblioteka PDF.js nie jest jeszcze dostępna (sprawdź połączenie z siecią). Możesz wkleić tekst ręcznie.");
    }
    try {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
    } catch (e) {}

    const loadingTask = window.pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    const numPages = pdf.numPages;
    const pagesText = [];

    for (let i = 1; i <= numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const pageLines = [];
      let lastY = null;
      let lineBuf = [];
      for (const item of content.items) {
        const y = item.transform ? Math.round(item.transform[5]) : null;
        if (lastY !== null && y !== null && Math.abs(y - lastY) > 6) {
          pageLines.push(lineBuf.join(" ").trim());
          lineBuf = [];
        }
        lineBuf.push(item.str);
        lastY = y;
      }
      if (lineBuf.length) pageLines.push(lineBuf.join(" ").trim());
      pagesText.push(pageLines.join("\n"));
    }
    return {
      numPages,
      text: pagesText.join("\n\n").trim()
    };
  }

  /* -------------------------------------------------------------------
     5. BUDOWANIE OPCJI A–D (PRIORYTET DLA DOPASOWANYCH ODPOWIEDZI AI)
     ------------------------------------------------------------------- */
  function buildMcqOptions(targetCard, allCards) {
    // 1. Jeśli karta ma własne 4 odpowiedzi dopasowane gramatycznie (AI lub preloaded) — tasujemy TYLKO je!
    if (Array.isArray(targetCard.options) && targetCard.options.length === 4) {
      const ci = Number.isInteger(targetCard.correctIndex) && targetCard.correctIndex >= 0 && targetCard.correctIndex < 4
        ? targetCard.correctIndex
        : 0;
      const mapped = targetCard.options.map((text, idx) => ({
        text: String(text),
        correct: idx === ci
      }));
      return mapped.sort(() => Math.random() - 0.5);
    }

    // 2. Zapasowy fallback (tylko gdy użytkownik ręcznie przełączy lokalny zestaw z Fiszek na A–D)
    const targetAns = String(targetCard.answer || "").trim();
    const targetIsYear = /^(1[0-9]{3}|20[0-9]{2}|[IVXLCDM]+\s*w\.)$/.test(targetAns);

    const pool = (allCards || [])
      .filter((c) => c.id !== targetCard.id && String(c.answer || "").trim() !== targetAns)
      .map((c) => String(c.answer || "").trim())
      .filter((a) => a.length > 0);

    const uniquePool = [...new Set(pool)];
    const distractors = [];

    const typed = uniquePool.filter((a) =>
      targetIsYear ? /^(1[0-9]{3}|20[0-9]{2}|[IVXLCDM]+\s*w\.)$/.test(a) : !/^(1[0-9]{3}|20[0-9]{2})$/.test(a)
    );
    [...typed].sort(() => Math.random() - 0.5).forEach((a) => {
      if (distractors.length < 3) distractors.push(a);
    });

    uniquePool.filter((a) => !distractors.includes(a)).sort(() => Math.random() - 0.5).forEach((a) => {
      if (distractors.length < 3) distractors.push(a);
    });

    const yearFallbacks = ["1492", "1648", "1789", "1815", "1918", "1945"];
    const textFallbacks = [
      "Odnosi się do innego zjawiska opisanego w materiale.",
      "Opisuje zależność odwrotną do przedstawionej w źródle.",
      "Dotyczy pobocznego procesu niezwiązanego z tym pytaniem."
    ];
    const fb = targetIsYear
      ? yearFallbacks.filter((y) => y !== targetAns && !distractors.includes(y))
      : textFallbacks;
    for (const item of fb) {
      if (distractors.length >= 3) break;
      if (item !== targetAns && !distractors.includes(item)) distractors.push(item);
    }

    return [
      { text: targetAns, correct: true },
      ...distractors.slice(0, 3).map((d) => ({ text: d, correct: false }))
    ].sort(() => Math.random() - 0.5);
  }

  return {
    cleanNoiseAndExtractTopic,
    generateStudyDeckLocal,
    generateStudyDeckGemini,
    extractTextFromPdfArrayBuffer,
    buildMcqOptions
  };
})();
