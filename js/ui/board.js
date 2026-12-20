// Plansza: zasłanianie kart, podgląd własnej karty, koniec tury i zgadywanie.
import { game, toggleEliminated, endTurn, makeGuess } from '../state.js';
import { renderCards } from './pick.js';
import { showScreen } from '../main.js';

export function show(root) {
  const me = game.currentPlayer;
  root.querySelector('h1').textContent = `Tura: ${game.names[me]}`;
  renderCards(root.querySelector('.cards'));

  // Podgląd sekretnej karty: widać ją tylko, dopóki przycisk jest wciśnięty.
  const secret = game.cards.find((c) => c.id === game.secret[me]);
  const peek = root.querySelector('.peek');
  peek.querySelector('img').src = game.images.get(secret.id);
  peek.querySelector('img').alt = secret.name;
  const peekButton = root.querySelector('.peek-button');
  const showPeek = () => { peek.hidden = false; };
  const hidePeek = () => { peek.hidden = true; };
  // pointer* obsługuje i palec, i mysz. cancel/leave: palec zjechał z przycisku lub system przerwał dotyk.
  peekButton.onpointerdown = showPeek;
  peekButton.onpointerup = peekButton.onpointercancel = peekButton.onpointerleave = hidePeek;
  // Z klawiatury: trzymanie spacji lub Enter.
  peekButton.onkeydown = (e) => { if (e.key === ' ' || e.key === 'Enter') showPeek(); };
  peekButton.onkeyup = hidePeek;
  hidePeek();

  root.onclick = (e) => {
    const card = e.target.closest('.card-button');
    if (card && game.phase === 'GUESSING') guess(root, card.dataset.id);
    else if (card) toggleEliminated(card.dataset.id);
    else if (e.target.matches('.guess')) game.phase = game.phase === 'GUESSING' ? 'PLAYING' : 'GUESSING';
    else if (e.target.matches('.end-turn')) {
      endTurn();
      return showScreen('handoff');
    }
    update(root);
  };

  update(root);
}

function guess(root, cardId) {
  const name = game.cards.find((c) => c.id === cardId).name;
  if (!confirm(`Zgadujesz${name ? ` „${name}”` : ' tę kartę'}. Na pewno? Pudło oznacza przegraną.`)) return;
  makeGuess(cardId);
  showScreen('result');
}

// Odświeża wygląd planszy według stanu gry (bez ponownego rysowania zdjęć).
function update(root) {
  if (game.phase === 'FINISHED') return; // ekran już zmieniony na wynik
  const eliminated = game.eliminated[game.currentPlayer];
  for (const button of root.querySelectorAll('.card-button')) {
    const down = eliminated.has(button.dataset.id);
    button.classList.toggle('down', down);
    button.setAttribute('aria-pressed', down); // czytnik ekranu powie "wciśnięty" = zasłonięta
  }
  const guessing = game.phase === 'GUESSING';
  root.classList.toggle('guessing', guessing);
  root.querySelector('.guess').textContent = guessing ? 'Anuluj zgadywanie' : 'Zgaduję';
  root.querySelector('.hint').textContent = guessing
    ? 'Dotknij karty, którą zgadujesz.'
    : 'Zadaj pytanie, potem dotknij kart, które odpadają.';
}
