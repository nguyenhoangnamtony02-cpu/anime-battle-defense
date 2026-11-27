/* File: data.js
   Complete Database + Zero-Flash Auto PNG/3x3 Sheet Asset Loader
   Includes Unit Stat Ranks (D -> Z+), Stats Rerolls & Machine Upgrades. */

// 1. RARITY CONFIGURATION
const RARITY_CONFIG = {
  Common:   { order: 1, color: '#cbd5e1', border: '#64748b', bg: 'rgba(100, 116, 139, 0.22)' },
  Rare:     { order: 2, color: '#22d3ee', border: '#06b6d4', bg: 'rgba(6, 182, 212, 0.20)' },
  Epic:     { order: 3, color: '#e879f9', border: '#d946ef', bg: 'rgba(217, 70, 239, 0.20)' },
  Legend:   { order: 4, color: '#facc15', border: '#eab308', bg: 'rgba(234, 179, 8, 0.20)' },
  Mythical: { order: 5, color: '#fb923c', border: '#f97316', bg: 'rgba(249, 115, 22, 0.22)' },
  Secret:   { order: 6, color: '#f87171', border: '#ef4444', bg: 'rgba(239, 68, 68, 0.24)' },
  Divine:   { order: 7, color: '#fde047', border: '#facc15', bg: 'rgba(250, 204, 21, 0.26)' },
  Astral:   { order: 8, color: '#c084fc', border: '#a855f7', bg: 'rgba(168, 85, 247, 0.28)' }
};

// 1A. MAX-DUPE (+100) TOKEN REWARD TABLE BY RARITY
const RARITY_TOKEN_REWARD = {
  Common: 5,
  Rare: 15,
  Epic: 40,
  Legend: 120,
  Mythical: 350,
  Secret: 1000,
  Divine: 2500,
  Astral: 5000
};

// 1A-1. 6 CHALLENGE STARS (Used in Challenge Rewards, Bag & Evo Crafting)
const STAR_LIST = [
  { id: 'star_green',   name: 'Green Star',   rarity: 'Common',   color: '#4ade80' },
  { id: 'star_blue',    name: 'Blue Star',    rarity: 'Rare',     color: '#38bdf8' },
  { id: 'star_red',     name: 'Red Star',     rarity: 'Epic',     color: '#f87171' },
  { id: 'star_purple',  name: 'Purple Star',  rarity: 'Legend',   color: '#c084fc' },
  { id: 'star_gold',    name: 'Gold Star',    rarity: 'Mythical', color: '#facc15' },
  { id: 'star_rainbow', name: 'Rainbow Star', rarity: 'Secret',   color: '#f472b6' }
];

// 1A-2. RELIC RARITY ROLL TABLE & RELIC LIST (1% Drop / 30 Pity from Legend Stage)
const RELIC_RARITY_TABLE = [
  { rarity: 'Common',   rate: 38.0,  mult: 0.50 },
  { rarity: 'Rare',     rate: 28.0,  mult: 0.75 },
  { rarity: 'Epic',     rate: 17.0,  mult: 1.00 },
  { rarity: 'Legend',   rate: 9.5,   mult: 1.35 },
  { rarity: 'Mythical', rate: 4.5,   mult: 1.80 },
  { rarity: 'Secret',   rate: 2.0,   mult: 2.40 },
  { rarity: 'Divine',   rate: 0.75,  mult: 3.20 },
  { rarity: 'Astral',   rate: 0.25,  mult: 4.20 }
];

const RELIC_LIST = [
  {
    id: 'rel_m1',
    name: "Sea King's Anchor",
    mapId: 'm1',
    map: 'Map 1: New Sea',
    rarity: 'Mythical',
    icon: '⚓',
    baseHpPct: 10,
    baseAtkPct: 8,
    baseCdPct: 0,
    hpMult: 1.15,
    atkMult: 1.10,
    cdMult: 1.0,
    desc: 'Ancient ocean relic forged by the New Sea bosses. Boosts HP & ATK of the equipped Unit — higher Relic rarity gives stronger buffs.'
  },
  {
    id: 'rel_m2',
    name: "Sage's Chakra Scroll",
    mapId: 'm2',
    map: 'Map 2: Leaf Village',
    rarity: 'Mythical',
    icon: '📜',
    baseHpPct: 5,
    baseAtkPct: 10,
    baseCdPct: 5,
    hpMult: 1.05,
    atkMult: 1.15,
    cdMult: 0.90,
    desc: 'Forbidden scroll sealed in the Hidden Forest. Boosts ATK, HP & reduces Cooldown of the equipped Unit — scales by Relic rarity.'
  },
  {
    id: 'rel_m3',
    name: 'Saiyan Royal Crown',
    mapId: 'm3',
    map: 'Map 3: Earth',
    rarity: 'Secret',
    icon: '👑',
    baseHpPct: 12,
    baseAtkPct: 14,
    baseCdPct: 4,
    hpMult: 1.20,
    atkMult: 1.25,
    cdMult: 0.92,
    desc: 'Supreme alien relic radiating royal battle aura. Massively boosts ATK, HP & reduces Cooldown of the equipped Unit — scales by Relic rarity.'
  }
];

// 1A-3. BASE SKIN LIST (Shared by Skin Inventory & Index)
const BASE_LIST = [
  {
    id: 'free_base',
    name: 'Starter House',
    subtitle: 'Default Cat Base',
    mapId: null,
    map: 'Default',
    rarity: 'Common',
    unlockText: 'Unlocked by default for all players.'
  },
  {
    id: 'base_1',
    name: 'Pirate Ship',
    subtitle: 'Map 1: New Sea Base',
    mapId: 'm1',
    map: 'Map 1: New Sea',
    rarity: 'Rare',
    unlockText: 'Collect 30/30 Medals (Bronze, Silver, or Gold) across Map 1: New Sea.'
  },
  {
    id: 'base_2',
    name: 'Ramen Shop',
    subtitle: 'Map 2: Leaf Village Base',
    mapId: 'm2',
    map: 'Map 2: Leaf Village',
    rarity: 'Epic',
    unlockText: 'Collect 30/30 Medals (Bronze, Silver, or Gold) across Map 2: Leaf Village.'
  },
  {
    id: 'base_3',
    name: 'Capsule Base',
    subtitle: 'Map 3: Earth Base',
    mapId: 'm3',
    map: 'Map 3: Earth',
    rarity: 'Legend',
    unlockText: 'Collect 30/30 Medals (Bronze, Silver, or Gold) across Map 3: Earth.'
  }
];

// 1B. STAT RANK CONFIGURATION (Potential Grades for HP / ATK / Range)
const STAT_RANK_LIST = [
  { rank: 'D',   mult: 0.95, rate: 15.0, color: '#94a3b8', bg: 'rgba(148, 163, 184, 0.16)', label: '-5%' },
  { rank: 'C',   mult: 1.00, rate: 28.0, color: '#cbd5e1', bg: 'rgba(203, 213, 225, 0.16)', label: '+0%' },
  { rank: 'B',   mult: 1.05, rate: 25.0, color: '#4ade80', bg: 'rgba(74, 222, 128, 0.16)',  label: '+5%' },
  { rank: 'A',   mult: 1.10, rate: 16.0, color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.18)',  label: '+10%' },
  { rank: 'A+',  mult: 1.14, rate: 8.0,  color: '#818cf8', bg: 'rgba(129, 140, 248, 0.18)', label: '+14%' },
  { rank: 'S',   mult: 1.18, rate: 4.5,  color: '#e879f9', bg: 'rgba(232, 121, 249, 0.20)', label: '+18%' },
  { rank: 'SS',  mult: 1.24, rate: 2.2,  color: '#facc15', bg: 'rgba(250, 204, 21, 0.22)',  label: '+24%' },
  { rank: 'SSS', mult: 1.30, rate: 1.0,  color: '#fb923c', bg: 'rgba(251, 146, 60, 0.24)',  label: '+30%' },
  { rank: 'Z+',  mult: 1.40, rate: 0.3,  color: '#ef4444', bg: 'rgba(239, 68, 68, 0.26)',   label: '+40%' }
];

