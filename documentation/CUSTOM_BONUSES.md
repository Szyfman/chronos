# Customization Bonuses — Spec

Customization items (title, emblem, frame, hit effect, theme) give gameplay bonuses; some combinations of items form **sets** with extra effects; the secret `outfit` trophies become **outfits** that reward wearing them; a few rules reward the **origin** of the items worn. A **Player Card** shows all of it. A scoring change that is not tied to items — **Recovery** — ships with it.

Agreed with the developer on 2026-10-29/31. Numbers are first values, to be tuned after play-testing. Code: `src/bonuses.js` (data + aggregation), `src/game.js` (scoring and run effects), `src/ui.js` (Player Card, tiles, gameover chips).

## Where bonuses apply

- Every run **with lives** — Classic, Empires, Characters, Cultures, the secret modes and Review.
- **Never** in the Daily Challenge (the ranking arena: same deck, no hints, no skips for everyone), nor in a preview test daily, nor in Free play (unlimited hints and skips already).
- Bonuses still apply with hit effects switched off (Settings → Appearance): what counts is the item chosen, not the animation.
- The loadout is fixed when a run starts and saved with the run: changing items while a run is saved does not change that run.
- Preview mode: the bonuses follow the preview choices, so every item and set can be tested without unlocking it. A preview run still saves XP and records as any run does.

## Principles

1. Most bonuses are small and conditional (an era, a tag, a culture, a category); a few small ones touch every card.
2. Harder trophies give more significant rewards (◽ easy · 🔹 medium · 🔶 hard · 💎 legendary).
3. Starter items (free, or level 1) give nothing.
4. The streak counter is never protected, except by the streak shield of the Ember frame and of the Eternal Flame set's pieces (see below) — streak trophies keep their difficulty otherwise.

## Recovery (not tied to items, every mode)

The multiplier no longer follows the streak counter. It has its own step (1×, 2×, 4×, 8×, 16×, 32×), climbing one step every 5 hits. A miss drops it to 1× as before **but**, until it gets back to the highest step reached in the run, it climbs one step **every 3 hits** instead of 5. The streak counter still resets on a miss, so streak trophies are unchanged.

| Run | Before | With Recovery |
|---|---|---|
| 60 hits, no miss | 12,750 | 12,750 |
| 60 hits, miss at card 30 | 6,300 | 8,880 |
| 80 hits, misses at 27 and 54 | 6,250 | 11,410 |

The header shows the multiplier next to the streak (×4).

## Item bonuses

"+X%" is added to the card's base points before the multiplier. "Free 1st clue": the card arrives with its first clue shown, without spending a hint (it is not "using a hint" for Pure Memory nor for Cassandra).

### Emblems — speciality

| Item | | Bonus |
|---|---|---|
| Hourglass | start | — |
| Scroll (lvl 5) | ◽ | +10% intervals |
| Owl (lvl 10) | ◽ | +20% cards not yet in your Compendium |
| Dragon (lvl 20) | 🔹 | +15% Eastern cards |
| Key (lvl 35) | 🔶 | +5% every card |
| Clock (lvl 50) | 🔶 | +8% every card |
| Cactus (lvl 100) | 💎 | +10% every card, +1 hint |
| Era emblems (Silver seal) | 🔹 | +25% cards of that era |
| Column (Pax Romana) | 🔶 | +20% Roman cards |
| Crown (King of Kings) | 🔶 | +15% People |
| Rocket (Rocket Man) | ◽ | +10% Events |
| Dagger (Ides of March) | 🔹 | +20% wars |
| Golden Rose (Golden Law) | 🔹 | +20% Brazil |
| Footprint (Moon Landing day) | 🔹 | +20% United States |
| Cockade (Bastille Day) | 🔹 | +20% French cards |
| Caravel (Land Ho) | 🔹 | +20% Spanish and Portuguese cards |
| Piece of the Wall (Checkpoint Charlie) | 🔹 | +20% German and Russian cards |
| Cheers (Carpe Diem) | 🔹 | +1 skip |
| Black Cat (Friday 13th) | 🔹 | the run's 13th hit scores ×13 |

### Frames — defence and resources

| Item | | Bonus |
|---|---|---|
| Classic | start | — |
| Bronze (lvl 3) | ◽ | +1 skip |
| Silver (lvl 10) | ◽ | +1 hint |
| Imperial (lvl 20) | 🔹 | +1 hint, +1 skip |
| Meteorite Dagger (Veteran) | 🔶 | +2 hints |
| Strata (Specialist) | 🔶 | +30% every card when a single era is selected |
| Ember (On Fire) | 💎 | streak shield: once per run a miss costs the life but keeps the streak and the multiplier |
| Illumination (Omniscient) | 💎 | free 1st clue on every card |
| Maya Stela (40-day daily streak) | 💎 | +1 life |
| Zodiac (Wheel of the Year) | 💎 | a hint every 12 in a row (instead of 20) |
| Rosetta Stone (Polyglot) | 💎 | +10% every card |
| Ouroboros (Master of Eras) | 💎 | after 25 hits in the run the multiplier never drops below 4× |

