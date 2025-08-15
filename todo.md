1. Obsłużyć akcję sieci.
2. Obsłużyć akcję obrony:
    a) Blokowanie użycia karty obrony w fazie ataku,
    b) Sprawdzenie czy jest możliwość obrony(posiadania karty obrony).
3. Dodać kolejne wartianty końca gry:
    - krasnoludy:
    a) Brak kart ataku w fazie ataku i brak możliwości dobrania nowych kart.
4. Losowanie kart/wymiana kart:
    a) wymiana kart/y gdy zawodnik ma 6 kart w ręce
    b) wymiana kart/y gdy zawodnik nie posiada karty ataku a ma jeszcze możliwość dobrania kart
    // Dorobić flagę że gracz zaczyna wymianę kart/y, aby zapobiec zaznaczeniu karty w celu wykonania akcji tylko do wymiany
    // Dorobić tablicę z id wybranych kart
    // 1. Gracz klika przycisk 
    // 2. Zaznacz kartę lub 2 karty - ma możliwość zaznaczenia/odznaczenia
    // 3. Klika ponownie przycisk
    // 4. Wyskakuje modal z potwierdzeniem wymiany kart lub informacja że gracz wybrał 1 z 2 możliwych kart oraz że traci kolejkę normalnie jakby wykonał akcję
    // 5. Po potwierdzeniu następuje wymiana kart - czyli wybrane karty dostają disabled = true - tablica wyczyszczona - flaga informująca o wymianie zmieniona na false - dodajemy nowo wylosowane karty do puli kart gracza
    // 6. W przypadku rezygnacji karty zostają odznaczone - tablica wyczyszczona - flaga informująca o wymianie zmieniona na false

5. Użycie żetonów oka, sieci itd