// 2. UNIT LIST (45 Units — Spawn Cooldown scaled by rarity)
const UNIT_LIST = [
  // --- COMMON (3.5s - 4.5s) ---
  { id: 'u_c01', name: 'Laffy',           rarity: 'Common',   hp: 320,   atk: 45,    range: 70,  cost: 100,  cooldown: 3.8,  speed: 12, type: 'Single', canEvo: false, img: '' },
  { id: 'u_c02', name: 'Naroto',          rarity: 'Common',   hp: 290,   atk: 52,    range: 60,  cost: 110,  cooldown: 3.6,  speed: 15, type: 'Single', canEvo: false, img: '' },
  { id: 'u_c03', name: 'Ichiko',          rarity: 'Common',   hp: 340,   atk: 58,    range: 75,  cost: 130,  cooldown: 4.2,  speed: 13, type: 'AoE',    canEvo: false, img: '' },
  { id: 'u_c04', name: 'Gaku',            rarity: 'Common',   hp: 360,   atk: 60,    range: 90,  cost: 140,  cooldown: 4.4,  speed: 14, type: 'Single', canEvo: true,  evoTargetId: 'u_m05', img: '' },
  { id: 'u_c05', name: 'Yiji Itadory',    rarity: 'Common',   hp: 380,   atk: 54,    range: 55,  cost: 120,  cooldown: 3.9,  speed: 15, type: 'Single', canEvo: false, img: '' },
  { id: 'u_c06', name: 'Daku',            rarity: 'Common',   hp: 310,   atk: 62,    range: 65,  cost: 125,  cooldown: 4.0,  speed: 14, type: 'Single', canEvo: false, img: '' },
  { id: 'u_c07', name: 'Tanjuro',         rarity: 'Common',   hp: 330,   atk: 56,    range: 70,  cost: 120,  cooldown: 4.0,  speed: 14, type: 'AoE',    canEvo: false, img: '' },
  { id: 'u_c08', name: 'Danji',           rarity: 'Common',   hp: 400,   atk: 64,    range: 55,  cost: 150,  cooldown: 4.5,  speed: 13, type: 'AoE',    canEvo: false, img: '' },
  { id: 'u_c09', name: 'Song Jin-Wu',     rarity: 'Common',   hp: 260,   atk: 48,    range: 60,  cost: 90,   cooldown: 3.5,  speed: 16, type: 'Single', canEvo: false, img: '' },
  { id: 'u_c10', name: 'Gan',             rarity: 'Common',   hp: 300,   atk: 55,    range: 65,  cost: 115,  cooldown: 3.8,  speed: 15, type: 'Single', canEvo: false, img: '' },

  // --- RARE (6.0s - 7.5s) ---
  { id: 'u_r01', name: 'Klain',           rarity: 'Rare',     hp: 680,   atk: 120,   range: 75,  cost: 220,  cooldown: 6.4,  speed: 13, type: 'Single', canEvo: false, img: '' },
  { id: 'u_r02', name: 'Rozo',            rarity: 'Rare',     hp: 820,   atk: 150,   range: 85,  cost: 260,  cooldown: 7.0,  speed: 12, type: 'AoE',    canEvo: false, img: '' },
  { id: 'u_r03', name: 'Sazuke',          rarity: 'Rare',     hp: 720,   atk: 165,   range: 110, cost: 270,  cooldown: 6.8,  speed: 16, type: 'Single', canEvo: false, img: '' },
  { id: 'u_r04', name: 'Sanjo',           rarity: 'Rare',     hp: 760,   atk: 145,   range: 65,  cost: 250,  cooldown: 6.3,  speed: 18, type: 'Single', canEvo: false, img: '' },
  { id: 'u_r05', name: 'Vegita',          rarity: 'Rare',     hp: 800,   atk: 170,   range: 140, cost: 290,  cooldown: 7.4,  speed: 15, type: 'AoE',    canEvo: false, img: '' },
  { id: 'u_r06', name: 'Megomi',          rarity: 'Rare',     hp: 660,   atk: 140,   range: 160, cost: 260,  cooldown: 7.2,  speed: 12, type: 'AoE',    canEvo: false, img: '' },
  { id: 'u_r07', name: 'Bakogo',          rarity: 'Rare',     hp: 700,   atk: 175,   range: 120, cost: 280,  cooldown: 7.1,  speed: 16, type: 'AoE',    canEvo: false, img: '' },
  { id: 'u_r08', name: 'Inosoke',         rarity: 'Rare',     hp: 880,   atk: 142,   range: 60,  cost: 240,  cooldown: 6.2,  speed: 17, type: 'AoE',    canEvo: false, img: '' },
  { id: 'u_r09', name: 'Powar',           rarity: 'Rare',     hp: 750,   atk: 155,   range: 90,  cost: 260,  cooldown: 6.5,  speed: 15, type: 'Single', canEvo: false, img: '' },
  { id: 'u_r10', name: 'Killoa',          rarity: 'Rare',     hp: 650,   atk: 168,   range: 80,  cost: 270,  cooldown: 6.0,  speed: 22, type: 'Single', canEvo: false, img: '' },
  { id: 'u_r11', name: 'Jotoro',          rarity: 'Rare',     hp: 940,   atk: 160,   range: 65,  cost: 300,  cooldown: 7.5,  speed: 12, type: 'Tank',   canEvo: false, img: '' },
  { id: 'u_r12', name: 'Eran',            rarity: 'Rare',     hp: 740,   atk: 148,   range: 95,  cost: 250,  cooldown: 6.6,  speed: 17, type: 'Single', canEvo: false, img: '' },
  { id: 'u_r13', name: 'Nishoki Nishio',  rarity: 'Rare',     hp: 780,   atk: 135,   range: 70,  cost: 230,  cooldown: 6.3,  speed: 16, type: 'Single', canEvo: false, img: '' },

  // --- EPIC (10.0s - 12.0s) ---
  { id: 'u_e01', name: 'Pikollo',         rarity: 'Epic',     hp: 2350,  atk: 460,   range: 180, cost: 450,  cooldown: 11.5, speed: 13, type: 'AoE',    canEvo: false, img: '' },
  { id: 'u_e02', name: 'Kakoshi',         rarity: 'Epic',     hp: 2050,  atk: 510,   range: 150, cost: 470,  cooldown: 11.0, speed: 17, type: 'Single', canEvo: false, img: '' },
  { id: 'u_e03', name: 'Aze',             rarity: 'Epic',     hp: 2200,  atk: 545,   range: 165, cost: 490,  cooldown: 11.6, speed: 15, type: 'AoE',    canEvo: false, img: '' },
  { id: 'u_e04', name: 'Tokoyomi',        rarity: 'Epic',     hp: 2280,  atk: 475,   range: 135, cost: 440,  cooldown: 11.2, speed: 14, type: 'AoE',    canEvo: false, img: '' },
  { id: 'u_e05', name: 'Mikosa',          rarity: 'Epic',     hp: 2000,  atk: 530,   range: 90,  cost: 430,  cooldown: 10.0, speed: 21, type: 'Single', canEvo: false, img: '' },
  { id: 'u_e06', name: 'Zenitso',         rarity: 'Epic',     hp: 1880,  atk: 595,   range: 120, cost: 460,  cooldown: 10.6, speed: 25, type: 'Single', canEvo: false, img: '' },
  { id: 'u_e07', name: 'Touko',           rarity: 'Epic',     hp: 2050,  atk: 495,   range: 145, cost: 440,  cooldown: 10.8, speed: 19, type: 'AoE',    canEvo: false, img: '' },
  { id: 'u_e08', name: 'Hisoko',          rarity: 'Epic',     hp: 2150,  atk: 520,   range: 170, cost: 480,  cooldown: 11.0, speed: 16, type: 'Single', canEvo: false, img: '' },
  { id: 'u_e09', name: 'Kiroto',          rarity: 'Epic',     hp: 2250,  atk: 575,   range: 85,  cost: 500,  cooldown: 10.5, speed: 19, type: 'AoE',    canEvo: false, img: '' },
  { id: 'u_e10', name: 'Rukio',           rarity: 'Epic',     hp: 2100,  atk: 485,   range: 175, cost: 460,  cooldown: 12.0, speed: 14, type: 'AoE',    canEvo: false, img: '' },
  { id: 'u_e11', name: 'Nanomi',          rarity: 'Epic',     hp: 2500,  atk: 560,   range: 80,  cost: 480,  cooldown: 11.4, speed: 14, type: 'Single', canEvo: false, img: '' },

  // --- LEGEND (16.0s - 19.0s) ---
  { id: 'u_l01', name: 'Rok Lee',         rarity: 'Legend',   hp: 5200,  atk: 1350,  range: 70,  cost: 720,  cooldown: 16.5, speed: 24, type: 'Single', canEvo: false, img: '' },
  { id: 'u_l02', name: 'Deo',             rarity: 'Legend',   hp: 5800,  atk: 1520,  range: 120, cost: 800,  cooldown: 19.0, speed: 16, type: 'AoE',    canEvo: false, img: '' },
  { id: 'u_l03', name: 'Crokodile',       rarity: 'Legend',   hp: 5500,  atk: 1420,  range: 190, cost: 760,  cooldown: 18.0, speed: 13, type: 'AoE',    canEvo: false, img: '' },
  { id: 'u_l04', name: 'Shoto Todoroky',  rarity: 'Legend',   hp: 5350,  atk: 1460,  range: 200, cost: 780,  cooldown: 17.5, speed: 15, type: 'AoE',    canEvo: false, img: '' },
  { id: 'u_l05', name: 'Lavi',            rarity: 'Legend',   hp: 4950,  atk: 1640,  range: 95,  cost: 750,  cooldown: 16.0, speed: 26, type: 'AoE',    canEvo: false, img: '' },
  { id: 'u_l06', name: 'Tomioko',         rarity: 'Legend',   hp: 6200,  atk: 1440,  range: 110, cost: 790,  cooldown: 17.0, speed: 17, type: 'Tank',   canEvo: false, img: '' },

  // --- MYTHICAL (60.0s) ---
  { id: 'u_m01', name: 'Friezo',          rarity: 'Mythical', hp: 15500, atk: 4100,  range: 240, cost: 1250, cooldown: 60.0, speed: 17, type: 'AoE',    canEvo: false, img: '' },
  { id: 'u_m02', name: 'Itachy',          rarity: 'Mythical', hp: 14200, atk: 4550,  range: 220, cost: 1300, cooldown: 60.0, speed: 19, type: 'AoE',    canEvo: false, img: '' },
  { id: 'u_m03', name: 'Enal',            rarity: 'Mythical', hp: 14600, atk: 4380,  range: 260, cost: 1280, cooldown: 60.0, speed: 21, type: 'AoE',    canEvo: false, img: '' },
  { id: 'u_m04', name: 'All Mite',        rarity: 'Mythical', hp: 21000, atk: 3900,  range: 110, cost: 1350, cooldown: 60.0, speed: 18, type: 'Tank',   canEvo: false, img: '' },
  { id: 'u_m05', name: 'Gaku SSJ2',       rarity: 'Mythical', hp: 16800, atk: 4650,  range: 245, cost: 1320, cooldown: 60.0, speed: 21, type: 'AoE',    canEvo: false, evoOnly: true, img: '' },

  // --- SECRET (120.0s) ---
  { id: 'u_s01', name: 'Birus',           rarity: 'Secret',   hp: 45000, atk: 12500, range: 280, cost: 2200, cooldown: 120.0, speed: 20, type: 'AoE',    canEvo: false, img: '' }
];

