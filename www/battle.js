/* File: battle.js
   Full-Screen 2D Battle Gameplay — Smart 6x3 & 3x3 Sprite Sheet + 1x1 Static PNG Engine
   Includes Speed-Synced Run Motion (Hop, Forward Lean, Squash & Stretch, Dynamic Shadow & Foot Dust),
   Smooth Auto-Detect VFX Sheets (1-Row Horizontal Strips Nx1 & Legacy 3x3 with Crossfade) for ALL Units & Bosses,
   Battle Cats Impact Smoke, Enlarged Floating Trait Icons, Base Destruction Explosions,
   Rarity-Scaled Skill Cooldown, Machine Upgrades (Base HP & Wallet) & Web Audio SoundFX. */

const BattleModule = {
  active: false,
  paused: false,
  showMenuWarn: false,
  battleMode: 'story', // 'story' | 'challenge' | 'legend' | 'secret'
  challengeCfg: null,
  legendCfg: null,
  legendBossQueue: [],
  secretTriggered: false,
  _secretCinematicHooked: true,
  _secretCinActive: false,
  _secretCinTimers: [],
  _secretCinArgs: null,
  map: null,
  stageNum: 1,
  rafId: null,
  lastTs: 0,

  WORLD_W: 1280,
  WORLD_H: 720,
  GROUND_Y: 555,
  CAT_BASE_X: 110,
  ENEMY_BASE_X: 1170,

  catBaseHp: 3500,
  catBaseMaxHp: 3500,
  enemyBaseHp: 2400,
  enemyBaseMaxHp: 2400,

  battleYen: 300,
  walletLv: 1,
  MAX_WALLET_LV: 8,
  speedMult: 1,
  has3xUnlocked: false,
  usedMaxLv: false,
  useGoldHunter: false,

  allies: [],
  enemies: [],
  floats: [],
  particles: [],
  runDust: [],
  smokePuffs: [],
  debris: [],
  shockwaves: [],
  vfxEffects: [],
  tornadoZones: [],
  souls: [],
  cooldowns: {},
  maxCooldowns: {},
  readyFlash: {},
  deckStatsCache: {},
  domSyncTimer: 0,
  _badgeWCache: {},
  imgCache: {},
  sheet3x3Cache: {},
  traitIconCache: {},
  vfxImgCache: {},
  bgImgCache: {},
  baseImgCache: {},

  // Entity IDs whose source sprite art faces LEFT instead of RIGHT (auto-mirrored in battle)
  FLIP_SPRITE_IDS: ['u_r11'],

  // Dedicated VFX configs for ALL Units (Common -> Secret) & ALL Bosses (assets/vfx/vfx_{id}.png/.webp/.jpg)
  // Auto-detects 1-row horizontal strips (e.g. 6x1, 8x1, 10x1) AND legacy 3x3 grids.
  VFX_CONFIG: {
    // --- SECRET ---
    u_s01: { mode: 'sky_drop',     color: '#c084fc', accent: '#f97316', size: 245, duration: 0.95, shake: 11 },
    u_s02: { mode: 'sky_strike',   color: '#facc15', accent: '#38bdf8', size: 295, duration: 1.02, shake: 12 },

    // --- EXCLUSIVE (BATTLE PASS) ---
    u_bp01: { mode: 'smash_blast', color: '#ec4899', accent: '#cbd5e1', size: 155, duration: 0.34, shake: 3 },
    u_bp02: { mode: 'smash_blast', color: '#ef4444', accent: '#f472b6', size: 165, duration: 0.24, shake: 4 },

    // --- MYTHICAL ---
    u_m01: { mode: 'beam',         color: '#e879f9', accent: '#fdf4ff', size: 165, duration: 0.62, shake: 6  },
    u_m02: { mode: 'ground_erupt', color: '#ef4444', accent: '#09090b', size: 230, duration: 0.96, shake: 7  },
    u_m03: { mode: 'sky_strike',   color: '#38bdf8', accent: '#fef08a', size: 250, duration: 0.92, shake: 8  },
    u_m04: { mode: 'smash_blast',  color: '#facc15', accent: '#f97316', size: 260, duration: 0.92, shake: 11 },
    u_m05: { mode: 'beam',         color: '#facc15', accent: '#38bdf8', size: 205, duration: 0.66, shake: 9  },
    u_m06: { mode: 'wave_slash',   color: '#10b981', accent: '#34d399', size: 225, duration: 0.94, shake: 9  },

    // --- LEGEND ---
    u_l01: { mode: 'ground_erupt', color: '#22c55e', accent: '#ffffff', size: 225, duration: 0.82, shake: 7  },
    u_l02: { mode: 'smash_blast',  color: '#facc15', accent: '#a855f7', size: 230, duration: 0.84, shake: 8  },
    u_l03: { mode: 'ground_erupt', color: '#d97706', accent: '#fde68a', size: 230, duration: 0.84, shake: 7  },
    u_l04: { mode: 'ground_erupt', color: '#38bdf8', accent: '#f97316', size: 235, duration: 0.84, shake: 7  },
    u_l05: { mode: 'smash_blast',  color: '#2dd4bf', accent: '#ffffff', size: 225, duration: 0.80, shake: 7  },
    u_l06: { mode: 'ground_erupt', color: '#2563eb', accent: '#7dd3fc', size: 230, duration: 0.84, shake: 6  },

    // --- EPIC ---
    u_e01: { mode: 'beam',         color: '#facc15', accent: '#a855f7', size: 155, duration: 0.78, shake: 6  },
    u_e02: { mode: 'smash_blast',  color: '#38bdf8', accent: '#ffffff', size: 205, duration: 0.74, shake: 6  },
    u_e03: { mode: 'smash_blast',  color: '#f97316', accent: '#ef4444', size: 215, duration: 0.78, shake: 6  },
    u_e04: { mode: 'smash_blast',  color: '#7e22ce', accent: '#ef4444', size: 210, duration: 0.78, shake: 5  },
    u_e05: { mode: 'smash_blast',  color: '#e2e8f0', accent: '#ef4444', size: 200, duration: 0.74, shake: 5  },
    u_e06: { mode: 'wave_slash',   color: '#facc15', accent: '#ffffff', size: 210, duration: 0.72, shake: 6  },
    u_e07: { mode: 'smash_blast',  color: '#d946ef', accent: '#ef4444', size: 205, duration: 0.76, shake: 5  },
    u_e08: { mode: 'smash_blast',  color: '#ec4899', accent: '#f472b6', size: 200, duration: 0.76, shake: 5  },
    u_e09: { mode: 'smash_blast',  color: '#06b6d4', accent: '#6366f1', size: 210, duration: 0.76, shake: 6  },
    u_e10: { mode: 'smash_blast',  color: '#bae6fd', accent: '#ffffff', size: 210, duration: 0.80, shake: 5  },
    u_e11: { mode: 'smash_blast',  color: '#facc15', accent: '#38bdf8', size: 205, duration: 0.74, shake: 6  },

    // --- RARE ---
    u_r01: { mode: 'smash_blast',  color: '#ef4444', accent: '#fb923c', size: 185, duration: 0.72, shake: 4  },
    u_r02: { mode: 'smash_blast',  color: '#10b981', accent: '#a3e635', size: 195, duration: 0.74, shake: 5  },
    u_r03: { mode: 'smash_blast',  color: '#38bdf8', accent: '#a855f7', size: 190, duration: 0.72, shake: 5  },
    u_r04: { mode: 'smash_blast',  color: '#f97316', accent: '#facc15', size: 185, duration: 0.72, shake: 4  },
    u_r05: { mode: 'smash_blast',  color: '#a855f7', accent: '#e879f9', size: 195, duration: 0.74, shake: 5  },
    u_r06: { mode: 'ground_erupt', color: '#4f46e5', accent: '#22d3ee', size: 195, duration: 0.76, shake: 4  },
    u_r07: { mode: 'smash_blast',  color: '#f97316', accent: '#fef08a', size: 205, duration: 0.74, shake: 6  },
    u_r08: { mode: 'smash_blast',  color: '#7dd3fc', accent: '#f8fafc', size: 190, duration: 0.72, shake: 4  },
    u_r09: { mode: 'smash_blast',  color: '#dc2626', accent: '#fda4af', size: 190, duration: 0.72, shake: 5  },
    u_r10: { mode: 'smash_blast',  color: '#38bdf8', accent: '#ffffff', size: 185, duration: 0.68, shake: 4  },
    u_r11: { mode: 'smash_blast',  color: '#8b5cf6', accent: '#facc15', size: 195, duration: 0.74, shake: 6  },
    u_r12: { mode: 'smash_blast',  color: '#cbd5e1', accent: '#34d399', size: 190, duration: 0.72, shake: 4  },
    u_r13: { mode: 'smash_blast',  color: '#e11d48', accent: '#f472b6', size: 185, duration: 0.72, shake: 4  },

    // --- COMMON ---
    u_c01: { mode: 'smash_blast',  color: '#fef08a', accent: '#ffffff', size: 170, duration: 0.68, shake: 3  },
    u_c02: { mode: 'smash_blast',  color: '#38bdf8', accent: '#e0f2fe', size: 170, duration: 0.68, shake: 3  },
    u_c03: { mode: 'wave_slash',   color: '#38bdf8', accent: '#ffffff', size: 180, duration: 0.70, shake: 4  },
    u_c04: { mode: 'smash_blast',  color: '#fb923c', accent: '#fef08a', size: 175, duration: 0.70, shake: 4  },
    u_c05: { mode: 'smash_blast',  color: '#ef4444', accent: '#38bdf8', size: 170, duration: 0.68, shake: 4  },
    u_c06: { mode: 'smash_blast',  color: '#4ade80', accent: '#ffffff', size: 175, duration: 0.70, shake: 4  },
    u_c07: { mode: 'smash_blast',  color: '#06b6d4', accent: '#e0f2fe', size: 180, duration: 0.72, shake: 3  },
    u_c08: { mode: 'smash_blast',  color: '#ef4444', accent: '#f97316', size: 180, duration: 0.70, shake: 4  },
    u_c09: { mode: 'smash_blast',  color: '#a855f7', accent: '#38bdf8', size: 170, duration: 0.68, shake: 3  },
    u_c10: { mode: 'smash_blast',  color: '#f59e0b', accent: '#fef08a', size: 175, duration: 0.70, shake: 4  },

    // --- BOSS VFX (Map 1 -> Map 3) ---
    b_m1_01:     { mode: 'ground_erupt', color: '#ef4444', accent: '#fb923c', size: 230, duration: 0.90, shake: 7  },
    b_m1_02:     { mode: 'smash_blast',  color: '#ec4899', accent: '#facc15', size: 240, duration: 0.90, shake: 8  },
    b_m1_03:     { mode: 'ground_erupt', color: '#38bdf8', accent: '#e2e8f0', size: 245, duration: 0.92, shake: 8  },
    b_secret_m1: { mode: 'wave_slash',   color: '#10b981', accent: '#34d399', size: 245, duration: 0.96, shake: 10 },
    b_m2_01:     { mode: 'projectile',   color: '#a855f7', accent: '#e2e8f0', size: 215, duration: 0.94, shake: 7  },
    b_m2_02:     { mode: 'ground_erupt', color: '#2563eb', accent: '#67e8f9', size: 255, duration: 0.96, shake: 9  },
    b_m2_03:     { mode: 'sky_strike',   color: '#38bdf8', accent: '#e0f2fe', size: 240, duration: 0.92, shake: 7  },
    b_m3_01:     { mode: 'beam',         color: '#facc15', accent: '#a855f7', size: 170, duration: 0.90, shake: 8  },
    b_m3_02:     { mode: 'beam',         color: '#ec4899', accent: '#a855f7', size: 185, duration: 0.92, shake: 9  },
    b_m3_03:     { mode: 'beam',         color: '#9333ea', accent: '#f472b6', size: 210, duration: 1.00, shake: 11 }
  },

  RARITY_ATK_INTERVAL: {
    Common: 1.8,
    Rare: 2.1,
    Epic: 2.5,
    Legend: 2.9,
    Mythical: 3.4,
    Secret: 4.0,
    Exclusive: 0.45,
    Divine: 4.2,
    Astral: 4.5
  },

  STATUS_CONFIG: {
    burn:      { label: 'BURN',      color: '#f97316', icon: '🔥' },
    bleed:     { label: 'BLEED',     color: '#ef4444', icon: '🩸' },
    stun:      { label: 'STUN',      color: '#facc15', icon: '⚡' },
    slow:      { label: 'SLOW',      color: '#38bdf8', icon: '❄️' },
    knockback: { label: 'KNOCKBACK', color: '#e2e8f0', icon: '💨' }
  },

  UNIT_EFFECTS: {
    u_s01: [{ type: 'burn', chance: 0.85, duration: 3.5, dpsRatio: 0.25 }, { type: 'knockback', chance: 0.75, force: 340 }],
    u_s02: [{ type: 'stun', chance: 0.85, duration: 1.8 }, { type: 'burn', chance: 0.80, duration: 3.5, dpsRatio: 0.24 }, { type: 'knockback', chance: 0.70, force: 320 }],
    u_bp01: [{ type: 'bleed', chance: 0.35, duration: 2.5, dpsRatio: 0.16 }],
    u_bp02: [{ type: 'bleed', chance: 0.45, duration: 2.5, dpsRatio: 0.18 }, { type: 'burn', chance: 0.35, duration: 2.5, dpsRatio: 0.15 }],
    u_m01: [{ type: 'bleed', chance: 0.75, duration: 3.2, dpsRatio: 0.24 }, { type: 'slow', chance: 0.55, duration: 2.8 }],
    u_m02: [{ type: 'burn', chance: 0.90, duration: 4.0, dpsRatio: 0.28 }, { type: 'slow', chance: 0.60, duration: 3.0 }],
    u_m03: [{ type: 'stun', chance: 0.70, duration: 1.4 }, { type: 'slow', chance: 0.65, duration: 2.8 }],
    u_m04: [{ type: 'stun', chance: 0.65, duration: 1.2 }, { type: 'knockback', chance: 0.95, force: 420 }],
    u_m05: [{ type: 'stun', chance: 0.65, duration: 1.3 }, { type: 'knockback', chance: 0.85, force: 360 }],
    u_m06: [{ type: 'bleed', chance: 0.85, duration: 3.5, dpsRatio: 0.26 }, { type: 'knockback', chance: 0.65, force: 310 }],

    u_l01: [{ type: 'knockback', chance: 0.65, force: 290 }, { type: 'stun', chance: 0.35, duration: 0.9 }],
    u_l02: [{ type: 'stun', chance: 0.55, duration: 1.3 }, { type: 'bleed', chance: 0.50, duration: 3.0, dpsRatio: 0.20 }],
    u_l03: [{ type: 'slow', chance: 0.70, duration: 3.2 }, { type: 'bleed', chance: 0.45, duration: 2.8, dpsRatio: 0.18 }],
    u_l04: [{ type: 'burn', chance: 0.65, duration: 3.0, dpsRatio: 0.20 }, { type: 'slow', chance: 0.70, duration: 3.2 }],
    u_l05: [{ type: 'bleed', chance: 0.80, duration: 3.2, dpsRatio: 0.24 }],
    u_l06: [{ type: 'slow', chance: 0.75, duration: 3.4 }, { type: 'knockback', chance: 0.45, force: 240 }],

    u_e01: [{ type: 'knockback', chance: 0.55, force: 260 }],
    u_e02: [{ type: 'stun', chance: 0.50, duration: 1.1 }],
    u_e03: [{ type: 'burn', chance: 0.80, duration: 3.5, dpsRatio: 0.22 }],
    u_e04: [{ type: 'slow', chance: 0.60, duration: 2.8 }, { type: 'knockback', chance: 0.40, force: 220 }],
    u_e05: [{ type: 'bleed', chance: 0.70, duration: 3.0, dpsRatio: 0.20 }],
    u_e06: [{ type: 'stun', chance: 0.60, duration: 1.1 }],
    u_e07: [{ type: 'bleed', chance: 0.65, duration: 3.0, dpsRatio: 0.20 }],
    u_e08: [{ type: 'slow', chance: 0.65, duration: 3.0 }, { type: 'bleed', chance: 0.45, duration: 2.5, dpsRatio: 0.18 }],
    u_e09: [{ type: 'bleed', chance: 0.70, duration: 3.0, dpsRatio: 0.22 }],
    u_e10: [{ type: 'slow', chance: 0.80, duration: 3.5 }, { type: 'stun', chance: 0.35, duration: 0.9 }],
    u_e11: [{ type: 'bleed', chance: 0.60, duration: 3.0, dpsRatio: 0.22 }, { type: 'knockback', chance: 0.50, force: 250 }],

    u_r01: [{ type: 'bleed', chance: 0.55, duration: 2.6, dpsRatio: 0.18 }],
    u_r02: [{ type: 'bleed', chance: 0.65, duration: 3.0, dpsRatio: 0.20 }],
    u_r03: [{ type: 'stun', chance: 0.45, duration: 1.0 }, { type: 'burn', chance: 0.40, duration: 2.5, dpsRatio: 0.16 }],
    u_r04: [{ type: 'burn', chance: 0.65, duration: 3.0, dpsRatio: 0.20 }, { type: 'knockback', chance: 0.45, force: 240 }],
    u_r05: [{ type: 'burn', chance: 0.50, duration: 2.5, dpsRatio: 0.18 }, { type: 'knockback', chance: 0.55, force: 260 }],
    u_r06: [{ type: 'slow', chance: 0.65, duration: 3.0 }],
    u_r07: [{ type: 'burn', chance: 0.65, duration: 2.8, dpsRatio: 0.20 }, { type: 'knockback', chance: 0.65, force: 280 }],
    u_r08: [{ type: 'bleed', chance: 0.60, duration: 2.8, dpsRatio: 0.18 }],
    u_r09: [{ type: 'bleed', chance: 0.70, duration: 3.2, dpsRatio: 0.22 }],
    u_r10: [{ type: 'stun', chance: 0.55, duration: 1.0 }],
    u_r11: [{ type: 'stun', chance: 0.40, duration: 0.9 }, { type: 'knockback', chance: 0.70, force: 300 }],
    u_r12: [{ type: 'knockback', chance: 0.55, force: 260 }],
    u_r13: [{ type: 'bleed', chance: 0.50, duration: 2.5, dpsRatio: 0.18 }],

    u_c01: [{ type: 'knockback', chance: 0.50, force: 230 }],
    u_c02: [{ type: 'knockback', chance: 0.45, force: 220 }],
    u_c03: [{ type: 'bleed', chance: 0.45, duration: 2.5, dpsRatio: 0.16 }],
    u_c04: [{ type: 'knockback', chance: 0.50, force: 240 }],
    u_c05: [{ type: 'stun', chance: 0.30, duration: 0.8 }, { type: 'knockback', chance: 0.45, force: 230 }],
    u_c06: [{ type: 'knockback', chance: 0.55, force: 250 }],
    u_c07: [{ type: 'slow', chance: 0.50, duration: 2.5 }],
    u_c08: [{ type: 'bleed', chance: 0.60, duration: 2.8, dpsRatio: 0.18 }],
    u_c09: [{ type: 'bleed', chance: 0.50, duration: 2.6, dpsRatio: 0.18 }],
    u_c10: [{ type: 'knockback', chance: 0.55, force: 250 }]
  },

  BOSS_EFFECTS: {
    b_m1_02: [{ type: 'knockback', chance: 0.55, force: 240 }],
    b_m1_03: [{ type: 'bleed', chance: 0.45, duration: 2.5, dpsRatio: 0.14 }, { type: 'knockback', chance: 0.50, force: 240 }],
    b_secret_m1: [{ type: 'bleed', chance: 0.65, duration: 3.0, dpsRatio: 0.18 }, { type: 'knockback', chance: 0.55, force: 260 }],
    b_m2_02: [{ type: 'bleed', chance: 0.55, duration: 2.8, dpsRatio: 0.15 }],
    b_m2_03: [{ type: 'slow', chance: 0.65, duration: 2.8 }],
    b_m3_01: [{ type: 'stun', chance: 0.35, duration: 0.9 }],
    b_m3_02: [{ type: 'knockback', chance: 0.55, force: 260 }],
    b_m3_03: [{ type: 'burn', chance: 0.50, duration: 2.8, dpsRatio: 0.15 }, { type: 'knockback', chance: 0.65, force: 280 }]
  },

  init() {
    console.log('[BattleModule] Ready');
  },

  getWalletCap(lv) {
    const bonus = DataHelper.getMachineBonuses();
    return 1000 + (lv - 1) * 750 + bonus.walletCapBonus;
  },

  getWalletIncome(lv) {
    const bonus = DataHelper.getMachineBonuses();
    return Math.round((45 + (lv - 1) * 28) * bonus.walletIncomeMult);
  },

  getWalletUpgradeCost(lv) {
    if (lv >= this.MAX_WALLET_LV) return 0;
    const bonus = DataHelper.getMachineBonuses();
    const baseCost = 180 + (lv - 1) * 160;
    return Math.max(60, Math.round(baseCost * bonus.walletCostMult));
  },

  preloadImage(entity, category) {
    const activeSkin = (category === 'unit' && typeof DataHelper !== 'undefined' && typeof DataHelper.getEquippedSkinForUnit === 'function')
      ? DataHelper.getEquippedSkinForUnit(entity.id)
      : null;
    const key = `${category}_${entity.id}_${activeSkin ? activeSkin.id : 'base'}`;
    if (this.imgCache[key]) return this.imgCache[key];

    const img = new Image();
    if (activeSkin && activeSkin.img) {
      img.onerror = () => {
        img.onerror = () => {
          img.onerror = null;
          img.src = AvatarHelper.buildSVG(entity, category);
        };
        img.src = typeof AvatarHelper.getBaseAssetPath === 'function'
          ? AvatarHelper.getBaseAssetPath(entity, category)
          : `assets/units/${entity.id}.png`;
      };
      img.src = activeSkin.img;
    } else {
      img.onerror = () => {
        img.onerror = null;
        img.src = AvatarHelper.buildSVG(entity, category);
      };
      img.src = AvatarHelper.getAssetPath(entity, category);
    }
    this.imgCache[key] = img;
    return img;
  },

  preloadSheet3x3(entity, isUnit = false) {
    const activeSkin = (isUnit && typeof DataHelper !== 'undefined' && typeof DataHelper.getEquippedSkinForUnit === 'function')
      ? DataHelper.getEquippedSkinForUnit(entity.id)
      : null;
    const key = activeSkin ? activeSkin.id : entity.id;
    if (this.sheet3x3Cache[key]) return this.sheet3x3Cache[key];

    const record = { img: new Image(), ready: false, layout: { cols: 3, rows: 3 } };
    record.img.onload = () => {
      const nw = record.img.naturalWidth;
      const nh = record.img.naturalHeight;
      if (nw >= 60 && nh >= 60) {
        record.ready = true;
        const ratio = nw / nh;
        if (Math.abs(ratio - 2.0) < 0.14) {
          record.layout = { cols: 6, rows: 3 };
        } else {
          record.layout = { cols: 3, rows: 3 };
        }
      }
    };
    record.img.onerror = () => {
      record.ready = false;
    };
    record.img.src = `assets/sheets/${key}.png`;
    this.sheet3x3Cache[key] = record;
    return record;
  },

  preloadTraitIcon(traitId) {
    if (!AvatarHelper.hasTraitIcon(traitId)) return null;
    if (this.traitIconCache[traitId]) return this.traitIconCache[traitId];

    const img = new Image();
    img.onerror = () => {
      img.onerror = null;
      img.src = AvatarHelper.buildTraitIconSVG(traitId);
    };
    img.src = AvatarHelper.getTraitIconPath(traitId);
    this.traitIconCache[traitId] = img;
    return img;
  },

  detectVfxLayout(img, unitId) {
    const cfg = this.VFX_CONFIG[unitId] || {};
    if (cfg.cols && cfg.rows) {
      return {
        cols: cfg.cols,
        rows: cfg.rows,
        frames: cfg.frames || (cfg.cols * cfg.rows)
      };
    }
    if (!img || !img.naturalWidth || !img.naturalHeight) {
      return { cols: 1, rows: 1, frames: 1 };
    }
    const nw = img.naturalWidth;
    const nh = img.naturalHeight;
    const ratio = nw / nh;

    // 1-Row Horizontal Strip (e.g. 4x1, 6x1, 8x1, 10x1, 12x1 square frames in a single row)
    if (ratio >= 1.75) {
      const cols = Math.max(2, Math.min(24, Math.round(ratio)));
      return { cols, rows: 1, frames: cols };
    }
    // Legacy 3x3 Square VFX Sheet
    if (Math.abs(ratio - 1.0) < 0.14 && nw >= 240 && nh >= 240) {
      return { cols: 3, rows: 3, frames: 9 };
    }
    return { cols: 1, rows: 1, frames: 1 };
  },

  buildFallbackVfxSVG(unitId) {
    let body = '';
    if (unitId === 'u_s01') {
      body = `
        <defs>
          <radialGradient id="hk" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="38%" stop-color="#fb923c"/>
            <stop offset="72%" stop-color="#9333ea"/>
            <stop offset="100%" stop-color="#581c87" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="100" cy="100" r="92" fill="url(#hk)"/>
        <circle cx="100" cy="100" r="56" fill="none" stroke="#fef08a" stroke-width="5" stroke-dasharray="18 10"/>
      `;
    } else if (unitId === 'u_m01') {
      body = `
        <defs>
          <linearGradient id="fb" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#a855f7" stop-opacity="0.2"/>
            <stop offset="25%" stop-color="#e879f9"/>
            <stop offset="100%" stop-color="#ffffff"/>
          </linearGradient>
        </defs>
        <rect x="4" y="64" width="192" height="72" rx="36" fill="url(#fb)" opacity="0.55"/>
        <rect x="10" y="84" width="184" height="32" rx="16" fill="#ffffff"/>
      `;
    } else if (unitId === 'u_m02') {
      body = `
        <path d="M100 16 Q142 74 128 134 Q158 98 164 152 Q144 188 100 190 Q56 188 36 152 Q42 98 72 134 Q58 74 100 16 Z" fill="#09090b" stroke="#ef4444" stroke-width="8" stroke-linejoin="round"/>
        <path d="M100 62 Q122 108 114 166 Q100 176 86 166 Q78 108 100 62 Z" fill="#dc2626" opacity="0.85"/>
      `;
    } else if (unitId === 'u_m03') {
      body = `
        <polygon points="118,8 62,92 104,96 72,192 146,84 104,80" fill="#e0f2fe" stroke="#38bdf8" stroke-width="10" stroke-linejoin="round"/>
      `;
    } else if (unitId.startsWith('b_')) {
      const cfg = this.VFX_CONFIG[unitId] || { color: '#ef4444', accent: '#facc15', mode: 'smash_blast' };
      if (cfg.mode === 'beam') {
        body = `
          <defs>
            <linearGradient id="bb" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="${cfg.color}" stop-opacity="0.25"/>
              <stop offset="30%" stop-color="${cfg.color}"/>
              <stop offset="100%" stop-color="#ffffff"/>
            </linearGradient>
          </defs>
          <rect x="4" y="60" width="192" height="80" rx="40" fill="url(#bb)" opacity="0.65"/>
          <rect x="10" y="82" width="184" height="36" rx="18" fill="#ffffff"/>
        `;
      } else {
        body = `
          <defs>
            <radialGradient id="bs" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#ffffff"/>
              <stop offset="40%" stop-color="${cfg.accent}"/>
              <stop offset="75%" stop-color="${cfg.color}"/>
              <stop offset="100%" stop-color="${cfg.color}" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <circle cx="100" cy="100" r="92" fill="url(#bs)"/>
        `;
      }
    } else {
      body = `
        <defs>
          <radialGradient id="sm" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="40%" stop-color="#fef08a"/>
            <stop offset="75%" stop-color="#f97316"/>
            <stop offset="100%" stop-color="#dc2626" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="100" cy="100" r="94" fill="url(#sm)"/>
        <polygon points="100,10 116,66 174,42 136,88 192,108 134,122 162,174 108,140 88,192 80,136 24,158 64,112 10,88 68,78 44,28 90,64" fill="#fef08a" opacity="0.8"/>
      `;
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${body}</svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  },

  isHighTierVfxId(unitId) {
    if (!unitId) return false;
    return unitId.startsWith('b_') || unitId.startsWith('u_m') || unitId.startsWith('u_s');
  },

  preloadVfxImage(unitId) {
    if (!unitId || !this.VFX_CONFIG[unitId]) return null;
    if (this.vfxImgCache[unitId]) return this.vfxImgCache[unitId];

    // Boss Secret Mihark shares the exact same VFX file as Mythical Mihark (vfx_u_m06.png)
    const fileId = unitId === 'b_secret_m1' ? 'u_m06' : unitId;
    const useSvgFallback = this.isHighTierVfxId(unitId);
    const record = {
      img: new Image(),
      ready: false,
      cols: 1,
      rows: 1,
      frames: 1,
      isSheet: false,
      isFallback: false
    };
    const candidates = [
      `assets/vfx/vfx_${fileId}.png`,
      `assets/vfx/vfx_${fileId}.webp`,
      `assets/vfx/vfx_${fileId}.jpg`,
      `assets/vfx/vfx_${fileId}.jpeg`
    ];
    let idx = 0;

    record.img.onload = () => {
      if (!record.isFallback && record.img.naturalWidth > 0 && record.img.naturalHeight > 0) {
        const layout = this.detectVfxLayout(record.img, unitId);
        record.cols = layout.cols;
        record.rows = layout.rows;
        record.frames = layout.frames;
        record.isSheet = layout.frames > 1;
        record.ready = true;
      }
    };
    record.img.onerror = () => {
      idx++;
      if (idx < candidates.length) {
        record.img.src = candidates[idx];
      } else {
        record.img.onerror = null;
        record.isFallback = true;
        record.cols = 1;
        record.rows = 1;
        record.frames = 1;
        record.isSheet = false;
        if (useSvgFallback) {
          record.ready = true;
          record.img.src = this.buildFallbackVfxSVG(unitId);
        } else {
          // Common/Rare/Epic/Legend without custom VFX asset yet -> fall back cleanly to Battle Cats smoke
          record.ready = false;
        }
      }
    };
    record.img.src = candidates[0];
    this.vfxImgCache[unitId] = record;
    return record;
  },

  preloadMapBg(mapId) {
    if (!mapId) return null;
    if (this.bgImgCache[mapId]) return this.bgImgCache[mapId];

    const record = { img: new Image(), ready: false };
    const candidates = [
      `assets/backgrounds/bg_${mapId}.png`,
      `assets/backgrounds/bg_${mapId}.jpg`,
      `assets/backgrounds/bg_${mapId}.jpeg`,
      `assets/backgrounds/bg_${mapId}.webp`,
      `assets/backgrounds/${mapId}.png`,
      `assets/backgrounds/${mapId}.jpg`,
      `assets/backgrounds/${mapId}.webp`
    ];
    let idx = 0;

    record.img.onload = () => {
      if (record.img.naturalWidth > 0 && record.img.naturalHeight > 0) {
        record.ready = true;
      }
    };
    record.img.onerror = () => {
      idx++;
      if (idx < candidates.length) {
        record.img.src = candidates[idx];
      } else {
        record.img.onerror = null;
        record.ready = false;
      }
    };
    record.img.src = candidates[0];
    this.bgImgCache[mapId] = record;
    return record;
  },

  preloadBaseImg(baseName) {
    if (!baseName) return null;
    if (this.baseImgCache[baseName]) return this.baseImgCache[baseName];

    const record = { img: new Image(), ready: false };
    const candidates = [
      `assets/base/${baseName}.png`,
      `assets/base/${baseName}.webp`,
      `assets/base/${baseName}.jpg`,
      `assets/base/${baseName}.jpeg`
    ];
    let idx = 0;

    record.img.onload = () => {
      if (record.img.naturalWidth > 0 && record.img.naturalHeight > 0) {
        record.ready = true;
      }
    };
    record.img.onerror = () => {
      idx++;
      if (idx < candidates.length) {
        record.img.src = candidates[idx];
      } else {
        record.img.onerror = null;
        record.ready = false;
      }
    };
    record.img.src = candidates[0];
    this.baseImgCache[baseName] = record;
    return record;
  },

  startStoryStage(map, stageNum, opts = {}) {
    this.stop(true);
    this.battleMode = 'story';
    this.challengeCfg = null;
    this.legendCfg = null;
    this.legendBossQueue = [];
    this.map = map;
    this.stageNum = stageNum;
    this.active = true;
    this.paused = false;
    this.showMenuWarn = false;
    this.resultState = null;
    this.lastReward = null;
    this.baseExplosion = null;

    const mapIndex = map.id === 'm1' ? 0 : map.id === 'm2' ? 1 : 2;
    const isBoss = stageNum % 10 === 0;
    const scale = Math.pow(1.18, mapIndex * 12 + (stageNum - 1));
    const mBonus = DataHelper.getMachineBonuses();

    this.catBaseMaxHp = 3500 + mapIndex * 2500 + mBonus.baseHpBonus;
    this.catBaseHp = this.catBaseMaxHp;
    this.enemyBaseMaxHp = Math.round((6500 + stageNum * 1400) * Math.pow(2.6, mapIndex) * (isBoss ? 2.2 : 1));
    this.enemyBaseHp = this.enemyBaseMaxHp;

    const useSpeed3x = !!opts.useSpeed3x;
    const useSpeed2x = !useSpeed3x && (opts.useSpeed2x !== undefined ? !!opts.useSpeed2x : !!PlayerState.battleSettings.speed2x);
    const useMaxLv = !!opts.useMaxLv;

    this.has3xUnlocked = useSpeed3x;
    this.speedMult = useSpeed3x ? 3 : (useSpeed2x ? 2 : 1);
    this.usedMaxLv = useMaxLv;
    this.useGoldHunter = !!opts.useGoldHunter;
    this.walletLv = useMaxLv ? this.MAX_WALLET_LV : 1;
    this.battleYen = useMaxLv ? this.getWalletCap(this.MAX_WALLET_LV) : 320;

    this.allies = [];
    this.enemies = [];
    this.floats = [];
    this.particles = [];
    this.runDust = [];
    this.smokePuffs = [];
    this.debris = [];
    this.shockwaves = [];
    this.vfxEffects = [];
    this.tornadoZones = [];
    this.souls = [];
    this.cooldowns = {};
    this.maxCooldowns = {};
    this.readyFlash = {};
    this.shakeTimer = 0;
    this.shakeMag = 0;

    this.elapsed = 0;
    this.spawnTimer = 3.5;
    this.waveIndex = 0;
    this.wavePending = 0;
    this.waveSubTimer = 0;
    this.bossSpawned = false;
    this.bossBannerTimer = 0;
    this.bossEntity = isBoss ? DataHelper.getBoss(map.bosses[stageNum]) : null;
    this.stageScale = scale;

    PlayerState.deck.forEach(uid => {
      const inv = PlayerState.inventory.find(i => i.uid === uid);
      if (inv) {
        const u = DataHelper.getUnit(inv.unitId);
        const stats = DataHelper.getUnitStats(inv);
        this.maxCooldowns[uid] = stats.cooldown;
        this.preloadImage(u, 'unit');
        this.preloadSheet3x3(u, true);
        this.preloadVfxImage(u.id);
      }
    });
    ENEMY_LIST.filter(e => e.map === map.name).forEach(e => {
      this.preloadImage(e, 'enemy');
      this.preloadSheet3x3(e);
    });
    if (this.bossEntity) {
      this.preloadImage(this.bossEntity, 'boss');
      this.preloadSheet3x3(this.bossEntity);
      this.preloadVfxImage(this.bossEntity.id);
    }
    AvatarHelper.SPECIAL_TRAIT_IDS.forEach(tid => this.preloadTraitIcon(tid));
    if (map && map.id) {
      this.preloadMapBg(map.id);
      this.preloadBaseImg(`e_base_${map.id}`);
    }
    this.preloadBaseImg(PlayerState.equippedBase || 'free_base');

    if (typeof MusicManager !== 'undefined') {
      const storyTrack = `story${mapIndex + 1}`;
      MusicManager.playMode(storyTrack, ['story', 'story1', 'battle']);
    }

    UI.switchTab('battle', true);
  },

  startLegendStage(legendCfg, map, opts = {}) {
    this.stop(true);
    this.battleMode = 'legend';
    this.challengeCfg = null;
    this.legendCfg = legendCfg;
    this.map = map;
    this.stageNum = 30;
    this.active = true;
    this.paused = false;
    this.showMenuWarn = false;
    this.resultState = null;
    this.lastReward = null;
    this.baseExplosion = null;

    const mapIndex = map.id === 'm1' ? 0 : map.id === 'm2' ? 1 : 2;
    const mBonus = DataHelper.getMachineBonuses();

    // Weekly Challenge Extreme scaling
    this.catBaseMaxHp = 3500 + mapIndex * 2500 + mBonus.baseHpBonus;
    this.catBaseHp = this.catBaseMaxHp;
    this.enemyBaseMaxHp = Math.round((6500 + 30 * 1400) * Math.pow(2.6, mapIndex) * 2.2 * 45.0);
    this.enemyBaseHp = this.enemyBaseMaxHp;

    const useSpeed3x = !!opts.useSpeed3x;
    const useSpeed2x = !useSpeed3x && (opts.useSpeed2x !== undefined ? !!opts.useSpeed2x : !!PlayerState.battleSettings.speed2x);
    const useMaxLv = !!opts.useMaxLv;

    this.has3xUnlocked = useSpeed3x;
    this.usedMaxLv = useMaxLv;
    this.useGoldHunter = false;
    this.speedMult = useSpeed3x ? 3 : (useSpeed2x ? 2 : 1);
    this.walletLv = useMaxLv ? this.MAX_WALLET_LV : 1;
    this.battleYen = useMaxLv ? this.getWalletCap(this.MAX_WALLET_LV) : 320;

    this.allies = [];
    this.enemies = [];
    this.floats = [];
    this.particles = [];
    this.runDust = [];
    this.smokePuffs = [];
    this.debris = [];
    this.shockwaves = [];
    this.vfxEffects = [];
    this.tornadoZones = [];
    this.souls = [];
    this.cooldowns = {};
    this.maxCooldowns = {};
    this.readyFlash = {};
    this.shakeTimer = 0;
    this.shakeMag = 0;

    this.elapsed = 0;
    this.spawnTimer = 2.0; // Boss 1 spawns quickly, then Boss 2 & Boss 3
    this.waveIndex = 0;
    this.wavePending = 0;
    this.waveSubTimer = 0;
    this.bossSpawned = true; // Handled exclusively by legendBossQueue
    this.bossBannerTimer = 0;
    this.bossEntity = null;
    this.legendBossQueue = [10, 20, 30]
      .map(k => DataHelper.getBoss(map.bosses[k]))
      .filter(Boolean);

    PlayerState.deck.forEach(uid => {
      const inv = PlayerState.inventory.find(i => i.uid === uid);
      if (inv) {
        const u = DataHelper.getUnit(inv.unitId);
        const stats = DataHelper.getUnitStats(inv);
        this.maxCooldowns[uid] = stats.cooldown;
        this.preloadImage(u, 'unit');
        this.preloadSheet3x3(u, true);
        this.preloadVfxImage(u.id);
      }
    });
    this.legendBossQueue.forEach(b => {
      this.preloadImage(b, 'boss');
      this.preloadSheet3x3(b);
      this.preloadVfxImage(b.id);
    });
    AvatarHelper.SPECIAL_TRAIT_IDS.forEach(tid => this.preloadTraitIcon(tid));
    if (map && map.id) {
      this.preloadMapBg(map.id);
      this.preloadBaseImg(`e_base_${map.id}`);
    }
    this.preloadBaseImg(PlayerState.equippedBase || 'free_base');

    if (typeof MusicManager !== 'undefined') {
      const storyTrack = `story${mapIndex + 1}`;
      MusicManager.playMode('legend', ['legend_stage', 'challenge', storyTrack, 'story1', 'battle', 'story']);
    }

    UI.switchTab('battle', true);
  },

  startChallenge(tier, map, stageNum, bucket, opts = {}) {
    this.stop(true);
    this.battleMode = 'challenge';
    this.challengeCfg = { tier, map, stageNum, bucket };
    this.legendCfg = null;
    this.legendBossQueue = [];
    this.map = map;
    this.stageNum = stageNum;
    this.active = true;
    this.paused = false;
    this.showMenuWarn = false;
    this.resultState = null;
    this.lastReward = null;
    this.baseExplosion = null;

    const mapIndex = map.id === 'm1' ? 0 : map.id === 'm2' ? 1 : 2;
    const isBoss = stageNum % 10 === 0 || !!(tier.scaling && tier.scaling.forceBoss);
    const scale = Math.pow(1.18, mapIndex * 12 + (stageNum - 1));
    const mBonus = DataHelper.getMachineBonuses();
    const baseHpMult = (tier.scaling && tier.scaling.baseHpMult) ? tier.scaling.baseHpMult : 1;

    this.catBaseMaxHp = 3500 + mapIndex * 2500 + mBonus.baseHpBonus;
    this.catBaseHp = this.catBaseMaxHp;
    this.enemyBaseMaxHp = Math.round((6500 + stageNum * 1400) * Math.pow(2.6, mapIndex) * (isBoss ? 2.2 : 1) * baseHpMult);
    this.enemyBaseHp = this.enemyBaseMaxHp;

    const useSpeed3x = !!opts.useSpeed3x;
    const useSpeed2x = !useSpeed3x && (opts.useSpeed2x !== undefined ? !!opts.useSpeed2x : !!PlayerState.battleSettings.speed2x);
    const useMaxLv = !!opts.useMaxLv;

    this.has3xUnlocked = useSpeed3x;
    this.speedMult = useSpeed3x ? 3 : (useSpeed2x ? 2 : 1);
    this.usedMaxLv = useMaxLv;
    this.useGoldHunter = false;
    this.walletLv = useMaxLv ? this.MAX_WALLET_LV : 1;
    this.battleYen = useMaxLv ? this.getWalletCap(this.MAX_WALLET_LV) : 320;

    this.allies = [];
    this.enemies = [];
    this.floats = [];
    this.particles = [];
    this.runDust = [];
    this.smokePuffs = [];
    this.debris = [];
    this.shockwaves = [];
    this.vfxEffects = [];
    this.tornadoZones = [];
    this.souls = [];
    this.cooldowns = {};
    this.maxCooldowns = {};
    this.readyFlash = {};
    this.shakeTimer = 0;
    this.shakeMag = 0;

    this.elapsed = 0;
    this.spawnTimer = 3.0;
    this.waveIndex = 0;
    this.wavePending = 0;
    this.waveSubTimer = 0;
    this.bossSpawned = false;
    this.bossBannerTimer = 0;

    let bossId = null;
    if (isBoss && map && map.bosses) {
      const bossKey = map.bosses[stageNum] ? stageNum : (stageNum <= 10 ? 10 : stageNum <= 20 ? 20 : 30);
      bossId = map.bosses[bossKey];
    }
    this.bossEntity = bossId ? DataHelper.getBoss(bossId) : null;
    this.stageScale = scale;

    PlayerState.deck.forEach(uid => {
      const inv = PlayerState.inventory.find(i => i.uid === uid);
      if (inv) {
        const u = DataHelper.getUnit(inv.unitId);
        const stats = DataHelper.getUnitStats(inv);
        this.maxCooldowns[uid] = stats.cooldown;
        this.preloadImage(u, 'unit');
        this.preloadSheet3x3(u, true);
        this.preloadVfxImage(u.id);
      }
    });
    ENEMY_LIST.filter(e => e.map === map.name).forEach(e => {
      this.preloadImage(e, 'enemy');
      this.preloadSheet3x3(e);
    });
    if (this.bossEntity) {
      this.preloadImage(this.bossEntity, 'boss');
      this.preloadSheet3x3(this.bossEntity);
      this.preloadVfxImage(this.bossEntity.id);
    }
    AvatarHelper.SPECIAL_TRAIT_IDS.forEach(tid => this.preloadTraitIcon(tid));
    if (map && map.id) {
      this.preloadMapBg(map.id);
      this.preloadBaseImg(`e_base_${map.id}`);
    }
    this.preloadBaseImg(PlayerState.equippedBase || 'free_base');

    if (typeof QuestModule !== 'undefined') {
      QuestModule.track('challengesPlayed', 1);
    }

    if (typeof MusicManager !== 'undefined') {
      const storyTrack = `story${mapIndex + 1}`;
      MusicManager.playMode('challenge', [storyTrack, 'story1', 'battle', 'story']);
    }

    UI.switchTab('battle', true);
  },

  // Keeps all active boosters from the previous Stage 30 run & resets all unit cooldowns to 0s immediately.
  playSecretMiharkCinematic(map, opts = {}) {
    if (this._secretCinActive) return;
    this._secretCinActive = true;
    this._secretCinArgs = { map, opts };
    this._secretCinTimers.forEach(t => clearTimeout(t));
    this._secretCinTimers = [];

    if (!document.getElementById('secret-cinematic-styles')) {
      const style = document.createElement('style');
      style.id = 'secret-cinematic-styles';
      style.textContent = `
        @keyframes scSlashTear {
          0%   { transform: translate(-50%, -50%) rotate(-16deg) scaleX(0); opacity: 0; }
          18%  { transform: translate(-50%, -50%) rotate(-16deg) scaleX(1.15); opacity: 1; }
          70%  { transform: translate(-50%, -50%) rotate(-16deg) scaleX(1.25) scaleY(2.2); opacity: 0.95; }
          100% { transform: translate(-50%, -50%) rotate(-16deg) scaleX(1.3) scaleY(0.1); opacity: 0; }
        }
        @keyframes scEmeraldFlash {
          0%   { opacity: 0; }
          25%  { opacity: 0.95; }
          100% { opacity: 0; }
        }
        @keyframes scMiharkPop {
          0%   { opacity: 0; transform: scale(0.68) translateY(18px); }
          65%  { opacity: 1; transform: scale(1.05) translateY(-2px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes scWarnPulse {
          0%, 100% { opacity: 0.65; transform: scale(0.98); }
          50%      { opacity: 1; transform: scale(1.03); }
        }
        .sc-slash-tear    { animation: scSlashTear 0.85s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .sc-emerald-flash { animation: scEmeraldFlash 0.72s ease-out forwards; }
        .sc-mihark-pop    { animation: scMiharkPop 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .sc-warn-pulse    { animation: scWarnPulse 0.75s ease-in-out infinite; }
      `;
      document.head.appendChild(style);
    }

    this.stop(true);
    this.paused = true;
    this.resultState = null;
    if (typeof SoundFX !== 'undefined') SoundFX.play('boss');

    const renderPhase = (phase) => {
      const old = document.getElementById('secret-mihark-cinematic');
      if (old) old.remove();

      const overlay = document.createElement('div');
      overlay.id = 'secret-mihark-cinematic';
      overlay.className = 'fixed inset-0 z-[220] bg-black flex flex-col items-center justify-center overflow-hidden select-none';

      const miharkUnit =
        (typeof DataHelper !== 'undefined' && (DataHelper.getUnit('u_m06') || DataHelper.getBoss('b_secret_m1'))) ||
        { id: 'u_m06', name: 'Mihark', rarity: 'Mythical', img: 'assets/units/u_m06.png' };

      if (phase === 'warning') {
        overlay.innerHTML = `
          <div class="absolute inset-0 pointer-events-none"
               style="background: radial-gradient(circle, rgba(16,185,129,0.22) 0%, rgba(2,6,23,0.98) 72%);"></div>
          <div class="relative z-10 flex flex-col items-center text-center px-6 sc-warn-pulse">
            <div class="px-5 py-1.5 rounded-full bg-emerald-950/90 border-2 border-emerald-400/80 text-emerald-300 text-xs font-extrabold uppercase tracking-[0.3em] mb-4">
              ⚠ SECRET ANOMALY DETECTED ⚠
            </div>
            <div class="font-game text-3xl sm:text-5xl font-bold italic uppercase tracking-wider text-white">
              A SHADOW APPROACHES...
            </div>
            <div class="text-xs sm:text-sm font-extrabold uppercase tracking-[0.25em] text-emerald-300/80 mt-3">
              STAGE 30 CLEARED • HIDDEN CHALLENGER AWAKENING
            </div>
          </div>
        `;
      } else if (phase === 'slash') {
        overlay.innerHTML = `
          <div class="evo-stage-shake relative w-full h-full flex items-center justify-center overflow-hidden"
               style="background: radial-gradient(circle, rgba(16,185,129,0.42) 0%, rgba(2,6,23,0.98) 75%);">
            <div class="sc-slash-tear absolute top-1/2 left-1/2 w-[150vw] h-16 sm:h-24 pointer-events-none"
                 style="background: linear-gradient(90deg, transparent 0%, #10b981 18%, #ffffff 50%, #34d399 82%, transparent 100%);
                        box-shadow: 0 0 60px #10b981, 0 0 120px #34d399;"></div>
            <div class="sc-slash-tear absolute top-1/2 left-1/2 w-[140vw] h-5 pointer-events-none"
                 style="background: linear-gradient(90deg, transparent 0%, #ffffff 30%, #ffffff 70%, transparent 100%);
                        box-shadow: 0 0 36px #ffffff; animation-delay: 0.06s;"></div>
          </div>
          <div class="sc-emerald-flash fixed inset-0 pointer-events-none"
               style="background: radial-gradient(circle, #ffffff 0%, #a7f3d0 45%, #10b981 100%);"></div>
        `;
      } else {
        const spriteHTML = (typeof AvatarHelper !== 'undefined' && typeof AvatarHelper.renderImg === 'function')
          ? AvatarHelper.renderImg(miharkUnit, 'unit', 'w-44 h-44 sm:w-52 sm:h-52')
          : `<img src="assets/units/u_m06.png" class="w-44 h-44 object-contain" alt="Mihark" />`;

        overlay.onclick = () => this.finishSecretMiharkCinematic();
        overlay.className += ' cursor-pointer';
        overlay.innerHTML = `
          <div class="evo-stage-shake relative w-full h-full flex flex-col items-center justify-center p-6 overflow-hidden"
               style="background: radial-gradient(circle, rgba(16,185,129,0.5) 0%, rgba(6,78,59,0.65) 38%, rgba(2,6,23,0.98) 80%);">
            <div class="sunburst-spin fixed w-[860px] h-[860px] rounded-full pointer-events-none opacity-30"
                 style="background: repeating-conic-gradient(from 0deg, #10b981 0deg 8deg, #34d399 8deg 12deg, transparent 12deg 24deg);"></div>
            <div class="shockwave-ring fixed w-44 h-44 rounded-full pointer-events-none"
                 style="border: 10px solid #10b981;"></div>
            <div class="shockwave-ring fixed w-44 h-44 rounded-full pointer-events-none"
                 style="border: 6px solid #a7f3d0; animation-delay: 0.14s;"></div>

            <div class="sc-mihark-pop relative z-20 flex flex-col items-center text-center max-w-xl">
              <div class="px-5 py-1 rounded-full bg-slate-950/90 border-2 border-emerald-400 text-emerald-300 text-xs font-extrabold uppercase tracking-[0.28em] mb-3">
                ⚔ SECRET STAGE UNLOCKED ⚔
              </div>
              <div class="relative flex items-center justify-center my-1">
                ${spriteHTML}
              </div>
              <div class="font-game text-5xl sm:text-6xl font-bold italic uppercase tracking-wider text-emerald-300">
                MIHARK
              </div>
              <div class="text-xs sm:text-sm font-extrabold uppercase tracking-widest text-emerald-100/90 mt-1">
                The World's Greatest Swordsman Challenges You!
              </div>
              <div class="mt-3 flex flex-wrap items-center justify-center gap-2 text-[11px] font-extrabold">
                <span class="px-3 py-1 rounded-xl bg-slate-950/85 border border-emerald-400/60 text-emerald-300">⚡ All Unit Cooldowns Reset</span>
                <span class="px-3 py-1 rounded-xl bg-slate-950/85 border border-amber-400/60 text-amber-300">🔥 Boosters Preserved</span>
              </div>
              <button onclick="event.stopPropagation(); BattleModule.finishSecretMiharkCinematic();"
                      class="mt-5 px-7 py-2.5 rounded-xl bg-emerald-500/25 hover:bg-emerald-500/40 border-2 border-emerald-300 text-white font-game text-sm uppercase tracking-widest transition animate-pulse cursor-pointer">
                ENTER BATTLE ▶
              </button>
            </div>
          </div>
          <div class="evo-flash-out fixed inset-0 z-50 pointer-events-none"
               style="background: radial-gradient(circle, #ffffff 0%, #a7f3d0 50%, #10b981 100%);"></div>
        `;
      }
      document.body.appendChild(overlay);
    };

    renderPhase('warning');
    this._secretCinTimers.push(setTimeout(() => {
      if (!this._secretCinActive) return;
      if (typeof SoundFX !== 'undefined') {
        SoundFX.play('wave');
        SoundFX.play('secret');
      }
      renderPhase('slash');
    }, 1050));

    this._secretCinTimers.push(setTimeout(() => {
      if (!this._secretCinActive) return;
      renderPhase('reveal');
    }, 1780));

    this._secretCinTimers.push(setTimeout(() => {
      if (!this._secretCinActive) return;
      this.finishSecretMiharkCinematic();
    }, 4400));
  },

  finishSecretMiharkCinematic() {
    if (!this._secretCinActive) return;
    const args = this._secretCinArgs || {};
    this._secretCinActive = false;
    this._secretCinArgs = null;
    this._secretCinTimers.forEach(t => clearTimeout(t));
    this._secretCinTimers = [];
    const old = document.getElementById('secret-mihark-cinematic');
    if (old) old.remove();
    this.startSecretMiharkStage(args.map, { ...(args.opts || {}), _skipCinematic: true });
  },

  startSecretMiharkStage(map, opts = {}) {
    if (!opts || !opts._skipCinematic) {
      this.playSecretMiharkCinematic(map, opts);
      return;
    }
    this.stop(true);
    this.battleMode = 'secret';
    this.challengeCfg = null;
    this.legendCfg = null;
    this.legendBossQueue = [];
    this.secretTriggered = false;
    this.map = map || StoryModule.maps[0];
    this.stageNum = 30;
    this.active = true;
    this.paused = false;
    this.showMenuWarn = false;
    this.resultState = null;
    this.lastReward = null;
    this.baseExplosion = null;

    const mBonus = DataHelper.getMachineBonuses();
    this.catBaseMaxHp = 4500 + mBonus.baseHpBonus;
    this.catBaseHp = this.catBaseMaxHp;
    this.enemyBaseMaxHp = 65000;
    this.enemyBaseHp = this.enemyBaseMaxHp;

    // Preserve boosters from the previous Stage 30 run (3x Speed, 2x Speed, Max Lv, Gold Hunter)
    const useSpeed3x = !!opts.useSpeed3x;
    const useSpeed2x = !useSpeed3x && (opts.useSpeed2x !== undefined ? !!opts.useSpeed2x : !!PlayerState.battleSettings.speed2x);
    const useMaxLv = !!opts.useMaxLv;

    this.has3xUnlocked = useSpeed3x;
    this.speedMult = opts.speedMult || (useSpeed3x ? 3 : (useSpeed2x ? 2 : 1));
    this.usedMaxLv = useMaxLv;
    this.useGoldHunter = !!opts.useGoldHunter;
    this.walletLv = useMaxLv ? this.MAX_WALLET_LV : 1;
    this.battleYen = useMaxLv ? this.getWalletCap(this.MAX_WALLET_LV) : 450;

    this.allies = [];
    this.enemies = [];
    this.floats = [];
    this.particles = [];
    this.runDust = [];
    this.smokePuffs = [];
    this.debris = [];
    this.shockwaves = [];
    this.vfxEffects = [];
    this.tornadoZones = [];
    this.souls = [];
    this.cooldowns = {};
    this.maxCooldowns = {};
    this.readyFlash = {};
    this.shakeTimer = 0;
    this.shakeMag = 0;

    this.elapsed = 0;
    this.spawnTimer = 2.4;
    this.waveIndex = 0;
    this.wavePending = 0;
    this.waveSubTimer = 0;
    this.bossSpawned = false;
    this.bossBannerTimer = 2.8;
    this.bossEntity = DataHelper.getBoss('b_secret_m1') || {
      id: 'b_secret_m1',
      name: 'Mihark (Secret)',
      map: 'Map 1: New Sea',
      hp: 26000,
      atk: 380,
      range: 115,
      waveRange: 440,
      speed: 16,
      isRaid: true,
      rewardYen: 1800,
      rewardExp: 1500,
      img: 'assets/units/u_m06.png'
    };

    // Reset ALL unit cooldowns to 0s immediately so every unit is ready to deploy!
    PlayerState.deck.forEach(uid => {
      const inv = PlayerState.inventory.find(i => i.uid === uid);
      if (inv) {
        const u = DataHelper.getUnit(inv.unitId);
        const stats = DataHelper.getUnitStats(inv);
        this.cooldowns[uid] = 0;
        this.maxCooldowns[uid] = stats.cooldown;
        this.readyFlash[uid] = 0.6;
        this.preloadImage(u, 'unit');
        this.preloadSheet3x3(u, true);
        this.preloadVfxImage(u.id);
      }
    });
    if (this.bossEntity) {
      this.preloadImage(this.bossEntity, 'boss');
      this.preloadSheet3x3(this.bossEntity);
      this.preloadVfxImage(this.bossEntity.id);
    }
    AvatarHelper.SPECIAL_TRAIT_IDS.forEach(tid => this.preloadTraitIcon(tid));
    if (this.map && this.map.id) {
      this.preloadMapBg(this.map.id);
      this.preloadBaseImg(`e_base_${this.map.id}`);
    }
    this.preloadBaseImg(PlayerState.equippedBase || 'free_base');

    if (typeof MusicManager !== 'undefined') {
      MusicManager.playMode('secret', ['secret_mihark', 'mihark', 'legend', 'story1', 'battle', 'story']);
    }

    UI.switchTab('battle', true);
    UI.showToast('⚡ SECRET STAGE TRIGGERED! Boosters kept & All Cooldowns Reset!', 'warn', 3200);
  },

  grantSecretMiharkReward() {
    const unit = DataHelper.getUnit('u_m06');
    if (!unit) return { isSecret: true, yen: 500, exp: 2500 };

    if (typeof DataHelper.markUnitDiscovered === 'function') {
      DataHelper.markUnitDiscovered(unit.id);
    }

    PlayerState.yen += 500;
    PlayerState.exp += 2500;

    const existing = PlayerState.inventory.find(i => i.unitId === unit.id);
    let unitDrop = null;

    if (existing) {
      const maxPlus = typeof UserRank !== 'undefined' ? UserRank.getMaxPlusLevel(unit.rarity) : 100;
      const curPlus = existing.plusLv || 0;
      if (curPlus < maxPlus) {
        existing.plusLv = curPlus + 1;
        unitDrop = { unit, status: 'PLUS', levelLabel: DataHelper.formatLevel(existing), tokenGain: 0 };
      } else {
        const tokenGain = RARITY_TOKEN_REWARD[unit.rarity] || 350;
        PlayerState.tokens += tokenGain;
        unitDrop = { unit, status: 'TOKEN', levelLabel: DataHelper.formatLevel(existing), tokenGain };
      }
    } else {
      const newUid = 'inv_' + Date.now() + '_' + Math.floor(Math.random() * 100000);
      PlayerState.inventory.push({
        uid: newUid,
        unitId: unit.id,
        level: 1,
        plusLv: 0,
        traitId: 't_none',
        isEvo: false
      });
      unitDrop = { unit, status: 'NEW', levelLabel: 'Lv.1', tokenGain: 0 };
    }

    UI.renderHUD();
    return {
      isSecret: true,
      yen: 500,
      exp: 2500,
      rerolls: 0,
      unitDrop
    };
  },

  toggleSpeed() {
    if (this.has3xUnlocked) {
      this.speedMult = this.speedMult === 1 ? 2 : this.speedMult === 2 ? 3 : 1;
    } else {
      this.speedMult = this.speedMult === 1 ? 2 : 1;
    }
    if (typeof SoundFX !== 'undefined') SoundFX.play('click');
    this.syncControlsDOM();
  },

  toggleFullscreen() {
    const el = document.documentElement;
    if (!document.fullscreenElement) {
      if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  },

  mountCanvas() {
    this.lastTs = 0;
    this.rafId = requestAnimationFrame((ts) => this.loop(ts));
  },

  stop(keepMusic = false) {
    this.active = false;
    this.deckStatsCache = {};
    this.domSyncTimer = 0;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (!keepMusic && typeof MusicManager !== 'undefined' && (!this.resultState || typeof UI === 'undefined' || UI.currentTab === 'battle')) {
      MusicManager.playMode('menu');
    }
  },

  getDeckUnitCost(uid) {
    if (this.deckStatsCache[uid] !== undefined) return this.deckStatsCache[uid];
    const inv = PlayerState.inventory.find(i => i.uid === uid);
    if (!inv) return 0;
    const stats = DataHelper.getUnitStats(inv);
    this.deckStatsCache[uid] = stats.cost;
    return stats.cost;
  },

  openMenuWarning() {
    if (this.resultState) {
      this.exitToStory();
      return;
    }
    this.paused = true;
    this.showMenuWarn = true;
    const modal = document.getElementById('battle-menu-warning');
    if (modal) modal.classList.remove('hidden');
  },

  closeMenuWarning() {
    this.showMenuWarn = false;
    this.paused = false;
    this.lastTs = 0;
    const modal = document.getElementById('battle-menu-warning');
    if (modal) modal.classList.add('hidden');
  },

  upgradeWallet() {
    if (this.paused || this.resultState || this.baseExplosion || this.walletLv >= this.MAX_WALLET_LV) return;
    const cost = this.getWalletUpgradeCost(this.walletLv);
    if (this.battleYen < cost) return;
    this.battleYen -= cost;
    this.walletLv += 1;
    if (typeof SoundFX !== 'undefined') SoundFX.play('wallet');
    this.addFloat(this.CAT_BASE_X, this.GROUND_Y - 120, `WALLET LV.${this.walletLv}!`, '#facc15');
    this.syncControlsDOM();
  },

  deployUnit(uid) {
    if (this.paused || this.resultState || this.baseExplosion) return;
    if ((this.cooldowns[uid] || 0) > 0) return;

    const inv = PlayerState.inventory.find(i => i.uid === uid);
    if (!inv) return;
    const base = DataHelper.getUnit(inv.unitId);
    const stats = DataHelper.getUnitStats(inv);
    const trait = DataHelper.getTrait(inv.traitId);

    if (this.battleYen < stats.cost) return;

    if (trait.maxSpawn === 1 && this.allies.some(a => a.uid === uid)) {
      if (typeof SoundFX !== 'undefined') SoundFX.play('error');
      this.addFloat(this.CAT_BASE_X + 30, this.GROUND_Y - 90, 'MONARCH LIMIT (1)!', '#ef4444');
      return;
    }

    this.battleYen -= stats.cost;
    this.cooldowns[uid] = stats.cooldown;
    this.maxCooldowns[uid] = stats.cooldown;
    if (typeof SoundFX !== 'undefined') SoundFX.play('deploy');

    const sz = base.rarity === 'Secret'
      ? 156
      : base.rarity === 'Mythical'
        ? 142
        : base.rarity === 'Exclusive'
          ? 132
          : base.rarity === 'Legend'
            ? 130
            : base.rarity === 'Epic'
              ? 124
              : 118;
    const baseInterval = typeof base.customAtkInterval === 'number'
      ? base.customAtkInterval
      : (this.RARITY_ATK_INTERVAL[base.rarity] || 2.0);
    const skillInterval = baseInterval * (trait.cdMult || 1);
    const minInterval = typeof base.customAtkInterval === 'number' ? 0.05 : 1.0;
    const combatRange = base.copyRatio
      ? Math.max(28, stats.range)
      : Math.max(52, stats.range * 0.78);
    const atkDur = typeof base.customAtkDuration === 'number'
      ? base.customAtkDuration
      : (base.id === 'u_s01' ? 1.50 : base.id === 'u_m05' ? 0.95 : base.id === 'u_m01' ? 0.90 : 0.58);

    this.preloadVfxImage(base.id);
    const activeSkin = (typeof DataHelper !== 'undefined' && typeof DataHelper.getEquippedSkinForUnit === 'function')
      ? DataHelper.getEquippedSkinForUnit(base.id)
      : null;

    this.allies.push({
      uid: inv.uid,
      unitId: base.id,
      skinId: activeSkin ? activeSkin.id : null,
      name: base.name,
      rarity: base.rarity,
      traitId: inv.traitId,
      trait,
      img: this.preloadImage(base, 'unit'),
      sheet3x3: this.preloadSheet3x3(base, true),
      x: this.CAT_BASE_X + 52,
      y: this.GROUND_Y - sz / 2 + 8,
      hp: stats.hp,
      maxHp: stats.hp,
      atk: stats.atk,
      range: combatRange,
      waveRange: base.waveRange || 0,
      speed: stats.speed * 3.3,
      atkInterval: Math.max(minInterval, skillInterval),
      atkDuration: atkDur,
      atkTimer: typeof base.customAtkInterval === 'number' ? 0.06 : 0.25,
      atkAnimTimer: 0,
      atkHitDone: false,
      type: stats.type,
      size: sz,
      walkPhase: Math.random() * 6,
      dustTimer: Math.random() * 0.2,
      animState: 'run',
      kbVel: 0,
      kbAir: 0,
      kbAirVel: 0,
      hitFlash: 0,
      statuses: { burn: null, bleed: null, stun: 0, stunImmune: 0, slow: 0, vfxTick: 0 }
    });

    this.syncControlsDOM();
  },

  spawnEnemy(template, isBoss = false) {
    if (isBoss) {
      if (!PlayerState.indexData.discoveredBosses.includes(template.id)) {
        PlayerState.indexData.discoveredBosses.push(template.id);
      }
      this.preloadVfxImage(template.id);
    } else if (!PlayerState.indexData.discoveredEnemies.includes(template.id)) {
      PlayerState.indexData.discoveredEnemies.push(template.id);
    }

    const mapIndex = this.map ? (this.map.id === 'm1' ? 0 : this.map.id === 'm2' ? 1 : 2) : 0;
    const chHpMult = (this.battleMode === 'challenge' && this.challengeCfg)
      ? this.challengeCfg.tier.scaling.hpMult
      : (this.battleMode === 'legend' ? 55.0 : 1);
    const chAtkMult = (this.battleMode === 'challenge' && this.challengeCfg)
      ? this.challengeCfg.tier.scaling.atkMult
      : (this.battleMode === 'legend' ? 20.0 : 1);
    const hpMult = (isBoss
      ? (2.4 + (this.stageNum / 10) * 0.65) * Math.pow(1.6, mapIndex)
      : (1.6 + (this.stageNum - 1) * 0.24) * Math.pow(1.65, mapIndex)) * chHpMult;
    const atkMult = (isBoss
      ? (1.8 + (this.stageNum / 10) * 0.45) * Math.pow(1.45, mapIndex)
      : (1.45 + (this.stageNum - 1) * 0.18) * Math.pow(1.5, mapIndex)) * chAtkMult;
    const hp = Math.round(template.hp * hpMult);
    const atk = Math.round(template.atk * atkMult);
    const sz = isBoss ? 192 : 118;

    this.enemies.push({
      id: template.id,
      name: template.name,
      isBoss,
      img: this.preloadImage(template, isBoss ? 'boss' : 'enemy'),
      sheet3x3: this.preloadSheet3x3(template),
      x: this.ENEMY_BASE_X - 56,
      y: this.GROUND_Y - sz / 2 + 8,
      hp,
      maxHp: hp,
      atk,
      range: Math.max(48, template.range * 0.75),
      waveRange: template.waveRange || 0,
      speed: template.speed * 3.2,
      atkInterval: isBoss ? 1.95 : 1.45,
      atkDuration: 0.56,
      atkTimer: 0.35,
      atkAnimTimer: 0,
      atkHitDone: false,
      rewardYen: template.rewardYen,
      size: sz,
      walkPhase: Math.random() * 6,
      dustTimer: Math.random() * 0.2,
      animState: 'run',
      kbVel: 0,
      kbAir: 0,
      kbAirVel: 0,
      hitFlash: 0,
      statuses: { burn: null, bleed: null, stun: 0, stunImmune: 0, slow: 0, vfxTick: 0 }
    });
  },

  triggerShake(mag, duration = 0.14) {
    this.shakeMag = Math.max(this.shakeMag, mag);
    this.shakeTimer = Math.max(this.shakeTimer, duration);
  },

  spawnRunDust(x, isAlly, isBoss = false) {
    if (this.runDust.length >= 64) return;
    const dir = isAlly ? -1 : 1;
    const count = isBoss ? 2 : 1;
    for (let i = 0; i < count; i++) {
      this.runDust.push({
        x: x + dir * (10 + Math.random() * 14),
        y: this.GROUND_Y - 2 - Math.random() * 5,
        vx: dir * (22 + Math.random() * 32),
        vy: -(12 + Math.random() * 20),
        r: (isBoss ? 7 : 4.2) + Math.random() * 3.2,
        life: 0.28 + Math.random() * 0.14,
        maxLife: 0.42
      });
    }
  },

  // Spawn All Mite's lingering 5-second cyclone hazard right where his punch impacts
  spawnAllMiteTornado(attacker, x) {
    if (this.tornadoZones.length >= 4) this.tornadoZones.shift();
    const clampedX = Math.max(this.CAT_BASE_X + 60, Math.min(this.ENEMY_BASE_X - 20, x));
    this.tornadoZones.push({
      x: clampedX,
      y: this.GROUND_Y,
      radius: 96,
      height: 210,
      life: 5.0,
      maxLife: 5.0,
      tickTimer: 0.15,
      tickInterval: 0.45,
      dmg: Math.max(15, Math.round(attacker.atk * 0.22)),
      yenMult: attacker.trait ? (attacker.trait.yenMult || 1) : 1,
      phase: Math.random() * Math.PI * 2
    });
  },

  spawnSparks(x, y, color, count = 6, speed = 140) {
    const room = 85 - this.particles.length;
    if (room <= 0) return;
    const finalCount = Math.min(count, room);
    for (let i = 0; i < finalCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = speed * (0.4 + Math.random() * 0.7);
      this.particles.push({
        x,
        y: y + (Math.random() - 0.5) * 20,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        size: 3 + Math.random() * 3.5,
        color,
        life: 0.24 + Math.random() * 0.14,
        maxLife: 0.38
      });
    }
  },

  spawnBattleCatsSmoke(x, y, scale = 1, accent = '#fef08a') {
    if (this.smokePuffs.length >= 16) this.smokePuffs.shift();
    const puffCount = Math.round(6 + scale * 2.5);
    const puffs = [];
    for (let i = 0; i < puffCount; i++) {
      const ang = (i / puffCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.55;
      const spd = (62 + Math.random() * 88) * scale;
      puffs.push({
        ox: (Math.random() - 0.5) * 18 * scale,
        oy: (Math.random() - 0.5) * 18 * scale,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 26 * scale,
        r: (22 + Math.random() * 16) * scale,
        tone: i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? '#e2e8f0' : '#cbd5e1'
      });
    }

    const lines = [];
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + Math.random() * 0.35;
      lines.push({ ang, len: (36 + Math.random() * 24) * scale });
    }

    this.smokePuffs.push({
      x,
      y,
      scale,
      accent,
      puffs,
      lines,
      life: 0.54,
      maxLife: 0.54
    });
  },

  triggerBaseExplosion(side) {
    if (this.baseExplosion) return;
    const isEnemy = side === 'enemy';
    const bx = isEnemy ? this.ENEMY_BASE_X : this.CAT_BASE_X;
    const accent = isEnemy ? '#facc15' : '#38bdf8';
    const brickMain = isEnemy ? '#991b1b' : '#0284c7';
    const brickRim = isEnemy ? '#f87171' : '#38bdf8';

    this.baseExplosion = {
      side,
      x: bx,
      timer: 0,
      duration: 1.25,
      burstTick: 0,
      overlayShown: false
    };

    this.triggerShake(16, 1.0);
    if (typeof SoundFX !== 'undefined') SoundFX.play('baseBoom');

    this.shockwaves.push({
      x: bx,
      y: this.GROUND_Y - 100,
      r: 26,
      maxR: 380,
      color: '#ffffff',
      life: 0.62,
      maxLife: 0.62
    });
    this.shockwaves.push({
      x: bx,
      y: this.GROUND_Y - 100,
      r: 18,
      maxR: 320,
      color: accent,
      life: 0.76,
      maxLife: 0.76
    });

    this.spawnBattleCatsSmoke(bx, this.GROUND_Y - 105, 3.4, accent);
    this.spawnBattleCatsSmoke(bx + (isEnemy ? -35 : 35), this.GROUND_Y - 65, 2.6, '#fb923c');
    this.spawnSparks(bx, this.GROUND_Y - 110, '#fef08a', 34, 380);
    this.spawnSparks(bx, this.GROUND_Y - 90, '#f97316', 30, 340);

    for (let i = 0; i < 26; i++) {
      const ang = -Math.PI * (0.12 + Math.random() * 0.76);
      const spd = 180 + Math.random() * 340;
      this.debris.push({
        x: bx + (Math.random() - 0.5) * 90,
        y: this.GROUND_Y - 30 - Math.random() * 170,
        vx: Math.cos(ang) * spd * (Math.random() < 0.5 ? -1 : 1),
        vy: Math.sin(ang) * spd - 90,
        w: 10 + Math.random() * 16,
        h: 8 + Math.random() * 12,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 14,
        fill: i % 3 === 0 ? brickRim : brickMain,
        life: 1.35 + Math.random() * 0.5
      });
    }
  },

  onUnitAttackVfx(attacker, targetX, targetY, isAlly, extra = null) {
    const vfxId = isAlly ? attacker.unitId : (attacker.isBoss ? attacker.id : null);
    if (vfxId && this.VFX_CONFIG[vfxId]) {
      const cfg = this.VFX_CONFIG[vfxId];
      const rec = this.preloadVfxImage(vfxId);
      const isHighTier = this.isHighTierVfxId(vfxId);

      // High-tier units/bosses always play VFX (with SVG fallback).
      // Common/Rare/Epic/Legend play custom VFX sheet as soon as assets/vfx/vfx_{id}.png is present,
      // and fall back cleanly to Battle Cats smoke if no custom file exists yet.
      if (isHighTier || (rec && rec.ready && !rec.isFallback)) {
        const dir = isAlly ? 1 : -1;
        const hoverOffset = (isAlly && attacker.unitId === 'u_m01') ? 24 : 0;
        const startX = cfg.mode === 'sky_drop' ? attacker.x + 18 * dir : attacker.x + 36 * dir;
        const startY = cfg.mode === 'sky_drop'
          ? attacker.y - 195
          : (attacker.y - 10 - hoverOffset);

        // Keep horizontal beams firing straight ahead at chest/hand height (never angling into the ground)
        const finalTargetY = cfg.mode === 'beam' ? startY : targetY;
        const syncDt = cfg.mode === 'sky_drop' || cfg.mode === 'beam';

        if (this.vfxEffects.length >= 22) {
          const dropIdx = this.vfxEffects.findIndex(v => !v.pendingImpact);
          if (dropIdx !== -1) this.vfxEffects.splice(dropIdx, 1);
        }
        this.vfxEffects.push({
          unitId: vfxId,
          isAlly,
          mode: cfg.mode,
          rec,
          sx: startX,
          sy: startY,
          tx: targetX,
          ty: finalTargetY,
          size: cfg.size,
          color: cfg.color,
          accent: cfg.accent,
          life: cfg.duration,
          maxLife: cfg.duration,
          syncDt,
          pendingImpact: extra && extra.pendingImpact ? extra.pendingImpact : null,
          impactDone: false
        });

        if (cfg.shake && cfg.mode !== 'sky_drop') {
          this.triggerShake(cfg.shake, isHighTier ? 0.22 : 0.14);
        }

        if (typeof SoundFX !== 'undefined') {
          if (cfg.mode === 'wave_slash') SoundFX.play('wave');
          else if (cfg.mode === 'beam' || cfg.mode === 'sky_strike') SoundFX.play('laser');
          else SoundFX.play(isHighTier ? 'explosion' : 'hit');
        }
        return;
      }
    }

    if (isAlly && attacker.rarity === 'Exclusive') {
      const sparkCol = attacker.unitId === 'u_bp02' ? '#f43f5e' : '#f472b6';
      const accentCol = attacker.unitId === 'u_bp02' ? '#f472b6' : '#e2e8f0';
      this.spawnSparks(targetX, targetY, sparkCol, 5, 165);
      this.spawnSparks(targetX, targetY, accentCol, 3, 125);
      if (this.shockwaves.length < 14) {
        this.shockwaves.push({
          x: targetX,
          y: targetY,
          r: 10,
          maxR: 48,
          color: sparkCol,
          life: 0.16,
          maxLife: 0.16
        });
      }
      if (typeof SoundFX !== 'undefined') SoundFX.play('hit');
      return;
    }

    if (isAlly && ['Common', 'Rare', 'Epic', 'Legend'].includes(attacker.rarity)) {
      const cfg = {
        Common: { scale: 0.88, accent: '#fef08a' },
        Rare:   { scale: 1.02, accent: '#67e8f9' },
        Epic:   { scale: 1.16, accent: '#f0abfc' },
        Legend: { scale: 1.32, accent: '#fde047' }
      }[attacker.rarity];
      this.spawnBattleCatsSmoke(targetX, targetY, cfg.scale, cfg.accent);
      this.spawnSparks(targetX, targetY, cfg.accent, 4, 115);
      if (typeof SoundFX !== 'undefined') SoundFX.play('hit');
      return;
    }

    if (!isAlly) {
      const scale = attacker.isBoss ? 1.42 : 0.92;
      const accent = attacker.isBoss ? '#ef4444' : '#fb923c';
      this.spawnBattleCatsSmoke(targetX, targetY, scale, accent);
      this.spawnSparks(targetX, targetY, accent, attacker.isBoss ? 8 : 4, attacker.isBoss ? 155 : 115);
      if (attacker.isBoss) this.triggerShake(4.5, 0.12);
      if (typeof SoundFX !== 'undefined') SoundFX.play(attacker.isBoss ? 'explosion' : 'hit');
      return;
    }

    if (typeof SoundFX !== 'undefined') SoundFX.play('hit');
    this.spawnSparks(targetX, targetY, '#38bdf8', 6, 130);
  },

  applyStatusEffects(attacker, target, isAllyAttacker) {
    if (!target || !target.statuses) return;
    const list = isAllyAttacker
      ? (this.UNIT_EFFECTS[attacker.unitId] || [])
      : (this.BOSS_EFFECTS[attacker.id] || []);
    if (list.length === 0) return;

    const st = target.statuses;
    const isTargetBoss = !!target.isBoss;

    list.forEach(eff => {
      if (Math.random() > eff.chance) return;

      if (eff.type === 'burn') {
        const tickDmg = Math.max(8, Math.round(attacker.atk * (eff.dpsRatio || 0.2) * 0.6));
        const dur = isTargetBoss ? eff.duration * 0.75 : eff.duration;
        st.burn = {
          time: Math.max(st.burn ? st.burn.time : 0, dur),
          tick: st.burn ? st.burn.tick : 0.45,
          dmg: Math.max(st.burn ? st.burn.dmg : 0, tickDmg),
          yenMult: isAllyAttacker ? (attacker.trait?.yenMult || 1) : 1
        };
        this.addFloat(target.x, target.y - target.size * 0.62, '🔥 BURN!', '#f97316');
        this.spawnSparks(target.x, target.y - 10, '#f97316', 6, 130);
      } else if (eff.type === 'bleed') {
        const tickDmg = Math.max(8, Math.round(attacker.atk * (eff.dpsRatio || 0.2) * 0.5));
        const dur = isTargetBoss ? eff.duration * 0.75 : eff.duration;
        st.bleed = {
          time: Math.max(st.bleed ? st.bleed.time : 0, dur),
          tick: st.bleed ? st.bleed.tick : 0.4,
          dmg: Math.max(st.bleed ? st.bleed.dmg : 0, tickDmg),
          yenMult: isAllyAttacker ? (attacker.trait?.yenMult || 1) : 1
        };
        this.addFloat(target.x, target.y - target.size * 0.62, '🩸 BLEED!', '#ef4444');
        this.spawnSparks(target.x, target.y, '#dc2626', 6, 125);
      } else if (eff.type === 'stun') {
        if (st.stunImmune > 0) return;
        const dur = isTargetBoss ? eff.duration * 0.45 : eff.duration;
        st.stun = Math.max(st.stun, dur);
        st.stunImmune = dur + (isTargetBoss ? 3.5 : 1.6);
        this.addFloat(target.x, target.y - target.size * 0.68, '⚡ STUN!', '#facc15');
        this.spawnSparks(target.x, target.y - target.size * 0.25, '#facc15', 7, 150);
      } else if (eff.type === 'slow') {
        const dur = isTargetBoss ? eff.duration * 0.65 : eff.duration;
        st.slow = Math.max(st.slow, dur);
        this.addFloat(target.x, target.y - target.size * 0.62, '❄️ SLOW!', '#38bdf8');
        this.spawnSparks(target.x, target.y, '#7dd3fc', 5, 110);
      } else if (eff.type === 'knockback') {
        const dir = isAllyAttacker ? 1 : -1;
        const force = (eff.force || 260) * (isTargetBoss ? 0.35 : 1);
        target.kbVel = dir * Math.max(Math.abs(target.kbVel), force);
        if (!isTargetBoss) {
          target.kbAirVel = Math.max(target.kbAirVel || 0, 190);
        }
        this.addFloat(target.x, target.y - target.size * 0.72, '💨 KB!', '#e2e8f0');
      }
    });
  },

  updateEntityStatuses(ent, dt, isAlly) {
    if ((ent.kbAir || 0) > 0 || (ent.kbAirVel || 0) > 0) {
      ent.kbAir = (ent.kbAir || 0) + (ent.kbAirVel || 0) * dt;
      ent.kbAirVel = (ent.kbAirVel || 0) - 920 * dt;
      if (ent.kbAir <= 0) {
        ent.kbAir = 0;
        ent.kbAirVel = 0;
      }
    }

    const st = ent.statuses;
    if (!st) return;

    if (st.stun > 0) st.stun = Math.max(0, st.stun - dt);
    if (st.stunImmune > 0) st.stunImmune = Math.max(0, st.stunImmune - dt);
    if (st.slow > 0) st.slow = Math.max(0, st.slow - dt);

    const cap = this.getWalletCap(this.walletLv);
    const dealDot = (dmg, color, yenMult) => {
      if (ent.hp <= 0) return;
      ent.hp -= dmg;
      this.addFloat(ent.x + (Math.random() - 0.5) * 22, ent.y - ent.size * 0.42, `-${dmg.toLocaleString()}`, color);
      if (ent.hp <= 0 && !isAlly) {
        const bonusYen = Math.round(ent.rewardYen * (yenMult || 1));
        this.battleYen = Math.min(cap, this.battleYen + bonusYen);
        this.addFloat(ent.x, ent.y - ent.size * 0.7, `+${bonusYen} YEN`, '#38bdf8');
        this.spawnSparks(ent.x, ent.y, color, 10, 175);
      }
    };

    if (st.burn) {
      st.burn.time -= dt;
      st.burn.tick -= dt;
      if (st.burn.tick <= 0) {
        st.burn.tick = 0.6;
        dealDot(st.burn.dmg, '#fb923c', st.burn.yenMult);
        this.spawnSparks(ent.x, ent.y - 6, '#f97316', 3, 90);
      }
      if (st.burn.time <= 0) st.burn = null;
    }

    if (st.bleed) {
      st.bleed.time -= dt;
      st.bleed.tick -= dt;
      if (st.bleed.tick <= 0) {
        st.bleed.tick = 0.5;
        dealDot(st.bleed.dmg, '#f87171', st.bleed.yenMult);
        this.spawnSparks(ent.x, ent.y, '#ef4444', 3, 85);
      }
      if (st.bleed.time <= 0) st.bleed = null;
    }

    st.vfxTick = (st.vfxTick || 0) - dt;
    if (st.vfxTick <= 0) {
      st.vfxTick = 0.28;
      if (st.slow > 0) this.spawnSparks(ent.x, ent.y, '#7dd3fc', 1, 55);
      if (st.stun > 0) this.spawnSparks(ent.x, ent.y - ent.size * 0.35, '#fef08a', 2, 75);
    }
  },

  applyAllyAttackHit(a) {
    const cap = this.getWalletCap(this.walletLv);
    // Close-range trigger (a.range) but long-range wave slash (a.waveRange) pierces enemies far behind!
    const effectiveRange = a.waveRange > 0 ? Math.max(a.range, a.waveRange) : a.range;
    const targets = this.enemies.filter(e => e.hp > 0 && e.x >= a.x - 15 && e.x - a.x <= effectiveRange + 20);
    const hitEnemyBase = (this.ENEMY_BASE_X - a.x) <= effectiveRange + 35;

    // Birus (u_s01): launch the sky_drop orb first; deal damage right when the sphere actually hits the ground!
    if (a.unitId === 'u_s01' && (targets.length > 0 || hitEnemyBase)) {
      const front = targets.length > 0 ? targets.reduce((p, c) => (p.x < c.x ? p : c)) : null;
      const dropX = front ? front.x : (this.ENEMY_BASE_X - 35);
      const dropY = front ? front.y : (this.GROUND_Y - 75);
      this.onUnitAttackVfx(a, dropX, dropY, true, {
        pendingImpact: {
          unitId: a.unitId,
          atk: a.atk,
          range: effectiveRange,
          type: a.type,
          trait: a.trait
        }
      });
      return;
    }

    let impactX = null;

    if (targets.length > 0) {
      const front = targets.reduce((p, c) => (p.x < c.x ? p : c));
      const hitList = (a.type === 'AoE' || a.waveRange > 0) ? targets : [front];
      const vfxTargetX = a.waveRange > 0 ? Math.min(this.ENEMY_BASE_X, a.x + effectiveRange) : front.x;
      impactX = front.x;
      this.onUnitAttackVfx(a, vfxTargetX, front.y, true);

      hitList.forEach(t => {
        t.hp -= a.atk;
        t.hitFlash = 0.14;
        this.addFloat(t.x, t.y - t.size * 0.45, `-${a.atk.toLocaleString()}`, '#fbbf24');
        if (t.hp > 0) {
          this.applyStatusEffects(a, t, true);
        } else {
          const bonusYen = Math.round(t.rewardYen * (a.trait.yenMult || 1));
          this.battleYen = Math.min(cap, this.battleYen + bonusYen);
          this.addFloat(t.x, t.y - t.size * 0.7, `+${bonusYen} YEN`, '#38bdf8');
          this.spawnSparks(t.x, t.y, '#fb923c', 10, 175);
        }
      });
    }

    // Always damage Enemy Base whenever it is inside attack/wave range
    if (hitEnemyBase && this.enemyBaseHp > 0) {
      this.enemyBaseHp = Math.max(0, this.enemyBaseHp - a.atk);
      if (targets.length === 0) {
        const vfxTargetX = a.waveRange > 0 ? Math.min(this.ENEMY_BASE_X, a.x + effectiveRange) : (this.ENEMY_BASE_X - 35);
        impactX = this.ENEMY_BASE_X - 45;
        this.onUnitAttackVfx(a, vfxTargetX, this.GROUND_Y - 75, true);
      } else {
        this.spawnSparks(this.ENEMY_BASE_X - 30, this.GROUND_Y - 85, '#f87171', 5, 130);
      }
      this.addFloat(this.ENEMY_BASE_X - 25, this.GROUND_Y - 125, `-${a.atk.toLocaleString()}`, '#f87171');
      if (this.enemyBaseHp <= 0) {
        this.triggerBaseExplosion('enemy');
      }
    }

    // All Mite (u_m04): leave behind a 5-second damaging wind tornado at the punch impact spot
    if (a.unitId === 'u_m04' && impactX !== null) {
      this.spawnAllMiteTornado(a, impactX);
    }
  },

  resolveSkyDropImpact(v) {
    const imp = v.pendingImpact;
    if (!imp) return;
    v.pendingImpact = null;

    const cap = this.getWalletCap(this.walletLv);
    const blastRadius = Math.max(135, imp.range * 0.58);
    const pseudoAttacker = {
      unitId: imp.unitId,
      atk: imp.atk,
      trait: imp.trait || { yenMult: 1 }
    };

    const hitList = this.enemies.filter(e => e.hp > 0 && Math.abs(e.x - v.tx) <= blastRadius);
    hitList.forEach(t => {
      t.hp -= imp.atk;
      t.hitFlash = 0.16;
      this.addFloat(t.x, t.y - t.size * 0.45, `-${imp.atk.toLocaleString()}`, '#fbbf24');
      if (t.hp > 0) {
        this.applyStatusEffects(pseudoAttacker, t, true);
      } else {
        const bonusYen = Math.round(t.rewardYen * (pseudoAttacker.trait.yenMult || 1));
        this.battleYen = Math.min(cap, this.battleYen + bonusYen);
        this.addFloat(t.x, t.y - t.size * 0.7, `+${bonusYen} YEN`, '#38bdf8');
        this.spawnSparks(t.x, t.y, '#fb923c', 12, 190);
      }
    });

    if (this.enemyBaseHp > 0 && Math.abs(this.ENEMY_BASE_X - v.tx) <= blastRadius + 30) {
      this.enemyBaseHp = Math.max(0, this.enemyBaseHp - imp.atk);
      this.addFloat(this.ENEMY_BASE_X - 25, this.GROUND_Y - 125, `-${imp.atk.toLocaleString()}`, '#f87171');
      if (this.enemyBaseHp <= 0) {
        this.triggerBaseExplosion('enemy');
      }
    }
  },

  applyEnemyAttackHit(e) {
    const effectiveRange = e.waveRange > 0 ? Math.max(e.range, e.waveRange) : e.range;
    const targets = this.allies.filter(a => a.hp > 0 && a.x <= e.x + 15 && e.x - a.x <= effectiveRange + 20);
    const hitCatBase = (e.x - this.CAT_BASE_X) <= effectiveRange + 35;

    if (targets.length > 0) {
      const front = targets.reduce((p, c) => (p.x > c.x ? p : c));
      const hitList = (e.isBoss || e.waveRange > 0) ? targets : [front];
      const vfxTargetX = e.waveRange > 0 ? Math.max(this.CAT_BASE_X, e.x - effectiveRange) : front.x;
      this.onUnitAttackVfx(e, vfxTargetX, front.y, false);

      hitList.forEach(t => {
        t.hp -= e.atk;
        t.hitFlash = 0.14;
        this.addFloat(t.x, t.y - t.size * 0.45, `-${e.atk.toLocaleString()}`, '#fb7185');
        if (t.hp > 0) {
          this.applyStatusEffects(e, t, false);
        } else {
          this.spawnSparks(t.x, t.y, '#38bdf8', 8, 150);
        }
      });
    } else if (hitCatBase) {
      this.catBaseHp = Math.max(0, this.catBaseHp - e.atk);
      this.onUnitAttackVfx(e, this.CAT_BASE_X + 35, this.GROUND_Y - 75, false);
      this.addFloat(this.CAT_BASE_X + 25, this.GROUND_Y - 125, `-${e.atk.toLocaleString()}`, '#ef4444');
      if (this.catBaseHp <= 0) {
        this.triggerBaseExplosion('cat');
      }
    }
  },

  addFloat(x, y, text, color) {
    if (this.floats.length >= 28) this.floats.shift();
    this.floats.push({ x, y, text, color, life: 0.72, maxLife: 0.72 });
  },

  spawnSoul(ent, isAlly) {
    if (!ent || ent._soulSpawned) return;
    ent._soulSpawned = true;
    if (!isAlly && typeof QuestModule !== 'undefined') {
      QuestModule.track('kills', 1);
    }
    if (this.souls.length >= 22) this.souls.shift();
    const isBoss = !isAlly && !!ent.isBoss;
    this.souls.push({
      x: ent.x,
      y: ent.y - (ent.kbAir || 0),
      baseX: ent.x,
      isAlly,
      isBoss,
      size: isBoss ? 48 : 28,
      phase: Math.random() * Math.PI * 2,
      vy: isBoss ? 68 : 88,
      life: isBoss ? 1.85 : 1.35,
      maxLife: isBoss ? 1.85 : 1.35
    });
  },

  update(dt, rawDt) {
    if (this.paused || this.resultState) return;

    const baseRawDt = typeof rawDt === 'number' ? rawDt : (dt / Math.max(1, this.speedMult || 1));
    // Keep VFX readable and smooth even at 2x / 3x battle speed
    const vfxSpeedScale = 1 + (Math.max(1, this.speedMult || 1) - 1) * 0.25;
    const vfxDt = baseRawDt * vfxSpeedScale;

    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      if (this.shakeTimer === 0) this.shakeMag = 0;
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 320 * dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.runDust.length - 1; i >= 0; i--) {
      const d = this.runDust[i];
      d.life -= dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.vx *= 0.92;
      d.vy *= 0.92;
      d.r += 7.5 * dt;
      if (d.life <= 0) this.runDust.splice(i, 1);
    }

    for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
      const s = this.smokePuffs[i];
      s.life -= dt;
      s.puffs.forEach(pf => {
        pf.ox += pf.vx * dt;
        pf.oy += pf.vy * dt;
        pf.vx *= 0.92;
        pf.vy *= 0.92;
      });
      if (s.life <= 0) this.smokePuffs.splice(i, 1);
    }

    for (let i = this.debris.length - 1; i >= 0; i--) {
      const d = this.debris[i];
      d.life -= dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.vy += 680 * dt;
      d.rot += d.vrot * dt;
      if (d.y > this.GROUND_Y - 4) {
        d.y = this.GROUND_Y - 4;
        d.vy *= -0.35;
        d.vx *= 0.7;
      }
      if (d.life <= 0) this.debris.splice(i, 1);
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.life -= dt;
      const progress = 1 - Math.max(0, sw.life / sw.maxLife);
      sw.r = 16 + (sw.maxR - 16) * (1 - Math.pow(1 - progress, 3));
      if (sw.life <= 0) this.shockwaves.splice(i, 1);
    }

    for (let i = this.vfxEffects.length - 1; i >= 0; i--) {
      const v = this.vfxEffects[i];
      v.life -= v.syncDt ? dt : vfxDt;
      const progress = 1 - Math.max(0, v.life / v.maxLife);
      if ((v.mode === 'projectile' || v.mode === 'sky_drop') && !v.impactDone && progress >= 0.65) {
        v.impactDone = true;
        if (v.pendingImpact) {
          this.resolveSkyDropImpact(v);
        }
        this.shockwaves.push({
          x: v.tx,
          y: v.ty,
          r: 20,
          maxR: v.size * 0.96,
          color: v.color,
          life: 0.40,
          maxLife: 0.40
        });
        this.spawnSparks(v.tx, v.ty, v.accent, 20, 270);
        this.triggerShake(11, 0.24);
      }
      if (v.life <= 0) this.vfxEffects.splice(i, 1);
    }

    // Update All Mite's 5-second lingering Tornado Zones
    for (let i = this.tornadoZones.length - 1; i >= 0; i--) {
      const z = this.tornadoZones[i];
      z.life -= dt;
      z.phase += dt * 11;
      z.tickTimer -= dt;

      if (z.tickTimer <= 0 && !this.baseExplosion) {
        z.tickTimer = z.tickInterval;
        const cap = this.getWalletCap(this.walletLv);
        const inZone = this.enemies.filter(e => e.hp > 0 && Math.abs(e.x - z.x) <= z.radius);

        inZone.forEach(t => {
          t.hp -= z.dmg;
          t.hitFlash = 0.08;
          t.kbVel = Math.max(t.kbVel, t.isBoss ? 18 : 55);
          this.addFloat(t.x + (Math.random() - 0.5) * 20, t.y - t.size * 0.45, `-${z.dmg.toLocaleString()}`, '#fde047');
          this.spawnSparks(t.x, t.y - 10, '#fef08a', 3, 120);
          if (t.hp <= 0) {
            const bonusYen = Math.round(t.rewardYen * z.yenMult);
            this.battleYen = Math.min(cap, this.battleYen + bonusYen);
            this.addFloat(t.x, t.y - t.size * 0.7, `+${bonusYen} YEN`, '#38bdf8');
            this.spawnSparks(t.x, t.y, '#fb923c', 10, 175);
          }
        });

        if (this.enemyBaseHp > 0 && Math.abs(this.ENEMY_BASE_X - z.x) <= z.radius + 25) {
          this.enemyBaseHp = Math.max(0, this.enemyBaseHp - z.dmg);
          this.addFloat(this.ENEMY_BASE_X - 25, this.GROUND_Y - 115, `-${z.dmg.toLocaleString()}`, '#fde047');
          if (this.enemyBaseHp <= 0) {
            this.triggerBaseExplosion('enemy');
          }
        }
      }

      if (z.life <= 0) this.tornadoZones.splice(i, 1);
    }

    for (let i = this.floats.length - 1; i >= 0; i--) {
      const f = this.floats[i];
      f.life -= dt;
      f.y -= 42 * dt;
      if (f.life <= 0) this.floats.splice(i, 1);
    }

    for (let i = this.souls.length - 1; i >= 0; i--) {
      const s = this.souls[i];
      s.life -= dt;
      s.y -= s.vy * dt;
      s.phase += dt * 5.2;
      s.x = s.baseX + Math.sin(s.phase) * (s.isBoss ? 18 : 12);
      if (s.life <= 0) this.souls.splice(i, 1);
    }

    if (this.baseExplosion) {
      const be = this.baseExplosion;
      be.timer += dt;
      be.burstTick += dt;

      if (be.burstTick >= 0.22 && be.timer < be.duration * 0.85) {
        be.burstTick = 0;
        const rx = be.x + (Math.random() - 0.5) * 120;
        const ry = this.GROUND_Y - 40 - Math.random() * 165;
        const col = be.side === 'enemy' ? '#facc15' : '#38bdf8';
        this.spawnBattleCatsSmoke(rx, ry, 2.2 + Math.random() * 0.9, col);
        this.spawnSparks(rx, ry, '#fb923c', 16, 260);
        this.triggerShake(10, 0.18);
      }

      if (be.timer >= be.duration && !be.overlayShown) {
        be.overlayShown = true;
        if (be.side === 'enemy') {
          if (typeof QuestModule !== 'undefined') {
            QuestModule.track('stagesCleared', 1);
          }
          if (this.battleMode === 'story' && this.map && this.map.id === 'm1' && this.stageNum === 30) {
            // Capture active boosters BEFORE StoryModule.onBattleVictory resets unlocked settings
            const inheritedOpts = {
              useSpeed3x: this.has3xUnlocked,
              useSpeed2x: !this.has3xUnlocked && this.speedMult === 2,
              speedMult: this.speedMult,
              useMaxLv: !!this.usedMaxLv,
              useGoldHunter: !!this.useGoldHunter
            };
            this.lastReward = StoryModule.onBattleVictory(this.map, this.stageNum, this.useGoldHunter);
            // 25% chance to immediately enter Secret Mihark Stage with boosters preserved!
            if (Math.random() < 0.25) {
              this.startSecretMiharkStage(this.map, inheritedOpts);
              return true;
            }
            this.resultState = 'victory';
          } else {
            this.resultState = 'victory';
            if (this.battleMode === 'challenge') {
              this.lastReward = ChallengeModule.onBattleVictory(this.challengeCfg);
            } else if (this.battleMode === 'legend') {
              this.lastReward = LegendStageModule.onBattleVictory(this.legendCfg);
            } else if (this.battleMode === 'secret') {
              this.lastReward = this.grantSecretMiharkReward();
            } else {
              this.lastReward = StoryModule.onBattleVictory(this.map, this.stageNum, this.useGoldHunter);
            }
          }

          if (typeof BattlePassModule !== 'undefined' && typeof BattlePassModule.addExp === 'function') {
            let bpExpGain = 45;
            if (this.battleMode === 'secret') bpExpGain = 300;
            else if (this.battleMode === 'legend') bpExpGain = 250;
            else if (this.battleMode === 'challenge' && this.challengeCfg) {
              const tid = this.challengeCfg.tier.id;
              bpExpGain = tid === 'c7d' ? 400 : tid === 'c24h' ? 220 : 120;
            } else if (this.stageNum % 10 === 0) {
              bpExpGain = 80;
            }
            BattlePassModule.addExp(bpExpGain, true);
            if (this.lastReward && typeof this.lastReward === 'object') {
              this.lastReward.bpExp = bpExpGain;
            }
          }
        } else {
          this.resultState = 'defeat';
        }
        this.showResultOverlay();
      }
      return;
    }

    this.elapsed += dt;
    if (this.bossBannerTimer > 0) this.bossBannerTimer = Math.max(0, this.bossBannerTimer - dt);

    const cap = this.getWalletCap(this.walletLv);
    this.battleYen = Math.min(cap, this.battleYen + this.getWalletIncome(this.walletLv) * dt);

    Object.keys(this.cooldowns).forEach(uid => {
      if (this.cooldowns[uid] > 0) {
        this.cooldowns[uid] = Math.max(0, this.cooldowns[uid] - dt);
        if (this.cooldowns[uid] === 0) this.readyFlash[uid] = 0.45;
      }
    });
    Object.keys(this.readyFlash).forEach(uid => {
      if (this.readyFlash[uid] > 0) {
        this.readyFlash[uid] = Math.max(0, this.readyFlash[uid] - dt);
      }
    });

    if (this.battleMode === 'secret') {
      // Secret Stage: ONLY spawn Boss Mihark (zero regular mobs)
      if (!this.bossSpawned && this.bossEntity) {
        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0) {
          this.bossSpawned = true;
          this.bossBannerTimer = 2.6;
          this.spawnEnemy(this.bossEntity, true);
          this.triggerShake(12, 0.35);
          if (typeof SoundFX !== 'undefined') SoundFX.play('boss');
        }
      }
    } else if (this.battleMode === 'legend') {
      // Legend Stage: ONLY spawn the 3 Bosses of the current map (no regular mobs)
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0 && this.legendBossQueue.length > 0) {
        const nextBoss = this.legendBossQueue.shift();
        this.bossEntity = nextBoss;
        this.bossBannerTimer = 2.4;
        this.spawnEnemy(nextBoss, true);
        this.triggerShake(11, 0.35);
        if (typeof SoundFX !== 'undefined') SoundFX.play('boss');
        this.spawnTimer = 9.0; // Next boss arrives 9s later
      }
    } else {
      // Story / Challenge Boss trigger when Enemy Base drops below 85% HP or after 12s
      if (!this.bossSpawned && this.bossEntity && (this.enemyBaseHp <= this.enemyBaseMaxHp * 0.85 || this.elapsed >= 12)) {
        this.bossSpawned = true;
        this.bossBannerTimer = 2.4;
        this.spawnEnemy(this.bossEntity, true);
        this.triggerShake(10, 0.35);
        if (typeof SoundFX !== 'undefined') SoundFX.play('boss');
      }

      // Wave-based spawning: wait at start -> 1, 2, 3 mobs -> steady waves with clear breathing room
      const mapIndex = this.map ? (this.map.id === 'm1' ? 0 : this.map.id === 'm2' ? 1 : 2) : 0;
      const pool = ENEMY_LIST.filter(e => e.map === this.map.name);
      const maxIdx = Math.min(pool.length, 1 + Math.ceil(this.stageNum * 0.25));
      const nonBossCount = this.enemies.filter(e => !e.isBoss).length;
      const maxRegularEnemies = 12;

      if (this.wavePending > 0) {
        this.waveSubTimer -= dt;
        if (this.waveSubTimer <= 0) {
          if (pool.length > 0 && nonBossCount < maxRegularEnemies) {
            const pick = pool[Math.floor(Math.random() * maxIdx)];
            this.spawnEnemy(pick, false);
          }
          this.wavePending -= 1;
          this.waveSubTimer = 0.78;
        }
      } else {
        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0) {
          this.waveIndex += 1;
          const rateMult = (this.battleMode === 'challenge' && this.challengeCfg) ? this.challengeCfg.tier.scaling.spawnRateMult : 1;

          // Opening waves ramp smoothly: Wave 1 = 1 mob, Wave 2 = 2 mobs, Wave 3 = 3 mobs
          if (this.waveIndex <= 3) {
            this.wavePending = this.waveIndex;
          } else {
            const maxBatch = (this.stageNum >= 18 || mapIndex >= 2) ? 4 : 3;
            this.wavePending = 2 + Math.floor(Math.random() * (maxBatch - 1));
          }

          this.waveSubTimer = 0; // Spawn first mob of the wave immediately

          // Rest interval before the next wave arrives
          const baseRest = this.waveIndex <= 3
            ? (5.2 + this.waveIndex * 0.5)
            : Math.max(5.0, 7.6 - this.stageNum * 0.05 - mapIndex * 0.35);
          this.spawnTimer = Math.max(4.0, baseRest / rateMult);
        }
      }
    }

    // Update Ally Units
    for (let i = this.allies.length - 1; i >= 0; i--) {
      const a = this.allies[i];
      if (a.hitFlash > 0) a.hitFlash = Math.max(0, a.hitFlash - dt);
      this.updateEntityStatuses(a, dt, true);
      if (a.hp <= 0) {
        this.spawnSoul(a, true);
        this.allies.splice(i, 1);
        continue;
      }

      if (Math.abs(a.kbVel) > 2) {
        a.x = Math.max(this.CAT_BASE_X + 40, a.x + a.kbVel * dt);
        a.kbVel *= Math.pow(0.04, dt);
      }

      const isStunned = a.statuses && a.statuses.stun > 0;
      const slowMult = (a.statuses && a.statuses.slow > 0) ? 0.55 : 1;
      const actDt = dt * slowMult;

      if (isStunned) {
        a.animState = 'idle';
        continue;
      }

      const inRangeEnemy = this.enemies.some(e => e.hp > 0 && e.x >= a.x - 15 && e.x - a.x <= a.range);
      const inRangeBase = (this.ENEMY_BASE_X - a.x) <= a.range + 20;

      if (a.atkAnimTimer > 0) {
        a.animState = 'attack';
        a.atkAnimTimer = Math.max(0, a.atkAnimTimer - actDt);
        const progress = 1 - a.atkAnimTimer / a.atkDuration;
        const triggerPct = a.unitId === 'u_s01' ? 0.24 : (a.unitId === 'u_m05' || a.unitId === 'u_m01') ? 0.28 : 0.45;
        if (!a.atkHitDone && progress >= triggerPct) {
          a.atkHitDone = true;
          this.applyAllyAttackHit(a);
        }
      } else if (inRangeEnemy || inRangeBase) {
        a.animState = 'idle';
        a.walkPhase += actDt * 5.2;
        a.atkTimer -= actDt;
        if (a.atkTimer <= 0) {
          a.atkTimer = a.atkInterval;
          a.atkAnimTimer = a.atkDuration;
          a.atkHitDone = false;
          a.animState = 'attack';
        }
      } else {
        a.animState = 'run';
        a.x += a.speed * actDt;
        const runRate = Math.max(5.5, Math.min(13.0, a.speed * 0.165));
        a.walkPhase += actDt * runRate;

        // Grounded step dust puffs synced to movement speed (skip for hovering Frieza)
        if (a.unitId !== 'u_m01') {
          a.dustTimer = (a.dustTimer || 0) - actDt;
          if (a.dustTimer <= 0 && (a.kbAir || 0) <= 1) {
            this.spawnRunDust(a.x, true, false);
            a.dustTimer = Math.max(0.18, 22 / Math.max(30, a.speed));
          }
        }
      }

      if (a.hp <= 0) {
        this.spawnSoul(a, true);
        this.allies.splice(i, 1);
      }
    }

    // Update Enemy & Boss Units
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);
      this.updateEntityStatuses(e, dt, false);
      if (e.hp <= 0) {
        this.spawnSoul(e, false);
        this.enemies.splice(i, 1);
        continue;
      }

      if (Math.abs(e.kbVel) > 2) {
        e.x = Math.min(this.ENEMY_BASE_X - 40, e.x + e.kbVel * dt);
        e.kbVel *= Math.pow(0.04, dt);
      }

      const isStunned = e.statuses && e.statuses.stun > 0;
      const slowMult = (e.statuses && e.statuses.slow > 0) ? 0.55 : 1;
      const actDt = dt * slowMult;

      if (isStunned) {
        e.animState = 'idle';
        continue;
      }

      const inRangeAlly = this.allies.some(a => a.hp > 0 && a.x <= e.x + 15 && e.x - a.x <= e.range);
      const inRangeBase = (e.x - this.CAT_BASE_X) <= e.range + 20;

      if (e.atkAnimTimer > 0) {
        e.animState = 'attack';
        e.atkAnimTimer = Math.max(0, e.atkAnimTimer - actDt);
        const progress = 1 - e.atkAnimTimer / e.atkDuration;
        if (!e.atkHitDone && progress >= 0.45) {
          e.atkHitDone = true;
          this.applyEnemyAttackHit(e);
        }
      } else if (inRangeAlly || inRangeBase) {
        e.animState = 'idle';
        e.walkPhase += actDt * 5.2;
        e.atkTimer -= actDt;
        if (e.atkTimer <= 0) {
          e.atkTimer = e.atkInterval;
          e.atkAnimTimer = e.atkDuration;
          e.atkHitDone = false;
          e.animState = 'attack';
        }
      } else {
        e.animState = 'run';
        e.x -= e.speed * actDt;
        const runRate = Math.max(5.0, Math.min(13.0, e.speed * 0.165));
        e.walkPhase += actDt * runRate;

        // Grounded step dust puffs synced to movement speed
        e.dustTimer = (e.dustTimer || 0) - actDt;
        if (e.dustTimer <= 0 && (e.kbAir || 0) <= 1) {
          this.spawnRunDust(e.x, false, !!e.isBoss);
          e.dustTimer = Math.max(0.20, 24 / Math.max(28, e.speed));
        }
      }

      if (e.hp <= 0) {
        this.spawnSoul(e, false);
        this.enemies.splice(i, 1);
      }
    }
  },

  drawBase(ctx, x, isEnemy, hp, maxHp) {
    const bw = 116;
    const bh = 204;
    let bx = x - bw / 2;

    const exploding = this.baseExplosion && this.baseExplosion.side === (isEnemy ? 'enemy' : 'cat');
    let collapseScaleY = 1;
    let flashWhite = false;
    if (exploding) {
      const p = Math.min(1, this.baseExplosion.timer / this.baseExplosion.duration);
      bx += (Math.random() - 0.5) * 18 * (1 - p * 0.4);
      collapseScaleY = Math.max(0.18, 1 - p * 0.85);
      flashWhite = Math.floor(this.baseExplosion.timer * 18) % 2 === 0 && p < 0.7;
    }

    const baseKey = isEnemy
      ? (this.map ? `e_base_${this.map.id}` : 'e_base_m1')
      : (PlayerState.equippedBase || 'free_base');
    const baseRec = this.preloadBaseImg(baseKey);

    ctx.save();
    ctx.translate(bx + bw / 2, this.GROUND_Y);
    ctx.scale(1, collapseScaleY);

    if (baseRec && baseRec.ready && baseRec.img.complete && baseRec.img.naturalWidth > 0) {
      const drawH = 216;
      const ratio = baseRec.img.naturalWidth / baseRec.img.naturalHeight;
      const drawW = Math.min(220, Math.max(130, drawH * ratio));
      if (flashWhite) ctx.globalAlpha = 0.65;
      ctx.drawImage(baseRec.img, -drawW / 2, -drawH + 6, drawW, drawH);
      if (flashWhite) ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = flashWhite ? '#ffffff' : (isEnemy ? '#7f1d1d' : '#0c4a6e');
      ctx.strokeStyle = isEnemy ? '#f87171' : '#38bdf8';
      ctx.lineWidth = 4;
      ctx.fillRect(-bw / 2, -bh, bw, bh);
      ctx.strokeRect(-bw / 2, -bh, bw, bh);

      const toothW = bw / 5;
      for (let i = 0; i < 5; i += 2) {
        ctx.fillRect(-bw / 2 + i * toothW, -bh - 18, toothW, 18);
        ctx.strokeRect(-bw / 2 + i * toothW, -bh - 18, toothW, 18);
      }

      ctx.fillStyle = isEnemy ? '#450a0a' : '#082f49';
      ctx.beginPath();
      ctx.arc(0, -40, 28, Math.PI, 0);
      ctx.lineTo(28, 0);
      ctx.lineTo(-28, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isEnemy ? '#fca5a5' : '#bae6fd';
      ctx.font = 'bold 26px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(isEnemy ? '☠' : '🐱', 0, -118);
    }
    ctx.restore();

    const barW = 136;
    const barH = 14;
    const barX = x - barW / 2;
    const barY = this.GROUND_Y - bh - 46;
    const pct = Math.max(0, Math.min(1, hp / maxHp));

    ctx.fillStyle = 'rgba(2,6,23,0.88)';
    ctx.fillRect(barX - 2, barY - 2, barW + 4, barH + 4);
    ctx.fillStyle = isEnemy ? '#ef4444' : '#38bdf8';
    ctx.fillRect(barX, barY, barW * pct, barH);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.ceil(hp).toLocaleString()} / ${maxHp.toLocaleString()}`, x, barY - 6);
  },

  getSkillAuraStyle(ent) {
    const isHighRarity = ['Mythical', 'Secret', 'Exclusive', 'Divine', 'Astral'].includes(ent.rarity);
    if (!isHighRarity) return null;

    const custom = {
      u_s01:  { primary: '#a855f7', secondary: '#fb923c', core: '#fef08a', ring: '#e879f9', bolts: true,  isSecret: true  },
      u_s02:  { primary: '#facc15', secondary: '#38bdf8', core: '#ffffff', ring: '#fde047', bolts: true,  isSecret: true  },
      u_bp01: { primary: '#ec4899', secondary: '#1e293b', core: '#f9a8d4', ring: '#f472b6', bolts: false, isSecret: false },
      u_bp02: { primary: '#ef4444', secondary: '#ec4899', core: '#ffffff', ring: '#f472b6', bolts: true,  isSecret: false },
      u_m01:  { primary: '#d946ef', secondary: '#a855f7', core: '#fdf4ff', ring: '#f0abfc', bolts: false, isSecret: false },
      u_m04: { primary: '#facc15', secondary: '#f97316', core: '#ffffff', ring: '#fde047', bolts: true,  isSecret: false },
      u_m05: { primary: '#facc15', secondary: '#38bdf8', core: '#ffffff', ring: '#fde047', bolts: true,  isSecret: false },
      u_m06: { primary: '#10b981', secondary: '#34d399', core: '#ffffff', ring: '#6ee7b7', bolts: false, isSecret: false }
    };

    if (custom[ent.unitId]) return custom[ent.unitId];
    return ent.rarity === 'Secret'
      ? { primary: '#ef4444', secondary: '#a855f7', core: '#fef08a', ring: '#f87171', bolts: true, isSecret: true }
      : { primary: '#fb923c', secondary: '#facc15', core: '#ffffff', ring: '#fdba74', bolts: false, isSecret: false };
  },

  drawSkillAuraBack(ctx, ent, cx, cy, sz, progress, style) {
    const intensity = Math.sin(Math.min(1, progress) * Math.PI);
    if (intensity <= 0.02) return;

    const t = this.elapsed * 10 + ent.x * 0.05;
    const scaleBoost = style.isSecret ? 1.24 : 1.05;
    const radius = sz * 0.62 * scaleBoost * (0.85 + intensity * 0.25);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    const grad = ctx.createRadialGradient(cx, cy, radius * 0.12, cx, cy, radius * 1.35);
    grad.addColorStop(0, style.core);
    grad.addColorStop(0.4, style.primary);
    grad.addColorStop(0.75, style.secondary);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.globalAlpha = 0.72 * intensity;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 1.35, 0, Math.PI * 2);
    ctx.fill();

    const flameCount = style.isSecret ? 14 : 10;
    for (let i = 0; i < flameCount; i++) {
      const ratio = (i / (flameCount - 1)) * 2 - 1;
      const baseX = cx + ratio * sz * 0.44 * scaleBoost;
      const baseY = cy + sz * 0.36;
      const flicker = 0.72 + Math.sin(t * 1.9 + i * 1.7) * 0.28;
      const flameH = sz * (0.72 + (1 - Math.abs(ratio)) * 0.55) * scaleBoost * flicker * (0.65 + intensity * 0.45);
      const flameW = sz * (0.14 + (1 - Math.abs(ratio)) * 0.07);
      const sway = Math.sin(t * 1.4 + i * 2.1) * 10;

      ctx.globalAlpha = (0.45 + (1 - Math.abs(ratio)) * 0.35) * intensity;
      ctx.fillStyle = i % 2 === 0 ? style.primary : style.secondary;
      ctx.beginPath();
      ctx.moveTo(baseX - flameW, baseY);
      ctx.quadraticCurveTo(baseX - flameW * 0.6 + sway * 0.5, baseY - flameH * 0.55, baseX + sway, baseY - flameH);
      ctx.quadraticCurveTo(baseX + flameW * 0.6 + sway * 0.5, baseY - flameH * 0.55, baseX + flameW, baseY);
      ctx.closePath();
      ctx.fill();
    }

    const ringY = cy + sz * 0.38;
    const ringRx = sz * (0.52 + progress * 0.28) * scaleBoost;
    const ringRy = ringRx * 0.26;
    ctx.globalAlpha = 0.85 * intensity;
    ctx.strokeStyle = style.ring;
    ctx.lineWidth = style.isSecret ? 4.5 : 3.2;
    ctx.beginPath();
    ctx.ellipse(cx, ringY, ringRx, ringRy, 0, 0, Math.PI * 2);
    ctx.stroke();

    if (style.isSecret) {
      ctx.globalAlpha = 0.7 * intensity;
      ctx.strokeStyle = style.secondary;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx, cy, radius * 1.05, radius * 0.34, Math.sin(t * 0.25) * 0.35, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  },

  drawSkillAuraFront(ctx, ent, cx, cy, sz, progress, style) {
    const intensity = Math.sin(Math.min(1, progress) * Math.PI);
    if (intensity <= 0.05) return;

    const t = this.elapsed * 12 + ent.x * 0.03;
    const scaleBoost = style.isSecret ? 1.2 : 1.0;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    const streakCount = style.isSecret ? 9 : 6;
    for (let i = 0; i < streakCount; i++) {
      const seed = (i * 1.618 + this.elapsed * 1.8) % 1;
      const sx = cx + Math.sin(i * 2.7 + t * 0.4) * sz * 0.48 * scaleBoost;
      const sy = cy + sz * 0.42 - seed * sz * 1.15;
      const len = 14 + (i % 3) * 10;

      ctx.globalAlpha = (1 - seed) * 0.85 * intensity;
      ctx.strokeStyle = i % 2 === 0 ? style.core : style.ring;
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx, sy - len);
      ctx.stroke();
    }

    if (style.bolts) {
      const boltCount = style.isSecret ? 4 : 3;
      ctx.strokeStyle = style.core;
      ctx.lineWidth = 2.4;
      ctx.globalAlpha = 0.88 * intensity;

      for (let b = 0; b < boltCount; b++) {
        const ang = (b / boltCount) * Math.PI * 2 + Math.floor(t * 1.5) * 1.1;
        const r1 = sz * 0.28 * scaleBoost;
        const r2 = sz * 0.52 * scaleBoost;
        const r3 = sz * 0.68 * scaleBoost;
        const x1 = cx + Math.cos(ang) * r1;
        const y1 = cy + Math.sin(ang) * r1;
        const x2 = cx + Math.cos(ang + 0.35) * r2;
        const y2 = cy + Math.sin(ang + 0.35) * r2;
        const x3 = cx + Math.cos(ang - 0.15) * r3;
        const y3 = cy + Math.sin(ang - 0.15) * r3;

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.lineTo(x3, y3);
        ctx.stroke();
      }
    }

    ctx.restore();
  },

  drawRunDust(ctx) {
    if (this.runDust.length === 0) return;
    ctx.save();
    this.runDust.forEach(d => {
      const ratio = Math.max(0, d.life / d.maxLife);
      ctx.globalAlpha = ratio * 0.42;
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  },

  drawEntity(ctx, ent, isAlly) {
    const sz = ent.size;
    const sheetRec = ent.sheet3x3;
    const mainImg = ent.img;

    let flyLift = 0;
    if (isAlly && ent.unitId === 'u_s01' && ent.animState === 'attack' && ent.atkAnimTimer > 0) {
      const p = Math.max(0, Math.min(1, 1 - ent.atkAnimTimer / ent.atkDuration));
      if (p < 0.22) {
        flyLift = Math.sin((p / 0.22) * (Math.PI / 2)) * 165;
      } else if (p < 0.82) {
        flyLift = 165 + Math.sin(p * 18) * 6;
      } else {
        flyLift = 165 * (1 - (p - 0.82) / 0.18);
      }
    } else if (isAlly && ent.unitId === 'u_m01') {
      // Frieza levitates smoothly above the ground
      flyLift = 24 + Math.sin(this.elapsed * 4.2 + ent.walkPhase) * 6;
    }

    const entityId = isAlly ? ent.unitId : ent.id;
    const spriteCacheId = (isAlly && ent.skinId) ? ent.skinId : entityId;
    let useImg = mainImg;
    let layout = { cols: 1, rows: 1 };

    if (sheetRec && sheetRec.ready && sheetRec.img.complete && sheetRec.img.naturalWidth > 0) {
      useImg = sheetRec.img;
      layout = sheetRec.layout || { cols: 3, rows: 3 };
    } else if (mainImg && mainImg.complete && mainImg.naturalWidth > 0) {
      layout = typeof AvatarHelper.getSheetLayout === 'function'
        ? AvatarHelper.getSheetLayout(mainImg, spriteCacheId)
        : (AvatarHelper.isSheet3x3(mainImg, spriteCacheId) ? { cols: 3, rows: 3 } : { cols: 1, rows: 1 });
    }

    const isSheet = layout.cols > 1 && layout.rows > 1;
    const is6x3 = layout.cols === 6 && layout.rows === 3;

    // Grounded chibi stride motion (hop, forward lean & elastic squash/stretch)
    let bob = 0;
    let leanRad = 0;
    let scaleX = 1;
    let scaleY = 1;
    let lunge = 0;

    if (ent.animState === 'run') {
      const strideSin = Math.sin(ent.walkPhase * 1.15);
      const strideAbs = Math.abs(strideSin);
      const isHovering = isAlly && ent.unitId === 'u_m01';
      const hopAmp = isHovering ? 0 : (!isSheet ? 8.5 : (is6x3 ? 2.6 : 4.8));
      bob = strideAbs * hopAmp;
      leanRad = isHovering ? 0.06 : (!isSheet ? 0.08 : (is6x3 ? 0.032 : 0.055));
      const sqAmp = isHovering ? 0 : (!isSheet ? 0.055 : (is6x3 ? 0.020 : 0.036));
      scaleX = 1 + (0.5 - strideAbs) * sqAmp;
      scaleY = 1 - (0.5 - strideAbs) * sqAmp;
    } else if (ent.animState === 'attack' && ent.atkAnimTimer > 0) {
      const p = Math.max(0, Math.min(1, 1 - ent.atkAnimTimer / ent.atkDuration));
      const lungeAmp = !isSheet ? 16 : (is6x3 ? 5 : 8);
      lunge = Math.sin(p * Math.PI) * (isAlly ? lungeAmp : -lungeAmp);
      if (p < 0.35) {
        const t = p / 0.35;
        scaleX = 1 + 0.04 * t;
        scaleY = 1 - 0.04 * t;
      } else if (p < 0.6) {
        const t = (p - 0.35) / 0.25;
        scaleX = 1.04 - 0.08 * t;
        scaleY = 0.96 + 0.08 * t;
      }
    } else if (ent.animState === 'idle') {
      const breath = Math.sin(ent.walkPhase * 0.8) * 0.018;
      scaleX = 1 - breath * 0.6;
      scaleY = 1 + breath;
    }

    const kbLift = ent.kbAir || 0;
    const totalLift = bob + flyLift + kbLift;
    const shadowScale = Math.max(0.36, 1 - totalLift / 230);

    // Dynamic ground shadow anchored on the ground line
    ctx.fillStyle = `rgba(0, 0, 0, ${0.44 * shadowScale})`;
    ctx.beginPath();
    ctx.ellipse(ent.x, this.GROUND_Y - 2, sz * 0.29 * shadowScale, 8 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    const drawCx = ent.x + lunge;
    const drawCy = ent.y - totalLift;
    const footY = drawCy + sz / 2;

    const auraStyle = isAlly && ent.animState === 'attack' && ent.atkAnimTimer > 0
      ? this.getSkillAuraStyle(ent)
      : null;
    const atkProgress = auraStyle
      ? Math.max(0, Math.min(1, 1 - ent.atkAnimTimer / ent.atkDuration))
      : 0;
    if (auraStyle) {
      this.drawSkillAuraBack(ctx, ent, drawCx, drawCy, sz, atkProgress, auraStyle);
    }

    ctx.save();
    ctx.translate(drawCx, footY);
    if (!isAlly) ctx.scale(-1, 1);
    if (leanRad !== 0) ctx.rotate(leanRad);
    if (scaleX !== 1 || scaleY !== 1) ctx.scale(scaleX, scaleY);

    // Lightweight hit-flash feedback (avoids heavy ctx.filter GPU pipeline stalls)
    if (ent.hitFlash > 0) {
      ctx.globalAlpha = 0.72;
    }

    if (this.FLIP_SPRITE_IDS && this.FLIP_SPRITE_IDS.includes(entityId)) {
      ctx.scale(-1, 1);
    }

    if (useImg && useImg.complete && useImg.naturalWidth > 0) {
      if (isSheet) {
        const cols = layout.cols;
        const rows = layout.rows;
        const fw = useImg.naturalWidth / cols;
        const fh = useImg.naturalHeight / rows;
        let row = 0;
        let col = 0;

        if (ent.animState === 'attack') {
          row = Math.min(rows - 1, 2);
          const rawP = Math.max(0, Math.min(0.999, 1 - ent.atkAnimTimer / ent.atkDuration));
          const curvedP = Math.pow(rawP, 0.88);
          col = Math.min(cols - 1, Math.floor(curvedP * cols));
        } else if (ent.animState === 'run') {
          row = Math.min(rows - 1, 1);
          if (cols === 3) {
            const pingPong = [0, 1, 2, 1];
            col = pingPong[Math.floor(ent.walkPhase) % 4];
          } else {
            col = Math.floor(ent.walkPhase) % cols;
          }
        } else {
          row = 0;
          if (cols === 3) {
            const pingPong = [0, 1, 2, 1];
            col = pingPong[Math.floor(ent.walkPhase * 0.65) % 4];
          } else {
            col = Math.floor(ent.walkPhase * 0.85) % cols;
          }
        }

        const padX = fw > 24 ? 1 : 0;
        const padY = fh > 24 ? 1 : 0;
        ctx.drawImage(
          useImg,
          col * fw + padX,
          row * fh + padY,
          fw - padX * 2,
          fh - padY * 2,
          -sz / 2,
          -sz,
          sz,
          sz
        );
      } else {
        ctx.drawImage(useImg, -sz / 2, -sz, sz, sz);
      }
    }
    ctx.restore();

    if (auraStyle) {
      this.drawSkillAuraFront(ctx, ent, drawCx, drawCy, sz, atkProgress, auraStyle);
    }

    if (ent.statuses) {
      const st = ent.statuses;
      if (st.stun > 0) {
        ctx.save();
        const starY = drawCy - sz * 0.42;
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(ent.x, starY, sz * 0.26, 7, 0, 0, Math.PI * 2);
        ctx.stroke();
        for (let k = 0; k < 3; k++) {
          const ang = this.elapsed * 6.5 + (k * Math.PI * 2) / 3;
          const sx = ent.x + Math.cos(ang) * sz * 0.26;
          const sy = starY + Math.sin(ang) * 7;
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(sx, sy, 3.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      if (st.slow > 0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.8)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(ent.x, this.GROUND_Y - 2, sz * 0.34, 9, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    const hpW = ent.isBoss ? 116 : 68;
    const hpH = ent.isBoss ? 9 : 6;
    const hpX = ent.x - hpW / 2;
    const hpY = ent.y - flyLift - kbLift - sz / 2 - 12;
    const pct = Math.max(0, Math.min(1, ent.hp / ent.maxHp));

    ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
    ctx.fillRect(hpX - 1, hpY - 1, hpW + 2, hpH + 2);
    ctx.fillStyle = isAlly ? '#4ade80' : (ent.isBoss ? '#ef4444' : '#fb923c');
    ctx.fillRect(hpX, hpY, hpW * pct, hpH);

    let statusOffsetY = 0;
    if (ent.statuses) {
      const badges = [];
      if (ent.statuses.burn) badges.push(this.STATUS_CONFIG.burn);
      if (ent.statuses.bleed) badges.push(this.STATUS_CONFIG.bleed);
      if (ent.statuses.stun > 0) badges.push(this.STATUS_CONFIG.stun);
      if (ent.statuses.slow > 0) badges.push(this.STATUS_CONFIG.slow);
      if (badges.length > 0) {
        statusOffsetY = 24;
        ctx.save();
        ctx.font = 'bold 11px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const gap = 4;
        const measured = badges.map(b => {
          const text = `${b.icon} ${b.label}`;
          let w = this._badgeWCache[b.label];
          if (!w) {
            w = Math.max(48, Math.ceil(ctx.measureText(text).width) + 12);
            this._badgeWCache[b.label] = w;
          }
          return { b, text, w };
        });
        const totalW = measured.reduce((sum, m) => sum + m.w, 0) + gap * (measured.length - 1);
        let curX = ent.x - totalW / 2;
        const badgeH = 18;
        const badgeY = hpY - badgeH - 5;

        measured.forEach(({ b, text, w }) => {
          ctx.fillStyle = 'rgba(2, 6, 23, 0.9)';
          ctx.strokeStyle = b.color;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.roundRect(curX, badgeY, w, badgeH, 6);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = b.color;
          ctx.fillText(text, curX + w / 2, badgeY + badgeH / 2 + 0.5);
          curX += w + gap;
        });
        ctx.restore();
      }
    }

    if (isAlly && AvatarHelper.hasTraitIcon(ent.traitId)) {
      const tImg = this.preloadTraitIcon(ent.traitId);
      if (tImg && tImg.complete && tImg.naturalWidth > 0) {
        const iconSize = ent.rarity === 'Secret' ? 64 : 58;
        const floatY = Math.sin(this.elapsed * 4.5 + ent.x * 0.02) * 5;
        const ix = ent.x - iconSize / 2;
        const iy = hpY - statusOffsetY - iconSize - 8 + floatY;
        ctx.drawImage(tImg, ix, iy, iconSize, iconSize);
      }
    }
  },

  drawSouls(ctx) {
    this.souls.forEach(s => {
      const progress = 1 - Math.max(0, s.life / s.maxLife);
      const alpha = progress < 0.2 ? (progress / 0.2) * 0.9 : Math.max(0, (1 - progress) / 0.8) * 0.9;
      const r = s.size * (0.95 + progress * 0.25);

      const mainColor = s.isAlly ? '#e0f2fe' : (s.isBoss ? '#fca5a5' : '#fed7aa');
      const glowColor = s.isAlly ? '#38bdf8' : (s.isBoss ? '#ef4444' : '#f97316');

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(s.x, s.y);

      // Fast soft halo glow (replaces expensive ctx.shadowBlur)
      ctx.fillStyle = glowColor;
      ctx.globalAlpha = alpha * 0.24;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = alpha;

      // Halo above spirit
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = s.isBoss ? 3 : 2;
      ctx.beginPath();
      ctx.ellipse(0, -r * 1.15, r * 0.55, r * 0.16, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Ghostly spirit body with wispy tail
      ctx.fillStyle = mainColor;
      ctx.beginPath();
      ctx.arc(0, -r * 0.15, r * 0.68, Math.PI, 0);
      ctx.quadraticCurveTo(r * 0.68, r * 0.65, 0, r * 1.15);
      ctx.quadraticCurveTo(-r * 0.68, r * 0.65, -r * 0.68, -r * 0.15);
      ctx.closePath();
      ctx.fill();

      // Cute cat ears on Ally spirits
      if (s.isAlly) {
        ctx.beginPath();
        ctx.moveTo(-r * 0.55, -r * 0.55);
        ctx.lineTo(-r * 0.42, -r * 0.98);
        ctx.lineTo(-r * 0.12, -r * 0.72);
        ctx.moveTo(r * 0.55, -r * 0.55);
        ctx.lineTo(r * 0.42, -r * 0.98);
        ctx.lineTo(r * 0.12, -r * 0.72);
        ctx.fill();
      }

      // Spirit face
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-r * 0.22, -r * 0.2, Math.max(2, r * 0.09), 0, Math.PI * 2);
      ctx.arc(r * 0.22, -r * 0.2, Math.max(2, r * 0.09), 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0, r * 0.05, Math.max(2.2, r * 0.1), Math.max(3, r * 0.14), 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    });
  },

  drawBossHpBar(ctx) {
    const bosses = this.enemies.filter(e => e.isBoss && e.hp > 0);
    if (bosses.length === 0) return;

    const W = this.WORLD_W;
    const isMulti = bosses.length > 1;
    const barW = isMulti ? 580 : 680;
    const barH = isMulti ? 19 : 26;
    const bx = (W - barW) / 2;
    const startY = isMulti ? 72 : 78;
    const stepY = isMulti ? 50 : 68;

    ctx.save();

    bosses.forEach((boss, idx) => {
      const by = startY + idx * stepY;
      const pct = Math.max(0, Math.min(1, boss.hp / boss.maxHp));
      const padTop = isMulti ? 22 : 32;
      const boxH = barH + (isMulti ? 28 : 44);

      ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = isMulti ? 2.2 : 3;
      ctx.beginPath();
      ctx.roundRect(bx - 12, by - padTop, barW + 24, boxH, isMulti ? 11 : 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fca5a5';
      ctx.font = `bold ${isMulti ? 11 : 13}px Fredoka, sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(`☠ BOSS ${isMulti ? `#${idx + 1} ` : ''}• ${boss.name.toUpperCase()}`, bx, by - (isMulti ? 7 : 11));

      ctx.fillStyle = '#fef08a';
      ctx.textAlign = 'right';
      ctx.fillText(`${Math.ceil(pct * 100)}%`, bx + barW, by - (isMulti ? 7 : 11));

      ctx.fillStyle = '#1e1b2e';
      ctx.beginPath();
      ctx.roundRect(bx, by, barW, barH, isMulti ? 6 : 8);
      ctx.fill();

      if (pct > 0) {
        const grad = ctx.createLinearGradient(bx, by, bx + barW, by);
        grad.addColorStop(0, '#b91c1c');
        grad.addColorStop(0.55, '#ef4444');
        grad.addColorStop(1, '#fb923c');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(bx, by, Math.max(8, barW * pct), barH, isMulti ? 6 : 8);
        ctx.fill();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.beginPath();
        ctx.roundRect(bx + 2, by + 2, Math.max(4, barW * pct - 4), barH * 0.38, 5);
        ctx.fill();
      }

      ctx.strokeStyle = 'rgba(254, 202, 202, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bx, by, barW, barH, isMulti ? 6 : 8);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${isMulti ? 12 : 14}px Nunito, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 3;
      const hpText = `${Math.ceil(boss.hp).toLocaleString()} / ${boss.maxHp.toLocaleString()}`;
      ctx.strokeText(hpText, bx + barW / 2, by + barH / 2 + 0.5);
      ctx.fillText(hpText, bx + barW / 2, by + barH / 2 + 0.5);
    });

    ctx.restore();
  },

  // Helper to render a single VFX frame (or blend smoothly between adjacent frames)
  drawSingleVfxFrame(ctx, img, rec, frameIdx, dx, dy, dw, dh, alpha = 1) {
    if (!img || !img.complete || img.naturalWidth <= 0 || alpha <= 0.01) return;
    const cols = rec && rec.cols ? rec.cols : 1;
    const rows = rec && rec.rows ? rec.rows : 1;
    const totalFrames = rec && rec.frames ? rec.frames : (cols * rows);
    const isSheet = rec && rec.isSheet && totalFrames > 1;

    if (!isSheet) {
      ctx.save();
      ctx.globalAlpha *= alpha;
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.restore();
      return;
    }

    const clamped = Math.max(0, Math.min(totalFrames - 1, frameIdx));
    const col = clamped % cols;
    const row = Math.floor(clamped / cols);
    const sw = img.naturalWidth / cols;
    const sh = img.naturalHeight / rows;
    const padX = sw > 24 ? 1 : 0;
    const padY = sh > 24 ? 1 : 0;

    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.drawImage(
      img,
      col * sw + padX,
      row * sh + padY,
      sw - padX * 2,
      sh - padY * 2,
      dx,
      dy,
      dw,
      dh
    );
    ctx.restore();
  },

  drawVfxEffects(ctx) {
    this.vfxEffects.forEach(v => {
      const progress = Math.max(0, Math.min(0.9999, 1 - v.life / v.maxLife));
      const rec = v.rec;
      const img = rec ? rec.img : null;
      const imgReady = img && img.complete && img.naturalWidth > 0;
      const totalFrames = rec && rec.frames ? rec.frames : 1;
      const isSheet = rec && rec.isSheet && totalFrames > 1;

      const exactFrame = isSheet ? (progress * totalFrames) : 0;
      const frameIdx = Math.min(totalFrames - 1, Math.floor(exactFrame));
      const nextFrameIdx = Math.min(totalFrames - 1, frameIdx + 1);
      const frac = exactFrame - frameIdx;
      const blendNext = isSheet && nextFrameIdx !== frameIdx
        ? Math.max(0, Math.min(0.45, (frac - 0.55) / 0.45 * 0.45))
        : 0;

      const fadeAlpha = progress > 0.82 ? Math.max(0, (1 - progress) / 0.18) : 1;

      const drawFramed = (dx, dy, dw, dh) => {
        if (!imgReady) return;
        this.drawSingleVfxFrame(ctx, img, rec, frameIdx, dx, dy, dw, dh, 1 - blendNext * 0.35);
        if (blendNext > 0.01) {
          this.drawSingleVfxFrame(ctx, img, rec, nextFrameIdx, dx, dy, dw, dh, blendNext);
        }
      };

      ctx.save();
      ctx.globalAlpha = fadeAlpha;

      if (v.mode === 'sky_drop') {
        let curX = v.sx;
        let curY = v.sy;
        let drawSz = v.size;

        if (progress < 0.25) {
          const chargeT = progress / 0.25;
          drawSz = v.size * (0.45 + chargeT * 0.55);
        } else if (progress < 0.65) {
          const dropT = (progress - 0.25) / 0.40;
          const easeDrop = dropT * dropT;
          curX = v.sx + (v.tx - v.sx) * easeDrop;
          curY = v.sy + (v.ty - v.sy) * easeDrop;
          drawSz = v.size * (1.0 + dropT * 0.18);
        } else {
          const boomT = (progress - 0.65) / 0.35;
          curX = v.tx;
          curY = v.ty;
          drawSz = v.size * (1.18 + boomT * 0.55);
        }

        if (imgReady) {
          ctx.translate(curX, curY);
          if (progress < 0.65) ctx.rotate(progress * 5.0);
          drawFramed(-drawSz / 2, -drawSz / 2, drawSz, drawSz);
        }
      } else if (v.mode === 'wave_slash') {
        const travelT = Math.min(1, progress / 0.85);
        const easeOut = 1 - Math.pow(1 - travelT, 2);
        const curX = v.sx + (v.tx - v.sx) * easeOut;
        const curY = v.sy + (v.ty - v.sy) * easeOut;
        const waveScale = 0.72 + travelT * 0.55;
        const drawW = v.size * waveScale * 1.15;
        const drawH = v.size * waveScale * 1.25;

        const trailGrad = ctx.createLinearGradient(v.sx, v.sy, curX, curY);
        trailGrad.addColorStop(0, 'rgba(16, 185, 129, 0)');
        trailGrad.addColorStop(0.7, 'rgba(16, 185, 129, 0.22)');
        trailGrad.addColorStop(1, 'rgba(52, 211, 153, 0.45)');
        ctx.fillStyle = trailGrad;
        const minX = Math.min(v.sx, curX);
        const spanW = Math.abs(curX - v.sx);
        ctx.fillRect(minX, curY - drawH * 0.14, spanW, drawH * 0.28);

        if (imgReady) {
          ctx.translate(curX, curY);
          if (!v.isAlly) ctx.scale(-1, 1);
          drawFramed(-drawW / 2, -drawH / 2, drawW, drawH);
        }
      } else if (v.mode === 'projectile') {
        const travelT = Math.min(1, progress / 0.62);
        const curX = v.sx + (v.tx - v.sx) * travelT;
        const arcY = Math.sin(travelT * Math.PI) * -48;
        const curY = v.sy + (v.ty - v.sy) * travelT + arcY;
        const explodeBoost = progress > 0.62 ? (1 + ((progress - 0.62) / 0.38) * 0.55) : (0.65 + travelT * 0.45);
        const drawSz = v.size * explodeBoost;

        if (imgReady) {
          ctx.translate(curX, curY);
          if (!v.isAlly) ctx.scale(-1, 1);
          if (progress <= 0.62) ctx.rotate(progress * 4.5);
          drawFramed(-drawSz / 2, -drawSz / 2, drawSz, drawSz);
        }
      } else if (v.mode === 'beam') {
        const dx = v.tx - v.sx;
        const dy = v.ty - v.sy;
        const dist = Math.max(180, Math.hypot(dx, dy));
        const ang = Math.atan2(dy, dx);
        const beamH = v.size * (0.85 + Math.sin(progress * Math.PI) * 0.35);

        ctx.translate(v.sx, v.sy);
        ctx.rotate(ang);
        if (!v.isAlly) ctx.scale(1, -1);
        drawFramed(0, -beamH / 2, dist + 55, beamH);
      } else if (v.mode === 'sky_strike') {
        const drawW = v.size * 0.95;
        const drawH = v.size * 1.45;
        const dropOffset = progress < 0.25 ? (1 - progress / 0.25) * -90 : 0;
        if (imgReady) {
          ctx.translate(v.tx, v.ty - drawH * 0.28 + dropOffset);
          if (!v.isAlly) ctx.scale(-1, 1);
          drawFramed(-drawW / 2, -drawH / 2, drawW, drawH);
        }
      } else if (v.mode === 'ground_erupt') {
        const grow = 0.78 + Math.sin(progress * Math.PI) * 0.38;
        const drawSz = v.size * grow;
        if (imgReady) {
          ctx.translate(v.tx, v.ty - drawSz * 0.12);
          if (!v.isAlly) ctx.scale(-1, 1);
          drawFramed(-drawSz / 2, -drawSz / 2, drawSz, drawSz);
        }
      } else {
        const grow = 0.72 + Math.sin(progress * Math.PI) * 0.52;
        const drawSz = v.size * grow;
        if (imgReady) {
          ctx.translate(v.tx, v.ty);
          if (!v.isAlly) ctx.scale(-1, 1);
          drawFramed(-drawSz / 2, -drawSz / 2, drawSz, drawSz);
        }
      }

      ctx.restore();
    });
  },

  drawTornadoZones(ctx) {
    if (this.tornadoZones.length === 0) return;

    this.tornadoZones.forEach(z => {
      const fadeIn = Math.min(1, (z.maxLife - z.life) / 0.25);
      const fadeOut = Math.min(1, z.life / 0.6);
      const alpha = Math.max(0, Math.min(fadeIn, fadeOut));
      const layers = 11;

      ctx.save();
      ctx.globalAlpha = alpha;

      // Ground vortex ring
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.75)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(z.x, z.y - 2, z.radius * 0.72, 13, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Inner bright cyclone glow column
      const colGrad = ctx.createLinearGradient(z.x, z.y, z.x, z.y - z.height);
      colGrad.addColorStop(0, 'rgba(250, 204, 21, 0.28)');
      colGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.22)');
      colGrad.addColorStop(1, 'rgba(253, 224, 71, 0.04)');
      ctx.fillStyle = colGrad;
      ctx.beginPath();
      ctx.moveTo(z.x - z.radius * 0.32, z.y);
      ctx.lineTo(z.x + z.radius * 0.32, z.y);
      ctx.lineTo(z.x + z.radius * 0.92, z.y - z.height);
      ctx.lineTo(z.x - z.radius * 0.92, z.y - z.height);
      ctx.closePath();
      ctx.fill();

      // Layered spinning funnel wind rings (narrow at base -> wide at top)
      for (let i = 0; i < layers; i++) {
        const t = i / (layers - 1);
        const ry = z.y - 8 - t * (z.height - 16);
        const rx = z.radius * (0.28 + t * 0.66);
        const sway = Math.sin(z.phase + i * 0.95) * (5 + t * 14);
        const tilt = Math.cos(z.phase * 0.7 + i) * 0.06;

        ctx.save();
        ctx.translate(z.x + sway, ry);
        ctx.rotate(tilt);
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.85)' : 'rgba(250, 204, 21, 0.82)';
        ctx.lineWidth = 3.2 - t * 0.8;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, 7 + t * 11, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Rising wind-spark streaks around funnel
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.9)';
      ctx.lineWidth = 2.2;
      for (let k = 0; k < 5; k++) {
        const prog = ((this.elapsed * 2.2 + k * 0.2) % 1);
        const ang = z.phase * 1.3 + k * 1.25;
        const rad = z.radius * (0.3 + prog * 0.65);
        const sx = z.x + Math.cos(ang) * rad;
        const sy = z.y - prog * z.height;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - Math.sin(ang) * 14, sy - 14);
        ctx.stroke();
      }

      ctx.restore();
    });
  },

  drawBattleCatsSmoke(ctx) {
    this.smokePuffs.forEach(s => {
      const p = 1 - Math.max(0, s.life / s.maxLife);
      const alpha = p < 0.65 ? 1 : Math.max(0, (1 - p) / 0.35);

      ctx.save();
      ctx.globalAlpha = alpha;

      if (p < 0.34) {
        const starR = (38 + p * 68) * s.scale;
        ctx.fillStyle = s.accent;
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i < 12; i++) {
          const r = i % 2 === 0 ? starR : starR * 0.45;
          const a = (i / 12) * Math.PI * 2;
          const px = s.x + Math.cos(a) * r;
          const py = s.y + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      ctx.strokeStyle = s.accent;
      ctx.lineWidth = 3;
      s.lines.forEach(l => {
        const r1 = (18 + p * 30) * s.scale;
        const r2 = r1 + l.len * (1 - p * 0.55);
        ctx.beginPath();
        ctx.moveTo(s.x + Math.cos(l.ang) * r1, s.y + Math.sin(l.ang) * r1);
        ctx.lineTo(s.x + Math.cos(l.ang) * r2, s.y + Math.sin(l.ang) * r2);
        ctx.stroke();
      });

      s.puffs.forEach(pf => {
        const rad = Math.max(3, pf.r * (0.85 + p * 0.65) * (1 - p * 0.38));
        ctx.fillStyle = pf.tone;
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.arc(s.x + pf.ox, s.y + pf.oy, rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      ctx.restore();
    });
  },

  draw() {
    const canvas = document.getElementById('battle-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = this.WORLD_W;
    const H = this.WORLD_H;

    ctx.save();
    if (this.shakeTimer > 0 && this.shakeMag > 0) {
      const sx = (Math.random() - 0.5) * this.shakeMag * 2;
      const sy = (Math.random() - 0.5) * this.shakeMag * 2;
      ctx.translate(sx, sy);
    }

    const bgRec = this.map ? this.bgImgCache[this.map.id] : null;
    if (bgRec && bgRec.ready && bgRec.img.complete && bgRec.img.naturalWidth > 0) {
      const iw = bgRec.img.naturalWidth;
      const ih = bgRec.img.naturalHeight;
      const scale = Math.max(W / iw, H / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (W - dw) / 2;
      const dy = (H - dh) / 2;
      ctx.drawImage(bgRec.img, dx, dy, dw, dh);

      const groundShade = ctx.createLinearGradient(0, this.GROUND_Y - 12, 0, H);
      groundShade.addColorStop(0, 'rgba(2, 6, 23, 0)');
      groundShade.addColorStop(0.25, 'rgba(2, 6, 23, 0.42)');
      groundShade.addColorStop(1, 'rgba(2, 6, 23, 0.82)');
      ctx.fillStyle = groundShade;
      ctx.fillRect(0, this.GROUND_Y - 12, W, H - this.GROUND_Y + 12);
    } else {
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      if (this.map && this.map.id === 'm2') {
        sky.addColorStop(0, '#052e16');
        sky.addColorStop(0.75, '#0f3d2e');
        sky.addColorStop(1, '#020617');
      } else if (this.map && this.map.id === 'm3') {
        sky.addColorStop(0, '#2a0a18');
        sky.addColorStop(0.75, '#431407');
        sky.addColorStop(1, '#020617');
      } else {
        sky.addColorStop(0, '#06112d');
        sky.addColorStop(0.75, '#0d2659');
        sky.addColorStop(1, '#020617');
      }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = '#090e1f';
      ctx.fillRect(0, this.GROUND_Y, W, H - this.GROUND_Y);
      ctx.fillStyle = this.map ? this.map.accent : '#38bdf8';
      ctx.fillRect(0, this.GROUND_Y, W, 5);
    }

    this.drawBase(ctx, this.CAT_BASE_X, false, this.catBaseHp, this.catBaseMaxHp);
    this.drawBase(ctx, this.ENEMY_BASE_X, true, this.enemyBaseHp, this.enemyBaseMaxHp);

    this.drawRunDust(ctx);
    this.enemies.forEach(e => this.drawEntity(ctx, e, false));
    this.allies.forEach(a => this.drawEntity(ctx, a, true));
    this.drawSouls(ctx);

    this.shockwaves.forEach(sw => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, sw.life / sw.maxLife);
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    this.drawVfxEffects(ctx);
    this.drawTornadoZones(ctx);
    this.drawBattleCatsSmoke(ctx);

    this.debris.forEach(d => {
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.rotate(d.rot);
      ctx.fillStyle = d.fill;
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 2;
      ctx.fillRect(-d.w / 2, -d.h / 2, d.w, d.h);
      ctx.strokeRect(-d.w / 2, -d.h / 2, d.w, d.h);
      ctx.restore();
    });

    this.particles.forEach(p => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    this.floats.forEach(f => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
      ctx.font = 'bold 18px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 4;
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    });

    this.drawBossHpBar(ctx);

    if (this.bossBannerTimer > 0 && this.bossEntity) {
      const aliveBossCount = this.enemies.filter(e => e.isBoss && e.hp > 0).length;
      const bannerY = aliveBossCount > 1 ? 228 : 150;
      ctx.save();
      ctx.fillStyle = 'rgba(127, 29, 29, 0.85)';
      ctx.fillRect(0, bannerY, W, 74);
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 34px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`⚠ BOSS APPROACHING: ${this.bossEntity.name.toUpperCase()} ⚠`, W / 2, bannerY + 48);
      ctx.restore();
    }

    ctx.restore();
  },

  syncControlsDOM() {
    const yenEl = document.getElementById('battle-yen-display');
    if (yenEl) {
      const yenTxt = `${Math.floor(this.battleYen).toLocaleString()} / ${this.getWalletCap(this.walletLv).toLocaleString()}`;
      if (yenEl.textContent !== yenTxt) yenEl.textContent = yenTxt;
    }

    const speedBtn = document.getElementById('btn-battle-speed');
    if (speedBtn && speedBtn.dataset.lastSpeed !== String(this.speedMult)) {
      speedBtn.dataset.lastSpeed = String(this.speedMult);
      speedBtn.textContent = `${this.speedMult}x SPEED`;
      speedBtn.className = this.speedMult === 3
        ? 'px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-fuchsia-500 to-rose-500 text-white font-game text-xs font-bold border border-fuchsia-200 shadow-[0_0_14px_rgba(236,72,153,0.65)] transition'
        : this.speedMult === 2
          ? 'px-3.5 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-game text-xs font-bold border border-amber-200 shadow transition'
          : 'px-3.5 py-1.5 rounded-xl bg-slate-800 text-slate-200 font-game text-xs font-bold border border-slate-600 transition';
    }

    const walletBtn = document.getElementById('btn-wallet-upgrade');
    if (walletBtn) {
      const isMax = this.walletLv >= this.MAX_WALLET_LV;
      const cost = this.getWalletUpgradeCost(this.walletLv);
      const canAfford = !isMax && this.battleYen >= cost;
      const walletStateKey = `${this.walletLv}_${isMax ? 1 : 0}_${canAfford ? 1 : 0}_${cost}`;
      if (walletBtn.dataset.lastState !== walletStateKey) {
        walletBtn.dataset.lastState = walletStateKey;
        walletBtn.disabled = !canAfford;
        walletBtn.innerHTML = isMax
          ? `<div class="text-[10px] font-extrabold text-amber-300 uppercase pointer-events-none">WALLET MAX</div><div class="font-game text-sm text-white pointer-events-none">LV.${this.walletLv}</div>`
          : `<div class="text-[10px] font-extrabold text-amber-300 uppercase pointer-events-none">WALLET LV.${this.walletLv}</div><div class="font-game text-sm pointer-events-none ${canAfford ? 'text-white' : 'text-slate-400'}">${cost} YEN</div>`;
      }
    }

    PlayerState.deck.forEach(uid => {
      const btn = document.getElementById(`deploy-btn-${uid}`);
      const cdMask = document.getElementById(`deploy-cd-${uid}`);
      const cdTxt = document.getElementById(`deploy-cd-txt-${uid}`);
      if (!btn) return;

      const cost = this.getDeckUnitCost(uid);
      const cd = this.cooldowns[uid] || 0;
      const maxCd = this.maxCooldowns[uid] || 1;
      const ready = cd <= 0 && this.battleYen >= cost;
      const flashing = (this.readyFlash[uid] || 0) > 0;

      const btnKey = `${ready ? 1 : 0}_${flashing ? 1 : 0}`;
      if (btn.dataset.lastState !== btnKey) {
        btn.dataset.lastState = btnKey;
        btn.classList.toggle('opacity-55', !ready);
        btn.classList.toggle('ring-2', flashing);
        btn.classList.toggle('ring-emerald-300', flashing);
      }

      if (cdMask) {
        const pct = cd > 0 ? Math.min(100, Math.round((cd / maxCd) * 100)) : 0;
        const pctStr = `${pct}%`;
        if (cdMask.dataset.lastPct !== pctStr) {
          cdMask.dataset.lastPct = pctStr;
          cdMask.style.height = pctStr;
        }
      }
      if (cdTxt) {
        const txt = cd > 0 ? `${cd.toFixed(1)}s` : '';
        if (cdTxt.textContent !== txt) cdTxt.textContent = txt;
      }
    });
  },

  showResultOverlay() {
    const el = document.getElementById('battle-result-overlay');
    if (!el) return;

    const isWin = this.resultState === 'victory';
    if (typeof SoundFX !== 'undefined') SoundFX.play(isWin ? 'victory' : 'defeat');
    const isChallenge = this.battleMode === 'challenge';
    const isLegend = this.battleMode === 'legend';
    const isSecret = this.battleMode === 'secret';
    const r = this.lastReward;
    const hasNext = !isChallenge && !isLegend && !isSecret && isWin && this.stageNum < StoryModule.STAGES_PER_MAP;
    const canReplay = !(isChallenge && isWin) && !isSecret;
    const starsHTML = (isWin && r && Array.isArray(r.rolledStars) && r.rolledStars.length > 0)
      ? `
        <div class="mb-4 pt-2 border-t border-slate-800">
          <div class="text-[10px] font-extrabold uppercase tracking-wider text-amber-300 mb-2">Rolled Stars</div>
          <div class="flex flex-wrap justify-center gap-1.5">
            ${r.rolledStars.map(st => `
              <span class="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-xs font-extrabold flex items-center gap-1.5" style="color: ${st.color}">
                ${AvatarHelper.renderCurrencyIcon(st.id, 'w-4 h-4', '⭐')}
                +${st.qty} ${st.name}
              </span>
            `).join('')}
          </div>
        </div>
      `
      : '';

    const medalHTML = (isWin && r && (r.medalDrop || r.unlockedBaseName || r.fullGoldBonus))
      ? `
        <div class="mb-4 pt-2 border-t border-amber-400/35 flex flex-col items-center gap-2">
          ${r.medalDrop ? `
            <div class="px-4 py-2 rounded-xl bg-slate-950 border flex items-center gap-2 shadow-lg"
                 style="border-color: ${r.medalDrop.color}">
              <span class="text-xl leading-none">${r.medalDrop.icon}</span>
              <span class="text-xs font-extrabold uppercase" style="color: ${r.medalDrop.color}">
                NEW ${r.medalDrop.label} MEDAL OBTAINED!
              </span>
            </div>
          ` : ''}
          ${r.unlockedBaseName ? `
            <div class="px-3.5 py-1.5 rounded-xl bg-cyan-500/15 border border-cyan-400/70 text-cyan-200 text-xs font-extrabold">
              🏰 Unlocked Base Skin: ${r.unlockedBaseName}!
            </div>
          ` : ''}
          ${r.fullGoldBonus ? `
            <div class="px-3.5 py-1.5 rounded-xl bg-yellow-500/15 border border-yellow-400/70 text-yellow-200 text-xs font-extrabold">
              ⚡ 30/30 GOLD MEDALS: +50 MAX ENERGY PERMANENTLY!
            </div>
          ` : ''}
        </div>
      `
      : '';

    const relicHTML = (isWin && isLegend && r && r.relicDrop)
      ? (() => {
          const relRarity = r.relicDrop.rolledRarity || 'Common';
          const rr = DataHelper.getRarity(relRarity);
          const rs = r.relicDrop.stats || (
            typeof DataHelper.getRelicStats === 'function'
              ? DataHelper.getRelicStats(r.relicDrop.id, relRarity)
              : { hpPct: 10, atkPct: 10, cdPct: 0 }
          );
          const relicIconHTML = (typeof AvatarHelper !== 'undefined' && typeof AvatarHelper.renderRelicIcon === 'function')
            ? AvatarHelper.renderRelicIcon(r.relicDrop, 'w-12 h-12')
            : `<span class="text-3xl">${r.relicDrop.icon || '🏺'}</span>`;
          return `
            <div class="mb-4 pt-2 border-t border-purple-500/40 flex flex-col items-center gap-2">
              <div class="text-[10px] font-extrabold uppercase tracking-wider text-purple-300">
                ✨ GUARANTEED RELIC OBTAINED! ✨
              </div>
              <div class="px-4 py-2.5 rounded-2xl bg-slate-950 border-2 flex items-center gap-3 shadow-lg"
                   style="border-color: ${rr.border}; box-shadow: 0 0 22px ${rr.border}55">
                ${relicIconHTML}
                <div class="text-left">
                  <span class="px-2 py-0.5 rounded text-[9px] font-extrabold uppercase"
                        style="background: ${rr.bg}; color: ${rr.color}; border: 1px solid ${rr.border}">
                    ${relRarity}
                  </span>
                  <div class="text-sm font-extrabold text-white mt-0.5">${r.relicDrop.name}</div>
                  <div class="text-[10px] font-bold text-slate-300">
                    +${rs.hpPct}% HP • +${rs.atkPct}% ATK${rs.cdPct > 0 ? ` • -${rs.cdPct}% CD` : ''}
                  </div>
                </div>
              </div>
            </div>
          `;
        })()
      : '';

    const secretUnitHTML = (isWin && isSecret && r && r.unitDrop)
      ? (() => {
          const ud = r.unitDrop;
          const ur = DataHelper.getRarity(ud.unit.rarity);
          let badgeTxt = 'NEW MYTHICAL UNIT!';
          if (ud.status === 'PLUS') badgeTxt = `DUPLICATE +1 (${ud.levelLabel})`;
          else if (ud.status === 'TOKEN') badgeTxt = `MAX +100 • +${ud.tokenGain} TOKENS`;
          return `
            <div class="mb-4 pt-2 border-t border-emerald-400/45 flex flex-col items-center gap-2">
              <div class="text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
                ⚔ SECRET STAGE CLEAR REWARD ⚔
              </div>
              <div class="px-4 py-2.5 rounded-2xl bg-slate-950 border-2 flex items-center gap-3 shadow-lg"
                   style="border-color: ${ur.border}; box-shadow: 0 0 24px ${ur.border}66">
                ${AvatarHelper.renderImg(ud.unit, 'unit', 'w-14 h-14')}
                <div class="text-left">
                  <span class="px-2 py-0.5 rounded text-[9px] font-extrabold uppercase"
                        style="background: ${ur.bg}; color: ${ur.color}; border: 1px solid ${ur.border}">
                    ${ud.unit.rarity}
                  </span>
                  <div class="text-sm font-extrabold text-white mt-0.5">${ud.unit.name}</div>
                  <div class="text-[10px] font-extrabold text-emerald-300">${badgeTxt}</div>
                </div>
              </div>
            </div>
          `;
        })()
      : '';

    el.innerHTML = `
      <div class="bg-slate-900 border-2 ${isWin ? 'border-amber-400' : 'border-rose-500'} rounded-3xl p-6 max-w-md w-full text-center shadow-2xl cutscene-pop">
        <div class="text-xs font-extrabold uppercase tracking-[0.25em] ${isWin ? 'text-amber-300' : 'text-rose-400'} mb-1">
          ${isSecret ? 'SECRET STAGE • MIHARK' : isChallenge && this.challengeCfg ? `${this.challengeCfg.tier.title} • ` : isLegend && this.legendCfg ? `${this.legendCfg.title} • ` : ''}${isSecret ? '' : `${this.map ? this.map.name : 'Story'}${isLegend ? '' : ` • Stage ${this.stageNum}`}`}
        </div>
        <h2 class="font-game text-4xl font-bold italic uppercase ${isWin ? 'text-amber-300' : 'text-rose-400'} mb-3">
          ${isWin ? 'VICTORY!' : 'DEFEAT'}
        </h2>
        ${isWin && r ? `
          ${(r.yen > 0 || r.exp > 0 || r.rerolls > 0 || r.statRerolls > 0 || r.limitTokens > 0 || r.bpExp > 0) ? `
            <div class="flex flex-wrap justify-center gap-2 mb-4">
              ${r.yen > 0 ? `<span class="px-3 py-1 rounded-lg bg-slate-950 border border-amber-400/50 text-amber-300 text-xs font-extrabold">+${r.yen.toLocaleString()} YEN</span>` : ''}
              ${r.exp > 0 ? `<span class="px-3 py-1 rounded-lg bg-slate-950 border border-emerald-400/50 text-emerald-400 text-xs font-extrabold">+${r.exp.toLocaleString()} EXP</span>` : ''}
              ${r.bpExp > 0 ? `<span class="px-3 py-1 rounded-lg bg-slate-950 border border-orange-400/60 text-orange-300 text-xs font-extrabold">🎫 +${r.bpExp.toLocaleString()} BP EXP</span>` : ''}
              ${r.rerolls > 0 ? `<span class="px-3 py-1 rounded-lg bg-slate-950 border border-fuchsia-400/50 text-fuchsia-300 text-xs font-extrabold">+${r.rerolls} Trait Rerolls</span>` : ''}
              ${r.statRerolls > 0 ? `<span class="px-3 py-1 rounded-lg bg-slate-950 border border-cyan-400/50 text-cyan-300 text-xs font-extrabold">+${r.statRerolls} Stats Rerolls</span>` : ''}
              ${r.limitTokens > 0 ? `<span class="px-3 py-1 rounded-lg bg-slate-950 border border-yellow-400/70 text-yellow-300 text-xs font-extrabold inline-flex items-center gap-1.5">${AvatarHelper.renderCurrencyIcon('limit_token', 'w-4 h-4', '🌟')} +${r.limitTokens.toLocaleString()} Limit Token${r.limitTokens > 1 ? 's' : ''}</span>` : ''}
            </div>
          ` : ''}
          ${starsHTML}
          ${medalHTML}
          ${relicHTML}
          ${secretUnitHTML}
        ` : `
          <p class="text-xs font-bold text-slate-300 mb-5">Your Cat Base was destroyed! Upgrade your team and try again.</p>
        `}
        <div class="flex flex-wrap justify-center gap-2.5">
          <button onclick="BattleModule.exitToStory()"
                  class="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-game text-xs uppercase font-bold border border-slate-600">
            ${isChallenge ? 'Back to Challenge' : isLegend ? 'Back to Legend' : 'Stage Select'}
          </button>
          ${!isWin ? `
            <button onclick="BattleModule.reviveBattle()"
                    ${PlayerState.yen < 50 ? 'disabled' : ''}
                    class="px-5 py-2.5 rounded-xl font-game text-xs uppercase font-bold border transition ${
                      PlayerState.yen >= 50
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-110 text-white border-emerald-300 shadow-[0_0_18px_rgba(16,185,129,0.55)]'
                        : 'bg-slate-900/90 text-slate-500 border-slate-700 cursor-not-allowed'
                    }">
              ⚡ REVIVE NOW (50 YEN)
            </button>
          ` : ''}
          ${canReplay ? `
            <button onclick="BattleModule.retryStage()"
                    class="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-game text-xs uppercase font-bold border border-sky-300">
              Replay
            </button>
          ` : ''}
          ${hasNext ? `
            <button onclick="BattleModule.nextStage()"
                    class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:brightness-110 text-white font-game text-xs uppercase font-bold border border-amber-300">
              Next Stage &gt;
            </button>
          ` : ''}
        </div>
      </div>
    `;
    el.classList.remove('hidden');
  },

  reviveBattle() {
    if (this.resultState !== 'defeat') return;
    if (PlayerState.yen < 50) {
      UI.showToast('Not enough YEN! Need 50 YEN to revive.', 'error');
      return;
    }

    PlayerState.yen -= 50;
    UI.renderHUD();

    this.catBaseHp = this.catBaseMaxHp;
    this.resultState = null;
    this.baseExplosion = null;
    this.paused = false;

    this.walletLv = this.MAX_WALLET_LV;
    this.battleYen = this.getWalletCap(this.MAX_WALLET_LV);

    PlayerState.deck.forEach(uid => {
      this.cooldowns[uid] = 0;
      this.readyFlash[uid] = 0.6;
    });

    this.enemies.forEach((e, idx) => {
      if (e.hp <= 0) return;
      e.x = this.ENEMY_BASE_X - 56 - Math.min(idx * 18, 120);
      e.kbVel = 0;
      e.kbAir = 0;
      e.kbAirVel = 0;
      e.animState = 'run';
      e.atkAnimTimer = 0;
      e.atkTimer = 0.6;
    });

    this.runDust = [];
    this.smokePuffs = [];
    this.debris = [];
    this.shockwaves = [];
    this.vfxEffects = [];
    this.tornadoZones = [];
    const overlay = document.getElementById('battle-result-overlay');
    if (overlay) {
      overlay.classList.add('hidden');
      overlay.innerHTML = '';
    }

    this.triggerShake(12, 0.35);
    if (typeof SoundFX !== 'undefined') SoundFX.play('revive');
    this.spawnBattleCatsSmoke(this.CAT_BASE_X + 30, this.GROUND_Y - 100, 2.2, '#34d399');
    this.addFloat(this.CAT_BASE_X + 40, this.GROUND_Y - 145, 'REVIVED • MAX WALLET & 0s CD!', '#34d399');
    this.syncControlsDOM();
  },

  exitToStory() {
    this.stop();
    StageModule.activeMode = this.battleMode === 'challenge'
      ? 'challenge'
      : this.battleMode === 'legend'
        ? 'legend'
        : 'story';
    UI.switchTab('play', true);
  },

  retryStage() {
    if (!this.map) return;
    if (this.battleMode === 'challenge' && this.challengeCfg) {
      ChallengeModule.startChallenge(this.challengeCfg.tier.id);
      return;
    }
    if (this.battleMode === 'legend' && this.legendCfg) {
      LegendStageModule.startLegend(this.legendCfg.id);
      return;
    }
    StoryModule.selectedMapId = this.map.id;
    StoryModule.selectedStageNum = this.stageNum;
    StoryModule.startSelectedStage();
  },

  nextStage() {
    if (!this.map) return;
    StoryModule.selectedMapId = this.map.id;
    StoryModule.selectedStageNum = Math.min(StoryModule.STAGES_PER_MAP, this.stageNum + 1);
    StoryModule.startSelectedStage();
  },

  loop(ts) {
    if (!this.active) return;
    try {
      const rawDt = this.lastTs ? Math.min(0.05, (ts - this.lastTs) / 1000) : 0.016;
      this.lastTs = ts;

      const dt = rawDt * (this.speedMult || 1);
      const restarted = this.update(dt, rawDt);
      if (restarted) return;
      this.draw();

      // Throttle HUD DOM updates to ~12Hz (deploy/wallet/speed still sync immediately on click)
      this.domSyncTimer += rawDt;
      if (this.domSyncTimer >= 0.08) {
        this.domSyncTimer = 0;
        this.syncControlsDOM();
      }

      this.rafId = requestAnimationFrame((nextTs) => this.loop(nextTs));
    } catch (err) {
      console.error('[BattleModule.loop Error]', err);
      const box = document.getElementById('debug-error-box');
      if (box) {
        box.classList.remove('hidden');
        box.innerHTML += `<div class="mb-1">❌ <b>Battle Error:</b> ${err && err.message ? err.message : err}</div>`;
      }
    }
  },

  render() {
    const deckButtons = PlayerState.deck.map(uid => {
      const inv = PlayerState.inventory.find(i => i.uid === uid);
      if (!inv) return '';
      const u = DataHelper.getUnit(inv.unitId);
      const r = DataHelper.getRarity(u.rarity);
      const stats = DataHelper.getUnitStats(inv);

      return `
        <button id="deploy-btn-${uid}"
                onpointerdown="event.preventDefault(); BattleModule.deployUnit('${uid}')"
                class="relative h-20 sm:h-24 rounded-2xl bg-slate-900 border-2 overflow-hidden flex flex-col items-center justify-between p-1.5 transition hover:brightness-110 active:scale-95"
                style="border-color: ${r.border}">
          <div class="w-full flex-1 flex items-center justify-center overflow-hidden pointer-events-none">
            ${AvatarHelper.renderImg(u, 'unit', 'w-14 h-14 sm:w-16 sm:h-16', inv.traitId)}
          </div>
          <div class="w-full flex items-center justify-between px-1 text-[10px] font-extrabold bg-slate-950/85 rounded-lg py-0.5 pointer-events-none">
            <span class="text-white truncate max-w-[65%]">${u.name}</span>
            <span class="text-amber-300">${stats.cost}</span>
          </div>
          <div id="deploy-cd-${uid}" class="absolute inset-x-0 bottom-0 bg-slate-950/75 transition-all pointer-events-none" style="height: 0%"></div>
          <span id="deploy-cd-txt-${uid}" class="absolute inset-0 flex items-center justify-center font-game text-sm font-bold text-white drop-shadow pointer-events-none"></span>
        </button>
      `;
    }).join('');

    return `
      <div class="w-full h-full relative bg-slate-950 select-none overflow-hidden">

        <canvas id="battle-canvas" width="${this.WORLD_W}" height="${this.WORLD_H}"
                class="absolute inset-0 w-full h-full block"></canvas>

        <div class="absolute top-3 inset-x-4 flex items-center justify-between gap-3 z-10 pointer-events-none">
          <div class="flex items-center gap-2.5 pointer-events-auto">
            <button onclick="BattleModule.openMenuWarning()"
                    class="px-3.5 py-1.5 rounded-xl bg-slate-900/80 hover:bg-rose-600/40 text-slate-200 border border-slate-600/80 backdrop-blur-sm font-game text-xs uppercase font-bold transition">
              Menu
            </button>
            <div class="px-3 py-1 rounded-xl bg-slate-900/75 border border-slate-700/70 backdrop-blur-sm font-game text-sm sm:text-base font-bold text-white">
              ${this.battleMode === 'secret' ? `<span class="text-emerald-300">[SECRET STAGE]</span> Mihark Duel` : `${this.battleMode === 'challenge' && this.challengeCfg ? `<span class="text-cyan-300">[${this.challengeCfg.tier.difficultyLabel}]</span> ` : this.battleMode === 'legend' ? `<span class="text-purple-300">[LEGEND]</span> ` : ''}${this.map ? this.map.name : 'Story'} <span class="text-amber-300">${this.battleMode === 'legend' ? '• 3-Boss Rush' : `• Stage ${this.stageNum}`}</span>`}
            </div>
          </div>

          <div class="flex items-center gap-2.5 pointer-events-auto">
            <div class="px-3.5 py-1.5 rounded-xl bg-slate-900/80 border border-amber-400/70 backdrop-blur-sm flex items-center gap-2">
              <span class="text-[10px] font-extrabold uppercase text-amber-300">YEN:</span>
              <span id="battle-yen-display" class="font-game text-sm font-bold text-white">0 / 1,000</span>
            </div>
            <button id="btn-battle-speed" onpointerdown="event.preventDefault(); BattleModule.toggleSpeed()"
                    class="px-3.5 py-1.5 rounded-xl bg-slate-900/80 text-slate-200 font-game text-xs font-bold border border-slate-600 backdrop-blur-sm transition">
              1x SPEED
            </button>
            <button onclick="BattleModule.toggleFullscreen()"
                    class="px-3.5 py-1.5 rounded-xl bg-slate-900/80 hover:bg-slate-700 text-slate-200 font-game text-xs font-bold border border-slate-600 backdrop-blur-sm transition">
              ⛶
            </button>
          </div>
        </div>

        <div class="absolute bottom-3 inset-x-4 z-10 pointer-events-none">
          <div class="max-w-5xl mx-auto grid grid-cols-6 gap-2.5 items-stretch pointer-events-auto">
            <button id="btn-wallet-upgrade" onpointerdown="event.preventDefault(); BattleModule.upgradeWallet()"
                    class="h-20 sm:h-24 rounded-2xl bg-gradient-to-b from-amber-600/45 to-slate-900/90 border-2 border-amber-400/80 hover:brightness-115 disabled:opacity-50 backdrop-blur-sm flex flex-col items-center justify-center p-2 text-center transition">
              <div class="text-[10px] font-extrabold text-amber-300 uppercase pointer-events-none">WALLET LV.1</div>
              <div class="font-game text-sm text-white pointer-events-none">180 YEN</div>
            </button>
            ${deckButtons}
          </div>
        </div>

        <div id="battle-menu-warning" class="hidden fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div class="bg-slate-900 border-2 border-rose-500 rounded-2xl p-6 max-w-sm w-full text-center shadow-2xl">
            <h3 class="font-game text-xl font-bold text-white mb-2">Leave Battle?</h3>
            <p class="text-xs font-bold text-slate-300 mb-5">Energy spent on this stage will not be refunded.</p>
            <div class="grid grid-cols-2 gap-3">
              <button onclick="BattleModule.closeMenuWarning()"
                      class="py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs uppercase">
                Resume
              </button>
              <button onclick="BattleModule.exitToStory()"
                      class="py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs uppercase">
                Exit Battle
              </button>
            </div>
          </div>
        </div>

        <div id="battle-result-overlay" class="hidden fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"></div>

      </div>
    `;
  }
};