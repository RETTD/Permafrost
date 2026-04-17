# Receipt OCR: darmowy wariant do wdrożenia później

## Cel

Zeskanować cały paragon, odczytać pełną treść i przygotować dane wejściowe do dodania produktów do aplikacji.

## Darmowy wariant rekomendowany

### Frontend

- Zbieranie zdjęcia paragonu przez `expo-camera` albo `expo-image-picker`.
- Wymuszenie prostego UX:
- zdjęcie tylko jednego paragonu,
- jasne tło,
- cały paragon w kadrze,
- bez perspektywy bocznej.

### Backend

- Wysłać zdjęcie do backendu Nest.
- Na backendzie użyć:
- `sharp` do kadrowania, poprawy kontrastu, grayscale, threshold,
- `tesseract.js` do OCR,
- własnego parsera linii.

## Proponowany pipeline

1. Frontend robi zdjęcie.
2. Backend normalizuje obraz:
- obrót,
- crop marginesów,
- zwiększenie kontrastu,
- binaryzacja.
3. `tesseract.js` zwraca pełny tekst i linie.
4. Własny parser rozbija wynik na:
- nagłówek sklepu,
- datę zakupu,
- pozycje,
- sumy,
- walutę.
5. Parser produktowy mapuje linie do kandydatów produktów.
6. UI pokazuje wynik do ręcznej korekty przed zapisem.

## Parser receipt: praktyczne reguły

### Odrzucanie szumu

- Ignorować linie z bardzo małą liczbą znaków.
- Ignorować techniczne linie typu `NIP`, `PARAGON FISKALNY`, `PTU`, `SPRZEDAZ`, jeśli nie są częścią itemów.
- Trzymać osobną listę słów-kluczy dla sum: `SUMA`, `TOTAL`, `PLN`, `VAT`, `KARTA`, `GOTOWKA`.

### Wykrywanie itemów

Szukać linii podobnych do:

- `MLEKO 3,99`
- `JAJKA XL 10 12,49`
- `BANANY 1.25KG 8,73`

Reguły:

- linia itemu zwykle kończy się ceną,
- może zawierać ilość lub wagę,
- cena zwykle ma format `12,34` albo `12.34`.

### Grupowanie

- Jeśli OCR rozbije jedną pozycję na dwie linie, łączyć krótką linię z następną, jeśli tylko jedna z nich kończy się ceną.
- Jeśli linia zawiera tylko wagę lub jednostkę, próbować dołączyć ją do poprzedniej.

## Minimalny model danych po parsingu

```ts
type ParsedReceipt = {
  merchant?: string;
  purchasedAt?: string;
  currency?: string;
  total?: number;
  items: Array<{
    rawLine: string;
    nameGuess: string;
    quantityGuess?: number;
    unitGuess?: string;
    priceGuess?: number;
    confidence: number;
  }>;
};
```

## Jak utrzymać to za darmo

- OCR robić przez `tesseract.js` na backendzie.
- Nie używać płatnych API OCR.
- Największy koszt jakościowy zredukować preprocessingiem obrazu i mocnym ekranem review przed zapisem.

## Ograniczenia darmowego wariantu

- Gorsza skuteczność na zagiętych paragonach.
- Gorzej działa na słabej jakości zdjęciach.
- Własny parser wymaga iteracyjnego dostrajania pod polskie sklepy i formaty.

## Jak przygotować architekturę pod premium później

Backend powinien mieć interfejs:

```ts
interface ReceiptOcrProvider {
  extractReceipt(imageUrl: string): Promise<ParsedReceipt>;
}
```

Wtedy później można podmienić provider bez zmiany UI na:

- AWS Textract AnalyzeExpense,
- Mindee,
- Veryfi.

## Premium później

Po uruchomieniu wersji premium można:

- zostawić darmowy parser jako fallback,
- dodać płatny provider tylko dla użytkowników premium,
- porównywać wyniki i używać lepszego tam, gdzie darmowy OCR ma niską pewność.