### Titles — knowledge

Level titles give nothing on their own (they are pieces of the level sets).

| Item | Bonus |
|---|---|
| Pharaoh · Praetorian Guard · Basileus · Polymath · Reformer · Cosmonaut · Strategist · Park Ranger · Brazilianist | free 1st clue on Ancient · Roman · Medieval · Renaissance · Abrahamic · Contemporary · war · United States · Brazil cards |
| Olympian | +1 skip every 20 hits |
| Sans-culotte | +1 skip on every miss |
| Time Traveller | +2 skips |
| Outlaw | +3 skips, −1 hint |
| Double Agent | a miss reveals the card's next clue for free |
| Civis Romanus | +1 hint, +10% Roman cards |
| Number Cruncher | a hint every 15 in a row |

### Hit effects — momentum

| Item | | Bonus |
|---|---|---|
| Sparks (streak 15) | ◽ | +1 base point per hit with a streak of 5+ |
| Flames (streak 35) | 🔶 | the multiplier climbs every 4 hits instead of 5 |
| Coins (Centurion) | 🔶 | +5 flat points per hit (outside the multiplier) |
| Gold Leaf (Iron Mind) | 🔶 | +25% mastered cards ★ |
| Ink Blot (Pure Memory) | 🔶 | +15% cards placed without a hint |
| Wax Seal (Scalpel) | 🔹 | tight fit (neighbours 50 years apart or less) ×2 |
| Shooting Stars (End of History) | 💎 | wish: once per run a miss doesn't count (no life lost, streak kept) |
| Phoenix Feathers (secret) | 💎 | on losing the last life, come back with 1 life, once |
| Backwards Clock (secret) | 🔹 | +20% BCE cards |

### Themes

Candlelight, Night Sky, Jerusalem Stone, Greek Vase and Chinese Lacquer: **+10% XP**, except in a run that forces its own theme (Cultures and secret modes). Classic and the mode-only themes: nothing.

## Sets

A set lists one or more accepted items per category. Its extras unlock by the number of categories matched; several sets can be active at once.

**Secret sets** (`secret: true`: Pharaohs, Silk Road, Cold War, Outlaws, Astronomers, Lord of Ages) show as ❓ until the player owns a piece of them in every category, or while they are worn — so a player who wears the right pieces by chance discovers them. Nothing is stored: the rule is derived from the items unlocked, the same on every device. They are left out of "One piece away" and of an item's "Piece of" line until revealed.

**Wearing a set**: once a piece of every category is owned, the set's card has a button that wears all of it in one tap (a piece already worn is kept; for a category with several accepted items, the first one owned).

| Set | Pieces | Extras |
|---|---|---|
| ✍️ School of Scribes | Scroll · Scribe · Bronze | 3: +1 hint, +5% every card |
| 📖 Chroniclers | Owl · Chronicler · Silver | 3: +1 skip, +30% new cards |
| 🐉 Historians | Dragon · Historian · Imperial | 3: +1 hint, +10% intervals |
| 📚 Library of Alexandria | Key · Alexandria's Guardian · Candlelight · Ink Blot · Illumination | 3: +1 hint, +1 skip · 5: +50% new cards |
| ⌛ Time Lords | Clock · Time Lord · Night Sky | 3: life shield |
| 🏛️ SPQR | Column or Amphora · Civis Romanus or Praetorian Guard · Imperial · Greek Vase | 3: +15% Roman · 4: +1 hint every 5 Roman hits |
| 🏺 Pharaohs | Wheat · Pharaoh · Meteorite Dagger · Gold Leaf · Candlelight | 3: +20% Ancient · 5: the first miss on an Egyptian card costs no life |
| 🦉 School of Athens | Owl · Olympian · Greek Vase · Ink Blot | 3: +20% Classical · 4: +50% cards you missed before |
| 🐉 Silk Road | Dragon · Chinese Lacquer · Coins · Number Cruncher | 3: +20% Eastern · 4: +1 skip every 10 Eastern hits |
| ✡️ Holy Land | Key or Scroll · Reformer · Jerusalem Stone · Illumination | 3: +20% Abrahamic · 4: the first miss on an Abrahamic card costs no life |
| 🛡️ Christendom | Shield · Basileus · Wax Seal · Candlelight | 3: +20% Medieval · 4: +1 hint every 10 Medieval hits |
| 🎨 Renaissance | Palette · Polymath · Illumination · Gold Leaf | 3: +20% Renaissance · 4: +1 hint every 5 Renaissance hits without a hint |
| 🧭 Navigators | Compass or Caravel · Brazilianist · Zodiac · Night Sky | 3: +20% Early Modern · 4: +1 skip every 15 hits |
| ⚔️ Art of War | Dagger or Shield · Strategist · Meteorite Dagger · Sparks | 3: +20% wars · 4: the 7th war hit gives +1 life |
| 🎗️ Liberty | Cockade · Sans-culotte · Sparks · Bronze | 3: +15% French, +10% Modern · 4: losing a streak of 10+ gives +1 skip |
| 🧱 Cold War | Piece of the Wall · Double Agent · Night Sky · Wax Seal | 3: +20% Contemporary · 4: the first miss on a Contemporary card costs no life |
| 🔬 Scientific Revolution | Gear · Number Cruncher · Rosetta Stone · Wax Seal | 3: +20% Modern · 4: tight fits ×3 |
| 👑 Dynasties | Crown · Basileus · Imperial · Gold Leaf | 3: +10% People · 4: +1 hint every 10 People |
| 🌹 Terra Brasilis | Golden Rose or Caravel · Brazilianist · Gold Leaf | 3: +30% Brazil, +1 hint in the Brazil mode |
| 🦅 New World | Footprint or Rocket · Park Ranger · Sparks | 3: +30% United States, +1 hint in the United States mode |
| 🏴‍☠️ Outlaws | Outlaw · Black Cat · Coins | 3: +1 skip every 10 hits |
| 🌌 Astronomers | Owl or Clock · Zodiac · Night Sky · Shooting Stars | 3: +1 hint · 4: +10% every card |
| 🔥 Eternal Flame | Dragon · Time Lord · Ember · Flames · Candlelight | the streak ceiling rises from 32×: 2 pieces 40× · 3: 48× · 4: 64× · 5: 80× (one step every 5 hits past 32×) |
| ♾️ Lord of Ages | Cactus or Key · Time Traveller · Ouroboros · Shooting Stars · Night Sky | 3: +1 hint, +1 skip · 5: +15% every card, life shield |

