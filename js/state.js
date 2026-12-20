// Stan jednej rozgrywki. Trzymany tylko w pamięci: odświeżenie strony zaczyna grę od nowa.
// Gracze to 0 i 1 (na ekranie pokazujemy 1 i 2).
export const game = {
  cards: [],                           // karty zestawu (zamiast samego deckId, bo i tak potrzebujemy zdjęć)
  images: new Map(),                   // id karty -> adres blob: do <img>, wspólny dla wszystkich ekranów gry
  currentPlayer: 0,
  secret: [null, null],                // id sekretnej karty każdego gracza
  eliminated: [new Set(), new Set()],  // id zasłoniętych kart, osobno dla każdego gracza
  phase: 'PICK_SECRET_P1',
  winner: null,                        // 0 lub 1 po zakończeniu gry
  names: ['Gracz 1', 'Gracz 2'],       // imiona do wyświetlania
};

export function newGame(cards, names) {
  game.images.forEach((url) => URL.revokeObjectURL(url)); // zwalniamy adresy z poprzedniej gry
  Object.assign(game, {
    cards,
    names,
    images: new Map(cards.map((c) => [c.id, URL.createObjectURL(c.imageBlob)])),
    currentPlayer: 0,
    secret: [null, null],
    eliminated: [new Set(), new Set()],
    phase: 'PICK_SECRET_P1',
    winner: null,
  });
}

// Zasłania kartę albo ją odsłania na planszy aktualnego gracza.
export function toggleEliminated(cardId) {
  const set = game.eliminated[game.currentPlayer];
  if (set.has(cardId)) set.delete(cardId);
  else set.add(cardId);
}

// Zgadywanie: trafienie w kartę przeciwnika wygrywa, pudło przegrywa.
export function makeGuess(cardId) {
  const me = game.currentPlayer;
  game.winner = cardId === game.secret[1 - me] ? me : 1 - me;
  game.phase = 'FINISHED';
}

export function pickSecret(cardId) {
  game.secret[game.currentPlayer] = cardId;
  endTurn();
}

// Koniec tury: urządzenie przechodzi do drugiego gracza.
export function endTurn() {
  game.currentPlayer = 1 - game.currentPlayer;
  game.phase = 'HANDOFF';
}

// Po przekazaniu urządzenia: gracz bez sekretnej karty najpierw ją wybiera, inaczej gramy.
export function afterHandoff() {
  game.phase = game.secret[game.currentPlayer] === null ? 'PICK_SECRET_P2' : 'PLAYING';
}
