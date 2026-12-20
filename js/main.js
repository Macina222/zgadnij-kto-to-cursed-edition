// Punkt startowy aplikacji: przełączanie ekranów.
import * as deck from './ui/deck.js';
import * as pick from './ui/pick.js';
import * as handoff from './ui/handoff.js';
import * as board from './ui/board.js';
import * as result from './ui/result.js';
import { game } from './state.js';

// Nazwa ekranu -> moduł, który go obsługuje. Sekcja w HTML ma id "screen-<nazwa>".
const screens = { deck, pick, handoff, board, result };

// Pokazuje jeden ekran, chowa resztę i wywołuje show() modułu tego ekranu.
export function showScreen(name) {
  for (const key of Object.keys(screens)) {
    document.getElementById(`screen-${key}`).hidden = key !== name;
  }
  // Dla CSS: który ekran i czyj kolor (data-player="1" lub "2"). Ekran wyniku nadpisuje kolor zwycięzcą.
  document.body.dataset.screen = name;
  document.body.dataset.player = name === 'deck' ? '' : game.currentPlayer + 1;
  screens[name].show(document.getElementById(`screen-${name}`));
}

showScreen('deck');

// Service worker daje tryb offline. Ścieżka względna: zakresem jest katalog strony,
// więc działa też pod adresem GitHub Pages z podścieżką.
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