Eternal Flame holds Flames + Ember, the outfit of the secret trophy *While Rome Burned*: wearing it may win that trophy by surprise (accepted).

## Outfits (secret `outfit` trophies)

Once the trophy is earned, wearing its outfit again: the trophy's card is dealt early in Lives runs whose deck holds it, and scores ×5 — plus a thematic touch.

| Outfit | Reward |
|---|---|
| Perfect Disguise | Cold War ×5, +15% every card (starter items give no bonus) |
| Et tu, Brute? | Julius Caesar ×10 |
| Salon Revolutionary | French Revolution ×5, +5 flat points per hit |
| While Rome Burned | Nero ×5 |
| Houston | Moon Landing ×5, +10% Contemporary |
| Back to the Future | Albert Einstein ×5, +1 life at the run's 88th hit |

## Origin synergies

| Rule | Extra |
|---|---|
| 📅 Calendar — 3+ items won by Events (date) trophies | +1 skip |
| 🏅 Collector — 3+ items won by Collection trophies | +1 hint |
| 🎓 Graduate — title, emblem, frame and theme all won by levels | +5% XP |

## Caps

- Lives: +1 at the start, and +1 more gained during the run at most.
- Hints and skips at the start: +3 each at most (never below 0).
- Periodic hint (every N in a row): the shortest interval wins, never stacked.
- Points: "every card" bonuses up to +20%; all percentages on one card up to +60%. Card multipliers (tight fit, 13th hit, outfit card) are applied on top.
- Protections (wish, life shield, streak shield, the "first miss on X" shields, Phoenix): each at most once per run, **2 per run in total**. One protection per miss: wish first; then the streak shield when the streak is 10+, otherwise the life shield; Phoenix only when the last life is lost.
- Multiplier: 80× at most.

## Player Card

Opened by tapping the emblem of the Progress tab (bigger there, it is the button). A card that flips:

- **Front** — emblem in its frame, name, title, level, ranking position (a placeholder, `playerRankLabel` in ui.js, until the ranking exists); the five items worn, each with its bonus in one line (tap opens the item).
- **Back** — "Your bonuses" (chips by type, greyed when a cap is reached), active sets (pieces ●●○, extras unlocked and next, lore), outfits, origin synergies, "One piece away" and every set, each with its "Wear this set" button once owned.

Customization tiles show a small badge with the type of bonus. In-game nothing new is shown except the multiplier; the gameover screen shows one discreet line of chips with the protections and sets that fired, without points.

## Persistence

- No new `chronos_*` key: bonuses are computed from `chronos_custom` and the code's definitions.
- `chronos_run` gains optional fields: `loadout` (item ids per category, fixed at the run start), `mult` (`{ step, prog, peak }`, the Recovery state) and `bonus` (protections used, gains received, per-tag hit counters, free clues of the card in hand). Missing fields load as "no bonuses" and a multiplier derived from the streak, so older saves still resume.

## Open for later

- Trivia of each set: the lore lines are drafts; the final texts are agreed with the developer like any trivia.
- Tune numbers after play-testing; check that mode leaderboards (ranking Part C) either ignore bonuses or only rank the daily.