// 3. ENEMY LIST (16 Enemies)
const ENEMY_LIST = [
  { id: 'e_m1_01', name: 'Bandit',        map: 'Map 1: New Sea',      hp: 140,  atk: 18,  range: 45,  speed: 12, rewardYen: 20,  rewardExp: 15,  img: '' },
  { id: 'e_m1_02', name: 'Elite Bandit',  map: 'Map 1: New Sea',      hp: 280,  atk: 34,  range: 50,  speed: 13, rewardYen: 38,  rewardExp: 28,  img: '' },
  { id: 'e_m1_03', name: 'Marine',        map: 'Map 1: New Sea',      hp: 360,  atk: 42,  range: 65,  speed: 11, rewardYen: 50,  rewardExp: 35,  img: '' },
  { id: 'e_m1_04', name: 'Elite Marine',  map: 'Map 1: New Sea',      hp: 540,  atk: 60,  range: 75,  speed: 12, rewardYen: 75,  rewardExp: 55,  img: '' },
  { id: 'e_m1_05', name: 'Pirate',        map: 'Map 1: New Sea',      hp: 460,  atk: 55,  range: 55,  speed: 14, rewardYen: 65,  rewardExp: 48,  img: '' },
  { id: 'e_m1_06', name: 'Elite Pirate',  map: 'Map 1: New Sea',      hp: 720,  atk: 82,  range: 65,  speed: 15, rewardYen: 105, rewardExp: 78,  img: '' },
  { id: 'e_m2_01', name: 'Ninja',         map: 'Map 2: Leaf Village', hp: 820,  atk: 95,  range: 70,  speed: 16, rewardYen: 120, rewardExp: 90,  img: '' },
  { id: 'e_m2_02', name: 'Elite Ninja',   map: 'Map 2: Leaf Village', hp: 1250, atk: 135, range: 85,  speed: 18, rewardYen: 175, rewardExp: 130, img: '' },
  { id: 'e_m2_03', name: 'Strong Ninja',  map: 'Map 2: Leaf Village', hp: 1750, atk: 180, range: 75,  speed: 15, rewardYen: 230, rewardExp: 175, img: '' },
  { id: 'e_m2_04', name: 'Smoke Ninja',   map: 'Map 2: Leaf Village', hp: 1420, atk: 165, range: 120, speed: 20, rewardYen: 210, rewardExp: 160, img: '' },
  { id: 'e_m3_01', name: 'Alien',         map: 'Map 3: Earth',        hp: 2100, atk: 220, range: 95,  speed: 15, rewardYen: 280, rewardExp: 220, img: '' },
  { id: 'e_m3_02', name: 'Elite Alien',   map: 'Map 3: Earth',        hp: 3100, atk: 300, range: 115, speed: 16, rewardYen: 390, rewardExp: 310, img: '' },
  { id: 'e_m3_03', name: 'Strong Alien',  map: 'Map 3: Earth',        hp: 4400, atk: 390, range: 105, speed: 14, rewardYen: 520, rewardExp: 420, img: '' },
  { id: 'e_m3_04', name: 'Yamcha',        map: 'Map 3: Earth',        hp: 3600, atk: 340, range: 80,  speed: 20, rewardYen: 450, rewardExp: 360, img: '' },
  { id: 'e_m3_05', name: 'Blue',          map: 'Map 3: Earth',        hp: 2800, atk: 270, range: 130, speed: 17, rewardYen: 340, rewardExp: 270, img: '' },
  { id: 'e_m3_06', name: 'Yellow',        map: 'Map 3: Earth',        hp: 2950, atk: 295, range: 130, speed: 18, rewardYen: 360, rewardExp: 285, img: '' }
];

