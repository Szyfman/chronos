# Daily Share — Specification

Sharing the result of the daily challenge as a short, spoiler-free text (an emoji grid, Wordle style), so players can show friends how they did and bring new players in. **Status: draft, 2026-10-26, under discussion on `feature/daily-share`** — nothing is implemented; the decisions marked *Open* are settled one at a time with the developer. Reviewed against v84.

## Problem it solves

The daily is already the same for everyone (18 cards from the date seed), but a player has no way to show a friend how they did without giving the cards away. A share button with an emoji grid is the cheapest growth tool there is: it costs nothing, needs no server, and every shared result carries the link to the game.

What is missing today:
- No record of the sequence of hits and misses: `chronos_daily_*` keeps `attempts`, `won`, `score`, `placed` and `timeline` (the cards placed), and `chronos_run` keeps none of it either.
- The day record doesn't say **which attempt** its best run was (`attempts` is the number of tries spent, not the try that produced `score`/`placed`).
- No share code (`navigator.share` or clipboard) anywhere.

## How a daily run actually plays (constraint on the grid)

- 18 cards, 3 lives, no hints, no skips (`hints=0; skip=0`).
- **A miss does not use up the card**: the card stays in hand (`attemptPlacement` keeps `currentCard`) and the player tries it again. So a won daily has 18 hits and 0–2 misses (18–20 placements), and a lost one ends with 3 misses and the card that cost the last life still unplaced.
- The first card lands on an empty timeline and can never be a miss.

So "one square per placement" can't read as "18/18": a win with two misses would be 20 squares. The proposal below draws **one square per card** instead.

## Proposal

### Shared text

Always in the game's current language (*Open 7*). No card name, year, era or theme, in any combination.

```
Chronos #240 🕰️ 18/18 · 2ª tentativa
🟩🟩🟩🟨🟩🟩
🟩🟩🟩🟩🟩🟩
🟩🟩🟩🟩🟩🟩
412 pts · 🔥 12 dias
https://szyfman.github.io/chronos/
```

```
Chronos #240 🕰️ 13/18 · 1st try
🟩🟩🟨🟩🟩🟩
🟩🟩🟨🟩🟩🟩
🟩🟥⬛⬛⬛⬛
236 pts · 🔥 12 days
https://szyfman.github.io/chronos/
```

| Part | Content |
|---|---|
| `#N` | day number: 1 on 1 March 2026 (`DAILY_EPOCH_YEAR` / `DAILY_EPOCH_MONTH`), +1 per local calendar day — counted on UTC midnights of the local date, so daylight saving never skips or repeats a number. Same number on every device for the same local date. 26 Oct 2026 = #240 |
| `18/18` | cards placed / `DAILY_DECK_SIZE` |
| attempt | the attempt of the run shared: "1ª/2ª/3ª tentativa", "1st/2nd/3rd try" (*Open 2*). A recovered day says "recuperado" / "recovered" instead (*Open 3*) |
| grid | one square per card, in the order the cards were drawn, rows of 6 (*Open 1*) |
| score | the run's points |
| streak | current daily streak (`_calcStreak().cur`), only when ≥ 2 (*Open 5*) |
| link | public address of the game (`https://szyfman.github.io/chronos/`, from `SUPABASE_SETUP.md`; to confirm) |

**Grid squares** (*Open 1*):

| Square | Card |
|---|---|
| 🟩 | placed on the first try |
| 🟨 | placed after one or more misses |
| 🟥 | missed and never placed (the card in hand when the run ended) |
| ⬛ | never drawn |

The grid is computed from the play log alone (below): each `m` adds a miss to the card in hand, each `h` places it and moves to the next card; trailing misses are the 🟥 card; the rest up to 18 is ⬛. No deck, seed or card data is needed.

Spoilers: the grid tells which *position* of the draw was hard, never which card. On attempt 1 everyone has the same order, so "card 4 was tough" is shared knowledge of the same kind as Wordle's rows — accepted.

### The play log (shared with the future ranking)

During a daily run (live, recovery or preview test), every placement appends one letter to an in-memory string, `_dailyLog` (game.js, daily state): `h` for a hit, `m` for a miss, at the event, in `attemptPlacement`, before its `saveRun()`.

