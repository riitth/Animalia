// src/sim/test_sprite_studio_scroll.ts
import assert from "node:assert/strict";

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
      id: "mammoth",
      name: "\u0E41\u0E21\u0E21\u0E21\u0E2D\u0E18",
      rarity: "S",
      element: "psychic",
      archetype: "DEF",
      role: "Tank",
      str: 41,
      agi: 44,
      sta: 86,
      signatureName: "\u0E21\u0E2B\u0E32\u0E04\u0E25\u0E37\u0E48\u0E19\u0E07\u0E32\u0E0A\u0E49\u0E32\u0E07\u0E08\u0E34\u0E15\u0E2A\u0E30\u0E17\u0E49\u0E32\u0E19",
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
      tribe: "beast"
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
    }
  ]
};

// src/data/enemies.json
var enemies_default = {
  enemies: [
    {
      id: "void_thornvine",
      name: "\u0E40\u0E16\u0E32\u0E27\u0E31\u0E25\u0E22\u0E4C\u0E17\u0E21\u0E34\u0E2C\u0E01\u0E25\u0E37\u0E19\u0E0A\u0E35\u0E1E",
      rarity: "B",
      element: "plant",
      archetype: "ATK",
      role: "Striker",
      str: 61,
      agi: 40,
      sta: 31,
      signatureName: "\u0E41\u0E2A\u0E49\u0E17\u0E21\u0E34\u0E2C\u0E2A\u0E39\u0E1A\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13",
      signatureEffect: {
        type: "lifesteal_pct",
        value: 0.2
      },
      ability: {
        id: "matter_absorbing_vine",
        name: "\u0E40\u0E16\u0E32\u0E27\u0E31\u0E25\u0E22\u0E4C\u0E14\u0E39\u0E14\u0E01\u0E25\u0E37\u0E19\u0E21\u0E27\u0E25\u0E2A\u0E32\u0E23",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E42\u0E14\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E14\u0E39\u0E14\u0E0B\u0E31\u0E1A\u0E1E\u0E25\u0E31\u0E07\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 4% Max HP \u0E41\u0E25\u0E30\u0E15\u0E31\u0E14 SP \u0E28\u0E31\u0E15\u0E23\u0E39 -4 \u0E41\u0E15\u0E49\u0E21",
        procChance: 0.6
      },
      defaultSkills: [
        "plant_s",
        "plant_m1",
        "martial_s",
        "trick_s"
      ],
      preferredRow: "front",
      backlineChance: 0.15,
      tribe: "spirit"
    },
    {
      id: "toxic_sporeling",
      name: "\u0E2A\u0E1B\u0E2D\u0E23\u0E4C\u0E40\u0E2B\u0E47\u0E14\u0E1E\u0E34\u0E29\u0E04\u0E25\u0E31\u0E48\u0E07",
      rarity: "B",
      element: "poison",
      archetype: "BAL",
      role: "Controller",
      str: 47,
      agi: 42,
      sta: 42,
      signatureName: "\u0E23\u0E30\u0E40\u0E1A\u0E34\u0E14\u0E2A\u0E1B\u0E2D\u0E23\u0E4C\u0E17\u0E21\u0E34\u0E2C",
      signatureEffect: {
        type: "poison",
        duration: 2,
        chance: 0.7
      },
      ability: {
        id: "spore_dispersion",
        name: "\u0E25\u0E30\u0E2D\u0E2D\u0E07\u0E2A\u0E1B\u0E2D\u0E23\u0E4C\u0E41\u0E1E\u0E23\u0E48\u0E40\u0E0A\u0E37\u0E49\u0E2D",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E25\u0E30\u0E2D\u0E2D\u0E07\u0E1E\u0E34\u0E29\u0E2A\u0E30\u0E17\u0E49\u0E2D\u0E19\u0E43\u0E2A\u0E48\u0E1C\u0E39\u0E49\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E17\u0E33\u0E43\u0E2B\u0E49\u0E15\u0E34\u0E14\u0E1E\u0E34\u0E29 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)",
        procChance: 0.65
      },
      defaultSkills: [
        "poison_s",
        "poison_m1",
        "trick_s",
        "earth_s"
      ],
      preferredRow: "mid",
      backlineChance: 0.4,
      tribe: "spirit"
    },
    {
      id: "putrid_slime",
      name: "\u0E2A\u0E44\u0E25\u0E21\u0E4C\u0E42\u0E04\u0E25\u0E19\u0E40\u0E19\u0E48\u0E32\u0E40\u0E1B\u0E37\u0E48\u0E2D\u0E22",
      rarity: "B",
      element: "earth",
      archetype: "DEF",
      role: "Tank",
      str: 32,
      agi: 35,
      sta: 65,
      signatureName: "\u0E04\u0E25\u0E37\u0E48\u0E19\u0E42\u0E04\u0E25\u0E19\u0E14\u0E39\u0E14\u0E17\u0E25\u0E32\u0E22\u0E17\u0E31\u0E1E",
      signatureEffect: {
        type: "slow",
        duration: 2,
        chance: 0.65
      },
      ability: {
        id: "viscous_elastic_body",
        name: "\u0E01\u0E32\u0E22\u0E40\u0E19\u0E37\u0E49\u0E2D\u0E2B\u0E22\u0E38\u0E48\u0E19\u0E15\u0E31\u0E27\u0E14\u0E39\u0E14\u0E0B\u0E31\u0E1A\u0E41\u0E23\u0E07",
        description: "\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A Block Rate +10% \u0E41\u0E25\u0E30\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E25\u0E14\u0E04\u0E27\u0E32\u0E21\u0E40\u0E2A\u0E35\u0E22\u0E2B\u0E32\u0E22\u0E17\u0E35\u0E48\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E25\u0E07 20%",
        procChance: 0.6
      },
      defaultSkills: [
        "earth_s",
        "earth_m2",
        "martial_s",
        "trick_s"
      ],
      preferredRow: "front",
      backlineChance: 0.05,
      tribe: "spirit"
    },
    {
      id: "mist_droplet_blob",
      name: "\u0E1A\u0E25\u0E47\u0E2D\u0E1A\u0E2B\u0E22\u0E14\u0E19\u0E49\u0E33\u0E2B\u0E21\u0E2D\u0E01\u0E21\u0E32\u0E22\u0E32",
      rarity: "B",
      element: "water",
      archetype: "BAL",
      role: "Supporter",
      str: 44,
      agi: 44,
      sta: 44,
      signatureName: "\u0E21\u0E48\u0E32\u0E19\u0E25\u0E30\u0E2D\u0E2D\u0E07\u0E19\u0E49\u0E33\u0E25\u0E27\u0E07\u0E15\u0E32",
      signatureEffect: {
        type: "regen_pct",
        value: 0.08,
        duration: 2
      },
      ability: {
        id: "cleansing_water_mist",
        name: "\u0E44\u0E2D\u0E19\u0E49\u0E33\u0E0A\u0E33\u0E23\u0E30\u0E25\u0E49\u0E32\u0E07\u0E08\u0E34\u0E15",
        description: "\u0E15\u0E49\u0E19\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 5% Max HP \u0E41\u0E25\u0E30\u0E40\u0E1E\u0E34\u0E48\u0E21 FLEE +15 (1 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)",
        procChance: 0.6
      },
      defaultSkills: [
        "water_s",
        "water_m1",
        "medical_s",
        "trick_s"
      ],
      preferredRow: "back",
      backlineChance: 0.25,
      tribe: "aquatic"
    },
    {
      id: "cursed_wisp",
      name: "\u0E27\u0E34\u0E2A\u0E1B\u0E4C\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13\u0E41\u0E04\u0E49\u0E19",
      rarity: "B",
      element: "fire",
      archetype: "SPD",
      role: "Assassin",
      str: 42,
      agi: 50,
      sta: 39,
      signatureName: "\u0E40\u0E1B\u0E25\u0E27\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E19\u0E23\u0E01\u0E32\u0E17\u0E25\u0E32\u0E22\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13",
      signatureEffect: {
        type: "burn",
        duration: 2,
        chance: 0.7
      },
      ability: {
        id: "floating_spark",
        name: "\u0E1B\u0E23\u0E30\u0E01\u0E32\u0E22\u0E44\u0E1F\u0E25\u0E48\u0E2D\u0E07\u0E25\u0E2D\u0E22",
        description: "CRI Rate +10% \u0E04\u0E07\u0E17\u0E35\u0E48 \u0E41\u0E25\u0E30\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E15\u0E35\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 70% \u0E17\u0E33\u0E43\u0E2B\u0E49\u0E28\u0E31\u0E15\u0E23\u0E39\u0E15\u0E34\u0E14\u0E40\u0E1C\u0E32\u0E44\u0E2B\u0E21\u0E49 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)",
        procChance: 0.7
      },
      defaultSkills: [
        "fire_s",
        "fire_m1",
        "trick_s",
        "martial_s"
      ],
      preferredRow: "mid",
      backlineChance: 0.6,
      tribe: "spirit"
    },
    {
      id: "anomalous_rockling",
      name: "\u0E1C\u0E25\u0E36\u0E01\u0E2B\u0E34\u0E19\u0E04\u0E2D\u0E23\u0E4C\u0E41\u0E1B\u0E23\u0E1B\u0E23\u0E27\u0E19",
      rarity: "B",
      element: "earth",
      archetype: "DEF",
      role: "Tank",
      str: 35,
      agi: 31,
      sta: 66,
      signatureName: "\u0E1B\u0E23\u0E32\u0E01\u0E32\u0E23\u0E28\u0E34\u0E25\u0E32\u0E01\u0E25\u0E37\u0E19\u0E1E\u0E25\u0E31\u0E07",
      signatureEffect: {
        type: "shield",
        value: 0.25,
        duration: 2
      },
      ability: {
        id: "resonance_rock_armor",
        name: "\u0E40\u0E01\u0E25\u0E47\u0E14\u0E2B\u0E34\u0E19\u0E2A\u0E30\u0E17\u0E49\u0E2D\u0E19\u0E04\u0E25\u0E37\u0E48\u0E19",
        description: "\u0E25\u0E14\u0E14\u0E32\u0E40\u0E21\u0E08 5% \u0E04\u0E07\u0E17\u0E35\u0E48 \u0E41\u0E25\u0E30\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E2A\u0E30\u0E17\u0E49\u0E2D\u0E19\u0E14\u0E32\u0E40\u0E21\u0E08\u0E01\u0E25\u0E31\u0E1A 15%",
        procChance: 0.6
      },
      defaultSkills: [
        "earth_s",
        "earth_m2",
        "martial_s",
        "catalyst_s"
      ],
      preferredRow: "front",
      backlineChance: 0.05,
      tribe: "spirit"
    },
    {
      id: "phantom_mandrake",
      name: "\u0E41\u0E21\u0E19\u0E40\u0E14\u0E23\u0E01\u0E1E\u0E23\u0E32\u0E22\u0E2B\u0E27\u0E35\u0E14\u0E2B\u0E27\u0E34\u0E27",
      rarity: "B",
      element: "plant",
      archetype: "BAL",
      role: "Controller",
      str: 44,
      agi: 46,
      sta: 42,
      signatureName: "\u0E40\u0E2A\u0E35\u0E22\u0E07\u0E01\u0E23\u0E35\u0E14\u0E23\u0E49\u0E2D\u0E07\u0E17\u0E25\u0E32\u0E22\u0E1B\u0E23\u0E30\u0E2A\u0E32\u0E17",
      signatureEffect: {
        type: "confusion",
        duration: 2,
        chance: 0.6
      },
      ability: {
        id: "haunting_resonator",
        name: "\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E2A\u0E35\u0E22\u0E07\u0E2B\u0E25\u0E2D\u0E19\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E17\u0E33\u0E43\u0E2B\u0E49\u0E28\u0E31\u0E15\u0E23\u0E39\u0E15\u0E34\u0E14\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E2A\u0E31\u0E1A\u0E2A\u0E19 (1 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E2B\u0E23\u0E37\u0E2D\u0E2A\u0E15\u0E31\u0E19 (1 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)",
        procChance: 0.55
      },
      defaultSkills: [
        "plant_s",
        "plant_m1",
        "secret_s",
        "trick_s"
      ],
      preferredRow: "mid",
      backlineChance: 0.45,
      tribe: "spirit"
    },
    {
      id: "shadow_parasite",
      name: "\u0E1B\u0E23\u0E2A\u0E34\u0E15\u0E14\u0E39\u0E14\u0E40\u0E07\u0E32",
      rarity: "B",
      element: "dark",
      archetype: "SPD",
      role: "Assassin",
      str: 46,
      agi: 48,
      sta: 38,
      signatureName: "\u0E2B\u0E19\u0E32\u0E21\u0E17\u0E21\u0E34\u0E2C\u0E17\u0E30\u0E25\u0E27\u0E07\u0E08\u0E38\u0E14\u0E15\u0E32\u0E22",
      signatureEffect: {
        type: "blind",
        duration: 2,
        chance: 0.65
      },
      ability: {
        id: "shadow_infiltration",
        name: "\u0E41\u0E17\u0E23\u0E01\u0E0B\u0E36\u0E21\u0E43\u0E15\u0E49\u0E40\u0E07\u0E32",
        description: "\u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30 AB +15% \u0E41\u0E25\u0E30\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E17\u0E33\u0E43\u0E2B\u0E49\u0E28\u0E31\u0E15\u0E23\u0E39\u0E15\u0E34\u0E14\u0E15\u0E32\u0E1A\u0E2D\u0E14 (1 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)",
        procChance: 0.6
      },
      defaultSkills: [
        "dark_s",
        "dark_m1",
        "trick_s",
        "martial_s"
      ],
      preferredRow: "mid",
      backlineChance: 0.6,
      tribe: "insect"
    },
    {
      id: "caustic_acid_jelly",
      name: "\u0E40\u0E08\u0E25\u0E25\u0E35\u0E48\u0E01\u0E23\u0E14\u0E01\u0E31\u0E14\u0E01\u0E23\u0E48\u0E2D\u0E19",
      rarity: "B",
      element: "poison",
      archetype: "ATK",
      role: "Striker",
      str: 60,
      agi: 39,
      sta: 33,
      signatureName: "\u0E21\u0E2B\u0E32\u0E04\u0E25\u0E37\u0E48\u0E19\u0E01\u0E23\u0E14\u0E25\u0E30\u0E25\u0E32\u0E22\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13",
      signatureEffect: {
        type: "vulnerable",
        duration: 2,
        chance: 0.7
      },
      ability: {
        id: "armor_melting_bile",
        name: "\u0E19\u0E49\u0E33\u0E22\u0E48\u0E2D\u0E22\u0E25\u0E30\u0E25\u0E32\u0E22\u0E40\u0E01\u0E23\u0E32\u0E30",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35\u0E42\u0E14\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 65% \u0E25\u0E14 DEF \u0E28\u0E31\u0E15\u0E23\u0E39\u0E25\u0E07 20% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E15\u0E34\u0E14\u0E40\u0E1B\u0E23\u0E32\u0E30\u0E1A\u0E32\u0E07 (1 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)",
        procChance: 0.65
      },
      defaultSkills: [
        "poison_s",
        "poison_m1",
        "trick_m1",
        "martial_s"
      ],
      preferredRow: "front",
      backlineChance: 0.15,
      tribe: "aquatic"
    },
    {
      id: "gale_swarm_orb",
      name: "\u0E25\u0E39\u0E01\u0E41\u0E01\u0E49\u0E27\u0E27\u0E32\u0E22\u0E38\u0E09\u0E27\u0E31\u0E14\u0E40\u0E09\u0E27\u0E35\u0E22\u0E19",
      rarity: "B",
      element: "wind",
      archetype: "SPD",
      role: "Assassin",
      str: 40,
      agi: 54,
      sta: 37,
      signatureName: "\u0E1E\u0E32\u0E22\u0E38\u0E21\u0E35\u0E14\u0E2A\u0E32\u0E22\u0E25\u0E21\u0E23\u0E49\u0E2D\u0E22\u0E17\u0E34\u0E28",
      signatureEffect: {
        type: "bleed",
        duration: 2,
        chance: 0.65
      },
      ability: {
        id: "razor_wind_core",
        name: "\u0E01\u0E23\u0E30\u0E41\u0E2A\u0E25\u0E21\u0E2B\u0E21\u0E38\u0E19\u0E40\u0E09\u0E37\u0E2D\u0E19\u0E40\u0E19\u0E37\u0E49\u0E2D",
        description: "SPD +8 \u0E2B\u0E19\u0E48\u0E27\u0E22\u0E04\u0E07\u0E17\u0E35\u0E48 \u0E41\u0E25\u0E30\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 60% \u0E01\u0E23\u0E35\u0E14\u0E41\u0E1C\u0E25\u0E40\u0E25\u0E37\u0E2D\u0E14\u0E44\u0E2B\u0E25 (Bleed 2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)",
        procChance: 0.6
      },
      defaultSkills: [
        "wind_s",
        "wind_m1",
        "martial_s",
        "trick_s"
      ],
      preferredRow: "mid",
      backlineChance: 0.6,
      tribe: "spirit"
    },
    {
      id: "void_coral_golem",
      name: "\u0E42\u0E01\u0E40\u0E25\u0E21\u0E1B\u0E30\u0E01\u0E32\u0E23\u0E31\u0E07 Void",
      rarity: "B",
      element: "water",
      archetype: "VOID_DEF",
      role: "Tank",
      str: 36,
      agi: 34,
      sta: 68,
      signatureName: "\u0E1B\u0E23\u0E32\u0E01\u0E32\u0E23\u0E1B\u0E30\u0E01\u0E32\u0E23\u0E31\u0E07\u0E27\u0E2D\u0E22\u0E14\u0E4C",
      signatureEffect: {
        type: "shield",
        value: 0.22,
        duration: 2
      },
      ability: {
        id: "coral_fortress_shell",
        name: "\u0E40\u0E01\u0E23\u0E32\u0E30\u0E2B\u0E34\u0E19\u0E1B\u0E30\u0E01\u0E32\u0E23\u0E31\u0E07\u0E2A\u0E21\u0E38\u0E17\u0E23",
        description: "BLOCK +10% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 45% \u0E25\u0E14\u0E14\u0E32\u0E40\u0E21\u0E08\u0E17\u0E35\u0E48\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E25\u0E07 15% \u0E41\u0E25\u0E30\u0E2A\u0E30\u0E17\u0E49\u0E2D\u0E19\u0E2A\u0E16\u0E32\u0E19\u0E30 [\u0E0A\u0E49\u0E32] 1 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19"
      },
      defaultSkills: [
        "water_s",
        "water_m1",
        "defense_s",
        "defense_m1"
      ],
      preferredRow: "front",
      backlineChance: 0,
      tribe: "aquatic"
    },
    {
      id: "abyssal_leech",
      name: "\u0E1B\u0E25\u0E34\u0E07\u0E01\u0E49\u0E19\u0E1A\u0E36\u0E49\u0E07\u0E14\u0E39\u0E14\u0E42\u0E25\u0E2B\u0E34\u0E15 Void",
      rarity: "B",
      element: "dark",
      archetype: "VOID_SPD",
      role: "Assassin",
      str: 54,
      agi: 50,
      sta: 34,
      signatureName: "\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E1B\u0E25\u0E34\u0E07\u0E2A\u0E39\u0E1A\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13",
      signatureEffect: {
        type: "bleed",
        duration: 2
      },
      ability: {
        id: "abyssal_blood_siphon",
        name: "\u0E14\u0E39\u0E14\u0E0B\u0E31\u0E1A\u0E42\u0E25\u0E2B\u0E34\u0E15\u0E01\u0E49\u0E19\u0E40\u0E2B\u0E27",
        description: "\u0E14\u0E39\u0E14\u0E40\u0E25\u0E37\u0E2D\u0E14 +18% \u0E02\u0E2D\u0E07\u0E14\u0E32\u0E40\u0E21\u0E08\u0E17\u0E35\u0E48\u0E17\u0E33\u0E44\u0E14\u0E49 \u0E41\u0E25\u0E30\u0E42\u0E08\u0E21\u0E15\u0E35\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 35% \u0E15\u0E31\u0E14 SP \u0E40\u0E1B\u0E49\u0E32\u0E2B\u0E21\u0E32\u0E22 -8"
      },
      defaultSkills: [
        "dark_s",
        "dark_m1",
        "poison_s",
        "trick_s"
      ],
      preferredRow: "back",
      backlineChance: 0.7,
      tribe: "aquatic"
    },
    {
      id: "siren_jelly",
      name: "\u0E41\u0E21\u0E07\u0E01\u0E30\u0E1E\u0E23\u0E38\u0E19\u0E44\u0E0B\u0E40\u0E23\u0E19 Void",
      rarity: "B",
      element: "poison",
      archetype: "VOID_BAL",
      role: "Controller",
      str: 44,
      agi: 48,
      sta: 47,
      signatureName: "\u0E1E\u0E34\u0E29\u0E40\u0E22\u0E49\u0E32\u0E22\u0E27\u0E19\u0E41\u0E2B\u0E48\u0E07\u0E17\u0E49\u0E2D\u0E07\u0E17\u0E30\u0E40\u0E25",
      signatureEffect: {
        type: "poison",
        duration: 3
      },
      ability: {
        id: "siren_toxin_veil",
        name: "\u0E21\u0E48\u0E32\u0E19\u0E1E\u0E34\u0E29\u0E25\u0E27\u0E07\u0E15\u0E32\u0E44\u0E0B\u0E40\u0E23\u0E19",
        description: "FLEE +10 \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 45% \u0E17\u0E33\u0E43\u0E2B\u0E49\u0E1C\u0E39\u0E49\u0E42\u0E08\u0E21\u0E15\u0E35\u0E15\u0E34\u0E14\u0E1E\u0E34\u0E29 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E2B\u0E23\u0E37\u0E2D\u0E15\u0E32\u0E1A\u0E2D\u0E14 (1 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
      },
      defaultSkills: [
        "poison_s",
        "poison_m1",
        "trick_s",
        "trick_m1"
      ],
      preferredRow: "mid",
      backlineChance: 0.55,
      tribe: "aquatic"
    },
    {
      id: "storm_barnacle",
      name: "\u0E40\u0E1E\u0E23\u0E35\u0E22\u0E07\u0E1E\u0E32\u0E22\u0E38\u0E04\u0E25\u0E31\u0E48\u0E07 Void",
      rarity: "A",
      element: "lightning",
      archetype: "VOID_DEF",
      role: "Tank",
      str: 42,
      agi: 35,
      sta: 71,
      signatureName: "\u0E40\u0E01\u0E23\u0E32\u0E30\u0E1B\u0E23\u0E30\u0E08\u0E38\u0E44\u0E1F\u0E1F\u0E49\u0E32\u0E2A\u0E21\u0E38\u0E17\u0E23",
      signatureEffect: {
        type: "paralysis",
        duration: 2
      },
      ability: {
        id: "barnacle_static_carapace",
        name: "\u0E40\u0E1B\u0E25\u0E37\u0E2D\u0E01\u0E40\u0E1E\u0E23\u0E35\u0E22\u0E07\u0E2A\u0E16\u0E34\u0E15\u0E44\u0E1F\u0E1F\u0E49\u0E32",
        description: "BLOCK +12% \xB7 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E16\u0E39\u0E01\u0E42\u0E08\u0E21\u0E15\u0E35 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 45% \u0E2A\u0E30\u0E17\u0E49\u0E2D\u0E19\u0E44\u0E1F\u0E1F\u0E49\u0E32\u0E0A\u0E47\u0E2D\u0E15\u0E17\u0E33\u0E43\u0E2B\u0E49\u0E1C\u0E39\u0E49\u0E42\u0E08\u0E21\u0E15\u0E35\u0E15\u0E34\u0E14\u0E2D\u0E31\u0E21\u0E1E\u0E32\u0E15 (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19) \u0E41\u0E25\u0E30\u0E15\u0E31\u0E14\u0E40\u0E01\u0E08 -6"
      },
      defaultSkills: [
        "lightning_s",
        "lightning_m1",
        "defense_s",
        "defense_m2"
      ],
      preferredRow: "front",
      backlineChance: 0,
      tribe: "aquatic"
    },
    {
      id: "frost_sea_urchin",
      name: "\u0E40\u0E21\u0E48\u0E19\u0E17\u0E30\u0E40\u0E25\u0E2B\u0E19\u0E32\u0E21\u0E40\u0E2B\u0E21\u0E31\u0E19\u0E15\u0E4C Void",
      rarity: "A",
      element: "ice",
      archetype: "VOID_ATK",
      role: "Striker",
      str: 64,
      agi: 42,
      sta: 39,
      signatureName: "\u0E1E\u0E32\u0E22\u0E38\u0E2B\u0E19\u0E32\u0E21\u0E19\u0E49\u0E33\u0E41\u0E02\u0E47\u0E07\u0E1A\u0E32\u0E14\u0E25\u0E36\u0E01",
      signatureEffect: {
        type: "slow",
        duration: 2
      },
      ability: {
        id: "frost_spine_chill",
        name: "\u0E2B\u0E19\u0E32\u0E21\u0E40\u0E22\u0E37\u0E2D\u0E01\u0E41\u0E02\u0E47\u0E07\u0E17\u0E34\u0E48\u0E21\u0E41\u0E17\u0E07",
        description: "\u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30 (Armor Break) +12% \xB7 \u0E42\u0E08\u0E21\u0E15\u0E35\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 40% \u0E17\u0E33\u0E43\u0E2B\u0E49\u0E40\u0E1B\u0E49\u0E32\u0E2B\u0E21\u0E32\u0E22\u0E15\u0E34\u0E14\u0E2A\u0E16\u0E32\u0E19\u0E30 [\u0E0A\u0E49\u0E32] 2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19"
      },
      defaultSkills: [
        "ice_s",
        "ice_m1",
        "ice_m2",
        "martial_m1"
      ],
      preferredRow: "front",
      backlineChance: 0.15,
      tribe: "aquatic"
    },
    {
      id: "cursed_piranha_swarm",
      name: "\u0E1D\u0E39\u0E07\u0E1B\u0E34\u0E23\u0E31\u0E19\u0E22\u0E32\u0E15\u0E49\u0E2D\u0E07\u0E2A\u0E32\u0E1B Void",
      rarity: "A",
      element: "water",
      archetype: "VOID_ATK",
      role: "Striker",
      str: 62,
      agi: 51,
      sta: 33,
      signatureName: "\u0E1D\u0E39\u0E07\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E09\u0E35\u0E01\u0E01\u0E23\u0E30\u0E0A\u0E32\u0E01",
      signatureEffect: {
        type: "bleed",
        duration: 2
      },
      ability: {
        id: "frenzy_bleed_swarm",
        name: "\u0E04\u0E25\u0E31\u0E48\u0E07\u0E04\u0E32\u0E27\u0E40\u0E25\u0E37\u0E2D\u0E14\u0E01\u0E49\u0E19\u0E2A\u0E21\u0E38\u0E17\u0E23",
        description: "SPD +8 & CRI +10% \xB7 \u0E42\u0E08\u0E21\u0E15\u0E35\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 45% \u0E09\u0E35\u0E01\u0E40\u0E1B\u0E49\u0E32\u0E2B\u0E21\u0E32\u0E22\u0E43\u0E2B\u0E49\u0E15\u0E34\u0E14 [\u0E40\u0E25\u0E37\u0E2D\u0E14\u0E2D\u0E2D\u0E01] 2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19"
      },
      defaultSkills: [
        "water_s",
        "water_m1",
        "martial_s",
        "martial_m1"
      ],
      preferredRow: "front",
      backlineChance: 0.25,
      tribe: "aquatic"
    },
    {
      id: "trench_angler",
      name: "\u0E1B\u0E25\u0E32\u0E19\u0E31\u0E01\u0E15\u0E01\u0E40\u0E1A\u0E47\u0E14\u0E23\u0E48\u0E2D\u0E07\u0E25\u0E36\u0E01 Void",
      rarity: "A",
      element: "dark",
      archetype: "VOID_BAL",
      role: "Controller",
      str: 54,
      agi: 46,
      sta: 47,
      signatureName: "\u0E41\u0E2A\u0E07\u0E25\u0E27\u0E07\u0E01\u0E25\u0E37\u0E19\u0E2A\u0E15\u0E34\u0E40\u0E2B\u0E27\u0E25\u0E36\u0E01",
      signatureEffect: {
        type: "confusion",
        duration: 2
      },
      ability: {
        id: "abyssal_lure_drain",
        name: "\u0E42\u0E04\u0E21\u0E41\u0E2A\u0E07\u0E25\u0E27\u0E07\u0E41\u0E2B\u0E48\u0E07\u0E23\u0E48\u0E2D\u0E07\u0E2A\u0E21\u0E38\u0E17\u0E23",
        description: "\u0E41\u0E21\u0E48\u0E19\u0E22\u0E33 (HIT) +12 \xB7 \u0E42\u0E08\u0E21\u0E15\u0E35\u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 45% \u0E2A\u0E39\u0E1A\u0E40\u0E01\u0E08\u0E40\u0E1B\u0E49\u0E32\u0E2B\u0E21\u0E32\u0E22 -10 \u0E41\u0E25\u0E30\u0E25\u0E14\u0E1E\u0E25\u0E31\u0E07\u0E42\u0E08\u0E21\u0E15\u0E35 15% (2 \u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19)"
      },
      defaultSkills: [
        "dark_s",
        "dark_m1",
        "trick_s",
        "catalyst_s"
      ],
      preferredRow: "mid",
      backlineChance: 0.5,
      tribe: "aquatic"
    },
    {
      id: "maelstrom_wisp",
      name: "\u0E14\u0E27\u0E07\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13\u0E19\u0E49\u0E33\u0E27\u0E19\u0E04\u0E25\u0E31\u0E48\u0E07 Void",
      rarity: "A",
      element: "water",
      archetype: "VOID_BAL",
      role: "Supporter",
      str: 43,
      agi: 52,
      sta: 50,
      signatureName: "\u0E01\u0E23\u0E30\u0E41\u0E2A\u0E19\u0E49\u0E33\u0E27\u0E19\u0E04\u0E38\u0E49\u0E21\u0E04\u0E23\u0E2D\u0E07",
      signatureEffect: {
        type: "shield",
        value: 0.2,
        duration: 2
      },
      ability: {
        id: "whirlpool_mist_regen",
        name: "\u0E2B\u0E21\u0E2D\u0E01\u0E27\u0E19\u0E2A\u0E21\u0E38\u0E17\u0E23\u0E40\u0E22\u0E35\u0E22\u0E27\u0E22\u0E32",
        description: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E40\u0E23\u0E34\u0E48\u0E21\u0E40\u0E17\u0E34\u0E23\u0E4C\u0E19 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A 55% \u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 4% Max HP \u0E41\u0E25\u0E30\u0E1F\u0E37\u0E49\u0E19 +5 SP \u0E43\u0E2B\u0E49\u0E15\u0E19\u0E40\u0E2D\u0E07"
      },
      defaultSkills: [
        "water_s",
        "water_m1",
        "medical_s",
        "medical_m1"
      ],
      preferredRow: "back",
      backlineChance: 0.75,
      tribe: "spirit"
    },
    {
      id: "ember_beetle",
      name: "\u0E14\u0E49\u0E27\u0E07\u0E16\u0E48\u0E32\u0E19\u0E20\u0E39\u0E40\u0E02\u0E32\u0E44\u0E1F Void",
      rarity: "B",
      element: "fire",
      archetype: "VOID_ATK",
      role: "Striker",
      str: 55,
      agi: 42,
      sta: 44,
      signatureName: "\u0E01\u0E49\u0E32\u0E21\u0E16\u0E48\u0E32\u0E19\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E1B\u0E30\u0E17\u0E38",
      signatureEffect: {
        type: "burn",
        duration: 2
      },
      ability: {
        id: "ember_shell_heat",
        name: "\u0E01\u0E23\u0E30\u0E14\u0E2D\u0E07\u0E16\u0E48\u0E32\u0E19\u0E04\u0E38\u0E01\u0E23\u0E38\u0E48\u0E19",
        description: "CRI +8% \xB7 \u0E40\u0E1B\u0E25\u0E37\u0E2D\u0E01\u0E41\u0E02\u0E47\u0E07\u0E2A\u0E30\u0E2A\u0E21\u0E04\u0E27\u0E32\u0E21\u0E23\u0E49\u0E2D\u0E19\u0E02\u0E2D\u0E07\u0E20\u0E39\u0E40\u0E02\u0E32\u0E44\u0E1F \u0E40\u0E2A\u0E23\u0E34\u0E21\u0E01\u0E32\u0E23\u0E42\u0E08\u0E21\u0E15\u0E35\u0E04\u0E23\u0E34\u0E15\u0E34\u0E04\u0E2D\u0E25\u0E41\u0E25\u0E30\u0E15\u0E34\u0E14\u0E40\u0E1C\u0E32\u0E44\u0E2B\u0E21\u0E49"
      },
      defaultSkills: [
        "fire_s",
        "fire_m1",
        "defense_s",
        "martial_s"
      ],
      preferredRow: "front",
      backlineChance: 0.1,
      tribe: "insect"
    },
    {
      id: "magma_ooze",
      name: "\u0E2A\u0E44\u0E25\u0E21\u0E4C\u0E25\u0E32\u0E27\u0E32\u0E2B\u0E25\u0E2D\u0E21\u0E40\u0E2B\u0E25\u0E27 Void",
      rarity: "B",
      element: "fire",
      archetype: "VOID_DEF",
      role: "Tank",
      str: 40,
      agi: 36,
      sta: 66,
      signatureName: "\u0E04\u0E25\u0E37\u0E48\u0E19\u0E2B\u0E34\u0E19\u0E2B\u0E19\u0E37\u0E14\u0E01\u0E25\u0E37\u0E19\u0E40\u0E01\u0E23\u0E32\u0E30",
      signatureEffect: {
        type: "burn",
        duration: 2
      },
      ability: {
        id: "molten_ooze_body",
        name: "\u0E01\u0E32\u0E22\u0E32\u0E2B\u0E34\u0E19\u0E2B\u0E19\u0E37\u0E14\u0E2B\u0E25\u0E2D\u0E21\u0E25\u0E30\u0E25\u0E32\u0E22",
        description: "BLOCK +10% \xB7 \u0E40\u0E19\u0E37\u0E49\u0E2D\u0E15\u0E31\u0E27\u0E40\u0E1B\u0E47\u0E19\u0E25\u0E32\u0E27\u0E32\u0E2B\u0E19\u0E37\u0E14\u0E0A\u0E48\u0E27\u0E22\u0E14\u0E39\u0E14\u0E0B\u0E31\u0E1A\u0E41\u0E23\u0E07\u0E01\u0E23\u0E30\u0E41\u0E17\u0E01\u0E08\u0E32\u0E01\u0E01\u0E32\u0E23\u0E42\u0E08\u0E21\u0E15\u0E35"
      },
      defaultSkills: [
        "fire_s",
        "fire_m2",
        "defense_m1",
        "trick_s"
      ],
      preferredRow: "front",
      backlineChance: 0.1,
      tribe: "spirit"
    },
    {
      id: "cinder_bat",
      name: "\u0E04\u0E49\u0E32\u0E07\u0E04\u0E32\u0E27\u0E04\u0E27\u0E31\u0E19\u0E2D\u0E40\u0E27\u0E08\u0E35 Void",
      rarity: "B",
      element: "dark",
      archetype: "VOID_SPD",
      role: "Assassin",
      str: 50,
      agi: 58,
      sta: 34,
      signatureName: "\u0E21\u0E48\u0E32\u0E19\u0E40\u0E16\u0E49\u0E32\u0E16\u0E48\u0E32\u0E19\u0E1E\u0E23\u0E32\u0E07\u0E15\u0E32",
      signatureEffect: {
        type: "blind",
        duration: 2
      },
      ability: {
        id: "ash_cloud_wing",
        name: "\u0E1B\u0E35\u0E01\u0E04\u0E27\u0E31\u0E19\u0E40\u0E16\u0E49\u0E32\u0E16\u0E48\u0E32\u0E19",
        description: "FLEE +12 \xB7 \u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E44\u0E2B\u0E27\u0E43\u0E19\u0E21\u0E48\u0E32\u0E19\u0E04\u0E27\u0E31\u0E19\u0E44\u0E14\u0E49\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E09\u0E31\u0E1A\u0E44\u0E27\u0E41\u0E25\u0E30\u0E2B\u0E25\u0E1A\u0E2B\u0E25\u0E35\u0E01\u0E01\u0E32\u0E23\u0E42\u0E08\u0E21\u0E15\u0E35\u0E44\u0E14\u0E49\u0E14\u0E35"
      },
      defaultSkills: [
        "dark_s",
        "dark_m1",
        "trick_s",
        "martial_m1"
      ],
      preferredRow: "mid",
      backlineChance: 0.6,
      tribe: "predator"
    },
    {
      id: "basalt_forge_golem",
      name: "\u0E42\u0E01\u0E40\u0E25\u0E47\u0E21\u0E2B\u0E34\u0E19\u0E2B\u0E25\u0E2D\u0E21\u0E40\u0E15\u0E32\u0E1A\u0E23\u0E23\u0E1E\u0E01\u0E32\u0E25 Void",
      rarity: "A",
      element: "earth",
      archetype: "VOID_DEF",
      role: "Tank",
      str: 46,
      agi: 33,
      sta: 74,
      signatureName: "\u0E1B\u0E23\u0E32\u0E01\u0E32\u0E23\u0E28\u0E34\u0E25\u0E32\u0E1A\u0E30\u0E0B\u0E2D\u0E25\u0E15\u0E4C\u0E19\u0E34\u0E23\u0E31\u0E19\u0E14\u0E23\u0E4C",
      signatureEffect: {
        type: "shield",
        value: 0.24,
        duration: 2
      },
      ability: {
        id: "basalt_molten_core",
        name: "\u0E41\u0E01\u0E19\u0E2B\u0E34\u0E19\u0E1A\u0E30\u0E0B\u0E2D\u0E25\u0E15\u0E4C\u0E17\u0E19\u0E17\u0E32\u0E19",
        description: "BLOCK +12% \xB7 \u0E42\u0E04\u0E23\u0E07\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E2B\u0E34\u0E19\u0E20\u0E39\u0E40\u0E02\u0E32\u0E44\u0E1F\u0E41\u0E02\u0E47\u0E07\u0E41\u0E01\u0E23\u0E48\u0E07\u0E0A\u0E48\u0E27\u0E22\u0E1B\u0E31\u0E14\u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23\u0E42\u0E08\u0E21\u0E15\u0E35\u0E15\u0E48\u0E2D\u0E40\u0E19\u0E37\u0E48\u0E2D\u0E07"
      },
      defaultSkills: [
        "earth_s",
        "earth_m2",
        "defense_s",
        "defense_m2"
      ],
      preferredRow: "front",
      backlineChance: 0,
      tribe: "spirit"
    },
    {
      id: "pyre_wisp",
      name: "\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13\u0E2A\u0E30\u0E40\u0E01\u0E47\u0E14\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E1E\u0E34\u0E42\u0E23\u0E18 Void",
      rarity: "A",
      element: "fire",
      archetype: "VOID_BAL",
      role: "Supporter",
      str: 45,
      agi: 54,
      sta: 48,
      signatureName: "\u0E40\u0E1B\u0E25\u0E27\u0E44\u0E1F\u0E28\u0E31\u0E01\u0E14\u0E34\u0E4C\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C\u0E15\u0E49\u0E2D\u0E07\u0E2A\u0E32\u0E1B",
      signatureEffect: {
        type: "burn",
        duration: 3
      },
      ability: {
        id: "caldera_ember_regen",
        name: "\u0E44\u0E2D\u0E04\u0E27\u0E32\u0E21\u0E23\u0E49\u0E2D\u0E19\u0E2B\u0E25\u0E48\u0E2D\u0E40\u0E25\u0E35\u0E49\u0E22\u0E07\u0E0A\u0E35\u0E1E",
        description: "HIT +10 \xB7 \u0E40\u0E1B\u0E25\u0E27\u0E44\u0E1F\u0E41\u0E2B\u0E48\u0E07\u0E1B\u0E25\u0E48\u0E2D\u0E07\u0E20\u0E39\u0E40\u0E02\u0E32\u0E44\u0E1F\u0E0A\u0E48\u0E27\u0E22\u0E40\u0E2A\u0E23\u0E34\u0E21\u0E04\u0E27\u0E32\u0E21\u0E41\u0E21\u0E48\u0E19\u0E22\u0E33\u0E41\u0E25\u0E30\u0E2A\u0E19\u0E31\u0E1A\u0E2A\u0E19\u0E38\u0E19\u0E04\u0E39\u0E48\u0E2B\u0E39\u0E43\u0E19\u0E41\u0E19\u0E27\u0E23\u0E1A"
      },
      defaultSkills: [
        "fire_s",
        "fire_aoe",
        "medical_s",
        "catalyst_s"
      ],
      preferredRow: "back",
      backlineChance: 0.8,
      tribe: "spirit"
    },
    {
      id: "lava_scorpion",
      name: "\u0E41\u0E21\u0E07\u0E1B\u0E48\u0E2D\u0E07\u0E2B\u0E34\u0E19\u0E2B\u0E19\u0E37\u0E14\u0E1E\u0E34\u0E29\u0E23\u0E49\u0E2D\u0E19 Void",
      rarity: "A",
      element: "poison",
      archetype: "VOID_ATK",
      role: "Assassin",
      str: 62,
      agi: 52,
      sta: 39,
      signatureName: "\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E44\u0E19\u0E1E\u0E34\u0E29\u0E2B\u0E25\u0E2D\u0E21\u0E25\u0E30\u0E25\u0E32\u0E22",
      signatureEffect: {
        type: "poison",
        duration: 3
      },
      ability: {
        id: "magma_venom_sting",
        name: "\u0E1E\u0E34\u0E29\u0E23\u0E49\u0E2D\u0E19\u0E01\u0E31\u0E14\u0E01\u0E23\u0E48\u0E2D\u0E19\u0E40\u0E01\u0E23\u0E32\u0E30",
        description: "\u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30 (Armor Break) +12% \xB7 \u0E40\u0E2B\u0E25\u0E47\u0E01\u0E44\u0E19\u0E40\u0E04\u0E25\u0E37\u0E2D\u0E1A\u0E2B\u0E34\u0E19\u0E2B\u0E19\u0E37\u0E14\u0E41\u0E17\u0E23\u0E01\u0E0B\u0E36\u0E21\u0E17\u0E33\u0E25\u0E32\u0E22\u0E40\u0E01\u0E23\u0E32\u0E30\u0E40\u0E1B\u0E49\u0E32\u0E2B\u0E21\u0E32\u0E22"
      },
      defaultSkills: [
        "poison_s",
        "poison_m1",
        "fire_m1",
        "trick_m1"
      ],
      preferredRow: "back",
      backlineChance: 0.7,
      tribe: "insect"
    },
    {
      id: "obsidian_warden",
      name: "\u0E1C\u0E39\u0E49\u0E1E\u0E34\u0E17\u0E31\u0E01\u0E29\u0E4C\u0E40\u0E2A\u0E32\u0E2B\u0E34\u0E19\u0E20\u0E39\u0E40\u0E02\u0E32\u0E44\u0E1F Void",
      rarity: "S",
      element: "earth",
      archetype: "VOID_BAL",
      role: "Supporter",
      str: 48,
      agi: 46,
      sta: 66,
      signatureName: "\u0E42\u0E25\u0E48\u0E28\u0E34\u0E25\u0E32\u0E1C\u0E2A\u0E32\u0E19\u0E40\u0E1B\u0E25\u0E27\u0E1E\u0E34\u0E20\u0E1E",
      signatureEffect: {
        type: "shield",
        value: 0.25,
        duration: 2
      },
      ability: {
        id: "obsidian_ward_aura",
        name: "\u0E2D\u0E2D\u0E23\u0E48\u0E32\u0E1B\u0E23\u0E32\u0E01\u0E32\u0E23\u0E2D\u0E2D\u0E1A\u0E0B\u0E34\u0E40\u0E14\u0E35\u0E22\u0E19",
        description: "BLOCK +10% & HIT +10 \xB7 \u0E40\u0E2A\u0E32\u0E2B\u0E34\u0E19\u0E21\u0E35\u0E0A\u0E35\u0E27\u0E34\u0E15\u0E17\u0E35\u0E48\u0E04\u0E2D\u0E22\u0E23\u0E31\u0E01\u0E29\u0E32\u0E41\u0E25\u0E30\u0E40\u0E2A\u0E23\u0E34\u0E21\u0E40\u0E01\u0E23\u0E32\u0E30\u0E04\u0E38\u0E49\u0E21\u0E01\u0E31\u0E19\u0E43\u0E2B\u0E49\u0E40\u0E2A\u0E27\u0E35\u0E22\u0E19\u0E2D\u0E39\u0E48\u0E01\u0E25\u0E32\u0E07\u0E1B\u0E25\u0E48\u0E2D\u0E07\u0E20\u0E39\u0E40\u0E02\u0E32\u0E44\u0E1F"
      },
      defaultSkills: [
        "earth_aoe",
        "medical_aoe",
        "defense_m2",
        "catalyst_m1"
      ],
      preferredRow: "back",
      backlineChance: 0.85,
      tribe: "spirit"
    },
    {
      id: "crypt_skeleton_hound",
      name: "\u0E2B\u0E21\u0E32\u0E25\u0E48\u0E32\u0E40\u0E19\u0E37\u0E49\u0E2D\u0E42\u0E04\u0E23\u0E07\u0E01\u0E23\u0E30\u0E14\u0E39\u0E01 Void",
      rarity: "A",
      element: "dark",
      archetype: "VOID_ATK",
      role: "Striker",
      str: 68,
      agi: 52,
      sta: 42,
      signatureName: "\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E01\u0E23\u0E30\u0E14\u0E39\u0E01\u0E09\u0E35\u0E01\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13",
      signatureEffect: {
        type: "bleed",
        duration: 2,
        chance: 0.75
      },
      ability: {
        id: "crypt_hound_rend",
        name: "\u0E01\u0E23\u0E07\u0E40\u0E25\u0E47\u0E1A\u0E2A\u0E38\u0E2A\u0E32\u0E19\u0E01\u0E23\u0E30\u0E2B\u0E32\u0E22\u0E40\u0E25\u0E37\u0E2D\u0E14",
        description: "CRI +10% \xB7 \u0E42\u0E08\u0E21\u0E15\u0E35\u0E23\u0E38\u0E19\u0E41\u0E23\u0E07\u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E42\u0E2D\u0E01\u0E32\u0E2A\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E1A\u0E32\u0E14\u0E41\u0E1C\u0E25\u0E40\u0E25\u0E37\u0E2D\u0E14\u0E44\u0E2B\u0E25 (Bleed) \u0E01\u0E31\u0E14\u0E01\u0E23\u0E48\u0E2D\u0E19\u0E28\u0E31\u0E15\u0E23\u0E39\u0E41\u0E19\u0E27\u0E2B\u0E19\u0E49\u0E32"
      },
      defaultSkills: [
        "dark_m1",
        "dark_l",
        "martial_m2",
        "catalyst_m1"
      ],
      preferredRow: "front",
      backlineChance: 0.2,
      tribe: "beast"
    },
    {
      id: "styx_lantern_wraith",
      name: "\u0E20\u0E39\u0E15\u0E15\u0E30\u0E40\u0E01\u0E35\u0E22\u0E07\u0E41\u0E21\u0E48\u0E19\u0E49\u0E33\u0E2A\u0E15\u0E34\u0E01\u0E0B\u0E4C Void",
      rarity: "A",
      element: "dark",
      archetype: "VOID_BAL",
      role: "Controller",
      str: 52,
      agi: 58,
      sta: 50,
      signatureName: "\u0E42\u0E04\u0E21\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13\u0E14\u0E31\u0E1A\u0E41\u0E2A\u0E07\u0E40\u0E19\u0E15\u0E23",
      signatureEffect: {
        type: "blind",
        duration: 2,
        chance: 0.75
      },
      ability: {
        id: "styx_lantern_haze",
        name: "\u0E2B\u0E21\u0E2D\u0E01\u0E15\u0E30\u0E40\u0E01\u0E35\u0E22\u0E07\u0E2A\u0E15\u0E34\u0E01\u0E0B\u0E4C",
        description: "HIT +12 \xB7 \u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E41\u0E2A\u0E07\u0E15\u0E30\u0E40\u0E01\u0E35\u0E22\u0E07\u0E25\u0E27\u0E07\u0E15\u0E32\u0E17\u0E33\u0E43\u0E2B\u0E49\u0E28\u0E31\u0E15\u0E23\u0E39\u0E15\u0E34\u0E14\u0E15\u0E32\u0E1A\u0E2D\u0E14\u0E41\u0E25\u0E30\u0E40\u0E2A\u0E35\u0E22\u0E08\u0E31\u0E07\u0E2B\u0E27\u0E30\u0E01\u0E32\u0E23\u0E2D\u0E2D\u0E01\u0E2A\u0E01\u0E34\u0E25"
      },
      defaultSkills: [
        "dark_m2",
        "dark_aoe",
        "trick_m2",
        "catalyst_m1"
      ],
      preferredRow: "mid",
      backlineChance: 0.55,
      tribe: "spirit"
    },
    {
      id: "cavern_crystal_golem",
      name: "\u0E42\u0E01\u0E40\u0E25\u0E21\u0E1C\u0E25\u0E36\u0E01\u0E2D\u0E40\u0E21\u0E17\u0E34\u0E2A\u0E15\u0E4C\u0E43\u0E15\u0E49\u0E1E\u0E34\u0E20\u0E1E Void",
      rarity: "A",
      element: "earth",
      archetype: "VOID_DEF",
      role: "Tank",
      str: 44,
      agi: 38,
      sta: 80,
      signatureName: "\u0E1B\u0E23\u0E32\u0E01\u0E32\u0E23\u0E1C\u0E25\u0E36\u0E01\u0E21\u0E48\u0E27\u0E07\u0E2A\u0E30\u0E17\u0E49\u0E2D\u0E19\u0E1E\u0E34\u0E20\u0E1E",
      signatureEffect: {
        type: "shield",
        value: 0.25,
        duration: 2
      },
      ability: {
        id: "amethyst_carapace",
        name: "\u0E40\u0E01\u0E23\u0E32\u0E30\u0E1C\u0E25\u0E36\u0E01\u0E2D\u0E40\u0E21\u0E17\u0E34\u0E2A\u0E15\u0E4C",
        description: "BLOCK +12% \xB7 \u0E42\u0E04\u0E23\u0E07\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E1C\u0E25\u0E36\u0E01\u0E43\u0E15\u0E49\u0E1E\u0E34\u0E20\u0E1E\u0E0A\u0E48\u0E27\u0E22\u0E14\u0E39\u0E14\u0E0B\u0E31\u0E1A\u0E41\u0E23\u0E07\u0E1B\u0E30\u0E17\u0E30\u0E41\u0E25\u0E30\u0E1B\u0E01\u0E1B\u0E49\u0E2D\u0E07\u0E41\u0E19\u0E27\u0E2B\u0E25\u0E31\u0E07"
      },
      defaultSkills: [
        "earth_m2",
        "earth_aoe",
        "defense_m2",
        "martial_m1"
      ],
      preferredRow: "front",
      backlineChance: 0.1,
      tribe: "spirit"
    },
    {
      id: "underworld_fungus_shaman",
      name: "\u0E0A\u0E32\u0E41\u0E21\u0E19\u0E40\u0E2B\u0E47\u0E14\u0E40\u0E23\u0E37\u0E2D\u0E07\u0E41\u0E2A\u0E07\u0E43\u0E15\u0E49\u0E14\u0E34\u0E19 Void",
      rarity: "A",
      element: "poison",
      archetype: "VOID_BAL",
      role: "Supporter",
      str: 46,
      agi: 52,
      sta: 62,
      signatureName: "\u0E25\u0E30\u0E2D\u0E2D\u0E07\u0E40\u0E2B\u0E47\u0E14\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13\u0E40\u0E22\u0E35\u0E22\u0E27\u0E22\u0E32",
      signatureEffect: {
        type: "regen_pct",
        value: 0.08,
        duration: 2
      },
      ability: {
        id: "luminous_spore_chant",
        name: "\u0E21\u0E19\u0E15\u0E4C\u0E2A\u0E1B\u0E2D\u0E23\u0E4C\u0E40\u0E23\u0E37\u0E2D\u0E07\u0E41\u0E2A\u0E07",
        description: "FLEE +8% \xB7 \u0E02\u0E31\u0E1A\u0E02\u0E32\u0E19\u0E21\u0E19\u0E15\u0E4C\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39\u0E1E\u0E27\u0E01\u0E1E\u0E49\u0E2D\u0E07\u0E43\u0E15\u0E49\u0E1E\u0E34\u0E20\u0E1E\u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E1E\u0E34\u0E29\u0E2A\u0E30\u0E2A\u0E21\u0E43\u0E2A\u0E48\u0E1C\u0E39\u0E49\u0E1A\u0E38\u0E01\u0E23\u0E38\u0E01"
      },
      defaultSkills: [
        "poison_m1",
        "poison_aoe",
        "medical_l",
        "medical_aoe"
      ],
      preferredRow: "back",
      backlineChance: 0.75,
      tribe: "spirit"
    },
    {
      id: "echo_cave_wyvern",
      name: "\u0E21\u0E31\u0E07\u0E01\u0E23\u0E16\u0E49\u0E33\u0E04\u0E25\u0E37\u0E48\u0E19\u0E2A\u0E30\u0E17\u0E49\u0E2D\u0E19 Void",
      rarity: "S",
      element: "psychic",
      archetype: "VOID_SPD",
      role: "Controller",
      str: 54,
      agi: 64,
      sta: 48,
      signatureName: "\u0E40\u0E2A\u0E35\u0E22\u0E07\u0E01\u0E23\u0E35\u0E14\u0E2A\u0E30\u0E17\u0E49\u0E2D\u0E19\u0E16\u0E49\u0E33\u0E17\u0E21\u0E34\u0E2C",
      signatureEffect: {
        type: "silence",
        duration: 2,
        chance: 0.7
      },
      ability: {
        id: "cavern_sonic_echo",
        name: "\u0E04\u0E25\u0E37\u0E48\u0E19\u0E2A\u0E30\u0E17\u0E49\u0E2D\u0E19\u0E2B\u0E49\u0E27\u0E07\u0E25\u0E36\u0E01",
        description: "SPD +10 & HIT +10 \xB7 \u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E2A\u0E35\u0E22\u0E07\u0E01\u0E49\u0E2D\u0E07\u0E43\u0E19\u0E16\u0E49\u0E33\u0E43\u0E15\u0E49\u0E14\u0E34\u0E19\u0E02\u0E31\u0E14\u0E02\u0E27\u0E32\u0E07\u0E01\u0E32\u0E23\u0E43\u0E0A\u0E49\u0E2A\u0E01\u0E34\u0E25\u0E41\u0E25\u0E30\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E04\u0E27\u0E32\u0E21\u0E2A\u0E31\u0E1A\u0E2A\u0E19"
      },
      defaultSkills: [
        "psychic_m2",
        "psychic_aoe",
        "trick_l",
        "catalyst_m2"
      ],
      preferredRow: "mid",
      backlineChance: 0.65,
      tribe: "reptile"
    },
    {
      id: "soul_reaper_mantis",
      name: "\u0E15\u0E31\u0E4A\u0E01\u0E41\u0E15\u0E19\u0E22\u0E21\u0E17\u0E39\u0E15\u0E40\u0E01\u0E35\u0E48\u0E22\u0E27\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13 Void",
      rarity: "S",
      element: "dark",
      archetype: "VOID_SPD",
      role: "Assassin",
      str: 66,
      agi: 66,
      sta: 38,
      signatureName: "\u0E40\u0E04\u0E35\u0E22\u0E27\u0E40\u0E07\u0E32\u0E1E\u0E34\u0E1E\u0E32\u0E01\u0E29\u0E32\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13",
      signatureEffect: {
        type: "debuff_def",
        value: 0.25,
        duration: 2
      },
      ability: {
        id: "reaper_scythe_edge",
        name: "\u0E04\u0E21\u0E40\u0E04\u0E35\u0E22\u0E27\u0E40\u0E01\u0E35\u0E48\u0E22\u0E27\u0E08\u0E34\u0E15",
        description: "CRI +14% \xB7 \u0E25\u0E2D\u0E1A\u0E1E\u0E38\u0E48\u0E07\u0E42\u0E08\u0E21\u0E15\u0E35\u0E41\u0E19\u0E27\u0E2B\u0E25\u0E31\u0E07\u0E14\u0E49\u0E27\u0E22\u0E04\u0E27\u0E32\u0E21\u0E40\u0E23\u0E47\u0E27\u0E2A\u0E39\u0E07\u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E09\u0E35\u0E01\u0E40\u0E01\u0E23\u0E32\u0E30\u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E19"
      },
      defaultSkills: [
        "dark_l",
        "dark_m1",
        "trick_l",
        "martial_l"
      ],
      preferredRow: "mid",
      backlineChance: 0.8,
      tribe: "insect"
    },
    {
      id: "tartarus_soul_priest",
      name: "\u0E19\u0E31\u0E01\u0E1A\u0E27\u0E0A\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13\u0E17\u0E32\u0E23\u0E4C\u0E17\u0E32\u0E23\u0E31\u0E2A Void",
      rarity: "S",
      element: "dark",
      archetype: "VOID_BAL",
      role: "Supporter",
      str: 48,
      agi: 54,
      sta: 68,
      signatureName: "\u0E1E\u0E34\u0E18\u0E35\u0E01\u0E23\u0E23\u0E21\u0E42\u0E25\u0E2B\u0E34\u0E15\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13\u0E17\u0E32\u0E23\u0E4C\u0E17\u0E32\u0E23\u0E31\u0E2A",
      signatureEffect: {
        type: "shield",
        value: 0.22,
        duration: 2
      },
      ability: {
        id: "tartarus_ward_chant",
        name: "\u0E21\u0E19\u0E15\u0E23\u0E32\u0E1E\u0E34\u0E17\u0E31\u0E01\u0E29\u0E4C\u0E1B\u0E23\u0E30\u0E15\u0E39\u0E17\u0E32\u0E23\u0E4C\u0E17\u0E32\u0E23\u0E31\u0E2A",
        description: "BLOCK +10% & FLEE +8% \xB7 \u0E19\u0E31\u0E01\u0E1A\u0E27\u0E0A\u0E1C\u0E39\u0E49\u0E04\u0E2D\u0E22\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39\u0E41\u0E25\u0E30\u0E40\u0E2A\u0E23\u0E34\u0E21\u0E40\u0E01\u0E23\u0E32\u0E30\u0E04\u0E38\u0E49\u0E21\u0E01\u0E31\u0E19\u0E43\u0E2B\u0E49\u0E40\u0E0B\u0E2D\u0E23\u0E4C\u0E40\u0E1A\u0E2D\u0E23\u0E31\u0E2A\u0E2B\u0E19\u0E49\u0E32\u0E1B\u0E23\u0E30\u0E15\u0E39\u0E02\u0E38\u0E21\u0E19\u0E23\u0E01"
      },
      defaultSkills: [
        "dark_aoe",
        "medical_aoe",
        "defense_l",
        "catalyst_l"
      ],
      preferredRow: "back",
      backlineChance: 0.85,
      tribe: "spirit"
    },
    {
      id: "crimson_crystal_mite",
      name: "\u0E44\u0E23\u0E04\u0E23\u0E34\u0E2A\u0E15\u0E31\u0E25\u0E41\u0E14\u0E07 Void",
      rarity: "A",
      element: "earth",
      archetype: "VOID_SPD",
      role: "Assassin",
      str: 62,
      agi: 68,
      sta: 38,
      signatureName: "\u0E04\u0E21\u0E1C\u0E25\u0E36\u0E01\u0E41\u0E14\u0E07\u0E17\u0E30\u0E25\u0E27\u0E07\u0E08\u0E38\u0E14\u0E15\u0E32\u0E22",
      signatureEffect: {
        type: "bleed",
        duration: 2,
        chance: 0.75
      },
      ability: {
        id: "crimson_shard_skitter",
        name: "\u0E40\u0E1B\u0E25\u0E37\u0E2D\u0E01\u0E1C\u0E25\u0E36\u0E01\u0E41\u0E14\u0E07\u0E27\u0E48\u0E2D\u0E07\u0E44\u0E27",
        description: "CRI +12% & SPD +8 \xB7 \u0E1E\u0E38\u0E48\u0E07\u0E25\u0E2D\u0E1A\u0E01\u0E31\u0E14\u0E41\u0E19\u0E27\u0E2B\u0E25\u0E31\u0E07\u0E14\u0E49\u0E27\u0E22\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E04\u0E23\u0E34\u0E2A\u0E15\u0E31\u0E25\u0E41\u0E14\u0E07\u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E1A\u0E32\u0E14\u0E41\u0E1C\u0E25\u0E40\u0E25\u0E37\u0E2D\u0E14\u0E44\u0E2B\u0E25"
      },
      defaultSkills: [
        "earth_m2",
        "trick_l",
        "martial_m2",
        "catalyst_m1"
      ],
      preferredRow: "mid",
      backlineChance: 0.75,
      tribe: "insect"
    },
    {
      id: "quarry_driller_mole",
      name: "\u0E15\u0E38\u0E48\u0E19\u0E40\u0E08\u0E32\u0E30\u0E2B\u0E34\u0E19\u0E40\u0E2B\u0E21\u0E37\u0E2D\u0E07 Void",
      rarity: "A",
      element: "earth",
      archetype: "VOID_ATK",
      role: "Striker",
      str: 70,
      agi: 48,
      sta: 52,
      signatureName: "\u0E2A\u0E27\u0E48\u0E32\u0E19\u0E1B\u0E10\u0E1E\u0E35\u0E17\u0E25\u0E32\u0E22\u0E40\u0E2B\u0E21\u0E37\u0E2D\u0E07",
      signatureEffect: {
        type: "debuff_def",
        value: 0.22,
        duration: 2
      },
      ability: {
        id: "quarry_drill_crush",
        name: "\u0E01\u0E23\u0E07\u0E40\u0E25\u0E47\u0E1A\u0E2A\u0E27\u0E48\u0E32\u0E19\u0E40\u0E08\u0E32\u0E30\u0E28\u0E34\u0E25\u0E32",
        description: "ATK +10% \xB7 \u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30\u0E41\u0E19\u0E27\u0E2B\u0E19\u0E49\u0E32\u0E14\u0E49\u0E27\u0E22\u0E01\u0E23\u0E07\u0E40\u0E25\u0E47\u0E1A\u0E2A\u0E27\u0E48\u0E32\u0E19\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E41\u0E2B\u0E48\u0E07\u0E40\u0E2B\u0E21\u0E37\u0E2D\u0E07\u0E04\u0E23\u0E34\u0E2A\u0E15\u0E31\u0E25"
      },
      defaultSkills: [
        "earth_l",
        "earth_m1",
        "martial_m2",
        "defense_m1"
      ],
      preferredRow: "front",
      backlineChance: 0.15,
      tribe: "beast"
    },
    {
      id: "acid_sludge_golem",
      name: "\u0E42\u0E01\u0E40\u0E25\u0E21\u0E42\u0E04\u0E25\u0E19\u0E01\u0E23\u0E14 Void",
      rarity: "A",
      element: "poison",
      archetype: "VOID_DEF",
      role: "Tank",
      str: 46,
      agi: 36,
      sta: 84,
      signatureName: "\u0E1A\u0E48\u0E2D\u0E01\u0E23\u0E14\u0E01\u0E25\u0E37\u0E19\u0E01\u0E34\u0E19\u0E28\u0E34\u0E25\u0E32",
      signatureEffect: {
        type: "poison",
        duration: 3,
        chance: 0.85
      },
      ability: {
        id: "corrosive_sludge_shell",
        name: "\u0E40\u0E1B\u0E25\u0E37\u0E2D\u0E01\u0E42\u0E04\u0E25\u0E19\u0E01\u0E23\u0E14\u0E01\u0E31\u0E14\u0E01\u0E23\u0E48\u0E2D\u0E19",
        description: "BLOCK +12% \xB7 \u0E42\u0E04\u0E23\u0E07\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E42\u0E04\u0E25\u0E19\u0E01\u0E23\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E22\u0E27\u0E2B\u0E19\u0E36\u0E1A\u0E0A\u0E48\u0E27\u0E22\u0E0B\u0E31\u0E1A\u0E14\u0E32\u0E40\u0E21\u0E08\u0E41\u0E25\u0E30\u0E41\u0E1E\u0E23\u0E48\u0E1E\u0E34\u0E29\u0E43\u0E2A\u0E48\u0E1C\u0E39\u0E49\u0E42\u0E08\u0E21\u0E15\u0E35"
      },
      defaultSkills: [
        "poison_m1",
        "poison_aoe",
        "defense_l",
        "medical_m1"
      ],
      preferredRow: "front",
      backlineChance: 0.1,
      tribe: "spirit"
    },
    {
      id: "crimson_vein_serpent",
      name: "\u0E2D\u0E2A\u0E23\u0E1E\u0E34\u0E29\u0E2A\u0E32\u0E22\u0E41\u0E23\u0E48\u0E41\u0E14\u0E07 Void",
      rarity: "A",
      element: "poison",
      archetype: "VOID_SPD",
      role: "Controller",
      str: 54,
      agi: 64,
      sta: 48,
      signatureName: "\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E2A\u0E32\u0E22\u0E41\u0E23\u0E48\u0E1E\u0E34\u0E29\u0E2A\u0E25\u0E32\u0E22\u0E1E\u0E25\u0E31\u0E07",
      signatureEffect: {
        type: "poison",
        duration: 3,
        chance: 0.8
      },
      ability: {
        id: "crimson_vein_venom",
        name: "\u0E1E\u0E34\u0E29\u0E2A\u0E32\u0E22\u0E41\u0E23\u0E48\u0E42\u0E25\u0E2B\u0E34\u0E15",
        description: "HIT +12 & SPD +6 \xB7 \u0E1E\u0E48\u0E19\u0E2B\u0E21\u0E2D\u0E01\u0E1E\u0E34\u0E29\u0E41\u0E23\u0E48\u0E41\u0E14\u0E07\u0E01\u0E48\u0E2D\u0E01\u0E27\u0E19\u0E28\u0E31\u0E15\u0E23\u0E39\u0E08\u0E32\u0E01\u0E41\u0E19\u0E27\u0E2B\u0E25\u0E31\u0E07\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E15\u0E48\u0E2D\u0E40\u0E19\u0E37\u0E48\u0E2D\u0E07"
      },
      defaultSkills: [
        "poison_l",
        "poison_aoe",
        "trick_l",
        "catalyst_m2"
      ],
      preferredRow: "back",
      backlineChance: 0.75,
      tribe: "reptile"
    },
    {
      id: "void_ore_hauler",
      name: "\u0E22\u0E31\u0E01\u0E29\u0E4C\u0E25\u0E32\u0E01\u0E41\u0E23\u0E48\u0E40\u0E1E\u0E25\u0E34\u0E07 Void",
      rarity: "S",
      element: "fire",
      archetype: "VOID_DEF",
      role: "Tank",
      str: 58,
      agi: 40,
      sta: 86,
      signatureName: "\u0E40\u0E15\u0E32\u0E2B\u0E25\u0E2D\u0E21\u0E41\u0E23\u0E48\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E1E\u0E34\u0E42\u0E23\u0E18",
      signatureEffect: {
        type: "burn",
        duration: 2,
        chance: 0.85
      },
      ability: {
        id: "furnace_plate_armor",
        name: "\u0E40\u0E01\u0E23\u0E32\u0E30\u0E40\u0E15\u0E32\u0E2B\u0E25\u0E2D\u0E21\u0E04\u0E23\u0E34\u0E2A\u0E15\u0E31\u0E25",
        description: "BLOCK +14% \xB7 \u0E41\u0E1A\u0E01\u0E40\u0E15\u0E32\u0E2B\u0E25\u0E2D\u0E21\u0E04\u0E23\u0E34\u0E2A\u0E15\u0E31\u0E25\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E44\u0E27\u0E49\u0E1A\u0E19\u0E2B\u0E25\u0E31\u0E07 \u0E15\u0E49\u0E32\u0E19\u0E17\u0E32\u0E19\u0E01\u0E32\u0E23\u0E42\u0E08\u0E21\u0E15\u0E35\u0E41\u0E19\u0E27\u0E2B\u0E19\u0E49\u0E32\u0E41\u0E25\u0E30\u0E40\u0E1C\u0E32\u0E1C\u0E25\u0E32\u0E0D\u0E28\u0E31\u0E15\u0E23\u0E39"
      },
      defaultSkills: [
        "fire_l",
        "fire_aoe",
        "defense_l",
        "martial_m2"
      ],
      preferredRow: "front",
      backlineChance: 0.1,
      tribe: "beast"
    },
    {
      id: "prism_shard_wraith",
      name: "\u0E20\u0E39\u0E15\u0E1B\u0E23\u0E34\u0E0B\u0E36\u0E21\u0E04\u0E23\u0E34\u0E2A\u0E15\u0E31\u0E25 Void",
      rarity: "S",
      element: "psychic",
      archetype: "VOID_SPD",
      role: "Controller",
      str: 56,
      agi: 66,
      sta: 50,
      signatureName: "\u0E25\u0E33\u0E41\u0E2A\u0E07\u0E1B\u0E23\u0E34\u0E0B\u0E36\u0E21\u0E2A\u0E30\u0E01\u0E14\u0E08\u0E34\u0E15",
      signatureEffect: {
        type: "silence",
        duration: 2,
        chance: 0.75
      },
      ability: {
        id: "prismatic_refraction",
        name: "\u0E2B\u0E31\u0E01\u0E40\u0E2B\u0E41\u0E2A\u0E07\u0E1C\u0E25\u0E36\u0E01\u0E21\u0E32\u0E22\u0E32",
        description: "SPD +10 & FLEE +10% \xB7 \u0E43\u0E0A\u0E49\u0E40\u0E28\u0E29\u0E1C\u0E25\u0E36\u0E01\u0E41\u0E14\u0E07\u0E2B\u0E31\u0E01\u0E40\u0E2B\u0E04\u0E25\u0E37\u0E48\u0E19\u0E08\u0E34\u0E15\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E1B\u0E34\u0E14\u0E1C\u0E19\u0E36\u0E01\u0E2A\u0E01\u0E34\u0E25\u0E28\u0E31\u0E15\u0E23\u0E39"
      },
      defaultSkills: [
        "psychic_l",
        "psychic_aoe",
        "trick_l",
        "catalyst_l"
      ],
      preferredRow: "back",
      backlineChance: 0.8,
      tribe: "spirit"
    },
    {
      id: "basilisk_brood_guard",
      name: "\u0E2D\u0E07\u0E04\u0E23\u0E31\u0E01\u0E29\u0E4C\u0E40\u0E01\u0E25\u0E47\u0E14\u0E1A\u0E32\u0E0B\u0E34\u0E25\u0E34\u0E2A\u0E01\u0E4C Void",
      rarity: "S",
      element: "poison",
      archetype: "VOID_ATK",
      role: "Striker",
      str: 74,
      agi: 58,
      sta: 54,
      signatureName: "\u0E2B\u0E2D\u0E01\u0E40\u0E01\u0E25\u0E47\u0E14\u0E1E\u0E34\u0E29\u0E23\u0E32\u0E0A\u0E31\u0E19\u0E22\u0E4C",
      signatureEffect: {
        type: "poison",
        duration: 3,
        chance: 0.85
      },
      ability: {
        id: "basilisk_scale_fury",
        name: "\u0E40\u0E01\u0E25\u0E47\u0E14\u0E1E\u0E34\u0E29\u0E2D\u0E07\u0E04\u0E23\u0E31\u0E01\u0E29\u0E4C",
        description: "CRI +14% & ATK +8% \xB7 \u0E2D\u0E07\u0E04\u0E23\u0E31\u0E01\u0E29\u0E4C\u0E2A\u0E32\u0E22\u0E40\u0E25\u0E37\u0E2D\u0E14\u0E2D\u0E2A\u0E23\u0E1E\u0E34\u0E29\u0E1C\u0E39\u0E49\u0E08\u0E07\u0E23\u0E31\u0E01\u0E20\u0E31\u0E01\u0E14\u0E35\u0E15\u0E48\u0E2D\u0E23\u0E32\u0E0A\u0E31\u0E19\u0E22\u0E4C\u0E1A\u0E32\u0E0B\u0E34\u0E25\u0E34\u0E2A\u0E01\u0E4C \u0E42\u0E08\u0E21\u0E15\u0E35\u0E17\u0E30\u0E25\u0E27\u0E07\u0E41\u0E25\u0E30\u0E41\u0E1E\u0E23\u0E48\u0E1E\u0E34\u0E29\u0E23\u0E38\u0E19\u0E41\u0E23\u0E07"
      },
      defaultSkills: [
        "poison_l",
        "poison_m2",
        "martial_l",
        "catalyst_l"
      ],
      preferredRow: "mid",
      backlineChance: 0.45,
      tribe: "reptile"
    },
    {
      id: "dune_stalker_jackal",
      name: "\u0E2B\u0E21\u0E32\u0E43\u0E19\u0E17\u0E30\u0E40\u0E25\u0E17\u0E23\u0E32\u0E22\u0E40\u0E07\u0E32 Void",
      rarity: "A",
      element: "fire",
      archetype: "VOID_SPD",
      role: "Assassin",
      str: 66,
      agi: 72,
      sta: 40,
      signatureName: "\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E17\u0E30\u0E40\u0E25\u0E17\u0E23\u0E32\u0E22\u0E25\u0E2D\u0E1A\u0E2A\u0E31\u0E07\u0E2B\u0E32\u0E23",
      signatureEffect: {
        type: "burn",
        duration: 2,
        chance: 0.8
      },
      ability: {
        id: "dune_stalker_pounce",
        name: "\u0E22\u0E48\u0E32\u0E07\u0E01\u0E49\u0E32\u0E27\u0E40\u0E07\u0E32\u0E17\u0E23\u0E32\u0E22",
        description: "CRI +14% & SPD +10 \xB7 \u0E19\u0E31\u0E01\u0E25\u0E48\u0E32\u0E01\u0E25\u0E32\u0E07\u0E17\u0E30\u0E40\u0E25\u0E17\u0E23\u0E32\u0E22\u0E1C\u0E39\u0E49\u0E1E\u0E38\u0E48\u0E07\u0E25\u0E2D\u0E1A\u0E01\u0E31\u0E14\u0E41\u0E19\u0E27\u0E2B\u0E25\u0E31\u0E07\u0E14\u0E49\u0E27\u0E22\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E40\u0E1E\u0E25\u0E34\u0E07"
      },
      defaultSkills: [
        "fire_l",
        "fire_m2",
        "trick_l",
        "martial_l"
      ],
      preferredRow: "mid",
      backlineChance: 0.8,
      tribe: "predator"
    },
    {
      id: "sandstorm_scorpion",
      name: "\u0E41\u0E21\u0E07\u0E1B\u0E48\u0E2D\u0E07\u0E1E\u0E32\u0E22\u0E38\u0E17\u0E23\u0E32\u0E22 Void",
      rarity: "A",
      element: "earth",
      archetype: "VOID_ATK",
      role: "Striker",
      str: 74,
      agi: 52,
      sta: 54,
      signatureName: "\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E44\u0E19\u0E1E\u0E32\u0E22\u0E38\u0E17\u0E23\u0E32\u0E22\u0E17\u0E30\u0E25\u0E27\u0E07\u0E40\u0E01\u0E23\u0E32\u0E30",
      signatureEffect: {
        type: "debuff_def",
        value: 0.25,
        duration: 2
      },
      ability: {
        id: "sandstorm_carapace_sting",
        name: "\u0E2B\u0E32\u0E07\u0E28\u0E34\u0E25\u0E32\u0E1E\u0E32\u0E22\u0E38\u0E17\u0E23\u0E32\u0E22",
        description: "ATK +12% \xB7 \u0E42\u0E08\u0E21\u0E15\u0E35\u0E41\u0E19\u0E27\u0E2B\u0E19\u0E49\u0E32\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E2B\u0E19\u0E31\u0E01\u0E2B\u0E19\u0E48\u0E27\u0E07\u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E40\u0E08\u0E32\u0E30\u0E40\u0E01\u0E23\u0E32\u0E30\u0E28\u0E31\u0E15\u0E23\u0E39\u0E14\u0E49\u0E27\u0E22\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E44\u0E19\u0E17\u0E23\u0E32\u0E22"
      },
      defaultSkills: [
        "earth_l",
        "earth_aoe",
        "martial_l",
        "defense_m2"
      ],
      preferredRow: "front",
      backlineChance: 0.15,
      tribe: "insect"
    },
    {
      id: "mirage_sand_wraith",
      name: "\u0E20\u0E39\u0E15\u0E20\u0E32\u0E1E\u0E25\u0E27\u0E07\u0E15\u0E32\u0E17\u0E30\u0E40\u0E25\u0E17\u0E23\u0E32\u0E22 Void",
      rarity: "A",
      element: "psychic",
      archetype: "VOID_SPD",
      role: "Controller",
      str: 56,
      agi: 68,
      sta: 48,
      signatureName: "\u0E1E\u0E32\u0E22\u0E38\u0E20\u0E32\u0E1E\u0E25\u0E27\u0E07\u0E15\u0E32\u0E14\u0E31\u0E1A\u0E27\u0E34\u0E2A\u0E31\u0E22\u0E17\u0E31\u0E28\u0E19\u0E4C",
      signatureEffect: {
        type: "blind",
        duration: 2,
        chance: 0.8
      },
      ability: {
        id: "desert_mirage_veil",
        name: "\u0E21\u0E48\u0E32\u0E19\u0E20\u0E32\u0E1E\u0E25\u0E27\u0E07\u0E15\u0E32\u0E17\u0E30\u0E40\u0E25\u0E17\u0E23\u0E32\u0E22",
        description: "FLEE +12% & HIT +10 \xB7 \u0E1B\u0E31\u0E48\u0E19\u0E1B\u0E48\u0E27\u0E19\u0E41\u0E19\u0E27\u0E23\u0E1A\u0E14\u0E49\u0E27\u0E22\u0E20\u0E32\u0E1E\u0E25\u0E27\u0E07\u0E15\u0E32\u0E17\u0E33\u0E43\u0E2B\u0E49\u0E28\u0E31\u0E15\u0E23\u0E39\u0E42\u0E08\u0E21\u0E15\u0E35\u0E1E\u0E25\u0E32\u0E14\u0E40\u0E1B\u0E49\u0E32"
      },
      defaultSkills: [
        "psychic_l",
        "psychic_aoe",
        "trick_l",
        "catalyst_l"
      ],
      preferredRow: "back",
      backlineChance: 0.8,
      tribe: "spirit"
    },
    {
      id: "obsidian_anubis_guard",
      name: "\u0E2D\u0E07\u0E04\u0E23\u0E31\u0E01\u0E29\u0E4C\u0E2D\u0E2D\u0E1A\u0E0B\u0E34\u0E40\u0E14\u0E35\u0E22\u0E19 Void",
      rarity: "A",
      element: "dark",
      archetype: "VOID_DEF",
      role: "Tank",
      str: 52,
      agi: 42,
      sta: 88,
      signatureName: "\u0E42\u0E25\u0E48\u0E2D\u0E2D\u0E1A\u0E0B\u0E34\u0E40\u0E14\u0E35\u0E22\u0E19\u0E1E\u0E34\u0E17\u0E31\u0E01\u0E29\u0E4C\u0E2A\u0E38\u0E2A\u0E32\u0E19",
      signatureEffect: {
        type: "shield",
        value: 0.28,
        duration: 2
      },
      ability: {
        id: "obsidian_tomb_bulwark",
        name: "\u0E1B\u0E23\u0E32\u0E01\u0E32\u0E23\u0E2B\u0E34\u0E19\u0E14\u0E33\u0E41\u0E2B\u0E48\u0E07\u0E2A\u0E38\u0E2A\u0E32\u0E19",
        description: "BLOCK +14% \xB7 \u0E19\u0E31\u0E01\u0E23\u0E1A\u0E2B\u0E34\u0E19\u0E2D\u0E2D\u0E1A\u0E0B\u0E34\u0E40\u0E14\u0E35\u0E22\u0E19\u0E17\u0E35\u0E48\u0E22\u0E37\u0E19\u0E2B\u0E22\u0E31\u0E14\u0E41\u0E19\u0E27\u0E2B\u0E19\u0E49\u0E32\u0E41\u0E25\u0E30\u0E01\u0E32\u0E07\u0E40\u0E01\u0E23\u0E32\u0E30\u0E1B\u0E01\u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E2D\u0E07\u0E17\u0E31\u0E1E"
      },
      defaultSkills: [
        "dark_l",
        "dark_aoe",
        "defense_l",
        "martial_m2"
      ],
      preferredRow: "front",
      backlineChance: 0.1,
      tribe: "predator"
    },
    {
      id: "sun_scorched_mummy",
      name: "\u0E21\u0E31\u0E21\u0E21\u0E35\u0E48\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E31\u0E19 Void",
      rarity: "S",
      element: "fire",
      archetype: "VOID_BAL",
      role: "Controller",
      str: 68,
      agi: 58,
      sta: 60,
      signatureName: "\u0E1C\u0E49\u0E32\u0E1E\u0E31\u0E19\u0E41\u0E1C\u0E25\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E2A\u0E32\u0E1B\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E31\u0E19",
      signatureEffect: {
        type: "burn",
        duration: 3,
        chance: 0.85
      },
      ability: {
        id: "scorched_linen_curse",
        name: "\u0E04\u0E33\u0E2A\u0E32\u0E1B\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E31\u0E19\u0E41\u0E1C\u0E14\u0E40\u0E1C\u0E32",
        description: "HIT +14 & ATK +8% \xB7 \u0E1B\u0E25\u0E14\u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E04\u0E33\u0E2A\u0E32\u0E1B\u0E40\u0E1C\u0E32\u0E1C\u0E25\u0E32\u0E0D\u0E17\u0E31\u0E49\u0E07\u0E17\u0E35\u0E21 3v3 \u0E2D\u0E22\u0E48\u0E32\u0E07\u0E15\u0E48\u0E2D\u0E40\u0E19\u0E37\u0E48\u0E2D\u0E07"
      },
      defaultSkills: [
        "fire_l",
        "fire_aoe",
        "trick_l",
        "catalyst_l"
      ],
      preferredRow: "mid",
      backlineChance: 0.6,
      tribe: "spirit"
    },
    {
      id: "sandstone_sphinx_sentinel",
      name: "\u0E2A\u0E1F\u0E34\u0E07\u0E0B\u0E4C\u0E28\u0E34\u0E25\u0E32\u0E17\u0E23\u0E32\u0E22 Void",
      rarity: "S",
      element: "earth",
      archetype: "VOID_DEF",
      role: "Tank",
      str: 56,
      agi: 40,
      sta: 92,
      signatureName: "\u0E1B\u0E23\u0E32\u0E01\u0E32\u0E23\u0E2A\u0E1F\u0E34\u0E07\u0E0B\u0E4C\u0E1E\u0E34\u0E17\u0E31\u0E01\u0E29\u0E4C\u0E1E\u0E35\u0E23\u0E30\u0E21\u0E34\u0E14",
      signatureEffect: {
        type: "shield",
        value: 0.3,
        duration: 2
      },
      ability: {
        id: "sphinx_monolith_guard",
        name: "\u0E28\u0E34\u0E25\u0E32\u0E17\u0E23\u0E32\u0E22\u0E19\u0E34\u0E23\u0E31\u0E19\u0E14\u0E23\u0E4C",
        description: "BLOCK +16% \xB7 \u0E23\u0E39\u0E1B\u0E2A\u0E25\u0E31\u0E01\u0E2A\u0E1F\u0E34\u0E07\u0E0B\u0E4C\u0E15\u0E49\u0E2D\u0E07\u0E04\u0E33\u0E2A\u0E32\u0E1B\u0E1C\u0E39\u0E49\u0E22\u0E37\u0E19\u0E15\u0E23\u0E30\u0E2B\u0E07\u0E48\u0E32\u0E19\u0E23\u0E31\u0E1A\u0E01\u0E32\u0E23\u0E42\u0E08\u0E21\u0E15\u0E35\u0E17\u0E38\u0E01\u0E17\u0E34\u0E28\u0E17\u0E32\u0E07\u0E2B\u0E19\u0E49\u0E32\u0E27\u0E34\u0E2B\u0E32\u0E23"
      },
      defaultSkills: [
        "earth_l",
        "earth_aoe",
        "defense_l",
        "defense_aoe"
      ],
      preferredRow: "front",
      backlineChance: 0.1,
      tribe: "beast"
    },
    {
      id: "eclipse_solar_priest",
      name: "\u0E19\u0E31\u0E01\u0E1A\u0E27\u0E0A\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E04\u0E23\u0E32\u0E2A Void",
      rarity: "S",
      element: "light",
      archetype: "VOID_BAL",
      role: "Supporter",
      str: 52,
      agi: 60,
      sta: 72,
      signatureName: "\u0E1A\u0E17\u0E2A\u0E27\u0E14\u0E41\u0E2A\u0E07\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E04\u0E23\u0E32\u0E2A\u0E04\u0E38\u0E49\u0E21\u0E20\u0E31\u0E22",
      signatureEffect: {
        type: "regen_pct",
        value: 0.1,
        duration: 2
      },
      ability: {
        id: "eclipse_radiance_hymn",
        name: "\u0E21\u0E19\u0E15\u0E4C\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E04\u0E23\u0E32\u0E2A\u0E40\u0E22\u0E35\u0E22\u0E27\u0E22\u0E32",
        description: "BLOCK +10% & FLEE +10% \xB7 \u0E04\u0E2D\u0E22\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39\u0E41\u0E25\u0E30\u0E40\u0E2A\u0E23\u0E34\u0E21\u0E40\u0E01\u0E23\u0E32\u0E30\u0E04\u0E38\u0E49\u0E21\u0E01\u0E31\u0E19\u0E43\u0E2B\u0E49\u0E1E\u0E0D\u0E32\u0E01\u0E23\u0E34\u0E1F\u0E1F\u0E2D\u0E19\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E31\u0E19\u0E41\u0E25\u0E30\u0E40\u0E2B\u0E25\u0E48\u0E32\u0E2D\u0E07\u0E04\u0E23\u0E31\u0E01\u0E29\u0E4C"
      },
      defaultSkills: [
        "light_aoe",
        "medical_aoe",
        "defense_l",
        "catalyst_l"
      ],
      preferredRow: "back",
      backlineChance: 0.85,
      tribe: "spirit"
    },
    {
      id: "gale_harpy_raider",
      name: "\u0E2E\u0E32\u0E23\u0E4C\u0E1B\u0E35\u0E1E\u0E32\u0E22\u0E38\u0E25\u0E21\u0E01\u0E23\u0E14 Void",
      rarity: "A",
      element: "wind",
      archetype: "VOID_SPD",
      role: "Assassin",
      str: 68,
      agi: 78,
      sta: 40,
      signatureName: "\u0E01\u0E23\u0E07\u0E40\u0E25\u0E47\u0E1A\u0E25\u0E21\u0E01\u0E23\u0E14\u0E40\u0E09\u0E37\u0E2D\u0E19\u0E40\u0E27\u0E2B\u0E32",
      signatureEffect: {
        type: "bleed",
        duration: 2,
        chance: 0.8
      },
      ability: {
        id: "gale_harpy_dive",
        name: "\u0E42\u0E09\u0E1A\u0E40\u0E09\u0E35\u0E48\u0E22\u0E27\u0E01\u0E23\u0E30\u0E41\u0E2A\u0E25\u0E21\u0E01\u0E23\u0E14",
        description: "SPD +14 & CRI +12% \xB7 \u0E42\u0E09\u0E1A\u0E25\u0E07\u0E08\u0E32\u0E01\u0E1F\u0E32\u0E01\u0E1F\u0E49\u0E32\u0E25\u0E2D\u0E1A\u0E42\u0E08\u0E21\u0E15\u0E35\u0E41\u0E19\u0E27\u0E2B\u0E25\u0E31\u0E07\u0E14\u0E49\u0E27\u0E22\u0E04\u0E27\u0E32\u0E21\u0E40\u0E23\u0E47\u0E27\u0E40\u0E2B\u0E19\u0E37\u0E2D\u0E2A\u0E32\u0E22\u0E25\u0E21"
      },
      defaultSkills: [
        "wind_l",
        "wind_m2",
        "trick_l",
        "martial_l"
      ],
      preferredRow: "mid",
      backlineChance: 0.85,
      tribe: "avian"
    },
    {
      id: "volt_imp_sparker",
      name: "\u0E20\u0E39\u0E15\u0E1B\u0E23\u0E30\u0E08\u0E38\u0E2A\u0E32\u0E22\u0E1F\u0E49\u0E32 Void",
      rarity: "A",
      element: "lightning",
      archetype: "VOID_SPD",
      role: "Controller",
      str: 58,
      agi: 72,
      sta: 48,
      signatureName: "\u0E04\u0E25\u0E37\u0E48\u0E19\u0E1B\u0E23\u0E30\u0E08\u0E38\u0E2D\u0E31\u0E2A\u0E19\u0E35\u0E2A\u0E30\u0E01\u0E14\u0E23\u0E48\u0E32\u0E07",
      signatureEffect: {
        type: "stun",
        duration: 1,
        chance: 0.65
      },
      ability: {
        id: "volt_spark_discharge",
        name: "\u0E1B\u0E23\u0E30\u0E08\u0E38\u0E2A\u0E32\u0E22\u0E1F\u0E49\u0E32\u0E1B\u0E48\u0E27\u0E19\u0E23\u0E30\u0E1A\u0E1A",
        description: "SPD +10 & HIT +14 \xB7 \u0E1B\u0E25\u0E14\u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E01\u0E23\u0E30\u0E41\u0E2A\u0E44\u0E1F\u0E1F\u0E49\u0E32\u0E23\u0E1A\u0E01\u0E27\u0E19\u0E41\u0E19\u0E27\u0E23\u0E1A\u0E41\u0E25\u0E30\u0E17\u0E33\u0E43\u0E2B\u0E49\u0E28\u0E31\u0E15\u0E23\u0E39\u0E0A\u0E30\u0E07\u0E31\u0E01"
      },
      defaultSkills: [
        "lightning_l",
        "lightning_aoe",
        "trick_l",
        "catalyst_l"
      ],
      preferredRow: "back",
      backlineChance: 0.8,
      tribe: "spirit"
    },
    {
      id: "sky_golem_turbine",
      name: "\u0E42\u0E01\u0E40\u0E25\u0E21\u0E01\u0E31\u0E07\u0E2B\u0E31\u0E19\u0E40\u0E27\u0E2B\u0E32 Void",
      rarity: "A",
      element: "wind",
      archetype: "VOID_DEF",
      role: "Tank",
      str: 56,
      agi: 48,
      sta: 90,
      signatureName: "\u0E1E\u0E32\u0E22\u0E38\u0E2B\u0E21\u0E38\u0E19\u0E01\u0E31\u0E07\u0E2B\u0E31\u0E19\u0E40\u0E01\u0E23\u0E32\u0E30\u0E28\u0E34\u0E25\u0E32",
      signatureEffect: {
        type: "shield",
        value: 0.28,
        duration: 2
      },
      ability: {
        id: "turbine_cyclone_shell",
        name: "\u0E40\u0E01\u0E23\u0E32\u0E30\u0E1E\u0E32\u0E22\u0E38\u0E2B\u0E21\u0E38\u0E19\u0E40\u0E27\u0E2B\u0E32",
        description: "BLOCK +14% & FLEE +8% \xB7 \u0E42\u0E01\u0E40\u0E25\u0E21\u0E28\u0E34\u0E25\u0E32\u0E25\u0E2D\u0E22\u0E1F\u0E49\u0E32\u0E17\u0E35\u0E48\u0E43\u0E0A\u0E49\u0E43\u0E1A\u0E1E\u0E31\u0E14\u0E01\u0E31\u0E07\u0E2B\u0E31\u0E19\u0E25\u0E21\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E42\u0E25\u0E48\u0E1E\u0E32\u0E22\u0E38\u0E1B\u0E01\u0E1B\u0E49\u0E2D\u0E07\u0E17\u0E35\u0E21"
      },
      defaultSkills: [
        "wind_l",
        "wind_aoe",
        "defense_l",
        "defense_aoe"
      ],
      preferredRow: "front",
      backlineChance: 0.1,
      tribe: "spirit"
    },
    {
      id: "storm_cloud_wyvern",
      name: "\u0E21\u0E31\u0E07\u0E01\u0E23\u0E40\u0E21\u0E06\u0E1E\u0E32\u0E22\u0E38 Void",
      rarity: "A",
      element: "lightning",
      archetype: "VOID_ATK",
      role: "Striker",
      str: 78,
      agi: 62,
      sta: 54,
      signatureName: "\u0E2D\u0E31\u0E2A\u0E19\u0E35\u0E1A\u0E32\u0E15\u0E40\u0E21\u0E06\u0E17\u0E21\u0E34\u0E2C\u0E17\u0E30\u0E25\u0E27\u0E07\u0E40\u0E01\u0E23\u0E32\u0E30",
      signatureEffect: {
        type: "debuff_def",
        value: 0.25,
        duration: 2
      },
      ability: {
        id: "storm_wyvern_surge",
        name: "\u0E04\u0E25\u0E37\u0E48\u0E19\u0E2D\u0E31\u0E2A\u0E19\u0E35\u0E40\u0E21\u0E06\u0E1E\u0E32\u0E22\u0E38",
        description: "ATK +12% & CRI +10% \xB7 \u0E1E\u0E48\u0E19\u0E2A\u0E32\u0E22\u0E1F\u0E49\u0E32\u0E41\u0E23\u0E07\u0E2A\u0E39\u0E07\u0E40\u0E08\u0E32\u0E30\u0E17\u0E30\u0E25\u0E27\u0E07\u0E40\u0E01\u0E23\u0E32\u0E30\u0E41\u0E19\u0E27\u0E2B\u0E19\u0E49\u0E32\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E14\u0E38\u0E14\u0E31\u0E19"
      },
      defaultSkills: [
        "lightning_l",
        "lightning_aoe",
        "martial_l",
        "catalyst_m2"
      ],
      preferredRow: "front",
      backlineChance: 0.2,
      tribe: "reptile"
    },
    {
      id: "tempest_valkyrie_hawk",
      name: "\u0E40\u0E2B\u0E22\u0E35\u0E48\u0E22\u0E27\u0E2D\u0E31\u0E28\u0E27\u0E34\u0E19\u0E27\u0E32\u0E22\u0E38 Void",
      rarity: "S",
      element: "wind",
      archetype: "VOID_ATK",
      role: "Striker",
      str: 80,
      agi: 74,
      sta: 52,
      signatureName: "\u0E1E\u0E32\u0E22\u0E38\u0E43\u0E1A\u0E21\u0E35\u0E14\u0E27\u0E32\u0E22\u0E38\u0E1E\u0E34\u0E1E\u0E32\u0E01\u0E29\u0E32",
      signatureEffect: {
        type: "bleed",
        duration: 3,
        chance: 0.85
      },
      ability: {
        id: "valkyrie_gale_edge",
        name: "\u0E1B\u0E35\u0E01\u0E04\u0E21\u0E43\u0E1A\u0E21\u0E35\u0E14\u0E1E\u0E32\u0E22\u0E38",
        description: "CRI +16% & SPD +10 \xB7 \u0E19\u0E31\u0E01\u0E23\u0E1A\u0E27\u0E34\u0E2B\u0E04\u0E41\u0E2B\u0E48\u0E07\u0E14\u0E34\u0E19\u0E41\u0E14\u0E19\u0E25\u0E2D\u0E22\u0E1F\u0E49\u0E32\u0E1C\u0E39\u0E49\u0E2A\u0E32\u0E14\u0E04\u0E21\u0E27\u0E32\u0E22\u0E38\u0E42\u0E08\u0E21\u0E15\u0E35\u0E2B\u0E21\u0E39\u0E48\u0E23\u0E38\u0E19\u0E41\u0E23\u0E07"
      },
      defaultSkills: [
        "wind_l",
        "wind_aoe",
        "martial_l",
        "catalyst_l"
      ],
      preferredRow: "mid",
      backlineChance: 0.55,
      tribe: "avian"
    },
    {
      id: "void_coil_sentinel",
      name: "\u0E2B\u0E38\u0E48\u0E19\u0E40\u0E2A\u0E32\u0E2D\u0E31\u0E2A\u0E19\u0E35 Void",
      rarity: "S",
      element: "lightning",
      archetype: "VOID_DEF",
      role: "Tank",
      str: 60,
      agi: 44,
      sta: 96,
      signatureName: "\u0E1B\u0E23\u0E32\u0E01\u0E32\u0E23\u0E02\u0E14\u0E25\u0E27\u0E14\u0E2D\u0E31\u0E2A\u0E19\u0E35\u0E17\u0E21\u0E34\u0E2C",
      signatureEffect: {
        type: "shield",
        value: 0.32,
        duration: 2
      },
      ability: {
        id: "void_tesla_barrier",
        name: "\u0E2A\u0E19\u0E32\u0E21\u0E1E\u0E25\u0E31\u0E07\u0E02\u0E14\u0E25\u0E27\u0E14 Void",
        description: "BLOCK +16% \xB7 \u0E2B\u0E38\u0E48\u0E19\u0E1C\u0E39\u0E49\u0E1E\u0E34\u0E17\u0E31\u0E01\u0E29\u0E4C\u0E41\u0E01\u0E19\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E2A\u0E32\u0E22\u0E1F\u0E49\u0E32\u0E17\u0E35\u0E48\u0E14\u0E39\u0E14\u0E0B\u0E31\u0E1A\u0E14\u0E32\u0E40\u0E21\u0E08\u0E41\u0E25\u0E30\u0E01\u0E32\u0E07\u0E40\u0E01\u0E23\u0E32\u0E30\u0E44\u0E1F\u0E1F\u0E49\u0E32\u0E43\u0E2B\u0E49\u0E17\u0E31\u0E49\u0E07\u0E17\u0E35\u0E21"
      },
      defaultSkills: [
        "lightning_l",
        "lightning_aoe",
        "defense_l",
        "defense_aoe"
      ],
      preferredRow: "front",
      backlineChance: 0.1,
      tribe: "spirit"
    },
    {
      id: "aether_wind_oracle",
      name: "\u0E1C\u0E39\u0E49\u0E2B\u0E22\u0E31\u0E48\u0E07\u0E23\u0E39\u0E49\u0E2A\u0E32\u0E22\u0E25\u0E21\u0E40\u0E27\u0E2B\u0E32 Void",
      rarity: "S",
      element: "psychic",
      archetype: "VOID_BAL",
      role: "Supporter",
      str: 54,
      agi: 66,
      sta: 74,
      signatureName: "\u0E1E\u0E23\u0E2A\u0E32\u0E22\u0E25\u0E21\u0E40\u0E27\u0E2B\u0E32\u0E1F\u0E37\u0E49\u0E19\u0E04\u0E37\u0E19\u0E1E\u0E25\u0E31\u0E07",
      signatureEffect: {
        type: "regen_pct",
        value: 0.1,
        duration: 2
      },
      ability: {
        id: "aether_breeze_blessing",
        name: "\u0E21\u0E19\u0E15\u0E4C\u0E2A\u0E32\u0E22\u0E25\u0E21\u0E28\u0E31\u0E01\u0E14\u0E34\u0E4C\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C",
        description: "SPD +10 & FLEE +12% \xB7 \u0E19\u0E31\u0E01\u0E1A\u0E27\u0E0A\u0E41\u0E2B\u0E48\u0E07\u0E14\u0E34\u0E19\u0E41\u0E14\u0E19\u0E25\u0E2D\u0E22\u0E1F\u0E49\u0E32\u0E1C\u0E39\u0E49\u0E04\u0E2D\u0E22\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39\u0E41\u0E25\u0E30\u0E2B\u0E19\u0E38\u0E19\u0E1E\u0E25\u0E31\u0E07\u0E43\u0E2B\u0E49\u0E18\u0E31\u0E19\u0E40\u0E14\u0E2D\u0E23\u0E4C\u0E40\u0E1A\u0E34\u0E23\u0E4C\u0E14"
      },
      defaultSkills: [
        "psychic_aoe",
        "medical_aoe",
        "defense_l",
        "catalyst_l"
      ],
      preferredRow: "back",
      backlineChance: 0.85,
      tribe: "spirit"
    },
    {
      id: "frostbite_dire_wolf",
      name: "\u0E2B\u0E21\u0E32\u0E1B\u0E48\u0E32\u0E40\u0E2B\u0E21\u0E31\u0E19\u0E15\u0E4C Void",
      rarity: "A",
      element: "ice",
      archetype: "VOID_SPD",
      role: "Assassin",
      str: 72,
      agi: 80,
      sta: 42,
      signatureName: "\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E2B\u0E34\u0E21\u0E30\u0E01\u0E31\u0E14\u0E01\u0E23\u0E48\u0E2D\u0E19\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13",
      signatureEffect: {
        type: "freeze",
        duration: 1,
        chance: 0.6
      },
      ability: {
        id: "frostbite_pack_fang",
        name: "\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E40\u0E2B\u0E21\u0E31\u0E19\u0E15\u0E4C\u0E25\u0E2D\u0E1A\u0E2A\u0E31\u0E07\u0E2B\u0E32\u0E23",
        description: "CRI +14% & SPD +12 \xB7 \u0E1E\u0E38\u0E48\u0E07\u0E25\u0E2D\u0E1A\u0E01\u0E31\u0E14\u0E41\u0E19\u0E27\u0E2B\u0E25\u0E31\u0E07\u0E17\u0E48\u0E32\u0E21\u0E01\u0E25\u0E32\u0E07\u0E2B\u0E34\u0E21\u0E30\u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E42\u0E2D\u0E01\u0E32\u0E2A\u0E41\u0E0A\u0E48\u0E41\u0E02\u0E47\u0E07\u0E40\u0E2B\u0E22\u0E37\u0E48\u0E2D"
      },
      defaultSkills: [
        "ice_l",
        "ice_m2",
        "trick_l",
        "martial_l"
      ],
      preferredRow: "mid",
      backlineChance: 0.85,
      tribe: "predator"
    },
    {
      id: "glacier_shard_crab",
      name: "\u0E1B\u0E39\u0E40\u0E01\u0E23\u0E32\u0E30\u0E18\u0E32\u0E23\u0E19\u0E49\u0E33\u0E41\u0E02\u0E47\u0E07 Void",
      rarity: "A",
      element: "water",
      archetype: "VOID_DEF",
      role: "Tank",
      str: 58,
      agi: 44,
      sta: 94,
      signatureName: "\u0E01\u0E23\u0E30\u0E14\u0E2D\u0E07\u0E18\u0E32\u0E23\u0E19\u0E49\u0E33\u0E41\u0E02\u0E47\u0E07\u0E2A\u0E30\u0E17\u0E49\u0E2D\u0E19\u0E04\u0E25\u0E37\u0E48\u0E19",
      signatureEffect: {
        type: "shield",
        value: 0.3,
        duration: 2
      },
      ability: {
        id: "glacier_carapace_guard",
        name: "\u0E01\u0E23\u0E30\u0E14\u0E2D\u0E07\u0E19\u0E49\u0E33\u0E41\u0E02\u0E47\u0E07\u0E19\u0E34\u0E23\u0E31\u0E19\u0E14\u0E23\u0E4C",
        description: "BLOCK +15% \xB7 \u0E01\u0E32\u0E07\u0E42\u0E25\u0E48\u0E18\u0E32\u0E23\u0E19\u0E49\u0E33\u0E41\u0E02\u0E47\u0E07\u0E2B\u0E19\u0E32\u0E41\u0E19\u0E48\u0E19\u0E23\u0E31\u0E1A\u0E01\u0E32\u0E23\u0E42\u0E08\u0E21\u0E15\u0E35\u0E41\u0E19\u0E27\u0E2B\u0E19\u0E49\u0E32\u0E43\u0E2B\u0E49\u0E01\u0E2D\u0E07\u0E17\u0E31\u0E1E"
      },
      defaultSkills: [
        "water_l",
        "water_aoe",
        "defense_l",
        "defense_aoe"
      ],
      preferredRow: "front",
      backlineChance: 0.1,
      tribe: "aquatic"
    },
    {
      id: "blizzard_owl_mystic",
      name: "\u0E19\u0E01\u0E2E\u0E39\u0E01\u0E1E\u0E32\u0E22\u0E38\u0E2B\u0E34\u0E21\u0E30 Void",
      rarity: "A",
      element: "ice",
      archetype: "VOID_SPD",
      role: "Controller",
      str: 60,
      agi: 74,
      sta: 50,
      signatureName: "\u0E1E\u0E32\u0E22\u0E38\u0E2B\u0E34\u0E21\u0E30\u0E2A\u0E30\u0E01\u0E14\u0E01\u0E32\u0E23\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E44\u0E2B\u0E27",
      signatureEffect: {
        type: "freeze",
        duration: 1,
        chance: 0.65
      },
      ability: {
        id: "blizzard_wing_chill",
        name: "\u0E1B\u0E35\u0E01\u0E1E\u0E32\u0E22\u0E38\u0E2B\u0E34\u0E21\u0E30\u0E40\u0E22\u0E37\u0E2D\u0E01\u0E41\u0E02\u0E47\u0E07",
        description: "HIT +14 & SPD +10 \xB7 \u0E1E\u0E31\u0E14\u0E1E\u0E32\u0E22\u0E38\u0E2B\u0E34\u0E21\u0E30\u0E41\u0E0A\u0E48\u0E41\u0E02\u0E47\u0E07\u0E41\u0E25\u0E30\u0E01\u0E48\u0E2D\u0E01\u0E27\u0E19\u0E08\u0E31\u0E07\u0E2B\u0E27\u0E30\u0E01\u0E32\u0E23\u0E2D\u0E2D\u0E01\u0E2A\u0E01\u0E34\u0E25\u0E02\u0E2D\u0E07\u0E28\u0E31\u0E15\u0E23\u0E39"
      },
      defaultSkills: [
        "ice_l",
        "ice_aoe",
        "trick_l",
        "catalyst_l"
      ],
      preferredRow: "back",
      backlineChance: 0.8,
      tribe: "avian"
    },
    {
      id: "icicle_fang_boar",
      name: "\u0E2B\u0E21\u0E39\u0E1B\u0E48\u0E32\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E19\u0E49\u0E33\u0E41\u0E02\u0E47\u0E07 Void",
      rarity: "A",
      element: "earth",
      archetype: "VOID_ATK",
      role: "Striker",
      str: 82,
      agi: 58,
      sta: 60,
      signatureName: "\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E19\u0E49\u0E33\u0E41\u0E02\u0E47\u0E07\u0E1E\u0E38\u0E48\u0E07\u0E0A\u0E19\u0E17\u0E25\u0E32\u0E22\u0E41\u0E19\u0E27\u0E2B\u0E19\u0E49\u0E32",
      signatureEffect: {
        type: "debuff_def",
        value: 0.28,
        duration: 2
      },
      ability: {
        id: "icicle_tusk_charge",
        name: "\u0E1E\u0E38\u0E48\u0E07\u0E0A\u0E19\u0E40\u0E02\u0E35\u0E49\u0E22\u0E27\u0E19\u0E49\u0E33\u0E41\u0E02\u0E47\u0E07",
        description: "ATK +14% \xB7 \u0E1E\u0E38\u0E48\u0E07\u0E01\u0E23\u0E30\u0E41\u0E17\u0E01\u0E41\u0E19\u0E27\u0E2B\u0E19\u0E49\u0E32\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E14\u0E38\u0E14\u0E31\u0E19\u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E17\u0E33\u0E25\u0E32\u0E22\u0E40\u0E01\u0E23\u0E32\u0E30\u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E19"
      },
      defaultSkills: [
        "earth_l",
        "earth_aoe",
        "martial_l",
        "catalyst_m2"
      ],
      preferredRow: "front",
      backlineChance: 0.15,
      tribe: "beast"
    },
    {
      id: "frozen_citadel_knight",
      name: "\u0E2D\u0E31\u0E28\u0E27\u0E34\u0E19\u0E40\u0E01\u0E23\u0E32\u0E30\u0E19\u0E49\u0E33\u0E41\u0E02\u0E47\u0E07 Void",
      rarity: "S",
      element: "ice",
      archetype: "VOID_DEF",
      role: "Tank",
      str: 64,
      agi: 46,
      sta: 100,
      signatureName: "\u0E1B\u0E23\u0E32\u0E01\u0E32\u0E23\u0E40\u0E2B\u0E21\u0E31\u0E19\u0E15\u0E4C\u0E1E\u0E34\u0E17\u0E31\u0E01\u0E29\u0E4C\u0E19\u0E04\u0E23",
      signatureEffect: {
        type: "shield",
        value: 0.34,
        duration: 2
      },
      ability: {
        id: "frozen_knight_bastion",
        name: "\u0E40\u0E01\u0E23\u0E32\u0E30\u0E28\u0E34\u0E25\u0E32\u0E19\u0E49\u0E33\u0E41\u0E02\u0E47\u0E07\u0E0A\u0E31\u0E49\u0E19\u0E22\u0E2D\u0E14",
        description: "BLOCK +18% \xB7 \u0E2D\u0E31\u0E28\u0E27\u0E34\u0E19\u0E1C\u0E39\u0E49\u0E1E\u0E34\u0E17\u0E31\u0E01\u0E29\u0E4C\u0E19\u0E04\u0E23\u0E40\u0E22\u0E37\u0E2D\u0E01\u0E41\u0E02\u0E47\u0E07 \u0E22\u0E37\u0E19\u0E23\u0E31\u0E1A\u0E14\u0E32\u0E40\u0E21\u0E08\u0E41\u0E19\u0E27\u0E2B\u0E19\u0E49\u0E32\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E44\u0E21\u0E48\u0E2B\u0E27\u0E31\u0E48\u0E19\u0E44\u0E2B\u0E27"
      },
      defaultSkills: [
        "ice_l",
        "ice_aoe",
        "defense_l",
        "defense_aoe"
      ],
      preferredRow: "front",
      backlineChance: 0.1,
      tribe: "spirit"
    },
    {
      id: "permafrost_wraith",
      name: "\u0E20\u0E39\u0E15\u0E19\u0E49\u0E33\u0E41\u0E02\u0E47\u0E07\u0E19\u0E34\u0E23\u0E31\u0E19\u0E14\u0E23\u0E4C Void",
      rarity: "S",
      element: "dark",
      archetype: "VOID_BAL",
      role: "Controller",
      str: 70,
      agi: 70,
      sta: 58,
      signatureName: "\u0E04\u0E33\u0E2A\u0E32\u0E1B\u0E40\u0E2B\u0E21\u0E31\u0E19\u0E15\u0E4C\u0E19\u0E34\u0E23\u0E31\u0E19\u0E14\u0E23\u0E4C\u0E1B\u0E34\u0E14\u0E1C\u0E19\u0E36\u0E01",
      signatureEffect: {
        type: "silence",
        duration: 2,
        chance: 0.75
      },
      ability: {
        id: "permafrost_chill_veil",
        name: "\u0E21\u0E48\u0E32\u0E19\u0E40\u0E22\u0E37\u0E2D\u0E01\u0E41\u0E02\u0E47\u0E07\u0E1B\u0E34\u0E14\u0E1C\u0E19\u0E36\u0E01\u0E2A\u0E01\u0E34\u0E25",
        description: "HIT +16 & FLEE +10% \xB7 \u0E41\u0E1C\u0E48\u0E44\u0E2D\u0E40\u0E22\u0E47\u0E19\u0E21\u0E37\u0E14\u0E21\u0E34\u0E14\u0E1B\u0E34\u0E14\u0E1C\u0E19\u0E36\u0E01\u0E01\u0E32\u0E23\u0E43\u0E0A\u0E49\u0E2A\u0E01\u0E34\u0E25\u0E02\u0E2D\u0E07\u0E17\u0E35\u0E21\u0E15\u0E23\u0E07\u0E02\u0E49\u0E32\u0E21"
      },
      defaultSkills: [
        "dark_l",
        "dark_aoe",
        "trick_l",
        "catalyst_l"
      ],
      preferredRow: "mid",
      backlineChance: 0.65,
      tribe: "spirit"
    },
    {
      id: "glacial_frost_shaman",
      name: "\u0E0A\u0E32\u0E41\u0E21\u0E19\u0E40\u0E2B\u0E21\u0E31\u0E19\u0E15\u0E4C Void",
      rarity: "S",
      element: "ice",
      archetype: "VOID_BAL",
      role: "Supporter",
      str: 56,
      agi: 64,
      sta: 78,
      signatureName: "\u0E21\u0E19\u0E15\u0E4C\u0E40\u0E2B\u0E21\u0E31\u0E19\u0E15\u0E4C\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39\u0E41\u0E25\u0E30\u0E01\u0E32\u0E07\u0E40\u0E01\u0E23\u0E32\u0E30",
      signatureEffect: {
        type: "regen_pct",
        value: 0.12,
        duration: 2
      },
      ability: {
        id: "glacial_shaman_blessing",
        name: "\u0E1E\u0E23\u0E1C\u0E25\u0E36\u0E01\u0E19\u0E49\u0E33\u0E41\u0E02\u0E47\u0E07\u0E40\u0E22\u0E35\u0E22\u0E27\u0E22\u0E32",
        description: "BLOCK +12% & FLEE +10% \xB7 \u0E04\u0E2D\u0E22\u0E1F\u0E37\u0E49\u0E19\u0E1F\u0E39 HP \u0E41\u0E25\u0E30\u0E40\u0E2A\u0E23\u0E34\u0E21\u0E40\u0E01\u0E23\u0E32\u0E30\u0E19\u0E49\u0E33\u0E41\u0E02\u0E47\u0E07\u0E43\u0E2B\u0E49\u0E40\u0E27\u0E19\u0E14\u0E34\u0E42\u0E01\u0E41\u0E25\u0E30\u0E40\u0E22\u0E15\u0E34"
      },
      defaultSkills: [
        "ice_aoe",
        "medical_aoe",
        "defense_l",
        "catalyst_l"
      ],
      preferredRow: "back",
      backlineChance: 0.85,
      tribe: "spirit"
    }
  ]
};

