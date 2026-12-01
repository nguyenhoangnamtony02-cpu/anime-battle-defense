/* File: data.js
   Complete Database + Zero-Flash Auto PNG / 3x3 / 6x3 Sheet Asset Loader
   Includes Unit Stat Ranks (D -> Z+), Stats Rerolls, Machine Upgrades, Limit Break, Battle Pass Exclusives, Unit Skins & Boosters. */

// 1. RARITY CONFIGURATION
const RARITY_CONFIG = {
  Common:   { order: 1, color: '#cbd5e1', border: '#64748b', bg: 'rgba(100, 116, 139, 0.22)' },
  Rare:     { order: 2, color: '#22d3ee', border: '#06b6d4', bg: 'rgba(6, 182, 212, 0.20)' },
  Epic:     { order: 3, color: '#e879f9', border: '#d946ef', bg: 'rgba(217, 70, 239, 0.20)' },
  Legend:   { order: 4, color: '#facc15', border: '#eab308', bg: 'rgba(234, 179, 8, 0.20)' },
  Mythical: { order: 5, color: '#fb923c', border: '#f97316', bg: 'rgba(249, 115, 22, 0.22)' },
  Secret:   { order: 6, color: '#f87171', border: '#ef4444', bg: 'rgba(239, 68, 68, 0.24)' },
  Exclusive:{ order: 6.5, color: '#f472b6', border: '#ec4899', bg: 'rgba(236, 72, 153, 0.26)' },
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
  Exclusive: 1000,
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

// 1A-2. RELIC RARITY ROLL TABLE & RELIC LIST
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

// 1A-3. BASE SKIN LIST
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

// 1A-4. UNIT SKIN CATALOG (Cosmetic Skins applied across Lobby, Inventory & Live Battle)
const UNIT_SKIN_LIST = [
  {
    id: 'skin_bp_s1_25',
    unitId: 'u_r06',
    name: 'Reindeer Megomi',
    subtitle: 'Winter Reindeer Costume • Megomi',
    rarity: 'Exclusive',
    icon: '🦌',
    source: 'Battle Pass S1 • VIP Tier Lv.25',
    img: 'assets/skins/skin_bp_s1_25.png',
    desc: 'Festive Reindeer winter outfit for Megomi. Replaces Megomi sprite across Lobby, Inventory & Battle!'
  },
  {
    id: 'skin_bp_s1_50',
    unitId: 'u_m04',
    name: 'Santa Mite',
    subtitle: 'Heroic Santa Claus Costume • All Mite',
    rarity: 'Exclusive',
    icon: '🎅',
    source: 'Battle Pass S1 • VIP Tier Lv.50',
    img: 'assets/skins/skin_bp_s1_50.png',
    desc: 'Heroic Santa Claus holiday costume for All Mite. Replaces All Mite sprite across Lobby, Inventory & Battle!'
  }
];

// 1B. STAT RANK CONFIGURATION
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

// 1C. LIMIT BREAK STAR CONFIGURATION (Exclusive to Challenge Mode Limit Tokens)
const LIMIT_BREAK_CONFIG = [
  { star: 1, cost: 1,  hpMult: 1.10, atkMult: 1.10, rangeMult: 1.00, cdMult: 1.00, label: '+10% HP & ATK' },
  { star: 2, cost: 5,  hpMult: 1.22, atkMult: 1.22, rangeMult: 1.05, cdMult: 1.00, label: '+22% HP & ATK • +5% Range' },
  { star: 3, cost: 10, hpMult: 1.36, atkMult: 1.36, rangeMult: 1.10, cdMult: 0.95, label: '+36% HP & ATK • +10% Range • -5% CD' },
  { star: 4, cost: 15, hpMult: 1.52, atkMult: 1.52, rangeMult: 1.15, cdMult: 0.90, label: '+52% HP & ATK • +15% Range • -10% CD' },
  { star: 5, cost: 20, hpMult: 1.75, atkMult: 1.75, rangeMult: 1.20, cdMult: 0.85, label: '+75% HP & ATK • +20% Range • -15% CD' }
];

// 2. UNIT LIST (49 Units including Battle Pass Exclusives u_bp01 & u_bp02)
const UNIT_LIST = [
  // --- COMMON ---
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

  // --- RARE ---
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

  // --- EPIC ---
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

  // --- LEGEND ---
  { id: 'u_l01', name: 'Rok Lee',         rarity: 'Legend',   hp: 5200,  atk: 1350,  range: 70,  cost: 720,  cooldown: 16.5, speed: 24, type: 'Single', canEvo: false, img: '' },
  { id: 'u_l02', name: 'Deo',             rarity: 'Legend',   hp: 5800,  atk: 1520,  range: 120, cost: 800,  cooldown: 19.0, speed: 16, type: 'AoE',    canEvo: false, img: '' },
  { id: 'u_l03', name: 'Crokodile',       rarity: 'Legend',   hp: 5500,  atk: 1420,  range: 190, cost: 760,  cooldown: 18.0, speed: 13, type: 'AoE',    canEvo: false, img: '' },
  { id: 'u_l04', name: 'Shoto Todoroky',  rarity: 'Legend',   hp: 5350,  atk: 1460,  range: 200, cost: 780,  cooldown: 17.5, speed: 15, type: 'AoE',    canEvo: false, img: '' },
  { id: 'u_l05', name: 'Lavi',            rarity: 'Legend',   hp: 4950,  atk: 1640,  range: 95,  cost: 750,  cooldown: 16.0, speed: 26, type: 'AoE',    canEvo: false, img: '' },
  { id: 'u_l06', name: 'Tomioko',         rarity: 'Legend',   hp: 6200,  atk: 1440,  range: 110, cost: 790,  cooldown: 17.0, speed: 17, type: 'Tank',   canEvo: false, img: '' },

  // --- MYTHICAL ---
  { id: 'u_m01', name: 'Friezo',          rarity: 'Mythical', hp: 15500, atk: 4100,  range: 240, cost: 1250, cooldown: 60.0, speed: 17, type: 'AoE',    canEvo: false, img: '' },
  { id: 'u_m02', name: 'Itachy',          rarity: 'Mythical', hp: 14200, atk: 4550,  range: 220, cost: 1300, cooldown: 60.0, speed: 19, type: 'AoE',    canEvo: false, img: '' },
  { id: 'u_m03', name: 'Enal',            rarity: 'Mythical', hp: 14600, atk: 4380,  range: 260, cost: 1280, cooldown: 60.0, speed: 21, type: 'AoE',    canEvo: true,  evoTargetId: 'u_s02', img: '' },
  { id: 'u_m04', name: 'All Mite',        rarity: 'Mythical', hp: 21000, atk: 3900,  range: 110, cost: 1350, cooldown: 60.0, speed: 18, type: 'Tank',   canEvo: false, img: '' },
  { id: 'u_m05', name: 'Gaku SSJ2',       rarity: 'Mythical', hp: 16800, atk: 4650,  range: 245, cost: 1320, cooldown: 60.0, speed: 21, type: 'AoE',    canEvo: false, evoOnly: true, img: '' },

  // --- SECRET ---
  { id: 'u_s01',  name: 'Birus',            rarity: 'Secret', hp: 45000, atk: 12500, range: 280, cost: 2200, cooldown: 120.0, speed: 20, type: 'AoE',    canEvo: false, img: '' },
  { id: 'u_s02',  name: 'Enal Thunder God', rarity: 'Secret', hp: 42000, atk: 13400, range: 300, cost: 2150, cooldown: 120.0, speed: 23, type: 'AoE',    canEvo: false, evoOnly: true, img: '' },

  // --- EXCLUSIVE (BATTLE PASS) ---
  {
    id: 'u_bp01',
    name: 'Black Stickman',
    rarity: 'Exclusive',
    hp: 1500,
    atk: 450,
    range: 38,
    cost: 550,
    cooldown: 14.0,
    speed: 26,
    type: 'Single',
    canEvo: false,
    bpExclusive: true,
    copyRatio: 0.5,
    customAtkInterval: 0.22,
    customAtkDuration: 0.22,
    passiveDesc: 'Always copies 50% HP & ATK of the strongest unit in your Equipped Team. Fast short-range striker.',
    img: ''
  },
  {
    id: 'u_bp02',
    name: 'Red Stickman',
    rarity: 'Exclusive',
    hp: 3000,
    atk: 900,
    range: 32,
    cost: 750,
    cooldown: 16.0,
    speed: 30,
    type: 'Single',
    canEvo: false,
    bpExclusive: true,
    copyRatio: 1.0,
    customAtkInterval: 0.08,
    customAtkDuration: 0.14,
    passiveDesc: 'Always copies 100% HP & ATK of the strongest unit in your Equipped Team! Ultra-fast flurry at point-blank range.',
    img: ''
  }
];

// 3. ENEMY LIST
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
  { id: 'e_m3_04', name: 'Yamcho',        map: 'Map 3: Earth',        hp: 3600, atk: 340, range: 80,  speed: 20, rewardYen: 450, rewardExp: 360, img: '' },
  { id: 'e_m3_05', name: 'Blue',          map: 'Map 3: Earth',        hp: 2800, atk: 270, range: 130, speed: 17, rewardYen: 340, rewardExp: 270, img: '' },
  { id: 'e_m3_06', name: 'Yellow',        map: 'Map 3: Earth',        hp: 2950, atk: 295, range: 130, speed: 18, rewardYen: 360, rewardExp: 285, img: '' }
];

