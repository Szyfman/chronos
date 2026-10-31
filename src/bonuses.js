// ── bonuses.js ───────────────────────────────────────────────────────────
// Gameplay bonuses of customization items, sets, outfits and origin
// synergies (documentation/CUSTOM_BONUSES.md). Data + aggregation only:
// game.js applies them during a run, ui.js draws the Player Card.
// Depends on: progression.js (CUSTOMIZATIONS, PLAYER_TITLES, MASTERY_ERAS,
//             RECORD_MODES, selectedCustom, isCustomUnlocked, levelTitleItem,
//             customPreview), trophies.js (TROPHY_DEFS), cards.js (CARDS,
//             INTERVALS); read at call time: game.js (earnedTrophies),
//             ui.js (_runThemeMode, _hitFxOn), i18n.js (lang)
// ─────────────────────────────────────────────────────────────────────────

/* A bonus is a list of effects, each { k: kind, … }:
     lives / hints / skips { n }   resources at the start of the run
     pts { pct, when }             +pct% on the base points of matching cards
     free_clue { when }            matching cards arrive with their 1st clue shown
     clue_on_miss                  a miss reveals the card's next clue for free
     hint_every { n }              a hint every n hits in a row (instead of 20)
     skip_every { n }              +1 skip every n hits of the run
     skip_on_miss                  +1 skip on every miss
     streak_lost_skip { min }      losing a streak of min+ gives +1 skip
     every { when, n, give, once } +1 give ('hint' | 'skip' | 'life') every n
                                   matching hits (once: only the first time)
     flat { n }                    +n points per hit, outside the multiplier
     spark { n, min }              +n base points per hit with a streak of min+
     mult_step { n }               the multiplier climbs every n hits (5)
     ceiling { x }                 the multiplier may climb past 32×, up to x×
     mult_floor { after, x }       after `after` hits, the multiplier never drops below x×
     tight { x, gap }              a card placed between neighbours ≤ gap years apart ×x
     thirteen                      the run's 13th hit ×13
     card_x { card, x }            that card ×x
     deal { card }                 that card is dealt early
     wish / life_shield / streak_shield / phoenix   protections (once per run)
     miss_shield { when, id }      the first miss on a matching card costs no life
     xp { pct }                    +pct% XP
   Any effect may carry `mode`: it then applies only in runs of that mode.
   `when` matches a card: { any } | { era } | { tag } | { cat } | { interval }
   | { cult: [...] } | { bc } | { fresh } (not in the Compendium yet)
   | { mastered } | { missed } (missed before) | { nohint } | { solo } (single
   era selected); several keys must all match. */

// Caps on the whole loadout (documentation/CUSTOM_BONUSES.md, Caps)
const BONUS_CAPS = { lives: 1, hints: 3, skips: 3, lifeGain: 1, general: 20, perCard: 60, protections: 2, ceiling: 80 };

const ITEM_BONUSES = {
  // Emblems — speciality
  emblem_scroll:      [{ k: 'pts', pct: 10, when: { interval: true } }],
  emblem_owl:         [{ k: 'pts', pct: 20, when: { fresh: true } }],
  emblem_dragon:      [{ k: 'pts', pct: 15, when: { tag: 'eastern' } }],
  emblem_key:         [{ k: 'pts', pct: 5,  when: { any: true } }],
  emblem_clock:       [{ k: 'pts', pct: 8,  when: { any: true } }],
  emblem_crown:       [{ k: 'pts', pct: 10, when: { any: true } }, { k: 'hints', n: 1 }],   // the Cactus (level 100)
  emblem_wheat:       [{ k: 'pts', pct: 25, when: { era: 'Ancient' } }],
  emblem_amphora:     [{ k: 'pts', pct: 25, when: { era: 'Classical' } }],
  emblem_shield:      [{ k: 'pts', pct: 25, when: { era: 'Medieval' } }],
  emblem_palette:     [{ k: 'pts', pct: 25, when: { era: 'Renaissance' } }],
  emblem_compass:     [{ k: 'pts', pct: 25, when: { era: 'Early Modern' } }],
  emblem_gear:        [{ k: 'pts', pct: 25, when: { era: 'Modern' } }],
  emblem_satellite:   [{ k: 'pts', pct: 25, when: { era: 'Contemporary' } }],
  emblem_column:      [{ k: 'pts', pct: 20, when: { tag: 'roman' } }],
  emblem_rocket:      [{ k: 'pts', pct: 10, when: { cat: 'Events' } }],
  emblem_royal_crown: [{ k: 'pts', pct: 15, when: { cat: 'People' } }],
  emblem_cheers:      [{ k: 'skips', n: 1 }],
  emblem_dagger:      [{ k: 'pts', pct: 20, when: { tag: 'war' } }],
  emblem_black_cat:   [{ k: 'thirteen' }],
  emblem_golden_rose: [{ k: 'pts', pct: 20, when: { tag: 'brazil' } }],
  emblem_cockade:     [{ k: 'pts', pct: 20, when: { cult: ['french'] } }],
  emblem_footprint:   [{ k: 'pts', pct: 20, when: { tag: 'usa' } }],
  emblem_caravel:     [{ k: 'pts', pct: 20, when: { cult: ['spanish', 'portuguese'] } }],
  emblem_wall_piece:  [{ k: 'pts', pct: 20, when: { cult: ['german', 'russian'] } }],
  // Frames — defence and resources
  frame_bronze:       [{ k: 'skips', n: 1 }],
  frame_silver:       [{ k: 'hints', n: 1 }],
  frame_imperial:     [{ k: 'hints', n: 1 }, { k: 'skips', n: 1 }],
  frame_iron:         [{ k: 'hints', n: 2 }],   // Meteorite Dagger
  frame_strata:       [{ k: 'pts', pct: 30, when: { solo: true } }],
  frame_ember:        [{ k: 'streak_shield' }],
  frame_illumination: [{ k: 'free_clue', when: { any: true } }],
  frame_maya:         [{ k: 'lives', n: 1 }],
  frame_zodiac:       [{ k: 'hint_every', n: 12 }],
  frame_rosetta:      [{ k: 'pts', pct: 10, when: { any: true } }],
  frame_ouroboros:    [{ k: 'mult_floor', after: 25, x: 4 }],
  // Titles — knowledge (level titles give nothing on their own)
  title_pharaoh:         [{ k: 'free_clue', when: { era: 'Ancient' } }],
  title_praetorian:      [{ k: 'free_clue', when: { tag: 'roman' } }],
  title_basileus:        [{ k: 'free_clue', when: { era: 'Medieval' } }],
  title_polymath:        [{ k: 'free_clue', when: { era: 'Renaissance' } }],
  title_reformer:        [{ k: 'free_clue', when: { tag: 'abrahamic' } }],
  title_cosmonaut:       [{ k: 'free_clue', when: { era: 'Contemporary' } }],
  title_strategist:      [{ k: 'free_clue', when: { tag: 'war' } }],
  title_park_ranger:     [{ k: 'free_clue', when: { tag: 'usa' } }],
  title_brazilianist:    [{ k: 'free_clue', when: { tag: 'brazil' } }],
  title_olympian:        [{ k: 'skip_every', n: 20 }],
  title_sans_culotte:    [{ k: 'skip_on_miss' }],
  title_time_traveller:  [{ k: 'skips', n: 2 }],
  title_outlaw:          [{ k: 'skips', n: 3 }, { k: 'hints', n: -1 }],
  title_double_agent:    [{ k: 'clue_on_miss' }],
  title_civis_romanus:   [{ k: 'hints', n: 1 }, { k: 'pts', pct: 10, when: { tag: 'roman' } }],
  title_number_cruncher: [{ k: 'hint_every', n: 15 }],
  // Hit effects — momentum
  effect_sparks:         [{ k: 'spark', n: 1, min: 5 }],
  effect_flames:         [{ k: 'mult_step', n: 4 }],
  effect_coins:          [{ k: 'flat', n: 5 }],
  effect_gold_leaf:      [{ k: 'pts', pct: 25, when: { mastered: true } }],
  effect_ink:            [{ k: 'pts', pct: 15, when: { nohint: true } }],
  effect_seal:           [{ k: 'tight', x: 2, gap: 50 }],
  effect_shooting_stars: [{ k: 'wish' }],
  effect_phoenix:        [{ k: 'phoenix' }],
  effect_rewind:         [{ k: 'pts', pct: 20, when: { bc: true } }],
  // Themes — XP, except in a run that forces its own theme (bonusCompute)
  theme_candlelight:     [{ k: 'xp', pct: 10 }],
  theme_night_sky:       [{ k: 'xp', pct: 10 }],
  theme_jerusalem_stone: [{ k: 'xp', pct: 10 }],
  theme_greek_vase:      [{ k: 'xp', pct: 10 }],
  theme_lacquer:         [{ k: 'xp', pct: 10 }]
};

