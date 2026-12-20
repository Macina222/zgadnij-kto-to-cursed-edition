// Ekran zestawu: dodawanie, podpisywanie i usuwanie zdjęć.
import { loadDeck, saveDeck } from '../storage.js';
import { toSquare } from '../images.js';
import { newGame } from '../state.js';
// main.js też importuje ten plik (import "w kółko"). To działa, bo showScreen
// wywołujemy dopiero po kliknięciu, gdy oba pliki są już wczytane.
import { showScreen } from '../main.js';

const MIN_CARDS = 6;
const MIN_RECOMMENDED = 12;
const MAX_RECOMMENDED = 24;

let deck; // aktualny zestaw w pamięci
let imageUrls = []; // adresy blob: miniatur, zwalniane przy każdym odświeżeniu siatki
// Imiona to drobiazg, więc trzymamy je w localStorage (prostsze niż IndexedDB), też przetrwają odświeżenie.
const NAMES_KEY = 'zgadnij-kto-to-imiona';

export async function show(root) {
  deck ??= await loadDeck();

  const nameInputs = root.querySelectorAll('.player-name');
  const saved = JSON.parse(localStorage.getItem(NAMES_KEY) ?? '[]');
  nameInputs.forEach((input, i) => { input.value = saved[i] ?? ''; });
  // Puste pole = domyślne "Gracz 1" / "Gracz 2"
  const playerNames = () => [...nameInputs].map((input, i) => input.value.trim() || `Gracz ${i + 1}`);

  // Przypisujemy onchange/onclick zamiast addEventListener, żeby przy ponownym
  // wejściu na ekran nie dokładać drugiej kopii tych samych obsług zdarzeń.
  root.onchange = (e) => {
    if (e.target.matches('.add')) addFiles(root, e.target);
    if (e.target.matches('.name')) renameCard(e.target);
    if (e.target.matches('.player-name')) {
      localStorage.setItem(NAMES_KEY, JSON.stringify([...nameInputs].map((input) => input.value.trim())));
    }
  };
  root.onclick = (e) => {
    if (e.target.matches('.remove')) removeCard(root, e.target);
    if (e.target.matches('.play')) {
      newGame([...deck.cards], playerNames()); // kopia listy: zmiany w zestawie nie ruszą trwającej gry
      showScreen('pick');
    }
  };

  render(root);
}

async function addFiles(root, input) {
  const files = [...input.files];
  input.value = ''; // pozwala dodać ten sam plik ponownie
  const status = root.querySelector('.status');
  let failed = 0;

  for (const [i, file] of files.entries()) {
    status.textContent = `Dodawanie zdjęć… ${i + 1}/${files.length}`;
    try {
      const imageBlob = await toSquare(file);
      deck.cards.push({ id: newId(), imageBlob, name: '' });
    } catch {
      failed++; // np. format, którego przeglądarka nie umie odczytać
    }
  }

  await save();
  render(root);
  if (failed) alert(`Nie udało się wczytać ${failed} z ${files.length} plików.`);
}

function renameCard(input) {
  const card = findCard(input);
  card.name = input.value.trim();
  input.closest('li').querySelector('img').alt = card.name; // opis dla czytnika ekranu
  save();
}

function removeCard(root, button) {
  const card = findCard(button);
  if (!confirm(`Usunąć zdjęcie${card.name ? ` „${card.name}”` : ''}?`)) return;
  deck.cards = deck.cards.filter((c) => c !== card);
  save();
  render(root);
}

// Każdy element listy ma data-id karty; szukamy karty po najbliższym <li>.
function findCard(el) {
  const id = el.closest('li').dataset.id;
  return deck.cards.find((c) => c.id === id);
}

async function save() {
  try {
    await saveDeck(deck);
  } catch (err) {
    alert('Nie udało się zapisać zestawu (może brak miejsca na urządzeniu).');
    console.error(err);
  }
}

// crypto.randomUUID działa tylko na https/localhost, a telefon w sieci domowej
// łączy się przez zwykłe http, więc robimy proste id samodzielnie.
function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function render(root) {
  imageUrls.forEach((url) => URL.revokeObjectURL(url));
  imageUrls = [];

  const items = deck.cards.map((card) => {
    const li = document.createElement('li');
    li.className = 'card';
    li.dataset.id = card.id;
    li.innerHTML = `
      <img alt="">
      <input class="name" placeholder="Podpis" maxlength="30" aria-label="Podpis karty">
      <button class="remove" aria-label="Usuń zdjęcie">✕</button>`;
    const url = URL.createObjectURL(card.imageBlob); // tymczasowy adres do wyświetlenia Bloba w <img>
    imageUrls.push(url);
    li.querySelector('img').src = url;
    li.querySelector('img').alt = card.name;
    li.querySelector('.name').value = card.name; // przez .value, nie innerHTML: bezpieczne dla dowolnego tekstu
    return li;
  });
  root.querySelector('.cards').replaceChildren(...items);

  const n = deck.cards.length;
  const status = root.querySelector('.status');
  status.classList.toggle('warn', n < MIN_RECOMMENDED || n > MAX_RECOMMENDED);
  if (n < MIN_CARDS) status.textContent = `Kart: ${n}. Do gry potrzeba co najmniej ${MIN_CARDS}.`;
  else if (n < MIN_RECOMMENDED) status.textContent = `Kart: ${n}. Można grać, ale zalecane ${MIN_RECOMMENDED}–${MAX_RECOMMENDED}.`;
  else if (n > MAX_RECOMMENDED) status.textContent = `Kart: ${n}. To dużo — zalecane najwyżej ${MAX_RECOMMENDED}.`;
  else status.textContent = `Kart: ${n}.`;

  root.querySelector('.play').disabled = n < MIN_CARDS;
}