// src/ui/pet_sprites_manifest.json
var pet_sprites_manifest_default = [
  "abyssal_leech",
  "african_buffalo",
  "akhal_teke",
  "alpaca",
  "ammut",
  "anaconda",
  "anomalous_rockling",
  "anteater",
  "apophis",
  "armadillo",
  "axolotl",
  "aye_aye",
  "azure_dragon",
  "bai_ze",
  "bakedanuki",
  "baku",
  "barometz",
  "basalt_forge_golem",
  "basilisk",
  "bat",
  "bee",
  "beelzebub",
  "beetle",
  "behemoth",
  "beluga",
  "bighorn",
  "black_mamba",
  "black_panther",
  "black_vulture",
  "black_widow",
  "blue_whale",
  "buffalo",
  "bull",
  "bullet_ant",
  "butterfly",
  "caladrius",
  "camazotz",
  "camel",
  "capybara",
  "caracal",
  "cassowary",
  "cat",
  "catoblepas",
  "caustic_acid_jelly",
  "cavern_crystal_golem",
  "centipede",
  "cerberus",
  "chameleon",
  "charybdis",
  "cheetah",
  "chimera",
  "cinder_bat",
  "clouded_leopard",
  "cockroach",
  "condor",
  "cone_snail",
  "cougar",
  "crab",
  "crane",
  "crocodile",
  "crow",
  "crypt_skeleton_hound",
  "cursed_piranha_swarm",
  "cursed_wisp",
  "deathstalker",
  "deer",
  "dog",
  "dolphin",
  "dove",
  "eagle",
  "echo_cave_wyvern",
  "electric_catfish",
  "electric_eel",
  "electric_ray",
  "elephant",
  "ember_beetle",
  "erawan",
  "ermine",
  "falcon",
  "fenrir",
  "firefly",
  "flamingo",
  "flying_fish",
  "fox",
  "frilled_lizard",
  "frog",
  "frost_sea_urchin",
  "gale_swarm_orb",
  "garuda",
  "giant_dragonfly",
  "giant_tortoise",
  "gibbon",
  "gila_monster",
  "giraffe",
  "goat",
  "gorilla",
  "grizzly",
  "gyrfalcon",
  "hamster",
  "harpy_eagle",
  "hippo",
  "honey_badger",
  "hornbill",
  "hornet",
  "horse",
  "horseshoe_crab",
  "hraesvelgr",
  "hyena",
  "jaguar",
  "jellyfish",
  "jin_chan",
  "kamaitachi",
  "kangaroo",
  "karkinos",
  "khalkotauroi",
  "king_basilisk",
  "koala",
  "komodo",
  "kraken",
  "krill",
  "kui",
  "lava_scorpion",
  "leaf_insect",
  "lemur",
  "leopard",
  "leopard_seal",
  "leviathan",
  "lion",
  "lynx",
  "maelstrom_wisp",
  "magma_ooze",
  "makara",
  "mammoth",
  "manticore",
  "mantis",
  "mist_droplet_blob",
  "mole",
  "mongoose",
  "monkey",
  "moose",
  "mouflon",
  "naga",
  "narwhal",
  "nemean_lion",
  "nine_tailed_fox",
  "nue",
  "obsidian_warden",
  "ocelot",
  "octopus",
  "okapi",
  "orangutan",
  "orca",
  "ostrich",
  "owl",
  "panda",
  "pangolin",
  "parrot",
  "peacock",
  "pegasus",
  "penguin",
  "perentie",
  "phantom_mandrake",
  "phoenix",
  "pig",
  "piranha",
  "pistol_shrimp",
  "pitohui",
  "pixiu",
  "platypus",
  "polar_bear",
  "porcupine",
  "prairie_dog",
  "puffin",
  "putrid_slime",
  "pyre_wisp",
  "qilin",
  "queen_ant",
  "queen_bee",
  "quetzal",
  "rabbit",
  "raiju",
  "rat",
  "reindeer",
  "rhino",
  "rooster",
  "salamander",
  "sand_cat",
  "sand_frog",
  "scarab",
  "sea_lion",
  "sea_otter",
  "seagull",
  "serow",
  "shadow_parasite",
  "shark",
  "sidewinder",
  "simurgh",
  "siren_jelly",
  "skoll",
  "sloth",
  "slow_loris",
  "snail",
  "snake",
  "snow_leopard",
  "solar_griffin",
  "soul_reaper_mantis",
  "sperm_whale",
  "sphynx_cat",
  "squirrel",
  "star_nosed_mole",
  "starfish",
  "stonefish",
  "storm_barnacle",
  "styx_lantern_wraith",
  "sun_stag",
  "swan",
  "swordfish",
  "tapir",
  "tarasque",
  "tartarus_soul_priest",
  "tasmanian_devil",
  "thunderbird",
  "tiger",
  "tiger_beetle",
  "toad",
  "tokay_gecko",
  "toxic_sporeling",
  "trench_angler",
  "tsuchigumo",
  "turtle",
  "underworld_fungus_shaman",
  "unicorn",
  "vampire_squid",
  "verdant_hydra",
  "void_coral_golem",
  "void_thornvine",
  "walrus",
  "wendigo",
  "weretiger_saming",
  "white_bison",
  "white_elephant",
  "white_lion",
  "wild_boar",
  "wolf",
  "wolverine",
  "wombat",
  "woodpecker",
  "xuanwu",
  "yak",
  "yatagarasu",
  "yeti",
  "zebra",
  "ziz"
];