/* Sets: `pieces` lists the accepted item ids per category; `tiers` unlock by
   the number of categories matched (every tier reached applies). `lore` is a
   draft line, pending agreement like any trivia. A `secret` set shows as ❓
   until the player owns a piece of it in every category, or wears it
   (setRevealed) — nothing is stored, so it is derived the same on every device. */
const CUSTOM_SETS = [
  // Level ladder
  { id: 'set_scribes', icon: '✍️', name: 'School of Scribes', name_pt: 'Escola de Escribas',
    pieces: { emblem: ['emblem_scroll'], title: ['title_scribe'], frame: ['frame_bronze'] },
    tiers: [{ n: 3, fx: [{ k: 'hints', n: 1 }, { k: 'pts', pct: 5, when: { any: true } }] }],
    lore: 'In ancient Egypt, scribes trained for years in temple schools copying model texts — one of the few paths to power open to a commoner\'s son.',
    lore_pt: 'No Egito antigo, os escribas estudavam anos em escolas de templo copiando textos-modelo — um dos poucos caminhos para o poder abertos ao filho de um plebeu.' },
  { id: 'set_chroniclers', icon: '📖', name: 'Chroniclers', name_pt: 'Cronistas',
    pieces: { emblem: ['emblem_owl'], title: ['title_chronicler'], frame: ['frame_silver'] },
    tiers: [{ n: 3, fx: [{ k: 'skips', n: 1 }, { k: 'pts', pct: 30, when: { fresh: true } }] }],
    lore: 'The Anglo-Saxon Chronicle, begun under Alfred the Great in the 890s, was kept year by year by monks for more than two centuries.',
    lore_pt: 'A Crônica Anglo-Saxã, iniciada sob Alfredo, o Grande, na década de 890, foi mantida ano a ano por monges durante mais de dois séculos.' },
  { id: 'set_historians', icon: '🐉', name: 'Historians', name_pt: 'Historiadores',
    pieces: { emblem: ['emblem_dragon'], title: ['title_historian'], frame: ['frame_imperial'] },
    tiers: [{ n: 3, fx: [{ k: 'hints', n: 1 }, { k: 'pts', pct: 10, when: { interval: true } }] }],
    lore: 'Herodotus opened his Histories saying he wrote so that the great deeds of Greeks and barbarians would not be forgotten.',
    lore_pt: 'Heródoto abriu suas Histórias dizendo que escrevia para que os grandes feitos de gregos e bárbaros não fossem esquecidos.' },
  { id: 'set_alexandria', icon: '📚', name: 'Library of Alexandria', name_pt: 'Biblioteca de Alexandria',
    pieces: { emblem: ['emblem_key'], title: ['title_guardian'], theme: ['theme_candlelight'], effect: ['effect_ink'], frame: ['frame_illumination'] },
    tiers: [{ n: 3, fx: [{ k: 'hints', n: 1 }, { k: 'skips', n: 1 }] }, { n: 5, fx: [{ k: 'pts', pct: 50, when: { fresh: true } }] }],
    lore: 'Ancient writers tell that books found on ships docking at Alexandria were copied for the Library — the owners got the copies, the Library kept the originals.',
    lore_pt: 'Autores antigos contam que os livros encontrados nos navios que aportavam em Alexandria eram copiados para a Biblioteca — os donos recebiam as cópias, e a Biblioteca ficava com os originais.' },
  { id: 'set_time_lords', icon: '⌛', name: 'Time Lords', name_pt: 'Senhores do Tempo',
    pieces: { emblem: ['emblem_clock'], title: ['title_time_lord'], theme: ['theme_night_sky'] },
    tiers: [{ n: 3, fx: [{ k: 'life_shield' }] }],
    lore: 'The first mechanical clocks appeared in European towers around 1300; before them, monasteries kept the hours with water clocks, candles and the stars.',
    lore_pt: 'Os primeiros relógios mecânicos surgiram em torres europeias por volta de 1300; antes deles, os mosteiros marcavam as horas com relógios de água, velas e as estrelas.' },
  // Themed
  { id: 'set_spqr', icon: '🏛️', name: 'SPQR', name_pt: 'SPQR',
    pieces: { emblem: ['emblem_column', 'emblem_amphora'], title: ['title_civis_romanus', 'title_praetorian'], frame: ['frame_imperial'], theme: ['theme_greek_vase'] },
    tiers: [{ n: 3, fx: [{ k: 'pts', pct: 15, when: { tag: 'roman' } }] }, { n: 4, fx: [{ k: 'every', when: { tag: 'roman' }, n: 5, give: 'hint' }] }],
    lore: 'SPQR — Senatus Populusque Romanus, "the Senate and People of Rome" — was carved on monuments and carried on the legions\' standards; Rome\'s manhole covers still bear it.',
    lore_pt: 'SPQR — Senatus Populusque Romanus, "o Senado e o Povo de Roma" — era gravado em monumentos e levado nos estandartes das legiões; as tampas de bueiro de Roma ainda o exibem.' },
  { id: 'set_pharaohs', secret: true, icon: '🏺', name: 'Pharaohs', name_pt: 'Faraós',
    pieces: { emblem: ['emblem_wheat'], title: ['title_pharaoh'], frame: ['frame_iron'], effect: ['effect_gold_leaf'], theme: ['theme_candlelight'] },
    tiers: [{ n: 3, fx: [{ k: 'pts', pct: 20, when: { era: 'Ancient' } }] }, { n: 5, fx: [{ k: 'miss_shield', id: 'egypt', when: { cult: ['egyptian'] } }] }],
    lore: 'Tutankhamun was buried with a dagger whose blade was forged from meteoritic iron, at a time when smelting iron was still rare in Egypt.',
    lore_pt: 'Tutancâmon foi sepultado com um punhal cuja lâmina foi forjada com ferro de meteorito, numa época em que fundir ferro ainda era raro no Egito.' },
  { id: 'set_athens', icon: '🦉', name: 'School of Athens', name_pt: 'Escola de Atenas',
    pieces: { emblem: ['emblem_owl'], title: ['title_olympian'], theme: ['theme_greek_vase'], effect: ['effect_ink'] },
    tiers: [{ n: 3, fx: [{ k: 'pts', pct: 20, when: { era: 'Classical' } }] }, { n: 4, fx: [{ k: 'pts', pct: 50, when: { missed: true } }] }],
    lore: 'In Raphael\'s School of Athens, Plato points up to the world of ideas while Aristotle holds his hand level, towards the world we see.',
    lore_pt: 'Na Escola de Atenas de Rafael, Platão aponta para cima, para o mundo das ideias, enquanto Aristóteles estende a mão na horizontal, para o mundo que vemos.' },
  { id: 'set_silk_road', secret: true, icon: '🐫', name: 'Silk Road', name_pt: 'Rota da Seda',
    pieces: { emblem: ['emblem_dragon'], theme: ['theme_lacquer'], effect: ['effect_coins'], title: ['title_number_cruncher'] },
    tiers: [{ n: 3, fx: [{ k: 'pts', pct: 20, when: { tag: 'eastern' } }] }, { n: 4, fx: [{ k: 'every', when: { tag: 'eastern' }, n: 10, give: 'skip' }] }],
    lore: 'The name "Silk Road" is modern: the German geographer Ferdinand von Richthofen coined it in 1877.',
    lore_pt: 'O nome "Rota da Seda" é moderno: foi o geógrafo alemão Ferdinand von Richthofen quem o cunhou, em 1877.' },
  { id: 'set_holy_land', icon: '✡️', name: 'Holy Land', name_pt: 'Terra Santa',
    pieces: { emblem: ['emblem_key', 'emblem_scroll'], title: ['title_reformer'], theme: ['theme_jerusalem_stone'], frame: ['frame_illumination'] },
    tiers: [{ n: 3, fx: [{ k: 'pts', pct: 20, when: { tag: 'abrahamic' } }] }, { n: 4, fx: [{ k: 'miss_shield', id: 'abrahamic', when: { tag: 'abrahamic' } }] }],
    lore: 'Many medieval world maps put Jerusalem at the centre of the world, like the Hereford Mappa Mundi, drawn around 1300.',
    lore_pt: 'Muitos mapas-múndi medievais punham Jerusalém no centro do mundo, como o Mappa Mundi de Hereford, desenhado por volta de 1300.' },
  { id: 'set_christendom', icon: '🛡️', name: 'Christendom', name_pt: 'Cristandade',
    pieces: { emblem: ['emblem_shield'], title: ['title_basileus'], effect: ['effect_seal'], theme: ['theme_candlelight'] },
    tiers: [{ n: 3, fx: [{ k: 'pts', pct: 20, when: { era: 'Medieval' } }] }, { n: 4, fx: [{ k: 'every', when: { era: 'Medieval' }, n: 10, give: 'hint' }] }],
    lore: 'The Byzantine emperors called themselves Basileus, Greek for "king" — and in 1204 the Fourth Crusade sacked their Christian capital, Constantinople.',
    lore_pt: 'Os imperadores bizantinos se chamavam Basileus, "rei" em grego — e em 1204 a Quarta Cruzada saqueou sua capital cristã, Constantinopla.' },
  { id: 'set_renaissance', icon: '🎨', name: 'Renaissance', name_pt: 'Renascença',
    pieces: { emblem: ['emblem_palette'], title: ['title_polymath'], frame: ['frame_illumination'], effect: ['effect_gold_leaf'] },
    tiers: [{ n: 3, fx: [{ k: 'pts', pct: 20, when: { era: 'Renaissance' } }] }, { n: 4, fx: [{ k: 'every', when: { era: 'Renaissance', nohint: true }, n: 5, give: 'hint' }] }],
    lore: 'Illuminators laid gold leaf so thin that a breath could lift it, then burnished it to a mirror shine with a polished stone or an animal\'s tooth.',
    lore_pt: 'Os iluminadores aplicavam folhas de ouro tão finas que um sopro as levantava, e depois as poliam até brilharem como espelho com uma pedra polida ou um dente de animal.' },
  { id: 'set_navigators', icon: '🧭', name: 'Navigators', name_pt: 'Navegadores',
    pieces: { emblem: ['emblem_compass', 'emblem_caravel'], title: ['title_brazilianist'], frame: ['frame_zodiac'], theme: ['theme_night_sky'] },
    tiers: [{ n: 3, fx: [{ k: 'pts', pct: 20, when: { era: 'Early Modern' } }] }, { n: 4, fx: [{ k: 'skip_every', n: 15 }] }],
    lore: 'Sailors of the Age of Discovery found their latitude with the astrolabe and the quadrant, measuring how high the Sun or the Pole Star stood above the horizon.',
    lore_pt: 'Os navegadores das Grandes Navegações achavam a latitude com o astrolábio e o quadrante, medindo a altura do Sol ou da Estrela Polar acima do horizonte.' },
  { id: 'set_art_of_war', icon: '⚔️', name: 'Art of War', name_pt: 'Arte da Guerra',
    pieces: { emblem: ['emblem_dagger', 'emblem_shield'], title: ['title_strategist'], frame: ['frame_iron'], effect: ['effect_sparks'] },
    tiers: [{ n: 3, fx: [{ k: 'pts', pct: 20, when: { tag: 'war' } }] }, { n: 4, fx: [{ k: 'every', when: { tag: 'war' }, n: 7, give: 'life', once: true }] }],
    lore: 'Sun Tzu wrote that the supreme art of war is to subdue the enemy without fighting.',
    lore_pt: 'Sun Tzu escreveu que a suprema arte da guerra é submeter o inimigo sem lutar.' },
  { id: 'set_liberty', icon: '🎗️', name: 'Liberty', name_pt: 'Liberdade',
    pieces: { emblem: ['emblem_cockade'], title: ['title_sans_culotte'], effect: ['effect_sparks'], frame: ['frame_bronze'] },
    tiers: [{ n: 3, fx: [{ k: 'pts', pct: 15, when: { cult: ['french'] } }, { k: 'pts', pct: 10, when: { era: 'Modern' } }] }, { n: 4, fx: [{ k: 'streak_lost_skip', min: 10 }] }],
    lore: 'The tricolour cockade, worn from July 1789, became the badge of the French Revolution.',
    lore_pt: 'A cocarda tricolor, usada a partir de julho de 1789, tornou-se o símbolo da Revolução Francesa.' },
  { id: 'set_cold_war', secret: true, icon: '🧱', name: 'Cold War', name_pt: 'Guerra Fria',
    pieces: { emblem: ['emblem_wall_piece'], title: ['title_double_agent'], theme: ['theme_night_sky'], effect: ['effect_seal'] },
    tiers: [{ n: 3, fx: [{ k: 'pts', pct: 20, when: { era: 'Contemporary' } }] }, { n: 4, fx: [{ k: 'miss_shield', id: 'contemporary', when: { era: 'Contemporary' } }] }],
    lore: 'The Berlin Wall stood for 28 years, from August 1961 to November 1989.',
    lore_pt: 'O Muro de Berlim ficou de pé por 28 anos, de agosto de 1961 a novembro de 1989.' },
  { id: 'set_science', icon: '🔬', name: 'Scientific Revolution', name_pt: 'Revolução Científica',
    pieces: { emblem: ['emblem_gear'], title: ['title_number_cruncher'], frame: ['frame_rosetta'], effect: ['effect_seal'] },
    tiers: [{ n: 3, fx: [{ k: 'pts', pct: 20, when: { era: 'Modern' } }] }, { n: 4, fx: [{ k: 'tight', x: 3, gap: 50 }] }],
    lore: 'Newton wrote that if he had seen further, it was by standing on the shoulders of giants — an image that goes back to the 12th century.',
    lore_pt: 'Newton escreveu que, se enxergou mais longe, foi por estar sobre os ombros de gigantes — uma imagem que remonta ao século XII.' },
  { id: 'set_dynasties', icon: '👑', name: 'Dynasties', name_pt: 'Dinastias',
    pieces: { emblem: ['emblem_royal_crown'], title: ['title_basileus'], frame: ['frame_imperial'], effect: ['effect_gold_leaf'] },
    tiers: [{ n: 3, fx: [{ k: 'pts', pct: 10, when: { cat: 'People' } }] }, { n: 4, fx: [{ k: 'every', when: { cat: 'People' }, n: 10, give: 'hint' }] }],
    lore: 'Japan\'s imperial house is the oldest continuous hereditary monarchy; tradition dates its founding to 660 BCE.',
    lore_pt: 'A casa imperial do Japão é a monarquia hereditária contínua mais antiga; a tradição data sua fundação de 660 a.C.' },
  { id: 'set_terra_brasilis', icon: '🌹', name: 'Terra Brasilis', name_pt: 'Terra Brasilis',
    pieces: { emblem: ['emblem_golden_rose', 'emblem_caravel'], title: ['title_brazilianist'], effect: ['effect_gold_leaf'] },
    tiers: [{ n: 3, fx: [{ k: 'pts', pct: 30, when: { tag: 'brazil' } }, { k: 'hints', n: 1, mode: 'brazil' }] }],
    lore: 'Gold found in Minas Gerais in the 1690s set off Brazil\'s gold rush and moved the colony\'s capital from Salvador to Rio de Janeiro in 1763.',
    lore_pt: 'O ouro achado em Minas Gerais na década de 1690 deu início à corrida do ouro no Brasil e levou a capital da colônia de Salvador para o Rio de Janeiro em 1763.' },
  { id: 'set_new_world', icon: '🦅', name: 'New World', name_pt: 'Novo Mundo',
    pieces: { emblem: ['emblem_footprint', 'emblem_rocket'], title: ['title_park_ranger'], effect: ['effect_sparks'] },
    tiers: [{ n: 3, fx: [{ k: 'pts', pct: 30, when: { tag: 'usa' } }, { k: 'hints', n: 1, mode: 'usa' }] }],
    lore: 'Yellowstone, created in 1872, was the world\'s first national park.',
    lore_pt: 'Yellowstone, criado em 1872, foi o primeiro parque nacional do mundo.' },
  { id: 'set_outlaws', secret: true, icon: '🏴‍☠️', name: 'Outlaws', name_pt: 'Fora da Lei',
    pieces: { title: ['title_outlaw'], emblem: ['emblem_black_cat'], effect: ['effect_coins'] },
    tiers: [{ n: 3, fx: [{ k: 'skip_every', n: 10 }] }],
    lore: 'Blackbeard was said to tuck slow-burning fuses under his hat, so that he went into battle wreathed in smoke.',
    lore_pt: 'Dizia-se que o Barba Negra prendia pavios de queima lenta sob o chapéu, para entrar em combate envolto em fumaça.' },
  { id: 'set_astronomers', secret: true, icon: '🌌', name: 'Astronomers', name_pt: 'Astrônomos',
    pieces: { emblem: ['emblem_owl', 'emblem_clock'], frame: ['frame_zodiac'], theme: ['theme_night_sky'], effect: ['effect_shooting_stars'] },
    tiers: [{ n: 3, fx: [{ k: 'hints', n: 1 }] }, { n: 4, fx: [{ k: 'pts', pct: 10, when: { any: true } }] }],
    lore: 'The twelve signs of the zodiac come from Babylonian astronomy, which split the Sun\'s yearly path across the sky into 12 parts of 30 degrees.',
    lore_pt: 'Os doze signos do zodíaco vêm da astronomia babilônica, que dividiu o caminho anual do Sol pelo céu em 12 partes de 30 graus.' },
  // Legendary
  { id: 'set_eternal_flame', icon: '🔥', name: 'Eternal Flame', name_pt: 'Chama Eterna',
    pieces: { emblem: ['emblem_dragon'], title: ['title_time_lord'], frame: ['frame_ember'], effect: ['effect_flames'], theme: ['theme_candlelight'] },
    tiers: [{ n: 2, fx: [{ k: 'ceiling', x: 40 }] }, { n: 3, fx: [{ k: 'ceiling', x: 48 }] }, { n: 4, fx: [{ k: 'ceiling', x: 64 }] }, { n: 5, fx: [{ k: 'ceiling', x: 80 }] }],
    lore: 'In Rome, the Vestal Virgins kept the sacred fire of Vesta burning for over a thousand years, until it was put out in 394 CE.',
    lore_pt: 'Em Roma, as Virgens Vestais mantiveram o fogo sagrado de Vesta aceso por mais de mil anos, até ele ser apagado em 394 d.C.' },
  { id: 'set_lord_of_ages', secret: true, icon: '♾️', name: 'Lord of Ages', name_pt: 'Senhor das Eras',
    pieces: { emblem: ['emblem_crown', 'emblem_key'], title: ['title_time_traveller'], frame: ['frame_ouroboros'], effect: ['effect_shooting_stars'], theme: ['theme_night_sky'] },
    tiers: [{ n: 3, fx: [{ k: 'hints', n: 1 }, { k: 'skips', n: 1 }] }, { n: 5, fx: [{ k: 'pts', pct: 15, when: { any: true } }, { k: 'life_shield' }] }],
    lore: 'The ouroboros, a serpent biting its own tail, already appears in a funerary text found in Tutankhamun\'s tomb, in the 14th century BCE.',
    lore_pt: 'O ouroboros, a serpente que morde a própria cauda, já aparece num texto funerário encontrado no túmulo de Tutancâmon, no século XIV a.C.' }
];

