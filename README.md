# Zgadnij kto to

„Zgadnij kto to” dla dwóch osób na jednym telefonie, tablecie albo laptopie, z własnymi zdjęciami. Gracze dodają zdjęcia, każdy w tajemnicy wybiera swoją postać, a potem na zmianę zadają pytania tak/nie i zasłaniają karty, które odpadają.

Zagraj: **https://macina222.github.io/zgadnij-kto-to-cursed-edition/**

- Zdjęcia nigdzie nie są wysyłane. Zestaw zapisuje się tylko w przeglądarce na danym urządzeniu.
- Po pierwszym otwarciu gra działa offline. Można ją też dodać do ekranu głównego jak aplikację.

## Uruchomienie lokalne

Przeglądarka nie uruchomi modułów JS ani service workera z pliku otwartego bezpośrednio (`file://`), więc potrzebny jest mały serwer:

```bash
python3 -m http.server 8000
```

Potem otwórz `http://localhost:8000`.

Pliki strony są zapisane w pamięci podręcznej przeglądarki (service worker), więc **zwykłe odświeżenie nie pokaże zmian w kodzie**. Na czas pracy włącz w DevTools: Application → Service workers → „Update on reload”.

## Zmiany w kodzie

Po każdej zmianie plików strony podbij `VERSION` w `sw.js` (`v5` → `v6` …). Bez tego telefony graczy dalej będą używać starej wersji. Nowy plik dopisz też do listy `FILES` w `sw.js`, inaczej nie zadziała offline.

## Publikacja na GitHub Pages

1. Wyślij kod na GitHuba:
   ```bash
   git push -u origin main
   ```
2. Na GitHubie wejdź w repozytorium → **Settings → Pages**. W „Build and deployment” wybierz **Source: Deploy from a branch**, gałąź **main** i katalog **/ (root)**, potem **Save**. Darmowe Pages wymaga publicznego repozytorium.
3. Po minucie lub dwóch strona będzie pod adresem `https://macina222.github.io/zgadnij-kto-to-cursed-edition/`.

Kolejne zmiany: commit, `git push`, a Pages samo opublikuje nową wersję.

## Sprawdzenie po publikacji (na telefonie)

- [ ] Strona się otwiera, w pionie i w poziomie.
- [ ] Dodawanie zdjęć z galerii i z aparatu działa.
- [ ] Po odświeżeniu strony zestaw nadal jest.
- [ ] Można dodać grę do ekranu głównego i otworzyć ją jak aplikację.
- [ ] W trybie samolotowym gra nadal się otwiera.
- [ ] Przytrzymanie „Przytrzymaj: moja karta” pokazuje kartę, a puszczenie ją chowa.

## Pliki

```
index.html            ekrany gry
style.css             wygląd
manifest.webmanifest  dane do instalacji jako aplikacja
sw.js                 tryb offline (pamięć podręczna)
icons/                ikony
js/main.js            start i przełączanie ekranów
js/state.js           stan gry
js/storage.js         zapis zestawu (IndexedDB)
js/images.js          przycinanie zdjęć do kwadratu
js/ui/                poszczególne ekrany
```
