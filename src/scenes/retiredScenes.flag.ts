/**
 * Kill switch for WP4's lazy scene list: true keeps the retired games' scenes out of a Carnival launch's
 * downloads (a separate script, fetched only by a launch that plays an older flow); false fetches them
 * for everyone before the game starts, as the main script used to carry them.
 */
export const LAZY_RETIRED_SCENES = true;
