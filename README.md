# Smok i krasnoludy

**Smok i krasnoludy** to nieoficjalne, fanowskie odwzorowanie gry planszowej *Drako: Smok i Krasnoludy* w przeglądarce. Autorem oryginalnej gry jest **Adam Kałuża**, ilustracje do niej stworzył **Jarek Nocoń**, a jej wydawcą jest **Rebel**. Tworząc tę aplikację, wzorowałem się na mechanice planszówki i dostosowałem wybrane reguły do wersji przeglądarkowej. [Oryginalna gra na stronie Rebel](https://www.rebel.pl/gry-planszowe/drako-smok-i-krasnoludy-109656.html)

## Rozgrywka

To turowa gra dla dwóch osób przy jednym urządzeniu. Jedna osoba kieruje trzema krasnoludami i próbuje pokonać smoka. Druga prowadzi smoka, który dąży do pokonania krasnoludów lub przetrwania do chwili, gdy skończą im się możliwości zagrywania i dobierania kart. Zagrywane karty pozwalają poruszać figurami, atakować, bronić się i korzystać ze zdolności takich jak lot, zianie ogniem czy zarzucenie sieci.

## Wymagania

- **Node.js 26.13.1 LTS** i dołączony do niego **npm** do instalacji, uruchomienia projektu i wykonywania testów.
- **Przeglądarka z włączonym JavaScriptem** do gry.

Gra działa w całości w przeglądarce. Do rozgrywki wystarczą statyczne pliki aplikacji.

## Uruchomienie lokalne

W terminalu przejdź do katalogu projektu i wykonaj poniższe polecenia.

```sh
npm ci
npm run serve
```

Otwórz w przeglądarce adres podany przez serwer deweloperski (domyślnie `http://localhost:8080`).

## Wersja produkcyjna

```sh
npm run build
```

Gotowe pliki znajdziesz w katalogu `dist/`. Można je udostępnić na serwerze plików statycznych.

## Testy

```sh
npm test
```

Testy sprawdzają między innymi rozstawienie figur, kolejność tur, zagrywanie kart, ruch, obronę, zdolności postaci i warunki zakończenia partii.

Testy przeglądarkowe uruchamiają produkcyjny build w Chromium przy szerokości 1440 i 390 px. Sprawdzają m.in. obsługę klawiatury, walkę, rewanż i instrukcję.

```sh
npx playwright install chromium
npm run test:e2e
```

## Technologie

- **Vue 3** z Composition API do budowy interfejsu.
- **Pinia** do zarządzania stanem planszy, postaci, kart i tur.
- **JavaScript** do implementacji reguł i obsługi rozgrywki.
- **CSS** do stylowania interfejsu.
- **Vite** do uruchamiania serwera deweloperskiego i budowania aplikacji.
- **`node:test`** do automatycznych testów reguł gry.

## Struktura projektu

| Ścieżka | Zawartość |
| --- | --- |
| `src/components/` | Plansza, panel akcji, podpowiedzi, instrukcja i ekran końca gry. |
| `src/store/` | Stan partii i akcje Pinia, w tym rozliczanie walki. |
| `src/game/` | Reguły kart, planszy, tur, walki i zdolności postaci. |
| `src/composables/` | Reaktywna obsługa informacji o obrażeniach na planszy. |
| `src/ui/` | Teksty i wskazania podpowiedzi rozgrywki. |
| `src/const/variables.js` | Dane planszy, postaci i talii. |
| `src/assets/` i `public/` | Style, grafiki i strony instrukcji wyświetlane w grze. |
| `tests/` | Testy reguł i scenariusze Playwright. |