// 4. BOSS LIST (Copyright-safe parody names)
const BOSS_LIST = [
  { id: 'b_m1_01', name: 'Bandit Boss Higoma', map: 'Map 1: New Sea',      hp: 4500,  atk: 145,  range: 80,  speed: 10, isRaid: false, rewardYen: 550,  rewardExp: 420,  img: '' },
  { id: 'b_m1_02', name: 'Evida',              map: 'Map 1: New Sea',      hp: 7200,  atk: 210,  range: 95,  speed: 9,  isRaid: false, rewardYen: 820,  rewardExp: 650,  img: '' },
  { id: 'b_m1_03', name: 'Morgon',             map: 'Map 1: New Sea',      hp: 10500, atk: 285,  range: 105, speed: 10, isRaid: true,  rewardYen: 1200, rewardExp: 950,  img: '' },
  { id: 'b_m2_01', name: 'Mizoki',             map: 'Map 2: Leaf Village', hp: 16500, atk: 360,  range: 130, speed: 13, isRaid: false, rewardYen: 1650, rewardExp: 1300, img: '' },
  { id: 'b_m2_02', name: 'Zabuzo Momochy',     map: 'Map 2: Leaf Village', hp: 26000, atk: 520,  range: 125, speed: 14, isRaid: true,  rewardYen: 2400, rewardExp: 1950, img: '' },
  { id: 'b_m2_03', name: 'Hako',               map: 'Map 2: Leaf Village', hp: 22000, atk: 490,  range: 175, speed: 19, isRaid: false, rewardYen: 2150, rewardExp: 1750, img: '' },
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
  { id: 't_speed3',    name: 'Speed III',    tier: 'Legend',   rate: 2.0,  hpMult: 1.0,  atkMult: 1.0,  rangeMult: 1.0,  cdMult: 1.0,  speedMult: 1.50, expMult: 1.0,  yenMult: 1.0, maxSpawn: null, color: '#facc15', desc: '+50% Movement Speed' },
  { id: 't_strong3',   name: 'Strong III',   tier: 'Legend',   rate: 2.0,  hpMult: 1.0,  atkMult: 1.50, rangeMult: 1.0,  cdMult: 1.0,  speedMult: 1.0,  expMult: 1.0,  yenMult: 1.0, maxSpawn: null, color: '#facc15', desc: '+50% ATK Power' },
  { id: 't_health3',   name: 'Health III',   tier: 'Legend',   rate: 2.0,  hpMult: 1.50, atkMult: 1.0,  rangeMult: 1.0,  cdMult: 1.0,  speedMult: 1.0,  expMult: 1.0,  yenMult: 1.0, maxSpawn: null, color: '#facc15', desc: '+50% Max HP' },
  { id: 't_range3',    name: 'Range III',    tier: 'Legend',   rate: 1.5,  hpMult: 1.0,  atkMult: 1.0,  rangeMult: 1.50, cdMult: 1.0,  speedMult: 1.0,  expMult: 1.0,  yenMult: 1.0, maxSpawn: null, color: '#facc15', desc: '+50% Attack Range' },
  { id: 't_cd3',       name: 'Cooldown III', tier: 'Legend',   rate: 1.0,  hpMult: 1.0,  atkMult: 1.0,  rangeMult: 1.0,  cdMult: 0.70, speedMult: 1.0,  expMult: 1.0,  yenMult: 1.0, maxSpawn: null, color: '#facc15', desc: '-30% Cooldown' },
  { id: 't_smart3',    name: 'Smart III',    tier: 'Legend',   rate: 0.6,  hpMult: 1.0,  atkMult: 1.0,  rangeMult: 1.0,  cdMult: 1.0,  speedMult: 1.0,  expMult: 0.50, yenMult: 1.0, maxSpawn: null, color: '#facc15', desc: '-50% Upgrade EXP Cost' },
  { id: 't_greed',     name: 'Greed',        tier: 'Legend',   rate: 0.5,  hpMult: 1.0,  atkMult: 1.0,  rangeMult: 1.0,  cdMult: 1.0,  speedMult: 1.0,  expMult: 1.0,  yenMult: 2.0, maxSpawn: null, color: '#facc15', desc: 'x2 Yen dropped on defeat' },
  { id: 't_prodigy',   name: 'Prodigy',      tier: 'Mythical', rate: 0.15, hpMult: 1.65, atkMult: 1.65, rangeMult: 1.25, cdMult: 0.75, speedMult: 1.20, expMult: 1.0,  yenMult: 1.0, maxSpawn: null, color: '#fb923c', desc: '+65% HP & ATK, +25% Range, -25% CD' },
  { id: 't_solar',     name: 'Solar',        tier: 'Mythical', rate: 0.10, hpMult: 1.80, atkMult: 2.10, rangeMult: 1.30, cdMult: 0.70, speedMult: 1.25, expMult: 1.0,  yenMult: 1.0, maxSpawn: null, color: '#f97316', desc: '+110% ATK, +80% HP, +30% Range, -30% CD' },
  { id: 't_lunar',     name: 'Lunar',        tier: 'Mythical', rate: 0.10, hpMult: 2.20, atkMult: 1.85, rangeMult: 1.40, cdMult: 0.65, speedMult: 1.35, expMult: 1.0,  yenMult: 1.0, maxSpawn: null, color: '#818cf8', desc: '+120% HP, +85% ATK, +40% Range, -35% CD' },
  { id: 't_monarch',   name: 'Monarch',      tier: 'Secret',   rate: 0.05, hpMult: 3.50, atkMult: 3.50, rangeMult: 1.50, cdMult: 0.50, speedMult: 1.40, expMult: 1.0,  yenMult: 1.0, maxSpawn: 1,    color: '#ef4444', desc: '+250% HP & ATK, -50% CD (Max 1 Spawn)' }
];

