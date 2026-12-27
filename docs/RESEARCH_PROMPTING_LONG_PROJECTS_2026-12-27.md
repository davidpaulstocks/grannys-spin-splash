# Research: "How to prompt Claude for bigger projects" (Instagram, 2026-12-27)

Source: https://www.instagram.com/p/Dha5JJeoOyv/ , account `claudeai` (verified, Anthropic's own), 8-slide carousel, about 20.7k likes. Read in full by a helper; read-only. No tool, repo, skill, paywall or lead magnet is named or linked anywhere in it (caption, slides or visible comments). The only outbound item is the slide-1 credit "Tips from Alex Albert, research at Anthropic". The post calls the model "Claude Opus 5.6"; I could not verify that name and it does not matter here.

## Transcription

Caption: "If there's a big project you've been meaning to start, Alex Albert from Anthropic has a few tips from his time building with Claude Opus 5.6. Projects like these take a while, and he often lets his run overnight."

- Slide 1: "How to prompt Claude for bigger projects". Quote: "Give Claude time, and have it keep looking at its own work."
- Slide 2, Tip 1, **Keep the idea short**: describe what you want in a sentence or two. Example prompt: "A redwood forest where I can zoom from above the canopy into a leaf, a cell, and down to atoms."
- Slide 3, Tip 2, **Set the bar**: tell Claude which details you'll be looking at. "I'll notice small details like if one tree or the water in the background looks fake."
- Slide 4, Tip 3, **Say how you'll work together**: say whether you give notes along the way or check in at the end. "Take your time. If a question comes up, make your best call and flag it so I can review it at the end."
- Slide 5, Tip 4, **Have Claude check its work as it goes**: ask for a rough version first, then another look after every change. Pictured: blurry "Rough" next to "Final". "Zoom in and compare it to your references. Fix whatever looks off, then look again."
- Slide 6, Tip 5, **Get a second opinion**: "Claude can be generous when reviewing its own drafts, so ask a new chat for notes." Prompt for the new chat: "Here's what I asked for and what I got. What needs the most work?" Example reply: bark and foliage need the most work, cells look plastic, light is lovely. "Then bring the notes back for another pass."
- Slide 7, Tip 6, **Take the last look yourself**: before sharing, ask "Tell me what still feels rough and what you couldn't check."
- Slide 8, **All six in one prompt** (the template): `[Your idea in a sentence or two]` / "I'll notice small details like if [one tree or the water in the background] looks fake. Take your time. If a question comes up, make your best call and flag it so I can review it at the end." / "Start by studying references of the real thing and get a rough version working. Zoom in and compare it to your references. Fix whatever looks off, then look again." / "When you think you're done, treat that as your first draft. I'll get a second opinion and bring back notes for another full pass." / "At the end, tell me what still feels rough and what you couldn't check."

Comments worth noting: a popular one (14 to 36 likes) says the showcase is a copycat of old 3D demos and a poor benchmark; another says 5.6 used 2 to 3% of a weekly limit (anecdote, unverifiable).

## Judgement

What the post is: a consumer-level, one-session creative-prompt recipe (visual demo, a human who looks at the result). It says nothing about planning files, CLAUDE.md, memory, progress logs, checkpoints, sub-agents or handoffs. It is honest, free and not hype. It is mostly not about our setup, which is already far more elaborate (CLAUDE.md, a memory dir, docs/ plans, `OVERNIGHT_LOG`, worktree helpers, five-part briefs with limits and a fixed 20-line report format in `docs/ROADMAP_3D_2026-12-28.md` section 7).

| Idea | Status for us |
|---|---|
| 1. Keep the idea short | Partly opposite: helper briefs must stay long and exact (read / build / targets / check / limits). Applies only to the top line of a brief and to the owner's own asks; keep a one-sentence "intent" first. Low value. |
| 2. Set the bar (name the details you'll scrutinise) | **New, high value for 3D.** Our targets are numeric (draw calls, ms) but not perceptual. Add an "eyes on" line per brief: the three things the owner will zoom in on (outline weight, a wobble on release, fake-looking shading). |
| 3. Best call and flag, review at the end | **New wording, medium value.** We have "stop after 3 failed attempts" but no sanctioned alternative to stopping. Add a decisions list in the report: "calls I made that you may want to reverse". Stops stay for forbidden zones (economy, aim, Poki, SaveManager). |
| 4. Rough first, compare to references at zoom after every change | Half done (screenshots, tiled frames). **New:** a reference image per 3D asset (the painted 2D original), a rough pass committed first, and a zoomed side-by-side after every change, not once at the end. High value: the 3D art must match the painting. |
| 5. Second opinion from a fresh context | We have `/code-review` for code but not for visuals. **New, high value:** a fresh reviewer is given only "asked vs got" plus the frames, never the builder's summary (the post's point: self-review is generous). Use a cheap model. |
| 6. "What still feels rough, what you couldn't check" | **Already done** (report item 4 "what you saw and did not see", item 5 "wrong or uncertain"). Make the wording match: add "could not check" explicitly. |
| "Let it run overnight" | Already our mode. Risk: it is not a recipe for tight usage; unattended time with no numeric stop is how usage burns. Keep our timeboxes and the 3-failure rule. |

Hype or risky: none of the post's advice is risky; the risk is importing "take your time" without a budget. Do not adopt it as written for helpers.

## Proposal (workflow and briefs)

1. Add three lines to the common brief block in the roadmap section 7: **Eyes on:** (three named details the owner will zoom into). **References:** (path of the painted original to compare against). **Calls:** the report ends with "calls I made you may reverse" and "could not check".
2. Every 3D asset or scene change: commit a rough version first, then after each change save a zoomed side-by-side (reference | 3D) to `reports/`; the report shows the last pair, not a description.
3. Fresh-eyes pass: before a slice is called done, spawn one cheap reviewer with only the original ask, the reference and the frames (no builder summary, no diff) and the question "what needs the most work?". Feed its notes to one further builder pass. One loop per slice, no more (usage).
4. Keep as is: long numeric briefs, worktrees, quiet hours, the 3-failure stop, owner-only decisions. Do not shorten briefs on the strength of tip 1.
5. Cost: items 1 and 3 add about 5 lines to a brief; item 2 about one extra screenshot per change; item 3 one small-model call per slice.

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>
