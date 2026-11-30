# Daily Cards — Spec and Writing Standard

The "On this day in history" reward card shown when a player wins the Daily Challenge. Data lives in `src/dailycards.js` (`DAILY_CARDS`); selection logic in `game.js` (`_dailyCardsFor`, `_dailyCardFor`); the modal in `ui.js`.

Read this before writing or editing any daily card.

---

## 1. How the game uses them

- **Key**: `MM-DD` (always two digits). The same 366 keys serve every year. `02-29` is a valid key.
- **One or more cards per day.** Each key holds an array.
  - **One card**: shown every year.
  - **Several cards**: one per year, rotating by `year % cards.length`, in array order. Keep the array in chronological order.
  - **Warning**: adding a card to a day that already has cards changes which card past years show (the card is computed from the date, not stored). A player who reopens a past day in the calendar may see a different card. Acceptable, but say so when adding an alternate.
- **`pin: true`**: the card is always first on that day, whatever the year, and the day's other cards are shown after it, one tap away. **Use only for the event of an event trophy** (`special: 'card_on_date'` in `trophies.js`). Today: 03-15, 05-13, 07-14, 07-20, 10-12, 11-09 (1989), plus 11-15 (1889), which has no trophy yet (open question).
- **No entry = no error.** The modal shows the run's stats and a "coming soon" placeholder.
- **Themed decks** (`src/dailythemes.js`, rules in `documentation/CLAUDE.md` → "Themed dailies") are optional and separate: 3–9 deck cards that day's daily always deals. A theme is worth adding only when the deck has several cards that genuinely match the day's event. Every event-trophy date must have a theme.

## 2. Schema

```js
'12-06': [
  {
    year: 1912,                       // Number, negative = BCE
    pin: true,                        // optional, event trophies only
    title: '…',     title_pt: '…',
    era: 'Modern',                    // an ERA_COLORS key (i18n.js)
    region: '…',    region_pt: '…',   // place, shown in the meta line
    tag: '…',       tag_pt: '…',      // short label, shown in the meta line
    text: '…',      text_pt: '…',     // main paragraph
    facts: ['…','…','…'],
    facts_pt: ['…','…','…']
  }
]
```

Every text field has a `_pt` sibling. `region` is technically optional but every card should have one.

**Era**: follow the deck's convention for the period, not a fixed cut-off year. The deck puts Justinian, Belisarius and Heraclius (6th–7th c.) in `Medieval`, and the Western Empire up to 476 in `Classical`. Rough guide: Ancient (before ~600 BCE, including legendary early Rome) · Classical (~600 BCE–476) · Medieval (476–1453) · Renaissance (1453–~1600) · Early Modern (~1600–1788) · Modern (1789–1945) · Contemporary (1945–). `Jewish History` and `Biblical` override the period when the card is primarily about that history.

**Tag**: a free label, not a filter. It works as a subtitle. Reuse an existing tag when one fits, and keep the same pt translation it already has (run the inventory in §6 to list them). Invent a new one only when nothing fits.

## 3. Writing standard

The standard is the cards written from August 2026 onwards (for example 11-10 to 11-30 and 12-01 to 12-17). The aim is a card a curious adult reads in one go and remembers: one surprising angle, told precisely.

**Title**: a hook, not a label. It points to the card's angle, not just its event.
- Yes: "He Was Looking for Japan", "The Other Brutus", "Twelve Offended No One".
- No: "Columbus Reaches the Americas", "The Ides of March".
- Translate the meaning into pt, not word for word, and use Title Case in both languages, as the existing cards do.

**Text**: 60–100 words.
- Opens with the date: "On 6 December 1912 …" / "Em 6 de dezembro de 1912, …" (variants such as "On the morning of …" are fine). The 1st of a month is "1º" in pt.
- States what happened, then turns to the angle: the irony, the misconception, the consequence nobody expected.
- No hedging filler. Where a claim is disputed, say so once ("according to Livy", "is said to have").