/* Outfits: the secret `outfit` trophies (trophies.js). Once the trophy is
   earned, wearing its outfit deals its card early and scores it ×x. */
const OUTFIT_REWARDS = {
  perfect_disguise:    [{ k: 'deal', card: 'Cold War' }, { k: 'card_x', card: 'Cold War', x: 5 }, { k: 'pts', pct: 15, when: { any: true } }],
  et_tu_brute:         [{ k: 'deal', card: 'Julius Caesar' }, { k: 'card_x', card: 'Julius Caesar', x: 10 }],
  salon_revolutionary: [{ k: 'deal', card: 'French Revolution' }, { k: 'card_x', card: 'French Revolution', x: 5 }, { k: 'flat', n: 5 }],
  roma_burning:        [{ k: 'deal', card: 'Nero' }, { k: 'card_x', card: 'Nero', x: 5 }],
  houston:             [{ k: 'deal', card: 'Moon Landing' }, { k: 'card_x', card: 'Moon Landing', x: 5 }, { k: 'pts', pct: 10, when: { era: 'Contemporary' } }],
  back_to_the_future:  [{ k: 'deal', card: 'Albert Einstein' }, { k: 'card_x', card: 'Albert Einstein', x: 5 }, { k: 'every', when: { any: true }, n: 88, give: 'life', once: true }]
};

