# Zgadnij kto to — pass and play z własnymi zdjęciami

Najprostsza webowa wersja gry „Guess Who" dla dwóch osób na jednym urządzeniu. Gracze używają własnych zdjęć. Strona ma działać na każdym urządzeniu z przeglądarką (telefon, tablet, laptop).

## Zasady pracy (ważne)

- Nic nie buduj bez potwierdzenia planu. Najpierw przedstaw krótki plan plików i kroków, poczekaj na akceptację.
- Jeśli czegoś nie jesteś pewien, zapytaj, zamiast zgadywać.
- Najprostsze rozwiązanie wygrywa. Żadnych frameworków, bundlerów, backendu, kont ani zależności z npm.
- Pisz czytelny kod z krótkimi komentarzami po polsku. Użytkownik dopiero uczy się VS Code i webdevu, więc wyjaśniaj nietypowe decyzje.

## Stack i decyzje (zatwierdzone)

- Czysty HTML + CSS + JavaScript (ES modules), bez frameworka i bez kroku build.
- Kod podzielony na kilka plików, żeby dało się go później rozbudować.
- Aplikacja statyczna: otwiera się z dowolnego hostingu (docelowo GitHub Pages) i działa offline jako PWA (manifest + service worker).
- Zero wysyłania zdjęć w sieć. Wszystko zostaje na urządzeniu użytkownika.
- Zestaw zdjęć jest zapisany lokalnie na danym urządzeniu (IndexedDB). Na innym urządzeniu zestaw trzeba dodać od nowa.

## Przebieg gry

1. **Zestaw:** gracze dodają zdjęcia (12–24, minimum 6) i opcjonalnie podpisy. Można usuwać i zmieniać nazwy.
2. **Wybór sekretnej karty:** gracz 1 wybiera swoją postać, potem ekran „Oddaj urządzenie graczowi 2", potem wybiera gracz 2.
3. **Tury:** gracz zadaje pytanie tak/nie na głos, przeciwnik odpowiada ustnie. Gracz odklikuje karty, które odpadają, potem ekran „Oddaj urządzenie" przed następną turą.
4. **Zgadywanie:** w swojej turze gracz może wskazać kartę jako odpowiedź (z potwierdzeniem). Trafienie wygrywa, pudło przegrywa.
5. **Koniec:** ekran wyniku, przyciski „Zagraj ponownie" (ten sam zestaw) i „Nowy zestaw".

## Wymagania funkcjonalne (MVP)

- Dodawanie zdjęć z galerii lub aparatu (`<input type="file" accept="image/*" multiple>`).
- Skalowanie i przycinanie zdjęć na canvasie do kwadratu ok. 400–512 px (JPEG/WebP), zapis w IndexedDB.
- Siatka kart; dotknięcie zasłania lub odsłania kartę.
- Osobny stan planszy (zasłonięte karty) dla każdego gracza.
- Sekretna karta ukryta; właściciel może ją podejrzeć przez przytrzymanie przycisku.
- Ekran przejściowy między turami ukrywa planszę.
- Walidacja zestawu (min. 6 kart, ostrzeżenie przy zbyt małej liczbie).

## Wymagania niefunkcjonalne

- Responsywny układ: siatka dopasowana do szerokości ekranu (telefon w pionie 3–4 kolumny, tablet i laptop więcej). Pion i poziom.
- Duże pola dotyku (grają dwie osoby z jednego ekranu), ale też obsługa myszy.
- Działa offline po pierwszym załadowaniu.
- Start gry w najwyżej 3 dotknięciach, jeśli zestaw już istnieje.

## Wymaganie: publikacja na GitHub Pages

- Projekt ma być opublikowany jako strona na GitHub Pages, żeby dało się wysłać znajomemu zwykły link.
- Strona musi być w pełni statyczna i działać pod adresem z podścieżką (`https://<użytkownik>.github.io/<repo>/`), więc wszystkie ścieżki do plików, ikon, manifestu i service workera mają być **względne** (bez wiodącego `/`). Ustaw też poprawny `scope` i `start_url` w `manifest.webmanifest` oraz zakres rejestracji service workera.
- Pliki strony leżą w katalogu głównym repozytorium (lub w `docs/`), a Pages jest włączone z gałęzi `main`. Dodaj pusty plik `.nojekyll`.
- Przygotuj krótką instrukcję publikacji w `README.md`: utworzenie repozytorium, `git push`, włączenie Pages (Settings → Pages), adres końcowy strony.
- Po publikacji sprawdź na żywym adresie: działanie na telefonie, dodawanie zdjęć, zapis zestawu po odświeżeniu, instalację PWA i tryb offline.
- Przy każdej zmianie plików statycznych podbij wersję cache w `sw.js`, żeby użytkownicy dostali aktualną wersję.
- Nie wykonuj `git push` ani nie zmieniaj ustawień repozytorium bez mojej wyraźnej zgody. Przygotuj komendy i poczekaj.

## Poza MVP (nie rób, dopóki nie poproszę)

Gra przez sieć, konta, wiele zestawów, licznik wyników, timer, losowa sekretna karta, animacje i dźwięki, eksport/import zestawu do ZIP.

## Model danych

- `Card { id, imageBlob, name? }`
- `Deck { id, name, cards[] }`
- `GameState { deckId, currentPlayer, secret[2], eliminated[2] (zbiory id), phase }`
- `phase`: `PICK_SECRET_P1` → `HANDOFF` → `PICK_SECRET_P2` → `PLAYING` ⇄ `HANDOFF` → `GUESSING` → `FINISHED`

## Proponowana struktura plików

```
/
├── index.html
├── style.css
├── manifest.webmanifest
├── sw.js                 # service worker (cache offline)
├── icons/                # ikony PWA
└── js/
    ├── main.js           # start, routing ekranów
    ├── state.js          # GameState i przejścia faz
    ├── storage.js        # IndexedDB (zestawy i zdjęcia)
    ├── images.js         # skalowanie/przycinanie zdjęć
    └── ui/
        ├── deck.js       # ekran zestawu
        ├── pick.js       # wybór sekretnej karty
        ├── handoff.js    # ekran „oddaj urządzenie"
        ├── board.js      # plansza
        └── result.js     # wynik
```

## Uruchamianie i testowanie

- Moduły ES i service worker wymagają serwera lokalnego, nie `file://`. Użyj np. `python3 -m http.server 8000` i otwórz `http://localhost:8000`.
- Test ręczny: telefon (pion i poziom), laptop, tryb offline (DevTools → Network → Offline).
- Sprawdź, że po odświeżeniu strony zestaw zdjęć nadal jest dostępny.

## Kolejność prac (sugerowana)

1. Szkielet: index.html, style.css, nawigacja między pustymi ekranami.
2. Zestaw: dodawanie, skalowanie i zapis zdjęć (images.js, storage.js).
3. Logika gry i fazy (state.js), ekrany wyboru i przekazania urządzenia.
4. Plansza z zasłanianiem kart i zgadywaniem.
5. PWA: manifest, service worker, ikony.
6. Szlify: responsywność, walidacja, drobne poprawki.
7. Publikacja na GitHub Pages (patrz wymaganie wyżej) i test na żywym adresie.

Po każdym kroku pokaż, co zrobiłeś i jak to sprawdzić, zanim przejdziesz dalej.
