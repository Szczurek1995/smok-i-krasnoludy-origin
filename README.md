# Smok i krasnoludy

**Smok i krasnoludy** to nieoficjalne, fanowskie odwzorowanie gry planszowej *Drako: Smok i Krasnoludy* w przeglądarce. Autorem oryginalnej gry jest **Adam Kałuża**, ilustracje do niej stworzył **Jarek Nocoń**, a jej wydawcą jest **Rebel**. Tworząc tę aplikację, wzorowałem się na mechanice planszówki i dostosowałem wybrane reguły do wersji przeglądarkowej. [Oryginalna gra na stronie Rebel](https://www.rebel.pl/gry-planszowe/drako-smok-i-krasnoludy-109656.html)

## Rozgrywka

To turowa gra dla dwóch osób. Można grać przy jednym urządzeniu albo w dwóch przeglądarkach po skonfigurowaniu trybu sieciowego. Jedna osoba kieruje trzema krasnoludami i próbuje pokonać smoka. Druga prowadzi smoka, który dąży do pokonania krasnoludów lub przetrwania do chwili, gdy skończą im się możliwości zagrywania i dobierania kart. Zagrywane karty pozwalają poruszać figurami, atakować, bronić się i korzystać ze zdolności takich jak lot, zianie ogniem czy zarzucenie sieci.

### Gra przez sieć

1. Połącz oba urządzenia z tą samą siecią Wi‑Fi lub hotspotem i zapewnij im dostęp do internetu na czas dołączania.
2. Otwórz grę, wybierz **Graj przez sieć** w nagłówku, wybierz stronę i utwórz pokój.
3. Drugi gracz skanuje kod aparatem telefonu albo otwiera skopiowany link na dowolnym urządzeniu. Gdy obie przeglądarki się połączą, gospodarz rozpoczyna partię.

Każdy gracz widzi swoją rękę i steruje swoją stroną na własnym ekranie. Gra najpierw próbuje połączyć urządzenia bezpośrednio. Jeśli próba się nie uda, nowy pokój może przesyłać zaszyfrowane ruchy przez Cloudflare. Gra oznacza ten tryb komunikatem **Połączenie przez internet**. Połączenie bezpośrednie działa bez internetu po dołączeniu. Tryb awaryjny wymaga internetu przez całą partię.

Przy zerwaniu połączenia gra wstrzymuje ruchy i próbuje wznowić partię. Gość może odświeżyć tę samą kartę przeglądarki. Odświeżenie lub zamknięcie strony gospodarza kończy sesję.

## Wymagania

- **Node.js 26.0.0 lub nowszy** i dołączony do niego **npm** do instalacji, uruchomienia projektu i wykonywania testów.
- **Przeglądarka z włączonym JavaScriptem** do gry.

Do rozgrywki przy jednym urządzeniu wystarczą statyczne pliki aplikacji. Tryb na dwóch urządzeniach korzysta z Workera do zestawiania połączenia i obsługi trybu awaryjnego.

## Uruchomienie lokalne

### Windows — uruchomienie dwuklikiem

Po zainstalowaniu wymaganej wersji Node.js z npm kliknij dwukrotnie plik [`install-game.cmd`](install-game.cmd). Instalator sprawdzi wersję Node.js, pobierze zależności przez `npm ci` i zbuduje grę w katalogu `dist/`. Do pobrania zależności potrzebne jest połączenie z internetem.

Jeśli instalator zgłosi błąd `EPERM`, zamknij terminal, w którym działa gra lub Vite, i ponownie uruchom instalator.

Kliknij dwukrotnie plik [`game.cmd`](game.cmd). Uruchomi on lokalny serwer i otworzy grę w domyślnej przeglądarce, zwykle pod adresem `http://localhost:4173`. Przy kolejnych uruchomieniach wystarczy dwuklik. Po zmianach w kodzie wykonaj ponownie `npm run build`, żeby odświeżyć gotową wersję gry.

### Gra offline w przeglądarce

Otwórz opublikowaną grę z dostępem do internetu. W **Ustawieniach → Gra offline** wybierz **Pobierz pliki gry** (około 2 MB). Po komunikacie o gotowości możesz otworzyć ten sam adres bez połączenia w tej samej przeglądarce. Po pobraniu gry strony instrukcji zapisują się w miarę wczytywania online. Aby mieć całą instrukcję offline, przejrzyj wszystkie strony w wybranym języku.

W tym samym miejscu możesz wybrać **Usuń pliki offline**, aby zwolnić miejsce zajmowane przez grę i pobrane strony instrukcji. Po usunięciu plików do ponownego otwarcia gry potrzebne będzie połączenie. Jeśli gra udostępni nową wersję, zamknij wszystkie jej karty i otwórz ją ponownie, aby przeglądarka mogła zaktualizować pobrane pliki.

Po przygotowaniu gry przez `install-game.cmd` możesz też uruchamiać ją przez `game.cmd` bez internetu.

### Tryb deweloperski

W terminalu przejdź do katalogu projektu i wykonaj poniższe polecenia.

```sh
npm ci
npm run serve
```

Otwórz w przeglądarce adres podany przez serwer deweloperski (domyślnie `http://localhost:8080`).

### Zamykanie gry

Po zakończeniu gry zamknij okno terminala, w którym działa serwer, albo naciśnij w nim `Ctrl+C`. Zamknięcie samej karty lub okna przeglądarki pozostawia lokalny serwer uruchomiony.

## Wersja produkcyjna

```sh
npm run build
```

Gotowe pliki znajdziesz w katalogu `dist/`. Można je udostępnić na serwerze plików statycznych.

### Publikowanie gry na GitHub Pages

1. Po pushu na `master` poczekaj na zielony wynik workflow **Sprawdzanie**. W **Actions → Opublikuj grę → Run workflow** wybierz `master` i potwierdź uruchomienie.
2. Workflow sprawdzi CI dla wybranego commita i prześle przetestowany katalog `dist/` do osobnego publicznego repozytorium. Wdrożenie na GitHub Pages uruchomi się tam automatycznie. [Status wdrożenia](https://github.com/Szczurek1995/smok-i-krasnoludy/actions)
3. Po udanym wdrożeniu wyślij graczom stały link. [Otwórz grę](https://szczurek1995.github.io/smok-i-krasnoludy/)

GitHub Free obejmuje Pages dla publicznego repozytorium z buildem. Kod źródłowy i jego historia zostają w prywatnym repozytorium.

### Włączenie trybu sieciowego

1. Z konta Cloudflare Workers Free uruchom `npx wrangler@4 login`, a potem `npx wrangler@4 deploy`. Konfiguracja `wrangler.jsonc` dopuszcza obecną domenę GitHub Pages. Przy innym adresie opublikowanej gry ustaw jej origin jako `GAME_ORIGINS`.
2. W prywatnym repozytorium źródłowym ustaw zmienną GitHub Actions `VITE_SIGNALING_URL` na adres HTTPS wdrożonego Workera. Opublikuj grę zwykłym workflow **Opublikuj grę**. Jeśli zmienna jest pusta, build udostępnia tryb jednoekranowy.

Do testów lokalnych uruchom `npx wrangler@4 dev --var GAME_ORIGINS:http://localhost:8080` i dodaj `VITE_SIGNALING_URL=http://localhost:8787` w `.env.local`. Następnie uruchom `npm run serve` i otwórz `http://localhost:8080` w dwóch niezależnych sesjach przeglądarki.

Przy aktualizacji dodającej połączenie awaryjne najpierw wdróż Workera, a następnie opublikuj grę przez istniejący workflow. Nowe zaproszenia korzystają z tego samego `VITE_SIGNALING_URL`. Klucz szyfrowania wysyłany jest graczowi w zaproszeniu, a Worker przekazuje zaszyfrowane wiadomości między uczestnikami pokoju.

### Ręczna paczka w GitHub Actions

1. Po pushu na `master` poczekaj, aż workflow **Sprawdzanie** zakończy się sukcesem.
2. W zakładce **Actions** otwórz **Pakuj grę**, kliknij **Run workflow**, wybierz `master` i potwierdź uruchomienie. Pakowanie wymaga udanych kontroli po pushu dla commita, który jest na `master` w chwili uruchomienia.
3. Otwórz zakończony przebieg **Pakuj grę** i pobierz ZIP `dragon-dwarves-game-<SHA>` z sekcji **Artifacts**. Paczka jest dostępna przez 30 dni. Rozpakuj ją do katalogu głównego serwera statycznego.

## Kontrole i testy

```sh
npm ci
npm run check
```

`npm run check` uruchamia ESLint dla JavaScriptu i Vue oraz testy reguł gry. Możesz też uruchomić je osobno przez `npm run lint` i `npm test`.

Testy przeglądarkowe uruchamiają produkcyjny build w Chromium przy szerokości 1440 i 390 px. Sprawdzają m.in. obsługę klawiatury, walkę, rewanż oraz wczytywanie grafik kart i instrukcji.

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