/* Origin synergies: rewards for where the worn items come from.
   test(items) gets the worn item objects by category. */
const ORIGIN_SYNERGIES = [
  { id: 'syn_calendar', icon: '📅', name: 'Calendar', name_pt: 'Calendário',
    desc: '3+ items won by Events (date) trophies', desc_pt: '3+ itens de troféus de Eventos (datas)',
    test: function(items) { return _synCount(items, 'events') >= 3; }, fx: [{ k: 'skips', n: 1 }] },
  { id: 'syn_collector', icon: '🏅', name: 'Collector', name_pt: 'Colecionador',
    desc: '3+ items won by Collection trophies', desc_pt: '3+ itens de troféus de Coleções',
    test: function(items) { return _synCount(items, 'collections') >= 3; }, fx: [{ k: 'hints', n: 1 }] },
  { id: 'syn_graduate', icon: '🎓', name: 'Graduate', name_pt: 'Formado',
    desc: 'Title, emblem, frame and theme all won by levels', desc_pt: 'Título, emblema, moldura e tema ganhos por nível',
    test: function(items) { return ['title', 'emblem', 'frame', 'theme'].every(function(c) { return _wonByLevel(items[c]); }); },
    fx: [{ k: 'xp', pct: 5 }] }
];

function _synCount(items, section) {
  return Object.keys(items).filter(function(c) {
    var u = items[c] && items[c].unlock;
    var def = u && u.trophy && TROPHY_DEFS.find(function(d) { return d.id === u.trophy; });
    return !!def && def.section === section;
  }).length;
}
function _wonByLevel(item) {
  var u = item && item.unlock;
  if (!u) return false;
  if (u.level) return true;
  var tt = u.title && PLAYER_TITLES.find(function(x) { return x.id === u.title; });
  return !!tt && tt.minLevel > 1;
}