// 6. PLAYER STATE (Clean Newbie Default: Gaku Lv.1, 100 YEN, 1,000 EXP)
const PlayerState = {
  yen: 100,
  exp: 1000,
  tokens: 0,
  limitTokens: 0,
  energy: 50,
  maxEnergy: 50,
  lastEnergyUpdate: Date.now(),
  traitRerolls: 0,
  statRerolls: 0,
  stars: {
    star_green: 0,
    star_blue: 0,
    star_red: 0,
    star_purple: 0,
    star_gold: 0,
    star_rainbow: 0
  },
  evoItems: {},
  battleItems: {
    gold_hunter: 0,
    max_lv: 0,
    speed_3x: 0,
    energy_refill: 0
  },
  expShopState: {
    bucket: -1,
    purchased: {}
  },
  maxTeamSlots: 5,
  deck: ['inv_starter_c04'],
  inventory: [
    {
      uid: 'inv_starter_c04',
      unitId: 'u_c04',
      level: 1,
      plusLv: 0,
      limitBreak: 0,
      traitId: 't_none',
      isEvo: false,
      statRanks: { hp: 'C', atk: 'C', range: 'C' }
    }
  ],
  skippedTraits: ['t_monarch', 't_solar', 't_lunar', 't_prodigy'],
  skippedStatRanks: ['SSS', 'Z+'],
  machineUpgrades: {
    baseHp: 1,
    wallet: 1,
    energy: 1
  },
  storyProgress: {
    clearedStages: [],
    medals: {},
    fullGoldMaps: []
  },
  challengeProgress: {
    c30m: -1,
    c24h: -1,
    c7d: -1
  },
  relics: {},
  relicInventory: [],
  unlockedBases: ['free_base'],
  unlockedUnitSkins: [],
  equippedUnitSkins: {}, // { [unitId]: skinId }
  equippedBase: 'free_base',
  claimedUserRanks: [],
  battlePass: null,
  dailyReward: null,
  pity: {
    legend: 0,
    mythic: 0,
    secret: 0
  },
  battleSettings: {
    speed2x: false,
    speed3x: false,
    richCat: false,
    goldHunter: false,
    locked: false
  },
  indexData: {
    discoveredUnits: ['u_c04'],
    discoveredEnemies: [],
    discoveredBosses: [],
    claimedRewards: []
  }
};

