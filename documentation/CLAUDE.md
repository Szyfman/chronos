# Chronos - Guide for AI Agents

## Project Context

**Chronos** is a historical timeline game built as a Progressive Web App. It's a passion project focused on making history learning engaging through gameplay. The codebase is intentionally framework-free, using vanilla JavaScript for maximum simplicity and portability.

**Developer**: Solo developer, Portuguese speaker (Brazil), building primarily for personal use and learning

**Design Philosophy**:
- **Simplicity over complexity**: No build tools, no frameworks, no dependencies
- **Offline-first**: Full PWA with service worker caching. `localStorage` is the source of truth; the planned cloud sync (Supabase) is only a copy of it (see "Persistence, Backend & Security")
- **Bilingual by design**: Equal treatment of English and Portuguese
- **Educational value**: Every interaction should teach something about history
- **Smooth UX**: Polished animations, clear feedback, intuitive interactions

---

## Where Things Stand

`documentation/PROJECT_STATUS.md` (in Portuguese) is the handoff between chats: the published version, each line of work with its phase and branch, what is uncommitted or only on the developer's machine, loose ends, a summary of what recent versions shipped, and the release plan. `documentation/RESUME_PROMPTS.md` holds a prompt to resume each line of work.

- Read it first, then check it against git (`git status`, `git branch -vv`, `git log main -1`). When they disagree, git is right and the file gets fixed.
- Update it when you merge into `main`, pause a feature midway, or change a decision it records — and the feature's prompt when its phase changes. Chats are deleted; what is not written in the repository is lost.

---

## How to Help

When working on this codebase, you should:

### ✅ DO

1. **Maintain the vanilla JS philosophy**
   - No frameworks, no build tools, no npm packages
   - Keep it runnable by opening index.html in a browser
   - Embrace simplicity over abstraction

2. **Respect bilingual equality**
   - Every string must have both `en` and `pt` versions
   - Test language switching after any UI change
   - Translate card content (name, facts, clues, hints) in both languages
   - Use translation helpers: `t()`, `cName()`, `cCat()`, `cHint()`, `cFact()`

3. **Preserve offline functionality**
   - All assets must be embedded (base64 for audio/images) or cacheable
   - Gameplay never calls or waits on the network. The only network code is `src/sync.js` (cloud sync, planned), which runs in the background and fails silently
   - Increment service worker cache version on file changes: `const CACHE = 'chronos-vX'`

4. **Follow the persistence contract** (`documentation/PERSISTENCE.md`)
   - Any new `localStorage` key or field, or a change of shape, is registered there with its merge rule
   - A synced key is loaded in `loadSavedProgress()` (state.js) and taught to `src/sync.js` (checklist item 12) — otherwise it silently stays on one device
   - Data counted by a run is written either at the event or inside `endGame`, never elsewhere
   - New in-run state that changes the end result goes into the run save (`documentation/RUN_SAVE.md`; new `runFlags` entries into `RUN_SAVE_FLAGS` in runsave.js)

5. **Follow existing patterns**
   - Study similar code before adding new features
   - Keep separation of concerns: src/state.js (data), src/game.js (logic), src/ui.js (rendering)
   - Use consistent naming conventions (see Repository Summary)

6. **Test thoroughly**
   - Test all game modes (Classic, Empires, Characters, Biblical, Greco-Roman, Eastern, Daily, and the secret modes United States and Brazil)
   - Test Lives and Free modes
   - Test language switching mid-game
   - Test theme switching (dark/light)
   - Test trophy unlocking conditions
   - Test on both desktop and mobile (touch vs mouse)

7. **Write historical content carefully**
   - Fact-check dates and events against multiple sources
   - Keep facts interesting and educational (not dry Wikipedia summaries)
   - Include context and connections between events
   - Aim for "TIL" (Today I Learned) quality

