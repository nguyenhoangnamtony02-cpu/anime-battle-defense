/* File: main.js
   Application Entry Point — Clean Release Newbie Progression Mode */

const App = {
  RESET_MARKER_KEY: 'tbd_newbie_reset_v3',
  TEST_UNLOCK_ALL_UNITS: false,

  ensureMiharkData() {
    if (typeof UNIT_LIST !== 'undefined' && !UNIT_LIST.some(u => u.id === 'u_m06')) {
      UNIT_LIST.push({
        id: 'u_m06',
        name: 'Mihark',
        rarity: 'Mythical',
        hp: 15800,
        atk: 4950,
        range: 115,
        waveRange: 520,
        cost: 1320,
        cooldown: 60.0,
        speed: 20,
        type: 'AoE',
        canEvo: false,
        secretStageOnly: true,
        img: ''
      });
    }
    if (typeof BOSS_LIST !== 'undefined' && !BOSS_LIST.some(b => b.id === 'b_secret_m1')) {
      BOSS_LIST.push({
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
      });
    }
  },

  unlockAllUnitsForTest() {
    if (!this.TEST_UNLOCK_ALL_UNITS) return;
    if (typeof UNIT_LIST === 'undefined' || typeof PlayerState === 'undefined') return;
    if (!Array.isArray(PlayerState.inventory)) PlayerState.inventory = [];

    UNIT_LIST.forEach(u => {
      const owned = PlayerState.inventory.some(item => item.unitId === u.id);
      if (!owned) {
        PlayerState.inventory.push({
          uid: `inv_test_${u.id}`,
          unitId: u.id,
          level: 1,
          plusLv: 0,
          traitId: 't_none',
          isEvo: false,
          statRanks: { hp: 'C', atk: 'C', range: 'C' }
        });
      }
    });
  },

  init() {
    console.log('[THE BATTLE DEFENSE] Initializing modules...');

    const modules = [
      typeof DeckModule !== 'undefined' ? DeckModule : null,
      typeof TraitModule !== 'undefined' ? TraitModule : null,
      typeof StatsRerollModule !== 'undefined' ? StatsRerollModule : null,
      typeof EvoModule !== 'undefined' ? EvoModule : null,
      typeof LimitBreakModule !== 'undefined' ? LimitBreakModule : null,
      typeof StoryModule !== 'undefined' ? StoryModule : null,
      typeof ChallengeModule !== 'undefined' ? ChallengeModule : null,
      typeof LegendStageModule !== 'undefined' ? LegendStageModule : null,
      typeof StageModule !== 'undefined' ? StageModule : null,
      typeof SummonModule !== 'undefined' ? SummonModule : null,
      typeof ShopModule !== 'undefined' ? ShopModule : null,
      typeof IndexModule !== 'undefined' ? IndexModule : null,
      typeof QuestModule !== 'undefined' ? QuestModule : null,
      typeof DailyRewardModule !== 'undefined' ? DailyRewardModule : null,
      typeof BattlePassModule !== 'undefined' ? BattlePassModule : null,
      typeof BattleModule !== 'undefined' ? BattleModule : null
    ];

    try {
      // One-time wipe of old test saves so player starts clean as a Newbie
      try {
        if (localStorage.getItem(this.RESET_MARKER_KEY) !== 'done') {
          localStorage.removeItem('animebattle_save_v1');
          localStorage.removeItem('animebattle_save_v2');
          localStorage.setItem(this.RESET_MARKER_KEY, 'done');
        }
      } catch (e) {}

      // Load saved player progress (if any) before initializing UI/Modules
      if (typeof SaveManager !== 'undefined' && typeof SaveManager.loadFromStorage === 'function') {
        SaveManager.loadFromStorage();
      }

      // Always ensure Mihark unit & secret boss exist in runtime tables
      this.ensureMiharkData();

      // Test mode: unlock all units only (no currency/resource buffs)
      this.unlockAllUnitsForTest();

      if (typeof DataHelper !== 'undefined' && typeof DataHelper.syncDiscoveredUnits === 'function') {
        DataHelper.syncDiscoveredUnits();
      }

      if (typeof DataHelper !== 'undefined' && typeof DataHelper.syncEnergy === 'function') {
        DataHelper.syncEnergy();
      }
      modules.forEach(mod => {
        if (mod && typeof mod.init === 'function') {
          mod.init();
        }
      });
      if (typeof UI !== 'undefined' && typeof UI.init === 'function') {
        UI.init();
      }

      // Enable Auto-Save for normal progression
      if (typeof SaveManager !== 'undefined' && typeof SaveManager.enableAutoSave === 'function') {
        SaveManager.saveToStorage();
        SaveManager.enableAutoSave();
      }
    } catch (err) {
      console.error('[THE BATTLE DEFENSE] Init Error:', err);
      const box = document.getElementById('debug-error-box');
      if (box) {
        box.classList.remove('hidden');
        box.innerHTML += `<div class="mb-1">❌ <b>App.init Error:</b> ${err.message}</div>`;
      }
    }
  }
};

window.addEventListener('DOMContentLoaded', () => {
  App.init();
});