// src/ui/pet_sprites.ts
var UNIT_ELEMENT_MAP = {};
for (const h of heroes_default.heroes || []) {
  if (h && h.id && h.element) {
    UNIT_ELEMENT_MAP[h.id.toLowerCase()] = h.element;
  }
}
for (const e of enemies_default.enemies || []) {
  if (e && e.id && e.element) {
    UNIT_ELEMENT_MAP[e.id.toLowerCase()] = e.element;
  }
}
var ELEMENT_SPRITE_BASE_COLORS = {
  fire: "#ff5722",
  // แดงเพลิง - ส้มโชติช่วง - ทองอำพัน
  water: "#29b6f6",
  // น้ำเงินมหาสมุทร - ฟ้าอควา - ขาวฟองคลื่น
  wind: "#26a69a",
  // เขียวมรกตสายลม - มิ้นต์สว่าง - ขาวขนนก
  lightning: "#ffca28",
  // เหลืองอัสนี - ทองคำสว่าง - ฟ้าสปาร์ค
  electric: "#ffca28",
  // Alias เข้ากันได้กับข้อมูลเดิม
  ice: "#80deea",
  // ฟ้าคริสตัลเหมันต์ - น้ำเงินเกล็ดหิมะ - ขาวเพชร
  earth: "#8d6e63",
  // น้ำตาลศิลา - ทองแดงอำพัน - เทาแกรนิต
  plant: "#66bb6a",
  // เขียวใบไม้สด - เขียวหยก - ทองละอองเกสร
  poison: "#ab47bc",
  // ม่วงพิษนีออน - เขียวกรดกัมมันตรังสี - ดำทมิฬ
  light: "#ffee58",
  // ขาวมุกศักดิ์สิทธิ์ - ทองสุริยะ - ฟ้าสวรรค์
  dark: "#7e57c2",
  // ดำอเวจี - ม่วงมิติมืด - แดงโลหิตจันทรา
  psychic: "#ec407a"
  // ชมพูมาเจนต้าพลังจิต - ม่วงคอสมิก - ฟ้าเรืองแสง
};
function createStandardPetSpriteSet(heroId, element) {
  const id = heroId.toLowerCase();
  const elem = element || UNIT_ELEMENT_MAP[id] || "fire";
  return {
    heroId: id,
    idle: `/assets/sprites/${id}/${id}_idle.png`,
    attack: `/assets/sprites/${id}/${id}_attack.png`,
    hit: `/assets/sprites/${id}/${id}_hit.png`,
    elementBaseColor: ELEMENT_SPRITE_BASE_COLORS[elem] || "#ffd54f"
  };
}
var ACTIVE_SPRITE_IDS = new Set(
  (pet_sprites_manifest_default || []).map((id) => id.toLowerCase())
);
var PET_SPRITE_REGISTRY = {};
for (const id of ACTIVE_SPRITE_IDS) {
  PET_SPRITE_REGISTRY[id] = createStandardPetSpriteSet(id);
}
function registerDynamicPetSprite(heroId, customUrls) {
  const key = heroId.toLowerCase();
  ACTIVE_SPRITE_IDS.add(key);
  const standard = createStandardPetSpriteSet(key);
  PET_SPRITE_REGISTRY[key] = {
    heroId: key,
    idle: customUrls?.idle || standard.idle,
    attack: customUrls?.attack || standard.attack,
    hit: customUrls?.hit || standard.hit,
    elementBaseColor: standard.elementBaseColor
  };
  return PET_SPRITE_REGISTRY[key];
}

