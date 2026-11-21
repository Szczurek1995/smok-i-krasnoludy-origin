import { highlightCardFields } from '@/composables/useFields.js';
import { recordMovement } from '@/composables/boardMotion.js';

export const moveCharacter = (game, source, destination, card) => {
    destination.character = source.character;
    source.character = '';
    source.selected = false;
    recordMovement(game, [destination.character], card.chosen === 'fly' ? 'fly' : 'walk');

    if (card.doublemove && game.doubleMove === 1) {
        game.firstTeamMover = destination.character;
        game.doubleMove = 2;
        highlightCardFields(game, card);
    } else if (card.move > 1 && game.doubleMove === 1) {
        destination.selected = true;
        game.doubleMove += 1;
        highlightCardFields(game, card);
    } else {
        game.finishMove(card.id);
    }
};