// ── LOADOUT ───────────────────────────────────────────────────────────────
/* The items whose bonuses count: what the player wears, or the preview
   choices in preview mode (so everything can be tested). The title resolves
   to the level's title while it follows the level; a run that forces a theme
   (Cultures, secret modes) wears that theme; an effect counts even with hit
   effects switched off. `fx` records whether hit effects are on — only the
   outfit trophies care (their 'none' effect means effects off). */
function bonusLoadout() {
  var lo = {};
  CUSTOM_CATEGORIES.forEach(function(cat) {
    var item = selectedCustom(cat.id);
    if (cat.id === 'title' && item.auto) item = levelTitleItem();
    if (cat.id === 'effect' && item.hidden) {
      item = CUSTOMIZATIONS.find(function(c) { return c.cat === 'effect' && !c.hidden && isCustomSelectable(c); }) || item;
    }
    lo[cat.id] = (cat.id === 'effect' && item.hidden) ? 'none' : item.id;
  });
  if (typeof _runThemeMode !== 'undefined' && _runThemeMode) {
    var th = CUSTOMIZATIONS.find(function(c) { return c.cat === 'theme' && c.mode === _runThemeMode; });
    if (th) { lo.theme = th.id; lo.forcedTheme = true; }
  }
  lo.fx = typeof _hitFxOn === 'undefined' || !!_hitFxOn;
  return lo;
}

