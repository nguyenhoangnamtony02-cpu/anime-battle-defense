// ... existing code ...
const PlayerState = {
  yen: 100,
  exp: 1000,
  tokens: 0,
  traitRerolls: 0,
  statRerolls: 0,
  skippedTraits: [],
  skippedStatRanks: [],
  energy: 50,
  maxEnergy: 50,
  lastEnergyTick: Date.now(),
  equippedBase: 'free_base',
  unlockedBases: ['free_base'],
  relics: {},
  relicInventory: [],
  legendPity: { m1: 0, m2: 0, m3: 0 },
  machineUpgrades: { baseHp: 1, wallet: 1, energy: 1 },
  stars: {
    star_green: 0,
    star_blue: 0,
    star_red: 0,
    star_purple: 0,
    star_gold: 0,
    star_rainbow: 0
  },
  evoItems: {},
  challengeProgress: { c30m: -1, c24h: -1, c7d: -1 },
  battleItems: {
    gold_hunter: 0,
    max_lv: 0,
    speed_3x: 0,
    energy_refill: 0
  },
  claimedUserRanks: [],
  maxTeamSlots: 5,
  deck: ['u_gaku_start'],
  inventory: [
    {
      uid: 'u_gaku_start',
      unitId: 'u_c04',
      level: 1,
      plusLv: 0,
      traitId: 't_none',
      isEvo: false,
      statRanks: { hp: 'C', atk: 'C', range: 'C' }
    }
  ],
  storyProgress: {
    clearedStages: [],
    medals: {},
    fullGoldMaps: []
  },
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
    discoveredEnemies: [],
    discoveredBosses: [],
    claimedRewards: []
  }
};
// ... existing code ...