// src/ui/toast.ts
function showToast(message, type = "info") {
  let container = document.getElementById("toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    container.className = "toast-container";
    document.body.appendChild(container);
  }
  const toast = document.createElement("div");
  toast.className = `toast-item toast-${type}`;
  toast.innerHTML = message;
  container.appendChild(toast);
  window.setTimeout(() => {
    toast.classList.add("toast-fade-out");
    window.setTimeout(() => {
      toast.remove();
    }, 400);
  }, 2600);
}

// src/ui/sprite_studio_view.ts
var ALL_SPRITE_POSES = ["idle", "attack", "hit"];
var studioState = {
  searchQuery: "",
  selectedElement: "all",
  selectedRarity: "all",
  selectedStatus: "all",
  activeModalUnitId: null,
  activePreviewPose: "idle",
  uploadMode: "multi",
  autoRemoveBg: true,
  bgTolerance: "normal",
  stagedRawFiles: {},
  stagedImages: {},
  isProcessing: false,
  isSaving: false,
  statusCache: {},
  unitVersions: {}
};
var studioScrollState = {
  pageScrollY: 0,
  containerScrollTop: 0,
  modalBodyScrollTop: 0,
  modalBackdropScrollTop: 0
};
function readPageScrollY() {
  const winY = typeof window !== "undefined" && typeof window.scrollY === "number" ? window.scrollY : 0;
  if (typeof document === "undefined") return winY;
  const docScroll = document.scrollingElement?.scrollTop || 0;
  const docElScroll = document.documentElement?.scrollTop || 0;
  const bodyScroll = document.body?.scrollTop || 0;
  return Math.max(0, winY, docScroll, docElScroll, bodyScroll);
}
function writePageScrollY(y) {
  const safeY = Math.max(0, y || 0);
  if (typeof window !== "undefined" && typeof window.scrollTo === "function") {
    window.scrollTo(0, safeY);
  }
  if (typeof document !== "undefined") {
    if (document.scrollingElement) document.scrollingElement.scrollTop = safeY;
    if (document.documentElement) document.documentElement.scrollTop = safeY;
    if (document.body) document.body.scrollTop = safeY;
  }
}
function captureStudioScrollState(container) {
  studioScrollState.pageScrollY = readPageScrollY();
  const contentScrollEl = container ?? (typeof document !== "undefined" ? document.querySelector("#core-tab-content") : null);
  studioScrollState.containerScrollTop = Math.max(0, contentScrollEl?.scrollTop || 0);
  const modalBody = container?.querySelector(".studio-modal-body");
  const modalBackdrop = container?.querySelector(".studio-modal-backdrop");
  if (modalBody) {
    studioScrollState.modalBodyScrollTop = Math.max(0, modalBody.scrollTop || 0);
  }
  if (modalBackdrop) {
    studioScrollState.modalBackdropScrollTop = Math.max(0, modalBackdrop.scrollTop || 0);
  }
  return { ...studioScrollState };
}
function restoreStudioScrollState(container, options = {}) {
  const { restorePage = true, restoreModal = true } = options;
  const apply = () => {
    const liveContentEl = (container && (!("isConnected" in container) || container.isConnected !== false) ? container : null) ?? (typeof document !== "undefined" ? document.querySelector("#core-tab-content") : null);
    if (restorePage) {
      if (liveContentEl && studioScrollState.containerScrollTop > 0) {
        liveContentEl.scrollTop = studioScrollState.containerScrollTop;
      }
      if (studioScrollState.pageScrollY > 0) {
        writePageScrollY(studioScrollState.pageScrollY);
      }
    }
    if (restoreModal && liveContentEl) {
      const modalBody = liveContentEl.querySelector(".studio-modal-body");
      const modalBackdrop = liveContentEl.querySelector(".studio-modal-backdrop");
      if (modalBody && studioScrollState.modalBodyScrollTop > 0) {
        modalBody.scrollTop = studioScrollState.modalBodyScrollTop;
      }
      if (modalBackdrop && studioScrollState.modalBackdropScrollTop > 0) {
        modalBackdrop.scrollTop = studioScrollState.modalBackdropScrollTop;
      }
    }
  };
  apply();
  if (typeof requestAnimationFrame === "function") {
    requestAnimationFrame(() => apply());
  }
}
function getStudioScrollState() {
  return { ...studioScrollState };
}
function resetStudioScrollState() {
  studioScrollState.pageScrollY = 0;
  studioScrollState.containerScrollTop = 0;
  studioScrollState.modalBodyScrollTop = 0;
  studioScrollState.modalBackdropScrollTop = 0;
}
function setSpriteUploadMode(mode) {
  studioState.uploadMode = mode;
}
function applyImageToAllPoses(processedDataUrl, rawFile) {
  for (const pose of ALL_SPRITE_POSES) {
    studioState.stagedImages[pose] = processedDataUrl;
    if (rawFile) {
      studioState.stagedRawFiles[pose] = rawFile;
    } else {
      delete studioState.stagedRawFiles[pose];
    }
  }
}
function clearStagedSprites(pose) {
  if (pose) {
    delete studioState.stagedImages[pose];
    delete studioState.stagedRawFiles[pose];
    return;
  }
  studioState.stagedImages = {};
  studioState.stagedRawFiles = {};
}
function getSpriteAssetUrl(unitId, pose) {
  const id = unitId.toLowerCase();
  const ver = studioState.unitVersions[id];
  const base = `/assets/sprites/${id}/${id}_${pose}.png`;
  return ver ? `${base}?v=${ver}` : base;
}
function bumpSpriteUnitVersion(unitId, version = Date.now()) {
  const id = unitId.toLowerCase();
  studioState.unitVersions[id] = version;
  return version;
}
var ALL_UNITS = [];
for (const h of heroes_default.heroes || []) {
  if (h && h.id) {
    ALL_UNITS.push({
      id: h.id.toLowerCase(),
      name: h.name || h.id,
      element: h.element || "fire",
      rarity: h.rarity || "B",
      isEnemy: false
    });
  }
}
for (const e of enemies_default.enemies || []) {
  if (e && e.id) {
    ALL_UNITS.push({
      id: e.id.toLowerCase(),
      name: e.name || e.id,
      element: e.element || "fire",
      rarity: e.rarity || "SS",
      isEnemy: true
    });
  }
}
async function syncSpriteStatus() {
  try {
    const res = await fetch("/api/sprite-status", { method: "GET" });
    if (res.ok) {
      const data = await res.json();
      if (data && data.sprites) {
        studioState.statusCache = data.sprites;
        if (Array.isArray(data.manifest)) {
          for (const id of data.manifest) {
            ACTIVE_SPRITE_IDS.add(id.toLowerCase());
          }
        }
        return;
      }
    }
  } catch (err) {
    try {
      const phpRes = await fetch("/api/upload_sprite.php?action=status");
      if (phpRes.ok) {
        const phpData = await phpRes.json();
        if (phpData && phpData.sprites) {
          studioState.statusCache = phpData.sprites;
          return;
        }
      }
    } catch (phpErr) {
    }
  }
  for (const id of ACTIVE_SPRITE_IDS) {
    if (!studioState.statusCache[id]) {
      studioState.statusCache[id] = { idle: true, attack: true, hit: true };
    }
  }
}
var hasCompletedInitialSync = false;
var initialSyncPromise = syncSpriteStatus().finally(() => {
  hasCompletedInitialSync = true;
});
function getUnitSpriteStatuses() {
  return ALL_UNITS.map((u) => {
    const cached = studioState.statusCache[u.id];
    const isManifested = ACTIVE_SPRITE_IDS.has(u.id);
    const idle = Boolean(cached ? cached.idle : isManifested);
    const attack = Boolean(cached ? cached.attack : isManifested);
    const hit = Boolean(cached ? cached.hit : isManifested);
    return {
      ...u,
      poses: { idle, attack, hit }
    };
  });
}
function renderSpriteStudioViewHtml() {
  const units = getUnitSpriteStatuses();
  const totalCount = units.length;
  let completeCount = 0;
  let partialCount = 0;
  let missingCount = 0;
  for (const u of units) {
    const pCount = (u.poses.idle ? 1 : 0) + (u.poses.attack ? 1 : 0) + (u.poses.hit ? 1 : 0);
    if (pCount === 3) completeCount++;
    else if (pCount > 0) partialCount++;
    else missingCount++;
  }
  const completionPercent = Math.round(completeCount / totalCount * 100);
  const query = studioState.searchQuery.trim().toLowerCase();
  const filtered = units.filter((u) => {
    if (query) {
      const matchId = u.id.toLowerCase().includes(query);
      const matchName = u.name.toLowerCase().includes(query);
      if (!matchId && !matchName) return false;
    }
    if (studioState.selectedElement !== "all" && u.element !== studioState.selectedElement) {
      return false;
    }
    if (studioState.selectedRarity !== "all" && u.rarity !== studioState.selectedRarity) {
      return false;
    }
    const pCount = (u.poses.idle ? 1 : 0) + (u.poses.attack ? 1 : 0) + (u.poses.hit ? 1 : 0);
    if (studioState.selectedStatus === "complete" && pCount !== 3) return false;
    if (studioState.selectedStatus === "incomplete" && (pCount === 0 || pCount === 3)) return false;
    if (studioState.selectedStatus === "missing" && pCount !== 0) return false;
    return true;
  });
  const elementsList = [
    { id: "all", name: "\u{1F4CB} \u0E17\u0E38\u0E01\u0E18\u0E32\u0E15\u0E38" },
    { id: "fire", name: "\u{1F525} \u0E44\u0E1F" },
    { id: "water", name: "\u{1F4A7} \u0E19\u0E49\u0E33" },
    { id: "wind", name: "\u{1F32A}\uFE0F \u0E25\u0E21" },
    { id: "lightning", name: "\u26A1 \u0E2A\u0E32\u0E22\u0E1F\u0E49\u0E32" },
    { id: "ice", name: "\u2744\uFE0F \u0E19\u0E49\u0E33\u0E41\u0E02\u0E47\u0E07" },
    { id: "earth", name: "\u{1FAA8} \u0E14\u0E34\u0E19" },
    { id: "plant", name: "\u{1F33F} \u0E1E\u0E37\u0E0A" },
    { id: "poison", name: "\u2620\uFE0F \u0E1E\u0E34\u0E29" },
    { id: "light", name: "\u2600\uFE0F \u0E41\u0E2A\u0E07" },
    { id: "dark", name: "\u{1F311} \u0E21\u0E37\u0E14" },
    { id: "psychic", name: "\u{1F52E} \u0E1E\u0E25\u0E31\u0E07\u0E08\u0E34\u0E15" }
  ];
  const elemStats = /* @__PURE__ */ new Map();
  elemStats.set("all", { total: totalCount, complete: completeCount });
  for (const u of units) {
    const cur = elemStats.get(u.element) || { total: 0, complete: 0 };
    cur.total++;
    const pCount = (u.poses.idle ? 1 : 0) + (u.poses.attack ? 1 : 0) + (u.poses.hit ? 1 : 0);
    if (pCount === 3) cur.complete++;
    elemStats.set(u.element, cur);
  }
  return `
    <div class="sprite-studio-container is-compact-sprite-studio">
      <!-- SLIM TOP BAR & COMPACT STATS -->
      <div class="sprite-compact-topbar">
        <div class="sprite-topbar-left">
          <span class="sprite-topbar-title">\u{1F3A8} \u0E08\u0E31\u0E14\u0E01\u0E32\u0E23\u0E2A\u0E44\u0E1B\u0E23\u0E15\u0E4C</span>
          <span class="sprite-topbar-stat is-complete" title="\u0E04\u0E23\u0E1A\u0E17\u0E31\u0E49\u0E07 3 \u0E17\u0E48\u0E32\u0E17\u0E32\u0E07">\u{1F7E2} ${completeCount}/${totalCount} <strong>(${completionPercent}%)</strong></span>
          ${partialCount > 0 ? `<span class="sprite-topbar-stat is-partial" title="\u0E21\u0E35\u0E1A\u0E32\u0E07\u0E17\u0E48\u0E32\u0E17\u0E32\u0E07">\u{1F7E1} ${partialCount}</span>` : ""}
          <span class="sprite-topbar-stat is-missing" title="\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E20\u0E32\u0E1E">\u26AA ${missingCount}</span>
          <div class="sprite-topbar-progress" title="\u0E04\u0E27\u0E32\u0E21\u0E04\u0E37\u0E1A\u0E2B\u0E19\u0E49\u0E32 ${completionPercent}%">
            <div class="studio-progress-bar-fill" style="width: ${completionPercent}%;"></div>
          </div>
        </div>
        <div class="sprite-topbar-actions">
          <button type="button" class="btn btn-xs btn-outline" id="btn-studio-refresh" title="\u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E44\u0E1F\u0E25\u0E4C\u0E2A\u0E44\u0E1B\u0E23\u0E15\u0E4C\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E08\u0E32\u0E01\u0E40\u0E0B\u0E34\u0E23\u0E4C\u0E1F\u0E40\u0E27\u0E2D\u0E23\u0E4C">
            \u{1F504} \u0E23\u0E35\u0E40\u0E1F\u0E23\u0E0A
          </button>
        </div>
      </div>

      <!-- 2-COLUMN COMPACT WORKSPACE: LEFT ELEMENT SIDEBAR + RIGHT DENSE LIST -->
      <div class="sprite-studio-workspace">
        <!-- LEFT SIDEBAR: ELEMENTS MENU -->
        <aside class="sprite-studio-sidebar" role="tablist" aria-label="\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E18\u0E32\u0E15\u0E38\u0E15\u0E31\u0E27\u0E25\u0E30\u0E04\u0E23">
          ${elementsList.map((e) => {
    const st = elemStats.get(e.id) || { total: 0, complete: 0 };
    const isActive = studioState.selectedElement === e.id;
    const elemColor = e.id !== "all" ? ELEMENT_SPRITE_BASE_COLORS[e.id] : "";
    return `
                <button
                  type="button"
                  class="sprite-side-btn ${isActive ? "active" : ""}"
                  data-sprite-elem="${e.id}"
                  style="${isActive && elemColor ? `border-color:${elemColor};` : ""}"
                  title="${e.name} (\u0E04\u0E23\u0E1A ${st.complete}/${st.total} \u0E15\u0E31\u0E27)"
                >
                  <span class="ssb-label">${e.name}</span>
                  <span class="ssb-badge ${st.complete === st.total && st.total > 0 ? "is-full" : ""}">${st.complete}/${st.total}</span>
                </button>
              `;
  }).join("")}
        </aside>

        <!-- RIGHT MAIN PANEL: SLIM FILTER BAR + COMPACT LIST -->
        <div class="sprite-studio-main">
          <div class="sprite-main-filterbar">
            <div class="sprite-compact-search">
              <span class="search-icon">\u{1F50D}</span>
              <input
                type="text"
                id="studio-search-input"
                class="studio-input"
                placeholder="\u0E04\u0E49\u0E19\u0E2B\u0E32\u0E0A\u0E37\u0E48\u0E2D\u0E44\u0E17\u0E22 \u0E2B\u0E23\u0E37\u0E2D ID (\u0E40\u0E0A\u0E48\u0E19 rooster, wolf, \u0E44\u0E01\u0E48)..."
                value="${studioState.searchQuery}"
              />
              ${studioState.searchQuery ? `<button type="button" class="btn-clear-search" id="btn-clear-studio-search" title="\u0E25\u0E49\u0E32\u0E07\u0E04\u0E33\u0E04\u0E49\u0E19\u0E2B\u0E32">\u2715</button>` : ""}
            </div>

            <select id="studio-rarity-select" class="studio-select sprite-compact-select" aria-label="\u0E01\u0E23\u0E2D\u0E07\u0E23\u0E30\u0E14\u0E31\u0E1A">
              <option value="all" ${studioState.selectedRarity === "all" ? "selected" : ""}>\u0E17\u0E38\u0E01\u0E23\u0E30\u0E14\u0E31\u0E1A</option>
              <option value="SS" ${studioState.selectedRarity === "SS" ? "selected" : ""}>SS</option>
              <option value="S" ${studioState.selectedRarity === "S" ? "selected" : ""}>S</option>
              <option value="A" ${studioState.selectedRarity === "A" ? "selected" : ""}>A</option>
              <option value="B" ${studioState.selectedRarity === "B" ? "selected" : ""}>B</option>
            </select>

            <select id="studio-status-select" class="studio-select sprite-compact-select" aria-label="\u0E01\u0E23\u0E2D\u0E07\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E20\u0E32\u0E1E">
              <option value="all" ${studioState.selectedStatus === "all" ? "selected" : ""}>\u0E17\u0E38\u0E01\u0E2A\u0E16\u0E32\u0E19\u0E30</option>
              <option value="complete" ${studioState.selectedStatus === "complete" ? "selected" : ""}>\u{1F7E2} \u0E04\u0E23\u0E1A 3 \u0E17\u0E48\u0E32</option>
              <option value="incomplete" ${studioState.selectedStatus === "incomplete" ? "selected" : ""}>\u{1F7E1} \u0E1A\u0E32\u0E07\u0E17\u0E48\u0E32</option>
              <option value="missing" ${studioState.selectedStatus === "missing" ? "selected" : ""}>\u26AA \u0E23\u0E2D\u0E20\u0E32\u0E1E</option>
            </select>

            <span class="sprite-filter-count" title="\u0E41\u0E2A\u0E14\u0E07 ${filtered.length} \u0E08\u0E32\u0E01 ${totalCount} \u0E15\u0E31\u0E27"><strong>${filtered.length}</strong>/${totalCount}</span>
          </div>

          <div class="sprite-units-list">
            ${filtered.map((u) => renderUnitCardHtml(u)).join("")}
            ${filtered.length === 0 ? `
              <div class="studio-empty-state compact-empty">
                <span>\u{1F50E} \u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E40\u0E25\u0E35\u0E49\u0E22\u0E07\u0E17\u0E35\u0E48\u0E15\u0E23\u0E07\u0E01\u0E31\u0E1A\u0E40\u0E07\u0E37\u0E48\u0E2D\u0E19\u0E44\u0E02</span>
              </div>
            ` : ""}
          </div>
        </div>
      </div>

      <!-- UPLOAD & PROCESSING MODAL -->
      <div id="studio-modal-root">
        ${studioState.activeModalUnitId ? renderUploadModalHtml(studioState.activeModalUnitId) : ""}
      </div>
    </div>
  `;
}
function renderUnitCardHtml(u) {
  const pCount = (u.poses.idle ? 1 : 0) + (u.poses.attack ? 1 : 0) + (u.poses.hit ? 1 : 0);
  const statusBadgeClass = pCount === 3 ? "status-complete" : pCount > 0 ? "status-partial" : "status-missing";
  const statusBadgeText = pCount === 3 ? "\u{1F7E2} 3/3" : pCount > 0 ? `\u{1F7E1} ${pCount}/3` : "\u26AA 0/3";
  const elemColor = ELEMENT_SPRITE_BASE_COLORS[u.element] || "#888";
  const idleImgSrc = u.poses.idle ? getSpriteAssetUrl(u.id, "idle") : "";
  return `
    <div class="sprite-unit-row ${pCount === 3 ? "is-complete" : ""}" data-unit-id="${u.id}">
      <div class="sprite-row-left">
        <div class="sprite-row-avatar" style="border-color: ${elemColor};">
          ${idleImgSrc ? `
            <img src="${idleImgSrc}" alt="${u.name}" class="avatar-sprite-img" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';" />
            <span class="avatar-fallback" style="display:none;">\u{1F43E}</span>
          ` : `
            <span class="avatar-fallback">\u{1F43E}</span>
          `}
        </div>

        <div class="sprite-row-identity">
          <span class="sprite-row-name">${u.name}</span>
          <span class="unit-rarity-badge rarity-${u.rarity}">${u.rarity}</span>
          <code class="sprite-row-id">${u.id}</code>
          ${u.isEnemy ? `<span class="sprite-row-enemy-tag" title="\u0E28\u0E31\u0E15\u0E23\u0E39">\u{1F47E}</span>` : ""}
        </div>
      </div>

      <div class="sprite-row-right">
        <div class="sprite-row-poses">
          <span class="sprite-pose-chip ${u.poses.idle ? "is-ok" : "is-no"}" title="\u0E17\u0E48\u0E32\u0E22\u0E37\u0E19 (Idle)">\u{1F9CD}${u.poses.idle ? "\u2713" : "\u2715"}</span>
          <span class="sprite-pose-chip ${u.poses.attack ? "is-ok" : "is-no"}" title="\u0E17\u0E48\u0E32\u0E42\u0E08\u0E21\u0E15\u0E35 (Attack)">\u2694\uFE0F${u.poses.attack ? "\u2713" : "\u2715"}</span>
          <span class="sprite-pose-chip ${u.poses.hit ? "is-ok" : "is-no"}" title="\u0E17\u0E48\u0E32\u0E16\u0E39\u0E01\u0E15\u0E35 (Hit)">\u{1F4A5}${u.poses.hit ? "\u2713" : "\u2715"}</span>
        </div>

        <span class="sprite-row-status ${statusBadgeClass}">${statusBadgeText}</span>

        <button type="button" class="btn btn-xs btn-studio-manage sprite-row-btn" data-action="open-modal" data-unit-id="${u.id}">
          \u{1F3A8} \u0E2D\u0E31\u0E1B\u0E42\u0E2B\u0E25\u0E14
        </button>
      </div>
    </div>
  `;
}
var POSE_SLOT_META = {
  idle: { title: "\u{1F9CD} 1. \u0E17\u0E48\u0E32\u0E22\u0E37\u0E19 (Idle Pose)", placeholder: "\u0E25\u0E32\u0E01\u0E23\u0E39\u0E1B\u0E17\u0E48\u0E32\u0E22\u0E37\u0E19\u0E21\u0E32\u0E27\u0E32\u0E07" },
  attack: { title: "\u2694\uFE0F 2. \u0E17\u0E48\u0E32\u0E42\u0E08\u0E21\u0E15\u0E35 (Attack Pose)", placeholder: "\u0E25\u0E32\u0E01\u0E23\u0E39\u0E1B\u0E17\u0E48\u0E32\u0E42\u0E08\u0E21\u0E15\u0E35\u0E21\u0E32\u0E27\u0E32\u0E07" },
  hit: { title: "\u{1F4A5} 3. \u0E17\u0E48\u0E32\u0E16\u0E39\u0E01\u0E15\u0E35 (Hit Pose)", placeholder: "\u0E25\u0E32\u0E01\u0E23\u0E39\u0E1B\u0E17\u0E48\u0E32\u0E16\u0E39\u0E01\u0E15\u0E35\u0E21\u0E32\u0E27\u0E32\u0E07" }
};
function renderPoseSlotCardHtml(unitId, pose, imgSrc, hasStaged, hasExisting, isSingleAllMode) {
  const meta = POSE_SLOT_META[pose];
  const stateCls = hasStaged ? "has-staged" : hasExisting ? "has-existing" : "is-empty";
  const badgeText = hasStaged ? isSingleAllMode ? "\u{1F517} \u0E43\u0E0A\u0E49\u0E23\u0E39\u0E1B\u0E40\u0E14\u0E35\u0E22\u0E27\u0E01\u0E31\u0E19" : "\u2728 \u0E20\u0E32\u0E1E\u0E43\u0E2B\u0E21\u0E48\u0E23\u0E2D\u0E40\u0E0B\u0E1F" : hasExisting ? "\u2705 \u0E21\u0E35\u0E20\u0E32\u0E1E\u0E43\u0E19\u0E40\u0E01\u0E21\u0E41\u0E25\u0E49\u0E27" : "\u26AA \u0E23\u0E2D\u0E20\u0E32\u0E1E";
  return `
    <div class="pose-upload-slot ${stateCls}">
      <div class="slot-header">
        <span class="slot-title">${meta.title}</span>
        <span class="slot-filename">${unitId}_${pose}.png</span>
      </div>
      <div class="slot-preview-box" ${isSingleAllMode ? "" : `id="slot-drop-${pose}"`}>
        ${imgSrc ? `<img src="${imgSrc}" class="slot-thumb" alt="${pose}" />` : `<div class="slot-placeholder"><span>${isSingleAllMode ? "\u0E23\u0E2D\u0E40\u0E25\u0E37\u0E2D\u0E01 1 \u0E23\u0E39\u0E1B\u0E14\u0E49\u0E32\u0E19\u0E1A\u0E19" : meta.placeholder}</span></div>`}
      </div>
      <div class="slot-footer">
        <span class="slot-badge">${badgeText}</span>
        ${isSingleAllMode ? "" : `
          <label class="btn btn-xs btn-outline-primary">
            \u0E40\u0E25\u0E37\u0E2D\u0E01\u0E23\u0E39\u0E1B
            <input type="file" class="slot-file-input" data-pose="${pose}" accept="image/*" style="display:none;" />
          </label>
          ${hasStaged ? `<button class="btn btn-xs btn-outline-danger btn-clear-pose" data-pose="${pose}">\u0E25\u0E49\u0E32\u0E07</button>` : ""}
        `}
      </div>
    </div>
  `;
}
function renderUploadModalHtml(unitId) {
  const unit = ALL_UNITS.find((u) => u.id === unitId);
  if (!unit) return "";
  const cached = studioState.statusCache[unitId] || { idle: false, attack: false, hit: false };
  const staged = studioState.stagedImages;
  const isSingleAll = studioState.uploadMode === "single_all";
  const idleSrc = staged.idle || (cached.idle ? getSpriteAssetUrl(unitId, "idle") : "");
  const attackSrc = staged.attack || (cached.attack ? getSpriteAssetUrl(unitId, "attack") : idleSrc);
  const hitSrc = staged.hit || (cached.hit ? getSpriteAssetUrl(unitId, "hit") : idleSrc);
  const poseSrcMap = { idle: idleSrc, attack: attackSrc, hit: hitSrc };
  const activeSrc = studioState.activePreviewPose === "attack" ? attackSrc : studioState.activePreviewPose === "hit" ? hitSrc : idleSrc;
  const hasAnyStaged = Boolean(staged.idle || staged.attack || staged.hit);
  const isAllStagedSame = Boolean(
    staged.idle && staged.idle === staged.attack && staged.idle === staged.hit
  );
  const canCopyIdleToAll = Boolean(staged.idle && !isAllStagedSame);
  const elemColor = ELEMENT_SPRITE_BASE_COLORS[unit.element] || "#888";
  const dropzoneHtml = isSingleAll ? `
      <div class="smart-batch-dropzone is-single-all ${isAllStagedSame ? "has-ready" : ""}" id="single-all-dropzone">
        <div class="batch-drop-icon">\u26A1</div>
        <div class="batch-drop-text">
          <strong>\u0E42\u0E2B\u0E21\u0E14\u0E40\u0E23\u0E47\u0E27: \u0E40\u0E25\u0E37\u0E2D\u0E01\u0E2B\u0E23\u0E37\u0E2D\u0E25\u0E32\u0E01\u0E27\u0E32\u0E07\u0E40\u0E1E\u0E35\u0E22\u0E07 1 \u0E23\u0E39\u0E1B \u2014 \u0E43\u0E0A\u0E49\u0E04\u0E23\u0E1A\u0E17\u0E31\u0E49\u0E07 3 \u0E17\u0E48\u0E32\u0E17\u0E31\u0E19\u0E17\u0E35</strong>
          <p>\u0E23\u0E30\u0E1A\u0E1A\u0E08\u0E30\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E44\u0E1F\u0E25\u0E4C <code>${unit.id}_idle.png</code>, <code>${unit.id}_attack.png</code> \u0E41\u0E25\u0E30 <code>${unit.id}_hit.png</code> \u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E01\u0E31\u0E19\u0E2D\u0E31\u0E15\u0E42\u0E19\u0E21\u0E31\u0E15\u0E34</p>
        </div>
        <div class="single-all-actions">
          <label class="btn btn-sm btn-primary btn-batch-browse">
            \u{1F4C1} \u0E40\u0E25\u0E37\u0E2D\u0E01 1 \u0E23\u0E39\u0E1B (\u0E43\u0E0A\u0E49\u0E17\u0E31\u0E49\u0E07 3 \u0E17\u0E48\u0E32)
            <input type="file" id="single-all-file-input" accept="image/png,image/jpeg,image/webp,image/jpg" style="display:none;" />
          </label>
          ${canCopyIdleToAll ? `<button type="button" class="btn btn-sm btn-outline-primary" id="btn-apply-idle-to-all">\u{1F4CB} \u0E43\u0E0A\u0E49\u0E23\u0E39\u0E1B\u0E17\u0E48\u0E32\u0E22\u0E37\u0E19\u0E17\u0E35\u0E48\u0E04\u0E49\u0E32\u0E07\u0E2D\u0E22\u0E39\u0E48\u0E43\u0E2A\u0E48\u0E17\u0E31\u0E49\u0E07 3 \u0E17\u0E48\u0E32</button>` : ""}
          ${hasAnyStaged ? `<button type="button" class="btn btn-sm btn-outline-danger" id="btn-clear-all-staged">\u{1F5D1}\uFE0F \u0E25\u0E49\u0E32\u0E07\u0E17\u0E31\u0E49\u0E07 3 \u0E17\u0E48\u0E32</button>` : ""}
        </div>
      </div>
    ` : `
      <div class="smart-batch-dropzone" id="smart-batch-dropzone">
        <div class="batch-drop-icon">\u{1F4E5}</div>
        <div class="batch-drop-text">
          <strong>\u0E25\u0E32\u0E01\u0E44\u0E1F\u0E25\u0E4C\u0E20\u0E32\u0E1E 1-3 \u0E23\u0E39\u0E1B\u0E21\u0E32\u0E27\u0E32\u0E07\u0E17\u0E35\u0E48\u0E19\u0E35\u0E48\u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E01\u0E31\u0E19</strong>
          <p>\u0E23\u0E30\u0E1A\u0E1A\u0E08\u0E30\u0E15\u0E23\u0E27\u0E08\u0E08\u0E31\u0E1A\u0E0A\u0E37\u0E48\u0E2D\u0E44\u0E1F\u0E25\u0E4C\u0E17\u0E35\u0E48\u0E21\u0E35 <code>idle</code>, <code>attack</code>, <code>hit</code> \u0E41\u0E25\u0E30\u0E08\u0E31\u0E14\u0E40\u0E02\u0E49\u0E32\u0E0A\u0E48\u0E2D\u0E07\u0E43\u0E2B\u0E49\u0E2D\u0E31\u0E15\u0E42\u0E19\u0E21\u0E31\u0E15\u0E34\u0E17\u0E31\u0E19\u0E17\u0E35</p>
        </div>
        <div class="single-all-actions">
          <label class="btn btn-sm btn-primary btn-batch-browse">
            \u{1F4C1} \u0E40\u0E25\u0E37\u0E2D\u0E01\u0E44\u0E1F\u0E25\u0E4C\u0E08\u0E32\u0E01\u0E04\u0E2D\u0E21\u0E1E\u0E34\u0E27\u0E40\u0E15\u0E2D\u0E23\u0E4C
            <input type="file" id="batch-file-input" multiple accept="image/png,image/jpeg,image/webp,image/jpg" style="display:none;" />
          </label>
          ${canCopyIdleToAll ? `<button type="button" class="btn btn-sm btn-outline-primary" id="btn-apply-idle-to-all">\u26A1 \u0E04\u0E31\u0E14\u0E25\u0E2D\u0E01\u0E23\u0E39\u0E1B Idle \u0E43\u0E2A\u0E48\u0E17\u0E31\u0E49\u0E07 3 \u0E17\u0E48\u0E32</button>` : ""}
        </div>
      </div>
    `;
  const slotsHtml = ALL_SPRITE_POSES.map(
    (pose) => renderPoseSlotCardHtml(
      unit.id,
      pose,
      poseSrcMap[pose],
      Boolean(staged[pose]),
      Boolean(cached[pose]),
      isSingleAll
    )
  ).join("");
  return `
    <div class="studio-modal-backdrop" id="studio-modal-backdrop">
      <div class="studio-modal-card">
        <!-- MODAL HEADER -->
        <div class="studio-modal-header">
          <div class="modal-header-unit">
            <span class="modal-unit-avatar" style="border-color: ${elemColor};">\u{1F43E}</span>
            <div class="modal-unit-titles">
              <div class="modal-unit-name-row">
                <h3 class="modal-title">${unit.name}</h3>
                <span class="unit-rarity-badge rarity-${unit.rarity}">${unit.rarity}</span>
                <span class="unit-id-badge">ID: <code>${unit.id}</code></span>
              </div>
              <p class="modal-subtitle">\u0E2A\u0E15\u0E39\u0E14\u0E34\u0E42\u0E2D\u0E19\u0E33\u0E40\u0E02\u0E49\u0E32\u0E23\u0E39\u0E1B\u0E20\u0E32\u0E1E 2D Pixel Art \u0E41\u0E25\u0E30\u0E01\u0E33\u0E2B\u0E19\u0E14\u0E17\u0E48\u0E32\u0E17\u0E32\u0E07\u0E2D\u0E31\u0E15\u0E42\u0E19\u0E21\u0E31\u0E15\u0E34</p>
            </div>
          </div>
          <button class="btn-modal-close" id="btn-close-studio-modal" title="\u0E1B\u0E34\u0E14\u0E2B\u0E19\u0E49\u0E32\u0E15\u0E48\u0E32\u0E07">\u2715</button>
        </div>

        <div class="studio-modal-body">
          <!-- LEFT COLUMN: DROP ZONES & CONTROLS -->
          <div class="modal-left-col">
            <!-- UPLOAD MODE SWITCHER -->
            <div class="upload-mode-switcher" role="tablist" aria-label="\u0E2B\u0E21\u0E27\u0E14\u0E1F\u0E31\u0E07\u0E01\u0E4C\u0E0A\u0E31\u0E48\u0E19\u0E01\u0E32\u0E23\u0E2D\u0E31\u0E1B\u0E42\u0E2B\u0E25\u0E14">
              <button
                type="button"
                class="upload-mode-tab ${!isSingleAll ? "active" : ""}"
                data-upload-mode="multi"
              >
                <span class="mode-tab-icon">\u{1F3A8}</span>
                <span class="mode-tab-text">
                  <strong>\u0E41\u0E22\u0E01 3 \u0E17\u0E48\u0E32 / \u0E2D\u0E31\u0E15\u0E42\u0E19\u0E21\u0E31\u0E15\u0E34</strong>
                  <small>\u0E2D\u0E31\u0E1B\u0E42\u0E2B\u0E25\u0E14\u0E23\u0E39\u0E1B\u0E41\u0E22\u0E01\u0E17\u0E48\u0E32 idle, attack, hit</small>
                </span>
              </button>
              <button
                type="button"
                class="upload-mode-tab is-quick ${isSingleAll ? "active" : ""}"
                data-upload-mode="single_all"
              >
                <span class="mode-tab-icon">\u26A1</span>
                <span class="mode-tab-text">
                  <strong>\u0E23\u0E39\u0E1B\u0E40\u0E14\u0E35\u0E22\u0E27\u0E43\u0E0A\u0E49\u0E17\u0E31\u0E49\u0E07 3 \u0E17\u0E48\u0E32</strong>
                  <small>\u0E2D\u0E31\u0E1B\u0E42\u0E2B\u0E25\u0E14 1 \u0E23\u0E39\u0E1B \u0E04\u0E23\u0E1A\u0E22\u0E37\u0E19-\u0E15\u0E35-\u0E16\u0E39\u0E01\u0E15\u0E35 \u0E17\u0E31\u0E19\u0E17\u0E35</small>
                </span>
              </button>
            </div>

            ${dropzoneHtml}

            <!-- PROCESSING OPTIONS -->
            <div class="modal-options-card">
              <label class="option-checkbox-row">
                <input type="checkbox" id="chk-auto-bg" ${studioState.autoRemoveBg ? "checked" : ""} />
                <span class="option-label">
                  <strong>\u{1FA84} \u0E25\u0E1A\u0E1E\u0E37\u0E49\u0E19\u0E2B\u0E25\u0E31\u0E07\u0E2A\u0E35\u0E02\u0E32\u0E27\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E20\u0E32\u0E22\u0E19\u0E2D\u0E01 (Edge Flood Fill \u0E1B\u0E01\u0E1B\u0E49\u0E2D\u0E07\u0E2A\u0E35\u0E02\u0E32\u0E27\u0E43\u0E19\u0E15\u0E31\u0E27\u0E25\u0E30\u0E04\u0E23)</strong>
                  <small>\u0E25\u0E1A\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E1E\u0E37\u0E49\u0E19\u0E2B\u0E25\u0E31\u0E07\u0E2A\u0E35\u0E02\u0E32\u0E27\u0E17\u0E35\u0E48\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E15\u0E48\u0E2D\u0E01\u0E31\u0E1A\u0E02\u0E2D\u0E1A\u0E20\u0E32\u0E1E\u0E20\u0E32\u0E22\u0E19\u0E2D\u0E01\u0E40\u0E17\u0E48\u0E32\u0E19\u0E31\u0E49\u0E19 \u0E41\u0E25\u0E30\u0E2B\u0E22\u0E38\u0E14\u0E17\u0E35\u0E48\u0E02\u0E2D\u0E1A\u0E15\u0E31\u0E27\u0E25\u0E30\u0E04\u0E23 <strong>\u0E2A\u0E35\u0E02\u0E32\u0E27\u0E20\u0E32\u0E22\u0E43\u0E19\u0E15\u0E31\u0E27\u0E2A\u0E31\u0E15\u0E27\u0E4C (\u0E40\u0E0A\u0E48\u0E19 \u0E02\u0E19 \u0E17\u0E49\u0E2D\u0E07 \u0E15\u0E32 \u0E1F\u0E31\u0E19 \u0E40\u0E02\u0E35\u0E49\u0E22\u0E27) \u0E08\u0E30\u0E44\u0E21\u0E48\u0E16\u0E39\u0E01\u0E25\u0E1A</strong></small>
                </span>
              </label>

              <div class="options-tolerance-row" id="wrap-tolerance" style="${studioState.autoRemoveBg ? "display:flex;" : "display:none;"}">
                <span class="tolerance-label">\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E04\u0E27\u0E32\u0E21\u0E44\u0E27 (Tolerance):</span>
                <div class="tolerance-pills-cluster">
                  <label class="tol-pill ${studioState.bgTolerance === "low" ? "active" : ""}">
                    <input type="radio" name="tol-mode" value="low" ${studioState.bgTolerance === "low" ? "checked" : ""} />
                    <span>\u26AA \u0E15\u0E48\u0E33 (\u0E23\u0E30\u0E21\u0E31\u0E14\u0E23\u0E30\u0E27\u0E31\u0E07)</span>
                  </label>
                  <label class="tol-pill ${studioState.bgTolerance === "normal" ? "active" : ""}">
                    <input type="radio" name="tol-mode" value="normal" ${studioState.bgTolerance === "normal" ? "checked" : ""} />
                    <span>\u{1F7E2} \u0E1B\u0E01\u0E15\u0E34 (\u0E41\u0E19\u0E30\u0E19\u0E33)</span>
                  </label>
                  <label class="tol-pill ${studioState.bgTolerance === "high" ? "active" : ""}">
                    <input type="radio" name="tol-mode" value="high" ${studioState.bgTolerance === "high" ? "checked" : ""} />
                    <span>\u{1F535} \u0E2A\u0E39\u0E07 (\u0E15\u0E31\u0E14\u0E40\u0E23\u0E35\u0E22\u0E1A)</span>
                  </label>
                </div>
              </div>
            </div>

            <!-- 3 DEDICATED SLOTS -->
            <div class="poses-slots-grid">
              ${slotsHtml}
            </div>
          </div>

          <!-- RIGHT COLUMN: LIVE BATTLE PREVIEW -->
          <div class="modal-right-col">
            <div class="live-preview-card">
              <div class="preview-header">
                <span class="preview-badge">\u{1F3AE} Live Animation Preview</span>
                <span class="preview-hint">\u0E17\u0E14\u0E2A\u0E2D\u0E1A\u0E01\u0E32\u0E23\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E44\u0E2B\u0E27\u0E08\u0E23\u0E34\u0E07\u0E43\u0E19\u0E09\u0E32\u0E01\u0E15\u0E48\u0E2D\u0E2A\u0E39\u0E49</span>
              </div>

              <div class="preview-stage-arena">
                <div class="preview-ground-platform"></div>
                <div class="preview-sprite-wrapper" id="preview-sprite-wrapper">
                  ${activeSrc ? `
                    <img 
                      src="${activeSrc}" 
                      alt="${unit.name}" 
                      id="preview-sprite-img" 
                      class="preview-sprite-img pose-${studioState.activePreviewPose}"
                    />
                  ` : `
                    <div class="preview-no-image">
                      <span>\u{1F43E}</span>
                      <p>\u0E2D\u0E31\u0E1B\u0E42\u0E2B\u0E25\u0E14\u0E20\u0E32\u0E1E\u0E17\u0E32\u0E07\u0E0B\u0E49\u0E32\u0E22\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E41\u0E2A\u0E14\u0E07\u0E1C\u0E25\u0E1E\u0E23\u0E35\u0E27\u0E34\u0E27</p>
                    </div>
                  `}
                </div>
              </div>

              <!-- POSE SWITCHER BUTTONS -->
              <div class="preview-controls-row">
                <button 
                  class="btn btn-sm btn-preview-pose ${studioState.activePreviewPose === "idle" ? "active" : ""}" 
                  data-preview-pose="idle"
                >
                  \u{1F9CD} \u0E17\u0E48\u0E32\u0E22\u0E37\u0E19 (Idle)
                </button>
                <button 
                  class="btn btn-sm btn-preview-pose ${studioState.activePreviewPose === "attack" ? "active" : ""}" 
                  data-preview-pose="attack"
                >
                  \u2694\uFE0F \u0E17\u0E48\u0E32\u0E42\u0E08\u0E21\u0E15\u0E35 (Attack)
                </button>
                <button 
                  class="btn btn-sm btn-preview-pose ${studioState.activePreviewPose === "hit" ? "active" : ""}" 
                  data-preview-pose="hit"
                >
                  \u{1F4A5} \u0E17\u0E48\u0E32\u0E16\u0E39\u0E01\u0E15\u0E35 (Hit)
                </button>
              </div>

              <div class="preview-info-box">
                <div class="info-row">
                  <span class="info-lbl">\u0E02\u0E19\u0E32\u0E14\u0E21\u0E32\u0E15\u0E23\u0E10\u0E32\u0E19:</span>
                  <span class="info-val">512 \xD7 512 px (Nearest Neighbor)</span>
                </div>
                <div class="info-row">
                  <span class="info-lbl">\u0E1E\u0E32\u0E18\u0E44\u0E1F\u0E25\u0E4C\u0E43\u0E19\u0E40\u0E01\u0E21:</span>
                  <span class="info-val"><code>public/assets/sprites/${unit.id}/</code></span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- MODAL FOOTER ACTIONS -->
        <div class="studio-modal-footer">
          <div class="footer-left">
            <span class="footer-status-text">
              ${hasAnyStaged ? "\u2728 \u0E21\u0E35\u0E23\u0E39\u0E1B\u0E20\u0E32\u0E1E\u0E43\u0E2B\u0E21\u0E48\u0E17\u0E35\u0E48\u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E19\u0E33\u0E40\u0E02\u0E49\u0E32\u0E2A\u0E39\u0E48\u0E40\u0E01\u0E21" : "\u2139\uFE0F \u0E40\u0E25\u0E37\u0E2D\u0E01\u0E2B\u0E23\u0E37\u0E2D\u0E25\u0E32\u0E01\u0E23\u0E39\u0E1B\u0E20\u0E32\u0E1E\u0E21\u0E32\u0E27\u0E32\u0E07\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E19\u0E33\u0E40\u0E02\u0E49\u0E32"}
            </span>
          </div>

          <div class="footer-right">
            <button class="btn btn-outline-secondary" id="btn-cancel-modal">
              \u0E1B\u0E34\u0E14\u0E2B\u0E19\u0E49\u0E32\u0E15\u0E48\u0E32\u0E07
            </button>
            <button 
              class="btn btn-success btn-save-studio" 
              id="btn-save-sprites" 
              ${!hasAnyStaged || studioState.isSaving ? "disabled" : ""}
            >
              ${studioState.isSaving ? "\u23F3 \u0E01\u0E33\u0E25\u0E31\u0E07\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01..." : "\u{1F4BE} \u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E41\u0E25\u0E30\u0E19\u0E33\u0E40\u0E02\u0E49\u0E32\u0E2A\u0E39\u0E48\u0E40\u0E01\u0E21\u0E17\u0E31\u0E19\u0E17\u0E35"}
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}
async function processSpriteImage(file, autoRemoveBg, toleranceMode = "normal") {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        try {
          const width = img.naturalWidth || img.width;
          const height = img.naturalHeight || img.height;
          const tempCanvas = document.createElement("canvas");
          tempCanvas.width = width;
          tempCanvas.height = height;
          const ctx = tempCanvas.getContext("2d", { willReadFrequently: true });
          if (!ctx) {
            resolve(reader.result);
            return;
          }
          ctx.drawImage(img, 0, 0);
          if (autoRemoveBg) {
            const imgData = ctx.getImageData(0, 0, width, height);
            const data = imgData.data;
            const totalPixels = width * height;
            let transparentBorderCount = 0;
            const sampleStep = Math.max(1, Math.floor(Math.max(width, height) / 30));
            let totalBorderSamples = 0;
            for (let x = 0; x < width; x += sampleStep) {
              totalBorderSamples += 2;
              if (data[x * 4 + 3] < 20) transparentBorderCount++;
              if (data[((height - 1) * width + x) * 4 + 3] < 20) transparentBorderCount++;
            }
            for (let y = 0; y < height; y += sampleStep) {
              totalBorderSamples += 2;
              if (data[y * width * 4 + 3] < 20) transparentBorderCount++;
              if (data[(y * width + (width - 1)) * 4 + 3] < 20) transparentBorderCount++;
            }
            const isAlreadyTransparent = transparentBorderCount / totalBorderSamples > 0.35;
            if (!isAlreadyTransparent) {
              let colorTolerance = 40;
              let whiteThreshold = 220;
              let maxDiffRgb = 30;
              if (toleranceMode === "low") {
                colorTolerance = 25;
                whiteThreshold = 235;
                maxDiffRgb = 20;
              } else if (toleranceMode === "high") {
                colorTolerance = 60;
                whiteThreshold = 205;
                maxDiffRgb = 45;
              }
              const getPixel = (x, y) => {
                const idx = (y * width + x) * 4;
                return { r: data[idx], g: data[idx + 1], b: data[idx + 2], a: data[idx + 3] };
              };
              const cornerOffsets = [
                [0, 0],
                [1, 0],
                [0, 1],
                [width - 1, 0],
                [width - 2, 0],
                [width - 1, 1],
                [0, height - 1],
                [1, height - 1],
                [0, height - 2],
                [width - 1, height - 1],
                [width - 2, height - 1],
                [width - 1, height - 2]
              ];
              let sumR = 0, sumG = 0, sumB = 0, validSamples = 0;
              for (const [cx, cy] of cornerOffsets) {
                if (cx >= 0 && cx < width && cy >= 0 && cy < height) {
                  const p = getPixel(cx, cy);
                  if (p.a > 30) {
                    sumR += p.r;
                    sumG += p.g;
                    sumB += p.b;
                    validSamples++;
                  }
                }
              }
              const bgR = validSamples > 0 ? sumR / validSamples : 255;
              const bgG = validSamples > 0 ? sumG / validSamples : 255;
              const bgB = validSamples > 0 ? sumB / validSamples : 255;
              const isBgPixel = (idx) => {
                const bIdx = idx * 4;
                const a = data[bIdx + 3];
                if (a < 20) return true;
                const r = data[bIdx];
                const g = data[bIdx + 1];
                const b = data[bIdx + 2];
                const maxC = Math.max(r, g, b);
                const minC = Math.min(r, g, b);
                const diffC = maxC - minC;
                const isNearWhite = r >= whiteThreshold && g >= whiteThreshold && b >= whiteThreshold && diffC <= maxDiffRgb;
                const dist = Math.sqrt((r - bgR) ** 2 + (g - bgG) ** 2 + (b - bgB) ** 2);
                const isMatchingBg = dist <= colorTolerance && diffC <= maxDiffRgb;
                return isNearWhite || isMatchingBg;
              };
              const visited = new Uint8Array(totalPixels);
              const queue = new Int32Array(totalPixels);
              let qHead = 0;
              let qTail = 0;
              const enqueue = (x, y) => {
                if (x < 0 || x >= width || y < 0 || y >= height) return;
                const idx = y * width + x;
                if (visited[idx]) return;
                if (isBgPixel(idx)) {
                  visited[idx] = 1;
                  queue[qTail++] = idx;
                }
              };
              for (let x = 0; x < width; x++) {
                enqueue(x, 0);
                enqueue(x, height - 1);
              }
              for (let y = 0; y < height; y++) {
                enqueue(0, y);
                enqueue(width - 1, y);
              }
              const dx = [-1, 1, 0, 0, -1, -1, 1, 1];
              const dy = [0, 0, -1, 1, -1, 1, -1, 1];
              while (qHead < qTail) {
                const curr = queue[qHead++];
                const cx = curr % width;
                const cy = Math.floor(curr / width);
                const bIdx = curr * 4;
                data[bIdx + 3] = 0;
                for (let d = 0; d < 8; d++) {
                  const nx = cx + dx[d];
                  const ny = cy + dy[d];
                  if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                    const nIdx = ny * width + nx;
                    if (!visited[nIdx] && isBgPixel(nIdx)) {
                      visited[nIdx] = 1;
                      queue[qTail++] = nIdx;
                    }
                  }
                }
              }
              ctx.putImageData(imgData, 0, 0);
            }
          }
          const finalCanvas = document.createElement("canvas");
          finalCanvas.width = 512;
          finalCanvas.height = 512;
          const finalCtx = finalCanvas.getContext("2d");
          if (!finalCtx) {
            resolve(tempCanvas.toDataURL("image/png"));
            return;
          }
          finalCtx.imageSmoothingEnabled = false;
          const imgDataFinal = ctx.getImageData(0, 0, width, height);
          const fData = imgDataFinal.data;
          let minX = width, minY = height, maxX = 0, maxY = 0;
          let hasContent = false;
          for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
              const a = fData[(y * width + x) * 4 + 3];
              if (a > 20) {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
                hasContent = true;
              }
            }
          }
          if (hasContent && maxX >= minX && maxY >= minY) {
            const cropW = maxX - minX + 1;
            const cropH = maxY - minY + 1;
            const scale = Math.min(460 / cropW, 460 / cropH);
            const drawW = Math.round(cropW * scale);
            const drawH = Math.round(cropH * scale);
            const drawX = Math.round((512 - drawW) / 2);
            const drawY = Math.round((512 - drawH) / 2);
            finalCtx.drawImage(tempCanvas, minX, minY, cropW, cropH, drawX, drawY, drawW, drawH);
          } else {
            finalCtx.drawImage(tempCanvas, 0, 0, width, height, 26, 26, 460, 460);
          }
          resolve(finalCanvas.toDataURL("image/png"));
        } catch (e) {
          resolve(reader.result);
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
function rerenderStudioPreservingScroll(container, onStateChange, resetModalScroll = false) {
  captureStudioScrollState(container);
  if (resetModalScroll) {
    studioScrollState.modalBodyScrollTop = 0;
    studioScrollState.modalBackdropScrollTop = 0;
  }
  onStateChange();
  restoreStudioScrollState(container, { restorePage: true, restoreModal: !resetModalScroll });
}
function rerenderModalOnly(container, onStateChange, resetModalScroll = false) {
  const modalRoot = container.querySelector("#studio-modal-root");
  if (!modalRoot) {
    rerenderStudioPreservingScroll(container, onStateChange, resetModalScroll);
    return;
  }
  captureStudioScrollState(container);
  if (resetModalScroll) {
    studioScrollState.modalBodyScrollTop = 0;
    studioScrollState.modalBackdropScrollTop = 0;
  }
  modalRoot.innerHTML = studioState.activeModalUnitId ? renderUploadModalHtml(studioState.activeModalUnitId) : "";
  if (studioState.activeModalUnitId) {
    bindModalEvents(container, onStateChange);
  }
  restoreStudioScrollState(container, { restorePage: true, restoreModal: !resetModalScroll });
}
function bindSpriteStudioEvents(container, onStateChange) {
  if (!hasCompletedInitialSync) {
    initialSyncPromise.then(() => {
      if (container.isConnected && !studioState.activeModalUnitId) {
        rerenderStudioPreservingScroll(container, onStateChange);
      }
    });
  }
  const searchInput = container.querySelector("#studio-search-input");
  searchInput?.addEventListener("input", (e) => {
    studioState.searchQuery = e.target.value;
    rerenderStudioPreservingScroll(container, onStateChange);
  });
  const clearSearchBtn = container.querySelector("#btn-clear-studio-search");
  clearSearchBtn?.addEventListener("click", () => {
    studioState.searchQuery = "";
    rerenderStudioPreservingScroll(container, onStateChange);
  });
  container.querySelectorAll("[data-sprite-elem]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const el = btn.dataset.spriteElem || "all";
      if (el !== studioState.selectedElement) {
        studioState.selectedElement = el;
        rerenderStudioPreservingScroll(container, onStateChange);
      }
    });
  });
  const elementSelect = container.querySelector("#studio-element-select");
  elementSelect?.addEventListener("change", (e) => {
    studioState.selectedElement = e.target.value;
    rerenderStudioPreservingScroll(container, onStateChange);
  });
  const raritySelect = container.querySelector("#studio-rarity-select");
  raritySelect?.addEventListener("change", (e) => {
    studioState.selectedRarity = e.target.value;
    rerenderStudioPreservingScroll(container, onStateChange);
  });
  const statusSelect = container.querySelector("#studio-status-select");
  statusSelect?.addEventListener("change", (e) => {
    studioState.selectedStatus = e.target.value;
    rerenderStudioPreservingScroll(container, onStateChange);
  });
  const refreshBtn = container.querySelector("#btn-studio-refresh");
  refreshBtn?.addEventListener("click", async () => {
    showToast("\u{1F504} \u0E01\u0E33\u0E25\u0E31\u0E07\u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E44\u0E1F\u0E25\u0E4C\u0E2A\u0E44\u0E1B\u0E23\u0E15\u0E4C\u0E1A\u0E19\u0E23\u0E30\u0E1A\u0E1A...", "info");
    await syncSpriteStatus();
    showToast("\u2705 \u0E2D\u0E31\u0E1B\u0E40\u0E14\u0E15\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E2A\u0E44\u0E1B\u0E23\u0E15\u0E4C\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E40\u0E23\u0E35\u0E22\u0E1A\u0E23\u0E49\u0E2D\u0E22\u0E41\u0E25\u0E49\u0E27", "success");
    rerenderStudioPreservingScroll(container, onStateChange);
  });
  container.querySelectorAll('[data-action="open-modal"]').forEach((btn) => {
    btn.addEventListener("click", () => {
      const unitId = btn.dataset.unitId;
      if (unitId) {
        studioState.activeModalUnitId = unitId;
        studioState.stagedImages = {};
        studioState.stagedRawFiles = {};
        studioState.activePreviewPose = "idle";
        rerenderModalOnly(container, onStateChange, true);
      }
    });
  });
  if (studioState.activeModalUnitId) {
    bindModalEvents(container, onStateChange);
  }
}
function bindModalEvents(container, onStateChange) {
  const unitId = studioState.activeModalUnitId;
  if (!unitId) return;
  const closeModal = () => {
    studioState.activeModalUnitId = null;
    studioState.stagedImages = {};
    studioState.stagedRawFiles = {};
    rerenderModalOnly(container, onStateChange, true);
  };
  const reprocessStagedFiles = async () => {
    const posesWithFiles = ALL_SPRITE_POSES.filter((p) => studioState.stagedRawFiles[p]);
    if (posesWithFiles.length === 0) {
      rerenderModalOnly(container, onStateChange);
      return;
    }
    showToast("\u23F3 \u0E01\u0E33\u0E25\u0E31\u0E07\u0E1B\u0E23\u0E30\u0E21\u0E27\u0E25\u0E1C\u0E25\u0E23\u0E39\u0E1B\u0E20\u0E32\u0E1E\u0E43\u0E2B\u0E21\u0E48...", "info");
    const processedByFile = /* @__PURE__ */ new Map();
    for (const pose of posesWithFiles) {
      const rawFile = studioState.stagedRawFiles[pose];
      if (!rawFile) continue;
      let processed = processedByFile.get(rawFile);
      if (!processed) {
        processed = await processSpriteImage(
          rawFile,
          studioState.autoRemoveBg,
          studioState.bgTolerance
        );
        processedByFile.set(rawFile, processed);
      }
      studioState.stagedImages[pose] = processed;
    }
    showToast("\u2728 \u0E2D\u0E31\u0E1B\u0E40\u0E14\u0E15\u0E1E\u0E23\u0E35\u0E27\u0E34\u0E27\u0E40\u0E23\u0E35\u0E22\u0E1A\u0E23\u0E49\u0E2D\u0E22\u0E41\u0E25\u0E49\u0E27", "success");
    rerenderModalOnly(container, onStateChange);
  };
  const processAndApplySingleFile = async (file, target) => {
    const label = target === "all" ? "\u0E17\u0E31\u0E49\u0E07 3 \u0E17\u0E48\u0E32 (Idle / Attack / Hit)" : `\u0E17\u0E48\u0E32 ${target}`;
    showToast(`\u23F3 \u0E01\u0E33\u0E25\u0E31\u0E07\u0E15\u0E31\u0E14\u0E1E\u0E37\u0E49\u0E19\u0E2B\u0E25\u0E31\u0E07\u0E20\u0E32\u0E22\u0E19\u0E2D\u0E01\u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A${label}...`, "info");
    try {
      const b64 = await processSpriteImage(file, studioState.autoRemoveBg, studioState.bgTolerance);
      if (target === "all") {
        applyImageToAllPoses(b64, file);
        showToast("\u2705 \u0E19\u0E33 1 \u0E23\u0E39\u0E1B\u0E43\u0E2A\u0E48\u0E04\u0E23\u0E1A\u0E17\u0E31\u0E49\u0E07 3 \u0E17\u0E48\u0E32\u0E40\u0E23\u0E35\u0E22\u0E1A\u0E23\u0E49\u0E2D\u0E22\u0E41\u0E25\u0E49\u0E27! \u0E01\u0E14\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E43\u0E0A\u0E49\u0E07\u0E32\u0E19\u0E17\u0E31\u0E19\u0E17\u0E35", "success");
      } else {
        studioState.stagedRawFiles[target] = file;
        studioState.stagedImages[target] = b64;
      }
    } catch {
      showToast(`\u274C \u0E1B\u0E23\u0E30\u0E21\u0E27\u0E25\u0E1C\u0E25\u0E44\u0E1F\u0E25\u0E4C ${file.name} \u0E25\u0E49\u0E21\u0E40\u0E2B\u0E25\u0E27`, "error");
    }
    rerenderModalOnly(container, onStateChange);
  };
  container.querySelectorAll("[data-upload-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.uploadMode;
      if (mode && mode !== studioState.uploadMode) {
        setSpriteUploadMode(mode);
        rerenderModalOnly(container, onStateChange);
      }
    });
  });
  container.querySelector("#btn-apply-idle-to-all")?.addEventListener("click", () => {
    if (studioState.stagedImages.idle) {
      applyImageToAllPoses(studioState.stagedImages.idle, studioState.stagedRawFiles.idle);
      showToast("\u26A1 \u0E19\u0E33\u0E23\u0E39\u0E1B\u0E17\u0E48\u0E32\u0E22\u0E37\u0E19\u0E44\u0E1B\u0E43\u0E2A\u0E48\u0E04\u0E23\u0E1A\u0E17\u0E31\u0E49\u0E07 3 \u0E17\u0E48\u0E32\u0E41\u0E25\u0E49\u0E27!", "success");
      rerenderModalOnly(container, onStateChange);
    }
  });
  container.querySelector("#btn-clear-all-staged")?.addEventListener("click", () => {
    clearStagedSprites();
    rerenderModalOnly(container, onStateChange);
  });
  container.querySelector("#btn-close-studio-modal")?.addEventListener("click", closeModal);
  container.querySelector("#btn-cancel-modal")?.addEventListener("click", closeModal);
  const backdrop = container.querySelector("#studio-modal-backdrop");
  backdrop?.addEventListener("click", (e) => {
    if (e.target === backdrop) closeModal();
  });
  const chkAutoBg = container.querySelector("#chk-auto-bg");
  chkAutoBg?.addEventListener("change", () => {
    studioState.autoRemoveBg = chkAutoBg.checked;
    reprocessStagedFiles();
  });
  container.querySelectorAll('input[name="tol-mode"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      if (radio.checked) {
        studioState.bgTolerance = radio.value;
        reprocessStagedFiles();
      }
    });
  });
  container.querySelectorAll(".btn-preview-pose").forEach((btn) => {
    btn.addEventListener("click", () => {
      const pose = btn.dataset.previewPose;
      if (pose) {
        studioState.activePreviewPose = pose;
        rerenderModalOnly(container, onStateChange);
      }
    });
  });
  container.querySelectorAll(".btn-clear-pose").forEach((btn) => {
    btn.addEventListener("click", () => {
      const pose = btn.dataset.pose;
      if (pose) {
        clearStagedSprites(pose);
        rerenderModalOnly(container, onStateChange);
      }
    });
  });
  const handleIncomingFiles = async (files) => {
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return;
    showToast(`\u23F3 \u0E01\u0E33\u0E25\u0E31\u0E07\u0E1B\u0E23\u0E30\u0E21\u0E27\u0E25\u0E1C\u0E25\u0E23\u0E39\u0E1B\u0E20\u0E32\u0E1E ${fileArray.length} \u0E44\u0E1F\u0E25\u0E4C (Flood Fill \u0E1B\u0E01\u0E1B\u0E49\u0E2D\u0E07\u0E2A\u0E35\u0E02\u0E32\u0E27\u0E43\u0E19\u0E15\u0E31\u0E27)...`, "info");
    for (let i = 0; i < fileArray.length; i++) {
      const file = fileArray[i];
      const name = file.name.toLowerCase();
      let targetPose = "idle";
      if (name.includes("attack") || name.includes("\u0E42\u0E08\u0E21\u0E15\u0E35") || name.includes("_2") || name.includes("atk")) {
        targetPose = "attack";
      } else if (name.includes("hit") || name.includes("hurt") || name.includes("\u0E1A\u0E32\u0E14\u0E40\u0E08\u0E47\u0E1A") || name.includes("_3")) {
        targetPose = "hit";
      } else if (name.includes("idle") || name.includes("\u0E22\u0E37\u0E19") || name.includes("_1")) {
        targetPose = "idle";
      } else if (fileArray.length === 3) {
        targetPose = i === 0 ? "idle" : i === 1 ? "attack" : "hit";
      }
      try {
        studioState.stagedRawFiles[targetPose] = file;
        const processedB64 = await processSpriteImage(file, studioState.autoRemoveBg, studioState.bgTolerance);
        studioState.stagedImages[targetPose] = processedB64;
      } catch (err) {
        showToast(`\u274C \u0E1B\u0E23\u0E30\u0E21\u0E27\u0E25\u0E1C\u0E25\u0E44\u0E1F\u0E25\u0E4C ${file.name} \u0E25\u0E49\u0E21\u0E40\u0E2B\u0E25\u0E27`, "error");
      }
    }
    showToast(`\u2705 \u0E19\u0E33\u0E40\u0E02\u0E49\u0E32\u0E23\u0E39\u0E1B\u0E20\u0E32\u0E1E\u0E40\u0E23\u0E35\u0E22\u0E1A\u0E23\u0E49\u0E2D\u0E22\u0E41\u0E25\u0E49\u0E27 \u0E2A\u0E35\u0E02\u0E32\u0E27\u0E43\u0E19\u0E15\u0E31\u0E27\u0E25\u0E30\u0E04\u0E23\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E01\u0E32\u0E23\u0E1B\u0E01\u0E1B\u0E49\u0E2D\u0E07`, "success");
    rerenderModalOnly(container, onStateChange);
  };
  const singleAllInput = container.querySelector("#single-all-file-input");
  singleAllInput?.addEventListener("change", () => {
    const file = singleAllInput.files?.[0];
    if (file) {
      processAndApplySingleFile(file, "all");
    }
    singleAllInput.value = "";
  });
  const bindDropzoneHover = (el, onFileList) => {
    if (!el) return;
    el.addEventListener("dragover", (e) => {
      e.preventDefault();
      el.classList.add("drag-hover");
    });
    el.addEventListener("dragleave", () => {
      el.classList.remove("drag-hover");
    });
    el.addEventListener("drop", (e) => {
      e.preventDefault();
      el.classList.remove("drag-hover");
      if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
        onFileList(e.dataTransfer.files);
      }
    });
  };
  bindDropzoneHover(container.querySelector("#single-all-dropzone"), (files) => {
    if (files[0]) {
      processAndApplySingleFile(files[0], "all");
    }
  });
  const batchInput = container.querySelector("#batch-file-input");
  batchInput?.addEventListener("change", () => {
    if (batchInput.files) {
      handleIncomingFiles(batchInput.files);
    }
    batchInput.value = "";
  });
  bindDropzoneHover(container.querySelector("#smart-batch-dropzone"), (files) => {
    handleIncomingFiles(files);
  });
  container.querySelectorAll(".slot-file-input").forEach((input) => {
    input.addEventListener("change", () => {
      const pose = input.dataset.pose;
      const file = input.files?.[0];
      if (pose && file) {
        processAndApplySingleFile(file, pose);
      }
      input.value = "";
    });
  });
  ALL_SPRITE_POSES.forEach((pose) => {
    bindDropzoneHover(container.querySelector(`#slot-drop-${pose}`), (files) => {
      if (files[0]) {
        processAndApplySingleFile(files[0], pose);
      }
    });
  });
  const saveBtn = container.querySelector("#btn-save-sprites");
  saveBtn?.addEventListener("click", async () => {
    if (!unitId || studioState.isSaving) return;
    studioState.isSaving = true;
    rerenderModalOnly(container, onStateChange);
    try {
      showToast("\u{1F4BE} \u0E01\u0E33\u0E25\u0E31\u0E07\u0E2A\u0E48\u0E07\u0E23\u0E39\u0E1B\u0E20\u0E32\u0E1E\u0E41\u0E25\u0E30\u0E2D\u0E31\u0E1B\u0E40\u0E14\u0E15\u0E23\u0E30\u0E1A\u0E1A\u0E40\u0E01\u0E21...", "info");
      const payload = {
        heroId: unitId,
        poses: studioState.stagedImages
      };
      let saveSuccess = false;
      try {
        const res = await fetch("/api/upload-sprite", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          const resData = await res.json();
          if (resData.success) {
            saveSuccess = true;
          }
        }
      } catch (err) {
      }
      if (!saveSuccess) {
        try {
          const phpRes = await fetch("/api/upload_sprite.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
          });
          if (phpRes.ok) {
            const phpData = await phpRes.json();
            if (phpData.success) {
              saveSuccess = true;
            }
          }
        } catch (phpErr) {
        }
      }
      const uploadedPoses = { ...studioState.stagedImages };
      registerDynamicPetSprite(unitId, uploadedPoses);
      ACTIVE_SPRITE_IDS.add(unitId.toLowerCase());
      bumpSpriteUnitVersion(unitId);
      if (saveSuccess) {
        await syncSpriteStatus();
      }
      const key = unitId.toLowerCase();
      if (!studioState.statusCache[key]) {
        studioState.statusCache[key] = { idle: false, attack: false, hit: false };
      }
      if (uploadedPoses.idle) studioState.statusCache[key].idle = true;
      if (uploadedPoses.attack) studioState.statusCache[key].attack = true;
      if (uploadedPoses.hit) studioState.statusCache[key].hit = true;
      showToast(`\u{1F389} \u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E2A\u0E44\u0E1B\u0E23\u0E15\u0E4C\u0E02\u0E2D\u0E07 "${unitId}" \u0E40\u0E23\u0E35\u0E22\u0E1A\u0E23\u0E49\u0E2D\u0E22\u0E41\u0E25\u0E49\u0E27! \u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E43\u0E0A\u0E49\u0E07\u0E32\u0E19\u0E43\u0E19\u0E40\u0E01\u0E21\u0E17\u0E31\u0E19\u0E17\u0E35`, "success");
      studioState.isSaving = false;
      studioState.activeModalUnitId = null;
      studioState.stagedImages = {};
      studioState.stagedRawFiles = {};
      rerenderStudioPreservingScroll(container, onStateChange, true);
    } catch (err) {
      studioState.isSaving = false;
      showToast(`\u274C \u0E40\u0E01\u0E34\u0E14\u0E02\u0E49\u0E2D\u0E1C\u0E34\u0E14\u0E1E\u0E25\u0E32\u0E14\u0E43\u0E19\u0E01\u0E32\u0E23\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01: ${err?.message || err}`, "error");
      rerenderModalOnly(container, onStateChange);
    }
  });
}