// A loadout read back from a saved run: every id must still exist in its category
function bonusLoadoutValid(lo) {
  if (!lo || typeof lo !== 'object') return false;
  return CUSTOM_CATEGORIES.every(function(cat) {
    var id = lo[cat.id];
    if (cat.id === 'effect' && id === 'none') return true;
    return typeof id === 'string' && CUSTOMIZATIONS.some(function(c) { return c.id === id && c.cat === cat.id; });
  });
}

function _bnItem(id) { return CUSTOMIZATIONS.find(function(c) { return c.id === id; }) || null; }

// Number of categories of a set the loadout matches
function setPieceCount(set, lo) {
  return Object.keys(set.pieces).filter(function(cat) { return set.pieces[cat].indexOf(lo[cat]) >= 0; }).length;
}
function setSize(set) { return Object.keys(set.pieces).length; }

/* The item to wear for each category of a set — the one worn if it is a
   piece, else the first piece the player can use — or null while a category
   has no piece unlocked (preview: every item can be used) */
function setEquipIds(set, lo) {
  var ids = {};
  var ok = Object.keys(set.pieces).every(function(cat) {
    var opts = set.pieces[cat].filter(function(id) { var it = _bnItem(id); return it && isCustomSelectable(it); });
    if (!opts.length) return false;
    ids[cat] = opts.indexOf(lo[cat]) >= 0 ? lo[cat] : opts[0];
    return true;
  });
  return ok ? ids : null;
}

// A secret set is shown once all its pieces are owned, or while it is worn
function setRevealed(set, lo) {
  if (!set.secret || customPreview) return true;
  if (setPieceCount(set, lo) >= set.tiers[0].n) return true;
  return Object.keys(set.pieces).every(function(cat) {
    return set.pieces[cat].some(function(id) { var it = _bnItem(id); return it && isCustomUnlocked(it); });
  });
}

/* Everything the loadout gives in a run of `mode`:
   { sources: [{ type: 'item'|'set'|'outfit'|'syn', id, icon, name, name_pt,
                 fx, count, size }],
     agg: totals after the caps (see _bonusAggregate) }
   Effects tied to another mode are dropped; a theme gives nothing in a run
   that forces its own theme. */
function bonusCompute(lo, mode) {
  var sources = [];
  var keep = function(list) { return (list || []).filter(function(f) { return !f.mode || f.mode === mode; }); };
  var items = {};
  CUSTOM_CATEGORIES.forEach(function(cat) {
    var item = _bnItem(lo[cat.id]);
    items[cat.id] = item;
    if (!item) return;
    if (cat.id === 'theme' && lo.forcedTheme) return;
    var fx = keep(ITEM_BONUSES[item.id]);
    if (fx.length) sources.push({ type: 'item', id: item.id, cat: cat.id, icon: _bnIcon(item), name: item.name, name_pt: item.name_pt, fx: fx });
  });
  CUSTOM_SETS.forEach(function(set) {
    var count = setPieceCount(set, lo), fx = [];
    set.tiers.forEach(function(tier) { if (count >= tier.n) fx = fx.concat(keep(tier.fx)); });
    if (fx.length) sources.push({ type: 'set', id: set.id, icon: set.icon, name: set.name, name_pt: set.name_pt, fx: fx, count: count, size: setSize(set) });
  });
  TROPHY_DEFS.forEach(function(def) {
    if (def.special !== 'outfit' || !OUTFIT_REWARDS[def.id]) return;
    if (!earnedTrophies[def.id] && !customPreview) return;
    var match = Object.keys(def.outfit).every(function(cat) {
      var want = def.outfit[cat];
      if (cat === 'effect') return (lo.fx ? lo.effect : 'none') === want;
      return lo[cat] === want;
    });
    if (match) sources.push({ type: 'outfit', id: def.id, icon: def.icon, name: def.name, name_pt: def.name_pt, fx: keep(OUTFIT_REWARDS[def.id]) });
  });
  ORIGIN_SYNERGIES.forEach(function(syn) {
    if (syn.test(items)) sources.push({ type: 'syn', id: syn.id, icon: syn.icon, name: syn.name, name_pt: syn.name_pt, fx: keep(syn.fx) });
  });
  return { sources: sources, agg: _bonusAggregate(sources) };
}

/* Totals of every effect, with the caps applied. `capped` names the totals
   a cap cut down (the Player Card greys them). */
function _bonusAggregate(sources) {
  var a = { lives: 0, hints: 0, skips: 0, hintEvery: 0, skipEvery: 0, skipOnMiss: false, clueOnMiss: false,
    streakLostSkip: 0, flat: 0, spark: null, multStep: 0, ceiling: 32, multFloor: null, tight: null,
    thirteen: false, wish: false, lifeShield: false, streakShield: false, phoenix: false, missShields: [],
    xp: 0, pts: [], freeClue: [], every: [], cardX: {}, deal: [], capped: {} };
  sources.forEach(function(src) {
    src.fx.forEach(function(f) {
      switch (f.k) {
        case 'lives': case 'hints': case 'skips': a[f.k] += f.n; break;
        case 'pts': a.pts.push(f); break;
        case 'free_clue': a.freeClue.push(f.when); break;
        case 'clue_on_miss': a.clueOnMiss = true; break;
        case 'hint_every': a.hintEvery = a.hintEvery ? Math.min(a.hintEvery, f.n) : f.n; break;
        case 'skip_every': a.skipEvery = a.skipEvery ? Math.min(a.skipEvery, f.n) : f.n; break;
        case 'skip_on_miss': a.skipOnMiss = true; break;
        case 'streak_lost_skip': a.streakLostSkip = a.streakLostSkip ? Math.min(a.streakLostSkip, f.min) : f.min; break;
        case 'every': a.every.push({ when: f.when, n: f.n, give: f.give, once: !!f.once, key: src.id + ':' + a.every.length }); break;
        case 'flat': a.flat += f.n; break;
        case 'spark': a.spark = { n: f.n, min: f.min }; break;
        case 'mult_step': a.multStep = a.multStep ? Math.min(a.multStep, f.n) : f.n; break;
        case 'ceiling': a.ceiling = Math.max(a.ceiling, f.x); break;
        case 'mult_floor': if (!a.multFloor || f.x > a.multFloor.x) a.multFloor = { after: f.after, x: f.x }; break;
        case 'tight': if (!a.tight || f.x > a.tight.x) a.tight = { x: f.x, gap: f.gap }; break;
        case 'thirteen': a.thirteen = true; break;
        case 'card_x': a.cardX[f.card] = Math.max(a.cardX[f.card] || 1, f.x); break;
        case 'deal': if (a.deal.indexOf(f.card) < 0) a.deal.push(f.card); break;
        case 'wish': case 'phoenix': a[f.k] = true; break;
        case 'life_shield': a.lifeShield = true; break;
        case 'streak_shield': a.streakShield = true; break;
        case 'miss_shield': if (!a.missShields.some(function(m) { return m.id === f.id; })) a.missShields.push({ id: f.id, when: f.when }); break;
        case 'xp': a.xp += f.pct; break;
      }
    });
  });
  ['lives', 'hints', 'skips'].forEach(function(k) {
    if (a[k] > BONUS_CAPS[k]) { a[k] = BONUS_CAPS[k]; a.capped[k] = true; }
  });
  if (a.ceiling > BONUS_CAPS.ceiling) a.ceiling = BONUS_CAPS.ceiling;
  var general = a.pts.filter(function(p) { return p.when.any; }).reduce(function(s, p) { return s + p.pct; }, 0);
  if (general > BONUS_CAPS.general) a.capped.general = true;
  a.general = Math.min(general, BONUS_CAPS.general);
  return a;
}

