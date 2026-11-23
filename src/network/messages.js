export const networkMessages = {
    pl: {
        title: 'Graj przez sieć', chooseSide: 'Wybierz swoją stronę', create: 'Utwórz pokój',
        invite: 'Zeskanuj kod drugim telefonem lub otwórz link na innym urządzeniu w tej samej sieci Wi‑Fi.',
        qr: 'Kod QR dołączenia do rozgrywki', copy: 'Kopiuj link', copied: 'Skopiowano link', start: 'Rozpocznij partię',
        close: 'Zamknij', leave: 'Opuść pokój', role: side => `Grasz jako ${side}`, yourTurn: 'Twój ruch',
        opponent: 'Ruch przeciwnika', defense: 'Oczekiwanie na obronę', wounds: 'Oczekiwanie na przydzielenie obrażeń',
        defend: 'Twoja obrona', assignWounds: 'Przydziel obrażenia',
        creating: 'Tworzenie pokoju…', waiting: 'Oczekiwanie na drugiego gracza…', joining: 'Dołączanie do pokoju…',
        ready: 'Obaj gracze są połączeni.', readyGuest: 'Połączono. Gospodarz rozpocznie partię.',
        reconnecting: 'Łączenie ponownie…', ended: 'Sesja została zakończona.',
        expired: 'Pokój jest zamknięty lub zaproszenie wygasło.', occupied: 'To zaproszenie zostało już użyte.',
        invalid: 'Link do pokoju jest nieprawidłowy.', createError: 'Nie udało się utworzyć pokoju. Spróbuj ponownie.',
        unavailable: 'Tryb sieciowy jest niedostępny pod tym adresem lub w tej przeglądarce.',
        networkIssue: 'Nie udało się połączyć. Ponawiamy próbę. Sprawdź internet i tę samą sieć Wi‑Fi lub użyj hotspotu.'
    },
    en: {
        title: 'Play over Wi‑Fi', chooseSide: 'Choose your side', create: 'Create room',
        invite: 'Scan the code with the other phone or open the link on another device on the same Wi‑Fi network.',
        qr: 'QR code to join the game', copy: 'Copy link', copied: 'Link copied', start: 'Start game',
        close: 'Close', leave: 'Leave room', role: side => `Playing as ${side}`, yourTurn: 'Your move',
        opponent: 'Opponent’s move', defense: 'Waiting for defense', wounds: 'Waiting for damage assignment',
        defend: 'Your defense', assignWounds: 'Assign damage',
        creating: 'Creating room…', waiting: 'Waiting for the second player…', joining: 'Joining room…',
        ready: 'Both players are connected.', readyGuest: 'Connected. The host will start the game.',
        reconnecting: 'Reconnecting…', ended: 'The session has ended.',
        expired: 'The room is closed or the invitation has expired.', occupied: 'This invitation has already been used.',
        invalid: 'This room link is invalid.', createError: 'Could not create the room. Try again.',
        unavailable: 'Network play is unavailable at this address or in this browser.',
        networkIssue: 'Could not connect. Retrying. Check internet access and the shared Wi‑Fi network or try a hotspot.'
    }
};
