// src/engine/pet_tribe.ts
var ALL_ANIMAL_TRIBES = [
  "predator",
  "beast",
  "avian",
  "aquatic",
  "reptile",
  "insect",
  "spirit"
];
var TRIBE_INFO_MAP = {
  predator: {
    tribe: "predator",
    label: "\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E40\u0E25\u0E47\u0E1A\u0E19\u0E31\u0E01\u0E25\u0E48\u0E32",
    shortName: "\u0E19\u0E31\u0E01\u0E25\u0E48\u0E32",
    name: "\u0E40\u0E1C\u0E48\u0E32\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E40\u0E25\u0E47\u0E1A\u0E19\u0E31\u0E01\u0E25\u0E48\u0E32 (Predator)",
    icon: "\u{1F43A}",
    color: "#ef5350",
    description: "\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E40\u0E25\u0E35\u0E49\u0E22\u0E07\u0E25\u0E39\u0E01\u0E14\u0E49\u0E27\u0E22\u0E19\u0E21\u0E2A\u0E32\u0E22\u0E19\u0E31\u0E01\u0E25\u0E48\u0E32 \u0E01\u0E34\u0E19\u0E40\u0E19\u0E37\u0E49\u0E2D \u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E40\u0E25\u0E47\u0E1A\u0E41\u0E2B\u0E25\u0E21\u0E04\u0E21 \u0E27\u0E48\u0E2D\u0E07\u0E44\u0E27\u0E41\u0E25\u0E30\u0E14\u0E38\u0E14\u0E31\u0E19 (\u0E15\u0E23\u0E30\u0E01\u0E39\u0E25\u0E40\u0E2A\u0E37\u0E2D \u0E2A\u0E34\u0E07\u0E42\u0E15 \u0E2B\u0E21\u0E32\u0E1B\u0E48\u0E32 \u0E2B\u0E21\u0E35 \u0E04\u0E49\u0E32\u0E07\u0E04\u0E32\u0E27)",
    resonanceTitle: "\u0E2A\u0E31\u0E0D\u0E0A\u0E32\u0E15\u0E0D\u0E32\u0E13\u0E1D\u0E39\u0E07\u0E19\u0E31\u0E01\u0E25\u0E48\u0E32 (Predator \xD72)",
    resonanceDesc: "CRI Rate +6%, \u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30 (Armor Break) +6%",
    badgeHtml: '<span class="pet-tribe-badge tribe-predator" title="\u0E40\u0E1C\u0E48\u0E32\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E40\u0E25\u0E47\u0E1A\u0E19\u0E31\u0E01\u0E25\u0E48\u0E32 (Predator)">\u{1F43A} \u0E19\u0E31\u0E01\u0E25\u0E48\u0E32</span>'
  },
  beast: {
    tribe: "beast",
    label: "\u0E08\u0E15\u0E38\u0E1A\u0E32\u0E17\u0E1E\u0E07\u0E44\u0E1E\u0E23",
    shortName: "\u0E08\u0E15\u0E38\u0E1A\u0E32\u0E17\u0E44\u0E1E\u0E23",
    name: "\u0E40\u0E1C\u0E48\u0E32\u0E08\u0E15\u0E38\u0E1A\u0E32\u0E17\u0E1E\u0E07\u0E44\u0E1E\u0E23 (Wild Beast)",
    icon: "\u{1F98C}",
    color: "#8bc34a",
    description: "\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E1A\u0E01\u0E21\u0E35\u0E01\u0E35\u0E1A-\u0E40\u0E02\u0E32-\u0E07\u0E32 \u0E27\u0E32\u0E19\u0E23 \u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E1F\u0E31\u0E19\u0E41\u0E17\u0E30 \u0E41\u0E25\u0E30\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E1B\u0E48\u0E32\u0E01\u0E34\u0E19\u0E1E\u0E37\u0E0A\u0E1C\u0E39\u0E49\u0E17\u0E23\u0E07\u0E1E\u0E25\u0E31\u0E07\u0E41\u0E2B\u0E48\u0E07\u0E17\u0E38\u0E48\u0E07\u0E01\u0E27\u0E49\u0E32\u0E07\u0E41\u0E25\u0E30\u0E1B\u0E48\u0E32\u0E14\u0E07 (\u0E0A\u0E49\u0E32\u0E07 \u0E27\u0E31\u0E27 \u0E21\u0E49\u0E32 \u0E01\u0E27\u0E32\u0E07 \u0E01\u0E2D\u0E23\u0E34\u0E25\u0E25\u0E32 \u0E01\u0E23\u0E30\u0E15\u0E48\u0E32\u0E22)",
    resonanceTitle: "\u0E1B\u0E23\u0E32\u0E01\u0E32\u0E23\u0E41\u0E2B\u0E48\u0E07\u0E1E\u0E07\u0E44\u0E1E\u0E23 (Wild Beast \xD72)",
    resonanceDesc: "Max HP +8%, DEF +6%",
    badgeHtml: '<span class="pet-tribe-badge tribe-beast" title="\u0E40\u0E1C\u0E48\u0E32\u0E08\u0E15\u0E38\u0E1A\u0E32\u0E17\u0E1E\u0E07\u0E44\u0E1E\u0E23 (Wild Beast)">\u{1F98C} \u0E08\u0E15\u0E38\u0E1A\u0E32\u0E17\u0E44\u0E1E\u0E23</span>'
  },
  avian: {
    tribe: "avian",
    label: "\u0E27\u0E34\u0E2B\u0E04\u0E40\u0E27\u0E2B\u0E32",
    shortName: "\u0E27\u0E34\u0E2B\u0E04",
    name: "\u0E40\u0E1C\u0E48\u0E32\u0E27\u0E34\u0E2B\u0E04\u0E40\u0E27\u0E2B\u0E32 (Avian)",
    icon: "\u{1F985}",
    color: "#26a69a",
    description: "\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E1B\u0E35\u0E01\u0E21\u0E35\u0E02\u0E19\u0E1C\u0E39\u0E49\u0E04\u0E23\u0E2D\u0E07\u0E19\u0E48\u0E32\u0E19\u0E1F\u0E49\u0E32\u0E41\u0E25\u0E30\u0E2B\u0E38\u0E1A\u0E40\u0E02\u0E32 \u0E1E\u0E25\u0E34\u0E49\u0E27\u0E44\u0E2B\u0E27 \u0E2A\u0E32\u0E22\u0E15\u0E32\u0E40\u0E09\u0E35\u0E22\u0E1A\u0E04\u0E21 (\u0E2D\u0E34\u0E19\u0E17\u0E23\u0E35 \u0E40\u0E2B\u0E22\u0E35\u0E48\u0E22\u0E27 \u0E19\u0E01\u0E2E\u0E39\u0E01 \u0E19\u0E01\u0E01\u0E23\u0E30\u0E08\u0E2D\u0E01\u0E40\u0E17\u0E28 \u0E1E\u0E0D\u0E32\u0E04\u0E23\u0E38\u0E11 \u0E1F\u0E35\u0E19\u0E34\u0E01\u0E0B\u0E4C)",
    resonanceTitle: "\u0E2A\u0E32\u0E22\u0E25\u0E21\u0E40\u0E08\u0E49\u0E32\u0E40\u0E27\u0E2B\u0E32 (Avian \xD72)",
    resonanceDesc: "SPD +8, \u0E2B\u0E25\u0E1A\u0E2B\u0E25\u0E35\u0E01 (FLEE) +6%",
    badgeHtml: '<span class="pet-tribe-badge tribe-avian" title="\u0E40\u0E1C\u0E48\u0E32\u0E27\u0E34\u0E2B\u0E04\u0E40\u0E27\u0E2B\u0E32 (Avian)">\u{1F985} \u0E27\u0E34\u0E2B\u0E04</span>'
  },
  aquatic: {
    tribe: "aquatic",
    label: "\u0E27\u0E32\u0E23\u0E35\u0E2A\u0E21\u0E38\u0E17\u0E23",
    shortName: "\u0E27\u0E32\u0E23\u0E35\u0E2A\u0E21\u0E38\u0E17\u0E23",
    name: "\u0E40\u0E1C\u0E48\u0E32\u0E27\u0E32\u0E23\u0E35\u0E2A\u0E21\u0E38\u0E17\u0E23 (Aquatic)",
    icon: "\u{1F988}",
    color: "#29b6f6",
    description: "\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E19\u0E49\u0E33\u0E41\u0E25\u0E30\u0E2D\u0E2A\u0E39\u0E23\u0E43\u0E15\u0E49\u0E17\u0E30\u0E40\u0E25\u0E25\u0E36\u0E01 \u0E1B\u0E25\u0E32 \u0E09\u0E25\u0E32\u0E21 \u0E27\u0E32\u0E2C \u0E42\u0E25\u0E21\u0E32 \u0E1B\u0E39 \u0E2B\u0E21\u0E36\u0E01 \u0E41\u0E21\u0E07\u0E01\u0E30\u0E1E\u0E23\u0E38\u0E19 \u0E23\u0E27\u0E21\u0E16\u0E36\u0E07\u0E40\u0E08\u0E49\u0E32\u0E2A\u0E21\u0E38\u0E17\u0E23\u0E41\u0E25\u0E30\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E17\u0E30\u0E40\u0E25 Void",
    resonanceTitle: "\u0E01\u0E23\u0E30\u0E41\u0E2A\u0E19\u0E49\u0E33\u0E44\u0E23\u0E49\u0E2A\u0E34\u0E49\u0E19\u0E2A\u0E38\u0E14 (Aquatic \xD72)",
    resonanceDesc: "Max SP +12, \u0E1F\u0E37\u0E49\u0E19 SP \u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19 +2",
    badgeHtml: '<span class="pet-tribe-badge tribe-aquatic" title="\u0E40\u0E1C\u0E48\u0E32\u0E27\u0E32\u0E23\u0E35\u0E2A\u0E21\u0E38\u0E17\u0E23 (Aquatic)">\u{1F988} \u0E27\u0E32\u0E23\u0E35\u0E2A\u0E21\u0E38\u0E17\u0E23</span>'
  },
  reptile: {
    tribe: "reptile",
    label: "\u0E40\u0E25\u0E37\u0E49\u0E2D\u0E22\u0E04\u0E25\u0E32\u0E19\u0E41\u0E25\u0E30\u0E21\u0E31\u0E07\u0E01\u0E23",
    shortName: "\u0E40\u0E25\u0E37\u0E49\u0E2D\u0E22\u0E04\u0E25\u0E32\u0E19/\u0E21\u0E31\u0E07\u0E01\u0E23",
    name: "\u0E40\u0E1C\u0E48\u0E32\u0E40\u0E25\u0E37\u0E49\u0E2D\u0E22\u0E04\u0E25\u0E32\u0E19\u0E41\u0E25\u0E30\u0E21\u0E31\u0E07\u0E01\u0E23 (Reptile & Dragon)",
    icon: "\u{1F409}",
    color: "#66bb6a",
    description: "\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E40\u0E25\u0E37\u0E49\u0E2D\u0E22\u0E04\u0E25\u0E32\u0E19 \u0E40\u0E01\u0E25\u0E47\u0E14\u0E41\u0E02\u0E47\u0E07 \u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E04\u0E23\u0E36\u0E48\u0E07\u0E1A\u0E01\u0E04\u0E23\u0E36\u0E48\u0E07\u0E19\u0E49\u0E33 \u0E41\u0E25\u0E30\u0E2A\u0E32\u0E22\u0E40\u0E25\u0E37\u0E2D\u0E14\u0E21\u0E31\u0E07\u0E01\u0E23\u0E1A\u0E23\u0E23\u0E1E\u0E01\u0E32\u0E25 (\u0E07\u0E39 \u0E08\u0E23\u0E30\u0E40\u0E02\u0E49 \u0E40\u0E15\u0E48\u0E32 \u0E01\u0E1A \u0E21\u0E31\u0E07\u0E01\u0E23\u0E1F\u0E49\u0E32 \u0E1E\u0E0D\u0E32\u0E19\u0E32\u0E04 \u0E44\u0E2E\u0E14\u0E23\u0E32)",
    resonanceTitle: "\u0E40\u0E01\u0E25\u0E47\u0E14\u0E21\u0E31\u0E07\u0E01\u0E23\u0E1A\u0E23\u0E23\u0E1E\u0E01\u0E32\u0E25 (Reptile \xD72)",
    resonanceDesc: "CRI DMG +12%, \u0E15\u0E49\u0E32\u0E19\u0E17\u0E32\u0E19\u0E2A\u0E16\u0E32\u0E19\u0E30 +10%",
    badgeHtml: '<span class="pet-tribe-badge tribe-reptile" title="\u0E40\u0E1C\u0E48\u0E32\u0E40\u0E25\u0E37\u0E49\u0E2D\u0E22\u0E04\u0E25\u0E32\u0E19\u0E41\u0E25\u0E30\u0E21\u0E31\u0E07\u0E01\u0E23 (Reptile & Dragon)">\u{1F409} \u0E40\u0E25\u0E37\u0E49\u0E2D\u0E22\u0E04\u0E25\u0E32\u0E19</span>'
  },
  insect: {
    tribe: "insect",
    label: "\u0E41\u0E21\u0E25\u0E07\u0E41\u0E25\u0E30\u0E41\u0E21\u0E07",
    shortName: "\u0E41\u0E21\u0E25\u0E07/\u0E41\u0E21\u0E07",
    name: "\u0E40\u0E1C\u0E48\u0E32\u0E41\u0E21\u0E25\u0E07\u0E41\u0E25\u0E30\u0E41\u0E21\u0E07 (Insect & Arachnid)",
    icon: "\u{1F982}",
    color: "#ab47bc",
    description: "\u0E41\u0E21\u0E25\u0E07\u0E21\u0E35\u0E1B\u0E35\u0E01-\u0E40\u0E01\u0E23\u0E32\u0E30\u0E44\u0E04\u0E15\u0E34\u0E19 \u0E41\u0E21\u0E07\u0E21\u0E38\u0E21 \u0E41\u0E21\u0E07\u0E1B\u0E48\u0E2D\u0E07 \u0E15\u0E30\u0E02\u0E32\u0E1A \u0E41\u0E25\u0E30\u0E23\u0E32\u0E0A\u0E31\u0E19\u0E22\u0E4C\u0E41\u0E2B\u0E48\u0E07\u0E23\u0E31\u0E07 (\u0E41\u0E21\u0E19\u0E15\u0E34\u0E2A \u0E1C\u0E36\u0E49\u0E07 \u0E41\u0E21\u0E07\u0E21\u0E38\u0E21 \u0E14\u0E49\u0E27\u0E07 \u0E23\u0E32\u0E0A\u0E34\u0E19\u0E35\u0E21\u0E14 \u0E40\u0E1A\u0E25\u0E40\u0E0B\u0E1A\u0E31\u0E1A)",
    resonanceTitle: "\u0E08\u0E34\u0E15\u0E2A\u0E33\u0E19\u0E36\u0E01\u0E23\u0E31\u0E07\u0E23\u0E27\u0E21\u0E1E\u0E25 (Insect \xD72)",
    resonanceDesc: "\u0E41\u0E21\u0E48\u0E19\u0E22\u0E33 (HIT) +10, \u0E42\u0E2D\u0E01\u0E32\u0E2A\u0E15\u0E34\u0E14\u0E2A\u0E16\u0E32\u0E19\u0E30 +6%",
    badgeHtml: '<span class="pet-tribe-badge tribe-insect" title="\u0E40\u0E1C\u0E48\u0E32\u0E41\u0E21\u0E25\u0E07\u0E41\u0E25\u0E30\u0E41\u0E21\u0E07 (Insect & Arachnid)">\u{1F982} \u0E41\u0E21\u0E25\u0E07/\u0E41\u0E21\u0E07</span>'
  },
  spirit: {
    tribe: "spirit",
    label: "\u0E2D\u0E2A\u0E39\u0E23\u0E15\u0E33\u0E19\u0E32\u0E19\u0E41\u0E25\u0E30\u0E20\u0E39\u0E15 Void",
    shortName: "\u0E2D\u0E2A\u0E39\u0E23/\u0E20\u0E39\u0E15 Void",
    name: "\u0E40\u0E1C\u0E48\u0E32\u0E2D\u0E2A\u0E39\u0E23\u0E15\u0E33\u0E19\u0E32\u0E19\u0E41\u0E25\u0E30\u0E20\u0E39\u0E15 Void (Mythic & Void Spirit)",
    icon: "\u{1F52E}",
    color: "#ba68c8",
    description: "\u0E2D\u0E2A\u0E39\u0E23\u0E25\u0E39\u0E01\u0E1C\u0E2A\u0E21\u0E02\u0E49\u0E32\u0E21\u0E40\u0E1C\u0E48\u0E32\u0E1E\u0E31\u0E19\u0E18\u0E38\u0E4C\u0E43\u0E19\u0E15\u0E33\u0E19\u0E32\u0E19 \u0E41\u0E25\u0E30\u0E20\u0E39\u0E15\u0E18\u0E32\u0E15\u0E38/\u0E42\u0E01\u0E40\u0E25\u0E21/\u0E2A\u0E44\u0E25\u0E21\u0E4C/\u0E1E\u0E24\u0E01\u0E29\u0E32 Void (\u0E01\u0E34\u0E40\u0E25\u0E19 \u0E44\u0E04\u0E40\u0E21\u0E23\u0E32 \u0E41\u0E21\u0E19\u0E15\u0E34\u0E04\u0E2D\u0E23\u0E4C \u0E40\u0E1A\u0E2E\u0E35\u0E21\u0E2D\u0E18 \u0E2D\u0E31\u0E21\u0E21\u0E34\u0E15 \u0E2A\u0E44\u0E25\u0E21\u0E4C \u0E27\u0E34\u0E2A\u0E1B\u0E4C)",
    resonanceTitle: "\u0E21\u0E19\u0E15\u0E23\u0E32\u0E2D\u0E2A\u0E39\u0E23\u0E21\u0E32\u0E22\u0E32 (Spirit \xD72)",
    resonanceDesc: "\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E40\u0E23\u0E34\u0E48\u0E21\u0E15\u0E49\u0E19 +10, \u0E14\u0E32\u0E40\u0E21\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22 +8%",
    badgeHtml: '<span class="pet-tribe-badge tribe-spirit" title="\u0E40\u0E1C\u0E48\u0E32\u0E2D\u0E2A\u0E39\u0E23\u0E15\u0E33\u0E19\u0E32\u0E19\u0E41\u0E25\u0E30\u0E20\u0E39\u0E15 Void (Mythic & Void Spirit)">\u{1F52E} \u0E2D\u0E2A\u0E39\u0E23/\u0E20\u0E39\u0E15</span>'
  }
};

// src/data/heroes.json
var heroes_default = {
  statFormula: {
    atkPerSTR: 2.805,
    hpBase: 200,
    hpPerSTA: 14.179,
    defBase: 10,
    defPerSTA: 0.721,
    spdBase: 70,
    spdPerAGI: 0.788,
    hitBase: 100,
    hitPerAGI: 0.2,
    fleePerAGI: 0.441,
    criBase: 5,
    criPerAGI: 0.159,
    criCap: 40,
    criDmgBase: 1.4,
    criDmgPerSTR: 4e-3,
    abPerSTR: 0.31,
    blockPerSTA: 0.38,
    abCap: 50,
    blockCap: 60,
    blockDmgReductionPct: 0.35,
    defConstantK: 100,
    spBase: 70,
    spPerSTA: 0.8,
    spRegenFlat: 6,
    spNormalAttackBonus: 6,
    spBackupRegenFlat: 10
  },
  classBudgets: {
    B: 150,
    A: 160,
    S: 171,
    SS: 182
  },
  archetypeShares: {
    ATK: [
      0.464,
      0.302,
      0.234
    ],
    SPD: [
      0.318,
      0.378,
      0.304
    ],
    DEF: [
      0.242,
      0.267,
      0.491
    ],
    BAL: [
      0.36,
      0.32,
      0.32
    ],
    DRAGON: [
      0.378,
      0.354,
      0.268
    ],
    NAGA: [
      0.234,
      0.213,
      0.553
    ],
    PHOENIX: [
      0.498,
      0.209,
      0.293
    ],
    QILIN: [
      0.374,
      0.33,
      0.296
    ],
    BEHEMOTH: [
      0.505,
      0.198,
      0.297
    ],
    LEVIATHAN: [
      0.4835,
      0.2308,
      0.2857
    ],
    GARUDA: [
      0.489,
      0.2582,
      0.2528
    ],
    THUNDERBIRD: [
      0.4945,
      0.2527,
      0.2528
    ],
    FENRIR: [
      0.5,
      0.2253,
      0.2747
    ],
    VERDANT_HYDRA: [
      0.478,
      0.2143,
      0.3077
    ],
    KING_BASILISK: [
      0.489,
      0.2363,
      0.2747
    ],
    CERBERUS: [
      0.5055,
      0.2198,
      0.2747
    ],
    SOLAR_GRIFFIN: [
      0.4945,
      0.2418,
      0.2637
    ],
    NINE_TAILED_FOX: [
      0.4835,
      0.2527,
      0.2638
    ],
    XUANWU: [
      0.2473,
      0.1923,
      0.5604
    ],
    ZIZ: [
      0.2308,
      0.2418,
      0.5274
    ],
    KHALKOTAUROI: [
      0.2747,
      0.1868,
      0.5385
    ],
    ERAWAN: [
      0.2418,
      0.1978,
      0.5604
    ],
    YETI: [
      0.2582,
      0.1813,
      0.5605
    ],
    TARASQUE: [
      0.2527,
      0.1868,
      0.5605
    ],
    KARKINOS: [
      0.2527,
      0.1978,
      0.5495
    ],
    AMMUT: [
      0.2747,
      0.1868,
      0.5385
    ],
    NEMEAN_LION: [
      0.2857,
      0.2088,
      0.5055
    ],
    BAKU: [
      0.2308,
      0.2198,
      0.5494
    ],
    TSUCHIGUMO: [
      0.3791,
      0.3791,
      0.2418
    ],
    KRAKEN: [
      0.3736,
      0.3736,
      0.2528
    ],
    KAMAITACHI: [
      0.3516,
      0.4176,
      0.2308
    ],
    SKOLL: [
      0.3901,
      0.3791,
      0.2308
    ],
    RAIJU: [
      0.3626,
      0.4066,
      0.2308
    ],
    WENDIGO: [
      0.3956,
      0.3736,
      0.2308
    ],
    WERETIGER_SAMING: [
      0.3846,
      0.3736,
      0.2418
    ],
    MANTICORE: [
      0.3791,
      0.3791,
      0.2418
    ],
    CAMAZOTZ: [
      0.3736,
      0.3956,
      0.2308
    ],
    NUE: [
      0.3626,
      0.3846,
      0.2528
    ],
    CATOBLEPAS: [
      0.3407,
      0.3077,
      0.3516
    ],
    CHARYBDIS: [
      0.3516,
      0.3187,
      0.3297
    ],
    PEGASUS: [
      0.3462,
      0.3791,
      0.2747
    ],
    CHIMERA: [
      0.3736,
      0.3242,
      0.3022
    ],
    KUI: [
      0.3571,
      0.3462,
      0.2967
    ],
    HRAESVELGR: [
      0.3516,
      0.3572,
      0.2912
    ],
    BAKEDANUKI: [
      0.3407,
      0.3516,
      0.3077
    ],
    QUEEN_BEE: [
      0.2637,
      0.4066,
      0.3297
    ],
    APOPHIS: [
      0.3736,
      0.3297,
      0.2967
    ],
    BAI_ZE: [
      0.3462,
      0.3352,
      0.3186
    ],
    SCARAB: [
      0.2857,
      0.2967,
      0.4176
    ],
    MAKARA: [
      0.2527,
      0.3736,
      0.3737
    ],
    SIMURGH: [
      0.2747,
      0.3626,
      0.3627
    ],
    YATAGARASU: [
      0.3077,
      0.3516,
      0.3407
    ],
    PIXIU: [
      0.2857,
      0.3077,
      0.4066
    ],
    CALADRIUS: [
      0.2637,
      0.3297,
      0.4066
    ],
    BAROMETZ: [
      0.2637,
      0.3077,
      0.4286
    ],
    JIN_CHAN: [
      0.2967,
      0.3077,
      0.3956
    ],
    BEELZEBUB: [
      0.2308,
      0.4396,
      0.3296
    ],
    UNICORN: [
      0.2747,
      0.3297,
      0.3956
    ],
    QUEEN_ANT: [
      0.3077,
      0.3077,
      0.3846
    ],
    FAFNIR: [
      0.4835,
      0.2747,
      0.2418
    ],
    TALOS: [
      0.2527,
      0.2418,
      0.5055
    ],
    STYMPHALIAN_BIRD: [
      0.3297,
      0.4066,
      0.2637
    ],
    IRON_SPHINX: [
      0.3516,
      0.3297,
      0.3187
    ],
    THOTH_IBIS: [
      0.3187,
      0.3297,
      0.3516
    ]
  },
  signatureByClass: {
    B: {
      startGauge: 0,
      gainPerTurn: 34,
      gainOnHit: 0,
      damageMult: 2,
      effectChance: 0.25
    },
    A: {
      startGauge: 0,
      gainPerTurn: 25,
      gainOnHit: 0,
      damageMult: 2.8,
      effectChance: 0.45
    },
    S: {
      startGauge: 0,
      gainPerTurn: 20,
      gainOnHit: 0,
      damageMult: 3.6,
      effectChance: 0.7
    },
    SS: {
      startGauge: 30,
      gainPerTurn: 17,
      gainOnHit: 3,
      damageMult: 4.5,
      effectChance: 0.9
    }
  },
  heroes: [
    {
      id: "rooster",
      name: "\u0E44\u0E01\u0E48",
      rarity: "B",
      element: "fire",
      archetype: "ATK",
      role: "Striker",
      str: 70,
      agi: 45,
      sta: 35,
      signatureName: "\u0E08\u0E30\u0E07\u0E2D\u0E22\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E08\u0E39\u0E48\u0E42\u0E08\u0E21",
      signatureEffect: {
        type: "burn",
        duration: 2
      },
      ability: {
        id: "morning_call",
        name: "\u0E02\u0E31\u0E19\u0E1B\u0E25\u0E38\u0E01\u0E2D\u0E23\u0E38\u0E13",
        description: "\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E41\u0E23\u0E01\u0E02\u0E2D\u0E07\u0E44\u0E1F\u0E15\u0E4C \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 70% \u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A CRI% +15% \u0E41\u0E25\u0E30 ATK +10% (1 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
      },
      defaultSkills: [
        "fire_l",
        "fire_m1",
        "martial_m2",
        "martial_s"
      ],
      preferredRow: "front",
      backlineChance: 0,
      size: "S",
      tribe: "avian"
    },
    {
      id: "cat",
      name: "\u0E41\u0E21\u0E27",
      rarity: "B",
      element: "wind",
      archetype: "SPD",
      role: "Assassin",
      str: 48,
      agi: 57,
      sta: 46,
      signatureName: "\u0E01\u0E49\u0E32\u0E27\u0E1E\u0E23\u0E34\u0E1A\u0E15\u0E32\u0E27\u0E32\u0E22\u0E38",
      signatureEffect: {
        type: "buff_spd",
        value: 0.15,
        duration: 2
      },
      ability: {
        id: "nine_lives",
        name: "\u0E40\u0E01\u0E49\u0E32\u0E0A\u0E35\u0E27\u0E34\u0E15\u0E1E\u0E23\u0E34\u0E49\u0E27\u0E44\u0E2B\u0E27",
        description: "\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 20% \u0E17\u0E35\u0E48\u0E08\u0E30\u0E2B\u0E25\u0E1A\u0E01\u0E32\u0E23\u0E42\u0E08\u0E21\u0E15\u0E35\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25\u0E17\u0E31\u0E19\u0E17\u0E35 \u0E41\u0E25\u0E30\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E2B\u0E25\u0E1A\u0E01\u0E32\u0E23\u0E42\u0E08\u0E21\u0E15\u0E35\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08\u0E08\u0E30\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP 8% \u0E02\u0E2D\u0E07 Max HP"
      },
      defaultSkills: [
        "wind_l",
        "wind_m1",
        "martial_l",
        "martial_s"
      ],
      preferredRow: "mid",
      backlineChance: 0.6,
      size: "S",
      tribe: "predator"
    },
    {
      id: "buffalo",
      name: "\u0E04\u0E27\u0E32\u0E22",
      rarity: "B",
      element: "earth",
      archetype: "DEF",
      role: "Tank",
      str: 36,
      agi: 40,
      sta: 74,
      signatureName: "\u0E40\u0E02\u0E32\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E0A\u0E19\u0E41\u0E2B\u0E25\u0E01",
      signatureEffect: {
        type: "taunt",
        duration: 2
      },
      ability: {
        id: "mud_hide",
        name: "\u0E2B\u0E19\u0E31\u0E07\u0E40\u0E2B\u0E19\u0E35\u0E22\u0E27\u0E2A\u0E39\u0E49\u0E42\u0E04\u0E25\u0E19",
        description: "\u0E25\u0E14\u0E14\u0E32\u0E40\u0E21\u0E08\u0E08\u0E32\u0E01\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E15\u0E48\u0E2D\u0E40\u0E19\u0E37\u0E48\u0E2D\u0E07 (\u0E40\u0E1C\u0E32\u0E44\u0E2B\u0E21\u0E49/\u0E1E\u0E34\u0E29) \u0E25\u0E07 40% \u0E41\u0E25\u0E30\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E25\u0E14\u0E14\u0E32\u0E40\u0E21\u0E08\u0E08\u0E32\u0E01\u0E01\u0E32\u0E23\u0E42\u0E08\u0E21\u0E15\u0E35\u0E25\u0E07 25%"
      },
      defaultSkills: [
        "earth_l",
        "earth_m1",
        "medical_m1",
        "medical_s"
      ],
      preferredRow: "front",
      backlineChance: 0,
      size: "L",
      tribe: "beast"
    },
    {
      id: "dog",
      name: "\u0E2B\u0E21\u0E32",
      rarity: "B",
      element: "plant",
      archetype: "ATK",
      role: "Striker",
      str: 70,
      agi: 45,
      sta: 35,
      signatureName: "\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E1E\u0E07\u0E44\u0E1E\u0E23\u0E02\u0E22\u0E49\u0E33\u0E44\u0E21\u0E48\u0E1B\u0E25\u0E48\u0E2D\u0E22",
      signatureEffect: {
        type: "root",
        duration: 2,
        chance: 0.25
      },
      ability: {
        id: "loyal_guardian",
        name: "\u0E2A\u0E31\u0E0D\u0E0A\u0E32\u0E15\u0E0D\u0E32\u0E13\u0E1C\u0E39\u0E49\u0E20\u0E31\u0E01\u0E14\u0E35",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E42\u0E14\u0E19\u0E40\u0E1B\u0E49\u0E32\u0E2B\u0E21\u0E32\u0E22 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E14\u0E32\u0E40\u0E21\u0E08\u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +15% \u0E41\u0E25\u0E30\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP 4% \u0E02\u0E2D\u0E07 Max HP",
        procChance: 0.6
      },
      defaultSkills: [
        "plant_s",
        "plant_m1",
        "martial_s",
        "trick_s"
      ],
      preferredRow: "front",
      backlineChance: 0,
      size: "M",
      tribe: "predator"
    },
    {
      id: "pig",
      name: "\u0E2B\u0E21\u0E39",
      rarity: "B",
      element: "earth",
      archetype: "BAL",
      role: "Supporter",
      str: 54,
      agi: 48,
      sta: 48,
      signatureName: "\u0E42\u0E04\u0E25\u0E19\u0E41\u0E23\u0E48\u0E18\u0E32\u0E15\u0E38\u0E40\u0E22\u0E35\u0E22\u0E27\u0E22\u0E32",
      signatureEffect: {
        type: "buff_def",
        value: 0.15,
        duration: 2,
        chance: 1
      },
      ability: {
        id: "earth_herbal_snout",
        name: "\u0E2A\u0E21\u0E38\u0E19\u0E44\u0E1E\u0E23\u0E1E\u0E2A\u0E38\u0E18\u0E32\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E25\u0E49\u0E32\u0E07 1 \u0E14\u0E35\u0E1A\u0E31\u0E1F\u0E43\u0E2B\u0E49\u0E15\u0E19\u0E40\u0E2D\u0E07 \u0E41\u0E25\u0E30\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 SP +8",
        procChance: 0.55
      },
      defaultSkills: [
        "earth_s",
        "earth_m2",
        "medical_s",
        "medical_m1"
      ],
      preferredRow: "back",
      backlineChance: 0.8,
      customSigMult: 0,
      size: "M",
      tribe: "beast"
    },
    {
      id: "horse",
      name: "\u0E21\u0E49\u0E32",
      rarity: "B",
      element: "fire",
      archetype: "SPD",
      role: "Assassin",
      str: 48,
      agi: 57,
      sta: 46,
      signatureName: "\u0E01\u0E35\u0E1A\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E04\u0E27\u0E1A\u0E1C\u0E48\u0E32\u0E2A\u0E21\u0E23\u0E20\u0E39\u0E21\u0E34",
      signatureEffect: {
        type: "burn",
        duration: 2
      },
      ability: {
        id: "warhorse_gallop",
        name: "\u0E2D\u0E32\u0E0A\u0E32\u0E04\u0E27\u0E1A\u0E17\u0E30\u0E22\u0E32\u0E19\u0E28\u0E36\u0E01",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E1A\u0E31\u0E1F SPD +12% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E42\u0E1A\u0E19\u0E31\u0E2A\u0E14\u0E32\u0E40\u0E21\u0E08\u0E41\u0E23\u0E07\u0E04\u0E27\u0E1A\u0E1B\u0E30\u0E17\u0E30 +10%"
      },
      defaultSkills: [
        "fire_l",
        "fire_m2",
        "martial_m1",
        "martial_s"
      ],
      preferredRow: "mid",
      backlineChance: 0.6,
      size: "L",
      tribe: "beast"
    },
    {
      id: "rat",
      name: "\u0E2B\u0E19\u0E39",
      rarity: "B",
      element: "poison",
      archetype: "SPD",
      role: "Assassin",
      str: 48,
      agi: 57,
      sta: 46,
      signatureName: "\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E17\u0E21\u0E34\u0E2C\u0E01\u0E32\u0E2C\u0E42\u0E23\u0E04",
      signatureEffect: {
        type: "poison",
        duration: 3
      },
      ability: {
        id: "plague_nibble",
        name: "\u0E1F\u0E31\u0E19\u0E41\u0E17\u0E30\u0E41\u0E1E\u0E23\u0E48\u0E40\u0E0A\u0E37\u0E49\u0E2D",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E42\u0E14\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E41\u0E1E\u0E23\u0E48\u0E40\u0E0A\u0E37\u0E49\u0E2D\u0E1E\u0E34\u0E29 1 \u0E0A\u0E31\u0E49\u0E19 (3 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E2B\u0E32\u0E01\u0E28\u0E31\u0E15\u0E23\u0E39\u0E15\u0E34\u0E14\u0E1E\u0E34\u0E29\u0E2D\u0E22\u0E39\u0E48\u0E41\u0E25\u0E49\u0E27 \u0E08\u0E30\u0E01\u0E31\u0E14\u0E01\u0E34\u0E19\u0E15\u0E31\u0E14 SP \u0E28\u0E31\u0E15\u0E23\u0E39\u0E25\u0E07 \u221210 SP"
      },
      defaultSkills: [
        "poison_s",
        "poison_m1",
        "trick_s",
        "martial_s"
      ],
      preferredRow: "mid",
      backlineChance: 0.6,
      size: "S",
      tribe: "beast"
    },
    {
      id: "squirrel",
      name: "\u0E01\u0E23\u0E30\u0E23\u0E2D\u0E01",
      rarity: "B",
      element: "light",
      archetype: "SPD",
      role: "Supporter",
      str: 48,
      agi: 57,
      sta: 46,
      signatureName: "\u0E25\u0E33\u0E41\u0E2A\u0E07\u0E1E\u0E27\u0E07\u0E2B\u0E32\u0E07\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E31\u0E19\u0E19\u0E33\u0E17\u0E31\u0E1E",
      signatureEffect: {
        type: "team_buff_hit_cri",
        target: "all_allies",
        hit: 20,
        cri: 12,
        duration: 2
      },
      ability: {
        id: "solar_stash",
        name: "\u0E1B\u0E23\u0E30\u0E01\u0E32\u0E22\u0E41\u0E2A\u0E07\u0E01\u0E31\u0E01\u0E15\u0E38\u0E19",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E2B\u0E25\u0E1A\u0E01\u0E32\u0E23\u0E42\u0E08\u0E21\u0E15\u0E35\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 \u0E2B\u0E23\u0E37\u0E2D\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E42\u0E14\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 +12 SP \u0E41\u0E25\u0E30\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 +3% Max HP"
      },
      defaultSkills: [
        "light_s",
        "light_m2",
        "medical_m1",
        "catalyst_s"
      ],
      preferredRow: "back",
      backlineChance: 0.25,
      customSigMult: 1.8,
      size: "S",
      tribe: "beast"
    },
    {
      id: "snail",
      name: "\u0E2B\u0E2D\u0E22\u0E17\u0E32\u0E01",
      rarity: "B",
      element: "ice",
      archetype: "DEF",
      role: "Tank",
      str: 36,
      agi: 40,
      sta: 74,
      signatureName: "\u0E40\u0E21\u0E37\u0E2D\u0E01\u0E40\u0E2B\u0E21\u0E31\u0E19\u0E15\u0E4C\u0E04\u0E38\u0E49\u0E21\u0E01\u0E31\u0E19\u0E41\u0E14\u0E19\u0E14\u0E34\u0E19",
      signatureEffect: {
        type: "team_shield_slow",
        target: "all_allies",
        shield: 0.12,
        slowEnemy: 0.15,
        duration: 2
      },
      ability: {
        id: "glacial_mucus",
        name: "\u0E40\u0E21\u0E37\u0E2D\u0E01\u0E19\u0E49\u0E33\u0E41\u0E02\u0E47\u0E07\u0E01\u0E23\u0E30\u0E14\u0E2D\u0E07\u0E2B\u0E34\u0E19",
        description: "\u0E25\u0E14\u0E14\u0E32\u0E40\u0E21\u0E08\u0E08\u0E32\u0E01\u0E01\u0E32\u0E23\u0E42\u0E08\u0E21\u0E15\u0E35\u0E25\u0E07 8% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E17\u0E33\u0E43\u0E2B\u0E49\u0E1C\u0E39\u0E49\u0E42\u0E08\u0E21\u0E15\u0E35\u0E15\u0E34\u0E14\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E2A\u0E42\u0E25\u0E27\u0E4C (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP \u0E15\u0E19\u0E40\u0E2D\u0E07 2% \u0E02\u0E2D\u0E07 Max HP"
      },
      defaultSkills: [
        "ice_s",
        "ice_m2",
        "medical_s",
        "martial_s"
      ],
      preferredRow: "front",
      backlineChance: 0,
      customSigMult: 1.8,
      size: "S",
      tribe: "insect"
    },
    {
      id: "rabbit",
      name: "\u0E01\u0E23\u0E30\u0E15\u0E48\u0E32\u0E22",
      rarity: "B",
      element: "light",
      archetype: "SPD",
      role: "Assassin",
      str: 48,
      agi: 57,
      sta: 46,
      signatureName: "\u0E25\u0E39\u0E01\u0E40\u0E15\u0E30\u0E17\u0E30\u0E22\u0E32\u0E19\u0E41\u0E2A\u0E07\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E31\u0E19",
      signatureEffect: {
        type: "blind",
        duration: 1
      },
      ability: {
        id: "solar_leap",
        name: "\u0E01\u0E49\u0E32\u0E27\u0E01\u0E23\u0E30\u0E42\u0E14\u0E14\u0E41\u0E2A\u0E07\u0E15\u0E30\u0E27\u0E31\u0E19",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E2B\u0E25\u0E1A\u0E2B\u0E25\u0E35\u0E01 FLEE +6 \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E2B\u0E25\u0E1A\u0E01\u0E32\u0E23\u0E42\u0E08\u0E21\u0E15\u0E35\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E1A\u0E31\u0E1F CRI% +15% \u0E41\u0E25\u0E30\u0E44\u0E14\u0E49\u0E40\u0E01\u0E08\u0E17\u0E48\u0E32\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22 +10 \u0E41\u0E15\u0E49\u0E21"
      },
      defaultSkills: [
        "light_s",
        "light_m1",
        "trick_s",
        "martial_s"
      ],
      preferredRow: "mid",
      backlineChance: 0.6,
      size: "S",
      tribe: "beast"
    },
    {
      id: "bat",
      name: "\u0E04\u0E49\u0E32\u0E07\u0E04\u0E32\u0E27",
      rarity: "B",
      element: "dark",
      archetype: "SPD",
      role: "Assassin",
      str: 48,
      agi: 57,
      sta: 46,
      signatureName: "\u0E1D\u0E39\u0E07\u0E04\u0E49\u0E32\u0E07\u0E04\u0E32\u0E27\u0E40\u0E07\u0E32\u0E23\u0E32\u0E15\u0E23\u0E35\u0E01\u0E25\u0E37\u0E19\u0E40\u0E25\u0E37\u0E2D\u0E14",
      signatureEffect: {
        type: "team_blind_drain",
        target: "all_enemies",
        blindChance: 0.35,
        teamHeal: 0.08,
        duration: 1
      },
      ability: {
        id: "vampiric_sonar",
        name: "\u0E04\u0E25\u0E37\u0E48\u0E19\u0E42\u0E0B\u0E19\u0E32\u0E23\u0E4C\u0E14\u0E39\u0E14\u0E42\u0E25\u0E2B\u0E34\u0E15",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E42\u0E14\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E14\u0E39\u0E14\u0E40\u0E25\u0E37\u0E2D\u0E14\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP 5% \u0E02\u0E2D\u0E07 Max HP, \u0E15\u0E31\u0E14 SP \u0E28\u0E31\u0E15\u0E23\u0E39\u0E25\u0E07 \u22128 SP \u0E41\u0E25\u0E30\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 SP \u0E15\u0E19\u0E40\u0E2D\u0E07 +8 SP"
      },
      defaultSkills: [
        "dark_s",
        "dark_m2",
        "trick_m2",
        "medical_s"
      ],
      preferredRow: "back",
      backlineChance: 0.25,
      customSigMult: 1.2,
      size: "S",
      tribe: "predator"
    },
    {
      id: "porcupine",
      name: "\u0E40\u0E21\u0E48\u0E19",
      rarity: "B",
      element: "lightning",
      archetype: "DEF",
      role: "Tank",
      str: 36,
      agi: 40,
      sta: 74,
      signatureName: "\u0E2A\u0E25\u0E31\u0E14\u0E02\u0E19\u0E2B\u0E19\u0E32\u0E21\u0E2D\u0E31\u0E2A\u0E19\u0E35\u0E23\u0E2D\u0E1A\u0E17\u0E34\u0E28",
      signatureEffect: {
        type: "team_stun_def",
        target: "all_enemies",
        stunChance: 0.3,
        def: 0.2,
        duration: 2
      },
      ability: {
        id: "static_quills",
        name: "\u0E02\u0E19\u0E2B\u0E19\u0E32\u0E21\u0E2A\u0E16\u0E34\u0E15\u0E2A\u0E32\u0E22\u0E1F\u0E49\u0E32",
        description: "\u0E25\u0E14\u0E14\u0E32\u0E40\u0E21\u0E08\u0E17\u0E35\u0E48\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E25\u0E07 6% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E2A\u0E30\u0E17\u0E49\u0E2D\u0E19\u0E14\u0E32\u0E40\u0E21\u0E08\u0E01\u0E25\u0E31\u0E1A\u0E44\u0E1B 12% \u0E41\u0E25\u0E30\u0E25\u0E14 DEF \u0E1C\u0E39\u0E49\u0E42\u0E08\u0E21\u0E15\u0E35 10% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
      },
      defaultSkills: [
        "lightning_s",
        "lightning_m2",
        "martial_s",
        "medical_s"
      ],
      preferredRow: "front",
      backlineChance: 0,
      customSigMult: 1.25,
      size: "S",
      tribe: "beast"
    },
    {
      id: "frog",
      name: "\u0E01\u0E1A",
      rarity: "B",
      element: "water",
      archetype: "BAL",
      role: "Controller",
      str: 54,
      agi: 48,
      sta: 48,
      signatureName: "\u0E01\u0E23\u0E30\u0E42\u0E14\u0E14\u0E17\u0E38\u0E48\u0E21\u0E04\u0E25\u0E37\u0E48\u0E19\u0E19\u0E49\u0E33\u0E27\u0E19",
      signatureEffect: {
        type: "slow",
        duration: 2
      },
      ability: {
        id: "sticky_tongue_splash",
        name: "\u0E25\u0E34\u0E49\u0E19\u0E15\u0E27\u0E31\u0E14\u0E27\u0E32\u0E23\u0E35\u0E40\u0E2B\u0E19\u0E35\u0E22\u0E27\u0E2B\u0E19\u0E37\u0E14",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E42\u0E14\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E15\u0E27\u0E31\u0E14\u0E25\u0E34\u0E49\u0E19\u0E14\u0E36\u0E07\u0E08\u0E31\u0E07\u0E2B\u0E27\u0E30\u0E17\u0E33\u0E43\u0E2B\u0E49\u0E28\u0E31\u0E15\u0E23\u0E39\u0E15\u0E34\u0E14\u0E2A\u0E42\u0E25\u0E27\u0E4C (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 SP \u0E15\u0E19\u0E40\u0E2D\u0E07 +10 SP"
      },
      defaultSkills: [
        "water_s",
        "water_m2",
        "trick_s",
        "medical_s"
      ],
      preferredRow: "mid",
      backlineChance: 0.4,
      size: "S",
      tribe: "reptile"
    },
    {
      id: "wolf",
      name: "\u0E2B\u0E21\u0E32\u0E1B\u0E48\u0E32",
      rarity: "A",
      element: "dark",
      archetype: "SPD",
      role: "Assassin",
      str: 51,
      agi: 60,
      sta: 49,
      signatureName: "\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E40\u0E07\u0E32\u0E08\u0E31\u0E19\u0E17\u0E23\u0E32",
      signatureEffect: {
        type: "blind",
        duration: 2
      },
      ability: {
        id: "pack_hunter",
        name: "\u0E2A\u0E31\u0E0D\u0E0A\u0E32\u0E15\u0E0D\u0E32\u0E13\u0E08\u0E48\u0E32\u0E1D\u0E39\u0E07",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E42\u0E2D\u0E01\u0E32\u0E2A\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25 +8% \u0E41\u0E25\u0E30\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E28\u0E31\u0E15\u0E23\u0E39\u0E17\u0E35\u0E48\u0E21\u0E35 HP \u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32 60% \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E17\u0E33\u0E14\u0E32\u0E40\u0E21\u0E08\u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +20%"
      },
      defaultSkills: [
        "dark_l",
        "dark_m1",
        "martial_l",
        "martial_s"
      ],
      preferredRow: "mid",
      backlineChance: 0.6,
      size: "M",
      tribe: "predator"
    },
    {
      id: "turtle",
      name: "\u0E40\u0E15\u0E48\u0E32",
      rarity: "A",
      element: "water",
      archetype: "DEF",
      role: "Tank",
      str: 39,
      agi: 43,
      sta: 79,
      signatureName: "\u0E1B\u0E23\u0E32\u0E01\u0E32\u0E23\u0E01\u0E23\u0E30\u0E14\u0E2D\u0E07\u0E27\u0E32\u0E23\u0E35\u0E04\u0E38\u0E49\u0E21\u0E17\u0E31\u0E1E",
      signatureEffect: {
        type: "team_shield_cleanse",
        target: "all_allies",
        shield: 0.15,
        cleanse: 1,
        duration: 2
      },
      ability: {
        id: "shell_retreat",
        name: "\u0E2B\u0E14\u0E2B\u0E31\u0E27\u0E40\u0E02\u0E49\u0E32\u0E01\u0E23\u0E30\u0E14\u0E2D\u0E07",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 70% \u0E25\u0E14\u0E14\u0E32\u0E40\u0E21\u0E08\u0E25\u0E07 30% \u0E41\u0E25\u0E30\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E40\u0E01\u0E23\u0E32\u0E30 5% \u0E02\u0E2D\u0E07 Max HP (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
      },
      defaultSkills: [
        "water_l",
        "water_m1",
        "medical_l",
        "medical_m2"
      ],
      preferredRow: "front",
      backlineChance: 0,
      customSigMult: 2,
      size: "M",
      tribe: "reptile"
    },
    {
      id: "tiger",
      name: "\u0E40\u0E2A\u0E37\u0E2D",
      rarity: "A",
      element: "fire",
      archetype: "ATK",
      role: "Striker",
      str: 74,
      agi: 48,
      sta: 37,
      signatureName: "\u0E1E\u0E22\u0E31\u0E04\u0E06\u0E4C\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E02\u0E22\u0E49\u0E33",
      signatureEffect: {
        type: "burn",
        duration: 2
      },
      ability: {
        id: "ambush_predator",
        name: "\u0E1E\u0E22\u0E31\u0E04\u0E06\u0E4C\u0E0B\u0E38\u0E48\u0E21\u0E02\u0E22\u0E49\u0E33",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21 CRI% +10% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E28\u0E31\u0E15\u0E23\u0E39\u0E17\u0E35\u0E48\u0E15\u0E34\u0E14\u0E40\u0E1C\u0E32\u0E44\u0E2B\u0E21\u0E49\u0E2B\u0E23\u0E37\u0E2D\u0E15\u0E34\u0E14\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E14\u0E32\u0E40\u0E21\u0E08\u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +18%, \u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30 +15% \u0E41\u0E25\u0E30\u0E44\u0E14\u0E49\u0E40\u0E01\u0E08\u0E17\u0E48\u0E32\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22 +10"
      },
      defaultSkills: [
        "fire_l",
        "fire_m1",
        "martial_l",
        "martial_s"
      ],
      preferredRow: "front",
      backlineChance: 0,
      size: "L",
      tribe: "predator"
    },
    {
      id: "snake",
      name: "\u0E07\u0E39",
      rarity: "A",
      element: "poison",
      archetype: "ATK",
      role: "Striker",
      str: 74,
      agi: 48,
      sta: 37,
      signatureName: "\u0E2D\u0E2A\u0E23\u0E1E\u0E34\u0E29\u0E09\u0E01\u0E1B\u0E25\u0E34\u0E14\u0E0A\u0E35\u0E1E",
      signatureEffect: {
        type: "poison",
        duration: 3
      },
      ability: {
        id: "neurotoxin_fang",
        name: "\u0E1E\u0E34\u0E29\u0E23\u0E49\u0E32\u0E22\u0E0B\u0E36\u0E21\u0E25\u0E36\u0E01",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E42\u0E14\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E41\u0E1E\u0E23\u0E48\u0E1E\u0E34\u0E29 1 \u0E0A\u0E31\u0E49\u0E19 (3 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E2B\u0E32\u0E01\u0E40\u0E1B\u0E49\u0E32\u0E2B\u0E21\u0E32\u0E22\u0E15\u0E34\u0E14\u0E1E\u0E34\u0E29\u0E2D\u0E22\u0E39\u0E48\u0E41\u0E25\u0E49\u0E27\u0E08\u0E30\u0E17\u0E33\u0E14\u0E32\u0E40\u0E21\u0E08\u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +10%"
      },
      defaultSkills: [
        "poison_l",
        "poison_m2",
        "trick_m1",
        "trick_s"
      ],
      preferredRow: "front",
      backlineChance: 0,
      size: "M",
      tribe: "reptile"
    },
    {
      id: "penguin",
      name: "\u0E40\u0E1E\u0E19\u0E01\u0E27\u0E34\u0E19",
      rarity: "A",
      element: "ice",
      archetype: "DEF",
      role: "Tank",
      str: 39,
      agi: 43,
      sta: 79,
      signatureName: "\u0E04\u0E25\u0E37\u0E48\u0E19\u0E2A\u0E44\u0E25\u0E14\u0E4C\u0E20\u0E39\u0E40\u0E02\u0E32\u0E19\u0E49\u0E33\u0E41\u0E02\u0E47\u0E07",
      signatureEffect: {
        type: "freeze",
        duration: 1
      },
      ability: {
        id: "belly_slide_frost",
        name: "\u0E2A\u0E44\u0E25\u0E14\u0E4C\u0E1E\u0E38\u0E07\u0E40\u0E2B\u0E21\u0E31\u0E19\u0E15\u0E4C",
        description: "\u0E25\u0E14\u0E14\u0E32\u0E40\u0E21\u0E08\u0E17\u0E35\u0E48\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E25\u0E07 8% \u0E41\u0E25\u0E30\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E17\u0E33\u0E43\u0E2B\u0E49\u0E1C\u0E39\u0E49\u0E42\u0E08\u0E21\u0E15\u0E35\u0E15\u0E34\u0E14\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E2A\u0E42\u0E25\u0E27\u0E4C (\u0E25\u0E14 SPD 20% \u0E19\u0E32\u0E19 2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
      },
      defaultSkills: [
        "ice_l",
        "ice_m2",
        "medical_l",
        "medical_m1"
      ],
      preferredRow: "front",
      backlineChance: 0,
      size: "M",
      tribe: "avian"
    },
    {
      id: "owl",
      name: "\u0E19\u0E01\u0E2E\u0E39\u0E01",
      rarity: "A",
      element: "psychic",
      archetype: "BAL",
      role: "Controller",
      str: 58,
      agi: 51,
      sta: 51,
      signatureName: "\u0E1E\u0E32\u0E22\u0E38\u0E2A\u0E30\u0E01\u0E14\u0E08\u0E34\u0E15\u0E1B\u0E35\u0E01\u0E23\u0E32\u0E15\u0E23\u0E35",
      signatureEffect: {
        type: "confusion",
        duration: 2,
        chance: 0.5
      },
      ability: {
        id: "night_confusion_gaze",
        name: "\u0E40\u0E19\u0E15\u0E23\u0E23\u0E32\u0E15\u0E23\u0E35\u0E2A\u0E31\u0E1A\u0E2A\u0E19\u0E40\u0E27\u0E2B\u0E32",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E40\u0E23\u0E34\u0E48\u0E21\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E2A\u0E31\u0E1A\u0E2A\u0E19\u0E28\u0E31\u0E15\u0E23\u0E39 \u0E25\u0E14 HIT -15 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E15\u0E31\u0E14\u0E40\u0E01\u0E08\u0E17\u0E48\u0E32\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E28\u0E31\u0E15\u0E23\u0E39 -8 \u0E41\u0E15\u0E49\u0E21",
        procChance: 0.6
      },
      defaultSkills: [
        "psychic_m1",
        "psychic_m2",
        "trick_m1",
        "secret_m2"
      ],
      preferredRow: "back",
      backlineChance: 0.8,
      size: "M",
      tribe: "avian"
    },
    {
      id: "firefly",
      name: "\u0E2B\u0E34\u0E48\u0E07\u0E2B\u0E49\u0E2D\u0E22",
      rarity: "A",
      element: "light",
      archetype: "SPD",
      role: "Controller",
      str: 51,
      agi: 60,
      sta: 49,
      signatureName: "\u0E25\u0E33\u0E41\u0E2A\u0E07\u0E2B\u0E34\u0E48\u0E07\u0E2B\u0E49\u0E2D\u0E22\u0E19\u0E33\u0E17\u0E32\u0E07",
      signatureEffect: {
        type: "shield",
        value: 0.18,
        duration: 2
      },
      ability: {
        id: "bioluminescent_flash",
        name: "\u0E41\u0E2A\u0E07\u0E01\u0E23\u0E30\u0E1E\u0E23\u0E34\u0E1A\u0E25\u0E27\u0E07\u0E15\u0E32",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E17\u0E33\u0E43\u0E2B\u0E49\u0E1C\u0E39\u0E49\u0E42\u0E08\u0E21\u0E15\u0E35\u0E15\u0E34\u0E14\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E15\u0E32\u0E1A\u0E2D\u0E14 (1 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
      },
      defaultSkills: [
        "light_m1",
        "light_m2",
        "trick_s",
        "martial_s"
      ],
      preferredRow: "mid",
      backlineChance: 0.4,
      size: "S",
      tribe: "insect"
    },
    {
      id: "leopard",
      name: "\u0E40\u0E2A\u0E37\u0E2D\u0E14\u0E32\u0E27",
      rarity: "A",
      element: "lightning",
      archetype: "ATK",
      role: "Striker",
      str: 74,
      agi: 48,
      sta: 37,
      signatureName: "\u0E01\u0E23\u0E07\u0E40\u0E25\u0E47\u0E1A\u0E2D\u0E31\u0E2A\u0E19\u0E35\u0E1E\u0E34\u0E06\u0E32\u0E15\u0E04\u0E27\u0E32\u0E21\u0E40\u0E23\u0E47\u0E27\u0E40\u0E2A\u0E35\u0E22\u0E07",
      signatureEffect: {
        type: "stun",
        duration: 1
      },
      ability: {
        id: "thunder_sprint",
        name: "\u0E2A\u0E1B\u0E23\u0E34\u0E19\u0E15\u0E4C\u0E2A\u0E32\u0E22\u0E1F\u0E49\u0E32\u0E41\u0E25\u0E1A",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21 SPD \u0E1E\u0E37\u0E49\u0E19\u0E10\u0E32\u0E19 +8 \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E1A\u0E31\u0E1F CRI% +12% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19), \u0E42\u0E1A\u0E19\u0E31\u0E2A\u0E14\u0E32\u0E40\u0E21\u0E08 +12% \u0E41\u0E25\u0E30\u0E40\u0E23\u0E48\u0E07\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22 +8 \u0E41\u0E15\u0E49\u0E21"
      },
      defaultSkills: [
        "lightning_l",
        "lightning_m1",
        "martial_m1",
        "catalyst_s"
      ],
      preferredRow: "front",
      backlineChance: 0,
      size: "M",
      tribe: "predator"
    },
    {
      id: "pangolin",
      name: "\u0E15\u0E31\u0E27\u0E19\u0E34\u0E48\u0E21",
      rarity: "A",
      element: "earth",
      archetype: "DEF",
      role: "Tank",
      str: 39,
      agi: 43,
      sta: 79,
      signatureName: "\u0E25\u0E39\u0E01\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E1E\u0E2A\u0E38\u0E18\u0E32\u0E01\u0E27\u0E32\u0E14\u0E41\u0E19\u0E27\u0E23\u0E1A",
      signatureEffect: {
        type: "cleave_slow_shield",
        target: "front_enemies",
        spd: 0.25,
        shield: 0.2,
        duration: 2
      },
      ability: {
        id: "iron_scale_curl",
        name: "\u0E21\u0E49\u0E27\u0E19\u0E15\u0E31\u0E27\u0E40\u0E01\u0E23\u0E32\u0E30\u0E40\u0E01\u0E25\u0E47\u0E14\u0E1B\u0E10\u0E1E\u0E35",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E1A\u0E25\u0E47\u0E2D\u0E01 Block +8% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E25\u0E14\u0E14\u0E32\u0E40\u0E21\u0E08\u0E25\u0E07 18% \u0E41\u0E25\u0E30\u0E2A\u0E30\u0E17\u0E49\u0E2D\u0E19\u0E14\u0E32\u0E40\u0E21\u0E08\u0E01\u0E25\u0E31\u0E1A\u0E44\u0E1B 10%"
      },
      defaultSkills: [
        "earth_l",
        "earth_m1",
        "martial_m2",
        "medical_s"
      ],
      preferredRow: "front",
      backlineChance: 0,
      customSigMult: 1.65,
      size: "M",
      tribe: "beast"
    },
    {
      id: "deer",
      name: "\u0E01\u0E27\u0E32\u0E07",
      rarity: "A",
      element: "plant",
      archetype: "BAL",
      role: "Supporter",
      str: 58,
      agi: 51,
      sta: 51,
      signatureName: "\u0E40\u0E02\u0E32\u0E01\u0E27\u0E32\u0E07\u0E28\u0E31\u0E01\u0E14\u0E34\u0E4C\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C\u0E1E\u0E34\u0E17\u0E31\u0E01\u0E29\u0E4C\u0E44\u0E1E\u0E23",
      signatureEffect: {
        type: "team_heal_shield_sp",
        target: "all_allies",
        heal: 0.12,
        shield: 0.15,
        sp: 15,
        duration: 2
      },
      ability: {
        id: "antler_blessing",
        name: "\u0E1E\u0E23\u0E41\u0E2B\u0E48\u0E07\u0E40\u0E02\u0E32\u0E1E\u0E24\u0E01\u0E29\u0E32\u0E2A\u0E27\u0E23\u0E23\u0E04\u0E4C",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP 3.5% \u0E02\u0E2D\u0E07 Max HP, \u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 +10 SP \u0E41\u0E25\u0E30\u0E25\u0E49\u0E32\u0E07\u0E14\u0E35\u0E1A\u0E31\u0E1F\u0E15\u0E19\u0E40\u0E2D\u0E07 1 \u0E2A\u0E16\u0E32\u0E19\u0E30"
      },
      defaultSkills: [
        "plant_m1",
        "plant_m2",
        "medical_m1",
        "medical_l"
      ],
      preferredRow: "back",
      backlineChance: 0.25,
      customSigMult: 0,
      size: "M",
      tribe: "beast"
    },
    {
      id: "eagle",
      name: "\u0E2D\u0E34\u0E19\u0E17\u0E23\u0E35",
      rarity: "S",
      element: "lightning",
      archetype: "SPD",
      role: "Assassin",
      str: 54,
      agi: 65,
      sta: 52,
      signatureName: "\u0E2A\u0E32\u0E22\u0E1F\u0E49\u0E32\u0E42\u0E09\u0E1A\u0E40\u0E27\u0E2B\u0E32",
      signatureEffect: {
        type: "stun",
        duration: 1
      },
      ability: {
        id: "hawk_eye",
        name: "\u0E2A\u0E32\u0E22\u0E15\u0E32\u0E40\u0E2B\u0E22\u0E35\u0E48\u0E22\u0E27\u0E40\u0E27\u0E2B\u0E32",
        description: "\u0E44\u0E21\u0E48\u0E15\u0E34\u0E14\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E15\u0E32\u0E1A\u0E2D\u0E14 (Blind) \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E40\u0E1B\u0E49\u0E32\u0E2B\u0E21\u0E32\u0E22\u0E17\u0E35\u0E48 SPD \u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32\u0E15\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E44\u0E14\u0E49 CRI% +10% \u0E41\u0E25\u0E30\u0E42\u0E1A\u0E19\u0E31\u0E2A\u0E14\u0E32\u0E40\u0E21\u0E08 +30%"
      },
      defaultSkills: [
        "lightning_l",
        "lightning_m1",
        "martial_l",
        "martial_s"
      ],
      preferredRow: "mid",
      backlineChance: 0.6,
      size: "M",
      tribe: "avian"
    },
    {
      id: "rhino",
      name: "\u0E41\u0E23\u0E14",
      rarity: "S",
      element: "earth",
      archetype: "DEF",
      role: "Tank",
      str: 41,
      agi: 46,
      sta: 84,
      signatureName: "\u0E1B\u0E23\u0E32\u0E01\u0E32\u0E23\u0E2B\u0E34\u0E19\u0E16\u0E25\u0E48\u0E21\u0E17\u0E25\u0E32\u0E22",
      signatureEffect: {
        type: "stone_curse",
        duration: 1,
        chance: 0.65
      },
      ability: {
        id: "horn_counter",
        name: "\u0E40\u0E01\u0E23\u0E32\u0E30\u0E2A\u0E30\u0E17\u0E49\u0E2D\u0E19\u0E41\u0E23\u0E07\u0E1B\u0E30\u0E17\u0E30",
        description: "\u0E25\u0E14\u0E14\u0E32\u0E40\u0E21\u0E08\u0E17\u0E35\u0E48\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E25\u0E07 6% \u0E41\u0E25\u0E30\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E2A\u0E30\u0E17\u0E49\u0E2D\u0E19\u0E14\u0E32\u0E40\u0E21\u0E08\u0E01\u0E25\u0E31\u0E1A\u0E44\u0E1B\u0E2B\u0E32\u0E1C\u0E39\u0E49\u0E42\u0E08\u0E21\u0E15\u0E35 12% \u0E02\u0E2D\u0E07\u0E14\u0E32\u0E40\u0E21\u0E08\u0E17\u0E35\u0E48\u0E17\u0E33\u0E44\u0E14\u0E49"
      },
      defaultSkills: [
        "earth_l",
        "earth_m2",
        "martial_l",
        "martial_m1"
      ],
      preferredRow: "front",
      backlineChance: 0,
      size: "L",
      tribe: "beast"
    },
    {
      id: "lion",
      name: "\u0E2A\u0E34\u0E07\u0E42\u0E15",
      rarity: "S",
      element: "plant",
      archetype: "ATK",
      role: "Striker",
      str: 79,
      agi: 52,
      sta: 40,
      signatureName: "\u0E04\u0E33\u0E23\u0E32\u0E21\u0E23\u0E32\u0E0A\u0E31\u0E19\u0E22\u0E4C\u0E1B\u0E25\u0E38\u0E01\u0E02\u0E27\u0E31\u0E0D",
      signatureEffect: {
        type: "team_buff_atk_spd",
        target: "all_allies",
        atk: 0.2,
        spd: 0.15,
        duration: 2
      },
      ability: {
        id: "kings_majesty",
        name: "\u0E28\u0E31\u0E01\u0E14\u0E34\u0E4C\u0E28\u0E23\u0E35\u0E40\u0E08\u0E49\u0E32\u0E1B\u0E48\u0E32",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP 3.5% \u0E02\u0E2D\u0E07 Max HP \u0E41\u0E25\u0E30\u0E02\u0E48\u0E21\u0E02\u0E27\u0E31\u0E0D\u0E25\u0E14 ATK \u0E28\u0E31\u0E15\u0E23\u0E39 15% (1 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)",
        procChance: 0.6
      },
      defaultSkills: [
        "plant_l",
        "plant_aoe",
        "martial_l",
        "martial_aoe"
      ],
      preferredRow: "front",
      backlineChance: 0,
      customSigMult: 2.6,
      size: "L",
      tribe: "predator"
    },
    {
      id: "fox",
      name: "\u0E08\u0E34\u0E49\u0E07\u0E08\u0E2D\u0E01",
      rarity: "S",
      element: "fire",
      archetype: "BAL",
      role: "Striker",
      str: 62,
      agi: 55,
      sta: 55,
      signatureName: "\u0E23\u0E30\u0E1A\u0E33\u0E25\u0E39\u0E01\u0E44\u0E1F\u0E40\u0E01\u0E49\u0E32\u0E21\u0E32\u0E22\u0E32",
      signatureEffect: {
        type: "burn",
        duration: 2
      },
      ability: {
        id: "kitsune_illusion",
        name: "\u0E21\u0E32\u0E22\u0E32\u0E08\u0E34\u0E49\u0E07\u0E08\u0E2D\u0E01\u0E40\u0E1E\u0E25\u0E34\u0E07",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E2B\u0E25\u0E1A\u0E2B\u0E25\u0E35\u0E01 FLEE +5 \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E42\u0E14\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 45% \u0E25\u0E48\u0E2D\u0E2B\u0E25\u0E2D\u0E01\u0E25\u0E14\u0E40\u0E01\u0E08\u0E17\u0E48\u0E32\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E28\u0E31\u0E15\u0E23\u0E39 5 \u0E41\u0E15\u0E49\u0E21 \u0E41\u0E25\u0E30\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E42\u0E1A\u0E19\u0E31\u0E2A\u0E14\u0E32\u0E40\u0E21\u0E08 +6%"
      },
      defaultSkills: [
        "fire_l",
        "fire_s",
        "trick_m1",
        "trick_s"
      ],
      preferredRow: "front",
      backlineChance: 0,
      size: "M",
      tribe: "predator"
    },
    {
      id: "grizzly",
      name: "\u0E2B\u0E21\u0E35\u0E01\u0E23\u0E34\u0E2A\u0E25\u0E35\u0E48",
      rarity: "S",
      element: "earth",
      archetype: "ATK",
      role: "Striker",
      str: 79,
      agi: 52,
      sta: 40,
      signatureName: "\u0E2D\u0E38\u0E49\u0E07\u0E15\u0E35\u0E19\u0E01\u0E23\u0E34\u0E2A\u0E25\u0E35\u0E48\u0E16\u0E25\u0E48\u0E21\u0E1C\u0E32",
      signatureEffect: {
        type: "slow",
        duration: 2,
        chance: 0.7
      },
      ability: {
        id: "grizzly_berserk",
        name: "\u0E1E\u0E22\u0E31\u0E04\u0E06\u0E4C\u0E2B\u0E21\u0E35\u0E04\u0E25\u0E31\u0E48\u0E07\u0E1E\u0E2A\u0E38\u0E18\u0E32",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35\u0E02\u0E13\u0E30 HP \u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32 65% \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E40\u0E02\u0E49\u0E32\u0E2A\u0E39\u0E48\u0E2A\u0E20\u0E32\u0E27\u0E30\u0E04\u0E25\u0E31\u0E48\u0E07\u0E28\u0E36\u0E01 (Berserk: ATK+30%, SPD+20%, DEF-20%, HIT-10, 2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP 5% Max HP",
        procChance: 0.65
      },
      defaultSkills: [
        "earth_m1",
        "earth_l",
        "martial_m2",
        "martial_l"
      ],
      preferredRow: "front",
      backlineChance: 0.2,
      size: "L",
      tribe: "predator"
    },
    {
      id: "mantis",
      name: "\u0E41\u0E21\u0E19\u0E15\u0E34\u0E2A",
      rarity: "S",
      element: "lightning",
      archetype: "ATK",
      role: "Striker",
      str: 79,
      agi: 52,
      sta: 40,
      signatureName: "\u0E40\u0E1E\u0E25\u0E07\u0E40\u0E04\u0E35\u0E22\u0E27\u0E2D\u0E31\u0E2A\u0E19\u0E35\u0E2A\u0E31\u0E07\u0E2B\u0E32\u0E23",
      signatureEffect: {
        type: "debuff_def",
        value: 0.3,
        duration: 2
      },
      ability: {
        id: "twin_scythe_strike",
        name: "\u0E40\u0E04\u0E35\u0E22\u0E27\u0E04\u0E39\u0E48\u0E1C\u0E48\u0E32\u0E2A\u0E32\u0E22\u0E1F\u0E49\u0E32",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30 AB +8% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E1F\u0E31\u0E19\u0E0B\u0E49\u0E33\u0E08\u0E38\u0E14\u0E15\u0E32\u0E22 \u0E44\u0E14\u0E49 CRI% +8% \u0E41\u0E25\u0E30\u0E42\u0E1A\u0E19\u0E31\u0E2A\u0E14\u0E32\u0E40\u0E21\u0E08 +10%"
      },
      defaultSkills: [
        "lightning_l",
        "lightning_m1",
        "martial_l",
        "martial_m1"
      ],
      preferredRow: "front",
      backlineChance: 0.25,
      size: "S",
      tribe: "insect"
    },
    {
      id: "hornet",
      name: "\u0E2E\u0E2D\u0E23\u0E4C\u0E40\u0E19\u0E2A",
      rarity: "S",
      element: "poison",
      archetype: "ATK",
      role: "Striker",
      str: 79,
      agi: 52,
      sta: 40,
      signatureName: "\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E43\u0E19\u0E21\u0E23\u0E13\u0E30\u0E2A\u0E31\u0E07\u0E2B\u0E32\u0E23\u0E23\u0E31\u0E07",
      signatureEffect: {
        type: "poison",
        stacks: 2,
        duration: 3
      },
      ability: {
        id: "neurotoxic_stinger",
        name: "\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E43\u0E19\u0E1E\u0E34\u0E29\u0E2D\u0E31\u0E21\u0E1E\u0E32\u0E15",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E40\u0E1B\u0E49\u0E32\u0E2B\u0E21\u0E32\u0E22\u0E17\u0E35\u0E48\u0E15\u0E34\u0E14\u0E1E\u0E34\u0E29\u0E2D\u0E22\u0E39\u0E48\u0E41\u0E25\u0E49\u0E27 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E40\u0E1E\u0E34\u0E48\u0E21\u0E14\u0E32\u0E40\u0E21\u0E08 +18%, \u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30 AB +15% \u0E41\u0E25\u0E30\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E09\u0E35\u0E14\u0E1E\u0E34\u0E29\u0E1B\u0E23\u0E30\u0E2A\u0E32\u0E17\u0E17\u0E33\u0E43\u0E2B\u0E49\u0E28\u0E31\u0E15\u0E23\u0E39\u0E15\u0E34\u0E14\u0E2D\u0E31\u0E21\u0E1E\u0E32\u0E15 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
      },
      defaultSkills: [
        "poison_l",
        "poison_m2",
        "catalyst_m1",
        "martial_m2"
      ],
      preferredRow: "front",
      backlineChance: 0,
      size: "S",
      tribe: "insect"
    },
    {
      id: "peacock",
      name: "\u0E19\u0E01\u0E22\u0E39\u0E07",
      rarity: "S",
      element: "psychic",
      archetype: "BAL",
      role: "Controller",
      str: 62,
      agi: 55,
      sta: 55,
      signatureName: "\u0E23\u0E33\u0E41\u0E1E\u0E19\u0E41\u0E2A\u0E07\u0E2A\u0E30\u0E01\u0E14\u0E2A\u0E21\u0E23\u0E20\u0E39\u0E21\u0E34",
      signatureEffect: {
        type: "team_debuff_atk_confusion",
        target: "all_enemies",
        atk: 0.2,
        confusion: 1,
        duration: 2
      },
      ability: {
        id: "dazzling_plume",
        name: "\u0E23\u0E33\u0E41\u0E1E\u0E19\u0E2B\u0E32\u0E07\u0E2A\u0E30\u0E01\u0E14\u0E20\u0E1E",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E25\u0E14 ATK \u0E28\u0E31\u0E15\u0E23\u0E39 12% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E2B\u0E32\u0E01\u0E28\u0E31\u0E15\u0E23\u0E39\u0E15\u0E34\u0E14\u0E2A\u0E31\u0E1A\u0E2A\u0E19\u0E2B\u0E23\u0E37\u0E2D\u0E15\u0E32\u0E1A\u0E2D\u0E14 \u0E08\u0E30\u0E17\u0E33\u0E14\u0E32\u0E40\u0E21\u0E08\u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +18%"
      },
      defaultSkills: [
        "psychic_l",
        "psychic_m1",
        "catalyst_m1",
        "trick_m1"
      ],
      preferredRow: "mid",
      backlineChance: 0.4,
      customSigMult: 1.8,
      size: "M",
      tribe: "avian"
    },
    {
      id: "sea_lion",
      name: "\u0E2A\u0E34\u0E07\u0E42\u0E15\u0E17\u0E30\u0E40\u0E25",
      rarity: "S",
      element: "ice",
      archetype: "BAL",
      role: "Controller",
      str: 62,
      agi: 55,
      sta: 55,
      signatureName: "\u0E2A\u0E36\u0E19\u0E32\u0E21\u0E34\u0E19\u0E49\u0E33\u0E41\u0E02\u0E47\u0E07\u0E16\u0E25\u0E48\u0E21\u0E2A\u0E21\u0E23\u0E20\u0E39\u0E21\u0E34",
      signatureEffect: {
        type: "team_slow_freeze",
        target: "all_enemies",
        freezeChance: 0.4,
        shield: 0.12,
        duration: 2
      },
      ability: {
        id: "polar_roar",
        name: "\u0E04\u0E25\u0E37\u0E48\u0E19\u0E04\u0E33\u0E23\u0E32\u0E21\u0E40\u0E2B\u0E21\u0E31\u0E19\u0E15\u0E4C\u0E02\u0E31\u0E49\u0E27\u0E42\u0E25\u0E01",
        description: "\u0E25\u0E14\u0E14\u0E32\u0E40\u0E21\u0E08\u0E17\u0E35\u0E48\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A 8% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E40\u0E1B\u0E49\u0E32\u0E2B\u0E21\u0E32\u0E22\u0E17\u0E35\u0E48\u0E15\u0E34\u0E14\u0E2A\u0E42\u0E25\u0E27\u0E4C\u0E2B\u0E23\u0E37\u0E2D\u0E41\u0E0A\u0E48\u0E41\u0E02\u0E47\u0E07 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E17\u0E33\u0E14\u0E32\u0E40\u0E21\u0E08\u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +18% \u0E41\u0E25\u0E30\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E17\u0E33\u0E43\u0E2B\u0E49\u0E40\u0E1B\u0E49\u0E32\u0E2B\u0E21\u0E32\u0E22\u0E15\u0E34\u0E14\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E41\u0E0A\u0E48\u0E41\u0E02\u0E47\u0E07 (1 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
      },
      defaultSkills: [
        "ice_l",
        "ice_m1",
        "martial_m2",
        "catalyst_m1"
      ],
      preferredRow: "mid",
      backlineChance: 0.4,
      customSigMult: 1.85,
      size: "L",
      tribe: "aquatic"
    },
    {
      id: "black_panther",
      name: "\u0E40\u0E2A\u0E37\u0E2D\u0E14\u0E33",
      rarity: "S",
      element: "dark",
      archetype: "ATK",
      role: "Striker",
      str: 79,
      agi: 52,
      sta: 40,
      signatureName: "\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E17\u0E21\u0E34\u0E2C\u0E02\u0E22\u0E49\u0E33\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13",
      signatureEffect: {
        type: "blind",
        duration: 1
      },
      ability: {
        id: "shadow_predator",
        name: "\u0E19\u0E31\u0E01\u0E25\u0E48\u0E32\u0E44\u0E23\u0E49\u0E40\u0E07\u0E32\u0E41\u0E2B\u0E48\u0E07\u0E23\u0E31\u0E15\u0E15\u0E34\u0E01\u0E32\u0E25",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21 CRI% +10% \u0E41\u0E25\u0E30\u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30 AB +10% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E17\u0E33\u0E14\u0E32\u0E40\u0E21\u0E08\u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +16% \u0E41\u0E25\u0E30\u0E14\u0E39\u0E14\u0E40\u0E25\u0E37\u0E2D\u0E14 12% \u0E02\u0E2D\u0E07\u0E14\u0E32\u0E40\u0E21\u0E08\u0E17\u0E35\u0E48\u0E17\u0E33\u0E44\u0E14\u0E49"
      },
      defaultSkills: [
        "dark_l",
        "dark_m1",
        "martial_l",
        "martial_m1"
      ],
      preferredRow: "mid",
      backlineChance: 0.6,
      size: "M",
      tribe: "predator"
    },
    {
      id: "shark",
      name: "\u0E09\u0E25\u0E32\u0E21",
      rarity: "S",
      element: "water",
      archetype: "ATK",
      role: "Striker",
      str: 79,
      agi: 52,
      sta: 40,
      signatureName: "\u0E02\u0E32\u0E01\u0E23\u0E23\u0E44\u0E01\u0E23\u0E09\u0E25\u0E32\u0E21\u0E02\u0E32\u0E27\u0E02\u0E22\u0E49\u0E33\u0E2A\u0E21\u0E38\u0E17\u0E23",
      signatureEffect: {
        type: "bleed",
        duration: 2
      },
      ability: {
        id: "blood_frenzy",
        name: "\u0E04\u0E25\u0E31\u0E48\u0E07\u0E01\u0E25\u0E34\u0E48\u0E19\u0E04\u0E32\u0E27\u0E40\u0E25\u0E37\u0E2D\u0E14\u0E21\u0E2B\u0E32\u0E2A\u0E21\u0E38\u0E17\u0E23",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E40\u0E1E\u0E34\u0E48\u0E21\u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30 AB +15% \u0E41\u0E25\u0E30\u0E1A\u0E31\u0E1F ATK +12% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \xB7 \u0E2B\u0E32\u0E01\u0E28\u0E31\u0E15\u0E23\u0E39\u0E21\u0E35 HP \u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32 65% \u0E08\u0E30\u0E17\u0E33\u0E14\u0E32\u0E40\u0E21\u0E08\u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +18%"
      },
      defaultSkills: [
        "water_l",
        "water_m1",
        "martial_l",
        "catalyst_m1"
      ],
      preferredRow: "front",
      backlineChance: 0,
      size: "L",
      tribe: "aquatic"
    },
    {
      id: "falcon",
      name: "\u0E40\u0E2B\u0E22\u0E35\u0E48\u0E22\u0E27\u0E40\u0E1E\u0E40\u0E23\u0E01\u0E23\u0E34\u0E19",
      rarity: "S",
      element: "wind",
      archetype: "SPD",
      role: "Assassin",
      str: 54,
      agi: 65,
      sta: 52,
      signatureName: "\u0E1E\u0E32\u0E22\u0E38\u0E42\u0E09\u0E1A\u0E40\u0E1E\u0E40\u0E23\u0E01\u0E23\u0E34\u0E19\u0E1C\u0E48\u0E32\u0E40\u0E27\u0E2B\u0E32",
      signatureEffect: {
        type: "buff_spd",
        value: 0.2,
        duration: 2
      },
      ability: {
        id: "supersonic_dive",
        name: "\u0E14\u0E34\u0E48\u0E07\u0E40\u0E27\u0E2B\u0E32\u0E40\u0E2B\u0E19\u0E37\u0E2D\u0E04\u0E27\u0E32\u0E21\u0E40\u0E23\u0E47\u0E27\u0E40\u0E2A\u0E35\u0E22\u0E07",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21 SPD \u0E1E\u0E37\u0E49\u0E19\u0E10\u0E32\u0E19 +6 \u0E41\u0E25\u0E30 HIT +8 \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E40\u0E1B\u0E49\u0E32\u0E2B\u0E21\u0E32\u0E22\u0E17\u0E35\u0E48\u0E21\u0E35 SPD \u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32\u0E15\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E17\u0E33\u0E14\u0E32\u0E40\u0E21\u0E08\u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +18% \u0E41\u0E25\u0E30\u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30 AB +12%"
      },
      defaultSkills: [
        "wind_l",
        "wind_m1",
        "martial_l",
        "catalyst_m1"
      ],
      preferredRow: "front",
      backlineChance: 0.3,
      size: "M",
      tribe: "avian"
    },
    {
      id: "azure_dragon",
      name: "\u0E21\u0E31\u0E07\u0E01\u0E23\u0E1F\u0E49\u0E32",
      rarity: "SS",
      element: "light",
      archetype: "DRAGON",
      role: "Assassin",
      str: 69,
      agi: 64,
      sta: 49,
      signatureName: "\u0E21\u0E2B\u0E32\u0E17\u0E31\u0E13\u0E11\u0E4C\u0E2A\u0E27\u0E23\u0E23\u0E04\u0E4C\u0E2D\u0E31\u0E2A\u0E19\u0E35\u0E1A\u0E32\u0E15\u0E21\u0E31\u0E07\u0E01\u0E23\u0E28\u0E31\u0E01\u0E14\u0E34\u0E4C\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C",
      signatureEffect: {
        type: "chain_buff_spd_cri",
        target: "all_allies",
        chainDmg: 1.2,
        spd: 0.2,
        cri: 15,
        duration: 2
      },
      ability: {
        id: "celestial_scales",
        name: "\u0E40\u0E01\u0E25\u0E47\u0E14\u0E21\u0E31\u0E07\u0E01\u0E23\u0E2A\u0E27\u0E23\u0E23\u0E04\u0E4C",
        description: "\u0E40\u0E23\u0E34\u0E48\u0E21\u0E44\u0E1F\u0E15\u0E4C\u0E14\u0E49\u0E27\u0E22\u0E40\u0E01\u0E23\u0E32\u0E30 30% \u0E02\u0E2D\u0E07 Max HP \xB7 \u0E25\u0E14\u0E14\u0E32\u0E40\u0E21\u0E08\u0E17\u0E35\u0E48\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A 12% \u0E41\u0E25\u0E30\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E42\u0E14\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E44\u0E14\u0E49\u0E1A\u0E31\u0E1F ATK/SPD +10% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
      },
      defaultSkills: [
        "light_l",
        "light_m1",
        "catalyst_l",
        "catalyst_m1"
      ],
      preferredRow: "mid",
      backlineChance: 0.6,
      customSigMult: 3.5,
      size: "L",
      tribe: "reptile"
    },
    {
      id: "naga",
      name: "\u0E1E\u0E0D\u0E32\u0E19\u0E32\u0E04",
      rarity: "SS",
      element: "water",
      archetype: "NAGA",
      role: "Tank",
      str: 43,
      agi: 39,
      sta: 100,
      customMultipliers: {
        hp: 1.2,
        def: 0.5
      },
      signatureName: "\u0E21\u0E2B\u0E32\u0E2A\u0E21\u0E38\u0E17\u0E23\u0E19\u0E32\u0E04\u0E23\u0E32\u0E0A\u0E01\u0E25\u0E37\u0E19\u0E21\u0E2B\u0E32\u0E1E\u0E34\u0E20\u0E1E",
      signatureEffect: {
        type: "team_flood_shield",
        target: "all_enemies",
        gaugeDrain: 20,
        teamShield: 0.2,
        duration: 2
      },
      ability: {
        id: "immortal_serpent",
        name: "\u0E40\u0E01\u0E25\u0E47\u0E14\u0E19\u0E32\u0E04\u0E23\u0E32\u0E0A\u0E2D\u0E21\u0E15\u0E30",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP 4.5% \u0E02\u0E2D\u0E07 Max HP \u0E41\u0E25\u0E30\u0E40\u0E21\u0E37\u0E48\u0E2D HP \u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32 50% \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 75% \u0E25\u0E14\u0E14\u0E32\u0E40\u0E21\u0E08\u0E17\u0E35\u0E48\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E25\u0E07 18%"
      },
      defaultSkills: [
        "water_l",
        "water_m2",
        "medical_l",
        "medical_m1"
      ],
      preferredRow: "front",
      backlineChance: 0,
      customSigMult: 2,
      size: "L",
      tribe: "reptile"
    },
    {
      id: "behemoth",
      name: "\u0E40\u0E1A\u0E2E\u0E35\u0E21\u0E2D\u0E18",
      rarity: "SS",
      element: "earth",
      archetype: "BEHEMOTH",
      role: "Striker",
      str: 92,
      agi: 36,
      sta: 54,
      customMultipliers: {
        hp: 1.05,
        atk: 1.05
      },
      signatureName: "\u0E1E\u0E2A\u0E38\u0E18\u0E32\u0E01\u0E31\u0E21\u0E1B\u0E19\u0E32\u0E17\u0E16\u0E25\u0E48\u0E21\u0E42\u0E25\u0E01\u0E31\u0E19\u0E15\u0E23\u0E4C",
      signatureEffect: {
        type: "armor_break_and_stun",
        target: "enemy",
        duration: 1,
        defRedPct: 0.3,
        chance: 0.85
      },
      ability: {
        id: "colossal_tremor",
        name: "\u0E1E\u0E2A\u0E38\u0E18\u0E32\u0E2A\u0E30\u0E40\u0E17\u0E37\u0E2D\u0E19\u0E40\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E25\u0E31\u0E48\u0E19",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30 (AB) +15% \u0E41\u0E25\u0E30\u0E15\u0E49\u0E32\u0E19\u0E17\u0E32\u0E19\u0E2A\u0E15\u0E31\u0E19\u0E16\u0E32\u0E27\u0E23 \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25 \u0E08\u0E30\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E04\u0E25\u0E37\u0E48\u0E19\u0E01\u0E23\u0E30\u0E41\u0E17\u0E01\u0E41\u0E1C\u0E48\u0E19\u0E14\u0E34\u0E19\u0E44\u0E2B\u0E27\u0E17\u0E33\u0E14\u0E32\u0E40\u0E21\u0E08 25% ATK \u0E43\u0E2A\u0E48\u0E28\u0E31\u0E15\u0E23\u0E39\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14"
      },
      defaultSkills: [
        "earth_l",
        "earth_m2",
        "martial_l",
        "catalyst_l"
      ],
      preferredRow: "front",
      backlineChance: 0,
      customSigMult: 4.5,
      size: "L",
      tribe: "spirit"
    },
    {
      id: "leviathan",
      name: "\u0E40\u0E25\u0E40\u0E27\u0E35\u0E22\u0E18\u0E32\u0E19",
      rarity: "SS",
      element: "water",
      archetype: "LEVIATHAN",
      role: "Striker",
      str: 88,
      agi: 42,
      sta: 52,
      customMultipliers: {
        hp: 1.05,
        atk: 1.05
      },
      signatureName: "\u0E21\u0E2B\u0E32\u0E2A\u0E36\u0E19\u0E32\u0E21\u0E34\u0E01\u0E25\u0E37\u0E19\u0E2A\u0E21\u0E38\u0E17\u0E23",
      signatureEffect: {
        type: "dispel_and_sp_drain",
        target: "enemy",
        count: 1,
        value: 25,
        chance: 0.85
      },
      ability: {
        id: "oceanic_surge",
        name: "\u0E08\u0E49\u0E32\u0E27\u0E04\u0E25\u0E31\u0E48\u0E07\u0E2A\u0E21\u0E38\u0E17\u0E23",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D SP \u0E02\u0E2D\u0E07\u0E15\u0E19\u0E40\u0E2D\u0E07\u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32 50% \u0E2A\u0E01\u0E34\u0E25\u0E18\u0E32\u0E15\u0E38\u0E19\u0E49\u0E33\u0E08\u0E30\u0E23\u0E38\u0E19\u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +20% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E28\u0E31\u0E15\u0E23\u0E39\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 40% \u0E17\u0E35\u0E48\u0E08\u0E30\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 SP +15 \u0E43\u0E2B\u0E49\u0E41\u0E01\u0E48\u0E15\u0E19\u0E40\u0E2D\u0E07"
      },
      defaultSkills: [
        "water_l",
        "water_m1",
        "martial_l",
        "catalyst_l"
      ],
      preferredRow: "front",
      backlineChance: 0,
      customSigMult: 4.3,
      size: "L",
      tribe: "aquatic"
    },
    {
      id: "garuda",
      name: "\u0E1E\u0E0D\u0E32\u0E04\u0E23\u0E38\u0E11",
      rarity: "SS",
      element: "wind",
      archetype: "GARUDA",
      role: "Striker",
      str: 89,
      agi: 47,
      sta: 46,
      customMultipliers: {
        hp: 1.05,
        atk: 1.05
      },
      signatureName: "\u0E27\u0E32\u0E22\u0E38\u0E2A\u0E25\u0E32\u0E15\u0E31\u0E19\u0E09\u0E35\u0E01\u0E19\u0E20\u0E32",
      signatureEffect: {
        type: "bleed",
        duration: 2,
        chance: 0.9
      },
      ability: {
        id: "sky_rending_talons",
        name: "\u0E01\u0E23\u0E07\u0E40\u0E25\u0E47\u0E1A\u0E40\u0E27\u0E2B\u0E32\u0E2A\u0E31\u0E07\u0E2B\u0E32\u0E23",
        description: "\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25 CRI +12% \u0E41\u0E25\u0E30\u0E04\u0E27\u0E32\u0E21\u0E40\u0E2A\u0E35\u0E22\u0E2B\u0E32\u0E22\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25 CriDmg +25% \xB7 \u0E21\u0E35\u0E20\u0E39\u0E21\u0E34\u0E04\u0E38\u0E49\u0E21\u0E01\u0E31\u0E19\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E15\u0E23\u0E36\u0E07\u0E23\u0E48\u0E32\u0E07 (Root) \u0E41\u0E25\u0E30\u0E2A\u0E42\u0E25\u0E27\u0E4C (Slow) 100%"
      },
      defaultSkills: [
        "wind_l",
        "wind_m1",
        "martial_l",
        "catalyst_l"
      ],
      preferredRow: "front",
      backlineChance: 0,
      customSigMult: 4.4,
      size: "L",
      tribe: "avian"
    },
    {
      id: "thunderbird",
      name: "\u0E18\u0E31\u0E19\u0E40\u0E14\u0E2D\u0E23\u0E4C\u0E40\u0E1A\u0E34\u0E23\u0E4C\u0E14",
      rarity: "SS",
      element: "lightning",
      archetype: "THUNDERBIRD",
      role: "Striker",
      str: 90,
      agi: 46,
      sta: 46,
      customMultipliers: {
        hp: 1.05,
        atk: 1.05
      },
      signatureName: "\u0E21\u0E2B\u0E32\u0E2D\u0E31\u0E2A\u0E19\u0E35\u0E1A\u0E32\u0E15\u0E1C\u0E48\u0E32\u0E1E\u0E34\u0E20\u0E1E",
      signatureEffect: {
        type: "stun_and_gauge_drain",
        duration: 1,
        value: 25,
        chance: 0.85
      },
      ability: {
        id: "static_discharge",
        name: "\u0E1B\u0E23\u0E30\u0E01\u0E32\u0E22\u0E1B\u0E23\u0E30\u0E08\u0E38\u0E2D\u0E31\u0E2A\u0E19\u0E35\u0E04\u0E25\u0E31\u0E48\u0E07",
        description: "\u0E17\u0E38\u0E01\u0E01\u0E32\u0E23\u0E42\u0E08\u0E21\u0E15\u0E35\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 45% \u0E40\u0E01\u0E34\u0E14\u0E2A\u0E32\u0E22\u0E1F\u0E49\u0E32\u0E41\u0E09\u0E25\u0E1A\u0E1C\u0E48\u0E32\u0E0B\u0E49\u0E33\u0E17\u0E33\u0E14\u0E32\u0E40\u0E21\u0E08\u0E2A\u0E32\u0E22\u0E1F\u0E49\u0E32 30% ATK \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E04\u0E48\u0E19\u0E28\u0E31\u0E15\u0E23\u0E39\u0E25\u0E07\u0E44\u0E14\u0E49 \u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E17\u0E31\u0E19\u0E17\u0E35 +25"
      },
      defaultSkills: [
        "lightning_l",
        "lightning_m1",
        "martial_l",
        "catalyst_l"
      ],
      preferredRow: "front",
      backlineChance: 0,
      customSigMult: 4.5,
      size: "L",
      tribe: "avian"
    },
    {
      id: "fenrir",
      name: "\u0E40\u0E1F\u0E19\u0E23\u0E34\u0E23\u0E4C",
      rarity: "SS",
      element: "ice",
      archetype: "FENRIR",
      role: "Striker",
      str: 91,
      agi: 41,
      sta: 50,
      customMultipliers: {
        hp: 1.05,
        atk: 1.05
      },
      signatureName: "\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E23\u0E31\u0E15\u0E15\u0E34\u0E01\u0E32\u0E25\u0E01\u0E25\u0E37\u0E19\u0E40\u0E2B\u0E21\u0E31\u0E19\u0E15\u0E4C",
      signatureEffect: {
        type: "freeze",
        duration: 1,
        chance: 0.85
      },
      ability: {
        id: "glacial_fang_hunt",
        name: "\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E40\u0E2B\u0E21\u0E31\u0E19\u0E15\u0E4C\u0E09\u0E35\u0E01\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13",
        description: "\u0E2B\u0E32\u0E01\u0E28\u0E31\u0E15\u0E23\u0E39\u0E21\u0E35\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E41\u0E0A\u0E48\u0E41\u0E02\u0E47\u0E07 (Freeze) \u0E2B\u0E23\u0E37\u0E2D\u0E1C\u0E34\u0E27\u0E01\u0E32\u0E22\u0E40\u0E2B\u0E21\u0E31\u0E19\u0E15\u0E4C (Ice Skin) \u0E08\u0E30\u0E42\u0E08\u0E21\u0E15\u0E35\u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +30% \xB7 \u0E01\u0E32\u0E23\u0E42\u0E08\u0E21\u0E15\u0E35\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E1E\u0E25\u0E31\u0E07\u0E14\u0E39\u0E14\u0E40\u0E25\u0E37\u0E2D\u0E14 +12%"
      },
      defaultSkills: [
        "ice_l",
        "ice_m1",
        "martial_l",
        "catalyst_l"
      ],
      preferredRow: "front",
      backlineChance: 0,
      customSigMult: 4.6,
      size: "L",
      tribe: "predator"
    },
    {
      id: "verdant_hydra",
      name: "\u0E44\u0E2E\u0E14\u0E23\u0E32\u0E1E\u0E24\u0E01\u0E29\u0E32",
      rarity: "SS",
      element: "plant",
      archetype: "VERDANT_HYDRA",
      role: "Striker",
      str: 87,
      agi: 39,
      sta: 56,
      customMultipliers: {
        hp: 1.05,
        atk: 1.05
      },
      signatureName: "\u0E40\u0E01\u0E49\u0E32\u0E40\u0E28\u0E35\u0E22\u0E23\u0E1E\u0E24\u0E01\u0E29\u0E32\u0E01\u0E25\u0E37\u0E19\u0E1B\u0E10\u0E1E\u0E35",
      signatureEffect: {
        type: "root",
        duration: 2,
        chance: 0.8
      },
      ability: {
        id: "thorn_regrowth",
        name: "\u0E2B\u0E19\u0E32\u0E21\u0E07\u0E2D\u0E01\u0E40\u0E07\u0E22\u0E04\u0E37\u0E19\u0E0A\u0E35\u0E1E",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP 4% Max HP \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E17\u0E33\u0E14\u0E32\u0E40\u0E21\u0E08 \u0E08\u0E30\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E40\u0E01\u0E23\u0E32\u0E30\u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E19 (Shield) \u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E1A 15% \u0E02\u0E2D\u0E07\u0E14\u0E32\u0E40\u0E21\u0E08\u0E17\u0E35\u0E48\u0E17\u0E33\u0E44\u0E14\u0E49"
      },
      defaultSkills: [
        "plant_l",
        "plant_m1",
        "martial_l",
        "catalyst_l"
      ],
      preferredRow: "front",
      backlineChance: 0,
      customSigMult: 4.2,
      size: "L",
      tribe: "reptile"
    },
    {
      id: "king_basilisk",
      name: "\u0E1A\u0E32\u0E0B\u0E34\u0E25\u0E34\u0E2A\u0E01\u0E4C",
      rarity: "SS",
      element: "poison",
      archetype: "KING_BASILISK",
      role: "Striker",
      str: 89,
      agi: 43,
      sta: 50,
      customMultipliers: {
        hp: 1.05,
        atk: 1.05
      },
      signatureName: "\u0E40\u0E19\u0E15\u0E23\u0E21\u0E23\u0E13\u0E30\u0E1E\u0E34\u0E29\u0E2D\u0E40\u0E27\u0E08\u0E35",
      signatureEffect: {
        type: "max_poison_and_armor_break",
        duration: 3,
        value: 0.3,
        chance: 0.9
      },
      ability: {
        id: "caustic_venom_aura",
        name: "\u0E44\u0E2D\u0E01\u0E23\u0E14\u0E1E\u0E34\u0E29\u0E25\u0E30\u0E25\u0E32\u0E22\u0E01\u0E23\u0E30\u0E14\u0E39\u0E01",
        description: "\u0E42\u0E08\u0E21\u0E15\u0E35\u0E43\u0E2A\u0E48\u0E28\u0E31\u0E15\u0E23\u0E39\u0E17\u0E35\u0E48\u0E15\u0E34\u0E14\u0E1E\u0E34\u0E29\u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +25% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 40% \u0E17\u0E35\u0E48\u0E28\u0E31\u0E15\u0E23\u0E39\u0E08\u0E30\u0E15\u0E34\u0E14\u0E1E\u0E34\u0E29 1 \u0E0A\u0E31\u0E49\u0E19 (3 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
      },
      defaultSkills: [
        "poison_l",
        "poison_m1",
        "martial_l",
        "catalyst_l"
      ],
      preferredRow: "front",
      backlineChance: 0,
      customSigMult: 4.5,
      size: "L",
      tribe: "reptile"
    },
    {
      id: "cerberus",
      name: "\u0E40\u0E0B\u0E2D\u0E23\u0E4C\u0E40\u0E1A\u0E2D\u0E23\u0E31\u0E2A",
      rarity: "SS",
      element: "dark",
      archetype: "CERBERUS",
      role: "Striker",
      str: 92,
      agi: 40,
      sta: 50,
      customMultipliers: {
        hp: 1.05,
        atk: 1.05
      },
      signatureName: "\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E17\u0E21\u0E34\u0E2C\u0E17\u0E32\u0E23\u0E4C\u0E17\u0E32\u0E23\u0E31\u0E2A",
      signatureEffect: {
        type: "curse",
        duration: 999,
        chance: 0.8
      },
      ability: {
        id: "tartarus_three_fangs",
        name: "\u0E2A\u0E32\u0E21\u0E40\u0E28\u0E35\u0E22\u0E23\u0E09\u0E35\u0E01\u0E01\u0E23\u0E30\u0E0A\u0E32\u0E01\u0E1A\u0E31\u0E1F",
        description: "\u0E17\u0E38\u0E01\u0E04\u0E23\u0E31\u0E49\u0E07\u0E17\u0E35\u0E48\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 35% \u0E01\u0E31\u0E14\u0E0B\u0E49\u0E33\u0E17\u0E33\u0E14\u0E32\u0E40\u0E21\u0E08 35% ATK \xB7 \u0E41\u0E25\u0E30\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 30% \u0E2A\u0E25\u0E32\u0E22\u0E1A\u0E31\u0E1F\u0E02\u0E2D\u0E07\u0E28\u0E31\u0E15\u0E23\u0E39 1 \u0E2D\u0E22\u0E48\u0E32\u0E07"
      },
      defaultSkills: [
        "dark_l",
        "dark_m1",
        "martial_l",
        "catalyst_l"
      ],
      preferredRow: "front",
      backlineChance: 0,
      customSigMult: 4.7,
      size: "L",
      tribe: "predator"
    },
    {
      id: "solar_griffin",
      name: "\u0E1E\u0E0D\u0E32\u0E01\u0E23\u0E34\u0E1F\u0E1F\u0E2D\u0E19\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E31\u0E19",
      rarity: "SS",
      element: "light",
      archetype: "SOLAR_GRIFFIN",
      role: "Striker",
      str: 90,
      agi: 44,
      sta: 48,
      customMultipliers: {
        hp: 1.05,
        atk: 1.05
      },
      signatureName: "\u0E41\u0E2A\u0E07\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E30\u0E1E\u0E34\u0E1E\u0E32\u0E01\u0E29\u0E32",
      signatureEffect: {
        type: "dispel_all_and_blind",
        duration: 2,
        chance: 0.85
      },
      ability: {
        id: "solar_piercing_crest",
        name: "\u0E23\u0E31\u0E28\u0E21\u0E35\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E30\u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E04\u0E27\u0E32\u0E21\u0E41\u0E21\u0E48\u0E19\u0E22\u0E33 HIT +15 \u0E41\u0E25\u0E30\u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30 AB +15 \u0E16\u0E32\u0E27\u0E23 \xB7 \u0E21\u0E35\u0E20\u0E39\u0E21\u0E34\u0E04\u0E38\u0E49\u0E21\u0E01\u0E31\u0E19\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E15\u0E32\u0E1A\u0E2D\u0E14 (Blind) 100%"
      },
      defaultSkills: [
        "light_l",
        "light_m1",
        "martial_l",
        "catalyst_l"
      ],
      preferredRow: "front",
      backlineChance: 0,
      customSigMult: 4.4,
      size: "L",
      tribe: "avian"
    },
    {
      id: "nine_tailed_fox",
      name: "\u0E1E\u0E0D\u0E32\u0E08\u0E34\u0E49\u0E07\u0E08\u0E2D\u0E01\u0E40\u0E01\u0E49\u0E32\u0E2B\u0E32\u0E07",
      rarity: "SS",
      element: "psychic",
      archetype: "NINE_TAILED_FOX",
      role: "Striker",
      str: 88,
      agi: 46,
      sta: 48,
      customMultipliers: {
        hp: 1.05,
        atk: 1.05
      },
      signatureName: "\u0E40\u0E01\u0E49\u0E32\u0E2B\u0E32\u0E07\u0E2A\u0E30\u0E01\u0E14\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13",
      signatureEffect: {
        type: "sp_drain",
        value: 30,
        chance: 1
      },
      ability: {
        id: "psionic_spirit_orbs",
        name: "\u0E25\u0E39\u0E01\u0E41\u0E01\u0E49\u0E27\u0E1E\u0E25\u0E31\u0E07\u0E08\u0E34\u0E15\u0E17\u0E27\u0E35\u0E04\u0E39\u0E13",
        description: "\u0E17\u0E38\u0E01\u0E04\u0E23\u0E31\u0E49\u0E07\u0E17\u0E35\u0E48\u0E23\u0E48\u0E32\u0E22\u0E2A\u0E01\u0E34\u0E25\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 \u0E08\u0E30\u0E2A\u0E30\u0E2A\u0E21\u0E25\u0E39\u0E01\u0E41\u0E01\u0E49\u0E27\u0E08\u0E34\u0E15\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13 1 \u0E25\u0E39\u0E01 (\u0E40\u0E1E\u0E34\u0E48\u0E21 ATK +5% \u0E2A\u0E39\u0E07\u0E2A\u0E38\u0E14 4 \u0E25\u0E39\u0E01 \u0E23\u0E27\u0E21 +20%) \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E2A\u0E30\u0E2A\u0E21\u0E04\u0E23\u0E1A 4 \u0E25\u0E39\u0E01 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 20% \u0E17\u0E35\u0E48\u0E08\u0E30\u0E23\u0E30\u0E40\u0E1A\u0E34\u0E14\u0E1E\u0E25\u0E31\u0E07\u0E25\u0E39\u0E01\u0E41\u0E01\u0E49\u0E27\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E04\u0E27\u0E32\u0E21\u0E40\u0E2A\u0E35\u0E22\u0E2B\u0E32\u0E22\u0E21\u0E2B\u0E32\u0E1B\u0E23\u0E30\u0E25\u0E31\u0E22\u0E41\u0E25\u0E30\u0E15\u0E31\u0E14 SP -15 \u0E28\u0E31\u0E15\u0E23\u0E39\u0E17\u0E38\u0E01\u0E04\u0E19 (\u0E2A\u0E25\u0E32\u0E22\u0E25\u0E39\u0E01\u0E41\u0E01\u0E49\u0E27\u0E40\u0E23\u0E34\u0E48\u0E21\u0E2A\u0E30\u0E2A\u0E21\u0E43\u0E2B\u0E21\u0E48) \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 35% \u0E17\u0E33\u0E43\u0E2B\u0E49\u0E1C\u0E39\u0E49\u0E42\u0E08\u0E21\u0E15\u0E35\u0E15\u0E34\u0E14\u0E2A\u0E31\u0E1A\u0E2A\u0E19 (Confusion 2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
      },
      defaultSkills: [
        "psychic_l",
        "psychic_m1",
        "martial_l",
        "catalyst_l"
      ],
      preferredRow: "front",
      backlineChance: 0,
      customSigMult: 4.3,
      size: "L",
      tribe: "predator"
    },
    {
      id: "phoenix",
      name: "\u0E1F\u0E35\u0E19\u0E34\u0E01\u0E0B\u0E4C",
      rarity: "SS",
      element: "fire",
      archetype: "PHOENIX",
      role: "Striker",
      str: 91,
      agi: 38,
      sta: 53,
      customMultipliers: {
        hp: 1.05,
        atk: 1.05
      },
      signatureName: "\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E2D\u0E21\u0E15\u0E30\u0E0A\u0E38\u0E1A\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13\u0E25\u0E49\u0E32\u0E07\u0E01\u0E31\u0E25\u0E1B\u0E4C",
      signatureEffect: {
        type: "team_burn_heal",
        target: "all_enemies",
        teamHeal: 0.15,
        cleanse: 1,
        duration: 2
      },
      ability: {
        id: "rebirth_ashes",
        name: "\u0E27\u0E34\u0E2B\u0E04\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E04\u0E37\u0E19\u0E0A\u0E35\u0E1E & \u0E1C\u0E34\u0E27\u0E01\u0E32\u0E22\u0E40\u0E1E\u0E25\u0E34\u0E07",
        description: "\u0E21\u0E35\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E1C\u0E34\u0E27\u0E01\u0E32\u0E22\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E16\u0E32\u0E27\u0E23 (\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E14\u0E32\u0E40\u0E21\u0E08\u0E44\u0E1F 20% & \u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 40% \u0E28\u0E31\u0E15\u0E23\u0E39\u0E15\u0E34\u0E14\u0E40\u0E1C\u0E32\u0E44\u0E2B\u0E21\u0E49/\u0E23\u0E30\u0E40\u0E1A\u0E34\u0E14) \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E14\u0E32\u0E40\u0E21\u0E08\u0E16\u0E36\u0E07\u0E15\u0E32\u0E22\u0E04\u0E23\u0E31\u0E49\u0E07\u0E41\u0E23\u0E01\u0E43\u0E19\u0E44\u0E1F\u0E15\u0E4C \u0E08\u0E30\u0E1F\u0E37\u0E49\u0E19\u0E04\u0E37\u0E19\u0E0A\u0E35\u0E1E 100% (\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 80% \u0E1F\u0E37\u0E49\u0E19\u0E04\u0E37\u0E19\u0E0A\u0E35\u0E1E\u0E14\u0E49\u0E27\u0E22 HP \u0E40\u0E15\u0E47\u0E21\u0E2B\u0E25\u0E2D\u0E14, \u0E2B\u0E32\u0E01\u0E44\u0E21\u0E48\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08\u0E1F\u0E37\u0E49\u0E19 60% \u0E02\u0E2D\u0E07 Max HP) \u0E41\u0E25\u0E30\u0E25\u0E49\u0E32\u0E07\u0E14\u0E35\u0E1A\u0E31\u0E1F\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14"
      },
      defaultSkills: [
        "fire_l",
        "fire_m1",
        "catalyst_l",
        "catalyst_m2"
      ],
      preferredRow: "front",
      backlineChance: 0,
      customSigMult: 2.3,
      size: "L",
      tribe: "avian"
    },
    {
      id: "bull",
      name: "\u0E27\u0E31\u0E27",
      rarity: "B",
      element: "fire",
      archetype: "DEF",
      role: "Tank",
      str: 36,
      agi: 40,
      sta: 74,
      signatureName: "\u0E01\u0E23\u0E30\u0E17\u0E34\u0E07\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E02\u0E27\u0E34\u0E14\u0E1E\u0E2A\u0E38\u0E18\u0E32",
      signatureEffect: {
        type: "stun",
        duration: 1,
        chance: 0.25
      },
      ability: {
        id: "raging_bull",
        name: "\u0E40\u0E25\u0E37\u0E2D\u0E14\u0E40\u0E14\u0E37\u0E2D\u0E14\u0E27\u0E31\u0E27\u0E01\u0E23\u0E30\u0E17\u0E34\u0E07",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D HP \u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32 50% \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E1A\u0E31\u0E1F DEF +20% \u0E41\u0E25\u0E30\u0E25\u0E14\u0E14\u0E32\u0E40\u0E21\u0E08\u0E17\u0E35\u0E48\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A 15% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
      },
      defaultSkills: [
        "fire_s",
        "fire_m1",
        "medical_m1",
        "medical_s"
      ],
      preferredRow: "front",
      backlineChance: 0,
      size: "L",
      tribe: "beast"
    },
    {
      id: "beetle",
      name: "\u0E14\u0E49\u0E27\u0E07",
      rarity: "A",
      element: "fire",
      archetype: "DEF",
      role: "Tank",
      str: 39,
      agi: 43,
      sta: 79,
      signatureName: "\u0E40\u0E02\u0E32\u0E01\u0E27\u0E48\u0E32\u0E07\u0E2B\u0E19\u0E35\u0E1A\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E01\u0E31\u0E25\u0E1B\u0E4C",
      signatureEffect: {
        type: "shield",
        value: 0.18,
        duration: 2,
        chance: 0.45
      },
      ability: {
        id: "fire_chitin_shell",
        name: "\u0E40\u0E01\u0E23\u0E32\u0E30\u0E44\u0E04\u0E15\u0E34\u0E19\u0E17\u0E19\u0E44\u0E1F",
        description: "\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A Block Rate +12% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E1A\u0E25\u0E47\u0E2D\u0E01\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E1B\u0E25\u0E14\u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E04\u0E25\u0E37\u0E48\u0E19\u0E04\u0E27\u0E32\u0E21\u0E23\u0E49\u0E2D\u0E19\u0E43\u0E2A\u0E48\u0E1C\u0E39\u0E49\u0E42\u0E08\u0E21\u0E15\u0E35 (\u0E15\u0E34\u0E14\u0E40\u0E1C\u0E32\u0E44\u0E2B\u0E21\u0E49 2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
      },
      defaultSkills: [
        "fire_m1",
        "fire_l",
        "medical_m2",
        "martial_s"
      ],
      preferredRow: "front",
      backlineChance: 0,
      size: "S",
      tribe: "insect"
    },
    {
      id: "wild_boar",
      name: "\u0E2B\u0E21\u0E39\u0E1B\u0E48\u0E32",
      rarity: "S",
      element: "fire",
      archetype: "DEF",
      role: "Tank",
      str: 41,
      agi: 46,
      sta: 84,
      signatureName: "\u0E2B\u0E21\u0E39\u0E1B\u0E48\u0E32\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E17\u0E30\u0E25\u0E27\u0E07\u0E17\u0E31\u0E1E",
      signatureEffect: {
        type: "stun",
        duration: 1,
        chance: 0.7
      },
      ability: {
        id: "blazing_tusk_hide",
        name: "\u0E2B\u0E19\u0E31\u0E07\u0E2B\u0E19\u0E32\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E17\u0E21\u0E34\u0E2C",
        description: "\u0E25\u0E14\u0E14\u0E32\u0E40\u0E21\u0E08\u0E17\u0E35\u0E48\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A 10% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E2A\u0E30\u0E17\u0E49\u0E2D\u0E19\u0E04\u0E25\u0E37\u0E48\u0E19\u0E04\u0E27\u0E32\u0E21\u0E23\u0E49\u0E2D\u0E19 15% \u0E41\u0E25\u0E30\u0E44\u0E14\u0E49\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22 +6"
      },
      defaultSkills: [
        "fire_l",
        "fire_m1",
        "martial_m2",
        "martial_l"
      ],
      preferredRow: "front",
      backlineChance: 0,
      size: "L",
      tribe: "beast"
    },
    {
      id: "mongoose",
      name: "\u0E1E\u0E31\u0E07\u0E1E\u0E2D\u0E19",
      rarity: "B",
      element: "fire",
      archetype: "SPD",
      role: "Assassin",
      str: 48,
      agi: 57,
      sta: 46,
      signatureName: "\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E1E\u0E23\u0E34\u0E1A\u0E15\u0E32",
      signatureEffect: {
        type: "buff_cri",
        value: 20,
        duration: 2,
        chance: 0.25
      },
      ability: {
        id: "blazing_reflexes",
        name: "\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E44\u0E27\u0E17\u0E49\u0E32\u0E44\u0E1F",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21 FLEE +8 \u0E41\u0E25\u0E30 CRI% +5% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E2B\u0E25\u0E1A\u0E01\u0E32\u0E23\u0E42\u0E08\u0E21\u0E15\u0E35\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E2A\u0E27\u0E19\u0E01\u0E25\u0E31\u0E1A\u0E14\u0E49\u0E27\u0E22\u0E01\u0E32\u0E23\u0E01\u0E31\u0E14\u0E44\u0E1F (\u0E14\u0E32\u0E40\u0E21\u0E08 40% ATK)"
      },
      defaultSkills: [
        "fire_s",
        "fire_m2",
        "trick_m1",
        "trick_s"
      ],
      preferredRow: "mid",
      backlineChance: 0.35,
      size: "S",
      tribe: "predator"
    },
    {
      id: "monkey",
      name: "\u0E25\u0E34\u0E07",
      rarity: "A",
      element: "fire",
      archetype: "SPD",
      role: "Assassin",
      str: 51,
      agi: 60,
      sta: 49,
      signatureName: "\u0E2B\u0E21\u0E31\u0E14\u0E27\u0E32\u0E19\u0E23\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E17\u0E30\u0E25\u0E27\u0E07",
      signatureEffect: {
        type: "burn",
        duration: 2,
        chance: 0.45
      },
      ability: {
        id: "monkey_acrobat",
        name: "\u0E27\u0E32\u0E19\u0E23\u0E40\u0E2B\u0E34\u0E19\u0E40\u0E27\u0E2B\u0E32",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21 SPD +8 \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E40\u0E1B\u0E49\u0E32\u0E2B\u0E21\u0E32\u0E22\u0E17\u0E35\u0E48\u0E21\u0E35 SPD \u0E0A\u0E49\u0E32\u0E01\u0E27\u0E48\u0E32\u0E15\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E14\u0E32\u0E40\u0E21\u0E08\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25\u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +25%"
      },
      defaultSkills: [
        "fire_m1",
        "fire_l",
        "trick_l",
        "trick_m2"
      ],
      preferredRow: "mid",
      backlineChance: 0.4,
      size: "M",
      tribe: "beast"
    },
    {
      id: "bullet_ant",
      name: "\u0E21\u0E14\u0E01\u0E23\u0E30\u0E2A\u0E38\u0E19",
      rarity: "S",
      element: "fire",
      archetype: "SPD",
      role: "Assassin",
      str: 54,
      agi: 65,
      sta: 52,
      signatureName: "\u0E1E\u0E34\u0E29\u0E01\u0E23\u0E30\u0E2A\u0E38\u0E19\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E1B\u0E25\u0E34\u0E14\u0E0A\u0E35\u0E1E",
      signatureEffect: {
        type: "burn",
        duration: 2,
        chance: 0.7
      },
      ability: {
        id: "bullet_stinger",
        name: "\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E43\u0E19\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E01\u0E23\u0E30\u0E2A\u0E38\u0E19",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30 AB +15% \xB7 \u0E01\u0E32\u0E23\u0E42\u0E08\u0E21\u0E15\u0E35\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E25\u0E14 DEF \u0E28\u0E31\u0E15\u0E23\u0E39 30% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
      },
      defaultSkills: [
        "fire_l",
        "fire_m1",
        "martial_l",
        "martial_m1"
      ],
      preferredRow: "mid",
      backlineChance: 0.45,
      size: "S",
      tribe: "insect"
    },
    {
      id: "goat",
      name: "\u0E41\u0E1E\u0E30",
      rarity: "B",
      element: "fire",
      archetype: "BAL",
      role: "Controller",
      str: 54,
      agi: 48,
      sta: 48,
      signatureName: "\u0E40\u0E02\u0E32\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E01\u0E23\u0E30\u0E41\u0E17\u0E01\u0E08\u0E38\u0E14",
      signatureEffect: {
        type: "slow",
        duration: 2,
        chance: 0.25
      },
      ability: {
        id: "taunting_ram",
        name: "\u0E40\u0E02\u0E32\u0E41\u0E01\u0E30\u0E01\u0E27\u0E19\u0E1B\u0E23\u0E30\u0E2A\u0E32\u0E17",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E17\u0E33\u0E43\u0E2B\u0E49\u0E28\u0E31\u0E15\u0E23\u0E39\u0E40\u0E2A\u0E35\u0E22\u0E08\u0E31\u0E07\u0E2B\u0E27\u0E30 (\u0E25\u0E14 HIT 15 \u0E41\u0E25\u0E30\u0E25\u0E14 SPD 12% 2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
      },
      defaultSkills: [
        "fire_s",
        "fire_m1",
        "trick_m1",
        "trick_s"
      ],
      preferredRow: "mid",
      backlineChance: 0.15,
      size: "M",
      tribe: "beast"
    },
    {
      id: "parrot",
      name: "\u0E19\u0E01\u0E41\u0E01\u0E49\u0E27",
      rarity: "A",
      element: "fire",
      archetype: "BAL",
      role: "Controller",
      str: 58,
      agi: 51,
      sta: 51,
      signatureName: "\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E40\u0E2A\u0E35\u0E22\u0E07\u0E04\u0E25\u0E37\u0E48\u0E19\u0E23\u0E1A\u0E01\u0E27\u0E19",
      signatureEffect: {
        type: "blind",
        duration: 2,
        chance: 0.45
      },
      ability: {
        id: "mimic_cacophony",
        name: "\u0E40\u0E2A\u0E35\u0E22\u0E07\u0E01\u0E39\u0E48\u0E25\u0E48\u0E2D\u0E2B\u0E25\u0E2D\u0E01",
        description: "\u0E40\u0E23\u0E34\u0E48\u0E21\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E25\u0E14\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E28\u0E31\u0E15\u0E23\u0E39 -8 \u0E41\u0E15\u0E49\u0E21"
      },
      defaultSkills: [
        "fire_m1",
        "fire_m2",
        "trick_m2",
        "trick_l"
      ],
      preferredRow: "mid",
      backlineChance: 0.2,
      size: "S",
      tribe: "avian"
    },
    {
      id: "komodo",
      name: "\u0E21\u0E31\u0E07\u0E01\u0E23\u0E42\u0E04\u0E42\u0E21\u0E42\u0E14",
      rarity: "S",
      element: "fire",
      archetype: "BAL",
      role: "Controller",
      str: 62,
      agi: 55,
      sta: 55,
      signatureName: "\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E25\u0E32\u0E27\u0E32\u0E01\u0E25\u0E37\u0E19\u0E2A\u0E31\u0E07\u0E2B\u0E32\u0E23",
      signatureEffect: {
        type: "stun",
        duration: 1,
        chance: 0.7
      },
      ability: {
        id: "pyro_toxin_aura",
        name: "\u0E2B\u0E21\u0E2D\u0E01\u0E04\u0E27\u0E31\u0E19\u0E1E\u0E34\u0E29\u0E01\u0E31\u0E01\u0E1A\u0E23\u0E34\u0E40\u0E27\u0E13",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E28\u0E31\u0E15\u0E23\u0E39\u0E17\u0E35\u0E48\u0E15\u0E34\u0E14\u0E40\u0E1C\u0E32\u0E44\u0E2B\u0E21\u0E49 \u0E14\u0E32\u0E40\u0E21\u0E08\u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +20% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E2A\u0E31\u0E48\u0E07\u0E15\u0E23\u0E36\u0E07 (Root 2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
      },
      defaultSkills: [
        "fire_l",
        "fire_m1",
        "trick_l",
        "secret_m1"
      ],
      preferredRow: "mid",
      backlineChance: 0.25,
      size: "L",
      tribe: "reptile"
    },
    {
      id: "flamingo",
      name: "\u0E19\u0E01\u0E1F\u0E25\u0E32\u0E21\u0E34\u0E07\u0E42\u0E01",
      rarity: "B",
      element: "fire",
      archetype: "BAL",
      role: "Supporter",
      str: 54,
      agi: 48,
      sta: 48,
      signatureName: "\u0E23\u0E30\u0E1A\u0E33\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E1E\u0E34\u0E17\u0E31\u0E01\u0E29\u0E4C\u0E1D\u0E39\u0E07",
      signatureEffect: {
        type: "cleanse",
        count: 1,
        chance: 1,
        duration: 0
      },
      customSigMult: 0,
      ability: {
        id: "warmth_of_the_flock",
        name: "\u0E1B\u0E35\u0E01\u0E2D\u0E1A\u0E2D\u0E38\u0E48\u0E19\u0E23\u0E48\u0E27\u0E21\u0E23\u0E31\u0E07",
        description: "\u0E17\u0E38\u0E01\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP 3.5% \u0E02\u0E2D\u0E07 Max HP \u0E43\u0E2B\u0E49\u0E15\u0E19\u0E40\u0E2D\u0E07\u0E41\u0E25\u0E30\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E19\u0E23\u0E48\u0E27\u0E21\u0E17\u0E35\u0E21"
      },
      defaultSkills: [
        "fire_m2",
        "fire_s",
        "medical_m1",
        "medical_s"
      ],
      preferredRow: "back",
      backlineChance: 0,
      size: "M",
      tribe: "avian"
    },
    {
      id: "capybara",
      name: "\u0E04\u0E32\u0E1B\u0E34\u0E1A\u0E32\u0E23\u0E32",
      rarity: "A",
      element: "fire",
      archetype: "BAL",
      role: "Supporter",
      str: 48,
      agi: 44,
      sta: 68,
      signatureName: "\u0E27\u0E32\u0E23\u0E35\u0E2D\u0E38\u0E48\u0E19\u0E40\u0E22\u0E35\u0E22\u0E27\u0E22\u0E32\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13",
      signatureEffect: {
        type: "heal_pct",
        value: 0.18,
        duration: 2,
        chance: 1,
        target: "all_allies"
      },
      customSigMult: 0,
      ability: {
        id: "hot_spring_aura",
        name: "\u0E44\u0E2D\u0E2D\u0E38\u0E48\u0E19\u0E19\u0E49\u0E33\u0E1E\u0E38\u0E23\u0E49\u0E2D\u0E19",
        description: "\u0E40\u0E23\u0E34\u0E48\u0E21\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E25\u0E49\u0E32\u0E07\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E1C\u0E34\u0E14\u0E1B\u0E01\u0E15\u0E34 1 \u0E2A\u0E16\u0E32\u0E19\u0E30 \u0E41\u0E25\u0E30\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 SP +8"
      },
      defaultSkills: [
        "fire_m2",
        "fire_m1",
        "medical_l",
        "medical_m2"
      ],
      preferredRow: "back",
      backlineChance: 0,
      size: "M",
      tribe: "beast"
    },
    {
      id: "sun_stag",
      name: "\u0E01\u0E27\u0E32\u0E07\u0E14\u0E32\u0E27\u0E40\u0E1E\u0E25\u0E34\u0E07",
      rarity: "S",
      element: "fire",
      archetype: "BAL",
      role: "Supporter",
      str: 62,
      agi: 55,
      sta: 55,
      signatureName: "\u0E41\u0E2A\u0E07\u0E2D\u0E23\u0E38\u0E13\u0E41\u0E2B\u0E48\u0E07\u0E01\u0E32\u0E23\u0E40\u0E01\u0E34\u0E14\u0E43\u0E2B\u0E21\u0E48",
      signatureEffect: {
        type: "heal_pct",
        value: 0.25,
        duration: 2,
        chance: 1,
        target: "all_allies"
      },
      customSigMult: 0,
      ability: {
        id: "solar_resonance",
        name: "\u0E1B\u0E23\u0E30\u0E01\u0E32\u0E22\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E30\u0E04\u0E37\u0E19\u0E0A\u0E35\u0E1E",
        description: "\u0E17\u0E38\u0E01\u0E04\u0E23\u0E31\u0E49\u0E07\u0E17\u0E35\u0E48\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E14\u0E32\u0E40\u0E21\u0E08\u0E44\u0E1F \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP 5% Max HP \u0E41\u0E25\u0E30\u0E40\u0E23\u0E48\u0E07\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22 +10"
      },
      defaultSkills: [
        "fire_m2",
        "fire_l",
        "medical_l",
        "catalyst_l"
      ],
      preferredRow: "back",
      backlineChance: 0,
      size: "M",
      tribe: "beast"
    },
    {
      id: "crab",
      name: "\u0E1B\u0E39",
      rarity: "B",
      element: "water",
      archetype: "DEF",
      role: "Tank",
      str: 36,
      agi: 40,
      sta: 74,
      signatureName: "\u0E01\u0E49\u0E32\u0E21\u0E27\u0E32\u0E23\u0E35\u0E2A\u0E01\u0E31\u0E14\u0E04\u0E25\u0E37\u0E48\u0E19",
      signatureEffect: {
        type: "shield",
        value: 0.12,
        duration: 2,
        chance: 0.25
      },
      ability: {
        id: "iron_crab_pincer",
        name: "\u0E01\u0E49\u0E32\u0E21\u0E1B\u0E39\u0E15\u0E31\u0E49\u0E07\u0E23\u0E31\u0E1A",
        description: "\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A Block Rate +10% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E1A\u0E25\u0E47\u0E2D\u0E01\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E2A\u0E27\u0E19\u0E01\u0E25\u0E31\u0E1A\u0E14\u0E49\u0E27\u0E22\u0E01\u0E32\u0E23\u0E2B\u0E19\u0E35\u0E1A (35% ATK)"
      },
      defaultSkills: [
        "water_s",
        "water_m1",
        "martial_s",
        "martial_m1"
      ],
      preferredRow: "front",
      backlineChance: 100,
      size: "S",
      tribe: "aquatic"
    },
    {
      id: "piranha",
      name: "\u0E1B\u0E25\u0E32\u0E1B\u0E34\u0E23\u0E31\u0E19\u0E22\u0E32",
      rarity: "B",
      element: "water",
      archetype: "ATK",
      role: "Striker",
      str: 70,
      agi: 45,
      sta: 35,
      signatureName: "\u0E04\u0E21\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E2A\u0E32\u0E22\u0E19\u0E49\u0E33\u0E40\u0E0A\u0E35\u0E48\u0E22\u0E27",
      signatureEffect: {
        type: "debuff_def",
        value: 0.15,
        duration: 2,
        chance: 0.25
      },
      ability: {
        id: "frenzy_bite",
        name: "\u0E2A\u0E31\u0E0D\u0E0A\u0E32\u0E15\u0E0D\u0E32\u0E13\u0E01\u0E31\u0E14\u0E02\u0E22\u0E49\u0E33",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E28\u0E31\u0E15\u0E23\u0E39\u0E17\u0E35\u0E48 HP \u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32 60% \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E14\u0E32\u0E40\u0E21\u0E08\u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +18% \u0E41\u0E25\u0E30\u0E44\u0E14\u0E49 CRI% +10%"
      },
      defaultSkills: [
        "water_s",
        "water_m2",
        "martial_s",
        "trick_s"
      ],
      preferredRow: "front",
      backlineChance: 100,
      size: "S",
      tribe: "aquatic"
    },
    {
      id: "flying_fish",
      name: "\u0E1B\u0E25\u0E32\u0E1A\u0E34\u0E19",
      rarity: "B",
      element: "water",
      archetype: "SPD",
      role: "Assassin",
      str: 48,
      agi: 57,
      sta: 46,
      signatureName: "\u0E04\u0E23\u0E35\u0E1A\u0E27\u0E32\u0E22\u0E38\u0E42\u0E09\u0E1A\u0E40\u0E01\u0E25\u0E35\u0E22\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19",
      signatureEffect: {
        type: "buff_spd",
        value: 0.15,
        duration: 2,
        chance: 0.25
      },
      ability: {
        id: "glide_wave",
        name: "\u0E23\u0E48\u0E2D\u0E19\u0E40\u0E27\u0E2B\u0E32\u0E27\u0E32\u0E23\u0E35",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21 FLEE +8 \u0E41\u0E25\u0E30 SPD +6 \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E2B\u0E25\u0E1A\u0E2B\u0E25\u0E35\u0E01\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22 +10 \u0E41\u0E15\u0E49\u0E21"
      },
      defaultSkills: [
        "water_s",
        "water_m2",
        "trick_s",
        "catalyst_s"
      ],
      preferredRow: "front",
      backlineChance: 90,
      size: "S",
      tribe: "aquatic"
    },
    {
      id: "starfish",
      name: "\u0E1B\u0E25\u0E32\u0E14\u0E32\u0E27",
      rarity: "B",
      element: "water",
      archetype: "BAL",
      role: "Supporter",
      str: 54,
      agi: 48,
      sta: 48,
      signatureName: "\u0E2B\u0E31\u0E15\u0E16\u0E4C\u0E14\u0E32\u0E23\u0E32\u0E2A\u0E21\u0E38\u0E17\u0E23\u0E1F\u0E37\u0E49\u0E19\u0E0A\u0E35\u0E27\u0E32",
      signatureEffect: {
        type: "heal_pct",
        value: 0.15,
        duration: 2,
        chance: 1,
        target: "all_allies"
      },
      customSigMult: 0,
      ability: {
        id: "regenerative_core",
        name: "\u0E01\u0E32\u0E22\u0E32\u0E07\u0E2D\u0E01\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP 4% Max HP \u0E41\u0E25\u0E30\u0E25\u0E49\u0E32\u0E07\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E1C\u0E34\u0E14\u0E1B\u0E01\u0E15\u0E34 1 \u0E2A\u0E16\u0E32\u0E19\u0E30\u0E43\u0E2B\u0E49\u0E15\u0E19\u0E40\u0E2D\u0E07"
      },
      defaultSkills: [
        "water_s",
        "water_m1",
        "medical_s",
        "medical_m1"
      ],
      preferredRow: "back",
      backlineChance: 0,
      size: "S",
      tribe: "aquatic"
    },
    {
      id: "crocodile",
      name: "\u0E08\u0E23\u0E30\u0E40\u0E02\u0E49",
      rarity: "A",
      element: "water",
      archetype: "ATK",
      role: "Striker",
      str: 74,
      agi: 48,
      sta: 37,
      signatureName: "\u0E21\u0E2B\u0E32\u0E01\u0E32\u0E25\u0E04\u0E0A\u0E2A\u0E32\u0E23\u0E1F\u0E32\u0E14\u0E2B\u0E32\u0E07",
      signatureEffect: {
        type: "vulnerable",
        duration: 2,
        chance: 0.7
      },
      ability: {
        id: "death_roll_jaw",
        name: "\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E19\u0E31\u0E01\u0E25\u0E48\u0E32\u0E01\u0E23\u0E30\u0E0A\u0E32\u0E01\u0E23\u0E48\u0E32\u0E07",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21 Armor Break +12% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E42\u0E14\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E14\u0E32\u0E40\u0E21\u0E08 +15% \u0E41\u0E25\u0E30\u0E25\u0E14 HIT \u0E28\u0E31\u0E15\u0E23\u0E39 12 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
      },
      defaultSkills: [
        "water_m1",
        "water_m2",
        "martial_m1",
        "trick_m1"
      ],
      preferredRow: "front",
      backlineChance: 100,
      size: "L",
      tribe: "reptile"
    },
    {
      id: "swordfish",
      name: "\u0E1B\u0E25\u0E32\u0E01\u0E23\u0E30\u0E42\u0E17\u0E07\u0E14\u0E32\u0E1A",
      rarity: "A",
      element: "water",
      archetype: "SPD",
      role: "Assassin",
      str: 51,
      agi: 60,
      sta: 49,
      signatureName: "\u0E14\u0E32\u0E1A\u0E2A\u0E21\u0E38\u0E17\u0E23\u0E17\u0E30\u0E25\u0E27\u0E07\u0E08\u0E38\u0E14\u0E15\u0E32\u0E22",
      signatureEffect: {
        type: "buff_cri",
        value: 20,
        duration: 2,
        chance: 0.45
      },
      ability: {
        id: "piercing_bill",
        name: "\u0E1B\u0E25\u0E32\u0E22\u0E14\u0E32\u0E1A\u0E27\u0E32\u0E23\u0E35\u0E1E\u0E34\u0E06\u0E32\u0E15",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21 Armor Break +15% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E40\u0E1B\u0E49\u0E32\u0E2B\u0E21\u0E32\u0E22\u0E17\u0E35\u0E48 SPD \u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32\u0E15\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% CRI DMG +25%"
      },
      defaultSkills: [
        "water_m1",
        "water_m2",
        "trick_m2",
        "secret_m1"
      ],
      preferredRow: "front",
      backlineChance: 90,
      size: "L",
      tribe: "aquatic"
    },
    {
      id: "octopus",
      name: "\u0E1B\u0E25\u0E32\u0E2B\u0E21\u0E36\u0E01\u0E2A\u0E32\u0E22",
      rarity: "A",
      element: "water",
      archetype: "BAL",
      role: "Controller",
      str: 58,
      agi: 51,
      sta: 51,
      signatureName: "\u0E27\u0E31\u0E07\u0E27\u0E19\u0E2B\u0E19\u0E27\u0E14\u0E2A\u0E21\u0E38\u0E17\u0E23",
      signatureEffect: {
        type: "blind",
        duration: 2,
        chance: 0.45
      },
      ability: {
        id: "ink_cloud_grasp",
        name: "\u0E21\u0E48\u0E32\u0E19\u0E2B\u0E21\u0E36\u0E01\u0E41\u0E1B\u0E14\u0E2B\u0E19\u0E27\u0E14",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E1E\u0E48\u0E19\u0E2B\u0E21\u0E36\u0E01\u0E17\u0E33\u0E43\u0E2B\u0E49\u0E1C\u0E39\u0E49\u0E42\u0E08\u0E21\u0E15\u0E35\u0E15\u0E32\u0E1A\u0E2D\u0E14 (1 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E15\u0E23\u0E36\u0E07\u0E28\u0E31\u0E15\u0E23\u0E39 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
      },
      defaultSkills: [
        "water_m1",
        "water_m2",
        "trick_m1",
        "trick_m2"
      ],
      preferredRow: "back",
      backlineChance: 30,
      size: "M",
      tribe: "aquatic"
    },
    {
      id: "sea_otter",
      name: "\u0E19\u0E32\u0E01\u0E17\u0E30\u0E40\u0E25",
      rarity: "A",
      element: "water",
      archetype: "BAL",
      role: "Supporter",
      str: 58,
      agi: 51,
      sta: 51,
      signatureName: "\u0E44\u0E02\u0E48\u0E21\u0E38\u0E01\u0E27\u0E32\u0E23\u0E35\u0E04\u0E38\u0E49\u0E21\u0E17\u0E31\u0E1E",
      signatureEffect: {
        type: "heal_pct",
        value: 0.18,
        duration: 2,
        chance: 1,
        target: "all_allies"
      },
      customSigMult: 0,
      ability: {
        id: "buoyant_comfort",
        name: "\u0E01\u0E23\u0E30\u0E41\u0E2A\u0E19\u0E49\u0E33\u0E0A\u0E37\u0E48\u0E19\u0E43\u0E08",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 SP +8 \u0E43\u0E2B\u0E49\u0E15\u0E19\u0E40\u0E2D\u0E07 \u0E41\u0E25\u0E30\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E40\u0E01\u0E23\u0E32\u0E30\u0E04\u0E38\u0E49\u0E21\u0E01\u0E31\u0E19 5% Max HP (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
      },
      defaultSkills: [
        "water_m1",
        "water_l",
        "medical_m2",
        "catalyst_m2"
      ],
      preferredRow: "back",
      backlineChance: 0,
      size: "M",
      tribe: "aquatic"
    },
    {
      id: "hippo",
      name: "\u0E2E\u0E34\u0E1B\u0E42\u0E1B",
      rarity: "S",
      element: "water",
      archetype: "DEF",
      role: "Tank",
      str: 41,
      agi: 46,
      sta: 84,
      signatureName: "\u0E2E\u0E34\u0E1B\u0E42\u0E1B\u0E04\u0E25\u0E37\u0E48\u0E19\u0E1E\u0E2A\u0E38\u0E18\u0E32\u0E17\u0E30\u0E25\u0E27\u0E07",
      signatureEffect: {
        type: "stun",
        duration: 1,
        chance: 0.7
      },
      ability: {
        id: "submerged_thick_hide",
        name: "\u0E2B\u0E19\u0E31\u0E07\u0E2B\u0E19\u0E32\u0E2A\u0E30\u0E40\u0E17\u0E34\u0E19\u0E19\u0E49\u0E33",
        description: "\u0E25\u0E14\u0E14\u0E32\u0E40\u0E21\u0E08\u0E17\u0E35\u0E48\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A 10% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D HP \u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32 60% \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP 4% \u0E41\u0E25\u0E30\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E1A\u0E31\u0E1F DEF +20% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
      },
      defaultSkills: [
        "water_m1",
        "water_l",
        "martial_m2",
        "martial_l"
      ],
      preferredRow: "front",
      backlineChance: 100,
      size: "L",
      tribe: "beast"
    },
    {
      id: "orca",
      name: "\u0E27\u0E32\u0E2C\u0E40\u0E1E\u0E0A\u0E0C\u0E06\u0E32\u0E15",
      rarity: "S",
      element: "water",
      archetype: "SPD",
      role: "Assassin",
      str: 54,
      agi: 65,
      sta: 52,
      signatureName: "\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E2D\u0E2D\u0E23\u0E4C\u0E01\u0E32\u0E09\u0E35\u0E01\u0E2A\u0E21\u0E38\u0E17\u0E23",
      signatureEffect: {
        type: "debuff_def",
        value: 0.3,
        duration: 2,
        chance: 0.7
      },
      ability: {
        id: "apex_pod_hunter",
        name: "\u0E21\u0E31\u0E08\u0E08\u0E38\u0E23\u0E32\u0E0A\u0E2A\u0E35\u0E19\u0E49\u0E33\u0E40\u0E07\u0E34\u0E19",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21 CRI% +10% \u0E41\u0E25\u0E30 SPD +8 \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E15\u0E34\u0E14\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E14\u0E39\u0E14\u0E40\u0E25\u0E37\u0E2D\u0E14 15% \u0E41\u0E25\u0E30\u0E25\u0E14 SPD \u0E28\u0E31\u0E15\u0E23\u0E39 15% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
      },
      defaultSkills: [
        "water_m2",
        "water_l",
        "martial_l",
        "trick_l"
      ],
      preferredRow: "front",
      backlineChance: 85,
      size: "L",
      tribe: "aquatic"
    },
    {
      id: "jellyfish",
      name: "\u0E41\u0E21\u0E07\u0E01\u0E30\u0E1E\u0E23\u0E38\u0E19",
      rarity: "S",
      element: "water",
      archetype: "BAL",
      role: "Controller",
      str: 62,
      agi: 55,
      sta: 55,
      signatureName: "\u0E21\u0E23\u0E2A\u0E38\u0E21\u0E2A\u0E32\u0E22\u0E43\u0E22\u0E21\u0E23\u0E13\u0E30",
      signatureEffect: {
        type: "stun",
        duration: 1,
        chance: 0.7
      },
      ability: {
        id: "nematocyst_paralysis",
        name: "\u0E2A\u0E31\u0E21\u0E1C\u0E31\u0E2A\u0E01\u0E31\u0E25\u0E1B\u0E31\u0E07\u0E2B\u0E32\u0E1E\u0E34\u0E29\u0E0A\u0E32",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E2B\u0E23\u0E37\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E40\u0E02\u0E47\u0E21\u0E1E\u0E34\u0E29\u0E40\u0E19\u0E21\u0E32\u0E42\u0E17\u0E0B\u0E34\u0E2A\u0E15\u0E4C \u0E17\u0E33\u0E43\u0E2B\u0E49\u0E28\u0E31\u0E15\u0E23\u0E39\u0E15\u0E34\u0E14\u0E2D\u0E31\u0E21\u0E1E\u0E32\u0E15 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E15\u0E31\u0E14\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E28\u0E31\u0E15\u0E23\u0E39 -8 \u0E41\u0E15\u0E49\u0E21"
      },
      defaultSkills: [
        "water_m2",
        "water_l",
        "trick_m2",
        "secret_l"
      ],
      preferredRow: "back",
      backlineChance: 20,
      size: "M",
      tribe: "aquatic"
    },
    {
      id: "dolphin",
      name: "\u0E42\u0E25\u0E21\u0E32",
      rarity: "S",
      element: "water",
      archetype: "BAL",
      role: "Supporter",
      str: 62,
      agi: 55,
      sta: 55,
      signatureName: "\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E2A\u0E35\u0E22\u0E07\u0E41\u0E2B\u0E48\u0E07\u0E1B\u0E32\u0E0F\u0E34\u0E2B\u0E32\u0E23\u0E34\u0E22\u0E4C",
      signatureEffect: {
        type: "heal_pct",
        value: 0.25,
        duration: 2,
        chance: 1,
        target: "all_allies"
      },
      customSigMult: 0,
      ability: {
        id: "echolocation_harmony",
        name: "\u0E42\u0E0B\u0E19\u0E32\u0E23\u0E4C\u0E2A\u0E30\u0E17\u0E49\u0E2D\u0E19\u0E2A\u0E15\u0E34\u0E1B\u0E31\u0E0D\u0E0D\u0E32",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 SP +10 \u0E41\u0E25\u0E30\u0E40\u0E23\u0E48\u0E07\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E15\u0E19\u0E40\u0E2D\u0E07\u0E41\u0E25\u0E30\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E19 +10 \u0E41\u0E15\u0E49\u0E21"
      },
      defaultSkills: [
        "water_m1",
        "water_l",
        "medical_l",
        "catalyst_l"
      ],
      preferredRow: "back",
      backlineChance: 0,
      size: "M",
      tribe: "aquatic"
    },
    {
      id: "bighorn",
      name: "\u0E41\u0E01\u0E30\u0E20\u0E39\u0E40\u0E02\u0E32",
      rarity: "B",
      element: "wind",
      archetype: "DEF",
      role: "Tank",
      str: 36,
      agi: 40,
      sta: 74,
      signatureName: "\u0E40\u0E02\u0E32\u0E40\u0E01\u0E25\u0E35\u0E22\u0E27\u0E1E\u0E2A\u0E38\u0E18\u0E32\u0E27\u0E32\u0E22\u0E38",
      signatureEffect: {
        type: "stun",
        duration: 1,
        chance: 0.25
      },
      ability: {
        id: "stand_against_gale",
        name: "\u0E22\u0E37\u0E19\u0E2B\u0E22\u0E31\u0E14\u0E15\u0E49\u0E32\u0E19\u0E25\u0E21\u0E01\u0E23\u0E14",
        description: "\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E1A\u0E25\u0E47\u0E2D\u0E01 Block Rate +10% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E1A\u0E25\u0E47\u0E2D\u0E01\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E1A\u0E31\u0E1F DEF +20% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)",
        procChance: 0.6
      },
      defaultSkills: [
        "wind_s",
        "wind_m2",
        "martial_s",
        "martial_m1"
      ],
      preferredRow: "front",
      backlineChance: 0.1,
      size: "M",
      tribe: "beast"
    },
    {
      id: "woodpecker",
      name: "\u0E19\u0E01\u0E2B\u0E31\u0E27\u0E02\u0E27\u0E32\u0E19",
      rarity: "B",
      element: "wind",
      archetype: "ATK",
      role: "Striker",
      str: 70,
      agi: 45,
      sta: 35,
      signatureName: "\u0E40\u0E08\u0E32\u0E30\u0E01\u0E30\u0E42\u0E2B\u0E25\u0E01\u0E04\u0E27\u0E32\u0E21\u0E40\u0E23\u0E47\u0E27\u0E40\u0E2A\u0E35\u0E22\u0E07",
      signatureEffect: {
        type: "debuff_def",
        value: 0.2,
        duration: 2,
        chance: 0.25
      },
      ability: {
        id: "woodpecker_drill_beak",
        name: "\u0E08\u0E30\u0E07\u0E2D\u0E22\u0E1B\u0E32\u0E01\u0E2A\u0E27\u0E48\u0E32\u0E19\u0E27\u0E32\u0E22\u0E38",
        description: "\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30 Armor Break +15% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E14\u0E32\u0E40\u0E21\u0E08\u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +15%",
        procChance: 0.6
      },
      defaultSkills: [
        "wind_s",
        "wind_m1",
        "martial_s",
        "trick_s"
      ],
      preferredRow: "front",
      backlineChance: 0.2,
      size: "S",
      tribe: "avian"
    },
    {
      id: "seagull",
      name: "\u0E19\u0E01\u0E19\u0E32\u0E07\u0E19\u0E27\u0E25",
      rarity: "B",
      element: "wind",
      archetype: "BAL",
      role: "Controller",
      str: 54,
      agi: 48,
      sta: 48,
      signatureName: "\u0E40\u0E2A\u0E35\u0E22\u0E07\u0E42\u0E27\u0E22\u0E27\u0E32\u0E22\u0E1B\u0E35\u0E01\u0E27\u0E32\u0E22\u0E38\u0E2A\u0E31\u0E1A\u0E2A\u0E19",
      signatureEffect: {
        type: "blind",
        duration: 2,
        chance: 0.25
      },
      ability: {
        id: "screeching_sea_gale",
        name: "\u0E40\u0E2A\u0E35\u0E22\u0E07\u0E2B\u0E27\u0E35\u0E14\u0E23\u0E49\u0E2D\u0E07\u0E42\u0E15\u0E49\u0E25\u0E21\u0E17\u0E30\u0E40\u0E25",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E25\u0E14\u0E04\u0E27\u0E32\u0E21\u0E41\u0E21\u0E48\u0E19\u0E22\u0E33\u0E28\u0E31\u0E15\u0E23\u0E39 HIT -12 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E02\u0E42\u0E21\u0E22\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E28\u0E31\u0E15\u0E23\u0E39 6 \u0E41\u0E15\u0E49\u0E21\u0E21\u0E32\u0E43\u0E2B\u0E49\u0E15\u0E19\u0E40\u0E2D\u0E07",
        procChance: 0.55
      },
      defaultSkills: [
        "wind_s",
        "wind_m1",
        "trick_s",
        "martial_s"
      ],
      preferredRow: "back",
      backlineChance: 0.7,
      size: "S",
      tribe: "avian"
    },
    {
      id: "dove",
      name: "\u0E19\u0E01\u0E1E\u0E34\u0E23\u0E32\u0E1A",
      rarity: "B",
      element: "wind",
      archetype: "BAL",
      role: "Supporter",
      str: 54,
      agi: 48,
      sta: 48,
      signatureName: "\u0E1B\u0E35\u0E01\u0E2A\u0E31\u0E19\u0E15\u0E34\u0E20\u0E32\u0E1E\u0E40\u0E22\u0E35\u0E22\u0E27\u0E22\u0E32",
      customSigMult: 0,
      signatureEffect: {
        type: "buff_spd",
        value: 0.15,
        duration: 2,
        chance: 1
      },
      ability: {
        id: "pure_breeze_cleanse",
        name: "\u0E2A\u0E32\u0E22\u0E25\u0E21\u0E1A\u0E23\u0E34\u0E2A\u0E38\u0E17\u0E18\u0E34\u0E4C\u0E1B\u0E31\u0E14\u0E40\u0E1B\u0E48\u0E32",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E25\u0E49\u0E32\u0E07 1 \u0E14\u0E35\u0E1A\u0E31\u0E1F\u0E43\u0E2B\u0E49\u0E15\u0E19\u0E40\u0E2D\u0E07 \u0E41\u0E25\u0E30\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 SP +8",
        procChance: 0.55
      },
      defaultSkills: [
        "wind_s",
        "wind_m2",
        "medical_s",
        "medical_m1"
      ],
      preferredRow: "back",
      backlineChance: 0.85,
      size: "S",
      tribe: "avian"
    },
    {
      id: "yak",
      name: "\u0E08\u0E32\u0E21\u0E23\u0E35",
      rarity: "A",
      element: "wind",
      archetype: "DEF",
      role: "Tank",
      str: 39,
      agi: 43,
      sta: 79,
      signatureName: "\u0E1B\u0E23\u0E32\u0E01\u0E32\u0E23\u0E27\u0E32\u0E22\u0E38\u0E2B\u0E34\u0E21\u0E32\u0E25\u0E31\u0E22",
      signatureEffect: {
        type: "shield",
        value: 0.15,
        duration: 2,
        chance: 1
      },
      ability: {
        id: "thick_fur_gale_shield",
        name: "\u0E02\u0E19\u0E2B\u0E19\u0E32\u0E15\u0E49\u0E32\u0E19\u0E1E\u0E32\u0E22\u0E38",
        description: "\u0E25\u0E14\u0E14\u0E32\u0E40\u0E21\u0E08\u0E17\u0E35\u0E48\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A 8% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E2A\u0E30\u0E1A\u0E31\u0E14\u0E04\u0E25\u0E37\u0E48\u0E19\u0E25\u0E21\u0E25\u0E14 ATK \u0E28\u0E31\u0E15\u0E23\u0E39 15% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)",
        procChance: 0.6
      },
      defaultSkills: [
        "wind_m1",
        "wind_m2",
        "martial_m1",
        "martial_m2"
      ],
      preferredRow: "front",
      backlineChance: 0.1,
      size: "L",
      tribe: "beast"
    },
    {
      id: "kangaroo",
      name: "\u0E08\u0E34\u0E07\u0E42\u0E08\u0E49",
      rarity: "A",
      element: "wind",
      archetype: "ATK",
      role: "Striker",
      str: 74,
      agi: 48,
      sta: 37,
      signatureName: "\u0E1A\u0E32\u0E17\u0E32\u0E27\u0E32\u0E22\u0E38\u0E17\u0E30\u0E25\u0E27\u0E07\u0E2D\u0E01",
      signatureEffect: {
        type: "stun",
        duration: 1,
        chance: 0.45
      },
      ability: {
        id: "shockwave_double_kick",
        name: "\u0E25\u0E39\u0E01\u0E16\u0E35\u0E1A\u0E04\u0E25\u0E37\u0E48\u0E19\u0E01\u0E23\u0E30\u0E41\u0E17\u0E01",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21 ATK +8% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E14\u0E32\u0E40\u0E21\u0E08\u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +18% \u0E41\u0E25\u0E30\u0E15\u0E31\u0E14\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E28\u0E31\u0E15\u0E23\u0E39 -8 \u0E41\u0E15\u0E49\u0E21",
        procChance: 0.65
      },
      defaultSkills: [
        "wind_m1",
        "wind_l",
        "martial_m1",
        "martial_m2"
      ],
      preferredRow: "front",
      backlineChance: 0.2,
      size: "M",
      tribe: "beast"
    },
    {
      id: "swan",
      name: "\u0E2B\u0E07\u0E2A\u0E4C",
      rarity: "A",
      element: "wind",
      archetype: "BAL",
      role: "Supporter",
      str: 58,
      agi: 51,
      sta: 51,
      signatureName: "\u0E23\u0E30\u0E1A\u0E33\u0E27\u0E32\u0E22\u0E38\u0E1E\u0E34\u0E17\u0E31\u0E01\u0E29\u0E4C\u0E0A\u0E35\u0E27\u0E32",
      customSigMult: 0,
      signatureEffect: {
        type: "shield",
        value: 0.12,
        duration: 2,
        chance: 1
      },
      ability: {
        id: "swan_dance_guardian",
        name: "\u0E23\u0E30\u0E1A\u0E33\u0E2B\u0E07\u0E2A\u0E4C\u0E04\u0E38\u0E49\u0E21\u0E17\u0E31\u0E1E",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E21\u0E2D\u0E1A\u0E40\u0E01\u0E23\u0E32\u0E30\u0E27\u0E32\u0E22\u0E38 5% Max HP (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E43\u0E2B\u0E49\u0E15\u0E19\u0E40\u0E2D\u0E07\u0E2B\u0E23\u0E37\u0E2D\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E19\u0E23\u0E48\u0E27\u0E21\u0E17\u0E35\u0E21",
        procChance: 0.6
      },
      defaultSkills: [
        "wind_m1",
        "wind_m2",
        "medical_m1",
        "catalyst_m1"
      ],
      preferredRow: "back",
      backlineChance: 0.85,
      size: "M",
      tribe: "avian"
    },
    {
      id: "ostrich",
      name: "\u0E19\u0E01\u0E01\u0E23\u0E30\u0E08\u0E2D\u0E01\u0E40\u0E17\u0E28",
      rarity: "S",
      element: "wind",
      archetype: "DEF",
      role: "Tank",
      str: 41,
      agi: 46,
      sta: 84,
      signatureName: "\u0E40\u0E15\u0E30\u0E2A\u0E01\u0E31\u0E14\u0E1E\u0E32\u0E22\u0E38\u0E04\u0E25\u0E31\u0E48\u0E07",
      signatureEffect: {
        type: "stun",
        duration: 1,
        chance: 0.7
      },
      ability: {
        id: "thick_hide_gale_runner",
        name: "\u0E2B\u0E19\u0E31\u0E07\u0E40\u0E2B\u0E19\u0E35\u0E22\u0E27\u0E27\u0E34\u0E48\u0E07\u0E42\u0E15\u0E49\u0E25\u0E21",
        description: "\u0E25\u0E14\u0E14\u0E32\u0E40\u0E21\u0E08\u0E17\u0E35\u0E48\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A 10% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35\u0E02\u0E13\u0E30 HP \u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32 60% \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A FLEE +15 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP 4% Max HP",
        procChance: 0.65
      },
      defaultSkills: [
        "wind_m2",
        "wind_l",
        "martial_m2",
        "martial_l"
      ],
      preferredRow: "front",
      backlineChance: 0.15,
      size: "L",
      tribe: "avian"
    },
    {
      id: "cassowary",
      name: "\u0E19\u0E01\u0E04\u0E32\u0E2A\u0E42\u0E0B\u0E27\u0E32\u0E23\u0E35",
      rarity: "S",
      element: "wind",
      archetype: "ATK",
      role: "Striker",
      str: 79,
      agi: 52,
      sta: 40,
      signatureName: "\u0E01\u0E23\u0E07\u0E40\u0E25\u0E47\u0E1A\u0E2A\u0E31\u0E07\u0E2B\u0E32\u0E23\u0E2A\u0E30\u0E1A\u0E31\u0E49\u0E19\u0E25\u0E21",
      signatureEffect: {
        type: "bleed",
        duration: 2,
        chance: 0.8
      },
      ability: {
        id: "cassowary_dagger_claw",
        name: "\u0E01\u0E23\u0E07\u0E40\u0E25\u0E47\u0E1A\u0E21\u0E35\u0E14\u0E14\u0E32\u0E1A\u0E27\u0E32\u0E22\u0E38",
        description: "\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30 Armor Break +15% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E17\u0E33\u0E14\u0E32\u0E40\u0E21\u0E08\u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +15% \u0E41\u0E25\u0E30\u0E17\u0E33\u0E43\u0E2B\u0E49\u0E28\u0E31\u0E15\u0E23\u0E39\u0E15\u0E34\u0E14\u0E40\u0E25\u0E37\u0E2D\u0E14\u0E44\u0E2B\u0E25\u0E1E\u0E34\u0E29 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)",
        procChance: 0.65
      },
      defaultSkills: [
        "wind_m1",
        "wind_l",
        "martial_m2",
        "martial_l"
      ],
      preferredRow: "front",
      backlineChance: 0.2,
      size: "M",
      tribe: "avian"
    },
    {
      id: "condor",
      name: "\u0E41\u0E23\u0E49\u0E07\u0E04\u0E2D\u0E19\u0E14\u0E2D\u0E23\u0E4C",
      rarity: "S",
      element: "wind",
      archetype: "BAL",
      role: "Controller",
      str: 62,
      agi: 55,
      sta: 55,
      signatureName: "\u0E44\u0E0B\u0E42\u0E04\u0E25\u0E19\u0E21\u0E2B\u0E32\u0E27\u0E32\u0E15\u0E20\u0E31\u0E22",
      signatureEffect: {
        type: "debuff_spd",
        value: 0.25,
        duration: 2,
        chance: 0.7
      },
      ability: {
        id: "condor_dominion_wings",
        name: "\u0E1E\u0E0D\u0E32\u0E01\u0E32\u0E07\u0E1B\u0E35\u0E01\u0E04\u0E38\u0E21\u0E19\u0E48\u0E32\u0E19\u0E1F\u0E49\u0E32",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E25\u0E21\u0E01\u0E14\u0E17\u0E31\u0E1A \u0E25\u0E14 SPD \u0E28\u0E31\u0E15\u0E23\u0E39 15% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E15\u0E31\u0E14\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E28\u0E31\u0E15\u0E23\u0E39 -8 \u0E41\u0E15\u0E49\u0E21",
        procChance: 0.6
      },
      defaultSkills: [
        "wind_m2",
        "wind_l",
        "trick_m2",
        "secret_l"
      ],
      preferredRow: "back",
      backlineChance: 0.8,
      size: "M",
      tribe: "avian"
    },
    {
      id: "quetzal",
      name: "\u0E19\u0E01\u0E40\u0E04\u0E27\u0E15\u0E0B\u0E31\u0E25",
      rarity: "S",
      element: "wind",
      archetype: "BAL",
      role: "Supporter",
      str: 62,
      agi: 55,
      sta: 55,
      signatureName: "\u0E21\u0E2B\u0E32\u0E1E\u0E23\u0E41\u0E2B\u0E48\u0E07\u0E40\u0E17\u0E1E\u0E40\u0E08\u0E49\u0E32\u0E2A\u0E32\u0E22\u0E25\u0E21",
      customSigMult: 0,
      signatureEffect: {
        type: "buff_spd",
        value: 0.25,
        duration: 2,
        chance: 1
      },
      ability: {
        id: "sacred_emerald_wind",
        name: "\u0E1E\u0E23\u0E2D\u0E31\u0E0D\u0E21\u0E13\u0E35\u0E2A\u0E32\u0E22\u0E25\u0E21\u0E28\u0E31\u0E01\u0E14\u0E34\u0E4C\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP 4% Max HP \u0E41\u0E25\u0E30\u0E40\u0E23\u0E48\u0E07\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E15\u0E19\u0E40\u0E2D\u0E07 +10 \u0E41\u0E15\u0E49\u0E21",
        procChance: 0.6
      },
      defaultSkills: [
        "wind_m2",
        "wind_l",
        "medical_l",
        "catalyst_l"
      ],
      preferredRow: "back",
      backlineChance: 0.85,
      size: "S",
      tribe: "avian"
    },
    {
      id: "cheetah",
      name: "\u0E40\u0E2A\u0E37\u0E2D\u0E0A\u0E35\u0E15\u0E32\u0E2B\u0E4C",
      rarity: "A",
      element: "wind",
      archetype: "SPD",
      role: "Assassin",
      str: 51,
      agi: 60,
      sta: 49,
      signatureName: "\u0E01\u0E23\u0E32\u0E21\u0E25\u0E48\u0E32\u0E04\u0E27\u0E32\u0E21\u0E40\u0E23\u0E47\u0E27 120km",
      signatureEffect: {
        type: "buff_cri",
        value: 0.2,
        duration: 2,
        chance: 0.45
      },
      ability: {
        id: "cheetah_sprint_burst",
        name: "\u0E2A\u0E1B\u0E23\u0E34\u0E19\u0E15\u0E4C\u0E2A\u0E32\u0E22\u0E25\u0E21\u0E1E\u0E23\u0E34\u0E1A\u0E15\u0E32",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21 SPD +10, FLEE +8 \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E40\u0E1B\u0E49\u0E32\u0E2B\u0E21\u0E32\u0E22\u0E17\u0E35\u0E48 SPD \u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32\u0E15\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A CRI% +15% \u0E41\u0E25\u0E30 CRI DMG +20%",
        procChance: 0.65
      },
      defaultSkills: [
        "wind_m1",
        "wind_m2",
        "martial_m1",
        "trick_m1"
      ],
      preferredRow: "front",
      backlineChance: 0.3,
      size: "M",
      tribe: "predator"
    },
    {
      id: "honey_badger",
      name: "\u0E2E\u0E31\u0E19\u0E19\u0E35\u0E48\u0E41\u0E1A\u0E14\u0E40\u0E08\u0E2D\u0E23\u0E4C",
      rarity: "B",
      element: "earth",
      archetype: "ATK",
      role: "Striker",
      str: 70,
      agi: 45,
      sta: 35,
      signatureName: "\u0E15\u0E30\u0E1B\u0E1A\u0E09\u0E35\u0E01\u0E2B\u0E34\u0E19\u0E1C\u0E32",
      signatureEffect: {
        type: "debuff_def",
        value: 0.2,
        duration: 2,
        chance: 0.25
      },
      ability: {
        id: "claw_break_stone",
        name: "\u0E01\u0E23\u0E07\u0E40\u0E25\u0E47\u0E1A\u0E17\u0E25\u0E32\u0E22\u0E28\u0E34\u0E25\u0E32",
        description: "\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30 Armor Break +15% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E14\u0E32\u0E40\u0E21\u0E08\u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +15%",
        procChance: 0.6
      },
      defaultSkills: [
        "earth_s",
        "earth_m1",
        "martial_s",
        "trick_s"
      ],
      preferredRow: "front",
      backlineChance: 0.2,
      size: "M",
      tribe: "predator"
    },
    {
      id: "gorilla",
      name: "\u0E01\u0E2D\u0E23\u0E34\u0E25\u0E25\u0E32",
      rarity: "A",
      element: "earth",
      archetype: "ATK",
      role: "Striker",
      str: 74,
      agi: 48,
      sta: 37,
      signatureName: "\u0E21\u0E2B\u0E32\u0E2B\u0E21\u0E31\u0E14\u0E01\u0E2D\u0E23\u0E34\u0E25\u0E25\u0E32\u0E17\u0E25\u0E32\u0E22\u0E1C\u0E32",
      signatureEffect: {
        type: "stun",
        duration: 1,
        chance: 0.45
      },
      ability: {
        id: "gorilla_ground_slam",
        name: "\u0E01\u0E33\u0E1B\u0E31\u0E49\u0E19\u0E28\u0E34\u0E25\u0E32\u0E17\u0E38\u0E1A\u0E1E\u0E2A\u0E38\u0E18\u0E32",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21 ATK +8% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E14\u0E32\u0E40\u0E21\u0E08\u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +18% \u0E41\u0E25\u0E30\u0E15\u0E31\u0E14\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E28\u0E31\u0E15\u0E23\u0E39 -10 \u0E41\u0E15\u0E49\u0E21",
        procChance: 0.65
      },
      defaultSkills: [
        "earth_m1",
        "earth_l",
        "martial_m1",
        "martial_m2"
      ],
      preferredRow: "front",
      backlineChance: 0.15,
      size: "L",
      tribe: "beast"
    },
    {
      id: "mole",
      name: "\u0E15\u0E31\u0E27\u0E15\u0E38\u0E48\u0E19",
      rarity: "B",
      element: "earth",
      archetype: "SPD",
      role: "Assassin",
      str: 48,
      agi: 57,
      sta: 46,
      signatureName: "\u0E17\u0E30\u0E25\u0E27\u0E07\u0E08\u0E38\u0E14\u0E15\u0E32\u0E22\u0E43\u0E15\u0E49\u0E1E\u0E34\u0E20\u0E1E",
      signatureEffect: {
        type: "buff_cri",
        value: 0.2,
        duration: 2,
        chance: 0.25
      },
      ability: {
        id: "burrow_ambush",
        name: "\u0E14\u0E33\u0E14\u0E34\u0E19\u0E25\u0E2D\u0E1A\u0E2A\u0E31\u0E07\u0E2B\u0E32\u0E23",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21 FLEE +8 \u0E41\u0E25\u0E30 SPD +6 \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E2B\u0E25\u0E1A\u0E2B\u0E25\u0E35\u0E01\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E2A\u0E27\u0E19\u0E01\u0E25\u0E31\u0E1A\u0E14\u0E49\u0E27\u0E22\u0E01\u0E32\u0E23\u0E02\u0E48\u0E27\u0E19\u0E41\u0E17\u0E07 (40% ATK)",
        procChance: 0.6
      },
      defaultSkills: [
        "earth_s",
        "earth_m1",
        "martial_s",
        "trick_s"
      ],
      preferredRow: "front",
      backlineChance: 0.3,
      size: "S",
      tribe: "beast"
    },
    {
      id: "cougar",
      name: "\u0E40\u0E2A\u0E37\u0E2D\u0E1E\u0E39\u0E21\u0E48\u0E32",
      rarity: "A",
      element: "earth",
      archetype: "SPD",
      role: "Assassin",
      str: 51,
      agi: 60,
      sta: 49,
      signatureName: "\u0E1E\u0E38\u0E48\u0E07\u0E02\u0E22\u0E49\u0E33\u0E08\u0E32\u0E01\u0E1C\u0E32\u0E2B\u0E34\u0E19",
      signatureEffect: {
        type: "blind",
        duration: 2,
        chance: 0.45
      },
      ability: {
        id: "cliff_stalker",
        name: "\u0E19\u0E31\u0E01\u0E25\u0E48\u0E32\u0E0B\u0E2D\u0E01\u0E2B\u0E34\u0E19\u0E1C\u0E32",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21 SPD +10, FLEE +8 \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E40\u0E1B\u0E49\u0E32\u0E2B\u0E21\u0E32\u0E22\u0E17\u0E35\u0E48 SPD \u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32\u0E15\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A CRI% +15% \u0E41\u0E25\u0E30 CRI DMG +20%",
        procChance: 0.65
      },
      defaultSkills: [
        "earth_m1",
        "earth_m2",
        "martial_m1",
        "trick_m1"
      ],
      preferredRow: "front",
      backlineChance: 0.3,
      size: "M",
      tribe: "predator"
    },
    {
      id: "perentie",
      name: "\u0E15\u0E30\u0E01\u0E27\u0E14\u0E17\u0E23\u0E32\u0E22\u0E22\u0E31\u0E01\u0E29\u0E4C",
      rarity: "S",
      element: "earth",
      archetype: "SPD",
      role: "Assassin",
      str: 54,
      agi: 65,
      sta: 52,
      signatureName: "\u0E04\u0E21\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E1E\u0E2A\u0E38\u0E18\u0E32\u0E1B\u0E25\u0E34\u0E14\u0E0A\u0E35\u0E1E",
      signatureEffect: {
        type: "debuff_def",
        value: 0.3,
        duration: 2,
        chance: 0.7
      },
      ability: {
        id: "sand_dragon_ambush",
        name: "\u0E21\u0E31\u0E07\u0E01\u0E23\u0E14\u0E34\u0E19\u0E0B\u0E38\u0E48\u0E21\u0E2A\u0E31\u0E07\u0E2B\u0E32\u0E23",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21 CRI% +10% \u0E41\u0E25\u0E30 SPD +8 \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E15\u0E34\u0E14\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E14\u0E39\u0E14\u0E40\u0E25\u0E37\u0E2D\u0E14 15% \u0E41\u0E25\u0E30\u0E25\u0E14 DEF \u0E28\u0E31\u0E15\u0E23\u0E39 25% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)",
        procChance: 0.65
      },
      defaultSkills: [
        "earth_m2",
        "earth_l",
        "martial_l",
        "trick_l"
      ],
      preferredRow: "front",
      backlineChance: 0.25,
      size: "M",
      tribe: "reptile"
    },
    {
      id: "prairie_dog",
      name: "\u0E41\u0E1E\u0E23\u0E35\u0E48\u0E14\u0E47\u0E2D\u0E01",
      rarity: "B",
      element: "earth",
      archetype: "BAL",
      role: "Controller",
      str: 54,
      agi: 48,
      sta: 48,
      signatureName: "\u0E40\u0E2A\u0E35\u0E22\u0E07\u0E40\u0E15\u0E37\u0E2D\u0E19\u0E1B\u0E48\u0E27\u0E19\u0E1E\u0E2A\u0E38\u0E18\u0E32",
      signatureEffect: {
        type: "root",
        duration: 2,
        chance: 0.25
      },
      ability: {
        id: "pitfall_trap",
        name: "\u0E2B\u0E25\u0E38\u0E21\u0E1E\u0E23\u0E32\u0E07\u0E14\u0E34\u0E19\u0E17\u0E23\u0E38\u0E14",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E17\u0E33\u0E43\u0E2B\u0E49\u0E28\u0E31\u0E15\u0E23\u0E39\u0E15\u0E34\u0E14\u0E2A\u0E42\u0E25\u0E27\u0E4C (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E15\u0E31\u0E14\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E28\u0E31\u0E15\u0E23\u0E39 -6 \u0E41\u0E15\u0E49\u0E21",
        procChance: 0.55
      },
      defaultSkills: [
        "earth_s",
        "earth_m1",
        "trick_s",
        "secret_s"
      ],
      preferredRow: "back",
      backlineChance: 0.75,
      size: "S",
      tribe: "beast"
    },
    {
      id: "anteater",
      name: "\u0E15\u0E31\u0E27\u0E01\u0E34\u0E19\u0E21\u0E14\u0E22\u0E31\u0E01\u0E29\u0E4C",
      rarity: "A",
      element: "earth",
      archetype: "BAL",
      role: "Controller",
      str: 58,
      agi: 51,
      sta: 51,
      signatureName: "\u0E01\u0E23\u0E07\u0E40\u0E25\u0E47\u0E1A\u0E17\u0E25\u0E32\u0E22\u0E08\u0E2D\u0E21\u0E1B\u0E25\u0E27\u0E01",
      signatureEffect: {
        type: "stun",
        duration: 1,
        chance: 0.45
      },
      ability: {
        id: "quicksand_vortex",
        name: "\u0E27\u0E31\u0E07\u0E27\u0E19\u0E17\u0E23\u0E32\u0E22\u0E14\u0E39\u0E14\u0E01\u0E25\u0E37\u0E19",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E17\u0E33\u0E43\u0E2B\u0E49\u0E28\u0E31\u0E15\u0E23\u0E39\u0E15\u0E34\u0E14\u0E2A\u0E42\u0E25\u0E27\u0E4C (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E42\u0E14\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E15\u0E23\u0E36\u0E07\u0E28\u0E31\u0E15\u0E23\u0E39 Root (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)",
        procChance: 0.5
      },
      defaultSkills: [
        "earth_m1",
        "earth_m2",
        "trick_m1",
        "secret_m2"
      ],
      preferredRow: "back",
      backlineChance: 0.75,
      size: "M",
      tribe: "beast"
    },
    {
      id: "elephant",
      name: "\u0E0A\u0E49\u0E32\u0E07\u0E41\u0E2D\u0E1F\u0E23\u0E34\u0E01\u0E32",
      rarity: "S",
      element: "earth",
      archetype: "BAL",
      role: "Controller",
      str: 62,
      agi: 55,
      sta: 55,
      signatureName: "\u0E21\u0E2B\u0E32\u0E41\u0E1C\u0E48\u0E19\u0E14\u0E34\u0E19\u0E44\u0E2B\u0E27\u0E2A\u0E30\u0E17\u0E49\u0E32\u0E19\u0E20\u0E1E",
      signatureEffect: {
        type: "stun",
        duration: 1,
        chance: 0.7
      },
      ability: {
        id: "earthquake_footsteps",
        name: "\u0E1D\u0E35\u0E40\u0E17\u0E49\u0E32\u0E1E\u0E2A\u0E38\u0E18\u0E32\u0E01\u0E31\u0E21\u0E1B\u0E19\u0E32\u0E17",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E04\u0E25\u0E37\u0E48\u0E19\u0E2A\u0E30\u0E40\u0E17\u0E37\u0E2D\u0E19\u0E14\u0E34\u0E19 \u0E25\u0E14 SPD \u0E28\u0E31\u0E15\u0E23\u0E39 15% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E15\u0E31\u0E14\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E28\u0E31\u0E15\u0E23\u0E39 -8 \u0E41\u0E15\u0E49\u0E21",
        procChance: 0.6
      },
      defaultSkills: [
        "earth_m2",
        "earth_l",
        "trick_m2",
        "secret_l"
      ],
      preferredRow: "back",
      backlineChance: 0.8,
      size: "L",
      tribe: "beast"
    },
    {
      id: "wombat",
      name: "\u0E15\u0E31\u0E27\u0E27\u0E2D\u0E21\u0E41\u0E1A\u0E15",
      rarity: "A",
      element: "earth",
      archetype: "BAL",
      role: "Supporter",
      str: 58,
      agi: 51,
      sta: 51,
      signatureName: "\u0E1B\u0E23\u0E32\u0E01\u0E32\u0E23\u0E42\u0E1E\u0E23\u0E07\u0E14\u0E34\u0E19\u0E1E\u0E34\u0E17\u0E31\u0E01\u0E29\u0E4C",
      customSigMult: 0,
      signatureEffect: {
        type: "buff_def",
        value: 0.2,
        duration: 2,
        chance: 1
      },
      ability: {
        id: "burrow_safehaven",
        name: "\u0E42\u0E1E\u0E23\u0E07\u0E14\u0E34\u0E19\u0E01\u0E33\u0E1A\u0E31\u0E07\u0E20\u0E31\u0E22",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E21\u0E2D\u0E1A\u0E40\u0E01\u0E23\u0E32\u0E30\u0E14\u0E34\u0E19 5% Max HP (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E43\u0E2B\u0E49\u0E15\u0E19\u0E40\u0E2D\u0E07\u0E2B\u0E23\u0E37\u0E2D\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E19\u0E23\u0E48\u0E27\u0E21\u0E17\u0E35\u0E21",
        procChance: 0.6
      },
      defaultSkills: [
        "earth_m1",
        "earth_m2",
        "medical_m1",
        "catalyst_m1"
      ],
      preferredRow: "back",
      backlineChance: 0.85,
      size: "M",
      tribe: "beast"
    },
    {
      id: "giraffe",
      name: "\u0E22\u0E35\u0E23\u0E32\u0E1F",
      rarity: "S",
      element: "earth",
      archetype: "BAL",
      role: "Supporter",
      str: 62,
      agi: 55,
      sta: 55,
      signatureName: "\u0E1E\u0E23\u0E21\u0E34\u0E48\u0E07\u0E02\u0E27\u0E31\u0E0D\u0E41\u0E2B\u0E48\u0E07\u0E1C\u0E37\u0E19\u0E14\u0E34\u0E19",
      customSigMult: 0,
      signatureEffect: {
        type: "buff_def",
        value: 0.25,
        duration: 2,
        chance: 1
      },
      ability: {
        id: "high_ground_blessing",
        name: "\u0E1E\u0E23\u0E40\u0E19\u0E15\u0E23\u0E1E\u0E2A\u0E38\u0E18\u0E32\u0E2A\u0E39\u0E07\u0E0A\u0E31\u0E19",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP 4% Max HP \u0E41\u0E25\u0E30\u0E40\u0E23\u0E48\u0E07\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E15\u0E19\u0E40\u0E2D\u0E07 +10 \u0E41\u0E15\u0E49\u0E21",
        procChance: 0.6
      },
      defaultSkills: [
        "earth_m2",
        "earth_l",
        "medical_l",
        "catalyst_l"
      ],
      preferredRow: "back",
      backlineChance: 0.85,
      size: "L",
      tribe: "beast"
    },
    {
      id: "sloth",
      name: "\u0E15\u0E31\u0E27\u0E2A\u0E25\u0E47\u0E2D\u0E18",
      rarity: "B",
      element: "plant",
      archetype: "DEF",
      role: "Tank",
      str: 38,
      agi: 22,
      sta: 90,
      signatureName: "\u0E42\u0E2D\u0E1A\u0E01\u0E2D\u0E14\u0E40\u0E16\u0E32\u0E27\u0E31\u0E25\u0E22\u0E4C\u0E1E\u0E24\u0E01\u0E29\u0E32",
      signatureEffect: {
        type: "buff_def",
        value: 0.2,
        duration: 2,
        chance: 0.25
      },
      ability: {
        id: "moss_coat",
        name: "\u0E21\u0E2D\u0E2A\u0E1E\u0E07\u0E44\u0E1E\u0E23\u0E2B\u0E48\u0E2D\u0E2B\u0E38\u0E49\u0E21",
        description: "\u0E25\u0E14\u0E14\u0E32\u0E40\u0E21\u0E08\u0E08\u0E32\u0E01\u0E01\u0E32\u0E23\u0E42\u0E08\u0E21\u0E15\u0E35\u0E25\u0E07 10% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP 3% \u0E02\u0E2D\u0E07 Max HP",
        procChance: 0.5
      },
      defaultSkills: [
        "plant_m1",
        "plant_m2",
        "medical_s",
        "medical_m1"
      ],
      preferredRow: "front",
      backlineChance: 0.1,
      size: "M",
      tribe: "beast"
    },
    {
      id: "tapir",
      name: "\u0E2A\u0E21\u0E40\u0E2A\u0E23\u0E47\u0E08",
      rarity: "A",
      element: "plant",
      archetype: "DEF",
      role: "Tank",
      str: 39,
      agi: 43,
      sta: 79,
      signatureName: "\u0E25\u0E30\u0E2D\u0E2D\u0E07\u0E19\u0E34\u0E17\u0E23\u0E32\u0E01\u0E25\u0E37\u0E19\u0E1D\u0E31\u0E19",
      signatureEffect: {
        type: "sleep",
        duration: 2,
        chance: 0.7
      },
      ability: {
        id: "ancient_forest_hide",
        name: "\u0E2B\u0E19\u0E31\u0E07\u0E2B\u0E19\u0E32\u0E1E\u0E07\u0E44\u0E1E\u0E23\u0E21\u0E2B\u0E32\u0E01\u0E32\u0E2C",
        description: "\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E1A\u0E25\u0E47\u0E2D\u0E01 Block +12% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E1A\u0E25\u0E47\u0E2D\u0E01\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP 4% \u0E41\u0E25\u0E30\u0E21\u0E2D\u0E1A\u0E40\u0E01\u0E23\u0E32\u0E30 6% Max HP",
        procChance: 0.6
      },
      defaultSkills: [
        "plant_m1",
        "plant_l",
        "medical_m1",
        "martial_m1"
      ],
      preferredRow: "front",
      backlineChance: 0.15,
      size: "L",
      tribe: "beast"
    },
    {
      id: "panda",
      name: "\u0E2B\u0E21\u0E35\u0E41\u0E1E\u0E19\u0E14\u0E49\u0E32",
      rarity: "S",
      element: "plant",
      archetype: "DEF",
      role: "Tank",
      str: 41,
      agi: 46,
      sta: 84,
      signatureName: "\u0E21\u0E2B\u0E32\u0E1E\u0E2A\u0E38\u0E18\u0E32\u0E44\u0E1C\u0E48\u0E1E\u0E31\u0E19\u0E25\u0E33",
      signatureEffect: {
        type: "shield",
        value: 0.2,
        duration: 2,
        chance: 0.7
      },
      ability: {
        id: "bamboo_fortress",
        name: "\u0E1B\u0E23\u0E32\u0E01\u0E32\u0E23\u0E1B\u0E48\u0E32\u0E44\u0E1C\u0E48\u0E2A\u0E30\u0E1A\u0E31\u0E14",
        description: "\u0E25\u0E14\u0E14\u0E32\u0E40\u0E21\u0E08\u0E08\u0E32\u0E01\u0E01\u0E32\u0E23\u0E42\u0E08\u0E21\u0E15\u0E35\u0E25\u0E07 10% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D HP \u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32 60% \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP 5% Max HP \u0E41\u0E25\u0E30\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E1A\u0E31\u0E1F DEF +25% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)",
        procChance: 0.65
      },
      defaultSkills: [
        "plant_m2",
        "plant_l",
        "martial_m2",
        "medical_m2"
      ],
      preferredRow: "front",
      backlineChance: 0.1,
      size: "L",
      tribe: "beast"
    },
    {
      id: "moose",
      name: "\u0E01\u0E27\u0E32\u0E07\u0E21\u0E39\u0E2A",
      rarity: "A",
      element: "plant",
      archetype: "ATK",
      role: "Striker",
      str: 74,
      agi: 48,
      sta: 37,
      signatureName: "\u0E02\u0E27\u0E34\u0E14\u0E17\u0E30\u0E25\u0E27\u0E07\u0E44\u0E1E\u0E23\u0E2A\u0E19",
      signatureEffect: {
        type: "stun",
        duration: 1,
        chance: 0.45
      },
      ability: {
        id: "titan_antler_charge",
        name: "\u0E40\u0E02\u0E32\u0E21\u0E2B\u0E32\u0E22\u0E31\u0E01\u0E29\u0E4C\u0E1E\u0E31\u0E07\u0E1E\u0E34\u0E19\u0E32\u0E28",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21 ATK +8% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E14\u0E32\u0E40\u0E21\u0E08\u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +18% \u0E41\u0E25\u0E30\u0E15\u0E31\u0E14\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E28\u0E31\u0E15\u0E23\u0E39 -8 \u0E41\u0E15\u0E49\u0E21",
        procChance: 0.65
      },
      defaultSkills: [
        "plant_m1",
        "plant_l",
        "martial_m1",
        "martial_m2"
      ],
      preferredRow: "front",
      backlineChance: 0.15,
      size: "L",
      tribe: "beast"
    },
    {
      id: "leaf_insect",
      name: "\u0E15\u0E31\u0E4A\u0E01\u0E41\u0E15\u0E19\u0E43\u0E1A\u0E44\u0E21\u0E49",
      rarity: "B",
      element: "plant",
      archetype: "SPD",
      role: "Assassin",
      str: 48,
      agi: 57,
      sta: 46,
      signatureName: "\u0E04\u0E21\u0E40\u0E04\u0E35\u0E49\u0E22\u0E27\u0E43\u0E1A\u0E44\u0E21\u0E49\u0E1B\u0E25\u0E34\u0E14\u0E0A\u0E35\u0E1E",
      signatureEffect: {
        type: "buff_cri",
        value: 0.2,
        duration: 2,
        chance: 0.25
      },
      ability: {
        id: "foliage_cloak",
        name: "\u0E1E\u0E23\u0E32\u0E07\u0E43\u0E1A\u0E44\u0E21\u0E49\u0E1E\u0E23\u0E34\u0E1A\u0E15\u0E32",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21 FLEE +8 \u0E41\u0E25\u0E30 SPD +6 \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E2B\u0E25\u0E1A\u0E2B\u0E25\u0E35\u0E01\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E2A\u0E27\u0E19\u0E01\u0E25\u0E31\u0E1A\u0E14\u0E49\u0E27\u0E22\u0E04\u0E21\u0E21\u0E35\u0E14\u0E43\u0E1A\u0E44\u0E21\u0E49 (40% ATK)",
        procChance: 0.6
      },
      defaultSkills: [
        "plant_s",
        "plant_m1",
        "martial_s",
        "trick_s"
      ],
      preferredRow: "front",
      backlineChance: 0.25,
      size: "S",
      tribe: "insect"
    },
    {
      id: "ocelot",
      name: "\u0E40\u0E2A\u0E37\u0E2D\u0E14\u0E32\u0E27\u0E42\u0E2D\u0E0B\u0E35\u0E25\u0E47\u0E2D\u0E15",
      rarity: "A",
      element: "plant",
      archetype: "SPD",
      role: "Assassin",
      str: 51,
      agi: 60,
      sta: 49,
      signatureName: "\u0E01\u0E23\u0E07\u0E40\u0E25\u0E47\u0E1A\u0E1E\u0E23\u0E32\u0E19\u0E1E\u0E07\u0E44\u0E1E\u0E23",
      signatureEffect: {
        type: "blind",
        duration: 2,
        chance: 0.45
      },
      ability: {
        id: "bush_ambush",
        name: "\u0E0B\u0E38\u0E48\u0E21\u0E25\u0E48\u0E32\u0E1E\u0E07\u0E1E\u0E38\u0E48\u0E21",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21 SPD +10, FLEE +8 \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E40\u0E1B\u0E49\u0E32\u0E2B\u0E21\u0E32\u0E22\u0E17\u0E35\u0E48 SPD \u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32\u0E15\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A CRI% +15% \u0E41\u0E25\u0E30 CRI DMG +20%",
        procChance: 0.65
      },
      defaultSkills: [
        "plant_m1",
        "plant_l",
        "martial_m1",
        "trick_m1"
      ],
      preferredRow: "front",
      backlineChance: 0.25,
      size: "M",
      tribe: "predator"
    },
    {
      id: "clouded_leopard",
      name: "\u0E40\u0E2A\u0E37\u0E2D\u0E25\u0E32\u0E22\u0E40\u0E21\u0E06",
      rarity: "S",
      element: "plant",
      archetype: "SPD",
      role: "Assassin",
      str: 54,
      agi: 65,
      sta: 52,
      signatureName: "\u0E42\u0E09\u0E1A\u0E2A\u0E31\u0E07\u0E2B\u0E32\u0E23\u0E22\u0E2D\u0E14\u0E40\u0E23\u0E37\u0E2D\u0E19\u0E44\u0E1E\u0E23",
      signatureEffect: {
        type: "debuff_def",
        value: 0.3,
        duration: 2,
        chance: 0.7
      },
      ability: {
        id: "canopy_shadow_fang",
        name: "\u0E01\u0E23\u0E07\u0E40\u0E25\u0E47\u0E1A\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E40\u0E07\u0E32\u0E1E\u0E24\u0E01\u0E29\u0E32",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21 CRI% +10% \u0E41\u0E25\u0E30 SPD +8 \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E15\u0E34\u0E14\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E14\u0E39\u0E14\u0E40\u0E25\u0E37\u0E2D\u0E14 15% \u0E41\u0E25\u0E30\u0E25\u0E14 DEF \u0E28\u0E31\u0E15\u0E23\u0E39 25% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)",
        procChance: 0.65
      },
      defaultSkills: [
        "plant_l",
        "plant_m1",
        "martial_m2",
        "trick_l"
      ],
      preferredRow: "front",
      backlineChance: 0.2,
      size: "M",
      tribe: "predator"
    },
    {
      id: "chameleon",
      name: "\u0E01\u0E34\u0E49\u0E07\u0E01\u0E48\u0E32\u0E04\u0E32\u0E40\u0E21\u0E40\u0E25\u0E35\u0E22\u0E19",
      rarity: "B",
      element: "plant",
      archetype: "BAL",
      role: "Controller",
      str: 54,
      agi: 48,
      sta: 48,
      signatureName: "\u0E2A\u0E30\u0E01\u0E14\u0E15\u0E32\u0E2A\u0E25\u0E31\u0E1A\u0E2A\u0E35\u0E25\u0E27\u0E07\u0E15\u0E32",
      signatureEffect: {
        type: "root",
        duration: 2,
        chance: 0.25
      },
      ability: {
        id: "vine_tongue_catch",
        name: "\u0E25\u0E34\u0E49\u0E19\u0E15\u0E27\u0E31\u0E14\u0E40\u0E16\u0E32\u0E27\u0E31\u0E25\u0E22\u0E4C\u0E1E\u0E24\u0E01\u0E29\u0E32",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E17\u0E33\u0E43\u0E2B\u0E49\u0E28\u0E31\u0E15\u0E23\u0E39\u0E15\u0E34\u0E14\u0E2A\u0E42\u0E25\u0E27\u0E4C (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E15\u0E31\u0E14\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E28\u0E31\u0E15\u0E23\u0E39 -6 \u0E41\u0E15\u0E49\u0E21",
        procChance: 0.55
      },
      defaultSkills: [
        "plant_s",
        "plant_m1",
        "trick_s",
        "trick_m1"
      ],
      preferredRow: "front",
      backlineChance: 0.3,
      size: "S",
      tribe: "reptile"
    },
    {
      id: "gibbon",
      name: "\u0E0A\u0E30\u0E19\u0E35",
      rarity: "A",
      element: "plant",
      archetype: "BAL",
      role: "Controller",
      str: 58,
      agi: 51,
      sta: 51,
      signatureName: "\u0E40\u0E16\u0E32\u0E27\u0E31\u0E25\u0E22\u0E4C\u0E1E\u0E31\u0E19\u0E18\u0E19\u0E32\u0E01\u0E32\u0E23\u0E42\u0E2B\u0E19\u0E2A\u0E27\u0E32\u0E17",
      signatureEffect: {
        type: "stun",
        duration: 1,
        chance: 0.45
      },
      ability: {
        id: "wild_canopy_howl",
        name: "\u0E40\u0E2A\u0E35\u0E22\u0E07\u0E01\u0E39\u0E48\u0E01\u0E49\u0E2D\u0E07\u0E1E\u0E07\u0E44\u0E1E\u0E23",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E25\u0E14\u0E04\u0E27\u0E32\u0E21\u0E41\u0E21\u0E48\u0E19\u0E22\u0E33\u0E28\u0E31\u0E15\u0E23\u0E39 HIT -15 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E15\u0E31\u0E14\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E28\u0E31\u0E15\u0E23\u0E39 -8 \u0E41\u0E15\u0E49\u0E21",
        procChance: 0.6
      },
      defaultSkills: [
        "plant_m1",
        "plant_m2",
        "trick_m1",
        "trick_m2"
      ],
      preferredRow: "front",
      backlineChance: 0.25,
      size: "M",
      tribe: "beast"
    },
    {
      id: "orangutan",
      name: "\u0E2D\u0E38\u0E23\u0E31\u0E07\u0E2D\u0E38\u0E15\u0E31\u0E07",
      rarity: "S",
      element: "plant",
      archetype: "BAL",
      role: "Controller",
      str: 62,
      agi: 55,
      sta: 55,
      signatureName: "\u0E21\u0E2B\u0E32\u0E1E\u0E24\u0E01\u0E29\u0E32\u0E17\u0E25\u0E32\u0E22\u0E20\u0E1E",
      signatureEffect: {
        type: "stun",
        duration: 1,
        chance: 0.7
      },
      ability: {
        id: "ancient_root_weave",
        name: "\u0E23\u0E32\u0E01\u0E44\u0E21\u0E49\u0E1E\u0E2A\u0E38\u0E18\u0E32\u0E1E\u0E31\u0E19\u0E18\u0E19\u0E32\u0E01\u0E32\u0E23",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E1A\u0E31\u0E0D\u0E0A\u0E32\u0E40\u0E16\u0E32\u0E27\u0E31\u0E25\u0E22\u0E4C\u0E23\u0E31\u0E14 \u0E25\u0E14 SPD \u0E28\u0E31\u0E15\u0E23\u0E39 15% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E15\u0E31\u0E14\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E28\u0E31\u0E15\u0E23\u0E39 -8 \u0E41\u0E15\u0E49\u0E21",
        procChance: 0.6
      },
      defaultSkills: [
        "plant_m2",
        "plant_l",
        "trick_m2",
        "trick_l"
      ],
      preferredRow: "front",
      backlineChance: 0.2,
      size: "M",
      tribe: "beast"
    },
    {
      id: "koala",
      name: "\u0E42\u0E04\u0E2D\u0E32\u0E25\u0E32",
      rarity: "B",
      element: "plant",
      archetype: "BAL",
      role: "Supporter",
      str: 54,
      agi: 48,
      sta: 48,
      signatureName: "\u0E44\u0E2D\u0E2D\u0E38\u0E48\u0E19\u0E1E\u0E24\u0E01\u0E29\u0E32\u0E42\u0E2D\u0E1A\u0E19\u0E34\u0E17\u0E23\u0E32",
      signatureEffect: {
        type: "buff_def",
        value: 0.15,
        duration: 2,
        chance: 1
      },
      customSigMult: 0,
      ability: {
        id: "eucalyptus_rest",
        name: "\u0E01\u0E25\u0E34\u0E48\u0E19\u0E22\u0E39\u0E04\u0E32\u0E25\u0E34\u0E1B\u0E15\u0E31\u0E2A\u0E1C\u0E48\u0E2D\u0E19\u0E04\u0E25\u0E32\u0E22",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E25\u0E49\u0E32\u0E07 1 \u0E14\u0E35\u0E1A\u0E31\u0E1F\u0E43\u0E2B\u0E49\u0E15\u0E19\u0E40\u0E2D\u0E07 \u0E41\u0E25\u0E30\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 SP +8",
        procChance: 0.55
      },
      defaultSkills: [
        "plant_s",
        "plant_m2",
        "medical_s",
        "medical_m1"
      ],
      preferredRow: "back",
      backlineChance: 0.35,
      size: "S",
      tribe: "beast"
    },
    {
      id: "hornbill",
      name: "\u0E19\u0E01\u0E40\u0E07\u0E37\u0E2D\u0E01",
      rarity: "S",
      element: "plant",
      archetype: "BAL",
      role: "Supporter",
      str: 62,
      agi: 55,
      sta: 55,
      signatureName: "\u0E1E\u0E23\u0E21\u0E2B\u0E32\u0E27\u0E19\u0E32\u0E25\u0E31\u0E22\u0E1E\u0E34\u0E17\u0E31\u0E01\u0E29\u0E4C\u0E0A\u0E35\u0E1E",
      signatureEffect: {
        type: "buff_def",
        value: 0.25,
        duration: 2,
        chance: 1
      },
      customSigMult: 0,
      ability: {
        id: "seed_of_rebirth",
        name: "\u0E40\u0E21\u0E25\u0E47\u0E14\u0E1E\u0E31\u0E19\u0E18\u0E38\u0E4C\u0E1E\u0E24\u0E01\u0E29\u0E32\u0E1F\u0E37\u0E49\u0E19\u0E0A\u0E35\u0E1E",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP 4% Max HP \u0E41\u0E25\u0E30\u0E40\u0E23\u0E48\u0E07\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E15\u0E19\u0E40\u0E2D\u0E07 +10 \u0E41\u0E15\u0E49\u0E21",
        procChance: 0.6
      },
      defaultSkills: [
        "plant_l",
        "plant_aoe",
        "medical_m2",
        "medical_l"
      ],
      preferredRow: "back",
      backlineChance: 0.3,
      size: "M",
      tribe: "avian"
    },
    {
      id: "toad",
      name: "\u0E04\u0E32\u0E07\u0E04\u0E01",
      rarity: "B",
      element: "poison",
      archetype: "DEF",
      role: "Tank",
      str: 36,
      agi: 40,
      sta: 74,
      signatureName: "\u0E04\u0E32\u0E07\u0E04\u0E01\u0E1E\u0E48\u0E19\u0E22\u0E32\u0E07\u0E1E\u0E34\u0E29\u0E2A\u0E01\u0E31\u0E14\u0E17\u0E31\u0E1E",
      signatureEffect: {
        type: "poison",
        duration: 3,
        chance: 0.45
      },
      ability: {
        id: "bufotoxin_skin",
        name: "\u0E22\u0E32\u0E07\u0E1E\u0E34\u0E29\u0E04\u0E32\u0E07\u0E04\u0E01\u0E04\u0E38\u0E49\u0E21\u0E01\u0E32\u0E22",
        description: "\u0E25\u0E14\u0E14\u0E32\u0E40\u0E21\u0E08\u0E08\u0E32\u0E01\u0E01\u0E32\u0E23\u0E42\u0E08\u0E21\u0E15\u0E35\u0E25\u0E07 10% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E17\u0E33\u0E43\u0E2B\u0E49\u0E1C\u0E39\u0E49\u0E42\u0E08\u0E21\u0E15\u0E35\u0E15\u0E34\u0E14\u0E1E\u0E34\u0E29 1 \u0E0A\u0E31\u0E49\u0E19 (3 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)",
        procChance: 0.55
      },
      defaultSkills: [
        "poison_s",
        "poison_m1",
        "martial_s",
        "trick_s"
      ],
      preferredRow: "front",
      backlineChance: 0.15,
      size: "S",
      tribe: "reptile"
    },
    {
      id: "centipede",
      name: "\u0E15\u0E30\u0E02\u0E32\u0E1A",
      rarity: "B",
      element: "poison",
      archetype: "ATK",
      role: "Striker",
      str: 70,
      agi: 45,
      sta: 35,
      signatureName: "\u0E01\u0E23\u0E07\u0E40\u0E25\u0E47\u0E1A\u0E23\u0E49\u0E2D\u0E22\u0E02\u0E32\u0E23\u0E38\u0E21\u0E17\u0E36\u0E49\u0E07",
      signatureEffect: {
        type: "bleed",
        duration: 3,
        chance: 0.45
      },
      ability: {
        id: "thousand_leg_fang",
        name: "\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E02\u0E22\u0E49\u0E33\u0E23\u0E49\u0E2D\u0E22\u0E02\u0E32",
        description: "\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30 Armor Break +15% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E40\u0E1B\u0E49\u0E32\u0E2B\u0E21\u0E32\u0E22\u0E17\u0E35\u0E48\u0E15\u0E34\u0E14\u0E1E\u0E34\u0E29\u0E2D\u0E22\u0E39\u0E48\u0E41\u0E25\u0E49\u0E27 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E17\u0E33\u0E14\u0E32\u0E40\u0E21\u0E08\u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +18%",
        procChance: 0.6
      },
      defaultSkills: [
        "poison_s",
        "poison_m2",
        "martial_s",
        "martial_m1"
      ],
      preferredRow: "front",
      backlineChance: 0.25,
      size: "S",
      tribe: "insect"
    },
    {
      id: "butterfly",
      name: "\u0E1C\u0E35\u0E40\u0E2A\u0E37\u0E49\u0E2D",
      rarity: "B",
      element: "poison",
      archetype: "BAL",
      role: "Controller",
      str: 54,
      agi: 48,
      sta: 48,
      signatureName: "\u0E23\u0E30\u0E1A\u0E33\u0E1B\u0E35\u0E01\u0E1C\u0E35\u0E40\u0E2A\u0E37\u0E49\u0E2D\u0E1E\u0E34\u0E29\u0E25\u0E27\u0E07\u0E15\u0E32",
      signatureEffect: {
        type: "stun",
        duration: 1,
        chance: 0.45
      },
      ability: {
        id: "toxic_scale_flutter",
        name: "\u0E25\u0E30\u0E2D\u0E2D\u0E07\u0E1B\u0E35\u0E01\u0E1E\u0E34\u0E29\u0E2A\u0E31\u0E1A\u0E2A\u0E19",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E2A\u0E25\u0E31\u0E14\u0E25\u0E30\u0E2D\u0E2D\u0E07\u0E1B\u0E35\u0E01\u0E1E\u0E34\u0E29\u0E17\u0E33\u0E43\u0E2B\u0E49\u0E28\u0E31\u0E15\u0E23\u0E39\u0E15\u0E34\u0E14\u0E2A\u0E42\u0E25\u0E27\u0E4C (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E15\u0E31\u0E14\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E28\u0E31\u0E15\u0E23\u0E39 -6 \u0E41\u0E15\u0E49\u0E21",
        procChance: 0.55
      },
      defaultSkills: [
        "poison_s",
        "poison_m1",
        "trick_s",
        "catalyst_s"
      ],
      preferredRow: "mid",
      backlineChance: 0.5,
      size: "S",
      tribe: "insect"
    },
    {
      id: "bee",
      name: "\u0E1C\u0E36\u0E49\u0E07",
      rarity: "B",
      element: "poison",
      archetype: "BAL",
      role: "Supporter",
      str: 54,
      agi: 48,
      sta: 48,
      signatureName: "\u0E25\u0E30\u0E2D\u0E2D\u0E07\u0E19\u0E21\u0E1C\u0E36\u0E49\u0E07\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39\u0E23\u0E31\u0E07",
      signatureEffect: {
        type: "buff_def",
        value: 0.15,
        duration: 2,
        chance: 0.45
      },
      ability: {
        id: "royal_propolis",
        name: "\u0E40\u0E01\u0E2A\u0E23\u0E19\u0E21\u0E1C\u0E36\u0E49\u0E07\u0E2A\u0E21\u0E32\u0E19\u0E41\u0E1C\u0E25",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E25\u0E49\u0E32\u0E07 1 \u0E14\u0E35\u0E1A\u0E31\u0E1F\u0E43\u0E2B\u0E49\u0E15\u0E19\u0E40\u0E2D\u0E07 \u0E41\u0E25\u0E30\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 SP +8",
        procChance: 0.55
      },
      defaultSkills: [
        "poison_s",
        "poison_m1",
        "medical_s",
        "catalyst_s"
      ],
      preferredRow: "back",
      backlineChance: 0.8,
      customSigMult: 0,
      size: "S",
      tribe: "insect"
    },
    {
      id: "gila_monster",
      name: "\u0E01\u0E34\u0E25\u0E32\u0E21\u0E2D\u0E19\u0E2A\u0E40\u0E15\u0E2D\u0E23\u0E4C",
      rarity: "A",
      element: "poison",
      archetype: "DEF",
      role: "Tank",
      str: 39,
      agi: 43,
      sta: 79,
      signatureName: "\u0E02\u0E32\u0E01\u0E23\u0E23\u0E44\u0E01\u0E23\u0E1E\u0E34\u0E29\u0E1A\u0E14\u0E01\u0E23\u0E30\u0E14\u0E39\u0E01",
      signatureEffect: {
        type: "stun",
        duration: 1,
        chance: 0.55
      },
      ability: {
        id: "osteoderm_toxic_armor",
        name: "\u0E40\u0E01\u0E25\u0E47\u0E14\u0E01\u0E23\u0E30\u0E14\u0E39\u0E01\u0E1E\u0E34\u0E29\u0E17\u0E19\u0E17\u0E32\u0E19",
        description: "\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A Block Rate +12% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E1A\u0E25\u0E47\u0E2D\u0E01\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E41\u0E1E\u0E23\u0E48\u0E1E\u0E34\u0E29\u0E43\u0E2A\u0E48\u0E28\u0E31\u0E15\u0E23\u0E39 \u0E41\u0E25\u0E30\u0E25\u0E14 ATK \u0E28\u0E31\u0E15\u0E23\u0E39 15% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)",
        procChance: 0.65
      },
      defaultSkills: [
        "poison_m1",
        "poison_m2",
        "martial_m1",
        "trick_s"
      ],
      preferredRow: "front",
      backlineChance: 0.15,
      size: "S",
      tribe: "reptile"
    },
    {
      id: "black_widow",
      name: "\u0E41\u0E21\u0E07\u0E21\u0E38\u0E21\u0E41\u0E21\u0E48\u0E21\u0E48\u0E32\u0E22\u0E14\u0E33",
      rarity: "A",
      element: "poison",
      archetype: "SPD",
      role: "Assassin",
      str: 51,
      agi: 60,
      sta: 49,
      signatureName: "\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E41\u0E21\u0E48\u0E21\u0E48\u0E32\u0E22\u0E14\u0E33\u0E1B\u0E25\u0E34\u0E14\u0E0A\u0E35\u0E1E",
      signatureEffect: {
        type: "debuff_def",
        value: 0.25,
        duration: 2,
        chance: 0.55
      },
      ability: {
        id: "hourglass_ambush",
        name: "\u0E0B\u0E38\u0E48\u0E21\u0E2A\u0E31\u0E07\u0E2B\u0E32\u0E23\u0E19\u0E32\u0E2C\u0E34\u0E01\u0E32\u0E17\u0E23\u0E32\u0E22",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21 SPD +10, FLEE +8 \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E40\u0E1B\u0E49\u0E32\u0E2B\u0E21\u0E32\u0E22\u0E17\u0E35\u0E48\u0E15\u0E34\u0E14\u0E1E\u0E34\u0E29 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A CRI% +20% \u0E41\u0E25\u0E30 CRI DMG +25%",
        procChance: 0.65
      },
      defaultSkills: [
        "poison_m1",
        "poison_m2",
        "trick_m1",
        "martial_s"
      ],
      preferredRow: "mid",
      backlineChance: 0.6,
      size: "S",
      tribe: "insect"
    },
    {
      id: "pitohui",
      name: "\u0E19\u0E01\u0E1E\u0E34\u0E42\u0E17\u0E2E\u0E38\u0E22",
      rarity: "A",
      element: "poison",
      archetype: "BAL",
      role: "Controller",
      str: 58,
      agi: 51,
      sta: 51,
      signatureName: "\u0E1E\u0E32\u0E22\u0E38\u0E02\u0E19\u0E19\u0E01\u0E1E\u0E34\u0E29\u0E21\u0E36\u0E19\u0E07\u0E07",
      signatureEffect: {
        type: "blind",
        duration: 2,
        chance: 0.55
      },
      ability: {
        id: "toxic_plumage_flutter",
        name: "\u0E2A\u0E30\u0E1A\u0E31\u0E14\u0E02\u0E19\u0E27\u0E34\u0E2B\u0E04\u0E1E\u0E34\u0E29\u0E04\u0E25\u0E31\u0E48\u0E07",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E25\u0E30\u0E2D\u0E2D\u0E07\u0E1E\u0E34\u0E29 \u0E25\u0E14 HIT \u0E28\u0E31\u0E15\u0E23\u0E39 -15 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E15\u0E31\u0E14\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E28\u0E31\u0E15\u0E23\u0E39 -8 \u0E41\u0E15\u0E49\u0E21",
        procChance: 0.6
      },
      defaultSkills: [
        "poison_m1",
        "poison_aoe",
        "trick_m1",
        "catalyst_s"
      ],
      preferredRow: "mid",
      backlineChance: 0.5,
      size: "S",
      tribe: "avian"
    },
    {
      id: "salamander",
      name: "\u0E0B\u0E32\u0E25\u0E32\u0E41\u0E21\u0E19\u0E40\u0E14\u0E2D\u0E23\u0E4C",
      rarity: "A",
      element: "poison",
      archetype: "BAL",
      role: "Supporter",
      str: 58,
      agi: 51,
      sta: 51,
      signatureName: "\u0E2B\u0E31\u0E15\u0E16\u0E4C\u0E2A\u0E21\u0E32\u0E19\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13\u0E0B\u0E32\u0E25\u0E32\u0E41\u0E21\u0E19\u0E40\u0E14\u0E2D\u0E23\u0E4C",
      signatureEffect: {
        type: "cleanse",
        chance: 1
      },
      ability: {
        id: "regenerative_toxic_skin",
        name: "\u0E01\u0E32\u0E22\u0E32\u0E07\u0E2D\u0E01\u0E40\u0E0B\u0E25\u0E25\u0E4C\u0E1E\u0E34\u0E29\u0E1F\u0E37\u0E49\u0E19\u0E0A\u0E35\u0E1E",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP 3.5% Max HP \u0E41\u0E25\u0E30\u0E21\u0E2D\u0E1A\u0E1A\u0E31\u0E1F\u0E15\u0E49\u0E32\u0E19\u0E17\u0E32\u0E19\u0E2A\u0E16\u0E32\u0E19\u0E30 25% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)",
        procChance: 0.6
      },
      defaultSkills: [
        "poison_m1",
        "poison_aoe",
        "medical_m1",
        "catalyst_s"
      ],
      preferredRow: "back",
      backlineChance: 0.8,
      customSigMult: 0,
      size: "S",
      tribe: "reptile"
    },
    {
      id: "stonefish",
      name: "\u0E1B\u0E25\u0E32\u0E2B\u0E34\u0E19",
      rarity: "S",
      element: "poison",
      archetype: "DEF",
      role: "Tank",
      str: 41,
      agi: 46,
      sta: 84,
      signatureName: "\u0E1B\u0E23\u0E32\u0E01\u0E32\u0E23\u0E2B\u0E34\u0E19\u0E17\u0E21\u0E34\u0E2C\u0E02\u0E22\u0E49\u0E33\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13",
      signatureEffect: {
        type: "shield",
        value: 0.18,
        duration: 2,
        chance: 0.7
      },
      ability: {
        id: "stone_spine_barb",
        name: "\u0E2B\u0E19\u0E32\u0E21\u0E2B\u0E34\u0E19\u0E1E\u0E34\u0E29\u0E21\u0E23\u0E13\u0E30",
        description: "\u0E25\u0E14\u0E14\u0E32\u0E40\u0E21\u0E08\u0E17\u0E35\u0E48\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A 10% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E2A\u0E30\u0E17\u0E49\u0E2D\u0E19\u0E14\u0E32\u0E40\u0E21\u0E08\u0E1E\u0E34\u0E29\u0E01\u0E25\u0E31\u0E1A 20% \u0E41\u0E25\u0E30\u0E17\u0E33\u0E43\u0E2B\u0E49\u0E1C\u0E39\u0E49\u0E42\u0E08\u0E21\u0E15\u0E35\u0E15\u0E34\u0E14\u0E1E\u0E34\u0E29\u0E23\u0E49\u0E32\u0E22\u0E41\u0E23\u0E07 (3 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)",
        procChance: 0.65
      },
      defaultSkills: [
        "poison_m2",
        "poison_l",
        "martial_m2",
        "trick_m1"
      ],
      preferredRow: "front",
      backlineChance: 0.15,
      size: "S",
      tribe: "aquatic"
    },
    {
      id: "deathstalker",
      name: "\u0E41\u0E21\u0E07\u0E1B\u0E48\u0E2D\u0E07\u0E21\u0E31\u0E08\u0E08\u0E38\u0E23\u0E32\u0E0A",
      rarity: "S",
      element: "poison",
      archetype: "SPD",
      role: "Assassin",
      str: 54,
      agi: 65,
      sta: 52,
      signatureName: "\u0E2B\u0E32\u0E07\u0E21\u0E31\u0E08\u0E08\u0E38\u0E23\u0E32\u0E0A\u0E41\u0E17\u0E07\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13",
      signatureEffect: {
        type: "poison",
        duration: 3,
        chance: 0.7
      },
      ability: {
        id: "deathstalker_stinger",
        name: "\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E43\u0E19\u0E21\u0E31\u0E08\u0E08\u0E38\u0E23\u0E32\u0E0A\u0E17\u0E30\u0E40\u0E25\u0E17\u0E23\u0E32\u0E22",
        description: "\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A Armor Break +15% \u0E41\u0E25\u0E30 CRI% +10% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E15\u0E34\u0E14\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 70% \u0E23\u0E30\u0E40\u0E1A\u0E34\u0E14\u0E1E\u0E34\u0E29 (\u0E17\u0E33\u0E14\u0E32\u0E40\u0E21\u0E08\u0E1E\u0E34\u0E29\u0E42\u0E1A\u0E19\u0E31\u0E2A 25% \u0E41\u0E25\u0E30\u0E14\u0E39\u0E14\u0E40\u0E25\u0E37\u0E2D\u0E14 15%)",
        procChance: 0.7
      },
      defaultSkills: [
        "poison_m2",
        "poison_l",
        "trick_m2",
        "martial_m1"
      ],
      preferredRow: "mid",
      backlineChance: 0.6,
      size: "S",
      tribe: "insect"
    },
    {
      id: "cone_snail",
      name: "\u0E2B\u0E2D\u0E22\u0E40\u0E15\u0E49\u0E32\u0E1B\u0E39\u0E19",
      rarity: "S",
      element: "poison",
      archetype: "BAL",
      role: "Controller",
      str: 62,
      agi: 55,
      sta: 55,
      signatureName: "\u0E21\u0E2B\u0E32\u0E09\u0E21\u0E27\u0E01\u0E21\u0E23\u0E13\u0E30\u0E14\u0E31\u0E1A\u0E1B\u0E23\u0E30\u0E2A\u0E32\u0E17",
      signatureEffect: {
        type: "root",
        duration: 2,
        chance: 0.7
      },
      ability: {
        id: "conotoxin_harpoon",
        name: "\u0E09\u0E21\u0E27\u0E01\u0E2D\u0E31\u0E21\u0E1E\u0E32\u0E15\u0E42\u0E04\u0E42\u0E19\u0E17\u0E47\u0E2D\u0E01\u0E0B\u0E34\u0E19",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E01\u0E23\u0E30\u0E41\u0E2A\u0E1E\u0E34\u0E29\u0E2D\u0E31\u0E21\u0E1E\u0E32\u0E15 \u0E25\u0E14 SPD \u0E28\u0E31\u0E15\u0E23\u0E39 18% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E15\u0E31\u0E14\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E28\u0E31\u0E15\u0E23\u0E39 -10 \u0E41\u0E15\u0E49\u0E21",
        procChance: 0.6
      },
      defaultSkills: [
        "poison_m1",
        "poison_l",
        "trick_m2",
        "catalyst_m1"
      ],
      preferredRow: "mid",
      backlineChance: 0.5,
      size: "S",
      tribe: "aquatic"
    },
    {
      id: "horseshoe_crab",
      name: "\u0E41\u0E21\u0E07\u0E14\u0E32\u0E17\u0E30\u0E40\u0E25",
      rarity: "S",
      element: "poison",
      archetype: "BAL",
      role: "Supporter",
      str: 62,
      agi: 55,
      sta: 55,
      signatureName: "\u0E21\u0E2B\u0E32\u0E1B\u0E23\u0E32\u0E01\u0E32\u0E23\u0E42\u0E25\u0E2B\u0E34\u0E15\u0E04\u0E23\u0E32\u0E21\u0E25\u0E49\u0E32\u0E07\u0E01\u0E31\u0E25\u0E1B\u0E4C",
      signatureEffect: {
        type: "shield",
        value: 0.15,
        duration: 2,
        chance: 1
      },
      ability: {
        id: "miracle_blue_blood",
        name: "\u0E2A\u0E32\u0E22\u0E18\u0E32\u0E23\u0E40\u0E25\u0E37\u0E2D\u0E14\u0E19\u0E49\u0E33\u0E40\u0E07\u0E34\u0E19\u0E21\u0E2B\u0E31\u0E28\u0E08\u0E23\u0E23\u0E22\u0E4C",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP 4% Max HP \u0E41\u0E25\u0E30\u0E40\u0E23\u0E48\u0E07\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E15\u0E19\u0E40\u0E2D\u0E07 +10 \u0E41\u0E15\u0E49\u0E21",
        procChance: 0.6
      },
      defaultSkills: [
        "poison_aoe",
        "poison_l",
        "medical_m2",
        "catalyst_m1"
      ],
      preferredRow: "back",
      backlineChance: 0.8,
      customSigMult: 0,
      size: "S",
      tribe: "aquatic"
    },
    {
      id: "walrus",
      name: "\u0E27\u0E2D\u0E25\u0E23\u0E31\u0E2A",
      rarity: "S",
      element: "ice",
      archetype: "DEF",
      role: "Tank",
      str: 41,
      agi: 46,
      sta: 84,
      signatureName: "\u0E07\u0E32\u0E40\u0E2B\u0E21\u0E31\u0E19\u0E15\u0E4C\u0E17\u0E25\u0E32\u0E22\u0E18\u0E32\u0E23\u0E19\u0E49\u0E33\u0E41\u0E02\u0E47\u0E07",
      signatureEffect: {
        type: "stun",
        duration: 1,
        chance: 0.7
      },
      ability: {
        id: "blubber_ice_fortress",
        name: "\u0E1B\u0E23\u0E32\u0E01\u0E32\u0E23\u0E44\u0E02\u0E21\u0E31\u0E19\u0E07\u0E32\u0E40\u0E2B\u0E21\u0E31\u0E19\u0E15\u0E4C",
        description: "\u0E25\u0E14\u0E14\u0E32\u0E40\u0E21\u0E08\u0E17\u0E35\u0E48\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A 10% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D HP \u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32 60% \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E1C\u0E34\u0E27\u0E01\u0E32\u0E22\u0E40\u0E22\u0E37\u0E2D\u0E01\u0E41\u0E02\u0E47\u0E07 (Ice Skin: DEF+20%, SPD-30%, \u0E16\u0E39\u0E01\u0E15\u0E35\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 40% \u0E41\u0E0A\u0E48\u0E41\u0E02\u0E47\u0E07\u0E28\u0E31\u0E15\u0E23\u0E39) 2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19 \u0E41\u0E25\u0E30\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP 5% Max HP",
        procChance: 0.65
      },
      defaultSkills: [
        "ice_m2",
        "ice_l",
        "martial_m2",
        "trick_m1"
      ],
      preferredRow: "front",
      backlineChance: 0.15,
      size: "L",
      tribe: "aquatic"
    },
    {
      id: "leopard_seal",
      name: "\u0E41\u0E21\u0E27\u0E19\u0E49\u0E33\u0E40\u0E2A\u0E37\u0E2D\u0E14\u0E32\u0E27",
      rarity: "B",
      element: "ice",
      archetype: "ATK",
      role: "Striker",
      str: 70,
      agi: 45,
      sta: 35,
      signatureName: "\u0E02\u0E32\u0E01\u0E23\u0E23\u0E44\u0E01\u0E23\u0E40\u0E2B\u0E21\u0E31\u0E19\u0E15\u0E4C\u0E01\u0E23\u0E30\u0E0A\u0E32\u0E01\u0E23\u0E48\u0E32\u0E07",
      signatureEffect: {
        type: "bleed",
        duration: 3,
        chance: 0.45
      },
      ability: {
        id: "ice_floe_hunter",
        name: "\u0E19\u0E31\u0E01\u0E25\u0E48\u0E32\u0E02\u0E2D\u0E1A\u0E18\u0E32\u0E23\u0E19\u0E49\u0E33\u0E41\u0E02\u0E47\u0E07",
        description: "\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A Armor Break +15% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E40\u0E1B\u0E49\u0E32\u0E2B\u0E21\u0E32\u0E22\u0E17\u0E35\u0E48\u0E15\u0E34\u0E14\u0E2A\u0E42\u0E25\u0E27\u0E4C\u0E2B\u0E23\u0E37\u0E2D\u0E41\u0E0A\u0E48\u0E41\u0E02\u0E47\u0E07 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E17\u0E33\u0E14\u0E32\u0E40\u0E21\u0E08\u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +18%",
        procChance: 0.6
      },
      defaultSkills: [
        "ice_s",
        "ice_m1",
        "martial_s",
        "martial_m1"
      ],
      preferredRow: "front",
      backlineChance: 0.25,
      size: "L",
      tribe: "aquatic"
    },
    {
      id: "wolverine",
      name: "\u0E27\u0E39\u0E25\u0E4C\u0E1F\u0E40\u0E27\u0E2D\u0E23\u0E35\u0E19",
      rarity: "A",
      element: "ice",
      archetype: "ATK",
      role: "Striker",
      str: 74,
      agi: 48,
      sta: 37,
      signatureName: "\u0E01\u0E23\u0E07\u0E40\u0E25\u0E47\u0E1A\u0E04\u0E25\u0E31\u0E48\u0E07\u0E17\u0E25\u0E32\u0E22\u0E2B\u0E34\u0E21\u0E30",
      signatureEffect: {
        type: "stun",
        duration: 1,
        chance: 0.45
      },
      ability: {
        id: "frozen_bone_crusher",
        name: "\u0E01\u0E23\u0E07\u0E40\u0E25\u0E47\u0E1A\u0E1A\u0E14\u0E01\u0E23\u0E30\u0E14\u0E39\u0E01\u0E40\u0E22\u0E37\u0E2D\u0E01\u0E41\u0E02\u0E47\u0E07",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21 ATK +8% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E14\u0E32\u0E40\u0E21\u0E08\u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +18% \u0E41\u0E25\u0E30\u0E15\u0E31\u0E14\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E28\u0E31\u0E15\u0E23\u0E39 -8 \u0E41\u0E15\u0E49\u0E21",
        procChance: 0.65
      },
      defaultSkills: [
        "ice_m1",
        "ice_l",
        "martial_m1",
        "trick_s"
      ],
      preferredRow: "front",
      backlineChance: 0.25,
      size: "M",
      tribe: "predator"
    },
    {
      id: "polar_bear",
      name: "\u0E2B\u0E21\u0E35\u0E02\u0E31\u0E49\u0E27\u0E42\u0E25\u0E01",
      rarity: "S",
      element: "ice",
      archetype: "ATK",
      role: "Striker",
      str: 79,
      agi: 52,
      sta: 40,
      signatureName: "\u0E21\u0E2B\u0E32\u0E2D\u0E38\u0E49\u0E07\u0E15\u0E35\u0E19\u0E16\u0E25\u0E48\u0E21\u0E02\u0E31\u0E49\u0E27\u0E42\u0E25\u0E01",
      signatureEffect: {
        type: "stun",
        duration: 1,
        chance: 0.7
      },
      ability: {
        id: "apex_polar_dominion",
        name: "\u0E23\u0E32\u0E0A\u0E31\u0E19\u0E22\u0E4C\u0E2D\u0E38\u0E49\u0E07\u0E15\u0E35\u0E19\u0E2B\u0E34\u0E21\u0E30\u0E04\u0E25\u0E31\u0E48\u0E07",
        description: "\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A Armor Break +15% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E40\u0E1B\u0E49\u0E32\u0E2B\u0E21\u0E32\u0E22\u0E17\u0E35\u0E48\u0E15\u0E34\u0E14\u0E2A\u0E42\u0E25\u0E27\u0E4C\u0E2B\u0E23\u0E37\u0E2D\u0E41\u0E0A\u0E48\u0E41\u0E02\u0E47\u0E07 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E14\u0E32\u0E40\u0E21\u0E08\u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +20% \u0E41\u0E25\u0E30\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E17\u0E33\u0E43\u0E2B\u0E49\u0E28\u0E31\u0E15\u0E23\u0E39\u0E15\u0E34\u0E14\u0E41\u0E0A\u0E48\u0E41\u0E02\u0E47\u0E07 (1 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)",
        procChance: 0.65
      },
      defaultSkills: [
        "ice_m1",
        "ice_l",
        "martial_m2",
        "martial_l"
      ],
      preferredRow: "front",
      backlineChance: 0.2,
      size: "L",
      tribe: "predator"
    },
    {
      id: "ermine",
      name: "\u0E40\u0E2D\u0E2D\u0E23\u0E4C\u0E21\u0E34\u0E19",
      rarity: "B",
      element: "ice",
      archetype: "SPD",
      role: "Assassin",
      str: 48,
      agi: 57,
      sta: 46,
      signatureName: "\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E02\u0E32\u0E27\u0E1E\u0E23\u0E34\u0E1A\u0E15\u0E32\u0E1B\u0E25\u0E34\u0E14\u0E0A\u0E35\u0E1E",
      signatureEffect: {
        type: "buff_cri",
        value: 20,
        duration: 2,
        chance: 0.25
      },
      ability: {
        id: "stoat_snow_dance",
        name: "\u0E23\u0E30\u0E1A\u0E33\u0E1E\u0E23\u0E34\u0E49\u0E27\u0E44\u0E2B\u0E27\u0E1E\u0E23\u0E32\u0E07\u0E2B\u0E34\u0E21\u0E30",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21 FLEE +8 \u0E41\u0E25\u0E30 SPD +6 \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E2B\u0E25\u0E1A\u0E2B\u0E25\u0E35\u0E01\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E2A\u0E27\u0E19\u0E01\u0E25\u0E31\u0E1A\u0E14\u0E49\u0E27\u0E22\u0E01\u0E32\u0E23\u0E01\u0E31\u0E14\u0E02\u0E22\u0E49\u0E33\u0E08\u0E38\u0E14\u0E15\u0E32\u0E22 (40% ATK)",
        procChance: 0.6
      },
      defaultSkills: [
        "ice_s",
        "ice_m1",
        "trick_s",
        "martial_s"
      ],
      preferredRow: "mid",
      backlineChance: 0.6,
      size: "S",
      tribe: "predator"
    },
    {
      id: "lynx",
      name: "\u0E41\u0E21\u0E27\u0E1B\u0E48\u0E32\u0E25\u0E34\u0E07\u0E0B\u0E4C",
      rarity: "A",
      element: "ice",
      archetype: "SPD",
      role: "Assassin",
      str: 51,
      agi: 60,
      sta: 49,
      signatureName: "\u0E01\u0E23\u0E07\u0E40\u0E25\u0E47\u0E1A\u0E40\u0E07\u0E32\u0E2B\u0E34\u0E21\u0E30\u0E17\u0E30\u0E25\u0E27\u0E07\u0E08\u0E38\u0E14\u0E15\u0E32\u0E22",
      signatureEffect: {
        type: "slow",
        duration: 2,
        chance: 0.45
      },
      ability: {
        id: "snowshoe_stalker",
        name: "\u0E22\u0E48\u0E32\u0E07\u0E01\u0E49\u0E32\u0E27\u0E2D\u0E38\u0E49\u0E07\u0E15\u0E35\u0E19\u0E2B\u0E34\u0E21\u0E30\u0E40\u0E07\u0E35\u0E22\u0E1A",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21 SPD +10, FLEE +8 \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E40\u0E1B\u0E49\u0E32\u0E2B\u0E21\u0E32\u0E22\u0E17\u0E35\u0E48 SPD \u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32\u0E15\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A CRI% +15% \u0E41\u0E25\u0E30 CRI DMG +20%",
        procChance: 0.65
      },
      defaultSkills: [
        "ice_m1",
        "ice_l",
        "trick_m1",
        "martial_s"
      ],
      preferredRow: "mid",
      backlineChance: 0.6,
      size: "M",
      tribe: "predator"
    },
    {
      id: "snow_leopard",
      name: "\u0E40\u0E2A\u0E37\u0E2D\u0E14\u0E32\u0E27\u0E2B\u0E34\u0E21\u0E30",
      rarity: "S",
      element: "ice",
      archetype: "SPD",
      role: "Assassin",
      str: 54,
      agi: 65,
      sta: 52,
      signatureName: "\u0E42\u0E1C\u0E19\u0E02\u0E22\u0E49\u0E33\u0E08\u0E32\u0E01\u0E22\u0E2D\u0E14\u0E1C\u0E32\u0E40\u0E22\u0E37\u0E2D\u0E01\u0E41\u0E02\u0E47\u0E07",
      signatureEffect: {
        type: "debuff_def",
        value: 0.3,
        duration: 2,
        chance: 0.7
      },
      ability: {
        id: "ghost_of_frozen_peaks",
        name: "\u0E20\u0E39\u0E15\u0E40\u0E07\u0E32\u0E1C\u0E32\u0E2B\u0E34\u0E21\u0E30\u0E2A\u0E31\u0E07\u0E2B\u0E32\u0E23",
        description: "\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A Armor Break +15% \u0E41\u0E25\u0E30 CRI% +10% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E15\u0E34\u0E14\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 70% \u0E17\u0E33\u0E14\u0E32\u0E40\u0E21\u0E08\u0E40\u0E22\u0E37\u0E2D\u0E01\u0E41\u0E02\u0E47\u0E07\u0E42\u0E1A\u0E19\u0E31\u0E2A +25% \u0E41\u0E25\u0E30\u0E14\u0E39\u0E14\u0E40\u0E25\u0E37\u0E2D\u0E14 15%",
        procChance: 0.7
      },
      defaultSkills: [
        "ice_m1",
        "ice_l",
        "trick_m2",
        "martial_m1"
      ],
      preferredRow: "mid",
      backlineChance: 0.6,
      size: "M",
      tribe: "predator"
    },
    {
      id: "puffin",
      name: "\u0E19\u0E01\u0E1E\u0E31\u0E1F\u0E1F\u0E34\u0E19",
      rarity: "B",
      element: "ice",
      archetype: "BAL",
      role: "Controller",
      str: 54,
      agi: 48,
      sta: 48,
      signatureName: "\u0E1E\u0E32\u0E22\u0E38\u0E08\u0E30\u0E07\u0E2D\u0E22\u0E40\u0E2B\u0E21\u0E31\u0E19\u0E15\u0E4C\u0E1B\u0E31\u0E48\u0E19\u0E1B\u0E48\u0E27\u0E19",
      signatureEffect: {
        type: "blind",
        duration: 2,
        chance: 0.45
      },
      ability: {
        id: "blizzard_wing_flurry",
        name: "\u0E2A\u0E30\u0E1A\u0E31\u0E14\u0E1B\u0E35\u0E01\u0E1E\u0E32\u0E22\u0E38\u0E40\u0E01\u0E25\u0E47\u0E14\u0E19\u0E49\u0E33\u0E41\u0E02\u0E47\u0E07",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E17\u0E33\u0E43\u0E2B\u0E49\u0E28\u0E31\u0E15\u0E23\u0E39\u0E15\u0E34\u0E14\u0E2A\u0E42\u0E25\u0E27\u0E4C (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E15\u0E31\u0E14\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E28\u0E31\u0E15\u0E23\u0E39 -6 \u0E41\u0E15\u0E49\u0E21",
        procChance: 0.55
      },
      defaultSkills: [
        "ice_s",
        "ice_m1",
        "trick_s",
        "catalyst_s"
      ],
      preferredRow: "mid",
      backlineChance: 0.5,
      size: "S",
      tribe: "avian"
    },
    {
      id: "narwhal",
      name: "\u0E19\u0E32\u0E23\u0E4C\u0E27\u0E32\u0E25",
      rarity: "A",
      element: "ice",
      archetype: "BAL",
      role: "Controller",
      str: 58,
      agi: 51,
      sta: 51,
      signatureName: "\u0E2B\u0E2D\u0E01\u0E40\u0E01\u0E25\u0E35\u0E22\u0E27\u0E19\u0E49\u0E33\u0E41\u0E02\u0E47\u0E07\u0E40\u0E2A\u0E35\u0E22\u0E1A\u0E2A\u0E01\u0E31\u0E14\u0E08\u0E38\u0E14",
      signatureEffect: {
        type: "freeze",
        duration: 1,
        chance: 0.45
      },
      ability: {
        id: "sonar_ice_horn",
        name: "\u0E07\u0E32\u0E42\u0E0B\u0E19\u0E32\u0E23\u0E4C\u0E2A\u0E30\u0E17\u0E49\u0E2D\u0E19\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E22\u0E37\u0E2D\u0E01\u0E41\u0E02\u0E47\u0E07",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E04\u0E25\u0E37\u0E48\u0E19\u0E42\u0E0B\u0E19\u0E32\u0E23\u0E4C \u0E25\u0E14 SPD \u0E28\u0E31\u0E15\u0E23\u0E39 15% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E15\u0E31\u0E14\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E28\u0E31\u0E15\u0E23\u0E39 -8 \u0E41\u0E15\u0E49\u0E21",
        procChance: 0.6
      },
      defaultSkills: [
        "ice_m1",
        "ice_aoe",
        "trick_m1",
        "catalyst_s"
      ],
      preferredRow: "mid",
      backlineChance: 0.5,
      size: "L",
      tribe: "aquatic"
    },
    {
      id: "krill",
      name: "\u0E01\u0E38\u0E49\u0E07\u0E40\u0E04\u0E22",
      rarity: "B",
      element: "ice",
      archetype: "BAL",
      role: "Supporter",
      str: 54,
      agi: 48,
      sta: 48,
      customSigMult: 0,
      signatureName: "\u0E25\u0E30\u0E2D\u0E2D\u0E07\u0E41\u0E2A\u0E07\u0E2D\u0E2D\u0E42\u0E23\u0E23\u0E32\u0E1D\u0E39\u0E07\u0E40\u0E04\u0E22\u0E1F\u0E37\u0E49\u0E19\u0E0A\u0E35\u0E27\u0E32",
      signatureEffect: {
        type: "buff_def",
        value: 0.15,
        duration: 2,
        chance: 0.45
      },
      ability: {
        id: "krill_bio_antifreeze",
        name: "\u0E2A\u0E32\u0E23\u0E15\u0E49\u0E32\u0E19\u0E40\u0E22\u0E37\u0E2D\u0E01\u0E41\u0E02\u0E47\u0E07\u0E41\u0E2B\u0E48\u0E07\u0E1D\u0E39\u0E07\u0E40\u0E04\u0E22",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E25\u0E49\u0E32\u0E07 1 \u0E14\u0E35\u0E1A\u0E31\u0E1F\u0E43\u0E2B\u0E49\u0E15\u0E19\u0E40\u0E2D\u0E07 \u0E41\u0E25\u0E30\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 SP +8",
        procChance: 0.55
      },
      defaultSkills: [
        "ice_s",
        "ice_m1",
        "medical_s",
        "catalyst_s"
      ],
      preferredRow: "back",
      backlineChance: 0.8,
      size: "S",
      tribe: "aquatic"
    },
    {
      id: "beluga",
      name: "\u0E27\u0E32\u0E2C\u0E40\u0E1A\u0E25\u0E39\u0E01\u0E32",
      rarity: "A",
      element: "ice",
      archetype: "BAL",
      role: "Supporter",
      str: 58,
      agi: 51,
      sta: 51,
      customSigMult: 0,
      signatureName: "\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E1E\u0E25\u0E07\u0E1A\u0E23\u0E34\u0E2A\u0E38\u0E17\u0E18\u0E34\u0E4C\u0E2A\u0E21\u0E32\u0E19\u0E17\u0E31\u0E1E",
      signatureEffect: {
        type: "cleanse",
        chance: 1
      },
      ability: {
        id: "canary_of_the_sea",
        name: "\u0E1A\u0E17\u0E40\u0E1E\u0E25\u0E07\u0E27\u0E32\u0E23\u0E35\u0E02\u0E32\u0E27\u0E01\u0E25\u0E48\u0E2D\u0E21\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 SP +8 \u0E41\u0E25\u0E30\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E40\u0E01\u0E23\u0E32\u0E30\u0E19\u0E49\u0E33\u0E41\u0E02\u0E47\u0E07 5% Max HP (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)",
        procChance: 0.6
      },
      defaultSkills: [
        "ice_m1",
        "ice_aoe",
        "medical_m1",
        "catalyst_s"
      ],
      preferredRow: "back",
      backlineChance: 0.8,
      size: "L",
      tribe: "aquatic"
    },
    {
      id: "reindeer",
      name: "\u0E01\u0E27\u0E32\u0E07\u0E40\u0E23\u0E19\u0E40\u0E14\u0E35\u0E22\u0E23\u0E4C",
      rarity: "S",
      element: "ice",
      archetype: "BAL",
      role: "Supporter",
      str: 62,
      agi: 55,
      sta: 55,
      customSigMult: 0,
      signatureName: "\u0E21\u0E2B\u0E32\u0E1E\u0E23\u0E21\u0E07\u0E01\u0E38\u0E0E\u0E41\u0E2A\u0E07\u0E40\u0E2B\u0E19\u0E37\u0E2D\u0E0A\u0E38\u0E1A\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13",
      signatureEffect: {
        type: "shield",
        value: 0.15,
        duration: 2,
        chance: 1
      },
      ability: {
        id: "aurora_tundra_blessing",
        name: "\u0E1E\u0E23\u0E41\u0E2A\u0E07\u0E40\u0E2B\u0E19\u0E37\u0E2D\u0E04\u0E38\u0E49\u0E21\u0E17\u0E38\u0E48\u0E07\u0E17\u0E38\u0E19\u0E14\u0E23\u0E32",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP 4% Max HP \u0E41\u0E25\u0E30\u0E40\u0E23\u0E48\u0E07\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E15\u0E19\u0E40\u0E2D\u0E07 +10 \u0E41\u0E15\u0E49\u0E21",
        procChance: 0.6
      },
      defaultSkills: [
        "ice_aoe",
        "ice_l",
        "medical_m2",
        "catalyst_m1"
      ],
      preferredRow: "back",
      backlineChance: 0.8,
      size: "L",
      tribe: "beast"
    },
    {
      id: "armadillo",
      name: "\u0E15\u0E31\u0E27\u0E2D\u0E32\u0E23\u0E4C\u0E21\u0E32\u0E14\u0E34\u0E25\u0E42\u0E25",
      rarity: "B",
      element: "dark",
      archetype: "DEF",
      role: "Tank",
      str: 36,
      agi: 40,
      sta: 74,
      signatureName: "\u0E01\u0E49\u0E2D\u0E19\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E17\u0E21\u0E34\u0E2C\u0E01\u0E25\u0E34\u0E49\u0E07\u0E01\u0E23\u0E30\u0E41\u0E17\u0E01",
      signatureEffect: {
        type: "stun",
        duration: 1,
        chance: 0.25
      },
      ability: {
        id: "bone_armor_curl",
        name: "\u0E21\u0E49\u0E27\u0E19\u0E15\u0E31\u0E27\u0E40\u0E01\u0E23\u0E32\u0E30\u0E01\u0E23\u0E30\u0E14\u0E39\u0E01\u0E17\u0E21\u0E34\u0E2C",
        description: "\u0E25\u0E14\u0E14\u0E32\u0E40\u0E21\u0E08\u0E08\u0E32\u0E01\u0E01\u0E32\u0E23\u0E42\u0E08\u0E21\u0E15\u0E35\u0E25\u0E07 10% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E2A\u0E30\u0E17\u0E49\u0E2D\u0E19\u0E14\u0E32\u0E40\u0E21\u0E08\u0E01\u0E25\u0E31\u0E1A 12% \u0E41\u0E25\u0E30\u0E17\u0E33\u0E43\u0E2B\u0E49\u0E1C\u0E39\u0E49\u0E42\u0E08\u0E21\u0E15\u0E35\u0E15\u0E34\u0E14 debuff_hit -12 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)",
        procChance: 0.5
      },
      defaultSkills: [
        "dark_s",
        "dark_m2",
        "martial_s",
        "medical_s"
      ],
      preferredRow: "front",
      backlineChance: 0.1,
      size: "M",
      tribe: "beast"
    },
    {
      id: "hyena",
      name: "\u0E44\u0E2E\u0E22\u0E35\u0E19\u0E48\u0E32",
      rarity: "A",
      element: "dark",
      archetype: "DEF",
      role: "Tank",
      str: 39,
      agi: 43,
      sta: 79,
      signatureName: "\u0E01\u0E23\u0E32\u0E21\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E02\u0E22\u0E49\u0E33\u0E01\u0E23\u0E30\u0E14\u0E39\u0E01\u0E17\u0E25\u0E32\u0E22\u0E17\u0E31\u0E1E",
      signatureEffect: {
        type: "stun",
        duration: 1,
        chance: 0.45
      },
      ability: {
        id: "scavenger_thick_hide",
        name: "\u0E2B\u0E19\u0E31\u0E07\u0E40\u0E2B\u0E19\u0E35\u0E22\u0E27\u0E17\u0E21\u0E34\u0E2C\u0E40\u0E04\u0E35\u0E49\u0E22\u0E27\u0E01\u0E23\u0E30\u0E14\u0E39\u0E01",
        description: "\u0E25\u0E14\u0E14\u0E32\u0E40\u0E21\u0E08\u0E17\u0E35\u0E48\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A 8% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D HP \u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32 60% \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP 4% Max HP \u0E41\u0E25\u0E30\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E1A\u0E31\u0E1F DEF +20% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)",
        procChance: 0.65
      },
      defaultSkills: [
        "dark_m1",
        "dark_m2",
        "martial_m1",
        "medical_m1"
      ],
      preferredRow: "front",
      backlineChance: 0.1,
      size: "M",
      tribe: "predator"
    },
    {
      id: "sperm_whale",
      name: "\u0E27\u0E32\u0E2C\u0E2A\u0E40\u0E1B\u0E34\u0E23\u0E4C\u0E21",
      rarity: "S",
      element: "dark",
      archetype: "DEF",
      role: "Tank",
      str: 41,
      agi: 46,
      sta: 84,
      signatureName: "\u0E21\u0E2B\u0E32\u0E04\u0E25\u0E37\u0E48\u0E19\u0E01\u0E23\u0E30\u0E41\u0E17\u0E01\u0E2D\u0E40\u0E27\u0E08\u0E35\u0E43\u0E15\u0E49\u0E2A\u0E21\u0E38\u0E17\u0E23",
      signatureEffect: {
        type: "stun",
        target: "all_enemies",
        duration: 1,
        chance: 0.7
      },
      ability: {
        id: "abyssal_pressure_skull",
        name: "\u0E01\u0E30\u0E42\u0E2B\u0E25\u0E01\u0E17\u0E19\u0E41\u0E23\u0E07\u0E14\u0E31\u0E19\u0E2D\u0E40\u0E27\u0E08\u0E35",
        description: "\u0E25\u0E14\u0E14\u0E32\u0E40\u0E21\u0E08\u0E17\u0E35\u0E48\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A 10% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E04\u0E25\u0E37\u0E48\u0E19\u0E42\u0E0B\u0E19\u0E32\u0E23\u0E4C\u0E17\u0E21\u0E34\u0E2C\u0E2A\u0E30\u0E17\u0E49\u0E2D\u0E19\u0E14\u0E32\u0E40\u0E21\u0E08 15% \u0E41\u0E25\u0E30\u0E25\u0E14 SPD \u0E1C\u0E39\u0E49\u0E42\u0E08\u0E21\u0E15\u0E35 15% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)",
        procChance: 0.65
      },
      defaultSkills: [
        "dark_l",
        "dark_aoe",
        "martial_l",
        "medical_l"
      ],
      preferredRow: "front",
      backlineChance: 0.1,
      size: "L",
      tribe: "aquatic"
    },
    {
      id: "tasmanian_devil",
      name: "\u0E41\u0E17\u0E2A\u0E40\u0E21\u0E40\u0E19\u0E35\u0E22\u0E19\u0E40\u0E14\u0E27\u0E34\u0E25",
      rarity: "B",
      element: "dark",
      archetype: "ATK",
      role: "Striker",
      str: 70,
      agi: 45,
      sta: 35,
      signatureName: "\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E1B\u0E35\u0E28\u0E32\u0E08\u0E02\u0E22\u0E49\u0E33\u0E41\u0E2B\u0E25\u0E01",
      signatureEffect: {
        type: "debuff_def",
        value: 0.2,
        duration: 2,
        chance: 0.25
      },
      ability: {
        id: "devil_bone_crusher_jaw",
        name: "\u0E01\u0E23\u0E32\u0E21\u0E1B\u0E35\u0E28\u0E32\u0E08\u0E1A\u0E14\u0E01\u0E23\u0E30\u0E14\u0E39\u0E01",
        description: "\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A Armor Break +15% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E17\u0E33\u0E14\u0E32\u0E40\u0E21\u0E08\u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +15% \u0E41\u0E25\u0E30\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E1A\u0E32\u0E14\u0E41\u0E1C\u0E25\u0E40\u0E25\u0E37\u0E2D\u0E14\u0E44\u0E2B\u0E25 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)",
        procChance: 0.6
      },
      defaultSkills: [
        "dark_s",
        "dark_m1",
        "martial_s",
        "catalyst_s"
      ],
      preferredRow: "front",
      backlineChance: 0.3,
      size: "M",
      tribe: "predator"
    },
    {
      id: "black_vulture",
      name: "\u0E41\u0E23\u0E49\u0E07\u0E14\u0E33",
      rarity: "A",
      element: "dark",
      archetype: "ATK",
      role: "Striker",
      str: 74,
      agi: 48,
      sta: 37,
      signatureName: "\u0E08\u0E30\u0E07\u0E2D\u0E22\u0E17\u0E21\u0E34\u0E2C\u0E09\u0E35\u0E01\u0E01\u0E23\u0E30\u0E0A\u0E32\u0E01\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13",
      signatureEffect: {
        type: "poison",
        stacks: 1,
        duration: 3,
        chance: 0.45
      },
      ability: {
        id: "carrion_hunter_gaze",
        name: "\u0E2A\u0E32\u0E22\u0E15\u0E32\u0E41\u0E23\u0E49\u0E07\u0E14\u0E33\u0E25\u0E48\u0E32\u0E0B\u0E32\u0E01",
        description: "\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A Armor Break +15% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E40\u0E1B\u0E49\u0E32\u0E2B\u0E21\u0E32\u0E22\u0E17\u0E35\u0E48\u0E21\u0E35 HP \u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32 60% \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E17\u0E33\u0E14\u0E32\u0E40\u0E21\u0E08\u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +18% \u0E41\u0E25\u0E30\u0E14\u0E39\u0E14\u0E40\u0E25\u0E37\u0E2D\u0E14 12% \u0E02\u0E2D\u0E07\u0E14\u0E32\u0E40\u0E21\u0E08",
        procChance: 0.65
      },
      defaultSkills: [
        "dark_m1",
        "dark_l",
        "martial_m1",
        "trick_m1"
      ],
      preferredRow: "front",
      backlineChance: 0.4,
      size: "M",
      tribe: "avian"
    },
    {
      id: "jaguar",
      name: "\u0E40\u0E2A\u0E37\u0E2D\u0E08\u0E32\u0E01\u0E31\u0E27\u0E23\u0E4C",
      rarity: "S",
      element: "dark",
      archetype: "SPD",
      role: "Assassin",
      str: 54,
      agi: 65,
      sta: 52,
      signatureName: "\u0E40\u0E07\u0E32\u0E1E\u0E22\u0E31\u0E04\u0E06\u0E4C\u0E02\u0E22\u0E49\u0E33\u0E01\u0E30\u0E42\u0E2B\u0E25\u0E01\u0E1B\u0E25\u0E34\u0E14\u0E0A\u0E35\u0E1E",
      signatureEffect: {
        type: "blind",
        duration: 2,
        chance: 0.7
      },
      ability: {
        id: "skull_piercing_fang",
        name: "\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E40\u0E07\u0E32\u0E17\u0E30\u0E25\u0E27\u0E07\u0E08\u0E38\u0E14\u0E15\u0E32\u0E22",
        description: "\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A Armor Break +15% \u0E41\u0E25\u0E30 CRI% +10% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E15\u0E34\u0E14\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E17\u0E33\u0E14\u0E32\u0E40\u0E21\u0E08\u0E42\u0E1A\u0E19\u0E31\u0E2A +25% \u0E41\u0E25\u0E30\u0E14\u0E39\u0E14\u0E40\u0E25\u0E37\u0E2D\u0E14 15% \u0E02\u0E2D\u0E07\u0E14\u0E32\u0E40\u0E21\u0E08",
        procChance: 0.65
      },
      defaultSkills: [
        "dark_l",
        "dark_m2",
        "martial_l",
        "catalyst_l"
      ],
      preferredRow: "mid",
      backlineChance: 0.6,
      size: "M",
      tribe: "predator"
    },
    {
      id: "aye_aye",
      name: "\u0E2D\u0E32\u0E22-\u0E2D\u0E32\u0E22",
      rarity: "B",
      element: "dark",
      archetype: "BAL",
      role: "Controller",
      str: 54,
      agi: 48,
      sta: 48,
      signatureName: "\u0E40\u0E19\u0E15\u0E23\u0E1B\u0E35\u0E28\u0E32\u0E08\u0E2A\u0E30\u0E01\u0E14\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13",
      signatureEffect: {
        type: "blind",
        duration: 2,
        chance: 0.25
      },
      ability: {
        id: "night_tap_confusion",
        name: "\u0E40\u0E04\u0E32\u0E30\u0E08\u0E31\u0E07\u0E2B\u0E27\u0E30\u0E23\u0E31\u0E15\u0E15\u0E34\u0E01\u0E32\u0E25\u0E1B\u0E48\u0E27\u0E19\u0E1B\u0E23\u0E30\u0E2A\u0E32\u0E17",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E17\u0E33\u0E43\u0E2B\u0E49\u0E40\u0E1B\u0E49\u0E32\u0E2B\u0E21\u0E32\u0E22\u0E15\u0E34\u0E14\u0E2A\u0E42\u0E25\u0E27\u0E4C (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E15\u0E31\u0E14\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E28\u0E31\u0E15\u0E23\u0E39 -6 \u0E41\u0E15\u0E49\u0E21",
        procChance: 0.55
      },
      defaultSkills: [
        "dark_s",
        "dark_m1",
        "trick_s",
        "catalyst_s"
      ],
      preferredRow: "back",
      backlineChance: 0.7,
      size: "S",
      tribe: "beast"
    },
    {
      id: "crow",
      name: "\u0E2D\u0E35\u0E01\u0E32",
      rarity: "A",
      element: "dark",
      archetype: "BAL",
      role: "Controller",
      str: 58,
      agi: 51,
      sta: 51,
      signatureName: "\u0E1E\u0E32\u0E22\u0E38\u0E02\u0E19\u0E19\u0E01\u0E17\u0E21\u0E34\u0E2C\u0E01\u0E25\u0E37\u0E19\u0E15\u0E30\u0E27\u0E31\u0E19",
      signatureEffect: {
        type: "blind",
        target: "all_enemies",
        duration: 2,
        chance: 0.45
      },
      ability: {
        id: "cunning_dark_wings",
        name: "\u0E40\u0E25\u0E48\u0E2B\u0E4C\u0E40\u0E2B\u0E25\u0E35\u0E48\u0E22\u0E21\u0E1B\u0E35\u0E01\u0E17\u0E21\u0E34\u0E2C",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E2A\u0E30\u0E1A\u0E31\u0E14\u0E1B\u0E35\u0E01\u0E17\u0E21\u0E34\u0E2C \u0E25\u0E14\u0E04\u0E27\u0E32\u0E21\u0E41\u0E21\u0E48\u0E19\u0E22\u0E33 HIT \u0E28\u0E31\u0E15\u0E23\u0E39 -15 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E15\u0E31\u0E14\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E28\u0E31\u0E15\u0E23\u0E39 -8 \u0E41\u0E15\u0E49\u0E21",
        procChance: 0.6
      },
      defaultSkills: [
        "dark_m1",
        "dark_l",
        "trick_m1",
        "secret_m1"
      ],
      preferredRow: "back",
      backlineChance: 0.7,
      size: "S",
      tribe: "avian"
    },
    {
      id: "vampire_squid",
      name: "\u0E2B\u0E21\u0E36\u0E01\u0E41\u0E27\u0E21\u0E44\u0E1E\u0E23\u0E4C",
      rarity: "S",
      element: "dark",
      archetype: "BAL",
      role: "Controller",
      str: 62,
      agi: 55,
      sta: 55,
      signatureName: "\u0E21\u0E2B\u0E32\u0E1E\u0E32\u0E22\u0E38\u0E2B\u0E21\u0E36\u0E01\u0E23\u0E31\u0E15\u0E15\u0E34\u0E01\u0E32\u0E25\u0E25\u0E49\u0E32\u0E07\u0E1A\u0E31\u0E1F",
      signatureEffect: {
        type: "curse_and_silence",
        duration: 2,
        chance: 0.8
      },
      ability: {
        id: "vampire_cloak_veil",
        name: "\u0E21\u0E48\u0E32\u0E19\u0E1B\u0E35\u0E01\u0E21\u0E32\u0E23\u0E1A\u0E14\u0E1A\u0E31\u0E07\u0E17\u0E31\u0E28\u0E19\u0E27\u0E34\u0E2A\u0E31\u0E22",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E2A\u0E31\u0E1A\u0E2A\u0E19\u0E25\u0E14 SPD \u0E28\u0E31\u0E15\u0E23\u0E39 15% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E15\u0E31\u0E14\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E28\u0E31\u0E15\u0E23\u0E39 -8 \u0E41\u0E15\u0E49\u0E21",
        procChance: 0.6
      },
      defaultSkills: [
        "dark_l",
        "dark_aoe",
        "trick_l",
        "secret_l"
      ],
      preferredRow: "mid",
      backlineChance: 0.5,
      size: "S",
      tribe: "aquatic"
    },
    {
      id: "cockroach",
      name: "\u0E41\u0E21\u0E25\u0E07\u0E2A\u0E32\u0E1A",
      rarity: "B",
      element: "dark",
      archetype: "BAL",
      role: "Supporter",
      str: 54,
      agi: 48,
      sta: 48,
      signatureName: "\u0E1F\u0E35\u0E42\u0E23\u0E42\u0E21\u0E19\u0E17\u0E21\u0E34\u0E2C\u0E23\u0E27\u0E21\u0E1D\u0E39\u0E07\u0E04\u0E37\u0E19\u0E0A\u0E35\u0E1E",
      signatureEffect: {
        type: "team_heal_buff",
        target: "all_allies"
      },
      ability: {
        id: "undying_adaptation",
        name: "\u0E2A\u0E31\u0E0D\u0E0A\u0E32\u0E15\u0E0D\u0E32\u0E13\u0E1B\u0E23\u0E31\u0E1A\u0E15\u0E31\u0E27\u0E44\u0E23\u0E49\u0E1E\u0E48\u0E32\u0E22",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E25\u0E49\u0E32\u0E07 1 \u0E14\u0E35\u0E1A\u0E31\u0E1F\u0E43\u0E2B\u0E49\u0E15\u0E19\u0E40\u0E2D\u0E07 \u0E41\u0E25\u0E30\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 SP +8",
        procChance: 0.55
      },
      defaultSkills: [
        "dark_s",
        "dark_m2",
        "medical_s",
        "catalyst_s"
      ],
      preferredRow: "back",
      backlineChance: 0.8,
      customSigMult: 0,
      size: "S",
      tribe: "insect"
    },
    {
      id: "tokay_gecko",
      name: "\u0E15\u0E38\u0E4A\u0E01\u0E41\u0E01",
      rarity: "A",
      element: "dark",
      archetype: "BAL",
      role: "Supporter",
      str: 58,
      agi: 51,
      sta: 51,
      signatureName: "\u0E01\u0E39\u0E48\u0E01\u0E49\u0E2D\u0E07\u0E2A\u0E21\u0E32\u0E19\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13\u0E23\u0E31\u0E15\u0E15\u0E34\u0E01\u0E32\u0E25",
      signatureEffect: {
        type: "team_cleanse_shield",
        target: "all_allies"
      },
      ability: {
        id: "gecko_regenerative_cells",
        name: "\u0E1E\u0E25\u0E31\u0E07\u0E2A\u0E21\u0E32\u0E19\u0E41\u0E1C\u0E25\u0E40\u0E0B\u0E25\u0E25\u0E4C\u0E07\u0E2D\u0E01\u0E43\u0E2B\u0E21\u0E48",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 SP +8 \u0E41\u0E25\u0E30\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E40\u0E01\u0E23\u0E32\u0E30\u0E40\u0E07\u0E32\u0E21\u0E37\u0E14 5% Max HP (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)",
        procChance: 0.6
      },
      defaultSkills: [
        "dark_m2",
        "dark_l",
        "medical_m1",
        "trick_m1"
      ],
      preferredRow: "back",
      backlineChance: 0.8,
      customSigMult: 0,
      size: "S",
      tribe: "reptile"
    },
    {
      id: "axolotl",
      name: "\u0E41\u0E2D\u0E01\u0E42\u0E0B\u0E25\u0E2D\u0E40\u0E15\u0E34\u0E25\u0E17\u0E21\u0E34\u0E2C",
      rarity: "S",
      element: "dark",
      archetype: "BAL",
      role: "Supporter",
      str: 62,
      agi: 55,
      sta: 55,
      signatureName: "\u0E21\u0E2B\u0E32\u0E1B\u0E32\u0E0F\u0E34\u0E2B\u0E32\u0E23\u0E34\u0E22\u0E4C\u0E0A\u0E38\u0E1A\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13\u0E41\u0E2B\u0E48\u0E07\u0E40\u0E07\u0E32\u0E21\u0E37\u0E14",
      signatureEffect: {
        type: "team_full_regen_cleanse",
        target: "all_allies"
      },
      ability: {
        id: "miracle_organ_regeneration",
        name: "\u0E01\u0E32\u0E22\u0E32\u0E07\u0E2D\u0E01\u0E40\u0E0B\u0E25\u0E25\u0E4C\u0E2D\u0E31\u0E28\u0E08\u0E23\u0E23\u0E22\u0E4C",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP 4% Max HP \u0E41\u0E25\u0E30\u0E40\u0E23\u0E48\u0E07\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E15\u0E19\u0E40\u0E2D\u0E07 +10 \u0E41\u0E15\u0E49\u0E21",
        procChance: 0.6
      },
      defaultSkills: [
        "dark_l",
        "dark_aoe",
        "medical_l",
        "secret_l"
      ],
      preferredRow: "back",
      backlineChance: 0.85,
      customSigMult: 0,
      size: "S",
      tribe: "reptile"
    },
    {
      id: "sand_frog",
      name: "\u0E01\u0E1A\u0E17\u0E23\u0E32\u0E22",
      rarity: "B",
      element: "light",
      archetype: "DEF",
      role: "Tank",
      str: 36,
      agi: 40,
      sta: 74,
      signatureName: "\u0E01\u0E32\u0E22\u0E32\u0E17\u0E23\u0E32\u0E22\u0E1E\u0E2D\u0E07\u0E25\u0E21\u0E2A\u0E30\u0E17\u0E49\u0E2D\u0E19\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E31\u0E19",
      signatureEffect: {
        type: "shield",
        value: 0.2,
        duration: 2
      },
      ability: {
        id: "sand_burrow_puff",
        name: "\u0E01\u0E32\u0E22\u0E32\u0E1E\u0E2D\u0E07\u0E25\u0E21\u0E2A\u0E30\u0E17\u0E49\u0E2D\u0E19\u0E41\u0E14\u0E14",
        description: "\u0E25\u0E14\u0E14\u0E32\u0E40\u0E21\u0E08\u0E17\u0E35\u0E48\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A 8% \xB7 \u0E40\u0E1E\u0E34\u0E48\u0E21 Block Rate +12% \u0E41\u0E25\u0E30\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E1A\u0E25\u0E47\u0E2D\u0E01\u0E01\u0E32\u0E23\u0E42\u0E08\u0E21\u0E15\u0E35\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 +4% Max HP"
      },
      defaultSkills: [
        "light_s",
        "light_m2",
        "martial_s",
        "medical_s"
      ],
      preferredRow: "front",
      backlineChance: 0.1,
      customSigMult: 2.2,
      size: "S",
      tribe: "reptile"
    },
    {
      id: "camel",
      name: "\u0E2D\u0E39\u0E10",
      rarity: "A",
      element: "light",
      archetype: "DEF",
      role: "Tank",
      str: 39,
      agi: 43,
      sta: 79,
      signatureName: "\u0E1B\u0E23\u0E32\u0E01\u0E32\u0E23\u0E42\u0E2B\u0E19\u0E01\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E30\u0E41\u0E2B\u0E48\u0E07\u0E17\u0E30\u0E40\u0E25\u0E17\u0E23\u0E32\u0E22",
      signatureEffect: {
        type: "buff_def_regen",
        target: "self",
        def: 0.25,
        regen: 0.06,
        duration: 2
      },
      ability: {
        id: "solar_hump_endurance",
        name: "\u0E42\u0E2B\u0E19\u0E01\u0E2A\u0E30\u0E2A\u0E21\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E30\u0E17\u0E32\u0E19\u0E17\u0E19",
        description: "\u0E25\u0E14\u0E14\u0E32\u0E40\u0E21\u0E08\u0E17\u0E35\u0E48\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A 10% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D HP \u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32 60% \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E1A\u0E31\u0E1F DEF +20% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 +5% Max HP"
      },
      defaultSkills: [
        "light_m1",
        "light_m2",
        "martial_m1",
        "medical_m1"
      ],
      preferredRow: "front",
      backlineChance: 0.1,
      customSigMult: 2.4,
      size: "L",
      tribe: "beast"
    },
    {
      id: "white_bison",
      name: "\u0E01\u0E23\u0E30\u0E17\u0E34\u0E07\u0E44\u0E1A\u0E0B\u0E31\u0E19\u0E02\u0E32\u0E27",
      rarity: "S",
      element: "light",
      archetype: "DEF",
      role: "Tank",
      str: 41,
      agi: 46,
      sta: 84,
      signatureName: "\u0E40\u0E01\u0E23\u0E32\u0E30\u0E41\u0E2A\u0E07\u0E28\u0E31\u0E01\u0E14\u0E34\u0E4C\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C\u0E44\u0E1A\u0E0B\u0E31\u0E19\u0E40\u0E17\u0E27\u0E30",
      signatureEffect: {
        type: "team_shield_cleanse",
        target: "all_allies",
        shield: 0.22,
        cleanse: 1,
        duration: 2
      },
      ability: {
        id: "sacred_white_hide",
        name: "\u0E01\u0E32\u0E22\u0E32\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E30\u0E44\u0E1A\u0E0B\u0E31\u0E19\u0E28\u0E31\u0E01\u0E14\u0E34\u0E4C\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C",
        description: "\u0E40\u0E23\u0E34\u0E48\u0E21\u0E44\u0E1F\u0E15\u0E4C\u0E14\u0E49\u0E27\u0E22\u0E40\u0E01\u0E23\u0E32\u0E30 25% Max HP \xB7 \u0E25\u0E14\u0E14\u0E32\u0E40\u0E21\u0E08\u0E17\u0E35\u0E48\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A 12% \u0E41\u0E25\u0E30\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E2A\u0E30\u0E17\u0E49\u0E2D\u0E19\u0E14\u0E32\u0E40\u0E21\u0E08\u0E41\u0E2A\u0E07 15% \u0E41\u0E25\u0E30\u0E25\u0E14 ATK \u0E1C\u0E39\u0E49\u0E42\u0E08\u0E21\u0E15\u0E35 12% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
      },
      defaultSkills: [
        "light_l",
        "light_aoe",
        "martial_l",
        "medical_l"
      ],
      preferredRow: "front",
      backlineChance: 0.1,
      customSigMult: 2.6,
      size: "L",
      tribe: "beast"
    },
    {
      id: "sand_cat",
      name: "\u0E41\u0E21\u0E27\u0E17\u0E23\u0E32\u0E22",
      rarity: "B",
      element: "light",
      archetype: "ATK",
      role: "Striker",
      str: 69,
      agi: 45,
      sta: 36,
      signatureName: "\u0E01\u0E23\u0E07\u0E40\u0E25\u0E47\u0E1A\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E31\u0E19\u0E09\u0E35\u0E01\u0E1C\u0E37\u0E19\u0E17\u0E23\u0E32\u0E22",
      signatureEffect: {
        type: "bleed",
        duration: 2
      },
      ability: {
        id: "sand_stealth_claw",
        name: "\u0E01\u0E23\u0E07\u0E40\u0E25\u0E47\u0E1A\u0E25\u0E48\u0E32\u0E0B\u0E38\u0E48\u0E21\u0E17\u0E23\u0E32\u0E22\u0E23\u0E49\u0E2D\u0E19",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21 Armor Break +15 \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E42\u0E14\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E17\u0E33\u0E43\u0E2B\u0E49\u0E40\u0E1B\u0E49\u0E32\u0E2B\u0E21\u0E32\u0E22\u0E15\u0E34\u0E14\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E40\u0E25\u0E37\u0E2D\u0E14\u0E44\u0E2B\u0E25 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
      },
      defaultSkills: [
        "light_s",
        "light_m1",
        "martial_s",
        "catalyst_s"
      ],
      preferredRow: "front",
      backlineChance: 0.2,
      customSigMult: 2.8,
      size: "S",
      tribe: "predator"
    },
    {
      id: "sidewinder",
      name: "\u0E07\u0E39\u0E2B\u0E32\u0E07\u0E01\u0E23\u0E30\u0E14\u0E34\u0E48\u0E07\u0E44\u0E0B\u0E14\u0E4C\u0E44\u0E27\u0E19\u0E40\u0E14\u0E2D\u0E23\u0E4C",
      rarity: "A",
      element: "light",
      archetype: "ATK",
      role: "Striker",
      str: 74,
      agi: 48,
      sta: 37,
      signatureName: "\u0E2D\u0E2A\u0E23\u0E1E\u0E34\u0E29\u0E44\u0E0B\u0E14\u0E4C\u0E44\u0E27\u0E19\u0E40\u0E14\u0E2D\u0E23\u0E4C\u0E09\u0E01\u0E41\u0E2A\u0E07\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E31\u0E19",
      signatureEffect: {
        type: "debuff_def",
        target: "target",
        def: 0.25,
        duration: 2
      },
      ability: {
        id: "infrared_heat_strike",
        name: "\u0E40\u0E19\u0E15\u0E23\u0E04\u0E27\u0E32\u0E21\u0E23\u0E49\u0E2D\u0E19\u0E2D\u0E34\u0E19\u0E1F\u0E23\u0E32\u0E40\u0E23\u0E14",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21 HIT +15 \u0E41\u0E25\u0E30 Armor Break +15 \xB7 \u0E2B\u0E32\u0E01\u0E40\u0E1B\u0E49\u0E32\u0E2B\u0E21\u0E32\u0E22\u0E15\u0E34\u0E14\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E1C\u0E34\u0E14\u0E1B\u0E01\u0E15\u0E34 \u0E08\u0E30\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E02\u0E36\u0E49\u0E19 +25%"
      },
      defaultSkills: [
        "light_m1",
        "light_l",
        "martial_m1",
        "trick_m1"
      ],
      preferredRow: "mid",
      backlineChance: 0.4,
      customSigMult: 3,
      size: "M",
      tribe: "reptile"
    },
    {
      id: "akhal_teke",
      name: "\u0E21\u0E49\u0E32\u0E17\u0E2D\u0E07\u0E04\u0E33\u0E2D\u0E32\u0E04\u0E31\u0E25\u0E40\u0E17\u0E04\u0E35",
      rarity: "S",
      element: "light",
      archetype: "ATK",
      role: "Striker",
      str: 79,
      agi: 52,
      sta: 40,
      signatureName: "\u0E1A\u0E32\u0E17\u0E32\u0E2A\u0E27\u0E23\u0E23\u0E04\u0E4C\u0E2A\u0E30\u0E17\u0E49\u0E32\u0E19\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E30\u0E17\u0E2D\u0E07\u0E04\u0E33",
      signatureEffect: {
        type: "chain_damage",
        target: "adjacent",
        chainDmg: 1.2
      },
      ability: {
        id: "golden_heavenly_steed",
        name: "\u0E1B\u0E23\u0E30\u0E01\u0E32\u0E22\u0E21\u0E49\u0E32\u0E17\u0E2D\u0E07\u0E04\u0E33\u0E2A\u0E27\u0E23\u0E23\u0E04\u0E4C",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21 ATK +10% \u0E41\u0E25\u0E30 Armor Break +20 \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 70% \u0E15\u0E31\u0E14\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E28\u0E31\u0E15\u0E23\u0E39 15 \u0E41\u0E15\u0E49\u0E21"
      },
      defaultSkills: [
        "light_l",
        "light_aoe",
        "martial_l",
        "catalyst_l"
      ],
      preferredRow: "front",
      backlineChance: 0.25,
      customSigMult: 3.2,
      size: "L",
      tribe: "beast"
    },
    {
      id: "caracal",
      name: "\u0E41\u0E21\u0E27\u0E1B\u0E48\u0E32\u0E04\u0E32\u0E23\u0E32\u0E04\u0E31\u0E25",
      rarity: "A",
      element: "light",
      archetype: "SPD",
      role: "Assassin",
      str: 51,
      agi: 60,
      sta: 49,
      signatureName: "\u0E17\u0E30\u0E22\u0E32\u0E19\u0E15\u0E30\u0E1B\u0E1A\u0E41\u0E2A\u0E07\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E30\u0E2A\u0E31\u0E07\u0E2B\u0E32\u0E23",
      signatureEffect: {
        type: "crit_burst",
        target: "target",
        criBonus: 30
      },
      ability: {
        id: "tufted_ear_spring",
        name: "\u0E2A\u0E1B\u0E23\u0E34\u0E07\u0E1E\u0E39\u0E48\u0E2B\u0E39\u0E17\u0E30\u0E22\u0E32\u0E19\u0E40\u0E27\u0E2B\u0E32",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21 CRI% +12% \u0E41\u0E25\u0E30 FLEE +8 \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22 +15 \u0E41\u0E15\u0E49\u0E21"
      },
      defaultSkills: [
        "light_m1",
        "light_m2",
        "trick_m1",
        "martial_m1"
      ],
      preferredRow: "mid",
      backlineChance: 0.6,
      customSigMult: 3,
      size: "M",
      tribe: "predator"
    },
    {
      id: "gyrfalcon",
      name: "\u0E40\u0E2B\u0E22\u0E35\u0E48\u0E22\u0E27\u0E02\u0E32\u0E27\u0E44\u0E08\u0E23\u0E4C\u0E1F\u0E2D\u0E25\u0E04\u0E2D\u0E19",
      rarity: "S",
      element: "light",
      archetype: "SPD",
      role: "Assassin",
      str: 54,
      agi: 65,
      sta: 52,
      signatureName: "\u0E28\u0E23\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E31\u0E19\u0E14\u0E34\u0E48\u0E07\u0E1E\u0E34\u0E06\u0E32\u0E15\u0E44\u0E08\u0E23\u0E4C\u0E1F\u0E2D\u0E25\u0E04\u0E2D\u0E19",
      signatureEffect: {
        type: "backline_pierce",
        target: "target",
        defPen: 0.35
      },
      ability: {
        id: "solar_apex_dive",
        name: "\u0E14\u0E34\u0E48\u0E07\u0E40\u0E27\u0E2B\u0E32\u0E1C\u0E48\u0E32\u0E15\u0E30\u0E27\u0E31\u0E19",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21 SPD +12% \u0E41\u0E25\u0E30 CRI DMG +25% \xB7 \u0E43\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E41\u0E23\u0E01\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E42\u0E2D\u0E01\u0E32\u0E2A\u0E15\u0E34\u0E14\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25 100% \u0E41\u0E25\u0E30\u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30 25%"
      },
      defaultSkills: [
        "light_l",
        "light_aoe",
        "trick_l",
        "martial_l"
      ],
      preferredRow: "mid",
      backlineChance: 0.65,
      customSigMult: 3.3,
      size: "M",
      tribe: "avian"
    },
    {
      id: "frilled_lizard",
      name: "\u0E01\u0E34\u0E49\u0E07\u0E01\u0E48\u0E32\u0E41\u0E1C\u0E07\u0E04\u0E2D",
      rarity: "B",
      element: "light",
      archetype: "BAL",
      role: "Controller",
      str: 54,
      agi: 48,
      sta: 48,
      signatureName: "\u0E41\u0E1C\u0E48\u0E41\u0E1C\u0E07\u0E04\u0E2D\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E31\u0E19\u0E2A\u0E30\u0E01\u0E14\u0E02\u0E27\u0E31\u0E0D",
      signatureEffect: {
        type: "blind",
        duration: 2
      },
      ability: {
        id: "frilled_sun_flare",
        name: "\u0E41\u0E1C\u0E07\u0E04\u0E2D\u0E41\u0E2A\u0E07\u0E27\u0E32\u0E1A\u0E15\u0E37\u0E48\u0E19\u0E15\u0E23\u0E30\u0E2B\u0E19\u0E01",
        description: "\u0E40\u0E23\u0E34\u0E48\u0E21\u0E44\u0E1F\u0E15\u0E4C\u0E17\u0E33\u0E43\u0E2B\u0E49\u0E28\u0E31\u0E15\u0E23\u0E39\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E15\u0E34\u0E14\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E15\u0E32\u0E1A\u0E2D\u0E14 (1 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E42\u0E14\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E25\u0E14 HIT \u0E28\u0E31\u0E15\u0E23\u0E39 15 \u0E41\u0E15\u0E49\u0E21 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
      },
      defaultSkills: [
        "light_s",
        "light_m1",
        "trick_s",
        "catalyst_s"
      ],
      preferredRow: "mid",
      backlineChance: 0.35,
      customSigMult: 2.2,
      size: "S",
      tribe: "reptile"
    },
    {
      id: "alpaca",
      name: "\u0E2D\u0E31\u0E25\u0E1B\u0E32\u0E01\u0E32",
      rarity: "A",
      element: "light",
      archetype: "BAL",
      role: "Supporter",
      str: 58,
      agi: 51,
      sta: 51,
      signatureName: "\u0E44\u0E2D\u0E2D\u0E38\u0E48\u0E19\u0E1B\u0E38\u0E22\u0E02\u0E19\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E30\u0E42\u0E2D\u0E1A\u0E2D\u0E38\u0E49\u0E21",
      signatureEffect: {
        type: "team_heal_shield_cleanse",
        target: "all_allies",
        healPercent: 0.18,
        shield: 0.12,
        cleanse: 1,
        duration: 2
      },
      ability: {
        id: "gentle_solar_fleece",
        name: "\u0E1B\u0E38\u0E22\u0E02\u0E19\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E30\u0E2D\u0E1A\u0E2D\u0E38\u0E48\u0E19",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E0A\u0E33\u0E23\u0E30\u0E25\u0E49\u0E32\u0E07\u0E14\u0E35\u0E1A\u0E31\u0E1F 1 \u0E0A\u0E19\u0E34\u0E14\u0E43\u0E2B\u0E49\u0E15\u0E19\u0E40\u0E2D\u0E07 \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 45% \u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E40\u0E01\u0E23\u0E32\u0E30 10% Max HP"
      },
      defaultSkills: [
        "light_m2",
        "light_l",
        "medical_m1",
        "trick_m1"
      ],
      preferredRow: "back",
      backlineChance: 0.2,
      customSigMult: 0,
      size: "M",
      tribe: "beast"
    },
    {
      id: "white_elephant",
      name: "\u0E0A\u0E49\u0E32\u0E07\u0E40\u0E1C\u0E37\u0E2D\u0E01",
      rarity: "S",
      element: "light",
      archetype: "BAL",
      role: "Supporter",
      str: 62,
      agi: 55,
      sta: 55,
      signatureName: "\u0E21\u0E2B\u0E32\u0E1A\u0E32\u0E23\u0E21\u0E35\u0E04\u0E0A\u0E2A\u0E32\u0E23\u0E40\u0E1C\u0E37\u0E2D\u0E01\u0E41\u0E2A\u0E07\u0E17\u0E34\u0E1E\u0E22\u0E4C\u0E04\u0E38\u0E49\u0E21\u0E40\u0E01\u0E25\u0E49\u0E32",
      signatureEffect: {
        type: "team_heal_cleanse_all_buff",
        target: "all_allies",
        healPercent: 0.26,
        cleanseAll: true,
        buffDef: 0.25,
        duration: 2
      },
      ability: {
        id: "sacred_white_grace",
        name: "\u0E1A\u0E32\u0E23\u0E21\u0E35\u0E04\u0E0A\u0E2A\u0E32\u0E23\u0E40\u0E1C\u0E37\u0E2D\u0E01\u0E04\u0E38\u0E49\u0E21\u0E20\u0E31\u0E22",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 +5% Max HP \u0E41\u0E25\u0E30\u0E25\u0E49\u0E32\u0E07\u0E14\u0E35\u0E1A\u0E31\u0E1F 1 \u0E0A\u0E19\u0E34\u0E14 \xB7 \u0E40\u0E23\u0E34\u0E48\u0E21\u0E44\u0E1F\u0E15\u0E4C\u0E21\u0E2D\u0E1A\u0E40\u0E01\u0E23\u0E32\u0E30 20% Max HP"
      },
      defaultSkills: [
        "light_l",
        "light_aoe",
        "medical_l",
        "secret_l"
      ],
      preferredRow: "back",
      backlineChance: 0.2,
      customSigMult: 0,
      size: "L",
      tribe: "beast"
    },
    {
      id: "electric_ray",
      name: "\u0E1B\u0E25\u0E32\u0E01\u0E23\u0E30\u0E40\u0E1A\u0E19\u0E44\u0E1F\u0E1F\u0E49\u0E32",
      rarity: "A",
      element: "lightning",
      archetype: "DEF",
      role: "Tank",
      str: 39,
      agi: 43,
      sta: 79,
      signatureName: "\u0E40\u0E01\u0E23\u0E32\u0E30\u0E2A\u0E19\u0E32\u0E21\u0E44\u0E1F\u0E1F\u0E49\u0E32\u0E01\u0E23\u0E30\u0E15\u0E38\u0E01\u0E21\u0E23\u0E13\u0E30",
      signatureEffect: {
        type: "shield",
        value: 0.2,
        duration: 2
      },
      ability: {
        id: "torpedo_discharge",
        name: "\u0E40\u0E01\u0E23\u0E32\u0E30\u0E2A\u0E19\u0E32\u0E21\u0E44\u0E1F\u0E1F\u0E49\u0E32\u0E01\u0E23\u0E30\u0E15\u0E38\u0E01",
        description: "\u0E25\u0E14\u0E14\u0E32\u0E40\u0E21\u0E08\u0E17\u0E35\u0E48\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A 10% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E44\u0E1F\u0E1F\u0E49\u0E32\u0E2A\u0E30\u0E17\u0E49\u0E2D\u0E19\u0E14\u0E32\u0E40\u0E21\u0E08 15% \u0E41\u0E25\u0E30\u0E25\u0E14 SPD \u0E1C\u0E39\u0E49\u0E42\u0E08\u0E21\u0E15\u0E35 15% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
      },
      defaultSkills: [
        "lightning_m1",
        "lightning_m2",
        "martial_m1",
        "medical_m1"
      ],
      preferredRow: "front",
      backlineChance: 0.1,
      customSigMult: 2.4,
      size: "M",
      tribe: "aquatic"
    },
    {
      id: "african_buffalo",
      name: "\u0E04\u0E27\u0E32\u0E22\u0E1B\u0E48\u0E32\u0E41\u0E2D\u0E1F\u0E23\u0E34\u0E01\u0E32",
      rarity: "S",
      element: "lightning",
      archetype: "DEF",
      role: "Tank",
      str: 41,
      agi: 46,
      sta: 84,
      signatureName: "\u0E21\u0E2B\u0E32\u0E40\u0E01\u0E23\u0E32\u0E30\u0E01\u0E23\u0E30\u0E14\u0E39\u0E01\u0E40\u0E02\u0E32\u0E2D\u0E31\u0E2A\u0E19\u0E35\u0E1A\u0E32\u0E15\u0E1E\u0E38\u0E48\u0E07\u0E0A\u0E19",
      signatureEffect: {
        type: "team_shield",
        target: "all_allies",
        shield: 0.22,
        duration: 2
      },
      ability: {
        id: "cape_boss_charge",
        name: "\u0E40\u0E01\u0E23\u0E32\u0E30\u0E01\u0E23\u0E30\u0E14\u0E39\u0E01\u0E40\u0E02\u0E32\u0E2A\u0E32\u0E22\u0E1F\u0E49\u0E32\u0E1F\u0E32\u0E14",
        description: "\u0E40\u0E23\u0E34\u0E48\u0E21\u0E44\u0E1F\u0E15\u0E4C\u0E14\u0E49\u0E27\u0E22\u0E40\u0E01\u0E23\u0E32\u0E30 25% Max HP \xB7 \u0E40\u0E1E\u0E34\u0E48\u0E21 Block Rate +15% \u0E41\u0E25\u0E30\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E1A\u0E25\u0E47\u0E2D\u0E01\u0E01\u0E32\u0E23\u0E42\u0E08\u0E21\u0E15\u0E35\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E02\u0E27\u0E34\u0E14\u0E2A\u0E27\u0E19\u0E01\u0E25\u0E31\u0E1A\u0E14\u0E49\u0E27\u0E22\u0E14\u0E32\u0E40\u0E21\u0E08\u0E2A\u0E32\u0E22\u0E1F\u0E49\u0E32 40% ATK"
      },
      defaultSkills: [
        "lightning_l",
        "lightning_aoe",
        "martial_l",
        "medical_l"
      ],
      preferredRow: "front",
      backlineChance: 0.1,
      customSigMult: 2.6,
      size: "L",
      tribe: "beast"
    },
    {
      id: "pistol_shrimp",
      name: "\u0E01\u0E38\u0E49\u0E07\u0E14\u0E35\u0E14\u0E02\u0E31\u0E19",
      rarity: "B",
      element: "lightning",
      archetype: "ATK",
      role: "Striker",
      str: 69,
      agi: 45,
      sta: 36,
      signatureName: "\u0E01\u0E49\u0E32\u0E21\u0E1E\u0E25\u0E32\u0E2A\u0E21\u0E48\u0E32\u0E04\u0E25\u0E37\u0E48\u0E19\u0E01\u0E23\u0E30\u0E41\u0E17\u0E01\u0E2A\u0E38\u0E0D\u0E0D\u0E32\u0E01\u0E32\u0E28",
      signatureEffect: {
        type: "vulnerable",
        duration: 2
      },
      ability: {
        id: "cavitation_bubble_burst",
        name: "\u0E04\u0E25\u0E37\u0E48\u0E19\u0E01\u0E23\u0E30\u0E41\u0E17\u0E01\u0E1E\u0E25\u0E32\u0E2A\u0E21\u0E48\u0E32\u0E2A\u0E38\u0E0D\u0E0D\u0E32\u0E01\u0E32\u0E28",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21 Armor Break +18 \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E42\u0E14\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E15\u0E31\u0E14\u0E40\u0E01\u0E08 SP \u0E40\u0E1B\u0E49\u0E32\u0E2B\u0E21\u0E32\u0E22 15 \u0E41\u0E15\u0E49\u0E21"
      },
      defaultSkills: [
        "lightning_s",
        "lightning_m1",
        "martial_s",
        "catalyst_s"
      ],
      preferredRow: "front",
      backlineChance: 0.2,
      customSigMult: 2.8,
      size: "S",
      tribe: "aquatic"
    },
    {
      id: "tiger_beetle",
      name: "\u0E14\u0E49\u0E27\u0E07\u0E40\u0E2A\u0E37\u0E2D",
      rarity: "B",
      element: "lightning",
      archetype: "SPD",
      role: "Assassin",
      str: 48,
      agi: 57,
      sta: 46,
      signatureName: "\u0E01\u0E23\u0E32\u0E21\u0E2A\u0E32\u0E22\u0E1F\u0E49\u0E32\u0E2A\u0E31\u0E1A\u0E1E\u0E23\u0E34\u0E1A\u0E15\u0E32\u0E1B\u0E25\u0E34\u0E14\u0E0A\u0E35\u0E1E",
      signatureEffect: {
        type: "bleed",
        duration: 2
      },
      ability: {
        id: "supersonic_dash_mandibles",
        name: "\u0E22\u0E48\u0E32\u0E07\u0E01\u0E49\u0E32\u0E27\u0E2A\u0E32\u0E22\u0E1F\u0E49\u0E32\u0E41\u0E25\u0E1A\u0E40\u0E2B\u0E19\u0E37\u0E2D\u0E40\u0E2A\u0E35\u0E22\u0E07",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21 SPD +8 \u0E41\u0E25\u0E30 FLEE +6 \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E40\u0E1B\u0E49\u0E32\u0E2B\u0E21\u0E32\u0E22\u0E17\u0E35\u0E48\u0E21\u0E35 SPD \u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32\u0E15\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E17\u0E33\u0E14\u0E32\u0E40\u0E21\u0E08\u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +18%"
      },
      defaultSkills: [
        "lightning_s",
        "lightning_m1",
        "trick_s",
        "martial_s"
      ],
      preferredRow: "mid",
      backlineChance: 0.6,
      customSigMult: 2.8,
      size: "S",
      tribe: "insect"
    },
    {
      id: "black_mamba",
      name: "\u0E07\u0E39\u0E41\u0E1A\u0E25\u0E47\u0E04\u0E41\u0E21\u0E21\u0E1A\u0E32",
      rarity: "A",
      element: "lightning",
      archetype: "SPD",
      role: "Assassin",
      str: 51,
      agi: 60,
      sta: 49,
      signatureName: "\u0E2D\u0E2A\u0E23\u0E1E\u0E34\u0E29\u0E14\u0E33\u0E09\u0E01\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E2D\u0E31\u0E2A\u0E19\u0E35\u0E1B\u0E25\u0E34\u0E14\u0E0A\u0E35\u0E1E",
      signatureEffect: {
        type: "crit_burst",
        target: "target",
        criBonus: 30
      },
      ability: {
        id: "lightning_viper_strike",
        name: "\u0E09\u0E01\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E2D\u0E2A\u0E23\u0E1E\u0E34\u0E29\u0E2A\u0E32\u0E22\u0E1F\u0E49\u0E32",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21 HIT +15 \u0E41\u0E25\u0E30 CRI% +10% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E15\u0E34\u0E14\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E17\u0E33\u0E43\u0E2B\u0E49\u0E40\u0E1B\u0E49\u0E32\u0E2B\u0E21\u0E32\u0E22\u0E15\u0E34\u0E14\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E40\u0E25\u0E37\u0E2D\u0E14\u0E44\u0E2B\u0E25 (3 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E14\u0E39\u0E14\u0E40\u0E25\u0E37\u0E2D\u0E14 12%"
      },
      defaultSkills: [
        "lightning_m1",
        "lightning_m2",
        "trick_m1",
        "martial_m1"
      ],
      preferredRow: "mid",
      backlineChance: 0.6,
      customSigMult: 3,
      size: "M",
      tribe: "reptile"
    },
    {
      id: "electric_catfish",
      name: "\u0E1B\u0E25\u0E32\u0E14\u0E38\u0E01\u0E44\u0E1F\u0E1F\u0E49\u0E32",
      rarity: "B",
      element: "lightning",
      archetype: "BAL",
      role: "Controller",
      str: 54,
      agi: 48,
      sta: 48,
      signatureName: "\u0E1B\u0E23\u0E30\u0E08\u0E38\u0E2D\u0E31\u0E21\u0E1E\u0E32\u0E15 350 \u0E42\u0E27\u0E25\u0E15\u0E4C\u0E0A\u0E47\u0E2D\u0E15\u0E01\u0E23\u0E30\u0E15\u0E38\u0E01",
      signatureEffect: {
        type: "slow",
        duration: 2
      },
      ability: {
        id: "galvanic_shock_pulse",
        name: "\u0E04\u0E25\u0E37\u0E48\u0E19\u0E1B\u0E23\u0E30\u0E08\u0E38\u0E44\u0E1F\u0E1F\u0E49\u0E32\u0E01\u0E23\u0E30\u0E15\u0E38\u0E01",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E17\u0E33\u0E43\u0E2B\u0E49\u0E28\u0E31\u0E15\u0E23\u0E39\u0E15\u0E34\u0E14\u0E2A\u0E42\u0E25\u0E27\u0E4C (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E15\u0E31\u0E14\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E28\u0E31\u0E15\u0E23\u0E39 -6 \u0E41\u0E15\u0E49\u0E21"
      },
      defaultSkills: [
        "lightning_s",
        "lightning_m1",
        "trick_s",
        "catalyst_s"
      ],
      preferredRow: "mid",
      backlineChance: 0.35,
      customSigMult: 2.2,
      size: "M",
      tribe: "aquatic"
    },
    {
      id: "zebra",
      name: "\u0E21\u0E49\u0E32\u0E25\u0E32\u0E22",
      rarity: "A",
      element: "lightning",
      archetype: "BAL",
      role: "Controller",
      str: 58,
      agi: 51,
      sta: 51,
      signatureName: "\u0E41\u0E16\u0E1A\u0E2A\u0E32\u0E22\u0E1F\u0E49\u0E32\u0E25\u0E27\u0E07\u0E15\u0E32\u0E42\u0E21\u0E0A\u0E31\u0E19\u0E41\u0E14\u0E0B\u0E40\u0E0B\u0E34\u0E25",
      signatureEffect: {
        type: "blind",
        duration: 2
      },
      ability: {
        id: "motion_dazzle_stripes",
        name: "\u0E25\u0E32\u0E22\u0E1E\u0E23\u0E32\u0E07\u0E41\u0E16\u0E1A\u0E2A\u0E32\u0E22\u0E1F\u0E49\u0E32\u0E25\u0E27\u0E07\u0E15\u0E32",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E17\u0E33\u0E43\u0E2B\u0E49\u0E28\u0E31\u0E15\u0E23\u0E39\u0E15\u0E34\u0E14\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E15\u0E32\u0E1A\u0E2D\u0E14 (1 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E15\u0E31\u0E14\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E28\u0E31\u0E15\u0E23\u0E39 -8 \u0E41\u0E15\u0E49\u0E21"
      },
      defaultSkills: [
        "lightning_m1",
        "lightning_l",
        "trick_m1",
        "secret_m1"
      ],
      preferredRow: "mid",
      backlineChance: 0.35,
      customSigMult: 2.4,
      size: "L",
      tribe: "beast"
    },
    {
      id: "electric_eel",
      name: "\u0E1B\u0E25\u0E32\u0E44\u0E2B\u0E25\u0E44\u0E1F\u0E1F\u0E49\u0E32",
      rarity: "S",
      element: "lightning",
      archetype: "BAL",
      role: "Controller",
      str: 62,
      agi: 55,
      sta: 55,
      signatureName: "\u0E21\u0E2B\u0E32\u0E17\u0E31\u0E13\u0E11\u0E4C\u0E2D\u0E31\u0E2A\u0E19\u0E35 860 \u0E42\u0E27\u0E25\u0E15\u0E4C\u0E16\u0E25\u0E48\u0E21\u0E2A\u0E21\u0E23\u0E20\u0E39\u0E21\u0E34",
      signatureEffect: {
        type: "team_stun_cleanse_buffs",
        target: "all_enemies",
        stun: 1,
        duration: 1
      },
      ability: {
        id: "high_voltage_organ",
        name: "\u0E2D\u0E27\u0E31\u0E22\u0E27\u0E30\u0E44\u0E1F\u0E1F\u0E49\u0E32\u0E41\u0E23\u0E07\u0E14\u0E31\u0E19\u0E2A\u0E39\u0E07 860V",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E01\u0E23\u0E30\u0E41\u0E2A\u0E44\u0E1F\u0E1F\u0E49\u0E32\u0E41\u0E23\u0E07\u0E2A\u0E39\u0E07 860V \u0E17\u0E33\u0E43\u0E2B\u0E49\u0E28\u0E31\u0E15\u0E23\u0E39\u0E15\u0E34\u0E14\u0E2D\u0E31\u0E21\u0E1E\u0E32\u0E15 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E15\u0E31\u0E14\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E28\u0E31\u0E15\u0E23\u0E39 -10 \u0E41\u0E15\u0E49\u0E21"
      },
      defaultSkills: [
        "lightning_l",
        "lightning_aoe",
        "trick_l",
        "secret_l"
      ],
      preferredRow: "mid",
      backlineChance: 0.4,
      customSigMult: 2.6,
      size: "M",
      tribe: "aquatic"
    },
    {
      id: "star_nosed_mole",
      name: "\u0E15\u0E38\u0E48\u0E19\u0E08\u0E21\u0E39\u0E01\u0E14\u0E32\u0E27",
      rarity: "B",
      element: "lightning",
      archetype: "BAL",
      role: "Supporter",
      str: 54,
      agi: 48,
      sta: 48,
      signatureName: "\u0E2A\u0E31\u0E21\u0E1C\u0E31\u0E2A\u0E1B\u0E23\u0E30\u0E2A\u0E32\u0E17\u0E04\u0E27\u0E32\u0E21\u0E40\u0E23\u0E47\u0E27\u0E41\u0E2A\u0E07\u0E19\u0E33\u0E17\u0E31\u0E1E",
      signatureEffect: {
        type: "team_heal_sp",
        target: "all_allies",
        healPercent: 0.15,
        sp: 15
      },
      ability: {
        id: "eimer_organ_reflex",
        name: "\u0E1B\u0E23\u0E30\u0E2A\u0E32\u0E17\u0E2A\u0E31\u0E21\u0E1C\u0E31\u0E2A\u0E40\u0E2D\u0E40\u0E21\u0E2D\u0E23\u0E4C\u0E44\u0E27\u0E1E\u0E23\u0E34\u0E1A\u0E15\u0E32",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 SP +8 \u0E43\u0E2B\u0E49\u0E15\u0E19\u0E40\u0E2D\u0E07 \u0E41\u0E25\u0E30\u0E40\u0E23\u0E48\u0E07\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E15\u0E19\u0E40\u0E2D\u0E07 +6 \u0E41\u0E15\u0E49\u0E21"
      },
      defaultSkills: [
        "lightning_s",
        "lightning_m2",
        "medical_s",
        "catalyst_s"
      ],
      preferredRow: "back",
      backlineChance: 0.25,
      customSigMult: 0,
      size: "S",
      tribe: "beast"
    },
    {
      id: "mouflon",
      name: "\u0E41\u0E01\u0E30\u0E40\u0E02\u0E32\u0E21\u0E49\u0E27\u0E19",
      rarity: "A",
      element: "lightning",
      archetype: "BAL",
      role: "Supporter",
      str: 58,
      agi: 51,
      sta: 51,
      signatureName: "\u0E40\u0E01\u0E23\u0E32\u0E30\u0E1B\u0E23\u0E30\u0E08\u0E38\u0E44\u0E1F\u0E1F\u0E49\u0E32\u0E2A\u0E16\u0E34\u0E15\u0E02\u0E19\u0E41\u0E01\u0E30\u0E04\u0E38\u0E49\u0E21\u0E20\u0E31\u0E22",
      signatureEffect: {
        type: "team_heal_shield_spd",
        target: "all_allies",
        healPercent: 0.18,
        shield: 0.12,
        spd: 0.15,
        duration: 2
      },
      ability: {
        id: "spiral_horn_resonance",
        name: "\u0E40\u0E02\u0E32\u0E21\u0E49\u0E27\u0E19\u0E2A\u0E30\u0E17\u0E49\u0E2D\u0E19\u0E04\u0E25\u0E37\u0E48\u0E19\u0E44\u0E1F\u0E1F\u0E49\u0E32\u0E2A\u0E16\u0E34\u0E15",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E25\u0E49\u0E32\u0E07\u0E14\u0E35\u0E1A\u0E31\u0E1F 1 \u0E0A\u0E19\u0E34\u0E14\u0E43\u0E2B\u0E49\u0E15\u0E19\u0E40\u0E2D\u0E07 \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E21\u0E2D\u0E1A\u0E1A\u0E31\u0E1F SPD +15% \u0E43\u0E2B\u0E49\u0E15\u0E19\u0E40\u0E2D\u0E07\u0E41\u0E25\u0E30\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E19 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
      },
      defaultSkills: [
        "lightning_m2",
        "lightning_l",
        "medical_m1",
        "trick_m1"
      ],
      preferredRow: "back",
      backlineChance: 0.25,
      customSigMult: 0,
      size: "M",
      tribe: "beast"
    },
    {
      id: "okapi",
      name: "\u0E15\u0E31\u0E27\u0E42\u0E2D\u0E04\u0E32\u0E1B\u0E34",
      rarity: "S",
      element: "lightning",
      archetype: "BAL",
      role: "Supporter",
      str: 62,
      agi: 55,
      sta: 55,
      signatureName: "\u0E21\u0E2B\u0E32\u0E01\u0E23\u0E30\u0E15\u0E38\u0E49\u0E19\u0E0A\u0E35\u0E1E\u0E08\u0E23\u0E2A\u0E32\u0E22\u0E1F\u0E49\u0E32\u0E1E\u0E07\u0E44\u0E1E\u0E23\u0E25\u0E36\u0E01\u0E25\u0E31\u0E1A",
      signatureEffect: {
        type: "team_heal_cleanse_buff_atk_spd",
        target: "all_allies",
        healPercent: 0.26,
        cleanseAll: true,
        buffAtk: 0.2,
        buffSpd: 0.2,
        duration: 2
      },
      ability: {
        id: "galvanic_life_pulse",
        name: "\u0E0A\u0E35\u0E1E\u0E08\u0E23\u0E01\u0E31\u0E25\u0E27\u0E32\u0E19\u0E34\u0E01\u0E01\u0E23\u0E30\u0E15\u0E38\u0E49\u0E19\u0E2B\u0E31\u0E27\u0E43\u0E08",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP 5% Max HP \u0E41\u0E25\u0E30\u0E25\u0E49\u0E32\u0E07\u0E14\u0E35\u0E1A\u0E31\u0E1F 1 \u0E0A\u0E19\u0E34\u0E14\u0E43\u0E2B\u0E49\u0E17\u0E31\u0E49\u0E07\u0E17\u0E35\u0E21 \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E43\u0E0A\u0E49\u0E17\u0E48\u0E32\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E40\u0E1E\u0E34\u0E48\u0E21 ATK +20% \u0E41\u0E25\u0E30 SPD +20% \u0E41\u0E01\u0E48\u0E17\u0E38\u0E01\u0E04\u0E19 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
      },
      defaultSkills: [
        "lightning_l",
        "lightning_aoe",
        "medical_l",
        "secret_l"
      ],
      preferredRow: "back",
      backlineChance: 0.2,
      customSigMult: 0,
      size: "M",
      tribe: "beast"
    },
    {
      id: "platypus",
      name: "\u0E15\u0E38\u0E48\u0E19\u0E1B\u0E32\u0E01\u0E40\u0E1B\u0E47\u0E14",
      rarity: "B",
      element: "psychic",
      archetype: "DEF",
      role: "Tank",
      str: 36,
      agi: 40,
      sta: 74,
      signatureName: "\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E19\u0E33\u0E1B\u0E23\u0E30\u0E08\u0E38\u0E08\u0E34\u0E15",
      signatureEffect: {
        type: "shield",
        value: 0.15,
        duration: 2
      },
      ability: {
        id: "electro_sense",
        name: "\u0E2A\u0E31\u0E21\u0E1C\u0E31\u0E2A\u0E01\u0E23\u0E30\u0E41\u0E2A\u0E08\u0E34\u0E15\u0E04\u0E38\u0E49\u0E21\u0E20\u0E31\u0E22",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 45% \u0E01\u0E32\u0E07\u0E40\u0E01\u0E23\u0E32\u0E30\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19 (Energy Coat: \u0E0B\u0E31\u0E1A\u0E14\u0E32\u0E40\u0E21\u0E08 40% \u0E40\u0E02\u0E49\u0E32 SP \u0E19\u0E32\u0E19 2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E25\u0E14\u0E04\u0E27\u0E32\u0E21\u0E41\u0E21\u0E48\u0E19\u0E22\u0E33 (HIT) \u0E02\u0E2D\u0E07\u0E1C\u0E39\u0E49\u0E42\u0E08\u0E21\u0E15\u0E35\u0E25\u0E07 10 \u0E41\u0E15\u0E49\u0E21"
      },
      defaultSkills: [
        "psychic_s",
        "psychic_m2",
        "medical_m1",
        "medical_s"
      ],
      preferredRow: "front",
      backlineChance: 0,
      size: "S",
      tribe: "beast"
    },
    {
      id: "lemur",
      name: "\u0E25\u0E35\u0E40\u0E21\u0E2D\u0E23\u0E4C",
      rarity: "B",
      element: "psychic",
      archetype: "ATK",
      role: "Striker",
      str: 70,
      agi: 45,
      sta: 35,
      signatureName: "\u0E01\u0E23\u0E30\u0E2A\u0E38\u0E19\u0E08\u0E34\u0E15\u0E2A\u0E30\u0E17\u0E49\u0E2D\u0E19\u0E01\u0E30\u0E42\u0E2B\u0E25\u0E01",
      signatureEffect: {
        type: "confusion",
        duration: 2,
        chance: 0.35
      },
      ability: {
        id: "mind_focus",
        name: "\u0E40\u0E1E\u0E48\u0E07\u0E01\u0E23\u0E30\u0E41\u0E2A\u0E08\u0E34\u0E15",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E1E\u0E25\u0E31\u0E07\u0E42\u0E08\u0E21\u0E15\u0E35\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25 (CRI DMG) +20% \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E28\u0E31\u0E15\u0E23\u0E39\u0E17\u0E35\u0E48\u0E15\u0E34\u0E14\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E1C\u0E34\u0E14\u0E1B\u0E01\u0E15\u0E34"
      },
      defaultSkills: [
        "psychic_m1",
        "psychic_m2",
        "martial_m2",
        "martial_s"
      ],
      preferredRow: "mid",
      backlineChance: 0.3,
      size: "S",
      tribe: "beast"
    },
    {
      id: "sphynx_cat",
      name: "\u0E41\u0E21\u0E27\u0E2A\u0E1F\u0E34\u0E07\u0E0B\u0E4C",
      rarity: "B",
      element: "psychic",
      archetype: "SPD",
      role: "Assassin",
      str: 48,
      agi: 57,
      sta: 46,
      signatureName: "\u0E01\u0E23\u0E07\u0E40\u0E25\u0E47\u0E1A\u0E08\u0E34\u0E15\u0E25\u0E27\u0E07\u0E1B\u0E23\u0E30\u0E2A\u0E32\u0E17",
      signatureEffect: {
        type: "debuff_def",
        value: 0.2,
        duration: 2
      },
      ability: {
        id: "psychic_shift",
        name: "\u0E0D\u0E32\u0E13\u0E2B\u0E25\u0E1A\u0E2B\u0E25\u0E35\u0E01",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D HP \u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32 50% \u0E08\u0E30\u0E40\u0E1E\u0E34\u0E48\u0E21 EVA (\u0E2B\u0E25\u0E1A\u0E2B\u0E25\u0E35\u0E01) +15%"
      },
      defaultSkills: [
        "psychic_s",
        "psychic_m1",
        "martial_m1",
        "trick_s"
      ],
      preferredRow: "mid",
      backlineChance: 0.5,
      size: "S",
      tribe: "predator"
    },
    {
      id: "basilisk",
      name: "\u0E01\u0E34\u0E49\u0E07\u0E01\u0E48\u0E32\u0E1A\u0E32\u0E0B\u0E34\u0E25\u0E34\u0E2A\u0E01\u0E4C",
      rarity: "B",
      element: "psychic",
      archetype: "BAL",
      role: "Controller",
      str: 54,
      agi: 48,
      sta: 48,
      signatureName: "\u0E40\u0E19\u0E15\u0E23\u0E2A\u0E30\u0E01\u0E14\u0E1A\u0E32\u0E0B\u0E34\u0E25\u0E34\u0E2A\u0E01\u0E4C",
      signatureEffect: {
        type: "confusion",
        duration: 2,
        chance: 0.4
      },
      ability: {
        id: "brain_interference",
        name: "\u0E04\u0E25\u0E37\u0E48\u0E19\u0E23\u0E1A\u0E01\u0E27\u0E19\u0E2A\u0E21\u0E2D\u0E07",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E40\u0E23\u0E34\u0E48\u0E21\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 25% \u0E2A\u0E38\u0E48\u0E21\u0E25\u0E14\u0E40\u0E01\u0E08\u0E17\u0E48\u0E32\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E28\u0E31\u0E15\u0E23\u0E39 1 \u0E15\u0E31\u0E27\u0E25\u0E07 -5 \u0E41\u0E15\u0E49\u0E21"
      },
      defaultSkills: [
        "psychic_s",
        "psychic_m1",
        "trick_m1",
        "secret_s"
      ],
      preferredRow: "back",
      backlineChance: 0.7,
      size: "S",
      tribe: "reptile"
    },
    {
      id: "hamster",
      name: "\u0E41\u0E2E\u0E21\u0E2A\u0E40\u0E15\u0E2D\u0E23\u0E4C",
      rarity: "B",
      element: "psychic",
      archetype: "BAL",
      role: "Supporter",
      str: 40,
      agi: 52,
      sta: 58,
      signatureName: "\u0E04\u0E25\u0E37\u0E48\u0E19\u0E08\u0E34\u0E15\u0E40\u0E01\u0E37\u0E49\u0E2D\u0E2B\u0E19\u0E38\u0E19\u0E14\u0E27\u0E07\u0E43\u0E08",
      signatureEffect: {
        type: "team_heal_sp",
        target: "all_allies",
        heal: 0.15,
        sp: 15,
        duration: 2
      },
      ability: {
        id: "psychic_bond",
        name: "\u0E2A\u0E32\u0E22\u0E43\u0E22\u0E08\u0E34\u0E15\u0E1B\u0E23\u0E30\u0E2A\u0E32\u0E19",
        description: "\u0E17\u0E38\u0E01\u0E04\u0E23\u0E31\u0E49\u0E07\u0E17\u0E35\u0E48\u0E15\u0E19\u0E40\u0E2D\u0E07\u0E43\u0E0A\u0E49\u0E2A\u0E01\u0E34\u0E25 \u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E19\u0E23\u0E48\u0E27\u0E21\u0E17\u0E35\u0E21\u0E17\u0E38\u0E01\u0E04\u0E19\u0E08\u0E30\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A SP \u0E04\u0E37\u0E19 3 \u0E41\u0E15\u0E49\u0E21"
      },
      defaultSkills: [
        "psychic_s",
        "psychic_m2",
        "medical_m1",
        "catalyst_s"
      ],
      preferredRow: "back",
      backlineChance: 0.85,
      customSigMult: 0,
      size: "S",
      tribe: "beast"
    },
    {
      id: "giant_tortoise",
      name: "\u0E40\u0E15\u0E48\u0E32\u0E2D\u0E31\u0E25\u0E14\u0E32\u0E1A\u0E23\u0E32",
      rarity: "A",
      element: "psychic",
      archetype: "DEF",
      role: "Tank",
      str: 39,
      agi: 42,
      sta: 79,
      signatureName: "\u0E1B\u0E23\u0E32\u0E01\u0E32\u0E23\u0E01\u0E23\u0E30\u0E14\u0E2D\u0E07\u0E08\u0E34\u0E15\u0E2A\u0E30\u0E17\u0E49\u0E2D\u0E19",
      signatureEffect: {
        type: "buff_def",
        value: 0.3,
        duration: 2
      },
      ability: {
        id: "psionic_barrier",
        name: "\u0E1A\u0E32\u0E40\u0E23\u0E35\u0E22\u0E04\u0E25\u0E37\u0E48\u0E19\u0E2A\u0E21\u0E2D\u0E07",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E40\u0E23\u0E34\u0E48\u0E21\u0E01\u0E32\u0E23\u0E15\u0E48\u0E2D\u0E2A\u0E39\u0E49 \u0E21\u0E2D\u0E1A\u0E21\u0E48\u0E32\u0E19\u0E1E\u0E25\u0E31\u0E07\u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E19\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E1C\u0E34\u0E14\u0E1B\u0E01\u0E15\u0E34 1 \u0E04\u0E23\u0E31\u0E49\u0E07\u0E43\u0E2B\u0E49\u0E15\u0E19\u0E40\u0E2D\u0E07\u0E41\u0E25\u0E30\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E19\u0E41\u0E19\u0E27\u0E2B\u0E19\u0E49\u0E32"
      },
      defaultSkills: [
        "psychic_m2",
        "psychic_s",
        "medical_m1",
        "medical_l"
      ],
      preferredRow: "front",
      backlineChance: 0,
      size: "L",
      tribe: "reptile"
    },
    {
      id: "serow",
      name: "\u0E40\u0E25\u0E35\u0E22\u0E07\u0E1C\u0E32",
      rarity: "A",
      element: "psychic",
      archetype: "ATK",
      role: "Striker",
      str: 74,
      agi: 48,
      sta: 38,
      signatureName: "\u0E40\u0E02\u0E32\u0E08\u0E34\u0E15\u0E2D\u0E31\u0E14\u0E01\u0E23\u0E30\u0E41\u0E17\u0E01",
      signatureEffect: {
        type: "confusion",
        duration: 2,
        chance: 0.45
      },
      ability: {
        id: "cliff_resolve",
        name: "\u0E08\u0E34\u0E15\u0E15\u0E31\u0E49\u0E07\u0E21\u0E31\u0E48\u0E19\u0E22\u0E2D\u0E14\u0E1C\u0E32",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D HP \u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32 40% \u0E1E\u0E25\u0E31\u0E07\u0E42\u0E08\u0E21\u0E15\u0E35 (ATK) \u0E40\u0E1E\u0E34\u0E48\u0E21\u0E02\u0E36\u0E49\u0E19 +20%"
      },
      defaultSkills: [
        "psychic_m2",
        "psychic_m1",
        "martial_l",
        "martial_m2"
      ],
      preferredRow: "front",
      backlineChance: 0.1,
      size: "M",
      tribe: "beast"
    },
    {
      id: "slow_loris",
      name: "\u0E25\u0E34\u0E07\u0E25\u0E21",
      rarity: "A",
      element: "psychic",
      archetype: "SPD",
      role: "Assassin",
      str: 51,
      agi: 60,
      sta: 49,
      signatureName: "\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E1E\u0E34\u0E29\u0E2A\u0E30\u0E01\u0E14\u0E1B\u0E23\u0E30\u0E2A\u0E32\u0E17",
      signatureEffect: {
        type: "confusion",
        duration: 2,
        chance: 0.35
      },
      ability: {
        id: "mesmerizing_gaze",
        name: "\u0E20\u0E32\u0E1E\u0E25\u0E27\u0E07\u0E15\u0E32\u0E15\u0E32\u0E2B\u0E27\u0E32\u0E19",
        description: "\u0E01\u0E32\u0E23\u0E42\u0E08\u0E21\u0E15\u0E35\u0E18\u0E23\u0E23\u0E21\u0E14\u0E32\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 25% \u0E17\u0E33\u0E43\u0E2B\u0E49\u0E40\u0E1B\u0E49\u0E32\u0E2B\u0E21\u0E32\u0E22\u0E15\u0E34\u0E14\u0E15\u0E32\u0E1A\u0E2D\u0E14 (Blind) 1 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19"
      },
      defaultSkills: [
        "psychic_m1",
        "psychic_s",
        "trick_m1",
        "secret_l"
      ],
      preferredRow: "mid",
      backlineChance: 0.6,
      size: "S",
      tribe: "beast"
    },
    {
      id: "crane",
      name: "\u0E19\u0E01\u0E01\u0E23\u0E30\u0E40\u0E23\u0E35\u0E22\u0E19",
      rarity: "A",
      element: "psychic",
      archetype: "BAL",
      role: "Supporter",
      str: 42,
      agi: 56,
      sta: 62,
      signatureName: "\u0E23\u0E30\u0E1A\u0E33\u0E08\u0E34\u0E15\u0E0A\u0E33\u0E23\u0E30\u0E21\u0E25\u0E17\u0E34\u0E19",
      signatureEffect: {
        type: "team_heal_cleanse",
        target: "all_allies",
        teamHeal: 0.2,
        cleanse: 1,
        duration: 2
      },
      ability: {
        id: "zen_mind",
        name: "\u0E08\u0E34\u0E15\u0E2A\u0E07\u0E1A\u0E19\u0E34\u0E48\u0E07",
        description: "\u0E25\u0E14\u0E42\u0E2D\u0E01\u0E32\u0E2A\u0E15\u0E34\u0E14\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E1C\u0E34\u0E14\u0E1B\u0E01\u0E15\u0E34\u0E25\u0E07 25% \xB7 \u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 40% \u0E21\u0E2D\u0E1A\u0E40\u0E01\u0E23\u0E32\u0E30\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19 (Energy Coat: \u0E0B\u0E31\u0E1A\u0E14\u0E32\u0E40\u0E21\u0E08 40% \u0E40\u0E02\u0E49\u0E32 SP \u0E19\u0E32\u0E19 2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E43\u0E2B\u0E49\u0E2A\u0E21\u0E32\u0E0A\u0E34\u0E01\u0E17\u0E35\u0E21\u0E17\u0E35\u0E48\u0E21\u0E35 HP \u0E15\u0E48\u0E33\u0E17\u0E35\u0E48\u0E2A\u0E38\u0E14"
      },
      defaultSkills: [
        "psychic_m1",
        "psychic_m2",
        "medical_l",
        "catalyst_m1"
      ],
      preferredRow: "back",
      backlineChance: 0.8,
      customSigMult: 0,
      size: "M",
      tribe: "avian"
    },
    {
      id: "manatee",
      name: "\u0E1E\u0E30\u0E22\u0E39\u0E19\u0E41\u0E21\u0E19\u0E32\u0E17\u0E35",
      rarity: "S",
      element: "psychic",
      archetype: "DEF",
      role: "Tank",
      str: 41,
      agi: 44,
      sta: 86,
      signatureName: "\u0E21\u0E2B\u0E32\u0E04\u0E25\u0E37\u0E48\u0E19\u0E08\u0E34\u0E15\u0E18\u0E32\u0E23\u0E32\u0E04\u0E38\u0E49\u0E21\u0E20\u0E31\u0E22",
      signatureEffect: {
        type: "team_buff_def",
        target: "all_allies",
        def: 0.15,
        duration: 2
      },
      ability: {
        id: "ancient_bulwark",
        name: "\u0E01\u0E32\u0E22\u0E32\u0E08\u0E34\u0E15\u0E19\u0E34\u0E23\u0E31\u0E19\u0E14\u0E23\u0E4C",
        description: "\u0E25\u0E14\u0E04\u0E27\u0E32\u0E21\u0E40\u0E2A\u0E35\u0E22\u0E2B\u0E32\u0E22\u0E17\u0E35\u0E48\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E25\u0E07 12% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D HP \u0E25\u0E14\u0E25\u0E07\u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32 65% \u0E08\u0E30\u0E1B\u0E25\u0E14\u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E1E\u0E25\u0E31\u0E07\u0E08\u0E34\u0E15\u0E01\u0E32\u0E07\u0E40\u0E01\u0E23\u0E32\u0E30\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19 (Energy Coat: \u0E0B\u0E31\u0E1A\u0E14\u0E32\u0E40\u0E21\u0E08 40% \u0E40\u0E02\u0E49\u0E32 SP \u0E19\u0E32\u0E19 3 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
      },
      defaultSkills: [
        "psychic_l",
        "psychic_m2",
        "medical_l",
        "martial_l"
      ],
      preferredRow: "front",
      backlineChance: 0,
      customSigMult: 1.6,
      size: "L",
      tribe: "aquatic"
    },
    {
      id: "harpy_eagle",
      name: "\u0E2D\u0E34\u0E19\u0E17\u0E23\u0E35\u0E2E\u0E32\u0E23\u0E4C\u0E1B\u0E35",
      rarity: "S",
      element: "psychic",
      archetype: "ATK",
      role: "Striker",
      str: 79,
      agi: 52,
      sta: 40,
      signatureName: "\u0E01\u0E23\u0E07\u0E40\u0E25\u0E47\u0E1A\u0E08\u0E34\u0E15\u0E23\u0E30\u0E40\u0E1A\u0E34\u0E14\u0E1B\u0E23\u0E30\u0E2A\u0E32\u0E17",
      signatureEffect: {
        type: "confusion",
        duration: 2,
        chance: 0.5
      },
      ability: {
        id: "apex_telekinesis",
        name: "\u0E2A\u0E31\u0E21\u0E1C\u0E31\u0E2A\u0E40\u0E1E\u0E0A\u0E0C\u0E06\u0E32\u0E15",
        description: "\u0E14\u0E32\u0E40\u0E21\u0E08\u0E2A\u0E01\u0E34\u0E25\u0E18\u0E32\u0E15\u0E38\u0E1E\u0E25\u0E31\u0E07\u0E08\u0E34\u0E15\u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +15%"
      },
      defaultSkills: [
        "psychic_l",
        "psychic_m1",
        "martial_l",
        "trick_m1"
      ],
      preferredRow: "front",
      backlineChance: 0.1,
      customSigMult: 2.2,
      size: "M",
      tribe: "avian"
    },
    {
      id: "anaconda",
      name: "\u0E07\u0E39\u0E2D\u0E19\u0E32\u0E04\u0E2D\u0E19\u0E14\u0E32",
      rarity: "S",
      element: "psychic",
      archetype: "SPD",
      role: "Assassin",
      str: 54,
      agi: 65,
      sta: 52,
      signatureName: "\u0E23\u0E31\u0E14\u0E23\u0E36\u0E07\u0E04\u0E25\u0E37\u0E48\u0E19\u0E08\u0E34\u0E15\u0E01\u0E25\u0E37\u0E19\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13",
      signatureEffect: {
        type: "debuff_atk",
        value: 0.2,
        duration: 2
      },
      ability: {
        id: "mind_stalker",
        name: "\u0E2A\u0E32\u0E22\u0E15\u0E32\u0E19\u0E31\u0E01\u0E25\u0E48\u0E32\u0E44\u0E23\u0E49\u0E40\u0E07\u0E32",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21 CRI% +15% \u0E41\u0E25\u0E30\u0E2B\u0E32\u0E01\u0E40\u0E1B\u0E49\u0E32\u0E2B\u0E21\u0E32\u0E22 HP \u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32 35% \u0E08\u0E30\u0E17\u0E33\u0E14\u0E32\u0E40\u0E21\u0E08\u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +25%"
      },
      defaultSkills: [
        "psychic_l",
        "psychic_m2",
        "secret_l",
        "martial_l"
      ],
      preferredRow: "mid",
      backlineChance: 0.4,
      customSigMult: 2,
      size: "L",
      tribe: "reptile"
    },
    {
      id: "blue_whale",
      name: "\u0E27\u0E32\u0E2C\u0E2A\u0E35\u0E19\u0E49\u0E33\u0E40\u0E07\u0E34\u0E19",
      rarity: "S",
      element: "psychic",
      archetype: "BAL",
      role: "Supporter",
      str: 44,
      agi: 50,
      sta: 77,
      signatureName: "\u0E04\u0E25\u0E37\u0E48\u0E19\u0E42\u0E0B\u0E19\u0E32\u0E23\u0E4C\u0E08\u0E34\u0E15\u0E21\u0E2B\u0E32\u0E2A\u0E21\u0E38\u0E17\u0E23",
      signatureEffect: {
        type: "team_heal_sp",
        target: "all_allies",
        heal: 0.25,
        sp: 20,
        duration: 2
      },
      ability: {
        id: "resonance_echo",
        name: "\u0E04\u0E25\u0E37\u0E48\u0E19\u0E1B\u0E23\u0E30\u0E2A\u0E32\u0E19\u0E08\u0E34\u0E15\u0E01\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E07\u0E27\u0E32\u0E19",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E40\u0E23\u0E34\u0E48\u0E21\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E21\u0E2D\u0E1A\u0E40\u0E01\u0E23\u0E32\u0E30 10% Max HP \u0E43\u0E2B\u0E49\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E19\u0E23\u0E48\u0E27\u0E21\u0E17\u0E35\u0E21\u0E17\u0E35\u0E48\u0E21\u0E35 HP \u0E15\u0E48\u0E33\u0E17\u0E35\u0E48\u0E2A\u0E38\u0E14"
      },
      defaultSkills: [
        "psychic_aoe",
        "psychic_l",
        "medical_l",
        "catalyst_l"
      ],
      preferredRow: "back",
      backlineChance: 0.9,
      customSigMult: 0,
      size: "L",
      tribe: "aquatic"
    },
    {
      id: "qilin",
      name: "\u0E01\u0E34\u0E40\u0E25\u0E19",
      rarity: "SS",
      element: "psychic",
      archetype: "QILIN",
      role: "Controller",
      str: 68,
      agi: 60,
      sta: 54,
      signatureName: "\u0E21\u0E2B\u0E32\u0E0D\u0E32\u0E13\u0E17\u0E34\u0E1E\u0E22\u0E4C\u0E01\u0E34\u0E40\u0E25\u0E19\u0E1E\u0E34\u0E1E\u0E32\u0E01\u0E29\u0E32",
      signatureEffect: {
        type: "team_confusion_cleanse",
        target: "all_enemies",
        confusion: 1,
        duration: 2
      },
      ability: {
        id: "omniscient_gaze",
        name: "\u0E40\u0E19\u0E15\u0E23\u0E17\u0E34\u0E1E\u0E22\u0E4C\u0E2B\u0E22\u0E31\u0E48\u0E07\u0E23\u0E39\u0E49\u0E2A\u0E27\u0E23\u0E23\u0E04\u0E4C",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E15\u0E49\u0E32\u0E19\u0E17\u0E32\u0E19\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E1C\u0E34\u0E14\u0E1B\u0E01\u0E15\u0E34 100% \u0E41\u0E25\u0E30\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E40\u0E23\u0E34\u0E48\u0E21\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E2A\u0E31\u0E1A\u0E2A\u0E19\u0E28\u0E31\u0E15\u0E23\u0E39 1 \u0E15\u0E31\u0E27 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
      },
      defaultSkills: [
        "psychic_aoe",
        "psychic_l",
        "psychic_m2",
        "trick_m1"
      ],
      preferredRow: "mid",
      backlineChance: 0.5,
      customSigMult: 2.2,
      size: "L",
      tribe: "spirit"
    },
    {
      id: "giant_dragonfly",
      name: "\u0E41\u0E21\u0E25\u0E07\u0E1B\u0E2D\u0E22\u0E31\u0E01\u0E29\u0E4C",
      rarity: "A",
      element: "wind",
      archetype: "BAL",
      role: "Controller",
      str: 54,
      agi: 56,
      sta: 50,
      signatureName: "\u0E27\u0E32\u0E15\u0E20\u0E31\u0E22\u0E1B\u0E35\u0E01\u0E01\u0E23\u0E30\u0E1E\u0E37\u0E2D\u0E2A\u0E30\u0E17\u0E49\u0E32\u0E19",
      signatureEffect: {
        type: "stun",
        duration: 1,
        chance: 0.65
      },
      ability: {
        id: "aerobatic_hover",
        name: "\u0E01\u0E32\u0E23\u0E1A\u0E34\u0E19\u0E1C\u0E32\u0E14\u0E41\u0E1C\u0E25\u0E07 360 \u0E2D\u0E07\u0E28\u0E32",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21 FLEE +15 \u0E41\u0E25\u0E30\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E2B\u0E25\u0E1A\u0E2B\u0E25\u0E35\u0E01\u0E01\u0E32\u0E23\u0E42\u0E08\u0E21\u0E15\u0E35\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 70% \u0E2A\u0E30\u0E1A\u0E31\u0E14\u0E01\u0E23\u0E30\u0E41\u0E2A\u0E25\u0E21\u0E15\u0E31\u0E14\u0E40\u0E01\u0E08\u0E17\u0E48\u0E32\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E28\u0E31\u0E15\u0E23\u0E39 -10 \u0E41\u0E15\u0E49\u0E21 \u0E41\u0E25\u0E30\u0E25\u0E14 HIT \u0E28\u0E31\u0E15\u0E23\u0E39 -15 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
      },
      defaultSkills: [
        "wind_m1",
        "wind_m2",
        "trick_m1",
        "secret_m2"
      ],
      preferredRow: "mid",
      backlineChance: 0.7,
      size: "S",
      tribe: "insect"
    },
    {
      id: "white_lion",
      name: "\u0E2A\u0E34\u0E07\u0E42\u0E15\u0E02\u0E32\u0E27",
      rarity: "S",
      element: "light",
      archetype: "BAL",
      role: "Controller",
      str: 62,
      agi: 55,
      sta: 54,
      signatureName: "\u0E04\u0E33\u0E23\u0E32\u0E21\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E30\u0E1E\u0E34\u0E1E\u0E32\u0E01\u0E29\u0E32",
      signatureEffect: {
        type: "team_debuff_atk_blind",
        target: "all_enemies",
        atk: 0.2,
        blind: 2,
        duration: 2
      },
      ability: {
        id: "solar_majesty_aura",
        name: "\u0E23\u0E31\u0E28\u0E21\u0E35\u0E23\u0E32\u0E0A\u0E31\u0E19\u0E22\u0E4C\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E30",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E40\u0E23\u0E34\u0E48\u0E21\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E23\u0E31\u0E07\u0E2A\u0E35\u0E41\u0E2A\u0E07\u0E2A\u0E30\u0E01\u0E14\u0E02\u0E27\u0E31\u0E0D \u0E25\u0E14\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E28\u0E31\u0E15\u0E23\u0E39 -8 \u0E41\u0E15\u0E49\u0E21 \u0E41\u0E25\u0E30\u0E17\u0E33\u0E43\u0E2B\u0E49\u0E28\u0E31\u0E15\u0E23\u0E39\u0E15\u0E34\u0E14\u0E15\u0E32\u0E1A\u0E2D\u0E14 (Blind) 1 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19"
      },
      defaultSkills: [
        "light_l",
        "light_m1",
        "catalyst_m1",
        "trick_m1"
      ],
      preferredRow: "mid",
      backlineChance: 0.3,
      customSigMult: 1.8,
      size: "L",
      tribe: "predator"
    },
    {
      id: "xuanwu",
      name: "\u0E40\u0E2A\u0E27\u0E35\u0E22\u0E19\u0E2D\u0E39\u0E48",
      rarity: "SS",
      element: "earth",
      archetype: "XUANWU",
      role: "Tank",
      str: 45,
      agi: 35,
      sta: 102,
      customMultipliers: {
        hp: 1.25,
        def: 0.55
      },
      signatureName: "\u0E01\u0E33\u0E41\u0E1E\u0E07\u0E1B\u0E10\u0E1E\u0E35\u0E14\u0E36\u0E01\u0E14\u0E33\u0E1A\u0E23\u0E23\u0E1E\u0E4C",
      signatureEffect: {
        type: "xuanwu_wall",
        target: "all_enemies",
        shield: 0.25,
        criRed: 0.2,
        duration: 2
      },
      ability: {
        id: "xuanwu_bastion",
        name: "\u0E01\u0E23\u0E30\u0E14\u0E2D\u0E07\u0E40\u0E15\u0E48\u0E32\u0E1C\u0E2A\u0E32\u0E19\u0E2D\u0E2A\u0E23\u0E1E\u0E34\u0E29",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E42\u0E2D\u0E01\u0E32\u0E2A\u0E1A\u0E25\u0E47\u0E2D\u0E01 +18% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E1A\u0E25\u0E47\u0E2D\u0E01\u0E01\u0E32\u0E23\u0E42\u0E08\u0E21\u0E15\u0E35\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E2A\u0E27\u0E19\u0E01\u0E25\u0E31\u0E1A\u0E17\u0E33\u0E43\u0E2B\u0E49\u0E1C\u0E39\u0E49\u0E42\u0E08\u0E21\u0E15\u0E35\u0E15\u0E34\u0E14\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E01\u0E25\u0E32\u0E22\u0E40\u0E1B\u0E47\u0E19\u0E2B\u0E34\u0E19 (Petrify) 1 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19"
      },
      defaultSkills: [
        "earth_l",
        "earth_m1",
        "martial_l",
        "catalyst_l"
      ],
      preferredRow: "front",
      backlineChance: 0,
      customSigMult: 2.2,
      size: "L",
      tribe: "reptile"
    },
    {
      id: "ziz",
      name: "\u0E0B\u0E34\u0E0B",
      rarity: "SS",
      element: "wind",
      archetype: "ZIZ",
      role: "Tank",
      str: 42,
      agi: 44,
      sta: 96,
      customMultipliers: {
        hp: 1.18,
        def: 0.45
      },
      signatureName: "\u0E01\u0E32\u0E07\u0E1B\u0E35\u0E01\u0E2A\u0E01\u0E31\u0E14\u0E21\u0E2B\u0E32\u0E27\u0E32\u0E22\u0E38",
      signatureEffect: {
        type: "ziz_wind_barrier",
        target: "enemy",
        teamShield: 0.2,
        duration: 2
      },
      ability: {
        id: "ziz_aegis_wings",
        name: "\u0E1B\u0E35\u0E01\u0E04\u0E49\u0E33\u0E1F\u0E49\u0E32\u0E1B\u0E31\u0E14\u0E1B\u0E49\u0E2D\u0E07",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E2B\u0E25\u0E1A\u0E2B\u0E25\u0E35\u0E01 FLEE +15% \u0E41\u0E25\u0E30\u0E1A\u0E25\u0E47\u0E2D\u0E01 +15% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 45% \u0E1B\u0E31\u0E14\u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23\u0E42\u0E08\u0E21\u0E15\u0E35\u0E43\u0E2B\u0E49\u0E01\u0E25\u0E32\u0E22\u0E40\u0E1B\u0E47\u0E19 MISS \u0E41\u0E25\u0E30\u0E25\u0E14 HIT \u0E02\u0E2D\u0E07\u0E28\u0E31\u0E15\u0E23\u0E39\u0E25\u0E07 15 \u0E2B\u0E19\u0E48\u0E27\u0E22 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
      },
      defaultSkills: [
        "wind_l",
        "wind_m1",
        "martial_l",
        "catalyst_m1"
      ],
      preferredRow: "front",
      backlineChance: 0,
      customSigMult: 2.3,
      size: "L",
      tribe: "avian"
    },
    {
      id: "khalkotauroi",
      name: "\u0E04\u0E31\u0E25\u0E42\u0E04\u0E40\u0E17\u0E32\u0E23\u0E2D\u0E22",
      rarity: "SS",
      element: "fire",
      archetype: "KHALKOTAUROI",
      role: "Tank",
      str: 50,
      agi: 34,
      sta: 98,
      customMultipliers: {
        hp: 1.2,
        def: 0.45,
        atk: 1.05
      },
      signatureName: "\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E2D\u0E2A\u0E39\u0E23\u0E42\u0E25\u0E2B\u0E30\u0E2B\u0E25\u0E2D\u0E21\u0E40\u0E2B\u0E25\u0E27",
      signatureEffect: {
        type: "molten_bronze_blast",
        target: "all_enemies",
        shield: 0.2,
        duration: 2
      },
      ability: {
        id: "bronze_furnace_hide",
        name: "\u0E1C\u0E34\u0E27\u0E01\u0E32\u0E22\u0E17\u0E2D\u0E07\u0E41\u0E14\u0E07\u0E14\u0E39\u0E14\u0E0B\u0E31\u0E1A\u0E04\u0E27\u0E32\u0E21\u0E23\u0E49\u0E2D\u0E19",
        description: "\u0E25\u0E14\u0E04\u0E27\u0E32\u0E21\u0E40\u0E2A\u0E35\u0E22\u0E2B\u0E32\u0E22\u0E18\u0E32\u0E15\u0E38\u0E44\u0E1F\u0E25\u0E07 50% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E2A\u0E30\u0E17\u0E49\u0E2D\u0E19\u0E14\u0E32\u0E40\u0E21\u0E08\u0E44\u0E1F 25% \u0E02\u0E2D\u0E07 ATK \u0E04\u0E37\u0E19\u0E41\u0E01\u0E48\u0E1C\u0E39\u0E49\u0E42\u0E08\u0E21\u0E15\u0E35 (Fire Thorns)"
      },
      defaultSkills: [
        "fire_l",
        "fire_m1",
        "martial_l",
        "catalyst_l"
      ],
      preferredRow: "front",
      backlineChance: 0,
      customSigMult: 2.5,
      size: "L",
      tribe: "beast"
    },
    {
      id: "erawan",
      name: "\u0E1E\u0E0D\u0E32\u0E0A\u0E49\u0E32\u0E07\u0E40\u0E2D\u0E23\u0E32\u0E27\u0E31\u0E13",
      rarity: "SS",
      element: "lightning",
      archetype: "ERAWAN",
      role: "Tank",
      str: 44,
      agi: 36,
      sta: 102,
      customMultipliers: {
        hp: 1.25,
        def: 0.5
      },
      signatureName: "\u0E2D\u0E31\u0E2A\u0E19\u0E35\u0E1A\u0E32\u0E15\u0E04\u0E0A\u0E2A\u0E32\u0E23\u0E2A\u0E30\u0E17\u0E49\u0E32\u0E19\u0E1B\u0E10\u0E1E\u0E35",
      signatureEffect: {
        type: "erawan_thunder_stomp",
        target: "all_enemies",
        stunChance: 0.6,
        shield: 0.2,
        duration: 1
      },
      ability: {
        id: "lightning_conductor_trunk",
        name: "\u0E40\u0E2A\u0E32\u0E25\u0E48\u0E2D\u0E1F\u0E49\u0E32\u0E04\u0E0A\u0E2A\u0E32\u0E23\u0E40\u0E1C\u0E37\u0E2D\u0E01",
        description: "\u0E15\u0E49\u0E32\u0E19\u0E17\u0E32\u0E19\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E2A\u0E15\u0E31\u0E49\u0E19 100% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E04\u0E27\u0E32\u0E21\u0E40\u0E2A\u0E35\u0E22\u0E2B\u0E32\u0E22 \u0E08\u0E30\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 SP +10 \u0E41\u0E25\u0E30\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E14\u0E32\u0E40\u0E21\u0E08 30% \u0E43\u0E2B\u0E49\u0E01\u0E25\u0E32\u0E22\u0E40\u0E1B\u0E47\u0E19\u0E40\u0E01\u0E23\u0E32\u0E30\u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E19"
      },
      defaultSkills: [
        "lightning_l",
        "lightning_m1",
        "catalyst_l",
        "medical_l"
      ],
      preferredRow: "front",
      backlineChance: 0,
      customSigMult: 2.2,
      size: "L",
      tribe: "beast"
    },
    {
      id: "yeti",
      name: "\u0E40\u0E22\u0E15\u0E34",
      rarity: "SS",
      element: "ice",
      archetype: "YETI",
      role: "Tank",
      str: 47,
      agi: 33,
      sta: 102,
      customMultipliers: {
        hp: 1.22,
        def: 0.52
      },
      signatureName: "\u0E01\u0E33\u0E41\u0E1E\u0E07\u0E18\u0E32\u0E23\u0E19\u0E49\u0E33\u0E41\u0E02\u0E47\u0E07\u0E40\u0E22\u0E15\u0E34\u0E1E\u0E34\u0E17\u0E31\u0E01\u0E29\u0E4C",
      signatureEffect: {
        type: "yeti_glacial_wall",
        target: "enemy",
        shield: 0.25,
        debuffAtk: 0.15,
        duration: 2
      },
      ability: {
        id: "abominable_resilience",
        name: "\u0E01\u0E32\u0E22\u0E32\u0E2D\u0E2A\u0E39\u0E23\u0E2B\u0E34\u0E21\u0E30\u0E14\u0E36\u0E01\u0E14\u0E33\u0E1A\u0E23\u0E23\u0E1E\u0E4C",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E01\u0E32\u0E23\u0E1A\u0E25\u0E47\u0E2D\u0E01 +20% \u0E41\u0E25\u0E30\u0E25\u0E14\u0E14\u0E32\u0E40\u0E21\u0E08\u0E08\u0E32\u0E01\u0E01\u0E32\u0E23\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35\u0E15\u0E34\u0E14\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25\u0E25\u0E07\u0E40\u0E2B\u0E25\u0E37\u0E2D 65% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E1A\u0E25\u0E47\u0E2D\u0E01\u0E01\u0E32\u0E23\u0E42\u0E08\u0E21\u0E15\u0E35\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E41\u0E0A\u0E48\u0E41\u0E02\u0E47\u0E07 (Freeze) \u0E28\u0E31\u0E15\u0E23\u0E39\u0E1C\u0E39\u0E49\u0E42\u0E08\u0E21\u0E15\u0E35 1 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19"
      },
      defaultSkills: [
        "ice_l",
        "ice_m2",
        "martial_l",
        "medical_l"
      ],
      preferredRow: "front",
      backlineChance: 0,
      customSigMult: 2.2,
      size: "L",
      tribe: "spirit"
    },
    {
      id: "tarasque",
      name: "\u0E17\u0E32\u0E41\u0E23\u0E47\u0E2A\u0E01\u0E4C",
      rarity: "SS",
      element: "plant",
      archetype: "TARASQUE",
      role: "Tank",
      str: 46,
      agi: 34,
      sta: 102,
      customMultipliers: {
        hp: 1.24,
        def: 0.5
      },
      signatureName: "\u0E1E\u0E24\u0E01\u0E29\u0E32\u0E01\u0E23\u0E30\u0E14\u0E2D\u0E07\u0E2B\u0E19\u0E32\u0E21\u0E2A\u0E22\u0E1A\u0E1B\u0E10\u0E1E\u0E35",
      signatureEffect: {
        type: "tarasque_ironwood_surge",
        target: "enemy",
        healPct: 0.15,
        thornReflect: 0.3,
        duration: 2
      },
      ability: {
        id: "ironwood_regrowth",
        name: "\u0E23\u0E32\u0E01\u0E44\u0E21\u0E49\u0E1E\u0E24\u0E01\u0E29\u0E32\u0E1F\u0E37\u0E49\u0E19\u0E0A\u0E35\u0E1E",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP 4% \u0E02\u0E2D\u0E07 Max HP \u0E40\u0E2A\u0E21\u0E2D \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 40% \u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E40\u0E16\u0E32\u0E27\u0E31\u0E25\u0E22\u0E4C\u0E14\u0E39\u0E14\u0E40\u0E25\u0E37\u0E2D\u0E14\u0E28\u0E31\u0E15\u0E23\u0E39 3% Max HP \u0E01\u0E25\u0E31\u0E1A\u0E21\u0E32\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E43\u0E2B\u0E49\u0E15\u0E19\u0E40\u0E2D\u0E07"
      },
      defaultSkills: [
        "plant_l",
        "plant_m1",
        "medical_l",
        "catalyst_l"
      ],
      preferredRow: "front",
      backlineChance: 0,
      customSigMult: 2.2,
      size: "L",
      tribe: "spirit"
    },
    {
      id: "karkinos",
      name: "\u0E04\u0E32\u0E23\u0E4C\u0E04\u0E34\u0E42\u0E19\u0E2A",
      rarity: "SS",
      element: "poison",
      archetype: "KARKINOS",
      role: "Tank",
      str: 46,
      agi: 36,
      sta: 100,
      customMultipliers: {
        hp: 1.2,
        def: 0.55
      },
      signatureName: "\u0E01\u0E49\u0E32\u0E21\u0E22\u0E31\u0E01\u0E29\u0E4C\u0E15\u0E31\u0E14\u0E1E\u0E34\u0E20\u0E1E\u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E44\u0E2D\u0E1E\u0E34\u0E29",
      signatureEffect: {
        type: "karkinos_pincer_carapace",
        target: "all_enemies",
        shield: 0.22,
        duration: 2
      },
      ability: {
        id: "toxic_carapace_spikes",
        name: "\u0E01\u0E23\u0E30\u0E14\u0E2D\u0E07\u0E44\u0E04\u0E15\u0E34\u0E19\u0E1E\u0E34\u0E29\u0E21\u0E2B\u0E32\u0E01\u0E32\u0E2C",
        description: "\u0E17\u0E19\u0E17\u0E32\u0E19\u0E15\u0E48\u0E2D\u0E01\u0E32\u0E23\u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30 (Armor Break) 40% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E1A\u0E25\u0E47\u0E2D\u0E01\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 \u0E08\u0E30\u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E25\u0E30\u0E2D\u0E2D\u0E07\u0E1E\u0E34\u0E29\u0E2A\u0E27\u0E19\u0E01\u0E25\u0E31\u0E1A \u0E17\u0E33\u0E43\u0E2B\u0E49\u0E28\u0E31\u0E15\u0E23\u0E39\u0E15\u0E34\u0E14\u0E1E\u0E34\u0E29 1 \u0E0A\u0E31\u0E49\u0E19\u0E17\u0E31\u0E19\u0E17\u0E35 (3 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
      },
      defaultSkills: [
        "poison_l",
        "poison_m1",
        "martial_l",
        "catalyst_m1"
      ],
      preferredRow: "front",
      backlineChance: 0,
      customSigMult: 2.3,
      size: "L",
      tribe: "aquatic"
    },
    {
      id: "ammut",
      name: "\u0E2D\u0E31\u0E21\u0E21\u0E34\u0E15",
      rarity: "SS",
      element: "dark",
      archetype: "AMMUT",
      role: "Tank",
      str: 50,
      agi: 34,
      sta: 98,
      customMultipliers: {
        hp: 1.22,
        def: 0.48
      },
      signatureName: "\u0E1E\u0E34\u0E1E\u0E32\u0E01\u0E29\u0E32\u0E01\u0E25\u0E37\u0E19\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13\u0E43\u0E15\u0E49\u0E1E\u0E34\u0E20\u0E1E",
      signatureEffect: {
        type: "ammut_soul_devour",
        target: "enemy",
        lifestealPct: 0.35,
        gaugeDrain: 15,
        duration: 1
      },
      ability: {
        id: "duat_soul_eater",
        name: "\u0E01\u0E32\u0E22\u0E32\u0E2A\u0E32\u0E21\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E19\u0E23\u0E01\u0E2D\u0E40\u0E27\u0E08\u0E35",
        description: "\u0E25\u0E14\u0E04\u0E27\u0E32\u0E21\u0E40\u0E2A\u0E35\u0E22\u0E2B\u0E32\u0E22\u0E08\u0E32\u0E01\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E15\u0E48\u0E2D\u0E40\u0E19\u0E37\u0E48\u0E2D\u0E07 (Burn, Bleed, Poison) \u0E25\u0E07 35% \xB7 \u0E21\u0E35\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E14\u0E39\u0E14\u0E40\u0E25\u0E37\u0E2D\u0E14\u0E1E\u0E37\u0E49\u0E19\u0E10\u0E32\u0E19 (Lifesteal) +12% \u0E40\u0E2A\u0E21\u0E2D"
      },
      defaultSkills: [
        "dark_l",
        "dark_m1",
        "martial_l",
        "catalyst_l"
      ],
      preferredRow: "front",
      backlineChance: 0,
      customSigMult: 2.5,
      size: "L",
      tribe: "spirit"
    },
    {
      id: "nemean_lion",
      name: "\u0E2A\u0E34\u0E07\u0E42\u0E15\u0E40\u0E19\u0E40\u0E21\u0E35\u0E22",
      rarity: "SS",
      element: "light",
      archetype: "NEMEAN_LION",
      role: "Tank",
      str: 52,
      agi: 38,
      sta: 92,
      customMultipliers: {
        hp: 1.18,
        def: 0.58
      },
      signatureName: "\u0E04\u0E33\u0E23\u0E32\u0E21\u0E01\u0E49\u0E2D\u0E07\u0E41\u0E2A\u0E07\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E30\u0E28\u0E31\u0E01\u0E14\u0E34\u0E4C\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C",
      signatureEffect: {
        type: "nemean_solar_roar",
        target: "enemy",
        reflectPhys: 0.2,
        duration: 2
      },
      ability: {
        id: "invulnerable_golden_pelt",
        name: "\u0E02\u0E19\u0E17\u0E2D\u0E07\u0E04\u0E33\u0E44\u0E23\u0E49\u0E28\u0E31\u0E2A\u0E15\u0E23\u0E32\u0E01\u0E23\u0E32\u0E22\u0E01\u0E25\u0E49\u0E33",
        description: "\u0E02\u0E19\u0E17\u0E2D\u0E07\u0E04\u0E33\u0E25\u0E14\u0E04\u0E27\u0E32\u0E21\u0E40\u0E2A\u0E35\u0E22\u0E2B\u0E32\u0E22\u0E08\u0E32\u0E01\u0E01\u0E32\u0E23\u0E42\u0E08\u0E21\u0E15\u0E35\u0E01\u0E32\u0E22\u0E20\u0E32\u0E1E\u0E25\u0E07 15% \u0E40\u0E2A\u0E21\u0E2D \xB7 \u0E40\u0E1E\u0E34\u0E48\u0E21\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E01\u0E32\u0E23\u0E1A\u0E25\u0E47\u0E2D\u0E01 +15%"
      },
      defaultSkills: [
        "light_l",
        "light_m1",
        "martial_l",
        "catalyst_l"
      ],
      preferredRow: "front",
      backlineChance: 0,
      customSigMult: 2.4,
      size: "L",
      tribe: "predator"
    },
    {
      id: "baku",
      name: "\u0E1A\u0E32\u0E04\u0E38",
      rarity: "SS",
      element: "psychic",
      archetype: "BAKU",
      role: "Tank",
      str: 42,
      agi: 40,
      sta: 100,
      customMultipliers: {
        hp: 1.2,
        def: 0.48
      },
      signatureName: "\u0E21\u0E34\u0E15\u0E34\u0E21\u0E32\u0E22\u0E32\u0E01\u0E25\u0E37\u0E19\u0E1D\u0E31\u0E19\u0E23\u0E49\u0E32\u0E22\u0E04\u0E37\u0E19\u0E0A\u0E35\u0E1E",
      signatureEffect: {
        type: "baku_dream_reflection",
        target: "enemy",
        barrierPct: 0.2,
        spRestored: 20,
        duration: 2
      },
      ability: {
        id: "nightmare_eater_barrier",
        name: "\u0E2D\u0E2A\u0E39\u0E23\u0E01\u0E25\u0E37\u0E19\u0E1D\u0E31\u0E19\u0E23\u0E49\u0E32\u0E22\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E1E\u0E25\u0E31\u0E07",
        description: "\u0E15\u0E49\u0E32\u0E19\u0E17\u0E32\u0E19\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E2A\u0E31\u0E1A\u0E2A\u0E19 (Confusion) \u0E41\u0E25\u0E30\u0E2B\u0E25\u0E31\u0E1A (Sleep) 100% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35\u0E14\u0E49\u0E27\u0E22\u0E2A\u0E01\u0E34\u0E25 \u0E08\u0E30\u0E14\u0E39\u0E14\u0E0B\u0E31\u0E1A SP \u0E02\u0E2D\u0E07\u0E28\u0E31\u0E15\u0E23\u0E39 -6 SP \u0E01\u0E25\u0E31\u0E1A\u0E21\u0E32\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39\u0E43\u0E2B\u0E49\u0E15\u0E19\u0E40\u0E2D\u0E07"
      },
      defaultSkills: [
        "psychic_l",
        "psychic_m1",
        "catalyst_l",
        "medical_l"
      ],
      preferredRow: "front",
      backlineChance: 0,
      customSigMult: 2.2,
      size: "L",
      tribe: "spirit"
    },
    {
      id: "tsuchigumo",
      name: "\u0E0B\u0E36\u0E08\u0E34\u0E01\u0E38\u0E42\u0E21\u0E30",
      rarity: "SS",
      element: "earth",
      archetype: "TSUCHIGUMO",
      role: "Assassin",
      str: 69,
      agi: 69,
      sta: 44,
      customMultipliers: {
        atk: 1.08,
        hp: 1.02
      },
      signatureName: "\u0E04\u0E48\u0E32\u0E22\u0E01\u0E25\u0E43\u0E22\u0E28\u0E34\u0E25\u0E32\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E2D\u0E2A\u0E39\u0E23\u0E2A\u0E39\u0E1A\u0E18\u0E23\u0E13\u0E35",
      signatureEffect: {
        type: "tsuchigumo_stone_web",
        target: "enemy",
        rootDuration: 2,
        defRedPct: 0.3,
        lifestealPct: 0.2,
        chance: 0.85
      },
      ability: {
        id: "seismic_trapdoor_ambush",
        name: "\u0E2B\u0E25\u0E38\u0E21\u0E1E\u0E23\u0E32\u0E07\u0E1E\u0E2A\u0E38\u0E18\u0E32\u0E2A\u0E31\u0E48\u0E19\u0E2A\u0E30\u0E40\u0E17\u0E37\u0E2D\u0E19",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E2B\u0E25\u0E1A\u0E2B\u0E25\u0E35\u0E01 (Flee) +14% \u0E41\u0E25\u0E30\u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30 (AB) +18% \u0E16\u0E32\u0E27\u0E23 \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E43\u0E2A\u0E48\u0E28\u0E31\u0E15\u0E23\u0E39\u0E17\u0E35\u0E48\u0E15\u0E34\u0E14\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E15\u0E23\u0E36\u0E07\u0E23\u0E48\u0E32\u0E07 (Root), \u0E2A\u0E42\u0E25\u0E27\u0E4C (Slow) \u0E2B\u0E23\u0E37\u0E2D\u0E01\u0E25\u0E32\u0E22\u0E40\u0E1B\u0E47\u0E19\u0E2B\u0E34\u0E19 (Petrify) \u0E08\u0E30\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E04\u0E27\u0E32\u0E21\u0E40\u0E2A\u0E35\u0E22\u0E2B\u0E32\u0E22\u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +30% \u0E41\u0E25\u0E30\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E02\u0E36\u0E49\u0E19 +20%"
      },
      defaultSkills: [
        "earth_l",
        "earth_m1",
        "martial_l",
        "trick_l"
      ],
      preferredRow: "mid",
      backlineChance: 0.7,
      customSigMult: 4.3,
      size: "M",
      tribe: "insect"
    },
    {
      id: "kraken",
      name: "\u0E04\u0E23\u0E32\u0E40\u0E04\u0E19",
      rarity: "SS",
      element: "water",
      archetype: "KRAKEN",
      role: "Assassin",
      str: 68,
      agi: 68,
      sta: 46,
      customMultipliers: {
        atk: 1.06,
        hp: 1.04
      },
      signatureName: "\u0E2B\u0E21\u0E36\u0E01\u0E17\u0E21\u0E34\u0E2C\u0E2B\u0E19\u0E27\u0E14\u0E2D\u0E2A\u0E39\u0E23\u0E09\u0E38\u0E14\u0E25\u0E07\u0E40\u0E2B\u0E27\u0E25\u0E36\u0E01",
      signatureEffect: {
        type: "kraken_abyssal_grasp",
        target: "enemy",
        duration: 2,
        spDrain: 20,
        chance: 0.85
      },
      ability: {
        id: "abyssal_ink_camouflage",
        name: "\u0E1E\u0E23\u0E32\u0E07\u0E01\u0E32\u0E22\u0E40\u0E07\u0E32\u0E2A\u0E21\u0E38\u0E17\u0E23\u0E25\u0E36\u0E01",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E2B\u0E25\u0E1A\u0E2B\u0E25\u0E35\u0E01 (Flee) +15% \u0E41\u0E25\u0E30\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25 (CRI) +12% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E43\u0E2A\u0E48\u0E28\u0E31\u0E15\u0E23\u0E39\u0E17\u0E35\u0E48\u0E15\u0E34\u0E14\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E15\u0E32\u0E1A\u0E2D\u0E14 (Blind) \u0E2B\u0E23\u0E37\u0E2D\u0E15\u0E23\u0E36\u0E07\u0E23\u0E48\u0E32\u0E07 (Root) \u0E08\u0E30\u0E17\u0E33\u0E14\u0E32\u0E40\u0E21\u0E08\u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +30% \u0E41\u0E25\u0E30\u0E14\u0E39\u0E14\u0E40\u0E25\u0E37\u0E2D\u0E14 18% \u0E02\u0E2D\u0E07\u0E14\u0E32\u0E40\u0E21\u0E08\u0E17\u0E35\u0E48\u0E17\u0E33\u0E44\u0E14\u0E49"
      },
      defaultSkills: [
        "water_l",
        "water_m1",
        "martial_l",
        "trick_l"
      ],
      preferredRow: "mid",
      backlineChance: 0.65,
      customSigMult: 4.2,
      size: "L",
      tribe: "aquatic"
    },
    {
      id: "kamaitachi",
      name: "\u0E04\u0E32\u0E21\u0E32\u0E2D\u0E34\u0E15\u0E32\u0E08\u0E34",
      rarity: "SS",
      element: "wind",
      archetype: "KAMAITACHI",
      role: "Assassin",
      str: 64,
      agi: 76,
      sta: 42,
      customMultipliers: {
        atk: 1.07,
        hp: 1
      },
      signatureName: "\u0E2A\u0E32\u0E21\u0E04\u0E21\u0E40\u0E04\u0E35\u0E22\u0E27\u0E27\u0E32\u0E22\u0E38\u0E2A\u0E30\u0E1A\u0E31\u0E49\u0E19\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13",
      signatureEffect: {
        type: "kamaitachi_sickle_dance",
        target: "enemy",
        bleedDuration: 2,
        spdBpu: 0.25,
        chance: 0.95
      },
      ability: {
        id: "vacuum_sickle_trinity",
        name: "\u0E04\u0E21\u0E40\u0E04\u0E35\u0E22\u0E27\u0E2A\u0E32\u0E22\u0E25\u0E21\u0E44\u0E23\u0E49\u0E40\u0E2A\u0E35\u0E22\u0E07",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21 SPD \u0E1E\u0E37\u0E49\u0E19\u0E10\u0E32\u0E19 +10 \u0E41\u0E25\u0E30\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25 +15% \xB7 \u0E17\u0E38\u0E01\u0E04\u0E23\u0E31\u0E49\u0E07\u0E17\u0E35\u0E48\u0E42\u0E08\u0E21\u0E15\u0E35\u0E15\u0E34\u0E14\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E17\u0E35\u0E48\u0E08\u0E30\u0E1F\u0E31\u0E19\u0E0B\u0E49\u0E33\u0E14\u0E49\u0E27\u0E22\u0E04\u0E25\u0E37\u0E48\u0E19\u0E2A\u0E38\u0E0D\u0E0D\u0E32\u0E01\u0E32\u0E28 \u0E2A\u0E23\u0E49\u0E32\u0E07\u0E04\u0E27\u0E32\u0E21\u0E40\u0E2A\u0E35\u0E22\u0E2B\u0E32\u0E22\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E40\u0E15\u0E34\u0E21\u0E2D\u0E35\u0E01 35% \u0E02\u0E2D\u0E07 ATK"
      },
      defaultSkills: [
        "wind_l",
        "wind_m1",
        "martial_l",
        "trick_l"
      ],
      preferredRow: "mid",
      backlineChance: 0.7,
      customSigMult: 4.3,
      size: "M",
      tribe: "spirit"
    },
    {
      id: "skoll",
      name: "\u0E2A\u0E01\u0E2D\u0E25\u0E25\u0E4C",
      rarity: "SS",
      element: "fire",
      archetype: "SKOLL",
      role: "Assassin",
      str: 71,
      agi: 69,
      sta: 42,
      customMultipliers: {
        atk: 1.08,
        hp: 1
      },
      signatureName: "\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E2D\u0E38\u0E01\u0E01\u0E32\u0E1A\u0E32\u0E15\u0E01\u0E25\u0E37\u0E19\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E31\u0E19",
      signatureEffect: {
        type: "skoll_sun_devourer",
        target: "enemy",
        burnDuration: 2,
        statRedPct: 0.2,
        breakShield: true,
        chance: 0.9
      },
      ability: {
        id: "sun_chaser_predator",
        name: "\u0E19\u0E31\u0E01\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E30\u0E04\u0E23\u0E32\u0E2A\u0E04\u0E25\u0E31\u0E48\u0E07",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E04\u0E27\u0E32\u0E21\u0E40\u0E2A\u0E35\u0E22\u0E2B\u0E32\u0E22\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25 (CRI DMG) +30% \u0E41\u0E25\u0E30\u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30 (AB) +15% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E43\u0E2A\u0E48\u0E28\u0E31\u0E15\u0E23\u0E39\u0E17\u0E35\u0E48\u0E21\u0E35\u0E1A\u0E31\u0E1F\u0E2B\u0E23\u0E37\u0E2D\u0E21\u0E35\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E40\u0E1C\u0E32\u0E44\u0E2B\u0E21\u0E49 (Burn) \u0E08\u0E30\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E02\u0E36\u0E49\u0E19 +20% \u0E41\u0E25\u0E30\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22 +15"
      },
      defaultSkills: [
        "fire_l",
        "fire_m1",
        "martial_l",
        "catalyst_l"
      ],
      preferredRow: "mid",
      backlineChance: 0.65,
      customSigMult: 4.4,
      size: "L",
      tribe: "predator"
    },
    {
      id: "raiju",
      name: "\u0E44\u0E23\u0E08\u0E39",
      rarity: "SS",
      element: "lightning",
      archetype: "RAIJU",
      role: "Assassin",
      str: 66,
      agi: 74,
      sta: 42,
      customMultipliers: {
        atk: 1.07,
        hp: 1
      },
      signatureName: "\u0E2D\u0E2A\u0E38\u0E19\u0E35\u0E1A\u0E32\u0E15\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E41\u0E2A\u0E07\u0E1C\u0E48\u0E32\u0E08\u0E38\u0E14\u0E15\u0E32\u0E22",
      signatureEffect: {
        type: "raiju_thunder_strike",
        target: "enemy",
        stunDuration: 1,
        gaugeDrain: 25,
        chance: 0.85
      },
      ability: {
        id: "flash_lightning_fang",
        name: "\u0E23\u0E48\u0E32\u0E07\u0E08\u0E33\u0E41\u0E25\u0E07\u0E2A\u0E32\u0E22\u0E1F\u0E49\u0E32\u0E41\u0E25\u0E1A",
        description: "\u0E15\u0E49\u0E32\u0E19\u0E17\u0E32\u0E19\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E21\u0E36\u0E19\u0E07\u0E07 (Stun) \u0E41\u0E25\u0E30\u0E2A\u0E42\u0E25\u0E27\u0E4C (Slow) 100% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E40\u0E1B\u0E49\u0E32\u0E2B\u0E21\u0E32\u0E22\u0E17\u0E35\u0E48\u0E21\u0E35\u0E04\u0E48\u0E32 SPD \u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32\u0E15\u0E19 \u0E08\u0E30\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25 +15% \u0E41\u0E25\u0E30\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E42\u0E1A\u0E19\u0E31\u0E2A\u0E14\u0E32\u0E40\u0E21\u0E08\u0E2A\u0E32\u0E22\u0E1F\u0E49\u0E32\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E02\u0E36\u0E49\u0E19\u0E2D\u0E35\u0E01 +25%"
      },
      defaultSkills: [
        "lightning_l",
        "lightning_m1",
        "martial_l",
        "trick_l"
      ],
      preferredRow: "mid",
      backlineChance: 0.7,
      customSigMult: 4.3,
      size: "M",
      tribe: "spirit"
    },
    {
      id: "wendigo",
      name: "\u0E40\u0E27\u0E19\u0E14\u0E34\u0E42\u0E01",
      rarity: "SS",
      element: "ice",
      archetype: "WENDIGO",
      role: "Assassin",
      str: 72,
      agi: 68,
      sta: 42,
      customMultipliers: {
        atk: 1.09,
        hp: 1
      },
      signatureName: "\u0E01\u0E23\u0E07\u0E40\u0E25\u0E47\u0E1A\u0E40\u0E2B\u0E21\u0E31\u0E19\u0E15\u0E4C\u0E1B\u0E25\u0E34\u0E14\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13",
      signatureEffect: {
        type: "wendigo_glacial_execute",
        target: "enemy",
        freezeDuration: 1,
        lifestealPct: 0.25,
        executeBonus: 0.3,
        chance: 0.8
      },
      ability: {
        id: "blizzard_bloodlust_stalker",
        name: "\u0E01\u0E23\u0E30\u0E2B\u0E32\u0E22\u0E40\u0E25\u0E37\u0E2D\u0E14\u0E01\u0E25\u0E32\u0E07\u0E1E\u0E32\u0E22\u0E38\u0E2B\u0E34\u0E21\u0E30",
        description: "\u0E42\u0E08\u0E21\u0E15\u0E35\u0E43\u0E2A\u0E48\u0E28\u0E31\u0E15\u0E23\u0E39\u0E17\u0E35\u0E48\u0E21\u0E35 HP \u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32 50% \u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +28% \u0E40\u0E2A\u0E21\u0E2D \xB7 \u0E17\u0E38\u0E01\u0E04\u0E23\u0E31\u0E49\u0E07\u0E17\u0E35\u0E48\u0E42\u0E08\u0E21\u0E15\u0E35\u0E15\u0E34\u0E14\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25\u0E2B\u0E23\u0E37\u0E2D\u0E2A\u0E31\u0E07\u0E2B\u0E32\u0E23\u0E28\u0E31\u0E15\u0E23\u0E39\u0E44\u0E14\u0E49 \u0E08\u0E30\u0E14\u0E39\u0E14\u0E40\u0E25\u0E37\u0E2D\u0E14 20% \u0E41\u0E25\u0E30\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E1A\u0E31\u0E1F\u0E40\u0E1E\u0E34\u0E48\u0E21 ATK/SPD +15% \u0E19\u0E32\u0E19 2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19"
      },
      defaultSkills: [
        "ice_l",
        "ice_m1",
        "martial_l",
        "trick_l"
      ],
      preferredRow: "mid",
      backlineChance: 0.65,
      customSigMult: 4.5,
      size: "L",
      tribe: "spirit"
    },
    {
      id: "weretiger_saming",
      name: "\u0E1E\u0E0D\u0E32\u0E40\u0E2A\u0E37\u0E2D\u0E2A\u0E21\u0E34\u0E07",
      rarity: "SS",
      element: "plant",
      archetype: "WERETIGER_SAMING",
      role: "Assassin",
      str: 70,
      agi: 68,
      sta: 44,
      customMultipliers: {
        atk: 1.08,
        hp: 1.02
      },
      signatureName: "\u0E2D\u0E32\u0E04\u0E21\u0E2A\u0E21\u0E34\u0E07\u0E1E\u0E23\u0E32\u0E07\u0E14\u0E07\u0E01\u0E23\u0E30\u0E42\u0E08\u0E19\u0E02\u0E22\u0E49\u0E33\u0E04\u0E2D",
      signatureEffect: {
        type: "weretiger_saming_pounce",
        target: "enemy",
        duration: 2,
        healPct: 0.2,
        chance: 0.8
      },
      ability: {
        id: "jungle_mirage_pounce",
        name: "\u0E21\u0E19\u0E15\u0E23\u0E32\u0E1E\u0E23\u0E32\u0E07\u0E44\u0E1E\u0E23\u0E2A\u0E30\u0E01\u0E14\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E2B\u0E25\u0E1A\u0E2B\u0E25\u0E35\u0E01 (Flee) +15% \u0E41\u0E25\u0E30\u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30 (AB) +15% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E2B\u0E25\u0E1A\u0E2B\u0E25\u0E35\u0E01\u0E01\u0E32\u0E23\u0E42\u0E08\u0E21\u0E15\u0E35\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 \u0E2B\u0E23\u0E37\u0E2D\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E15\u0E34\u0E14\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E17\u0E35\u0E48\u0E08\u0E30\u0E1E\u0E31\u0E19\u0E18\u0E19\u0E32\u0E01\u0E32\u0E23\u0E28\u0E31\u0E15\u0E23\u0E39\u0E14\u0E49\u0E27\u0E22\u0E40\u0E16\u0E32\u0E27\u0E31\u0E25\u0E22\u0E4C\u0E2D\u0E32\u0E04\u0E21 (Root 1 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E40\u0E1E\u0E34\u0E48\u0E21 CRI \u0E43\u0E2B\u0E49\u0E15\u0E19\u0E40\u0E2D\u0E07 +15%"
      },
      defaultSkills: [
        "plant_l",
        "plant_m1",
        "martial_l",
        "trick_l"
      ],
      preferredRow: "mid",
      backlineChance: 0.65,
      customSigMult: 4.4,
      size: "L",
      tribe: "predator"
    },
    {
      id: "manticore",
      name: "\u0E41\u0E21\u0E19\u0E15\u0E34\u0E04\u0E2D\u0E23\u0E4C",
      rarity: "SS",
      element: "poison",
      archetype: "MANTICORE",
      role: "Assassin",
      str: 69,
      agi: 69,
      sta: 44,
      customMultipliers: {
        atk: 1.08,
        hp: 1.02
      },
      signatureName: "\u0E2B\u0E48\u0E32\u0E40\u0E02\u0E47\u0E21\u0E1E\u0E34\u0E29\u0E2B\u0E32\u0E07\u0E41\u0E21\u0E07\u0E1B\u0E48\u0E2D\u0E07\u0E2A\u0E31\u0E07\u0E2B\u0E32\u0E23",
      signatureEffect: {
        type: "manticore_tail_spikes",
        target: "enemy",
        poisonStacks: 2,
        poisonDuration: 3,
        defRedPct: 0.3,
        bonusDmgIfPoisoned: 0.25,
        chance: 0.9
      },
      ability: {
        id: "crimson_scorpion_barbs",
        name: "\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E43\u0E19\u0E23\u0E32\u0E0A\u0E2A\u0E35\u0E2B\u0E4C\u0E1E\u0E34\u0E29\u0E2D\u0E31\u0E21\u0E1E\u0E32\u0E15",
        description: "\u0E01\u0E32\u0E23\u0E42\u0E08\u0E21\u0E15\u0E35\u0E1B\u0E01\u0E15\u0E34\u0E41\u0E25\u0E30\u0E2A\u0E01\u0E34\u0E25\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E17\u0E35\u0E48\u0E08\u0E30\u0E1D\u0E31\u0E07\u0E1E\u0E34\u0E29 (Poison 2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \xB7 \u0E42\u0E08\u0E21\u0E15\u0E35\u0E43\u0E2A\u0E48\u0E28\u0E31\u0E15\u0E23\u0E39\u0E17\u0E35\u0E48\u0E15\u0E34\u0E14\u0E1E\u0E34\u0E29\u0E14\u0E49\u0E27\u0E22\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E02\u0E36\u0E49\u0E19 +18% \u0E41\u0E25\u0E30\u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E02\u0E36\u0E49\u0E19 +20%"
      },
      defaultSkills: [
        "poison_l",
        "poison_m1",
        "martial_l",
        "trick_l"
      ],
      preferredRow: "mid",
      backlineChance: 0.7,
      customSigMult: 4.3,
      size: "L",
      tribe: "spirit"
    },
    {
      id: "camazotz",
      name: "\u0E04\u0E32\u0E21\u0E32\u0E0B\u0E2D\u0E15\u0E0B\u0E4C",
      rarity: "SS",
      element: "dark",
      archetype: "CAMAZOTZ",
      role: "Assassin",
      str: 68,
      agi: 72,
      sta: 42,
      customMultipliers: {
        atk: 1.08,
        hp: 1
      },
      signatureName: "\u0E1B\u0E35\u0E01\u0E23\u0E31\u0E15\u0E15\u0E34\u0E01\u0E32\u0E25\u0E1A\u0E31\u0E48\u0E19\u0E40\u0E28\u0E35\u0E22\u0E23\u0E2A\u0E39\u0E1A\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13",
      signatureEffect: {
        type: "camazotz_decapitation",
        target: "enemy",
        silenceDuration: 2,
        lifestealPct: 0.3,
        gaugeDrain: 20,
        chance: 0.85
      },
      ability: {
        id: "xibalba_night_reaper",
        name: "\u0E04\u0E25\u0E37\u0E48\u0E19\u0E42\u0E0B\u0E19\u0E32\u0E23\u0E4C\u0E23\u0E31\u0E15\u0E15\u0E34\u0E01\u0E32\u0E25\u0E14\u0E39\u0E14\u0E40\u0E25\u0E37\u0E2D\u0E14",
        description: "\u0E15\u0E49\u0E32\u0E19\u0E17\u0E32\u0E19\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E15\u0E32\u0E1A\u0E2D\u0E14 (Blind) 100% \u0E41\u0E25\u0E30\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E1E\u0E25\u0E31\u0E07\u0E14\u0E39\u0E14\u0E40\u0E25\u0E37\u0E2D\u0E14\u0E1E\u0E37\u0E49\u0E19\u0E10\u0E32\u0E19 +15% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E43\u0E2A\u0E48\u0E28\u0E31\u0E15\u0E23\u0E39\u0E41\u0E16\u0E27\u0E2B\u0E25\u0E31\u0E07\u0E2B\u0E23\u0E37\u0E2D\u0E28\u0E31\u0E15\u0E23\u0E39\u0E17\u0E35\u0E48\u0E15\u0E34\u0E14\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E1C\u0E34\u0E14\u0E1B\u0E01\u0E15\u0E34 \u0E08\u0E30\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E04\u0E27\u0E32\u0E21\u0E40\u0E2A\u0E35\u0E22\u0E2B\u0E32\u0E22\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25\u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +25%"
      },
      defaultSkills: [
        "dark_l",
        "dark_m1",
        "martial_l",
        "trick_l"
      ],
      preferredRow: "mid",
      backlineChance: 0.75,
      customSigMult: 4.4,
      size: "M",
      tribe: "predator"
    },
    {
      id: "nue",
      name: "\u0E19\u0E39\u0E40\u0E2D\u0E30",
      rarity: "SS",
      element: "psychic",
      archetype: "NUE",
      role: "Assassin",
      str: 66,
      agi: 70,
      sta: 46,
      customMultipliers: {
        atk: 1.07,
        hp: 1.02
      },
      signatureName: "\u0E04\u0E25\u0E37\u0E48\u0E19\u0E08\u0E34\u0E15\u0E2D\u0E2A\u0E39\u0E23\u0E40\u0E21\u0E06\u0E32\u0E17\u0E21\u0E34\u0E2C\u0E2A\u0E30\u0E01\u0E14\u0E0A\u0E35\u0E1E",
      signatureEffect: {
        type: "nue_phantom_cloud",
        target: "enemy",
        spBurn: 25,
        duration: 2,
        chance: 0.8
      },
      ability: {
        id: "phantom_chimera_shroud",
        name: "\u0E23\u0E48\u0E32\u0E07\u0E08\u0E33\u0E41\u0E25\u0E07\u0E40\u0E21\u0E06\u0E32\u0E1D\u0E31\u0E19\u0E23\u0E49\u0E32\u0E22",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E2B\u0E25\u0E1A\u0E2B\u0E25\u0E35\u0E01 (Flee) +15% \u0E41\u0E25\u0E30\u0E15\u0E49\u0E32\u0E19\u0E17\u0E32\u0E19\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E2A\u0E31\u0E1A\u0E2A\u0E19/\u0E43\u0E1A\u0E49 100% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E43\u0E2A\u0E48\u0E28\u0E31\u0E15\u0E23\u0E39\u0E17\u0E35\u0E48\u0E15\u0E34\u0E14\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E1C\u0E34\u0E14\u0E1B\u0E01\u0E15\u0E34 (Debuff) \u0E2B\u0E23\u0E37\u0E2D\u0E21\u0E35 SP \u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32 50% \u0E08\u0E30\u0E17\u0E33\u0E14\u0E32\u0E40\u0E21\u0E08\u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +28% \u0E41\u0E25\u0E30\u0E14\u0E39\u0E14 SP +10 \u0E21\u0E32\u0E40\u0E1B\u0E47\u0E19\u0E02\u0E2D\u0E07\u0E15\u0E19"
      },
      defaultSkills: [
        "psychic_l",
        "psychic_m1",
        "martial_l",
        "trick_l"
      ],
      preferredRow: "mid",
      backlineChance: 0.65,
      customSigMult: 4.3,
      size: "M",
      tribe: "spirit"
    },
    {
      id: "catoblepas",
      name: "\u0E04\u0E32\u0E42\u0E15\u0E40\u0E1A\u0E25\u0E1B\u0E31\u0E2A",
      rarity: "SS",
      element: "earth",
      archetype: "CATOBLEPAS",
      role: "Controller",
      str: 62,
      agi: 56,
      sta: 64,
      customMultipliers: {
        hp: 1.08,
        def: 0.95
      },
      signatureName: "\u0E21\u0E2B\u0E32\u0E40\u0E19\u0E15\u0E23\u0E28\u0E34\u0E25\u0E32\u0E2A\u0E32\u0E1B\u0E19\u0E34\u0E23\u0E31\u0E19\u0E14\u0E23\u0E4C",
      signatureEffect: {
        type: "catoblepas_petrify",
        target: "enemy",
        duration: 1,
        chance: 0.8
      },
      ability: {
        id: "petrifying_earth_gaze",
        name: "\u0E40\u0E19\u0E15\u0E23\u0E28\u0E34\u0E25\u0E32\u0E2A\u0E32\u0E1B\u0E1B\u0E10\u0E1E\u0E35",
        description: "\u0E15\u0E49\u0E32\u0E19\u0E17\u0E32\u0E19\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E01\u0E25\u0E32\u0E22\u0E40\u0E1B\u0E47\u0E19\u0E2B\u0E34\u0E19 (Stone Curse) 100% \u0E41\u0E25\u0E30\u0E40\u0E1E\u0E34\u0E48\u0E21 HIT +15 \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E40\u0E23\u0E34\u0E48\u0E21\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E17\u0E33\u0E43\u0E2B\u0E49\u0E28\u0E31\u0E15\u0E23\u0E39\u0E15\u0E34\u0E14\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E07\u0E0A\u0E49\u0E32 (Slow 2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E25\u0E14 HIT -12"
      },
      defaultSkills: [
        "earth_l",
        "earth_m1",
        "trick_m2",
        "trick_l"
      ],
      preferredRow: "back",
      backlineChance: 0.55,
      customSigMult: 2.4,
      size: "L",
      tribe: "beast"
    },
    {
      id: "charybdis",
      name: "\u0E04\u0E32\u0E23\u0E34\u0E1A\u0E14\u0E34\u0E2A",
      rarity: "SS",
      element: "water",
      archetype: "CHARYBDIS",
      role: "Controller",
      str: 64,
      agi: 58,
      sta: 60,
      customMultipliers: {
        hp: 1.06,
        atk: 1.03
      },
      signatureName: "\u0E27\u0E31\u0E07\u0E27\u0E19\u0E04\u0E32\u0E23\u0E34\u0E1A\u0E14\u0E34\u0E2A\u0E01\u0E25\u0E37\u0E19\u0E2B\u0E49\u0E27\u0E07\u0E2A\u0E21\u0E38\u0E17\u0E23",
      signatureEffect: {
        type: "charybdis_whirlpool",
        target: "all_enemies",
        duration: 2,
        chance: 0.85
      },
      ability: {
        id: "abyssal_maelstrom_pull",
        name: "\u0E27\u0E31\u0E07\u0E27\u0E19\u0E21\u0E2B\u0E32\u0E2A\u0E21\u0E38\u0E17\u0E23\u0E14\u0E36\u0E07\u0E01\u0E25\u0E37\u0E19",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21 HIT +12 \u0E41\u0E25\u0E30\u0E04\u0E27\u0E32\u0E21\u0E17\u0E19\u0E17\u0E32\u0E19 Block +10% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E14\u0E49\u0E27\u0E22\u0E2A\u0E01\u0E34\u0E25 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E14\u0E39\u0E14\u0E01\u0E25\u0E37\u0E19 SP \u0E28\u0E31\u0E15\u0E23\u0E39 -10 \u0E41\u0E25\u0E30\u0E15\u0E31\u0E14\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22 -10 \u0E41\u0E15\u0E49\u0E21"
      },
      defaultSkills: [
        "water_aoe",
        "water_l",
        "water_m2",
        "trick_m1"
      ],
      preferredRow: "back",
      backlineChance: 0.6,
      customSigMult: 2.2,
      size: "L",
      tribe: "aquatic"
    },
    {
      id: "pegasus",
      name: "\u0E40\u0E1E\u0E01\u0E32\u0E0B\u0E31\u0E2A",
      rarity: "SS",
      element: "wind",
      archetype: "PEGASUS",
      role: "Controller",
      str: 63,
      agi: 69,
      sta: 50,
      customMultipliers: {
        atk: 1.04,
        spd: 1.05
      },
      signatureName: "\u0E1E\u0E32\u0E22\u0E38\u0E2A\u0E27\u0E23\u0E23\u0E04\u0E4C\u0E1B\u0E35\u0E01\u0E40\u0E1E\u0E01\u0E32\u0E0B\u0E31\u0E2A\u0E2A\u0E25\u0E32\u0E22\u0E04\u0E48\u0E32\u0E22\u0E01\u0E25",
      signatureEffect: {
        type: "pegasus_tempest",
        target: "all_enemies",
        duration: 2,
        chance: 0.8
      },
      ability: {
        id: "celestial_gale_tempo",
        name: "\u0E1B\u0E35\u0E01\u0E40\u0E17\u0E27\u0E32\u0E27\u0E32\u0E22\u0E38\u0E04\u0E38\u0E21\u0E08\u0E31\u0E07\u0E2B\u0E27\u0E30",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E04\u0E27\u0E32\u0E21\u0E40\u0E23\u0E47\u0E27 SPD +10 \u0E41\u0E25\u0E30\u0E2B\u0E25\u0E1A\u0E2B\u0E25\u0E35\u0E01 Flee +12% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E40\u0E23\u0E34\u0E48\u0E21\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E40\u0E23\u0E48\u0E07\u0E40\u0E01\u0E08\u0E15\u0E19\u0E40\u0E2D\u0E07 +10 \u0E41\u0E25\u0E30\u0E15\u0E31\u0E14\u0E40\u0E01\u0E08\u0E28\u0E31\u0E15\u0E23\u0E39 -8 \u0E41\u0E15\u0E49\u0E21"
      },
      defaultSkills: [
        "wind_aoe",
        "wind_l",
        "wind_m2",
        "trick_m1"
      ],
      preferredRow: "mid",
      backlineChance: 0.6,
      customSigMult: 2.3,
      size: "L",
      tribe: "beast"
    },
    {
      id: "chimera",
      name: "\u0E44\u0E04\u0E40\u0E21\u0E23\u0E32",
      rarity: "SS",
      element: "fire",
      archetype: "CHIMERA",
      role: "Controller",
      str: 68,
      agi: 59,
      sta: 55,
      customMultipliers: {
        atk: 1.05,
        hp: 1.04
      },
      signatureName: "\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E01\u0E31\u0E25\u0E1B\u0E4C\u0E2A\u0E32\u0E21\u0E40\u0E28\u0E35\u0E22\u0E23\u0E2A\u0E30\u0E01\u0E14\u0E2A\u0E21\u0E23\u0E20\u0E39\u0E21\u0E34",
      signatureEffect: {
        type: "chimera_tri_curse",
        target: "enemy",
        duration: 2,
        chance: 0.85
      },
      ability: {
        id: "trihead_discord_roar",
        name: "\u0E40\u0E2A\u0E35\u0E22\u0E07\u0E04\u0E33\u0E23\u0E32\u0E21\u0E2A\u0E32\u0E21\u0E40\u0E28\u0E35\u0E22\u0E23\u0E1B\u0E31\u0E48\u0E19\u0E1B\u0E48\u0E27\u0E19",
        description: "\u0E15\u0E49\u0E32\u0E19\u0E17\u0E32\u0E19\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E2A\u0E31\u0E1A\u0E2A\u0E19 (Confusion) 100% \u0E41\u0E25\u0E30\u0E40\u0E1E\u0E34\u0E48\u0E21 HIT +12 \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E43\u0E2A\u0E48\u0E28\u0E31\u0E15\u0E23\u0E39\u0E17\u0E35\u0E48\u0E15\u0E34\u0E14\u0E40\u0E1C\u0E32\u0E44\u0E2B\u0E21\u0E49\u0E2B\u0E23\u0E37\u0E2D\u0E14\u0E35\u0E1A\u0E31\u0E1F \u0E08\u0E30\u0E17\u0E33\u0E14\u0E32\u0E40\u0E21\u0E08\u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +20% \u0E41\u0E25\u0E30\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E25\u0E14 ATK \u0E28\u0E31\u0E15\u0E23\u0E39 15%"
      },
      defaultSkills: [
        "fire_l",
        "fire_m1",
        "trick_l",
        "trick_m2"
      ],
      preferredRow: "mid",
      backlineChance: 0.5,
      customSigMult: 2.5,
      size: "L",
      tribe: "spirit"
    },
    {
      id: "kui",
      name: "\u0E1E\u0E0D\u0E32\u0E02\u0E38\u0E22",
      rarity: "SS",
      element: "lightning",
      archetype: "KUI",
      role: "Controller",
      str: 65,
      agi: 63,
      sta: 54,
      customMultipliers: {
        atk: 1.04,
        hp: 1.05
      },
      signatureName: "\u0E21\u0E2B\u0E32\u0E40\u0E2A\u0E35\u0E22\u0E07\u0E01\u0E25\u0E2D\u0E07\u0E2D\u0E2A\u0E39\u0E23\u0E2D\u0E31\u0E2A\u0E19\u0E35\u0E1A\u0E32\u0E15\u0E2A\u0E30\u0E01\u0E14\u0E17\u0E31\u0E1E",
      signatureEffect: {
        type: "kui_thunder_drum",
        target: "all_enemies",
        duration: 2,
        chance: 0.8
      },
      ability: {
        id: "thunder_drum_resonance",
        name: "\u0E01\u0E25\u0E2D\u0E07\u0E2D\u0E31\u0E2A\u0E19\u0E35\u0E2A\u0E30\u0E17\u0E49\u0E32\u0E19\u0E40\u0E27\u0E2B\u0E32",
        description: "\u0E15\u0E49\u0E32\u0E19\u0E17\u0E32\u0E19\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E2A\u0E15\u0E31\u0E19\u0E41\u0E25\u0E30\u0E2D\u0E31\u0E21\u0E1E\u0E32\u0E15 (Stun/Paralysis) 100% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E40\u0E23\u0E34\u0E48\u0E21\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E2A\u0E48\u0E07\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E2A\u0E35\u0E22\u0E07\u0E2A\u0E32\u0E22\u0E1F\u0E49\u0E32\u0E17\u0E33\u0E43\u0E2B\u0E49\u0E28\u0E31\u0E15\u0E23\u0E39\u0E15\u0E34\u0E14\u0E2D\u0E31\u0E21\u0E1E\u0E32\u0E15 (Paralysis 2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E15\u0E31\u0E14\u0E40\u0E01\u0E08 -8 \u0E41\u0E15\u0E49\u0E21"
      },
      defaultSkills: [
        "lightning_aoe",
        "lightning_l",
        "lightning_m1",
        "trick_l"
      ],
      preferredRow: "mid",
      backlineChance: 0.55,
      customSigMult: 2.3,
      size: "L",
      tribe: "spirit"
    },
    {
      id: "hraesvelgr",
      name: "\u0E2E\u0E23\u0E32\u0E40\u0E2D\u0E2A\u0E40\u0E27\u0E25\u0E01\u0E4C",
      rarity: "SS",
      element: "ice",
      archetype: "HRAESVELGR",
      role: "Controller",
      str: 64,
      agi: 65,
      sta: 53,
      customMultipliers: {
        atk: 1.03,
        spd: 1.04
      },
      signatureName: "\u0E1E\u0E0D\u0E32\u0E1B\u0E35\u0E01\u0E19\u0E34\u0E23\u0E31\u0E19\u0E14\u0E23\u0E4C\u0E01\u0E32\u0E25\u0E40\u0E2B\u0E21\u0E31\u0E19\u0E15\u0E4C\u0E2A\u0E30\u0E01\u0E14\u0E0A\u0E35\u0E1E",
      signatureEffect: {
        type: "hraesvelgr_blizzard",
        target: "all_enemies",
        duration: 1,
        chance: 0.75
      },
      ability: {
        id: "arctic_gale_dominion",
        name: "\u0E1E\u0E0D\u0E32\u0E1B\u0E35\u0E01\u0E1E\u0E32\u0E22\u0E38\u0E40\u0E2B\u0E21\u0E31\u0E19\u0E15\u0E4C\u0E2A\u0E38\u0E14\u0E02\u0E2D\u0E1A\u0E1F\u0E49\u0E32",
        description: "\u0E15\u0E49\u0E32\u0E19\u0E17\u0E32\u0E19\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E41\u0E0A\u0E48\u0E41\u0E02\u0E47\u0E07 (Freeze) 100% \u0E41\u0E25\u0E30\u0E40\u0E1E\u0E34\u0E48\u0E21 HIT +15 \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E40\u0E23\u0E34\u0E48\u0E21\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E41\u0E1C\u0E48\u0E25\u0E21\u0E2B\u0E19\u0E32\u0E27\u0E25\u0E14 SPD \u0E28\u0E31\u0E15\u0E23\u0E39 15% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E15\u0E31\u0E14\u0E40\u0E01\u0E08 -8 \u0E41\u0E15\u0E49\u0E21"
      },
      defaultSkills: [
        "ice_aoe",
        "ice_l",
        "ice_m1",
        "trick_m2"
      ],
      preferredRow: "back",
      backlineChance: 0.65,
      customSigMult: 2.2,
      size: "L",
      tribe: "avian"
    },
    {
      id: "bakedanuki",
      name: "\u0E1E\u0E0D\u0E32\u0E17\u0E32\u0E19\u0E39\u0E01\u0E34",
      rarity: "SS",
      element: "plant",
      archetype: "BAKEDANUKI",
      role: "Controller",
      str: 62,
      agi: 64,
      sta: 56,
      customMultipliers: {
        hp: 1.05,
        atk: 1.03
      },
      signatureName: "\u0E04\u0E48\u0E32\u0E22\u0E01\u0E25\u0E44\u0E1E\u0E23\u0E2A\u0E13\u0E11\u0E4C\u0E43\u0E1A\u0E44\u0E21\u0E49\u0E2A\u0E30\u0E01\u0E14\u0E19\u0E34\u0E17\u0E23\u0E32",
      signatureEffect: {
        type: "bakedanuki_illusion",
        target: "enemy",
        duration: 2,
        chance: 0.85
      },
      ability: {
        id: "illusive_leaf_trickery",
        name: "\u0E43\u0E1A\u0E44\u0E21\u0E49\u0E21\u0E32\u0E22\u0E32\u0E1E\u0E24\u0E01\u0E29\u0E32\u0E25\u0E27\u0E07\u0E08\u0E34\u0E15",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E2B\u0E25\u0E1A\u0E2B\u0E25\u0E35\u0E01 Flee +12% \u0E41\u0E25\u0E30 HIT +12 \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E40\u0E23\u0E34\u0E48\u0E21\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E23\u0E48\u0E32\u0E22\u0E20\u0E32\u0E1E\u0E25\u0E27\u0E07\u0E15\u0E32\u0E43\u0E2B\u0E49\u0E28\u0E31\u0E15\u0E23\u0E39\u0E15\u0E34\u0E14\u0E2A\u0E31\u0E1A\u0E2A\u0E19 (Confusion 2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E2B\u0E23\u0E37\u0E2D\u0E15\u0E23\u0E36\u0E07\u0E23\u0E48\u0E32\u0E07 (Root 1 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
      },
      defaultSkills: [
        "plant_l",
        "plant_m1",
        "trick_l",
        "secret_l"
      ],
      preferredRow: "mid",
      backlineChance: 0.6,
      customSigMult: 2.4,
      size: "M",
      tribe: "beast"
    },
    {
      id: "queen_bee",
      name: "\u0E1E\u0E0D\u0E32\u0E23\u0E32\u0E0A\u0E34\u0E19\u0E35\u0E1C\u0E36\u0E49\u0E07",
      rarity: "SS",
      element: "poison",
      archetype: "QUEEN_BEE",
      role: "Controller",
      str: 48,
      agi: 74,
      sta: 60,
      customMultipliers: {
        hp: 1.08,
        def: 1.04
      },
      signatureName: "\u0E1E\u0E32\u0E22\u0E38\u0E21\u0E48\u0E32\u0E19\u0E1C\u0E36\u0E49\u0E07\u0E04\u0E25\u0E31\u0E48\u0E07\u0E2A\u0E31\u0E1A\u0E2A\u0E19\u0E21\u0E23\u0E13\u0E30",
      signatureEffect: {
        type: "queen_bee_confusion_swarm",
        target: "all_enemies",
        duration: 3,
        chance: 1
      },
      ability: {
        id: "venomous_bee_hive",
        name: "\u0E23\u0E32\u0E0A\u0E34\u0E19\u0E35\u0E23\u0E31\u0E07\u0E2D\u0E2A\u0E23\u0E1E\u0E34\u0E29\u0E40\u0E23\u0E35\u0E22\u0E01\u0E1D\u0E39\u0E07\u0E1C\u0E36\u0E49\u0E07",
        description: "\u0E15\u0E49\u0E32\u0E19\u0E17\u0E32\u0E19\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E1E\u0E34\u0E29 (Poison) 100% \u0E41\u0E25\u0E30\u0E40\u0E1E\u0E34\u0E48\u0E21 HIT +15 \xB7 \u0E40\u0E23\u0E34\u0E48\u0E21\u0E28\u0E36\u0E01\u0E40\u0E2A\u0E01\u0E1C\u0E36\u0E49\u0E07 3 \u0E15\u0E31\u0E27 (\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E40\u0E2A\u0E01\u0E43\u0E2B\u0E21\u0E48 +2~3 \u0E15\u0E31\u0E27, \u0E2A\u0E39\u0E07\u0E2A\u0E38\u0E14 3 \u0E15\u0E31\u0E27) \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E1E\u0E0D\u0E32\u0E23\u0E32\u0E0A\u0E34\u0E19\u0E35\u0E1C\u0E36\u0E49\u0E07\u0E2D\u0E2D\u0E01\u0E17\u0E48\u0E32 \u0E1C\u0E36\u0E49\u0E07\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14\u0E08\u0E30\u0E1A\u0E34\u0E19\u0E23\u0E38\u0E21\u0E15\u0E48\u0E2D\u0E22\u0E2D\u0E31\u0E14\u0E1E\u0E34\u0E29\u0E15\u0E48\u0E2D\u0E40\u0E19\u0E37\u0E48\u0E2D\u0E07\u0E42\u0E14\u0E22\u0E44\u0E21\u0E48\u0E17\u0E33\u0E14\u0E32\u0E40\u0E21\u0E08\u0E15\u0E23\u0E07 (\u0E2B\u0E32\u0E01\u0E15\u0E34\u0E14\u0E1E\u0E34\u0E29\u0E40\u0E15\u0E47\u0E21 2 \u0E0A\u0E31\u0E49\u0E19\u0E41\u0E25\u0E49\u0E27\u0E08\u0E30\u0E01\u0E23\u0E30\u0E15\u0E38\u0E49\u0E19\u0E1E\u0E34\u0E29\u0E0B\u0E36\u0E21\u0E17\u0E31\u0E19\u0E17\u0E35 4% Max HP [2v2: 3%] + \u0E25\u0E14 HIT/SPD \u0E41\u0E25\u0E30\u0E1C\u0E36\u0E49\u0E07\u0E17\u0E35\u0E48\u0E15\u0E48\u0E2D\u0E22\u0E08\u0E30\u0E2B\u0E32\u0E22\u0E44\u0E1B\u0E17\u0E31\u0E19\u0E17\u0E35)"
      },
      defaultSkills: [
        "poison_aoe",
        "poison_l",
        "trick_aoe",
        "trick_l"
      ],
      preferredRow: "back",
      backlineChance: 0.7,
      customSigMult: 0,
      size: "M",
      tribe: "insect"
    },
    {
      id: "apophis",
      name: "\u0E2D\u0E30\u0E42\u0E1E\u0E1F\u0E34\u0E2A",
      rarity: "SS",
      element: "dark",
      archetype: "APOPHIS",
      role: "Controller",
      str: 68,
      agi: 60,
      sta: 54,
      customMultipliers: {
        atk: 1.06,
        hp: 1.04
      },
      signatureName: "\u0E2D\u0E40\u0E27\u0E08\u0E35\u0E04\u0E23\u0E32\u0E2A\u0E1E\u0E0D\u0E32\u0E07\u0E39\u0E2A\u0E32\u0E1B\u0E19\u0E34\u0E23\u0E31\u0E19\u0E14\u0E23\u0E4C",
      signatureEffect: {
        type: "apophis_eclipse",
        target: "enemy",
        duration: 2,
        chance: 0.85
      },
      ability: {
        id: "eternal_eclipse_coil",
        name: "\u0E23\u0E31\u0E15\u0E15\u0E34\u0E01\u0E32\u0E25\u0E04\u0E23\u0E32\u0E2A\u0E01\u0E25\u0E37\u0E19\u0E41\u0E2A\u0E07",
        description: "\u0E15\u0E49\u0E32\u0E19\u0E17\u0E32\u0E19\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E15\u0E32\u0E1A\u0E2D\u0E14\u0E41\u0E25\u0E30\u0E04\u0E33\u0E2A\u0E32\u0E1B (Blind/Curse) 100% \u0E41\u0E25\u0E30\u0E40\u0E1E\u0E34\u0E48\u0E21 HIT +12 \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E40\u0E23\u0E34\u0E48\u0E21\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E01\u0E25\u0E37\u0E19\u0E41\u0E2A\u0E07\u0E17\u0E33\u0E43\u0E2B\u0E49\u0E28\u0E31\u0E15\u0E23\u0E39\u0E15\u0E32\u0E1A\u0E2D\u0E14 (Blind 1 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E15\u0E31\u0E14\u0E40\u0E01\u0E08 -8"
      },
      defaultSkills: [
        "dark_l",
        "dark_aoe",
        "dark_m1",
        "trick_l"
      ],
      preferredRow: "back",
      backlineChance: 0.65,
      customSigMult: 2.4,
      size: "L",
      tribe: "reptile"
    },
    {
      id: "bai_ze",
      name: "\u0E40\u0E1F\u0E34\u0E48\u0E07\u0E2B\u0E27\u0E07",
      rarity: "SS",
      element: "light",
      archetype: "BAI_ZE",
      role: "Controller",
      str: 63,
      agi: 61,
      sta: 58,
      customMultipliers: {
        hp: 1.06,
        atk: 1.03
      },
      signatureName: "\u0E41\u0E2A\u0E07\u0E28\u0E31\u0E01\u0E14\u0E34\u0E4C\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C\u0E40\u0E1F\u0E34\u0E48\u0E07\u0E2B\u0E27\u0E07\u0E2A\u0E30\u0E01\u0E14\u0E2B\u0E21\u0E37\u0E48\u0E19\u0E2D\u0E2A\u0E39\u0E23",
      signatureEffect: {
        type: "bai_ze_seal",
        target: "all_enemies",
        duration: 2,
        chance: 0.9
      },
      ability: {
        id: "sacred_bestiary_seal",
        name: "\u0E40\u0E2A\u0E35\u0E22\u0E07\u0E02\u0E32\u0E19\u0E2B\u0E07\u0E2A\u0E4C\u0E2A\u0E27\u0E23\u0E23\u0E04\u0E4C\u0E2A\u0E30\u0E01\u0E14\u0E21\u0E32\u0E22\u0E32",
        description: "\u0E15\u0E49\u0E32\u0E19\u0E17\u0E32\u0E19\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E43\u0E1A\u0E49\u0E41\u0E25\u0E30\u0E2A\u0E31\u0E1A\u0E2A\u0E19 (Silence/Confusion) 100% \u0E41\u0E25\u0E30\u0E40\u0E1E\u0E34\u0E48\u0E21 HIT +15 \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E40\u0E23\u0E34\u0E48\u0E21\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E25\u0E1A\u0E25\u0E49\u0E32\u0E07\u0E14\u0E35\u0E1A\u0E31\u0E1F\u0E15\u0E19\u0E40\u0E2D\u0E07 1 \u0E2D\u0E22\u0E48\u0E32\u0E07 \u0E41\u0E25\u0E30\u0E25\u0E14 ATK \u0E28\u0E31\u0E15\u0E23\u0E39 15% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
      },
      defaultSkills: [
        "light_aoe",
        "light_l",
        "light_m2",
        "catalyst_m1"
      ],
      preferredRow: "mid",
      backlineChance: 0.55,
      customSigMult: 2.2,
      size: "L",
      tribe: "spirit"
    },
    {
      id: "scarab",
      name: "\u0E1E\u0E0D\u0E32\u0E2A\u0E04\u0E32\u0E23\u0E31\u0E1A",
      rarity: "SS",
      element: "earth",
      archetype: "SCARAB",
      role: "Supporter",
      str: 52,
      agi: 54,
      sta: 76,
      customMultipliers: {
        hp: 1.12,
        def: 0.92
      },
      signatureName: "\u0E1B\u0E10\u0E1E\u0E35\u0E19\u0E34\u0E23\u0E31\u0E19\u0E14\u0E23\u0E4C\u0E2A\u0E04\u0E32\u0E23\u0E31\u0E1A\u0E04\u0E37\u0E19\u0E0A\u0E35\u0E1E",
      signatureEffect: {
        type: "team_heal_shield_def",
        target: "all_allies",
        healPercent: 0.28,
        shield: 0.2,
        buffDef: 0.25,
        duration: 2
      },
      ability: {
        id: "eternal_scarab_carapace",
        name: "\u0E1B\u0E35\u0E01\u0E17\u0E2D\u0E07\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E40\u0E17\u0E1E\u0E04\u0E38\u0E49\u0E21\u0E1B\u0E10\u0E1E\u0E35",
        description: "\u0E15\u0E49\u0E32\u0E19\u0E17\u0E32\u0E19\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E01\u0E25\u0E32\u0E22\u0E40\u0E1B\u0E47\u0E19\u0E2B\u0E34\u0E19 (Stone Curse) 100% \u0E41\u0E25\u0E30\u0E40\u0E1E\u0E34\u0E48\u0E21 Block +10% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E40\u0E23\u0E34\u0E48\u0E21\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E01\u0E32\u0E07\u0E40\u0E01\u0E23\u0E32\u0E30\u0E1B\u0E10\u0E1E\u0E35 5% Max HP"
      },
      defaultSkills: [
        "earth_m2",
        "earth_aoe",
        "medical_l",
        "defense_l"
      ],
      preferredRow: "back",
      backlineChance: 0.2,
      customSigMult: 0,
      size: "M",
      tribe: "insect"
    },
    {
      id: "makara",
      name: "\u0E44\u0E0B\u0E40\u0E23\u0E19",
      rarity: "SS",
      element: "water",
      archetype: "MAKARA",
      role: "Supporter",
      str: 46,
      agi: 68,
      sta: 68,
      customMultipliers: {
        hp: 1.09,
        spd: 1.03
      },
      signatureName: "\u0E21\u0E2B\u0E32\u0E1A\u0E17\u0E40\u0E1E\u0E25\u0E07\u0E44\u0E0B\u0E40\u0E23\u0E19\u0E01\u0E25\u0E48\u0E2D\u0E21\u0E2A\u0E21\u0E38\u0E17\u0E23",
      signatureEffect: {
        type: "siren_abyssal_chorus",
        target: "all_allies",
        healPercent: 0.28,
        cleanseAll: true,
        sp: 16,
        confusionChance: 0.5,
        debuffAtk: 0.15,
        duration: 2
      },
      ability: {
        id: "siren_tidal_lullaby",
        name: "\u0E1A\u0E17\u0E40\u0E1E\u0E25\u0E07\u0E04\u0E25\u0E37\u0E48\u0E19\u0E27\u0E32\u0E23\u0E35\u0E2A\u0E30\u0E01\u0E14\u0E43\u0E08",
        description: "\u0E15\u0E49\u0E32\u0E19\u0E17\u0E32\u0E19\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E43\u0E1A\u0E49\u0E2A\u0E01\u0E34\u0E25\u0E41\u0E25\u0E30\u0E2B\u0E25\u0E31\u0E1A\u0E43\u0E2B\u0E25 (Silence/Sleep) 100% \u0E41\u0E25\u0E30\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E2B\u0E25\u0E1A\u0E2B\u0E25\u0E35\u0E01 Flee +10% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E40\u0E23\u0E34\u0E48\u0E21\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E25\u0E49\u0E32\u0E07\u0E14\u0E35\u0E1A\u0E31\u0E1F\u0E15\u0E19\u0E40\u0E2D\u0E07 1 \u0E2D\u0E22\u0E48\u0E32\u0E07 \u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP +4% Max HP \u0E41\u0E25\u0E30 +6 SP"
      },
      defaultSkills: [
        "water_m2",
        "water_aoe",
        "medical_l",
        "medical_aoe"
      ],
      preferredRow: "back",
      backlineChance: 0.3,
      customSigMult: 0,
      size: "M",
      tribe: "aquatic"
    },
    {
      id: "simurgh",
      name: "\u0E1E\u0E0D\u0E32\u0E19\u0E01\u0E0B\u0E35\u0E21\u0E39\u0E23\u0E4C\u0E01",
      rarity: "SS",
      element: "wind",
      archetype: "SIMURGH",
      role: "Supporter",
      str: 50,
      agi: 66,
      sta: 66,
      customMultipliers: {
        hp: 1.08,
        spd: 1.05
      },
      signatureName: "\u0E02\u0E19\u0E19\u0E01\u0E27\u0E34\u0E40\u0E28\u0E29\u0E1E\u0E24\u0E01\u0E29\u0E32\u0E42\u0E2D\u0E2A\u0E16\u0E41\u0E2B\u0E48\u0E07\u0E0B\u0E35\u0E21\u0E39\u0E23\u0E4C\u0E01",
      signatureEffect: {
        type: "team_heal_cleanse_spd_flee",
        target: "all_allies",
        healPercent: 0.28,
        cleanseAll: true,
        buffSpd: 0.25,
        buffFlee: 15,
        duration: 2
      },
      ability: {
        id: "sacred_simurgh_feathers",
        name: "\u0E02\u0E19\u0E19\u0E01\u0E1E\u0E24\u0E01\u0E29\u0E32\u0E42\u0E2D\u0E2A\u0E16",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E04\u0E27\u0E32\u0E21\u0E40\u0E23\u0E47\u0E27 SPD +12 \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E40\u0E23\u0E34\u0E48\u0E21\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP +4% Max HP \u0E41\u0E25\u0E30 +8 SP"
      },
      defaultSkills: [
        "wind_m2",
        "wind_aoe",
        "medical_l",
        "catalyst_l"
      ],
      preferredRow: "back",
      backlineChance: 0.25,
      customSigMult: 0,
      size: "L",
      tribe: "avian"
    },
    {
      id: "yatagarasu",
      name: "\u0E22\u0E32\u0E15\u0E30\u0E01\u0E32\u0E23\u0E32\u0E2A\u0E38",
      rarity: "SS",
      element: "fire",
      archetype: "YATAGARASU",
      role: "Supporter",
      str: 56,
      agi: 64,
      sta: 62,
      customMultipliers: {
        hp: 1.08,
        atk: 1.04
      },
      signatureName: "\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E31\u0E19\u0E2A\u0E32\u0E21\u0E44\u0E15\u0E23\u0E20\u0E1E\u0E19\u0E33\u0E17\u0E31\u0E1E\u0E2A\u0E39\u0E48\u0E0A\u0E31\u0E22",
      signatureEffect: {
        type: "team_heal_atk_cri_gauge",
        target: "all_allies",
        healPercent: 0.25,
        buffAtk: 0.25,
        buffCri: 15,
        gauge: 15,
        duration: 2
      },
      ability: {
        id: "solar_crow_guidance",
        name: "\u0E27\u0E34\u0E16\u0E35\u0E41\u0E2B\u0E48\u0E07\u0E41\u0E2A\u0E07\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E40\u0E17\u0E1E",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E41\u0E21\u0E48\u0E19\u0E22\u0E33 HIT +15 \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E40\u0E23\u0E34\u0E48\u0E21\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E40\u0E23\u0E48\u0E07\u0E40\u0E01\u0E08 +10 \u0E41\u0E15\u0E49\u0E21 \u0E41\u0E25\u0E30\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 +8 SP"
      },
      defaultSkills: [
        "fire_m2",
        "fire_l",
        "catalyst_l",
        "medical_l"
      ],
      preferredRow: "back",
      backlineChance: 0.3,
      customSigMult: 0,
      size: "M",
      tribe: "avian"
    },
    {
      id: "pixiu",
      name: "\u0E1E\u0E0D\u0E32\u0E1B\u0E35\u0E48\u0E40\u0E0B\u0E35\u0E4A\u0E22\u0E30",
      rarity: "SS",
      element: "lightning",
      archetype: "PIXIU",
      role: "Supporter",
      str: 52,
      agi: 56,
      sta: 74,
      customMultipliers: {
        hp: 1.12,
        def: 0.9
      },
      signatureName: "\u0E2D\u0E31\u0E2A\u0E19\u0E35\u0E2A\u0E21\u0E1A\u0E31\u0E15\u0E34\u0E2A\u0E27\u0E23\u0E23\u0E04\u0E4C\u0E1B\u0E31\u0E14\u0E40\u0E1B\u0E48\u0E32\u0E40\u0E04\u0E23\u0E32\u0E30\u0E2B\u0E4C",
      signatureEffect: {
        type: "team_heal_shield_sp_cleanse",
        target: "all_allies",
        healPercent: 0.26,
        shield: 0.18,
        sp: 25,
        cleanseAll: true,
        duration: 2
      },
      ability: {
        id: "imperial_pixiu_ward",
        name: "\u0E40\u0E01\u0E23\u0E32\u0E30\u0E14\u0E39\u0E14\u0E17\u0E23\u0E31\u0E1E\u0E22\u0E4C\u0E1B\u0E23\u0E32\u0E13\u0E2D\u0E31\u0E2A\u0E19\u0E35",
        description: "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E1A\u0E25\u0E47\u0E2D\u0E01 Block +12% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35\u0E14\u0E49\u0E27\u0E22\u0E2A\u0E01\u0E34\u0E25\u0E2B\u0E23\u0E37\u0E2D\u0E17\u0E48\u0E32\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22 \u0E08\u0E30\u0E14\u0E39\u0E14\u0E0B\u0E31\u0E1A\u0E1E\u0E25\u0E31\u0E07 +6 SP \u0E01\u0E25\u0E31\u0E1A\u0E21\u0E32\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39\u0E43\u0E2B\u0E49\u0E15\u0E19\u0E40\u0E2D\u0E07"
      },
      defaultSkills: [
        "lightning_m2",
        "lightning_aoe",
        "medical_l",
        "catalyst_l"
      ],
      preferredRow: "back",
      backlineChance: 0.2,
      customSigMult: 0,
      size: "L",
      tribe: "spirit"
    },
    {
      id: "caladrius",
      name: "\u0E04\u0E32\u0E25\u0E32\u0E14\u0E23\u0E34\u0E2D\u0E31\u0E2A",
      rarity: "SS",
      element: "ice",
      archetype: "CALADRIUS",
      role: "Supporter",
      str: 48,
      agi: 60,
      sta: 74,
      customMultipliers: {
        hp: 1.14,
        def: 0.88
      },
      signatureName: "\u0E1B\u0E35\u0E01\u0E2B\u0E34\u0E21\u0E30\u0E1E\u0E34\u0E2A\u0E38\u0E17\u0E18\u0E34\u0E4C\u0E14\u0E39\u0E14\u0E0B\u0E31\u0E1A\u0E21\u0E25\u0E17\u0E34\u0E19\u0E19\u0E34\u0E23\u0E31\u0E19\u0E14\u0E23\u0E4C",
      signatureEffect: {
        type: "team_super_heal_cleanse_regen",
        target: "all_allies",
        healPercent: 0.32,
        cleanseAll: true,
        regen: 0.08,
        duration: 2
      },
      ability: {
        id: "plague_absorbing_plumage",
        name: "\u0E02\u0E19\u0E02\u0E32\u0E27\u0E1E\u0E34\u0E2A\u0E38\u0E17\u0E18\u0E34\u0E4C\u0E02\u0E08\u0E31\u0E14\u0E42\u0E23\u0E04\u0E20\u0E31\u0E22",
        description: "\u0E15\u0E49\u0E32\u0E19\u0E17\u0E32\u0E19\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E1E\u0E34\u0E29\u0E41\u0E25\u0E30\u0E04\u0E33\u0E2A\u0E32\u0E1B (Poison/Curse) 100% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E40\u0E23\u0E34\u0E48\u0E21\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E25\u0E49\u0E32\u0E07\u0E14\u0E35\u0E1A\u0E31\u0E1F 1 \u0E2D\u0E22\u0E48\u0E32\u0E07\u0E41\u0E25\u0E30\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP +4%"
      },
      defaultSkills: [
        "ice_m2",
        "ice_aoe",
        "medical_l",
        "medical_aoe"
      ],
      preferredRow: "back",
      backlineChance: 0.2,
      customSigMult: 0,
      size: "M",
      tribe: "avian"
    },
    {
      id: "barometz",
      name: "\u0E1A\u0E32\u0E23\u0E2D\u0E40\u0E21\u0E15\u0E0B\u0E4C",
      rarity: "SS",
      element: "plant",
      archetype: "BAROMETZ",
      role: "Supporter",
      str: 48,
      agi: 56,
      sta: 78,
      customMultipliers: {
        hp: 1.15,
        def: 0.92
      },
      signatureName: "\u0E1E\u0E24\u0E01\u0E29\u0E32\u0E0A\u0E35\u0E1E\u0E19\u0E34\u0E23\u0E31\u0E19\u0E14\u0E23\u0E4C\u0E41\u0E2B\u0E48\u0E07\u0E41\u0E01\u0E30\u0E2A\u0E27\u0E23\u0E23\u0E04\u0E4C",
      signatureEffect: {
        type: "team_heal_regen_cleanse_def",
        target: "all_allies",
        healPercent: 0.3,
        regen: 0.08,
        cleanseAll: true,
        buffDef: 0.2,
        duration: 2
      },
      ability: {
        id: "living_fleece_sanctuary",
        name: "\u0E1B\u0E38\u0E22\u0E02\u0E19\u0E1E\u0E24\u0E01\u0E29\u0E32\u0E42\u0E2D\u0E2A\u0E16",
        description: "\u0E15\u0E49\u0E32\u0E19\u0E17\u0E32\u0E19\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E15\u0E23\u0E36\u0E07\u0E23\u0E48\u0E32\u0E07 (Root) 100% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E40\u0E23\u0E34\u0E48\u0E21\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP +5% Max HP \u0E41\u0E25\u0E30\u0E01\u0E32\u0E07\u0E40\u0E01\u0E23\u0E32\u0E30 5%"
      },
      defaultSkills: [
        "plant_m2",
        "plant_aoe",
        "medical_l",
        "medical_aoe"
      ],
      preferredRow: "back",
      backlineChance: 0.2,
      customSigMult: 0,
      size: "M",
      tribe: "beast"
    },
    {
      id: "jin_chan",
      name: "\u0E08\u0E34\u0E19\u0E09\u0E32\u0E19",
      rarity: "SS",
      element: "poison",
      archetype: "JIN_CHAN",
      role: "Supporter",
      str: 54,
      agi: 56,
      sta: 72,
      customMultipliers: {
        hp: 1.1,
        def: 0.88
      },
      signatureName: "\u0E42\u0E2D\u0E2A\u0E16\u0E17\u0E2D\u0E07\u0E01\u0E25\u0E31\u0E48\u0E19\u0E1E\u0E34\u0E29\u0E04\u0E37\u0E19\u0E2D\u0E32\u0E22\u0E38\u0E27\u0E31\u0E12\u0E19\u0E30",
      signatureEffect: {
        type: "team_heal_cleanse_sp_elixir",
        target: "all_allies",
        healPercent: 0.28,
        cleanseAll: true,
        sp: 20,
        buffAtk: 0.18,
        buffDef: 0.18,
        duration: 2
      },
      ability: {
        id: "elixir_alchemy_glands",
        name: "\u0E15\u0E48\u0E2D\u0E21\u0E42\u0E2D\u0E2A\u0E16\u0E41\u0E1B\u0E23\u0E18\u0E32\u0E15\u0E38\u0E1E\u0E34\u0E29",
        description: "\u0E15\u0E49\u0E32\u0E19\u0E17\u0E32\u0E19\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E1E\u0E34\u0E29 (Poison) 100% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E40\u0E23\u0E34\u0E48\u0E21\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP +4% Max HP \u0E41\u0E25\u0E30 +10 SP"
      },
      defaultSkills: [
        "poison_m1",
        "poison_aoe",
        "medical_l",
        "catalyst_l"
      ],
      preferredRow: "back",
      backlineChance: 0.3,
      customSigMult: 0,
      size: "M",
      tribe: "reptile"
    },
    {
      id: "beelzebub",
      name: "\u0E40\u0E1A\u0E25\u0E40\u0E0B\u0E1A\u0E31\u0E1A",
      rarity: "SS",
      element: "dark",
      archetype: "BEELZEBUB",
      role: "Supporter",
      str: 42,
      agi: 80,
      sta: 60,
      customMultipliers: {
        hp: 1.12,
        spd: 1.04
      },
      signatureName: "\u0E07\u0E32\u0E19\u0E40\u0E25\u0E35\u0E49\u0E22\u0E07\u0E1D\u0E39\u0E07\u0E41\u0E21\u0E25\u0E07\u0E27\u0E31\u0E19\u0E2D\u0E40\u0E27\u0E08\u0E35",
      signatureEffect: {
        type: "beelzebub_abyssal_feast",
        target: "all_allies",
        healPercent: 0.26,
        shield: 0.16,
        cleanse: 2,
        buffAtk: 0.2,
        buffSpd: 0.15,
        sp: 12,
        drainSp: 12,
        blindChance: 0.75,
        duration: 2
      },
      ability: {
        id: "lord_of_flies_feast",
        name: "\u0E1B\u0E35\u0E01\u0E08\u0E49\u0E32\u0E27\u0E41\u0E21\u0E25\u0E07\u0E27\u0E31\u0E19\u0E01\u0E25\u0E37\u0E19\u0E21\u0E25\u0E17\u0E34\u0E19",
        description: "\u0E15\u0E49\u0E32\u0E19\u0E17\u0E32\u0E19\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E04\u0E33\u0E2A\u0E32\u0E1B\u0E41\u0E25\u0E30\u0E1E\u0E34\u0E29 (Curse/Poison) 100% \u0E41\u0E25\u0E30\u0E40\u0E1E\u0E34\u0E48\u0E21 Flee +12% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E40\u0E23\u0E34\u0E48\u0E21\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E2A\u0E48\u0E07\u0E1D\u0E39\u0E07\u0E41\u0E21\u0E25\u0E07\u0E27\u0E31\u0E19\u0E01\u0E25\u0E37\u0E19\u0E21\u0E25\u0E17\u0E34\u0E19 \u0E25\u0E49\u0E32\u0E07\u0E14\u0E35\u0E1A\u0E31\u0E1F 1 \u0E2D\u0E22\u0E48\u0E32\u0E07 \u0E1F\u0E37\u0E49\u0E19 +8 SP \u0E41\u0E25\u0E30\u0E40\u0E23\u0E48\u0E07\u0E40\u0E01\u0E08\u0E15\u0E19\u0E40\u0E2D\u0E07 +6 \u0E41\u0E15\u0E49\u0E21"
      },
      defaultSkills: [
        "dark_m2",
        "dark_aoe",
        "medical_l",
        "medical_aoe"
      ],
      preferredRow: "back",
      backlineChance: 0.35,
      customSigMult: 0,
      size: "M",
      tribe: "insect"
    },
    {
      id: "unicorn",
      name: "\u0E1E\u0E0D\u0E32\u0E22\u0E39\u0E19\u0E34\u0E04\u0E2D\u0E23\u0E4C\u0E19",
      rarity: "SS",
      element: "light",
      archetype: "UNICORN",
      role: "Supporter",
      str: 50,
      agi: 60,
      sta: 72,
      customMultipliers: {
        hp: 1.14,
        def: 0.92
      },
      signatureName: "\u0E40\u0E02\u0E32\u0E28\u0E31\u0E01\u0E14\u0E34\u0E4C\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C\u0E1A\u0E23\u0E34\u0E2A\u0E38\u0E17\u0E18\u0E34\u0E4C\u0E1E\u0E34\u0E17\u0E31\u0E01\u0E29\u0E4C\u0E20\u0E1E",
      signatureEffect: {
        type: "team_heal_cleanse_shield_def",
        target: "all_allies",
        healPercent: 0.32,
        cleanseAll: true,
        shield: 0.2,
        buffDef: 0.25,
        duration: 2
      },
      ability: {
        id: "alicorn_purity_aura",
        name: "\u0E23\u0E31\u0E28\u0E21\u0E35\u0E40\u0E02\u0E32\u0E28\u0E31\u0E01\u0E14\u0E34\u0E4C\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C\u0E1A\u0E23\u0E34\u0E2A\u0E38\u0E17\u0E18\u0E34\u0E4C",
        description: "\u0E15\u0E49\u0E32\u0E19\u0E17\u0E32\u0E19\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E1E\u0E34\u0E29\u0E41\u0E25\u0E30\u0E2A\u0E31\u0E1A\u0E2A\u0E19 (Poison/Confusion) 100% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E40\u0E23\u0E34\u0E48\u0E21\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E25\u0E49\u0E32\u0E07\u0E14\u0E35\u0E1A\u0E31\u0E1F 1 \u0E2D\u0E22\u0E48\u0E32\u0E07\u0E41\u0E25\u0E30\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP +4%"
      },
      defaultSkills: [
        "light_m2",
        "light_aoe",
        "medical_l",
        "medical_aoe"
      ],
      preferredRow: "back",
      backlineChance: 0.2,
      customSigMult: 0,
      size: "L",
      tribe: "beast"
    },
    {
      id: "queen_ant",
      name: "\u0E1E\u0E0D\u0E32\u0E23\u0E32\u0E0A\u0E34\u0E19\u0E35\u0E21\u0E14",
      rarity: "SS",
      element: "psychic",
      archetype: "QUEEN_ANT",
      role: "Supporter",
      str: 56,
      agi: 56,
      sta: 70,
      customMultipliers: {
        hp: 1.12,
        def: 0.92
      },
      signatureName: "\u0E1A\u0E31\u0E0D\u0E0A\u0E32\u0E19\u0E32\u0E07\u0E1E\u0E0D\u0E32\u0E21\u0E14\u0E23\u0E38\u0E21\u0E17\u0E31\u0E1E\u0E41\u0E25\u0E30\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39\u0E23\u0E31\u0E07",
      signatureEffect: {
        type: "queen_ant_march",
        target: "all_allies",
        healPercent: 0.24,
        shield: 0.15,
        sp: 15,
        duration: 2
      },
      ability: {
        id: "psychic_ant_colony",
        name: "\u0E23\u0E32\u0E0A\u0E34\u0E19\u0E35\u0E23\u0E31\u0E07\u0E42\u0E17\u0E23\u0E08\u0E34\u0E15\u0E40\u0E23\u0E35\u0E22\u0E01\u0E23\u0E30\u0E14\u0E21\u0E1E\u0E25",
        description: "\u0E15\u0E49\u0E32\u0E19\u0E17\u0E32\u0E19\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E43\u0E1A\u0E49\u0E41\u0E25\u0E30\u0E2A\u0E31\u0E1A\u0E2A\u0E19 (Silence/Confusion) 100% \xB7 \u0E40\u0E23\u0E34\u0E48\u0E21\u0E28\u0E36\u0E01\u0E40\u0E2A\u0E01\u0E21\u0E14 1 \u0E15\u0E31\u0E27 & \u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E40\u0E2A\u0E01\u0E21\u0E14 +1 \u0E15\u0E31\u0E27 (\u0E2A\u0E39\u0E07\u0E2A\u0E38\u0E14 3 \u0E15\u0E31\u0E27) \xB7 \u0E2B\u0E32\u0E01\u0E23\u0E32\u0E0A\u0E34\u0E19\u0E35\u0E2B\u0E23\u0E37\u0E2D\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E19\u0E1A\u0E32\u0E14\u0E40\u0E08\u0E47\u0E1A\u0E08\u0E30\u0E2A\u0E25\u0E30\u0E21\u0E14 1 \u0E15\u0E31\u0E27\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 +10% Max HP (\u0E21\u0E14\u0E2B\u0E32\u0E22\u0E17\u0E31\u0E19\u0E17\u0E35) \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E17\u0E35\u0E21\u0E42\u0E08\u0E21\u0E15\u0E35\u0E42\u0E14\u0E19\u0E28\u0E31\u0E15\u0E23\u0E39 \u0E08\u0E30\u0E2A\u0E25\u0E30\u0E21\u0E14\u0E17\u0E2B\u0E32\u0E23 1 \u0E15\u0E31\u0E27\u0E0A\u0E48\u0E27\u0E22\u0E42\u0E08\u0E21\u0E15\u0E35\u0E1E\u0E25\u0E31\u0E07\u0E08\u0E34\u0E15 (1v1: 38% ATK, 2v2: 24% ATK; \u0E21\u0E14\u0E2B\u0E32\u0E22\u0E17\u0E31\u0E19\u0E17\u0E35)"
      },
      defaultSkills: [
        "psychic_m2",
        "psychic_aoe",
        "medical_l",
        "medical_aoe"
      ],
      preferredRow: "back",
      backlineChance: 0.35,
      customSigMult: 0,
      size: "L",
      tribe: "insect"
    },
    {
      id: "mantis_shrimp",
      name: "\u0E01\u0E31\u0E49\u0E07\u0E15\u0E31\u0E4A\u0E01\u0E41\u0E15\u0E19",
      rarity: "B",
      element: "metal",
      archetype: "ATK",
      role: "Striker",
      str: 70,
      agi: 45,
      sta: 35,
      signatureName: "\u0E2B\u0E21\u0E31\u0E14\u0E01\u0E23\u0E30\u0E2A\u0E38\u0E19\u0E04\u0E25\u0E37\u0E48\u0E19\u0E01\u0E23\u0E30\u0E41\u0E17\u0E01",
      signatureEffect: {
        type: "debuff_def",
        value: 0.15,
        duration: 2
      },
      ability: {
        id: "cavitation_punch",
        name: "\u0E2B\u0E21\u0E31\u0E14\u0E17\u0E25\u0E32\u0E22\u0E40\u0E1B\u0E25\u0E37\u0E2D\u0E01",
        description: "\u0E1E\u0E25\u0E31\u0E07\u0E2B\u0E21\u0E31\u0E14\u0E01\u0E23\u0E30\u0E41\u0E17\u0E01\u0E04\u0E27\u0E32\u0E21\u0E40\u0E23\u0E47\u0E27\u0E2A\u0E39\u0E07 \u0E17\u0E30\u0E25\u0E27\u0E07\u0E40\u0E01\u0E23\u0E32\u0E30\u0E41\u0E25\u0E30\u0E42\u0E25\u0E48\u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E19\u0E02\u0E2D\u0E07\u0E28\u0E31\u0E15\u0E23\u0E39\u0E44\u0E14\u0E49\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E23\u0E38\u0E19\u0E41\u0E23\u0E07"
      },
      defaultSkills: [
        "metal_s",
        "metal_m1",
        "martial_s",
        "martial_m1"
      ],
      preferredRow: "front",
      size: "S",
      tribe: "aquatic"
    },
    {
      id: "oryx",
      name: "\u0E2D\u0E2D\u0E23\u0E34\u0E01\u0E0B\u0E4C\u0E40\u0E02\u0E32\u0E14\u0E32\u0E1A",
      rarity: "A",
      element: "metal",
      archetype: "ATK",
      role: "Striker",
      str: 74,
      agi: 48,
      sta: 38,
      signatureName: "\u0E40\u0E02\u0E32\u0E14\u0E32\u0E1A\u0E04\u0E39\u0E48\u0E17\u0E30\u0E25\u0E27\u0E07\u0E28\u0E36\u0E01",
      signatureEffect: {
        type: "bleed",
        duration: 2
      },
      ability: {
        id: "scimitar_horns",
        name: "\u0E40\u0E02\u0E32\u0E14\u0E32\u0E1A\u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30",
        description: "\u0E40\u0E02\u0E32\u0E22\u0E32\u0E27\u0E41\u0E2B\u0E25\u0E21\u0E04\u0E21\u0E14\u0E38\u0E08\u0E43\u0E1A\u0E14\u0E32\u0E1A\u0E40\u0E2B\u0E25\u0E47\u0E01 \u0E0A\u0E48\u0E27\u0E22\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E1E\u0E25\u0E31\u0E07\u0E17\u0E30\u0E25\u0E38\u0E17\u0E30\u0E25\u0E27\u0E07\u0E40\u0E01\u0E23\u0E32\u0E30\u0E41\u0E25\u0E30\u0E17\u0E33\u0E43\u0E2B\u0E49\u0E28\u0E31\u0E15\u0E23\u0E39\u0E15\u0E34\u0E14\u0E40\u0E25\u0E37\u0E2D\u0E14\u0E44\u0E2B\u0E25"
      },
      defaultSkills: [
        "metal_s",
        "metal_m1",
        "martial_m1",
        "catalyst_s"
      ],
      preferredRow: "front",
      size: "M",
      tribe: "beast"
    },
    {
      id: "sawfish",
      name: "\u0E1B\u0E25\u0E32\u0E09\u0E19\u0E32\u0E01",
      rarity: "S",
      element: "metal",
      archetype: "ATK",
      role: "Striker",
      str: 79,
      agi: 52,
      sta: 40,
      signatureName: "\u0E43\u0E1A\u0E40\u0E25\u0E37\u0E48\u0E2D\u0E22\u0E09\u0E35\u0E01\u0E2A\u0E21\u0E38\u0E17\u0E23",
      signatureEffect: {
        type: "armor_break_and_stun",
        defDebuff: 0.25,
        stunChance: 0.35,
        duration: 2
      },
      ability: {
        id: "serrated_rostrum",
        name: "\u0E1F\u0E31\u0E19\u0E40\u0E25\u0E37\u0E48\u0E2D\u0E22\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E01\u0E25\u0E49\u0E32",
        description: "\u0E08\u0E30\u0E07\u0E2D\u0E22\u0E1F\u0E31\u0E19\u0E40\u0E25\u0E37\u0E48\u0E2D\u0E22\u0E2D\u0E31\u0E19\u0E04\u0E21\u0E01\u0E23\u0E34\u0E1A\u0E40\u0E09\u0E37\u0E2D\u0E19\u0E40\u0E01\u0E23\u0E32\u0E30\u0E28\u0E31\u0E15\u0E23\u0E39\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E15\u0E48\u0E2D\u0E40\u0E19\u0E37\u0E48\u0E2D\u0E07\u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E1A\u0E32\u0E14\u0E41\u0E1C\u0E25\u0E40\u0E25\u0E37\u0E2D\u0E14\u0E44\u0E2B\u0E25"
      },
      defaultSkills: [
        "metal_m1",
        "metal_l",
        "martial_m2",
        "catalyst_m1"
      ],
      preferredRow: "front",
      size: "L",
      tribe: "aquatic"
    },
    {
      id: "fafnir",
      name: "\u0E1E\u0E0D\u0E32\u0E21\u0E31\u0E07\u0E01\u0E23\u0E40\u0E01\u0E23\u0E32\u0E30\u0E17\u0E2D\u0E07 \u0E1F\u0E32\u0E1F\u0E40\u0E19\u0E35\u0E22\u0E23\u0E4C",
      rarity: "SS",
      element: "metal",
      archetype: "FAFNIR",
      role: "Striker",
      str: 88,
      agi: 50,
      sta: 44,
      customMultipliers: {
        hp: 1.08,
        atk: 1.06,
        def: 1.05
      },
      signatureName: "\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E42\u0E25\u0E2B\u0E30\u0E17\u0E25\u0E32\u0E22\u0E1B\u0E10\u0E1E\u0E35",
      signatureEffect: {
        type: "armor_break_and_stun",
        defDebuff: 0.3,
        stunChance: 0.45,
        duration: 2
      },
      ability: {
        id: "gilded_metal_scales",
        name: "\u0E40\u0E01\u0E25\u0E47\u0E14\u0E17\u0E2D\u0E07\u0E04\u0E33\u0E19\u0E34\u0E23\u0E31\u0E19\u0E14\u0E23\u0E4C",
        description: "\u0E40\u0E01\u0E25\u0E47\u0E14\u0E21\u0E31\u0E07\u0E01\u0E23\u0E42\u0E25\u0E2B\u0E30\u0E17\u0E2D\u0E07\u0E04\u0E33\u0E2D\u0E31\u0E19\u0E41\u0E02\u0E47\u0E07\u0E41\u0E01\u0E23\u0E48\u0E07 \u0E15\u0E49\u0E32\u0E19\u0E17\u0E32\u0E19\u0E01\u0E32\u0E23\u0E01\u0E31\u0E14\u0E01\u0E23\u0E48\u0E2D\u0E19\u0E41\u0E25\u0E30\u0E40\u0E2A\u0E23\u0E34\u0E21\u0E1E\u0E25\u0E31\u0E07\u0E42\u0E08\u0E21\u0E15\u0E35\u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E21\u0E2B\u0E32\u0E28\u0E32\u0E25"
      },
      defaultSkills: [
        "metal_l",
        "metal_aoe",
        "martial_l",
        "defense_m1"
      ],
      preferredRow: "front",
      size: "XL",
      tribe: "mythic"
    },
    {
      id: "echidna",
      name: "\u0E2D\u0E35\u0E04\u0E34\u0E14\u0E19\u0E32",
      rarity: "B",
      element: "metal",
      archetype: "DEF",
      role: "Tank",
      str: 36,
      agi: 40,
      sta: 74,
      signatureName: "\u0E21\u0E49\u0E27\u0E19\u0E2B\u0E19\u0E32\u0E21\u0E1B\u0E23\u0E32\u0E01\u0E32\u0E23",
      signatureEffect: {
        type: "shield",
        value: 0.2,
        duration: 2
      },
      ability: {
        id: "spiny_curl",
        name: "\u0E2B\u0E19\u0E32\u0E21\u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E19\u0E15\u0E31\u0E27",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E15\u0E01\u0E2D\u0E22\u0E39\u0E48\u0E43\u0E19\u0E2D\u0E31\u0E19\u0E15\u0E23\u0E32\u0E22\u0E08\u0E30\u0E21\u0E49\u0E27\u0E19\u0E15\u0E31\u0E27\u0E40\u0E1B\u0E47\u0E19\u0E25\u0E39\u0E01\u0E1A\u0E2D\u0E25\u0E2B\u0E19\u0E32\u0E21\u0E41\u0E02\u0E47\u0E07 \u0E40\u0E1E\u0E34\u0E48\u0E21\u0E42\u0E2D\u0E01\u0E32\u0E2A\u0E1A\u0E25\u0E47\u0E2D\u0E01\u0E41\u0E25\u0E30\u0E25\u0E14\u0E17\u0E2D\u0E19\u0E04\u0E27\u0E32\u0E21\u0E40\u0E2A\u0E35\u0E22\u0E2B\u0E32\u0E22"
      },
      defaultSkills: [
        "metal_s",
        "metal_m2",
        "defense_s",
        "defense_m1"
      ],
      preferredRow: "front",
      size: "S",
      tribe: "beast"
    },
    {
      id: "sturgeon",
      name: "\u0E1B\u0E25\u0E32\u0E2A\u0E40\u0E15\u0E2D\u0E23\u0E4C\u0E40\u0E08\u0E35\u0E22\u0E19",
      rarity: "A",
      element: "metal",
      archetype: "DEF",
      role: "Tank",
      str: 39,
      agi: 43,
      sta: 78,
      signatureName: "\u0E40\u0E01\u0E23\u0E32\u0E30\u0E40\u0E01\u0E25\u0E47\u0E14\u0E01\u0E23\u0E30\u0E14\u0E39\u0E01\u0E42\u0E1A\u0E23\u0E32\u0E13",
      signatureEffect: {
        type: "taunt",
        duration: 2
      },
      ability: {
        id: "bony_scutes",
        name: "\u0E40\u0E01\u0E25\u0E47\u0E14\u0E40\u0E01\u0E23\u0E32\u0E30\u0E2A\u0E30\u0E17\u0E49\u0E2D\u0E19",
        description: "\u0E41\u0E1C\u0E48\u0E19\u0E40\u0E01\u0E25\u0E47\u0E14\u0E01\u0E23\u0E30\u0E14\u0E39\u0E01\u0E40\u0E23\u0E35\u0E22\u0E07\u0E15\u0E31\u0E27\u0E14\u0E31\u0E48\u0E07\u0E40\u0E01\u0E23\u0E32\u0E30\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E42\u0E1A\u0E23\u0E32\u0E13 \u0E1B\u0E01\u0E1B\u0E49\u0E2D\u0E07\u0E41\u0E19\u0E27\u0E2B\u0E25\u0E31\u0E07\u0E41\u0E25\u0E30\u0E2A\u0E30\u0E17\u0E49\u0E2D\u0E19\u0E41\u0E23\u0E07\u0E01\u0E23\u0E30\u0E41\u0E17\u0E01\u0E01\u0E25\u0E31\u0E1A\u0E28\u0E31\u0E15\u0E23\u0E39"
      },
      defaultSkills: [
        "metal_m2",
        "metal_s",
        "defense_m1",
        "defense_m2"
      ],
      preferredRow: "front",
      size: "L",
      tribe: "aquatic"
    },
    {
      id: "snapping_turtle",
      name: "\u0E40\u0E15\u0E48\u0E32\u0E2A\u0E41\u0E19\u0E1B\u0E1B\u0E34\u0E49\u0E07\u0E40\u0E01\u0E23\u0E32\u0E30\u0E2B\u0E19\u0E32\u0E21",
      rarity: "S",
      element: "metal",
      archetype: "DEF",
      role: "Tank",
      str: 41,
      agi: 46,
      sta: 84,
      signatureName: "\u0E01\u0E23\u0E32\u0E21\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E2A\u0E30\u0E1A\u0E31\u0E49\u0E19\u0E1B\u0E10\u0E1E\u0E35",
      signatureEffect: {
        type: "team_stun_def",
        stunChance: 0.45,
        buffDef: 0.22,
        duration: 2
      },
      ability: {
        id: "spiked_iron_carapace",
        name: "\u0E01\u0E23\u0E30\u0E14\u0E2D\u0E07\u0E2B\u0E19\u0E32\u0E21\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E01\u0E25\u0E49\u0E32",
        description: "\u0E25\u0E14\u0E04\u0E27\u0E32\u0E21\u0E40\u0E2A\u0E35\u0E22\u0E2B\u0E32\u0E22\u0E17\u0E35\u0E48\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E25\u0E07 10% \u0E41\u0E25\u0E30\u0E25\u0E14\u0E14\u0E32\u0E40\u0E21\u0E08\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25\u0E25\u0E07\u0E2D\u0E35\u0E01 25% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E1A\u0E25\u0E47\u0E2D\u0E01\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E01\u0E31\u0E14\u0E01\u0E23\u0E30\u0E41\u0E17\u0E01\u0E2A\u0E27\u0E19\u0E01\u0E25\u0E31\u0E1A (38% ATK)"
      },
      defaultSkills: [
        "metal_m2",
        "metal_l",
        "defense_l",
        "defense_aoe"
      ],
      preferredRow: "front",
      customSigMult: 1.55,
      size: "L",
      tribe: "reptile"
    },
    {
      id: "talos",
      name: "\u0E22\u0E31\u0E01\u0E29\u0E4C\u0E2A\u0E31\u0E21\u0E24\u0E17\u0E18\u0E34\u0E4C \u0E17\u0E32\u0E25\u0E2D\u0E2A",
      rarity: "SS",
      element: "metal",
      archetype: "TALOS",
      role: "Tank",
      str: 46,
      agi: 44,
      sta: 92,
      customMultipliers: {
        hp: 1.16,
        def: 1.12
      },
      signatureName: "\u0E1B\u0E23\u0E32\u0E01\u0E32\u0E23\u0E2A\u0E31\u0E21\u0E24\u0E17\u0E18\u0E34\u0E4C\u0E2D\u0E21\u0E15\u0E30",
      signatureEffect: {
        type: "team_shield",
        target: "all_allies",
        value: 0.28,
        buffDef: 0.25,
        duration: 2
      },
      ability: {
        id: "bronze_aegis_reflect",
        name: "\u0E40\u0E01\u0E23\u0E32\u0E30\u0E2A\u0E30\u0E17\u0E49\u0E2D\u0E19\u0E40\u0E17\u0E27\u0E30",
        description: "\u0E23\u0E48\u0E32\u0E07\u0E01\u0E32\u0E22\u0E2B\u0E25\u0E48\u0E2D\u0E08\u0E32\u0E01\u0E42\u0E25\u0E2B\u0E30\u0E2A\u0E31\u0E21\u0E24\u0E17\u0E18\u0E34\u0E4C\u0E28\u0E31\u0E01\u0E14\u0E34\u0E4C\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C \u0E2A\u0E23\u0E49\u0E32\u0E07\u0E1B\u0E23\u0E32\u0E01\u0E32\u0E23\u0E04\u0E38\u0E49\u0E21\u0E01\u0E31\u0E19\u0E17\u0E31\u0E49\u0E07\u0E17\u0E35\u0E21\u0E41\u0E25\u0E30\u0E2A\u0E30\u0E17\u0E49\u0E2D\u0E19\u0E04\u0E21\u0E42\u0E25\u0E2B\u0E30\u0E01\u0E25\u0E31\u0E1A\u0E43\u0E2A\u0E48\u0E1C\u0E39\u0E49\u0E42\u0E08\u0E21\u0E15\u0E35"
      },
      defaultSkills: [
        "metal_m2",
        "metal_aoe",
        "defense_l",
        "defense_aoe"
      ],
      preferredRow: "front",
      size: "XL",
      tribe: "mythic"
    },
    {
      id: "shrike",
      name: "\u0E19\u0E01\u0E2D\u0E35\u0E40\u0E2A\u0E37\u0E2D",
      rarity: "B",
      element: "metal",
      archetype: "SPD",
      role: "Assassin",
      str: 48,
      agi: 57,
      sta: 45,
      signatureName: "\u0E08\u0E30\u0E07\u0E2D\u0E22\u0E40\u0E1E\u0E0A\u0E0C\u0E06\u0E32\u0E15",
      signatureEffect: {
        type: "bleed",
        duration: 2
      },
      ability: {
        id: "butcher_dive",
        name: "\u0E42\u0E09\u0E1A\u0E2A\u0E32\u0E22\u0E1F\u0E49\u0E32",
        description: "\u0E42\u0E09\u0E1A\u0E25\u0E07\u0E08\u0E39\u0E48\u0E42\u0E08\u0E21\u0E40\u0E1B\u0E49\u0E32\u0E2B\u0E21\u0E32\u0E22\u0E14\u0E49\u0E27\u0E22\u0E04\u0E27\u0E32\u0E21\u0E40\u0E23\u0E47\u0E27\u0E2A\u0E39\u0E07\u0E41\u0E25\u0E30\u0E43\u0E0A\u0E49\u0E08\u0E30\u0E07\u0E2D\u0E22\u0E04\u0E21\u0E40\u0E09\u0E37\u0E2D\u0E19\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E1A\u0E32\u0E14\u0E41\u0E1C\u0E25\u0E40\u0E25\u0E37\u0E2D\u0E14\u0E44\u0E2B\u0E25"
      },
      defaultSkills: [
        "metal_s",
        "martial_s",
        "trick_s",
        "catalyst_s"
      ],
      preferredRow: "mid",
      size: "S",
      tribe: "avian"
    },
    {
      id: "barracuda",
      name: "\u0E1B\u0E25\u0E32\u0E2A\u0E32\u0E01\u0E22\u0E31\u0E01\u0E29\u0E4C",
      rarity: "A",
      element: "metal",
      archetype: "SPD",
      role: "Assassin",
      str: 51,
      agi: 60,
      sta: 49,
      signatureName: "\u0E04\u0E21\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E2A\u0E35\u0E40\u0E07\u0E34\u0E19\u0E1E\u0E38\u0E48\u0E07\u0E09\u0E01",
      signatureEffect: {
        type: "backline_pierce",
        bonusMult: 0.25
      },
      ability: {
        id: "silver_torpedo",
        name: "\u0E01\u0E25\u0E34\u0E48\u0E19\u0E04\u0E32\u0E27\u0E42\u0E25\u0E2B\u0E34\u0E15",
        description: "\u0E1E\u0E38\u0E48\u0E07\u0E17\u0E30\u0E22\u0E32\u0E19\u0E14\u0E31\u0E48\u0E07\u0E15\u0E2D\u0E23\u0E4C\u0E1B\u0E34\u0E42\u0E14\u0E2A\u0E35\u0E40\u0E07\u0E34\u0E19 \u0E25\u0E2D\u0E1A\u0E08\u0E39\u0E48\u0E42\u0E08\u0E21\u0E41\u0E19\u0E27\u0E2B\u0E25\u0E31\u0E07\u0E41\u0E25\u0E30\u0E1B\u0E25\u0E34\u0E14\u0E0A\u0E35\u0E1E\u0E28\u0E31\u0E15\u0E23\u0E39\u0E17\u0E35\u0E48\u0E1A\u0E32\u0E14\u0E40\u0E08\u0E47\u0E1A\u0E44\u0E14\u0E49\u0E41\u0E21\u0E48\u0E19\u0E22\u0E33"
      },
      defaultSkills: [
        "metal_s",
        "metal_m1",
        "martial_m1",
        "secret_s"
      ],
      preferredRow: "mid",
      size: "M",
      tribe: "aquatic"
    },
    {
      id: "secretary_bird",
      name: "\u0E19\u0E01\u0E40\u0E25\u0E02\u0E32\u0E19\u0E38\u0E01\u0E32\u0E23",
      rarity: "S",
      element: "metal",
      archetype: "SPD",
      role: "Assassin",
      str: 54,
      agi: 65,
      sta: 52,
      signatureName: "\u0E25\u0E39\u0E01\u0E40\u0E15\u0E30\u0E01\u0E23\u0E07\u0E40\u0E25\u0E47\u0E1A\u0E40\u0E2B\u0E25\u0E47\u0E01",
      signatureEffect: {
        type: "crit_burst",
        buffCri: 20,
        duration: 2
      },
      ability: {
        id: "raptor_stomp",
        name: "\u0E2A\u0E32\u0E22\u0E15\u0E32\u0E19\u0E31\u0E01\u0E25\u0E48\u0E32",
        description: "\u0E04\u0E27\u0E32\u0E21\u0E41\u0E21\u0E48\u0E19\u0E22\u0E33\u0E41\u0E25\u0E30\u0E25\u0E39\u0E01\u0E40\u0E15\u0E30\u0E2D\u0E31\u0E19\u0E23\u0E27\u0E14\u0E40\u0E23\u0E47\u0E27\u0E1B\u0E25\u0E34\u0E14\u0E0A\u0E35\u0E1E\u0E28\u0E31\u0E15\u0E23\u0E39\u0E44\u0E14\u0E49\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E40\u0E09\u0E35\u0E22\u0E1A\u0E02\u0E32\u0E14\u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E1E\u0E25\u0E31\u0E07\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25"
      },
      defaultSkills: [
        "metal_m1",
        "metal_l",
        "martial_l",
        "secret_m1"
      ],
      preferredRow: "mid",
      size: "M",
      tribe: "avian"
    },
    {
      id: "stymphalian_bird",
      name: "\u0E27\u0E34\u0E2B\u0E04\u0E2A\u0E31\u0E21\u0E24\u0E17\u0E18\u0E34\u0E4C \u0E2A\u0E15\u0E34\u0E21\u0E1F\u0E32\u0E40\u0E25\u0E35\u0E22\u0E19",
      rarity: "SS",
      element: "metal",
      archetype: "STYMPHALIAN_BIRD",
      role: "Assassin",
      str: 60,
      agi: 74,
      sta: 48,
      customMultipliers: {
        atk: 1.06
      },
      signatureName: "\u0E2B\u0E48\u0E32\u0E1D\u0E19\u0E02\u0E19\u0E19\u0E01\u0E2A\u0E31\u0E21\u0E24\u0E17\u0E18\u0E34\u0E4C",
      signatureEffect: {
        type: "crit_burst",
        target: "all_enemies",
        buffCri: 25,
        bleedChance: 0.85,
        duration: 2
      },
      ability: {
        id: "bronze_feather_volley",
        name: "\u0E02\u0E19\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E1B\u0E25\u0E34\u0E14\u0E0A\u0E35\u0E1E",
        description: "\u0E2A\u0E30\u0E1A\u0E31\u0E14\u0E1B\u0E35\u0E01\u0E22\u0E34\u0E07\u0E02\u0E19\u0E42\u0E25\u0E2B\u0E30\u0E2A\u0E31\u0E21\u0E24\u0E17\u0E18\u0E34\u0E4C\u0E04\u0E21\u0E01\u0E23\u0E34\u0E1A\u0E14\u0E31\u0E48\u0E07\u0E2B\u0E48\u0E32\u0E18\u0E19\u0E39 \u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30\u0E41\u0E25\u0E30\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E1A\u0E32\u0E14\u0E41\u0E1C\u0E25\u0E40\u0E25\u0E37\u0E2D\u0E14\u0E44\u0E2B\u0E25\u0E17\u0E31\u0E48\u0E27\u0E2A\u0E19\u0E32\u0E21"
      },
      defaultSkills: [
        "metal_l",
        "metal_aoe",
        "martial_l",
        "secret_l"
      ],
      preferredRow: "mid",
      size: "L",
      tribe: "avian"
    },
    {
      id: "antlion",
      name: "\u0E41\u0E21\u0E25\u0E07\u0E0A\u0E49\u0E32\u0E07",
      rarity: "B",
      element: "metal",
      archetype: "BAL",
      role: "Controller",
      str: 54,
      agi: 48,
      sta: 48,
      signatureName: "\u0E2B\u0E25\u0E38\u0E21\u0E01\u0E31\u0E1A\u0E14\u0E31\u0E01\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E04\u0E35\u0E21",
      signatureEffect: {
        type: "root",
        duration: 2
      },
      ability: {
        id: "pitfall_mandibles",
        name: "\u0E04\u0E35\u0E21\u0E2B\u0E19\u0E35\u0E1A\u0E41\u0E19\u0E48\u0E19",
        description: "\u0E14\u0E31\u0E01\u0E0B\u0E38\u0E48\u0E21\u0E41\u0E25\u0E30\u0E43\u0E0A\u0E49\u0E01\u0E23\u0E32\u0E21\u0E04\u0E35\u0E21\u0E42\u0E04\u0E49\u0E07\u0E15\u0E23\u0E36\u0E07\u0E01\u0E32\u0E23\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E44\u0E2B\u0E27\u0E02\u0E2D\u0E07\u0E40\u0E1B\u0E49\u0E32\u0E2B\u0E21\u0E32\u0E22\u0E44\u0E21\u0E48\u0E43\u0E2B\u0E49\u0E2B\u0E25\u0E1A\u0E2B\u0E19\u0E35"
      },
      defaultSkills: [
        "metal_s",
        "trick_s",
        "trick_m1",
        "defense_s"
      ],
      preferredRow: "mid",
      size: "S",
      tribe: "insect"
    },
    {
      id: "archerfish",
      name: "\u0E1B\u0E25\u0E32\u0E40\u0E2A\u0E37\u0E2D\u0E1E\u0E48\u0E19\u0E19\u0E49\u0E33",
      rarity: "A",
      element: "metal",
      archetype: "BAL",
      role: "Controller",
      str: 58,
      agi: 51,
      sta: 51,
      signatureName: "\u0E01\u0E23\u0E30\u0E2A\u0E38\u0E19\u0E41\u0E23\u0E07\u0E14\u0E31\u0E19\u0E40\u0E08\u0E32\u0E30\u0E08\u0E38\u0E14\u0E15\u0E32\u0E22",
      signatureEffect: {
        type: "debuff_spd",
        value: 0.2,
        duration: 2
      },
      ability: {
        id: "precision_jet",
        name: "\u0E2A\u0E44\u0E19\u0E40\u0E1B\u0E2D\u0E23\u0E4C\u0E41\u0E21\u0E48\u0E19\u0E22\u0E33",
        description: "\u0E40\u0E25\u0E47\u0E07\u0E22\u0E34\u0E07\u0E08\u0E38\u0E14\u0E2D\u0E48\u0E2D\u0E19\u0E28\u0E31\u0E15\u0E23\u0E39\u0E08\u0E32\u0E01\u0E23\u0E30\u0E22\u0E30\u0E44\u0E01\u0E25\u0E44\u0E14\u0E49\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E41\u0E21\u0E48\u0E19\u0E22\u0E33 \u0E25\u0E14\u0E04\u0E27\u0E32\u0E21\u0E40\u0E23\u0E47\u0E27\u0E41\u0E25\u0E30\u0E02\u0E31\u0E14\u0E08\u0E31\u0E07\u0E2B\u0E27\u0E30\u0E01\u0E32\u0E23\u0E2D\u0E2D\u0E01\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19"
      },
      defaultSkills: [
        "metal_s",
        "metal_m1",
        "trick_m1",
        "trick_m2"
      ],
      preferredRow: "back",
      size: "S",
      tribe: "aquatic"
    },
    {
      id: "shoebill",
      name: "\u0E19\u0E01\u0E01\u0E23\u0E30\u0E2A\u0E32\u0E1B\u0E32\u0E01\u0E23\u0E2D\u0E07\u0E40\u0E17\u0E49\u0E32",
      rarity: "S",
      element: "metal",
      archetype: "BAL",
      role: "Controller",
      str: 62,
      agi: 55,
      sta: 54,
      signatureName: "\u0E08\u0E30\u0E07\u0E2D\u0E22\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E2A\u0E22\u0E1A\u0E19\u0E34\u0E48\u0E07",
      signatureEffect: {
        type: "stun_and_gauge_drain",
        stunChance: 0.6,
        gaugeDrain: 20,
        duration: 1
      },
      ability: {
        id: "statue_gaze",
        name: "\u0E2A\u0E32\u0E22\u0E15\u0E32\u0E41\u0E0A\u0E48\u0E41\u0E02\u0E47\u0E07\u0E40\u0E27\u0E25\u0E32",
        description: "\u0E22\u0E37\u0E19\u0E19\u0E34\u0E48\u0E07\u0E14\u0E38\u0E08\u0E23\u0E39\u0E1B\u0E1B\u0E31\u0E49\u0E19\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E01\u0E48\u0E2D\u0E19\u0E1E\u0E38\u0E48\u0E07\u0E02\u0E22\u0E49\u0E33\u0E09\u0E31\u0E1A\u0E1E\u0E25\u0E31\u0E19 \u0E15\u0E31\u0E14\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E41\u0E25\u0E30\u0E17\u0E33\u0E43\u0E2B\u0E49\u0E28\u0E31\u0E15\u0E23\u0E39\u0E0A\u0E30\u0E07\u0E31\u0E01\u0E07\u0E31\u0E19"
      },
      defaultSkills: [
        "metal_m1",
        "metal_l",
        "trick_l",
        "catalyst_m1"
      ],
      preferredRow: "mid",
      size: "L",
      tribe: "avian"
    },
    {
      id: "iron_sphinx",
      name: "\u0E2A\u0E1F\u0E34\u0E07\u0E0B\u0E4C\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E01\u0E25\u0E49\u0E32",
      rarity: "SS",
      element: "metal",
      archetype: "IRON_SPHINX",
      role: "Controller",
      str: 64,
      agi: 60,
      sta: 58,
      customMultipliers: {
        hp: 1.08,
        def: 1.08
      },
      signatureName: "\u0E1B\u0E23\u0E34\u0E28\u0E19\u0E32\u0E15\u0E23\u0E27\u0E19\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E19\u0E34\u0E23\u0E31\u0E19\u0E14\u0E23\u0E4C",
      signatureEffect: {
        type: "stun_and_gauge_drain",
        target: "all_enemies",
        stunChance: 0.55,
        gaugeDrain: 25,
        duration: 2
      },
      ability: {
        id: "metallic_riddle_seal",
        name: "\u0E14\u0E27\u0E07\u0E15\u0E32\u0E1E\u0E34\u0E1E\u0E32\u0E01\u0E29\u0E32\u0E42\u0E25\u0E2B\u0E30",
        description: "\u0E1C\u0E39\u0E49\u0E1E\u0E34\u0E17\u0E31\u0E01\u0E29\u0E4C\u0E1B\u0E23\u0E34\u0E28\u0E19\u0E32\u0E42\u0E1A\u0E23\u0E32\u0E13\u0E23\u0E48\u0E32\u0E07\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E01\u0E25\u0E49\u0E32 \u0E1C\u0E19\u0E36\u0E01\u0E08\u0E31\u0E07\u0E2B\u0E27\u0E30\u0E01\u0E32\u0E23\u0E2D\u0E2D\u0E01\u0E2A\u0E01\u0E34\u0E25 \u0E25\u0E14\u0E04\u0E27\u0E32\u0E21\u0E40\u0E23\u0E47\u0E27\u0E41\u0E25\u0E30\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E02\u0E2D\u0E07\u0E28\u0E31\u0E15\u0E23\u0E39\u0E17\u0E31\u0E49\u0E07\u0E17\u0E35\u0E21"
      },
      defaultSkills: [
        "metal_l",
        "metal_aoe",
        "trick_l",
        "trick_aoe"
      ],
      preferredRow: "mid",
      size: "XL",
      tribe: "mythic"
    },
    {
      id: "weaver_bird",
      name: "\u0E19\u0E01\u0E01\u0E23\u0E30\u0E08\u0E32\u0E1A",
      rarity: "B",
      element: "metal",
      archetype: "BAL",
      role: "Supporter",
      str: 54,
      agi: 48,
      sta: 48,
      signatureName: "\u0E23\u0E31\u0E07\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E16\u0E31\u0E01\u0E17\u0E2D\u0E04\u0E38\u0E49\u0E21\u0E20\u0E31\u0E22",
      signatureEffect: {
        type: "team_heal_buff",
        target: "all_allies",
        healPercent: 0.14,
        buffDef: 0.15,
        duration: 2
      },
      ability: {
        id: "master_weaver",
        name: "\u0E0A\u0E48\u0E32\u0E07\u0E16\u0E31\u0E01\u0E40\u0E01\u0E23\u0E32\u0E30",
        description: "\u0E16\u0E31\u0E01\u0E17\u0E2D\u0E40\u0E01\u0E23\u0E32\u0E30\u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E19\u0E2D\u0E31\u0E19\u0E1B\u0E23\u0E30\u0E13\u0E35\u0E15 \u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39\u0E1E\u0E25\u0E31\u0E07\u0E0A\u0E35\u0E27\u0E34\u0E15\u0E41\u0E25\u0E30\u0E40\u0E2A\u0E23\u0E34\u0E21\u0E1E\u0E25\u0E31\u0E07\u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E19\u0E43\u0E2B\u0E49\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E19\u0E23\u0E48\u0E27\u0E21\u0E17\u0E35\u0E21"
      },
      defaultSkills: [
        "metal_s",
        "medical_s",
        "medical_m1",
        "defense_s"
      ],
      preferredRow: "back",
      size: "S",
      tribe: "avian"
    },
    {
      id: "beaver",
      name: "\u0E1A\u0E35\u0E40\u0E27\u0E2D\u0E23\u0E4C",
      rarity: "A",
      element: "metal",
      archetype: "BAL",
      role: "Supporter",
      str: 58,
      agi: 51,
      sta: 51,
      signatureName: "\u0E40\u0E02\u0E37\u0E48\u0E2D\u0E19\u0E1B\u0E23\u0E32\u0E01\u0E32\u0E23\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E01\u0E25\u0E49\u0E32",
      signatureEffect: {
        type: "team_heal_shield_sp",
        target: "all_allies",
        healPercent: 0.16,
        shield: 0.15,
        sp: 15,
        duration: 2
      },
      ability: {
        id: "fortress_engineer",
        name: "\u0E27\u0E34\u0E28\u0E27\u0E01\u0E23\u0E2A\u0E19\u0E32\u0E21\u0E23\u0E1A",
        description: "\u0E01\u0E48\u0E2D\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E41\u0E19\u0E27\u0E40\u0E02\u0E37\u0E48\u0E2D\u0E19\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E01\u0E25\u0E49\u0E32 \u0E01\u0E32\u0E07\u0E42\u0E25\u0E48\u0E41\u0E25\u0E30\u0E40\u0E15\u0E34\u0E21\u0E1E\u0E25\u0E31\u0E07 SP \u0E43\u0E2B\u0E49\u0E17\u0E35\u0E21\u0E22\u0E37\u0E19\u0E2B\u0E22\u0E31\u0E14\u0E2A\u0E39\u0E49\u0E44\u0E14\u0E49\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E15\u0E48\u0E2D\u0E40\u0E19\u0E37\u0E48\u0E2D\u0E07"
      },
      defaultSkills: [
        "metal_m2",
        "medical_m1",
        "catalyst_s",
        "defense_m1"
      ],
      preferredRow: "back",
      size: "M",
      tribe: "beast"
    },
    {
      id: "albatross",
      name: "\u0E19\u0E01\u0E2D\u0E31\u0E25\u0E1A\u0E32\u0E17\u0E23\u0E2D\u0E2A",
      rarity: "S",
      element: "metal",
      archetype: "BAL",
      role: "Supporter",
      str: 62,
      agi: 55,
      sta: 54,
      signatureName: "\u0E1B\u0E35\u0E01\u0E40\u0E07\u0E34\u0E19\u0E1B\u0E31\u0E14\u0E40\u0E1B\u0E48\u0E32\u0E21\u0E23\u0E2A\u0E38\u0E21",
      signatureEffect: {
        type: "team_heal_shield_cleanse",
        target: "all_allies",
        healPercent: 0.18,
        shield: 0.18,
        cleanse: 2,
        duration: 2
      },
      ability: {
        id: "silver_wingspan",
        name: "\u0E2A\u0E32\u0E22\u0E25\u0E21\u0E0A\u0E38\u0E1A\u0E41\u0E02\u0E47\u0E07",
        description: "\u0E01\u0E32\u0E07\u0E1B\u0E35\u0E01\u0E2A\u0E35\u0E40\u0E07\u0E34\u0E19\u0E22\u0E27\u0E07\u0E1B\u0E31\u0E14\u0E40\u0E1B\u0E48\u0E32\u0E14\u0E35\u0E1A\u0E31\u0E1F\u0E41\u0E25\u0E30\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E1C\u0E34\u0E14\u0E1B\u0E01\u0E15\u0E34 \u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E40\u0E2A\u0E23\u0E34\u0E21\u0E40\u0E01\u0E23\u0E32\u0E30\u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E19\u0E43\u0E2B\u0E49\u0E17\u0E31\u0E49\u0E07\u0E17\u0E35\u0E21"
      },
      defaultSkills: [
        "metal_m2",
        "medical_m2",
        "medical_l",
        "catalyst_m1"
      ],
      preferredRow: "back",
      size: "L",
      tribe: "avian"
    },
    {
      id: "thoth_ibis",
      name: "\u0E1E\u0E0D\u0E32\u0E44\u0E2D\u0E1A\u0E34\u0E2A \u0E18\u0E2D\u0E18",
      rarity: "SS",
      element: "metal",
      archetype: "THOTH_IBIS",
      role: "Supporter",
      str: 58,
      agi: 60,
      sta: 64,
      customMultipliers: {
        hp: 1.12,
        def: 1.04
      },
      signatureName: "\u0E15\u0E23\u0E32\u0E0A\u0E31\u0E48\u0E07\u0E2A\u0E21\u0E14\u0E38\u0E25\u0E42\u0E25\u0E2B\u0E30\u0E28\u0E31\u0E01\u0E14\u0E34\u0E4C\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C",
      signatureEffect: {
        type: "team_heal_cleanse_shield_def",
        target: "all_allies",
        healPercent: 0.24,
        cleanseAll: true,
        shield: 0.22,
        buffDef: 0.2,
        duration: 2
      },
      ability: {
        id: "scales_of_metal_wisdom",
        name: "\u0E04\u0E33\u0E1E\u0E34\u0E1E\u0E32\u0E01\u0E29\u0E32\u0E04\u0E38\u0E49\u0E21\u0E04\u0E23\u0E2D\u0E07",
        description: "\u0E40\u0E17\u0E1E\u0E44\u0E2D\u0E1A\u0E34\u0E2A\u0E41\u0E2B\u0E48\u0E07\u0E1B\u0E31\u0E0D\u0E0D\u0E32\u0E41\u0E25\u0E30\u0E01\u0E32\u0E23\u0E0A\u0E31\u0E48\u0E07\u0E2A\u0E21\u0E14\u0E38\u0E25 \u0E0A\u0E33\u0E23\u0E30\u0E25\u0E49\u0E32\u0E07\u0E21\u0E25\u0E17\u0E34\u0E19\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14\u0E41\u0E25\u0E30\u0E01\u0E32\u0E07\u0E40\u0E01\u0E23\u0E32\u0E30\u0E42\u0E25\u0E2B\u0E30\u0E28\u0E31\u0E01\u0E14\u0E34\u0E4C\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C\u0E04\u0E38\u0E49\u0E21\u0E20\u0E31\u0E22\u0E43\u0E2B\u0E49\u0E17\u0E35\u0E21"
      },
      defaultSkills: [
        "metal_m2",
        "metal_aoe",
        "medical_l",
        "medical_aoe"
      ],
      preferredRow: "back",
      size: "L",
      tribe: "mythic"
    }
  ]
};

// src/engine/equipment_manager.ts
var HERO_NAME_MAP = new Map(
  heroes_default.heroes.map((h) => [h.id, h.name])
);
var TRIBE_DMG_BONUS_CAP_PCT = 50;
var TRIBE_DMG_RED_CAP_PCT = 45;
var SIZE_DMG_BONUS_CAP_PCT = 40;
var SIZE_DMG_RED_CAP_PCT = 40;
var ELEMENT_SKILL_CHANCE_CAP_PCT = 30;
var ELEMENT_SAME_WEARER_SKILL_CHANCE_CAP_PCT = 12;
var ELEMENT_DMG_BONUS_CAP_PCT = 30;
var ELEMENT_DMG_RED_CAP_PCT = 30;
var ALL_ELEMENTAL_AFFIX_KEYS = [
  "fire",
  "water",
  "wind",
  "earth",
  "lightning",
  "ice",
  "plant",
  "poison",
  "dark",
  "light",
  "psychic"
];
var ELEMENTAL_THAI_NAMES = {
  fire: { name: "\u0E18\u0E32\u0E15\u0E38\u0E44\u0E1F", icon: "\u{1F525}" },
  water: { name: "\u0E18\u0E32\u0E15\u0E38\u0E19\u0E49\u0E33", icon: "\u{1F4A7}" },
  wind: { name: "\u0E18\u0E32\u0E15\u0E38\u0E25\u0E21", icon: "\u{1F32A}\uFE0F" },
  earth: { name: "\u0E18\u0E32\u0E15\u0E38\u0E14\u0E34\u0E19", icon: "\u{1FAA8}" },
  lightning: { name: "\u0E18\u0E32\u0E15\u0E38\u0E2A\u0E32\u0E22\u0E1F\u0E49\u0E32", icon: "\u26A1" },
  ice: { name: "\u0E18\u0E32\u0E15\u0E38\u0E19\u0E49\u0E33\u0E41\u0E02\u0E47\u0E07", icon: "\u2744\uFE0F" },
  plant: { name: "\u0E18\u0E32\u0E15\u0E38\u0E1E\u0E37\u0E0A", icon: "\u{1F33F}" },
  poison: { name: "\u0E18\u0E32\u0E15\u0E38\u0E1E\u0E34\u0E29", icon: "\u2620\uFE0F" },
  dark: { name: "\u0E18\u0E32\u0E15\u0E38\u0E21\u0E37\u0E14", icon: "\u{1F311}" },
  light: { name: "\u0E18\u0E32\u0E15\u0E38\u0E41\u0E2A\u0E07", icon: "\u2728" },
  psychic: { name: "\u0E18\u0E32\u0E15\u0E38\u0E08\u0E34\u0E15", icon: "\u{1F52E}" },
  neutral: { name: "\u0E44\u0E23\u0E49\u0E18\u0E32\u0E15\u0E38", icon: "\u{1F94B}" }
};
var ACCESSORY_SETS = {
  roaring_beast: {
    setId: "roaring_beast",
    name: "\u0E40\u0E0B\u0E47\u0E15\u0E1E\u0E22\u0E31\u0E04\u0E06\u0E4C\u0E04\u0E33\u0E23\u0E32\u0E21 (Roaring Beast)",
    description2pc: "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25 CRI Rate +15%",
    description4pc: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E15\u0E34\u0E14\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25 \u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30 (Ignore DEF) \u0E40\u0E1E\u0E34\u0E48\u0E21\u0E2D\u0E35\u0E01 25% (\u0E1E\u0E23\u0E49\u0E2D\u0E21 ATK +30, \u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30 +25%)",
    stats2pc: { cri: 15 },
    stats4pc: { armorBreak: 25, atk: 30 }
  },
  forest_guardian: {
    setId: "forest_guardian",
    name: "\u0E40\u0E0B\u0E47\u0E15\u0E1C\u0E39\u0E49\u0E1E\u0E34\u0E17\u0E31\u0E01\u0E29\u0E4C\u0E1B\u0E48\u0E32\u0E25\u0E36\u0E01 (Forest Guardian)",
    description2pc: "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E1E\u0E25\u0E31\u0E07\u0E0A\u0E35\u0E27\u0E34\u0E15\u0E2A\u0E39\u0E07\u0E2A\u0E38\u0E14 Max HP +200",
    description4pc: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E40\u0E02\u0E49\u0E32\u0E2A\u0E39\u0E48\u0E2A\u0E19\u0E32\u0E21\u0E23\u0E1A \u0E01\u0E32\u0E07\u0E21\u0E48\u0E32\u0E19\u0E40\u0E01\u0E23\u0E32\u0E30\u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E19 25% Max HP \u0E19\u0E32\u0E19 2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19 (\u0E1E\u0E23\u0E49\u0E2D\u0E21 DEF +40, \u0E1A\u0E25\u0E47\u0E2D\u0E01 +20%)",
    stats2pc: { maxHp: 200 },
    stats4pc: { def: 40, block: 20 }
  },
  zephyr_swift: {
    setId: "zephyr_swift",
    name: "\u0E40\u0E0B\u0E47\u0E15\u0E27\u0E32\u0E22\u0E38\u0E1E\u0E23\u0E34\u0E1A\u0E15\u0E32 (Zephyr Swift)",
    description2pc: "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E04\u0E27\u0E32\u0E21\u0E40\u0E23\u0E47\u0E27 SPD +18",
    description4pc: "\u0E40\u0E1B\u0E34\u0E14\u0E09\u0E32\u0E01\u0E15\u0E48\u0E2D\u0E2A\u0E39\u0E49 \u0E40\u0E1E\u0E34\u0E48\u0E21\u0E40\u0E01\u0E08\u0E17\u0E48\u0E32\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22 Signature \u0E17\u0E31\u0E19\u0E17\u0E35 +25% (\u0E1E\u0E23\u0E49\u0E2D\u0E21 SPD +25, \u0E2B\u0E25\u0E1A\u0E2B\u0E25\u0E35\u0E01 +20)",
    stats2pc: { spd: 18 },
    stats4pc: { spd: 25, flee: 20 }
  },
  titan_granite: {
    setId: "titan_granite",
    name: "\u0E40\u0E0B\u0E47\u0E15\u0E1B\u0E23\u0E32\u0E01\u0E32\u0E23\u0E28\u0E34\u0E25\u0E32\u0E44\u0E17\u0E17\u0E31\u0E19 (Titan Granite)",
    description2pc: "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E1E\u0E25\u0E31\u0E07\u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E19 DEF +25",
    description4pc: "\u0E15\u0E49\u0E32\u0E19\u0E17\u0E32\u0E19\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E04\u0E27\u0E1A\u0E04\u0E38\u0E21\u0E1C\u0E34\u0E14\u0E1B\u0E01\u0E15\u0E34 (CC Resistance) +35% (\u0E1E\u0E23\u0E49\u0E2D\u0E21 DEF +50, \u0E1A\u0E25\u0E47\u0E2D\u0E01 +25%)",
    stats2pc: { def: 25 },
    stats4pc: { def: 50, block: 25 }
  },
  abyssal_leviathan: {
    setId: "abyssal_leviathan",
    name: "\u0E40\u0E0B\u0E47\u0E15\u0E40\u0E25\u0E40\u0E27\u0E35\u0E22\u0E18\u0E32\u0E19\u0E2A\u0E21\u0E38\u0E17\u0E23\u0E25\u0E36\u0E01 (Abyssal Leviathan)",
    description2pc: "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E2A\u0E39\u0E07\u0E2A\u0E38\u0E14 Max SP +30 \u0E41\u0E25\u0E30\u0E1E\u0E25\u0E31\u0E07\u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E19 DEF +20",
    description4pc: "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E1E\u0E25\u0E31\u0E07\u0E42\u0E08\u0E21\u0E15\u0E35 ATK +35, Max SP +40 \u0E41\u0E25\u0E30\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25 CRI Rate +12%",
    stats2pc: { maxSp: 30, def: 20 },
    stats4pc: { atk: 35, maxSp: 40, cri: 12 }
  },
  celestial_dragon: {
    setId: "celestial_dragon",
    name: "\u0E40\u0E0B\u0E47\u0E15\u0E21\u0E31\u0E07\u0E01\u0E23\u0E2A\u0E27\u0E23\u0E23\u0E04\u0E4C\u0E1A\u0E23\u0E23\u0E1E\u0E01\u0E32\u0E25 (Celestial Dragon)",
    description2pc: "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E1E\u0E25\u0E31\u0E07\u0E42\u0E08\u0E21\u0E15\u0E35 ATK +45 \u0E41\u0E25\u0E30\u0E1E\u0E25\u0E31\u0E07\u0E0A\u0E35\u0E27\u0E34\u0E15\u0E2A\u0E39\u0E07\u0E2A\u0E38\u0E14 Max HP +250",
    description4pc: "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25 CRI Rate +20%, CRI DMG +40% \u0E41\u0E25\u0E30\u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30 Armor Break +20%",
    stats2pc: { atk: 45, maxHp: 250 },
    stats4pc: { cri: 20, criDmg: 40, armorBreak: 20 }
  },
  primordial_behemoth: {
    setId: "primordial_behemoth",
    name: "\u0E40\u0E0B\u0E47\u0E15\u0E40\u0E1A\u0E2E\u0E35\u0E21\u0E2D\u0E18\u0E1E\u0E2A\u0E38\u0E18\u0E32\u0E1A\u0E23\u0E23\u0E1E\u0E01\u0E32\u0E25 (Primordial Behemoth)",
    description2pc: "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E1E\u0E25\u0E31\u0E07\u0E0A\u0E35\u0E27\u0E34\u0E15\u0E2A\u0E39\u0E07\u0E2A\u0E38\u0E14 Max HP +350 \u0E41\u0E25\u0E30\u0E1E\u0E25\u0E31\u0E07\u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E19 DEF +40",
    description4pc: "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E1A\u0E25\u0E47\u0E2D\u0E01 Block +30%, Max HP +300 \u0E41\u0E25\u0E30\u0E1E\u0E25\u0E31\u0E07\u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E19 DEF +50",
    stats2pc: { maxHp: 350, def: 40 },
    stats4pc: { block: 30, maxHp: 300, def: 50 }
  }
};
var ACCESSORY_TEMPLATES = {
  // --- Starter Standalone Accessories ---
  acc_bracelet_leather: {
    defId: "acc_bracelet_leather",
    name: "\u0E1B\u0E25\u0E2D\u0E01\u0E41\u0E02\u0E19\u0E2B\u0E19\u0E31\u0E07\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E14\u0E34\u0E1A",
    slotType: "bracelet",
    rarity: "B",
    baseStats: { atk: 12, def: 5 },
    icon: "\u{1F9BE}",
    description: "\u0E1B\u0E25\u0E2D\u0E01\u0E41\u0E02\u0E19\u0E2B\u0E19\u0E31\u0E07\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E1E\u0E37\u0E49\u0E19\u0E10\u0E32\u0E19 \u0E21\u0E2D\u0E1A\u0E04\u0E27\u0E32\u0E21\u0E01\u0E23\u0E30\u0E0A\u0E31\u0E1A\u0E41\u0E25\u0E30\u0E1E\u0E25\u0E30\u0E01\u0E33\u0E25\u0E31\u0E07\u0E40\u0E1A\u0E37\u0E49\u0E2D\u0E07\u0E15\u0E49\u0E19"
  },
  acc_necklace_wood: {
    defId: "acc_necklace_wood",
    name: "\u0E2A\u0E23\u0E49\u0E2D\u0E22\u0E23\u0E49\u0E2D\u0E22\u0E25\u0E39\u0E01\u0E1B\u0E31\u0E14\u0E44\u0E21\u0E49\u0E1E\u0E07\u0E44\u0E1E\u0E23",
    slotType: "necklace",
    rarity: "B",
    baseStats: { maxHp: 100, maxSp: 10 },
    icon: "\u{1F4FF}",
    description: "\u0E2A\u0E23\u0E49\u0E2D\u0E22\u0E23\u0E49\u0E2D\u0E22\u0E25\u0E39\u0E01\u0E1B\u0E31\u0E14\u0E44\u0E21\u0E49\u0E0A\u0E48\u0E27\u0E22\u0E43\u0E2B\u0E49\u0E08\u0E34\u0E15\u0E43\u0E08\u0E2A\u0E07\u0E1A\u0E19\u0E34\u0E48\u0E07\u0E41\u0E25\u0E30\u0E2B\u0E25\u0E48\u0E2D\u0E40\u0E25\u0E35\u0E49\u0E22\u0E07\u0E1E\u0E25\u0E31\u0E07\u0E0A\u0E35\u0E27\u0E34\u0E15"
  },
  acc_ring_copper_left: {
    defId: "acc_ring_copper_left",
    name: "\u0E41\u0E2B\u0E27\u0E19\u0E17\u0E2D\u0E07\u0E41\u0E14\u0E07\u0E2A\u0E31\u0E0D\u0E0A\u0E32\u0E15\u0E0D\u0E32\u0E13",
    slotType: "ring",
    rarity: "B",
    baseStats: { spd: 6, hit: 8 },
    icon: "\u{1F48D}",
    description: "\u0E41\u0E2B\u0E27\u0E19\u0E17\u0E2D\u0E07\u0E41\u0E14\u0E07\u0E40\u0E01\u0E48\u0E32\u0E2A\u0E25\u0E31\u0E01\u0E25\u0E32\u0E22\u0E0A\u0E48\u0E27\u0E22\u0E40\u0E2A\u0E23\u0E34\u0E21\u0E04\u0E27\u0E32\u0E21\u0E27\u0E48\u0E2D\u0E07\u0E44\u0E27\u0E41\u0E25\u0E30\u0E41\u0E21\u0E48\u0E19\u0E22\u0E33"
  },
  acc_ring_copper_right: {
    defId: "acc_ring_copper_right",
    name: "\u0E41\u0E2B\u0E27\u0E19\u0E17\u0E2D\u0E07\u0E41\u0E14\u0E07\u0E04\u0E27\u0E32\u0E21\u0E2D\u0E14\u0E17\u0E19",
    slotType: "ring",
    rarity: "B",
    baseStats: { def: 10, flee: 6 },
    icon: "\u{1F48D}",
    description: "\u0E41\u0E2B\u0E27\u0E19\u0E17\u0E2D\u0E07\u0E41\u0E14\u0E07\u0E2B\u0E19\u0E31\u0E01\u0E41\u0E19\u0E48\u0E19\u0E0A\u0E48\u0E27\u0E22\u0E40\u0E2A\u0E23\u0E34\u0E21\u0E01\u0E32\u0E23\u0E15\u0E31\u0E49\u0E07\u0E23\u0E31\u0E1A\u0E41\u0E25\u0E30\u0E01\u0E32\u0E23\u0E2B\u0E25\u0E1A\u0E2B\u0E25\u0E35\u0E01"
  },
  // --- Set 1: Roaring Beast (Rank S) ---
  acc_bracelet_beast: {
    defId: "acc_bracelet_beast",
    name: "\u0E01\u0E33\u0E44\u0E25\u0E01\u0E23\u0E07\u0E40\u0E25\u0E47\u0E1A\u0E1E\u0E22\u0E31\u0E04\u0E06\u0E4C",
    slotType: "bracelet",
    rarity: "S",
    setId: "roaring_beast",
    baseStats: { atk: 35, armorBreak: 10 },
    icon: "\u{1F9BE}",
    description: "\u0E01\u0E33\u0E44\u0E25\u0E02\u0E49\u0E2D\u0E40\u0E17\u0E49\u0E32\u0E2A\u0E25\u0E31\u0E01\u0E25\u0E27\u0E14\u0E25\u0E32\u0E22\u0E01\u0E23\u0E07\u0E40\u0E25\u0E47\u0E1A\u0E1E\u0E22\u0E31\u0E04\u0E06\u0E4C \u0E21\u0E2D\u0E1A\u0E1E\u0E25\u0E31\u0E07\u0E17\u0E33\u0E25\u0E32\u0E22\u0E25\u0E49\u0E32\u0E07\u0E09\u0E35\u0E01\u0E01\u0E23\u0E30\u0E0A\u0E32\u0E01"
  },
  acc_necklace_beast: {
    defId: "acc_necklace_beast",
    name: "\u0E2A\u0E23\u0E49\u0E2D\u0E22\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E1E\u0E22\u0E31\u0E04\u0E06\u0E4C\u0E04\u0E33\u0E23\u0E32\u0E21",
    slotType: "necklace",
    rarity: "S",
    setId: "roaring_beast",
    baseStats: { maxHp: 180, def: 15 },
    icon: "\u{1F4FF}",
    description: "\u0E2A\u0E23\u0E49\u0E2D\u0E22\u0E23\u0E49\u0E2D\u0E22\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E40\u0E2A\u0E37\u0E2D\u0E2A\u0E21\u0E34\u0E07\u0E04\u0E33\u0E23\u0E32\u0E21 \u0E04\u0E2D\u0E22\u0E1B\u0E25\u0E38\u0E01\u0E40\u0E23\u0E49\u0E32\u0E2A\u0E31\u0E0D\u0E0A\u0E32\u0E15\u0E0D\u0E32\u0E13\u0E14\u0E34\u0E1A\u0E43\u0E2B\u0E49\u0E15\u0E37\u0E48\u0E19\u0E15\u0E31\u0E27"
  },
  acc_ring_beast_1: {
    defId: "acc_ring_beast_1",
    name: "\u0E41\u0E2B\u0E27\u0E19\u0E15\u0E32\u0E40\u0E2A\u0E37\u0E2D\u0E17\u0E2D\u0E07\u0E04\u0E33",
    slotType: "ring",
    rarity: "S",
    setId: "roaring_beast",
    baseStats: { spd: 8, cri: 12 },
    icon: "\u{1F48D}",
    description: "\u0E41\u0E2B\u0E27\u0E19\u0E1D\u0E31\u0E07\u0E2D\u0E31\u0E0D\u0E21\u0E13\u0E35\u0E15\u0E32\u0E40\u0E2A\u0E37\u0E2D \u0E40\u0E1B\u0E25\u0E48\u0E07\u0E1B\u0E23\u0E30\u0E01\u0E32\u0E22\u0E21\u0E2D\u0E07\u0E17\u0E30\u0E25\u0E38\u0E08\u0E38\u0E14\u0E15\u0E32\u0E22\u0E02\u0E2D\u0E07\u0E40\u0E2B\u0E22\u0E37\u0E48\u0E2D"
  },
  acc_ring_beast_2: {
    defId: "acc_ring_beast_2",
    name: "\u0E41\u0E2B\u0E27\u0E19\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E1E\u0E22\u0E31\u0E04\u0E06\u0E4C\u0E02\u0E32\u0E27",
    slotType: "ring",
    rarity: "S",
    setId: "roaring_beast",
    baseStats: { criDmg: 20, hit: 10 },
    icon: "\u{1F48D}",
    description: "\u0E41\u0E2B\u0E27\u0E19\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E1E\u0E22\u0E31\u0E04\u0E06\u0E4C\u0E02\u0E32\u0E27\u0E2B\u0E34\u0E21\u0E32\u0E25\u0E31\u0E22 \u0E40\u0E1E\u0E34\u0E48\u0E21\u0E04\u0E27\u0E32\u0E21\u0E23\u0E38\u0E19\u0E41\u0E23\u0E07\u0E02\u0E2D\u0E07\u0E01\u0E32\u0E23\u0E42\u0E08\u0E21\u0E15\u0E35\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25"
  },
  // --- Set 2: Forest Guardian (Rank A) ---
  acc_bracelet_guardian: {
    defId: "acc_bracelet_guardian",
    name: "\u0E01\u0E33\u0E44\u0E25\u0E40\u0E16\u0E32\u0E27\u0E31\u0E25\u0E22\u0E4C\u0E1E\u0E24\u0E01\u0E29\u0E32",
    slotType: "bracelet",
    rarity: "A",
    setId: "forest_guardian",
    baseStats: { atk: 20, block: 15 },
    icon: "\u{1F9BE}",
    description: "\u0E01\u0E33\u0E44\u0E25\u0E2A\u0E32\u0E19\u0E08\u0E32\u0E01\u0E40\u0E16\u0E32\u0E27\u0E31\u0E25\u0E22\u0E4C\u0E1E\u0E31\u0E19\u0E1B\u0E35 \u0E40\u0E2B\u0E19\u0E35\u0E22\u0E27\u0E41\u0E19\u0E48\u0E19\u0E41\u0E25\u0E30\u0E0A\u0E48\u0E27\u0E22\u0E1B\u0E31\u0E14\u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23\u0E42\u0E08\u0E21\u0E15\u0E35"
  },
  acc_necklace_guardian: {
    defId: "acc_necklace_guardian",
    name: "\u0E2A\u0E23\u0E49\u0E2D\u0E22\u0E21\u0E23\u0E01\u0E15\u0E44\u0E1E\u0E23\u0E2A\u0E13\u0E11\u0E4C",
    slotType: "necklace",
    rarity: "A",
    setId: "forest_guardian",
    baseStats: { maxHp: 250, def: 25 },
    icon: "\u{1F4FF}",
    description: "\u0E2A\u0E23\u0E49\u0E2D\u0E22\u0E04\u0E2D\u0E1D\u0E31\u0E07\u0E1C\u0E25\u0E36\u0E01\u0E21\u0E23\u0E01\u0E15\u0E41\u0E2B\u0E48\u0E07\u0E1B\u0E48\u0E32\u0E14\u0E36\u0E01\u0E14\u0E33\u0E1A\u0E23\u0E23\u0E1E\u0E4C \u0E40\u0E1E\u0E34\u0E48\u0E21\u0E1E\u0E25\u0E31\u0E07\u0E0A\u0E35\u0E27\u0E34\u0E15\u0E21\u0E2B\u0E32\u0E28\u0E32\u0E25"
  },
  acc_ring_guardian_1: {
    defId: "acc_ring_guardian_1",
    name: "\u0E41\u0E2B\u0E27\u0E19\u0E28\u0E34\u0E25\u0E32\u0E1E\u0E24\u0E01\u0E29\u0E32",
    slotType: "ring",
    rarity: "A",
    setId: "forest_guardian",
    baseStats: { def: 20, flee: 10 },
    icon: "\u{1F48D}",
    description: "\u0E41\u0E2B\u0E27\u0E19\u0E2B\u0E34\u0E19\u0E41\u0E01\u0E30\u0E2A\u0E25\u0E31\u0E01\u0E25\u0E27\u0E14\u0E25\u0E32\u0E22\u0E15\u0E49\u0E19\u0E44\u0E21\u0E49\u0E43\u0E2B\u0E0D\u0E48 \u0E40\u0E1E\u0E34\u0E48\u0E21\u0E04\u0E27\u0E32\u0E21\u0E21\u0E31\u0E48\u0E19\u0E04\u0E07\u0E43\u0E19\u0E01\u0E32\u0E23\u0E22\u0E37\u0E19\u0E2B\u0E22\u0E31\u0E14"
  },
  acc_ring_guardian_2: {
    defId: "acc_ring_guardian_2",
    name: "\u0E41\u0E2B\u0E27\u0E19\u0E2B\u0E22\u0E14\u0E19\u0E49\u0E33\u0E04\u0E49\u0E32\u0E07\u0E28\u0E31\u0E01\u0E14\u0E34\u0E4C\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C",
    slotType: "ring",
    rarity: "A",
    setId: "forest_guardian",
    baseStats: { maxSp: 25, block: 10 },
    icon: "\u{1F48D}",
    description: "\u0E41\u0E2B\u0E27\u0E19\u0E41\u0E01\u0E30\u0E2A\u0E25\u0E31\u0E01\u0E23\u0E39\u0E1B\u0E2B\u0E22\u0E14\u0E19\u0E49\u0E33\u0E04\u0E49\u0E32\u0E07 \u0E04\u0E2D\u0E22\u0E1F\u0E37\u0E49\u0E19\u0E04\u0E37\u0E19\u0E1E\u0E25\u0E31\u0E07\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13\u0E41\u0E25\u0E30\u0E04\u0E27\u0E32\u0E21\u0E15\u0E49\u0E32\u0E19\u0E17\u0E32\u0E19"
  },
  // --- Set 3: Zephyr Swift (Rank A) ---
  acc_bracelet_zephyr: {
    defId: "acc_bracelet_zephyr",
    name: "\u0E1B\u0E25\u0E2D\u0E01\u0E41\u0E02\u0E19\u0E02\u0E19\u0E19\u0E01\u0E27\u0E32\u0E22\u0E38",
    slotType: "bracelet",
    rarity: "A",
    setId: "zephyr_swift",
    baseStats: { atk: 22, spd: 10 },
    icon: "\u{1F9BE}",
    description: "\u0E1B\u0E25\u0E2D\u0E01\u0E41\u0E02\u0E19\u0E1B\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E02\u0E19\u0E19\u0E01\u0E2D\u0E34\u0E19\u0E17\u0E23\u0E35\u0E1E\u0E32\u0E22\u0E38 \u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E44\u0E2B\u0E27\u0E44\u0E14\u0E49\u0E23\u0E27\u0E14\u0E40\u0E23\u0E47\u0E27\u0E14\u0E31\u0E48\u0E07\u0E2A\u0E32\u0E22\u0E25\u0E21"
  },
  acc_necklace_zephyr: {
    defId: "acc_necklace_zephyr",
    name: "\u0E2A\u0E23\u0E49\u0E2D\u0E22\u0E2A\u0E32\u0E22\u0E25\u0E21\u0E01\u0E39\u0E48\u0E23\u0E49\u0E2D\u0E07",
    slotType: "necklace",
    rarity: "A",
    setId: "zephyr_swift",
    baseStats: { maxHp: 150, spd: 8 },
    icon: "\u{1F4FF}",
    description: "\u0E2A\u0E23\u0E49\u0E2D\u0E22\u0E04\u0E2D\u0E23\u0E49\u0E2D\u0E22\u0E25\u0E39\u0E01\u0E1B\u0E31\u0E14\u0E2A\u0E32\u0E22\u0E25\u0E21 \u0E1C\u0E2A\u0E32\u0E19\u0E08\u0E31\u0E07\u0E2B\u0E27\u0E30\u0E01\u0E49\u0E32\u0E27\u0E27\u0E34\u0E48\u0E07\u0E43\u0E2B\u0E49\u0E40\u0E1A\u0E32\u0E2B\u0E27\u0E34\u0E27"
  },
  acc_ring_zephyr_1: {
    defId: "acc_ring_zephyr_1",
    name: "\u0E41\u0E2B\u0E27\u0E19\u0E1E\u0E32\u0E22\u0E38\u0E2B\u0E21\u0E38\u0E19\u0E27\u0E19",
    slotType: "ring",
    rarity: "A",
    setId: "zephyr_swift",
    baseStats: { spd: 14, flee: 15 },
    icon: "\u{1F48D}",
    description: "\u0E41\u0E2B\u0E27\u0E19\u0E2A\u0E25\u0E31\u0E01\u0E2D\u0E31\u0E01\u0E02\u0E23\u0E30\u0E1E\u0E32\u0E22\u0E38 \u0E40\u0E1E\u0E34\u0E48\u0E21\u0E04\u0E27\u0E32\u0E21\u0E04\u0E25\u0E48\u0E2D\u0E07\u0E15\u0E31\u0E27\u0E41\u0E25\u0E30\u0E01\u0E32\u0E23\u0E2B\u0E25\u0E1A\u0E2B\u0E25\u0E35\u0E01"
  },
  acc_ring_zephyr_2: {
    defId: "acc_ring_zephyr_2",
    name: "\u0E41\u0E2B\u0E27\u0E19\u0E2D\u0E31\u0E2A\u0E19\u0E35\u0E04\u0E30\u0E19\u0E2D\u0E07",
    slotType: "ring",
    rarity: "A",
    setId: "zephyr_swift",
    baseStats: { spd: 12, hit: 15 },
    icon: "\u{1F48D}",
    description: "\u0E41\u0E2B\u0E27\u0E19\u0E1B\u0E23\u0E30\u0E08\u0E38\u0E2A\u0E32\u0E22\u0E1F\u0E49\u0E32\u0E2A\u0E16\u0E34\u0E15 \u0E0A\u0E48\u0E27\u0E22\u0E43\u0E2B\u0E49\u0E2A\u0E32\u0E22\u0E15\u0E32\u0E09\u0E31\u0E1A\u0E44\u0E27\u0E41\u0E25\u0E30\u0E41\u0E21\u0E48\u0E19\u0E22\u0E33\u0E2A\u0E39\u0E07"
  },
  // --- Set 4: Titan Granite (Rank B) ---
  acc_bracelet_titan: {
    defId: "acc_bracelet_titan",
    name: "\u0E01\u0E33\u0E44\u0E25\u0E2B\u0E34\u0E19\u0E1C\u0E32\u0E1E\u0E31\u0E19\u0E1B\u0E35",
    slotType: "bracelet",
    rarity: "B",
    setId: "titan_granite",
    baseStats: { def: 18, block: 10 },
    icon: "\u{1F9BE}",
    description: "\u0E01\u0E33\u0E44\u0E25\u0E28\u0E34\u0E25\u0E32\u0E41\u0E01\u0E23\u0E19\u0E34\u0E15\u0E2B\u0E19\u0E31\u0E01\u0E41\u0E19\u0E48\u0E19 \u0E17\u0E19\u0E17\u0E32\u0E19\u0E15\u0E48\u0E2D\u0E41\u0E23\u0E07\u0E01\u0E23\u0E30\u0E41\u0E17\u0E01"
  },
  acc_necklace_titan: {
    defId: "acc_necklace_titan",
    name: "\u0E2A\u0E23\u0E49\u0E2D\u0E22\u0E28\u0E34\u0E25\u0E32\u0E17\u0E21\u0E34\u0E2C",
    slotType: "necklace",
    rarity: "B",
    setId: "titan_granite",
    baseStats: { maxHp: 160, def: 15 },
    icon: "\u{1F4FF}",
    description: "\u0E2A\u0E23\u0E49\u0E2D\u0E22\u0E04\u0E2D\u0E2B\u0E34\u0E19\u0E20\u0E39\u0E40\u0E02\u0E32\u0E44\u0E1F \u0E40\u0E2A\u0E23\u0E34\u0E21\u0E04\u0E27\u0E32\u0E21\u0E2B\u0E19\u0E32\u0E17\u0E19\u0E17\u0E32\u0E19\u0E02\u0E2D\u0E07\u0E40\u0E01\u0E23\u0E32\u0E30\u0E18\u0E23\u0E23\u0E21\u0E0A\u0E32\u0E15\u0E34"
  },
  acc_ring_titan_1: {
    defId: "acc_ring_titan_1",
    name: "\u0E41\u0E2B\u0E27\u0E19\u0E41\u0E01\u0E48\u0E19\u0E1B\u0E10\u0E1E\u0E35",
    slotType: "ring",
    rarity: "B",
    setId: "titan_granite",
    baseStats: { def: 12, block: 8 },
    icon: "\u{1F48D}",
    description: "\u0E41\u0E2B\u0E27\u0E19\u0E2B\u0E34\u0E19\u0E41\u0E23\u0E48\u0E14\u0E34\u0E1A \u0E0A\u0E48\u0E27\u0E22\u0E40\u0E2A\u0E23\u0E34\u0E21\u0E01\u0E33\u0E25\u0E31\u0E07\u0E43\u0E19\u0E01\u0E32\u0E23\u0E15\u0E31\u0E49\u0E07\u0E01\u0E32\u0E23\u0E4C\u0E14\u0E1B\u0E31\u0E14\u0E1B\u0E49\u0E2D\u0E07"
  },
  acc_ring_titan_2: {
    defId: "acc_ring_titan_2",
    name: "\u0E41\u0E2B\u0E27\u0E19\u0E41\u0E23\u0E48\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E44\u0E2B\u0E25",
    slotType: "ring",
    rarity: "B",
    setId: "titan_granite",
    baseStats: { maxHp: 120, def: 10 },
    icon: "\u{1F48D}",
    description: "\u0E41\u0E2B\u0E27\u0E19\u0E42\u0E25\u0E2B\u0E30\u0E18\u0E23\u0E23\u0E21\u0E0A\u0E32\u0E15\u0E34\u0E43\u0E15\u0E49\u0E1E\u0E34\u0E20\u0E1E \u0E40\u0E1E\u0E34\u0E48\u0E21\u0E1E\u0E25\u0E31\u0E07\u0E0A\u0E35\u0E27\u0E34\u0E15\u0E41\u0E25\u0E30\u0E04\u0E27\u0E32\u0E21\u0E16\u0E36\u0E01\u0E17\u0E19"
  },
  // --- Set 5: Abyssal Leviathan (Rank S) ---
  acc_bracelet_leviathan: {
    defId: "acc_bracelet_leviathan",
    name: "\u0E1B\u0E25\u0E2D\u0E01\u0E41\u0E02\u0E19\u0E40\u0E01\u0E25\u0E47\u0E14\u0E04\u0E25\u0E37\u0E48\u0E19\u0E2A\u0E21\u0E38\u0E17\u0E23",
    slotType: "bracelet",
    rarity: "S",
    setId: "abyssal_leviathan",
    baseStats: { atk: 32, maxSp: 20 },
    icon: "\u{1F9BE}",
    description: "\u0E1B\u0E25\u0E2D\u0E01\u0E41\u0E02\u0E19\u0E2A\u0E25\u0E31\u0E01\u0E40\u0E01\u0E25\u0E47\u0E14\u0E2D\u0E2A\u0E39\u0E23\u0E43\u0E15\u0E49\u0E2A\u0E21\u0E38\u0E17\u0E23\u0E25\u0E36\u0E01 \u0E0A\u0E48\u0E27\u0E22\u0E1F\u0E37\u0E49\u0E19\u0E04\u0E37\u0E19\u0E41\u0E25\u0E30\u0E2B\u0E25\u0E48\u0E2D\u0E40\u0E25\u0E35\u0E49\u0E22\u0E07\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19 SP"
  },
  acc_necklace_leviathan: {
    defId: "acc_necklace_leviathan",
    name: "\u0E2A\u0E23\u0E49\u0E2D\u0E22\u0E1C\u0E25\u0E36\u0E01\u0E27\u0E32\u0E23\u0E35\u0E2D\u0E40\u0E27\u0E08\u0E35",
    slotType: "necklace",
    rarity: "S",
    setId: "abyssal_leviathan",
    baseStats: { maxHp: 220, maxSp: 35 },
    icon: "\u{1F4FF}",
    description: "\u0E2A\u0E23\u0E49\u0E2D\u0E22\u0E04\u0E2D\u0E2B\u0E49\u0E2D\u0E22\u0E1C\u0E25\u0E36\u0E01\u0E19\u0E49\u0E33\u0E41\u0E02\u0E47\u0E07\u0E2D\u0E40\u0E27\u0E08\u0E35\u0E43\u0E15\u0E49\u0E01\u0E49\u0E19\u0E21\u0E2B\u0E32\u0E2A\u0E21\u0E38\u0E17\u0E23 \u0E40\u0E1E\u0E34\u0E48\u0E21\u0E1E\u0E25\u0E31\u0E07\u0E0A\u0E35\u0E27\u0E34\u0E15\u0E41\u0E25\u0E30\u0E2A\u0E21\u0E32\u0E18\u0E34\u0E2A\u0E39\u0E07\u0E2A\u0E38\u0E14"
  },
  acc_ring_leviathan_1: {
    defId: "acc_ring_leviathan_1",
    name: "\u0E41\u0E2B\u0E27\u0E19\u0E01\u0E23\u0E30\u0E41\u0E2A\u0E19\u0E49\u0E33\u0E27\u0E19",
    slotType: "ring",
    rarity: "S",
    setId: "abyssal_leviathan",
    baseStats: { spd: 10, hit: 15, flee: 12 },
    icon: "\u{1F48D}",
    description: "\u0E41\u0E2B\u0E27\u0E19\u0E2A\u0E30\u0E01\u0E14\u0E1E\u0E25\u0E31\u0E07\u0E19\u0E49\u0E33\u0E27\u0E19 \u0E0A\u0E48\u0E27\u0E22\u0E43\u0E2B\u0E49\u0E01\u0E32\u0E23\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E44\u0E2B\u0E27\u0E44\u0E2B\u0E25\u0E25\u0E37\u0E48\u0E19\u0E41\u0E25\u0E30\u0E2B\u0E25\u0E1A\u0E2B\u0E25\u0E35\u0E01\u0E04\u0E21\u0E0A\u0E31\u0E14"
  },
  acc_ring_leviathan_2: {
    defId: "acc_ring_leviathan_2",
    name: "\u0E41\u0E2B\u0E27\u0E19\u0E44\u0E02\u0E48\u0E21\u0E38\u0E01\u0E14\u0E33\u0E21\u0E2B\u0E32\u0E1E\u0E32\u0E22\u0E38",
    slotType: "ring",
    rarity: "S",
    setId: "abyssal_leviathan",
    baseStats: { cri: 12, maxSp: 15, criDmg: 15 },
    icon: "\u{1F48D}",
    description: "\u0E41\u0E2B\u0E27\u0E19\u0E1B\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E44\u0E02\u0E48\u0E21\u0E38\u0E01\u0E14\u0E33\u0E14\u0E36\u0E01\u0E14\u0E33\u0E1A\u0E23\u0E23\u0E1E\u0E4C \u0E40\u0E2A\u0E23\u0E34\u0E21\u0E04\u0E27\u0E32\u0E21\u0E41\u0E23\u0E07\u0E41\u0E25\u0E30\u0E04\u0E27\u0E32\u0E21\u0E16\u0E35\u0E48\u0E43\u0E19\u0E01\u0E32\u0E23\u0E08\u0E39\u0E48\u0E42\u0E08\u0E21\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25"
  },
  // --- Set 6: Celestial Dragon (Rank SS - Mythical) ---
  acc_bracelet_dragon: {
    defId: "acc_bracelet_dragon",
    name: "\u0E1B\u0E25\u0E2D\u0E01\u0E41\u0E02\u0E19\u0E40\u0E01\u0E25\u0E47\u0E14\u0E21\u0E31\u0E07\u0E01\u0E23\u0E17\u0E2D\u0E07",
    slotType: "bracelet",
    rarity: "SS",
    setId: "celestial_dragon",
    baseStats: { atk: 55, armorBreak: 15, block: 10 },
    icon: "\u{1F9BE}",
    description: "\u0E1B\u0E25\u0E2D\u0E01\u0E41\u0E02\u0E19\u0E40\u0E01\u0E25\u0E47\u0E14\u0E21\u0E31\u0E07\u0E01\u0E23\u0E17\u0E2D\u0E07\u0E2A\u0E27\u0E23\u0E23\u0E04\u0E4C \u0E1E\u0E25\u0E31\u0E07\u0E17\u0E33\u0E25\u0E32\u0E22\u0E25\u0E49\u0E32\u0E07\u0E17\u0E30\u0E25\u0E27\u0E07\u0E17\u0E30\u0E25\u0E38\u0E17\u0E38\u0E01\u0E41\u0E19\u0E27\u0E40\u0E01\u0E23\u0E32\u0E30\u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E19"
  },
  acc_necklace_dragon: {
    defId: "acc_necklace_dragon",
    name: "\u0E2A\u0E23\u0E49\u0E2D\u0E22\u0E21\u0E38\u0E01\u0E14\u0E27\u0E07\u0E15\u0E32\u0E21\u0E31\u0E07\u0E01\u0E23\u0E2A\u0E27\u0E23\u0E23\u0E04\u0E4C",
    slotType: "necklace",
    rarity: "SS",
    setId: "celestial_dragon",
    baseStats: { maxHp: 400, maxSp: 30, def: 35 },
    icon: "\u{1F4FF}",
    description: "\u0E2A\u0E23\u0E49\u0E2D\u0E22\u0E23\u0E49\u0E2D\u0E22\u0E28\u0E34\u0E25\u0E32\u0E14\u0E27\u0E07\u0E15\u0E32\u0E21\u0E31\u0E07\u0E01\u0E23\u0E1A\u0E23\u0E23\u0E1E\u0E01\u0E32\u0E25 \u0E2A\u0E48\u0E2D\u0E07\u0E2A\u0E27\u0E48\u0E32\u0E07\u0E1B\u0E01\u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E22\u0E40\u0E19\u0E37\u0E49\u0E2D\u0E41\u0E25\u0E30\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E1E\u0E25\u0E31\u0E07\u0E0A\u0E35\u0E27\u0E34\u0E15\u0E21\u0E2B\u0E32\u0E28\u0E32\u0E25"
  },
  acc_ring_dragon_1: {
    defId: "acc_ring_dragon_1",
    name: "\u0E41\u0E2B\u0E27\u0E19\u0E01\u0E23\u0E07\u0E40\u0E25\u0E47\u0E1A\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E31\u0E19\u0E40\u0E17\u0E27\u0E30",
    slotType: "ring",
    rarity: "SS",
    setId: "celestial_dragon",
    baseStats: { spd: 20, cri: 18, hit: 20 },
    icon: "\u{1F48D}",
    description: "\u0E41\u0E2B\u0E27\u0E19\u0E01\u0E23\u0E07\u0E40\u0E25\u0E47\u0E1A\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E31\u0E19 \u0E1E\u0E25\u0E38\u0E48\u0E07\u0E1E\u0E25\u0E48\u0E32\u0E19\u0E14\u0E49\u0E27\u0E22\u0E1E\u0E25\u0E31\u0E07\u0E04\u0E27\u0E32\u0E21\u0E40\u0E23\u0E47\u0E27\u0E41\u0E25\u0E30\u0E41\u0E21\u0E48\u0E19\u0E22\u0E33\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E15\u0E33\u0E19\u0E32\u0E19"
  },
  acc_ring_dragon_2: {
    defId: "acc_ring_dragon_2",
    name: "\u0E41\u0E2B\u0E27\u0E19\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E2D\u0E21\u0E15\u0E30\u0E21\u0E31\u0E07\u0E01\u0E23",
    slotType: "ring",
    rarity: "SS",
    setId: "celestial_dragon",
    baseStats: { criDmg: 35, def: 25, flee: 15 },
    icon: "\u{1F48D}",
    description: "\u0E41\u0E2B\u0E27\u0E19\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E2D\u0E21\u0E15\u0E30\u0E19\u0E34\u0E23\u0E31\u0E19\u0E14\u0E23\u0E4C \u0E40\u0E1E\u0E34\u0E48\u0E21\u0E04\u0E27\u0E32\u0E21\u0E23\u0E38\u0E19\u0E41\u0E23\u0E07\u0E02\u0E2D\u0E07\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E21\u0E2B\u0E32\u0E28\u0E32\u0E25"
  },
  // --- Set 7: Primordial Behemoth (Rank SS - Mythical) ---
  acc_bracelet_behemoth: {
    defId: "acc_bracelet_behemoth",
    name: "\u0E01\u0E33\u0E44\u0E25\u0E28\u0E34\u0E25\u0E32\u0E42\u0E25\u0E01\u0E31\u0E19\u0E15\u0E23\u0E4C\u0E40\u0E1A\u0E2E\u0E35\u0E21\u0E2D\u0E18",
    slotType: "bracelet",
    rarity: "SS",
    setId: "primordial_behemoth",
    baseStats: { atk: 40, block: 25, def: 20 },
    icon: "\u{1F9BE}",
    description: "\u0E01\u0E33\u0E44\u0E25\u0E2B\u0E25\u0E2D\u0E21\u0E08\u0E32\u0E01\u0E41\u0E01\u0E48\u0E19\u0E28\u0E34\u0E25\u0E32\u0E40\u0E1A\u0E2E\u0E35\u0E21\u0E2D\u0E18 \u0E40\u0E1E\u0E34\u0E48\u0E21\u0E1E\u0E25\u0E30\u0E01\u0E33\u0E25\u0E31\u0E07\u0E41\u0E25\u0E30\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E01\u0E32\u0E23\u0E1A\u0E25\u0E47\u0E2D\u0E01\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E2A\u0E39\u0E07\u0E2A\u0E38\u0E14"
  },
  acc_necklace_behemoth: {
    defId: "acc_necklace_behemoth",
    name: "\u0E2A\u0E23\u0E49\u0E2D\u0E22\u0E2B\u0E31\u0E27\u0E43\u0E08\u0E41\u0E1C\u0E48\u0E19\u0E14\u0E34\u0E19\u0E40\u0E1A\u0E2E\u0E35\u0E21\u0E2D\u0E18",
    slotType: "necklace",
    rarity: "SS",
    setId: "primordial_behemoth",
    baseStats: { maxHp: 550, def: 55 },
    icon: "\u{1F4FF}",
    description: "\u0E2A\u0E23\u0E49\u0E2D\u0E22\u0E1C\u0E25\u0E36\u0E01\u0E41\u0E01\u0E48\u0E19\u0E42\u0E25\u0E01 \u0E40\u0E1E\u0E34\u0E48\u0E21\u0E1E\u0E25\u0E31\u0E07\u0E0A\u0E35\u0E27\u0E34\u0E15\u0E41\u0E25\u0E30\u0E04\u0E27\u0E32\u0E21\u0E17\u0E19\u0E17\u0E32\u0E19\u0E1B\u0E23\u0E30\u0E14\u0E38\u0E08\u0E20\u0E39\u0E1C\u0E32\u0E17\u0E35\u0E48\u0E44\u0E21\u0E48\u0E2A\u0E31\u0E48\u0E19\u0E04\u0E25\u0E2D\u0E19"
  },
  acc_ring_behemoth_1: {
    defId: "acc_ring_behemoth_1",
    name: "\u0E41\u0E2B\u0E27\u0E19\u0E41\u0E01\u0E19\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E1B\u0E10\u0E1E\u0E35",
    slotType: "ring",
    rarity: "SS",
    setId: "primordial_behemoth",
    baseStats: { def: 35, block: 15, maxSp: 25 },
    icon: "\u{1F48D}",
    description: "\u0E41\u0E2B\u0E27\u0E19\u0E41\u0E23\u0E48\u0E18\u0E32\u0E15\u0E38\u0E42\u0E1A\u0E23\u0E32\u0E13\u0E43\u0E15\u0E49\u0E1E\u0E34\u0E20\u0E1E \u0E40\u0E2A\u0E23\u0E34\u0E21\u0E04\u0E27\u0E32\u0E21\u0E41\u0E01\u0E23\u0E48\u0E07\u0E02\u0E2D\u0E07\u0E40\u0E01\u0E23\u0E32\u0E30\u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E19\u0E41\u0E25\u0E30\u0E01\u0E32\u0E23\u0E1F\u0E37\u0E49\u0E19\u0E1E\u0E25\u0E31\u0E07"
  },
  acc_ring_behemoth_2: {
    defId: "acc_ring_behemoth_2",
    name: "\u0E41\u0E2B\u0E27\u0E19\u0E1B\u0E23\u0E32\u0E01\u0E32\u0E23\u0E28\u0E34\u0E25\u0E32\u0E14\u0E36\u0E01\u0E14\u0E33\u0E1A\u0E23\u0E23\u0E1E\u0E4C",
    slotType: "ring",
    rarity: "SS",
    setId: "primordial_behemoth",
    baseStats: { maxHp: 300, def: 30, flee: 10 },
    icon: "\u{1F48D}",
    description: "\u0E41\u0E2B\u0E27\u0E19\u0E2B\u0E34\u0E19\u0E2B\u0E25\u0E2D\u0E21\u0E40\u0E2B\u0E25\u0E27\u0E41\u0E01\u0E23\u0E48\u0E07 \u0E40\u0E2A\u0E23\u0E34\u0E21\u0E1E\u0E25\u0E31\u0E07\u0E0A\u0E35\u0E27\u0E34\u0E15\u0E41\u0E25\u0E30\u0E01\u0E32\u0E23\u0E22\u0E37\u0E19\u0E2B\u0E22\u0E31\u0E14\u0E43\u0E19\u0E2A\u0E19\u0E32\u0E21\u0E23\u0E1A\u0E22\u0E32\u0E27\u0E19\u0E32\u0E19"
  }
};
function getAccessoryTotalStats(item) {
  const result = {};
  const enhanceMult = 1 + Math.max(0, item.enhanceLevel || 0) * 0.08;
  if (item.baseStats) {
    for (const [k, v] of Object.entries(item.baseStats)) {
      if (typeof v === "number") {
        const key = k;
        result[key] = Math.round(v * enhanceMult);
      }
    }
  }
  if (Array.isArray(item.enchants)) {
    for (const af of item.enchants) {
      if (!af || typeof af.value !== "number") continue;
      if (af.statKey === "bonusDmgAgainstTribe" && af.tribeTarget) {
        if (!result.tribeDamageBonus) result.tribeDamageBonus = {};
        result.tribeDamageBonus[af.tribeTarget] = (result.tribeDamageBonus[af.tribeTarget] || 0) + af.value;
        continue;
      }
      if (af.statKey === "dmgRedFromTribe" && af.tribeTarget) {
        if (!result.tribeDamageReduction) result.tribeDamageReduction = {};
        result.tribeDamageReduction[af.tribeTarget] = (result.tribeDamageReduction[af.tribeTarget] || 0) + af.value;
        continue;
      }
      if (af.statKey === "bonusDmgAgainstSize" && af.sizeTarget) {
        if (!result.sizeDamageBonus) result.sizeDamageBonus = {};
        result.sizeDamageBonus[af.sizeTarget] = (result.sizeDamageBonus[af.sizeTarget] || 0) + af.value;
        continue;
      }
      if (af.statKey === "dmgRedFromSize" && af.sizeTarget) {
        if (!result.sizeDamageReduction) result.sizeDamageReduction = {};
        result.sizeDamageReduction[af.sizeTarget] = (result.sizeDamageReduction[af.sizeTarget] || 0) + af.value;
        continue;
      }
      if (af.statKey === "bonusSkillChanceElement" && af.elementTarget) {
        if (!result.elementSkillProcBonus) result.elementSkillProcBonus = {};
        result.elementSkillProcBonus[af.elementTarget] = (result.elementSkillProcBonus[af.elementTarget] || 0) + af.value;
        if (typeof af.sameElementBonus === "number" && af.sameElementBonus > 0 && af.elementTarget !== "neutral") {
          if (!result.elementSameWearerSkillProcBonus) result.elementSameWearerSkillProcBonus = {};
          result.elementSameWearerSkillProcBonus[af.elementTarget] = (result.elementSameWearerSkillProcBonus[af.elementTarget] || 0) + af.sameElementBonus;
        }
        continue;
      }
      if (af.statKey === "bonusDmgElement" && af.elementTarget) {
        if (!result.elementDamageBonus) result.elementDamageBonus = {};
        result.elementDamageBonus[af.elementTarget] = (result.elementDamageBonus[af.elementTarget] || 0) + af.value;
        continue;
      }
      if (af.statKey === "dmgRedElement" && af.elementTarget) {
        if (!result.elementDamageReduction) result.elementDamageReduction = {};
        result.elementDamageReduction[af.elementTarget] = (result.elementDamageReduction[af.elementTarget] || 0) + af.value;
        continue;
      }
      if (af.sizeTarget || af.tribeTarget || af.elementTarget) continue;
      const statKey = isAccessoryStatKey(af.statKey);
      if (statKey) {
        result[statKey] = (result[statKey] || 0) + af.value;
      }
    }
  }
  return result;
}
function isAccessoryStatKey(key) {
  const validKeys = [
    "maxHp",
    "maxSp",
    "atk",
    "def",
    "spd",
    "hit",
    "flee",
    "cri",
    "criDmg",
    "armorBreak",
    "block"
  ];
  return validKeys.includes(key) ? key : false;
}
function mergePctMap(a, b) {
  if (!a && !b) return void 0;
  const out = {};
  if (a) {
    for (const [k, v] of Object.entries(a)) {
      if (typeof v === "number") out[k] = (out[k] || 0) + v;
    }
  }
  if (b) {
    for (const [k, v] of Object.entries(b)) {
      if (typeof v === "number") out[k] = (out[k] || 0) + v;
    }
  }
  return out;
}
function combineAccessoryStats(target, source) {
  const combined = { ...target };
  for (const [k, v] of Object.entries(source)) {
    if (typeof v === "number") {
      const key = k;
      combined[key] = (combined[key] || 0) + v;
    }
  }
  if (source.activeSet2pc || target.activeSet2pc) {
    combined.activeSet2pc = Array.from(/* @__PURE__ */ new Set([...target.activeSet2pc || [], ...source.activeSet2pc || []]));
  }
  if (source.activeSet4pc || target.activeSet4pc) {
    combined.activeSet4pc = Array.from(/* @__PURE__ */ new Set([...target.activeSet4pc || [], ...source.activeSet4pc || []]));
  }
  const tribeBonus = mergePctMap(target.tribeDamageBonus, source.tribeDamageBonus);
  if (tribeBonus) combined.tribeDamageBonus = tribeBonus;
  const tribeRed = mergePctMap(target.tribeDamageReduction, source.tribeDamageReduction);
  if (tribeRed) combined.tribeDamageReduction = tribeRed;
  const sizeBonus = mergePctMap(target.sizeDamageBonus, source.sizeDamageBonus);
  if (sizeBonus) combined.sizeDamageBonus = sizeBonus;
  const sizeRed = mergePctMap(target.sizeDamageReduction, source.sizeDamageReduction);
  if (sizeRed) combined.sizeDamageReduction = sizeRed;
  const elemSkill = mergePctMap(target.elementSkillProcBonus, source.elementSkillProcBonus);
  if (elemSkill) combined.elementSkillProcBonus = elemSkill;
  const elemSameWearerSkill = mergePctMap(target.elementSameWearerSkillProcBonus, source.elementSameWearerSkillProcBonus);
  if (elemSameWearerSkill) combined.elementSameWearerSkillProcBonus = elemSameWearerSkill;
  const elemDmgBonus = mergePctMap(target.elementDamageBonus, source.elementDamageBonus);
  if (elemDmgBonus) combined.elementDamageBonus = elemDmgBonus;
  const elemDmgRed = mergePctMap(target.elementDamageReduction, source.elementDamageReduction);
  if (elemDmgRed) combined.elementDamageReduction = elemDmgRed;
  return combined;
}
function getHeroEquippedAccessories(heroId, save) {
  const result = {
    bracelet: null,
    necklace: null,
    ring_left: null,
    ring_right: null
  };
  if (!save || !save.ownedHeroes || !save.ownedHeroes[heroId]) {
    return result;
  }
  const eq = save.ownedHeroes[heroId].equippedAccessories || {};
  const accInventory = save.inventory.accessories || {};
  if (eq.bracelet && accInventory[eq.bracelet]) {
    result.bracelet = accInventory[eq.bracelet];
  }
  if (eq.necklace && accInventory[eq.necklace]) {
    result.necklace = accInventory[eq.necklace];
  }
  if (eq.ring_left && accInventory[eq.ring_left]) {
    result.ring_left = accInventory[eq.ring_left];
  }
  if (eq.ring_right && accInventory[eq.ring_right]) {
    result.ring_right = accInventory[eq.ring_right];
  }
  return result;
}
function computeActiveSetBonuses(heroEquipped) {
  const counts = {};
  for (const slot of Object.values(heroEquipped)) {
    if (slot && slot.setId) {
      counts[slot.setId] = (counts[slot.setId] || 0) + 1;
    }
  }
  const activeSets = [];
  for (const [setId, count] of Object.entries(counts)) {
    const setCfg = ACCESSORY_SETS[setId];
    if (setCfg && count >= 2) {
      activeSets.push({
        setConfig: setCfg,
        piecesCount: count,
        active2pc: count >= 2,
        active4pc: count >= 4
      });
    }
  }
  return activeSets;
}
function computeHeroEquippedAccessoryStats(heroId, save) {
  if (!save) return {};
  const equipped = getHeroEquippedAccessories(heroId, save);
  let totalStats = {};
  const heroMeta = heroes_default.heroes.find((h) => h.id === heroId);
  const heroSize = heroMeta?.size || "M";
  for (const item of Object.values(equipped)) {
    if (item) {
      const itemStats = getAccessoryTotalStats(item);
      totalStats = combineAccessoryStats(totalStats, itemStats);
      if (Array.isArray(item.enchants)) {
        for (const af of item.enchants) {
          if (af && af.sizeTarget && af.sizeTarget === heroSize) {
            const statKey = isAccessoryStatKey(af.statKey);
            if (statKey) {
              totalStats[statKey] = (totalStats[statKey] || 0) + af.value;
            }
            if (af.secondaryStatKey && af.secondaryValue) {
              const secKey = isAccessoryStatKey(af.secondaryStatKey);
              if (secKey) {
                totalStats[secKey] = (totalStats[secKey] || 0) + af.secondaryValue;
              }
            }
          }
        }
      }
    }
  }
  const activeSets = computeActiveSetBonuses(equipped);
  for (const setInfo of activeSets) {
    if (setInfo.active2pc && setInfo.setConfig.stats2pc) {
      totalStats = combineAccessoryStats(totalStats, setInfo.setConfig.stats2pc);
      if (!totalStats.activeSet2pc) totalStats.activeSet2pc = [];
      if (!totalStats.activeSet2pc.includes(setInfo.setConfig.setId)) {
        totalStats.activeSet2pc.push(setInfo.setConfig.setId);
      }
    }
    if (setInfo.active4pc && setInfo.setConfig.stats4pc) {
      totalStats = combineAccessoryStats(totalStats, setInfo.setConfig.stats4pc);
      if (!totalStats.activeSet4pc) totalStats.activeSet4pc = [];
      if (!totalStats.activeSet4pc.includes(setInfo.setConfig.setId)) {
        totalStats.activeSet4pc.push(setInfo.setConfig.setId);
      }
    }
  }
  if (totalStats.tribeDamageBonus) {
    for (const k of Object.keys(totalStats.tribeDamageBonus)) {
      totalStats.tribeDamageBonus[k] = Math.min(TRIBE_DMG_BONUS_CAP_PCT, Math.max(0, totalStats.tribeDamageBonus[k] || 0));
    }
  }
  if (totalStats.tribeDamageReduction) {
    for (const k of Object.keys(totalStats.tribeDamageReduction)) {
      totalStats.tribeDamageReduction[k] = Math.min(TRIBE_DMG_RED_CAP_PCT, Math.max(0, totalStats.tribeDamageReduction[k] || 0));
    }
  }
  if (totalStats.sizeDamageBonus) {
    for (const k of Object.keys(totalStats.sizeDamageBonus)) {
      totalStats.sizeDamageBonus[k] = Math.min(SIZE_DMG_BONUS_CAP_PCT, Math.max(0, totalStats.sizeDamageBonus[k] || 0));
    }
  }
  if (totalStats.sizeDamageReduction) {
    for (const k of Object.keys(totalStats.sizeDamageReduction)) {
      totalStats.sizeDamageReduction[k] = Math.min(SIZE_DMG_RED_CAP_PCT, Math.max(0, totalStats.sizeDamageReduction[k] || 0));
    }
  }
  if (totalStats.elementSkillProcBonus) {
    for (const k of Object.keys(totalStats.elementSkillProcBonus)) {
      totalStats.elementSkillProcBonus[k] = Math.min(ELEMENT_SKILL_CHANCE_CAP_PCT, Math.max(0, totalStats.elementSkillProcBonus[k] || 0));
    }
  }
  if (totalStats.elementSameWearerSkillProcBonus) {
    for (const k of Object.keys(totalStats.elementSameWearerSkillProcBonus)) {
      totalStats.elementSameWearerSkillProcBonus[k] = Math.min(
        ELEMENT_SAME_WEARER_SKILL_CHANCE_CAP_PCT,
        Math.max(0, totalStats.elementSameWearerSkillProcBonus[k] || 0)
      );
    }
  }
  if (totalStats.elementDamageBonus) {
    for (const k of Object.keys(totalStats.elementDamageBonus)) {
      totalStats.elementDamageBonus[k] = Math.min(ELEMENT_DMG_BONUS_CAP_PCT, Math.max(0, totalStats.elementDamageBonus[k] || 0));
    }
  }
  if (totalStats.elementDamageReduction) {
    for (const k of Object.keys(totalStats.elementDamageReduction)) {
      totalStats.elementDamageReduction[k] = Math.min(ELEMENT_DMG_RED_CAP_PCT, Math.max(0, totalStats.elementDamageReduction[k] || 0));
    }
  }
  return totalStats;
}
function computeHeroSizeEnchantModifiers(heroId, targetSize = "M", save) {
  let bonusDmg = 0;
  let dmgRed = 0;
  if (!save) return { bonusDmgMultiplier: 1, damageReductionMultiplier: 1 };
  const equipped = getHeroEquippedAccessories(heroId, save);
  for (const item of Object.values(equipped)) {
    if (!item || !Array.isArray(item.enchants)) continue;
    for (const af of item.enchants) {
      if (af.statKey === "bonusDmgAgainstSize" && af.sizeTarget === targetSize) {
        bonusDmg += af.value;
      }
      if (af.statKey === "dmgRedFromSize" && af.sizeTarget === targetSize) {
        dmgRed += af.value;
      }
    }
  }
  const cappedBonus = Math.min(SIZE_DMG_BONUS_CAP_PCT, Math.max(0, bonusDmg));
  const cappedRed = Math.min(SIZE_DMG_RED_CAP_PCT, Math.max(0, dmgRed));
  return {
    bonusDmgMultiplier: 1 + cappedBonus / 100,
    damageReductionMultiplier: Math.max(0.1, 1 - cappedRed / 100)
  };
}
function computeHeroTribeEnchantModifiers(heroId, targetTribe = "beast", save) {
  if (!save) {
    return { bonusDmgPct: 0, dmgRedPct: 0, bonusDmgMultiplier: 1, damageReductionMultiplier: 1 };
  }
  const stats = computeHeroEquippedAccessoryStats(heroId, save);
  const bonusDmgPct = Math.min(TRIBE_DMG_BONUS_CAP_PCT, Math.max(0, stats.tribeDamageBonus?.[targetTribe] || 0));
  const dmgRedPct = Math.min(TRIBE_DMG_RED_CAP_PCT, Math.max(0, stats.tribeDamageReduction?.[targetTribe] || 0));
  return {
    bonusDmgPct,
    dmgRedPct,
    bonusDmgMultiplier: 1 + bonusDmgPct / 100,
    damageReductionMultiplier: Math.max(0.1, 1 - dmgRedPct / 100)
  };
}
function createAccessoryInstance(templateIdOrTemplate, customEnhance = 0, customEnchants = []) {
  const tpl = typeof templateIdOrTemplate === "string" ? ACCESSORY_TEMPLATES[templateIdOrTemplate] : templateIdOrTemplate;
  if (!tpl) {
    throw new Error(`\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E41\u0E21\u0E48\u0E41\u0E1A\u0E1A\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E14\u0E31\u0E1A: ${templateIdOrTemplate}`);
  }
  const timestamp = Date.now();
  const randSuffix = Math.floor(Math.random() * 9e3 + 1e3);
  const instanceId = `acc_${tpl.defId}_${timestamp}_${randSuffix}`;
  return {
    instanceId,
    defId: tpl.defId,
    name: tpl.name,
    slotType: tpl.slotType,
    rarity: tpl.rarity,
    enhanceLevel: Math.max(0, Math.min(12, customEnhance)),
    baseStats: { ...tpl.baseStats },
    enchants: [...customEnchants],
    setId: tpl.setId,
    icon: tpl.icon,
    description: tpl.description,
    createdAt: timestamp
  };
}
var EquipmentManager = class _EquipmentManager {
  static instance;
  static getInstance() {
    if (!_EquipmentManager.instance) {
      _EquipmentManager.instance = new _EquipmentManager();
    }
    return _EquipmentManager.instance;
  }
  getTemplate(defId) {
    return ACCESSORY_TEMPLATES[defId];
  }
  getAllTemplates() {
    return Object.values(ACCESSORY_TEMPLATES);
  }
  getSetBonus(setId) {
    return ACCESSORY_SETS[setId];
  }
  getAllSetBonuses() {
    return Object.values(ACCESSORY_SETS);
  }
  createItem(defId, enhanceLevel = 0, enchants = []) {
    return createAccessoryInstance(defId, enhanceLevel, enchants);
  }
  getHeroEquipped(heroId, save) {
    return getHeroEquippedAccessories(heroId, save);
  }
  getHeroEquippedStats(heroId, save) {
    return computeHeroEquippedAccessoryStats(heroId, save);
  }
  getHeroSizeModifiers(heroId, targetSize, save) {
    return computeHeroSizeEnchantModifiers(heroId, targetSize, save);
  }
  getHeroTribeModifiers(heroId, targetTribe, save) {
    return computeHeroTribeEnchantModifiers(heroId, targetTribe, save);
  }
  /**
   * ตรวจสอบว่าช่องสวมใส่และประเภทเครื่องประดับเข้ากันได้หรือไม่
   */
  isValidSlotForType(slot, type) {
    if (slot === "bracelet") return type === "bracelet";
    if (slot === "necklace") return type === "necklace";
    if (slot === "ring_left" || slot === "ring_right") return type === "ring";
    return false;
  }
  /**
   * สวมใส่เครื่องประดับลงช่องของฮีโร่
   */
  equip(heroId, slot, instanceId, save) {
    if (!save.ownedHeroes[heroId]) {
      return { success: false, message: "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E40\u0E25\u0E35\u0E49\u0E22\u0E07\u0E15\u0E31\u0E27\u0E19\u0E35\u0E49\u0E43\u0E19\u0E04\u0E25\u0E31\u0E07" };
    }
    const item = save.inventory.accessories?.[instanceId];
    if (!item) {
      return { success: false, message: "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E0A\u0E34\u0E49\u0E19\u0E19\u0E35\u0E49\u0E43\u0E19\u0E04\u0E25\u0E31\u0E07" };
    }
    if (!this.isValidSlotForType(slot, item.slotType)) {
      return { success: false, message: `\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E2A\u0E27\u0E21\u0E43\u0E2A\u0E48 ${item.name} \u0E43\u0E19\u0E0A\u0E48\u0E2D\u0E07 ${slot} \u0E44\u0E14\u0E49 (\u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17\u0E44\u0E21\u0E48\u0E15\u0E23\u0E07)` };
    }
    const hero = save.ownedHeroes[heroId];
    if (!hero.equippedAccessories) {
      hero.equippedAccessories = {};
    }
    for (const otherHeroId in save.ownedHeroes) {
      const otherHero = save.ownedHeroes[otherHeroId];
      if (otherHero && otherHero.equippedAccessories) {
        for (const s of ["bracelet", "necklace", "ring_left", "ring_right"]) {
          if (otherHero.equippedAccessories[s] === instanceId) {
            delete otherHero.equippedAccessories[s];
          }
        }
      }
    }
    hero.equippedAccessories[slot] = instanceId;
    return { success: true, message: `\u0E2A\u0E27\u0E21\u0E43\u0E2A\u0E48 ${item.name} \u0E40\u0E23\u0E35\u0E22\u0E1A\u0E23\u0E49\u0E2D\u0E22\u0E41\u0E25\u0E49\u0E27` };
  }
  /**
   * ถอดเครื่องประดับออกจากช่องของฮีโร่
   */
  unequip(heroId, slot, save) {
    if (!save.ownedHeroes[heroId]) {
      return { success: false, message: "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E40\u0E25\u0E35\u0E49\u0E22\u0E07\u0E15\u0E31\u0E27\u0E19\u0E35\u0E49\u0E43\u0E19\u0E04\u0E25\u0E31\u0E07" };
    }
    const hero = save.ownedHeroes[heroId];
    if (!hero.equippedAccessories || !hero.equippedAccessories[slot]) {
      return { success: false, message: "\u0E44\u0E21\u0E48\u0E21\u0E35\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E2A\u0E27\u0E21\u0E43\u0E2A\u0E48\u0E2D\u0E22\u0E39\u0E48\u0E43\u0E19\u0E0A\u0E48\u0E2D\u0E07\u0E19\u0E35\u0E49" };
    }
    delete hero.equippedAccessories[slot];
    return { success: true, message: "\u0E16\u0E2D\u0E14\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E40\u0E23\u0E35\u0E22\u0E1A\u0E23\u0E49\u0E2D\u0E22\u0E41\u0E25\u0E49\u0E27" };
  }
  /**
   * ถอดเครื่องประดับทั้งหมดทุกช่องออกจากสัตว์เลี้ยง
   */
  unequipAll(heroId, save) {
    if (!save.ownedHeroes[heroId]) {
      return { success: false, unequippedCount: 0, message: "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E40\u0E25\u0E35\u0E49\u0E22\u0E07\u0E15\u0E31\u0E27\u0E19\u0E35\u0E49\u0E43\u0E19\u0E04\u0E25\u0E31\u0E07" };
    }
    const hero = save.ownedHeroes[heroId];
    if (!hero.equippedAccessories) {
      return { success: true, unequippedCount: 0, message: "\u0E44\u0E21\u0E48\u0E21\u0E35\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E17\u0E35\u0E48\u0E2A\u0E27\u0E21\u0E43\u0E2A\u0E48\u0E2D\u0E22\u0E39\u0E48" };
    }
    let count = 0;
    const slots = ["bracelet", "necklace", "ring_left", "ring_right"];
    for (const slot of slots) {
      if (hero.equippedAccessories[slot]) {
        delete hero.equippedAccessories[slot];
        count++;
      }
    }
    return {
      success: true,
      unequippedCount: count,
      message: count > 0 ? `\u0E16\u0E2D\u0E14\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14 ${count} \u0E0A\u0E34\u0E49\u0E19\u0E40\u0E23\u0E35\u0E22\u0E1A\u0E23\u0E49\u0E2D\u0E22\u0E41\u0E25\u0E49\u0E27` : "\u0E44\u0E21\u0E48\u0E21\u0E35\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E17\u0E35\u0E48\u0E2A\u0E27\u0E21\u0E43\u0E2A\u0E48\u0E2D\u0E22\u0E39\u0E48"
    };
  }
  /**
   * สลับแหวนซ้ายและขวา
   */
  swapRings(heroId, save) {
    if (!save.ownedHeroes[heroId]) {
      return { success: false, message: "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E40\u0E25\u0E35\u0E49\u0E22\u0E07\u0E15\u0E31\u0E27\u0E19\u0E35\u0E49\u0E43\u0E19\u0E04\u0E25\u0E31\u0E07" };
    }
    const hero = save.ownedHeroes[heroId];
    if (!hero.equippedAccessories) {
      hero.equippedAccessories = {};
    }
    const left = hero.equippedAccessories.ring_left;
    const right = hero.equippedAccessories.ring_right;
    if (!left && !right) {
      return { success: false, message: "\u0E44\u0E21\u0E48\u0E21\u0E35\u0E41\u0E2B\u0E27\u0E19\u0E43\u0E19\u0E0A\u0E48\u0E2D\u0E07\u0E0B\u0E49\u0E32\u0E22\u0E2B\u0E23\u0E37\u0E2D\u0E02\u0E27\u0E32\u0E43\u0E2B\u0E49\u0E2A\u0E25\u0E31\u0E1A" };
    }
    if (left) hero.equippedAccessories.ring_right = left;
    else delete hero.equippedAccessories.ring_right;
    if (right) hero.equippedAccessories.ring_left = right;
    else delete hero.equippedAccessories.ring_left;
    return { success: true, message: "\u0E2A\u0E25\u0E31\u0E1A\u0E41\u0E2B\u0E27\u0E19\u0E0B\u0E49\u0E32\u0E22-\u0E02\u0E27\u0E32\u0E40\u0E23\u0E35\u0E22\u0E1A\u0E23\u0E49\u0E2D\u0E22\u0E41\u0E25\u0E49\u0E27" };
  }
  /**
   * สลับเซ็ตเครื่องประดับทั้งหมดระหว่างฮีโร่สองตัว (Zero-Friction Loadout Swap)
   * ไม่มีค่าใช้จ่าย (0 Gold, 0 Crystals)
   */
  swapHeroLoadouts(heroAId, heroBId, save) {
    if (!save.ownedHeroes[heroAId] || !save.ownedHeroes[heroBId]) {
      return { success: false, heroACount: 0, heroBCount: 0, message: "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E40\u0E25\u0E35\u0E49\u0E22\u0E07\u0E15\u0E31\u0E27\u0E43\u0E14\u0E15\u0E31\u0E27\u0E2B\u0E19\u0E36\u0E48\u0E07\u0E43\u0E19\u0E04\u0E25\u0E31\u0E07" };
    }
    if (heroAId === heroBId) {
      return { success: false, heroACount: 0, heroBCount: 0, message: "\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E2A\u0E25\u0E31\u0E1A\u0E2D\u0E38\u0E1B\u0E01\u0E23\u0E13\u0E4C\u0E01\u0E31\u0E1A\u0E15\u0E31\u0E27\u0E40\u0E2D\u0E07\u0E44\u0E14\u0E49" };
    }
    const heroA = save.ownedHeroes[heroAId];
    const heroB = save.ownedHeroes[heroBId];
    const loadoutA = { ...heroA.equippedAccessories || {} };
    const loadoutB = { ...heroB.equippedAccessories || {} };
    const slots = ["bracelet", "necklace", "ring_left", "ring_right"];
    const countA = slots.filter((s) => loadoutA[s]).length;
    const countB = slots.filter((s) => loadoutB[s]).length;
    if (countA === 0 && countB === 0) {
      return { success: false, heroACount: 0, heroBCount: 0, message: "\u0E17\u0E31\u0E49\u0E07\u0E2A\u0E2D\u0E07\u0E15\u0E31\u0E27\u0E44\u0E21\u0E48\u0E21\u0E35\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E17\u0E35\u0E48\u0E2A\u0E27\u0E21\u0E43\u0E2A\u0E48\u0E2D\u0E22\u0E39\u0E48" };
    }
    heroA.equippedAccessories = loadoutB;
    heroB.equippedAccessories = loadoutA;
    const heroAName = HERO_NAME_MAP.get(heroAId) || heroAId;
    const heroBName = HERO_NAME_MAP.get(heroBId) || heroBId;
    return {
      success: true,
      heroACount: countA,
      heroBCount: countB,
      message: `\u0E2A\u0E25\u0E31\u0E1A\u0E40\u0E0B\u0E47\u0E15\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E23\u0E30\u0E2B\u0E27\u0E48\u0E32\u0E07 ${heroAName} (${countA} \u0E0A\u0E34\u0E49\u0E19) \u0E41\u0E25\u0E30 ${heroBName} (${countB} \u0E0A\u0E34\u0E49\u0E19) \u0E40\u0E23\u0E35\u0E22\u0E1A\u0E23\u0E49\u0E2D\u0E22\u0E41\u0E25\u0E49\u0E27 (\u0E1F\u0E23\u0E35 0 Gold)`
    };
  }
  /**
   * โยกย้ายเครื่องประดับทั้งหมดจากฮีโร่ต้นทางไปยังฮีโร่ปลายทาง (Zero-Friction Gear Transfer)
   * หากฮีโร่ปลายทางมีอุปกรณ์อยู่แล้ว ระบบจะทำการสลับชุดอุปกรณ์ให้โดยอัตโนมัติ
   */
  transferAllAccessories(fromHeroId, toHeroId, save) {
    if (!save.ownedHeroes[fromHeroId] || !save.ownedHeroes[toHeroId]) {
      return { success: false, transferredCount: 0, isSwapped: false, message: "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E40\u0E25\u0E35\u0E49\u0E22\u0E07\u0E15\u0E31\u0E27\u0E43\u0E14\u0E15\u0E31\u0E27\u0E2B\u0E19\u0E36\u0E48\u0E07\u0E43\u0E19\u0E04\u0E25\u0E31\u0E07" };
    }
    if (fromHeroId === toHeroId) {
      return { success: false, transferredCount: 0, isSwapped: false, message: "\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E42\u0E22\u0E01\u0E22\u0E49\u0E32\u0E22\u0E2D\u0E38\u0E1B\u0E01\u0E23\u0E13\u0E4C\u0E43\u0E2B\u0E49\u0E15\u0E31\u0E27\u0E40\u0E2D\u0E07\u0E44\u0E14\u0E49" };
    }
    const fromHero = save.ownedHeroes[fromHeroId];
    const toHero = save.ownedHeroes[toHeroId];
    const loadoutFrom = { ...fromHero.equippedAccessories || {} };
    const loadoutTo = { ...toHero.equippedAccessories || {} };
    const slots = ["bracelet", "necklace", "ring_left", "ring_right"];
    const fromCount = slots.filter((s) => loadoutFrom[s]).length;
    const toCount = slots.filter((s) => loadoutTo[s]).length;
    if (fromCount === 0) {
      return { success: false, transferredCount: 0, isSwapped: false, message: "\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E40\u0E25\u0E35\u0E49\u0E22\u0E07\u0E15\u0E49\u0E19\u0E17\u0E32\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E43\u0E2B\u0E49\u0E42\u0E22\u0E01\u0E22\u0E49\u0E32\u0E22" };
    }
    const fromName = HERO_NAME_MAP.get(fromHeroId) || fromHeroId;
    const toName = HERO_NAME_MAP.get(toHeroId) || toHeroId;
    if (toCount > 0) {
      fromHero.equippedAccessories = loadoutTo;
      toHero.equippedAccessories = loadoutFrom;
      return {
        success: true,
        transferredCount: fromCount,
        isSwapped: true,
        message: `\u0E2A\u0E25\u0E31\u0E1A\u0E40\u0E0B\u0E47\u0E15\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E23\u0E30\u0E2B\u0E27\u0E48\u0E32\u0E07 ${fromName} (${fromCount} \u0E0A\u0E34\u0E49\u0E19) \u0E41\u0E25\u0E30 ${toName} (${toCount} \u0E0A\u0E34\u0E49\u0E19) \u0E40\u0E23\u0E35\u0E22\u0E1A\u0E23\u0E49\u0E2D\u0E22\u0E41\u0E25\u0E49\u0E27 (\u0E1F\u0E23\u0E35 0 Gold)`
      };
    } else {
      toHero.equippedAccessories = loadoutFrom;
      fromHero.equippedAccessories = {};
      return {
        success: true,
        transferredCount: fromCount,
        isSwapped: false,
        message: `\u0E42\u0E22\u0E01\u0E22\u0E49\u0E32\u0E22\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E17\u0E31\u0E49\u0E07 ${fromCount} \u0E0A\u0E34\u0E49\u0E19\u0E08\u0E32\u0E01 ${fromName} \u0E44\u0E1B\u0E22\u0E31\u0E07 ${toName} \u0E40\u0E23\u0E35\u0E22\u0E1A\u0E23\u0E49\u0E2D\u0E22\u0E41\u0E25\u0E49\u0E27 (\u0E1F\u0E23\u0E35 0 Gold)`
      };
    }
  }
  /**
   * คำนวณคะแนนประสิทธิภาพของไอเทม (Item Score) สำหรับจัดเรียงและ Auto-Equip
   */
  calculateItemScore(item) {
    const rarityWeights = {
      SS: 4e3,
      S: 3e3,
      A: 2e3,
      B: 1e3
    };
    let score = rarityWeights[item.rarity] || 0;
    score += (item.enhanceLevel || 0) * 120;
    const stats = getAccessoryTotalStats(item);
    score += (stats.maxHp || 0) * 0.2;
    score += (stats.maxSp || 0) * 0.5;
    score += (stats.atk || 0) * 2;
    score += (stats.def || 0) * 1.5;
    score += (stats.spd || 0) * 3;
    score += (stats.cri || 0) * 5;
    score += (stats.criDmg || 0) * 3;
    score += (stats.armorBreak || 0) * 4;
    score += (stats.block || 0) * 4;
    score += (stats.hit || 0) * 2;
    score += (stats.flee || 0) * 2;
    if (stats.tribeDamageBonus) {
      for (const v of Object.values(stats.tribeDamageBonus)) score += (v || 0) * 4;
    }
    if (stats.tribeDamageReduction) {
      for (const v of Object.values(stats.tribeDamageReduction)) score += (v || 0) * 4;
    }
    if (stats.sizeDamageBonus) {
      for (const v of Object.values(stats.sizeDamageBonus)) score += (v || 0) * 4;
    }
    if (stats.sizeDamageReduction) {
      for (const v of Object.values(stats.sizeDamageReduction)) score += (v || 0) * 4;
    }
    if (item.setId) score += 200;
    return Math.round(score);
  }
  /**
   * ดึงรายการเครื่องประดับทั้งหมดในคลังที่สามารถสวมใส่ในช่องที่กำหนดได้
   * พร้อมข้อมูลว่าสวมใส่อยู่ในช่องนี้ หรือตัวละครอื่น พร้อมจัดเรียงตามลำดับความเหมาะสม
   */
  getEquippableItemsForSlot(slot, currentHeroId, save) {
    const accessories = save.inventory.accessories || {};
    const results = [];
    const equippedMap = /* @__PURE__ */ new Map();
    if (save.ownedHeroes) {
      for (const [hId, hData] of Object.entries(save.ownedHeroes)) {
        if (!hData || !hData.equippedAccessories) continue;
        const heroName = HERO_NAME_MAP.get(hId) || hId;
        for (const s of ["bracelet", "necklace", "ring_left", "ring_right"]) {
          const instId = hData.equippedAccessories[s];
          if (instId) {
            equippedMap.set(instId, { heroId: hId, heroName, slot: s });
          }
        }
      }
    }
    for (const item of Object.values(accessories)) {
      if (!item) continue;
      if (!this.isValidSlotForType(slot, item.slotType)) continue;
      const eqInfo = equippedMap.get(item.instanceId);
      const isEquippedInThisSlot = Boolean(eqInfo && eqInfo.heroId === currentHeroId && eqInfo.slot === slot);
      const isEquippedInOtherSlot = Boolean(eqInfo && eqInfo.heroId === currentHeroId && eqInfo.slot !== slot);
      results.push({
        item,
        isEquippedInThisSlot,
        isEquippedInOtherSlot,
        equippedHeroId: eqInfo?.heroId,
        equippedHeroName: eqInfo?.heroName,
        equippedSlot: eqInfo?.slot,
        score: this.calculateItemScore(item)
      });
    }
    results.sort((a, b) => {
      if (a.isEquippedInThisSlot && !b.isEquippedInThisSlot) return -1;
      if (!a.isEquippedInThisSlot && b.isEquippedInThisSlot) return 1;
      const aFree = !a.equippedHeroId;
      const bFree = !b.equippedHeroId;
      if (aFree && !bFree) return -1;
      if (!aFree && bFree) return 1;
      if (b.score !== a.score) return b.score - a.score;
      if (b.item.enhanceLevel !== a.item.enhanceLevel) return b.item.enhanceLevel - a.item.enhanceLevel;
      return (b.item.createdAt || 0) - (a.item.createdAt || 0);
    });
    return results;
  }
  /**
   * ตรวจสอบช่องอุปกรณ์ที่ยังว่างอยู่ของสัตว์เลี้ยงตัวหนึ่ง ว่ามีเครื่องประดับว่าง (ยังไม่มีตัวอื่นสวมใส่)
   * ที่ตรงประเภทพร้อมสวมใส่กี่ช่อง (ใช้แสดงจุดแดงแจ้งเตือนและจำนวนบนปุ่มสวมใส่ด่วน)
   */
  getHeroEmptySlotAlertInfo(heroId, save) {
    const slots = ["bracelet", "necklace", "ring_left", "ring_right"];
    const freeCountBySlot = {
      bracelet: 0,
      necklace: 0,
      ring_left: 0,
      ring_right: 0
    };
    const hero = save.ownedHeroes?.[heroId];
    if (!hero) {
      return { totalEmptySlots: 0, equippableSlots: [], freeCountBySlot, fillableSlotCount: 0 };
    }
    const equippedInstanceIds = /* @__PURE__ */ new Set();
    for (const h of Object.values(save.ownedHeroes || {})) {
      if (h?.equippedAccessories) {
        for (const s of slots) {
          const instId = h.equippedAccessories[s];
          if (instId) equippedInstanceIds.add(instId);
        }
      }
    }
    const freeByType = { bracelet: 0, necklace: 0, ring: 0 };
    for (const item of Object.values(save.inventory?.accessories || {})) {
      if (item && !equippedInstanceIds.has(item.instanceId)) {
        freeByType[item.slotType] = (freeByType[item.slotType] || 0) + 1;
      }
    }
    const emptySlots = slots.filter((s) => !hero.equippedAccessories?.[s]);
    const equippableSlots = [];
    for (const s of emptySlots) {
      const reqType = s === "bracelet" ? "bracelet" : s === "necklace" ? "necklace" : "ring";
      const cnt = freeByType[reqType] || 0;
      freeCountBySlot[s] = cnt;
      if (cnt > 0) {
        equippableSlots.push(s);
      }
    }
    let fillableSlotCount = 0;
    if (!hero.equippedAccessories?.bracelet && freeByType.bracelet > 0) fillableSlotCount += 1;
    if (!hero.equippedAccessories?.necklace && freeByType.necklace > 0) fillableSlotCount += 1;
    const emptyRingSlots = (!hero.equippedAccessories?.ring_left ? 1 : 0) + (!hero.equippedAccessories?.ring_right ? 1 : 0);
    fillableSlotCount += Math.min(emptyRingSlots, freeByType.ring);
    return {
      totalEmptySlots: emptySlots.length,
      equippableSlots,
      freeCountBySlot,
      fillableSlotCount
    };
  }
  /**
   * ตรวจสอบว่ามีสัตว์เลี้ยงในทีมหลัก (1v1 หรือ 2v2) ตัวใดที่มีช่องอุปกรณ์ว่างและมีของว่างในคลังพร้อมสวมใส่หรือไม่
   */
  hasAnyActiveTeamEquippableEmptySlot(save) {
    const activeIds = new Set(
      [
        save.activeTeam1v1?.mainHeroId,
        save.activeTeam1v1?.backupHeroId,
        save.activeTeam2v2?.slot0?.heroId,
        save.activeTeam2v2?.slot1?.heroId
      ].filter((id) => Boolean(id && save.ownedHeroes?.[id]))
    );
    for (const heroId of activeIds) {
      if (this.getHeroEmptySlotAlertInfo(heroId, save).fillableSlotCount > 0) {
        return true;
      }
    }
    return false;
  }
  /**
   * ติดตั้งเครื่องประดับอัตโนมัติ (Auto-Equip): ค้นหาเครื่องประดับที่ดีที่สุดในคลังที่ยังว่างอยู่มาใส่ในช่องที่ยังว่าง
   */
  autoEquip(heroId, save) {
    if (!save.ownedHeroes[heroId]) {
      return { success: false, equippedCount: 0, message: "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E40\u0E25\u0E35\u0E49\u0E22\u0E07\u0E15\u0E31\u0E27\u0E19\u0E35\u0E49\u0E43\u0E19\u0E04\u0E25\u0E31\u0E07" };
    }
    const hero = save.ownedHeroes[heroId];
    if (!hero.equippedAccessories) {
      hero.equippedAccessories = {};
    }
    const slots = ["bracelet", "necklace", "ring_left", "ring_right"];
    const emptySlots = slots.filter((s) => !hero.equippedAccessories?.[s]);
    if (emptySlots.length === 0) {
      return { success: false, equippedCount: 0, message: "\u0E2A\u0E27\u0E21\u0E43\u0E2A\u0E48\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E04\u0E23\u0E1A\u0E17\u0E31\u0E49\u0E07 4 \u0E0A\u0E48\u0E2D\u0E07\u0E41\u0E25\u0E49\u0E27" };
    }
    const equippedInstanceIds = /* @__PURE__ */ new Set();
    for (const h of Object.values(save.ownedHeroes)) {
      if (h && h.equippedAccessories) {
        for (const s of slots) {
          const instId = h.equippedAccessories[s];
          if (instId) equippedInstanceIds.add(instId);
        }
      }
    }
    let equippedCount = 0;
    const usedInThisPass = /* @__PURE__ */ new Set();
    for (const slot of emptySlots) {
      const candidates = [];
      for (const item of Object.values(save.inventory.accessories || {})) {
        if (!item) continue;
        if (equippedInstanceIds.has(item.instanceId) || usedInThisPass.has(item.instanceId)) continue;
        if (this.isValidSlotForType(slot, item.slotType)) {
          candidates.push(item);
        }
      }
      if (candidates.length > 0) {
        candidates.sort((a, b) => this.calculateItemScore(b) - this.calculateItemScore(a));
        const best = candidates[0];
        hero.equippedAccessories[slot] = best.instanceId;
        usedInThisPass.add(best.instanceId);
        equippedInstanceIds.add(best.instanceId);
        equippedCount++;
      }
    }
    if (equippedCount === 0) {
      return {
        success: false,
        equippedCount: 0,
        message: "\u0E44\u0E21\u0E48\u0E21\u0E35\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E27\u0E48\u0E32\u0E07\u0E43\u0E19\u0E04\u0E25\u0E31\u0E07\u0E17\u0E35\u0E48\u0E15\u0E23\u0E07\u0E01\u0E31\u0E1A\u0E0A\u0E48\u0E2D\u0E07\u0E27\u0E48\u0E32\u0E07"
      };
    }
    return {
      success: true,
      equippedCount,
      message: `\u0E15\u0E34\u0E14\u0E15\u0E31\u0E49\u0E07\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E2D\u0E31\u0E15\u0E42\u0E19\u0E21\u0E31\u0E15\u0E34\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 ${equippedCount} \u0E0A\u0E48\u0E2D\u0E07`
    };
  }
  /**
   * ดึงรายการเซ็ตโบนัสที่เปิดใช้งานสำหรับสัตว์เลี้ยง
   */
  getHeroActiveSetBonuses(heroId, save) {
    const equipped = this.getHeroEquipped(heroId, save);
    const counts = {};
    for (const slotItem of Object.values(equipped)) {
      if (slotItem && slotItem.setId) {
        counts[slotItem.setId] = (counts[slotItem.setId] || 0) + 1;
      }
    }
    const result = [];
    for (const [setId, count] of Object.entries(counts)) {
      const cfg = ACCESSORY_SETS[setId];
      if (cfg) {
        result.push({
          setId,
          config: cfg,
          count,
          active2pc: count >= 2,
          active4pc: count >= 4
        });
      }
    }
    return result;
  }
  // ============================================================================
  // Phase 3: เวิร์กช็อปตีบวก เสริมพลัง และลงอาคม (Enhance & Enchant Workshop)
  // ============================================================================
  /**
   * คำนวณค่าใช้จ่ายและอัตราความสำเร็จในการเสริมพลัง (+1 ถึง +12)
   */
  getEnhanceCostAndRate(item) {
    return getEnhanceCostAndRate(item);
  }
  /**
   * ดำเนินการเสริมพลังเครื่องประดับ (+1 ถึง +12) พร้อมจุดปลอดภัยและระบบ Pity Stack
   */
  enhance(instanceId, save, options) {
    return enhanceAccessory(instanceId, save, options);
  }
  enhanceAccessory(instanceId, save, options) {
    return enhanceAccessory(instanceId, save, options);
  }
  /**
   * ดึงค่าใช้จ่ายในการลงอาคมสลักมนตราตามระดับความหายาก
   */
  getEnchantCost(rarity) {
    return getEnchantCost(rarity);
  }
  /**
   * คำนวณจำนวนช่องสลักมนตราที่ปลดล็อกตามระดับเสริมพลัง (+0..+12)
   */
  getMaxEnchantSlots(enhanceLevel) {
    return getMaxEnchantSlots(enhanceLevel);
  }
  /**
   * คำนวณระดับเสริมพลังเป้าหมายถัดไปที่จะปลดล็อกช่องมนตราเพิ่ม
   */
  getNextEnchantMilestone(enhanceLevel) {
    return getNextEnchantMilestone(enhanceLevel);
  }
  /**
   * สุ่มออปชั่นรอง (Enchant Affixes) ตามกฎของเกรดไอเทม และ Slot Affinity
   */
  rollEnchantAffixes(rarity, existingLockedAffixes = [], slotType, targetSlotCount) {
    return rollEnchantAffixes(rarity, existingLockedAffixes, slotType, targetSlotCount);
  }
  /**
   * ลงอาคม/รีโรลออปชั่นรองใหม่ให้กับเครื่องประดับ (รองรับการล็อกออปชั่นรอง)
   */
  enchant(instanceId, save, options) {
    return enchantAccessory(instanceId, save, options);
  }
  enchantAccessory(instanceId, save, options) {
    return enchantAccessory(instanceId, save, options);
  }
  /**
   * คำนวณวัตถุดิบและทรัพยากรที่จะได้รับจากการย่อยสลาย
   */
  getSalvageYield(item) {
    return getSalvageYield(item);
  }
  /**
   * ย่อยสลายเครื่องประดับ 1 ชิ้น คืนเป็นเหรียญทอง หินเสริมพลัง และผงมนตรา
   */
  salvage(instanceId, save, options) {
    return salvageAccessory(instanceId, save, options);
  }
  salvageAccessory(instanceId, save, options) {
    return salvageAccessory(instanceId, save, options);
  }
  /**
   * ย่อยสลายเครื่องประดับแบบกลุ่ม (Batch Salvage) โดยข้ามไอเทมที่ถูกล็อกโดยอัตโนมัติ
   */
  batchSalvage(instanceIds, save) {
    return batchSalvageAccessories(instanceIds, save);
  }
  batchSalvageAccessories(instanceIds, save) {
    return batchSalvageAccessories(instanceIds, save);
  }
};
var ENHANCE_BASE_RATES = {
  0: 1,
  // +0 -> +1: 100%
  1: 1,
  // +1 -> +2: 100%
  2: 1,
  // +2 -> +3: 100%
  3: 0.85,
  // +3 -> +4: 85%
  4: 0.7,
  // +4 -> +5: 70%
  5: 0.6,
  // +5 -> +6: 60%
  6: 0.5,
  // +6 -> +7: 50%
  7: 0.4,
  // +7 -> +8: 40%
  8: 0.3,
  // +8 -> +9: 30%
  9: 0.25,
  // +9 -> +10: 25%
  10: 0.2,
  // +10 -> +11: 20%
  11: 0.15
  // +11 -> +12: 15%
};
var ENHANCE_SAFETY_CHECKPOINTS = [3, 6, 9];
function getEnhanceCostAndRate(item) {
  const currentLevel = Math.max(0, Math.min(12, item.enhanceLevel || 0));
  if (currentLevel >= 12) {
    return {
      currentLevel: 12,
      targetLevel: 12,
      baseSuccessRate: 0,
      pityBonusRate: 0,
      effectiveSuccessRate: 0,
      goldCost: 0,
      stonesCost: 0,
      safetyCheckpoint: 9,
      isMaxLevel: true
    };
  }
  const targetLevel = currentLevel + 1;
  const baseSuccessRate = ENHANCE_BASE_RATES[currentLevel] ?? 0.15;
  const pityBonusRate = item.pityBonusRate || 0;
  const effectiveSuccessRate = Math.min(1, baseSuccessRate + pityBonusRate);
  let stonesCost = 1;
  if (currentLevel >= 9) {
    stonesCost = item.rarity === "SS" ? 8 : item.rarity === "S" ? 6 : 5;
  } else if (currentLevel >= 6) {
    stonesCost = item.rarity === "SS" ? 5 : item.rarity === "S" ? 4 : 3;
  } else if (currentLevel >= 3) {
    stonesCost = item.rarity === "SS" ? 3 : 2;
  }
  const baseGold = item.rarity === "SS" ? 320 : item.rarity === "S" ? 200 : item.rarity === "A" ? 100 : 50;
  const goldCost = Math.round(baseGold * (1 + currentLevel * 0.45));
  const safetyCheckpoint = currentLevel >= 9 ? 9 : currentLevel >= 6 ? 6 : currentLevel >= 3 ? 3 : 0;
  return {
    currentLevel,
    targetLevel,
    baseSuccessRate,
    pityBonusRate,
    effectiveSuccessRate,
    goldCost,
    stonesCost,
    safetyCheckpoint,
    isMaxLevel: false
  };
}
function enhanceAccessory(instanceId, save, options) {
  const item = save.inventory.accessories?.[instanceId];
  if (!item) {
    return {
      success: false,
      error: "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E0A\u0E34\u0E49\u0E19\u0E19\u0E35\u0E49\u0E43\u0E19\u0E04\u0E25\u0E31\u0E07",
      previousLevel: 0,
      newLevel: 0,
      dropped: false,
      safetyProtected: false,
      pityBonusRate: 0,
      message: "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E0A\u0E34\u0E49\u0E19\u0E19\u0E35\u0E49\u0E43\u0E19\u0E04\u0E25\u0E31\u0E07"
    };
  }
  const prevLevel = item.enhanceLevel || 0;
  if (prevLevel >= 12) {
    return {
      success: false,
      error: "\u0E44\u0E2D\u0E40\u0E17\u0E21\u0E40\u0E2A\u0E23\u0E34\u0E21\u0E1E\u0E25\u0E31\u0E07\u0E16\u0E36\u0E07\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E2A\u0E39\u0E07\u0E2A\u0E38\u0E14 (+12) \u0E41\u0E25\u0E49\u0E27",
      previousLevel: prevLevel,
      newLevel: prevLevel,
      dropped: false,
      safetyProtected: true,
      pityBonusRate: 0,
      message: "\u0E44\u0E2D\u0E40\u0E17\u0E21\u0E40\u0E2A\u0E23\u0E34\u0E21\u0E1E\u0E25\u0E31\u0E07\u0E16\u0E36\u0E07\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E2A\u0E39\u0E07\u0E2A\u0E38\u0E14 (+12) \u0E41\u0E25\u0E49\u0E27 \u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E40\u0E2A\u0E23\u0E34\u0E21\u0E1E\u0E25\u0E31\u0E07\u0E15\u0E48\u0E2D\u0E44\u0E14\u0E49"
    };
  }
  const costInfo = getEnhanceCostAndRate(item);
  const inv = save.inventory;
  if (inv.gold < costInfo.goldCost) {
    return {
      success: false,
      error: `\u0E40\u0E2B\u0E23\u0E35\u0E22\u0E0D\u0E17\u0E2D\u0E07\u0E44\u0E21\u0E48\u0E40\u0E1E\u0E35\u0E22\u0E07\u0E1E\u0E2D (\u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23 ${costInfo.goldCost.toLocaleString()} Gold, \u0E21\u0E35 ${inv.gold.toLocaleString()} Gold)`,
      previousLevel: prevLevel,
      newLevel: prevLevel,
      dropped: false,
      safetyProtected: false,
      pityBonusRate: item.pityBonusRate || 0,
      message: `\u0E40\u0E2B\u0E23\u0E35\u0E22\u0E0D\u0E17\u0E2D\u0E07\u0E44\u0E21\u0E48\u0E40\u0E1E\u0E35\u0E22\u0E07\u0E1E\u0E2D (\u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23 ${costInfo.goldCost.toLocaleString()} Gold)`
    };
  }
  if ((inv.enhanceStones || 0) < costInfo.stonesCost) {
    return {
      success: false,
      error: `\u0E2B\u0E34\u0E19\u0E40\u0E2A\u0E23\u0E34\u0E21\u0E1E\u0E25\u0E31\u0E07\u0E44\u0E21\u0E48\u0E40\u0E1E\u0E35\u0E22\u0E07\u0E1E\u0E2D (\u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23 ${costInfo.stonesCost} \u0E01\u0E49\u0E2D\u0E19, \u0E21\u0E35 ${inv.enhanceStones || 0} \u0E01\u0E49\u0E2D\u0E19)`,
      previousLevel: prevLevel,
      newLevel: prevLevel,
      dropped: false,
      safetyProtected: false,
      pityBonusRate: item.pityBonusRate || 0,
      message: `\u0E2B\u0E34\u0E19\u0E40\u0E2A\u0E23\u0E34\u0E21\u0E1E\u0E25\u0E31\u0E07\u0E44\u0E21\u0E48\u0E40\u0E1E\u0E35\u0E22\u0E07\u0E1E\u0E2D (\u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23 ${costInfo.stonesCost} \u0E01\u0E49\u0E2D\u0E19)`
    };
  }
  inv.gold -= costInfo.goldCost;
  inv.enhanceStones = (inv.enhanceStones || 0) - costInfo.stonesCost;
  const roll = Math.random();
  const isSuccess = options?.forceSuccess ? true : options?.forceFail ? false : roll < costInfo.effectiveSuccessRate;
  if (isSuccess) {
    item.enhanceLevel = prevLevel + 1;
    item.pityBonusRate = 0;
    return {
      success: true,
      previousLevel: prevLevel,
      newLevel: item.enhanceLevel,
      dropped: false,
      safetyProtected: false,
      pityBonusRate: 0,
      cost: { gold: costInfo.goldCost, stones: costInfo.stonesCost },
      message: `\u{1F389} \u0E40\u0E2A\u0E23\u0E34\u0E21\u0E1E\u0E25\u0E31\u0E07\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08! ${item.name} \u0E40\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E40\u0E1B\u0E47\u0E19 +${item.enhanceLevel}`
    };
  } else {
    item.pityBonusRate = (item.pityBonusRate || 0) + 0.05;
    const checkpoint = prevLevel >= 9 ? 9 : prevLevel >= 6 ? 6 : prevLevel >= 3 ? 3 : 0;
    const newLvl = Math.max(checkpoint, prevLevel - 1);
    const dropped = newLvl < prevLevel;
    const safetyProtected = prevLevel === checkpoint || dropped && newLvl === checkpoint;
    item.enhanceLevel = newLvl;
    const pityPercent = Math.round((item.pityBonusRate || 0) * 100);
    const safetyMsg = safetyProtected ? ` (\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E01\u0E32\u0E23\u0E04\u0E38\u0E49\u0E21\u0E04\u0E23\u0E2D\u0E07\u0E42\u0E14\u0E22\u0E08\u0E38\u0E14\u0E1B\u0E25\u0E2D\u0E14\u0E20\u0E31\u0E22 +${checkpoint} \u0E23\u0E30\u0E14\u0E31\u0E1A\u0E44\u0E21\u0E48\u0E25\u0E14)` : dropped ? ` (\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E25\u0E14\u0E25\u0E07\u0E40\u0E2B\u0E25\u0E37\u0E2D +${newLvl})` : "";
    return {
      success: false,
      previousLevel: prevLevel,
      newLevel: newLvl,
      dropped,
      safetyProtected,
      pityBonusRate: item.pityBonusRate,
      cost: { gold: costInfo.goldCost, stones: costInfo.stonesCost },
      message: `\u{1F494} \u0E40\u0E2A\u0E23\u0E34\u0E21\u0E1E\u0E25\u0E31\u0E07\u0E25\u0E49\u0E21\u0E40\u0E2B\u0E25\u0E27!${safetyMsg} \u0E2A\u0E30\u0E2A\u0E21 Pity \u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 +5% (\u0E2A\u0E30\u0E2A\u0E21\u0E23\u0E27\u0E21: +${pityPercent}%)`
    };
  }
}
function getEnchantCost(rarity, lockedCount = 0) {
  let baseGold = 80;
  let baseDust = 5;
  switch (rarity) {
    case "SS":
      baseGold = 800;
      baseDust = 35;
      break;
    case "S":
      baseGold = 450;
      baseDust = 20;
      break;
    case "A":
      baseGold = 200;
      baseDust = 10;
      break;
    case "B":
    default:
      baseGold = 80;
      baseDust = 5;
      break;
  }
  const extraGold = Math.max(0, lockedCount) * (rarity === "SS" ? 300 : rarity === "S" ? 200 : 100);
  const extraDust = Math.max(0, lockedCount) * (rarity === "SS" ? 15 : rarity === "S" ? 10 : 5);
  return {
    goldCost: baseGold + extraGold,
    dustCost: baseDust + extraDust
  };
}
function getMaxEnchantSlots(enhanceLevel) {
  const lvl = Math.max(0, Math.floor(enhanceLevel || 0));
  if (lvl >= 12) return 4;
  if (lvl >= 9) return 3;
  if (lvl >= 6) return 2;
  if (lvl >= 3) return 1;
  return 0;
}
function getNextEnchantMilestone(enhanceLevel) {
  const lvl = Math.max(0, Math.floor(enhanceLevel || 0));
  if (lvl >= 12) return null;
  if (lvl >= 9) return { nextLevel: 12, nextSlots: 4 };
  if (lvl >= 6) return { nextLevel: 9, nextSlots: 3 };
  if (lvl >= 3) return { nextLevel: 6, nextSlots: 2 };
  return { nextLevel: 3, nextSlots: 1 };
}
var TRIBE_AFFIX_TITLES = {
  predator: {
    atkName: "\u0E1E\u0E23\u0E32\u0E19\u0E2A\u0E22\u0E1A\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E40\u0E25\u0E47\u0E1A (Predator Bane)",
    defName: "\u0E40\u0E01\u0E23\u0E32\u0E30\u0E15\u0E49\u0E32\u0E19\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E40\u0E25\u0E47\u0E1A (Predator Ward)"
  },
  beast: {
    atkName: "\u0E1E\u0E34\u0E0A\u0E34\u0E15\u0E40\u0E08\u0E49\u0E32\u0E17\u0E38\u0E48\u0E07\u0E44\u0E1E\u0E23 (Wild Herd Breaker)",
    defName: "\u0E1B\u0E23\u0E32\u0E01\u0E32\u0E23\u0E15\u0E49\u0E32\u0E19\u0E1E\u0E2A\u0E38\u0E18\u0E32 (Stampede Guard)"
  },
  avian: {
    atkName: "\u0E28\u0E23\u0E2A\u0E2D\u0E22\u0E1B\u0E35\u0E01\u0E40\u0E27\u0E2B\u0E32 (Sky Piercer)",
    defName: "\u0E21\u0E48\u0E32\u0E19\u0E42\u0E25\u0E48\u0E15\u0E49\u0E32\u0E19\u0E25\u0E21\u0E40\u0E27\u0E2B\u0E32 (Gale Canopy)"
  },
  aquatic: {
    atkName: "\u0E09\u0E21\u0E27\u0E01\u0E1B\u0E23\u0E32\u0E1A\u0E40\u0E08\u0E49\u0E32\u0E2A\u0E21\u0E38\u0E17\u0E23 (Abyssal Harpoon)",
    defName: "\u0E40\u0E01\u0E23\u0E32\u0E30\u0E15\u0E49\u0E32\u0E19\u0E04\u0E25\u0E37\u0E48\u0E19\u0E2A\u0E21\u0E38\u0E17\u0E23 (Tidal Aegis)"
  },
  reptile: {
    atkName: "\u0E04\u0E21\u0E14\u0E32\u0E1A\u0E2A\u0E31\u0E07\u0E2B\u0E32\u0E23\u0E21\u0E31\u0E07\u0E01\u0E23 (Wyrm Slayer)",
    defName: "\u0E40\u0E01\u0E23\u0E32\u0E30\u0E40\u0E01\u0E25\u0E47\u0E14\u0E15\u0E49\u0E32\u0E19\u0E21\u0E31\u0E07\u0E01\u0E23 (Scale Ward)"
  },
  insect: {
    atkName: "\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E01\u0E27\u0E32\u0E14\u0E25\u0E49\u0E32\u0E07\u0E1D\u0E39\u0E07\u0E41\u0E21\u0E25\u0E07 (Swarm Bane)",
    defName: "\u0E15\u0E32\u0E02\u0E48\u0E32\u0E22\u0E40\u0E01\u0E23\u0E32\u0E30\u0E01\u0E31\u0E19\u0E41\u0E21\u0E25\u0E07 (Chitin Mesh)"
  },
  spirit: {
    atkName: "\u0E21\u0E19\u0E15\u0E23\u0E32\u0E0A\u0E33\u0E23\u0E30\u0E25\u0E49\u0E32\u0E07\u0E20\u0E39\u0E15\u0E2D\u0E2A\u0E39\u0E23 (Void Exorcist)",
    defName: "\u0E22\u0E31\u0E19\u0E15\u0E4C\u0E04\u0E38\u0E49\u0E21\u0E20\u0E31\u0E22\u0E20\u0E39\u0E15 Void (Abyssal Ward)"
  }
};
function buildTribeEnchantAffixes() {
  const list = [];
  for (const tribe of ALL_ANIMAL_TRIBES) {
    const info = TRIBE_INFO_MAP[tribe];
    const titles = TRIBE_AFFIX_TITLES[tribe];
    list.push({
      id: `affix_tribe_atk_${tribe}`,
      name: titles.atkName,
      statKey: "bonusDmgAgainstTribe",
      tribeTarget: tribe,
      isPercentage: true,
      categoryWeight: 1,
      preferredSlots: ["bracelet", "ring"],
      rollRange: { B: [6, 9], A: [9, 13], S: [13, 16], SS: [16, 22] },
      descriptionFn: (v) => `\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E04\u0E27\u0E32\u0E21\u0E40\u0E2A\u0E35\u0E22\u0E2B\u0E32\u0E22\u0E15\u0E48\u0E2D${info.name} +${v}%`
    });
    list.push({
      id: `affix_tribe_def_${tribe}`,
      name: titles.defName,
      statKey: "dmgRedFromTribe",
      tribeTarget: tribe,
      isPercentage: true,
      categoryWeight: 1,
      preferredSlots: ["necklace", "ring"],
      rollRange: { B: [5, 8], A: [8, 11], S: [11, 14], SS: [14, 18] },
      descriptionFn: (v) => `\u0E25\u0E14\u0E04\u0E27\u0E32\u0E21\u0E40\u0E2A\u0E35\u0E22\u0E2B\u0E32\u0E22\u0E17\u0E35\u0E48\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E08\u0E32\u0E01${info.name} \u0E25\u0E07 ${v}%`
    });
  }
  return list;
}
function buildElementEnchantAffixes() {
  const list = [];
  const skillChanceRange = {
    B: [5, 6],
    A: [6, 8],
    S: [8, 9],
    SS: [9, 10]
  };
  const elementDmgRange = {
    B: [5, 6],
    A: [6, 8],
    S: [8, 9],
    SS: [9, 10]
  };
  const sameElementWearerRange = {
    B: [1, 2],
    A: [1, 3],
    S: [2, 4],
    SS: [3, 4]
  };
  for (const key of [...ALL_ELEMENTAL_AFFIX_KEYS, "neutral"]) {
    const info = ELEMENTAL_THAI_NAMES[key] || { name: key, icon: "\u2728" };
    const isRealElement = key !== "neutral";
    list.push({
      id: `affix_skill_chance_${key}`,
      name: `\u0E2A\u0E31\u0E0D\u0E0A\u0E32\u0E15\u0E0D\u0E32\u0E13${info.name}`,
      statKey: "bonusSkillChanceElement",
      elementTarget: key,
      isPercentage: true,
      categoryWeight: 1,
      preferredSlots: ["ring", "bracelet"],
      rollRange: skillChanceRange,
      sameElementBonusRange: isRealElement ? sameElementWearerRange : void 0,
      descriptionFn: (v, _min, _max, sameBonus) => isRealElement && sameBonus ? `\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E42\u0E2D\u0E01\u0E32\u0E2A\u0E2D\u0E2D\u0E01\u0E2A\u0E01\u0E34\u0E25${info.name} +${v}% (${info.name}\u0E2A\u0E27\u0E21\u0E43\u0E2A\u0E48 +${sameBonus}%)` : `\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E42\u0E2D\u0E01\u0E32\u0E2A\u0E2D\u0E2D\u0E01\u0E2A\u0E01\u0E34\u0E25${info.name} +${v}%`
    });
  }
  for (const elem of ALL_ELEMENTAL_AFFIX_KEYS) {
    const info = ELEMENTAL_THAI_NAMES[elem] || { name: elem, icon: "\u2728" };
    list.push({
      id: `affix_elem_dmg_up_${elem}`,
      name: `\u0E21\u0E19\u0E15\u0E23\u0E32\u0E40\u0E2A\u0E23\u0E34\u0E21\u0E1E\u0E25\u0E31\u0E07${info.name}`,
      statKey: "bonusDmgElement",
      elementTarget: elem,
      isPercentage: true,
      categoryWeight: 1,
      preferredSlots: ["bracelet", "ring"],
      rollRange: elementDmgRange,
      descriptionFn: (v) => `\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E04\u0E27\u0E32\u0E21\u0E40\u0E2A\u0E35\u0E22\u0E2B\u0E32\u0E22\u0E08\u0E32\u0E01${info.name} +${v}%`
    });
    list.push({
      id: `affix_elem_dmg_red_${elem}`,
      name: `\u0E22\u0E31\u0E19\u0E15\u0E4C\u0E15\u0E49\u0E32\u0E19${info.name}`,
      statKey: "dmgRedElement",
      elementTarget: elem,
      isPercentage: true,
      categoryWeight: 1,
      preferredSlots: ["necklace", "ring"],
      rollRange: elementDmgRange,
      descriptionFn: (v) => `\u0E25\u0E14\u0E04\u0E27\u0E32\u0E21\u0E40\u0E2A\u0E35\u0E22\u0E2B\u0E32\u0E22\u0E17\u0E35\u0E48\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E08\u0E32\u0E01${info.name} \u0E25\u0E07 ${v}%`
    });
  }
  return list;
}
var ENCHANT_AFFIX_POOL = [
  {
    id: "affix_atk",
    name: "\u0E1E\u0E25\u0E31\u0E07\u0E2A\u0E31\u0E07\u0E2B\u0E32\u0E23 (Might)",
    statKey: "atk",
    categoryWeight: 3,
    preferredSlots: ["bracelet"],
    rollRange: { B: [5, 10], A: [10, 18], S: [18, 28], SS: [28, 40] },
    descriptionFn: (v) => `\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E1E\u0E25\u0E31\u0E07\u0E42\u0E08\u0E21\u0E15\u0E35 ATK +${v}`
  },
  {
    id: "affix_def",
    name: "\u0E28\u0E34\u0E25\u0E32\u0E04\u0E38\u0E49\u0E21\u0E20\u0E31\u0E22 (Bastion)",
    statKey: "def",
    categoryWeight: 3,
    preferredSlots: ["necklace"],
    rollRange: { B: [5, 10], A: [10, 18], S: [18, 28], SS: [28, 38] },
    descriptionFn: (v) => `\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E1E\u0E25\u0E31\u0E07\u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E19 DEF +${v}`
  },
  {
    id: "affix_hp",
    name: "\u0E1E\u0E25\u0E31\u0E07\u0E0A\u0E35\u0E27\u0E34\u0E15\u0E22\u0E37\u0E19\u0E22\u0E07 (Vitality)",
    statKey: "maxHp",
    categoryWeight: 3,
    preferredSlots: ["necklace"],
    rollRange: { B: [40, 80], A: [80, 150], S: [150, 250], SS: [250, 360] },
    descriptionFn: (v) => `\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E1E\u0E25\u0E31\u0E07\u0E0A\u0E35\u0E27\u0E34\u0E15\u0E2A\u0E39\u0E07\u0E2A\u0E38\u0E14 Max HP +${v}`
  },
  {
    id: "affix_sp",
    name: "\u0E18\u0E32\u0E23\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19 (Arcane Well)",
    statKey: "maxSp",
    categoryWeight: 3,
    preferredSlots: ["necklace"],
    rollRange: { B: [8, 15], A: [15, 25], S: [25, 35], SS: [35, 48] },
    descriptionFn: (v) => `\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E2A\u0E39\u0E07\u0E2A\u0E38\u0E14 Max SP +${v}`
  },
  {
    id: "affix_spd",
    name: "\u0E2A\u0E32\u0E22\u0E25\u0E21\u0E40\u0E23\u0E48\u0E07\u0E23\u0E38\u0E14 (Swiftness)",
    statKey: "spd",
    categoryWeight: 3,
    preferredSlots: ["ring"],
    rollRange: { B: [2, 5], A: [5, 8], S: [8, 12], SS: [12, 18] },
    descriptionFn: (v) => `\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E04\u0E27\u0E32\u0E21\u0E40\u0E23\u0E47\u0E27 SPD +${v}`
  },
  {
    id: "affix_cri",
    name: "\u0E08\u0E38\u0E14\u0E15\u0E32\u0E22\u0E2D\u0E33\u0E21\u0E2B\u0E34\u0E15 (Precision)",
    statKey: "cri",
    isPercentage: true,
    categoryWeight: 3,
    preferredSlots: ["ring"],
    rollRange: { B: [2, 4], A: [4, 6], S: [6, 8], SS: [8, 12] },
    descriptionFn: (v) => `\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25 CRI Rate +${v}%`
  },
  {
    id: "affix_cri_dmg",
    name: "\u0E17\u0E33\u0E25\u0E32\u0E22\u0E25\u0E49\u0E32\u0E07\u0E23\u0E38\u0E19\u0E41\u0E23\u0E07 (Devastation)",
    statKey: "criDmg",
    isPercentage: true,
    categoryWeight: 3,
    preferredSlots: ["ring"],
    rollRange: { B: [5, 10], A: [10, 15], S: [15, 20], SS: [20, 30] },
    descriptionFn: (v) => `\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E04\u0E27\u0E32\u0E21\u0E41\u0E23\u0E07\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25 CRI DMG +${v}%`
  },
  {
    id: "affix_ab",
    name: "\u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30\u0E17\u0E25\u0E32\u0E22\u0E17\u0E31\u0E1E (Sunder)",
    statKey: "armorBreak",
    isPercentage: true,
    categoryWeight: 3,
    preferredSlots: ["bracelet"],
    rollRange: { B: [2, 5], A: [5, 8], S: [8, 12], SS: [12, 18] },
    descriptionFn: (v) => `\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30 Armor Break +${v}%`
  },
  {
    id: "affix_block",
    name: "\u0E40\u0E01\u0E23\u0E32\u0E30\u0E1B\u0E31\u0E14\u0E1B\u0E49\u0E2D\u0E07 (Aegis)",
    statKey: "block",
    isPercentage: true,
    categoryWeight: 3,
    preferredSlots: ["bracelet"],
    rollRange: { B: [2, 5], A: [5, 8], S: [8, 12], SS: [12, 18] },
    descriptionFn: (v) => `\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E1A\u0E25\u0E47\u0E2D\u0E01 Block +${v}%`
  },
  {
    id: "affix_hit",
    name: "\u0E15\u0E32\u0E2D\u0E34\u0E19\u0E17\u0E23\u0E35 (Eagle Eye)",
    statKey: "hit",
    categoryWeight: 3,
    preferredSlots: ["ring"],
    rollRange: { B: [4, 8], A: [8, 12], S: [12, 16], SS: [16, 24] },
    descriptionFn: (v) => `\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E04\u0E27\u0E32\u0E21\u0E41\u0E21\u0E48\u0E19\u0E22\u0E33 HIT +${v}`
  },
  {
    id: "affix_flee",
    name: "\u0E40\u0E07\u0E32\u0E25\u0E48\u0E2D\u0E07\u0E2B\u0E19 (Mirage)",
    statKey: "flee",
    categoryWeight: 3,
    preferredSlots: ["ring"],
    rollRange: { B: [4, 8], A: [8, 12], S: [12, 16], SS: [16, 22] },
    descriptionFn: (v) => `\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E01\u0E32\u0E23\u0E2B\u0E25\u0E1A\u0E2B\u0E25\u0E35\u0E01 FLEE +${v}`
  },
  // Pet Size Synergy Affixes (Section 4 GDD)
  {
    id: "affix_colossus_hunter",
    name: "\u0E1E\u0E23\u0E32\u0E19\u0E25\u0E48\u0E32\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E43\u0E2B\u0E0D\u0E48 (Colossus Hunter)",
    statKey: "bonusDmgAgainstSize",
    sizeTarget: "L",
    isPercentage: true,
    categoryWeight: 2,
    preferredSlots: ["bracelet", "ring"],
    rollRange: { B: [5, 8], A: [8, 12], S: [12, 14], SS: [14, 18] },
    descriptionFn: (v) => `\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E04\u0E27\u0E32\u0E21\u0E40\u0E2A\u0E35\u0E22\u0E2B\u0E32\u0E22\u0E15\u0E48\u0E2D\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E02\u0E19\u0E32\u0E14\u0E43\u0E2B\u0E0D\u0E48 (L) +${v}%`
  },
  {
    id: "affix_small_bulwark",
    name: "\u0E40\u0E01\u0E23\u0E32\u0E30\u0E04\u0E38\u0E49\u0E21\u0E20\u0E31\u0E22\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E40\u0E25\u0E47\u0E01 (Small Bulwark)",
    statKey: "dmgRedFromSize",
    sizeTarget: "S",
    isPercentage: true,
    categoryWeight: 2,
    preferredSlots: ["necklace"],
    rollRange: { B: [6, 8], A: [8, 10], S: [10, 11], SS: [11, 15] },
    descriptionFn: (v) => `\u0E25\u0E14\u0E14\u0E32\u0E40\u0E21\u0E08\u0E17\u0E35\u0E48\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E08\u0E32\u0E01\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E02\u0E19\u0E32\u0E14\u0E40\u0E25\u0E47\u0E01 (S) \u0E25\u0E07 ${v}%`
  },
  {
    id: "affix_nimble_agility",
    name: "\u0E2A\u0E23\u0E35\u0E23\u0E30\u0E04\u0E25\u0E48\u0E2D\u0E07\u0E15\u0E31\u0E27 (Nimble Agility)",
    statKey: "spd",
    secondaryStatKey: "flee",
    secondaryValue: 8,
    sizeTarget: "S",
    categoryWeight: 2,
    preferredSlots: ["ring"],
    rollRange: { B: [5, 7], A: [7, 9], S: [9, 11], SS: [11, 15] },
    descriptionFn: (v) => `\u0E2B\u0E32\u0E01\u0E1C\u0E39\u0E49\u0E2A\u0E27\u0E21\u0E43\u0E2A\u0E48\u0E40\u0E1B\u0E47\u0E19\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E02\u0E19\u0E32\u0E14\u0E40\u0E25\u0E47\u0E01 (S) \u0E40\u0E1E\u0E34\u0E48\u0E21 SPD +${v} \u0E41\u0E25\u0E30 FLEE +8`
  },
  {
    id: "affix_gigantic_might",
    name: "\u0E1E\u0E25\u0E31\u0E07\u0E17\u0E33\u0E25\u0E32\u0E22\u0E21\u0E2B\u0E36\u0E21\u0E32 (Gigantic Might)",
    statKey: "armorBreak",
    sizeTarget: "L",
    isPercentage: true,
    categoryWeight: 2,
    preferredSlots: ["bracelet"],
    rollRange: { B: [5, 7], A: [7, 9], S: [9, 11], SS: [11, 15] },
    descriptionFn: (v) => `\u0E2B\u0E32\u0E01\u0E1C\u0E39\u0E49\u0E2A\u0E27\u0E21\u0E43\u0E2A\u0E48\u0E40\u0E1B\u0E47\u0E19\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E02\u0E19\u0E32\u0E14\u0E43\u0E2B\u0E0D\u0E48 (L) \u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30 +${v}%`
  },
  // Pet Tribe Combat Modifiers (เพิ่ม/ลดความเสียหายเฉพาะเผ่าทั้ง 7 เผ่า)
  ...buildTribeEnchantAffixes(),
  // Elemental Skill Proc Chance (11 ธาตุ + ไร้ธาตุ) & Elemental Damage +/- (เฉพาะ 11 ธาตุ) (5-10%)
  ...buildElementEnchantAffixes()
];
function rollEnchantAffixes(rarity, existingLockedAffixes = [], slotType, targetSlotCount) {
  let targetCount = targetSlotCount !== void 0 ? targetSlotCount : 4;
  if (targetSlotCount === void 0) {
    if (rarity === "SS") targetCount = 4;
    else if (rarity === "S") targetCount = Math.random() < 0.5 ? 3 : 4;
    else if (rarity === "A") targetCount = Math.random() < 0.5 ? 2 : 3;
    else targetCount = Math.random() < 0.5 ? 1 : 2;
  }
  targetCount = Math.min(4, Math.max(0, targetCount));
  const lockedToKeep = existingLockedAffixes.slice(0, targetCount);
  const neededRolls = Math.max(0, targetCount - lockedToKeep.length);
  if (neededRolls === 0) {
    return lockedToKeep;
  }
  const lockedPoolIds = new Set(
    lockedToKeep.map((af) => {
      const match = ENCHANT_AFFIX_POOL.find((p) => p.name === af.name);
      return match ? match.id : af.id;
    })
  );
  const availablePool = ENCHANT_AFFIX_POOL.filter((p) => !lockedPoolIds.has(p.id));
  const weightedPool = [];
  for (const def of availablePool) {
    const baseW = def.categoryWeight ?? 1;
    const isPreferred = Boolean(slotType && def.preferredSlots && def.preferredSlots.includes(slotType));
    const slotMult = isPreferred ? def.tribeTarget ? 2 : 3 : 1;
    const weight = baseW * slotMult;
    for (let w = 0; w < weight; w++) {
      weightedPool.push(def);
    }
  }
  const pickedDefs = [];
  const chosenDefIds = /* @__PURE__ */ new Set();
  while (pickedDefs.length < neededRolls && chosenDefIds.size < availablePool.length) {
    const randomIndex = Math.floor(Math.random() * weightedPool.length);
    const candidate = weightedPool[randomIndex];
    if (!chosenDefIds.has(candidate.id)) {
      chosenDefIds.add(candidate.id);
      pickedDefs.push(candidate);
    }
  }
  const rolledAffixes = pickedDefs.map((tpl, idx) => {
    const [minVal, maxVal] = tpl.rollRange[rarity] || [5, 10];
    const val = Math.floor(Math.random() * (maxVal - minVal + 1)) + minVal;
    let sameElementBonus;
    if (tpl.sameElementBonusRange) {
      const [sMin, sMax] = tpl.sameElementBonusRange[rarity];
      sameElementBonus = Math.floor(Math.random() * (sMax - sMin + 1)) + sMin;
    }
    return {
      id: `${tpl.id}_${Date.now()}_${idx}`,
      name: tpl.name,
      statKey: tpl.statKey,
      secondaryStatKey: tpl.secondaryStatKey,
      secondaryValue: tpl.secondaryValue,
      value: val,
      minValue: minVal,
      maxValue: maxVal,
      isPercentage: tpl.isPercentage,
      sizeTarget: tpl.sizeTarget,
      tribeTarget: tpl.tribeTarget,
      elementTarget: tpl.elementTarget,
      sameElementBonus,
      description: tpl.descriptionFn(val, minVal, maxVal, sameElementBonus)
    };
  });
  return [...lockedToKeep, ...rolledAffixes];
}
function enchantAccessory(instanceId, save, options) {
  const item = save.inventory.accessories?.[instanceId];
  if (!item) {
    return {
      success: false,
      error: "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E0A\u0E34\u0E49\u0E19\u0E19\u0E35\u0E49\u0E43\u0E19\u0E04\u0E25\u0E31\u0E07",
      previousEnchants: [],
      newEnchants: [],
      message: "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E0A\u0E34\u0E49\u0E19\u0E19\u0E35\u0E49\u0E43\u0E19\u0E04\u0E25\u0E31\u0E07"
    };
  }
  const maxSlots = getMaxEnchantSlots(item.enhanceLevel || 0);
  if (maxSlots === 0) {
    const nextMs = getNextEnchantMilestone(item.enhanceLevel || 0);
    const msg = `\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E15\u0E49\u0E2D\u0E07\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E01\u0E32\u0E23\u0E40\u0E2A\u0E23\u0E34\u0E21\u0E1E\u0E25\u0E31\u0E07\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E19\u0E49\u0E2D\u0E22 +${nextMs?.nextLevel ?? 3} \u0E01\u0E48\u0E2D\u0E19 \u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E1B\u0E25\u0E14\u0E25\u0E47\u0E2D\u0E01\u0E0A\u0E48\u0E2D\u0E07\u0E2A\u0E25\u0E31\u0E01\u0E21\u0E19\u0E15\u0E23\u0E32 (\u0E1B\u0E25\u0E14\u0E25\u0E47\u0E2D\u0E01 1 \u0E0A\u0E48\u0E2D\u0E07\u0E17\u0E38\u0E01\u0E46 +3)`;
    return {
      success: false,
      error: msg,
      previousEnchants: [...item.enchants || []],
      newEnchants: [...item.enchants || []],
      message: msg
    };
  }
  const rawLockedIds = options?.lockedAffixIds || [];
  const lockedAffixes = (item.enchants || []).filter((af) => rawLockedIds.includes(af.id));
  if (lockedAffixes.length >= maxSlots && (item.enchants?.length || 0) >= maxSlots) {
    return {
      success: false,
      error: "\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E25\u0E47\u0E2D\u0E01\u0E2D\u0E2D\u0E1B\u0E0A\u0E31\u0E48\u0E19\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14\u0E44\u0E14\u0E49 (\u0E15\u0E49\u0E2D\u0E07\u0E40\u0E2B\u0E25\u0E37\u0E2D\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E19\u0E49\u0E2D\u0E22 1 \u0E0A\u0E48\u0E2D\u0E07\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E2A\u0E38\u0E48\u0E21\u0E21\u0E19\u0E15\u0E23\u0E32)",
      previousEnchants: [...item.enchants],
      newEnchants: [...item.enchants],
      message: "\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E25\u0E47\u0E2D\u0E01\u0E2D\u0E2D\u0E1B\u0E0A\u0E31\u0E48\u0E19\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14\u0E44\u0E14\u0E49 (\u0E15\u0E49\u0E2D\u0E07\u0E40\u0E2B\u0E25\u0E37\u0E2D\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E19\u0E49\u0E2D\u0E22 1 \u0E0A\u0E48\u0E2D\u0E07\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E2A\u0E38\u0E48\u0E21\u0E21\u0E19\u0E15\u0E23\u0E32)"
    };
  }
  const cost = getEnchantCost(item.rarity, lockedAffixes.length);
  const inv = save.inventory;
  if (inv.gold < cost.goldCost) {
    return {
      success: false,
      error: `\u0E40\u0E2B\u0E23\u0E35\u0E22\u0E0D\u0E17\u0E2D\u0E07\u0E44\u0E21\u0E48\u0E40\u0E1E\u0E35\u0E22\u0E07\u0E1E\u0E2D (\u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23 ${cost.goldCost.toLocaleString()} Gold, \u0E21\u0E35 ${inv.gold.toLocaleString()} Gold)`,
      previousEnchants: [...item.enchants],
      newEnchants: [...item.enchants],
      message: `\u0E40\u0E2B\u0E23\u0E35\u0E22\u0E0D\u0E17\u0E2D\u0E07\u0E44\u0E21\u0E48\u0E40\u0E1E\u0E35\u0E22\u0E07\u0E1E\u0E2D (\u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23 ${cost.goldCost.toLocaleString()} Gold)`
    };
  }
  if ((inv.arcaneDust || 0) < cost.dustCost) {
    return {
      success: false,
      error: `\u0E1C\u0E07\u0E21\u0E19\u0E15\u0E23\u0E32\u0E44\u0E21\u0E48\u0E40\u0E1E\u0E35\u0E22\u0E07\u0E1E\u0E2D (\u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23 ${cost.dustCost} \u0E2B\u0E19\u0E48\u0E27\u0E22, \u0E21\u0E35 ${inv.arcaneDust || 0} \u0E2B\u0E19\u0E48\u0E27\u0E22)`,
      previousEnchants: [...item.enchants],
      newEnchants: [...item.enchants],
      message: `\u0E1C\u0E07\u0E21\u0E19\u0E15\u0E23\u0E32\u0E44\u0E21\u0E48\u0E40\u0E1E\u0E35\u0E22\u0E07\u0E1E\u0E2D (\u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23 ${cost.dustCost} \u0E2B\u0E19\u0E48\u0E27\u0E22)`
    };
  }
  inv.gold -= cost.goldCost;
  inv.arcaneDust = (inv.arcaneDust || 0) - cost.dustCost;
  const prevEnchants = [...item.enchants];
  const newEnchants = rollEnchantAffixes(item.rarity, lockedAffixes, item.slotType, maxSlots);
  item.enchants = newEnchants;
  const lockedMsg = lockedAffixes.length > 0 ? ` (\u0E04\u0E07\u0E44\u0E27\u0E49 ${lockedAffixes.length} \u0E41\u0E16\u0E27)` : "";
  return {
    success: true,
    previousEnchants: prevEnchants,
    newEnchants,
    cost,
    message: `\u2728 \u0E2A\u0E25\u0E31\u0E01\u0E21\u0E19\u0E15\u0E23\u0E32\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08! ${item.name} \u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E2D\u0E2D\u0E1B\u0E0A\u0E31\u0E48\u0E19\u0E23\u0E2D\u0E07 (${newEnchants.length}/${maxSlots} \u0E0A\u0E48\u0E2D\u0E07)${lockedMsg}`
  };
}
function getSalvageYield(item, options) {
  const baseYield = {
    B: { gold: 60, enhanceStones: 2, arcaneDust: 5 },
    A: { gold: 180, enhanceStones: 5, arcaneDust: 15 },
    S: { gold: 450, enhanceStones: 10, arcaneDust: 30 },
    SS: { gold: 1200, enhanceStones: 20, arcaneDust: 60 }
  };
  const base = baseYield[item.rarity] || baseYield.B;
  const enhance = Math.max(0, item.enhanceLevel || 0);
  const stoneMult = item.rarity === "SS" ? 3 : item.rarity === "S" ? 2 : 1;
  const bonusStones = enhance * stoneMult;
  const bonusGold = enhance * 60;
  const shardMap = {
    B: "shard_accessory_b",
    A: "shard_accessory_a",
    S: "shard_accessory_s",
    SS: "shard_accessory_s"
  };
  const baseShards = {
    B: 3,
    A: 6,
    S: 12,
    SS: 20
  };
  const shardId = shardMap[item.rarity] || "shard_accessory_b";
  const shardCount = (baseShards[item.rarity] || 3) + Math.floor(enhance * 0.5);
  const bpTier = item.rarity.toLowerCase();
  const bpId = `bp_${item.slotType}_${bpTier}`;
  const bpRate = item.rarity === "SS" ? 0.4 : item.rarity === "S" ? 0.35 : item.rarity === "A" ? 0.3 : 0.25;
  const isRefunded = options?.forceBlueprintRefund ? true : options?.forceNoBlueprintRefund ? false : Math.random() < bpRate;
  return {
    gold: base.gold + bonusGold,
    enhanceStones: base.enhanceStones + bonusStones,
    arcaneDust: base.arcaneDust,
    shards: { shardId, count: shardCount },
    refundedBlueprintId: isRefunded ? bpId : void 0
  };
}
function salvageAccessory(instanceId, save, options) {
  const item = save.inventory.accessories?.[instanceId];
  if (!item) {
    return {
      success: false,
      error: "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E0A\u0E34\u0E49\u0E19\u0E19\u0E35\u0E49\u0E43\u0E19\u0E04\u0E25\u0E31\u0E07",
      message: "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E0A\u0E34\u0E49\u0E19\u0E19\u0E35\u0E49\u0E43\u0E19\u0E04\u0E25\u0E31\u0E07"
    };
  }
  if (item.isLocked) {
    return {
      success: false,
      error: "\u0E44\u0E2D\u0E40\u0E17\u0E21\u0E16\u0E39\u0E01\u0E25\u0E47\u0E2D\u0E01\u0E44\u0E27\u0E49 \u{1F512} \u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E19\u0E01\u0E32\u0E23\u0E22\u0E48\u0E2D\u0E22\u0E2A\u0E25\u0E32\u0E22 \u0E01\u0E23\u0E38\u0E13\u0E32\u0E1B\u0E25\u0E14\u0E25\u0E47\u0E2D\u0E01\u0E01\u0E48\u0E2D\u0E19",
      message: "\u0E44\u0E2D\u0E40\u0E17\u0E21\u0E16\u0E39\u0E01\u0E25\u0E47\u0E2D\u0E01\u0E44\u0E27\u0E49 \u{1F512} \u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E19\u0E01\u0E32\u0E23\u0E22\u0E48\u0E2D\u0E22\u0E2A\u0E25\u0E32\u0E22 \u0E01\u0E23\u0E38\u0E13\u0E32\u0E1B\u0E25\u0E14\u0E25\u0E47\u0E2D\u0E01\u0E01\u0E48\u0E2D\u0E19"
    };
  }
  const yieldRes = getSalvageYield(item, options);
  const itemName = item.name;
  if (save.ownedHeroes) {
    for (const hId in save.ownedHeroes) {
      const eq = save.ownedHeroes[hId]?.equippedAccessories;
      if (eq) {
        for (const slot of ["bracelet", "necklace", "ring_left", "ring_right"]) {
          if (eq[slot] === instanceId) {
            delete eq[slot];
          }
        }
      }
    }
  }
  delete save.inventory.accessories[instanceId];
  save.inventory.gold += yieldRes.gold;
  save.inventory.enhanceStones = (save.inventory.enhanceStones || 0) + yieldRes.enhanceStones;
  save.inventory.arcaneDust = (save.inventory.arcaneDust || 0) + yieldRes.arcaneDust;
  if (yieldRes.shards) {
    if (!save.inventory.accessoryShards) save.inventory.accessoryShards = {};
    save.inventory.accessoryShards[yieldRes.shards.shardId] = (save.inventory.accessoryShards[yieldRes.shards.shardId] || 0) + yieldRes.shards.count;
  }
  if (yieldRes.refundedBlueprintId) {
    if (!save.inventory.blueprints) save.inventory.blueprints = {};
    save.inventory.blueprints[yieldRes.refundedBlueprintId] = (save.inventory.blueprints[yieldRes.refundedBlueprintId] || 0) + 1;
  }
  const shardNote = yieldRes.shards ? `, \u0E40\u0E28\u0E29\u0E27\u0E31\u0E15\u0E16\u0E38\u0E14\u0E34\u0E1A ${yieldRes.shards.count} \u0E0A\u0E34\u0E49\u0E19` : "";
  const bpNote = yieldRes.refundedBlueprintId ? ` \u{1F4DC} [\u0E01\u0E39\u0E49\u0E04\u0E37\u0E19\u0E43\u0E1A\u0E04\u0E23\u0E32\u0E1F\u0E17\u0E4C\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08!]` : "";
  return {
    success: true,
    salvagedItemName: itemName,
    yielded: yieldRes,
    message: `\u267B\uFE0F \u0E22\u0E48\u0E2D\u0E22\u0E2A\u0E25\u0E32\u0E22 ${itemName} \u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08! \u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A ${yieldRes.gold.toLocaleString()} Gold, \u0E2B\u0E34\u0E19\u0E40\u0E2A\u0E23\u0E34\u0E21\u0E1E\u0E25\u0E31\u0E07 ${yieldRes.enhanceStones} \u0E01\u0E49\u0E2D\u0E19, \u0E1C\u0E07\u0E21\u0E19\u0E15\u0E23\u0E32 ${yieldRes.arcaneDust} \u0E2B\u0E19\u0E48\u0E27\u0E22${shardNote}${bpNote}`
  };
}
function batchSalvageAccessories(instanceIds, save) {
  let salvagedCount = 0;
  let skippedLockedCount = 0;
  const totalYield = { gold: 0, enhanceStones: 0, arcaneDust: 0 };
  for (const id of instanceIds) {
    const item = save.inventory.accessories?.[id];
    if (!item) continue;
    if (item.isLocked) {
      skippedLockedCount++;
      continue;
    }
    const res = salvageAccessory(id, save);
    if (res.success && res.yielded) {
      salvagedCount++;
      totalYield.gold += res.yielded.gold;
      totalYield.enhanceStones += res.yielded.enhanceStones;
      totalYield.arcaneDust += res.yielded.arcaneDust;
    }
  }
  return {
    success: salvagedCount > 0,
    salvagedCount,
    skippedLockedCount,
    totalYield,
    message: salvagedCount > 0 ? `\u267B\uFE0F \u0E22\u0E48\u0E2D\u0E22\u0E2A\u0E25\u0E32\u0E22\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 ${salvagedCount} \u0E0A\u0E34\u0E49\u0E19 (\u0E02\u0E49\u0E32\u0E21\u0E44\u0E2D\u0E40\u0E17\u0E21\u0E25\u0E47\u0E2D\u0E01 ${skippedLockedCount} \u0E0A\u0E34\u0E49\u0E19) \u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A ${totalYield.gold.toLocaleString()} Gold, \u0E2B\u0E34\u0E19\u0E40\u0E2A\u0E23\u0E34\u0E21\u0E1E\u0E25\u0E31\u0E07 ${totalYield.enhanceStones} \u0E01\u0E49\u0E2D\u0E19, \u0E1C\u0E07\u0E21\u0E19\u0E15\u0E23\u0E32 ${totalYield.arcaneDust} \u0E2B\u0E19\u0E48\u0E27\u0E22` : "\u0E44\u0E21\u0E48\u0E21\u0E35\u0E44\u0E2D\u0E40\u0E17\u0E21\u0E17\u0E35\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E22\u0E48\u0E2D\u0E22\u0E2A\u0E25\u0E32\u0E22\u0E44\u0E14\u0E49"
  };
}
var equipmentManager = EquipmentManager.getInstance();

// src/data/skills.json
var skills_default = {
  statusRules: {
    burn: {
      hpLossPctPerTurn: 0.06,
      duration: 2
    },
    poison: {
      hpLossPctPerTurn: 0.05,
      duration: 3,
      maxStacks: 2
    },
    slow: {
      spdRedPct: 0.2,
      fleeRed: 10,
      duration: 2
    },
    blind: {
      hitRed: 20,
      criRed: 10,
      duration: 2
    },
    stun: {
      skipTurn: true,
      duration: 1,
      isHardCC: true
    },
    freeze: {
      skipTurn: true,
      duration: 1,
      isHardCC: true
    },
    root: {
      zeroFlee: true,
      disableSwap: true,
      duration: 2,
      isHardCC: true
    },
    confusion: {
      selfHitChance: 0.6,
      selfDamageHpPct: 0.12,
      duration: 2
    },
    bleed: {
      actionDamageHpPct: 0.06,
      onHitDamageHpPct: 0.04,
      duration: 2
    },
    taunt: {
      dmgReductionPct: 0.1,
      duration: 2
    },
    sleep: {
      skipTurn: true,
      duration: 2,
      wakeOnHit: true,
      wakeCritBonus: 1,
      wakeDmgMult: 1.3,
      isHardCC: true
    },
    silence: {
      disableSkills: true,
      disableSpRegen: true,
      duration: 2
    },
    vulnerable: {
      extraDmgPct: 0.25,
      disableShield: true,
      duration: 2
    },
    fire_skin: {
      fireDmgBonusPct: 0.2,
      onHitBurnChance: 0.4,
      burnIgniteHpPct: 0.03,
      duration: 2
    },
    berserk: {
      atkBonusPct: 0.3,
      spdBonusPct: 0.2,
      defRedPct: 0.2,
      hitRed: 10,
      duration: 2
    },
    ice_skin: {
      spdRedPct: 0.3,
      defBonusPct: 0.2,
      onHitFreezeChance: 0.4,
      duration: 2
    },
    stone_curse: {
      duration: 1,
      isHardCC: true,
      blockHealing: true,
      transformElement: "earth"
    },
    curse: {
      hpLossPctPerTurn: 0.03,
      permanent: true
    },
    paralysis: {
      spdRedPct: 0.25,
      flinchChance: 0.6,
      duration: 2
    },
    energy_coat: {
      damageToSpPct: 0.4,
      duration: 3,
      isBuff: true
    },
    golden_bell_shield: {
      shieldHpPct: 0.5,
      spdRedPct: 0.3,
      duration: 2,
      isBuff: true,
      exclusiveShield: true
    },
    elemental_ward: {
      elemDmgRedPct: 0.1,
      duration: 2,
      isBuff: true,
      exclusiveShield: true
    },
    iron_body: {
      defBonusPct: 0.5,
      selfDmgRedPct: 0.3,
      criBonus: 40,
      spdRedPct: 0.5,
      immuneStun: true,
      immuneParalysis: true,
      duration: 5,
      isBuff: true,
      exclusiveShield: true
    },
    iron_fortress: {
      dmgRedPct: 0.15,
      duration: 2,
      isBuff: true
    },
    ccResistancePerStack: 0.4,
    ccResistanceDuration: 3,
    spCosts: {
      S: 20,
      M: 35,
      L: 55
    }
  },
  skills: [
    {
      id: "fire_s",
      name: "\u0E25\u0E39\u0E01\u0E44\u0E1F",
      element: "fire",
      tier: "S",
      baseChance: 0.2,
      damageMult: 1.6,
      effects: [
        {
          type: "burn",
          chance: 0.35,
          duration: 2
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08 \xD71.6 \xB7 \u0E42\u0E2D\u0E01\u0E32\u0E2A 35% \u0E15\u0E34\u0E14\u0E40\u0E1C\u0E32\u0E44\u0E2B\u0E21\u0E49 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "fire_m1",
      name: "\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E40\u0E1E\u0E25\u0E34\u0E07",
      element: "fire",
      tier: "M",
      baseChance: 0.15,
      damageMult: 1.65,
      effects: [
        {
          type: "burn",
          chance: 1,
          duration: 2
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08 \xD71.65 \xB7 \u0E15\u0E34\u0E14\u0E40\u0E1C\u0E32\u0E44\u0E2B\u0E21\u0E49\u0E41\u0E19\u0E48\u0E19\u0E2D\u0E19 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "fire_m2",
      name: "\u0E40\u0E01\u0E23\u0E32\u0E30\u0E40\u0E1B\u0E25\u0E27\u0E2D\u0E31\u0E04\u0E04\u0E35",
      element: "fire",
      tier: "M",
      baseChance: 0.15,
      damageMult: 1.1,
      effects: [
        {
          type: "fire_skin",
          target: "self",
          duration: 2
        },
        {
          type: "buff_atk",
          target: "self",
          value: 0.15,
          duration: 2
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08 \xD71.1 \xB7 \u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E1C\u0E34\u0E27\u0E01\u0E32\u0E22\u0E40\u0E1E\u0E25\u0E34\u0E07 \u{1F525} (\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E14\u0E32\u0E40\u0E21\u0E08\u0E44\u0E1F 20% & \u0E42\u0E14\u0E19\u0E15\u0E35\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 40% \u0E28\u0E31\u0E15\u0E23\u0E39\u0E15\u0E34\u0E14\u0E40\u0E1C\u0E32\u0E44\u0E2B\u0E21\u0E49/\u0E23\u0E30\u0E40\u0E1A\u0E34\u0E14) \u0E41\u0E25\u0E30\u0E1A\u0E31\u0E1F ATK +15% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "fire_l",
      name: "\u0E20\u0E39\u0E40\u0E02\u0E32\u0E44\u0E1F\u0E23\u0E30\u0E40\u0E1A\u0E34\u0E14",
      element: "fire",
      tier: "L",
      baseChance: 0.1,
      damageMult: 2.2,
      bonusIfTargetHas: {
        status: "burn",
        extraMult: 0.2
      },
      effects: [
        {
          type: "burn",
          chance: 1,
          duration: 2
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08 \xD72.2 \xB7 \u0E15\u0E34\u0E14\u0E40\u0E1C\u0E32\u0E44\u0E2B\u0E21\u0E49 2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19 (\u0E16\u0E49\u0E32\u0E28\u0E31\u0E15\u0E23\u0E39\u0E15\u0E34\u0E14\u0E44\u0E1F\u0E2D\u0E22\u0E39\u0E48\u0E41\u0E25\u0E49\u0E27 \u0E14\u0E32\u0E40\u0E21\u0E08\u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +20%)"
    },
    {
      id: "water_s",
      name: "\u0E01\u0E23\u0E30\u0E2A\u0E38\u0E19\u0E19\u0E49\u0E33",
      element: "water",
      tier: "S",
      baseChance: 0.2,
      damageMult: 1.6,
      effects: [
        {
          type: "debuff_atk",
          target: "enemy",
          value: 0.1,
          duration: 2
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08 \xD71.6 \xB7 \u0E25\u0E14 ATK \u0E28\u0E31\u0E15\u0E23\u0E39 10% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "water_m1",
      name: "\u0E04\u0E25\u0E37\u0E48\u0E19\u0E0B\u0E31\u0E14\u0E2A\u0E32\u0E14",
      element: "water",
      tier: "M",
      baseChance: 0.15,
      damageMult: 1.65,
      effects: [
        {
          type: "debuff_spd",
          target: "enemy",
          value: 0.15,
          duration: 2
        },
        {
          type: "debuff_atk",
          target: "enemy",
          value: 0.15,
          duration: 2
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08 \xD71.65 \xB7 \u0E25\u0E14 SPD 15% \u0E41\u0E25\u0E30\u0E25\u0E14 ATK 15% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "water_m2",
      name: "\u0E21\u0E48\u0E32\u0E19\u0E19\u0E49\u0E33\u0E0A\u0E33\u0E23\u0E30\u0E25\u0E49\u0E32\u0E07",
      element: "water",
      tier: "M",
      baseChance: 0.15,
      damageMult: 0,
      effects: [
        {
          type: "cleanse",
          target: "self",
          count: 1
        },
        {
          type: "heal_pct",
          target: "self",
          value: 0.18
        },
        {
          type: "sp_change",
          target: "self",
          value: 15
        }
      ],
      description: "\u0E25\u0E49\u0E32\u0E07\u0E14\u0E35\u0E1A\u0E31\u0E1F\u0E15\u0E31\u0E27\u0E40\u0E2D\u0E07 1 \u0E2D\u0E22\u0E48\u0E32\u0E07 + \u0E1F\u0E37\u0E49\u0E19 HP 18% \u0E02\u0E2D\u0E07 Max HP \u0E41\u0E25\u0E30\u0E40\u0E1E\u0E34\u0E48\u0E21 SP +15"
    },
    {
      id: "water_l",
      name: "\u0E2A\u0E36\u0E19\u0E32\u0E21\u0E34",
      element: "water",
      tier: "L",
      baseChance: 0.1,
      damageMult: 2.2,
      effects: [
        {
          type: "debuff_spd",
          target: "enemy",
          value: 0.25,
          duration: 2
        },
        {
          type: "heal_pct",
          target: "self",
          value: 0.1
        },
        {
          type: "sp_change",
          target: "self",
          value: 15
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08 \xD72.2 \xB7 \u0E25\u0E14 SPD \u0E28\u0E31\u0E15\u0E23\u0E39 25% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) + \u0E1F\u0E37\u0E49\u0E19 HP \u0E15\u0E31\u0E27\u0E40\u0E2D\u0E07 10% \u0E41\u0E25\u0E30\u0E40\u0E1E\u0E34\u0E48\u0E21 SP +15"
    },
    {
      id: "wind_s",
      name: "\u0E43\u0E1A\u0E21\u0E35\u0E14\u0E25\u0E21",
      element: "wind",
      tier: "S",
      baseChance: 0.2,
      damageMult: 1.6,
      bonusCri: 15,
      effects: [],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08 \xD71.6 \xB7 \u0E42\u0E2D\u0E01\u0E32\u0E2A\u0E04\u0E23\u0E34\u0E02\u0E2D\u0E07\u0E17\u0E48\u0E32\u0E19\u0E35\u0E49 +15%"
    },
    {
      id: "wind_m1",
      name: "\u0E01\u0E23\u0E07\u0E40\u0E25\u0E47\u0E1A\u0E2A\u0E32\u0E22\u0E25\u0E21",
      element: "wind",
      tier: "M",
      baseChance: 0.15,
      damageMult: 1.65,
      ignoreFleePct: 0.5,
      effects: [
        {
          type: "debuff_def",
          target: "enemy",
          value: 0.15,
          duration: 2
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08 \xD71.65 \xB7 \u0E44\u0E21\u0E48\u0E04\u0E34\u0E14 FLEE \u0E28\u0E31\u0E15\u0E23\u0E39 50% + \u0E25\u0E14 DEF \u0E28\u0E31\u0E15\u0E23\u0E39 15% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "wind_m2",
      name: "\u0E25\u0E21\u0E2B\u0E19\u0E38\u0E19\u0E2B\u0E25\u0E31\u0E07",
      element: "wind",
      tier: "M",
      baseChance: 0.15,
      damageMult: 1.1,
      effects: [
        {
          type: "buff_spd",
          target: "self",
          value: 0.25,
          duration: 2
        },
        {
          type: "buff_flee",
          target: "self",
          value: 15,
          duration: 2
        }
      ],
      description: "\u0E1A\u0E31\u0E1F\u0E15\u0E31\u0E27\u0E40\u0E2D\u0E07 SPD +25% \u0E41\u0E25\u0E30 FLEE +15 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) + \u0E15\u0E35 \xD71.1"
    },
    {
      id: "wind_l",
      name: "\u0E1E\u0E32\u0E22\u0E38\u0E2B\u0E21\u0E38\u0E19\u0E22\u0E31\u0E01\u0E29\u0E4C",
      element: "wind",
      tier: "L",
      baseChance: 0.1,
      damageMult: 2.2,
      effects: [
        {
          type: "buff_spd",
          target: "self",
          value: 0.2,
          duration: 2
        },
        {
          type: "buff_cri",
          target: "self",
          value: 15,
          duration: 2
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08 \xD72.2 \xB7 \u0E1A\u0E31\u0E1F\u0E15\u0E31\u0E27\u0E40\u0E2D\u0E07 SPD +20% \u0E41\u0E25\u0E30 CRI% +15% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "earth_s",
      name: "\u0E01\u0E49\u0E2D\u0E19\u0E2B\u0E34\u0E19\u0E16\u0E25\u0E48\u0E21",
      element: "earth",
      tier: "S",
      baseChance: 0.2,
      damageMult: 1.6,
      effects: [
        {
          type: "slow",
          chance: 0.5,
          duration: 2
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08 \xD71.6 \xB7 \u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E15\u0E34\u0E14\u0E2A\u0E42\u0E25\u0E27\u0E4C (SPD \u221220%, 2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "earth_m1",
      name: "\u0E18\u0E23\u0E13\u0E35\u0E2A\u0E39\u0E1A",
      element: "earth",
      tier: "M",
      baseChance: 0.15,
      damageMult: 1.65,
      effects: [
        {
          type: "slow",
          chance: 1,
          duration: 2
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08 \xD71.65 \xB7 \u0E15\u0E34\u0E14\u0E2A\u0E42\u0E25\u0E27\u0E4C\u0E41\u0E19\u0E48\u0E19\u0E2D\u0E19 (SPD \u221220%, FLEE \u221210, 2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "earth_m2",
      name: "\u0E01\u0E33\u0E41\u0E1E\u0E07\u0E14\u0E34\u0E19",
      element: "earth",
      tier: "M",
      baseChance: 0.15,
      damageMult: 1.1,
      effects: [
        {
          type: "buff_def",
          target: "self",
          value: 0.3,
          duration: 2
        },
        {
          type: "buff_block",
          target: "self",
          value: 15,
          duration: 2
        },
        {
          type: "taunt",
          target: "enemy",
          chance: 0.7,
          duration: 2
        }
      ],
      description: "\u0E1A\u0E31\u0E1F DEF +30%, Block +15% \u0E41\u0E25\u0E30\u0E42\u0E2D\u0E01\u0E32\u0E2A 70% \u0E22\u0E31\u0E48\u0E27\u0E22\u0E38 \u{1F4A2} (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) + \u0E15\u0E35 \xD71.1"
    },
    {
      id: "earth_l",
      name: "\u0E41\u0E1C\u0E48\u0E19\u0E14\u0E34\u0E19\u0E44\u0E2B\u0E27",
      element: "earth",
      tier: "L",
      baseChance: 0.1,
      damageMult: 2.2,
      effects: [
        {
          type: "slow",
          chance: 1,
          duration: 2
        },
        {
          type: "stone_curse",
          chance: 0.35,
          duration: 1
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08 \xD72.2 \xB7 \u0E15\u0E34\u0E14\u0E2A\u0E42\u0E25\u0E27\u0E4C 2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19 + \u0E42\u0E2D\u0E01\u0E32\u0E2A 35% \u0E2A\u0E32\u0E1B\u0E01\u0E25\u0E32\u0E22\u0E40\u0E1B\u0E47\u0E19\u0E2B\u0E34\u0E19 \u{1F5FF} (1 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19: \u0E01\u0E25\u0E32\u0E22\u0E40\u0E1B\u0E47\u0E19\u0E18\u0E32\u0E15\u0E38\u0E14\u0E34\u0E19 \u0E2B\u0E49\u0E32\u0E21\u0E42\u0E08\u0E21\u0E15\u0E35\u0E41\u0E25\u0E30\u0E2B\u0E49\u0E32\u0E21\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39)"
    },
    {
      id: "lightning_s",
      name: "\u0E1B\u0E23\u0E30\u0E01\u0E32\u0E22\u0E44\u0E1F\u0E1F\u0E49\u0E32",
      element: "lightning",
      tier: "S",
      baseChance: 0.2,
      damageMult: 1.6,
      bonusAb: 15,
      effects: [
        {
          type: "paralysis",
          chance: 0.3,
          duration: 2
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08 \xD71.6 \xB7 \u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30\u0E40\u0E1E\u0E34\u0E48\u0E21 +15% \u0E43\u0E19\u0E17\u0E48\u0E32\u0E19\u0E35\u0E49 + \u0E42\u0E2D\u0E01\u0E32\u0E2A 30% \u0E15\u0E34\u0E14\u0E2D\u0E31\u0E21\u0E1E\u0E32\u0E15 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19: SPD -25%, \u0E0A\u0E30\u0E07\u0E31\u0E01 60%)"
    },
    {
      id: "lightning_m1",
      name: "\u0E42\u0E0B\u0E48\u0E2A\u0E32\u0E22\u0E1F\u0E49\u0E32",
      element: "lightning",
      tier: "M",
      baseChance: 0.15,
      damageMult: 1.65,
      effects: [
        {
          type: "paralysis",
          chance: 0.55,
          duration: 2
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08 \xD71.65 \xB7 \u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E01\u0E23\u0E30\u0E41\u0E2A\u0E44\u0E1F\u0E0A\u0E47\u0E2D\u0E15 \u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E15\u0E34\u0E14\u0E2D\u0E31\u0E21\u0E1E\u0E32\u0E15 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19: SPD -25%, \u0E0A\u0E30\u0E07\u0E31\u0E01 60%)"
    },
    {
      id: "lightning_m2",
      name: "\u0E2A\u0E19\u0E32\u0E21\u0E0A\u0E32\u0E23\u0E4C\u0E08\u0E1E\u0E25\u0E31\u0E07",
      element: "lightning",
      tier: "M",
      baseChance: 0.15,
      damageMult: 1.1,
      effects: [
        {
          type: "buff_atk",
          target: "self",
          value: 0.2,
          duration: 2
        },
        {
          type: "buff_ab",
          target: "self",
          value: 20,
          duration: 2
        }
      ],
      description: "\u0E1A\u0E31\u0E1F ATK +20% \u0E41\u0E25\u0E30 Armor Break +20% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) + \u0E15\u0E35 \xD71.1"
    },
    {
      id: "lightning_l",
      name: "\u0E1F\u0E49\u0E32\u0E1C\u0E48\u0E32\u0E1E\u0E34\u0E42\u0E23\u0E18",
      element: "lightning",
      tier: "L",
      baseChance: 0.1,
      damageMult: 2.2,
      effects: [
        {
          type: "stun",
          chance: 0.45,
          duration: 1
        },
        {
          type: "paralysis",
          chance: 0.65,
          duration: 2
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08 \xD72.2 \xB7 \u0E42\u0E2D\u0E01\u0E32\u0E2A 45% \u0E15\u0E34\u0E14\u0E2A\u0E15\u0E31\u0E19 1 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19 \u0E41\u0E25\u0E30\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E0A\u0E47\u0E2D\u0E15\u0E15\u0E34\u0E14\u0E2D\u0E31\u0E21\u0E1E\u0E32\u0E15 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19: SPD -25%, \u0E0A\u0E30\u0E07\u0E31\u0E01 60%)"
    },
    {
      id: "ice_s",
      name: "\u0E40\u0E01\u0E25\u0E47\u0E14\u0E19\u0E49\u0E33\u0E41\u0E02\u0E47\u0E07",
      element: "ice",
      tier: "S",
      baseChance: 0.2,
      damageMult: 1.6,
      effects: [
        {
          type: "debuff_spd",
          target: "enemy",
          value: 0.15,
          duration: 2
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08 \xD71.6 \xB7 \u0E25\u0E14 SPD \u0E28\u0E31\u0E15\u0E23\u0E39 15% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "ice_m1",
      name: "\u0E2B\u0E2D\u0E01\u0E19\u0E49\u0E33\u0E41\u0E02\u0E47\u0E07",
      element: "ice",
      tier: "M",
      baseChance: 0.15,
      damageMult: 1.65,
      effects: [
        {
          type: "freeze",
          chance: 0.3,
          duration: 1
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08 \xD71.65 \xB7 \u0E42\u0E2D\u0E01\u0E32\u0E2A 30% \u0E15\u0E34\u0E14\u0E41\u0E0A\u0E48\u0E41\u0E02\u0E47\u0E07 1 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19"
    },
    {
      id: "ice_m2",
      name: "\u0E40\u0E01\u0E23\u0E32\u0E30\u0E40\u0E2B\u0E21\u0E31\u0E19\u0E15\u0E4C",
      element: "ice",
      tier: "M",
      baseChance: 0.15,
      damageMult: 0,
      effects: [
        {
          type: "ice_skin",
          target: "self",
          duration: 2
        },
        {
          type: "shield",
          target: "self",
          value: 0.15,
          duration: 2
        }
      ],
      description: "\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E40\u0E01\u0E23\u0E32\u0E30 15% Max HP \u0E41\u0E25\u0E30\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E1C\u0E34\u0E27\u0E01\u0E32\u0E22\u0E40\u0E22\u0E37\u0E2D\u0E01\u0E41\u0E02\u0E47\u0E07 \u2744\uFE0F (DEF +20%, SPD \u221230%, \u0E16\u0E39\u0E01\u0E15\u0E35\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 40% \u0E41\u0E0A\u0E48\u0E41\u0E02\u0E47\u0E07\u0E28\u0E31\u0E15\u0E23\u0E39\u0E41\u0E25\u0E30\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E18\u0E32\u0E15\u0E38\u0E19\u0E49\u0E33\u0E41\u0E02\u0E47\u0E07) (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "ice_l",
      name: "\u0E1E\u0E32\u0E22\u0E38\u0E2B\u0E34\u0E21\u0E30",
      element: "ice",
      tier: "L",
      baseChance: 0.1,
      damageMult: 2.2,
      effects: [
        {
          type: "freeze",
          chance: 0.55,
          bonusChanceIfSlowed: 0.2,
          duration: 1
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08 \xD72.2 \xB7 \u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E15\u0E34\u0E14\u0E41\u0E0A\u0E48\u0E41\u0E02\u0E47\u0E07 1 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19 (\u0E16\u0E49\u0E32\u0E28\u0E31\u0E15\u0E23\u0E39\u0E15\u0E34\u0E14\u0E2A\u0E42\u0E25\u0E27\u0E4C\u0E2D\u0E22\u0E39\u0E48 \u0E42\u0E2D\u0E01\u0E32\u0E2A\u0E40\u0E1B\u0E47\u0E19 75%)"
    },
    {
      id: "plant_s",
      name: "\u0E40\u0E16\u0E32\u0E27\u0E31\u0E25\u0E22\u0E4C\u0E14\u0E39\u0E14\u0E40\u0E25\u0E37\u0E2D\u0E14",
      element: "plant",
      tier: "S",
      baseChance: 0.2,
      damageMult: 1.5,
      lifestealPct: 0.3,
      effects: [],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08 \xD71.5 \xB7 \u0E14\u0E39\u0E14 HP 30% \u0E02\u0E2D\u0E07\u0E14\u0E32\u0E40\u0E21\u0E08\u0E17\u0E35\u0E48\u0E17\u0E33\u0E44\u0E14\u0E49"
    },
    {
      id: "plant_m1",
      name: "\u0E2B\u0E19\u0E32\u0E21\u0E1E\u0E31\u0E19\u0E18\u0E19\u0E32\u0E01\u0E32\u0E23",
      element: "plant",
      tier: "M",
      baseChance: 0.15,
      damageMult: 1.65,
      effects: [
        {
          type: "root",
          chance: 1,
          duration: 2
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08 \xD71.65 \xB7 \u0E15\u0E34\u0E14\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E15\u0E23\u0E36\u0E07 (FLEE=0, \u0E2B\u0E49\u0E32\u0E21\u0E2A\u0E25\u0E31\u0E1A\u0E15\u0E31\u0E27 2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "plant_m2",
      name: "\u0E1E\u0E25\u0E31\u0E07\u0E1F\u0E37\u0E49\u0E19\u0E04\u0E37\u0E19\u0E1B\u0E48\u0E32",
      element: "plant",
      tier: "M",
      baseChance: 0.15,
      damageMult: 1.3,
      lifestealPct: 0.5,
      effects: [
        {
          type: "regen",
          target: "self",
          value: 0.06,
          duration: 2
        }
      ],
      description: "\u0E14\u0E39\u0E14 HP \xD71.3 \u0E14\u0E32\u0E40\u0E21\u0E08 (\u0E14\u0E39\u0E14 50%) + \u0E1F\u0E37\u0E49\u0E19 HP \u0E15\u0E48\u0E2D\u0E40\u0E19\u0E37\u0E48\u0E2D\u0E07 6%/\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "plant_l",
      name: "\u0E1B\u0E48\u0E32\u0E01\u0E25\u0E37\u0E19\u0E01\u0E34\u0E19",
      element: "plant",
      tier: "L",
      baseChance: 0.1,
      damageMult: 2.1,
      lifestealPct: 0.4,
      effects: [
        {
          type: "root",
          chance: 1,
          duration: 2
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08 \xD72.1 \xB7 \u0E14\u0E39\u0E14 HP 40% \u0E02\u0E2D\u0E07\u0E14\u0E32\u0E40\u0E21\u0E08\u0E17\u0E35\u0E48\u0E17\u0E33\u0E44\u0E14\u0E49 + \u0E15\u0E34\u0E14\u0E15\u0E23\u0E36\u0E07 2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19"
    },
    {
      id: "poison_s",
      name: "\u0E40\u0E02\u0E47\u0E21\u0E1E\u0E34\u0E29",
      element: "poison",
      tier: "S",
      baseChance: 0.2,
      damageMult: 1.55,
      effects: [
        {
          type: "poison",
          chance: 0.6,
          duration: 3
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08 \xD71.55 \xB7 \u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E15\u0E34\u0E14\u0E1E\u0E34\u0E29 (3 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "poison_m1",
      name: "\u0E2B\u0E21\u0E2D\u0E01\u0E1E\u0E34\u0E29\u0E2D\u0E48\u0E2D\u0E19\u0E41\u0E23\u0E07",
      element: "poison",
      tier: "M",
      baseChance: 0.15,
      damageMult: 1.6,
      effects: [
        {
          type: "poison",
          chance: 1,
          duration: 3
        },
        {
          type: "debuff_atk",
          target: "enemy",
          value: 0.15,
          duration: 2
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08 \xD71.6 \xB7 \u0E15\u0E34\u0E14\u0E1E\u0E34\u0E29\u0E41\u0E19\u0E48\u0E19\u0E2D\u0E19 (3 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) + \u0E25\u0E14 ATK \u0E28\u0E31\u0E15\u0E23\u0E39 15% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "poison_m2",
      name: "\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E2D\u0E2A\u0E23\u0E1E\u0E34\u0E29",
      element: "poison",
      tier: "M",
      baseChance: 0.15,
      damageMult: 1.75,
      bonusIfTargetHas: {
        status: "poison",
        extraMult: 0.2
      },
      effects: [
        {
          type: "bleed",
          chance: 0.6,
          duration: 2
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08 \xD71.75 \xB7 \u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E15\u0E34\u0E14\u0E40\u0E25\u0E37\u0E2D\u0E14\u0E44\u0E2B\u0E25 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) (\u0E16\u0E49\u0E32\u0E28\u0E31\u0E15\u0E23\u0E39\u0E15\u0E34\u0E14\u0E1E\u0E34\u0E29\u0E2D\u0E22\u0E39\u0E48\u0E41\u0E25\u0E49\u0E27 \u0E14\u0E32\u0E40\u0E21\u0E08\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E40\u0E1B\u0E47\u0E19 \xD72.1)"
    },
    {
      id: "poison_l",
      name: "\u0E1E\u0E34\u0E29\u0E01\u0E31\u0E14\u0E01\u0E23\u0E48\u0E2D\u0E19",
      element: "poison",
      tier: "L",
      baseChance: 0.1,
      damageMult: 2.1,
      effects: [
        {
          type: "poison",
          chance: 1,
          stacks: 2,
          duration: 3
        },
        {
          type: "debuff_def",
          target: "enemy",
          value: 0.2,
          duration: 2
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08 \xD72.1 \xB7 \u0E15\u0E34\u0E14\u0E1E\u0E34\u0E29 2 \u0E0A\u0E31\u0E49\u0E19\u0E17\u0E31\u0E19\u0E17\u0E35 (3 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) + \u0E25\u0E14 DEF \u0E28\u0E31\u0E15\u0E23\u0E39 20% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "dark_s",
      name: "\u0E40\u0E25\u0E47\u0E1A\u0E40\u0E07\u0E32",
      element: "dark",
      tier: "S",
      baseChance: 0.2,
      damageMult: 1.6,
      effects: [
        {
          type: "blind",
          chance: 0.45,
          duration: 1
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08 \xD71.6 \xB7 \u0E42\u0E2D\u0E01\u0E32\u0E2A 45% \u0E15\u0E34\u0E14\u0E15\u0E32\u0E1A\u0E2D\u0E14 (HIT \u221220, 1 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "dark_m1",
      name: "\u0E21\u0E48\u0E32\u0E19\u0E21\u0E37\u0E14\u0E1A\u0E2D\u0E14",
      element: "dark",
      tier: "M",
      baseChance: 0.15,
      damageMult: 1.6,
      effects: [
        {
          type: "blind",
          chance: 1,
          duration: 1
        },
        {
          type: "silence",
          chance: 0.45,
          duration: 2
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08 \xD71.6 \xB7 \u0E15\u0E34\u0E14\u0E15\u0E32\u0E1A\u0E2D\u0E14\u0E41\u0E19\u0E48\u0E19\u0E2D\u0E19 (1 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) + \u0E42\u0E2D\u0E01\u0E32\u0E2A 45% \u0E15\u0E34\u0E14\u0E43\u0E1A\u0E49 \u{1F515} (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "dark_m2",
      name: "\u0E14\u0E39\u0E14\u0E01\u0E25\u0E37\u0E19\u0E40\u0E07\u0E32",
      element: "dark",
      tier: "M",
      baseChance: 0.15,
      damageMult: 1.5,
      effects: [
        {
          type: "debuff_atk",
          target: "enemy",
          value: 0.15,
          duration: 2
        },
        {
          type: "buff_atk",
          target: "self",
          value: 0.15,
          duration: 2
        },
        {
          type: "dispel",
          target: "enemy",
          chance: 0.3,
          count: 1
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08 \xD71.5 \xB7 \u0E02\u0E42\u0E21\u0E22 ATK \u0E28\u0E31\u0E15\u0E23\u0E39 15% \u0E21\u0E32\u0E40\u0E1B\u0E47\u0E19\u0E02\u0E2D\u0E07\u0E15\u0E31\u0E27\u0E40\u0E2D\u0E07 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) + \u0E42\u0E2D\u0E01\u0E32\u0E2A 30% \u0E2A\u0E38\u0E48\u0E21\u0E25\u0E1A\u0E25\u0E49\u0E32\u0E07\u0E1A\u0E31\u0E1F\u0E14\u0E49\u0E32\u0E19\u0E14\u0E35\u0E02\u0E2D\u0E07\u0E28\u0E31\u0E15\u0E23\u0E39 1 \u0E2D\u0E22\u0E48\u0E32\u0E07"
    },
    {
      id: "dark_l",
      name: "\u0E01\u0E25\u0E37\u0E19\u0E01\u0E34\u0E19\u0E04\u0E27\u0E32\u0E21\u0E21\u0E37\u0E14",
      element: "dark",
      tier: "L",
      baseChance: 0.1,
      damageMult: 2.2,
      effects: [
        {
          type: "blind",
          chance: 1,
          duration: 1
        },
        {
          type: "curse",
          chance: 0.45
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08 \xD72.2 \xB7 \u0E15\u0E34\u0E14\u0E15\u0E32\u0E1A\u0E2D\u0E14 1 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19 + \u0E42\u0E2D\u0E01\u0E32\u0E2A 45% \u0E15\u0E34\u0E14\u0E04\u0E33\u0E2A\u0E32\u0E1B\u0E21\u0E23\u0E13\u0E30 \u{1F52E} (\u0E25\u0E14 HP 3% \u0E17\u0E38\u0E01\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E08\u0E19\u0E01\u0E27\u0E48\u0E32\u0E08\u0E30\u0E15\u0E32\u0E22 \u0E25\u0E49\u0E32\u0E07\u0E14\u0E49\u0E27\u0E22 Cleanse \u0E40\u0E17\u0E48\u0E32\u0E19\u0E31\u0E49\u0E19)"
    },
    {
      id: "light_s",
      name: "\u0E25\u0E33\u0E41\u0E2A\u0E07\u0E28\u0E31\u0E01\u0E14\u0E34\u0E4C\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C",
      element: "light",
      tier: "S",
      baseChance: 0.2,
      damageMult: 1.6,
      effects: [
        {
          type: "buff_hit",
          target: "self",
          value: 15,
          duration: 2
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08 \xD71.6 \xB7 \u0E1A\u0E31\u0E1F HIT \u0E15\u0E31\u0E27\u0E40\u0E2D\u0E07 +15 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "light_m1",
      name: "\u0E41\u0E2A\u0E07\u0E1E\u0E34\u0E1E\u0E32\u0E01\u0E29\u0E32",
      element: "light",
      tier: "M",
      baseChance: 0.15,
      damageMult: 1.65,
      effects: [
        {
          type: "debuff_atk",
          target: "enemy",
          value: 0.15,
          duration: 2
        },
        {
          type: "debuff_cri",
          target: "enemy",
          value: 15,
          duration: 2
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08 \xD71.65 \xB7 \u0E25\u0E14 ATK \u0E41\u0E25\u0E30 CRI% \u0E28\u0E31\u0E15\u0E23\u0E39 15% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "light_m2",
      name: "\u0E1B\u0E23\u0E32\u0E01\u0E32\u0E23\u0E41\u0E2B\u0E48\u0E07\u0E41\u0E2A\u0E07",
      element: "light",
      tier: "M",
      baseChance: 0.15,
      damageMult: 0,
      effects: [
        {
          type: "shield",
          target: "self",
          value: 0.25,
          duration: 2
        },
        {
          type: "cleanse",
          target: "self",
          count: 1
        }
      ],
      description: "\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E40\u0E01\u0E23\u0E32\u0E30\u0E23\u0E31\u0E1A\u0E14\u0E32\u0E40\u0E21\u0E08 25% \u0E02\u0E2D\u0E07 Max HP (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) + \u0E25\u0E49\u0E32\u0E07\u0E14\u0E35\u0E1A\u0E31\u0E1F 1 \u0E2D\u0E22\u0E48\u0E32\u0E07"
    },
    {
      id: "light_l",
      name: "\u0E23\u0E31\u0E28\u0E21\u0E35\u0E1A\u0E23\u0E34\u0E2A\u0E38\u0E17\u0E18\u0E34\u0E4C",
      element: "light",
      tier: "L",
      baseChance: 0.1,
      damageMult: 2.1,
      effects: [
        {
          type: "shield",
          target: "self",
          value: 0.2,
          duration: 2
        },
        {
          type: "debuff_atk",
          target: "enemy",
          value: 0.2,
          duration: 2
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08 \xD72.1 \xB7 \u0E2A\u0E23\u0E49\u0E32\u0E07\u0E40\u0E01\u0E23\u0E32\u0E30\u0E43\u0E2B\u0E49\u0E15\u0E31\u0E27\u0E40\u0E2D\u0E07 20% Max HP (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) + \u0E25\u0E14 ATK \u0E28\u0E31\u0E15\u0E23\u0E39 20%"
    },
    {
      id: "martial_s",
      name: "\u0E2B\u0E21\u0E31\u0E14\u0E01\u0E23\u0E30\u0E41\u0E17\u0E01\u0E08\u0E38\u0E14\u0E15\u0E32\u0E22",
      element: "neutral",
      branch: "martial",
      unlockedByDefault: true,
      tier: "S",
      baseChance: 0.2,
      damageMult: 1.6,
      effects: [
        {
          type: "blind",
          chance: 0.45,
          duration: 2
        }
      ],
      description: "\u0E42\u0E08\u0E21\u0E15\u0E35\u0E44\u0E23\u0E49\u0E18\u0E32\u0E15\u0E38 \xD71.60 \xB7 \u0E42\u0E2D\u0E01\u0E32\u0E2A 45% \u0E15\u0E34\u0E14\u0E15\u0E32\u0E1A\u0E2D\u0E14 (HIT \u221220, CRI \u221210%, 2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "martial_m1",
      name: "\u0E40\u0E15\u0E30\u0E15\u0E31\u0E14\u0E02\u0E32\u0E1E\u0E2A\u0E38\u0E18\u0E32",
      element: "neutral",
      branch: "martial",
      unlockedByDefault: true,
      tier: "M",
      baseChance: 0.15,
      damageMult: 1.65,
      effects: [
        {
          type: "slow",
          chance: 0.65,
          duration: 2
        },
        {
          type: "root",
          chance: 0.35,
          duration: 2
        }
      ],
      description: "\u0E42\u0E08\u0E21\u0E15\u0E35\u0E44\u0E23\u0E49\u0E18\u0E32\u0E15\u0E38 \xD71.65 \xB7 \u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E15\u0E34\u0E14\u0E2A\u0E42\u0E25\u0E27\u0E4C (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E42\u0E2D\u0E01\u0E32\u0E2A 35% \u0E15\u0E34\u0E14\u0E15\u0E23\u0E36\u0E07 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "martial_m2",
      name: "\u0E1D\u0E48\u0E32\u0E21\u0E37\u0E2D\u0E2A\u0E30\u0E17\u0E49\u0E32\u0E19\u0E17\u0E23\u0E27\u0E07",
      element: "neutral",
      branch: "martial",
      unlockedByDefault: true,
      tier: "M",
      baseChance: 0.15,
      damageMult: 1.65,
      effects: [
        {
          type: "burn",
          chance: 0.6,
          duration: 2
        },
        {
          type: "stun",
          chance: 0.3,
          duration: 1
        }
      ],
      description: "\u0E42\u0E08\u0E21\u0E15\u0E35\u0E44\u0E23\u0E49\u0E18\u0E32\u0E15\u0E38 \xD71.65 \xB7 \u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E15\u0E34\u0E14\u0E40\u0E1C\u0E32\u0E44\u0E2B\u0E21\u0E49/\u0E1A\u0E32\u0E14\u0E40\u0E08\u0E47\u0E1A\u0E20\u0E32\u0E22\u0E43\u0E19 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E42\u0E2D\u0E01\u0E32\u0E2A 30% \u0E15\u0E34\u0E14\u0E2A\u0E15\u0E31\u0E19 (1 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "martial_l",
      name: "\u0E40\u0E1E\u0E25\u0E07\u0E22\u0E38\u0E17\u0E18\u0E4C\u0E2A\u0E22\u0E1A\u0E21\u0E32\u0E23",
      element: "neutral",
      branch: "martial",
      unlockedByDefault: true,
      tier: "L",
      baseChance: 0.1,
      damageMult: 2.2,
      effects: [
        {
          type: "stun",
          chance: 0.65,
          duration: 1
        },
        {
          type: "slow",
          chance: 0.65,
          duration: 2
        }
      ],
      description: "\u0E42\u0E08\u0E21\u0E15\u0E35\u0E44\u0E23\u0E49\u0E18\u0E32\u0E15\u0E38 \xD72.20 \xB7 \u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E15\u0E34\u0E14\u0E2A\u0E15\u0E31\u0E19 (1 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E15\u0E34\u0E14\u0E2A\u0E42\u0E25\u0E27\u0E4C (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "medical_s",
      name: "\u0E2A\u0E21\u0E38\u0E19\u0E44\u0E1E\u0E23\u0E1E\u0E31\u0E19\u0E41\u0E1C\u0E25",
      element: "neutral",
      branch: "medical",
      unlockedByDefault: true,
      tier: "S",
      baseChance: 0.2,
      damageMult: 0.8,
      effects: [
        {
          type: "heal_pct",
          target: "self",
          chance: 1,
          value: 0.12
        },
        {
          type: "regen",
          target: "self",
          chance: 0.5,
          value: 0.06,
          duration: 2
        }
      ],
      description: "\u0E15\u0E35\u0E44\u0E23\u0E49\u0E18\u0E32\u0E15\u0E38 \xD70.80 \xB7 \u0E1F\u0E37\u0E49\u0E19 HP 12% Max HP + \u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E44\u0E14\u0E49 Regen 6%/\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "medical_m1",
      name: "\u0E40\u0E02\u0E47\u0E21\u0E17\u0E34\u0E1E\u0E22\u0E4C\u0E16\u0E2D\u0E19\u0E1E\u0E34\u0E29",
      element: "neutral",
      branch: "medical",
      unlockedByDefault: true,
      tier: "M",
      baseChance: 0.15,
      damageMult: 0.9,
      effects: [
        {
          type: "heal_pct",
          target: "self",
          chance: 1,
          value: 0.15
        },
        {
          type: "cleanse",
          target: "self",
          chance: 0.75,
          count: 1
        },
        {
          type: "sp_change",
          target: "self",
          chance: 1,
          value: 20
        }
      ],
      description: "\u0E15\u0E35\u0E44\u0E23\u0E49\u0E18\u0E32\u0E15\u0E38 \xD70.90 \xB7 \u0E1F\u0E37\u0E49\u0E19 HP 15% Max HP, \u0E1F\u0E37\u0E49\u0E19 SP +20 + \u0E42\u0E2D\u0E01\u0E32\u0E2A 75% \u0E25\u0E49\u0E32\u0E07\u0E14\u0E35\u0E1A\u0E31\u0E1F\u0E15\u0E31\u0E27\u0E40\u0E2D\u0E07 1 \u0E2D\u0E22\u0E48\u0E32\u0E07"
    },
    {
      id: "medical_m2",
      name: "\u0E2B\u0E31\u0E15\u0E16\u0E4C\u0E40\u0E17\u0E27\u0E30\u0E1F\u0E37\u0E49\u0E19\u0E0A\u0E35\u0E1E",
      element: "neutral",
      branch: "medical",
      unlockedByDefault: true,
      tier: "M",
      baseChance: 0.15,
      damageMult: 0,
      effects: [
        {
          type: "heal_pct",
          target: "self",
          chance: 1,
          value: 0.22
        },
        {
          type: "buff_def",
          target: "self",
          chance: 0.6,
          value: 0.25,
          duration: 2
        }
      ],
      description: "\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP \u0E15\u0E31\u0E27\u0E40\u0E2D\u0E07 22% Max HP + \u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E1A\u0E31\u0E1F DEF +25% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "medical_l",
      name: "\u0E1B\u0E32\u0E0F\u0E34\u0E2B\u0E32\u0E23\u0E34\u0E22\u0E4C\u0E41\u0E2B\u0E48\u0E07\u0E0A\u0E35\u0E27\u0E34\u0E15",
      element: "neutral",
      branch: "medical",
      unlockedByDefault: true,
      tier: "L",
      baseChance: 0.1,
      damageMult: 0,
      effects: [
        {
          type: "heal_pct",
          target: "self",
          chance: 1,
          value: 0.28
        },
        {
          type: "sp_change",
          target: "self",
          chance: 1,
          value: 35
        },
        {
          type: "cleanse",
          target: "self",
          chance: 0.8,
          count: 99
        },
        {
          type: "shield",
          target: "self",
          chance: 0.8,
          value: 0.15,
          duration: 2
        }
      ],
      description: "\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP \u0E15\u0E31\u0E27\u0E40\u0E2D\u0E07 28% Max HP, \u0E1F\u0E37\u0E49\u0E19 SP +35 + \u0E42\u0E2D\u0E01\u0E32\u0E2A 80% \u0E25\u0E49\u0E32\u0E07\u0E14\u0E35\u0E1A\u0E31\u0E1F\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14\u0E41\u0E25\u0E30\u0E44\u0E14\u0E49\u0E40\u0E01\u0E23\u0E32\u0E30 15% Max HP (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "trick_s",
      name: "\u0E17\u0E23\u0E32\u0E22\u0E1E\u0E23\u0E32\u0E07\u0E15\u0E32",
      element: "neutral",
      branch: "trick",
      unlockedByDefault: true,
      tier: "S",
      baseChance: 0.2,
      damageMult: 1.15,
      effects: [
        {
          type: "debuff_atk",
          target: "enemy",
          chance: 0.65,
          value: 0.15,
          duration: 2
        },
        {
          type: "debuff_hit",
          target: "enemy",
          chance: 0.65,
          value: 15,
          duration: 2
        }
      ],
      description: "\u0E15\u0E35\u0E44\u0E23\u0E49\u0E18\u0E32\u0E15\u0E38 \xD71.15 \xB7 \u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E25\u0E14 ATK \u0E28\u0E31\u0E15\u0E23\u0E39 15% \u0E41\u0E25\u0E30\u0E25\u0E14 HIT 15 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "trick_m1",
      name: "\u0E01\u0E31\u0E1A\u0E14\u0E31\u0E01\u0E17\u0E25\u0E32\u0E22\u0E40\u0E01\u0E23\u0E32\u0E30",
      element: "neutral",
      branch: "trick",
      unlockedByDefault: true,
      tier: "M",
      baseChance: 0.15,
      damageMult: 1.2,
      effects: [
        {
          type: "debuff_def",
          target: "enemy",
          chance: 0.75,
          value: 0.25,
          duration: 2
        },
        {
          type: "debuff_spd",
          target: "enemy",
          chance: 0.75,
          value: 0.15,
          duration: 2
        },
        {
          type: "vulnerable",
          target: "enemy",
          chance: 0.5,
          duration: 2
        }
      ],
      description: "\u0E15\u0E35\u0E44\u0E23\u0E49\u0E18\u0E32\u0E15\u0E38 \xD71.20 \xB7 \u0E25\u0E14 DEF 25%, SPD 15% \u0E41\u0E25\u0E30\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E15\u0E34\u0E14\u0E40\u0E1B\u0E23\u0E32\u0E30\u0E1A\u0E32\u0E07 \u{1F494} (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "trick_m2",
      name: "\u0E01\u0E25\u0E25\u0E27\u0E07\u0E15\u0E31\u0E14\u0E01\u0E33\u0E25\u0E31\u0E07",
      element: "neutral",
      branch: "trick",
      unlockedByDefault: true,
      tier: "M",
      baseChance: 0.15,
      damageMult: 1.2,
      effects: [
        {
          type: "debuff_cri",
          target: "enemy",
          chance: 0.75,
          value: 20,
          duration: 2
        },
        {
          type: "debuff_atk",
          target: "enemy",
          chance: 0.75,
          value: 0.2,
          duration: 2
        },
        {
          type: "gauge_change",
          target: "enemy",
          chance: 0.75,
          value: -15
        },
        {
          type: "sp_change",
          target: "enemy",
          chance: 0.75,
          value: -15
        }
      ],
      description: "\u0E15\u0E35\u0E44\u0E23\u0E49\u0E18\u0E32\u0E15\u0E38 \xD71.20 \xB7 \u0E42\u0E2D\u0E01\u0E32\u0E2A 75% \u0E25\u0E14 CRI% \u0E28\u0E31\u0E15\u0E23\u0E39 20%, \u0E25\u0E14 ATK 20% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19), \u0E25\u0E14\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22 15 \u0E41\u0E25\u0E30\u0E15\u0E31\u0E14 SP \u0E28\u0E31\u0E15\u0E23\u0E39 \u221215"
    },
    {
      id: "trick_l",
      name: "\u0E04\u0E48\u0E32\u0E22\u0E01\u0E25\u0E25\u0E27\u0E07\u0E2A\u0E31\u0E07\u0E2B\u0E32\u0E23",
      element: "neutral",
      branch: "trick",
      unlockedByDefault: true,
      tier: "L",
      baseChance: 0.1,
      damageMult: 1.35,
      effects: [
        {
          type: "debuff_atk",
          target: "enemy",
          chance: 0.85,
          value: 0.25,
          duration: 2
        },
        {
          type: "debuff_def",
          target: "enemy",
          chance: 0.85,
          value: 0.25,
          duration: 2
        },
        {
          type: "debuff_spd",
          target: "enemy",
          chance: 0.85,
          value: 0.2,
          duration: 2
        },
        {
          type: "blind",
          target: "enemy",
          chance: 0.85,
          duration: 2
        },
        {
          type: "sp_change",
          target: "enemy",
          chance: 0.85,
          value: -20
        }
      ],
      description: "\u0E15\u0E35\u0E44\u0E23\u0E49\u0E18\u0E32\u0E15\u0E38 \xD71.35 \xB7 \u0E42\u0E2D\u0E01\u0E32\u0E2A 85% \u0E25\u0E14 ATK 25%, DEF 25%, SPD 20%, \u0E15\u0E34\u0E14\u0E15\u0E32\u0E1A\u0E2D\u0E14 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E15\u0E31\u0E14 SP \u0E28\u0E31\u0E15\u0E23\u0E39 \u221220"
    },
    {
      id: "catalyst_s",
      name: "\u0E01\u0E23\u0E30\u0E15\u0E38\u0E49\u0E19\u0E0A\u0E35\u0E1E\u0E08\u0E23",
      element: "neutral",
      branch: "catalyst",
      unlockedByDefault: true,
      tier: "S",
      baseChance: 0.2,
      damageMult: 0.8,
      effects: [
        {
          type: "buff_spd",
          target: "self",
          chance: 0.7,
          value: 0.2,
          duration: 2
        },
        {
          type: "buff_atk",
          target: "self",
          chance: 0.7,
          value: 0.15,
          duration: 2
        },
        {
          type: "gauge_change",
          target: "self",
          chance: 0.7,
          value: 10
        }
      ],
      description: "\u0E15\u0E35\u0E44\u0E23\u0E49\u0E18\u0E32\u0E15\u0E38 \xD70.80 \xB7 \u0E42\u0E2D\u0E01\u0E32\u0E2A 70% \u0E1A\u0E31\u0E1F SPD +20%, ATK +15% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22 +10"
    },
    {
      id: "catalyst_m1",
      name: "\u0E40\u0E23\u0E48\u0E07\u0E1B\u0E23\u0E30\u0E08\u0E38\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13",
      element: "neutral",
      branch: "catalyst",
      unlockedByDefault: true,
      tier: "M",
      baseChance: 0.15,
      damageMult: 0.85,
      effects: [
        {
          type: "buff_cri",
          target: "self",
          chance: 0.75,
          value: 20,
          duration: 2
        },
        {
          type: "buff_ab",
          target: "self",
          chance: 0.75,
          value: 20,
          duration: 2
        },
        {
          type: "gauge_change",
          target: "self",
          chance: 0.75,
          value: 15
        }
      ],
      description: "\u0E15\u0E35\u0E44\u0E23\u0E49\u0E18\u0E32\u0E15\u0E38 \xD70.85 \xB7 \u0E42\u0E2D\u0E01\u0E32\u0E2A 75% \u0E1A\u0E31\u0E1F CRI% +20%, \u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30 +20% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22 +15"
    },
    {
      id: "catalyst_m2",
      name: "\u0E23\u0E30\u0E40\u0E1A\u0E34\u0E14\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32\u0E18\u0E32\u0E15\u0E38",
      element: "neutral",
      branch: "catalyst",
      unlockedByDefault: true,
      tier: "M",
      baseChance: 0.15,
      damageMult: 1,
      bonusIfTargetHas: {
        status: "burn_or_poison",
        extraMult: 0.5
      },
      effects: [
        {
          type: "buff_atk",
          target: "self",
          chance: 0.75,
          value: 0.25,
          duration: 2
        },
        {
          type: "buff_hit",
          target: "self",
          chance: 0.75,
          value: 20,
          duration: 2
        }
      ],
      description: "\u0E15\u0E35\u0E44\u0E23\u0E49\u0E18\u0E32\u0E15\u0E38 \xD71.00 \xB7 \u0E42\u0E2D\u0E01\u0E32\u0E2A 75% \u0E1A\u0E31\u0E1F ATK +25%, HIT +20 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) (\u0E16\u0E49\u0E32\u0E28\u0E31\u0E15\u0E23\u0E39\u0E15\u0E34\u0E14\u0E40\u0E1C\u0E32\u0E44\u0E2B\u0E21\u0E49/\u0E1E\u0E34\u0E29 \u0E41\u0E23\u0E07\u0E02\u0E36\u0E49\u0E19 +50%)"
    },
    {
      id: "catalyst_l",
      name: "\u0E02\u0E35\u0E14\u0E08\u0E33\u0E01\u0E31\u0E14\u0E2A\u0E32\u0E22\u0E40\u0E25\u0E37\u0E2D\u0E14",
      element: "neutral",
      branch: "catalyst",
      unlockedByDefault: true,
      tier: "L",
      baseChance: 0.1,
      damageMult: 0,
      effects: [
        {
          type: "berserk",
          target: "self",
          chance: 0.85,
          duration: 2
        },
        {
          type: "gauge_change",
          target: "self",
          chance: 0.85,
          value: 25
        }
      ],
      description: "\u0E44\u0E21\u0E48\u0E42\u0E08\u0E21\u0E15\u0E35 \xB7 \u0E42\u0E2D\u0E01\u0E32\u0E2A 85% \u0E40\u0E02\u0E49\u0E32\u0E2A\u0E39\u0E48\u0E2A\u0E20\u0E32\u0E27\u0E30\u0E04\u0E25\u0E31\u0E48\u0E07\u0E28\u0E36\u0E01 \u{1F621} (ATK +30%, SPD +20%, DEF \u221220%, HIT \u221210, 2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22 +25"
    },
    {
      id: "secret_s",
      name: "\u0E1D\u0E19\u0E2A\u0E38\u0E23\u0E32",
      element: "neutral",
      branch: "secret",
      unlockedByDefault: true,
      tier: "S",
      baseChance: 0.2,
      damageMult: 1.1,
      effects: [
        {
          type: "wine_mist",
          target: "enemy",
          chance: 0.8,
          duration: 3
        },
        {
          type: "sleep",
          target: "enemy",
          chance: 0.4,
          duration: 2
        }
      ],
      description: "\u0E15\u0E35\u0E44\u0E23\u0E49\u0E18\u0E32\u0E15\u0E38 \xD71.10 \xB7 \u0E0A\u0E42\u0E25\u0E21\u0E1D\u0E19\u0E2A\u0E38\u0E23\u0E32 (3 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) + \u0E42\u0E2D\u0E01\u0E32\u0E2A 40% \u0E15\u0E34\u0E14\u0E2B\u0E25\u0E31\u0E1A\u0E43\u0E2B\u0E25 \u{1F4A4} (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "secret_m1",
      name: "\u0E01\u0E23\u0E30\u0E08\u0E01\u0E22\u0E32\u0E15\u0E30",
      element: "neutral",
      branch: "secret",
      unlockedByDefault: true,
      tier: "M",
      baseChance: 0.15,
      damageMult: 1.35,
      effects: [
        {
          type: "yata_mirror",
          target: "self",
          chance: 1,
          duration: 2
        }
      ],
      description: "\u0E15\u0E35\u0E44\u0E23\u0E49\u0E18\u0E32\u0E15\u0E38 \xD71.35 \xB7 \u0E01\u0E32\u0E07\u0E21\u0E48\u0E32\u0E19\u0E01\u0E23\u0E30\u0E08\u0E01\u0E22\u0E32\u0E15\u0E30 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E2A\u0E30\u0E17\u0E49\u0E2D\u0E19\u0E41\u0E2A\u0E07\u0E08\u0E49\u0E32\u0E17\u0E33\u0E43\u0E2B\u0E49\u0E1C\u0E39\u0E49\u0E42\u0E08\u0E21\u0E15\u0E35\u0E15\u0E34\u0E14\u0E15\u0E32\u0E1A\u0E2D\u0E14 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "secret_m2",
      name: "\u0E01\u0E23\u0E30\u0E1A\u0E27\u0E19\u0E17\u0E48\u0E32\u0E2A\u0E27\u0E19\u0E01\u0E25\u0E31\u0E1A",
      element: "neutral",
      branch: "secret",
      unlockedByDefault: true,
      tier: "M",
      baseChance: 0.15,
      damageMult: 1.45,
      effects: [
        {
          type: "counter_stance",
          target: "self",
          chance: 1,
          duration: 2
        }
      ],
      description: "\u0E15\u0E35\u0E44\u0E23\u0E49\u0E18\u0E32\u0E15\u0E38 \xD71.45 \xB7 \u0E40\u0E02\u0E49\u0E32\u0E17\u0E48\u0E32\u0E15\u0E31\u0E49\u0E07\u0E23\u0E31\u0E1A\u0E2A\u0E27\u0E19\u0E01\u0E25\u0E31\u0E1A (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E1F\u0E31\u0E19\u0E2A\u0E27\u0E19\u0E01\u0E25\u0E31\u0E1A\u0E17\u0E31\u0E19\u0E17\u0E35\u0E14\u0E49\u0E27\u0E22\u0E14\u0E32\u0E40\u0E21\u0E08 45% \u0E02\u0E2D\u0E07 ATK"
    },
    {
      id: "secret_m3",
      name: "\u0E2D\u0E31\u0E2A\u0E19\u0E35\u0E04\u0E25\u0E31\u0E48\u0E07",
      element: "neutral",
      branch: "secret",
      unlockedByDefault: true,
      tier: "M",
      baseChance: 0.15,
      damageMult: 1.4,
      effects: [
        {
          type: "raging_thunder",
          target: "self",
          chance: 1,
          duration: 3
        }
      ],
      description: "\u0E15\u0E35\u0E44\u0E23\u0E49\u0E18\u0E32\u0E15\u0E38 \xD71.40 \xB7 \u0E40\u0E23\u0E35\u0E22\u0E01\u0E40\u0E21\u0E06\u0E2D\u0E31\u0E2A\u0E19\u0E35\u0E04\u0E25\u0E31\u0E48\u0E07 (3 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E2A\u0E38\u0E48\u0E21\u0E1C\u0E48\u0E32\u0E2A\u0E32\u0E22\u0E1F\u0E49\u0E32\u0E17\u0E38\u0E01\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19 (\u0E42\u0E2D\u0E01\u0E32\u0E2A 70% \u0E1C\u0E48\u0E32\u0E28\u0E31\u0E15\u0E23\u0E39, 30% \u0E1C\u0E48\u0E32\u0E1E\u0E27\u0E01\u0E40\u0E14\u0E35\u0E22\u0E27\u0E01\u0E31\u0E19)"
    },
    {
      id: "secret_l",
      name: "\u0E27\u0E34\u0E0A\u0E32\u0E25\u0E31\u0E1A\u0E40\u0E07\u0E32\u0E21\u0E32\u0E22\u0E32",
      element: "neutral",
      branch: "secret",
      unlockedByDefault: true,
      tier: "L",
      baseChance: 0.1,
      damageMult: 1.2,
      effects: [
        {
          type: "shadow_clone",
          target: "self",
          chance: 1,
          duration: 3
        }
      ],
      description: "\u0E15\u0E35\u0E44\u0E23\u0E49\u0E18\u0E32\u0E15\u0E38 \xD71.20 \xB7 \u0E40\u0E2A\u0E01\u0E40\u0E07\u0E32\u0E21\u0E32\u0E22\u0E32 (3 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19, \u0E44\u0E21\u0E48\u0E17\u0E2D\u0E22\u0E0B\u0E49\u0E33\u0E02\u0E13\u0E30\u0E21\u0E35\u0E40\u0E07\u0E32) \u0E17\u0E38\u0E01\u0E04\u0E23\u0E31\u0E49\u0E07\u0E17\u0E35\u0E48\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E40\u0E07\u0E32\u0E08\u0E30\u0E1F\u0E31\u0E19\u0E0B\u0E49\u0E33\u0E40\u0E2A\u0E23\u0E34\u0E21\u0E14\u0E49\u0E27\u0E22\u0E14\u0E32\u0E40\u0E21\u0E08 50% \u0E02\u0E2D\u0E07\u0E01\u0E32\u0E23\u0E42\u0E08\u0E21\u0E15\u0E35\u0E18\u0E23\u0E23\u0E21\u0E14\u0E32"
    },
    {
      id: "defense_s",
      name: "\u0E40\u0E01\u0E23\u0E32\u0E30\u0E23\u0E30\u0E06\u0E31\u0E07\u0E17\u0E2D\u0E07",
      element: "neutral",
      branch: "defense",
      unlockedByDefault: true,
      tier: "S",
      baseChance: 0.2,
      damageMult: 0,
      effects: [
        {
          type: "golden_bell_shield",
          target: "self",
          chance: 1,
          value: 0.5,
          duration: 2
        }
      ],
      description: "\u0E44\u0E21\u0E48\u0E42\u0E08\u0E21\u0E15\u0E35 \xB7 \u0E2A\u0E23\u0E49\u0E32\u0E07\u0E40\u0E01\u0E23\u0E32\u0E30\u0E23\u0E30\u0E06\u0E31\u0E07\u0E17\u0E2D\u0E07\u0E17\u0E35\u0E48\u0E21\u0E35\u0E1E\u0E25\u0E31\u0E07\u0E0A\u0E35\u0E27\u0E34\u0E15 50% \u0E02\u0E2D\u0E07 Max HP \u0E1C\u0E39\u0E49\u0E43\u0E0A\u0E49\u0E07\u0E32\u0E19 \u0E41\u0E15\u0E48\u0E25\u0E14 SPD \u0E25\u0E07 30% (\u0E2A\u0E39\u0E07\u0E2A\u0E38\u0E14 2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19, \u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E17\u0E31\u0E1A\u0E0B\u0E49\u0E2D\u0E19\u0E01\u0E31\u0E1A\u0E2A\u0E01\u0E34\u0E25\u0E40\u0E01\u0E23\u0E32\u0E30\u0E15\u0E19\u0E40\u0E2D\u0E07\u0E41\u0E25\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30\u0E2D\u0E37\u0E48\u0E19\u0E46 \u0E44\u0E14\u0E49)"
    },
    {
      id: "defense_m1",
      name: "\u0E40\u0E01\u0E23\u0E32\u0E30\u0E2A\u0E25\u0E32\u0E22\u0E18\u0E32\u0E15\u0E38",
      element: "neutral",
      branch: "defense",
      unlockedByDefault: false,
      tier: "M",
      baseChance: 0.15,
      damageMult: 0,
      effects: [
        {
          type: "elemental_ward",
          target: "self",
          chance: 1,
          value: 0.1,
          duration: 2
        }
      ],
      description: "\u0E44\u0E21\u0E48\u0E42\u0E08\u0E21\u0E15\u0E35 \xB7 \u0E2A\u0E23\u0E49\u0E32\u0E07\u0E40\u0E01\u0E23\u0E32\u0E30\u0E25\u0E14\u0E17\u0E2D\u0E19\u0E04\u0E27\u0E32\u0E21\u0E40\u0E2A\u0E35\u0E22\u0E2B\u0E32\u0E22\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E01\u0E32\u0E23\u0E42\u0E08\u0E21\u0E15\u0E35\u0E14\u0E49\u0E27\u0E22\u0E18\u0E32\u0E15\u0E38\u0E15\u0E48\u0E32\u0E07\u0E46 \u0E25\u0E07 10% (\u0E2A\u0E39\u0E07\u0E2A\u0E38\u0E14 2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19, \u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E17\u0E31\u0E1A\u0E0B\u0E49\u0E2D\u0E19\u0E01\u0E31\u0E1A\u0E2A\u0E01\u0E34\u0E25\u0E40\u0E01\u0E23\u0E32\u0E30\u0E15\u0E19\u0E40\u0E2D\u0E07\u0E41\u0E25\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30\u0E2D\u0E37\u0E48\u0E19\u0E46 \u0E44\u0E14\u0E49)"
    },
    {
      id: "defense_m2",
      name: "\u0E40\u0E01\u0E23\u0E32\u0E30\u0E01\u0E23\u0E30\u0E41\u0E17\u0E01",
      element: "neutral",
      branch: "defense",
      unlockedByDefault: false,
      tier: "M",
      baseChance: 0.15,
      damageMult: 1.35,
      useDefForAtk: true,
      effects: [
        {
          type: "stun",
          chance: 0.4,
          duration: 1
        },
        {
          type: "paralysis",
          chance: 0.6,
          duration: 2
        }
      ],
      description: "\u0E42\u0E08\u0E21\u0E15\u0E35\u0E44\u0E23\u0E49\u0E18\u0E32\u0E15\u0E38 (\u0E43\u0E0A\u0E49\u0E04\u0E48\u0E32 DEF \u0E41\u0E17\u0E19\u0E04\u0E48\u0E32 ATK \xD71.35) \xB7 \u0E1E\u0E38\u0E48\u0E07\u0E01\u0E23\u0E30\u0E41\u0E17\u0E01\u0E28\u0E31\u0E15\u0E23\u0E39\u0E14\u0E49\u0E27\u0E22\u0E04\u0E27\u0E32\u0E21\u0E41\u0E23\u0E07 \u0E42\u0E2D\u0E01\u0E32\u0E2A 40% \u0E15\u0E34\u0E14\u0E2A\u0E15\u0E31\u0E19 (1 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E15\u0E34\u0E14\u0E2D\u0E31\u0E21\u0E1E\u0E32\u0E15 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "defense_l",
      name: "\u0E01\u0E32\u0E22\u0E32\u0E40\u0E2B\u0E25\u0E47\u0E01",
      element: "neutral",
      branch: "defense",
      unlockedByDefault: false,
      tier: "L",
      baseChance: 0.1,
      damageMult: 0,
      effects: [
        {
          type: "iron_body",
          target: "self",
          chance: 1,
          duration: 5
        }
      ],
      description: "\u0E44\u0E21\u0E48\u0E42\u0E08\u0E21\u0E15\u0E35 \xB7 \u0E08\u0E34\u0E15\u0E41\u0E2B\u0E48\u0E07\u0E01\u0E32\u0E22\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E01\u0E25\u0E49\u0E32 \u0E40\u0E1E\u0E34\u0E48\u0E21 DEF +50%, \u0E25\u0E14\u0E14\u0E32\u0E40\u0E21\u0E08\u0E02\u0E2D\u0E07\u0E1C\u0E39\u0E49\u0E43\u0E0A\u0E49\u0E40\u0E2D\u0E07\u0E25\u0E07 30%, \u0E40\u0E1E\u0E34\u0E48\u0E21 CRI +40%, \u0E25\u0E14 SPD 50% \u0E41\u0E25\u0E30\u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E19\u0E2A\u0E15\u0E31\u0E19/\u0E2D\u0E31\u0E21\u0E1E\u0E32\u0E15 100% (5 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19, \u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E17\u0E31\u0E1A\u0E0B\u0E49\u0E2D\u0E19\u0E01\u0E31\u0E1A\u0E2A\u0E01\u0E34\u0E25\u0E40\u0E01\u0E23\u0E32\u0E30\u0E15\u0E19\u0E40\u0E2D\u0E07\u0E41\u0E25\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30\u0E2D\u0E37\u0E48\u0E19\u0E46 \u0E44\u0E14\u0E49)"
    },
    {
      id: "fire_aoe",
      name: "\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E1C\u0E25\u0E32\u0E0D\u0E17\u0E31\u0E1E",
      element: "fire",
      tier: "L",
      targetScope: "all_enemies",
      baseChance: 0.1,
      damageMult: 1.15,
      effects: [
        {
          type: "burn",
          chance: 0.4,
          duration: 2
        }
      ],
      description: "\u0E42\u0E08\u0E21\u0E15\u0E35\u0E2B\u0E21\u0E39\u0E48\u0E28\u0E31\u0E15\u0E23\u0E39\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14 \u0E14\u0E32\u0E40\u0E21\u0E08 \xD71.15 \xB7 \u0E42\u0E2D\u0E01\u0E32\u0E2A 40% \u0E15\u0E34\u0E14\u0E40\u0E1C\u0E32\u0E44\u0E2B\u0E21\u0E49 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "water_aoe",
      name: "\u0E04\u0E25\u0E37\u0E48\u0E19\u0E2A\u0E21\u0E38\u0E17\u0E23\u0E0A\u0E33\u0E23\u0E30\u0E25\u0E49\u0E32\u0E07",
      element: "water",
      tier: "L",
      targetScope: "all_allies",
      baseChance: 0.1,
      damageMult: 0,
      effects: [
        {
          type: "heal_pct",
          target: "all_allies",
          value: 0.12
        },
        {
          type: "cleanse",
          target: "all_allies",
          count: 1
        }
      ],
      description: "\u0E44\u0E21\u0E48\u0E42\u0E08\u0E21\u0E15\u0E35 \xB7 \u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP \u0E2A\u0E21\u0E32\u0E0A\u0E34\u0E01\u0E17\u0E38\u0E01\u0E04\u0E19 12% Max HP + \u0E25\u0E49\u0E32\u0E07\u0E14\u0E35\u0E1A\u0E31\u0E1F 1 \u0E2A\u0E16\u0E32\u0E19\u0E30\u0E43\u0E2B\u0E49\u0E17\u0E38\u0E01\u0E04\u0E19"
    },
    {
      id: "wind_aoe",
      name: "\u0E27\u0E32\u0E15\u0E20\u0E31\u0E22\u0E1E\u0E32\u0E22\u0E38\u0E2B\u0E21\u0E38\u0E19",
      element: "wind",
      tier: "M",
      targetScope: "all_enemies",
      baseChance: 0.15,
      damageMult: 1.1,
      effects: [
        {
          type: "debuff_spd",
          target: "enemy",
          value: 0.15,
          duration: 2
        }
      ],
      description: "\u0E42\u0E08\u0E21\u0E15\u0E35\u0E2B\u0E21\u0E39\u0E48\u0E28\u0E31\u0E15\u0E23\u0E39\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14 \u0E14\u0E32\u0E40\u0E21\u0E08 \xD71.10 \xB7 \u0E25\u0E14 SPD \u0E28\u0E31\u0E15\u0E23\u0E39\u0E17\u0E38\u0E01\u0E04\u0E19 15% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "earth_aoe",
      name: "\u0E1B\u0E23\u0E32\u0E01\u0E32\u0E23\u0E28\u0E34\u0E25\u0E32\u0E04\u0E38\u0E49\u0E21\u0E20\u0E31\u0E22",
      element: "earth",
      tier: "M",
      targetScope: "all_allies",
      baseChance: 0.15,
      damageMult: 0,
      effects: [
        {
          type: "shield",
          target: "all_allies",
          value: 0.15,
          duration: 2
        }
      ],
      description: "\u0E44\u0E21\u0E48\u0E42\u0E08\u0E21\u0E15\u0E35 \xB7 \u0E21\u0E2D\u0E1A\u0E40\u0E01\u0E23\u0E32\u0E30\u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E19\u0E43\u0E2B\u0E49\u0E2A\u0E21\u0E32\u0E0A\u0E34\u0E01\u0E17\u0E38\u0E01\u0E04\u0E19 15% Max HP (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "lightning_aoe",
      name: "\u0E1E\u0E32\u0E22\u0E38\u0E2D\u0E31\u0E2A\u0E19\u0E35\u0E1A\u0E32\u0E15\u0E1F\u0E32\u0E14\u0E2A\u0E32\u0E22",
      element: "lightning",
      tier: "L",
      targetScope: "all_enemies",
      baseChance: 0.1,
      damageMult: 1.25,
      effects: [
        {
          type: "stun",
          chance: 0.2,
          duration: 1
        },
        {
          type: "paralysis",
          chance: 0.4,
          duration: 2
        }
      ],
      description: "\u0E42\u0E08\u0E21\u0E15\u0E35\u0E2B\u0E21\u0E39\u0E48\u0E28\u0E31\u0E15\u0E23\u0E39\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14 \u0E14\u0E32\u0E40\u0E21\u0E08 \xD71.25 \xB7 \u0E42\u0E2D\u0E01\u0E32\u0E2A 20% \u0E2A\u0E15\u0E31\u0E19 (1 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E42\u0E2D\u0E01\u0E32\u0E2A 40% \u0E15\u0E34\u0E14\u0E2D\u0E31\u0E21\u0E1E\u0E32\u0E15 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "ice_aoe",
      name: "\u0E2D\u0E32\u0E13\u0E32\u0E40\u0E02\u0E15\u0E1E\u0E32\u0E22\u0E38\u0E2B\u0E34\u0E21\u0E30",
      element: "ice",
      tier: "L",
      targetScope: "all_enemies",
      baseChance: 0.1,
      damageMult: 1.05,
      effects: [
        {
          type: "debuff_spd",
          target: "enemy",
          value: 0.2,
          duration: 2
        },
        {
          type: "freeze",
          chance: 0.35,
          duration: 1
        }
      ],
      description: "\u0E42\u0E08\u0E21\u0E15\u0E35\u0E2B\u0E21\u0E39\u0E48\u0E28\u0E31\u0E15\u0E23\u0E39\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14 \u0E14\u0E32\u0E40\u0E21\u0E08 \xD71.05 \xB7 \u0E25\u0E14 SPD \u0E28\u0E31\u0E15\u0E23\u0E39\u0E17\u0E38\u0E01\u0E04\u0E19 20% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E42\u0E2D\u0E01\u0E32\u0E2A 35% \u0E15\u0E34\u0E14\u0E41\u0E0A\u0E48\u0E41\u0E02\u0E47\u0E07 (1 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "plant_aoe",
      name: "\u0E25\u0E30\u0E2D\u0E2D\u0E07\u0E40\u0E01\u0E2A\u0E23\u0E1F\u0E37\u0E49\u0E19\u0E44\u0E1E\u0E23",
      element: "plant",
      tier: "L",
      targetScope: "all_allies",
      baseChance: 0.1,
      damageMult: 0,
      effects: [
        {
          type: "heal_pct",
          target: "all_allies",
          value: 0.1
        },
        {
          type: "regen_pct",
          target: "all_allies",
          value: 0.05,
          duration: 2
        }
      ],
      description: "\u0E44\u0E21\u0E48\u0E42\u0E08\u0E21\u0E15\u0E35 \xB7 \u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP \u0E2A\u0E21\u0E32\u0E0A\u0E34\u0E01\u0E17\u0E38\u0E01\u0E04\u0E19 10% Max HP + \u0E1A\u0E31\u0E1F\u0E23\u0E35\u0E40\u0E08\u0E19 5% Max HP/\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "poison_aoe",
      name: "\u0E44\u0E2D\u0E2B\u0E21\u0E2D\u0E01\u0E1E\u0E34\u0E29\u0E01\u0E31\u0E14\u0E01\u0E23\u0E48\u0E2D\u0E19",
      element: "poison",
      tier: "M",
      targetScope: "all_enemies",
      baseChance: 0.15,
      damageMult: 0,
      effects: [
        {
          type: "poison",
          chance: 1,
          duration: 3
        },
        {
          type: "debuff_def",
          target: "enemy",
          value: 0.15,
          duration: 2
        }
      ],
      description: "\u0E44\u0E21\u0E48\u0E42\u0E08\u0E21\u0E15\u0E35 \xB7 \u0E28\u0E31\u0E15\u0E23\u0E39\u0E17\u0E38\u0E01\u0E04\u0E19\u0E15\u0E34\u0E14\u0E1E\u0E34\u0E29 3 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19 \u0E41\u0E25\u0E30\u0E25\u0E14 DEF \u0E28\u0E31\u0E15\u0E23\u0E39\u0E17\u0E38\u0E01\u0E04\u0E19 15% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "dark_aoe",
      name: "\u0E40\u0E07\u0E32\u0E23\u0E32\u0E15\u0E23\u0E35\u0E01\u0E25\u0E37\u0E19\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13",
      element: "dark",
      tier: "L",
      targetScope: "all_enemies",
      baseChance: 0.1,
      damageMult: 1.1,
      effects: [
        {
          type: "blind",
          chance: 0.5,
          duration: 2
        },
        {
          type: "sp_drain",
          target: "enemy",
          value: 6
        }
      ],
      description: "\u0E42\u0E08\u0E21\u0E15\u0E35\u0E2B\u0E21\u0E39\u0E48\u0E28\u0E31\u0E15\u0E23\u0E39\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14 \u0E14\u0E32\u0E40\u0E21\u0E08 \xD71.10 \xB7 \u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E15\u0E34\u0E14\u0E15\u0E32\u0E1A\u0E2D\u0E14 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) + \u0E14\u0E39\u0E14 SP \u0E28\u0E31\u0E15\u0E23\u0E39\u0E25\u0E30 6 SP"
    },
    {
      id: "light_aoe",
      name: "\u0E1B\u0E23\u0E30\u0E01\u0E32\u0E22\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E31\u0E19\u0E28\u0E31\u0E01\u0E14\u0E34\u0E4C\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C",
      element: "light",
      tier: "M",
      targetScope: "all_allies",
      baseChance: 0.15,
      damageMult: 0,
      effects: [
        {
          type: "buff_cri",
          target: "all_allies",
          value: 10,
          duration: 2
        },
        {
          type: "buff_flee",
          target: "all_allies",
          value: 10,
          duration: 2
        }
      ],
      description: "\u0E44\u0E21\u0E48\u0E42\u0E08\u0E21\u0E15\u0E35 \xB7 \u0E1A\u0E31\u0E1F\u0E17\u0E35\u0E21\u0E40\u0E23\u0E32\u0E17\u0E38\u0E01\u0E04\u0E19 CRI% +10% \u0E41\u0E25\u0E30 FLEE +10 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "martial_aoe",
      name: "\u0E2B\u0E21\u0E31\u0E14\u0E01\u0E23\u0E30\u0E41\u0E17\u0E01\u0E1C\u0E48\u0E32\u0E41\u0E19\u0E27\u0E23\u0E1A",
      element: "neutral",
      branch: "martial",
      tier: "M",
      targetScope: "front_enemies",
      baseChance: 0.15,
      damageMult: 1.45,
      effects: [
        {
          type: "armor_break",
          target: "enemy",
          value: 15,
          duration: 2
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08\u0E01\u0E32\u0E22\u0E20\u0E32\u0E1E\u0E01\u0E27\u0E32\u0E14\u0E41\u0E19\u0E27\u0E2B\u0E19\u0E49\u0E32 \xD71.45 \xB7 \u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30 AB +15%"
    },
    {
      id: "medical_aoe",
      name: "\u0E42\u0E2D\u0E2A\u0E16\u0E1B\u0E23\u0E30\u0E2A\u0E32\u0E19\u0E0A\u0E35\u0E27\u0E34\u0E15",
      element: "neutral",
      branch: "medical",
      tier: "L",
      targetScope: "all_allies",
      baseChance: 0.1,
      damageMult: 0,
      effects: [
        {
          type: "heal_pct",
          target: "all_allies",
          value: 0.14
        },
        {
          type: "sp_change",
          target: "all_allies",
          value: 8
        }
      ],
      description: "\u0E44\u0E21\u0E48\u0E42\u0E08\u0E21\u0E15\u0E35 \xB7 \u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP \u0E2A\u0E21\u0E32\u0E0A\u0E34\u0E01\u0E17\u0E38\u0E01\u0E04\u0E19 14% Max HP + \u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 SP \u0E43\u0E2B\u0E49\u0E2A\u0E21\u0E32\u0E0A\u0E34\u0E01\u0E17\u0E38\u0E01\u0E04\u0E19 +8 SP"
    },
    {
      id: "trick_aoe",
      name: "\u0E23\u0E30\u0E40\u0E1A\u0E34\u0E14\u0E04\u0E27\u0E31\u0E19\u0E2A\u0E31\u0E1A\u0E2A\u0E19",
      element: "neutral",
      branch: "trick",
      tier: "M",
      targetScope: "all_enemies",
      baseChance: 0.15,
      damageMult: 0,
      effects: [
        {
          type: "debuff_hit",
          target: "enemy",
          value: 20,
          duration: 2
        },
        {
          type: "gauge_change",
          target: "enemy",
          value: -15
        }
      ],
      description: "\u0E44\u0E21\u0E48\u0E42\u0E08\u0E21\u0E15\u0E35 \xB7 \u0E25\u0E14 HIT \u0E28\u0E31\u0E15\u0E23\u0E39\u0E17\u0E38\u0E01\u0E04\u0E19 20 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) + \u0E25\u0E14\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E28\u0E31\u0E15\u0E23\u0E39\u0E17\u0E38\u0E01\u0E04\u0E19\u0E25\u0E07 15 \u0E41\u0E15\u0E49\u0E21"
    },
    {
      id: "catalyst_aoe",
      name: "\u0E04\u0E25\u0E37\u0E48\u0E19\u0E1B\u0E25\u0E38\u0E01\u0E40\u0E23\u0E49\u0E32\u0E08\u0E34\u0E15\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13",
      element: "neutral",
      branch: "catalyst",
      tier: "L",
      targetScope: "all_allies",
      baseChance: 0.1,
      damageMult: 0,
      effects: [
        {
          type: "buff_atk",
          target: "all_allies",
          value: 0.15,
          duration: 2
        },
        {
          type: "gauge_change",
          target: "all_allies",
          value: 12
        }
      ],
      description: "\u0E44\u0E21\u0E48\u0E42\u0E08\u0E21\u0E15\u0E35 \xB7 \u0E1A\u0E31\u0E1F ATK +15% \u0E43\u0E2B\u0E49\u0E17\u0E38\u0E01\u0E04\u0E19 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) + \u0E40\u0E23\u0E48\u0E07\u0E40\u0E01\u0E08\u0E44\u0E21\u0E49\u0E15\u0E32\u0E22\u0E2A\u0E21\u0E32\u0E0A\u0E34\u0E01\u0E17\u0E38\u0E01\u0E04\u0E19 +12 \u0E41\u0E15\u0E49\u0E21"
    },
    {
      id: "defense_aoe",
      name: "\u0E04\u0E48\u0E32\u0E22\u0E01\u0E25\u0E1B\u0E23\u0E32\u0E01\u0E32\u0E23\u0E40\u0E2B\u0E25\u0E47\u0E01",
      element: "neutral",
      branch: "defense",
      tier: "L",
      targetScope: "all_allies",
      baseChance: 0.1,
      damageMult: 0,
      effects: [
        {
          type: "buff_def",
          target: "all_allies",
          value: 0.25,
          duration: 2
        },
        {
          type: "buff_block",
          target: "all_allies",
          value: 20,
          duration: 2
        },
        {
          type: "iron_fortress",
          target: "all_allies",
          value: 0.15,
          duration: 2
        }
      ],
      description: "\u0E44\u0E21\u0E48\u0E42\u0E08\u0E21\u0E15\u0E35 \xB7 \u0E01\u0E32\u0E07\u0E2D\u0E32\u0E13\u0E32\u0E40\u0E02\u0E15\u0E04\u0E38\u0E49\u0E21\u0E01\u0E31\u0E19\u0E43\u0E2B\u0E49\u0E2A\u0E21\u0E32\u0E0A\u0E34\u0E01\u0E17\u0E35\u0E21\u0E17\u0E38\u0E01\u0E04\u0E19 \u0E40\u0E1E\u0E34\u0E48\u0E21 DEF +25%, Block +20% (\u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E19\u0E01\u0E32\u0E23\u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30) \u0E41\u0E25\u0E30\u0E25\u0E14\u0E14\u0E32\u0E40\u0E21\u0E08\u0E17\u0E35\u0E48\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E25\u0E07 15% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "psychic_s",
      name: "\u0E04\u0E25\u0E37\u0E48\u0E19\u0E08\u0E34\u0E15\u0E41\u0E17\u0E23\u0E01\u0E0B\u0E36\u0E21",
      element: "psychic",
      tier: "S",
      baseChance: 0.2,
      damageMult: 1.35,
      spCost: 28,
      effects: [
        {
          type: "confusion",
          chance: 0.25,
          duration: 1
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08\u0E1E\u0E25\u0E31\u0E07\u0E08\u0E34\u0E15 \xD71.35 (-28 SP) \xB7 \u0E42\u0E2D\u0E01\u0E32\u0E2A 25% \u0E17\u0E33\u0E43\u0E2B\u0E49\u0E28\u0E31\u0E15\u0E23\u0E39\u0E15\u0E34\u0E14\u0E2A\u0E31\u0E1A\u0E2A\u0E19 (1 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "psychic_m1",
      name: "\u0E25\u0E33\u0E41\u0E2A\u0E07\u0E08\u0E34\u0E15\u0E2A\u0E31\u0E07\u0E2B\u0E32\u0E23",
      element: "psychic",
      tier: "M",
      baseChance: 0.15,
      damageMult: 1.65,
      spCost: 45,
      effects: [
        {
          type: "confusion",
          chance: 0.35,
          duration: 1
        },
        {
          type: "debuff_hit",
          target: "enemy",
          chance: 0.65,
          value: 15,
          duration: 2
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08\u0E1E\u0E25\u0E31\u0E07\u0E08\u0E34\u0E15 \xD71.65 (-45 SP) \xB7 \u0E42\u0E2D\u0E01\u0E32\u0E2A 35% \u0E15\u0E34\u0E14\u0E2A\u0E31\u0E1A\u0E2A\u0E19 (1 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E25\u0E14 HIT 15 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "psychic_m2",
      name: "\u0E04\u0E25\u0E37\u0E48\u0E19\u0E01\u0E23\u0E30\u0E41\u0E17\u0E01\u0E08\u0E34\u0E15\u0E2A\u0E33\u0E19\u0E36\u0E01",
      element: "psychic",
      tier: "M",
      baseChance: 0.15,
      damageMult: 1.75,
      spCost: 48,
      effects: [
        {
          type: "confusion",
          chance: 0.45,
          duration: 2
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08\u0E1E\u0E25\u0E31\u0E07\u0E08\u0E34\u0E15 \xD71.75 (-48 SP) \xB7 \u0E42\u0E2D\u0E01\u0E32\u0E2A 45% \u0E17\u0E33\u0E43\u0E2B\u0E49\u0E28\u0E31\u0E15\u0E23\u0E39\u0E15\u0E34\u0E14\u0E2A\u0E31\u0E1A\u0E2A\u0E19 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "psychic_l",
      name: "\u0E21\u0E2B\u0E32\u0E04\u0E25\u0E37\u0E48\u0E19\u0E08\u0E34\u0E15\u0E17\u0E25\u0E32\u0E22\u0E20\u0E1E",
      element: "psychic",
      tier: "L",
      baseChance: 0.1,
      damageMult: 2.25,
      spCost: 70,
      effects: [
        {
          type: "confusion",
          chance: 0.6,
          duration: 2
        },
        {
          type: "sp_drain",
          target: "enemy",
          chance: 1,
          value: 12
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08\u0E1E\u0E25\u0E31\u0E07\u0E08\u0E34\u0E15 \xD72.25 (-70 SP) \xB7 \u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E15\u0E34\u0E14\u0E2A\u0E31\u0E1A\u0E2A\u0E19 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E15\u0E31\u0E14 SP \u0E28\u0E31\u0E15\u0E23\u0E39 -12 SP"
    },
    {
      id: "psychic_aoe",
      name: "\u0E1E\u0E32\u0E22\u0E38\u0E08\u0E34\u0E15\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13\u0E1B\u0E31\u0E48\u0E19\u0E1B\u0E48\u0E27\u0E19",
      element: "psychic",
      tier: "L",
      targetScope: "all_enemies",
      baseChance: 0.1,
      damageMult: 1.3,
      spCost: 70,
      effects: [
        {
          type: "confusion",
          chance: 0.35,
          duration: 2
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08\u0E2B\u0E21\u0E39\u0E48\u0E28\u0E31\u0E15\u0E23\u0E39\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14 \xD71.30 (-70 SP) \xB7 \u0E28\u0E31\u0E15\u0E23\u0E39\u0E41\u0E15\u0E48\u0E25\u0E30\u0E15\u0E31\u0E27\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 35% \u0E15\u0E34\u0E14\u0E2A\u0E31\u0E1A\u0E2A\u0E19 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "metal_s",
      name: "\u0E04\u0E21\u0E14\u0E32\u0E1A\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E01\u0E25\u0E49\u0E32",
      element: "metal",
      tier: "S",
      baseChance: 0.2,
      damageMult: 1.55,
      spCost: 22,
      effects: [
        {
          type: "bleed",
          chance: 0.55,
          duration: 2
        },
        {
          type: "buff_def",
          target: "self",
          value: 0.12,
          duration: 2
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08\u0E40\u0E2B\u0E25\u0E47\u0E01 \xD71.55 (-22 SP) \xB7 \u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E15\u0E34\u0E14\u0E40\u0E25\u0E37\u0E2D\u0E14\u0E44\u0E2B\u0E25 \u{1FA78} (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) + \u0E40\u0E1E\u0E34\u0E48\u0E21 DEF \u0E15\u0E31\u0E27\u0E40\u0E2D\u0E07 12% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "metal_m1",
      name: "\u0E04\u0E49\u0E2D\u0E19\u0E17\u0E25\u0E32\u0E22\u0E40\u0E01\u0E23\u0E32\u0E30",
      element: "metal",
      tier: "M",
      baseChance: 0.15,
      damageMult: 1.65,
      spCost: 38,
      effects: [
        {
          type: "debuff_def",
          target: "enemy",
          chance: 0.85,
          value: 0.25,
          duration: 2
        },
        {
          type: "vulnerable",
          target: "enemy",
          chance: 0.45,
          duration: 2
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08\u0E40\u0E2B\u0E25\u0E47\u0E01 \xD71.65 (-38 SP) \xB7 \u0E42\u0E2D\u0E01\u0E32\u0E2A 85% \u0E25\u0E14 DEF \u0E28\u0E31\u0E15\u0E23\u0E39 25% \u0E41\u0E25\u0E30\u0E42\u0E2D\u0E01\u0E32\u0E2A 45% \u0E15\u0E34\u0E14\u0E40\u0E1B\u0E23\u0E32\u0E30\u0E1A\u0E32\u0E07 \u{1F494} (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "metal_m2",
      name: "\u0E40\u0E01\u0E23\u0E32\u0E30\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E44\u0E2B\u0E25",
      element: "metal",
      tier: "M",
      baseChance: 0.15,
      damageMult: 1.1,
      spCost: 40,
      effects: [
        {
          type: "shield",
          target: "self",
          value: 0.22,
          duration: 2
        },
        {
          type: "buff_block",
          target: "self",
          value: 18,
          duration: 2
        },
        {
          type: "iron_fortress",
          target: "self",
          value: 0.15,
          duration: 2
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08\u0E40\u0E2B\u0E25\u0E47\u0E01 \xD71.10 (-40 SP) \xB7 \u0E2A\u0E23\u0E49\u0E32\u0E07\u0E40\u0E01\u0E23\u0E32\u0E30 22% Max HP, \u0E40\u0E1E\u0E34\u0E48\u0E21 Block +18% \u0E41\u0E25\u0E30\u0E25\u0E14\u0E14\u0E32\u0E40\u0E21\u0E08\u0E17\u0E35\u0E48\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A 15% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "metal_l",
      name: "\u0E2B\u0E2D\u0E01\u0E17\u0E25\u0E32\u0E22\u0E1B\u0E10\u0E1E\u0E35\u0E40\u0E2B\u0E25\u0E47\u0E01",
      element: "metal",
      tier: "L",
      baseChance: 0.1,
      damageMult: 2.2,
      spCost: 60,
      effects: [
        {
          type: "bleed",
          chance: 1,
          duration: 3
        },
        {
          type: "debuff_def",
          target: "enemy",
          value: 0.3,
          duration: 2
        },
        {
          type: "stun",
          chance: 0.35,
          duration: 1
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08\u0E40\u0E2B\u0E25\u0E47\u0E01 \xD72.20 (-60 SP) \xB7 \u0E15\u0E34\u0E14\u0E40\u0E25\u0E37\u0E2D\u0E14\u0E44\u0E2B\u0E25\u0E41\u0E19\u0E48\u0E19\u0E2D\u0E19 (3 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19), \u0E25\u0E14 DEF \u0E28\u0E31\u0E15\u0E23\u0E39 30% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) + \u0E42\u0E2D\u0E01\u0E32\u0E2A 35% \u0E15\u0E34\u0E14\u0E2A\u0E15\u0E31\u0E19 (1 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    },
    {
      id: "metal_aoe",
      name: "\u0E1E\u0E32\u0E22\u0E38\u0E43\u0E1A\u0E21\u0E35\u0E14\u0E08\u0E31\u0E01\u0E23\u0E01\u0E25",
      element: "metal",
      tier: "L",
      targetScope: "all_enemies",
      baseChance: 0.1,
      damageMult: 1.35,
      spCost: 65,
      effects: [
        {
          type: "bleed",
          chance: 0.5,
          duration: 2
        },
        {
          type: "debuff_def",
          target: "enemy",
          chance: 0.5,
          value: 0.15,
          duration: 2
        }
      ],
      description: "\u0E14\u0E32\u0E40\u0E21\u0E08\u0E2B\u0E21\u0E39\u0E48\u0E28\u0E31\u0E15\u0E23\u0E39\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14 \xD71.35 (-65 SP) \xB7 \u0E28\u0E31\u0E15\u0E23\u0E39\u0E41\u0E15\u0E48\u0E25\u0E30\u0E15\u0E31\u0E27\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 50% \u0E15\u0E34\u0E14\u0E40\u0E25\u0E37\u0E2D\u0E14\u0E44\u0E2B\u0E25 \u{1FA78} \u0E41\u0E25\u0E30\u0E25\u0E14 DEF 15% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
    }
  ]
};

// src/engine/codex_manager.ts
var CODEX_STAT_CAPS = {
  hpPct: 0.06,
  // สูงสุด +6%
  atkPct: 0.05,
  // สูงสุด +5%
  defPct: 0.05,
  // สูงสุด +5%
  criBonus: 2,
  // สูงสุด +2% CRI Rate
  blockBonus: 2.5,
  // สูงสุด +2.5% Block Rate
  maxSpBonus: 5
  // สูงสุด +5 Max SP
};
var BOND_SETS = [
  {
    id: "farm_friends",
    name: "\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E19\u0E23\u0E31\u0E01\u0E0A\u0E19\u0E1A\u0E17",
    category: "ecosystem",
    description: "\u0E40\u0E2B\u0E25\u0E48\u0E32\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E40\u0E25\u0E35\u0E49\u0E22\u0E07\u0E1C\u0E39\u0E49\u0E43\u0E01\u0E25\u0E49\u0E0A\u0E34\u0E14\u0E21\u0E19\u0E38\u0E29\u0E22\u0E4C\u0E41\u0E25\u0E30\u0E40\u0E1B\u0E47\u0E19\u0E08\u0E38\u0E14\u0E40\u0E23\u0E34\u0E48\u0E21\u0E15\u0E49\u0E19\u0E02\u0E2D\u0E07\u0E01\u0E32\u0E23\u0E40\u0E14\u0E34\u0E19\u0E17\u0E32\u0E07",
    memberHeroIds: ["rooster", "dog", "pig", "horse", "cat"],
    reward: { crystals: 40, gold: 1e3, statBuffDesc: "Max HP +1%" },
    statBuff: { hpPct: 0.01 }
  },
  {
    id: "apex_felids",
    name: "\u0E23\u0E32\u0E0A\u0E31\u0E19\u0E22\u0E4C\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E40\u0E25\u0E47\u0E1A",
    category: "predator",
    description: "\u0E2A\u0E38\u0E14\u0E22\u0E2D\u0E14\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E19\u0E31\u0E01\u0E25\u0E48\u0E32\u0E15\u0E23\u0E30\u0E01\u0E39\u0E25\u0E41\u0E21\u0E27\u0E43\u0E2B\u0E0D\u0E48\u0E41\u0E2B\u0E48\u0E07\u0E1C\u0E37\u0E19\u0E1E\u0E07\u0E44\u0E1E\u0E23\u0E41\u0E25\u0E30\u0E17\u0E38\u0E48\u0E07\u0E2B\u0E0D\u0E49\u0E32\u0E2A\u0E30\u0E27\u0E31\u0E19\u0E19\u0E32",
    memberHeroIds: ["tiger", "lion", "leopard", "black_panther", "jaguar"],
    reward: { crystals: 80, gold: 2500, statBuffDesc: "ATK +1%, CRI Rate +0.5%" },
    statBuff: { atkPct: 0.01, criBonus: 0.5 }
  },
  {
    id: "sky_rulers",
    name: "\u0E40\u0E08\u0E49\u0E32\u0E40\u0E27\u0E2B\u0E32\u0E17\u0E49\u0E32\u0E2A\u0E32\u0E22\u0E25\u0E21",
    category: "predator",
    description: "\u0E40\u0E08\u0E49\u0E32\u0E19\u0E01\u0E19\u0E31\u0E01\u0E25\u0E48\u0E32\u0E1C\u0E39\u0E49\u0E04\u0E23\u0E2D\u0E1A\u0E04\u0E23\u0E2D\u0E07\u0E19\u0E48\u0E32\u0E19\u0E1F\u0E49\u0E32 \u0E2A\u0E32\u0E22\u0E15\u0E32\u0E40\u0E09\u0E35\u0E22\u0E1A\u0E04\u0E21\u0E41\u0E25\u0E30\u0E01\u0E32\u0E23\u0E14\u0E34\u0E48\u0E07\u0E08\u0E39\u0E48\u0E42\u0E08\u0E21\u0E09\u0E31\u0E1A\u0E44\u0E27",
    memberHeroIds: ["eagle", "falcon", "condor", "harpy_eagle", "black_vulture"],
    reward: { crystals: 80, gold: 2500, statBuffDesc: "ATK +1%, Max SP +2" },
    statBuff: { atkPct: 0.01, maxSpBonus: 2 }
  },
  {
    id: "deep_ocean",
    name: "\u0E22\u0E31\u0E01\u0E29\u0E4C\u0E43\u0E2B\u0E0D\u0E48\u0E41\u0E2B\u0E48\u0E07\u0E43\u0E15\u0E49\u0E17\u0E30\u0E40\u0E25",
    category: "ecosystem",
    description: "\u0E1C\u0E39\u0E49\u0E04\u0E23\u0E2D\u0E1A\u0E04\u0E23\u0E2D\u0E07\u0E21\u0E2B\u0E32\u0E2A\u0E21\u0E38\u0E17\u0E23\u0E2A\u0E35\u0E04\u0E23\u0E32\u0E21 \u0E01\u0E32\u0E22\u0E32\u0E02\u0E19\u0E32\u0E14\u0E21\u0E2B\u0E36\u0E21\u0E32\u0E41\u0E25\u0E30\u0E40\u0E2A\u0E35\u0E22\u0E07\u0E40\u0E1E\u0E23\u0E35\u0E22\u0E01\u0E41\u0E2B\u0E48\u0E07\u0E04\u0E27\u0E32\u0E21\u0E25\u0E36\u0E01",
    memberHeroIds: ["blue_whale", "sperm_whale", "orca", "shark", "beluga"],
    reward: { crystals: 80, gold: 2500, statBuffDesc: "Max HP +1%, DEF +1%" },
    statBuff: { hpPct: 0.01, defPct: 0.01 }
  },
  {
    id: "ancient_beasts",
    name: "\u0E44\u0E15\u0E23\u0E20\u0E32\u0E04\u0E2D\u0E2A\u0E39\u0E23\u0E1A\u0E23\u0E23\u0E1E\u0E01\u0E32\u0E25",
    category: "mythic",
    description: "\u0E2A\u0E34\u0E48\u0E07\u0E21\u0E35\u0E0A\u0E35\u0E27\u0E34\u0E15\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E15\u0E33\u0E19\u0E32\u0E19 SS \u0E1C\u0E39\u0E49\u0E04\u0E49\u0E33\u0E08\u0E38\u0E19\u0E1C\u0E37\u0E19\u0E14\u0E34\u0E19\u0E41\u0E25\u0E30\u0E21\u0E2B\u0E32\u0E2A\u0E21\u0E38\u0E17\u0E23\u0E15\u0E31\u0E49\u0E07\u0E41\u0E15\u0E48\u0E22\u0E38\u0E04\u0E01\u0E33\u0E40\u0E19\u0E34\u0E14\u0E42\u0E25\u0E01",
    memberHeroIds: ["behemoth", "leviathan"],
    reward: { crystals: 150, gold: 5e3, statBuffDesc: "HP +1.5%, ATK +1.5%" },
    statBuff: { hpPct: 0.015, atkPct: 0.015 }
  },
  {
    id: "thai_myth",
    name: "\u0E15\u0E33\u0E19\u0E32\u0E19\u0E2A\u0E38\u0E27\u0E23\u0E23\u0E13\u0E20\u0E39\u0E21\u0E34",
    category: "mythic",
    description: "\u0E04\u0E39\u0E48\u0E1B\u0E23\u0E31\u0E1A\u0E41\u0E2B\u0E48\u0E07\u0E15\u0E33\u0E19\u0E32\u0E19\u0E25\u0E38\u0E48\u0E21\u0E19\u0E49\u0E33\u0E41\u0E25\u0E30\u0E40\u0E27\u0E2B\u0E32 \u0E40\u0E08\u0E49\u0E32\u0E41\u0E2B\u0E48\u0E07\u0E2A\u0E32\u0E22\u0E19\u0E49\u0E33\u0E41\u0E25\u0E30\u0E1E\u0E0D\u0E32\u0E40\u0E08\u0E49\u0E32\u0E40\u0E27\u0E2B\u0E32",
    memberHeroIds: ["naga", "garuda"],
    reward: { crystals: 150, gold: 5e3, statBuffDesc: "DEF +1.5%, Block +1%" },
    statBuff: { defPct: 0.015, blockBonus: 1 }
  },
  {
    id: "four_guardians",
    name: "\u0E40\u0E17\u0E1E\u0E2D\u0E2A\u0E39\u0E23\u0E08\u0E15\u0E38\u0E23\u0E17\u0E34\u0E28",
    category: "mythic",
    description: "\u0E40\u0E17\u0E1E\u0E2D\u0E2A\u0E39\u0E23\u0E1B\u0E23\u0E30\u0E08\u0E33\u0E17\u0E34\u0E28\u0E41\u0E2B\u0E48\u0E07\u0E04\u0E27\u0E32\u0E21\u0E2A\u0E21\u0E14\u0E38\u0E25 \u0E21\u0E31\u0E07\u0E01\u0E23\u0E1F\u0E49\u0E32\u0E1A\u0E39\u0E23\u0E1E\u0E32\u0E41\u0E25\u0E30\u0E27\u0E34\u0E2B\u0E04\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E17\u0E31\u0E01\u0E29\u0E34\u0E13",
    memberHeroIds: ["azure_dragon", "phoenix"],
    reward: { crystals: 150, gold: 5e3, statBuffDesc: "ATK +1.5%, Max SP +2" },
    statBuff: { atkPct: 0.015, maxSpBonus: 2 }
  },
  {
    id: "canine_pack",
    name: "\u0E1D\u0E39\u0E07\u0E19\u0E31\u0E01\u0E25\u0E48\u0E32\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E1E\u0E07\u0E44\u0E1E\u0E23",
    category: "predator",
    description: "\u0E2A\u0E31\u0E0D\u0E0A\u0E32\u0E15\u0E0D\u0E32\u0E13\u0E1D\u0E39\u0E07\u0E2B\u0E21\u0E32\u0E1B\u0E48\u0E32\u0E1C\u0E39\u0E49\u0E1B\u0E23\u0E30\u0E2A\u0E32\u0E19\u0E01\u0E32\u0E23\u0E42\u0E08\u0E21\u0E15\u0E35\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E44\u0E23\u0E49\u0E04\u0E27\u0E32\u0E21\u0E1B\u0E23\u0E32\u0E19\u0E35",
    memberHeroIds: ["wolf", "fox", "hyena", "tasmanian_devil", "fenrir"],
    reward: { crystals: 100, gold: 3e3, statBuffDesc: "ATK +1%, CRI Rate +0.5%" },
    statBuff: { atkPct: 0.01, criBonus: 0.5 }
  },
  {
    id: "horned_titans",
    name: "\u0E21\u0E2B\u0E32\u0E04\u0E0A\u0E2A\u0E32\u0E23\u0E41\u0E25\u0E30\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E40\u0E02\u0E32\u0E41\u0E01\u0E23\u0E48\u0E07",
    category: "ecosystem",
    description: "\u0E22\u0E31\u0E01\u0E29\u0E4C\u0E43\u0E2B\u0E0D\u0E48\u0E1C\u0E39\u0E49\u0E17\u0E23\u0E07\u0E1E\u0E25\u0E31\u0E07\u0E41\u0E2B\u0E48\u0E07\u0E1C\u0E37\u0E19\u0E41\u0E1C\u0E48\u0E19\u0E14\u0E34\u0E19 \u0E17\u0E19\u0E17\u0E32\u0E19\u0E15\u0E48\u0E2D\u0E41\u0E23\u0E07\u0E1B\u0E30\u0E17\u0E30\u0E14\u0E31\u0E48\u0E07\u0E01\u0E33\u0E41\u0E1E\u0E07\u0E28\u0E34\u0E25\u0E32",
    memberHeroIds: ["elephant", "rhino", "yak", "white_bison", "african_buffalo"],
    reward: { crystals: 80, gold: 2500, statBuffDesc: "Max HP +1.5%, DEF +1%" },
    statBuff: { hpPct: 0.015, defPct: 0.01 }
  },
  {
    id: "swamp_shadows",
    name: "\u0E40\u0E07\u0E32\u0E21\u0E23\u0E13\u0E30\u0E41\u0E2B\u0E48\u0E07\u0E1A\u0E36\u0E07\u0E0A\u0E37\u0E49\u0E19",
    category: "predator",
    description: "\u0E1C\u0E39\u0E49\u0E25\u0E48\u0E32\u0E17\u0E35\u0E48\u0E0B\u0E48\u0E2D\u0E19\u0E15\u0E31\u0E27\u0E2D\u0E22\u0E39\u0E48\u0E43\u0E15\u0E49\u0E2A\u0E32\u0E22\u0E19\u0E49\u0E33\u0E19\u0E34\u0E48\u0E07\u0E41\u0E25\u0E30\u0E14\u0E07\u0E40\u0E25\u0E19 \u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E08\u0E39\u0E48\u0E42\u0E08\u0E21\u0E14\u0E49\u0E27\u0E22\u0E01\u0E23\u0E32\u0E21\u0E2D\u0E31\u0E19\u0E17\u0E23\u0E07\u0E1E\u0E25\u0E31\u0E07",
    memberHeroIds: ["crocodile", "komodo", "anaconda", "toad", "king_basilisk"],
    reward: { crystals: 100, gold: 3e3, statBuffDesc: "DEF +1%, Block +1%" },
    statBuff: { defPct: 0.01, blockBonus: 1 }
  },
  {
    id: "iron_carapace",
    name: "\u0E1B\u0E23\u0E32\u0E01\u0E32\u0E23\u0E40\u0E01\u0E23\u0E32\u0E30\u0E44\u0E04\u0E15\u0E34\u0E19",
    category: "ecosystem",
    description: "\u0E1C\u0E39\u0E49\u0E16\u0E37\u0E2D\u0E04\u0E23\u0E2D\u0E07\u0E40\u0E01\u0E23\u0E32\u0E30\u0E41\u0E25\u0E30\u0E01\u0E23\u0E30\u0E14\u0E2D\u0E07\u0E18\u0E23\u0E23\u0E21\u0E0A\u0E32\u0E15\u0E34\u0E17\u0E35\u0E48\u0E41\u0E02\u0E47\u0E07\u0E41\u0E01\u0E23\u0E48\u0E07\u0E17\u0E35\u0E48\u0E2A\u0E38\u0E14\u0E43\u0E19\u0E2D\u0E32\u0E13\u0E32\u0E08\u0E31\u0E01\u0E23\u0E2A\u0E31\u0E15\u0E27\u0E4C",
    memberHeroIds: ["turtle", "pangolin", "armadillo", "giant_tortoise", "horseshoe_crab"],
    reward: { crystals: 80, gold: 2500, statBuffDesc: "DEF +1.5%, Block +1.5%" },
    statBuff: { defPct: 0.015, blockBonus: 1.5 }
  },
  {
    id: "polar_survivors",
    name: "\u0E1C\u0E39\u0E49\u0E17\u0E23\u0E2B\u0E14\u0E41\u0E2B\u0E48\u0E07\u0E41\u0E14\u0E19\u0E40\u0E22\u0E37\u0E2D\u0E01\u0E41\u0E02\u0E47\u0E07",
    category: "ecosystem",
    description: "\u0E1C\u0E39\u0E49\u0E1B\u0E23\u0E31\u0E1A\u0E15\u0E31\u0E27\u0E40\u0E2D\u0E32\u0E0A\u0E35\u0E27\u0E34\u0E15\u0E23\u0E2D\u0E14\u0E43\u0E15\u0E49\u0E1C\u0E37\u0E19\u0E19\u0E49\u0E33\u0E41\u0E02\u0E47\u0E07\u0E41\u0E25\u0E30\u0E1E\u0E32\u0E22\u0E38\u0E2B\u0E34\u0E21\u0E30\u0E2D\u0E31\u0E19\u0E40\u0E2B\u0E19\u0E47\u0E1A\u0E2B\u0E19\u0E32\u0E27",
    memberHeroIds: ["polar_bear", "walrus", "penguin", "leopard_seal", "narwhal"],
    reward: { crystals: 80, gold: 2500, statBuffDesc: "Max HP +1%, DEF +1%" },
    statBuff: { hpPct: 0.01, defPct: 0.01 }
  },
  {
    id: "mystic_yokai",
    name: "\u0E2D\u0E2A\u0E39\u0E23\u0E40\u0E23\u0E49\u0E19\u0E25\u0E31\u0E1A\u0E41\u0E14\u0E19\u0E1A\u0E39\u0E23\u0E1E\u0E32",
    category: "mythic",
    description: "\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E27\u0E34\u0E40\u0E28\u0E29\u0E1C\u0E39\u0E49\u0E04\u0E23\u0E2D\u0E1A\u0E04\u0E23\u0E2D\u0E07\u0E21\u0E19\u0E15\u0E23\u0E32\u0E42\u0E1A\u0E23\u0E32\u0E13\u0E41\u0E25\u0E30\u0E1E\u0E25\u0E31\u0E07\u0E08\u0E34\u0E15\u0E41\u0E2B\u0E48\u0E07\u0E14\u0E34\u0E19\u0E41\u0E14\u0E19\u0E15\u0E30\u0E27\u0E31\u0E19\u0E2D\u0E2D\u0E01",
    memberHeroIds: ["nine_tailed_fox", "qilin"],
    reward: { crystals: 150, gold: 5e3, statBuffDesc: "Max SP +3, ATK +1%" },
    statBuff: { maxSpBonus: 3, atkPct: 0.01 }
  },
  {
    id: "venom_cabal",
    name: "\u0E2A\u0E21\u0E32\u0E1E\u0E31\u0E19\u0E18\u0E4C\u0E1E\u0E34\u0E29\u0E2A\u0E31\u0E07\u0E2B\u0E32\u0E23",
    category: "predator",
    description: "\u0E1C\u0E39\u0E49\u0E04\u0E23\u0E2D\u0E1A\u0E04\u0E23\u0E2D\u0E07\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E1E\u0E34\u0E29\u0E41\u0E25\u0E30\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E43\u0E19\u0E21\u0E23\u0E13\u0E30\u0E17\u0E35\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E25\u0E49\u0E21\u0E28\u0E31\u0E15\u0E23\u0E39\u0E44\u0E14\u0E49\u0E43\u0E19\u0E0A\u0E31\u0E48\u0E27\u0E1E\u0E23\u0E34\u0E1A\u0E15\u0E32",
    memberHeroIds: ["black_mamba", "deathstalker", "black_widow", "stonefish", "gila_monster"],
    reward: { crystals: 80, gold: 2500, statBuffDesc: "ATK +1%, CRI Rate +0.5%" },
    statBuff: { atkPct: 0.01, criBonus: 0.5 }
  },
  {
    id: "savanna_runners",
    name: "\u0E08\u0E49\u0E32\u0E27\u0E25\u0E21\u0E01\u0E23\u0E14\u0E17\u0E38\u0E48\u0E07\u0E2A\u0E30\u0E27\u0E31\u0E19\u0E19\u0E32",
    category: "ecosystem",
    description: "\u0E1C\u0E39\u0E49\u0E23\u0E27\u0E14\u0E40\u0E23\u0E47\u0E27\u0E17\u0E35\u0E48\u0E2A\u0E38\u0E14\u0E1A\u0E19\u0E1C\u0E37\u0E19\u0E41\u0E1C\u0E48\u0E19\u0E14\u0E34\u0E19 \u0E17\u0E48\u0E27\u0E07\u0E17\u0E48\u0E32\u0E01\u0E32\u0E23\u0E27\u0E34\u0E48\u0E07\u0E17\u0E35\u0E48\u0E04\u0E25\u0E48\u0E2D\u0E07\u0E41\u0E04\u0E25\u0E48\u0E27\u0E27\u0E48\u0E2D\u0E07\u0E44\u0E27",
    memberHeroIds: ["cheetah", "ostrich", "giraffe", "zebra", "caracal"],
    reward: { crystals: 80, gold: 2500, statBuffDesc: "ATK +1%, CRI Rate +0.5%" },
    statBuff: { atkPct: 0.01, criBonus: 0.5 }
  },
  {
    id: "rainforest_canopy",
    name: "\u0E01\u0E32\u0E22\u0E32\u0E01\u0E25\u0E37\u0E19\u0E1E\u0E07\u0E44\u0E1E\u0E23",
    category: "ecosystem",
    description: "\u0E1C\u0E39\u0E49\u0E40\u0E0A\u0E35\u0E48\u0E22\u0E27\u0E0A\u0E32\u0E0D\u0E01\u0E32\u0E23\u0E1E\u0E23\u0E32\u0E07\u0E15\u0E31\u0E27\u0E41\u0E25\u0E30\u0E01\u0E32\u0E23\u0E43\u0E0A\u0E49\u0E0A\u0E35\u0E27\u0E34\u0E15\u0E1A\u0E19\u0E22\u0E2D\u0E14\u0E44\u0E21\u0E49\u0E2A\u0E39\u0E07\u0E43\u0E19\u0E1B\u0E48\u0E32\u0E14\u0E34\u0E1A\u0E0A\u0E37\u0E49\u0E19",
    memberHeroIds: ["chameleon", "leaf_insect", "orangutan", "gibbon", "sloth"],
    reward: { crystals: 80, gold: 2500, statBuffDesc: "Max HP +1%, Block +0.5%" },
    statBuff: { hpPct: 0.01, blockBonus: 0.5 }
  },
  {
    id: "micro_dynasty",
    name: "\u0E08\u0E2D\u0E21\u0E1E\u0E25\u0E31\u0E07\u0E41\u0E21\u0E25\u0E07\u0E08\u0E34\u0E4B\u0E27",
    category: "predator",
    description: "\u0E2A\u0E34\u0E48\u0E07\u0E21\u0E35\u0E0A\u0E35\u0E27\u0E34\u0E15\u0E02\u0E19\u0E32\u0E14\u0E40\u0E25\u0E47\u0E01\u0E17\u0E35\u0E48\u0E21\u0E35\u0E1E\u0E25\u0E30\u0E01\u0E33\u0E25\u0E31\u0E07\u0E21\u0E2B\u0E32\u0E28\u0E32\u0E25\u0E40\u0E01\u0E34\u0E19\u0E15\u0E31\u0E27\u0E2B\u0E25\u0E32\u0E22\u0E40\u0E17\u0E48\u0E32",
    memberHeroIds: ["bullet_ant", "hornet", "mantis", "tiger_beetle", "beetle"],
    reward: { crystals: 80, gold: 2500, statBuffDesc: "ATK +1%, DEF +1%" },
    statBuff: { atkPct: 0.01, defPct: 0.01 }
  },
  {
    id: "underworld_judges",
    name: "\u0E1C\u0E39\u0E49\u0E04\u0E38\u0E21\u0E1B\u0E23\u0E30\u0E15\u0E39\u0E19\u0E23\u0E01\u0E2D\u0E40\u0E27\u0E08\u0E35",
    category: "mythic",
    description: "\u0E1C\u0E39\u0E49\u0E1B\u0E01\u0E1B\u0E49\u0E2D\u0E07\u0E04\u0E27\u0E32\u0E21\u0E21\u0E37\u0E14\u0E21\u0E34\u0E14\u0E41\u0E25\u0E30\u0E23\u0E31\u0E15\u0E15\u0E34\u0E01\u0E32\u0E25 \u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E41\u0E2B\u0E48\u0E07\u0E40\u0E07\u0E32\u0E1C\u0E39\u0E49\u0E04\u0E38\u0E21\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13",
    memberHeroIds: ["cerberus", "vampire_squid", "bat"],
    reward: { crystals: 120, gold: 4e3, statBuffDesc: "ATK +1%, Max HP +1%" },
    statBuff: { atkPct: 0.01, hpPct: 0.01 }
  },
  {
    id: "mythic_predators",
    name: "\u0E2A\u0E21\u0E32\u0E1E\u0E31\u0E19\u0E18\u0E4C\u0E19\u0E31\u0E01\u0E25\u0E48\u0E32\u0E25\u0E35\u0E49\u0E25\u0E31\u0E1A",
    category: "mythic",
    description: "\u0E2A\u0E38\u0E14\u0E22\u0E2D\u0E14\u0E40\u0E1E\u0E0A\u0E0C\u0E06\u0E32\u0E15\u0E41\u0E25\u0E30\u0E2D\u0E2A\u0E39\u0E23\u0E19\u0E31\u0E01\u0E25\u0E48\u0E32\u0E23\u0E30\u0E14\u0E31\u0E1A SS \u0E1C\u0E39\u0E49\u0E0B\u0E38\u0E48\u0E21\u0E2A\u0E31\u0E07\u0E2B\u0E32\u0E23\u0E40\u0E2B\u0E22\u0E37\u0E48\u0E2D\u0E08\u0E32\u0E01\u0E40\u0E07\u0E32\u0E21\u0E37\u0E14",
    memberHeroIds: ["tsuchigumo", "kraken", "kamaitachi", "skoll", "raiju"],
    reward: { crystals: 160, gold: 6e3, statBuffDesc: "ATK +1.5%, CRI Rate +1.0%" },
    statBuff: { atkPct: 0.015, criBonus: 1 }
  },
  {
    id: "mythic_stalkers",
    name: "\u0E40\u0E1E\u0E0A\u0E0C\u0E06\u0E32\u0E15\u0E40\u0E07\u0E32\u0E08\u0E31\u0E19\u0E17\u0E23\u0E32",
    category: "mythic",
    description: "\u0E2D\u0E2A\u0E39\u0E23\u0E19\u0E31\u0E01\u0E25\u0E2D\u0E1A\u0E2A\u0E31\u0E07\u0E2B\u0E32\u0E23\u0E23\u0E30\u0E14\u0E31\u0E1A SS \u0E1C\u0E39\u0E49\u0E25\u0E48\u0E32\u0E40\u0E2B\u0E22\u0E37\u0E48\u0E2D\u0E14\u0E49\u0E27\u0E22\u0E04\u0E27\u0E32\u0E21\u0E40\u0E23\u0E47\u0E27\u0E2A\u0E39\u0E07\u0E41\u0E25\u0E30\u0E21\u0E19\u0E15\u0E23\u0E32\u0E25\u0E36\u0E01\u0E25\u0E31\u0E1A",
    memberHeroIds: ["wendigo", "weretiger_saming", "manticore", "camazotz", "nue"],
    reward: { crystals: 160, gold: 6e3, statBuffDesc: "Max HP +1.5%, ATK +1.5%" },
    statBuff: { hpPct: 0.015, atkPct: 0.015 }
  }
];
var CODEX_LEVEL_CONFIG = [
  { level: 1, expRequired: 0, perkDescription: "\u0E40\u0E23\u0E34\u0E48\u0E21\u0E15\u0E49\u0E19\u0E01\u0E32\u0E23\u0E40\u0E1B\u0E47\u0E19\u0E19\u0E31\u0E01\u0E2A\u0E33\u0E23\u0E27\u0E08\u0E18\u0E23\u0E23\u0E21\u0E0A\u0E32\u0E15\u0E34" },
  { level: 2, expRequired: 50, perkDescription: "\u0E40\u0E2B\u0E23\u0E35\u0E22\u0E0D\u0E17\u0E2D\u0E07\u0E08\u0E32\u0E01\u0E14\u0E48\u0E32\u0E19\u0E1C\u0E08\u0E0D\u0E20\u0E31\u0E22 +2%", goldBonusPct: 2 },
  { level: 3, expRequired: 120, perkDescription: "\u0E40\u0E2B\u0E23\u0E35\u0E22\u0E0D\u0E17\u0E2D\u0E07\u0E08\u0E32\u0E01\u0E14\u0E48\u0E32\u0E19\u0E1C\u0E08\u0E0D\u0E20\u0E31\u0E22 +5%", goldBonusPct: 5, instantReward: { crystals: 30, gold: 1e3 } },
  { level: 4, expRequired: 220, perkDescription: "\u0E40\u0E2A\u0E1A\u0E35\u0E22\u0E07\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E08\u0E32\u0E01\u0E14\u0E48\u0E32\u0E19 +5%", foodBonusPct: 5 },
  { level: 5, expRequired: 350, perkDescription: "\u0E25\u0E14\u0E40\u0E27\u0E25\u0E32\u0E1F\u0E31\u0E01\u0E44\u0E02\u0E48\u0E43\u0E19\u0E15\u0E39\u0E49\u0E1F\u0E31\u0E01\u0E17\u0E38\u0E01\u0E0A\u0E19\u0E34\u0E14\u0E25\u0E07 -5%", hatchTimeReductionPct: 5, instantReward: { warmth: 30, crystals: 50 } },
  { level: 6, expRequired: 500, perkDescription: "\u0E40\u0E2B\u0E23\u0E35\u0E22\u0E0D\u0E17\u0E2D\u0E07\u0E08\u0E32\u0E01\u0E14\u0E48\u0E32\u0E19\u0E1C\u0E08\u0E0D\u0E20\u0E31\u0E22 +8%", goldBonusPct: 8 },
  { level: 7, expRequired: 680, perkDescription: "\u0E40\u0E2A\u0E1A\u0E35\u0E22\u0E07\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E08\u0E32\u0E01\u0E14\u0E48\u0E32\u0E19 +10%", foodBonusPct: 10 },
  { level: 8, expRequired: 900, perkDescription: "\u0E25\u0E14\u0E40\u0E27\u0E25\u0E32\u0E1F\u0E31\u0E01\u0E44\u0E02\u0E48\u0E43\u0E19\u0E15\u0E39\u0E49\u0E1F\u0E31\u0E01\u0E25\u0E07 -8%", hatchTimeReductionPct: 8, instantReward: { crystals: 80, gold: 3e3 } },
  { level: 9, expRequired: 1150, perkDescription: "\u0E40\u0E2B\u0E23\u0E35\u0E22\u0E0D\u0E17\u0E2D\u0E07\u0E08\u0E32\u0E01\u0E14\u0E48\u0E32\u0E19\u0E1C\u0E08\u0E0D\u0E20\u0E31\u0E22 +10%", goldBonusPct: 10 },
  { level: 10, expRequired: 1450, perkDescription: "\u0E21\u0E2D\u0E1A\u0E44\u0E02\u0E48\u0E17\u0E2D\u0E07\u0E04\u0E33 2 \u0E1F\u0E2D\u0E07 & \u0E25\u0E14\u0E40\u0E27\u0E25\u0E32\u0E1F\u0E31\u0E01\u0E44\u0E02\u0E48 -10%", hatchTimeReductionPct: 10, instantReward: { goldEggs: 2, crystals: 100 } },
  { level: 11, expRequired: 1800, perkDescription: "\u0E40\u0E2A\u0E1A\u0E35\u0E22\u0E07\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E08\u0E32\u0E01\u0E14\u0E48\u0E32\u0E19 +15%", foodBonusPct: 15 },
  { level: 12, expRequired: 2200, perkDescription: "\u0E40\u0E2B\u0E23\u0E35\u0E22\u0E0D\u0E17\u0E2D\u0E07\u0E08\u0E32\u0E01\u0E14\u0E48\u0E32\u0E19\u0E1C\u0E08\u0E0D\u0E20\u0E31\u0E22 +12%", goldBonusPct: 12, instantReward: { warmth: 50, crystals: 120 } },
  { level: 13, expRequired: 2650, perkDescription: "\u0E25\u0E14\u0E40\u0E27\u0E25\u0E32\u0E1F\u0E31\u0E01\u0E44\u0E02\u0E48\u0E43\u0E19\u0E15\u0E39\u0E49\u0E1F\u0E31\u0E01\u0E25\u0E07 -12%", hatchTimeReductionPct: 12 },
  { level: 14, expRequired: 3150, perkDescription: "\u0E40\u0E2A\u0E1A\u0E35\u0E22\u0E07\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E08\u0E32\u0E01\u0E14\u0E48\u0E32\u0E19 +20%", foodBonusPct: 20 },
  { level: 15, expRequired: 3700, perkDescription: "\u0E25\u0E14\u0E40\u0E1E\u0E14\u0E32\u0E19\u0E01\u0E32\u0E23\u0E31\u0E19\u0E15\u0E35 SS \u0E44\u0E02\u0E48\u0E17\u0E2D\u0E07\u0E40\u0E2B\u0E25\u0E37\u0E2D 28 \u0E1F\u0E2D\u0E07", pityReduction: 2, instantReward: { goldEggs: 2, crystals: 150 } },
  { level: 16, expRequired: 4300, perkDescription: "\u0E40\u0E2B\u0E23\u0E35\u0E22\u0E0D\u0E17\u0E2D\u0E07\u0E08\u0E32\u0E01\u0E14\u0E48\u0E32\u0E19\u0E1C\u0E08\u0E0D\u0E20\u0E31\u0E22 +15%", goldBonusPct: 15 },
  { level: 17, expRequired: 4950, perkDescription: "\u0E25\u0E14\u0E40\u0E27\u0E25\u0E32\u0E1F\u0E31\u0E01\u0E44\u0E02\u0E48\u0E43\u0E19\u0E15\u0E39\u0E49\u0E1F\u0E31\u0E01\u0E25\u0E07 -15%", hatchTimeReductionPct: 15 },
  { level: 18, expRequired: 5650, perkDescription: "\u0E40\u0E2A\u0E1A\u0E35\u0E22\u0E07\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E08\u0E32\u0E01\u0E14\u0E48\u0E32\u0E19 +25%", foodBonusPct: 25, instantReward: { warmth: 80, crystals: 200 } },
  { level: 19, expRequired: 6400, perkDescription: "\u0E40\u0E2B\u0E23\u0E35\u0E22\u0E0D\u0E17\u0E2D\u0E07\u0E08\u0E32\u0E01\u0E14\u0E48\u0E32\u0E19\u0E1C\u0E08\u0E0D\u0E20\u0E31\u0E22 +18%", goldBonusPct: 18 },
  { level: 20, expRequired: 7200, perkDescription: "\u0E1B\u0E23\u0E32\u0E0A\u0E0D\u0E4C\u0E41\u0E2B\u0E48\u0E07\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E42\u0E25\u0E01\u0E2A\u0E39\u0E07\u0E2A\u0E38\u0E14: \u0E23\u0E31\u0E1A\u0E44\u0E02\u0E48\u0E21\u0E32\u0E22\u0E32 1 \u0E1F\u0E2D\u0E07", instantReward: { mythicEggs: 1, crystals: 300 } }
];
var CodexManager = class {
  heroMap;
  constructor() {
    this.heroMap = new Map(heroes_default.heroes.map((h) => [h.id, h]));
  }
  /**
   * ดึงข้อมูลภาพรวมการค้นพบของฮีโร่ตัวหนึ่ง
   */
  getHeroDiscoveryState(heroId, save) {
    const s = save || saveManager.getData();
    if (s.ownedHeroes && s.ownedHeroes[heroId]) {
      return "captured";
    }
    if (s.seenHeroes && s.seenHeroes[heroId]) {
      return "seen";
    }
    return "unknown";
  }
  /**
   * บันทึกการพบเจอสัตว์ในสนามต่อสู้ (เช่น เป็นศัตรูในด่าน)
   */
  registerSeenHero(heroId) {
    const s = saveManager.getData();
    if (!this.heroMap.has(heroId)) return false;
    if (s.ownedHeroes && s.ownedHeroes[heroId]) return false;
    if (!s.seenHeroes) s.seenHeroes = {};
    if (!s.seenHeroes[heroId]) {
      s.seenHeroes[heroId] = Date.now();
      saveManager.save();
      return true;
    }
    return false;
  }
  /**
   * คำนวณแต้ม EXP รวมของสมุดสะสมในปัจจุบัน
   */
  calculateTotalCodexExp(save) {
    const s = save || saveManager.getData();
    let totalExp = 0;
    const owned = s.ownedHeroes || {};
    for (const hero of Object.values(owned)) {
      totalExp += 10;
      if (hero.stars >= 3) totalExp += 20;
      if (hero.stars >= 5) totalExp += 40;
    }
    const claimedBonds = s.claimedBondRewards || [];
    totalExp += claimedBonds.length * 30;
    return totalExp;
  }
  /**
   * ดึงระดับเลเวล Codex ปัจจุบันพร้อมความคืบหน้า EXP
   */
  getCodexLevelInfo(save) {
    const totalExp = this.calculateTotalCodexExp(save);
    let level = 1;
    for (let i = CODEX_LEVEL_CONFIG.length - 1; i >= 0; i--) {
      if (totalExp >= CODEX_LEVEL_CONFIG[i].expRequired) {
        level = CODEX_LEVEL_CONFIG[i].level;
        break;
      }
    }
    const currentCfg = CODEX_LEVEL_CONFIG.find((c) => c.level === level) || CODEX_LEVEL_CONFIG[0];
    const nextCfg = CODEX_LEVEL_CONFIG.find((c) => c.level === level + 1);
    if (!nextCfg) {
      return {
        currentLevel: level,
        currentExp: totalExp,
        expForNextLevel: currentCfg.expRequired,
        progressPct: 100,
        currentPerk: currentCfg.perkDescription,
        isMaxLevel: true
      };
    }
    const expInLevel = totalExp - currentCfg.expRequired;
    const expNeeded = nextCfg.expRequired - currentCfg.expRequired;
    const progressPct = Math.min(100, Math.max(0, Math.round(expInLevel / expNeeded * 100)));
    return {
      currentLevel: level,
      currentExp: totalExp,
      expForNextLevel: nextCfg.expRequired,
      progressPct,
      currentPerk: currentCfg.perkDescription,
      isMaxLevel: false
    };
  }
  /**
   * ตรวจสอบว่ามีรางวัลวิจัยรายตัวที่ยังไม่ได้กดรับหรือไม่
   */
  checkHeroResearchStatus(heroId, save) {
    const s = save || saveManager.getData();
    const hero = s.ownedHeroes ? s.ownedHeroes[heroId] : void 0;
    const claimedTiers = s.claimedHeroResearch && s.claimedHeroResearch[heroId] || [];
    const tier1Claimed = claimedTiers.includes(1);
    const tier2Claimed = claimedTiers.includes(2);
    const tier3Claimed = claimedTiers.includes(3);
    const tier1Available = !!hero && !tier1Claimed;
    const tier2Available = !!hero && hero.stars >= 3 && !tier2Claimed;
    const tier3Available = !!hero && hero.stars >= 5 && !tier3Claimed;
    return {
      tier1Available,
      tier1Claimed,
      tier2Available,
      tier2Claimed,
      tier3Available,
      tier3Claimed
    };
  }
  /**
   * กดรับรางวัลการวิจัยสัตว์เลี้ยง
   */
  claimHeroResearchReward(heroId, tier) {
    const s = saveManager.getData();
    const status = this.checkHeroResearchStatus(heroId, s);
    if (tier === 1) {
      if (status.tier1Claimed) return { success: false, error: "\u0E23\u0E31\u0E1A\u0E23\u0E32\u0E07\u0E27\u0E31\u0E25\u0E02\u0E31\u0E49\u0E19\u0E17\u0E35\u0E48 1 \u0E44\u0E1B\u0E41\u0E25\u0E49\u0E27" };
      if (!status.tier1Available) return { success: false, error: "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E04\u0E23\u0E2D\u0E1A\u0E04\u0E23\u0E2D\u0E07\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E15\u0E31\u0E27\u0E19\u0E35\u0E49" };
      if (!s.claimedHeroResearch) s.claimedHeroResearch = {};
      if (!s.claimedHeroResearch[heroId]) s.claimedHeroResearch[heroId] = [];
      s.claimedHeroResearch[heroId].push(1);
      s.inventory.crystals += 15;
      s.inventory.gold += 300;
      saveManager.save();
      return { success: true, rewards: { crystals: 15, gold: 300 } };
    }
    if (tier === 2) {
      if (status.tier2Claimed) return { success: false, error: "\u0E23\u0E31\u0E1A\u0E23\u0E32\u0E07\u0E27\u0E31\u0E25\u0E02\u0E31\u0E49\u0E19\u0E17\u0E35\u0E48 2 \u0E44\u0E1B\u0E41\u0E25\u0E49\u0E27" };
      if (!status.tier2Available) return { success: false, error: "\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E15\u0E31\u0E27\u0E19\u0E35\u0E49\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E16\u0E36\u0E07\u0E23\u0E30\u0E14\u0E31\u0E1A 3 \u0E14\u0E32\u0E27" };
      if (!s.claimedHeroResearch) s.claimedHeroResearch = {};
      if (!s.claimedHeroResearch[heroId]) s.claimedHeroResearch[heroId] = [];
      s.claimedHeroResearch[heroId].push(2);
      s.inventory.food += 80;
      s.inventory.warmth += 15;
      saveManager.save();
      return { success: true, rewards: { food: 80, warmth: 15 } };
    }
    if (tier === 3) {
      if (status.tier3Claimed) return { success: false, error: "\u0E23\u0E31\u0E1A\u0E23\u0E32\u0E07\u0E27\u0E31\u0E25\u0E02\u0E31\u0E49\u0E19\u0E17\u0E35\u0E48 3 \u0E44\u0E1B\u0E41\u0E25\u0E49\u0E27" };
      if (!status.tier3Available) return { success: false, error: "\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E15\u0E31\u0E27\u0E19\u0E35\u0E49\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E16\u0E36\u0E07\u0E23\u0E30\u0E14\u0E31\u0E1A 5 \u0E14\u0E32\u0E27" };
      if (!s.claimedHeroResearch) s.claimedHeroResearch = {};
      if (!s.claimedHeroResearch[heroId]) s.claimedHeroResearch[heroId] = [];
      s.claimedHeroResearch[heroId].push(3);
      s.inventory.crystals += 30;
      saveManager.save();
      return { success: true, rewards: { crystals: 30 } };
    }
    return { success: false, error: "\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E02\u0E31\u0E49\u0E19\u0E44\u0E21\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07" };
  }
  /**
   * ตรวจสอบสถานะความคืบหน้าของชุดสายสัมพันธ์
   */
  getBondSetStatus(setId, save) {
    const s = save || saveManager.getData();
    const bond = BOND_SETS.find((b) => b.id === setId);
    if (!bond) throw new Error(`\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E0A\u0E38\u0E14\u0E2A\u0E32\u0E22\u0E2A\u0E31\u0E21\u0E1E\u0E31\u0E19\u0E18\u0E4C ${setId}`);
    const ownedMap = s.ownedHeroes || {};
    const missingHeroIds = [];
    let ownedCount = 0;
    for (const mId of bond.memberHeroIds) {
      if (ownedMap[mId]) {
        ownedCount++;
      } else {
        missingHeroIds.push(mId);
      }
    }
    const isComplete = ownedCount === bond.memberHeroIds.length;
    const isClaimed = (s.claimedBondRewards || []).includes(setId);
    return {
      bond,
      totalMembers: bond.memberHeroIds.length,
      ownedMembers: ownedCount,
      isComplete,
      isClaimed,
      missingHeroIds
    };
  }
  /**
   * กดรับรางวัลการปลดล็อกชุดสายสัมพันธ์
   */
  claimBondReward(setId) {
    const s = saveManager.getData();
    const status = this.getBondSetStatus(setId, s);
    if (status.isClaimed) return { success: false, error: "\u0E23\u0E31\u0E1A\u0E23\u0E32\u0E07\u0E27\u0E31\u0E25\u0E0A\u0E38\u0E14\u0E2A\u0E32\u0E22\u0E2A\u0E31\u0E21\u0E1E\u0E31\u0E19\u0E18\u0E4C\u0E19\u0E35\u0E49\u0E44\u0E1B\u0E41\u0E25\u0E49\u0E27" };
    if (!status.isComplete) return { success: false, error: "\u0E22\u0E31\u0E07\u0E2A\u0E30\u0E2A\u0E21\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E43\u0E19\u0E0A\u0E38\u0E14\u0E2A\u0E32\u0E22\u0E2A\u0E31\u0E21\u0E1E\u0E31\u0E19\u0E18\u0E4C\u0E19\u0E35\u0E49\u0E44\u0E21\u0E48\u0E04\u0E23\u0E1A" };
    if (!s.claimedBondRewards) s.claimedBondRewards = [];
    s.claimedBondRewards.push(setId);
    s.inventory.crystals += status.bond.reward.crystals;
    s.inventory.gold += status.bond.reward.gold;
    saveManager.save();
    return { success: true, reward: status.bond.reward };
  }
  /**
   * คำนวณผลรวมโบนัสสเตตัสติดไอดีจากสมุดสะสม (พร้อมครอบตัดไม่ให้เกินเพดาน Hard Cap)
   */
  getActiveCodexBuffs(save) {
    const s = save || saveManager.getData();
    const claimedBonds = new Set(s.claimedBondRewards || []);
    let hpPct = 0;
    let atkPct = 0;
    let defPct = 0;
    let criBonus = 0;
    let blockBonus = 0;
    let maxSpBonus = 0;
    for (const b of BOND_SETS) {
      if (claimedBonds.has(b.id)) {
        if (b.statBuff.hpPct) hpPct += b.statBuff.hpPct;
        if (b.statBuff.atkPct) atkPct += b.statBuff.atkPct;
        if (b.statBuff.defPct) defPct += b.statBuff.defPct;
        if (b.statBuff.criBonus) criBonus += b.statBuff.criBonus;
        if (b.statBuff.blockBonus) blockBonus += b.statBuff.blockBonus;
        if (b.statBuff.maxSpBonus) maxSpBonus += b.statBuff.maxSpBonus;
      }
    }
    const owned = Object.keys(s.ownedHeroes || {});
    const elemCounts = {};
    for (const hId of owned) {
      const meta = this.heroMap.get(hId);
      if (meta && meta.element) {
        elemCounts[meta.element] = (elemCounts[meta.element] || 0) + 1;
      }
    }
    for (const cnt of Object.values(elemCounts)) {
      if (cnt >= 5) {
        hpPct += 2e-3;
        atkPct += 2e-3;
      }
      if (cnt >= 10) {
        defPct += 2e-3;
      }
    }
    return {
      hpPct: Math.min(CODEX_STAT_CAPS.hpPct, Number(hpPct.toFixed(4))),
      atkPct: Math.min(CODEX_STAT_CAPS.atkPct, Number(atkPct.toFixed(4))),
      defPct: Math.min(CODEX_STAT_CAPS.defPct, Number(defPct.toFixed(4))),
      criBonus: Math.min(CODEX_STAT_CAPS.criBonus, Number(criBonus.toFixed(2))),
      blockBonus: Math.min(CODEX_STAT_CAPS.blockBonus, Number(blockBonus.toFixed(2))),
      maxSpBonus: Math.min(CODEX_STAT_CAPS.maxSpBonus, Math.round(maxSpBonus))
    };
  }
  /**
   * ดึงส่วนลดเวลาฟักไข่รวมจากเลเวลสมุดสะสม (%)
   */
  getHatchTimeReductionPct(save) {
    const lvlInfo = this.getCodexLevelInfo(save);
    let totalReduction = 0;
    for (const cfg of CODEX_LEVEL_CONFIG) {
      if (cfg.level <= lvlInfo.currentLevel && cfg.hatchTimeReductionPct) {
        totalReduction = Math.max(totalReduction, cfg.hatchTimeReductionPct);
      }
    }
    return totalReduction;
  }
  /**
   * ดึงโบนัสเหรียญทองและเสบียงจากด่านผจญภัย (%)
   */
  getCampaignBonusDropPct(save) {
    const lvlInfo = this.getCodexLevelInfo(save);
    let goldPct = 0;
    let foodPct = 0;
    for (const cfg of CODEX_LEVEL_CONFIG) {
      if (cfg.level <= lvlInfo.currentLevel) {
        if (cfg.goldBonusPct) goldPct = Math.max(goldPct, cfg.goldBonusPct);
        if (cfg.foodBonusPct) foodPct = Math.max(foodPct, cfg.foodBonusPct);
      }
    }
    return { goldPct, foodPct };
  }
  /**
   * นับจำนวนรางวัลที่รอให้ผู้เล่นกดรับ (สำหรับแสดง Badge แจ้งเตือนสีแดง)
   */
  countUnclaimedRewards(save) {
    const s = save || saveManager.getData();
    let count = 0;
    const owned = s.ownedHeroes || {};
    for (const hId of Object.keys(owned)) {
      const status = this.checkHeroResearchStatus(hId, s);
      if (status.tier1Available) count++;
      if (status.tier2Available) count++;
      if (status.tier3Available) count++;
    }
    for (const bond of BOND_SETS) {
      const status = this.getBondSetStatus(bond.id, s);
      if (status.isComplete && !status.isClaimed) {
        count++;
      }
    }
    return count;
  }
};
var codexManager = new CodexManager();

// src/engine/crafting_manager.ts
var ACCESSORY_BLUEPRINTS = {
  // --- Tier B Blueprints ---
  bp_bracelet_b: {
    id: "bp_bracelet_b",
    name: "\u0E43\u0E1A\u0E41\u0E1B\u0E25\u0E19\u0E01\u0E33\u0E44\u0E25\u0E1E\u0E07\u0E44\u0E1E\u0E23\u0E42\u0E1A\u0E23\u0E32\u0E13 (Rank B)",
    slotType: "bracelet",
    tier: "B",
    icon: "\u{1F4DC}",
    description: "\u0E41\u0E1A\u0E1A\u0E23\u0E48\u0E32\u0E07\u0E42\u0E1A\u0E23\u0E32\u0E13\u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A\u0E02\u0E36\u0E49\u0E19\u0E23\u0E39\u0E1B\u0E01\u0E33\u0E44\u0E25\u0E41\u0E25\u0E30\u0E1B\u0E25\u0E2D\u0E01\u0E41\u0E02\u0E19\u0E2B\u0E19\u0E31\u0E07\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E2B\u0E23\u0E37\u0E2D\u0E28\u0E34\u0E25\u0E32\u0E18\u0E23\u0E23\u0E21\u0E0A\u0E32\u0E15\u0E34\u0E23\u0E30\u0E14\u0E31\u0E1A B"
  },
  bp_necklace_b: {
    id: "bp_necklace_b",
    name: "\u0E43\u0E1A\u0E41\u0E1B\u0E25\u0E19\u0E2A\u0E23\u0E49\u0E2D\u0E22\u0E1E\u0E07\u0E44\u0E1E\u0E23\u0E42\u0E1A\u0E23\u0E32\u0E13 (Rank B)",
    slotType: "necklace",
    tier: "B",
    icon: "\u{1F4DC}",
    description: "\u0E41\u0E1A\u0E1A\u0E23\u0E48\u0E32\u0E07\u0E42\u0E1A\u0E23\u0E32\u0E13\u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A\u0E23\u0E49\u0E2D\u0E22\u0E40\u0E23\u0E35\u0E22\u0E07\u0E2A\u0E23\u0E49\u0E2D\u0E22\u0E04\u0E2D\u0E2B\u0E34\u0E19\u0E2B\u0E23\u0E37\u0E2D\u0E25\u0E39\u0E01\u0E1B\u0E31\u0E14\u0E28\u0E34\u0E25\u0E32\u0E04\u0E38\u0E49\u0E21\u0E20\u0E31\u0E22\u0E23\u0E30\u0E14\u0E31\u0E1A B"
  },
  bp_ring_b: {
    id: "bp_ring_b",
    name: "\u0E43\u0E1A\u0E41\u0E1B\u0E25\u0E19\u0E41\u0E2B\u0E27\u0E19\u0E1E\u0E07\u0E44\u0E1E\u0E23\u0E42\u0E1A\u0E23\u0E32\u0E13 (Rank B)",
    slotType: "ring",
    tier: "B",
    icon: "\u{1F4DC}",
    description: "\u0E41\u0E1A\u0E1A\u0E23\u0E48\u0E32\u0E07\u0E42\u0E1A\u0E23\u0E32\u0E13\u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A\u0E2B\u0E25\u0E48\u0E2D\u0E41\u0E2B\u0E27\u0E19\u0E42\u0E25\u0E2B\u0E30\u0E41\u0E23\u0E48\u0E18\u0E23\u0E23\u0E21\u0E0A\u0E32\u0E15\u0E34\u0E23\u0E30\u0E14\u0E31\u0E1A B"
  },
  // --- Tier A Blueprints ---
  bp_bracelet_a: {
    id: "bp_bracelet_a",
    name: "\u0E43\u0E1A\u0E41\u0E1B\u0E25\u0E19\u0E1B\u0E25\u0E2D\u0E01\u0E41\u0E02\u0E19\u0E2D\u0E32\u0E23\u0E31\u0E01\u0E29\u0E4C (Rank A)",
    slotType: "bracelet",
    tier: "A",
    icon: "\u{1F4DC}",
    description: "\u0E41\u0E1A\u0E1A\u0E23\u0E48\u0E32\u0E07\u0E27\u0E34\u0E0A\u0E32\u0E0A\u0E48\u0E32\u0E07\u0E2B\u0E25\u0E27\u0E07\u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A\u0E16\u0E31\u0E01\u0E17\u0E2D\u0E1B\u0E25\u0E2D\u0E01\u0E41\u0E02\u0E19\u0E02\u0E19\u0E19\u0E01\u0E41\u0E25\u0E30\u0E1E\u0E24\u0E01\u0E29\u0E32\u0E1E\u0E34\u0E17\u0E31\u0E01\u0E29\u0E4C\u0E23\u0E30\u0E14\u0E31\u0E1A A"
  },
  bp_necklace_a: {
    id: "bp_necklace_a",
    name: "\u0E43\u0E1A\u0E41\u0E1B\u0E25\u0E19\u0E2A\u0E23\u0E49\u0E2D\u0E22\u0E04\u0E2D\u0E2D\u0E32\u0E23\u0E31\u0E01\u0E29\u0E4C (Rank A)",
    slotType: "necklace",
    tier: "A",
    icon: "\u{1F4DC}",
    description: "\u0E41\u0E1A\u0E1A\u0E23\u0E48\u0E32\u0E07\u0E27\u0E34\u0E0A\u0E32\u0E0A\u0E48\u0E32\u0E07\u0E2B\u0E25\u0E27\u0E07\u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A\u0E40\u0E08\u0E35\u0E22\u0E23\u0E30\u0E44\u0E19\u0E21\u0E23\u0E01\u0E15\u0E41\u0E25\u0E30\u0E2A\u0E32\u0E22\u0E25\u0E21\u0E01\u0E39\u0E48\u0E23\u0E49\u0E2D\u0E07\u0E23\u0E30\u0E14\u0E31\u0E1A A"
  },
  bp_ring_a: {
    id: "bp_ring_a",
    name: "\u0E43\u0E1A\u0E41\u0E1B\u0E25\u0E19\u0E41\u0E2B\u0E27\u0E19\u0E21\u0E19\u0E15\u0E23\u0E32\u0E2D\u0E32\u0E23\u0E31\u0E01\u0E29\u0E4C (Rank A)",
    slotType: "ring",
    tier: "A",
    icon: "\u{1F4DC}",
    description: "\u0E41\u0E1A\u0E1A\u0E23\u0E48\u0E32\u0E07\u0E27\u0E34\u0E0A\u0E32\u0E0A\u0E48\u0E32\u0E07\u0E2B\u0E25\u0E27\u0E07\u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A\u0E2A\u0E25\u0E31\u0E01\u0E2D\u0E31\u0E01\u0E02\u0E23\u0E30\u0E1E\u0E32\u0E22\u0E38\u0E41\u0E25\u0E30\u0E2D\u0E31\u0E2A\u0E19\u0E35\u0E04\u0E30\u0E19\u0E2D\u0E07\u0E23\u0E30\u0E14\u0E31\u0E1A A"
  },
  // --- Tier S Blueprints ---
  bp_bracelet_s: {
    id: "bp_bracelet_s",
    name: "\u0E43\u0E1A\u0E41\u0E1B\u0E25\u0E19\u0E01\u0E33\u0E44\u0E25\u0E40\u0E01\u0E35\u0E22\u0E23\u0E15\u0E34\u0E22\u0E28\u0E40\u0E17\u0E27\u0E30 (Rank S)",
    slotType: "bracelet",
    tier: "S",
    icon: "\u{1F4DC}",
    description: "\u0E41\u0E1A\u0E1A\u0E23\u0E48\u0E32\u0E07\u0E28\u0E31\u0E01\u0E14\u0E34\u0E4C\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C\u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A\u0E2B\u0E25\u0E2D\u0E21\u0E01\u0E33\u0E44\u0E25\u0E01\u0E23\u0E07\u0E40\u0E25\u0E47\u0E1A\u0E1E\u0E22\u0E31\u0E04\u0E06\u0E4C\u0E41\u0E25\u0E30\u0E1B\u0E25\u0E2D\u0E01\u0E41\u0E02\u0E19\u0E40\u0E01\u0E25\u0E47\u0E14\u0E04\u0E25\u0E37\u0E48\u0E19\u0E2A\u0E21\u0E38\u0E17\u0E23\u0E23\u0E30\u0E14\u0E31\u0E1A S"
  },
  bp_necklace_s: {
    id: "bp_necklace_s",
    name: "\u0E43\u0E1A\u0E41\u0E1B\u0E25\u0E19\u0E2A\u0E23\u0E49\u0E2D\u0E22\u0E08\u0E35\u0E49\u0E40\u0E01\u0E35\u0E22\u0E23\u0E15\u0E34\u0E22\u0E28\u0E40\u0E17\u0E27\u0E30 (Rank S)",
    slotType: "necklace",
    tier: "S",
    icon: "\u{1F4DC}",
    description: "\u0E41\u0E1A\u0E1A\u0E23\u0E48\u0E32\u0E07\u0E28\u0E31\u0E01\u0E14\u0E34\u0E4C\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C\u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A\u0E2A\u0E25\u0E31\u0E01\u0E2A\u0E23\u0E49\u0E2D\u0E22\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E1E\u0E22\u0E31\u0E04\u0E06\u0E4C\u0E41\u0E25\u0E30\u0E1C\u0E25\u0E36\u0E01\u0E27\u0E32\u0E23\u0E35\u0E2D\u0E40\u0E27\u0E08\u0E35\u0E23\u0E30\u0E14\u0E31\u0E1A S"
  },
  bp_ring_s: {
    id: "bp_ring_s",
    name: "\u0E43\u0E1A\u0E41\u0E1B\u0E25\u0E19\u0E41\u0E2B\u0E27\u0E19\u0E40\u0E01\u0E35\u0E22\u0E23\u0E15\u0E34\u0E22\u0E28\u0E40\u0E17\u0E27\u0E30 (Rank S)",
    slotType: "ring",
    tier: "S",
    icon: "\u{1F4DC}",
    description: "\u0E41\u0E1A\u0E1A\u0E23\u0E48\u0E32\u0E07\u0E28\u0E31\u0E01\u0E14\u0E34\u0E4C\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C\u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A\u0E15\u0E35\u0E41\u0E2B\u0E27\u0E19\u0E15\u0E32\u0E40\u0E2A\u0E37\u0E2D\u0E17\u0E2D\u0E07\u0E04\u0E33\u0E41\u0E25\u0E30\u0E44\u0E02\u0E48\u0E21\u0E38\u0E01\u0E14\u0E33\u0E21\u0E2B\u0E32\u0E1E\u0E32\u0E22\u0E38\u0E23\u0E30\u0E14\u0E31\u0E1A S"
  },
  // --- Tier SS Blueprints (Mythical) ---
  bp_bracelet_ss: {
    id: "bp_bracelet_ss",
    name: "\u0E43\u0E1A\u0E41\u0E1B\u0E25\u0E19\u0E1B\u0E25\u0E2D\u0E01\u0E41\u0E02\u0E19\u0E15\u0E33\u0E19\u0E32\u0E19\u0E1A\u0E23\u0E23\u0E1E\u0E01\u0E32\u0E25 (Rank SS)",
    slotType: "bracelet",
    tier: "SS",
    icon: "\u{1F4DC}",
    description: "\u0E41\u0E1A\u0E1A\u0E23\u0E48\u0E32\u0E07\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E21\u0E32\u0E22\u0E32\u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A\u0E2B\u0E25\u0E2D\u0E21\u0E1B\u0E25\u0E2D\u0E01\u0E41\u0E02\u0E19\u0E40\u0E01\u0E25\u0E47\u0E14\u0E21\u0E31\u0E07\u0E01\u0E23\u0E17\u0E2D\u0E07\u0E41\u0E25\u0E30\u0E01\u0E33\u0E44\u0E25\u0E28\u0E34\u0E25\u0E32\u0E42\u0E25\u0E01\u0E31\u0E19\u0E15\u0E23\u0E4C\u0E40\u0E1A\u0E2E\u0E35\u0E21\u0E2D\u0E18\u0E23\u0E30\u0E14\u0E31\u0E1A SS"
  },
  bp_necklace_ss: {
    id: "bp_necklace_ss",
    name: "\u0E43\u0E1A\u0E41\u0E1B\u0E25\u0E19\u0E2A\u0E23\u0E49\u0E2D\u0E22\u0E2B\u0E31\u0E27\u0E43\u0E08\u0E15\u0E33\u0E19\u0E32\u0E19\u0E1A\u0E23\u0E23\u0E1E\u0E01\u0E32\u0E25 (Rank SS)",
    slotType: "necklace",
    tier: "SS",
    icon: "\u{1F4DC}",
    description: "\u0E41\u0E1A\u0E1A\u0E23\u0E48\u0E32\u0E07\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E21\u0E32\u0E22\u0E32\u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A\u0E23\u0E49\u0E2D\u0E22\u0E2A\u0E23\u0E49\u0E2D\u0E22\u0E21\u0E38\u0E01\u0E14\u0E27\u0E07\u0E15\u0E32\u0E21\u0E31\u0E07\u0E01\u0E23\u0E2A\u0E27\u0E23\u0E23\u0E04\u0E4C\u0E41\u0E25\u0E30\u0E2B\u0E31\u0E27\u0E43\u0E08\u0E41\u0E1C\u0E48\u0E19\u0E14\u0E34\u0E19\u0E40\u0E1A\u0E2E\u0E35\u0E21\u0E2D\u0E18\u0E23\u0E30\u0E14\u0E31\u0E1A SS"
  },
  bp_ring_ss: {
    id: "bp_ring_ss",
    name: "\u0E43\u0E1A\u0E41\u0E1B\u0E25\u0E19\u0E41\u0E2B\u0E27\u0E19\u0E08\u0E31\u0E01\u0E23\u0E1E\u0E23\u0E23\u0E14\u0E34\u0E15\u0E33\u0E19\u0E32\u0E19\u0E1A\u0E23\u0E23\u0E1E\u0E01\u0E32\u0E25 (Rank SS)",
    slotType: "ring",
    tier: "SS",
    icon: "\u{1F4DC}",
    description: "\u0E41\u0E1A\u0E1A\u0E23\u0E48\u0E32\u0E07\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E21\u0E32\u0E22\u0E32\u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A\u0E15\u0E35\u0E41\u0E2B\u0E27\u0E19\u0E01\u0E23\u0E07\u0E40\u0E25\u0E47\u0E1A\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E31\u0E19 \u0E40\u0E1E\u0E25\u0E34\u0E07\u0E2D\u0E21\u0E15\u0E30 \u0E41\u0E25\u0E30\u0E1B\u0E23\u0E32\u0E01\u0E32\u0E23\u0E28\u0E34\u0E25\u0E32\u0E14\u0E36\u0E01\u0E14\u0E33\u0E1A\u0E23\u0E23\u0E1E\u0E4C\u0E23\u0E30\u0E14\u0E31\u0E1A SS"
  }
};
var ACCESSORY_SHARDS = {
  shard_accessory_b: {
    id: "shard_accessory_b",
    name: "\u0E40\u0E28\u0E29\u0E28\u0E34\u0E25\u0E32\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E14\u0E31\u0E1A (Common Relic Shard)",
    tier: "B",
    icon: "\u{1FAA8}",
    description: "\u0E40\u0E28\u0E29\u0E28\u0E34\u0E25\u0E32\u0E41\u0E23\u0E48\u0E18\u0E23\u0E23\u0E21\u0E0A\u0E32\u0E15\u0E34\u0E17\u0E35\u0E48\u0E2B\u0E25\u0E38\u0E14\u0E23\u0E48\u0E2D\u0E19 \u0E43\u0E0A\u0E49\u0E40\u0E1B\u0E47\u0E19\u0E27\u0E31\u0E15\u0E16\u0E38\u0E14\u0E34\u0E1A\u0E2B\u0E25\u0E31\u0E01\u0E43\u0E19\u0E01\u0E32\u0E23\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E23\u0E30\u0E14\u0E31\u0E1A B"
  },
  shard_accessory_a: {
    id: "shard_accessory_a",
    name: "\u0E40\u0E28\u0E29\u0E1C\u0E25\u0E36\u0E01\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E27\u0E34\u0E40\u0E28\u0E29 (Magic Relic Shard)",
    tier: "A",
    icon: "\u{1F52E}",
    description: "\u0E0A\u0E34\u0E49\u0E19\u0E2A\u0E48\u0E27\u0E19\u0E1C\u0E25\u0E36\u0E01\u0E41\u0E01\u0E49\u0E27\u0E40\u0E27\u0E17\u0E21\u0E19\u0E15\u0E23\u0E4C\u0E40\u0E1B\u0E25\u0E48\u0E07\u0E1B\u0E23\u0E30\u0E01\u0E32\u0E22\u0E2A\u0E35\u0E40\u0E02\u0E35\u0E22\u0E27-\u0E1F\u0E49\u0E32 \u0E43\u0E0A\u0E49\u0E2B\u0E25\u0E2D\u0E21\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E23\u0E30\u0E14\u0E31\u0E1A A"
  },
  shard_accessory_s: {
    id: "shard_accessory_s",
    name: "\u0E40\u0E28\u0E29\u0E41\u0E01\u0E19\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E40\u0E17\u0E27\u0E30 (Divine Relic Shard)",
    tier: "S",
    icon: "\u{1F48E}",
    description: "\u0E0A\u0E34\u0E49\u0E19\u0E2A\u0E48\u0E27\u0E19\u0E41\u0E01\u0E19\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E42\u0E1A\u0E23\u0E32\u0E13\u0E17\u0E35\u0E48\u0E2D\u0E31\u0E14\u0E41\u0E19\u0E48\u0E19\u0E14\u0E49\u0E27\u0E22\u0E44\u0E2D\u0E1E\u0E25\u0E31\u0E07\u0E40\u0E17\u0E27\u0E30 \u0E43\u0E0A\u0E49\u0E2B\u0E25\u0E2D\u0E21\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E23\u0E30\u0E14\u0E31\u0E1A S"
  }
};
var CRAFTING_RECIPES = {
  // --- Tier B Recipes ---
  recipe_bracelet_b: {
    recipeId: "recipe_bracelet_b",
    name: "\u0E2B\u0E25\u0E2D\u0E21\u0E01\u0E33\u0E44\u0E25\u0E1E\u0E07\u0E44\u0E1E\u0E23\u0E42\u0E1A\u0E23\u0E32\u0E13 (Rank B)",
    slotType: "bracelet",
    baseRarity: "B",
    blueprintId: "bp_bracelet_b",
    blueprintCount: 1,
    shardId: "shard_accessory_b",
    shardCount: 10,
    goldCost: 500,
    gemUpgradeCost: 30,
    gemUpgradeChance: 0.35,
    // 35% โอกาสอัปเกรดเป็น Rank A
    blueprintRefundChance: 0.2,
    // 20% โอกาสคืนใบคราฟท์
    possibleOutcomeDefs: ["acc_bracelet_titan", "acc_bracelet_leather"],
    upgradedOutcomeDefs: ["acc_bracelet_guardian", "acc_bracelet_zephyr"]
  },
  recipe_necklace_b: {
    recipeId: "recipe_necklace_b",
    name: "\u0E23\u0E49\u0E2D\u0E22\u0E2A\u0E23\u0E49\u0E2D\u0E22\u0E1E\u0E07\u0E44\u0E1E\u0E23\u0E42\u0E1A\u0E23\u0E32\u0E13 (Rank B)",
    slotType: "necklace",
    baseRarity: "B",
    blueprintId: "bp_necklace_b",
    blueprintCount: 1,
    shardId: "shard_accessory_b",
    shardCount: 10,
    goldCost: 500,
    gemUpgradeCost: 30,
    gemUpgradeChance: 0.35,
    blueprintRefundChance: 0.2,
    possibleOutcomeDefs: ["acc_necklace_titan", "acc_necklace_wood"],
    upgradedOutcomeDefs: ["acc_necklace_guardian", "acc_necklace_zephyr"]
  },
  recipe_ring_b: {
    recipeId: "recipe_ring_b",
    name: "\u0E02\u0E36\u0E49\u0E19\u0E23\u0E39\u0E1B\u0E41\u0E2B\u0E27\u0E19\u0E1E\u0E07\u0E44\u0E1E\u0E23\u0E42\u0E1A\u0E23\u0E32\u0E13 (Rank B)",
    slotType: "ring",
    baseRarity: "B",
    blueprintId: "bp_ring_b",
    blueprintCount: 1,
    shardId: "shard_accessory_b",
    shardCount: 10,
    goldCost: 500,
    gemUpgradeCost: 30,
    gemUpgradeChance: 0.35,
    blueprintRefundChance: 0.2,
    possibleOutcomeDefs: ["acc_ring_titan_1", "acc_ring_titan_2", "acc_ring_copper_left", "acc_ring_copper_right"],
    upgradedOutcomeDefs: ["acc_ring_guardian_1", "acc_ring_guardian_2", "acc_ring_zephyr_1", "acc_ring_zephyr_2"]
  },
  // --- Tier A Recipes ---
  recipe_bracelet_a: {
    recipeId: "recipe_bracelet_a",
    name: "\u0E2B\u0E25\u0E2D\u0E21\u0E1B\u0E25\u0E2D\u0E01\u0E41\u0E02\u0E19\u0E2D\u0E32\u0E23\u0E31\u0E01\u0E29\u0E4C (Rank A)",
    slotType: "bracelet",
    baseRarity: "A",
    blueprintId: "bp_bracelet_a",
    blueprintCount: 1,
    shardId: "shard_accessory_a",
    shardCount: 20,
    goldCost: 1500,
    gemUpgradeCost: 60,
    gemUpgradeChance: 0.3,
    // 30% โอกาสอัปเกรดเป็น Rank S
    blueprintRefundChance: 0.2,
    possibleOutcomeDefs: ["acc_bracelet_guardian", "acc_bracelet_zephyr"],
    upgradedOutcomeDefs: ["acc_bracelet_beast", "acc_bracelet_leviathan"]
  },
  recipe_necklace_a: {
    recipeId: "recipe_necklace_a",
    name: "\u0E23\u0E49\u0E2D\u0E22\u0E2A\u0E23\u0E49\u0E2D\u0E22\u0E04\u0E2D\u0E2D\u0E32\u0E23\u0E31\u0E01\u0E29\u0E4C (Rank A)",
    slotType: "necklace",
    baseRarity: "A",
    blueprintId: "bp_necklace_a",
    blueprintCount: 1,
    shardId: "shard_accessory_a",
    shardCount: 20,
    goldCost: 1500,
    gemUpgradeCost: 60,
    gemUpgradeChance: 0.3,
    blueprintRefundChance: 0.2,
    possibleOutcomeDefs: ["acc_necklace_guardian", "acc_necklace_zephyr"],
    upgradedOutcomeDefs: ["acc_necklace_beast", "acc_necklace_leviathan"]
  },
  recipe_ring_a: {
    recipeId: "recipe_ring_a",
    name: "\u0E02\u0E36\u0E49\u0E19\u0E23\u0E39\u0E1B\u0E41\u0E2B\u0E27\u0E19\u0E21\u0E19\u0E15\u0E23\u0E32\u0E2D\u0E32\u0E23\u0E31\u0E01\u0E29\u0E4C (Rank A)",
    slotType: "ring",
    baseRarity: "A",
    blueprintId: "bp_ring_a",
    blueprintCount: 1,
    shardId: "shard_accessory_a",
    shardCount: 20,
    goldCost: 1500,
    gemUpgradeCost: 60,
    gemUpgradeChance: 0.3,
    blueprintRefundChance: 0.2,
    possibleOutcomeDefs: ["acc_ring_guardian_1", "acc_ring_guardian_2", "acc_ring_zephyr_1", "acc_ring_zephyr_2"],
    upgradedOutcomeDefs: ["acc_ring_beast_1", "acc_ring_beast_2", "acc_ring_leviathan_1", "acc_ring_leviathan_2"]
  },
  // --- Tier S Recipes ---
  recipe_bracelet_s: {
    recipeId: "recipe_bracelet_s",
    name: "\u0E2B\u0E25\u0E2D\u0E21\u0E01\u0E33\u0E44\u0E25\u0E40\u0E01\u0E35\u0E22\u0E23\u0E15\u0E34\u0E22\u0E28\u0E40\u0E17\u0E27\u0E30 (Rank S)",
    slotType: "bracelet",
    baseRarity: "S",
    blueprintId: "bp_bracelet_s",
    blueprintCount: 1,
    shardId: "shard_accessory_s",
    shardCount: 40,
    goldCost: 4e3,
    gemUpgradeCost: 120,
    gemUpgradeChance: 0.25,
    // 25% โชคพิเศษ (การันตีสเตตัสสูงสุด/โบนัสพิเศษ)
    blueprintRefundChance: 0.2,
    possibleOutcomeDefs: ["acc_bracelet_beast", "acc_bracelet_leviathan"],
    upgradedOutcomeDefs: ["acc_bracelet_beast", "acc_bracelet_leviathan"]
  },
  recipe_necklace_s: {
    recipeId: "recipe_necklace_s",
    name: "\u0E23\u0E49\u0E2D\u0E22\u0E2A\u0E23\u0E49\u0E2D\u0E22\u0E08\u0E35\u0E49\u0E40\u0E01\u0E35\u0E22\u0E23\u0E15\u0E34\u0E22\u0E28\u0E40\u0E17\u0E27\u0E30 (Rank S)",
    slotType: "necklace",
    baseRarity: "S",
    blueprintId: "bp_necklace_s",
    blueprintCount: 1,
    shardId: "shard_accessory_s",
    shardCount: 40,
    goldCost: 4e3,
    gemUpgradeCost: 120,
    gemUpgradeChance: 0.25,
    blueprintRefundChance: 0.2,
    possibleOutcomeDefs: ["acc_necklace_beast", "acc_necklace_leviathan"],
    upgradedOutcomeDefs: ["acc_necklace_beast", "acc_necklace_leviathan"]
  },
  recipe_ring_s: {
    recipeId: "recipe_ring_s",
    name: "\u0E02\u0E36\u0E49\u0E19\u0E23\u0E39\u0E1B\u0E41\u0E2B\u0E27\u0E19\u0E40\u0E01\u0E35\u0E22\u0E23\u0E15\u0E34\u0E22\u0E28\u0E40\u0E17\u0E27\u0E30 (Rank S)",
    slotType: "ring",
    baseRarity: "S",
    blueprintId: "bp_ring_s",
    blueprintCount: 1,
    shardId: "shard_accessory_s",
    shardCount: 40,
    goldCost: 4e3,
    gemUpgradeCost: 120,
    gemUpgradeChance: 0.25,
    blueprintRefundChance: 0.2,
    possibleOutcomeDefs: ["acc_ring_beast_1", "acc_ring_beast_2", "acc_ring_leviathan_1", "acc_ring_leviathan_2"],
    upgradedOutcomeDefs: ["acc_ring_beast_1", "acc_ring_beast_2", "acc_ring_leviathan_1", "acc_ring_leviathan_2"]
  },
  // --- Tier SS Recipes (Mythical) ---
  recipe_bracelet_ss: {
    recipeId: "recipe_bracelet_ss",
    name: "\u0E2B\u0E25\u0E2D\u0E21\u0E1B\u0E25\u0E2D\u0E01\u0E41\u0E02\u0E19\u0E15\u0E33\u0E19\u0E32\u0E19\u0E1A\u0E23\u0E23\u0E1E\u0E01\u0E32\u0E25 (Rank SS)",
    slotType: "bracelet",
    baseRarity: "SS",
    blueprintId: "bp_bracelet_ss",
    blueprintCount: 1,
    shardId: "shard_accessory_s",
    shardCount: 75,
    goldCost: 9e3,
    gemUpgradeCost: 0,
    gemUpgradeChance: 0,
    blueprintRefundChance: 0.2,
    possibleOutcomeDefs: ["acc_bracelet_dragon", "acc_bracelet_behemoth"]
  },
  recipe_necklace_ss: {
    recipeId: "recipe_necklace_ss",
    name: "\u0E23\u0E49\u0E2D\u0E22\u0E2A\u0E23\u0E49\u0E2D\u0E22\u0E2B\u0E31\u0E27\u0E43\u0E08\u0E15\u0E33\u0E19\u0E32\u0E19\u0E1A\u0E23\u0E23\u0E1E\u0E01\u0E32\u0E25 (Rank SS)",
    slotType: "necklace",
    baseRarity: "SS",
    blueprintId: "bp_necklace_ss",
    blueprintCount: 1,
    shardId: "shard_accessory_s",
    shardCount: 75,
    goldCost: 9e3,
    gemUpgradeCost: 0,
    gemUpgradeChance: 0,
    blueprintRefundChance: 0.2,
    possibleOutcomeDefs: ["acc_necklace_dragon", "acc_necklace_behemoth"]
  },
  recipe_ring_ss: {
    recipeId: "recipe_ring_ss",
    name: "\u0E15\u0E35\u0E41\u0E2B\u0E27\u0E19\u0E08\u0E31\u0E01\u0E23\u0E1E\u0E23\u0E23\u0E14\u0E34\u0E15\u0E33\u0E19\u0E32\u0E19\u0E1A\u0E23\u0E23\u0E1E\u0E01\u0E32\u0E25 (Rank SS)",
    slotType: "ring",
    baseRarity: "SS",
    blueprintId: "bp_ring_ss",
    blueprintCount: 1,
    shardId: "shard_accessory_s",
    shardCount: 75,
    goldCost: 9e3,
    gemUpgradeCost: 0,
    gemUpgradeChance: 0,
    blueprintRefundChance: 0.2,
    possibleOutcomeDefs: ["acc_ring_dragon_1", "acc_ring_dragon_2", "acc_ring_behemoth_1", "acc_ring_behemoth_2"]
  }
};
function checkCraftingAvailability(recipeId, save, options) {
  const recipe = CRAFTING_RECIPES[recipeId];
  if (!recipe) {
    return {
      available: false,
      canAffordGold: false,
      canAffordShards: false,
      canAffordBlueprint: false,
      canAffordGems: false,
      hasCapacity: false,
      currentBlueprints: 0,
      currentShards: 0,
      currentGold: 0,
      currentGems: 0,
      reason: "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E2A\u0E39\u0E15\u0E23\u0E01\u0E32\u0E23\u0E04\u0E23\u0E32\u0E1F\u0E17\u0E4C\u0E19\u0E35\u0E49\u0E43\u0E19\u0E2A\u0E32\u0E23\u0E1A\u0E1A"
    };
  }
  const inv = save.inventory;
  const currentBlueprints = inv.blueprints?.[recipe.blueprintId] || 0;
  const currentShards = inv.accessoryShards?.[recipe.shardId] || 0;
  const currentGold = inv.gold || 0;
  const currentGems = inv.crystals || 0;
  const canAffordBlueprint = currentBlueprints >= recipe.blueprintCount;
  const canAffordShards = currentShards >= recipe.shardCount;
  const canAffordGold = currentGold >= recipe.goldCost;
  const needGems = Boolean(options?.useGems);
  const canAffordGems = !needGems || currentGems >= (recipe.gemUpgradeCost || 0);
  const currentAccCount = Object.keys(inv.accessories || {}).length;
  const maxCap = inv.maxAccessorySlots || 60;
  const hasCapacity = currentAccCount < maxCap;
  let reason = "";
  if (!hasCapacity) reason = `\u0E04\u0E25\u0E31\u0E07\u0E40\u0E01\u0E47\u0E1A\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E40\u0E15\u0E47\u0E21\u0E41\u0E25\u0E49\u0E27 (${currentAccCount}/${maxCap} \u0E0A\u0E48\u0E2D\u0E07) \u0E01\u0E23\u0E38\u0E13\u0E32\u0E02\u0E22\u0E32\u0E22\u0E04\u0E25\u0E31\u0E07\u0E2B\u0E23\u0E37\u0E2D\u0E22\u0E48\u0E2D\u0E22\u0E2A\u0E25\u0E32\u0E22\u0E44\u0E2D\u0E40\u0E17\u0E21\u0E17\u0E35\u0E48\u0E44\u0E21\u0E48\u0E43\u0E0A\u0E49`;
  else if (!canAffordBlueprint) reason = `\u0E43\u0E1A\u0E04\u0E23\u0E32\u0E1F\u0E17\u0E4C\u0E44\u0E21\u0E48\u0E40\u0E1E\u0E35\u0E22\u0E07\u0E1E\u0E2D (\u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23 ${recipe.blueprintCount} \u0E43\u0E1A, \u0E21\u0E35 ${currentBlueprints} \u0E43\u0E1A)`;
  else if (!canAffordShards) reason = `\u0E40\u0E28\u0E29\u0E27\u0E31\u0E15\u0E16\u0E38\u0E14\u0E34\u0E1A\u0E44\u0E21\u0E48\u0E40\u0E1E\u0E35\u0E22\u0E07\u0E1E\u0E2D (\u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23 ${recipe.shardCount} \u0E0A\u0E34\u0E49\u0E19, \u0E21\u0E35 ${currentShards} \u0E0A\u0E34\u0E49\u0E19)`;
  else if (!canAffordGold) reason = `\u0E40\u0E2B\u0E23\u0E35\u0E22\u0E0D\u0E17\u0E2D\u0E07\u0E44\u0E21\u0E48\u0E40\u0E1E\u0E35\u0E22\u0E07\u0E1E\u0E2D (\u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23 ${recipe.goldCost.toLocaleString()} Gold, \u0E21\u0E35 ${currentGold.toLocaleString()} Gold)`;
  else if (!canAffordGems) reason = `\u0E04\u0E23\u0E34\u0E2A\u0E15\u0E31\u0E25\u0E44\u0E21\u0E48\u0E40\u0E1E\u0E35\u0E22\u0E07\u0E1E\u0E2D\u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A\u0E40\u0E2A\u0E23\u0E34\u0E21\u0E42\u0E0A\u0E04 (\u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23 ${recipe.gemUpgradeCost} Crystals, \u0E21\u0E35 ${currentGems} Crystals)`;
  const available = canAffordBlueprint && canAffordShards && canAffordGold && canAffordGems && hasCapacity;
  return {
    available,
    canAffordGold,
    canAffordShards,
    canAffordBlueprint,
    canAffordGems,
    hasCapacity,
    currentBlueprints,
    currentShards,
    currentGold,
    currentGems,
    recipe,
    reason: available ? void 0 : reason
  };
}
function craftAccessory(recipeId, save, options) {
  const check = checkCraftingAvailability(recipeId, save, options);
  if (!check.available || !check.recipe) {
    return {
      success: false,
      error: check.reason,
      message: check.reason || "\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E14\u0E33\u0E40\u0E19\u0E34\u0E19\u0E01\u0E32\u0E23\u0E04\u0E23\u0E32\u0E1F\u0E17\u0E4C\u0E44\u0E14\u0E49"
    };
  }
  const recipe = check.recipe;
  const inv = save.inventory;
  inv.gold -= recipe.goldCost;
  inv.accessoryShards[recipe.shardId] = (inv.accessoryShards[recipe.shardId] || 0) - recipe.shardCount;
  let crystalsSpent = 0;
  let isUpgraded = false;
  if (options?.useGems) {
    crystalsSpent = recipe.gemUpgradeCost || 0;
    inv.crystals -= crystalsSpent;
    const roll = Math.random();
    const upgradeThreshold = recipe.gemUpgradeChance;
    isUpgraded = options.forceUpgradeSuccess ? true : options.forceUpgradeFail ? false : roll < upgradeThreshold;
  }
  const refundRoll = Math.random();
  const shouldRefund = options?.forceBlueprintRefund !== void 0 ? options.forceBlueprintRefund : refundRoll < recipe.blueprintRefundChance;
  let blueprintConsumed = true;
  if (shouldRefund) {
    blueprintConsumed = false;
  } else {
    inv.blueprints[recipe.blueprintId] = (inv.blueprints[recipe.blueprintId] || 0) - recipe.blueprintCount;
  }
  const candidatePool = isUpgraded && recipe.upgradedOutcomeDefs && recipe.upgradedOutcomeDefs.length > 0 ? recipe.upgradedOutcomeDefs : recipe.possibleOutcomeDefs;
  const chosenTplId = candidatePool[Math.floor(Math.random() * candidatePool.length)];
  const tpl = ACCESSORY_TEMPLATES[chosenTplId] || ACCESSORY_TEMPLATES[recipe.possibleOutcomeDefs[0]];
  const newItem = createAccessoryInstance(tpl, 0, []);
  inv.accessories[newItem.instanceId] = newItem;
  const upgradeNotice = isUpgraded ? " \u{1F31F} \u0E21\u0E2B\u0E32\u0E42\u0E0A\u0E04\u0E04\u0E23\u0E34\u0E2A\u0E15\u0E31\u0E25! \u0E40\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E02\u0E31\u0E49\u0E19\u0E40\u0E01\u0E23\u0E14\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08\u0E40\u0E1B\u0E47\u0E19\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E2A\u0E39\u0E07\u0E02\u0E36\u0E49\u0E19!" : "";
  const refundNotice = shouldRefund ? " \u267B\uFE0F \u0E1E\u0E25\u0E31\u0E07\u0E18\u0E23\u0E23\u0E21\u0E0A\u0E32\u0E15\u0E34\u0E2A\u0E30\u0E17\u0E49\u0E2D\u0E19\u0E01\u0E25\u0E31\u0E1A! \u0E43\u0E1A\u0E04\u0E23\u0E32\u0E1F\u0E17\u0E4C\u0E44\u0E21\u0E48\u0E2A\u0E39\u0E0D\u0E2A\u0E25\u0E32\u0E22\u0E41\u0E25\u0E30\u0E16\u0E39\u0E01\u0E19\u0E33\u0E01\u0E25\u0E31\u0E1A\u0E21\u0E32\u0E43\u0E0A\u0E49\u0E43\u0E2B\u0E21\u0E48\u0E44\u0E14\u0E49!" : "";
  return {
    success: true,
    craftedItem: newItem,
    isUpgraded,
    blueprintRefunded: shouldRefund,
    consumedResources: {
      gold: recipe.goldCost,
      crystals: crystalsSpent > 0 ? crystalsSpent : void 0,
      blueprintId: recipe.blueprintId,
      blueprintConsumed,
      shardId: recipe.shardId,
      shardCount: recipe.shardCount
    },
    message: `\u{1F389} \u0E04\u0E23\u0E32\u0E1F\u0E17\u0E4C\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08! \u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A [${newItem.rarity}] ${newItem.name}${upgradeNotice}${refundNotice}`
  };
}
var CraftingManager = class _CraftingManager {
  static instance;
  static getInstance() {
    if (!_CraftingManager.instance) {
      _CraftingManager.instance = new _CraftingManager();
    }
    return _CraftingManager.instance;
  }
  getBlueprint(id) {
    return ACCESSORY_BLUEPRINTS[id];
  }
  getAllBlueprints() {
    return Object.values(ACCESSORY_BLUEPRINTS);
  }
  getShard(id) {
    return ACCESSORY_SHARDS[id];
  }
  getAllShards() {
    return Object.values(ACCESSORY_SHARDS);
  }
  getRecipe(recipeId) {
    return CRAFTING_RECIPES[recipeId];
  }
  getAllRecipes() {
    return Object.values(CRAFTING_RECIPES);
  }
  getRecipesBySlot(slotType) {
    return Object.values(CRAFTING_RECIPES).filter((r) => r.slotType === slotType);
  }
  getRecipesByRarity(rarity) {
    return Object.values(CRAFTING_RECIPES).filter((r) => r.baseRarity === rarity);
  }
  checkAvailability(recipeId, save, options) {
    return checkCraftingAvailability(recipeId, save, options);
  }
  craft(recipeId, save, options) {
    return craftAccessory(recipeId, save, options);
  }
};
var craftingManager = CraftingManager.getInstance();

// src/engine/save_manager.ts
function getDefaultElementalSkillS(element) {
  const map = {
    fire: "fire_s",
    water: "water_s",
    wind: "wind_s",
    earth: "earth_s",
    lightning: "lightning_s",
    ice: "ice_s",
    plant: "plant_s",
    poison: "poison_s",
    dark: "dark_s",
    light: "light_s",
    psychic: "psychic_s",
    metal: "metal_s"
  };
  return map[element] || "fire_s";
}
var INITIAL_UNLOCKED_SKILLS = [
  "fire_s",
  "water_s",
  "wind_s",
  "earth_s",
  "lightning_s",
  "ice_s",
  "plant_s",
  "poison_s",
  "dark_s",
  "light_s",
  "psychic_s",
  "metal_s",
  "martial_s",
  "medical_s",
  "trick_s",
  "catalyst_s",
  "secret_s",
  "defense_s"
];
var INITIAL_UNLOCKED_ELEMENT_ROWS = [
  "fire",
  "water",
  "wind",
  "earth",
  "lightning",
  "ice",
  "plant",
  "poison",
  "dark",
  "light",
  "psychic",
  "metal",
  "martial",
  "medical",
  "trick",
  "catalyst",
  "secret",
  "defense",
  "neutral"
];
var ONBOARDING_COMPLETION_REWARD = {
  gold: 200,
  food: 100
};
var ONBOARDING_WORKSHOP_REWARD = {
  gold: 150,
  enhanceStones: 5,
  arcaneDust: 15
};
var SAVE_KEY = "animalia_wild_heroes_save_v1";
var MAX_HERO_LEVEL = 50;
var MAX_HERO_STARS = 5;
var EGG_CONFIG = {
  normal: {
    durationMs: 10 * 60 * 1e3,
    // 10 นาที (600,000 ms)
    rates: { B: 0.8, A: 0.18, S: 0.02, SS: 0 },
    costCrystals: 0
  },
  gold: {
    durationMs: 4 * 60 * 60 * 1e3,
    // 4 ชั่วโมง (14,400,000 ms)
    rates: { B: 0, A: 0.55, S: 0.35, SS: 0.1 },
    costCrystals: 100
  },
  mythic: {
    durationMs: 12 * 60 * 60 * 1e3,
    // 12 ชั่วโมง (43,200,000 ms)
    rates: { B: 0, A: 0, S: 0.7, SS: 0.3 },
    costCrystals: 300
  }
};
var SHARDS_PER_DUPLICATE = {
  B: 10,
  A: 20,
  S: 50,
  SS: 100
};
var STAR_UPGRADE_COSTS = {
  2: 20,
  3: 50,
  4: 100,
  5: 200
};
function getLevelUpCost(currentLevel) {
  return {
    food: currentLevel * 60,
    gold: currentLevel * 40
  };
}
var SaveManager = class {
  data;
  activeSaveKey = SAVE_KEY;
  gameplayEventListeners = [];
  saveListeners = [];
  constructor() {
    this.data = this.load();
  }
  onSave(listener) {
    this.saveListeners.push(listener);
    return () => {
      this.saveListeners = this.saveListeners.filter((fn) => fn !== listener);
    };
  }
  emitSave() {
    for (const listener of this.saveListeners) {
      try {
        listener(this.data);
      } catch {
      }
    }
  }
  onGameplayEvent(listener) {
    this.gameplayEventListeners.push(listener);
    return () => {
      this.gameplayEventListeners = this.gameplayEventListeners.filter((fn) => fn !== listener);
    };
  }
  emitGameplayEvent(ev) {
    for (const listener of this.gameplayEventListeners) {
      try {
        listener(ev);
      } catch {
      }
    }
  }
  getAccountSaveKey(accountId) {
    if (!accountId) return SAVE_KEY;
    return `${SAVE_KEY}__${accountId}`;
  }
  /**
   * ชุดข้อมูลเริ่มต้นสำหรับบัญชีผู้เล่นใหม่แกะกล่องหลังจบ Intro Prologue:
   * - Gold 1,000 / Crystals 100 / Food 500 / Warmth 10 / ไข่ธรรมดา 2 ฟอง
   * - เริ่มต้นที่ 0 สัตว์เลี้ยง เพื่อให้ระบบนำทางช่วยสอนพาไปฟักไข่ 2 ฟองแรก อัปเลเวล จัดทัพตัวหลัก/รอง และติดสกิล
   */
  getNewAccountOnboardingStarterData(playerName = "\u0E1C\u0E39\u0E49\u0E2D\u0E31\u0E0D\u0E40\u0E0A\u0E34\u0E0D") {
    const base = this.getStarterData();
    return {
      ...base,
      playerName: (playerName || "\u0E1C\u0E39\u0E49\u0E2D\u0E31\u0E0D\u0E40\u0E0A\u0E34\u0E0D").trim() || "\u0E1C\u0E39\u0E49\u0E2D\u0E31\u0E0D\u0E40\u0E0A\u0E34\u0E0D",
      inventory: {
        ...base.inventory,
        gold: 1e3,
        crystals: 100,
        food: 500,
        warmth: 10,
        normalEggs: 2,
        goldEggs: 0,
        mythicEggs: 0,
        accessories: {},
        // ล้างอุปกรณ์ทดสอบออกให้หมด เริ่มต้นสร้างเองในบทสอนหลอมสร้าง
        enhanceStones: 25,
        arcaneDust: 50,
        blueprints: {
          bp_bracelet_b: 2,
          bp_necklace_b: 2,
          bp_ring_b: 2,
          bp_bracelet_a: 1
        },
        accessoryShards: {
          shard_accessory_b: 30,
          shard_accessory_a: 20
        }
      },
      ownedHeroes: {},
      activeTeam1v1: {
        mainHeroId: "",
        backupHeroId: ""
      },
      activeTeam2v2: {
        slot0: { heroId: "", row: "front", col: 1 },
        slot1: { heroId: "", row: "mid", col: 1 }
      },
      activeTeam3v3: {
        slot0: { heroId: "", row: "front", col: 1 },
        slot1: { heroId: "", row: "mid", col: 1 },
        slot2: { heroId: "", row: "back", col: 1 }
      },
      incubatorSlots: [null, null],
      totalEggsHatched: 0,
      clearedStages: {},
      unlockedStages: ["stage_1_1"],
      seenHeroes: {},
      tutorialFlags: {
        tribeGuideSeen: false,
        introPrologueSeen: false,
        onboardingActive: true,
        onboardingStep: "go_incubator",
        onboardingTeamAssigned: false,
        onboardingRewardClaimed: false,
        onboardingWorkshopRewardClaimed: false,
        emailBindRewardClaimed: false
      },
      lastSavedAt: Date.now()
    };
  }
  /**
   * สลับหรือเริ่มต้นเซฟตามบัญชีผู้เล่น (Account Vault 2A)
   */
  switchAccountSave(accountId, options) {
    this.activeSaveKey = this.getAccountSaveKey(accountId);
    const hasStorage = typeof window !== "undefined" && Boolean(window.localStorage);
    if (options?.isNewAccount) {
      this.data = this.getNewAccountOnboardingStarterData(options.playerName);
      this.save();
      return this.data;
    }
    if (hasStorage) {
      const existingRaw = window.localStorage.getItem(this.activeSaveKey);
      if (!existingRaw && options?.migrateLegacyIfEmpty) {
        const legacyRaw = window.localStorage.getItem(SAVE_KEY);
        if (legacyRaw) {
          try {
            window.localStorage.setItem(this.activeSaveKey, legacyRaw);
          } catch {
          }
        }
      }
      if (!existingRaw && !options?.migrateLegacyIfEmpty) {
        this.data = this.getNewAccountOnboardingStarterData(options?.playerName);
        this.save();
        return this.data;
      }
    }
    this.data = this.load();
    if (options?.playerName) {
      this.data.playerName = options.playerName;
      this.save();
    }
    return this.data;
  }
  /**
   * รีเซ็ตเซฟปัจจุบันเป็นบัญชีผู้เล่นใหม่พร้อมระบบนำทางช่วยสอน (Onboarding Mode)
   */
  initNewOnboardingAccount(playerName = "\u0E1C\u0E39\u0E49\u0E2D\u0E31\u0E0D\u0E40\u0E0A\u0E34\u0E0D") {
    this.data = this.getNewAccountOnboardingStarterData(playerName);
    this.save();
    return this.data;
  }
  /**
   * ดึงชุดข้อมูลเริ่มต้นสำหรับผู้เล่นใหม่ (Starter Kit)
   */
  getStarterData() {
    const starterBraceletInstanceId = "acc_starter_bracelet_rooster";
    const starterNecklaceInstanceId = "acc_starter_necklace_rooster";
    const initialHeroes = {
      rooster: {
        heroId: "rooster",
        level: 1,
        stars: 1,
        exp: 0,
        customSkills: ["fire_s"],
        preferredRow: "front",
        equippedAccessories: {
          bracelet: starterBraceletInstanceId,
          necklace: starterNecklaceInstanceId
        }
      },
      cat: {
        heroId: "cat",
        level: 1,
        stars: 1,
        exp: 0,
        customSkills: ["wind_s"],
        preferredRow: "mid",
        equippedAccessories: {}
      },
      buffalo: {
        heroId: "buffalo",
        level: 1,
        stars: 1,
        exp: 0,
        customSkills: ["earth_s"],
        preferredRow: "front",
        equippedAccessories: {}
      }
    };
    return {
      version: 1,
      playerName: "\u0E1C\u0E39\u0E49\u0E1E\u0E34\u0E17\u0E31\u0E01\u0E29\u0E4C\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E1B\u0E48\u0E32",
      playerLevel: 1,
      playerExp: 0,
      inventory: {
        gold: 1500,
        crystals: 150,
        food: 800,
        warmth: 30,
        normalEggs: 2,
        // แจกไข่ธรรมดาเริ่มต้น 2 ฟอง
        goldEggs: 1,
        // แจกไข่ทองเริ่มต้น 1 ฟองเพื่อลุ้นตัวแรร์
        mythicEggs: 0,
        shards: {},
        omniShards: { B: 0, A: 0, S: 0, SS: 0 },
        elementStones: {
          fire: 3,
          wind: 3,
          earth: 3,
          water: 1,
          plant: 1,
          neutral: 3
        },
        skillBooks: {},
        accessories: {
          [starterBraceletInstanceId]: {
            instanceId: starterBraceletInstanceId,
            defId: "acc_bracelet_leather",
            name: "\u0E1B\u0E25\u0E2D\u0E01\u0E41\u0E02\u0E19\u0E2B\u0E19\u0E31\u0E07\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E14\u0E34\u0E1A",
            slotType: "bracelet",
            rarity: "B",
            enhanceLevel: 1,
            baseStats: { atk: 12, def: 5 },
            enchants: [],
            icon: "\u{1F9BE}",
            description: "\u0E1B\u0E25\u0E2D\u0E01\u0E41\u0E02\u0E19\u0E2B\u0E19\u0E31\u0E07\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E1E\u0E37\u0E49\u0E19\u0E10\u0E32\u0E19 \u0E21\u0E2D\u0E1A\u0E04\u0E27\u0E32\u0E21\u0E01\u0E23\u0E30\u0E0A\u0E31\u0E1A\u0E41\u0E25\u0E30\u0E1E\u0E25\u0E30\u0E01\u0E33\u0E25\u0E31\u0E07\u0E40\u0E1A\u0E37\u0E49\u0E2D\u0E07\u0E15\u0E49\u0E19",
            createdAt: Date.now()
          },
          [starterNecklaceInstanceId]: {
            instanceId: starterNecklaceInstanceId,
            defId: "acc_necklace_wood",
            name: "\u0E2A\u0E23\u0E49\u0E2D\u0E22\u0E23\u0E49\u0E2D\u0E22\u0E25\u0E39\u0E01\u0E1B\u0E31\u0E14\u0E44\u0E21\u0E49\u0E1E\u0E07\u0E44\u0E1E\u0E23",
            slotType: "necklace",
            rarity: "B",
            enhanceLevel: 0,
            baseStats: { maxHp: 100, maxSp: 10 },
            enchants: [],
            icon: "\u{1F4FF}",
            description: "\u0E2A\u0E23\u0E49\u0E2D\u0E22\u0E23\u0E49\u0E2D\u0E22\u0E25\u0E39\u0E01\u0E1B\u0E31\u0E14\u0E44\u0E21\u0E49\u0E0A\u0E48\u0E27\u0E22\u0E43\u0E2B\u0E49\u0E08\u0E34\u0E15\u0E43\u0E08\u0E2A\u0E07\u0E1A\u0E19\u0E34\u0E48\u0E07\u0E41\u0E25\u0E30\u0E2B\u0E25\u0E48\u0E2D\u0E40\u0E25\u0E35\u0E49\u0E22\u0E07\u0E1E\u0E25\u0E31\u0E07\u0E0A\u0E35\u0E27\u0E34\u0E15",
            createdAt: Date.now()
          }
        },
        enhanceStones: 25,
        arcaneDust: 50,
        maxAccessorySlots: 60,
        blueprints: {
          bp_bracelet_b: 2,
          bp_necklace_b: 2,
          bp_ring_b: 2,
          bp_bracelet_a: 1
        },
        accessoryShards: {
          shard_accessory_b: 30,
          shard_accessory_a: 20
        }
      },
      ownedHeroes: initialHeroes,
      activeTeam1v1: {
        mainHeroId: "rooster",
        backupHeroId: "cat"
      },
      activeTeam2v2: {
        slot0: { heroId: "buffalo", row: "front", col: 1 },
        slot1: { heroId: "cat", row: "mid", col: 1 }
      },
      activeTeam3v3: {
        slot0: { heroId: "buffalo", row: "front", col: 1 },
        slot1: { heroId: "cat", row: "mid", col: 1 },
        slot2: { heroId: "rooster", row: "back", col: 1 }
      },
      incubatorSlots: [null, null],
      // 2 สล็อตสำหรับตู้ฟักไข่
      pityCounterSS: 0,
      totalEggsHatched: 0,
      clearedStages: {},
      currentChapter: 1,
      unlockedStages: ["stage_1_1"],
      // ปลดล็อกด่านแรกของบทที่ 1
      dungeonProgress: {
        lastResetDate: "",
        dailyClearsUsed: {},
        clearedFloors: {},
        unlockedLoreIds: [],
        bonusRiftAvailable: null
      },
      unlockedElementRows: [...INITIAL_UNLOCKED_ELEMENT_ROWS],
      // ปลดล็อกแถวเริ่มต้นครบ 16 แถว (11 ธาตุ + 5 สายไร้ธาตุ)
      unlockedSkills: [...INITIAL_UNLOCKED_SKILLS],
      // ปลดล็อกสกิลแรก (Tier S) ของทุกสายวิชาตั้งแต่เริ่มเกม
      skillLevels: {
        fire_s: 1,
        water_s: 1,
        wind_s: 1,
        earth_s: 1,
        lightning_s: 1,
        ice_s: 1,
        plant_s: 1,
        poison_s: 1,
        dark_s: 1,
        light_s: 1,
        psychic_s: 1,
        metal_s: 1,
        martial_s: 1,
        medical_s: 1,
        trick_s: 1,
        catalyst_s: 1,
        secret_s: 1
      },
      skillPresets: {
        preset_balanced: {
          id: "preset_balanced",
          name: "\u0E2A\u0E21\u0E14\u0E38\u0E25\u0E23\u0E38\u0E01\u0E23\u0E31\u0E1A",
          description: "\u0E1C\u0E2A\u0E21\u0E1C\u0E2A\u0E32\u0E19\u0E42\u0E08\u0E21\u0E15\u0E35\u0E01\u0E32\u0E22\u0E20\u0E32\u0E1E \u0E18\u0E32\u0E15\u0E38\u0E44\u0E1F \u0E25\u0E21 \u0E41\u0E25\u0E30\u0E14\u0E34\u0E19",
          skills: ["fire_s", "wind_s", "earth_s", "martial_s"],
          createdAt: Date.now()
        },
        preset_fire_burst: {
          id: "preset_fire_burst",
          name: "\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E40\u0E1C\u0E32\u0E1C\u0E25\u0E32\u0E0D",
          description: "\u0E40\u0E19\u0E49\u0E19\u0E04\u0E27\u0E32\u0E21\u0E40\u0E2A\u0E35\u0E22\u0E2B\u0E32\u0E22\u0E23\u0E38\u0E19\u0E41\u0E23\u0E07\u0E41\u0E25\u0E30\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E40\u0E1C\u0E32\u0E44\u0E2B\u0E21\u0E49",
          skills: ["fire_s", "lightning_s", "martial_s", "catalyst_s"],
          createdAt: Date.now()
        },
        preset_earth_tank: {
          id: "preset_earth_tank",
          name: "\u0E1B\u0E23\u0E32\u0E01\u0E32\u0E23\u0E1E\u0E2A\u0E38\u0E18\u0E32",
          description: "\u0E40\u0E19\u0E49\u0E19\u0E01\u0E32\u0E23\u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E19 \u0E1A\u0E25\u0E47\u0E2D\u0E01 \u0E40\u0E01\u0E23\u0E32\u0E30 \u0E41\u0E25\u0E30\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39",
          skills: ["earth_s", "water_s", "medical_s", "trick_s"],
          createdAt: Date.now()
        }
      },
      seenHeroes: {
        rooster: Date.now(),
        cat: Date.now(),
        buffalo: Date.now()
      },
      claimedHeroResearch: {},
      claimedBondRewards: [],
      battleSpeed: 1,
      autoCastSignature: true,
      tutorialFlags: {
        tribeGuideSeen: false
      },
      lastSavedAt: Date.now()
    };
  }
  /**
   * โหลดข้อมูลจาก LocalStorage
   */
  load() {
    try {
      if (typeof window === "undefined" || !window.localStorage) {
        return this.getStarterData();
      }
      const raw = window.localStorage.getItem(this.activeSaveKey);
      if (!raw) {
        const fresh = this.getStarterData();
        this.save(fresh);
        return fresh;
      }
      const parsed = JSON.parse(raw);
      if (!parsed.version || !parsed.inventory || !parsed.ownedHeroes) {
        console.warn("[SaveManager] \u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E40\u0E0B\u0E1F\u0E40\u0E14\u0E34\u0E21\u0E40\u0E2A\u0E35\u0E22\u0E2B\u0E32\u0E22 \u0E01\u0E33\u0E25\u0E31\u0E07\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E40\u0E0B\u0E1F\u0E40\u0E23\u0E34\u0E48\u0E21\u0E15\u0E49\u0E19\u0E43\u0E2B\u0E21\u0E48...");
        const fresh = this.getStarterData();
        this.save(fresh);
        return fresh;
      }
      if (!parsed.skillLevels) {
        parsed.skillLevels = {};
        for (const s of parsed.unlockedSkills || []) {
          parsed.skillLevels[s] = 1;
        }
      }
      if (!parsed.skillPresets) {
        parsed.skillPresets = this.getStarterData().skillPresets;
      }
      if (!parsed.unlockedElementRows) parsed.unlockedElementRows = [];
      for (const row of INITIAL_UNLOCKED_ELEMENT_ROWS) {
        if (!parsed.unlockedElementRows.includes(row)) {
          parsed.unlockedElementRows.push(row);
        }
      }
      if (!parsed.unlockedSkills) parsed.unlockedSkills = [];
      for (const skId of INITIAL_UNLOCKED_SKILLS) {
        if (!parsed.unlockedSkills.includes(skId)) {
          parsed.unlockedSkills.push(skId);
        }
        if (!parsed.skillLevels[skId]) {
          parsed.skillLevels[skId] = 1;
        }
      }
      if (parsed.ownedHeroes && parsed.ownedHeroes["cait_sith"]) {
        const oldHero = parsed.ownedHeroes["cait_sith"];
        if (!parsed.ownedHeroes["beelzebub"]) {
          parsed.ownedHeroes["beelzebub"] = { ...oldHero, heroId: "beelzebub" };
        }
        delete parsed.ownedHeroes["cait_sith"];
      }
      if (parsed.inventory?.shards && parsed.inventory.shards["cait_sith"]) {
        parsed.inventory.shards["beelzebub"] = (parsed.inventory.shards["beelzebub"] || 0) + parsed.inventory.shards["cait_sith"];
        delete parsed.inventory.shards["cait_sith"];
      }
      if (parsed.seenHeroes && parsed.seenHeroes["cait_sith"]) {
        parsed.seenHeroes["beelzebub"] = parsed.seenHeroes["beelzebub"] || parsed.seenHeroes["cait_sith"];
        delete parsed.seenHeroes["cait_sith"];
      }
      if (parsed.claimedHeroResearch && parsed.claimedHeroResearch["cait_sith"]) {
        parsed.claimedHeroResearch["beelzebub"] = parsed.claimedHeroResearch["beelzebub"] || parsed.claimedHeroResearch["cait_sith"];
        delete parsed.claimedHeroResearch["cait_sith"];
      }
      if (parsed.activeTeam1v1) {
        if (parsed.activeTeam1v1.mainHeroId === "cait_sith") parsed.activeTeam1v1.mainHeroId = "beelzebub";
        if (parsed.activeTeam1v1.backupHeroId === "cait_sith") parsed.activeTeam1v1.backupHeroId = "beelzebub";
      }
      if (parsed.activeTeam2v2) {
        if (parsed.activeTeam2v2.slot0?.heroId === "cait_sith") parsed.activeTeam2v2.slot0.heroId = "beelzebub";
        if (parsed.activeTeam2v2.slot1?.heroId === "cait_sith") parsed.activeTeam2v2.slot1.heroId = "beelzebub";
      }
      if (parsed.ownedHeroes) {
        for (const hId in parsed.ownedHeroes) {
          const hero = parsed.ownedHeroes[hId];
          const heroMeta = heroes_default.heroes.find((h) => h.id === hId);
          const defaultS = getDefaultElementalSkillS(heroMeta?.element || "fire");
          if (!hero.customSkills || hero.customSkills.length === 0) {
            hero.customSkills = [defaultS];
          } else {
            const defSkills = heroMeta?.defaultSkills;
            const isOldDefault4 = Boolean(defSkills && hero.customSkills.length === 4 && hero.customSkills.every((s, i) => s === defSkills[i]));
            if (isOldDefault4) {
              hero.customSkills = [defaultS];
            } else {
              const filtered = hero.customSkills.filter((sk) => Boolean(sk) && parsed.unlockedSkills.includes(sk));
              hero.customSkills = filtered.length > 0 ? filtered : [defaultS];
            }
          }
        }
      }
      if (!parsed.seenHeroes) {
        parsed.seenHeroes = {};
        for (const hId in parsed.ownedHeroes || {}) {
          parsed.seenHeroes[hId] = Date.now();
        }
      }
      if (!parsed.claimedHeroResearch) {
        parsed.claimedHeroResearch = {};
      }
      if (!parsed.claimedBondRewards) {
        parsed.claimedBondRewards = [];
      }
      if (!parsed.tutorialFlags) {
        parsed.tutorialFlags = { tribeGuideSeen: false };
      }
      if (!parsed.inventory.accessories) {
        parsed.inventory.accessories = {};
      }
      if (parsed.inventory.enhanceStones === void 0) {
        parsed.inventory.enhanceStones = 25;
      }
      if (parsed.inventory.arcaneDust === void 0) {
        parsed.inventory.arcaneDust = 50;
      }
      if (!parsed.inventory.maxAccessorySlots) {
        parsed.inventory.maxAccessorySlots = 60;
      }
      if (!parsed.inventory.blueprints) {
        parsed.inventory.blueprints = {
          bp_bracelet_b: 2,
          bp_necklace_b: 2,
          bp_ring_b: 2,
          bp_bracelet_a: 1
        };
      }
      if (!parsed.inventory.accessoryShards) {
        parsed.inventory.accessoryShards = {
          shard_accessory_b: 30,
          shard_accessory_a: 20
        };
      }
      if (!parsed.inventory.omniShards) {
        parsed.inventory.omniShards = { B: 0, A: 0, S: 0, SS: 0 };
      } else {
        parsed.inventory.omniShards.B = parsed.inventory.omniShards.B || 0;
        parsed.inventory.omniShards.A = parsed.inventory.omniShards.A || 0;
        parsed.inventory.omniShards.S = parsed.inventory.omniShards.S || 0;
        parsed.inventory.omniShards.SS = parsed.inventory.omniShards.SS || 0;
      }
      if (!parsed.dungeonProgress) {
        parsed.dungeonProgress = {
          lastResetDate: "",
          dailyClearsUsed: {},
          clearedFloors: {},
          unlockedLoreIds: [],
          bonusRiftAvailable: null
        };
      } else {
        if (!parsed.dungeonProgress.dailyClearsUsed) parsed.dungeonProgress.dailyClearsUsed = {};
        if (!parsed.dungeonProgress.clearedFloors) parsed.dungeonProgress.clearedFloors = {};
        if (!Array.isArray(parsed.dungeonProgress.unlockedLoreIds)) parsed.dungeonProgress.unlockedLoreIds = [];
      }
      if (parsed.ownedHeroes) {
        for (const hId in parsed.ownedHeroes) {
          if (!parsed.ownedHeroes[hId].equippedAccessories) {
            parsed.ownedHeroes[hId].equippedAccessories = {};
          }
        }
      }
      const ownedIds = Object.keys(parsed.ownedHeroes);
      const isOnboardingUnassigned = Boolean(parsed.tutorialFlags?.onboardingActive) && !parsed.tutorialFlags?.onboardingTeamAssigned;
      if (ownedIds.length === 0) {
        parsed.activeTeam1v1 = { mainHeroId: "", backupHeroId: "" };
        parsed.activeTeam2v2 = {
          slot0: { heroId: "", row: "front", col: 1 },
          slot1: { heroId: "", row: "mid", col: 1 }
        };
        parsed.activeTeam3v3 = {
          slot0: { heroId: "", row: "front", col: 1 },
          slot1: { heroId: "", row: "mid", col: 1 },
          slot2: { heroId: "", row: "back", col: 1 }
        };
      } else if (!isOnboardingUnassigned) {
        if (!parsed.activeTeam1v1 || !parsed.ownedHeroes[parsed.activeTeam1v1.mainHeroId] || ownedIds.length >= 2 && !parsed.ownedHeroes[parsed.activeTeam1v1.backupHeroId]) {
          parsed.activeTeam1v1 = {
            mainHeroId: ownedIds[0] || "",
            backupHeroId: ownedIds[1] || ""
          };
        }
      } else {
        if (!parsed.activeTeam1v1) {
          parsed.activeTeam1v1 = { mainHeroId: "", backupHeroId: "" };
        } else {
          if (parsed.activeTeam1v1.mainHeroId && !parsed.ownedHeroes[parsed.activeTeam1v1.mainHeroId]) {
            parsed.activeTeam1v1.mainHeroId = "";
          }
          if (parsed.activeTeam1v1.backupHeroId && !parsed.ownedHeroes[parsed.activeTeam1v1.backupHeroId]) {
            parsed.activeTeam1v1.backupHeroId = "";
          }
        }
      }
      if (ownedIds.length >= 2 && (!parsed.activeTeam2v2 || !parsed.activeTeam2v2.slot0 || !parsed.activeTeam2v2.slot1 || !parsed.ownedHeroes[parsed.activeTeam2v2.slot0.heroId] || !parsed.ownedHeroes[parsed.activeTeam2v2.slot1.heroId] || parsed.activeTeam2v2.slot0.heroId === parsed.activeTeam2v2.slot1.heroId)) {
        const h0 = parsed.ownedHeroes[parsed.activeTeam1v1?.mainHeroId] ? parsed.activeTeam1v1.mainHeroId : ownedIds[0];
        const h1 = ownedIds.find((id) => id !== h0) || ownedIds[1] || h0;
        parsed.activeTeam2v2 = {
          slot0: { heroId: h0, row: "front", col: 1 },
          slot1: { heroId: h1, row: "mid", col: 1 }
        };
      }
      const t3 = parsed.activeTeam3v3;
      const t3HeroIds = t3 ? [t3.slot0?.heroId, t3.slot1?.heroId, t3.slot2?.heroId] : [];
      const t3DistinctCount = new Set(t3HeroIds.filter(Boolean)).size;
      const t3Invalid = !t3 || !t3.slot0 || !t3.slot1 || !t3.slot2 || ownedIds.length >= 3 && (!parsed.ownedHeroes[t3.slot0.heroId] || !parsed.ownedHeroes[t3.slot1.heroId] || !parsed.ownedHeroes[t3.slot2.heroId] || t3DistinctCount < 3);
      if (t3Invalid) {
        const h0 = parsed.ownedHeroes[parsed.activeTeam2v2?.slot0?.heroId] ? parsed.activeTeam2v2.slot0.heroId : ownedIds[0] || "";
        const h1 = parsed.ownedHeroes[parsed.activeTeam2v2?.slot1?.heroId] && parsed.activeTeam2v2.slot1.heroId !== h0 ? parsed.activeTeam2v2.slot1.heroId : ownedIds.find((id) => id !== h0) || "";
        const h2 = ownedIds.find((id) => id !== h0 && id !== h1) || "";
        parsed.activeTeam3v3 = {
          slot0: { heroId: h0, row: "front", col: 1 },
          slot1: { heroId: h1, row: "mid", col: 1 },
          slot2: { heroId: h2, row: "back", col: 1 }
        };
      }
      if (!Array.isArray(parsed.unlockedStages)) {
        parsed.unlockedStages = ["stage_1_1"];
      }
      if (!parsed.clearedStages) {
        parsed.clearedStages = {};
      }
      if (parsed.clearedStages["stage_1_10"] && !parsed.unlockedStages.includes("stage_2_1")) {
        parsed.unlockedStages.push("stage_2_1");
      }
      if (parsed.clearedStages["stage_2_10"] && !parsed.unlockedStages.includes("stage_3_1")) {
        parsed.unlockedStages.push("stage_3_1");
      }
      if (parsed.clearedStages["stage_3_10"] && !parsed.unlockedStages.includes("stage_4_1")) {
        parsed.unlockedStages.push("stage_4_1");
      }
      if (parsed.clearedStages["stage_4_10"] && !parsed.unlockedStages.includes("stage_5_1")) {
        parsed.unlockedStages.push("stage_5_1");
      }
      if (parsed.clearedStages["stage_5_10"] && !parsed.unlockedStages.includes("stage_6_1")) {
        parsed.unlockedStages.push("stage_6_1");
      }
      if (parsed.clearedStages["stage_6_10"] && !parsed.unlockedStages.includes("stage_7_1")) {
        parsed.unlockedStages.push("stage_7_1");
      }
      if (parsed.clearedStages["stage_7_10"] && !parsed.unlockedStages.includes("stage_8_1")) {
        parsed.unlockedStages.push("stage_8_1");
      }
      return parsed;
    } catch (err) {
      console.error("[SaveManager] \u0E42\u0E2B\u0E25\u0E14\u0E40\u0E0B\u0E1F\u0E25\u0E49\u0E21\u0E40\u0E2B\u0E25\u0E27:", err);
      return this.getStarterData();
    }
  }
  /**
   * บันทึกข้อมูลลงใน LocalStorage
   */
  save(customData) {
    try {
      if (customData) this.data = customData;
      this.data.lastSavedAt = Date.now();
      if (typeof window !== "undefined" && window.localStorage) {
        const serialized = JSON.stringify(this.data);
        window.localStorage.setItem(this.activeSaveKey, serialized);
        if (this.activeSaveKey !== SAVE_KEY) {
          window.localStorage.setItem(SAVE_KEY, serialized);
        }
      }
      this.emitSave();
    } catch (err) {
      console.error("[SaveManager] \u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E40\u0E0B\u0E1F\u0E25\u0E49\u0E21\u0E40\u0E2B\u0E25\u0E27:", err);
    }
  }
  /**
   * ล้างข้อมูลเซฟและรีเซ็ตกลับเป็นค่าเริ่มต้น
   */
  reset() {
    this.data = this.getStarterData();
    this.save();
    return this.data;
  }
  getData() {
    return this.data;
  }
  // ==========================================
  // การจัดการทรัพยากร (Inventory Management)
  // ==========================================
  addGold(amt) {
    this.data.inventory.gold = Math.max(0, this.data.inventory.gold + amt);
    this.save();
  }
  addCrystals(amt) {
    this.data.inventory.crystals = Math.max(0, this.data.inventory.crystals + amt);
    this.save();
  }
  addFood(amt) {
    this.data.inventory.food = Math.max(0, this.data.inventory.food + amt);
    this.save();
  }
  addWarmth(amt) {
    this.data.inventory.warmth = Math.max(0, this.data.inventory.warmth + amt);
    this.save();
  }
  addEggs(type, count = 1) {
    if (type === "normal") this.data.inventory.normalEggs += count;
    else if (type === "gold") this.data.inventory.goldEggs += count;
    else if (type === "mythic") this.data.inventory.mythicEggs += count;
    this.save();
  }
  addShards(heroId, count) {
    if (count <= 0) return;
    this.data.inventory.shards[heroId] = (this.data.inventory.shards[heroId] || 0) + count;
    this.save();
  }
  getOmniShards(rarity) {
    return this.data.inventory.omniShards?.[rarity] || 0;
  }
  addOmniShards(rarity, count) {
    if (count <= 0) return;
    if (!this.data.inventory.omniShards) {
      this.data.inventory.omniShards = { B: 0, A: 0, S: 0, SS: 0 };
    }
    this.data.inventory.omniShards[rarity] = (this.data.inventory.omniShards[rarity] || 0) + count;
    this.save();
  }
  /** บันทึกว่าผ่านคู่มือนำทางดันเจี้ยนแล้ว และแจกของขวัญต้อนรับครั้งแรก (200 Gold + เศษเลือกได้ Rank B x5) */
  completeDungeonGuide() {
    if (!this.data.tutorialFlags) this.data.tutorialFlags = {};
    this.data.tutorialFlags.dungeonGuideSeen = true;
    let grantedWelcomeReward = false;
    if (!this.data.tutorialFlags.dungeonGuideRewardClaimed) {
      this.data.tutorialFlags.dungeonGuideRewardClaimed = true;
      this.data.inventory.gold += 200;
      if (!this.data.inventory.omniShards) {
        this.data.inventory.omniShards = { B: 0, A: 0, S: 0, SS: 0 };
      }
      this.data.inventory.omniShards.B = (this.data.inventory.omniShards.B || 0) + 5;
      grantedWelcomeReward = true;
    }
    this.save();
    return { grantedWelcomeReward };
  }
  /**
   * แปลงเศษวิญญาณบริสุทธิ์แบบเลือกตัวได้ (Omni-Shards) เป็นเศษวิญญาณของสัตว์เลี้ยงที่เจาะจง
   * (อัตรา 1:1 ตามระดับความหายาก B / A / S / SS ของสัตว์เลี้ยงเป้าหมาย)
   */
  convertOmniShardsToHero(heroId, amount) {
    if (!Number.isFinite(amount) || amount <= 0) {
      return { success: false, message: "\u0E08\u0E33\u0E19\u0E27\u0E19\u0E40\u0E28\u0E29\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13\u0E17\u0E35\u0E48\u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23\u0E41\u0E1B\u0E25\u0E07\u0E15\u0E49\u0E2D\u0E07\u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32 0" };
    }
    const heroDef = heroes_default.heroes.find(
      (h) => h.id === heroId
    );
    if (!heroDef) {
      return { success: false, message: `\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E40\u0E25\u0E35\u0E49\u0E22\u0E07\u0E23\u0E2B\u0E31\u0E2A ${heroId}` };
    }
    const rarity = heroDef.rarity;
    const currentOmni = this.getOmniShards(rarity);
    if (currentOmni < amount) {
      return {
        success: false,
        message: `\u0E40\u0E28\u0E29\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13\u0E1A\u0E23\u0E34\u0E2A\u0E38\u0E17\u0E18\u0E34\u0E4C\u0E23\u0E30\u0E14\u0E31\u0E1A ${rarity} \u0E44\u0E21\u0E48\u0E40\u0E1E\u0E35\u0E22\u0E07\u0E1E\u0E2D (\u0E21\u0E35 ${currentOmni} / \u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23 ${amount})`
      };
    }
    if (!this.data.inventory.omniShards) {
      this.data.inventory.omniShards = { B: 0, A: 0, S: 0, SS: 0 };
    }
    this.data.inventory.omniShards[rarity] = currentOmni - amount;
    this.data.inventory.shards[heroId] = (this.data.inventory.shards[heroId] || 0) + amount;
    this.save();
    return {
      success: true,
      message: `\u0E41\u0E1B\u0E25\u0E07\u0E40\u0E28\u0E29\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13\u0E1A\u0E23\u0E34\u0E2A\u0E38\u0E17\u0E18\u0E34\u0E4C\u0E23\u0E30\u0E14\u0E31\u0E1A ${rarity} x${amount} \u0E40\u0E1B\u0E47\u0E19\u0E40\u0E28\u0E29\u0E02\u0E2D\u0E07 ${heroDef.name} \u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08!`,
      rarity,
      newHeroShards: this.data.inventory.shards[heroId],
      remainingOmni: this.data.inventory.omniShards[rarity]
    };
  }
  addElementStone(element, count = 1) {
    if (count <= 0) return;
    this.data.inventory.elementStones[element] = (this.data.inventory.elementStones[element] || 0) + count;
    this.save();
  }
  addSkillBook(skillId, count = 1) {
    if (count <= 0) return;
    this.data.inventory.skillBooks[skillId] = (this.data.inventory.skillBooks[skillId] || 0) + count;
    this.save();
  }
  consumeResources(costs) {
    const inv = this.data.inventory;
    if ((costs.gold ?? 0) > inv.gold) return false;
    if ((costs.crystals ?? 0) > inv.crystals) return false;
    if ((costs.food ?? 0) > inv.food) return false;
    if ((costs.warmth ?? 0) > inv.warmth) return false;
    if ((costs.normalEggs ?? 0) > inv.normalEggs) return false;
    if ((costs.goldEggs ?? 0) > inv.goldEggs) return false;
    if ((costs.mythicEggs ?? 0) > inv.mythicEggs) return false;
    if ((costs.enhanceStones ?? 0) > (inv.enhanceStones || 0)) return false;
    if ((costs.arcaneDust ?? 0) > (inv.arcaneDust || 0)) return false;
    if (costs.gold) inv.gold -= costs.gold;
    if (costs.crystals) inv.crystals -= costs.crystals;
    if (costs.food) inv.food -= costs.food;
    if (costs.warmth) inv.warmth -= costs.warmth;
    if (costs.normalEggs) inv.normalEggs -= costs.normalEggs;
    if (costs.goldEggs) inv.goldEggs -= costs.goldEggs;
    if (costs.mythicEggs) inv.mythicEggs -= costs.mythicEggs;
    if (costs.enhanceStones) inv.enhanceStones = (inv.enhanceStones || 0) - costs.enhanceStones;
    if (costs.arcaneDust) inv.arcaneDust = (inv.arcaneDust || 0) - costs.arcaneDust;
    this.save();
    return true;
  }
  addEnhanceStones(amount) {
    if (amount <= 0) return;
    this.data.inventory.enhanceStones = Math.max(0, (this.data.inventory.enhanceStones || 0) + amount);
    this.save();
  }
  addArcaneDust(amount) {
    if (amount <= 0) return;
    this.data.inventory.arcaneDust = Math.max(0, (this.data.inventory.arcaneDust || 0) + amount);
    this.save();
  }
  addDungeonTickets(amount = 1) {
    if (amount <= 0) return;
    this.data.inventory.dungeonTickets = Math.max(0, (this.data.inventory.dungeonTickets || 0) + amount);
    this.save();
  }
  addAccessory(item) {
    if (!this.data.inventory.accessories) {
      this.data.inventory.accessories = {};
    }
    this.data.inventory.accessories[item.instanceId] = item;
    this.save();
  }
  removeAccessory(instanceId) {
    if (!this.data.inventory.accessories) return;
    delete this.data.inventory.accessories[instanceId];
    for (const hId in this.data.ownedHeroes) {
      const eq = this.data.ownedHeroes[hId].equippedAccessories;
      if (eq) {
        if (eq.bracelet === instanceId) delete eq.bracelet;
        if (eq.necklace === instanceId) delete eq.necklace;
        if (eq.ring_left === instanceId) delete eq.ring_left;
        if (eq.ring_right === instanceId) delete eq.ring_right;
      }
    }
    this.save();
  }
  setHeroEquippedAccessory(heroId, slot, instanceId) {
    const hero = this.data.ownedHeroes[heroId];
    if (!hero) return;
    if (!hero.equippedAccessories) {
      hero.equippedAccessories = {};
    }
    if (instanceId) {
      for (const otherHeroId in this.data.ownedHeroes) {
        const otherEq = this.data.ownedHeroes[otherHeroId]?.equippedAccessories;
        if (otherEq) {
          if (otherEq.bracelet === instanceId) delete otherEq.bracelet;
          if (otherEq.necklace === instanceId) delete otherEq.necklace;
          if (otherEq.ring_left === instanceId) delete otherEq.ring_left;
          if (otherEq.ring_right === instanceId) delete otherEq.ring_right;
        }
      }
      hero.equippedAccessories[slot] = instanceId;
    } else {
      delete hero.equippedAccessories[slot];
    }
    this.save();
  }
  unequipAccessory(heroId, slot) {
    this.setHeroEquippedAccessory(heroId, slot, void 0);
  }
  unequipAllAccessories(heroId) {
    const hero = this.data.ownedHeroes[heroId];
    if (!hero || !hero.equippedAccessories) return 0;
    let count = 0;
    const slots = ["bracelet", "necklace", "ring_left", "ring_right"];
    for (const slot of slots) {
      if (hero.equippedAccessories[slot]) {
        delete hero.equippedAccessories[slot];
        count++;
      }
    }
    if (count > 0) this.save();
    return count;
  }
  swapHeroRings(heroId) {
    const hero = this.data.ownedHeroes[heroId];
    if (!hero) return false;
    if (!hero.equippedAccessories) hero.equippedAccessories = {};
    const left = hero.equippedAccessories.ring_left;
    const right = hero.equippedAccessories.ring_right;
    if (!left && !right) return false;
    hero.equippedAccessories.ring_left = right;
    hero.equippedAccessories.ring_right = left;
    this.save();
    return true;
  }
  swapHeroLoadouts(heroAId, heroBId) {
    const res = equipmentManager.swapHeroLoadouts(heroAId, heroBId, this.data);
    if (res.success) this.save();
    return res;
  }
  transferAllAccessories(fromHeroId, toHeroId) {
    const res = equipmentManager.transferAllAccessories(fromHeroId, toHeroId, this.data);
    if (res.success) this.save();
    return res;
  }
  // ==========================================
  // เวิร์กช็อปเครื่องประดับ (Accessory Workshop: Enhance, Enchant & Salvage)
  // ==========================================
  enhanceAccessory(instanceId, options) {
    const res = equipmentManager.enhance(instanceId, this.data, options);
    this.save();
    if (res.success || Boolean(res.cost)) {
      this.emitGameplayEvent({ type: "workshop_upgrade", kind: "enhance" });
    }
    return res;
  }
  enchantAccessory(instanceId, options) {
    const res = equipmentManager.enchant(instanceId, this.data, options);
    if (res.success) {
      this.save();
      this.emitGameplayEvent({ type: "workshop_upgrade", kind: "enchant" });
    }
    return res;
  }
  salvageAccessory(instanceId) {
    const res = equipmentManager.salvage(instanceId, this.data);
    if (res.success) this.save();
    return res;
  }
  batchSalvageAccessories(instanceIds) {
    const res = equipmentManager.batchSalvage(instanceIds, this.data);
    if (res.success) this.save();
    return res;
  }
  // ==========================================
  // Phase 2: ระบบคราฟท์เครื่องประดับ (Accessory Crafting Engine)
  // ==========================================
  craftAccessory(recipeId, options) {
    const res = craftingManager.craft(recipeId, this.data, options);
    if (res.success) this.save();
    return res;
  }
  addBlueprint(bpId, count = 1) {
    if (!this.data.inventory.blueprints) {
      this.data.inventory.blueprints = {};
    }
    this.data.inventory.blueprints[bpId] = (this.data.inventory.blueprints[bpId] || 0) + count;
    this.save();
  }
  addAccessoryShard(shardId, count = 1) {
    if (!this.data.inventory.accessoryShards) {
      this.data.inventory.accessoryShards = {};
    }
    this.data.inventory.accessoryShards[shardId] = (this.data.inventory.accessoryShards[shardId] || 0) + count;
    this.save();
  }
  // ==========================================
  // การพัฒนาสัตว์เลี้ยง (Progression: Level & Stars)
  // ==========================================
  /**
   * เพิ่มสัตว์เลี้ยงเข้าคลัง หากมีอยู่แล้วจะแปลงเป็นเศษวิญญาณ
   */
  acquireHero(heroId) {
    const heroMeta = heroes_default.heroes.find((h) => h.id === heroId);
    if (!heroMeta) throw new Error(`\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E2E\u0E35\u0E42\u0E23\u0E48 ${heroId}`);
    if (this.data.ownedHeroes[heroId]) {
      const rarity = heroMeta.rarity;
      const shards = SHARDS_PER_DUPLICATE[rarity] || 10;
      this.addShards(heroId, shards);
      return { isNew: false, hero: this.data.ownedHeroes[heroId], shardsGained: shards };
    }
    const defaultSkill = getDefaultElementalSkillS(heroMeta.element || "fire");
    const newHero = {
      heroId,
      level: 1,
      stars: 1,
      exp: 0,
      customSkills: [defaultSkill],
      // สัตว์เลี้ยงที่ได้ใหม่จากไข่จะมีสกิลเริ่มต้นประจำธาตุ 1 สกิลระดับ S
      preferredRow: heroMeta.preferredRow || "mid"
    };
    this.data.ownedHeroes[heroId] = newHero;
    if (!this.data.seenHeroes) this.data.seenHeroes = {};
    this.data.seenHeroes[heroId] = Date.now();
    this.save();
    return { isNew: true, hero: newHero };
  }
  /**
   * อัปเลเวลสัตว์เลี้ยง
   */
  levelUpHero(heroId) {
    const hero = this.data.ownedHeroes[heroId];
    if (!hero) return { success: false, error: "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E2E\u0E35\u0E42\u0E23\u0E48\u0E15\u0E31\u0E27\u0E19\u0E35\u0E49\u0E43\u0E19\u0E04\u0E25\u0E31\u0E07" };
    if (hero.level >= MAX_HERO_LEVEL) return { success: false, error: "\u0E2E\u0E35\u0E42\u0E23\u0E48\u0E16\u0E36\u0E07\u0E40\u0E25\u0E40\u0E27\u0E25\u0E2A\u0E39\u0E07\u0E2A\u0E38\u0E14\u0E41\u0E25\u0E49\u0E27" };
    const cost = getLevelUpCost(hero.level);
    if (!this.consumeResources({ food: cost.food, gold: cost.gold })) {
      return { success: false, error: `\u0E17\u0E23\u0E31\u0E1E\u0E22\u0E32\u0E01\u0E23\u0E44\u0E21\u0E48\u0E1E\u0E2D (\u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23\u0E40\u0E2A\u0E1A\u0E35\u0E22\u0E07 ${cost.food} \u0E41\u0E25\u0E30\u0E40\u0E2B\u0E23\u0E35\u0E22\u0E0D ${cost.gold})` };
    }
    hero.level += 1;
    this.save();
    this.emitGameplayEvent({ type: "hero_level_up", count: 1 });
    return { success: true, newLevel: hero.level };
  }
  /**
   * อัปดาวสัตว์เลี้ยง (Star Awakening ★1 -> ★5)
   */
  starUpHero(heroId) {
    const hero = this.data.ownedHeroes[heroId];
    if (!hero) return { success: false, error: "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E2E\u0E35\u0E42\u0E23\u0E48\u0E15\u0E31\u0E27\u0E19\u0E35\u0E49\u0E43\u0E19\u0E04\u0E25\u0E31\u0E07" };
    if (hero.stars >= MAX_HERO_STARS) return { success: false, error: "\u0E2E\u0E35\u0E42\u0E23\u0E48\u0E16\u0E36\u0E07\u0E23\u0E30\u0E14\u0E31\u0E1A 5 \u0E14\u0E32\u0E27\u0E2A\u0E39\u0E07\u0E2A\u0E38\u0E14\u0E41\u0E25\u0E49\u0E27" };
    const nextStar = hero.stars + 1;
    const requiredShards = STAR_UPGRADE_COSTS[nextStar] || 50;
    const currentShards = this.data.inventory.shards[heroId] || 0;
    if (currentShards < requiredShards) {
      return { success: false, error: `\u0E40\u0E28\u0E29\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13\u0E44\u0E21\u0E48\u0E1E\u0E2D (\u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23 ${requiredShards} \u0E0A\u0E34\u0E49\u0E19, \u0E21\u0E35\u0E2D\u0E22\u0E39\u0E48 ${currentShards} \u0E0A\u0E34\u0E49\u0E19)` };
    }
    this.data.inventory.shards[heroId] -= requiredShards;
    hero.stars = nextStar;
    this.save();
    this.emitGameplayEvent({ type: "hero_star_up", count: 1 });
    return { success: true, newStars: hero.stars };
  }
  /**
   * บันทึกสกิล 4 ช่องที่สวมใส่
   */
  setHeroSkills(heroId, skills) {
    const hero = this.data.ownedHeroes[heroId];
    if (!hero) return { success: false, error: "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E2E\u0E35\u0E42\u0E23\u0E48\u0E15\u0E31\u0E27\u0E19\u0E35\u0E49\u0E43\u0E19\u0E04\u0E25\u0E31\u0E07" };
    hero.customSkills = [...skills.slice(0, 4)];
    this.save();
    this.emitGameplayEvent({ type: "skill_action", kind: "equip" });
    return { success: true };
  }
  /**
   * จัดทีมต่อสู้ 1v1 (ตัวหลัก + ตัวสำรอง) รองรับการตั้งค่าทีละตำแหน่งระหว่าง Onboarding
   */
  setActiveTeam1v1(mainHeroId, backupHeroId) {
    if (mainHeroId && !this.data.ownedHeroes[mainHeroId]) {
      return { success: false, error: `\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E2E\u0E35\u0E42\u0E23\u0E48 ${mainHeroId} \u0E43\u0E19\u0E04\u0E23\u0E2D\u0E1A\u0E04\u0E23\u0E2D\u0E07` };
    }
    if (backupHeroId && !this.data.ownedHeroes[backupHeroId]) {
      return { success: false, error: `\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E2E\u0E35\u0E42\u0E23\u0E48 ${backupHeroId} \u0E43\u0E19\u0E04\u0E23\u0E2D\u0E1A\u0E04\u0E23\u0E2D\u0E07` };
    }
    if (mainHeroId && backupHeroId && mainHeroId === backupHeroId) {
      return { success: false, error: "\u0E2E\u0E35\u0E42\u0E23\u0E48\u0E15\u0E31\u0E27\u0E2B\u0E25\u0E31\u0E01\u0E41\u0E25\u0E30\u0E15\u0E31\u0E27\u0E2A\u0E33\u0E23\u0E2D\u0E07\u0E15\u0E49\u0E2D\u0E07\u0E44\u0E21\u0E48\u0E0B\u0E49\u0E33\u0E01\u0E31\u0E19" };
    }
    this.data.activeTeam1v1 = { mainHeroId, backupHeroId };
    if (mainHeroId && backupHeroId && mainHeroId !== backupHeroId && this.data.ownedHeroes[mainHeroId] && this.data.ownedHeroes[backupHeroId]) {
      if (!this.data.tutorialFlags) this.data.tutorialFlags = {};
      this.data.tutorialFlags.onboardingTeamAssigned = true;
    }
    this.save();
    return { success: true };
  }
  /**
   * จัดทีมต่อสู้ 2v2 บนกระดาน 3x3 (Slot 0 + Slot 1)
   */
  setActiveTeam2v2(slot0, slot1) {
    if (!this.data.ownedHeroes[slot0.heroId]) return { success: false, error: `\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E2E\u0E35\u0E42\u0E23\u0E48 ${slot0.heroId} \u0E43\u0E19\u0E04\u0E23\u0E2D\u0E1A\u0E04\u0E23\u0E2D\u0E07` };
    if (!this.data.ownedHeroes[slot1.heroId]) return { success: false, error: `\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E2E\u0E35\u0E42\u0E23\u0E48 ${slot1.heroId} \u0E43\u0E19\u0E04\u0E23\u0E2D\u0E1A\u0E04\u0E23\u0E2D\u0E07` };
    if (slot0.heroId === slot1.heroId) return { success: false, error: "\u0E2B\u0E49\u0E32\u0E21\u0E43\u0E0A\u0E49\u0E2E\u0E35\u0E42\u0E23\u0E48\u0E15\u0E31\u0E27\u0E40\u0E14\u0E35\u0E22\u0E27\u0E01\u0E31\u0E19\u0E43\u0E19 2 \u0E0A\u0E48\u0E2D\u0E07" };
    if (slot0.row === slot1.row && slot0.col === slot1.col) return { success: false, error: "\u0E2B\u0E49\u0E32\u0E21\u0E27\u0E32\u0E07\u0E2E\u0E35\u0E42\u0E23\u0E48\u0E0B\u0E49\u0E2D\u0E19\u0E01\u0E31\u0E19\u0E1A\u0E19\u0E1E\u0E34\u0E01\u0E31\u0E14\u0E40\u0E14\u0E35\u0E22\u0E27\u0E01\u0E31\u0E19" };
    if (slot0.col < 0 || slot0.col > 2 || slot1.col < 0 || slot1.col > 2) return { success: false, error: "\u0E1E\u0E34\u0E01\u0E31\u0E14 Col \u0E15\u0E49\u0E2D\u0E07\u0E2D\u0E22\u0E39\u0E48\u0E23\u0E30\u0E2B\u0E27\u0E48\u0E32\u0E07 0-2" };
    this.data.activeTeam2v2 = { slot0, slot1 };
    this.save();
    return { success: true };
  }
  /**
   * จัดทีมต่อสู้ 3v3 บนกระดาน 3x3 (Slot 0 + Slot 1 + Slot 2)
   */
  setActiveTeam3v3(slot0, slot1, slot2) {
    const slots = [slot0, slot1, slot2];
    for (const s of slots) {
      if (!this.data.ownedHeroes[s.heroId]) {
        return { success: false, error: `\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E2E\u0E35\u0E42\u0E23\u0E48 ${s.heroId} \u0E43\u0E19\u0E04\u0E23\u0E2D\u0E1A\u0E04\u0E23\u0E2D\u0E07` };
      }
      if (s.col < 0 || s.col > 2) {
        return { success: false, error: "\u0E1E\u0E34\u0E01\u0E31\u0E14 Col \u0E15\u0E49\u0E2D\u0E07\u0E2D\u0E22\u0E39\u0E48\u0E23\u0E30\u0E2B\u0E27\u0E48\u0E32\u0E07 0-2" };
      }
    }
    const heroSet = new Set(slots.map((s) => s.heroId));
    if (heroSet.size < 3) {
      return { success: false, error: "\u0E2B\u0E49\u0E32\u0E21\u0E43\u0E0A\u0E49\u0E2E\u0E35\u0E42\u0E23\u0E48\u0E15\u0E31\u0E27\u0E40\u0E14\u0E35\u0E22\u0E27\u0E01\u0E31\u0E19\u0E0B\u0E49\u0E33\u0E43\u0E19\u0E17\u0E35\u0E21 3v3" };
    }
    const posSet = new Set(slots.map((s) => `${s.row}:${s.col}`));
    if (posSet.size < 3) {
      return { success: false, error: "\u0E2B\u0E49\u0E32\u0E21\u0E27\u0E32\u0E07\u0E2E\u0E35\u0E42\u0E23\u0E48\u0E0B\u0E49\u0E2D\u0E19\u0E01\u0E31\u0E19\u0E1A\u0E19\u0E1E\u0E34\u0E01\u0E31\u0E14\u0E40\u0E14\u0E35\u0E22\u0E27\u0E01\u0E31\u0E19" };
    }
    this.data.activeTeam3v3 = { slot0, slot1, slot2 };
    this.save();
    return { success: true };
  }
  // ==========================================
  // ตู้ฟักไข่ (Incubator System)
  // ==========================================
  /**
   * วางไข่ลงในช่องฟัก
   */
  placeEgg(slotIndex, eggType) {
    if (slotIndex < 0 || slotIndex >= 2) return { success: false, error: "\u0E2A\u0E25\u0E47\u0E2D\u0E15\u0E44\u0E21\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07" };
    if (this.data.incubatorSlots[slotIndex]) return { success: false, error: "\u0E0A\u0E48\u0E2D\u0E07\u0E1F\u0E31\u0E01\u0E19\u0E35\u0E49\u0E21\u0E35\u0E44\u0E02\u0E48\u0E2D\u0E22\u0E39\u0E48\u0E41\u0E25\u0E49\u0E27" };
    const req = {};
    if (eggType === "normal") req.normalEggs = 1;
    else if (eggType === "gold") req.goldEggs = 1;
    else if (eggType === "mythic") req.mythicEggs = 1;
    if (!this.consumeResources(req)) {
      return { success: false, error: `\u0E44\u0E21\u0E48\u0E21\u0E35\u0E44\u0E02\u0E48\u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17 ${eggType} \u0E43\u0E19\u0E01\u0E23\u0E30\u0E40\u0E1B\u0E4B\u0E32` };
    }
    const cfg = EGG_CONFIG[eggType];
    const hatchReductionPct = codexManager.getHatchTimeReductionPct(this.data);
    const effectiveDurationMs = Math.round(cfg.durationMs * (1 - hatchReductionPct / 100));
    this.data.incubatorSlots[slotIndex] = {
      slotIndex,
      eggType,
      startTime: Date.now(),
      durationMs: effectiveDurationMs
    };
    this.save();
    this.emitGameplayEvent({ type: "egg_placed", count: 1 });
    return { success: true };
  }
  /**
   * ตรวจสอบว่าไข่พร้อมฟักหรือยัง
   */
  isEggReady(slotIndex) {
    const slot = this.data.incubatorSlots[slotIndex];
    if (!slot) return false;
    return Date.now() - slot.startTime >= slot.durationMs;
  }
  /**
   * ดึงเวลาคงเหลือในการฟัก (ms)
   */
  getRemainingTimeMs(slotIndex) {
    const slot = this.data.incubatorSlots[slotIndex];
    if (!slot) return 0;
    const elapsed = Date.now() - slot.startTime;
    return Math.max(0, slot.durationMs - elapsed);
  }
  /**
   * ใช้พลังอบอุ่น (Warmth) เร่งเวลาฟัก
   */
  applyWarmth(slotIndex, warmthToUse) {
    const slot = this.data.incubatorSlots[slotIndex];
    if (!slot) return { success: false, error: "\u0E44\u0E21\u0E48\u0E21\u0E35\u0E44\u0E02\u0E48\u0E43\u0E19\u0E0A\u0E48\u0E2D\u0E07\u0E19\u0E35\u0E49" };
    if (this.data.inventory.warmth < warmthToUse) return { success: false, error: "\u0E1E\u0E25\u0E31\u0E07\u0E2D\u0E1A\u0E2D\u0E38\u0E48\u0E19\u0E44\u0E21\u0E48\u0E1E\u0E2D" };
    const reduceMs = warmthToUse * 10 * 60 * 1e3;
    slot.startTime -= reduceMs;
    this.data.inventory.warmth -= warmthToUse;
    this.save();
    return { success: true, minutesReduced: warmthToUse * 10 };
  }
  /**
   * เร่งฟักทันที (โหมดทดสอบ Graybox / Fast Hatch)
   */
  instantHatchSlot(slotIndex) {
    const slot = this.data.incubatorSlots[slotIndex];
    if (!slot) return false;
    slot.startTime = Date.now() - slot.durationMs;
    this.save();
    return true;
  }
  /**
   * กะเทาะเปลือกไข่ (Hatch Egg) และรับสัตว์เลี้ยง
   */
  hatchEgg(slotIndex) {
    const slot = this.data.incubatorSlots[slotIndex];
    if (!slot) return { success: false, error: "\u0E44\u0E21\u0E48\u0E21\u0E35\u0E44\u0E02\u0E48\u0E43\u0E19\u0E0A\u0E48\u0E2D\u0E07\u0E19\u0E35\u0E49" };
    if (!this.isEggReady(slotIndex)) {
      return { success: false, error: "\u0E44\u0E02\u0E48\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E1F\u0E31\u0E01 (\u0E40\u0E27\u0E25\u0E32\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E04\u0E23\u0E1A)" };
    }
    const cfg = EGG_CONFIG[slot.eggType];
    let selectedRarity = "B";
    if (slot.eggType === "gold") {
      this.data.pityCounterSS += 1;
      const codexLvlInfo = codexManager.getCodexLevelInfo(this.data);
      const targetPity = codexLvlInfo.currentLevel >= 15 ? 28 : 30;
      if (this.data.pityCounterSS >= targetPity) {
        selectedRarity = "SS";
        this.data.pityCounterSS = 0;
      }
    }
    if (selectedRarity !== "SS") {
      const roll = Math.random();
      let cumulative = 0;
      for (const r of ["B", "A", "S", "SS"]) {
        cumulative += cfg.rates[r];
        if (roll <= cumulative) {
          selectedRarity = r;
          break;
        }
      }
    }
    if (selectedRarity === "SS") {
      this.data.pityCounterSS = 0;
    }
    const allHeroes = heroes_default.heroes;
    const ownedIds = Object.keys(this.data.ownedHeroes);
    let candidateHeroes = allHeroes.filter((h) => h.rarity === selectedRarity);
    if (ownedIds.length === 0) {
      const offensiveInRarity = candidateHeroes.filter((h) => h.role === "Striker" || h.role === "Assassin");
      if (offensiveInRarity.length > 0) {
        candidateHeroes = offensiveInRarity;
      } else {
        const fallbackOffensive = allHeroes.filter(
          (h) => (h.rarity === "B" || h.rarity === "A") && (h.role === "Striker" || h.role === "Assassin")
        );
        if (fallbackOffensive.length > 0) candidateHeroes = fallbackOffensive;
      }
    } else if (ownedIds.length === 1) {
      const firstId = ownedIds[0];
      const firstMeta = allHeroes.find((h) => h.id === firstId);
      const isTacticalRole = (role) => role === "Tank" || role === "Controller" || role === "Supporter";
      const tacticalInRarity = candidateHeroes.filter(
        (h) => h.id !== firstId && h.element !== firstMeta?.element && isTacticalRole(h.role)
      );
      if (tacticalInRarity.length > 0) {
        candidateHeroes = tacticalInRarity;
      } else {
        const fallbackTactical = allHeroes.filter(
          (h) => (h.rarity === "B" || h.rarity === "A") && h.id !== firstId && h.element !== firstMeta?.element && isTacticalRole(h.role)
        );
        if (fallbackTactical.length > 0) {
          candidateHeroes = fallbackTactical;
        } else {
          candidateHeroes = allHeroes.filter((h) => h.id !== firstId);
        }
      }
    }
    const chosen = candidateHeroes[Math.floor(Math.random() * candidateHeroes.length)];
    const res = this.acquireHero(chosen.id);
    const updatedOwnedIds = Object.keys(this.data.ownedHeroes);
    if (!this.data.tutorialFlags?.onboardingActive) {
      if (!this.data.activeTeam1v1.mainHeroId && updatedOwnedIds[0]) {
        this.data.activeTeam1v1.mainHeroId = updatedOwnedIds[0];
      }
      if (!this.data.activeTeam1v1.backupHeroId && updatedOwnedIds[1]) {
        this.data.activeTeam1v1.backupHeroId = updatedOwnedIds[1];
      }
    }
    if (updatedOwnedIds.length >= 2 && (!this.data.activeTeam2v2?.slot0?.heroId || !this.data.activeTeam2v2?.slot1?.heroId)) {
      this.data.activeTeam2v2 = {
        slot0: { heroId: updatedOwnedIds[0], row: "front", col: 1 },
        slot1: { heroId: updatedOwnedIds[1], row: "mid", col: 1 }
      };
    }
    if (updatedOwnedIds.length >= 3 && (!this.data.activeTeam3v3?.slot0?.heroId || !this.data.activeTeam3v3?.slot1?.heroId || !this.data.activeTeam3v3?.slot2?.heroId)) {
      const s0 = this.data.activeTeam2v2?.slot0?.heroId || updatedOwnedIds[0];
      const s1 = this.data.activeTeam2v2?.slot1?.heroId || updatedOwnedIds.find((id) => id !== s0) || updatedOwnedIds[1];
      const s2 = updatedOwnedIds.find((id) => id !== s0 && id !== s1) || updatedOwnedIds[2];
      this.data.activeTeam3v3 = {
        slot0: { heroId: s0, row: "front", col: 1 },
        slot1: { heroId: s1, row: "mid", col: 1 },
        slot2: { heroId: s2, row: "back", col: 1 }
      };
    }
    this.data.incubatorSlots[slotIndex] = null;
    this.data.totalEggsHatched += 1;
    this.save();
    this.emitGameplayEvent({ type: "egg_hatched", count: 1 });
    return {
      success: true,
      hero: res.hero,
      isNew: res.isNew,
      shardsGained: res.shardsGained
    };
  }
  // ==========================================
  // ด่านผจญภัย (Campaign Stages)
  // ==========================================
  recordStageClear(stageId, stars, rewards) {
    const existing = this.data.clearedStages[stageId];
    const firstClear = !existing;
    const isNewThreeStar = stars >= 3 && (existing?.stars || 0) < 3;
    this.data.clearedStages[stageId] = {
      stageId,
      stars: Math.max(existing?.stars || 0, stars),
      clearedAt: Date.now(),
      firstClearClaimed: true
    };
    if (rewards.gold) this.addGold(rewards.gold);
    if (rewards.food) this.addFood(rewards.food);
    if (rewards.crystals) this.addCrystals(rewards.crystals);
    if (rewards.warmth) this.addWarmth(rewards.warmth);
    if (rewards.egg) this.addEggs(rewards.egg, Math.max(1, rewards.eggCount || 1));
    if (rewards.enhanceStones) this.addEnhanceStones(rewards.enhanceStones);
    if (rewards.arcaneDust) this.addArcaneDust(rewards.arcaneDust);
    if (rewards.blueprints) {
      for (const [bpId, count] of Object.entries(rewards.blueprints)) {
        if (count > 0) this.addBlueprint(bpId, count);
      }
    }
    if (rewards.accessoryShards) {
      for (const [shardId, count] of Object.entries(rewards.accessoryShards)) {
        if (count > 0) this.addAccessoryShard(shardId, count);
      }
    }
    if (rewards.unlockedNextStageId && !this.data.unlockedStages.includes(rewards.unlockedNextStageId)) {
      this.data.unlockedStages.push(rewards.unlockedNextStageId);
    }
    this.save();
    this.emitGameplayEvent({
      type: "campaign_win",
      stageId,
      stars,
      isFirstClear: firstClear,
      isNewThreeStar
    });
  }
  getStageClear(stageId) {
    return this.data.clearedStages[stageId];
  }
  isStageCleared(stageId) {
    return !!this.data.clearedStages[stageId];
  }
  getTotalStars() {
    return Object.values(this.data.clearedStages).reduce((acc, cur) => acc + (cur.stars || 0), 0);
  }
  getStageStars(stageId) {
    return this.data.clearedStages[stageId]?.stars || 0;
  }
  // ==========================================
  // ระบบ Skill Board
  // ==========================================
  unlockElementRow(element, stoneCost = 3) {
    if (this.data.unlockedElementRows.includes(element)) {
      return { success: false, error: "\u0E41\u0E16\u0E27\u0E18\u0E32\u0E15\u0E38\u0E19\u0E35\u0E49\u0E1B\u0E25\u0E14\u0E25\u0E47\u0E2D\u0E01\u0E41\u0E25\u0E49\u0E27" };
    }
    const stones = this.data.inventory.elementStones[element] || 0;
    if (stones < stoneCost) {
      return { success: false, error: `\u0E2B\u0E34\u0E19\u0E18\u0E32\u0E15\u0E38 ${element} \u0E44\u0E21\u0E48\u0E1E\u0E2D (\u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23 ${stoneCost} \u0E0A\u0E34\u0E49\u0E19, \u0E21\u0E35 ${stones} \u0E0A\u0E34\u0E49\u0E19)` };
    }
    this.data.inventory.elementStones[element] -= stoneCost;
    this.data.unlockedElementRows.push(element);
    this.save();
    return { success: true };
  }
  unlockSkill(skillId, goldCost, bookCost = 0) {
    if (this.data.unlockedSkills.includes(skillId)) {
      return { success: false, error: "\u0E2A\u0E01\u0E34\u0E25\u0E19\u0E35\u0E49\u0E1B\u0E25\u0E14\u0E25\u0E47\u0E2D\u0E01\u0E41\u0E25\u0E49\u0E27" };
    }
    const sk = skills_default.skills.find((s) => s.id === skillId);
    if (!sk) return { success: false, error: "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E2A\u0E01\u0E34\u0E25\u0E43\u0E19\u0E23\u0E30\u0E1A\u0E1A" };
    let branch = sk.element;
    if (sk.element === "neutral") {
      if (skillId.startsWith("martial_")) branch = "martial";
      else if (skillId.startsWith("medical_")) branch = "medical";
      else if (skillId.startsWith("trick_")) branch = "trick";
      else if (skillId.startsWith("catalyst_")) branch = "catalyst";
      else if (skillId.startsWith("secret_")) branch = "secret";
      else if (skillId.startsWith("defense_")) branch = "defense";
    }
    const isRowUnlocked = this.data.unlockedElementRows.includes(sk.element) || this.data.unlockedElementRows.includes(branch) || sk.element === "neutral" && this.data.unlockedElementRows.includes("neutral");
    if (!isRowUnlocked) {
      return { success: false, error: `\u0E15\u0E49\u0E2D\u0E07\u0E1B\u0E25\u0E14\u0E25\u0E47\u0E2D\u0E01\u0E41\u0E16\u0E27 [${branch}] \u0E01\u0E48\u0E2D\u0E19` };
    }
    if (this.data.inventory.gold < goldCost) {
      return { success: false, error: `\u0E40\u0E2B\u0E23\u0E35\u0E22\u0E0D\u0E17\u0E2D\u0E07\u0E44\u0E21\u0E48\u0E1E\u0E2D (\u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23 ${goldCost} \u0E40\u0E2B\u0E23\u0E35\u0E22\u0E0D)` };
    }
    if (bookCost > 0) {
      const books = this.data.inventory.skillBooks[skillId] || 0;
      if (books < bookCost) {
        return { success: false, error: `\u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23\u0E04\u0E31\u0E21\u0E20\u0E35\u0E23\u0E4C\u0E2A\u0E01\u0E34\u0E25 ${bookCost} \u0E40\u0E25\u0E48\u0E21 (\u0E21\u0E35 ${books} \u0E40\u0E25\u0E48\u0E21)` };
      }
      this.data.inventory.skillBooks[skillId] -= bookCost;
    }
    this.data.inventory.gold -= goldCost;
    this.data.unlockedSkills.push(skillId);
    if (!this.data.skillLevels[skillId]) {
      this.data.skillLevels[skillId] = 1;
    }
    this.save();
    this.emitGameplayEvent({ type: "skill_action", kind: "unlock" });
    return { success: true };
  }
  getSkillLevel(skillId) {
    return this.data.skillLevels[skillId] || (this.data.unlockedSkills.includes(skillId) ? 1 : 0);
  }
  setSkillLevel(skillId, level) {
    this.data.skillLevels[skillId] = Math.max(1, Math.min(5, level));
    this.save();
    this.emitGameplayEvent({ type: "skill_action", kind: "level_up" });
  }
  getSkillPresets() {
    return this.data.skillPresets;
  }
  saveSkillPreset(preset) {
    this.data.skillPresets[preset.id] = { ...preset };
    this.save();
  }
  deleteSkillPreset(presetId) {
    if (!this.data.skillPresets[presetId]) return false;
    delete this.data.skillPresets[presetId];
    this.save();
    return true;
  }
  // ==========================================
  // ระบบ Intro Prologue & นำทางช่วยสอน (Guided Onboarding 6 ขั้นตอน)
  // ==========================================
  isIntroPrologueSeen() {
    return Boolean(this.data.tutorialFlags?.introPrologueSeen);
  }
  markIntroPrologueSeen() {
    if (!this.data.tutorialFlags) this.data.tutorialFlags = {};
    this.data.tutorialFlags.introPrologueSeen = true;
    this.save();
  }
  getPendingChapterEndingCutscene() {
    const pending = this.data.tutorialFlags?.pendingChapterEndingCutscene;
    if (!pending || typeof pending.chapter !== "number" || !pending.stageId) {
      return null;
    }
    return {
      chapter: pending.chapter,
      stageId: pending.stageId,
      nextStageId: pending.nextStageId ?? null
    };
  }
  setPendingChapterEndingCutscene(chapter, stageId, nextStageId = null) {
    if (!this.data.tutorialFlags) this.data.tutorialFlags = {};
    this.data.tutorialFlags.pendingChapterEndingCutscene = {
      chapter,
      stageId,
      nextStageId
    };
    this.save();
  }
  hasSeenChapterEndingCutscene(chapter) {
    const seen = this.data.tutorialFlags?.seenChapterEndings;
    return Array.isArray(seen) && seen.includes(chapter);
  }
  markChapterEndingCutsceneSeen(chapter) {
    if (!this.data.tutorialFlags) this.data.tutorialFlags = {};
    const prev = Array.isArray(this.data.tutorialFlags.seenChapterEndings) ? this.data.tutorialFlags.seenChapterEndings : [];
    if (!prev.includes(chapter)) {
      this.data.tutorialFlags.seenChapterEndings = [...prev, chapter];
    }
    if (this.data.tutorialFlags.pendingChapterEndingCutscene?.chapter === chapter) {
      this.data.tutorialFlags.pendingChapterEndingCutscene = null;
    }
    this.save();
  }
  clearPendingChapterEndingCutscene() {
    if (!this.data.tutorialFlags?.pendingChapterEndingCutscene) return;
    this.data.tutorialFlags.pendingChapterEndingCutscene = null;
    this.save();
  }
  claimEmailBindRewardIfEligible(rewardCrystals = 100) {
    if (!this.data.tutorialFlags) this.data.tutorialFlags = {};
    if (this.data.tutorialFlags.emailBindRewardClaimed) return 0;
    this.data.tutorialFlags.emailBindRewardClaimed = true;
    this.addCrystals(rewardCrystals);
    this.save();
    return rewardCrystals;
  }
  skipOnboardingTutorial() {
    if (!this.data.tutorialFlags) this.data.tutorialFlags = {};
    this.data.tutorialFlags.onboardingActive = false;
    this.data.tutorialFlags.onboardingStep = "completed";
    const ownedIds = Object.keys(this.data.ownedHeroes);
    if (ownedIds.length >= 1 && !this.data.activeTeam1v1.mainHeroId) {
      this.data.activeTeam1v1.mainHeroId = ownedIds[0];
    }
    if (ownedIds.length >= 2 && !this.data.activeTeam1v1.backupHeroId) {
      this.data.activeTeam1v1.backupHeroId = ownedIds[1];
    }
    this.save();
  }
  /**
   * ประเมินสถานะและขั้นตอนปัจจุบันของระบบนำทางช่วยสอนแบบ State-Driven (9 ขั้นตอน)
   * - ขั้น 1–6: ฟักไข่, อัปเลเวล, จัดทัพ, ติดสกิล, ผ่านด่าน 1-1 (+200 Gold, +100 Food)
   * - ขั้น 7–9: หลอมสร้างอุปกรณ์, ตีบวกเครื่องประดับสู่ +3 และสลักมนตรา (+150 Gold, +5 หินเสริมพลัง, +15 ผงมนตรา)
   */
  evaluateOnboardingState(currentNavTab = "campaign") {
    const TOTAL_STEPS = 9;
    const flags = this.data.tutorialFlags || {};
    if (!flags.onboardingActive) {
      return {
        isActive: false,
        stepIndex: TOTAL_STEPS,
        totalSteps: TOTAL_STEPS,
        stepId: "completed",
        title: "\u0E40\u0E2A\u0E23\u0E47\u0E08\u0E2A\u0E34\u0E49\u0E19\u0E01\u0E32\u0E23\u0E1D\u0E36\u0E01\u0E1C\u0E39\u0E49\u0E2D\u0E31\u0E0D\u0E40\u0E0A\u0E34\u0E0D",
        instruction: "",
        targetTab: currentNavTab,
        spotlightSelector: ""
      };
    }
    const ownedHeroes = Object.values(this.data.ownedHeroes);
    const ownedCount = ownedHeroes.length;
    const anyIncubating = Boolean(this.data.incubatorSlots[0] || this.data.incubatorSlots[1]);
    if (ownedCount < 2) {
      if (currentNavTab !== "incubator" && !anyIncubating && ownedCount === 0) {
        this.updateOnboardingStepFlag("go_incubator");
        return {
          isActive: true,
          stepIndex: 1,
          totalSteps: TOTAL_STEPS,
          stepId: "go_incubator",
          title: `\u0E02\u0E31\u0E49\u0E19\u0E17\u0E35\u0E48 1/${TOTAL_STEPS}: \u0E40\u0E02\u0E49\u0E32\u0E2A\u0E39\u0E48\u0E15\u0E39\u0E49\u0E1F\u0E31\u0E01\u0E44\u0E02\u0E48\u0E2D\u0E31\u0E0D\u0E40\u0E0A\u0E34\u0E0D`,
          instruction: "\u0E04\u0E38\u0E13\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E44\u0E02\u0E48\u0E2D\u0E31\u0E0D\u0E40\u0E0A\u0E34\u0E0D\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E18\u0E23\u0E23\u0E21\u0E14\u0E32 2 \u0E1F\u0E2D\u0E07! \u0E04\u0E25\u0E34\u0E01\u0E40\u0E21\u0E19\u0E39 \u201C\u{1F95A} \u0E15\u0E39\u0E49\u0E1F\u0E31\u0E01\u0E44\u0E02\u0E48\u201D \u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E40\u0E23\u0E34\u0E48\u0E21\u0E1B\u0E25\u0E38\u0E01\u0E0A\u0E35\u0E27\u0E34\u0E15\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E2E\u0E35\u0E42\u0E23\u0E48\u0E04\u0E39\u0E48\u0E2B\u0E39",
          targetTab: "incubator",
          spotlightSelector: "#nav-incubator"
        };
      }
      this.updateOnboardingStepFlag("hatch_eggs");
      const hasEmptySlot = !this.data.incubatorSlots[0] || !this.data.incubatorSlots[1];
      const canPlaceNormal = hasEmptySlot && this.data.inventory.normalEggs > 0 && ownedCount + (this.data.incubatorSlots[0] ? 1 : 0) + (this.data.incubatorSlots[1] ? 1 : 0) < 2;
      const anyReady = this.isEggReady(0) || this.isEggReady(1);
      if (canPlaceNormal) {
        return {
          isActive: true,
          stepIndex: 2,
          totalSteps: TOTAL_STEPS,
          stepId: "hatch_eggs",
          title: `\u0E02\u0E31\u0E49\u0E19\u0E17\u0E35\u0E48 2/${TOTAL_STEPS}: \u0E27\u0E32\u0E07\u0E44\u0E02\u0E48\u0E2D\u0E31\u0E0D\u0E40\u0E0A\u0E34\u0E0D\u0E25\u0E07\u0E15\u0E39\u0E49\u0E1F\u0E31\u0E01 (${ownedCount}/2 \u0E15\u0E31\u0E27)`,
          instruction: "\u0E01\u0E14\u0E1B\u0E38\u0E48\u0E21 \u201C\u{1F95A} \u0E27\u0E32\u0E07\u0E44\u0E02\u0E48\u0E18\u0E23\u0E23\u0E21\u0E14\u0E32\u201D \u0E25\u0E07\u0E43\u0E19\u0E0A\u0E48\u0E2D\u0E07\u0E1F\u0E31\u0E01\u0E44\u0E02\u0E48\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E40\u0E23\u0E34\u0E48\u0E21\u0E01\u0E23\u0E30\u0E1A\u0E27\u0E19\u0E01\u0E32\u0E23\u0E1F\u0E31\u0E01\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E2E\u0E35\u0E42\u0E23\u0E48\u0E17\u0E31\u0E49\u0E07 2 \u0E1F\u0E2D\u0E07",
          targetTab: "incubator",
          spotlightSelector: '.btn-place-egg[data-egg-type="normal"]'
        };
      }
      if (!anyReady && anyIncubating) {
        return {
          isActive: true,
          stepIndex: 2,
          totalSteps: TOTAL_STEPS,
          stepId: "hatch_eggs",
          title: `\u0E02\u0E31\u0E49\u0E19\u0E17\u0E35\u0E48 2/${TOTAL_STEPS}: \u0E43\u0E0A\u0E49\u0E1E\u0E25\u0E31\u0E07\u0E2D\u0E1A\u0E2D\u0E38\u0E48\u0E19\u0E40\u0E23\u0E48\u0E07\u0E01\u0E32\u0E23\u0E1F\u0E31\u0E01\u0E44\u0E02\u0E48 (${ownedCount}/2 \u0E15\u0E31\u0E27)`,
          instruction: "\u0E01\u0E14\u0E1B\u0E38\u0E48\u0E21 \u201C\u{1F525} \u0E1E\u0E25\u0E31\u0E07\u0E2D\u0E1A\u0E2D\u0E38\u0E48\u0E19 -10 \u0E19\u0E32\u0E17\u0E35\u201D \u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E43\u0E0A\u0E49\u0E44\u0E2D\u0E40\u0E17\u0E47\u0E21\u0E1E\u0E25\u0E31\u0E07\u0E2D\u0E1A\u0E2D\u0E38\u0E48\u0E19\u0E40\u0E23\u0E48\u0E07\u0E40\u0E27\u0E25\u0E32\u0E43\u0E2B\u0E49\u0E44\u0E02\u0E48\u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E1F\u0E31\u0E01\u0E17\u0E31\u0E19\u0E17\u0E35!",
          targetTab: "incubator",
          spotlightSelector: ".btn-warm-slot"
        };
      }
      return {
        isActive: true,
        stepIndex: 2,
        totalSteps: TOTAL_STEPS,
        stepId: "hatch_eggs",
        title: `\u0E02\u0E31\u0E49\u0E19\u0E17\u0E35\u0E48 2/${TOTAL_STEPS}: \u0E01\u0E30\u0E40\u0E17\u0E32\u0E30\u0E40\u0E1B\u0E25\u0E37\u0E2D\u0E01\u0E44\u0E02\u0E48\u0E2D\u0E31\u0E0D\u0E40\u0E0A\u0E34\u0E0D (${ownedCount}/2 \u0E15\u0E31\u0E27)`,
        instruction: "\u0E44\u0E02\u0E48\u0E2A\u0E48\u0E2D\u0E07\u0E41\u0E2A\u0E07\u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E41\u0E25\u0E49\u0E27! \u0E01\u0E14\u0E1B\u0E38\u0E48\u0E21 \u201C\u{1F423} \u0E01\u0E30\u0E40\u0E17\u0E32\u0E30\u0E44\u0E02\u0E48!\u201D \u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E23\u0E31\u0E1A\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E2E\u0E35\u0E42\u0E23\u0E48\u0E40\u0E02\u0E49\u0E32\u0E2A\u0E39\u0E48\u0E17\u0E35\u0E21\u0E43\u0E2B\u0E49\u0E04\u0E23\u0E1A 2 \u0E15\u0E31\u0E27",
        targetTab: "incubator",
        spotlightSelector: ".btn-hatch-egg, #btn-close-hatch-modal"
      };
    }
    const hasLeveledHero = ownedHeroes.some((h) => h.level >= 2);
    if (!hasLeveledHero) {
      this.updateOnboardingStepFlag("level_up_hero");
      return {
        isActive: true,
        stepIndex: 3,
        totalSteps: TOTAL_STEPS,
        stepId: "level_up_hero",
        title: `\u0E02\u0E31\u0E49\u0E19\u0E17\u0E35\u0E48 3/${TOTAL_STEPS}: \u0E2D\u0E31\u0E1B\u0E40\u0E25\u0E40\u0E27\u0E25\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E2E\u0E35\u0E42\u0E23\u0E48 (Lv.1 \u2794 Lv.2)`,
        instruction: "\u0E44\u0E1B\u0E17\u0E35\u0E48 \u201C\u{1F43E} \u0E04\u0E25\u0E31\u0E07\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E40\u0E25\u0E35\u0E49\u0E22\u0E07\u201D \u2794 \u0E04\u0E25\u0E34\u0E01\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E2E\u0E35\u0E42\u0E23\u0E48 \u2794 \u0E41\u0E17\u0E47\u0E1A \u201C\u{1F4C8} \u0E2D\u0E31\u0E1B\u0E40\u0E01\u0E23\u0E14\u201D \u0E41\u0E25\u0E49\u0E27\u0E01\u0E14\u0E1B\u0E38\u0E48\u0E21 \u201C\u2B06\uFE0F \u0E2D\u0E31\u0E1B\u0E40\u0E25\u0E40\u0E27\u0E25\u201D (\u0E43\u0E0A\u0E49\u0E40\u0E19\u0E37\u0E49\u0E2D 80 + \u0E40\u0E07\u0E34\u0E19 40)",
        targetTab: "heroes",
        spotlightSelector: '#nav-heroes, #btn-detail-levelup, .pet-detail-tab-btn[data-tab="growth"], .pet-icon-card'
      };
    }
    const mainId = this.data.activeTeam1v1?.mainHeroId || "";
    const backupId = this.data.activeTeam1v1?.backupHeroId || "";
    const isTeamReady = Boolean(mainId && backupId && mainId !== backupId && this.data.ownedHeroes[mainId] && this.data.ownedHeroes[backupId]) && Boolean(this.data.tutorialFlags?.onboardingTeamAssigned);
    if (!isTeamReady) {
      this.updateOnboardingStepFlag("assign_team");
      const missingRole = !mainId ? "\u2694\uFE0F \u0E15\u0E31\u0E49\u0E07\u0E40\u0E1B\u0E47\u0E19\u0E15\u0E31\u0E27\u0E2B\u0E25\u0E31\u0E01" : "\u{1F6E1}\uFE0F \u0E15\u0E31\u0E49\u0E07\u0E40\u0E1B\u0E47\u0E19\u0E15\u0E31\u0E27\u0E2A\u0E33\u0E23\u0E2D\u0E07";
      return {
        isActive: true,
        stepIndex: 4,
        totalSteps: TOTAL_STEPS,
        stepId: "assign_team",
        title: `\u0E02\u0E31\u0E49\u0E19\u0E17\u0E35\u0E48 4/${TOTAL_STEPS}: \u0E08\u0E31\u0E14\u0E17\u0E31\u0E1E\u0E15\u0E31\u0E27\u0E2B\u0E25\u0E31\u0E01 & \u0E15\u0E31\u0E27\u0E2A\u0E33\u0E23\u0E2D\u0E07`,
        instruction: `\u0E43\u0E19\u0E2B\u0E19\u0E49\u0E32\u0E04\u0E25\u0E31\u0E07\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E40\u0E25\u0E35\u0E49\u0E22\u0E07 \u0E43\u0E2B\u0E49\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E15\u0E31\u0E27\u0E41\u0E23\u0E01\u0E01\u0E14 \u201C\u2694\uFE0F \u0E15\u0E31\u0E49\u0E07\u0E40\u0E1B\u0E47\u0E19\u0E15\u0E31\u0E27\u0E2B\u0E25\u0E31\u0E01\u201D \u0E41\u0E25\u0E30\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E2D\u0E35\u0E01\u0E15\u0E31\u0E27\u0E01\u0E14 \u201C\u{1F6E1}\uFE0F \u0E15\u0E31\u0E49\u0E07\u0E40\u0E1B\u0E47\u0E19\u0E15\u0E31\u0E27\u0E2A\u0E33\u0E23\u0E2D\u0E07\u201D (\u0E02\u0E13\u0E30\u0E19\u0E35\u0E49\u0E23\u0E2D: ${missingRole})`,
        targetTab: "heroes",
        spotlightSelector: ".btn-set-main, .btn-set-backup, .pet-icon-card"
      };
    }
    const hasEquippedSecondSkill = ownedHeroes.some(
      (h) => Array.isArray(h.customSkills) && h.customSkills.filter(Boolean).length >= 2
    );
    if (!hasEquippedSecondSkill) {
      this.updateOnboardingStepFlag("equip_skill");
      return {
        isActive: true,
        stepIndex: 5,
        totalSteps: TOTAL_STEPS,
        stepId: "equip_skill",
        title: `\u0E02\u0E31\u0E49\u0E19\u0E17\u0E35\u0E48 5/${TOTAL_STEPS}: \u0E15\u0E34\u0E14\u0E15\u0E31\u0E49\u0E07\u0E2A\u0E01\u0E34\u0E25\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E40\u0E15\u0E34\u0E21`,
        instruction: "\u0E43\u0E19\u0E2B\u0E19\u0E49\u0E32\u0E23\u0E32\u0E22\u0E25\u0E30\u0E40\u0E2D\u0E35\u0E22\u0E14\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E40\u0E25\u0E35\u0E49\u0E22\u0E07 \u0E40\u0E1B\u0E34\u0E14\u0E41\u0E17\u0E47\u0E1A \u201C\u26A1 \u0E2A\u0E01\u0E34\u0E25\u201D \u0E41\u0E25\u0E49\u0E27\u0E04\u0E25\u0E34\u0E01\u0E0A\u0E48\u0E2D\u0E07\u0E2A\u0E01\u0E34\u0E25\u0E27\u0E48\u0E32\u0E07 (\u0E0A\u0E48\u0E2D\u0E07\u0E17\u0E35\u0E48 2) \u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E15\u0E34\u0E14\u0E15\u0E31\u0E49\u0E07\u0E2A\u0E01\u0E34\u0E25\u0E40\u0E2A\u0E23\u0E34\u0E21\u0E43\u0E2B\u0E49\u0E04\u0E39\u0E48\u0E2B\u0E39\u0E02\u0E2D\u0E07\u0E04\u0E38\u0E13!",
        targetTab: "heroes",
        spotlightSelector: '.pet-detail-tab-btn[data-tab="skills"], .btn-open-skill-picker, .skill-slot-box, .btn-auto-equip-hero-skills'
      };
    }
    if (!this.isStageCleared("stage_1_1")) {
      this.updateOnboardingStepFlag("clear_stage_1_1");
      return {
        isActive: true,
        stepIndex: 6,
        totalSteps: TOTAL_STEPS,
        stepId: "clear_stage_1_1",
        title: `\u0E02\u0E31\u0E49\u0E19\u0E17\u0E35\u0E48 6/${TOTAL_STEPS}: \u0E2D\u0E2D\u0E01\u0E28\u0E36\u0E01\u0E14\u0E48\u0E32\u0E19 1-1 \u0E17\u0E27\u0E07\u0E04\u0E37\u0E19\u0E1B\u0E48\u0E32\u0E1D\u0E19!`,
        instruction: "\u0E01\u0E2D\u0E07\u0E17\u0E31\u0E1E\u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E23\u0E1A\u0E41\u0E25\u0E49\u0E27! \u0E44\u0E1B\u0E17\u0E35\u0E48\u0E2B\u0E19\u0E49\u0E32 \u201C\u{1F5FA}\uFE0F \u0E1C\u0E08\u0E0D\u0E20\u0E31\u0E22\u201D \u0E40\u0E25\u0E37\u0E2D\u0E01\u0E14\u0E48\u0E32\u0E19 \u201C1-1 \u0E0A\u0E32\u0E22\u0E1B\u0E48\u0E32\u0E23\u0E01\u0E0A\u0E31\u0E0F\u201D \u0E41\u0E25\u0E49\u0E27\u0E01\u0E14\u0E40\u0E23\u0E34\u0E48\u0E21\u0E15\u0E48\u0E2D\u0E2A\u0E39\u0E49\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E23\u0E31\u0E1A\u0E42\u0E1A\u0E19\u0E31\u0E2A (+200 Gold & +100 \u0E40\u0E19\u0E37\u0E49\u0E2D)!",
        targetTab: "campaign",
        spotlightSelector: '#nav-campaign, .stage-node-card[data-stage-id="stage_1_1"], #btn-launch-stage'
      };
    }
    let justCompletedReward;
    if (!this.data.tutorialFlags) this.data.tutorialFlags = {};
    if (!this.data.tutorialFlags.onboardingRewardClaimed) {
      this.data.tutorialFlags.onboardingRewardClaimed = true;
      this.addGold(ONBOARDING_COMPLETION_REWARD.gold);
      this.addFood(ONBOARDING_COMPLETION_REWARD.food);
      justCompletedReward = { ...ONBOARDING_COMPLETION_REWARD };
      this.save();
    }
    const accessoriesList = Object.values(this.data.inventory.accessories || {});
    if (accessoriesList.length === 0) {
      this.updateOnboardingStepFlag("craft_accessory");
      return {
        isActive: true,
        stepIndex: 7,
        totalSteps: TOTAL_STEPS,
        stepId: "craft_accessory",
        title: `\u0E02\u0E31\u0E49\u0E19\u0E17\u0E35\u0E48 7/${TOTAL_STEPS}: \u0E2B\u0E25\u0E2D\u0E21\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E0A\u0E34\u0E49\u0E19\u0E41\u0E23\u0E01`,
        instruction: "\u0E44\u0E1B\u0E17\u0E35\u0E48\u0E40\u0E21\u0E19\u0E39 \u201C\u{1F4DC} \u0E2B\u0E25\u0E2D\u0E21\u0E2A\u0E23\u0E49\u0E32\u0E07\u201D \u0E40\u0E25\u0E37\u0E2D\u0E01\u0E41\u0E1A\u0E1A\u0E41\u0E1B\u0E25\u0E19\u0E23\u0E30\u0E14\u0E31\u0E1A B (\u0E40\u0E0A\u0E48\u0E19 \u0E01\u0E33\u0E44\u0E25\u0E1E\u0E07\u0E44\u0E1E\u0E23\u0E42\u0E1A\u0E23\u0E32\u0E13) \u0E41\u0E25\u0E49\u0E27\u0E01\u0E14 \u201C\u{1F525} \u0E40\u0E23\u0E34\u0E48\u0E21\u0E2B\u0E25\u0E2D\u0E21\u0E2A\u0E23\u0E49\u0E32\u0E07!\u201D \u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E2D\u0E38\u0E1B\u0E01\u0E23\u0E13\u0E4C\u0E0A\u0E34\u0E49\u0E19\u0E41\u0E23\u0E01\u0E02\u0E2D\u0E07\u0E04\u0E38\u0E13!",
        targetTab: "workshop_craft",
        spotlightSelector: "#nav-workshop_craft, #btn-do-craft, .craft-recipe-card.is-ready",
        justCompletedReward
      };
    }
    const hasEnhancedPlus3 = accessoriesList.some((item) => (item.enhanceLevel || 0) >= 3);
    if (!hasEnhancedPlus3) {
      this.updateOnboardingStepFlag("enhance_accessory");
      return {
        isActive: true,
        stepIndex: 8,
        totalSteps: TOTAL_STEPS,
        stepId: "enhance_accessory",
        title: `\u0E02\u0E31\u0E49\u0E19\u0E17\u0E35\u0E48 8/${TOTAL_STEPS}: \u0E15\u0E35\u0E1A\u0E27\u0E01\u0E40\u0E2A\u0E23\u0E34\u0E21\u0E1E\u0E25\u0E31\u0E07\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E14\u0E31\u0E1A (+3)`,
        instruction: "\u0E44\u0E1B\u0E17\u0E35\u0E48\u0E40\u0E21\u0E19\u0E39 \u201C\u{1F528} \u0E15\u0E35\u0E1A\u0E27\u0E01\u0E40\u0E2A\u0E23\u0E34\u0E21\u0E1E\u0E25\u0E31\u0E07\u201D \u0E40\u0E25\u0E37\u0E2D\u0E01\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E17\u0E35\u0E48\u0E40\u0E1E\u0E34\u0E48\u0E07\u0E2B\u0E25\u0E2D\u0E21\u0E2A\u0E23\u0E49\u0E32\u0E07 \u0E41\u0E25\u0E49\u0E27\u0E15\u0E35\u0E1A\u0E27\u0E01\u0E43\u0E2B\u0E49\u0E16\u0E36\u0E07 +3 \u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E04\u0E48\u0E32\u0E2A\u0E40\u0E15\u0E15\u0E31\u0E2A\u0E41\u0E25\u0E30\u0E1B\u0E25\u0E14\u0E25\u0E47\u0E2D\u0E01\u0E0A\u0E48\u0E2D\u0E07\u0E2A\u0E25\u0E31\u0E01\u0E21\u0E19\u0E15\u0E23\u0E32\u0E0A\u0E48\u0E2D\u0E07\u0E41\u0E23\u0E01!",
        targetTab: "workshop_enhance",
        spotlightSelector: "#nav-workshop_enhance, #btn-goto-enhance-new, #btn-do-enhance, .ws-icon-tile.btn-select-workshop-item",
        justCompletedReward
      };
    }
    const hasEnchantedAccessory = accessoriesList.some(
      (item) => Array.isArray(item.enchants) && item.enchants.length >= 1
    );
    if (!hasEnchantedAccessory) {
      this.updateOnboardingStepFlag("enchant_accessory");
      return {
        isActive: true,
        stepIndex: 9,
        totalSteps: TOTAL_STEPS,
        stepId: "enchant_accessory",
        title: `\u0E02\u0E31\u0E49\u0E19\u0E17\u0E35\u0E48 9/${TOTAL_STEPS}: \u0E2A\u0E25\u0E31\u0E01\u0E21\u0E19\u0E15\u0E23\u0E32\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E2D\u0E2D\u0E1B\u0E0A\u0E31\u0E48\u0E19\u0E23\u0E2D\u0E07`,
        instruction: "\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E14\u0E31\u0E1A +3 \u0E1B\u0E25\u0E14\u0E0A\u0E48\u0E2D\u0E07\u0E21\u0E19\u0E15\u0E23\u0E32\u0E41\u0E25\u0E49\u0E27! \u0E44\u0E1B\u0E17\u0E35\u0E48 \u201C\u2728 \u0E2A\u0E25\u0E31\u0E01\u0E21\u0E19\u0E15\u0E23\u0E32\u201D \u0E41\u0E25\u0E49\u0E27\u0E01\u0E14 \u201C\u2728 \u0E2A\u0E25\u0E31\u0E01\u0E21\u0E19\u0E15\u0E23\u0E32 / \u0E2A\u0E38\u0E48\u0E21\u0E2D\u0E2D\u0E1B\u0E0A\u0E31\u0E48\u0E19\u0E43\u0E2B\u0E21\u0E48\u201D \u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E23\u0E31\u0E1A\u0E2D\u0E2D\u0E1B\u0E0A\u0E31\u0E48\u0E19\u0E40\u0E2A\u0E23\u0E34\u0E21\u0E1E\u0E34\u0E40\u0E28\u0E29!",
        targetTab: "workshop_enchant",
        spotlightSelector: "#nav-workshop_enchant, #btn-quick-goto-enchant, #btn-do-enchant, .ws-icon-tile.btn-select-workshop-item",
        justCompletedReward
      };
    }
    let justCompletedWorkshopReward;
    if (!this.data.tutorialFlags.onboardingWorkshopRewardClaimed) {
      this.data.tutorialFlags.onboardingWorkshopRewardClaimed = true;
      this.addGold(ONBOARDING_WORKSHOP_REWARD.gold);
      this.data.inventory.enhanceStones = (this.data.inventory.enhanceStones || 0) + ONBOARDING_WORKSHOP_REWARD.enhanceStones;
      this.data.inventory.arcaneDust = (this.data.inventory.arcaneDust || 0) + ONBOARDING_WORKSHOP_REWARD.arcaneDust;
      justCompletedWorkshopReward = { ...ONBOARDING_WORKSHOP_REWARD };
    }
    this.data.tutorialFlags.onboardingActive = false;
    this.data.tutorialFlags.onboardingStep = "completed";
    this.save();
    return {
      isActive: false,
      stepIndex: TOTAL_STEPS,
      totalSteps: TOTAL_STEPS,
      stepId: "completed",
      title: "\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08\u0E20\u0E32\u0E23\u0E01\u0E34\u0E08\u0E1D\u0E36\u0E01\u0E1C\u0E39\u0E49\u0E2D\u0E31\u0E0D\u0E40\u0E0A\u0E34\u0E0D!",
      instruction: "",
      targetTab: currentNavTab,
      spotlightSelector: "",
      justCompletedReward,
      justCompletedWorkshopReward
    };
  }
  updateOnboardingStepFlag(step) {
    if (!this.data.tutorialFlags) this.data.tutorialFlags = {};
    if (this.data.tutorialFlags.onboardingStep !== step) {
      this.data.tutorialFlags.onboardingStep = step;
      this.save();
    }
  }
};
var saveManager = new SaveManager();

// src/sim/test_equipment_phase3.ts
function assert(condition, message) {
  if (!condition) {
    console.error(`  \u274C FAILED: ${message}`);
    process.exit(1);
  }
  console.log(`  \u2713 ${message}`);
}
console.log("=".repeat(70));
console.log("  \u0E17\u0E14\u0E2A\u0E2D\u0E1A\u0E23\u0E30\u0E1A\u0E1A\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E40\u0E25\u0E35\u0E49\u0E22\u0E07 Phase 3: Enhance, Enchant & Salvage");
console.log("=".repeat(70));
console.log("\n\u3010 1. \u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E15\u0E32\u0E23\u0E32\u0E07\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E04\u0E27\u0E32\u0E21\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08\u0E41\u0E25\u0E30 Safety Checkpoints (+0 \u0E16\u0E36\u0E07 +12) \u3011");
assert(ENHANCE_BASE_RATES[0] === 1, "+0 -> +1 Base rate \u0E04\u0E37\u0E2D 100%");
assert(ENHANCE_BASE_RATES[1] === 1, "+1 -> +2 Base rate \u0E04\u0E37\u0E2D 100%");
assert(ENHANCE_BASE_RATES[2] === 1, "+2 -> +3 Base rate \u0E04\u0E37\u0E2D 100%");
assert(ENHANCE_BASE_RATES[3] === 0.85, "+3 -> +4 Base rate \u0E04\u0E37\u0E2D 85%");
assert(ENHANCE_BASE_RATES[4] === 0.7, "+4 -> +5 Base rate \u0E04\u0E37\u0E2D 70%");
assert(ENHANCE_BASE_RATES[5] === 0.6, "+5 -> +6 Base rate \u0E04\u0E37\u0E2D 60%");
assert(ENHANCE_BASE_RATES[6] === 0.5, "+6 -> +7 Base rate \u0E04\u0E37\u0E2D 50%");
assert(ENHANCE_BASE_RATES[7] === 0.4, "+7 -> +8 Base rate \u0E04\u0E37\u0E2D 40%");
assert(ENHANCE_BASE_RATES[8] === 0.3, "+8 -> +9 Base rate \u0E04\u0E37\u0E2D 30%");
assert(ENHANCE_BASE_RATES[9] === 0.25, "+9 -> +10 Base rate \u0E04\u0E37\u0E2D 25%");
assert(ENHANCE_BASE_RATES[10] === 0.2, "+10 -> +11 Base rate \u0E04\u0E37\u0E2D 20%");
assert(ENHANCE_BASE_RATES[11] === 0.15, "+11 -> +12 Base rate \u0E04\u0E37\u0E2D 15%");
assert(
  ENHANCE_SAFETY_CHECKPOINTS.includes(3) && ENHANCE_SAFETY_CHECKPOINTS.includes(6) && ENHANCE_SAFETY_CHECKPOINTS.includes(9),
  "Safety Checkpoints \u0E2D\u0E22\u0E39\u0E48\u0E17\u0E35\u0E48 +3, +6, +9 \u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E19\u0E40\u0E25\u0E40\u0E27\u0E25\u0E25\u0E14\u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32\u0E08\u0E38\u0E14\u0E40\u0E0B\u0E1F"
);
function createMockItem(id, rarity, enhanceLevel = 0) {
  return {
    instanceId: id,
    defId: `tpl_${id}`,
    name: `\u0E17\u0E14\u0E2A\u0E2D\u0E1A ${id}`,
    slotType: "bracelet",
    rarity,
    baseStats: { atk: 20, def: 10 },
    enhanceLevel,
    enchants: [],
    icon: "\u{1F48D}",
    description: `\u0E04\u0E33\u0E2D\u0E18\u0E34\u0E1A\u0E32\u0E22 ${id}`,
    isLocked: false,
    createdAt: Date.now()
  };
}
var testItem0 = createMockItem("item_0", "S", 0);
var cost0 = getEnhanceCostAndRate(testItem0);
assert(cost0.goldCost > 0 && cost0.stonesCost > 0, "\u0E04\u0E33\u0E19\u0E27\u0E13\u0E04\u0E48\u0E32\u0E43\u0E0A\u0E49\u0E08\u0E48\u0E32\u0E22\u0E15\u0E35\u0E1A\u0E27\u0E01\u0E23\u0E30\u0E14\u0E31\u0E1A 0 -> 1 \u0E21\u0E35\u0E04\u0E48\u0E32\u0E17\u0E2D\u0E07\u0E41\u0E25\u0E30\u0E2B\u0E34\u0E19\u0E15\u0E35\u0E1A\u0E27\u0E01");
assert(cost0.baseSuccessRate === 1, "\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08\u0E23\u0E30\u0E14\u0E31\u0E1A 0 -> 1 \u0E04\u0E37\u0E2D 100%");
var testItemMax = createMockItem("item_max", "SS", 12);
var costMax = getEnhanceCostAndRate(testItemMax);
assert(costMax.goldCost === 0 && costMax.effectiveSuccessRate === 0, "\u0E44\u0E2D\u0E40\u0E17\u0E21 +12 \u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E15\u0E35\u0E1A\u0E27\u0E01\u0E15\u0E48\u0E2D\u0E44\u0E14\u0E49 (Max Level)");
console.log("\n\u3010 2. \u0E17\u0E14\u0E2A\u0E2D\u0E1A Enhance Success \u0E41\u0E25\u0E30\u0E01\u0E32\u0E23\u0E23\u0E35\u0E40\u0E0B\u0E47\u0E15 Pity Stack \u3011");
var mockSave = JSON.parse(JSON.stringify(saveManager.getData()));
mockSave.inventory.gold = 5e5;
mockSave.inventory.enhanceStones = 100;
mockSave.inventory.arcaneDust = 100;
mockSave.inventory.accessories = {};
var itemA = createMockItem("acc_test_a", "S", 0);
itemA.pityBonusRate = 0.1;
mockSave.inventory.accessories[itemA.instanceId] = itemA;
var enhanceRes1 = equipmentManager.enhanceAccessory(itemA.instanceId, mockSave, { forceSuccess: true });
assert(enhanceRes1.success, "\u0E15\u0E35\u0E1A\u0E27\u0E01\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 (+0 -> +1)");
assert(enhanceRes1.newLevel === 1, "\u0E40\u0E25\u0E40\u0E27\u0E25\u0E43\u0E2B\u0E21\u0E48\u0E01\u0E25\u0E32\u0E22\u0E40\u0E1B\u0E47\u0E19 +1");
assert(itemA.enhanceLevel === 1, "enhanceLevel \u0E43\u0E19\u0E44\u0E2D\u0E40\u0E17\u0E21\u0E2D\u0E31\u0E1B\u0E40\u0E14\u0E15\u0E40\u0E1B\u0E47\u0E19 1");
assert(itemA.pityBonusRate === 0, "Pity bonus \u0E16\u0E39\u0E01\u0E23\u0E35\u0E40\u0E0B\u0E47\u0E15\u0E40\u0E1B\u0E47\u0E19 0 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E15\u0E35\u0E1A\u0E27\u0E01\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08");
assert(mockSave.inventory.gold < 5e5, "\u0E2B\u0E31\u0E01\u0E17\u0E2D\u0E07\u0E40\u0E23\u0E35\u0E22\u0E1A\u0E23\u0E49\u0E2D\u0E22");
assert(mockSave.inventory.enhanceStones < 100, "\u0E2B\u0E31\u0E01\u0E2B\u0E34\u0E19\u0E15\u0E35\u0E1A\u0E27\u0E01\u0E40\u0E23\u0E35\u0E22\u0E1A\u0E23\u0E49\u0E2D\u0E22");
console.log("\n\u3010 3. \u0E17\u0E14\u0E2A\u0E2D\u0E1A Safety Checkpoints (+3, +6, +9) \u0E41\u0E25\u0E30\u0E01\u0E32\u0E23\u0E25\u0E14\u0E40\u0E25\u0E40\u0E27\u0E25\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E25\u0E49\u0E21\u0E40\u0E2B\u0E25\u0E27 \u3011");
var itemCheck3 = createMockItem("acc_check_3", "A", 3);
mockSave.inventory.accessories[itemCheck3.instanceId] = itemCheck3;
var failCheck3 = equipmentManager.enhanceAccessory(itemCheck3.instanceId, mockSave, { forceFail: true });
assert(!failCheck3.success, "\u0E08\u0E33\u0E25\u0E2D\u0E07\u0E01\u0E32\u0E23\u0E15\u0E35\u0E1A\u0E27\u0E01\u0E25\u0E49\u0E21\u0E40\u0E2B\u0E25\u0E27\u0E17\u0E35\u0E48 +3");
assert(failCheck3.newLevel === 3, "Safety Checkpoint +3 \u0E17\u0E33\u0E07\u0E32\u0E19: \u0E40\u0E25\u0E40\u0E27\u0E25\u0E44\u0E21\u0E48\u0E25\u0E14\u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32 +3");
assert(failCheck3.pityBonusRate === 0.05, "\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A Pity stack +5% (+0.05) \u0E08\u0E32\u0E01\u0E04\u0E27\u0E32\u0E21\u0E25\u0E49\u0E21\u0E40\u0E2B\u0E25\u0E27");
assert(itemCheck3.pityBonusRate === 0.05, "Pity rate \u0E43\u0E19\u0E44\u0E2D\u0E40\u0E17\u0E21\u0E2A\u0E30\u0E2A\u0E21\u0E40\u0E1B\u0E47\u0E19 0.05");
var itemAt5 = createMockItem("acc_at_5", "S", 5);
mockSave.inventory.accessories[itemAt5.instanceId] = itemAt5;
var failAt5 = equipmentManager.enhanceAccessory(itemAt5.instanceId, mockSave, { forceFail: true });
assert(!failAt5.success, "\u0E08\u0E33\u0E25\u0E2D\u0E07\u0E01\u0E32\u0E23\u0E15\u0E35\u0E1A\u0E27\u0E01\u0E25\u0E49\u0E21\u0E40\u0E2B\u0E25\u0E27\u0E17\u0E35\u0E48 +5");
assert(failAt5.newLevel === 4, "\u0E40\u0E25\u0E40\u0E27\u0E25\u0E17\u0E35\u0E48 +5 \u0E25\u0E14\u0E25\u0E07\u0E21\u0E32\u0E40\u0E1B\u0E47\u0E19 +4 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E25\u0E49\u0E21\u0E40\u0E2B\u0E25\u0E27");
var itemCheck6 = createMockItem("acc_check_6", "SS", 6);
mockSave.inventory.accessories[itemCheck6.instanceId] = itemCheck6;
var failCheck6 = equipmentManager.enhanceAccessory(itemCheck6.instanceId, mockSave, { forceFail: true });
assert(failCheck6.newLevel === 6, "Safety Checkpoint +6 \u0E17\u0E33\u0E07\u0E32\u0E19: \u0E40\u0E25\u0E40\u0E27\u0E25\u0E44\u0E21\u0E48\u0E25\u0E14\u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32 +6");
var itemCheck9 = createMockItem("acc_check_9", "SS", 9);
mockSave.inventory.accessories[itemCheck9.instanceId] = itemCheck9;
var failCheck9 = equipmentManager.enhanceAccessory(itemCheck9.instanceId, mockSave, { forceFail: true });
assert(failCheck9.newLevel === 9, "Safety Checkpoint +9 \u0E17\u0E33\u0E07\u0E32\u0E19: \u0E40\u0E25\u0E40\u0E27\u0E25\u0E44\u0E21\u0E48\u0E25\u0E14\u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32 +9");
equipmentManager.enhanceAccessory(itemCheck9.instanceId, mockSave, { forceFail: true });
assert(Math.abs((itemCheck9.pityBonusRate || 0) - 0.1) < 1e-3, "Pity stack \u0E2A\u0E30\u0E2A\u0E21\u0E40\u0E1B\u0E47\u0E19 +10% \u0E2B\u0E25\u0E31\u0E07\u0E25\u0E49\u0E21\u0E40\u0E2B\u0E25\u0E27 2 \u0E04\u0E23\u0E31\u0E49\u0E07");
var costCheck9 = getEnhanceCostAndRate(itemCheck9);
assert(costCheck9.effectiveSuccessRate === costCheck9.baseSuccessRate + 0.1, "Effective rate \u0E23\u0E27\u0E21 Base rate + Pity bonus \u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07");
console.log("\n\u3010 4. \u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E19\u0E42\u0E22\u0E1A\u0E32\u0E22 No Item Destruction (\u0E44\u0E2D\u0E40\u0E17\u0E21\u0E44\u0E21\u0E48\u0E21\u0E35\u0E27\u0E31\u0E19\u0E1E\u0E31\u0E07\u0E2A\u0E39\u0E0D\u0E2B\u0E32\u0E22) \u3011");
var itemAt11 = createMockItem("acc_at_11", "SS", 11);
mockSave.inventory.accessories[itemAt11.instanceId] = itemAt11;
var failAt11 = equipmentManager.enhanceAccessory(itemAt11.instanceId, mockSave, { forceFail: true });
assert(!failAt11.success, "\u0E25\u0E49\u0E21\u0E40\u0E2B\u0E25\u0E27\u0E17\u0E35\u0E48\u0E23\u0E30\u0E14\u0E31\u0E1A +11");
assert(mockSave.inventory.accessories[itemAt11.instanceId] !== void 0, "\u0E44\u0E2D\u0E40\u0E17\u0E21\u0E22\u0E31\u0E07\u0E04\u0E07\u0E2D\u0E22\u0E39\u0E48\u0E43\u0E19\u0E04\u0E25\u0E31\u0E07 \u0E44\u0E21\u0E48\u0E16\u0E39\u0E01\u0E17\u0E33\u0E25\u0E32\u0E22");
assert(failAt11.newLevel >= 9, "\u0E40\u0E25\u0E40\u0E27\u0E25\u0E44\u0E21\u0E48\u0E15\u0E01\u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32 safety checkpoint \u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14 (+9)");
console.log("\n\u3010 5. \u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E23\u0E30\u0E1A\u0E1A\u0E25\u0E07\u0E2D\u0E32\u0E04\u0E21 (Enchant Sub-stats) \u0E41\u0E25\u0E30\u0E01\u0E0E Rank SS Max Roll \u3011");
var enchantCostB = getEnchantCost("B");
var enchantCostSS = getEnchantCost("SS");
assert(enchantCostSS.goldCost > enchantCostB.goldCost, "Rank SS \u0E43\u0E0A\u0E49 Gold \u0E2A\u0E39\u0E07\u0E01\u0E27\u0E48\u0E32 Rank B");
assert(enchantCostSS.dustCost > enchantCostB.dustCost, "Rank SS \u0E43\u0E0A\u0E49 Arcane Dust \u0E2A\u0E39\u0E07\u0E01\u0E27\u0E48\u0E32 Rank B");
for (let i = 0; i < 20; i++) {
  const affixesB = rollEnchantAffixes("B");
  assert(affixesB.length >= 1 && affixesB.length <= 2, `Rank B \u0E15\u0E49\u0E2D\u0E07\u0E44\u0E14\u0E49 1-2 \u0E41\u0E16\u0E27 (\u0E44\u0E14\u0E49 ${affixesB.length})`);
  const affixesA = rollEnchantAffixes("A");
  assert(affixesA.length >= 2 && affixesA.length <= 3, `Rank A \u0E15\u0E49\u0E2D\u0E07\u0E44\u0E14\u0E49 2-3 \u0E41\u0E16\u0E27 (\u0E44\u0E14\u0E49 ${affixesA.length})`);
  const affixesS = rollEnchantAffixes("S");
  assert(affixesS.length >= 3 && affixesS.length <= 4, `Rank S \u0E15\u0E49\u0E2D\u0E07\u0E44\u0E14\u0E49 3-4 \u0E41\u0E16\u0E27 (\u0E44\u0E14\u0E49 ${affixesS.length})`);
  const affixesSS = rollEnchantAffixes("SS");
  assert(affixesSS.length === 4, `Rank SS \u0E15\u0E49\u0E2D\u0E07\u0E44\u0E14\u0E49 4 \u0E41\u0E16\u0E27\u0E40\u0E15\u0E47\u0E21\u0E40\u0E2A\u0E21\u0E2D (\u0E44\u0E14\u0E49 ${affixesSS.length})`);
  for (const aff of affixesSS) {
    const poolEntry = ENCHANT_AFFIX_POOL.find((p) => p.name === aff.name);
    assert(poolEntry !== void 0, `\u0E1E\u0E1A\u0E2D\u0E2D\u0E1B\u0E0A\u0E31\u0E48\u0E19 ${aff.name} \u0E43\u0E19\u0E2A\u0E23\u0E30\u0E2D\u0E32\u0E04\u0E21`);
    if (poolEntry) {
      const [minVal, maxVal] = poolEntry.rollRange["SS"];
      assert(aff.value >= minVal && aff.value <= maxVal, `Rank SS \u0E2A\u0E38\u0E48\u0E21\u0E44\u0E14\u0E49\u0E43\u0E19\u0E0A\u0E48\u0E27\u0E07 [${minVal}, ${maxVal}]: ${aff.name} \u0E44\u0E14\u0E49 ${aff.value}`);
    }
  }
}
var itemToEnchant = createMockItem("acc_enchant_target", "SS", 12);
mockSave.inventory.accessories[itemToEnchant.instanceId] = itemToEnchant;
var dustBefore = mockSave.inventory.arcaneDust;
var enchantRes = equipmentManager.enchantAccessory(itemToEnchant.instanceId, mockSave);
assert(enchantRes.success, "\u0E25\u0E07\u0E2D\u0E32\u0E04\u0E21\u0E44\u0E2D\u0E40\u0E17\u0E21\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08");
assert(enchantRes.newEnchants.length === 4, "\u0E44\u0E14\u0E49 4 \u0E2D\u0E2D\u0E1B\u0E0A\u0E31\u0E48\u0E19\u0E2D\u0E32\u0E04\u0E21");
assert(itemToEnchant.enchants.length === 4, "enchants \u0E43\u0E19\u0E15\u0E31\u0E27\u0E44\u0E2D\u0E40\u0E17\u0E21\u0E2D\u0E31\u0E1B\u0E40\u0E14\u0E15\u0E41\u0E25\u0E49\u0E27");
assert(mockSave.inventory.arcaneDust < dustBefore, "\u0E2B\u0E31\u0E01 Arcane Dust \u0E40\u0E23\u0E35\u0E22\u0E1A\u0E23\u0E49\u0E2D\u0E22");
console.log("\n\u3010 6. \u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A Pet Size Synergy Affixes (\u0E04\u0E27\u0E32\u0E21\u0E40\u0E02\u0E49\u0E32\u0E01\u0E31\u0E19\u0E44\u0E14\u0E49\u0E15\u0E32\u0E21\u0E02\u0E19\u0E32\u0E14\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E1B\u0E48\u0E32) \u3011");
var sizeAffixIds = ["affix_colossus_hunter", "affix_small_bulwark", "affix_nimble_agility", "affix_gigantic_might"];
for (const id of sizeAffixIds) {
  const found = ENCHANT_AFFIX_POOL.find((p) => p.id === id);
  assert(Boolean(found && found.sizeTarget), `\u0E1E\u0E1A Pet Size Synergy Affix: ${id} \u0E21\u0E35\u0E40\u0E07\u0E37\u0E48\u0E2D\u0E19\u0E44\u0E02\u0E02\u0E19\u0E32\u0E14 ${found?.sizeTarget}`);
}
var itemSmallBonus = createMockItem("acc_small_spd", "A", 0);
itemSmallBonus.enchants = [{
  id: "nimble_agility_01",
  name: "\u0E2A\u0E23\u0E35\u0E23\u0E30\u0E04\u0E25\u0E48\u0E2D\u0E07\u0E15\u0E31\u0E27 (Nimble Agility)",
  statKey: "spd",
  sizeTarget: "S",
  value: 12,
  isPercentage: false,
  description: "\u0E2B\u0E32\u0E01\u0E1C\u0E39\u0E49\u0E2A\u0E27\u0E21\u0E43\u0E2A\u0E48\u0E40\u0E1B\u0E47\u0E19\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E02\u0E19\u0E32\u0E14\u0E40\u0E25\u0E47\u0E01 (S) \u0E40\u0E1E\u0E34\u0E48\u0E21 SPD +12"
}];
mockSave.inventory.accessories[itemSmallBonus.instanceId] = itemSmallBonus;
mockSave.ownedHeroes["rooster"] = {
  heroId: "rooster",
  preferredRow: "front",
  level: 1,
  exp: 0,
  stars: 1,
  customSkills: [],
  equippedAccessories: { bracelet: itemSmallBonus.instanceId }
};
mockSave.ownedHeroes["buffalo"] = {
  heroId: "buffalo",
  preferredRow: "front",
  level: 1,
  exp: 0,
  stars: 1,
  customSkills: [],
  equippedAccessories: { bracelet: itemSmallBonus.instanceId }
};
var statsForSmallHero = computeHeroEquippedAccessoryStats("rooster", mockSave);
assert(statsForSmallHero.spd === 12, "\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E02\u0E19\u0E32\u0E14 S (rooster) \u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E42\u0E1A\u0E19\u0E31\u0E2A +12 SPD \u0E08\u0E32\u0E01 Nimble Agility");
var statsForLargeHero = computeHeroEquippedAccessoryStats("buffalo", mockSave);
assert(!statsForLargeHero.spd, "\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E02\u0E19\u0E32\u0E14 L (buffalo) \u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E42\u0E1A\u0E19\u0E31\u0E2A SPD \u0E08\u0E32\u0E01 Nimble Agility");
var itemLargeBonus = createMockItem("acc_large_ab", "A", 0);
itemLargeBonus.enchants = [{
  id: "gigantic_might_01",
  name: "\u0E1E\u0E25\u0E31\u0E07\u0E17\u0E33\u0E25\u0E32\u0E22\u0E21\u0E2B\u0E36\u0E21\u0E32 (Gigantic Might)",
  statKey: "armorBreak",
  sizeTarget: "L",
  value: 12,
  isPercentage: true,
  description: "\u0E2B\u0E32\u0E01\u0E1C\u0E39\u0E49\u0E2A\u0E27\u0E21\u0E43\u0E2A\u0E48\u0E40\u0E1B\u0E47\u0E19\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E02\u0E19\u0E32\u0E14\u0E43\u0E2B\u0E0D\u0E48 (L) \u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30 +12%"
}];
mockSave.inventory.accessories[itemLargeBonus.instanceId] = itemLargeBonus;
mockSave.ownedHeroes["buffalo"].equippedAccessories.bracelet = itemLargeBonus.instanceId;
mockSave.ownedHeroes["rooster"].equippedAccessories.bracelet = itemLargeBonus.instanceId;
var statsLargeOnL = computeHeroEquippedAccessoryStats("buffalo", mockSave);
assert(statsLargeOnL.armorBreak === 12, "\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E02\u0E19\u0E32\u0E14 L (buffalo) \u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E42\u0E1A\u0E19\u0E31\u0E2A +12% Armor Break \u0E08\u0E32\u0E01 Gigantic Might");
var statsLargeOnS = computeHeroEquippedAccessoryStats("rooster", mockSave);
assert(!statsLargeOnS.armorBreak, "\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E02\u0E19\u0E32\u0E14 S (rooster) \u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E42\u0E1A\u0E19\u0E31\u0E2A Armor Break \u0E08\u0E32\u0E01 Gigantic Might");
var itemCombatSynergy = createMockItem("acc_combat_syn", "S", 0);
itemCombatSynergy.enchants = [
  { id: "colossus_hunter_01", name: "\u0E1E\u0E23\u0E32\u0E19\u0E25\u0E48\u0E32\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E43\u0E2B\u0E0D\u0E48", statKey: "bonusDmgAgainstSize", sizeTarget: "L", value: 15, isPercentage: true, description: "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E04\u0E27\u0E32\u0E21\u0E40\u0E2A\u0E35\u0E22\u0E2B\u0E32\u0E22\u0E15\u0E48\u0E2D\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E02\u0E19\u0E32\u0E14\u0E43\u0E2B\u0E0D\u0E48 (L) +15%" },
  { id: "small_bulwark_01", name: "\u0E40\u0E01\u0E23\u0E32\u0E30\u0E04\u0E38\u0E49\u0E21\u0E20\u0E31\u0E22\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E40\u0E25\u0E47\u0E01", statKey: "dmgRedFromSize", sizeTarget: "S", value: 10, isPercentage: true, description: "\u0E25\u0E14\u0E14\u0E32\u0E40\u0E21\u0E08\u0E17\u0E35\u0E48\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E08\u0E32\u0E01\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E02\u0E19\u0E32\u0E14\u0E40\u0E25\u0E47\u0E01 (S) \u0E25\u0E07 10%" }
];
mockSave.inventory.accessories[itemCombatSynergy.instanceId] = itemCombatSynergy;
mockSave.ownedHeroes["rooster"].equippedAccessories.bracelet = itemCombatSynergy.instanceId;
var synModsVsLarge = computeHeroSizeEnchantModifiers("rooster", "L", mockSave);
assert(Math.abs(synModsVsLarge.bonusDmgMultiplier - 1.15) < 1e-3, "\u0E04\u0E33\u0E19\u0E27\u0E13\u0E42\u0E1A\u0E19\u0E31\u0E2A\u0E15\u0E35\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E44\u0E0B\u0E2A\u0E4C\u0E43\u0E2B\u0E0D\u0E48 x1.15 (+15%) \u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07");
var synModsFromSmall = computeHeroSizeEnchantModifiers("rooster", "S", mockSave);
assert(Math.abs(synModsFromSmall.damageReductionMultiplier - 0.9) < 1e-3, "\u0E04\u0E33\u0E19\u0E27\u0E13\u0E25\u0E14\u0E04\u0E27\u0E32\u0E21\u0E40\u0E2A\u0E35\u0E22\u0E2B\u0E32\u0E22\u0E08\u0E32\u0E01\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E44\u0E0B\u0E2A\u0E4C\u0E40\u0E25\u0E47\u0E01 x0.90 (-10%) \u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07");
console.log("\n\u3010 7. \u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E01\u0E32\u0E23\u0E22\u0E48\u0E2D\u0E22\u0E2A\u0E25\u0E32\u0E22\u0E44\u0E2D\u0E40\u0E17\u0E21 (Salvage System) \u0E41\u0E25\u0E30\u0E01\u0E32\u0E23\u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E19\u0E44\u0E2D\u0E40\u0E17\u0E21\u0E25\u0E47\u0E2D\u0E01 \u3011");
var itemBaseS = createMockItem("acc_salvage_base", "S", 0);
var yieldBaseS = getSalvageYield(itemBaseS);
assert(yieldBaseS.gold > 0 && yieldBaseS.arcaneDust > 0, "\u0E22\u0E48\u0E2D\u0E22 Rank S +0 \u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A Gold \u0E41\u0E25\u0E30 Arcane Dust");
var itemEnhancedS = createMockItem("acc_salvage_plus6", "S", 6);
var yieldPlus6 = getSalvageYield(itemEnhancedS);
assert(yieldPlus6.enhanceStones > yieldBaseS.enhanceStones, "\u0E44\u0E2D\u0E40\u0E17\u0E21\u0E17\u0E35\u0E48\u0E15\u0E35\u0E1A\u0E27\u0E01\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E2B\u0E34\u0E19\u0E15\u0E35\u0E1A\u0E27\u0E01\u0E04\u0E37\u0E19\u0E1E\u0E34\u0E40\u0E28\u0E29\u0E15\u0E32\u0E21\u0E40\u0E25\u0E40\u0E27\u0E25\u0E1A\u0E27\u0E01");
assert(yieldPlus6.gold > yieldBaseS.gold, "\u0E44\u0E2D\u0E40\u0E17\u0E21\u0E17\u0E35\u0E48\u0E15\u0E35\u0E1A\u0E27\u0E01\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E17\u0E2D\u0E07\u0E04\u0E37\u0E19\u0E1E\u0E34\u0E40\u0E28\u0E29\u0E15\u0E32\u0E21\u0E40\u0E25\u0E40\u0E27\u0E25\u0E1A\u0E27\u0E01");
var lockedItem = createMockItem("acc_locked_item", "SS", 5);
lockedItem.isLocked = true;
mockSave.inventory.accessories[lockedItem.instanceId] = lockedItem;
assert(lockedItem.isLocked === true, "\u0E44\u0E2D\u0E40\u0E17\u0E21\u0E23\u0E30\u0E1A\u0E38\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E25\u0E47\u0E2D\u0E01 isLocked: true");
var salvageLockedRes = equipmentManager.salvageAccessory(lockedItem.instanceId, mockSave);
assert(!salvageLockedRes.success, "\u0E1B\u0E0F\u0E34\u0E40\u0E2A\u0E18\u0E01\u0E32\u0E23\u0E22\u0E48\u0E2D\u0E22\u0E44\u0E2D\u0E40\u0E17\u0E21\u0E17\u0E35\u0E48\u0E15\u0E34\u0E14\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E25\u0E47\u0E2D\u0E01 \u{1F512}");
assert(mockSave.inventory.accessories[lockedItem.instanceId] !== void 0, "\u0E44\u0E2D\u0E40\u0E17\u0E21\u0E25\u0E47\u0E2D\u0E01\u0E22\u0E31\u0E07\u0E1B\u0E25\u0E2D\u0E14\u0E20\u0E31\u0E22\u0E43\u0E19\u0E04\u0E25\u0E31\u0E07");
var equippedItem = createMockItem("acc_equipped_item", "S", 3);
mockSave.inventory.accessories[equippedItem.instanceId] = equippedItem;
var testHeroId = Object.keys(mockSave.ownedHeroes)[0] || "rooster";
if (!mockSave.ownedHeroes[testHeroId]) {
  mockSave.ownedHeroes[testHeroId] = {
    heroId: testHeroId,
    preferredRow: "front",
    level: 1,
    exp: 0,
    stars: 1,
    customSkills: [],
    equippedAccessories: {}
  };
}
if (!mockSave.ownedHeroes[testHeroId].equippedAccessories) {
  mockSave.ownedHeroes[testHeroId].equippedAccessories = {};
}
mockSave.ownedHeroes[testHeroId].equippedAccessories.bracelet = equippedItem.instanceId;
var goldBeforeSalvage = mockSave.inventory.gold;
var stonesBeforeSalvage = mockSave.inventory.enhanceStones;
var salvageEquippedRes = equipmentManager.salvageAccessory(equippedItem.instanceId, mockSave);
assert(salvageEquippedRes.success, "\u0E22\u0E48\u0E2D\u0E22\u0E44\u0E2D\u0E40\u0E17\u0E21\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08");
assert(mockSave.inventory.accessories[equippedItem.instanceId] === void 0, "\u0E44\u0E2D\u0E40\u0E17\u0E21\u0E16\u0E39\u0E01\u0E25\u0E1A\u0E2D\u0E2D\u0E01\u0E08\u0E32\u0E01\u0E04\u0E25\u0E31\u0E07\u0E41\u0E25\u0E49\u0E27");
assert(mockSave.ownedHeroes[testHeroId].equippedAccessories?.bracelet === void 0, "\u0E16\u0E2D\u0E14\u0E44\u0E2D\u0E40\u0E17\u0E21\u0E2D\u0E2D\u0E01\u0E08\u0E32\u0E01\u0E15\u0E31\u0E27\u0E2E\u0E35\u0E42\u0E23\u0E48\u0E2D\u0E31\u0E15\u0E42\u0E19\u0E21\u0E31\u0E15\u0E34\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E22\u0E48\u0E2D\u0E22\u0E2A\u0E25\u0E32\u0E22");
assert(mockSave.inventory.gold > goldBeforeSalvage, "\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E40\u0E07\u0E34\u0E19\u0E17\u0E2D\u0E07\u0E08\u0E32\u0E01\u0E01\u0E32\u0E23\u0E22\u0E48\u0E2D\u0E22\u0E2A\u0E25\u0E32\u0E22");
assert(mockSave.inventory.enhanceStones > stonesBeforeSalvage, "\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E2B\u0E34\u0E19\u0E15\u0E35\u0E1A\u0E27\u0E01\u0E04\u0E37\u0E19\u0E08\u0E32\u0E01\u0E01\u0E32\u0E23\u0E22\u0E48\u0E2D\u0E22\u0E2A\u0E25\u0E32\u0E22");
console.log("\n\u3010 8. \u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E01\u0E32\u0E23\u0E22\u0E48\u0E2D\u0E22\u0E2A\u0E25\u0E32\u0E22\u0E41\u0E1A\u0E1A\u0E01\u0E25\u0E38\u0E48\u0E21 (Batch Salvage) \u3011");
var batchItem1 = createMockItem("batch_1", "B", 0);
var batchItem2 = createMockItem("batch_2", "B", 1);
var batchItem3 = createMockItem("batch_3", "A", 0);
var batchLocked = createMockItem("batch_locked", "S", 0);
batchLocked.isLocked = true;
mockSave.inventory.accessories[batchItem1.instanceId] = batchItem1;
mockSave.inventory.accessories[batchItem2.instanceId] = batchItem2;
mockSave.inventory.accessories[batchItem3.instanceId] = batchItem3;
mockSave.inventory.accessories[batchLocked.instanceId] = batchLocked;
var batchIds = [batchItem1.instanceId, batchItem2.instanceId, batchItem3.instanceId, batchLocked.instanceId];
var batchRes = equipmentManager.batchSalvageAccessories(batchIds, mockSave);
assert(batchRes.salvagedCount === 3, `\u0E22\u0E48\u0E2D\u0E22\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 3 \u0E0A\u0E34\u0E49\u0E19 (\u0E08\u0E32\u0E01\u0E17\u0E35\u0E48\u0E2A\u0E48\u0E07\u0E44\u0E1B 4 \u0E0A\u0E34\u0E49\u0E19)`);
assert(batchRes.skippedLockedCount === 1, `\u0E02\u0E49\u0E32\u0E21\u0E44\u0E2D\u0E40\u0E17\u0E21\u0E25\u0E47\u0E2D\u0E01 1 \u0E0A\u0E34\u0E49\u0E19\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E1B\u0E25\u0E2D\u0E14\u0E20\u0E31\u0E22`);
assert(batchRes.totalYield.gold > 0, "\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E17\u0E2D\u0E07\u0E23\u0E27\u0E21\u0E08\u0E32\u0E01\u0E01\u0E32\u0E23\u0E22\u0E48\u0E2D\u0E22\u0E41\u0E1A\u0E1A\u0E01\u0E25\u0E38\u0E48\u0E21");
assert(mockSave.inventory.accessories[batchLocked.instanceId] !== void 0, "\u0E44\u0E2D\u0E40\u0E17\u0E21\u0E25\u0E47\u0E2D\u0E01\u0E22\u0E31\u0E07\u0E2D\u0E22\u0E39\u0E48\u0E43\u0E19\u0E04\u0E25\u0E31\u0E07\u0E2B\u0E25\u0E31\u0E07 Batch Salvage");
assert(mockSave.inventory.accessories[batchItem1.instanceId] === void 0, "\u0E44\u0E2D\u0E40\u0E17\u0E21 1 \u0E16\u0E39\u0E01\u0E22\u0E48\u0E2D\u0E22\u0E41\u0E25\u0E49\u0E27");
assert(mockSave.inventory.accessories[batchItem2.instanceId] === void 0, "\u0E44\u0E2D\u0E40\u0E17\u0E21 2 \u0E16\u0E39\u0E01\u0E22\u0E48\u0E2D\u0E22\u0E41\u0E25\u0E49\u0E27");
assert(mockSave.inventory.accessories[batchItem3.instanceId] === void 0, "\u0E44\u0E2D\u0E40\u0E17\u0E21 3 \u0E16\u0E39\u0E01\u0E22\u0E48\u0E2D\u0E22\u0E41\u0E25\u0E49\u0E27");
console.log("\n" + "=".repeat(70));
console.log("  \u{1F389} \u0E1C\u0E25\u0E01\u0E32\u0E23\u0E17\u0E14\u0E2A\u0E2D\u0E1A Phase 3 \u0E1C\u0E48\u0E32\u0E19\u0E17\u0E38\u0E01\u0E2B\u0E31\u0E27\u0E02\u0E49\u0E2D\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E2A\u0E21\u0E1A\u0E39\u0E23\u0E13\u0E4C\u0E41\u0E1A\u0E1A 100%!");
console.log("=".repeat(70));