- Size: at most 18 `h` + 3 `m` = 21 letters.
- It is the minimum the ranking will need too: with the date seed and the attempt's order, the hit/miss sequence is enough to recompute the score (scoring depends only on each card's base points and the streak). The share uses the same string; nothing ranking-specific is stored now.
- **Run save**: a new top-level field `log` in `chronos_run` (string of `h`/`m`, ≤ 40 chars, validated by `/^[hm]*$/`). Missing or invalid — a run saved by the version before this feature and resumed after the update — loads as `null` = "unknown": the run plays on normally, but it has no `play` and no share button (a partial grid would lie). Written by `saveRun` like the rest, restored by `resumeSavedRun`. Because `saveRun` runs right after the letter is appended, in the same JS task, a resumed run neither loses nor repeats a placement (`RUN_SAVE.md`, *No double counting*). Not a `runFlags` entry: `RUN_SAVE_FLAGS` only knows booleans, numbers and card names.
- Where it ends up after the run depends on *Open 1* (record) — option (b) below is the recommendation.

### Where the share button appears

- **Gameover screen of a daily** (`_renderDailyGameover`): a "📤 Share" / "📤 Compartilhar" button, win or loss, next to Retry / See card. Also after an expired run (ended at midnight): it is a real result of that day.
- **Calendar** (only with option (b) of *Open 1*): in the reward card modal of a won day (`openDailyCard` footer) and in the inline panel of a played but lost day (`toggleDailyEntry`). Days played before this feature have no log: no button there.

### How it is shared

1. `navigator.share({ text })` when it exists (phones; also Windows/Chrome desktop). The URL goes inside `text`, not in `url`, because WhatsApp and several apps drop one of the two. Cancelling the sheet (`AbortError`) does nothing.
2. Otherwise, or if `share` fails for another reason: `navigator.clipboard.writeText(text)` and the notice "Copied!" / "Copiado!" (`queueNotice({ text })`).
3. Otherwise (no clipboard: `file://`, old browsers, permission denied): a small bottom sheet with the text in a read-only, pre-selected `<textarea>` and a Close button — registered with `_pushNavState` / `_popNavState` / `_closePanel` and `_sheetDrag` like every sheet.

Nothing new touches the network: the text goes to the operating system's share sheet or the clipboard, by the player's choice; the game neither sends nor waits for anything. `documentation/CLAUDE.md` gets a line saying so next to the "only `sync.js` accesses the network" rule. Offline, sharing works the same (the receiving app sends it when it can).

### Link preview (optional)

Static Open Graph tags in `index.html` `<head>`: `og:title`, `og:description`, `og:url`, `og:type=website`, `og:image`, `og:image:width/height`, `twitter:card=summary`. GitHub Pages serves `index.html` as-is, and WhatsApp/Telegram/iMessage read these tags from the HTML without running JavaScript, so static tags work. Notes:
- `og:image` must be an **absolute** URL.
- WhatsApp only shows images under ~300 KB: `icon-512.png` is 327 KB (too big), `icon-192.png` is 40 KB but below the 200 px minimum some apps ask for. Options: use `icon-192.png` (small thumbnail), or add a compressed copy of the 512 icon (`assets/og-image.png`, new file, < 300 KB).
- One language only (the tags are static): Portuguese, with `og:locale` `pt_BR` and `og:locale:alternate` `en_US`, unless decided otherwise.
- The CSP meta doesn't affect it (crawlers don't load the page's resources through it).

## Open decisions

Asked one at a time; each answer is written back here.