// 4. BOSS LIST (9 Bosses)
const BOSS_LIST = [
  { id: 'b_m1_01', name: 'Bandit Boss Higuma', map: 'Map 1: New Sea',      hp: 4500,  atk: 145,  range: 80,  speed: 10, isRaid: false, rewardYen: 550,  rewardExp: 420,  img: '' },
  { id: 'b_m1_02', name: 'Evida',              map: 'Map 1: New Sea',      hp: 7200,  atk: 210,  range: 95,  speed: 9,  isRaid: false, rewardYen: 820,  rewardExp: 650,  img: '' },
  { id: 'b_m1_03', name: 'Morgan',             map: 'Map 1: New Sea',      hp: 10500, atk: 285,  range: 105, speed: 10, isRaid: true,  rewardYen: 1200, rewardExp: 950,  img: '' },
  { id: 'b_m2_01', name: 'Mizuki',             map: 'Map 2: Leaf Village', hp: 16500, atk: 360,  range: 130, speed: 13, isRaid: false, rewardYen: 1650, rewardExp: 1300, img: '' },
  { id: 'b_m2_02', name: 'Zabuza Momochi',     map: 'Map 2: Leaf Village', hp: 26000, atk: 520,  range: 125, speed: 14, isRaid: true,  rewardYen: 2400, rewardExp: 1950, img: '' },
  { id: 'b_m2_03', name: 'Haku',               map: 'Map 2: Leaf Village', hp: 22000, atk: 490,  range: 175, speed: 19, isRaid: false, rewardYen: 2150, rewardExp: 1750, img: '' },
  { id: 'b_m3_01', name: 'Picollo',            map: 'Map 3: Earth',        hp: 42000, atk: 740,  range: 190, speed: 12, isRaid: false, rewardYen: 3600, rewardExp: 2900, img: '' },
  { id: 'b_m3_02', name: 'Radiz',              map: 'Map 3: Earth',        hp: 58000, atk: 920,  range: 170, speed: 16, isRaid: false, rewardYen: 4800, rewardExp: 3800, img: '' },
  { id: 'b_m3_03', name: 'Vegita',             map: 'Map 3: Earth',        hp: 85000, atk: 1280, range: 210, speed: 17, isRaid: true,  rewardYen: 7500, rewardExp: 6000, img: '' }
];

