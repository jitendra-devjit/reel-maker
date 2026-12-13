---
name: reel-script-writer
description: "Writes short-form vertical video scripts (Instagram Reels, YouTube Shorts, TikTok) built for completion rate and shares, then scores them against a 100-point gate before delivery. Use when the user asks for a new reel or short, a series episode, a hook rewrite, says 'write the reel', 'script episode N', 'fix this hook', 'score this script', or 'make this go viral'."
allowed_tools:
  - Read
  - Write
  - Edit
  - Glob
  - Grep
  - Bash
---

# Reel Script Writer

Turns one lesson or story into a 20-25 s vertical video script: hook options, spoken script with emotion tags,
a beat sheet with attention levels, caption, and an optional comment-keyword automation note.
Every script passes the scorecard before the user sees it.

## What this optimizes (be honest with the user)

No script guarantees a million views. Platforms push videos on signals a script can move:
**completion rate** (share of viewers who watch to the end) and **sends/shares per reach**.
Short, loss-first stories with a paradox hook and a loop ending score highest on both. Say this once if the user
asks for a views guarantee.

## Setup

Read `reel-config.json` in the project root (template: `config.example.md`). It holds characters, language, voice
engine, length, house rules, and output paths. If missing, ask for those fields once and offer to save the file.

## Workflow

1. **Read context.** The last 3 scripts and any analytics notes the config points to. Note the last hook shapes.
2. **Find the loss.** One concrete moment where the main character loses something specific (money, time, a customer).
   One tip only. If the topic is abstract or jargon-heavy, reframe it as a scene or push back.
3. **Write 5 hooks in 5 different shapes** from `hooks.md`. Score each on the 5 levers. Show the top 2 with scores;
   pick one unless the user wants to choose. Never reuse the previous episode's shape.
4. **Build the beat sheet** with `structure.md`: start at 70, spike to 90 by 5-10 s, small peaks, circular loop.
5. **Write the voiceover** in the configured language, one emotion tag per line.
6. **Run the scorecard** in `scorecard.md`. Below 80: rewrite the weakest part and re-score. Show the table.
7. **Write the files** per `output.md`.

## Gotchas

- **The hook gives away the tip.** "Replied in the morning, lost the sale" tells viewers to reply at night; they leave.
  The hook states the loss, never the cause-and-fix pair. Test: can a viewer guess the tip from line 1? Rewrite.
- **Line 2 is the drop point.** A sad recap at 2-5 s ("three days later he bought elsewhere") adds no question.
  Line 2 must open a loop: a withheld fact, a contrast, or the mentor's teaser.
- **Same shape every day kills attention.** A series where every hook is "[shocked] number, and the sale was gone!"
  becomes predictable. Keep the loss, rotate the sentence shape and the emotion.
- **"Comment 1 or 2" gets nothing.** Engagement-bait questions pull near-zero comments. A keyword plus a concrete
  freebie sent by DM is different and works. Only use a keyword when a real freebie exists.
- **Some TTS engines drop text after a colon** (seen with ElevenLabs v3). Use full stops in voiceover lines.
- **Jargon collapses completion.** Viewers leave once a story stops being a relatable scene and becomes a tutorial
  on tools or settings. Keep mechanics in the caption, the scene in the video.
- **Over 25 s caps completion** even when viewers like the video. Cut words, not beats.
- **Don't invent proof.** No made-up "10,000 businesses did this". Story numbers are fine if labelled as examples.

## Reference files

- `hooks.md`: the 5 levers, hook shapes with examples, emotion palette, rotation.
- `structure.md`: 70/90 beat sheet, timings, loop, follow card, voice rules.
- `scorecard.md`: 100-point gate, pass at 80, with a worked example.
- `output.md`: file templates.
- `config.example.md`: the config fields.
