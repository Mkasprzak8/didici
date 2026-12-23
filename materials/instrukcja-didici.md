---
id: gh-instrukcja-didici
shelf: Podstawy Didici
title: Instrukcja obsługi Didici
---

## 1. Znaczenie nazwy „Didici”
Nazwa pochodzi od łacińskiego czasownika oznaczającego **„nauczyłem się; przyswoiłem wiedzę”**.

## 2. Cztery główne zakładki aplikacji
Górny pasek dzieli aplikację na cztery moduły:
- **Pracownia** — nauka, fiszki i quizy
- **Kolekcja** — zdobyte okazy
- **Biblioteka / Wgraj materiał** — księgi i pliki PDF
- **Notatki** — zapisane najważniejsze fragmenty

## 3. Dźwięk i klucz Gemini API
- **Dźwięk (prawy górny róg):** pozwala włączać lub wyłączać efekty UI oraz wybrać tło dźwiękowe:
  - *Cisza*
  - *Deszcz*
  - *Kominek*
- **Klucz Gemini API (obok nawigacji):** pozwala dodać własny klucz (zapisywany wyłącznie lokalnie w przeglądarce) do generowania zaawansowanych quizów AI.

## 4. Wgrywanie materiałów i oczyszczanie szumu
W **Bibliotece** możesz wgrać plik PDF (przetwarzany w 100% lokalnie w przeglądarce) albo wkleić surowy tekst.

Silnik aplikacji automatycznie odfiltrowuje szum z wykładów, taki jak:
- zasady zaliczenia i punkty
- obecność
- ogłoszenia
- żarty prowadzącego

## 5. Konfiguracja testu w Bibliotece
Podczas tworzenia quizu ustawiasz:
- **liczbę pytań** — od 5 do 50
- **przełączniki Tak/Nie** dla pytań o daty i nazwiska (wybranie **Nie** sprawia, że daty pojawiają się wyłącznie jako kontekst, a nie cel pytania)

## 6. Start sesji w Pracowni
1. Wybierz **księgę** oraz jedną z 4 półek kolekcji (*Rośliny*, *Minerały*, *Motyle*, *Grzyby*), sprawdzając boks **„Następny możliwy okaz”**.
2. Z ekranu startowego uruchom **Fazę 1** (Czytanie lub Fiszki) albo przejdź od razu do **Fazy 2** (Quiz A–D).

## 7. Faza 1: Tryb Czytania (zbieranie esencji)
Materiał jest podzielony na krótkie karty:
- kliknięcie **Didici** zalicza kartę, dodaje kroplę esencji i wysyła złote iskry do kociołka
- strzałki służą do swobodnego przeglądania materiału bez zaliczania

## 8. Faza 1: Tryb Fiszek (aktywne przypominanie)
1. Najpierw wyświetla się samo hasło (**awers**).
2. Kliknięcie karty lub naciśnięcie **Spacji** odsłania pełną treść.
3. Po odsłonięciu wybierasz jedną z dwóch opcji:
  - **Didici (Umiem)** — zalicza kartę
  - **Powtórz później** — przesuwa kartę na koniec kolejki bez żadnej kary

## 9. Złote Pióro i zakładka Notatki
Ikona **Złotego Pióra** w rogu karty przypina trudny lub ważny fragment do zakładki *Notatki*.

W zakładce *Notatki* możesz:
- kopiować i usuwać zapisane wpisy
- kliknąć **Test z notatek**, aby wygenerować quiz wyłącznie z oznaczonych kart

## 10. Faza 2: Quiz (Transmutacja) i brak kar za błędy
Quiz składa się z pytań wielokrotnego wyboru (**A–D**).

Błędna odpowiedź nie zeruje paska ani nie odbiera punktów:
- z kociołka ulatuje fioletowy dym (*„puf!”*)
- pytanie wraca na koniec kolejki, aż zostanie opanowane

## 11. Płomień, Kamienie Milowe i Gwiazdki
Seria poprawnych odpowiedzi podsyca **Płomień** pod kociołkiem:
- **co 5 trafień z rzędu** w dłuższych quizach aktywuje się kamień milowy (zmiana koloru płomienia i animacja chowańca)
- **seria 10+** dodaje gwiazdkę (**★**) w oknie pracowni

## 12. Odsłonięcie okazu i Warianty Alchemiczne
Po ukończeniu sesji klikasz **Odsłoń okaz**, a następnie **Postaw w gablocie**:
- **Faza 1 (Czytanie / Fiszki):** zawsze daje Zwykły okaz
- **Faza 2 (Quiz):** daje **30% szans** na rzadki Wariant Alchemiczny oraz **100% gwarancji** przy bezbłędnym wyniku

## 13. Kolekcja Alchemika i zapis postępów
- Kolekcja mieści **4 półki po 6 okazów** (łącznie 24 unikalne znaleziska).
- Wszystkie postępy, okazy, notatki i księgi zapisują się automatycznie lokalnie w pamięci przeglądarki (*localStorage*), bez zakładania konta.

## 14. Skróty klawiszowe
- **Faza 1 (Nauka i Fiszki):**
  - **← / →** — zmiana karty
  - **Spacja** — odsłonięcie fiszki
  - **Enter** — zatwierdzenie *Didici*
- **Faza 2 (Quiz):**
  - **1–4** lub **A–D** — wybór odpowiedzi
  - **Enter** — kolejne pytanie
- **Ogólne:**
  - **Esc** lub kliknięcie w tło — zamyka otwarty modal
