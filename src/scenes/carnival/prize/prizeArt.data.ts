/**
 * Kill switch for fetching a launcher's gun picture (the small picture and nozzle point the world's
 * first frame asks for) as soon as the launcher is prized or equipped. Without it the next world's
 * art gate waited 2 to 6 s on those two files, an empty wall between worlds (the PFT gate, 2026-12-25).
 */
export const PRIZE_GUN_ART_AHEAD = true;