**Facts**: exactly 3, each 40–85 words.
- Each fact brings something new. Never restate the text.
- Most open with a short punchy lead sentence that is the fact's point, then the detail: "He crossed without a compass. A French destroyer …".
- Good material: a quoted line with its source, a number that reframes the event, a link to another period, what happened next, a popular myth corrected.

**Language**
- Brazilian Portuguese, natural, not a calque of the English.
- BCE/CE in English; AEC/EC in Portuguese.
- The same numbers and names in en and pt. Use the pt form of a name where one is established (Júlio César, Cosroes, Heráclio), and keep the original otherwise.
- Typography: curly apostrophe `’` and curly quotes `“ ”` in both languages, so the single-quoted JS strings need no escaping. Use an em dash `—` with spaces.
- Numbers: write small numbers out in words; use digits for years, dates, money, measurements and large exact figures. Thousands separator is `,` in en and `.` in pt.

## 4. Consistency rules

1. **No contradictions.** If a fact, figure or date appears anywhere else (deck `cards.js`, trophy trivia in `trophies.js`, another daily card), it must agree. Grep before writing. If the other copy is wrong, fix it and report the fix.
2. **No repetition of trophy trivia.** Trophy trivia is a reward of its own. A daily card on the same event must find a different angle. Example: the Ides of March trophy uses Spurinna and the Et tu, Brute? trophy uses "kai sy, teknon", so the 03-15 card uses Decimus Brutus.
3. **Topical overlap with the deck is fine.** Daily cards are read on their own, in a different context. Don't bend a card's angle to avoid a deck card (still no contradictions).
4. **No repetition between daily cards.** Two cards on related events (for example Belisarius on 12-09 and 12-15) must tell different stories.
5. **Accuracy over colour.** A memorable story that is likely apocryphal is told as such ("is said to", "the story that … has never been proved").

## 5. Workflow for new cards

1. The developer supplies the date, the year and the event (sometimes an angle).
2. Check whether the day already has cards (rotation, §1), whether a trophy sits on that date (`pin`) and whether a theme exists.
3. Grep `cards.js`, `trophies.js` and `dailycards.js` for the people and events involved.
4. Write en and pt together. Insert the day in `MM-DD` order, with alternates in chronological order.
5. Run the inventory and checks (§6).
6. Bump the service worker cache (`const CACHE` in `sw.js`) when the change ships.
7. Report the new or changed cards and any deck/trophy fix made along the way.

## 6. Inventory and checks

From the repo root:

```bash
node -e "
const fs=require('fs');const D=new Function(fs.readFileSync('src/dailycards.js','utf8')+';return DAILY_CARDS')();
const w=s=>s.split(/\s+/).length;let n=0;const tags={};
for(const k of Object.keys(D).sort())for(const c of D[k]){n++;tags[c.tag]=c.tag_pt;
 const bad=[];
 ['title_pt','text_pt','region','tag'].forEach(f=>{if(!c[f])bad.push('missing '+f)});
 if(!c.facts||c.facts.length!==3||!c.facts_pt||c.facts_pt.length!==3)bad.push('facts count');
 if(w(c.text)<55||w(c.text)>105)bad.push('text '+w(c.text)+'w');
 (c.facts||[]).forEach((f,i)=>{if(w(f)<35||w(f)>90)bad.push('fact'+i+' '+w(f)+'w')});
 console.log(k,c.year,c.pin?'PIN':'',c.title,bad.length?'  <-- '+bad.join(', '):'');}
console.log(Object.keys(D).length+' days, '+n+' cards');console.log(tags);"
```

The script lists every card, flags problems against this standard and prints the tag → pt map. Coverage is not tracked in this document: run the script.

## 7. Open items

- **11-15 (1889, Proclamation of the Republic)** is `pin: true` with no trophy and no theme. Either a trophy (and theme) is planned, or the pin should go.
- **09-06 (2026)** is a personal card (the developer's wedding). It is intentional: keep it.