// 5. TRAIT LIST
const TRAIT_LIST = [
  { id: 't_none',      name: 'None',         tier: 'Common',   rate: 0,    hpMult: 1.0,  atkMult: 1.0,  rangeMult: 1.0,  cdMult: 1.0,  speedMult: 1.0,  expMult: 1.0,  yenMult: 1.0, maxSpawn: null, color: '#94a3b8', desc: 'No bonus effects.' },
  { id: 't_speed1',    name: 'Speed I',      tier: 'Rare',     rate: 10,   hpMult: 1.0,  atkMult: 1.0,  rangeMult: 1.0,  cdMult: 1.0,  speedMult: 1.15, expMult: 1.0,  yenMult: 1.0, maxSpawn: null, color: '#22d3ee', desc: '+15% Movement Speed' },
  { id: 't_strong1',   name: 'Strong I',     tier: 'Rare',     rate: 10,   hpMult: 1.0,  atkMult: 1.15, rangeMult: 1.0,  cdMult: 1.0,  speedMult: 1.0,  expMult: 1.0,  yenMult: 1.0, maxSpawn: null, color: '#22d3ee', desc: '+15% ATK Power' },
  { id: 't_health1',   name: 'Health I',     tier: 'Rare',     rate: 10,   hpMult: 1.15, atkMult: 1.0,  rangeMult: 1.0,  cdMult: 1.0,  speedMult: 1.0,  expMult: 1.0,  yenMult: 1.0, maxSpawn: null, color: '#22d3ee', desc: '+15% Max HP' },
  { id: 't_range1',    name: 'Range I',      tier: 'Rare',     rate: 10,   hpMult: 1.0,  atkMult: 1.0,  rangeMult: 1.15, cdMult: 1.0,  speedMult: 1.0,  expMult: 1.0,  yenMult: 1.0, maxSpawn: null, color: '#22d3ee', desc: '+15% Attack Range' },
  { id: 't_cd1',       name: 'Cooldown I',   tier: 'Rare',     rate: 10,   hpMult: 1.0,  atkMult: 1.0,  rangeMult: 1.0,  cdMult: 0.90, speedMult: 1.0,  expMult: 1.0,  yenMult: 1.0, maxSpawn: null, color: '#22d3ee', desc: '-10% Cooldown' },
  { id: 't_smart1',    name: 'Smart I',      tier: 'Rare',     rate: 10,   hpMult: 1.0,  atkMult: 1.0,  rangeMult: 1.0,  cdMult: 1.0,  speedMult: 1.0,  expMult: 0.85, yenMult: 1.0, maxSpawn: null, color: '#22d3ee', desc: '-15% Upgrade EXP Cost' },
  { id: 't_speed2',    name: 'Speed II',     tier: 'Epic',     rate: 5,    hpMult: 1.0,  atkMult: 1.0,  rangeMult: 1.0,  cdMult: 1.0,  speedMult: 1.30, expMult: 1.0,  yenMult: 1.0, maxSpawn: null, color: '#c084fc', desc: '+30% Movement Speed' },
  { id: 't_strong2',   name: 'Strong II',    tier: 'Epic',     rate: 5,    hpMult: 1.0,  atkMult: 1.30, rangeMult: 1.0,  cdMult: 1.0,  speedMult: 1.0,  expMult: 1.0,  yenMult: 1.0, maxSpawn: null, color: '#c084fc', desc: '+30% ATK Power' },
  { id: 't_health2',   name: 'Health II',    tier: 'Epic',     rate: 5,    hpMult: 1.30, atkMult: 1.0,  rangeMult: 1.0,  cdMult: 1.0,  speedMult: 1.0,  expMult: 1.0,  yenMult: 1.0, maxSpawn: null, color: '#c084fc', desc: '+30% Max HP' },
  { id: 't_range2',    name: 'Range II',     tier: 'Epic',     rate: 5,    hpMult: 1.0,  atkMult: 1.0,  rangeMult: 1.30, cdMult: 1.0,  speedMult: 1.0,  expMult: 1.0,  yenMult: 1.0, maxSpawn: null, color: '#c084fc', desc: '+30% Attack Range' },
  { id: 't_cd2',       name: 'Cooldown II',  tier: 'Epic',     rate: 5,    hpMult: 1.0,  atkMult: 1.0,  rangeMult: 1.0,  cdMult: 0.80, speedMult: 1.0,  expMult: 1.0,  yenMult: 1.0, maxSpawn: null, color: '#c084fc', desc: '-20% Cooldown' },
  { id: 't_smart2',    name: 'Smart II',     tier: 'Epic',     rate: 5,    hpMult: 1.0,  atkMult: 1.0,  rangeMult: 1.0,  cdMult: 1.0,  speedMult: 1.0,  expMult: 0.70, yenMult: 1.0, maxSpawn: null, color: '#c084fc', desc: '-30% Upgrade EXP Cost' },
  { id: 't_hunter',    name: 'Hunter',       tier: 'Legend',   rate: 1.4,  hpMult: 1.0,  atkMult: 1.15, rangeMult: 1.0,  cdMult: 1.0,  speedMult: 1.0,  expMult: 1.0,  yenMult: 1.5, maxSpawn: null, color: '#facc15', desc: 'x1.5 Yen from Enemies, +15% ATK' },
  { id: 't_speed3',    name: 'Speed III',    tier: 'Legend',   rate: 1.4,  hpMult: 1.0,  atkMult: 1.0,  rangeMult: 1.0,  cdMult: 1.0,  speedMult: 1.50, expMult: 1.0,  yenMult: 1.0, maxSpawn: null, color: '#facc15', desc: '+50% Movement Speed' },
  { id: 't_strong3',   name: 'Strong III',   tier: 'Legend',   rate: 1.4,  hpMult: 1.0,  atkMult: 1.50, rangeMult: 1.0,  cdMult: 1.0,  speedMult: 1.0,  expMult: 1.0,  yenMult: 1.0, maxSpawn: null, color: '#facc15', desc: '+50% ATK Power' },
  { id: 't_health3',   name: 'Health III',   tier: 'Legend',   rate: 1.4,  hpMult: 1.50, atkMult: 1.0,  rangeMult: 1.0,  cdMult: 1.0,  speedMult: 1.0,  expMult: 1.0,  yenMult: 1.0, maxSpawn: null, color: '#facc15', desc: '+50% Max HP' },
  { id: 't_range3',    name: 'Range III',    tier: 'Legend',   rate: 1.4,  hpMult: 1.0,  atkMult: 1.0,  rangeMult: 1.45, cdMult: 1.0,  speedMult: 1.0,  expMult: 1.0,  yenMult: 1.0, maxSpawn: null, color: '#facc15', desc: '+45% Attack Range' },
  { id: 't_cd3',       name: 'Cooldown III', tier: 'Legend',   rate: 1.4,  hpMult: 1.0,  atkMult: 1.0,  rangeMult: 1.0,  cdMult: 0.70, speedMult: 1.0,  expMult: 1.0,  yenMult: 1.0, maxSpawn: null, color: '#facc15', desc: '-30% Cooldown' },
  { id: 't_smart3',    name: 'Smart III',    tier: 'Legend',   rate: 1.4,  hpMult: 1.0,  atkMult: 1.0,  rangeMult: 1.0,  cdMult: 1.0,  speedMult: 1.0,  expMult: 0.50, yenMult: 1.0, maxSpawn: null, color: '#facc15', desc: '-50% Upgrade EXP Cost' },
  { id: 't_prodigy',   name: 'Prodigy',      tier: 'Mythical', rate: 0.45, hpMult: 1.45, atkMult: 1.60, rangeMult: 1.25, cdMult: 0.85, speedMult: 1.25, expMult: 0.70, yenMult: 1.2, maxSpawn: null, color: '#fb923c', desc: '+60% ATK, +45% HP, +25% Range & Speed, -15% CD' },
  { id: 't_solar',     name: 'Solar',        tier: 'Mythical', rate: 0.35, hpMult: 1.50, atkMult: 1.85, rangeMult: 1.30, cdMult: 0.80, speedMult: 1.30, expMult: 1.0,  yenMult: 1.3, maxSpawn: null, color: '#f97316', desc: '+85% ATK, +50% HP, +30% Range & Speed, -20% CD' },
  { id: 't_lunar',     name: 'Lunar',        tier: 'Mythical', rate: 0.35, hpMult: 1.75, atkMult: 1.65, rangeMult: 1.45, cdMult: 0.72, speedMult: 1.25, expMult: 1.0,  yenMult: 1.3, maxSpawn: null, color: '#818cf8', desc: '+75% HP, +65% ATK, +45% Range, -28% CD' },
  { id: 't_monarch',   name: 'Monarch',      tier: 'Secret',   rate: 0.15, hpMult: 2.50, atkMult: 3.00, rangeMult: 1.40, cdMult: 0.75, speedMult: 1.35, expMult: 1.0,  yenMult: 2.0, maxSpawn: 1,    color: '#ef4444', desc: '+200% ATK, +150% HP, +40% Range, -25% CD (Max 1 Spawn)' }
];

// 6. PLAYER STATE
const PlayerState = {
  yen: 1000000,
  exp: 1000000,
  tokens: 0,
  traitRerolls: 100,
  statRerolls: 100,
  energy: 50,
  maxEnergy: 50,
  lastEnergyTs: Date.now(),
  maxTeamSlots: 5,
  skippedTraits: [],
  skippedStatRanks: [],

  machineUpgrades: {
    baseHp: 1,
    wallet: 1,
    energy: 1
  },

  inventory: [
    { uid: 'inv_1', unitId: 'u_s01', level: 1, plusLv: 0, traitId: 't_none', isEvo: false, statRanks: { hp: 'A', atk: 'S', range: 'B' } },
    { uid: 'inv_2', unitId: 'u_m02', level: 1, plusLv: 0, traitId: 't_none', isEvo: false, statRanks: { hp: 'B', atk: 'A', range: 'C' } },
    { uid: 'inv_3', unitId: 'u_l05', level: 1, plusLv: 0, traitId: 't_none', isEvo: false, statRanks: { hp: 'C', atk: 'B', range: 'C' } },
    { uid: 'inv_4', unitId: 'u_e03', level: 1, plusLv: 0, traitId: 't_none', isEvo: false, statRanks: { hp: 'C', atk: 'C', range: 'B' } },
    { uid: 'inv_5', unitId: 'u_r02', level: 1, plusLv: 0, traitId: 't_none', isEvo: false, statRanks: { hp: 'C', atk: 'C', range: 'C' } },
    { uid: 'inv_6', unitId: 'u_c04', level: 10, plusLv: 5, traitId: 't_strong1', isEvo: false, statRanks: { hp: 'A', atk: 'S', range: 'B' } }
  ],

  deck: ['inv_1', 'inv_2', 'inv_3', 'inv_4', 'inv_5'],

  pity: {
    legend: 0,
    mythic: 0,
    secret: 0
  },

  storyProgress: {
    clearedStages: [],
    medals: {}, // { 'm1_1': 1 (Bronze) | 2 (Silver) | 3 (Gold) }
    fullGoldMaps: [] // Map IDs that granted permanent +50 Max Energy
  },

  unlockedBases: ['free_base'],
  equippedBase: 'free_base',

  relics: {}, // Discovery & count map { rel_m1: qty, ... }
  relicInventory: [], // Owned Relic instances: [{ ruid, relicId, rarity, equippedUnitUid }]
  equippedRelic: null,
  legendPity: { m1: 0, m2: 0, m3: 0 },

  evoItems: {
    evo_gaku_ssj2: 2
  },

  stars: {
    star_green: 20,
    star_blue: 20,
    star_red: 20,
    star_purple: 20,
    star_gold: 20,
    star_rainbow: 20
  },

  challengeProgress: {
    c30m: -1,
    c24h: -1,
    c7d: -1
  },

  battleSettings: {
    speed2x: false,
    richCat: false,
    locked: false
  },

  indexData: {
    discoveredEnemies: [],
    discoveredBosses: [],
    claimedRewards: []
  }
};

