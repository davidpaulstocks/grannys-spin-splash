# The ladder floor, built (round 3, `pay` arm, 2026-12-24)

Pops a second by the model in `launchers/payloads/popRate.ts` (a still crowd 90 px apart, a row of 21 and a grid of 25, the mean of the two over the engine's beat; a reload multiple quickens the beat). Round 2 is the arm as merged before this round. Round 3 before the floor has the walking rapid, the trimmed cluster and the Macaron Blaster's own payload. The floor is 0.9 of the median of the five launchers before (after their floors) and never less than the arm-off value; the last launcher's floor is also the median of the ten best before it and the very best. Lift: more of what it throws, then every radius it has (x, at most 1.5, never past 320 px), then its reload (x, at least 0.6). The table it produces is `src/scenes/carnival/launchers/payloads/ladderFloor.data.ts`, generated and checked by `tests/unit/ladderFloor.test.ts`.

**The Macaron Blaster is first of the 90** after the floor: 28.79 pops a second against 27.63 for the next (Crown Jewel). Its own payload pops 13 of the row and 25 of the grid in one throw (more than any launcher), 17.27 a second on its colossus's 1100 ms beat; the floor gives it every radius x1.5 and a reload x0.6 to stand above the Crown Jewel.

**Lifted: 43 of 90; reaching their floor: 36; short at every cap: 7.** Drops of more than 15% from the launcher before: 31 in round 2, 30 in round 3 before the floor, **19 after it**.

| Rung | Launcher              | Payload   | Engine        | Round 2 | Round 3 before | Floor | After | Lift                      | Short |
| ---: | --------------------- | --------- | ------------- | ------: | -------------: | ----: | ----: | ------------------------- | ----- |
|    1 | Shark Soaker          | bomb      | sling 400     |    2.50 |           2.50 |  2.50 |  2.50 | none                      |       |
|    2 | Bubble Blitz          | rapid     | sling 400     |    2.50 |           3.75 |  2.50 |  3.75 | none                      |       |
|    3 | The Squirter          | triple    | wrist 440     |    6.82 |           6.82 |  6.82 |  6.82 | none                      |       |
|    4 | Slime Slinger         | puddle    | spring 420    |    9.52 |           9.52 |  9.52 |  9.52 | none                      |       |
|    5 | Rocking Chair Flinger | lobber    | catapult 680  |    8.82 |           8.82 |  8.82 |  8.82 | none                      |       |
|    6 | Splash Jr             | bouncer   | pump 520      |    3.85 |           3.85 |  6.14 |  7.69 | +2 more                   |       |
|    7 | Paper Plane Launcher  | piercer   | crossbow 380  |    7.89 |           7.89 |  7.89 |  7.89 | none                      |       |
|    8 | Hydro Blaster         | wide      | pump 520      |   13.46 |          13.46 | 13.46 | 13.46 | none                      |       |
|    9 | Snowball Slinger      | volley    | wrist 440     |   11.36 |          11.36 |  7.94 | 11.36 | none                      |       |
|   10 | Popcorn Popper        | cluster   | spring 420    |   23.81 |          23.81 | 16.67 | 23.81 | none                      |       |
|   11 | Bowling Ball Blaster  | roller    | catapult 680  |    4.41 |           4.41 | 10.23 | 10.50 | splash x1.5, reload x0.7  |       |
|   12 | Whistle Blaster       | triple    | pump 520      |    5.77 |           5.77 | 10.23 |  9.62 | reload x0.6               | short |
|   13 | Cocoa Cannon          | puddle    | cannon 760    |    5.26 |           5.26 | 10.23 | 10.53 | splash x1.5, reload x0.75 |       |
|   14 | Spin Cycle Soaker     | wide      | pump 520      |   13.46 |          13.46 | 13.46 | 13.46 | none                      |       |
|   15 | Teddy Blaster         | bouncer   | sling 400     |    7.50 |           7.50 |  9.47 | 10.00 | +1 more                   |       |
|   16 | Stapler Squirter      | rapid     | crossbow 380  |    2.63 |           5.26 |  9.45 | 14.47 | splash x1.3               |       |
|   17 | Tea Kettle Torrent    | puddle    | pump 520      |   11.54 |          11.54 | 11.54 | 11.54 | none                      |       |
|   18 | Soaker 3000           | triple    | pump 520      |    5.77 |           5.77 | 10.38 |  9.62 | reload x0.6               | short |
|   19 | Wind-Up Zapper        | bouncer   | spring 420    |    7.14 |           7.14 | 10.38 | 11.90 | +2 more                   |       |
|   20 | Cricket Bat Blaster   | piercer   | catapult 680  |    4.41 |           4.41 | 10.38 |  7.35 | reload x0.6               | short |
|   21 | Goal Getter           | volley    | ballista 600  |    8.33 |           8.33 | 10.38 | 10.42 | reload x0.8               |       |
|   22 | Strike Popper         | rapid     | spring 420    |    2.38 |           4.76 |  9.38 | 13.10 | splash x1.25              |       |
|   23 | MEGA CANNON           | cluster   | cannon 760    |   19.08 |          13.82 |  9.38 | 13.82 | none                      |       |
|   24 | Castle Crasher        | mega      | trebuchet 950 |    8.42 |           8.42 | 10.71 | 11.23 | splash x1.5, reload x0.75 |       |
|   25 | Tricera-Tank          | geyser    | ballista 600  |   13.33 |          13.33 | 11.67 | 13.33 | none                      |       |
|   26 | Banana Blaster        | boomerang | sling 400     |   17.50 |          17.50 | 11.79 | 17.50 | none                      |       |
|   27 | Snake Blaster         | seeker    | spring 420    |    9.52 |           9.52 | 12.00 | 12.53 | +2 more, reload x0.95     |       |
|   28 | Chicken Egg Blaster   | sticky    | catapult 680  |    8.82 |           8.82 | 12.00 | 12.61 | splash x1.5, reload x0.7  |       |
|   29 | Penguin Popper        | roller    | spring 420    |    9.52 |           9.52 | 11.34 | 11.90 | splash x1.05              |       |
|   30 | Cactus Cannon         | piercer   | cannon 760    |    9.21 |           9.21 | 11.34 | 11.84 | splash x1.45              |       |
|   31 | Peacock Blaster       | triple    | crossbow 380  |    7.89 |           7.89 | 11.28 | 11.28 | reload x0.7               |       |
|   32 | Coconut Cannon        | bouncer   | catapult 680  |    4.41 |           4.41 | 10.71 | 11.31 | +2 more, reload x0.65     |       |
|   33 | Seal Splasher         | volley    | sling 400     |   12.50 |          12.50 | 10.66 | 12.50 | none                      |       |
|   34 | Vine Whipper          | puddle    | crossbow 380  |   15.79 |          15.79 | 15.79 | 15.79 | none                      |       |
|   35 | Pineapple Blaster     | cluster   | cannon 760    |   19.08 |          13.82 | 10.66 | 13.82 | none                      |       |
|   36 | Jellyfish Jet         | wide      | pump 520      |   13.46 |          13.46 | 13.46 | 13.46 | none                      |       |
|   37 | Scarab Spinner        | roller    | spring 420    |   11.90 |          11.90 | 12.12 | 12.53 | splash x1.5, reload x0.95 |       |
|   38 | Giraffe Flinger       | mega      | trebuchet 950 |    8.42 |           8.42 | 12.12 | 12.96 | splash x1.5, reload x0.65 |       |
|   39 | Ogre's Big Spoon      | volley    | catapult 680  |    7.35 |           7.35 | 12.12 | 12.61 | +2 more, reload x0.7      |       |
|   40 | Knight's Lance        | piercer   | ballista 600  |   15.00 |          15.00 | 15.00 | 15.00 | none                      |       |
|   41 | Tiki Torrent          | rapid     | catapult 680  |    1.47 |           9.56 | 11.66 | 11.95 | splash x1.5, reload x0.8  |       |
|   42 | Lasso Looper          | seeker    | wrist 440     |   11.36 |          11.36 | 11.34 | 11.36 | none                      |       |
|   43 | Ghost Gusher          | puddle    | pump 520      |   11.54 |          11.54 | 11.54 | 11.54 | none                      |       |
|   44 | Pumpkin Pumper        | lobber    | catapult 680  |   10.29 |          10.29 | 10.75 | 11.03 | splash x1.35              |       |
|   45 | Anchor Launcher       | roller    | catapult 680  |   13.24 |          13.24 | 13.24 | 13.24 | none                      |       |
|   46 | Crown Jewel           | cluster   | crossbow 380  |   39.47 |          27.63 | 21.05 | 27.63 | none                      |       |
|   47 | Steam Train Soaker    | piercer   | cannon 760    |   14.47 |          14.47 | 11.84 | 14.47 | none                      |       |
|   48 | Hot Rod Hose          | rapid     | pump 520      |    1.92 |          12.50 | 11.91 | 12.50 | none                      |       |
|   49 | Traffic Light Blaster | triple    | crossbow 380  |    7.89 |           7.89 | 11.91 | 13.16 | +1 more                   |       |
|   50 | Stretch Blue Blaster  | bouncer   | ballista 600  |    5.00 |           5.00 | 11.91 | 12.82 | +2 more, reload x0.65     |       |
|   51 | Castle Cannon         | wide      | cannon 760    |   10.53 |          10.53 | 11.84 | 12.38 | splash x1.5, reload x0.85 |       |
|   52 | Kraken Cannon         | sticky    | colossus 1100 |    5.45 |           5.45 | 11.54 | 11.89 | splash x1.5, reload x0.65 |       |
|   53 | Submarine Soaker      | seeker    | cannon 760    |    6.58 |           6.58 | 11.25 | 10.96 | reload x0.6               | short |
|   54 | Surf Soaker           | wide      | catapult 680  |   11.76 |          11.76 | 11.76 | 11.76 | none                      |       |
|   55 | Jet-Ski Jetter        | piercer   | pump 520      |   17.31 |          17.31 | 17.31 | 17.31 | none                      |       |
|   56 | Speedboat Spray       | roller    | spring 420    |   21.43 |          21.43 | 21.43 | 21.43 | none                      |       |
|   57 | Neptune's Trident     | triple    | ballista 600  |    5.00 |           5.00 | 10.70 | 11.11 | +2 more, reload x0.75     |       |
|   58 | Whale Wallop          | geyser    | catapult 680  |   11.76 |          11.76 | 11.76 | 11.76 | none                      |       |
|   59 | Mammoth Mangonel      | puddle    | trebuchet 950 |   11.58 |          11.58 | 10.59 | 11.58 | none                      |       |
|   60 | Dragon Drencher       | rapid     | crossbow 380  |    2.63 |          17.11 | 10.59 | 17.11 | none                      |       |
|   61 | Unicorn Sparkler      | bouncer   | ballista 600  |    5.00 |           5.00 | 10.59 | 11.11 | +2 more, reload x0.75     |       |
|   62 | Star Pony             | bouncer   | spring 420    |    7.14 |           7.14 | 10.42 | 11.90 | +2 more                   |       |
|   63 | Phoenix Fury          | cluster   | trebuchet 950 |   16.32 |          13.68 | 10.59 | 13.68 | none                      |       |
|   64 | Crystal Blaster       | piercer   | ballista 600  |   15.00 |          15.00 | 15.00 | 15.00 | none                      |       |
|   65 | Robo-Rex              | mega      | colossus 1100 |   12.73 |          12.73 | 12.32 | 12.73 | none                      |       |
|   66 | Thunder Soaker        | bouncer   | cannon 760    |   11.84 |          11.84 | 11.45 | 11.84 | none                      |       |
|   67 | Blizzard Blaster      | puddle    | catapult 680  |   10.29 |          10.29 | 11.45 | 11.76 | splash x1.45              |       |
|   68 | Turbo Tornado         | wide      | pump 520      |   15.38 |          15.38 | 15.38 | 15.38 | none                      |       |
|   69 | Inferno               | wide      | cannon 760    |   10.53 |          10.53 | 11.45 | 11.70 | splash x1.5, reload x0.9  |       |
|   70 | Rainbow Rocket        | volley    | ballista 600  |   18.33 |          18.33 | 16.67 | 18.33 | none                      |       |
|   71 | Iceberg Cannon        | lobber    | cannon 760    |    9.21 |           9.21 | 10.66 | 11.08 | splash x1.5, reload x0.95 |       |
|   72 | Sandstorm Blower      | wide      | pump 520      |   15.38 |          15.38 | 15.38 | 15.38 | none                      |       |
|   73 | Oasis Soaker          | puddle    | catapult 680  |   10.29 |          10.29 | 13.85 | 14.71 | splash x1.5, reload x0.8  |       |
|   74 | Aurora Blaster        | boomerang | crossbow 380  |   18.42 |          18.42 | 13.24 | 18.42 | none                      |       |
|   75 | Volcano Blaster       | geyser    | colossus 1100 |    8.18 |           8.18 | 13.85 | 13.64 | splash x1.5, reload x0.6  | short |
|   76 | Meteor Blaster        | mega      | trebuchet 950 |   14.74 |          14.74 | 13.24 | 14.74 | none                      |       |
|   77 | Rocket Ship Soaker    | seeker    | ballista 600  |   23.33 |          23.33 | 16.67 | 23.33 | none                      |       |
|   78 | Saucer Spinner        | piercer   | spring 420    |   21.43 |          21.43 | 21.43 | 21.43 | none                      |       |
|   79 | Hover Suck Blaster    | wide      | pump 520      |   15.38 |          15.38 | 16.58 | 17.09 | splash x1.5, reload x0.9  |       |
|   80 | Galaxy Blaster        | cluster   | colossus 1100 |   14.55 |          12.73 | 15.38 | 15.66 | splash x1.5, reload x0.9  |       |
|   81 | Ferris Flinger        | rapid     | colossus 1100 |    6.36 |           5.91 | 15.38 | 11.36 | splash x1.5, reload x0.6  | short |
|   82 | Alphorn Avalanche     | roller    | cannon 760    |   17.11 |          17.11 | 15.38 | 17.11 | none                      |       |
|   83 | Honey Hive Hurler     | sticky    | trebuchet 950 |    8.95 |           8.95 | 15.38 | 14.91 | splash x1.5, reload x0.6  | short |
|   84 | Jumbo Squirt          | wide      | cannon 760    |   15.79 |          15.79 | 14.09 | 15.79 | none                      |       |
|   85 | Summit Storm          | puddle    | catapult 680  |   10.29 |          10.29 | 14.09 | 14.71 | splash x1.5, reload x0.8  |       |
|   86 | Tower of Showers      | volley    | colossus 1100 |   10.91 |          10.91 | 13.42 | 14.14 | splash x1.5, reload x0.9  |       |
|   87 | Black Hole Blaster    | wide      | pump 520      |   15.38 |          15.38 | 15.38 | 15.38 | none                      |       |
|   88 | SUPERNOVA             | mega      | ballista 600  |   23.33 |          23.33 | 13.42 | 23.33 | none                      |       |
|   89 | OMEGA SOAKER          | triple    | trebuchet 950 |   17.89 |          17.89 | 13.85 | 17.89 | none                      |       |
|   90 | Macaron Blaster       | macaron   | colossus 1100 |   10.91 |          17.27 | 27.63 | 28.79 | splash x1.5, reload x0.6  |       |

## The 19 drops of more than 15% left, and why

A drop is the launcher after a step down of more than 15% from the one before it. The floor follows the median of the five before, not the one before, so a launcher may sit below a spike as long as it reaches 0.9 of that median; and a launcher whose levers are all at their caps stays where they leave it.

| Before             | After                | Pops a second  | Why it is left                                                                                                                                         |
| ------------------ | -------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Hydro Blaster      | Snowball Slinger     | 13.46 to 11.36 | Hydro Blaster is a spike (wide on a pump, 1.53 times the median of the five before Snowball Slinger); Snowball Slinger reaches its floor               |
| Popcorn Popper     | Bowling Ball Blaster | 23.81 to 10.50 | Popcorn Popper is a spike (cluster on a spring, 2.09 times the median of the five before Bowling Ball Blaster); Bowling Ball Blaster reaches its floor |
| Spin Cycle Soaker  | Teddy Blaster        | 13.46 to 10.00 | Spin Cycle Soaker is a spike (wide on a pump, 1.28 times the median of the five before Teddy Blaster); Teddy Blaster reaches its floor                 |
| Stapler Squirter   | Tea Kettle Torrent   | 14.47 to 11.54 | Tea Kettle Torrent reaches its floor (0.9 of a median of 12.8); Stapler Squirter stands above that median                                              |
| Tea Kettle Torrent | Soaker 3000          | 11.54 to 9.62  | Soaker 3000 is short at every cap (triple on a pump: reload x0.6)                                                                                      |
| Wind-Up Zapper     | Cricket Bat Blaster  | 11.90 to 7.35  | Cricket Bat Blaster is short at every cap (piercer on a catapult: reload x0.6)                                                                         |
| MEGA CANNON        | Castle Crasher       | 13.82 to 11.23 | Castle Crasher reaches its floor (0.9 of a median of 11.9); MEGA CANNON stands above that median                                                       |
| Banana Blaster     | Snake Blaster        | 17.50 to 12.53 | Banana Blaster is a spike (boomerang on a sling, 1.31 times the median of the five before Snake Blaster); Snake Blaster reaches its floor              |
| Knight's Lance     | Tiki Torrent         | 15.00 to 11.95 | Tiki Torrent reaches its floor (0.9 of a median of 13.0); Knight's Lance stands above that median                                                      |
| Crown Jewel        | Steam Train Soaker   | 27.63 to 14.47 | Crown Jewel is a spike (cluster on a crossbow, 2.10 times the median of the five before Steam Train Soaker); Steam Train Soaker reaches its floor      |
| Speedboat Spray    | Neptune's Trident    | 21.43 to 11.11 | Speedboat Spray is a spike (roller on a spring, 1.80 times the median of the five before Neptune's Trident); Neptune's Trident reaches its floor       |
| Dragon Drencher    | Unicorn Sparkler     | 17.11 to 11.11 | Dragon Drencher is a spike (rapid on a crossbow, 1.45 times the median of the five before Unicorn Sparkler); Unicorn Sparkler reaches its floor        |
| Crystal Blaster    | Robo-Rex             | 15.00 to 12.73 | Robo-Rex reaches its floor (0.9 of a median of 13.7); Crystal Blaster stands above that median                                                         |
| Turbo Tornado      | Inferno              | 15.38 to 11.70 | Inferno reaches its floor (0.9 of a median of 12.7); Turbo Tornado stands above that median                                                            |
| Rainbow Rocket     | Iceberg Cannon       | 18.33 to 11.08 | Rainbow Rocket is a spike (volley on a ballista, 1.55 times the median of the five before Iceberg Cannon); Iceberg Cannon reaches its floor            |
| Aurora Blaster     | Volcano Blaster      | 18.42 to 13.64 | Volcano Blaster is short at every cap (geyser on a colossus: splash x1.5, reload x0.6)                                                                 |
| Saucer Spinner     | Hover Suck Blaster   | 21.43 to 17.09 | Hover Suck Blaster reaches its floor (0.9 of a median of 18.4); Saucer Spinner stands above that median                                                |
| Galaxy Blaster     | Ferris Flinger       | 15.66 to 11.36 | Ferris Flinger is short at every cap (rapid on a colossus: splash x1.5, reload x0.6)                                                                   |
| SUPERNOVA          | OMEGA SOAKER         | 23.33 to 17.89 | SUPERNOVA is a spike (mega on a ballista, 1.52 times the median of the five before OMEGA SOAKER); OMEGA SOAKER reaches its floor                       |

## Short at every cap

- Whistle Blaster (rung 12, triple on a pump of 520 ms): 9.62 against a floor of 10.23 with reload x0.6.
- Soaker 3000 (rung 18, triple on a pump of 520 ms): 9.62 against a floor of 10.38 with reload x0.6.
- Cricket Bat Blaster (rung 20, piercer on a catapult of 680 ms): 7.35 against a floor of 10.38 with reload x0.6.
- Submarine Soaker (rung 53, seeker on a cannon of 760 ms): 10.96 against a floor of 11.25 with reload x0.6.
- Volcano Blaster (rung 75, geyser on a colossus of 1100 ms): 13.64 against a floor of 13.85 with splash x1.5, reload x0.6.
- Ferris Flinger (rung 81, rapid on a colossus of 1100 ms): 11.36 against a floor of 15.38 with splash x1.5, reload x0.6.
- Honey Hive Hurler (rung 83, sticky on a trebuchet of 950 ms): 14.91 against a floor of 15.38 with splash x1.5, reload x0.6.
