// Service worker: zapisuje pliki strony w pamięci podręcznej (cache), żeby gra działała offline.
// WAŻNE: przy każdej zmianie plików strony podbij VERSION (v1 -> v2 ...),
// inaczej telefony dalej będą używać starej wersji z cache.
const VERSION = 'v5';

// Wszystkie pliki strony. Nowy plik = dopisz go tutaj, inaczej nie zadziała offline.
const FILES = [
  './',
  'index.html',
  'style.css',
  'manifest.webmanifest',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
  'js/main.js',
  'js/state.js',
  'js/storage.js',
  'js/images.js',
  'js/ui/deck.js',
  'js/ui/pick.js',
  'js/ui/handoff.js',
  'js/ui/board.js',
  'js/ui/result.js',
];

// Instalacja: pobieramy i zapisujemy wszystkie pliki.
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(VERSION).then((cache) => cache.addAll(FILES)));
  self.skipWaiting(); // nowa wersja nie czeka, aż użytkownik zamknie wszystkie karty
});

// Aktywacja: usuwamy cache starych wersji.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Każde żądanie: najpierw cache, a gdy pliku tam nie ma — sieć.
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((cached) => cached || fetch(event.request)),
  );
});