1. **Grid.** Per card (18 squares, 🟩 🟨 🟥 ⬛, rows of 6 — recommended) or per placement (🟩 🟥, 18–21 squares, the brief's starting point)? Rows of 6 (3 rows) or 9 (2 rows)? *Player*: per card, the grid always has the same shape and "18/18" matches 18 squares; a yellow says "got it on the second go". Per placement, a won day with misses has more than 18 squares.
2. **Which attempt is shared.** The day's best run (what the record keeps: won, then more cards, then score) everywhere — or the run just played on the gameover screen and the best one in the calendar? Only differs after a loss that was worse than an earlier loss of the same day.
3. **Recovered days.** Shareable with "recuperado" / "recovered" in place of the attempt and no streak line — or not shareable?
4. **Preview test daily.** Shareable with "🧪 TEST" in the first line (needed to test the feature in preview), or button hidden?
5. **Streak in the text.** `_calcStreak().cur` at the time of sharing (today included once played, win or loss). Shown from 2 days on; hidden at 0–1 — or always shown?
6. **Reward for sharing.** Recommended: none. The game can't know whether anything was sent (the share sheet only says it closed; the clipboard says nothing), so a trophy would be won by opening and cancelling the sheet. *For*: a nudge to share. *Against*: a fake achievement, and trophies are meant to mark things done in the game.
7. **Language.** The text follows the game's current language. Confirm.

Plus: **1b. Where the log is stored** (the brief's decision 1):
- (a) Only in memory and in the run save: sharing only on the gameover screen.
- (b) Also in the day record (recommended): `play: { attempt, log }` inside `chronos_daily_*` and `chronos_recover_*`, written in `_saveDailyResult` (at the end) **together with the best run** — when the run replaces `score`/`placed`/`timeline`, `play` is replaced too, so it always describes the run those numbers come from. ~40 bytes, never pruned (the 120-day sweep only strips `timeline`), so old days stay shareable. Optional field: old records simply have none, and older clients ignore it, so no `SYNC_SCHEMA` bump. Sync must learn it **in the same release** (`_syncCleanDay` validates it — `attempt` integer 1–1000, `log` `/^[hm]{1,40}$/`; `_syncMergeDay` takes `play` from the run it keeps), otherwise the first sync would rebuild the record without it and erase it. An older client still in use on another device drops the field from its own copy only; the device that played keeps it. Registered in `PERSISTENCE.md` (daily record row and merge rule).

## Implementation (after approval)

| File | Change |
|---|---|
| `src/game.js` | `_dailyLog` (daily state), reset in `_beginDailyRun`; appended in `attemptPlacement`; `play` written in `_saveDailyResult` with the best run; `_lastDailyResult` carries what the gameover share needs; `_dailyNumber(date)`, `_dailyGrid(log)`, `dailyShareText(...)` (pure, no DOM); share button wiring in `_renderDailyGameover` |
| `src/runsave.js` | `log` in `saveRun` / `_parseRun`; restored in `resumeSavedRun` (game.js) |
| `src/ui.js` | `shareDaily(text)` (share → clipboard → sheet), share sheet with back button and drag; buttons in the reward card and the calendar panel |
| `src/sync.js` | `play` in `_syncCleanDay` and `_syncMergeDay` |
| `src/i18n.js` | button, notices, attempt ordinals, "recovered", "days", sheet title — en + pt |
| `index.html` | `go-share-btn`, share sheet markup and styles (both themes), Open Graph tags |
| `documentation/` | this file; `PERSISTENCE.md` (daily record shape + merge), `RUN_SAVE.md` (`log`), `CLOUD_SYNC_SPEC.md` (daily record), `CLAUDE.md` (share is not network access; daily share section) |
| `sw.js` | version bump at merge time (current `main` + 1); `assets/og-image.png` in `FILES` if added |

## Testing

- Win on the 1st attempt, loss, win on the 3rd, a day already won (calendar), a recovered day, a preview test daily.
- Close the app mid-daily (after a hit, after a miss, with lives at 0 inside the 700 ms), reopen, finish, share: grid complete and correct, no letter lost or doubled.
- Expired run (edit `startedDay` to yesterday): gameover on boot, share shows that day's number.
- Phone with `navigator.share` (cancel and send); desktop without it (clipboard + notice); a browser without clipboard or `file://` (sheet, back button and drag close it).
- Both languages (switch after the gameover and share again) and both themes.
- Text pasted into WhatsApp: emojis aligned, link clickable, no spoiler in any line; link preview if the OG tags go in.
- Sync (option b): two devices on the same account playing the same day; the merged record keeps the `play` of the best run; a record without `play` merged with one that has it; old record shapes still load.

## Out of scope

- The ranking itself (Part C): this only stores the play log it will need.
- An image card (canvas) instead of text.
- Sharing non-daily runs (their decks are random, so a grid means nothing to the reader).
- Counting or tracking shares.
