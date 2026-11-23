export const pl = {
    title: ['Smok', 'i', 'krasnoludy'],
    header: {
        expand: 'Rozwiń nagłówek', collapse: 'Zwiń nagłówek', showBar: 'Pokaż pasek boczny', hideBar: 'Ukryj pasek boczny',
        rules: 'Instrukcja', fullscreen: 'Pełny ekran', exitFullscreen: 'Wyjdź z pełnego ekranu',
        fullscreenError: 'Przeglądarka nie zezwoliła na zmianę trybu pełnoekranowego.'
    },
    rulebook: {
        title: 'Instrukcja Drako', zoom: 'Powiększ', fit: 'Dopasuj', close: 'Zamknij instrukcję',
        navigation: 'Strony instrukcji', previous: 'Wstecz', next: 'Dalej',
        pageError: 'Nie udało się wczytać strony. Spróbuj ponownie.',
        counter: (page, total) => `Strona ${page} z ${total}`, pageLabel: (page, title) => `Strona ${page}. ${title}`,
        pageTitles: [
            'Okładka', 'Cel gry i zawartość pudełka', 'Przygotowanie do gry', 'Przebieg rozgrywki',
            'Ruch, atak i obrażenia', 'Symbole na kartach krasnoludów', 'Przykłady akcji krasnoludów',
            'Symbole na kartach smoka', 'Zdolności smoka', 'Zdolności krasnoludów', 'Koniec gry', 'Epilog'
        ]
    },
    settings: {
        title: 'Ustawienia', hints: 'Podpowiedzi w grze', motion: 'Ogranicz animacje',
        saveNote: 'Ustawienia zapisują się automatycznie.',
        motionNote: 'Gra uwzględnia też ustawienie systemowe.',
        handover: 'Ekran przekazania tury', language: 'Język',
        handoverNote: 'Gra prosi o przekazanie urządzenia na początku tury i przed obroną. W trakcie tury pokazuje karty i liczniki aktywnego gracza.',
        reset: 'Przywróć domyślne', close: 'Zamknij',
        restart: 'Rozpocznij od nowa', restartTitle: 'Rozpocząć nową partię?',
        restartWarning: 'Postęp w bieżącej partii zostanie utracony.', cancel: 'Anuluj',
        offline: {
            title: 'Gra offline', download: 'Pobierz pliki gry', remove: 'Usuń pliki offline',
            updateFiles: 'Zaktualizuj pliki',
            missing: 'Pobierz około 2 MB, aby otwierać grę bez internetu.',
            ready: 'Gra jest dostępna bez internetu. Usunięcie obejmuje też pobrane strony instrukcji.',
            removed: 'Pliki offline usunięto. Do ponownego otwarcia gry potrzebny będzie internet.',
            update: 'W pamięci jest wcześniejsza wersja gry. Możesz ją zaktualizować lub usunąć.',
            statusPending: 'Sprawdzanie plików offline…',
            downloadPending: 'Pobieranie plików gry…', removePending: 'Usuwanie plików offline…',
            statusError: 'Nie udało się sprawdzić stanu plików offline.',
            downloadError: 'Nie udało się pobrać plików. Sprawdź połączenie i spróbuj ponownie.',
            removeError: 'Nie udało się usunąć plików offline. Spróbuj ponownie.'
        }
    },
    handover: {
        title: 'Przekaż urządzenie', start: 'Rozpocznij turę', resume: 'Wznów turę',
        defend: 'Przejdź do obrony',
        defense: {
            dragon: 'Przekaż urządzenie osobie kierującej smokiem, aby zdecydowała o obronie.',
            dwarves: 'Przekaż urządzenie osobie kierującej krasnoludami, aby zdecydowała o obronie.'
        },
        dragon: 'Teraz gra osoba kierująca smokiem.',
        dwarves: 'Teraz gra osoba kierująca krasnoludami.'
    },
    sides: { dragon: 'Smok', dwarves: 'Krasnoludy' },
    characters: { dwarf1: 'Kusznik', dwarf2: 'Sieciarz', dwarf3: 'Zwiadowca', dragon: 'Smok' },
    abilities: { fly: 'Latanie', move: 'Chodzenie', fire: 'Zianie ogniem' },
    actions: { attack: 'Atak', crossbow: 'Kusza', move: 'Ruch', net: 'Sieć', fly: 'Lot', defense: 'Obrona' },
    board: {
        title: 'Plansza', keyboard: 'Strzałki wybierają pole lub figurę. Enter lub spacja zatwierdza wybór.',
        field: id => `Pole ${id}`, net: 'sieć',
        damage: (character, amount) => `${character} traci punkty życia (${amount}).`
    },
    roster: {
        title: 'Postacie', health: 'Życie postaci', armor: 'Pancerz', abilities: 'Pancerz i zdolności smoka',
        healthValue: (life, total) => `Życie: ${life} z ${total}`
    },
    cards: {
        setup: 'Figury do rozstawienia', title: 'Karty graczy',
        inHand: (count, limit) => `W ręce ${count} / ${limit}`,
        spent: (count, total) => `Zużyte ${count} / ${total}`,
        deselect: 'Odznacz', deselectCard: 'Odznacz kartę',
        teamMove: 'Ruch dwóch krasnoludów', flank: 'Podwójny atak', fire: 'Zianie ogniem',
        moveOne: 'Ruch o jedno pole', moveTwo: 'Ruch do dwóch pól',
        damage: (label, amount) => `${label} (${amount} pkt. obrażeń)`,
        hidden: index => `Karta ${index}. Zakryta`,
        label: (index, actions) => `Karta ${index}. ${actions}`,
        discardLabel: (index, actions) => `Karta ${index} do odrzucenia. ${actions}`
    },
    turn: {
        title: 'Tura i akcje', round: 'Runda', move: 'Ruch',
        dragon: 'Ruch smoka', dwarves: 'Ruch krasnoludów', setup: 'Rozstaw krasnoludy',
        confirmSetup: 'Potwierdź rozstawienie', adjustSetup: 'Aby przestawić krasnoluda, wybierz go na planszy.',
        furyActive: 'Furia aktywna', furyInfo: 'Furia daje krasnoludom dodatkową akcję w tej turze.',
        trapped: 'Smok w sieci', trappedInfo: 'Smok jest w sieci. Nie może chodzić ani latać.',
        passed: 'Smok spasował', passedInfo: 'Smok spasował, bo skończyły mu się karty.',
        discard: 'Odrzuć', discardSelected: 'Odrzuć wybrane karty',
        finish: 'Zakończ', finishMove: 'Zakończ ruch', skip: 'Bez ruchu', skipMove: 'Zagraj bez ruchu',
        drawByCount: ['Talia jest pusta', 'Dobierz jedną kartę', 'Dobierz dwie karty'],
        drawShortByCount: { 1: '+1 karta', 2: '+2 karty' },
        fury: 'Furia', furyCost: 'Użyj furii (−1 życia)',
        escapeShort: 'Uwolnij', escape: 'Uwolnij smoka (cała tura)'
    },
    combat: {
        title: { attack: 'Atak', net: 'Użyć sieci?', defense: 'Obrona', wounds: 'Obrażenia smoka' },
        cancelNet: 'Anuluj użycie sieci', cancelAttack: 'Anuluj atak', cancel: 'Anuluj',
        yes: 'TAK', no: 'NIE', useNet: 'Użyj sieci', attack: 'Czy chcesz wykonać atak?',
        targets: names => `Postacie objęte atakiem to ${names}.`,
        doubleHit: 'Smok musi obronić się przed dwoma osobnymi trafieniami.',
        net: 'Sieć unieruchomi smoka. Użycie karty kosztuje jedną akcję krasnoludów.',
        defense: 'Czy chcesz obronić tę postać przed atakiem?',
        noDefense: 'Brak karty obrony dla tego trafienia.', takeHit: 'Przyjmij trafienie',
        attackPower: 'Moc ataku', attackDamage: amount => `${amount} pkt. obrażeń`,
        hit: (number, total) => `Trafienie ${number} z ${total}`,
        defenseCard: 'Wybierz kartę obrony', defenseActionSeparator: ' i ',
        wounds: 'Gracz smoka przydziela obrażenia po wyczerpaniu pancerza.',
        chooseAbility: amount => `Wybierz zdolność (pozostało ${amount} pkt. obrażeń)`,
        assign: 'Przydziel obrażenie',
        hints: {
            attack: 'Po potwierdzeniu obrońca może zareagować, jeśli ma kartę obrony. Anulowanie zachowuje akcję i kartę.',
            defense: 'Wybrana karta zatrzyma trafienie. Możesz ją zagrać w reakcji na atak bez zużywania własnego ruchu.'
        }
    },
    result: {
        title: 'KONIEC GRY!', replay: 'Zagraj ponownie', dragon: 'Smok wygrywa.', dwarves: 'Krasnoludy wygrywają.',
        reasons: {
            dragonEliminated: 'Smok został pokonany.', dwarvesEliminated: 'Wszystkie krasnoludy zostały pokonane.',
            dragonNoActions: 'Smok nie ma dostępnych akcji.', dwarvesNoActions: 'Krasnoludy nie mają dostępnych akcji.'
        },
        statistics: {
            title: 'Statystyki partii', attacks: 'Wykonane ataki', blocks: 'Zablokowane trafienia',
            damage: 'Zadane obrażenia', moves: 'Ruchy figur', playedCards: 'Zagrane karty', discardedCards: 'Odrzucone karty',
            dragonLife: 'Życie smoka', dwarvesAlive: 'Ocalałe krasnoludy', outOf: (value, total) => `${value} z ${total}`,
            more: 'Więcej statystyk', flights: 'Loty', fireBreaths: 'Zionięcia ogniem', nets: 'Zarzucone sieci',
            crossbowShots: 'Strzały z kuszy', furyUses: 'Użycie Furii'
        }
    },
    hints: {
        actions: 'Dostępne akcje',
        action: { move: 'Ruch', fly: 'Lot', net: 'Sieć', crossbow: 'Strzał z kuszy', ranged: 'Atak z dystansu', melee: 'Atak z bliska' },
        tactic: { teamMove: 'Ruch dwóch krasnoludów', flank: 'Podwójny atak' },
        tacticDetail: {
            teamMove: 'Każdy wybrany krasnolud może przejść o jedno pole.',
            flank: 'Każde trafienie wymaga osobnej karty obrony.'
        },
        freeField: 'Wybierz podświetlone wolne pole.',
        secondMover: 'Wybierz drugiego krasnoluda lub zakończ ruch.',
        firstMover: 'Wybierz krasnoluda, którego chcesz przesunąć.',
        firstAttacker: 'Wybierz pierwszego krasnoluda obok smoka.',
        secondAttacker: 'Wybierz drugiego krasnoluda.',
        flankTarget: 'Wybierz smoka, żeby wykonać dwa osobne trafienia.',
        multiAction: 'Karta z kilkoma symbolami', chooseAction: 'Wybierz jedną z dostępnych akcji na karcie.',
        noTarget: 'Brak celu dla tej karty', chooseAnotherAction: 'Wybierz inną kartę lub skorzystaj z dostępnych akcji.',
        abilityLost: 'Smok utracił tę zdolność. Wybierz inną kartę.', dragonTrapped: 'Smok jest w sieci. Wybierz inną kartę.',
        finishMove: 'Kliknij Zakończ ruch.', skipMove: 'Kliknij Zagraj bez ruchu.',
        flankImpossible: 'Do podwójnego ataku potrzeba dwóch krasnoludów obok smoka. Wybierz inną kartę.',
        changeDwarf: 'Kliknij ponownie zaznaczoną figurę, aby wybrać innego krasnoluda.',
        noLegalTarget: 'Karta nie ma legalnego celu. Wybierz inną kartę lub akcję.',
        pickCrossbow: 'Wybierz Kusznika na planszy.', pickDwarf: 'Kliknij krasnoluda, który ma dostępny cel.',
        fire: 'Wybierz podświetlonego przeciwnika, aby wskazać linię ognia.', fireDetail: 'Atak obejmie wszystkie cele w tej linii.',
        attack: 'Wybierz podświetlonego przeciwnika i potwierdź atak.', targets: count => `Cele w zasięgu (${count})`,
        land: 'Wybierz podświetlone wolne pole do lądowania.', landingFields: count => `Wolne pola do lądowania (${count})`,
        secondStep: 'Drugi krok', secondStepInstruction: 'Wybierz wolne sąsiednie pole lub kliknij Zakończ ruch.',
        adjacentField: 'Wybierz podświetlone sąsiednie pole.', twoSteps: 'Ta karta pozwala wykonać dwa kroki.',
        discard: 'Odrzucanie kart', confirmDiscard: 'Potwierdź odrzucenie wybranych kart.',
        discardOne: 'Wybierz jedną kartę do odrzucenia.', discardTwo: 'Wybierz dwie karty do odrzucenia.',
        setup: 'Rozstawienie', placeFigure: 'Umieść wybraną figurę na podświetlonym wolnym polu.',
        chooseFigure: 'Kliknij jednego z krasnoludów pod planszą, żeby go rozstawić.',
        confirmSetup: 'Potwierdź rozstawienie, aby rozpocząć grę.',
        remainingFigures: count => `Figury do rozstawienia (${count})`,
        draw: count => count === 1 ? 'Dobierz 1 kartę' : 'Dobierz 2 karty',
        fury: 'Użyj furii', escape: 'Uwolnij smoka',
        dragonCard: 'Wybierz kartę smoka.', dwarfCard: 'Wybierz kartę krasnoludów.',
        canEscape: 'Możesz uwolnić smoka z sieci.', canFury: 'Możesz użyć furii.',
        drawInstruction: count => count === 1 ? 'Dobierz jedną kartę.' : 'Dobierz dwie karty.',
        noActions: 'W tej chwili brak dostępnych akcji.',
        escapeCost: 'Uwolnienie z sieci zużywa obie akcje tej tury.',
        escapeNextTurn: 'Smok może zdjąć sieć na początku swojej następnej tury.',
        firstTurn: 'W pierwszej turze smok ma jedną akcję.', netEffect: 'Zagranie sieci unieruchamia smoka.',
        dragonOptions: 'Co może zrobić smok?', dwarfOptions: 'Co mogą zrobić krasnoludy?'
    }
};

