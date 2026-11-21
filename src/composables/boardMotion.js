export const DAMAGE_FEEDBACK_MS = 640;
export const REDUCED_DAMAGE_FEEDBACK_MS = 180;

export const recordMovement = (game, characters, kind) => {
    game.lastMovement = { id: (game.lastMovement?.id ?? 0) + 1, characters, kind };
};
