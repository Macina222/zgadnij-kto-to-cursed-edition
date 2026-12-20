// Ekran "Oddaj urządzenie": zasłania wszystko, dopóki właściwy gracz nie potwierdzi.
import { game, afterHandoff } from '../state.js';
import { showScreen } from '../main.js';

export function show(root) {
  const player = game.currentPlayer + 1;
  root.querySelector('h1').textContent = `Oddaj urządzenie. Teraz: ${game.names[player - 1]}`;
  root.querySelector('.player-number').textContent = player;
  root.querySelector('.ready').textContent = `Jestem ${game.names[player - 1]}`;

  root.onclick = (e) => {
    if (!e.target.matches('.ready')) return;
    afterHandoff();
    showScreen(game.phase === 'PLAYING' ? 'board' : 'pick');
  };
}