// 7. DATA HELPER
const DataHelper = {
  getRarity: (rarity) => RARITY_CONFIG[rarity] || RARITY_CONFIG.Common,
  getUnit:   (id) => UNIT_LIST.find(u => u.id === id),
  getEnemy:  (id) => ENEMY_LIST.find(e => e.id === id),
  getBoss:   (id) => BOSS_LIST.find(b => b.id === id),
  getTrait:  (id) => TRAIT_LIST.find(t => t.id === id) || TRAIT_LIST[0],
  getRelic:  (id) => RELIC_LIST.find(r => r.id === id) || null,
  getBase:   (id) => BASE_LIST.find(b => b.id === id) || null,
  getStatRank: (rankCode) => STAT_RANK_LIST.find(s => s.rank === rankCode) || STAT_RANK_LIST[1],

  rollRelicRarity() {
    const total = RELIC_RARITY_TABLE.reduce((sum, entry) => sum + entry.rate, 0);
    let r = Math.random() * total;
    for (const entry of RELIC_RARITY_TABLE) {
      r -= entry.rate;
      if (r <= 0) return entry.rarity;
    }
    return 'Common';
  },

  getRelicRarityMult(rarity) {
    const entry = RELIC_RARITY_TABLE.find(e => e.rarity === rarity);
    return entry ? entry.mult : 1.0;
  },

  getRelicStats(relicId, rarity = 'Common') {
    const base = this.getRelic(relicId);
    if (!base) return { hpPct: 0, atkPct: 0, cdPct: 0, hpMult: 1, atkMult: 1, cdMult: 1 };
    const mult = this.getRelicRarityMult(rarity);
    const hpPct = Math.round((base.baseHpPct || 0) * mult);
    const atkPct = Math.round((base.baseAtkPct || 0) * mult);
    const cdPct = Math.min(45, Math.round((base.baseCdPct || 0) * mult));
    return {
      hpPct,
      atkPct,
      cdPct,
      hpMult: 1 + hpPct / 100,
      atkMult: 1 + atkPct / 100,
      cdMult: Math.max(0.55, 1 - cdPct / 100)
    };
  },

  addRelicToInventory(relicId, rarity = null) {
    if (!PlayerState.relicInventory) PlayerState.relicInventory = [];
    if (!PlayerState.relics) PlayerState.relics = {};
    const finalRarity = rarity || this.rollRelicRarity();
    const entry = {
      ruid: `rel_${Date.now()}_${Math.floor(Math.random() * 100000)}`,
      relicId,
      rarity: finalRarity,
      equippedUnitUid: null
    };
    PlayerState.relicInventory.push(entry);
    PlayerState.relics[relicId] = (PlayerState.relics[relicId] || 0) + 1;
    return entry;
  },

  getUnitEquippedRelic(unitUid) {
    if (!unitUid || !Array.isArray(PlayerState.relicInventory)) return null;
    return PlayerState.relicInventory.find(r => r.equippedUnitUid === unitUid) || null;
  },

  getEquippedRelicObj() {
    if (!PlayerState.equippedRelic) return null;
    if (!PlayerState.relics || (PlayerState.relics[PlayerState.equippedRelic] || 0) <= 0) return null;
    return this.getRelic(PlayerState.equippedRelic);
  },

  getMachineBonuses() {
    const m = PlayerState.machineUpgrades || { baseHp: 1, wallet: 1, energy: 1 };
    const hpExtra = Math.max(0, (m.baseHp || 1) - 1);
    const walletExtra = Math.max(0, (m.wallet || 1) - 1);
    const energyExtra = Math.max(0, (m.energy || 1) - 1);
    return {
      baseHpBonus: hpExtra * 500,
      walletIncomeMult: 1 + walletExtra * 0.08,
      walletCapBonus: walletExtra * 150,
      walletCostMult: Math.max(0.5, 1 - walletExtra * 0.02),
      maxEnergyBonus: energyExtra * 5
    };
  },

  ensureUnitStatRanks(invItem) {
    if (!invItem) return { hp: 'C', atk: 'C', range: 'C' };
    if (!invItem.statRanks) {
      invItem.statRanks = { hp: 'C', atk: 'C', range: 'C' };
    }
    return invItem.statRanks;
  },

  rollRandomStatRank() {
    const total = STAT_RANK_LIST.reduce((sum, s) => sum + s.rate, 0);
    let r = Math.random() * total;
    for (const s of STAT_RANK_LIST) {
      r -= s.rate;
      if (r <= 0) return s;
    }
    return STAT_RANK_LIST[1];
  },

  // Upgrades a stat rank by +1 tier (e.g. D -> C, A+ -> S, S -> SS, Z+ stays Z+)
  upgradeStatRank(rankCode) {
    const idx = STAT_RANK_LIST.findIndex(s => s.rank === rankCode);
    if (idx === -1) return STAT_RANK_LIST[2].rank; // default B if unknown
    const nextIdx = Math.min(STAT_RANK_LIST.length - 1, idx + 1);
    return STAT_RANK_LIST[nextIdx].rank;
  },

  formatLevel(invItem) {
    const plus = invItem.plusLv || 0;
    return plus > 0 ? `Lv.${invItem.level} +${plus}` : `Lv.${invItem.level}`;
  },

  syncEnergy() {
    const bonus = this.getMachineBonuses();
    const goldMaps = (PlayerState.storyProgress && Array.isArray(PlayerState.storyProgress.fullGoldMaps))
      ? PlayerState.storyProgress.fullGoldMaps.length
      : 0;
    PlayerState.maxEnergy = 50 + bonus.maxEnergyBonus + goldMaps * 50;
    const now = Date.now();
    const intervalMs = 60000;
    if (PlayerState.energy >= PlayerState.maxEnergy) {
      PlayerState.lastEnergyTs = now;
      return 60;
    }
    const elapsed = now - PlayerState.lastEnergyTs;
    const gained = Math.floor(elapsed / intervalMs);
    if (gained > 0) {
      PlayerState.energy = Math.min(PlayerState.maxEnergy, PlayerState.energy + gained);
      PlayerState.lastEnergyTs += gained * intervalMs;
      if (PlayerState.energy >= PlayerState.maxEnergy) {
        PlayerState.lastEnergyTs = now;
      }
    }
    const remainMs = intervalMs - (now - PlayerState.lastEnergyTs);
    return Math.max(1, Math.ceil(remainMs / 1000));
  },

  getUnitStats(invItem) {
    const base = this.getUnit(invItem.unitId);
    const trait = this.getTrait(invItem.traitId);
    const ranks = this.ensureUnitStatRanks(invItem);
    const hpRank = this.getStatRank(ranks.hp);
    const atkRank = this.getStatRank(ranks.atk);
    const rangeRank = this.getStatRank(ranks.range);

    const lvMult = 1 + (invItem.level - 1) * 0.14;
    const plusLv = invItem.plusLv || 0;
    const plusAtkBonusPct = plusLv * 10;
    const plusAtkMult = 1 + plusLv * 0.10;
    const evoMult = invItem.isEvo ? 1.35 : 1.0;

    // Apply Relic equipped specifically on this Unit (scaled by Relic Rarity)
    const equippedRelicInst = this.getUnitEquippedRelic(invItem.uid);
    const relicStats = equippedRelicInst
      ? this.getRelicStats(equippedRelicInst.relicId, equippedRelicInst.rarity)
      : { hpMult: 1, atkMult: 1, cdMult: 1 };

    const hp = Math.round(base.hp * lvMult * evoMult * (trait.hpMult || 1) * hpRank.mult * relicStats.hpMult);
    const atk = Math.round(base.atk * lvMult * plusAtkMult * evoMult * (trait.atkMult || 1) * atkRank.mult * relicStats.atkMult);
    const range = Math.round(base.range * (trait.rangeMult || 1) * rangeRank.mult);
    const speed = Math.round(base.speed * (trait.speedMult || 1));
    const cooldown = Math.max(0.8, Number((base.cooldown * (trait.cdMult || 1) * relicStats.cdMult).toFixed(1)));
    const expToNext = Math.round((100 + invItem.level * 120) * (this.getRarity(base.rarity).order) * (trait.expMult || 1));

    return {
      hp,
      atk,
      range,
      cost: base.cost,
      cooldown,
      speed,
      type: base.type,
      expToNext,
      plusAtkBonusPct,
      statRanks: ranks,
      statRankObjs: { hp: hpRank, atk: atkRank, range: rangeRank }
    };
  }
};

