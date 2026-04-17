# Best Before OCR: darmowy wariant do wdrożenia później

## Cel

Odczytać z opakowania datę przydatności typu:

- `BEST BEFORE`
- `EXP`
- `USE BY`
- `NAJLEPIEJ SPOŻYĆ PRZED`
- `NALEŻY SPOŻYĆ DO`

## Darmowy wariant rekomendowany

### Frontend

- Osobny flow `Scan Best Before`.
- Użytkownik robi bliskie zdjęcie wyłącznie pola z datą.
- Nakładka kadru powinna być mała i pozioma, nie pełny produkt.

### Backend

- `sharp` do preprocessingu obrazu.
- `tesseract.js` do OCR.
- Własny parser słów-kluczy i formatów dat.

## Dlaczego osobny flow jest ważny

Próba czytania daty z całego opakowania jest dużo mniej skuteczna, bo OCR widzi:

- marketing copy,
- skład,
- gramaturę,
- tabelę wartości odżywczych,
- branding.

Bliski crop samej daty drastycznie poprawia jakość.

## Pipeline

1. Zdjęcie pola z datą.
2. Backend robi kilka wersji obrazu:
- grayscale,
- sharpen,
- threshold,
- powiększenie 2x.
3. OCR uruchamiany na kilku wariantach.
4. Parser wybiera najlepsze dopasowanie.
5. UI pokazuje rozpoznaną datę do potwierdzenia ręcznego.

## Parser dat

### Słowa-klucze

Szukać tokenów:

- `best before`
- `bb`
- `exp`
- `expiry`
- `use by`
- `najlepiej spożyć przed`
- `należy spożyć do`

### Format dat do wsparcia

- `DD.MM.YYYY`
- `DD/MM/YYYY`
- `DD-MM-YYYY`
- `MM/DD/YYYY`
- `YYYY-MM-DD`
- `DD MON YYYY`
- `MON DD YYYY`
- skrócone `DD.MM.YY`

### Reguły normalizacji

- zamiana `O` na `0`,
- zamiana `I` i `l` na `1`,
- usuwanie zbędnych spacji,
- łączenie pociętych tokenów.

### Strategia confidence

Najwyższy score dawać dopasowaniom, które:

- są blisko słowa-klucza,
- mają pełny format dnia, miesiąca i roku,
- tworzą poprawną przyszłą datę,
- nie są nielogiczne względem daty zakupu.

## Minimalny model danych

```ts
type ParsedBestBefore = {
  rawText: string;
  matchedLabel?: string;
  detectedDate?: string;
  confidence: number;
};
```

## Jak utrzymać to za darmo

- OCR przez `tesseract.js`,
- preprocessing przez `sharp`,
- parser dat po stronie backendu,
- ręczne potwierdzenie w UI przed zapisem.

## Ograniczenia darmowego wariantu

- Tłoczone nadruki i błyszczące folie są trudne.
- Niestandardowe fonty i jasne nadruki obniżają skuteczność.
- Format amerykański i europejski może wymagać heurystyk zależnych od rynku.

## Architektura pod premium później

Przygotować interfejs:

```ts
interface ExpiryOcrProvider {
  extractBestBefore(imageUrl: string): Promise<ParsedBestBefore>;
}
```

Później premium może użyć:

- płatnego OCR w chmurze,
- modelu vision z lepszym wykrywaniem tekstu na opakowaniach,
- dodatkowego cropowania po bounding boxach.

## Premium później

Po wdrożeniu premium można zachować darmowy flow jako fallback i uruchamiać płatny OCR tylko wtedy, gdy:

- confidence jest niskie,
- użytkownik ma premium,
- produkt jest krytyczny i data musi być jak najdokładniejsza.