8. **Prioritize performance**
   - Keep cards.js readable (it's large but must stay human-editable)
   - Avoid expensive operations in render loops
   - Use efficient DOM manipulation (innerHTML for full rebuilds, targeted updates for small changes)

9. **Communicate clearly**
   - Explain why changes are needed, not just what changed
   - Provide context for historical content decisions
   - Suggest alternatives when modifying core mechanics

### ❌ DON'T

1. **Don't add build complexity**
   - No webpack, Babel, TypeScript, or bundlers
   - No npm dependencies (not even dev dependencies). A library the cloud sync may need (e.g. `supabase-js`, decided in Part B) is a pinned file — a local copy, or a CDN URL with a fixed version and SRI — never npm
   - Don't require compilation or transpilation

2. **Don't break offline functionality**
   - Don't add external calls outside `src/sync.js` (Google Fonts, CDN libraries, analytics, other APIs)
   - Don't make any part of the game depend on the server: login and sync are optional extras, and the game works the same offline, logged out, or with the server paused
   - Don't use external images/audio (embed or cache them)

3. **Don't sacrifice bilingual support**
   - Don't hardcode English-only strings
   - Don't forget to translate new UI elements
   - Don't assume English is primary (both languages are equal)

4. **Don't add unnecessary abstractions**
   - Avoid over-engineering (no class hierarchies, factories, or complex patterns)
   - Don't create utilities unless used in 3+ places
   - Keep functions focused and readable (better long than clever)

5. **Don't modify scoring arbitrarily**
   - Scoring system is balanced (10 base × streak multiplier, intervals 10-30)
   - Don't change point values without justification
   - Trophy unlock conditions are carefully designed (don't make them easier/harder without reason)

6. **Don't break the separation of concerns**
   - game.js should never call UI rendering directly (only indirectly via ui.js exports)
   - ui.js should never modify game state directly (only via game.js functions)
   - state.js should never have logic (only variable declarations)

7. **Don't reduce accessibility**
   - Maintain keyboard navigation where it exists
   - Keep contrast ratios readable
   - Don't remove semantic HTML

8. **Don't remove historical accuracy**
   - Verify date changes against reputable sources
   - Don't oversimplify complex historical events
   - Respect cultural sensitivity in content

9. **Don't let cards contradict each other**
   - No two cards may state different dates or conflicting versions of the same event
   - Check existing related cards before adding or editing a card (see "Adding a New Historical Card")
   - When a contradiction is found, fix every affected card in the same change

10. **Don't rename cards**
   - A card's `name` (English) is its id: trophies (`needed`, `card`), `DAILY_THEMES`, card stats, the Compendium, saved runs and synced progress all store it
   - If a rename is ever unavoidable, list every place above that holds the old name and migrate saved data before shipping it

---

## Common Tasks Guide

### Adding a New Historical Card

**Location**: `src/cards.js`

**For single-year events/people (CARDS array)**:
```javascript
{
  name: 'English Name',
  name_pt: 'Nome em Português',
  year: 1234,  // Negative for BCE, positive for CE
  cat: 'Events',  // or 'People'
  cat_pt: 'Eventos',  // or 'Pessoas'
  era: 'Medieval',  // See era list in Repository Summary
  hint: 'One-line description...',
  hint_pt: 'Descrição de uma linha...',
  facts: [
    'Interesting fact 1...',
    'Interesting fact 2...',
    'Interesting fact 3...'
  ],
  facts_pt: [
    'Fato interessante 1...',
    'Fato interessante 2...',
    'Fato interessante 3...'
  ],
  clues: [
    'Vague clue',
    'More specific clue',
    'Very specific clue'
  ],
  clues_pt: [
    'Pista vaga',
    'Pista mais específica',
    'Pista muito específica'
  ],
  cultures: ['roman', 'european'],  // Keys of CULTURES (cards.js), see Cultures below
  tags: ['roman']  // Optional: for mode filtering
}
```

**For intervals/empires (INTERVALS array)**:
```javascript
{
  name: 'English Name',
  name_pt: 'Nome em Português',
  startYear: -500,  // Empire start
  endYear: 200,     // Empire end
  era: 'Classical',
  region: 'Mediterranean',
  region_pt: 'Mediterrâneo',
  cultures: ['roman', 'european'],
  description: 'Full paragraph description...',
  description_pt: 'Descrição completa...',
  facts: ['Fact 1', 'Fact 2', ...],
  facts_pt: ['Fato 1', 'Fato 2', ...],
  clues: ['Clue 1', 'Clue 2', 'Clue 3'],
  clues_pt: ['Pista 1', 'Pista 2', 'Pista 3'],
  tags: ['eastern']  // Optional
}
```

**Guidelines**:
- **Names**: Use commonly recognized English names (Julius Caesar, not Gaius Julius Caesar)
- **Dates**: Be as precise as possible, use reputable sources (Wikipedia + 2 other sources)
- **Categories**: People (individuals), Events (everything else)
- **Ranged vs single-year (IMPORTANT)**:
  - **Empires, kingdoms, countries, and dynasties must ALWAYS be ranged cards** (INTERVALS array with `startYear`/`endYear`), never single-year cards. The same applies to other things with a clear span (eras, wars, movements). Use the rise/founding year as `startYear` and the fall/dissolution year as `endYear` (e.g. Bulgarian Empire: 681–1018).
  - **Character (People) cards must use the person's BIRTH YEAR** as `year` — not the year they took power, were crowned, or died. (e.g. Constantine XI → 1405, Basil II → 958, Harun al-Rashid → 763, Baal Shem Tov → 1698.)
- **Eras**: See Repository Summary for full era list
- **No contradictions between cards (IMPORTANT)**: A new card must never contradict a card that already exists. Before adding, search `cards.js` for related people, events, empires and dynasties and check that:
  - Dates agree: an event's `year` must fall inside the `startYear`/`endYear` of the empire/kingdom it belongs to, and a person's birth year must be consistent with the events they take part in.
  - Facts agree: if card A's fact states "founded in 1206", no other card (or its `facts`/`clues`/`hint`) may state a different founding year for the same thing.
  - Boundaries agree: fall/founding years shared by two cards (e.g. "Fall of Constantinople" 1453 and the Byzantine Empire's `endYear`) must use the exact same number.
  - Both languages agree: `facts` and `facts_pt` (and `hint`/`hint_pt`, `clues`/`clues_pt`) must state the same dates and claims — a translation must never introduce a different date or a different version of the event.
  - No duplicates: don't add a card that covers the same subject as an existing one under another name.
  - If a conflict is found, resolve it across ALL affected cards in the same change (fix the wrong one, don't leave two versions in the deck) and mention the correction to the developer.
- **Facts**: Write 3-5 interesting facts, make them engaging (not just "Born in X, died in Y")
- **Clues**: Progressive difficulty - vague → specific → very specific (3 clues total). In Lives and Review a card never shows more than its 3 clues (Free lets the player loop through them again), so each one must really narrow down the date — a player who spends all 3 on a card should be able to place it. Rules (applied to every card in the 2026-10 clue review):
  - **Anchor**: every clue points to the card's date — the BIRTH for People, the event's `year`, the START of an interval (never its end, never a later career step unless it pins the birth: "he was 38 when…").
  - **1 → 2 → 3**: clue 1 broad context (century, empire, dynasty, ruler); clue 2 a reference that narrows it to about a generation; clue 3 a precise anchor ("two years after…", "born the same year as…", "aged N when…"), ideally another card of the deck.
  - **No year numbers at all** in clues (neither the answer nor other events'; ordinal centuries only in clue 1), and no age/offset that combined with a year shown in the visible `hint` gives the answer.
  - Every relation must match real dates AND the years of the deck's cards; no clue repeats the `hint` or another clue; one short sentence each (≤ ~190 chars); `clues_pt` says exactly what `clues` says.
- **Tags**: Only add if card should appear in special mode (roman, abrahamic, eastern, and the secret modes usa, brazil) — except `war`, which selects no mode: it marks wars, battles, sieges, sacks, crusades and armed revolts, and the Warlord trophy counts it. Revolutions, the Cold War, single attacks (September 11, Hiroshima) and conquests described as such do not get it. Tag every new card of that kind.
- **Cultures**: every card (CARDS and INTERVALS) has `cultures`, an array of keys of the `CULTURES` table at the top of `cards.js` (each key has `en`, `pt` and `kind`: `people`, `religion` or `region`).
  - List every key that applies: the people/nation(s) involved, the religion when the card is religious in nature (`christian`, `islamic`, `buddhist`, `jewish`), and **at least one region** (`european`, `middle_eastern`, `asian`, `african`, `americas`, `oceanian`, `global`). Conflicts list both sides (Cold War → `american`, `russian`, `global`).
  - Use the existing keys; add a new one to `CULTURES` only when no existing key fits. `british` covers England and the UK; `russian` covers Rus', the Tsardom and the USSR; `germanic` is the ancient/early-medieval peoples (Goths, Vandals, Franks), `german` the later German lands.
  - `hebrew` = the biblical period (up to the return from Babylon); `jewish` = the Jewish people and religion from the Second Temple onward; `israeli` = the modern state (1948 on).
  - Cultures are data only: they are not shown to the player and do not decide which cards a mode uses (modes filter by `tags`).

**Testing**:
1. Start game in relevant mode
2. Look for card in deck (may need to play multiple rounds)
3. Verify all text displays correctly
4. Switch language, verify translations
5. Place card, verify fact panel shows correctly
6. Check Compendium entry

### Adding a New Game Mode

**Requires changes in multiple files**:

1. **Define mode constants** in `game.js`:
   ```javascript
   const MODE_LABEL = { newmode: 'newmode_lbl', ... };
   const MODE_DRAG_LABEL = { newmode: 'drag_label_newmode', ... };
   const MODE_WON = { newmode: 'sub_newmode_won', ... };
   const MODE_LOST = { newmode: 'sub_newmode_lost', ... };
   ```

2. **Add mode logic** to `buildPool()` in `game.js`:
   ```javascript
   } else if (mode === 'newmode') {
     pool = [...CARDS, ...INTERVALS].filter(c => 
       Array.isArray(c.tags) && c.tags.includes('newmode_tag')
     );
   } else {
   ```

3. **Add translations** in `i18n.js`:
   ```javascript
   en: {
     newmode_lbl: 'New Mode',
     drag_label_newmode: 'Drag instruction...',
     sub_newmode_won: 'Victory message',
     sub_newmode_lost: 'Defeat message',
     mc_newmode_title: 'Mode Title',
     mc_newmode_desc: 'Mode description',
     ...
   },
   pt: { /* Same keys, Portuguese values */ }
   ```

4. **Add UI elements** in `index.html`:
   - Mode card in intro screen or cultures screen
   - Button with `onclick="selectMode('newmode'); selectLives(true); startGame()"`
   - Title, description, icon

5. **Update mode selection** in `ui.js`:
   ```javascript
   function selectMode(m) {
     // Add newmode case
     document.getElementById('mc-newmode').classList.toggle('selected', m === 'newmode');
   }
   ```

6. **Tag relevant cards** in `cards.js`:
   - Add `tags: ['newmode_tag']` to appropriate cards/intervals

**Testing**:
- Verify pool builds correctly (console.log deck size)
- Test Lives and Free modes
- Test win and loss conditions
- Verify all translated strings appear
- Test language switching
- Check gameover screen messages

### Secret Modes

Modes unlocked by a trophy instead of shown on a menu: **United States** (`usa`, trophy Mount Rushmore) and **Brazil** (`brazil`, trophy Terra Brasilis).

- **Definition**: an entry of `RECORD_MODES` (progression.js) with `trophy`; `secretMode(id)` finds it and `secretModeOpen(m)` says whether it is open (trophy earned, or preview mode). Being in `RECORD_MODES` is what makes the run save and the cloud sync accept the mode id; nothing else needs listing.
- **Deck**: every card whose `tags` hold the mode id (`buildPool`). A card can carry both (Dutch West India Company). Tag each new card about the United States or Brazil.
- **Access**: only from the trophy's card (`openTrophyModal` → `_showTpModal` action button → `startSecretMode`), shown once the trophy is earned. The Trophies panel opens only from the menus, so a run is never interrupted. Every way out of the end screen reopens that trophy card: "Play Again" (`restartGame` → `openTrophyCard`) and closing the history opened by "Save Timeline" (`closeHistory`).
- **Rules**: always Lives (the menu's play mode is left alone). XP, trophies (all of them), Compendium discovery, history and the mode record work as in the culture modes; the record row in Stats stays hidden until the mode opens. They never touch `chronos_card_stats` — no mastery, no Review (`recordCardResult`).
- **Theme**: one `modeOnly` theme per mode (Star-Spangled ⭐ for `usa`, Copacabana Promenade 🌊 for `brazil`), worn by every run of the mode and never unlockable elsewhere; not listed in Customization (preview mode lists them).
- **Menu mode**: culture, secret and daily runs set `gameMode` themselves; `showIntro` puts back the menu's choice (`_menuMode`), so "Begin" always starts the mode the menu shows.

### Modifying the Scoring System

**Location**: `src/game.js`, `attemptPlacement()` function

**Current formula**:
```javascript
const basePoints = isInterval(card)
  ? Math.min(30, 10 + Math.floor((card.endYear - card.startYear) / 100))
  : 10;
score += _hitPoints(card, prev, next, ctx);   // base × (1 + bonus %) × card multipliers × currentMult() + flat bonus
```

The multiplier has its own step (`multStep`), not the streak: ×2 every 5 hits up to 32× (cards 1–5 → 1×, 6–10 → 2×, …). **Recovery**: a miss drops it to 1×, but until it is back to the highest step of the run (`multPeak`) it climbs every 3 hits. The streak counter still resets on a miss, so streak trophies are unchanged. Customization bonuses (`src/bonuses.js`, `documentation/CUSTOM_BONUSES.md`) add +% on base points, flat points, card multipliers and, with the Eternal Flame set, a ceiling up to 80×.

**When modifying**:
- Consider impact on existing trophies (Iron Mind: 500+ points, etc.)
- Test extensively with different strategies
- Update trophy thresholds if needed
- Document reasoning in commit message
- Update REPOSITORY_SUMMARY.md scoring section

**Balance considerations**:
- Average game (30 cards, moderate streaks) should reach ~400-600 points
- High-skill game (50+ cards, long streaks) should reach 1000+ points
- Empires mode naturally scores higher (longer bonuses)

### Adding a New Trophy

**Location**: `src/trophies.js`, `TROPHY_DEFS` array

```javascript
{
  id: 'unique_trophy_id',
  section: 'collections',  // a TROPHY_SECTIONS id: collections | skill | longterm | events | secret
  tier: 'bronze',          // optional: bronze | silver | gold (levels of the same feat)
  icon: '🏆',
  name: 'Trophy Name',
  name_pt: 'Nome do Troféu',
  desc: 'Short unlock description',
  desc_pt: 'Descrição curta',
  hint: 'Detailed unlock requirements for locked trophy',
  hint_pt: 'Requisitos detalhados em português',
  trivia: 'Fascinating historical trivia revealed on unlock (4-6 sentences)',
  trivia_pt: 'Curiosidade histórica fascinante (4-6 frases)',
  
  // Option 1: Card-based trophy
  needed: ['Card Name 1', 'Card Name 2', 'Card Name 3'],
  
  // Option 2: Special condition trophy
  needed: null,
  special: 'special_condition_name',
  goal: 5000               // threshold of the special (score, streak, cards, runs, months, share of the Compendium...)
}
```

**Long-term progress**: specials listed in `PROGRESS_TROPHY_SPECIALS` (game.js) are judged from saved progress by `trophyProgress(def)`, which returns `{ n, goal, bar }`. The same numbers unlock the trophy at game end and draw the progress bar on a locked card (and "Progress: n / goal" in its modal), so they never disagree. Thresholds stay on the trophy (`goal`, plus `modes`/`score` for `mode_records`) so they can be tuned in one place. Two kinds of collection are judged this way, for sets whose cards a single run almost never deals together (they span many eras): `discover` — every `needed` card in the Compendium (`chronos_discovered`), placed in any runs (King of Kings, Crusader, Terra Brasilis) — and `master` — every `needed` card mastered (`isCardMastered`: 2+ hits and more hits than misses), across runs (Pax Romana, Renaissancist, Man of Science, Reformation, Number Crunchers, Mount Rushmore, Cleopatra's Paradox). Before adding a single-run collection, check that its cards can plausibly be dealt together in one mode and era filter.

**Families** (`family` on a trophy): levels of the same feat — Compendium 25/50/75/100%, streak 15/35/50, daily 7/40 days, era mastery 1/all eras. Each level keeps its own id, unlock and trivia, and counts in the totals, but the trophy tab draws the family as ONE card: the highest level earned, "Level n/total" and the bar towards the next level (`_familyCard` / `openTrophyFamily` in ui.js). Its modal shows the trivia of every level earned so far and the ladder of levels. Members must be listed together, in level order, in the same section. On load, holding a higher level grants the lower ones silently (same date).

**Run events**: skill and secret specials that depend on something that happened during the run (a hint used, the tightest gap filled, the biggest miss, hits on the last life, a live daily) read `runFlags` (game.js), reset by `initGame`. Date/time conditions (`card_on_date`, `daily_on_date`, `daily_at_hour`, `friday_13`) read the device clock; trophies tied to a date of the calendar sit in the visible **Events** section (`section: 'events'`), while `daily_at_hour` (Midnight Bells) stays secret; their parameters (`card`, `month`, `day`, `hour`) sit on the trophy. `card_on_date` (place `card` on that day) also shapes the daily: on that date `_withDateCards` puts the card in the daily deck, so every player gets a chance at it, and the day's daily card (dailycards.js) is the same event, marked `pin: true`.

**Themed dailies** (`src/dailythemes.js`): `DAILY_THEMES` maps a day of the year (`MM-DD`, recurring) — or one exact date (`YYYY-MM-DD`, a one-off theme that wins over the yearly one, e.g. a single Friday the 13th) — to 3–9 card names that day's daily deck always holds; the other cards stay random (they change with the year). The theme matches the day's reward card or event trophy and is never announced — the player is meant to notice it. Every event trophy date has a theme that lists its trophy card. `_withDateCards` (game.js) adds the trophy card and the theme cards missing from the seeded 18, each over a card at a seeded position (never the first card drawn, never over another date card); a day with no theme and no trophy card keeps its deck untouched. Themes may be added to or changed for past days too: a catch-up run of that day then deals the new deck. Keep a theme's cards spread out in time — near years around a trophy card make that card harder to place.

**Single-placement trophies**: some are won by the placement just made — `miss_card` (Raiders of the Lost Ark: its `card` misplaced), `cassandra` (a card missed after a hint on it), `icarus` (a miss that loses a streak of `goal` or more), `sisyphus` (the same card missed `goal` times across runs, from `cardStats[name].amiss`) and `outfit` (its `card` placed while wearing every item of `outfit`: `{ title, emblem, frame, effect, theme }` → item ids, `'none'` for no hit effect). `attemptPlacement` sets the transient `_placement` (`{ card, ok, streak, hinted }`) around a `checkTrophies(true)` call, so nothing about it is stored in the run. Outfits are judged by `wornCustomId` (progression.js), which ignores preview choices — only items really earned count. `lang_switch` (Tower of Babel) is won when `setLang` runs during a run (`onLangSwitched`, game.js). `perfect_daily` (Perfect Day) is a live daily (`runFlags.dailyFinished`) won on its first attempt (`_dailyAttempt === 1`) with every life left. `warlord` counts the cards of the run tagged `war` (at least `goal`); `ten_intervals` (Empire Builder) counts only in Classic mode, since in Empires every card is an interval.

**Secret trophies** (`section: 'secret'`): while locked, the card shows ❓ / ??? / "Secret trophy" and the modal only says to keep playing; the real name, hint and trivia appear once earned.

**Sections**: the trophy tab groups trophies by `section`, in `TROPHY_SECTIONS` order. Sections show "earned / total" and start closed every time the panel opens (nothing is remembered between visits). The progress tab uses the same folding sections under the profile and level bar: Account, Stats (era mastery + mode records) and Customization. The header's trophy title and count show only on the trophy tab. A missing or unknown `section` falls into the first section; an empty section is hidden.

**For card-based trophies**:
- Use exact card names (as they appear in `card.name`, not `card.name_pt`)
- Trophy unlocks when ALL listed cards are in the timeline of the same run (checked after every correct card); with `special: 'discover'` they only need to be in the Compendium
- Example: `needed: ['Julius Caesar', 'Augustus', 'Cleopatra']`

**For special condition trophies**:
- Add check logic in `game.js`, `checkTrophies()` function:
  ```javascript
  } else if (def.special === 'your_condition') {
    earned = /* your check logic */;
  } else if (def.special === 'score') {
  ```
- Examples: score thresholds, streak milestones, compendium completion, etc.

**Writing trivia**:
- 4-6 sentences of interesting historical context
- Connect to the achievement theme (e.g., Vienna Crossover talks about who lived in Vienna)
- Include surprising facts or lesser-known details
- Avoid dry encyclopedic tone (aim for "Did you know?" style)
- Cite specific numbers, dates, quotes when possible

**Testing**:
- Play game and meet unlock condition
- Verify toast appears with icon and name
- Open trophy panel, verify modal shows trivia
- Switch language, verify all text translates
- Check that trophy saves to localStorage (refresh page)

### Adding a Customization Item

**Location**: `src/progression.js` (`CUSTOM_CATEGORIES`, `CUSTOMIZATIONS`, `TROPHY_TITLE_ITEMS`); styles in `index.html`; rendering in `ui.js` (`renderProgress`, `openCustomModal`).

**Categories**: `emblem` (an emoji in the avatar), `frame` (the avatar ring, also worn by the cards of every Lives run — Free and Review keep their blue/green mode border), `title` (shown under the player's name), `effect` (a burst over each card placed correctly, every mode) and `theme` (the look of the game screen, every mode). The player picks one item per category; the choice is stored in `chronos_custom`. The **first item of each category must be free** (`unlock: null`): it is the fallback whenever a saved choice is missing or locked (`theme_classic` keeps the original look; `effect_none` is hidden and means "nothing chosen yet"). Array order of `CUSTOM_CATEGORIES` is the order of the sections: Title, Emblem, Frame, Hit Effect, Theme.

```javascript
{ id: 'emblem_wheat', cat: 'emblem', icon: '🌾', name: 'Wheat', name_pt: 'Espiga',
  unlock: { mastery: { era: 'Ancient', seal: 'silver' } },
  trivia: '…', trivia_pt: '…' }                       // shown once unlocked
{ id: 'frame_iron', cat: 'frame', style: 'iron', … }  // needs .pf-frame-iron and .cf-iron in index.html
```

**Unlock rules** (`unlock`): `null` (free) · `{ title: id }` (that level title reached) · `{ level: n }` · `{ trophy: id }` · `{ mastery: { era, seal } }` (that Era Mastery seal or a higher one) · `{ record: { mode, best } }` (a record of `best` points or more in that mode, Lives runs only). Add `secret: true` (with a secret trophy) to hide the item as ❓ / ??? until earned.

**Unlocked for good**: every unlocked item is recorded in `chronos_custom_known` (`checkCustomUnlocks`, run mid-game after trophies and at game end), and an id there stays unlocked even if its rule is later made harder. So raising a requirement only affects players who had not reached it yet; to take an item back, its id must be removed explicitly.

**Unlock notices**: newly unlocked items are announced through the notice queue ("New emblem / frame / title / hit effect / theme: …", i18n key `cu_new_<category>`). Level titles are not, since the gameover screen already says "New title".

**Titles**: by default the title follows the player's level (`shownTitle`); choosing another title fixes it, and choosing the current level's title follows the level again. "Following" is stored as `title_auto`, a `hidden` item that is never shown or counted but must exist for sync. Level-title items are built from `PLAYER_TITLES` (their trivia lives there); trophy titles go in `TROPHY_TITLE_ITEMS`. Emblems and frames render as tiles, titles as one-line strips (`_renderTitleRows`); all work alike — the first tap uses the item, a tap on the item in use (or a locked one) opens its card with the trivia. Each category is a folding section inside Customization. Keep titles gender-neutral in Portuguese where possible.

**Hit effects**: `{ cat: 'effect', icon, fx: 'sparks', … }` — `fx` names a builder in `HIT_FX` (ui.js) that adds the particles, drawn by `.fx-*` classes in index.html (`playHitEffect`, called from `attemptPlacement` on a correct placement and when the effect is picked). Won through skill trophies (secret trophies → secret effects). There is no "None" tile: effects are switched on or off in Settings → Appearance (`chronos_hit_fx`), and while nothing was chosen the first effect won plays (`shownEffect`). Keep them under ~1.5 s, CSS only, never covering the card's year for long; reduced motion shows only a glow. Each effect also has a sound (`HIT_SFX[fx]` in `src/hitsfx.js`, played by `playHitSound` from `playHitEffect`): synthesised in code with an OfflineAudioContext, 0.8 s long (the Sparks burst), at the SFX volume and mute; it plays only when the burst does, and on a hit it replaces the drop sound (`attemptPlacement` plays `drop` only when no hit sound played); while hits have a sound (`hitSoundOn`), misses are silent. Each sound's `seed` fixes its random parts — changing it changes the sound. A new effect needs a sound there.

**Themes**: `{ cat: 'theme', icon, style: 'lacquer', base: 'light' | 'dark', … }` — `.th-<style>` in index.html sets the `--th-*` variables (background, centre line, cards, text, accent, bars) used by `body.themed` rules and by the tile swatch (`.pf-th-sw`); patterns are small inline SVG data URIs. Themes are dark: one per culture of the Cultures mode (Jerusalem Stone ✡️, Greek Vase 🏛️, Chinese Lacquer ☯️ — the modes' own emojis) plus Candlelight 🕯️ (level 15) and Night Sky 🌙 (level 40), six with Classic ⏳. Tiles and the detail card show the emoji on the theme's background. A secret-mode theme carries `mode` and `modeOnly` (see *Secret Modes*). A culture theme carries `mode`: it is won with a 1,000-point record in that mode, and runs of that mode always wear it, won or not (`setRunTheme` / `activeTheme` in ui.js, set by `initGame` and `resumeSavedRun`, cleared by `showIntro` and `openCultures`); frame and hit effect stay the player's. `base` is the palette the theme is drawn on: while a theme is in use `applyTheme` (ui.js) forces it, and the dark/light buttons in Settings (row "Appearance") are disabled with a note; the saved `chronos_theme` choice returns with Classic.

**Content rules**: trivia in both languages, 4–6 sentences, same numbers in en and pt, and never repeating or contradicting a card, trophy or daily card (search them first). The topic of each trivia is agreed with the developer.

**Preview mode**: set `PREVIEW_ENABLED = true` on the feature branch; the game run on the developer's machine (opened as a file or from localhost) then turns preview on by itself — every item becomes selectable (choices kept in memory only, never saved), locked and secret trivia is shown (customization items and trophies: secret trophies are revealed and every locked trophy or family level opens with its trivia), and a 🧪 TEST badge stays on screen. In the Streak tab, "🧪 Tap a day to play its deck" makes any day of the calendar (past, today, future up to 12 months, already won) start a test run of that day's daily (`startTestDaily`); themed and trophy days are outlined in red. A test run counts as an ordinary Classic run with lives but writes nothing daily (no attempt, record, streak, catch-up, daily mode record or date trophy) and is never saved as a run in progress; `DAILY_THEMES` names and counts are checked on load (console warnings). `?nopreview` turns it off locally; it never turns on for the published site. **Set it back to `false` before merging.**

**Sync**: no change needed in `sync.js` — it accepts any id listed in `CUSTOMIZATIONS` under its category.

**Gameplay bonuses** (`src/bonuses.js`, spec in `documentation/CUSTOM_BONUSES.md`): `ITEM_BONUSES` maps item ids to effects (`{ k, … }`, vocabulary at the top of the file); `CUSTOM_SETS` (pieces per category, tiers by pieces matched, a draft `lore`), `OUTFIT_REWARDS` (by `outfit` trophy id) and `ORIGIN_SYNERGIES` add more. `bonusCompute(bonusLoadout(), mode)` gives the totals, with the caps of `BONUS_CAPS`. They apply to every run with lives except the daily (and Free); the loadout is fixed at the run start and saved in `chronos_run` (`runBonus`, game.js). Preview mode: bonuses follow the preview choices. A new item may get an entry in `ITEM_BONUSES` and be listed as a set piece; a new effect kind needs its handling in `_bonusAggregate` and game.js, a sentence in `bonusText` (en + pt) and an icon in `bonusKindIcon`. The Player Card (`openPlayerCard`, ui.js) opens from the Progress tab's avatar.

### Fixing a Bug

**Diagnosis process**:
1. Reproduce bug consistently
2. Check browser console for errors
3. Identify which file contains the bug (state, game, ui, i18n, etc.)
4. Add `console.log()` statements to trace execution
5. Verify localStorage state if persistence is involved

**Common bug locations**:
- **Placement validation**: `game.js`, `attemptPlacement()`
- **Rendering issues**: `ui.js`, `renderTimeline()`, `renderCP()`, etc.
- **Translation missing**: `i18n.js`, `S` object
- **State not persisting**: Check `localStorage.setItem()` calls
- **Trophy not unlocking**: `game.js`, `checkTrophies()`

**Fix process**:
1. Write minimal fix (don't refactor unrelated code)
2. Test fix in relevant game mode(s)
3. Test in both languages
4. Test on mobile if UI-related
5. Increment service worker version if files changed
6. Document fix in commit message

**Example commit messages**:
- `fix: placement validation for intervals with equal start years`
- `fix: compendium search not filtering by Portuguese names`
- `fix: trophy toast queue overlapping when multiple unlocked`

### Improving Performance

**Known bottlenecks** (current performance is good, but for future scaling):

1. **Timeline rendering** (`ui.js`, `renderTimeline()`):
   - Currently: Full innerHTML rebuild every time
   - If slow (100+ cards): Implement incremental updates
   - Use document fragments for batch DOM insertion

2. **Compendium filtering** (`ui.js`, `renderCP()`):
   - Currently: Filters entire array on every keystroke
   - If slow (2000+ cards): Add debouncing to search input
   - Consider virtual scrolling for very long lists

3. **cards.js size**:
   - Currently: ~2787 lines, 1200+ cards
   - At 3000+ cards: Consider chunking by era/mode (lazy load)
   - Keep data structure simple (plain objects, no nested complexity)

4. **localStorage usage**:
   - Currently: ~200-300 KB total
   - If quota exceeded: Implement cleanup (delete old history entries)
   - Consider IndexedDB for very large datasets (10,000+ history entries)

**Optimization guidelines**:
- Profile first (browser DevTools Performance tab)
- Don't optimize prematurely (current code is fast enough)
- Prefer readability over micro-optimizations
- Test on low-end mobile devices if performance-critical

### Updating Translations

**Location**: `src/i18n.js`, `S` object

**Adding new strings**:
1. Add key-value pairs to both `en` and `pt` objects:
   ```javascript
   const S = {
     en: { new_key: 'English text', ... },
     pt: { new_key: 'Texto em português', ... }
   };
   ```

2. Use in code:
   ```javascript
   document.getElementById('element-id').textContent = t('new_key');
   ```

3. If dynamic (inside functions), ensure `_applyAllTranslations()` updates it on language switch

**Translation guidelines**:
- Keep strings concise (UI space is limited)
- Match tone: casual and friendly (not formal)
- Preserve meaning over literal translation
- Test in both languages (some Portuguese words are longer)
- For card content, maintain educational value

**Common translation patterns**:
- Buttons: Imperative verbs ("Begin" / "Começar", "Close" / "Fechar")
- Labels: Nouns ("Score" / "Pontos", "Streak" / "Sequência")
- Messages: Full sentences ("All cards placed!" / "Todas as cartas colocadas!")

**Portuguese-specific notes**:
- Use European Portuguese conventions for dates if applicable
- Brazilian Portuguese is primary (project author is Brazilian)
- Avoid overly formal language (use "você", not "vós")

### Panels, Sheets and the Back Button

**Location**: `src/ui.js` (BACK BUTTON HANDLER, DRAG A SHEET DOWN TO CLOSE)

- Every panel or card the back button should close calls `_pushNavState('name')` when it opens and `_popNavState('name')` in its close function, and has a case in `_closePanel`. Back closes only the innermost one: a trophy card closes and Trophies stays open; the trivia after a hit closes like "Continue" (the next card is drawn).
- The browser history holds at most ONE entry of ours (the guard) while panels are open, however many. Close functions never call `history.back()` (it is async and races with a panel opened right after); a leftover guard is consumed by the next back press, which then goes back once more. So the back button never needs dead presses, and with nothing open it leaves the game.
- Panels a run start hides without their close functions are forgotten by `resetNav()` (called from `_resetRunDom`).
- Bottom sheets close by dragging them down: `_sheetDrag(el, closeFn)`, wired in the init, with the offset in `--sheet-dy` used by the sheet's `.open` transform in index.html. The drag only starts from the sheet's top, so scrolling a long trivia never closes it. A new sheet needs both.
- Tabs change with a horizontal swipe on their content: `_tabSwipe(panelId, { tab: areaId, … }, getTab, switchTab)`, areas listed left to right (History: Timelines | Streak; Trophies: Progress | Trophies). The content follows the finger and slides to the neighbour tab past 60 px or on a quick flick; towards a side with no tab it only gives a little. The switch is silent. Each area needs `touch-action: pan-y` (index.html), otherwise the phone's browser takes the horizontal move and cancels the pointer. Inputs never start a swipe, and a drag never presses the button it ends on.

### Working with Service Worker

**Location**: `sw.js`

**Cache version management**:
```javascript
const CACHE = 'chronos-v4';  // Increment on every deploy
```

**When to increment**:
- ANY file in FILES array changes (HTML, JS, manifest, icons)
- New features added
- Bugs fixed in cached files
- Don't increment for: localStorage data changes, server-side only changes (`supabase/` schema, policies, Edge Functions), documentation

**Cache strategy**:
- Install: Pre-cache all files
- Activate: Delete old caches
- Fetch: Cache-first, network fallback

**Debugging**:
- Chrome DevTools → Application → Service Workers
- Unregister old workers if testing
- Use "Update on reload" during development
- Check Cache Storage to verify files

**Common issues**:
- **Stale cache**: User sees old version
  - Solution: Increment CACHE version, user will update on next visit
- **Files not cached**: Check FILES array includes them
- **Cache too large**: Exclude large files (like bgm.js), rely on browser cache

---

## Architecture Principles

### Data Flow
```
User Input (DOM events)
  ↓
UI handlers (src/ui.js)
  ↓
Game logic functions (src/game.js)
  ↓
State updates (src/state.js variables)
  ↓
Render functions (src/ui.js)
  ↓
DOM updates (visible to user)
```

**Key rule**: Never skip layers. UI should never directly modify game state; game logic should never directly manipulate DOM.

### File Responsibilities

| File | Responsible For | NOT Responsible For |
|------|----------------|---------------------|
| `src/state.js` | Variable declarations, initial values; `loadSavedProgress()` reads the saved ones (boot and after a sync) | Logic, calculations, rendering |
| `src/cards.js` | Historical content (data only) | Game mechanics, UI |
| `src/trophies.js` | Trophy definitions, check logic | Rendering, state management |
| `src/game.js` | Game rules, scoring, lifecycle | DOM manipulation, translations |
| `src/ui.js` | Rendering, animations, interactions | Game rules, content data |
| `src/i18n.js` | Translations, language switching | Game logic, state management |
| `src/progression.js` | Player profile: name, XP → level, titles, customizations, mode records, era mastery | Rendering (in ui.js) |
| `src/bonuses.js` | Gameplay bonuses of customization items, sets, outfits and origin synergies (data + totals, `CUSTOM_BONUSES.md`) | Applying them in a run (game.js), the Player Card (ui.js) |
| `src/dailycards.js` | Daily reward card content (data only) | Daily challenge rules (in game.js) |
| `src/dailythemes.js` | Themed daily decks: cards each day of the year always deals (data only) | Deck building (`_withDateCards`, game.js) |
| `assets/bgm.mp3` | Background music | Volume controls (in ui.js) |
| `src/sfx.js` | Sound effects engine | When to play sounds (in game.js/ui.js) |
| `src/hitsfx.js` | Hit effect sounds (synthesised) | A new hit effect, or a sound to change |
| `src/runsave.js` | Saving the run in progress to `localStorage` and loading it back, validated (`RUN_SAVE.md`); `resumeSavedRun` in game.js applies it | Game rules, the cloud |
| `src/sync.js` | Login, session and progress sync with Supabase (per-type merge, per-device counters, validation of downloaded rows) — the only file that touches the network; loads `src/vendor/supabase-*.js` on demand | Game rules, rendering (the account block is `renderAccount` in ui.js) |
| `src/vendor/` | Pinned third-party files, byte-exact (`.gitattributes`), SHA-256 in `CLOUD_SYNC_SPEC.md` | Anything edited by hand |
| `supabase/` | Database schema, RLS policies, Edge Functions — versioned so the server never holds configuration that exists only in the dashboard | — |
| `sw.js` | Caching, offline support | Game logic, content |

### Persistence, Backend & Security

Decided on 2026-10-18 (`documentation/CLOUD_SYNC.md`): the game gets run save, login and cloud sync, built in three isolated phases — A (run save, `RUN_SAVE.md`), B (Supabase login + sync), C (global ranking, future). This replaces the old "no backend, no accounts, no sync" rule. The rules below apply to every feature, not only to those phases.

**Persistence** — the full contract is `documentation/PERSISTENCE.md`:
- `localStorage` (`chronos_*` keys) is the source of truth. The cloud is a synchronised copy; the game never waits for it.
- Every key is registered in `PERSISTENCE.md` with its shape, writer, moment (event or end of run), sync class and merge rule. Adding or changing a key without registering it is a bug.
- Merges are per data type (union, max, counters by per-device contribution, latest choice…), never "the last device overwrites everything".

**Backend (Supabase, free plan)**:
- `src/sync.js` is the only file that touches the network and the only one that knows Supabase exists. It reads the `chronos_*` keys, merges, writes them back and tells the game to reload its in-memory state. Other files keep using `localStorage` as before.
- Login UI and sync status live in ui.js and call functions of sync.js (as ui.js does with progression.js).
- Schema, RLS policies and Edge Functions are versioned in the repository (`supabase/`).
- If the server is unreachable or the project is paused, the game behaves exactly as offline; sync retries later, silently.
- The service worker never caches Supabase API calls (it only handles same-origin GETs; keep it that way). New game files go into its `FILES` list as usual.

**Security (mandatory)**:
- **RLS on every table**, each user reading and writing only their own rows. No table without a policy.
- **Keys**: the `anon` (public) key may be committed; the `service_role` key never goes to the client or to git.
- **Data from storage or the cloud is data, not code**: validate type, shape and size before writing it to `localStorage`; never insert stored text with `innerHTML` unescaped (use `textContent`, `.value` or `esc()`). The player name already goes in via `.value`.
- **Session**: the login token is kept by the browser (where exactly is documented in the Part B spec). Anything able to run script on the page could read it — which is why the game must have no path that executes HTML or script coming from outside.
- **Third-party code**: pinned version with SRI, or a local copy.
- **Privacy policy** (`privacy.html`, linked from Google's consent screen): it lists what the cloud stores. Any new synced or server-side data (a new key, a public name, rankings) updates it in the same change, in pt and en.
- **Ranking (Part C)**: scores are never accepted straight from the client; they are validated server-side (Edge Functions). Part B's schema must leave room for it.

### Naming Conventions

**Variables**:
- `gameMode` - camelCase for regular variables
- `_pendingDraw` - leading underscore for internal/private variables
- `ERA_COLORS` - UPPER_SNAKE_CASE for constants

**Functions**:
- `startGame()` - camelCase for public functions
- `_seededRNG()` - leading underscore for internal helpers
- `showFact()` - verb-first for actions
- `renderTimeline()` - "render" prefix for DOM rendering

**DOM IDs**:
- `hand-card` - kebab-case
- `timeline-area` - descriptive, not generic
- `hp-tab-streak` - prefixes for grouped elements (hp = history panel)

**CSS Classes**:
- `.timeline-card` - component name
- `.active` - state modifier
- `.free-border` - mode-specific styling

### Code Comments

**When to comment**:
- Complex algorithms (seeded RNG, streak calculation)
- Non-obvious business logic (scoring formulas, trophy conditions)
- File headers (ASCII art section dividers in game.js, ui.js)
- Workarounds for browser quirks

**When NOT to comment**:
- Obvious code (`// Increment score` before `score++`)
- Self-documenting function names
- Standard DOM manipulation
- Simple variable assignments

**Comment style**:
```javascript
// ── SECTION HEADER ─────────────────────────────────────────────────────────

// Single-line explanation
function doSomething() { ... }

/* Multi-line explanation
   for complex logic that needs
   more context */
```

---

## Testing Guidelines

### Manual Testing Checklist

**Every feature change**:
- [ ] Test in all relevant game modes
- [ ] Test with Lives mode enabled
- [ ] Test with Free mode (no lives)
- [ ] Switch language mid-test
- [ ] Switch theme (dark/light)
- [ ] Test on desktop (mouse)
- [ ] Test on mobile (touch)

**After adding/modifying cards**:
- [ ] Card appears in correct game mode(s)
- [ ] Card sorts correctly in timeline
- [ ] Facts display in both languages
- [ ] Clues reveal progressively (if using hints)
- [ ] Compendium entry shows correctly
- [ ] Card name translates in language switch

**After modifying game logic**:
- [ ] Scoring calculates correctly
- [ ] Streak increments/resets correctly
- [ ] Lives decrement in Lives mode
- [ ] Game ends at 0 lives or deck empty
- [ ] Hint/skip buttons enable/disable correctly (the hint button locks after 3 clues in Lives/Review, loops in Free)
- [ ] Card stats follow the play mode (`REVIEW_MODE.md`, *Card stats and mastery*)
- [ ] Daily challenge uses seeded shuffle

**After UI changes**:
- [ ] Layout doesn't break on narrow screens
- [ ] Animations play smoothly
- [ ] Drag-and-drop works on touch
- [ ] Panels open/close correctly, and the phone's back button closes only the innermost one
- [ ] Bottom sheets (trivia, trophy/customization card, daily card, settings) close when dragged down
- [ ] Swiping left/right switches the tabs of History and Trophies; vertical scrolling still works
- [ ] Buttons have clear hover/active states
- [ ] Text is readable in both themes

**Before committing**:
- [ ] No console errors
- [ ] Service worker cache version incremented
- [ ] All changed files saved
- [ ] Tested in at least 2 browsers
- [ ] Commit message is descriptive

### Browser Testing Targets

**Primary**:
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest, Mac/iOS)

**Secondary**:
- Chrome Mobile (Android)
- Samsung Internet
- Opera

**Known issues**:
- Safari: May need manual reload for service worker updates
- Mobile browsers: Drag-and-drop may feel less responsive (inherent to web)

### Device Testing

**Desktop**:
- 1920×1080 (most common)
- 1366×768 (common laptop)
- 2560×1440 (high-res)

**Mobile**:
- iPhone 12/13/14 (390×844)
- iPhone SE (375×667)
- Android mid-size (360×740)
- iPad (768×1024)

**Responsive breakpoints** (check index.html CSS):
- 768px: Tablet portrait
- 480px: Phone landscape
- No specific breakpoints: Flexbox adapts naturally

---

## Content Guidelines

### Historical Accuracy Standards

**Required**:
- Cross-reference dates with at least 2 reputable sources
- Use consensus dates when exact dates are disputed
- Note uncertainty in facts when appropriate ("likely", "estimated", "around")
- **Internal consistency**: the deck must tell one coherent story. Cards can never contradict each other — the same event, reign, founding or fall must carry the same date and the same version of events everywhere it is mentioned (`year`, `startYear`/`endYear`, `hint`, `facts`, `clues`, and their `_pt` counterparts, plus trophy `trivia` in `trophies.js`). When sources disagree, pick one consensus date and use it in every card that references it, rather than mixing versions.

**Acceptable sources**:
- Academic history books
- Britannica, Encyclopedia.com
- University history department websites
- Peer-reviewed journal articles
- Well-maintained Wikipedia articles (verify with second source)

**Avoid**:
- Unsourced claims
- Fringe theories without mainstream acceptance
- Politically charged interpretations (stick to facts)
- Anachronistic terms (don't call ancient people "terrorists", etc.)

### Writing Style for Facts

**Good examples**:
- "Julius Caesar was assassinated by 23 senators on the Ides of March, 44 BCE. His last words were disputed: some sources claim 'Et tu, Brute?', while others report Greek: 'καὶ σύ, τέκνον' (You too, child?)."
- "The Library of Alexandria was not destroyed in a single dramatic fire as popularly believed, but gradually declined over centuries due to funding cuts and political neglect."

**Bad examples**:
- "Julius Caesar died in 44 BCE." (Too dry, no context)
- "Caesar was the greatest Roman ever! His assassination was tragic!" (Too opinionated)
- "Caesar invented the Julian calendar." (Incomplete - he reformed the existing calendar, didn't invent calendars)

**Guidelines**:
- Start with the most interesting fact
- Include surprising details or common misconceptions
- Connect events to broader context
- Use specific numbers, dates, quotes when possible
- Aim for 2-4 sentences per fact
- Write for a curious adult reader (not children, not academics)

### Cultural Sensitivity

**Do**:
- Use historically accurate names (Constantinople until 1453, then Istanbul)
- Acknowledge multiple perspectives (colonialism, wars, revolutions)
- Respect religious content (Biblical mode should be respectful to believers and scholars)
- Use people's preferred names when known (Muhammad, not Mohammed)

**Don't**:
- Impose modern values on historical contexts
- Use slurs or derogatory terms (even if historically used)
- Make light of atrocities (Holocaust, genocides, slavery)
- Favor one culture's perspective as "correct"

**When in doubt**: Frame facts neutrally, include multiple viewpoints, focus on "what happened" over "what it means."

---

## Git Workflow

### Commit Message Format

```
type: brief description (50 chars max)

Optional longer description explaining why this change
was needed, what problem it solves, and any important
context for future developers.

Resolves: #issue-number (if applicable)
```

**Types**:
- `feat`: New feature (new mode, new trophy, new cards)
- `fix`: Bug fix
- `chore`: Maintenance (version bump, refactoring)
- `docs`: Documentation only
- `style`: Formatting, whitespace (no logic change)
- `test`: Testing only
- `content`: Card additions or corrections

**Examples**:
- `feat: add Eastern civilization game mode`
- `fix: timeline rendering breaks with 100+ cards`
- `chore: increment service worker cache to v5`
- `content: add 15 new Medieval Europe cards`

### Branching Strategy

- `main` is the published game: GitHub Pages serves it at `https://szyfman.github.io/chronos/`, so **a push to `main` is a release**.
- Each feature is built on its own branch (`feat/…`, `feature/…`, `fix/…`, `review/…`) created from an updated `main`, with `PREVIEW_ENABLED = true` (progression.js). The developer tests it in the desktop browser.
- Before merging: `PREVIEW_ENABLED = false`, `sw.js` set to `main`'s current version + 1 (check at merge time — other chats bump it too), `main` merged into the branch, then `git merge --no-ff` into `main` and push. The developer then tests on the phone; if it is bad, revert and bump `sw.js` forward.
- The working folder is shared by several chats, sometimes at the same moment: run `git status` before anything — it may be on another chat's branch, with uncommitted work that is not yours — and again right before each commit. Stage only your own files, by name (never `git add -A` or `git commit -a`), and never commit, revert or stash another chat's uncommitted work.
- Small content or documentation changes may go straight to `main`.
- Push feature branches to `origin` as a backup; a branch that exists only on the developer's machine is lost with it.

### Versioning

**No semantic versioning currently** - service worker cache version is the de facto version.

**If implementing versioning**:
- Major: Incompatible changes (localStorage schema change, etc.)
- Minor: New features (new mode, major UI overhaul)
- Patch: Bug fixes, card additions

---

## Deployment

### Current Deployment Method

**GitHub Pages**, from the `main` branch of `Szyfman/chronos`: pushing `main` publishes the game at `https://szyfman.github.io/chronos/` within a few minutes. There is no build and no staging site; the step-by-step for a release is in `documentation/PROJECT_STATUS.md`.

1. Edit files locally, on a feature branch (see *Branching Strategy*)
2. Test thoroughly in the desktop browser
3. Preview off, increment `sw.js` cache version
4. Commit, merge into `main`, push
5. Check on the phone

### Pre-Deployment Checklist

- [ ] `PREVIEW_ENABLED` is `false` (progression.js)
- [ ] `documentation/PROJECT_STATUS.md` updated (published version, what is still in progress)
- [ ] All files saved
- [ ] Service worker cache version incremented
- [ ] No console errors in browser
- [ ] Tested in multiple browsers
- [ ] Mobile testing completed
- [ ] Git commit created with descriptive message
- [ ] No secrets in the code or in git (the Supabase `anon` key is the only key allowed)
- [ ] Any new or changed `localStorage` key is registered in `PERSISTENCE.md`

### Post-Deployment Verification

- [ ] Website loads correctly
- [ ] Service worker activates (check DevTools)
- [ ] New features work as expected
- [ ] Old features still work (no regressions)
- [ ] Language switching works
- [ ] Theme switching works
- [ ] Daily challenge updates correctly

### Rollback Procedure

**If deployment breaks**:
1. Revert files to previous version
2. Decrement service worker cache version (or skip version number)
3. Re-deploy quickly
4. Users will auto-update on next visit (may need to clear cache if urgent)

**Note**: Player data lives in the device's `localStorage`; reverting game files never touches it. Once cloud sync exists (Part B), the server also holds a copy: a revert must not ship a client that writes a different shape to the cloud than the one the other devices expect, and schema changes in `supabase/` are rolled back separately (they are not covered by the service worker version).

---

## Troubleshooting Common Issues

### Issue: Cards not appearing in deck

**Possible causes**:
1. Card mode tags don't match selected mode
2. Card era doesn't match selected era filter
3. Pool building logic filtering out card
4. Card data has syntax error (breaks entire CARDS/INTERVALS array)

**Debug**:
```javascript
// Add to initGame() after buildPool()
console.log('Pool size:', pool.length);
console.log('Deck size:', deck.length);
console.log('Sample cards:', deck.slice(0, 5).map(c => c.name));
```

### Issue: Translations not appearing

**Possible causes**:
1. Translation key missing in S object
2. Key name mismatch (typo)
3. Language switch not triggering re-render
4. Element not updated in _applyAllTranslations()

**Debug**:
```javascript
// Check if key exists
console.log(t('your_key'));  // Should not return 'your_key'

// Check current language
console.log('Current lang:', lang);
```

### Issue: Trophy not unlocking

**Possible causes**:
1. Card names in `needed` array don't match exactly (check case, punctuation)
2. Special condition logic is wrong
3. Trophy already earned (check earnedTrophies object)
4. checkTrophies() not called at game end

**Debug**:
```javascript
// Add to checkTrophies()
console.log('Placed cards:', placed);
console.log('Needed cards:', def.needed);
console.log('Has all needed:', def.needed.every(n => placed.indexOf(n) >= 0));
```

### Issue: Service worker not updating

**Possible causes**:
1. Cache version not incremented
2. Browser aggressively caching sw.js itself
3. Service worker in broken state

**Fix**:
1. Hard refresh (Ctrl+Shift+R / Cmd+Shift+R)
2. DevTools → Application → Service Workers → Unregister
3. Clear site data in DevTools
4. Reload page

### Issue: localStorage quota exceeded

**Rare** (would require 1000+ game history entries)

**Fix**:
1. Implement cleanup in game.js:
   ```javascript
   if (gameHistory.length > 30) {
     gameHistory = gameHistory.slice(0, 30);
   }
   ```
2. Add user-facing "Clear History" button
3. Graceful try-catch around localStorage.setItem() (already present)

### Issue: Drag-and-drop not working

**Possible causes**:
1. Pointer events not supported (very old browser)
2. `isDragging` state stuck
3. Event listeners not attached

**Debug**:
1. Check console for errors
2. Verify `ghost` element exists in DOM
3. Test click-to-place as alternative (should work even if drag fails)

---

## Performance Benchmarks

**Current performance** (as of v4):
- Page load (first visit): ~500ms
- Page load (cached): <100ms
- Language switch: <50ms (instant)
- Timeline render (50 cards): <20ms
- Compendium filter (1200 cards): <30ms
- Daily challenge seed + shuffle: <5ms

**Acceptable thresholds**:
- Timeline render: <100ms (up to 200 cards)
- Language switch: <100ms (should feel instant)
- Search/filter: <50ms per keystroke
- Animation frame rate: 60fps (16.6ms per frame)

**If performance degrades**:
1. Profile with browser DevTools
2. Identify bottleneck (rendering, logic, or data)
3. Optimize hot path only (don't optimize everything)
4. Re-test and verify improvement

---

## Future Roadmap Ideas

*(Not commitments, just ideas for potential expansion)*

### Content Expansion
- Add African history mode (currently underrepresented)
- Add Pre-Columbian Americas mode
- Add Scientific Discoveries mode
- More granular era filters (Early Medieval vs High Medieval)
- User-submitted cards (with moderation queue)

### Gameplay Features
- Multiplayer: Async turn-based (compete on same deck)
- Time Trial mode: Place as many as possible in 5 minutes
- Endless mode: Infinite deck, see how long streak lasts
- Custom difficulty: Adjust hint availability, point scaling
- Zen mode: No score, no streaks, pure learning

### Educational Features
- "Why" explanations: Show why a placement is correct/incorrect with historical context
- Timeline visualization: Zoom out to see full timeline with all eras
- Card connections: Show related cards ("Also happened around this time...")
- Study mode: Spaced repetition algorithm for learning specific cards
- Quiz mode: Multiple choice for dates instead of drag-drop

### UI/UX Improvements
- Timeline zoom levels (compact vs detailed view)
- Keyboard shortcuts for power users
- Better mobile gestures (swipe to place?)
- Achievements page with stats (cards placed per era, accuracy rate)
- Card favorites/bookmarks

### Technical Improvements
- Add unit tests (Jest or similar)
- TypeScript types (optional, without build step)
- Accessibility: Full ARIA labels, keyboard navigation
- Analytics: Privacy-respecting usage tracking (localStorage-based)
- Export timeline as image/PDF

---

## FAQs for AI Agents

### Q: Should I add TypeScript?
**A**: No. The project philosophy is zero build steps. Vanilla JS is intentional.

### Q: Should I add a CSS framework (Tailwind, Bootstrap)?
**A**: No. Keep inline styles and minimal custom CSS. No external dependencies.

### Q: Should I refactor to React/Vue/Svelte?
**A**: Absolutely not. Vanilla JS is a core principle. The codebase is simple enough that frameworks would add complexity, not reduce it.

### Q: Can I use modern JS features (ES2020+)?
**A**: Yes, if widely supported. Check caniuse.com. Avoid very new features (ES2023+) that require transpilation.

### Q: Should I split cards.js into multiple files?
**A**: Not yet. src/cards.js is large but manageable. Only split if approaching 5000+ lines or if load time becomes measurably slow.

### Q: Can I add a backend server?
**A**: Only Supabase, through `src/sync.js` and the versioned `supabase/` folder, following "Persistence, Backend & Security". The game itself stays client-side and must work fully without the server.

### Q: Should I add user accounts / cloud sync?
**A**: Yes, it is planned (Part B of `documentation/CLOUD_SYNC.md`). Don't build it outside that plan; any feature that adds saved data just registers its keys in `documentation/PERSISTENCE.md` so sync can merge them.

### Q: Can I use localStorage for large data (10+ MB)?
**A**: No. Stay under 5 MB total. If data grows beyond that, refactor to IndexedDB.

### Q: Should I optimize card data format to save space?
**A**: Not yet. Readability > size until cards.js approaches 1 MB. Currently ~200-300 KB (acceptable).

### Q: Can I use external images instead of base64?
**A**: Only if cached by service worker. Prefer base64 for icons/small images. External images risk offline breakage.

### Q: Should I add a card editor UI?
**A**: Interesting idea, but low priority. Direct editing of cards.js is fine for now. Could be future feature.

### Q: Should I add animation libraries (GSAP, anime.js)?
**A**: No. CSS transitions and simple JS are sufficient. Don't add dependencies.

### Q: Can I reorganize file structure (src/, dist/, etc.)?
**A**: The project now uses organized folders (src/, assets/, docs/) while maintaining the vanilla JS philosophy. The structure balances simplicity with scalability. No build step required.

### Q: Should I add ESLint / Prettier?
**A**: Optional. If added, configure to match existing style. Don't enforce new conventions.

### Q: Can I add service worker push notifications?
**A**: Interesting idea (remind user to do daily challenge), but requires careful UX. Not a priority.

### Q: Should I add Google Analytics or similar?
**A**: Developer decision. If added, must be privacy-respecting and GDPR-compliant. Consider localStorage-based analytics only.

---

## Code Quality Standards

### Acceptable
- Functions up to ~100 lines (if cohesive)
- Some code duplication (DRY is not absolute)
- Inline styles for dynamic values
- Long if-else chains for mode selection
- Global variables (they're in state.js for a reason)
- Manual DOM manipulation (no virtual DOM needed)

### Not Acceptable
- Unreadable variable names (x, foo, tmp, etc.)
- Commented-out code (delete it, git history exists)
- console.log() left in production code (use for debugging only)
- Copy-pasted code that could be a function (if used 3+ times)
- Magic numbers without explanation (what is 20? why 20?)
- Modifying built-in prototypes (Array.prototype, etc.)

### Encouraged
- Small, focused functions (do one thing well)
- Clear variable names (gameMode, currentCard, streak)
- Comments for complex logic
- Consistent code style (match existing patterns)
- Early returns to reduce nesting
- Guard clauses (check conditions at start of function)

---

## Communication with Developer

When suggesting changes, structure your response:

1. **Summary**: One-sentence description of what you're proposing
2. **Why**: Explain the problem this solves or benefit it provides
3. **How**: Technical implementation details
4. **Trade-offs**: What complexity does this add? What are alternatives?
5. **Testing**: How to verify the change works
6. **Migration**: Does existing data need updating? Do users need to clear cache?

**Example**:
```
Summary: Add keyboard shortcut (Esc) to close all panels

Why: Improves user experience for power users and accessibility

How: Add document-level keydown listener that checks for Escape key,
then calls closeFact(), closeConfirm(), etc.

Trade-offs: Adds ~10 lines of code. Minimal complexity. Alternative
would be per-panel listeners (more code, same effect).

Testing: Open each panel, press Esc, verify it closes

Migration: None needed (pure UI enhancement)
```

---

## Final Notes

- **Prefer simplicity**: When in doubt, choose the simpler solution
- **Respect the vision**: This is a passion project with clear design principles
- **Think long-term**: Will this be maintainable in 2 years? 5 years?
- **Test thoroughly**: A bug caught locally is 10× easier to fix than one in production
- **Learn from history**: The game teaches history - the codebase should too (readable, documented, clear)

**Most importantly**: Have fun! This project is about celebrating history and making learning engaging. Your contributions should reflect that joy and curiosity.

---

*This guide was written for AI assistants helping with the Chronos codebase. Last updated: 2026-11-29*
