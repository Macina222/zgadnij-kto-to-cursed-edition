// Zamienia zdjęcie z galerii/aparatu na mały kwadratowy JPEG.
// Wycinamy środek zdjęcia (bez ręcznego kadrowania) i zmniejszamy do size×size.
// JPEG, a nie WebP: Safari na iPhonie nie umie zapisać WebP z canvasa.
export async function toSquare(file, size = 512) {
  // createImageBitmap dekoduje obraz i uwzględnia obrót z aparatu (EXIF)
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const side = Math.min(bmp.width, bmp.height);

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  // drawImage(źródło, sx, sy, sw, sh, dx, dy, dw, dh): bierze środkowy kwadrat i rysuje go na całym canvasie
  canvas.getContext('2d').drawImage(
    bmp,
    (bmp.width - side) / 2, (bmp.height - side) / 2, side, side,
    0, 0, size, size,
  );
  bmp.close(); // zwalnia pamięć (ważne na telefonie przy wielu dużych zdjęciach)

  // toBlob działa z callbackiem, więc owijamy go w Promise, żeby móc użyć await
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Nie udało się zapisać obrazu'))),
      'image/jpeg',
      0.85,
    );
  });
}
