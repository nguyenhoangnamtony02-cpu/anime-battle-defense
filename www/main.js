/* File: main.js
   Application Entry Point: Resets old test save once, loads player save & enables Auto-Save */

const App = {
  RESET_MARKER_KEY: 'tbd_newbie_reset_v1',

  init() {
    console.log('[THE BATTLE DEFENSE] Initializing modules...');

    const modules = [
      typeof DeckModule !== 'undefined' ? DeckModule : null,
      typeof TraitModule !== 'undefined' ? TraitModule : null,
      typeof StatsRerollModule !== 'undefined' ? StatsRerollModule : null,
      typeof EvoModule !== 'undefined' ? EvoModule : null,
      typeof StoryModule !== 'undefined' ? StoryModule : null,
      typeof ChallengeModule !== 'undefined' ? ChallengeModule : null,
      typeof LegendStageModule !== 'undefined' ? LegendStageModule : null,
      typeof StageModule !== 'undefined' ? StageModule : null,
      typeof SummonModule !== 'undefined' ? SummonModule : null,
      typeof ShopModule !== 'undefined' ? ShopModule : null,
      typeof IndexModule !== 'undefined' ? IndexModule : null,
      typeof BattleModule !== 'undefined' ? BattleModule : null
    ];

    try {
      // One-time wipe of old test saves so every device starts fresh as Newbie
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