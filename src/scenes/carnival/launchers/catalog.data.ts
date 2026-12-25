/**
 * The ninety launchers in ladder order (docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 5,
 * approved by the owner on 2026-12-23): sorted by awe, from a pocket sling to a colossus, the
 * Macaron Blaster last and alone. One line a launcher, read by `catalogRules.ts`:
 *
 *   id | name | engine class | payload count | material | main accent glow | art
 *
 * `count` is the table's bracketed number (bombs, hops, darts, columns), `-` for none; colours are
 * palette names (`NAMED_COLOURS`) or hex; `art` is the older launcher whose pictures a new one
 * borrows until its own are painted (`-` for the 78 that keep their own id and pictures). The tier
 * a launcher stands in comes from its place (`TIERS`). The tests in `tests/unit/catalog.test.ts`
 * check the table's rules: neighbours never share a payload or a material, the first eight
 * payloads are eight, every engine allows its class, the 78 old ids are all here.
 */

import type { GunRarity } from '../../../entities/gun/gun.types';
import { COLOUR } from '../../../utils/colour';
import { LADDER_EXCITING, LADDER_SWAPS, swapTable } from './ladderExciting.data';

/** One tier of the ladder: its rarity in code, its name, and the last launcher in it (1-based). */
export interface Tier {
  readonly rarity: GunRarity;
  readonly name: string;
  readonly lastOrder: number;
}

/** The nine tiers (section 4.1); a tier's pips are its index plus one. */
export const TIERS: readonly Tier[] = [
  { rarity: 'common', name: 'Pocket', lastOrder: 4 },
  { rarity: 'rare', name: 'Backyard', lastOrder: 13 },
  { rarity: 'epic', name: 'Workshop', lastOrder: 24 },
  { rarity: 'legendary', name: 'Wild', lastOrder: 38 },
  { rarity: 'mythic', name: 'Quest', lastOrder: 51 },
  { rarity: 'fabled', name: 'Deep and Legends', lastOrder: 65 },
  { rarity: 'cosmic', name: 'Storm and Space', lastOrder: 80 },
  { rarity: 'titan', name: 'Titan', lastOrder: 89 },
  { rarity: 'ultimate', name: 'Ultimate', lastOrder: 90 },
];

/** Palette names the table may use for a colour. */
export const NAMED_COLOURS: Readonly<Record<string, number>> = {
  pink: COLOUR.grannyPink,
  blue: COLOUR.waterBlue,
  gold: COLOUR.sunnyGold,
  orange: COLOUR.heatOrange,
  mint: COLOUR.mintGreen,
  ink: COLOUR.ink,
  slate: COLOUR.softSlate,
  cloud: COLOUR.cloud,
};

