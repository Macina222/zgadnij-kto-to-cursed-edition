// Zapis zestawu w IndexedDB — lokalnej bazie przeglądarki, która przechowuje też pliki (Blob).
// Mamy jeden zestaw o stałym id (wiele zestawów jest poza MVP).
const DB_NAME = 'zgadnij-kto-to';
const STORE = 'decks';
const DECK_ID = 'main';

// Otwieramy bazę raz i trzymamy obietnicę (Promise), żeby kolejne wywołania jej używały.
let dbPromise;
function openDb() {
  dbPromise ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    // onupgradeneeded uruchamia się tylko przy pierwszym otwarciu (lub zmianie wersji): tworzymy "tabelę"
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'id' });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

// Pomocnik: wykonuje jedną operację w transakcji i czeka, aż transakcja się zakończy.
async function run(mode, operation) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const req = operation(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error); // np. brak miejsca na urządzeniu
  });
}

// Zwraca zapisany zestaw albo nowy, pusty.
export async function loadDeck() {
  const deck = await run('readonly', (store) => store.get(DECK_ID));
  return deck ?? { id: DECK_ID, name: 'Mój zestaw', cards: [] };
}

// Zapisuje cały zestaw (karty razem ze zdjęciami).
export function saveDeck(deck) {
  return run('readwrite', (store) => store.put(deck));
}
