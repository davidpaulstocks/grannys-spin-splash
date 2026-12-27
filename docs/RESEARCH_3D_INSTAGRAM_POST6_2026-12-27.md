# Research: Instagram post 6 (1,000 free game skills), 2026-12-27

Source: https://www.instagram.com/p/DhZrSzAHOGD/ (12-slide carousel, read in the owner's signed-in Chrome, read only; nothing posted, followed or commented).

## The post
- Account: **julian.goldie_** ("AI content", an AI-marketing creator). Posted about 1 day before 2026-12-27; 948 likes, 1,089 comments (almost all just "REALM").
- Caption: "Comment 'REALM' and I'll send you the FREE pack of 1,000 game skills + 10 starter prompts. The shortcut to making a world feel huge? Put the camera somewhere tiny. Then give the player a landmark they can still see after three turns. The free pack covers 40 mechanics with 25 tasks each. The clips show what's possible, including OpenAI model demos and work from other tools. These are starter instructions, not finished games." Ends "Save this for your next build. Follow @julian.goldie_". No hashtags.
- Slide 1: "1,000 INSANE FREE GAME SKILLS. For Claude + Codex + Hermes + Grok. 10 ways to bring a game world to life." Banner "FREE OPEN-SOURCE". Slide 12: "Drop REALM in the comments... Pick a demo. Open its skill. Try the prompt."
- Slides 2-11 each show a demo clip (credit shown), a one-line tip and a "TRY THIS SKILL" name:

| # | Demo (credit) | Tip | Skill name shown |
|---|---|---|---|
| 1 | GPT-ADA (OpenAI) | camera at grass level so a hedge becomes a maze | hedge-camera |
| 2 | Xanadu Highlands (X @sdmat123) | keep the dome in sight as you sweep in | dome-approach |
| 3 | Sierra Water (@rehan_shei) | boat trail that spreads and fades | lake-wake |
| 4 | Watershed (@LexnLin) | river as a route without a map | river-route |
| 5 | Meridian Valley (@Alex_Vainshtein) | gap in canopy to spot next plaza | canopy-city |
| 6 | Farm MMO (@cagyjan1) | trees and ground change with season | season-shift |
| 7 | Oasis (@chetanankola) | water colour warns of shore | shoal-depth |
| 8 | Village Builder (@MengTo) | roads between farms | farm-roads |
| 9 | Interactive 3D (@xikhar) | trees pop up ahead of player (paper forest) | paper-forest |
| 10 | Interactive 3D (@YxzRainy) | layered city fading into mist | shaft-depth |

No repo, plugin, MCP or link is named anywhere in the post or caption. The only named items are the ten skill names above, plus "Claude, Codex, Hermes, Grok" as target agents. The pack is delivered by DM after commenting "REALM" (lead magnet; effectively a social sign-up, not a public link).

## Verification
- The ten skill names: GitHub code search for `hedge-camera`, `dome-approach`, `lake-wake`, `shoal-depth` finds nothing; `paper-forest` only hits unrelated repos. Web search found no "1,000 skills / 40 mechanics x 25 tasks" pack. **Could not verify the pack exists publicly, its licence, or its contents.** "Free open-source" is the creator's claim only. Several clips are demos from other tools (OpenAI model demos), so the skills are likely prompt text describing those camera/level-design ideas, not code.
- Nearest real public collections found (checked via GitHub API, 2026-12-27; not installed):

| Repo | Licence | Stars | Last push | Notes |
|---|---|---|---|---|
| gamedev-skills/awesome-gamedev-agent-skills | Apache-2.0 | 18,572 | 2026-12-20 | 82 skills, 12 engines incl. **three.js and Phaser**, router skill, `npx skills add`. Free; has a sponsors section only. Most relevant. |
| htdt/godogen | MIT | 7,944 | 2026-11-21 | engine-guide (Godot, Bevy, Babylon.js, **three.js**) and asset-gen (images, 3D, **Blender**). Free skills, but paid APIs (OpenAI, xAI, Gemini, Tripo keys) for generation; free local 3D needs an NVIDIA GPU (we have a Mac). |
| abagames/agentic-gamedev-skills | MIT | 63 | 2026-12-19 | one-button web mini-games, juice, procedural audio, telemetry-guided tuning; fits the Carnival workflow and "playtest then tune" loop. |
| jammyfu/open-game-skills | MIT | 32 | 2026-11-15 | game feel, combat, camera. Small. |

## Relevance to our plan
- The post's real insight is level-design advice (low camera, a landmark visible after three turns, fade distance into mist), which is free and needs no skill pack. Fits a 3D Granny: low over-the-shoulder camera, depth fog on far instruments.
- Worth trying later, in a throwaway branch and only after reading each SKILL.md: awesome-gamedev-agent-skills (three.js/Phaser, router) and godogen's engine-guide/Blender parts (shader/toon look, asset optimisation). Skip godogen's paid asset-gen unless the owner approves spend.
- Not worth chasing: the "REALM" DM pack (unverified, gated by a comment, no licence stated).
- Flags: none installed. Any `npx skills add` runs third-party prompts and scripts in our repo, so review first. No non-commercial licences found among the above.