// ── PER CARD ──────────────────────────────────────────────────────────────
/* ctx: { fresh, mastered, missed, nohint, solo } — facts about the placement
   that the card itself doesn't hold (game.js builds it). */
function bonusMatch(when, card, ctx) {
  if (!when) return false;
  ctx = ctx || {};
  var tags = Array.isArray(card.tags) ? card.tags : [];
  var cults = Array.isArray(card.cultures) ? card.cultures : [];
  if (when.era && card.era !== when.era) return false;
  if (when.tag && tags.indexOf(when.tag) < 0) return false;
  if (when.cat && card.cat !== when.cat) return false;
  if (when.interval && card.startYear === undefined) return false;
  if (when.cult && !when.cult.some(function(c) { return cults.indexOf(c) >= 0; })) return false;
  if (when.bc && !((card.startYear !== undefined ? card.startYear : card.year) < 0)) return false;
  if (when.fresh && !ctx.fresh) return false;
  if (when.mastered && !ctx.mastered) return false;
  if (when.missed && !ctx.missed) return false;
  if (when.nohint && !ctx.nohint) return false;
  if (when.solo && !ctx.solo) return false;
  return true;
}

// Total +% on a card's base points: "every card" bonuses capped at
// BONUS_CAPS.general, everything together at BONUS_CAPS.perCard
function bonusCardPct(agg, card, ctx) {
  var cond = agg.pts.filter(function(p) { return !p.when.any && bonusMatch(p.when, card, ctx); })
    .reduce(function(s, p) { return s + p.pct; }, 0);
  return Math.min(BONUS_CAPS.perCard, agg.general + cond);
}

function bonusFreeClue(agg, card) {
  return agg.freeClue.some(function(w) { return w.any || bonusMatch(w, card, {}); });
}

// ── TEXT ──────────────────────────────────────────────────────────────────
const _BN_TAGS = {
  roman: ['Roman cards', 'cartas romanas'], eastern: ['Eastern cards', 'cartas do Oriente'],
  war: ['war cards', 'cartas de guerra'], usa: ['United States cards', 'cartas dos EUA'],
  brazil: ['Brazil cards', 'cartas do Brasil'], abrahamic: ['Abrahamic cards', 'cartas abraâmicas']
};
const _BN_CULTS = {
  french: ['French cards', 'cartas francesas'], egyptian: ['Egyptian cards', 'cartas egípcias'],
  'spanish,portuguese': ['Spanish and Portuguese cards', 'cartas espanholas e portuguesas'],
  'german,russian': ['German and Russian cards', 'cartas alemãs e russas']
};
const _BN_ERAS_PT = { Ancient: 'da Antiguidade', Classical: 'da Antiguidade Clássica', Medieval: 'da Idade Média',
  Renaissance: 'do Renascimento', 'Early Modern': 'do Início da Idade Moderna', Modern: 'da Era Moderna', Contemporary: 'da Era Contemporânea' };

// "Roman cards" / "cartas romanas" — what a `when` covers, as a noun phrase
function bonusWhenText(w) {
  var pt = lang === 'pt', s;
  if (w.any) return pt ? 'todas as cartas' : 'every card';
  if (w.solo) return pt ? 'todas as cartas, com uma só era selecionada' : 'every card, with a single era selected';
  if (w.era) {
    var era = MASTERY_ERAS.find(function(e) { return e.id === w.era; });
    s = pt ? 'cartas ' + (_BN_ERAS_PT[w.era] || w.era) : (era ? era.name : w.era) + ' cards';
  }
  else if (w.tag) s = (_BN_TAGS[w.tag] || [w.tag, w.tag])[pt ? 1 : 0];
  else if (w.cat) s = w.cat === 'People' ? (pt ? 'cartas de Pessoas' : 'People cards') : (pt ? 'cartas de Eventos' : 'Event cards');
  else if (w.interval) s = pt ? 'intervalos' : 'intervals';
  else if (w.cult) s = (_BN_CULTS[w.cult.join(',')] || [w.cult.join(', '), w.cult.join(', ')])[pt ? 1 : 0];
  else if (w.bc) s = pt ? 'cartas a.C.' : 'BCE cards';
  else if (w.fresh) s = pt ? 'cartas que ainda não estão no seu Compêndio' : 'cards not yet in your Compendium';
  else if (w.mastered) s = pt ? 'cartas dominadas ★' : 'mastered cards ★';
  else if (w.missed) s = pt ? 'cartas que você já errou' : 'cards you missed before';
  else if (w.nohint) return pt ? 'cartas acertadas sem dica' : 'cards placed without a hint';
  else s = pt ? 'cartas' : 'cards';
  if (w.nohint) s += pt ? ' sem dica' : ' without a hint';
  return s;
}

function _bnCardName(name) {
  var c = CARDS.concat(INTERVALS).find(function(x) { return x.name === name; });
  return c ? (lang === 'pt' ? c.name_pt || c.name : c.name) : name;
}

function _bnPlural(n, en1, enN, pt1, ptN) {
  return lang === 'pt' ? (Math.abs(n) === 1 ? pt1 : ptN) : (Math.abs(n) === 1 ? en1 : enN);
}

