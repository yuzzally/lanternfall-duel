# lanternfall-duel

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/yuzzally/lanternfall-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/yuzzally/lanternfall-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**LANTERNFALL DUEL** is an original three-lane elemental card duel built for make.fun's `best-card-game-20261218-0000` bounty ($100). Three lantern keepers guard the river crossings: Pip the Gull, Sister Brine, and the Mothkeeper. Out-shine each one lane by lane.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static server). No network, no build step, no files beyond `game/`.

- **Play cards into 3 lanes** (Ember, Tide, Gale). When you end your turn the keeper answers, then every lane clashes: the higher total wins the lane and the loser takes the difference as damage. First to 0 life falls.
- **Four suits, one cycle**: EMBER burns GALE, GALE scatters STONE, STONE dams TIDE, TIDE douses EMBER. A card clashing with a suit it beats gains **+2**; a card in its home lane gains **+1**.
- **The keeper's hand is face up** and its intent is telegraphed before your turn, so every placement is a read and a counter.
- **18 original cards**: titans, guards that raise shield, draw spells, a Surge Sigil that fattens its lane, and a Mirror Moth that copies the strongest enemy card across from it.
- **Controls**: click a card, then a lane; or keys **1-7** to pick, **Q / W / E** for a lane, **Enter** to end the turn, **M** mute, **R** restart. Sound is a tiny WebAudio synth, no audio files.

## Structure

- `game/src/cards.js` - suits, the clash cycle, the 18-card catalogue, the three keepers, deck building.
- `game/src/engine.js` - duel state, clash maths, damage and shield, the keeper AI and its telegraphed intent.
- `game/src/paint.js` - the moonlit river table, both hands, lanes, cards, portraits, title / win / loss screens, particles.
- `game/src/audio.js` - WebAudio card snaps, clash booms, lantern chimes.
- `game/src/main.js` - boot, mouse + keyboard input, turn choreography, pinned screenshot scenes.
- `main.ts` - hands the game in: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.

## Run it

```sh
node main.ts
```

Built on [make.fun](https://make.fun/bounty/best-card-game-20261218-0000) - join with referral code `fsk7668w`: https://make.fun/?ref=fsk7668w