const BASE_TABLE = `
shark_soaker | Shark Soaker | sling 1 | bomb - | water | blue cloud pink | -
bubble_blitz | Bubble Blitz | sling 1 | rapid 3 | bubble | pink blue c8a2ff | -
squirter | The Squirter | wrist 1 | triple - | water | pink blue gold | -
slime_slinger | Slime Slinger | spring 1 | puddle - | slime | mint orange ink | -
rocking_chair_flinger | Rocking Chair Flinger | catapult 3 | lobber - | water | pink b07a4a mint | cricket_bat_blaster
splashjr | Splash Jr | pump 2 | bouncer - | jelly | mint orange cloud | -
paper_plane_launcher | Paper Plane Launcher | crossbow 2 | piercer - | confetti | cloud blue pink | -
hydro_blaster | Hydro Blaster | pump 2 | wide - | water | blue cloud orange | -
snowball_slinger | Snowball Slinger | wrist 2 | volley 5 | snow | dff1fb pink gold | -
popcorn_popper | Popcorn Popper | spring 2 | cluster 5 | candy | e23b4e cloud gold | strike_popper
bowling_ball_blaster | Bowling Ball Blaster | catapult 2 | roller - | water | 2a4b9b cloud e23b4e | -
whistle_blaster | Whistle Blaster | pump 2 | triple - | bubble | c0c6d0 gold pink | -
coffee_cannon | Cocoa Cannon | cannon 3 | puddle - | choc | 7a4a2a cloud pink | -
spin_cycle_soaker | Spin Cycle Soaker | pump 3 | wide - | foam | cloud blue mint | jetski_jetter
teddy_blaster | Teddy Blaster | sling 2 | bouncer 2 | glitter | c8915a pink gold | -
stapler_squirter | Stapler Squirter | crossbow 2 | rapid 4 | ink | e23b4e c0c6d0 2a4b9b | -
tea_kettle_torrent | Tea Kettle Torrent | pump 2 | puddle - | steam | mint cloud c9a44a | -
soaker3000 | Soaker 3000 | pump 3 | triple - | fizz | pink blue c0c6d0 | -
windup_zapper | Wind-Up Zapper | spring 2 | bouncer 2 | zap | mint c9a44a orange | -
cricket_bat_blaster | Cricket Bat Blaster | catapult 3 | piercer - | paint | e8d29a e23b4e cloud | -
goal_getter | Goal Getter | ballista 3 | volley 5 | water | cloud pink ink | -
strike_popper | Strike Popper | spring 3 | rapid 4 | confetti | cloud e23b4e blue | -
mega_cannon | MEGA CANNON | cannon 4 | cluster 6 | water | pink blue gold | -
castle_crasher | Castle Crasher | trebuchet 5 | mega - | paint | pink gold blue | castle_cannon
triceratops_tank | Tricera-Tank | ballista 4 | geyser 3 | water | mint orange blue | -
banana_blaster | Banana Blaster | sling 2 | boomerang - | foam | ffe14d mint 8a5a2b | -
snake_blaster | Snake Blaster | spring 3 | seeker 2 | slime | 3fae5a gold orange | -
chicken_egg_blaster | Chicken Egg Blaster | catapult 3 | sticky - | honey | cloud e23b4e gold | -
penguin_popper | Penguin Popper | spring 2 | roller - | ice | ink blue orange | -
cactus_cannon | Cactus Cannon | cannon 3 | piercer - | fizz | 5aa64b c8693a pink | -
peacock_blaster | Peacock Blaster | crossbow 3 | triple - | glitter | 1f9e9a mint gold | -
coconut_cannon | Coconut Cannon | catapult 4 | bouncer 2 | foam | 4caf50 8a5a2b e8d29a | -
seal_splasher | Seal Splasher | sling 2 | volley 5 | water | 8f99a6 e23b4e blue | -
vine_whipper | Vine Whipper | crossbow 3 | puddle - | mud | 5aa64b pink 8a5a2b | -
pineapple_blaster | Pineapple Blaster | cannon 4 | cluster 6 | fizz | f2c230 5aa64b c9a44a | -
jellyfish_jet | Jellyfish Jet | pump 3 | wide - | jelly | c8a2ff pink f7d6ff | -
scarab_spinner | Scarab Spinner | spring 3 | roller - | glitter | gold mint ink | -
giraffe_flinger | Giraffe Flinger | trebuchet 5 | mega - | paint | f2c230 8a5a2b pink | coconut_cannon
ogre_spoon | Ogre's Big Spoon | catapult 5 | volley 7 | mud | 8a5a2b 8f99a6 mint | anchor_launcher
knights_lance | Knight's Lance | ballista 4 | piercer - | glitter | c0c6d0 gold pink | -
tiki_torrent | Tiki Torrent | catapult 3 | rapid 4 | water | blue orange c9a44a | -
lasso_looper | Lasso Looper | wrist 2 | seeker 3 | fizz | c9a44a orange ink | -
ghost_gusher | Ghost Gusher | pump 3 | puddle - | steam | dff1fb mint c9a44a | -
pumpkin_pumper | Pumpkin Pumper | catapult 3 | lobber - | paint | orange 5aa64b gold | -
anchor_launcher | Anchor Launcher | catapult 4 | roller - | foam | gold 2a3f6b c9a44a | -
crown_jewel | Crown Jewel | crossbow 3 | cluster 6 | glitter | pink gold 4fc3f7 | -
steam_train_soaker | Steam Train Soaker | cannon 4 | piercer - | steam | blue gold e23b4e | -
hot_rod_hose | Hot Rod Hose | pump 4 | rapid 5 | lava | orange gold c0c6d0 | -
traffic_light_blaster | Traffic Light Blaster | crossbow 3 | triple - | paint | slate e23b4e 5aa64b | -
stretch_blue_blaster | Stretch Blue Blaster | ballista 4 | bouncer 2 | zap | c9a44a 8a5a2b 3d8bff | -
castle_cannon | Castle Cannon | cannon 5 | wide - | water | 9aa0a8 cloud pink | -
kraken_cannon | Kraken Cannon | colossus 5 | sticky - | ink | 8e5bd0 pink 2a3f6b | -
submarine_soaker | Submarine Soaker | cannon 4 | seeker 3 | bubble | f2d43a blue c9a44a | -
surf_soaker | Surf Soaker | catapult 4 | wave - | water | blue cloud orange | -
jetski_jetter | Jet-Ski Jetter | pump 4 | piercer - | foam | blue pink cloud | -
speedboat_spray | Speedboat Spray | spring 4 | roller - | water | mint pink c0c6d0 | -
neptunes_trident | Neptune's Trident | ballista 4 | triple 5 | glitter | 2a3f6b gold mint | -
whale_wallop | Whale Wallop | catapult 5 | geyser - | water | 4a7fc1 cloud blue | surf_soaker
mammoth_mangonel | Mammoth Mangonel | trebuchet 5 | freeze - | snow | 8a5a2b f3ead2 dff1fb | iceberg_cannon
dragon_drencher | Dragon Drencher | crossbow 5 | rapid 5 | lava | orange gold ffcf7a | -
unicorn_sparkler | Unicorn Sparkler | ballista 4 | bouncer 2 | candy | cloud c8a2ff gold | -
star_pony | Star Pony | spring 4 | pinball - | stardust | cloud pink gold | -
phoenix_fury | Phoenix Fury | trebuchet 5 | cluster 8 | lava | e0a526 orange pink | -
crystal_blaster | Crystal Blaster | ballista 4 | piercer - | zap | c9a44a e23b4e 3d8bff | -
robo_rex | Robo-Rex | colossus 6 | mega - | stardust | mint orange 3d5bd5 | -
thunder_soaker | Thunder Soaker | cannon 5 | bouncer 3 | zap | 2a3f6b gold cloud | -
blizzard_blaster | Blizzard Blaster | catapult 5 | freeze - | ice | 9fd8f0 cloud c0c6d0 | -
turbo_tornado | Turbo Tornado | pump 5 | vortex - | water | mint orange d8d8d8 | -
inferno | Inferno | cannon 5 | wide - | lava | d93030 orange gold | -
rainbow_rocket | Rainbow Rocket | ballista 5 | volley 7 | paint | c0c6d0 gold pink | -
iceberg_cannon | Iceberg Cannon | cannon 5 | lobber - | ice | dff1fb blue orange | -
sandstorm_blower | Sandstorm Blower | pump 5 | wave - | mud | e3c58f c9a44a orange | -
oasis_soaker | Oasis Soaker | catapult 5 | rain - | water | 5aa64b blue e3c58f | -
aurora_blaster | Aurora Blaster | crossbow 5 | boomerang - | glitter | mint pink 2a3f6b | -
volcano_blaster | Volcano Blaster | colossus 6 | geyser 3 | lava | 7d7f87 orange gold | -
meteor_blaster | Meteor Blaster | trebuchet 6 | mega - | stardust | 8f99a6 orange 8a8f99 | -
rocket_ship_soaker | Rocket Ship Soaker | ballista 5 | seeker 5 | fizz | pink cloud blue | -
saucer_spinner | Saucer Spinner | spring 5 | bola - | zap | blue mint gold | -
hover_suck_blaster | Hover Suck Blaster | pump 5 | vortex - | bubble | blue gold ffe14d | -
galaxy_blaster | Galaxy Blaster | colossus 6 | cluster 10 | stardust | 1d2350 mint pink | -
ferris_flinger | Ferris Flinger | colossus 6 | rapid 7 | candy | e23b4e gold pink | star_pony
alphorn_avalanche | Alphorn Avalanche | cannon 6 | roller - | snow | c9a44a cloud e23b4e | -
honey_hive_hurler | Honey Hive Hurler | trebuchet 6 | sticky - | honey | e0a526 8a5a2b ink | scarab_spinner
jumbo_squirt | Jumbo Squirt | cannon 6 | wave - | water | 8f99b0 pink gold | alphorn_avalanche
summit_storm | Summit Storm | catapult 6 | rain - | zap | 9fd8f0 cloud gold | -
tower_of_showers | Tower of Showers | colossus 6 | volley 9 | fizz | cloud blue pink | goal_getter
black_hole_blaster | Black Hole Blaster | pump 6 | vortex - | ink | 1d2350 pink blue | -
supernova | SUPERNOVA | ballista 6 | mega - | glitter | gold pink blue | -
omega_soaker | OMEGA SOAKER | trebuchet 6 | triple 5 | water | gold 2d4fb5 pink | -
macaron_blaster | Macaron Blaster | colossus 6 | volley 9 | candy | 9fe3c4 c8a2ff pink | -
`;

/** The catalogue as played: the base table with the exciting early launchers on the early rungs. */
export const CATALOG_TABLE = LADDER_EXCITING ? swapTable(BASE_TABLE, LADDER_SWAPS) : BASE_TABLE;