// src/sim/test_sprite_studio_scroll.ts
console.log("======================================================================");
console.log("  \u0E17\u0E14\u0E2A\u0E2D\u0E1A\u0E01\u0E32\u0E23\u0E23\u0E31\u0E01\u0E29\u0E32\u0E15\u0E33\u0E41\u0E2B\u0E19\u0E48\u0E07 Scrollbar \u0E2B\u0E19\u0E49\u0E32\u0E08\u0E31\u0E14\u0E01\u0E32\u0E23\u0E2A\u0E44\u0E1B\u0E23\u0E15\u0E4C (Sprite Studio)   ");
console.log("======================================================================\n");
var MockEl = class _MockEl {
  scrollTop = 0;
  value = "";
  checked = false;
  isConnected = true;
  dataset = {};
  files = null;
  _innerHTML = "";
  listeners = /* @__PURE__ */ new Map();
  selectors = /* @__PURE__ */ new Map();
  constructor(selectors) {
    if (selectors) this.selectors = selectors;
  }
  get innerHTML() {
    return this._innerHTML;
  }
  set innerHTML(val) {
    this._innerHTML = val;
    if (val.includes('id="studio-modal-backdrop"')) {
      const modalBody = new _MockEl();
      const backdrop = new _MockEl();
      const closeBtn = new _MockEl();
      const singleAllTab = new _MockEl();
      singleAllTab.dataset.uploadMode = "single_all";
      const multiTab = new _MockEl();
      multiTab.dataset.uploadMode = "multi";
      const poseBtn = new _MockEl();
      poseBtn.dataset.previewPose = "attack";
      const saveBtn = new _MockEl();
      const cancelBtn = new _MockEl();
      const singleAllInput = new _MockEl();
      const batchInput = new _MockEl();
      this.selectors.set(".studio-modal-body", [modalBody]);
      this.selectors.set("#studio-modal-backdrop", [backdrop]);
      this.selectors.set(".studio-modal-backdrop", [backdrop]);
      this.selectors.set("#btn-close-studio-modal", [closeBtn]);
      this.selectors.set("#btn-cancel-modal", [cancelBtn]);
      this.selectors.set("#btn-save-sprites", [saveBtn]);
      this.selectors.set("#single-all-file-input", [singleAllInput]);
      this.selectors.set("#batch-file-input", [batchInput]);
      this.selectors.set("[data-upload-mode]", [multiTab, singleAllTab]);
      this.selectors.set(".btn-preview-pose", [poseBtn]);
    } else if (val === "") {
      this.selectors.delete(".studio-modal-body");
      this.selectors.delete("#studio-modal-backdrop");
      this.selectors.delete(".studio-modal-backdrop");
      this.selectors.delete("#btn-close-studio-modal");
      this.selectors.delete("#btn-cancel-modal");
      this.selectors.delete("#btn-save-sprites");
      this.selectors.delete("#single-all-file-input");
      this.selectors.delete("#batch-file-input");
      this.selectors.set("[data-upload-mode]", []);
      this.selectors.set(".btn-preview-pose", []);
    }
  }
  setSelectorMap(map) {
    this.selectors = map;
  }
  addEventListener(type, fn) {
    const arr = this.listeners.get(type) ?? [];
    arr.push(fn);
    this.listeners.set(type, arr);
  }
  async dispatch(type, extra = {}) {
    for (const fn of this.listeners.get(type) ?? []) {
      await fn({ target: this, currentTarget: this, ...extra });
    }
  }
  querySelector(selector) {
    const direct = this.selectors.get(selector)?.[0];
    if (direct) return direct;
    const modalRoot = this.selectors.get("#studio-modal-root")?.[0];
    if (modalRoot && modalRoot !== this) {
      return modalRoot.querySelector(selector);
    }
    return null;
  }
  querySelectorAll(selector) {
    const direct = this.selectors.get(selector);
    if (direct && direct.length > 0) return direct;
    const modalRoot = this.selectors.get("#studio-modal-root")?.[0];
    if (modalRoot && modalRoot !== this) {
      return modalRoot.querySelectorAll(selector);
    }
    return [];
  }
  classList = {
    add: () => {
    },
    remove: () => {
    },
    toggle: () => {
    }
  };
};
var prevWindow = globalThis.window;
var prevDocument = globalThis.document;
var prevFetch = globalThis.fetch;
var prevRaf = globalThis.requestAnimationFrame;
var prevFileReader = globalThis.FileReader;
var prevImage = globalThis.Image;
var mockScrollY = 0;
var mockScrollingElement = { scrollTop: 0 };
globalThis.window = {
  get scrollY() {
    return mockScrollY;
  },
  scrollTo: (_x, y) => {
    mockScrollY = y;
    mockScrollingElement.scrollTop = y;
  },
  setTimeout: () => 0
};
globalThis.requestAnimationFrame = (cb) => {
  cb();
  return 1;
};
try {
  resetStudioScrollState();
  const initialHtml = renderSpriteStudioViewHtml();
  assert(
    initialHtml.includes('id="studio-modal-root"'),
    "renderSpriteStudioViewHtml \u0E15\u0E49\u0E2D\u0E07\u0E21\u0E35 #studio-modal-root \u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A\u0E40\u0E1B\u0E34\u0E14/\u0E2D\u0E31\u0E1B\u0E40\u0E14\u0E15 Modal \u0E42\u0E14\u0E22\u0E44\u0E21\u0E48\u0E23\u0E35\u0E40\u0E23\u0E19\u0E40\u0E14\u0E2D\u0E23\u0E4C\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E19\u0E49\u0E32"
  );
  mockScrollY = 1450;
  mockScrollingElement.scrollTop = 1450;
  const openRoosterBtn = new MockEl();
  openRoosterBtn.dataset.unitId = "rooster";
  const modalRootEl = new MockEl(/* @__PURE__ */ new Map());
  const containerSelectors = /* @__PURE__ */ new Map([
    ["#studio-modal-root", [modalRootEl]],
    ['[data-action="open-modal"]', [openRoosterBtn]]
  ]);
  const containerEl = new MockEl(containerSelectors);
  containerEl.scrollTop = 320;
  const mockToastContainer = {
    id: "toast-container",
    className: "",
    appendChild: () => {
    }
  };
  globalThis.document = {
    scrollingElement: mockScrollingElement,
    documentElement: { scrollTop: 0 },
    body: { scrollTop: 0, appendChild: () => {
    } },
    getElementById: (id) => id === "toast-container" ? mockToastContainer : null,
    querySelector: (sel) => sel === "#core-tab-content" ? containerEl : null,
    createElement: (tag) => tag === "canvas" ? { width: 0, height: 0, getContext: () => null } : {
      id: "",
      className: "",
      innerHTML: "",
      appendChild: () => {
      },
      remove: () => {
      },
      classList: { add: () => {
      }, remove: () => {
      }, toggle: () => {
      } }
    }
  };
  globalThis.FileReader = class {
    result = null;
    onload = null;
    readAsDataURL() {
      this.result = "data:image/png;base64,MOCKSPRITE";
      setTimeout(() => this.onload?.(), 0);
    }
  };
  globalThis.Image = class {
    naturalWidth = 64;
    naturalHeight = 64;
    onload = null;
    set src(_v) {
      setTimeout(() => this.onload?.(), 0);
    }
  };
  let fullAppRerenderCount = 0;
  bindSpriteStudioEvents(containerEl, () => {
    fullAppRerenderCount++;
    mockScrollY = 0;
    mockScrollingElement.scrollTop = 0;
    containerEl.scrollTop = 0;
  });
  await openRoosterBtn.dispatch("click");
  assert.equal(fullAppRerenderCount, 0, "\u0E04\u0E25\u0E34\u0E01\u0E1B\u0E38\u0E48\u0E21 \u0E2D\u0E31\u0E1B\u0E42\u0E2B\u0E25\u0E14\u0E20\u0E32\u0E1E \u0E15\u0E49\u0E2D\u0E07\u0E2D\u0E31\u0E1B\u0E40\u0E14\u0E15 #studio-modal-root \u0E42\u0E14\u0E22\u0E15\u0E23\u0E07 \u0E44\u0E21\u0E48\u0E23\u0E35\u0E40\u0E1F\u0E23\u0E0A\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E19\u0E49\u0E32");
  assert(modalRootEl.innerHTML.includes('id="studio-modal-backdrop"'), "Modal \u0E2D\u0E31\u0E1B\u0E42\u0E2B\u0E25\u0E14\u0E20\u0E32\u0E1E\u0E40\u0E1B\u0E34\u0E14\u0E41\u0E2A\u0E14\u0E07\u0E1C\u0E25\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08");
  assert.equal(mockScrollY, 1450, "\u0E15\u0E33\u0E41\u0E2B\u0E19\u0E48\u0E07 window.scrollY \u0E15\u0E49\u0E2D\u0E07\u0E04\u0E07\u0E2D\u0E22\u0E39\u0E48\u0E17\u0E35\u0E48 1450 \u0E2B\u0E25\u0E31\u0E07\u0E04\u0E25\u0E34\u0E01\u0E1B\u0E38\u0E48\u0E21\u0E2D\u0E31\u0E1B\u0E42\u0E2B\u0E25\u0E14\u0E20\u0E32\u0E1E");
  assert.equal(containerEl.scrollTop, 320, "\u0E15\u0E33\u0E41\u0E2B\u0E19\u0E48\u0E07 container.scrollTop \u0E15\u0E49\u0E2D\u0E07\u0E04\u0E07\u0E2D\u0E22\u0E39\u0E48\u0E17\u0E35\u0E48 320 \u0E2B\u0E25\u0E31\u0E07\u0E04\u0E25\u0E34\u0E01\u0E1B\u0E38\u0E48\u0E21\u0E2D\u0E31\u0E1B\u0E42\u0E2B\u0E25\u0E14\u0E20\u0E32\u0E1E");
  const modalBodyBefore = modalRootEl.querySelector(".studio-modal-body");
  assert(Boolean(modalBodyBefore), "\u0E15\u0E49\u0E2D\u0E07\u0E1E\u0E1A .studio-modal-body \u0E20\u0E32\u0E22\u0E43\u0E19 Modal");
  modalBodyBefore.scrollTop = 260;
  const modeTabs = modalRootEl.querySelectorAll("[data-upload-mode]");
  const singleAllBtn = modeTabs.find((b) => b.dataset.uploadMode === "single_all");
  await singleAllBtn.dispatch("click");
  assert.equal(fullAppRerenderCount, 0, "\u0E2A\u0E25\u0E31\u0E1A\u0E42\u0E2B\u0E21\u0E14\u0E20\u0E32\u0E22\u0E43\u0E19 Modal \u0E15\u0E49\u0E2D\u0E07\u0E44\u0E21\u0E48\u0E2D\u0E31\u0E1B\u0E40\u0E14\u0E15\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E19\u0E49\u0E32");
  assert.equal(mockScrollY, 1450, "\u0E15\u0E33\u0E41\u0E2B\u0E19\u0E48\u0E07 window.scrollY \u0E15\u0E49\u0E2D\u0E07\u0E22\u0E31\u0E07\u0E04\u0E07\u0E2D\u0E22\u0E39\u0E48\u0E17\u0E35\u0E48 1450");
  const modalBodyAfterMode = modalRootEl.querySelector(".studio-modal-body");
  assert.equal(
    modalBodyAfterMode.scrollTop,
    260,
    "\u0E15\u0E33\u0E41\u0E2B\u0E19\u0E48\u0E07 .studio-modal-body.scrollTop \u0E15\u0E49\u0E2D\u0E07\u0E04\u0E07\u0E2D\u0E22\u0E39\u0E48\u0E17\u0E35\u0E48 260 \u0E2B\u0E25\u0E31\u0E07\u0E2D\u0E31\u0E1B\u0E40\u0E14\u0E15 UI \u0E20\u0E32\u0E22\u0E43\u0E19 Modal"
  );
  const singleAllInput = modalRootEl.querySelector("#single-all-file-input");
  singleAllInput.files = [{ name: "rooster_idle.png" }];
  await singleAllInput.dispatch("change");
  await new Promise((resolve) => setTimeout(resolve, 25));
  assert.equal(fullAppRerenderCount, 0, "\u0E2D\u0E31\u0E1B\u0E42\u0E2B\u0E25\u0E14\u0E23\u0E39\u0E1B\u0E20\u0E32\u0E1E\u0E43\u0E19 Modal \u0E15\u0E49\u0E2D\u0E07\u0E44\u0E21\u0E48\u0E23\u0E35\u0E40\u0E1F\u0E23\u0E0A\u0E2B\u0E19\u0E49\u0E32\u0E2B\u0E25\u0E31\u0E01\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E19\u0E49\u0E32");
  assert.equal(mockScrollY, 1450, "\u0E2B\u0E25\u0E31\u0E07\u0E2D\u0E31\u0E1B\u0E42\u0E2B\u0E25\u0E14\u0E23\u0E39\u0E1B\u0E20\u0E32\u0E1E window.scrollY \u0E15\u0E49\u0E2D\u0E07\u0E04\u0E07\u0E2D\u0E22\u0E39\u0E48\u0E17\u0E35\u0E48 1450");
  const modalBodyAfterUpload = modalRootEl.querySelector(".studio-modal-body");
  assert.equal(
    modalBodyAfterUpload.scrollTop,
    260,
    "\u0E2B\u0E25\u0E31\u0E07\u0E2D\u0E31\u0E1B\u0E42\u0E2B\u0E25\u0E14\u0E23\u0E39\u0E1B\u0E20\u0E32\u0E1E .studio-modal-body.scrollTop \u0E15\u0E49\u0E2D\u0E07\u0E04\u0E07\u0E2D\u0E22\u0E39\u0E48\u0E17\u0E35\u0E48 260"
  );
  globalThis.fetch = async () => ({
    ok: true,
    json: async () => ({ success: false })
  });
  mockScrollY = 1600;
  mockScrollingElement.scrollTop = 1600;
  containerEl.scrollTop = 410;
  const saveBtn = modalRootEl.querySelector("#btn-save-sprites");
  await saveBtn.dispatch("click");
  assert.equal(fullAppRerenderCount, 1, "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E01\u0E14\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E2A\u0E44\u0E1B\u0E23\u0E15\u0E4C\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 \u0E15\u0E49\u0E2D\u0E07\u0E40\u0E23\u0E35\u0E22\u0E01 onStateChange 1 \u0E04\u0E23\u0E31\u0E49\u0E07\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E2D\u0E31\u0E1B\u0E40\u0E14\u0E15\u0E01\u0E32\u0E23\u0E4C\u0E14\u0E41\u0E25\u0E30 Sidebar");
  assert.equal(mockScrollY, 1600, "\u0E2B\u0E25\u0E31\u0E07\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E2A\u0E44\u0E1B\u0E23\u0E15\u0E4C\u0E41\u0E25\u0E30 re-render \u0E41\u0E25\u0E49\u0E27 window.scrollY \u0E15\u0E49\u0E2D\u0E07\u0E16\u0E39\u0E01\u0E04\u0E37\u0E19\u0E01\u0E25\u0E31\u0E1A\u0E40\u0E1B\u0E47\u0E19 1600");
  assert.equal(containerEl.scrollTop, 410, "\u0E2B\u0E25\u0E31\u0E07\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E2A\u0E44\u0E1B\u0E23\u0E15\u0E4C\u0E41\u0E25\u0E30 re-render \u0E41\u0E25\u0E49\u0E27 container.scrollTop \u0E15\u0E49\u0E2D\u0E07\u0E16\u0E39\u0E01\u0E04\u0E37\u0E19\u0E01\u0E25\u0E31\u0E1A\u0E40\u0E1B\u0E47\u0E19 410");
  assert.equal(
    getStudioScrollState().pageScrollY,
    1600,
    "getStudioScrollState \u0E40\u0E01\u0E47\u0E1A\u0E04\u0E48\u0E32 pageScrollY = 1600 \u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07"
  );
  mockScrollY = 980;
  mockScrollingElement.scrollTop = 980;
  containerEl.scrollTop = 150;
  await openRoosterBtn.dispatch("click");
  const closeBtn = modalRootEl.querySelector("#btn-close-studio-modal");
  await closeBtn.dispatch("click");
  assert.equal(modalRootEl.innerHTML, "", "\u0E1B\u0E34\u0E14 Modal \u0E41\u0E25\u0E49\u0E27\u0E15\u0E49\u0E2D\u0E07\u0E25\u0E49\u0E32\u0E07 #studio-modal-root");
  assert.equal(mockScrollY, 980, "\u0E1B\u0E34\u0E14 Modal \u0E41\u0E25\u0E49\u0E27 window.scrollY \u0E15\u0E49\u0E2D\u0E07\u0E04\u0E07\u0E2D\u0E22\u0E39\u0E48\u0E17\u0E35\u0E48 980");
  assert.equal(containerEl.scrollTop, 150, "\u0E1B\u0E34\u0E14 Modal \u0E41\u0E25\u0E49\u0E27 container.scrollTop \u0E15\u0E49\u0E2D\u0E07\u0E04\u0E07\u0E2D\u0E22\u0E39\u0E48\u0E17\u0E35\u0E48 150");
  const freshContainer = new MockEl(/* @__PURE__ */ new Map());
  globalThis.document.querySelector = (sel) => sel === "#core-tab-content" ? freshContainer : null;
  captureStudioScrollState(containerEl);
  mockScrollY = 0;
  freshContainer.scrollTop = 0;
  restoreStudioScrollState(freshContainer);
  assert.equal(mockScrollY, 980, "restoreStudioScrollState \u0E04\u0E37\u0E19\u0E04\u0E48\u0E32 pageScrollY \u0E43\u0E2B\u0E49 window.scrollY \u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08");
  assert.equal(freshContainer.scrollTop, 150, "restoreStudioScrollState \u0E04\u0E37\u0E19\u0E04\u0E48\u0E32 scrollTop \u0E43\u0E2B\u0E49 container \u0E43\u0E2B\u0E21\u0E48\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08");
  console.log("\n======================================================================");
  console.log("  \u{1F389} \u0E1C\u0E48\u0E32\u0E19\u0E01\u0E32\u0E23\u0E17\u0E14\u0E2A\u0E2D\u0E1A\u0E23\u0E31\u0E01\u0E29\u0E32\u0E15\u0E33\u0E41\u0E2B\u0E19\u0E48\u0E07 Scrollbar \u0E2B\u0E19\u0E49\u0E32\u0E08\u0E31\u0E14\u0E01\u0E32\u0E23\u0E2A\u0E44\u0E1B\u0E23\u0E15\u0E4C 100%!       ");
  console.log("======================================================================\n");
} finally {
  if (prevWindow === void 0) delete globalThis.window;
  else globalThis.window = prevWindow;
  if (prevDocument === void 0) delete globalThis.document;
  else globalThis.document = prevDocument;
  if (prevFetch === void 0) delete globalThis.fetch;
  else globalThis.fetch = prevFetch;
  if (prevRaf === void 0) delete globalThis.requestAnimationFrame;
  else globalThis.requestAnimationFrame = prevRaf;
  if (prevFileReader === void 0) delete globalThis.FileReader;
  else globalThis.FileReader = prevFileReader;
  if (prevImage === void 0) delete globalThis.Image;
  else globalThis.Image = prevImage;
}
