// Ekran wyniku: kto wygrał, sekretne karty obu graczy i co dalej.
import { game, newGame } from '../state.js';
import { showScreen } from '../main.js';

export function show(root) {
  const guesser = game.currentPlayer; // zgadywał gracz, którego była tura
  root.querySelector('h1').textContent = `Wygrywa ${game.names[game.winner]}!`;
  document.body.dataset.player = game.winner + 1; // tło w kolorze zwycięzcy
  root.querySelector('.reason').textContent =
    `${game.names[guesser]}: ${game.winner === guesser ? 'trafienie!' : 'pudło.'}`;

  root.querySelector('.secrets').replaceChildren(...[0, 1].map((player) => {
    const card = game.cards.find((c) => c.id === game.secret[player]);
    const li = document.createElement('li');
    li.innerHTML = '<figure><img><figcaption></figcaption></figure>';
    li.querySelector('img').src = game.images.get(card.id);
    li.querySelector('img').alt = card.name;
    li.querySelector('figcaption').textContent = `Karta: ${game.names[player]}${card.name ? ` (${card.name})` : ''}`;
    return li;
  }));

  root.onclick = (e) => {
    if (e.target.matches('.again')) {
      newGame(game.cards, game.names);
      showScreen('pick');
    }
    if (e.target.matches('.new-deck')) showScreen('deck');
  };
}