// 7. DATA HELPER FUNCTIONS
const DataHelper = {
  getUnit(id) {
    return UNIT_LIST.find(u => u.id === id);
  },
  getEnemy(id) {
    return ENEMY_LIST.find(e => e.id === id);
  },
  getBoss(id) {
    return BOSS_LIST.find(b => b.id === id);
  },
  getRelic(id) {
    return RELIC_LIST.find(r => r.id === id);
  },
  getTrait(id) {
    return TRAIT_LIST.find(t => t.id === id) || TRAIT_LIST[0];
  },
  getRarity(name) {
    return RARITY_CONFIG[name] || RARITY_CONFIG.Common;
  },
  getStatRank(rankCode) {
    return STAT_RANK_LIST.find(r => r.rank === rankCode) || STAT_RANK_LIST[1];
  },
  getLimitBreakTier(star) {
    return LIMIT_BREAK_CONFIG.find(x => x.star === star) || null;
  },
  getLimitBreakBonus(stars) {
    const s = Math.max(0, Math.min(5, Number(stars) || 0));
    if (s <= 0) {
      return { star: 0, hpMult: 1.0, atkMult: 1.0, rangeMult: 1.0, cdMult: 1.0, label: 'No Limit Break Bonus' };
    }
    return this.getLimitBreakTier(s) || { star: 0, hpMult: 1.0, atkMult: 1.0, rangeMult: 1.0, cdMult: 1.0, label: 'No Limit Break Bonus' };
  },

  // --- UNIT SKIN HELPERS ---
  getUnitSkin(skinId) {
    if (!skinId || typeof UNIT_SKIN_LIST === 'undefined') return null;
    return UNIT_SKIN_LIST.find(s => s.id === skinId) || null;
  },
  getUnitSkinsForUnit(unitId) {
    if (!unitId || typeof UNIT_SKIN_LIST === 'undefined') return [];
    return UNIT_SKIN_LIST.filter(s => s.unitId === unitId);
  },
  isUnitSkinUnlocked(skinId) {
    if (!skinId || typeof PlayerState === 'undefined') return false;
    return Array.isArray(PlayerState.unlockedUnitSkins) && PlayerState.unlockedUnitSkins.includes(skinId);
  },
  getEquippedSkinForUnit(unitId) {
    if (!unitId || typeof PlayerState === 'undefined' || !PlayerState.equippedUnitSkins) return null;
    const skinId = PlayerState.equippedUnitSkins[unitId];
    if (!skinId || !this.isUnitSkinUnlocked(skinId)) return null;
    return this.getUnitSkin(skinId);
  },

  markUnitDiscovered(unitId) {
    if (!unitId || typeof PlayerState === 'undefined') return;
    if (!PlayerState.indexData) {
      PlayerState.indexData = { discoveredUnits: [], discoveredEnemies: [], discoveredBosses: [], claimedRewards: [] };
    }
    if (!Array.isArray(PlayerState.indexData.discoveredUnits)) {
      PlayerState.indexData.discoveredUnits = [];
    }
    if (!PlayerState.indexData.discoveredUnits.includes(unitId)) {
      PlayerState.indexData.discoveredUnits.push(unitId);
    }
  },

  syncDiscoveredUnits() {
    if (typeof PlayerState === 'undefined') return;
    if (!PlayerState.indexData) {
      PlayerState.indexData = { discoveredUnits: [], discoveredEnemies: [], discoveredBosses: [], claimedRewards: [] };
    }
    if (!Array.isArray(PlayerState.indexData.discoveredUnits)) {
      PlayerState.indexData.discoveredUnits = [];
    }
    const list = PlayerState.indexData.discoveredUnits;
    const add = (id) => {
      if (id && !list.includes(id)) list.push(id);
    };

    if (Array.isArray(PlayerState.inventory)) {
      PlayerState.inventory.forEach(item => {
        if (!item || !item.unitId) return;
        add(item.unitId);

        // Auto-restore pre-evolution base unit(s) if player already evolved before this patch
        if (typeof UNIT_LIST !== 'undefined') {
          let curId = item.unitId;
          let guard = 0;
          while (guard < 5) {
            const preUnit = UNIT_LIST.find(u => u.evoTargetId === curId);
            if (!preUnit) break;
            add(preUnit.id);
            curId = preUnit.id;
            guard++;
          }
        }
      });
    }

    if (Array.isArray(PlayerState.indexData.claimedRewards)) {
      PlayerState.indexData.claimedRewards.forEach(key => {
        if (typeof key !== 'string') return;
        const m = key.match(/(u_[a-z0-9]+)/i);
        if (m) add(m[1]);
      });
    }
  },

  isUnitDiscovered(unitId) {
    if (!unitId || typeof PlayerState === 'undefined') return false;
    if (Array.isArray(PlayerState.inventory) && PlayerState.inventory.some(i => i.unitId === unitId)) {
      return true;
    }
    if (PlayerState.indexData && Array.isArray(PlayerState.indexData.discoveredUnits)) {
      return PlayerState.indexData.discoveredUnits.includes(unitId);
    }
    return false;
  },

  rollRelicRarity() {
    const total = RELIC_RARITY_TABLE.reduce((s, x) => s + x.rate, 0);
    let roll = Math.random() * total;
    for (const entry of RELIC_RARITY_TABLE) {
      roll -= entry.rate;
      if (roll <= 0) return entry.rarity;
    }
    return 'Common';
  },

  addRelicToInventory(relicId, forcedRarity = null) {
    if (!Array.isArray(PlayerState.relicInventory)) PlayerState.relicInventory = [];
    if (!PlayerState.relics) PlayerState.relics = {};
    const rarity = forcedRarity || this.rollRelicRarity();
    const ruid = 'ruid_' + Date.now() + '_' + Math.floor(Math.random() * 100000);
    const inst = { ruid, relicId, rarity, equippedUnitUid: null };
    PlayerState.relicInventory.push(inst);
    PlayerState.relics[relicId] = (PlayerState.relics[relicId] || 0) + 1;
    return inst;
  },

  getRelicStats(relicId, rarity) {
    const relic = this.getRelic(relicId);
    if (!relic) return { hpPct: 0, atkPct: 0, cdPct: 0, hpMult: 1, atkMult: 1, cdMult: 1 };
    const row = RELIC_RARITY_TABLE.find(x => x.rarity === rarity) || RELIC_RARITY_TABLE[2];
    const m = row.mult;
    const hpPct = Math.round((relic.baseHpPct || 10) * m);
    const atkPct = Math.round((relic.baseAtkPct || 10) * m);
    const cdPct = Math.min(35, Math.round((relic.baseCdPct || 0) * m));
    return {
      hpPct,
      atkPct,
      cdPct,
      hpMult: 1 + hpPct / 100,
      atkMult: 1 + atkPct / 100,
      cdMult: Math.max(0.65, 1 - cdPct / 100)
    };
  },

  getUnitEquippedRelic(unitUid) {
    if (!unitUid || !Array.isArray(PlayerState.relicInventory)) return null;
    return PlayerState.relicInventory.find(r => r.equippedUnitUid === unitUid) || null;
  },

  getMachineBonuses() {
    const m = PlayerState.machineUpgrades || { baseHp: 1, wallet: 1, energy: 1 };
    const baseHpLv = Math.max(1, m.baseHp || 1);
    const walletLv = Math.max(1, m.wallet || 1);
    const energyLv = Math.max(1, m.energy || 1);

    const fullGoldCount = Array.isArray(PlayerState.storyProgress?.fullGoldMaps)
      ? PlayerState.storyProgress.fullGoldMaps.length
      : 0;

    return {
      baseHpLv,
      walletLv,
      energyLv,
      baseHpBonus: (baseHpLv - 1) * 500,
      walletIncomeMult: 1 + (walletLv - 1) * 0.08,
      walletCapBonus: (walletLv - 1) * 150,
      walletCostMult: Math.max(0.45, 1 - (walletLv - 1) * 0.012),
      maxEnergy: 50 + (energyLv - 1) * 5 + fullGoldCount * 50
    };
  },

  ENERGY_REGEN_SEC: 45,

  syncEnergy() {
    const bonus = this.getMachineBonuses();
    PlayerState.maxEnergy = Math.max(PlayerState.maxEnergy || 50, bonus.maxEnergy);
    if (typeof PlayerState.energy !== 'number' || Number.isNaN(PlayerState.energy)) {
      PlayerState.energy = PlayerState.maxEnergy;
    }
    const now = Date.now();
    if (!PlayerState.lastEnergyUpdate) {
      PlayerState.lastEnergyUpdate = now;
    }

    if (PlayerState.energy >= PlayerState.maxEnergy) {
      PlayerState.lastEnergyUpdate = now;
      return 0;
    }

    const stepMs = this.ENERGY_REGEN_SEC * 1000;
    const elapsedMs = Math.max(0, now - PlayerState.lastEnergyUpdate);
    const gained = Math.floor(elapsedMs / stepMs);

    if (gained > 0) {
      PlayerState.energy = Math.min(PlayerState.maxEnergy, PlayerState.energy + gained);
      if (PlayerState.energy >= PlayerState.maxEnergy) {
        PlayerState.lastEnergyUpdate = now;
        return 0;
      }
      PlayerState.lastEnergyUpdate += gained * stepMs;
    }

    const remMs = stepMs - (now - PlayerState.lastEnergyUpdate);
    return Math.max(1, Math.ceil(remMs / 1000));
  },

  rollRandomStatRank() {
    const total = STAT_RANK_LIST.reduce((s, r) => s + r.rate, 0);
    let roll = Math.random() * total;
    for (const r of STAT_RANK_LIST) {
      roll -= r.rate;
      if (roll <= 0) return r;
    }
    return STAT_RANK_LIST[1];
  },

  upgradeStatRank(rankCode) {
    const idx = STAT_RANK_LIST.findIndex(r => r.rank === rankCode);
    if (idx === -1) return 'B';
    return STAT_RANK_LIST[Math.min(STAT_RANK_LIST.length - 1, idx + 1)].rank;
  },

  ensureUnitStatRanks(invItem) {
    if (!invItem.statRanks) {
      invItem.statRanks = {
        hp: this.rollRandomStatRank().rank,
        atk: this.rollRandomStatRank().rank,
        range: this.rollRandomStatRank().rank
      };
    }
    return invItem.statRanks;
  },

  formatLevel(invItem) {
    const plus = invItem.plusLv || 0;
    return plus > 0 ? `Lv.${invItem.level} (+${plus})` : `Lv.${invItem.level}`;
  },

  // Finds the strongest non-copy unit currently equipped in PlayerState.deck
  getStrongestTeamUnit(excludeUid = null) {
    if (typeof PlayerState === 'undefined' || !Array.isArray(PlayerState.deck) || !Array.isArray(PlayerState.inventory)) {
      return null;
    }

    let best = null;
    let bestScore = -1;

    PlayerState.deck.forEach(uid => {
      if (!uid || uid === excludeUid) return;
      const item = PlayerState.inventory.find(i => i.uid === uid);
      if (!item) return;
      const u = this.getUnit(item.unitId);
      if (!u || u.copyRatio) return;

      const st = this.getUnitStats(item, { skipCopy: true });
      const score = st.hp + st.atk * 3;
      if (score > bestScore) {
        bestScore = score;
        best = { invItem: item, unit: u, stats: st };
      }
    });

    return best;
  },

  getUnitStats(invItem, opts = {}) {
    const base = this.getUnit(invItem.unitId);
    const trait = this.getTrait(invItem.traitId);
    const ranks = this.ensureUnitStatRanks(invItem);
    const hpRank = this.getStatRank(ranks.hp);
    const atkRank = this.getStatRank(ranks.atk);
    const rangeRank = this.getStatRank(ranks.range);

    const lvMult = 1 + (invItem.level - 1) * 0.14;
    const plusLv = invItem.plusLv || 0;
    const plusAtkMult = 1 + plusLv * 0.10;
    const evoMult = invItem.isEvo ? 1.35 : 1.0;

    const eqRel = this.getUnitEquippedRelic(invItem.uid);
    const relBonus = eqRel
      ? this.getRelicStats(eqRel.relicId, eqRel.rarity)
      : { hpMult: 1, atkMult: 1, cdMult: 1 };

    const limitBreak = Math.max(0, Math.min(5, Number(invItem.limitBreak) || 0));
    const lbBonus = this.getLimitBreakBonus(limitBreak);

    let hp = Math.round(base.hp * lvMult * evoMult * trait.hpMult * hpRank.mult * relBonus.hpMult * lbBonus.hpMult);
    let atk = Math.round(base.atk * lvMult * plusAtkMult * evoMult * trait.atkMult * atkRank.mult * relBonus.atkMult * lbBonus.atkMult);
    const range = Math.round(base.range * trait.rangeMult * rangeRank.mult * lbBonus.rangeMult);
    const cooldown = Number(Math.max(0.8, base.cooldown * trait.cdMult * relBonus.cdMult * lbBonus.cdMult).toFixed(2));
    const speed = Math.round(base.speed * trait.speedMult);
    const lvStep = Math.max(0, invItem.level - 1);
    const expToNext = Math.round((80 + lvStep * 70 + lvStep * lvStep * 18) * trait.expMult);

    let copiedFromName = null;
    const copyRatio = base.copyRatio || 0;
    if (copyRatio > 0 && !opts.skipCopy) {
      const strongest = this.getStrongestTeamUnit(invItem.uid);
      if (strongest && strongest.stats) {
        hp = Math.max(1, Math.round(strongest.stats.hp * copyRatio));
        atk = Math.max(1, Math.round(strongest.stats.atk * copyRatio));
        copiedFromName = strongest.unit.name;
      }
    }

    return {
      hp,
      atk,
      range,
      cost: base.cost,
      cooldown,
      speed,
      type: base.type,
      expToNext,
      plusLv,
      plusAtkBonusPct: plusLv * 10,
      limitBreak,
      lbBonus,
      copyRatio,
      copiedFromName,
      statRanks: ranks,
      statRankObjs: { hp: hpRank, atk: atkRank, range: rangeRank },
      equippedRelic: eqRel
    };
  }
};