export const en = {
    title: ['Dragon', 'and', 'Dwarves'],
    header: {
        expand: 'Expand header', collapse: 'Collapse header', showBar: 'Show sidebar', hideBar: 'Hide sidebar',
        rules: 'Rules', fullscreen: 'Full screen', exitFullscreen: 'Exit full screen',
        fullscreenError: 'The browser blocked the change to full-screen mode.'
    },
    rulebook: {
        title: 'Drako rulebook', zoom: 'Zoom in', fit: 'Fit page', close: 'Close rulebook',
        navigation: 'Rulebook pages', previous: 'Back', next: 'Next',
        pageError: 'The page could not be loaded. Try again.',
        counter: (page, total) => `Page ${page} of ${total}`, pageLabel: (page, title) => `Page ${page}. ${title}`,
        pageTitles: [
            'Cover', 'Game objective and components', 'Game setup', 'How to play',
            'Movement, attacks and damage', 'Dwarf card symbols', 'Examples of dwarf actions',
            'Dragon card symbols', 'Dragon abilities', 'Dwarf abilities', 'End of the game', 'Epilogue'
        ]
    },
    settings: {
        title: 'Settings', hints: 'In-game hints', motion: 'Reduce motion',
        saveNote: 'Settings are saved automatically.',
        motionNote: 'The game also follows your system setting.',
        handover: 'Turn handover screen', language: 'Language',
        handoverNote: 'Pass the device before each turn and before defending. During a turn, only the active player’s cards and counts are visible.',
        reset: 'Restore defaults', close: 'Close',
        restart: 'Start over', restartTitle: 'Start a new game?',
        restartWarning: 'Progress in the current game will be lost.', cancel: 'Cancel',
        offline: {
            title: 'Offline play', download: 'Download game files', remove: 'Remove offline files',
            updateFiles: 'Update offline files',
            missing: 'Download about 2 MB to open the game without an internet connection.',
            ready: 'The game is available offline. Removal also clears downloaded rulebook pages.',
            removed: 'Offline files removed. You’ll need an internet connection to open the game again.',
            update: 'An earlier version is saved. You can update or remove it.',
            statusPending: 'Checking offline files…',
            downloadPending: 'Downloading game files…', removePending: 'Removing offline files…',
            statusError: 'Could not check the offline files.',
            downloadError: 'Download failed. Check your connection and try again.',
            removeError: 'Could not remove the offline files. Try again.'
        }
    },
    handover: {
        title: 'Pass the device', start: 'Start turn', resume: 'Resume turn',
        defend: 'Continue to defense',
        defense: {
            dragon: 'Pass the device to the dragon player so they can decide how to defend.',
            dwarves: 'Pass the device to the dwarf player so they can decide how to defend.'
        },
        dragon: 'Pass the device to the dragon player.',
        dwarves: 'Pass the device to the dwarf player.'
    },
    sides: { dragon: 'Dragon', dwarves: 'Dwarves' },
    characters: { dwarf1: 'Crossbowman', dwarf2: 'Net thrower', dwarf3: 'Scout', dragon: 'Dragon' },
    abilities: { fly: 'Flight', move: 'Walking', fire: 'Fire breath' },
    actions: { attack: 'Attack', crossbow: 'Crossbow', move: 'Move', net: 'Net', fly: 'Fly', defense: 'Defense' },
    board: {
        title: 'Board', keyboard: 'Use the arrow keys to select a space or figure. Press Enter or Space to confirm.',
        field: id => `Space ${id}`, net: 'net',
        damage: (character, amount) => `${character} loses health (${amount}).`
    },
    roster: {
        title: 'Characters', health: 'Character health', armor: 'Armor', abilities: 'Dragon armor and abilities',
        healthValue: (life, total) => `Health: ${life} of ${total}`
    },
    cards: {
        setup: 'Figures to place', title: 'Players’ cards',
        inHand: (count, limit) => `In hand ${count} / ${limit}`,
        spent: (count, total) => `Used ${count} / ${total}`,
        deselect: 'Deselect', deselectCard: 'Deselect card',
        teamMove: 'Move two dwarves', flank: 'Double attack', fire: 'Fire breath',
        moveOne: 'Move one space', moveTwo: 'Move up to two spaces',
        damage: (label, amount) => `${label} (${amount} damage)`,
        hidden: index => `Card ${index}. Face down`,
        label: (index, actions) => `Card ${index}. ${actions}`,
        discardLabel: (index, actions) => `Card ${index} to discard. ${actions}`
    },
    turn: {
        title: 'Turn and actions', round: 'Round', move: 'Action',
        dragon: 'Dragon’s turn', dwarves: 'Dwarves’ turn', setup: 'Place the dwarves',
        confirmSetup: 'Confirm setup', adjustSetup: 'To move a dwarf, select it on the board.',
        furyActive: 'Fury active', furyInfo: 'Fury gives the dwarves an extra action this turn.',
        trapped: 'Dragon caught in the net', trappedInfo: 'The dragon is caught in the net and cannot walk or fly.',
        passed: 'Dragon passed', passedInfo: 'The dragon passed because it ran out of cards.',
        discard: 'Discard', discardSelected: 'Discard selected cards',
        finish: 'Finish', finishMove: 'Finish move', skip: 'Skip move', skipMove: 'Play without moving',
        drawByCount: ['The deck is empty', 'Draw one card', 'Draw two cards'],
        drawShortByCount: { 1: '+1 card', 2: '+2 cards' },
        fury: 'Fury', furyCost: 'Use fury (−1 health)',
        escapeShort: 'Escape', escape: 'Free the dragon (whole turn)'
    },
    combat: {
        title: { attack: 'Attack', net: 'Use the net?', defense: 'Defense', wounds: 'Dragon wounds' },
        cancelNet: 'Cancel net', cancelAttack: 'Cancel attack', cancel: 'Cancel',
        yes: 'YES', no: 'NO', useNet: 'Use the net', attack: 'Do you want to attack?',
        targets: names => `This attack targets ${names}.`,
        doubleHit: 'The dragon must defend against two separate hits.',
        net: 'The net immobilizes the dragon. Playing this card costs one dwarf action.',
        defense: 'Do you want to defend this character against the attack?',
        noDefense: 'No defense card is available for this hit.', takeHit: 'Take the hit',
        attackPower: 'Attack power', attackDamage: amount => `${amount} damage`,
        hit: (number, total) => `Hit ${number} of ${total}`,
        defenseCard: 'Choose a defense card', defenseActionSeparator: ' and ',
        wounds: 'The dragon player assigns damage after the armor is depleted.',
        chooseAbility: amount => `Choose an ability (${amount} damage to assign)`,
        assign: 'Assign wound',
        hints: {
            attack: 'After you confirm, the defender can respond if they have a defense card. Canceling keeps your action and card.',
            defense: 'The selected card blocks the hit. You can play it in response to the attack without spending an action.'
        }
    },
    result: {
        title: 'GAME OVER!', replay: 'Play again', dragon: 'The dragon wins.', dwarves: 'The dwarves win.',
        reasons: {
            dragonEliminated: 'The dragon was defeated.', dwarvesEliminated: 'All the dwarves were defeated.',
            dragonNoActions: 'The dragon has no available actions.', dwarvesNoActions: 'The dwarves have no available actions.'
        },
        statistics: {
            title: 'Match statistics', attacks: 'Attacks made', blocks: 'Hits blocked',
            damage: 'Damage dealt', moves: 'Piece moves', playedCards: 'Cards played', discardedCards: 'Cards discarded',
            dragonLife: 'Dragon health', dwarvesAlive: 'Dwarves alive', outOf: (value, total) => `${value} of ${total}`,
            more: 'More statistics', flights: 'Flights', fireBreaths: 'Fire attacks', nets: 'Nets thrown',
            crossbowShots: 'Crossbow shots', furyUses: 'Fury used'
        }
    },
    hints: {
        actions: 'Available actions',
        action: { move: 'Move', fly: 'Fly', net: 'Net', crossbow: 'Crossbow shot', ranged: 'Ranged attack', melee: 'Melee attack' },
        tactic: { teamMove: 'Move two dwarves', flank: 'Double attack' },
        tacticDetail: {
            teamMove: 'Each selected dwarf can move one space.',
            flank: 'Each hit requires a separate defense card.'
        },
        freeField: 'Choose a highlighted empty space.',
        secondMover: 'Choose a second dwarf or finish the move.',
        firstMover: 'Choose the dwarf you want to move.',
        firstAttacker: 'Choose the first dwarf next to the dragon.',
        secondAttacker: 'Choose the second dwarf.',
        flankTarget: 'Choose the dragon to land two separate hits.',
        multiAction: 'Card with multiple symbols', chooseAction: 'Choose one of the available actions on the card.',
        noTarget: 'No target for this card', chooseAnotherAction: 'Choose a different card or use another available action.',
        abilityLost: 'The dragon lost this ability. Choose another card.', dragonTrapped: 'The dragon is caught in the net. Choose another card.',
        finishMove: 'Select Finish move.', skipMove: 'Select Play without moving.',
        flankImpossible: 'A double attack requires two dwarves next to the dragon. Choose another card.',
        changeDwarf: 'Select the highlighted figure again to choose another dwarf.',
        noLegalTarget: 'This card has no legal target. Choose another card or action.',
        pickCrossbow: 'Choose the Crossbowman on the board.', pickDwarf: 'Choose a dwarf with a target in range.',
        fire: 'Choose a highlighted opponent to aim the fire breath.', fireDetail: 'The attack hits all targets in that line.',
        attack: 'Choose a highlighted opponent and confirm the attack.', targets: count => `Targets in range (${count})`,
        land: 'Choose a highlighted empty space to land on.', landingFields: count => `Empty landing spaces (${count})`,
        secondStep: 'Second step', secondStepInstruction: 'Choose an empty adjacent space or select Finish move.',
        adjacentField: 'Choose a highlighted adjacent space.', twoSteps: 'This card lets you move two steps.',
        discard: 'Discarding cards', confirmDiscard: 'Confirm your card selection.',
        discardOne: 'Choose one card to discard.', discardTwo: 'Choose two cards to discard.',
        setup: 'Setup', placeFigure: 'Place the selected figure on a highlighted empty space.',
        chooseFigure: 'Choose a dwarf below the board to place it.',
        confirmSetup: 'Confirm the setup to start the game.',
        remainingFigures: count => `Figures to place (${count})`,
        draw: count => count === 1 ? 'Draw 1 card' : 'Draw 2 cards',
        fury: 'Use fury', escape: 'Free the dragon',
        dragonCard: 'Choose a dragon card.', dwarfCard: 'Choose a dwarf card.',
        canEscape: 'You can free the dragon from the net.', canFury: 'You can use fury.',
        drawInstruction: count => count === 1 ? 'Draw one card.' : 'Draw two cards.',
        noActions: 'There are no available actions right now.',
        escapeCost: 'Escaping the net uses both actions this turn.',
        escapeNextTurn: 'The dragon can remove the net at the start of its next turn.',
        firstTurn: 'The dragon has one action on its first turn.', netEffect: 'Playing the net immobilizes the dragon.',
        dragonOptions: 'What can the dragon do?', dwarfOptions: 'What can the dwarves do?'
    }
};
