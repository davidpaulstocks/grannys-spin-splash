/**
 * The near floor (docs/GARDEN_NEARFLOOR_CHEST_2026-12-30.md). The owner, on an iPhone: "it still feels awkward to
 * fire at targets close to me... make the rule that targets are always at least about 50% deep into the garden".
 * No creature sits or stands in the nearer part of the play area.
 */

/** The kill switch: false and creatures use the whole play area as before. `?nearfloor=0` in a test-link build. */
export const NEAR_FLOOR_ON = true;
export const NEAR_FLOOR_PARAM = 'nearfloor';

/** How far up the play area (0 the play line by Granny, 1 the top of the lanes) the nearest a creature may be is. */
export const NEAR_FLOOR_SHARE = 0.5;