// 8. ZERO-FLASH ASSET LOADER (Auto-detects 6x3 & 3x3 Sprite Sheets vs 1x1 Static Image + Active Unit Skins)
const AvatarHelper = {
  _sheetCache: {},
  FORCE_SHEET_6X3_IDS: [],
  FORCE_SHEET_3X3_IDS: [],

  getActiveUnitSkin(entity, category) {
    if (category !== 'unit' || !entity || entity._ignoreSkin) return null;
    if (typeof DataHelper === 'undefined' || typeof DataHelper.getEquippedSkinForUnit !== 'function') return null;
    return DataHelper.getEquippedSkinForUnit(entity.id);
  },

  getBaseAssetPath(entity, category) {
    if (entity.img && entity.img.trim() !== '') return entity.img;
    const folder = category === 'unit' ? 'units' : category === 'enemy' ? 'enemies' : 'bosses';
    return `assets/${folder}/${entity.id}.png`;
  },

  getAssetPath(entity, category) {
    const activeSkin = this.getActiveUnitSkin(entity, category);
    if (activeSkin && activeSkin.img) return activeSkin.img;
    return this.getBaseAssetPath(entity, category);
  },

  getSheetLayout(imgEl, entityId) {
    if (imgEl && imgEl.src && imgEl.src.startsWith('data:image/svg')) {
      return { cols: 1, rows: 1, type: '1x1' };
    }
    if (entityId && this.FORCE_SHEET_6X3_IDS.includes(entityId)) {
      this._sheetCache[entityId] = '6x3';
      return { cols: 6, rows: 3, type: '6x3' };
    }
    if (entityId && this.FORCE_SHEET_3X3_IDS.includes(entityId)) {
      this._sheetCache[entityId] = '3x3';
      return { cols: 3, rows: 3, type: '3x3' };
    }
    if (entityId && this._sheetCache[entityId]) {
      const cached = this._sheetCache[entityId];
      if (cached === '6x3') return { cols: 6, rows: 3, type: '6x3' };
      if (cached === '3x3') return { cols: 3, rows: 3, type: '3x3' };
      return { cols: 1, rows: 1, type: '1x1' };
    }
    if (!imgEl || !imgEl.naturalWidth || !imgEl.naturalHeight) {
      return { cols: 1, rows: 1, type: '1x1' };
    }

    const nw = imgEl.naturalWidth;
    const nh = imgEl.naturalHeight;
    const ratio = nw / nh;

    if (Math.abs(ratio - 2.0) < 0.14 && nw >= 480 && nh >= 240) {
      if (entityId) this._sheetCache[entityId] = '6x3';
      return { cols: 6, rows: 3, type: '6x3' };
    }

    if (Math.abs(ratio - 1.0) < 0.08 && nw >= 420 && nh >= 420) {
      if (entityId) this._sheetCache[entityId] = '3x3';
      return { cols: 3, rows: 3, type: '3x3' };
    }

    if (entityId) this._sheetCache[entityId] = '1x1';
    return { cols: 1, rows: 1, type: '1x1' };
  },

  isSheet3x3(imgEl, entityId) {
    return this.getSheetLayout(imgEl, entityId).type === '3x3';
  },

  onSpriteLoad(imgEl, entityId) {
    const layout = this.getSheetLayout(imgEl, entityId);
    if (layout.type === '6x3') {
      imgEl.className = 'sprite-6x3-img-idle';
    } else if (layout.type === '3x3') {
      imgEl.className = 'sprite-3x3-img-idle';
    } else {
      imgEl.className = 'w-full h-full object-contain';
    }
  },

  buildSVG(entity, category) {
    const rarityColor = category === 'unit'
      ? DataHelper.getRarity(entity.rarity).color
      : category === 'boss' ? '#ef4444' : '#f97316';
    const initial = (entity.name || '?').slice(0, 2).toUpperCase();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect x="6" y="6" width="108" height="108" rx="22" fill="#0f172a" stroke="${rarityColor}" stroke-width="5"/>
      <circle cx="60" cy="48" r="22" fill="${rarityColor}" opacity="0.25"/>
      <text x="60" y="68" text-anchor="middle" fill="#ffffff" font-family="Arial, sans-serif" font-weight="900" font-size="34">${initial}</text>
    </svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  },

  getTraitCosmeticClass(traitId) {
    if (!traitId || traitId === 't_none') return '';
    if (traitId === 't_monarch') return 'trait-cosmetic-monarch';
    if (traitId === 't_lunar')   return 'trait-cosmetic-lunar';
    if (traitId === 't_solar')   return 'trait-cosmetic-solar';
    if (traitId === 't_prodigy') return 'trait-cosmetic-prodigy';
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
    const col = traitId === 't_monarch' ? '#ef4444'
      : traitId === 't_lunar' ? '#818cf8'
      : traitId === 't_solar' ? '#f97316'
      : '#fb923c';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
      <polygon points="32,4 58,32 32,60 6,32" fill="#090d16" stroke="${col}" stroke-width="4"/>
      <circle cx="32" cy="32" r="12" fill="${col}"/>
    </svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  },

  renderTraitIcon(traitId, sizeClass = 'w-6 h-6', extraClass = '') {
    if (!this.hasTraitIcon(traitId)) return '';
    const src = this.getTraitIconPath(traitId);
    const fallback = this.buildTraitIconSVG(traitId);
    return `<img src="${src}" onerror="this.onerror=null;this.src='${fallback}'" class="${sizeClass} object-contain shrink-0 ${extraClass}" alt="${traitId}" />`;
  },

  renderCurrencyIcon(iconKey, sizeClass = 'w-5 h-5', fallbackEmoji = '🪙') {
    const src = `assets/currencies/${iconKey}.png`;
    return `<span class="inline-flex items-center justify-center shrink-0">
      <img src="${src}" onerror="this.style.display='none';this.nextElementSibling.style.display='inline'" class="${sizeClass} object-contain" alt="${iconKey}" />
      <span style="display:none" class="leading-none">${fallbackEmoji}</span>
    </span>`;
  },

  renderRelicIcon(relic, sizeClass = 'w-12 h-12') {
    if (!relic) return '';
    const src = `assets/relics/${relic.id}.png`;
    const fallback = relic.icon || '🏺';
    return `<span class="inline-flex items-center justify-center shrink-0">
      <img src="${src}" onerror="this.style.display='none';this.nextElementSibling.style.display='inline'" class="${sizeClass} object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.6)]" alt="${relic.name}" />
      <span style="display:none" class="text-3xl leading-none">${fallback}</span>
    </span>`;
  },

  renderEvoItemIcon(item, sizeClass = 'w-12 h-12', fallbackClass = 'text-3xl') {
    if (!item) return '';
    const src = `assets/evo/${item.id}.png`;
    const fallback = item.icon || '⚡';
    return `<span class="inline-flex items-center justify-center shrink-0">
      <img src="${src}" onerror="this.style.display='none';this.nextElementSibling.style.display='inline'" class="${sizeClass} object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.6)]" alt="${item.name}" />
      <span style="display:none" class="${fallbackClass} leading-none">${fallback}</span>
    </span>`;
  },

  renderUnitSkinImg(skin, sizeClass = 'w-20 h-20', fallbackEmojiClass = 'text-4xl') {
    if (!skin) return '';
    const src = skin.img || `assets/skins/${skin.id}.png`;
    const cached = this._sheetCache[skin.id];
    const imgCls = cached === '6x3'
      ? 'sprite-6x3-img-idle'
      : cached === '3x3'
        ? 'sprite-3x3-img-idle'
        : 'w-full h-full object-contain';
    const emoji = skin.icon || '🎭';

    return `<div class="${sizeClass} relative overflow-hidden flex items-center justify-center shrink-0">
      <img src="${src}" onload="AvatarHelper.onSpriteLoad(this,'${skin.id}')" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'" class="${imgCls}" alt="${skin.name}" />
      <span style="display:none" class="w-full h-full items-center justify-center ${fallbackEmojiClass} leading-none">${emoji}</span>
    </div>`;
  },

  renderImg(entity, category, sizeClass = 'w-16 h-16', traitId = null) {
    const activeSkin = this.getActiveUnitSkin(entity, category);
    const cacheId = activeSkin ? activeSkin.id : entity.id;
    const src = activeSkin ? activeSkin.img : this.getBaseAssetPath(entity, category);
    const baseSrc = this.getBaseAssetPath(entity, category);
    const fallback = this.buildSVG(entity, category);
    const cosmetic = this.getTraitCosmeticClass(traitId);
    const cached = this._sheetCache[cacheId];
    const known6x3 = cached === '6x3' || this.FORCE_SHEET_6X3_IDS.includes(cacheId);
    const known3x3 = cached === '3x3' || this.FORCE_SHEET_3X3_IDS.includes(cacheId);
    const imgCls = known6x3
      ? 'sprite-6x3-img-idle'
      : known3x3
        ? 'sprite-3x3-img-idle'
        : 'w-full h-full object-contain';

    const onErrorAttr = activeSkin
      ? `this.onerror=function(){this.onerror=null;this.className='w-full h-full object-contain';this.src='${fallback}';};this.onload=function(){AvatarHelper.onSpriteLoad(this,'${entity.id}');};this.src='${baseSrc}';`
      : `this.onerror=null;this.className='w-full h-full object-contain';this.src='${fallback}';`;

    return `<div class="${sizeClass} relative overflow-hidden flex items-center justify-center shrink-0 ${cosmetic}">
      <img src="${src}" onload="AvatarHelper.onSpriteLoad(this,'${cacheId}')" onerror="${onErrorAttr}" class="${imgCls}" alt="${entity.name}" />
    </div>`;
  }
};