// One effect as a short sentence in the current language
function bonusText(f) {
  var pt = lang === 'pt', s = '';
  var give = function(g) { return g === 'hint' ? (pt ? 'dica' : 'hint') : g === 'skip' ? (pt ? 'pulo' : 'skip') : (pt ? 'vida' : 'life'); };
  switch (f.k) {
    case 'lives': case 'hints': case 'skips':
      var w = f.k === 'lives' ? _bnPlural(f.n, 'life', 'lives', 'vida', 'vidas')
        : f.k === 'hints' ? _bnPlural(f.n, 'hint', 'hints', 'dica', 'dicas') : _bnPlural(f.n, 'skip', 'skips', 'pulo', 'pulos');
      s = (f.n > 0 ? '+' : '−') + Math.abs(f.n) + ' ' + w; break;
    case 'pts': s = '+' + f.pct + '% ' + (pt ? 'em ' : 'on ') + bonusWhenText(f.when); break;
    case 'free_clue': s = (pt ? '1ª pista grátis em ' : 'Free 1st clue on ') + bonusWhenText(f.when); break;
    case 'clue_on_miss': s = pt ? 'Errar revela a próxima pista de graça' : 'A miss reveals the next clue for free'; break;
    case 'hint_every': s = pt ? 'Uma dica a cada ' + f.n + ' acertos seguidos' : 'A hint every ' + f.n + ' hits in a row'; break;
    case 'skip_every': s = pt ? '+1 pulo a cada ' + f.n + ' acertos' : '+1 skip every ' + f.n + ' hits'; break;
    case 'skip_on_miss': s = pt ? '+1 pulo a cada erro' : '+1 skip on every miss'; break;
    case 'streak_lost_skip': s = pt ? 'Perder uma sequência de ' + f.min + '+ dá +1 pulo' : 'Losing a streak of ' + f.min + '+ gives +1 skip'; break;
    case 'every':
      if (f.once) s = f.when.any
        ? (pt ? 'O ' + f.n + 'º acerto da partida dá +1 ' + give(f.give) : 'The run\'s ' + f.n + 'th hit gives +1 ' + give(f.give))
        : (pt ? 'O ' + f.n + 'º acerto em ' + bonusWhenText(f.when) + ' dá +1 ' + give(f.give) : 'The ' + f.n + 'th hit on ' + bonusWhenText(f.when) + ' gives +1 ' + give(f.give));
      else s = pt ? '+1 ' + give(f.give) + ' a cada ' + f.n + ' acertos em ' + bonusWhenText(f.when)
        : '+1 ' + give(f.give) + ' every ' + f.n + ' hits on ' + bonusWhenText(f.when);
      break;
    case 'flat': s = pt ? '+' + f.n + ' pontos por acerto' : '+' + f.n + ' points per hit'; break;
    case 'spark': s = pt ? '+' + f.n + ' ponto base por acerto com sequência de ' + f.min + '+' : '+' + f.n + ' base point per hit with a streak of ' + f.min + '+'; break;
    case 'mult_step': s = pt ? 'O multiplicador sobe a cada ' + f.n + ' acertos' : 'The multiplier climbs every ' + f.n + ' hits'; break;
    case 'ceiling': s = pt ? 'Teto da sequência: ' + f.x + '×' : 'Streak ceiling: ' + f.x + '×'; break;
    case 'mult_floor': s = pt ? 'Depois de ' + f.after + ' acertos, o multiplicador nunca cai abaixo de ' + f.x + '×' : 'After ' + f.after + ' hits, the multiplier never drops below ' + f.x + '×'; break;
    case 'tight': s = pt ? 'Encaixe apertado (vizinhas a ' + f.gap + ' anos ou menos) ×' + f.x : 'Tight fit (neighbours ' + f.gap + ' years apart or less) ×' + f.x; break;
    case 'thirteen': s = pt ? 'O 13º acerto da partida vale ×13' : 'The run\'s 13th hit scores ×13'; break;
    case 'card_x': s = _bnCardName(f.card) + ' ×' + f.x; break;
    case 'deal': s = pt ? _bnCardName(f.card) + ' sai cedo no baralho' : _bnCardName(f.card) + ' is dealt early'; break;
    case 'wish': s = pt ? 'Desejo: 1× por partida, um erro não conta' : 'Wish: once per run, a miss doesn\'t count'; break;
    case 'life_shield': s = pt ? 'Escudo de vida: o 1º erro não tira vida' : 'Life shield: the first miss costs no life'; break;
    case 'streak_shield': s = pt ? 'Escudo de sequência: 1× por partida, um erro com sequência de 10+ não a zera' : 'Streak shield: once per run, a miss on a streak of 10+ keeps it'; break;
    case 'phoenix': s = pt ? 'Fênix: ao perder a última vida, renasce com 1, uma vez' : 'Phoenix: on losing the last life, come back with 1, once'; break;
    case 'miss_shield': s = pt ? 'O 1º erro em ' + bonusWhenText(f.when) + ' não tira vida' : 'The first miss on ' + bonusWhenText(f.when) + ' costs no life'; break;
    case 'xp': s = '+' + f.pct + '% XP'; break;
  }
  if (f.mode) {
    var m = RECORD_MODES.find(function(r) { return r.id === f.mode; });
    s += pt ? ' (no modo ' + (m ? t(m.label) : f.mode) + ')' : ' (' + (m ? t(m.label) : f.mode) + ' mode)';
  }
  return s;
}

// Icon of the kind of bonus, for tile badges and summary chips
function bonusKindIcon(f) {
  switch (f.k) {
    case 'lives': case 'phoenix': return f.k === 'phoenix' ? '🪶' : '❤️';
    case 'hints': case 'hint_every': case 'free_clue': case 'clue_on_miss': return '💡';
    case 'skips': case 'skip_every': case 'skip_on_miss': case 'streak_lost_skip': return '⏭️';
    case 'every': return f.give === 'life' ? '❤️' : f.give === 'skip' ? '⏭️' : '💡';
    case 'wish': return '🌠';
    case 'life_shield': case 'streak_shield': case 'miss_shield': return '🛡️';
    case 'xp': return '✨';
    case 'mult_step': case 'ceiling': case 'mult_floor': return '🔥';
    case 'card_x': case 'deal': return '🎴';
    default: return '📈';
  }
}

function _bnIcon(item) {
  if (item.cat === 'title') return titleIcon(item);
  if (item.cat === 'frame') return '🖼️';
  return item.icon;
}

// Sets an item is a piece of
function setsWithItem(id) {
  return CUSTOM_SETS.filter(function(set) {
    return Object.keys(set.pieces).some(function(cat) { return set.pieces[cat].indexOf(id) >= 0; });
  });
}