// 8. ZERO-FLASH AUTO PNG / 3x3 SPRITE SHEET LOADER
const AvatarHelper = {
  sheetStatusCache: {},
  resolvedSrcCache: {},
  known3x3Ids: new Set(['u_s01', 'u_m01', 'u_m02', 'u_m03', 'u_m04', 'u_l01']),

  getAssetPath(entity, category) {
    if (entity.img) return entity.img;
    const folder = category === 'boss' ? 'bosses' : category === 'enemy' ? 'enemies' : 'units';
    return `assets/${folder}/${entity.id}.png`;
  },

  isSheet3x3(imgEl, entityId) {
    if (entityId && this.known3x3Ids.has(entityId)) {
      this.sheetStatusCache[entityId] = true;
      return true;
    }
    if (entityId && this.sheetStatusCache[entityId] !== undefined) {
      return this.sheetStatusCache[entityId];
    }
    if (!imgEl || !imgEl.naturalWidth || !imgEl.naturalHeight) return false;
    const src = (imgEl.currentSrc || imgEl.src || '').toLowerCase();
    if (src.startsWith('data:image/svg')) return false;
    const inSheets = src.includes('/sheets/') || src.includes('assets/sheets/');
    const aspect = imgEl.naturalWidth / imgEl.naturalHeight;
    const bigGrid = (imgEl.naturalWidth > 280 || imgEl.naturalHeight > 280) && aspect >= 0.6 && aspect <= 1.65;
    const result = inSheets || bigGrid;
    if (entityId) this.sheetStatusCache[entityId] = result;
    return result;
  },

  handleImgLoad(imgEl, entityId) {
    if (!imgEl) return;
    if (entityId) {
      this.resolvedSrcCache[entityId] = imgEl.currentSrc || imgEl.src;
    }
    const is3x3 = this.isSheet3x3(imgEl, entityId);
    if (is3x3) {
      imgEl.classList.remove('w-full', 'h-full', 'object-contain', 'cat-animated');
      imgEl.classList.add('sprite-3x3-img-idle');
    } else {
      imgEl.classList.remove('sprite-3x3-img-idle');
      imgEl.classList.add('w-full', 'h-full', 'object-contain', 'cat-animated');
    }
    imgEl.style.visibility = 'visible';
  },

  handleImgError(imgEl, entityId, category) {
    if (!imgEl) return;
    const step = imgEl.dataset.step || 'sheet';
    const entity = category === 'boss'
      ? DataHelper.getBoss(entityId)
      : category === 'enemy'
        ? DataHelper.getEnemy(entityId)
        : DataHelper.getUnit(entityId);

    if (step === 'sheet') {
      imgEl.dataset.step = 'asset';
      imgEl.src = entity ? this.getAssetPath(entity, category) : '';
      return;
    }

    imgEl.onerror = null;
    if (entityId) this.sheetStatusCache[entityId] = false;
    imgEl.classList.remove('sprite-3x3-img-idle');
    imgEl.classList.add('w-full', 'h-full', 'object-contain', 'cat-animated');
    imgEl.src = this.buildSVG(entity || { id: entityId, name: 'Cat', rarity: 'Common' }, category);
    imgEl.style.visibility = 'visible';
  },

  getTraitCosmeticClass(traitId) {
    if (traitId === 't_prodigy') return 'trait-cosmetic-prodigy';
    if (traitId === 't_solar')   return 'trait-cosmetic-solar';
    if (traitId === 't_lunar')   return 'trait-cosmetic-lunar';
    if (traitId === 't_monarch') return 'trait-cosmetic-monarch';
    return '';
  },

  SPECIAL_TRAIT_IDS: ['t_monarch', 't_lunar', 't_solar', 't_prodigy'],

  hasTraitIcon(traitId) {
    return this.SPECIAL_TRAIT_IDS.includes(traitId);
  },

  getTraitIconPath(traitId) {
    return `assets/traits/${traitId}.png`;
  },

  buildTraitIconSVG(traitId) {
    let body = '';
    if (traitId === 't_monarch') {
      body = `
        <path d="M18 76 L14 38 L36 52 L60 22 L84 52 L106 38 L102 76 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="4" stroke-linejoin="round"/>
        <rect x="20" y="76" width="80" height="16" rx="5" fill="#b91c1c" stroke="#7f1d1d" stroke-width="4"/>
        <circle cx="60" cy="18" r="7" fill="#ef4444" stroke="#fecaca" stroke-width="2.5"/>
        <polygon points="60,52 68,62 60,72 52,62" fill="#fca5a5"/>
      `;
    } else if (traitId === 't_lunar') {
      body = `
        <defs>
          <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#38bdf8"/>
            <stop offset="50%" stop-color="#c084fc"/>
            <stop offset="100%" stop-color="#fde047"/>
          </linearGradient>
        </defs>
        <path d="M76 16 A44 44 0 1 0 98 86 A34 34 0 1 1 76 16 Z" fill="url(#lg)" stroke="#4c1d95" stroke-width="3.5" stroke-linejoin="round"/>
      `;
    } else if (traitId === 't_solar') {
      body = `
        <defs>
          <radialGradient id="sg" cx="40%" cy="40%" r="65%">
            <stop offset="0%" stop-color="#fef08a"/>
            <stop offset="55%" stop-color="#f97316"/>
            <stop offset="100%" stop-color="#a855f7"/>
          </radialGradient>
        </defs>
        <polygon points="60,6 70,30 96,18 86,44 114,54 88,68 102,94 74,84 60,114 46,84 18,94 32,68 6,54 34,44 24,18 50,30" fill="#fb923c" stroke="#9a3412" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="60" cy="60" r="28" fill="url(#sg)" stroke="#fff7ed" stroke-width="3"/>
      `;
    } else {
      body = `
        <defs>
          <linearGradient id="pg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#e879f9"/>
            <stop offset="50%" stop-color="#38bdf8"/>
            <stop offset="100%" stop-color="#facc15"/>
          </linearGradient>
        </defs>
        <polygon points="60,24 108,48 60,72 12,48" fill="url(#pg)" stroke="#312e81" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M32 58 V82 Q60 96 88 82 V58" fill="#7c3aed" stroke="#312e81" stroke-width="3.5"/>
        <path d="M96 54 V88" stroke="#facc15" stroke-width="4" stroke-linecap="round"/>
        <circle cx="96" cy="92" r="6" fill="#38bdf8"/>
      `;
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">${body}</svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  },

  renderTraitIcon(traitId, sizeClass = 'w-6 h-6', extraClass = '') {
    if (!this.hasTraitIcon(traitId)) return '';
    const src = this.getTraitIconPath(traitId);
    const fallback = this.buildTraitIconSVG(traitId);
    return `<img src="${src}" onerror="this.onerror=null;this.src='${fallback}'" class="object-contain inline-block shrink-0 ${sizeClass} ${extraClass}" alt="${traitId}" />`;
  },

  handleCurrencyImgError(imgEl, key) {
    if (!imgEl) return;
    const exts = ['png', 'webp', 'jpg', 'jpeg'];
    const idx = parseInt(imgEl.dataset.extIdx || '0', 10) + 1;
    if (idx < exts.length) {
      imgEl.dataset.extIdx = String(idx);
      imgEl.src = `assets/currencies/${key}.${exts[idx]}`;
    } else {
      imgEl.onerror = null;
      imgEl.style.display = 'none';
      if (imgEl.nextElementSibling) {
        imgEl.nextElementSibling.style.display = 'inline-flex';
      }
    }
  },

  renderCurrencyIcon(key, sizeClass = 'w-5 h-5', fallbackHtml = '') {
    return `<span class="inline-flex items-center justify-center shrink-0 ${sizeClass}"><img src="assets/currencies/${key}.png" data-ext-idx="0" onerror="AvatarHelper.handleCurrencyImgError(this, '${key}')" class="w-full h-full object-contain" alt="${key}" /><span style="display:none" class="w-full h-full items-center justify-center">${fallbackHtml}</span></span>`;
  },

  handleRelicImgError(imgEl, relicId) {
    if (!imgEl) return;
    const exts = ['png', 'webp', 'jpg', 'jpeg'];
    const idx = parseInt(imgEl.dataset.extIdx || '0', 10) + 1;
    if (idx < exts.length) {
      imgEl.dataset.extIdx = String(idx);
      imgEl.src = `assets/relics/${relicId}.${exts[idx]}`;
    } else {
      imgEl.onerror = null;
      imgEl.style.display = 'none';
      if (imgEl.nextElementSibling) {
        imgEl.nextElementSibling.style.display = 'inline-flex';
      }
    }
  },

  renderRelicIcon(relic, sizeClass = 'w-14 h-14') {
    if (!relic) return '';
    return `<span class="inline-flex items-center justify-center shrink-0 ${sizeClass}"><img src="assets/relics/${relic.id}.png" data-ext-idx="0" onerror="AvatarHelper.handleRelicImgError(this, '${relic.id}')" class="w-full h-full object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.55)]" alt="${relic.name}" /><span style="display:none" class="w-full h-full items-center justify-center text-3xl">${relic.icon || '🏺'}</span></span>`;
  },

  handleEvoImgError(imgEl, itemId) {
    if (!imgEl) return;
    const exts = ['png', 'webp', 'jpg', 'jpeg'];
    const idx = parseInt(imgEl.dataset.extIdx || '0', 10) + 1;
    if (idx < exts.length) {
      imgEl.dataset.extIdx = String(idx);
      imgEl.src = `assets/evo/${itemId}.${exts[idx]}`;
    } else {
      imgEl.onerror = null;
      imgEl.style.display = 'none';
      if (imgEl.nextElementSibling) {
        imgEl.nextElementSibling.style.display = 'inline-flex';
      }
    }
  },

  renderEvoItemIcon(item, sizeClass = 'w-12 h-12', fallbackTextClass = 'text-2xl') {
    if (!item) return '';
    return `<span class="inline-flex items-center justify-center shrink-0 ${sizeClass}"><img src="assets/evo/${item.id}.png" data-ext-idx="0" onerror="AvatarHelper.handleEvoImgError(this, '${item.id}')" class="w-full h-full object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.55)]" alt="${item.name}" /><span style="display:none" class="w-full h-full items-center justify-center ${fallbackTextClass}">${item.icon || '💎'}</span></span>`;
  },

  buildSVG(entity, category) {
    const color = category === 'boss'
      ? '#ef4444'
      : category === 'enemy'
        ? '#f97316'
        : DataHelper.getRarity(entity.rarity).color;
    const initial = (entity.name || '?').slice(0, 2).toUpperCase();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect width="120" height="120" rx="22" fill="#0f172a"/>
      <polygon points="32,48 26,18 52,36" fill="${color}"/>
      <polygon points="88,48 94,18 68,36" fill="${color}"/>
      <circle cx="60" cy="64" r="34" fill="#1e293b" stroke="${color}" stroke-width="4"/>
      <text x="60" y="72" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="24" fill="#ffffff">${initial}</text>
    </svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  },

  renderImg(entity, category = 'unit', sizeClass = 'w-16 h-16', traitId = 't_none') {
    if (!entity) return '';
    const cosmetic = this.getTraitCosmeticClass(traitId);
    const cachedSrc = this.resolvedSrcCache[entity.id];
    const cachedIs3x3 = this.sheetStatusCache[entity.id];

    const src = cachedSrc || `assets/sheets/${entity.id}.png`;
    const step = cachedSrc ? 'done' : 'sheet';
    const imgClass = cachedIs3x3 === true
      ? 'sprite-3x3-img-idle'
      : 'w-full h-full object-contain cat-animated';
    const visStyle = cachedIs3x3 !== undefined ? 'visibility:visible;' : 'visibility:hidden;';

    return `
      <div class="relative overflow-hidden inline-flex items-center justify-center ${sizeClass} ${cosmetic}">
        <img src="${src}"
             data-step="${step}"
             style="${visStyle}"
             class="${imgClass}"
             onload="AvatarHelper.handleImgLoad(this, '${entity.id}')"
             onerror="AvatarHelper.handleImgError(this, '${entity.id}', '${category}')"
             alt="${entity.name}" />
      </div>
    `;
  }
};