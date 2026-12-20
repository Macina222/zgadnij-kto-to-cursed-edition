// Wybór sekretnej karty: aktualny gracz dotyka jednej karty.
import { game, pickSecret } from '../state.js';
import { showScreen } from '../main.js';

// Wypełnia listę <ul> kartami gry jako przyciskami. Używa jej też plansza (board.js).
export function renderCards(ul) {
  ul.replaceChildren(...game.cards.map((card) => {
    const li = document.createElement('li');
    // <button>, nie <div>: działa z klawiatury i czytnikiem ekranu
    li.innerHTML = '<button class="card-button"><img draggable="false"><span></span></button>';
    li.querySelector('button').dataset.id = card.id;
    li.querySelector('img').src = game.images.get(card.id);
    li.querySelector('img').alt = card.name;
    li.querySelector('span').textContent = card.name; // textContent: bezpieczne dla dowolnego podpisu
    return li;
  }));
}

export function show(root) {
  root.querySelector('h1').textContent = `${game.names[game.currentPlayer]}, wybierz sekretną kartę`;
  renderCards(root.querySelector('.cards'));

  root.onclick = (e) => {
    const button = e.target.closest('.card-button');
    if (!button) return;
    pickSecret(button.dataset.id);
    showScreen('handoff');
  };
}
