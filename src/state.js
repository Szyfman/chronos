// state.js
var lang = 'en'; // move this from i18n.js if you already put it there

var gameMode = 'classic';
// Play mode of the running game: 'lives' | 'review' | 'free' — set only via
// setPlayMode(). livesMode is derived from it ("does this run have lives?")
// and is what most of the game reads.
var playMode = 'lives';
var livesMode = true;
// Choice on the main menu, copied into playMode by startGame(). Kept apart so
// a run that forces its own mode (the daily) never changes the menu choice.
var menuPlayMode = 'lives';
function setPlayMode(mode) {
  playMode = (mode === 'review' || mode === 'free') ? mode : 'lives';
  livesMode = playMode !== 'free';
}
var eraFilter = [];     // era filter of the running game ([] = all eras)
var eraSelection = [];  // eras toggled on the main menu; copied into eraFilter by startGame()
var empiresShownTutorial = false;

var deck = [];
var timeline = [];
var currentCard = null;

var score = 0;
var streak = 0;
// Score multiplier of the running game (game.js, MULTIPLIER): its step
// (0 = 1×, 1 = 2×, … 5 = 32×), hits since the last step up, and the highest
// step reached before the last miss (Recovery climbs back to it faster)
var multStep = 0;
var multProg = 0;
var multPeak = 0;
var lives = 3;
var hints = 3;
var skip = 1;
var gameActive = false;
var cardCluesUsed = 0;

var isDragging = false;
var currentDropZone = null;

var reviewMode = false;
var _pendingDraw = false;

// ── SAVED PROGRESS ────────────────────────────────────────────────────────
// Loaded from localStorage by loadSavedProgress() (bottom of this file), on
// boot and again after a cloud sync has merged new data into localStorage
// (sync.js → reloadSavedProgress in game.js). Every key: PERSISTENCE.md.

var gameHistory = [];
var discoveredCards = new Set();

// Player profile (see progression.js)
var playerName = '';
var playerXp = 0;
var playerCustom = {};

// Customization ids already announced as unlocked (checkCustomUnlocks in
// progression.js). null = never saved: the first check seeds it.
var customKnown = null;

function saveCustomKnown() {
  try { localStorage.setItem('chronos_custom_known', JSON.stringify(customKnown)); } catch(e) {}
}

function saveDiscovered() {
  try { localStorage.setItem('chronos_discovered', JSON.stringify([...discoveredCards])); } catch(e) {}
}

// Per-card placement results, keyed by the card's English name (same key as
// discoveredCards): { ok, miss, amiss, last } — ok/miss count towards mastery,
// amiss is every miss in any mode (so amiss ≥ miss); last is the 'YYYY-MM-DD'
// of the most recent attempt. Recorded by recordCardResult (game.js); feeds
// era mastery and the Review deck. Starts empty: past runs are not back-filled.
var cardStats = {};

function saveCardStats() {
  try { localStorage.setItem('chronos_card_stats', JSON.stringify(cardStats)); } catch(e) {}
}

// Personal bests per game mode (see recordModeResult in progression.js):
// { classic: { best, bestDate, mostPlaced, bestStreak, runs }, …, daily: {…} }.
// Kept apart from chronos_history, which only holds saved runs (max 30).
var modeRecords = {};

function saveModeRecords() {
  try { localStorage.setItem('chronos_mode_records', JSON.stringify(modeRecords)); } catch(e) {}
}

// Target cards of the last two Review decks, newest first: [[names], [names]].
// Lowers their weight next time so reviews don't repeat (game.js, REVIEW DECK).
var reviewHistory = [];

function saveReviewHistory() {
  try { localStorage.setItem('chronos_review_history', JSON.stringify(reviewHistory)); } catch(e) {}
}

// Runs finished with at least one card placed, in any mode (Veteran trophy).
// Counted from the version that introduced it: past runs aren't back-filled.
var runsPlayed = 0;

function saveRunsPlayed() {
  try { localStorage.setItem('chronos_runs_played', String(runsPlayed)); } catch(e) {}
}

// Longest streak ever reached in a mode that can unlock streak trophies —
// the progress bar of the Spark / Blaze / On Fire family. Seeded in game.js
// from the streak levels already earned.
var bestStreak = 0;

function saveBestStreak() {
  try { localStorage.setItem('chronos_best_streak', String(bestStreak)); } catch(e) {}
}

// Reads every saved value above from localStorage, with the same type checks
// as always (a missing or broken value falls back to its default)
function loadSavedProgress() {
  gameHistory = [];
  try { gameHistory = JSON.parse(localStorage.getItem('chronos_history') || '[]'); } catch(e) {}
  if (!Array.isArray(gameHistory)) gameHistory = [];

  discoveredCards = new Set();
  try {
    var _dc = JSON.parse(localStorage.getItem('chronos_discovered') || '[]');
    if (Array.isArray(_dc)) _dc.forEach(function(n){ discoveredCards.add(n); });
  } catch(e) {}

  playerName = ''; playerXp = 0; playerCustom = {};
  try {
    playerName = localStorage.getItem('chronos_player_name') || '';
    playerXp = parseInt(localStorage.getItem('chronos_xp'), 10) || 0;
    playerCustom = JSON.parse(localStorage.getItem('chronos_custom') || '{}') || {};
  } catch(e) {}

  customKnown = null;
  try {
    var _ck = JSON.parse(localStorage.getItem('chronos_custom_known') || 'null');
    if (Array.isArray(_ck)) customKnown = _ck;
  } catch(e) {}

  cardStats = {};
  try {
    var _cs = JSON.parse(localStorage.getItem('chronos_card_stats') || '{}');
    if (_cs && typeof _cs === 'object' && !Array.isArray(_cs)) cardStats = _cs;
    // Stats saved before amiss existed (v59 and older): every miss was a miss
    // in any mode, so amiss starts equal to miss
    Object.keys(cardStats).forEach(function(k) {
      var s = cardStats[k];
      if (s && typeof s === 'object' && !((s.amiss | 0) >= (s.miss | 0))) s.amiss = s.miss | 0;
    });
  } catch(e) {}

  modeRecords = {};
  try {
    var _mr = JSON.parse(localStorage.getItem('chronos_mode_records') || '{}');
    if (_mr && typeof _mr === 'object' && !Array.isArray(_mr)) modeRecords = _mr;
  } catch(e) {}

  reviewHistory = [];
  try {
    var _rh = JSON.parse(localStorage.getItem('chronos_review_history') || '[]');
    if (Array.isArray(_rh)) reviewHistory = _rh.filter(Array.isArray).slice(0, 2);
  } catch(e) {}

  runsPlayed = 0;
  try { runsPlayed = parseInt(localStorage.getItem('chronos_runs_played'), 10) || 0; } catch(e) {}

  bestStreak = 0;
  try { bestStreak = parseInt(localStorage.getItem('chronos_best_streak'), 10) || 0; } catch(e) {}
}
loadSavedProgress();
