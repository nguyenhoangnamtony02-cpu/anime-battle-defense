/* File: story.js
   3-Column Story Mode UI matching the wireframe:
   Left: Map List | Center: Equipped Team + Pre-Battle Settings (with Lock) + Rewards | Right: Stage List (30 Stages/Map, Boss every 10 stages) */

const StoryModule = {
  selectedMapId: 'm1',
  selectedStageNum: 1,

  init() {
    this.ensureBattleItems();
    console.log('[StoryModule] Ready');
  },

  STAGES_PER_MAP: 30,

  MEDAL_INFO: {
    1: { tier: 1, label: 'BRONZE', icon: '🥉', color: '#f97316' },
    2: { tier: 2, label: 'SILVER', icon: '🥈', color: '#cbd5e1' },
    3: { tier: 3, label: 'GOLD',   icon: '🥇', color: '#facc15' }
  },

  BASE_CATALOG: [
    { id: 'free_base', name: 'Starter House', mapId: null },
    { id: 'base_1',    name: 'Pirate Ship (Map 1)', mapId: 'm1' },
    { id: 'base_2',    name: 'Ramen Shop (Map 2)',  mapId: 'm2' },
    { id: 'base_3',    name: 'Capsule Base (Map 3)', mapId: 'm3' }
  ],

  maps: [
    {
      id: 'm1',
      name: 'Map 1: New Sea',
      subtitle: 'Chapter 1 • East Waters',
      accent: '#38bdf8',
      baseExp: 120,
      unlockBaseId: 'base_1',
      bosses: { 10: 'b_m1_01', 20: 'b_m1_02', 30: 'b_m1_03' }
    },
    {
      id: 'm2',
      name: 'Map 2: Leaf Village',
      subtitle: 'Chapter 2 • Hidden Forest',
      accent: '#4ade80',
      baseExp: 320,
      unlockBaseId: 'base_2',
      bosses: { 10: 'b_m2_01', 20: 'b_m2_02', 30: 'b_m2_03' }
    },
    {
      id: 'm3',
      name: 'Map 3: Earth',
      subtitle: 'Chapter 3 • Alien Invasion',
      accent: '#fb923c',
      baseExp: 650,
      unlockBaseId: 'base_3',
      bosses: { 10: 'b_m3_01', 20: 'b_m3_02', 30: 'b_m3_03' }
    }
  ],

  settingOptions: [
    { key: 'speed2x',    label: '2x Speed',    desc: 'Double battle speed',           free: true,  iconKey: null,          fallbackIcon: '⚡' },
    { key: 'speed3x',    label: '3x Speed',    desc: 'Triple battle speed (1/run)',   free: false, iconKey: 'speed_3x',    fallbackIcon: '⏩' },
    { key: 'richCat',    label: 'Max Lv',      desc: 'Start Max Wallet Lv (1/run)',   free: false, iconKey: 'max_lv',      fallbackIcon: '💰' },
    { key: 'goldHunter', label: 'Gold Hunter', desc: '100% Gold Medal drop (1/run)',  free: false, iconKey: 'gold_hunter', fallbackIcon: '🥇' }
  ],

  ensureBattleItems() {
    if (!PlayerState.battleItems) {
      PlayerState.battleItems = { gold_hunter: 0, max_lv: 0, speed_3x: 0, energy_refill: 0 };
    }
    return PlayerState.battleItems;
  },

  getItemQty(iconKey) {
    if (!iconKey) return Infinity;
    const items = this.ensureBattleItems();
    return items[iconKey] || 0;
  },

  getStageEnergyCost(mapId, stageNum) {
    const mapIdx = mapId === 'm1' ? 0 : mapId === 'm2' ? 1 : 2;
    const isBoss = this.isBossStage(stageNum);
    return isBoss ? (10 + mapIdx * 5) : (5 + mapIdx * 3);
  },

  getStageKey(mapId, stageNum) {
    return `${mapId}_${stageNum}`;
  },

  isStageCleared(mapId, stageNum) {
    return PlayerState.storyProgress.clearedStages.includes(this.getStageKey(mapId, stageNum));
  },

  isMapUnlocked(mapId) {
    const idx = this.maps.findIndex(m => m.id === mapId);
    if (idx <= 0) return true;
    const prevMap = this.maps[idx - 1];
    return this.isStageCleared(prevMap.id, this.STAGES_PER_MAP);
  },

  isStageUnlocked(mapId, stageNum) {
    if (!this.isMapUnlocked(mapId)) return false;
    if (stageNum === 1) return true;
    return this.isStageCleared(mapId, stageNum - 1);
  },

  getHighestUnlockedStage(mapId) {
    for (let s = this.STAGES_PER_MAP; s >= 1; s--) {
      if (this.isStageUnlocked(mapId, s)) return s;
    }
    return 1;
  },

  getClearedCount(mapId) {
    let count = 0;
    for (let s = 1; s <= this.STAGES_PER_MAP; s++) {
      if (this.isStageCleared(mapId, s)) count++;
    }
    return count;
  },

  getStageMedal(mapId, stageNum) {
    if (!PlayerState.storyProgress.medals) PlayerState.storyProgress.medals = {};
    return PlayerState.storyProgress.medals[this.getStageKey(mapId, stageNum)] || 0;
  },

  getMapMedalCounts(mapId) {
    let anyCount = 0;
    let goldCount = 0;
    for (let s = 1; s <= this.STAGES_PER_MAP; s++) {
      const m = this.getStageMedal(mapId, s);
      if (m >= 1) anyCount++;
      if (m === 3) goldCount++;
    }
    return { anyCount, goldCount };
  },

  equipBase(baseId) {
    if (!PlayerState.unlockedBases) PlayerState.unlockedBases = ['free_base'];
    if (!PlayerState.unlockedBases.includes(baseId)) {
      const meta = this.BASE_CATALOG.find(b => b.id === baseId);
      UI.showToast(`Collect 30/30 medals on that map to unlock ${meta ? meta.name : baseId}!`, 'warn');
      return;
    }
    PlayerState.equippedBase = baseId;
    const meta = this.BASE_CATALOG.find(b => b.id === baseId);
    UI.showToast(`Equipped Base: ${meta ? meta.name : baseId}`, 'success');
    this.refresh(true);
  },

  isBossStage(stageNum) {
    return stageNum % 10 === 0;
  },

  getStageRewards(map, stageNum) {
    const firstClear = !this.isStageCleared(map.id, stageNum);
    const isBoss = this.isBossStage(stageNum);
    const exp = Math.round(map.baseExp + stageNum * (map.baseExp * 0.15) + (isBoss ? map.baseExp * 0.8 : 0));

    if (isBoss) {
      return {
        firstClear,
        isBoss: true,
        yen: firstClear ? 100 : 0,
        rerolls: firstClear ? 5 : 0,
        exp
      };
    }

    return {
      firstClear,
      isBoss: false,
      yen: firstClear ? 50 : 0,
      rerolls: 0,
      exp
    };
  },

  selectMap(mapId) {
    if (!this.isMapUnlocked(mapId)) {
      UI.showToast('Clear Stage 30 of the previous map to unlock this map!', 'warn');
      return;
    }
    this.selectedMapId = mapId;
    this.selectedStageNum = this.getHighestUnlockedStage(mapId);
    this.refresh(false);
  },

  selectStage(stageNum) {
    if (!this.isStageUnlocked(this.selectedMapId, stageNum)) {
      UI.showToast(`Clear Stage ${stageNum - 1} first to unlock Stage ${stageNum}!`, 'warn');
      return;
    }
    this.selectedStageNum = stageNum;
    this.refresh(true);
  },

  toggleSetting(key) {
    const opt = this.settingOptions.find(o => o.key === key);
    if (!opt) return;

    const currentlyOn = !!PlayerState.battleSettings[key];
    if (!currentlyOn && !opt.free) {
      const qty = this.getItemQty(opt.iconKey);
      if (qty <= 0) {
        UI.showToast(`Out of ${opt.label}! Buy more in Shop.`, 'error');
        return;
      }
    }

    PlayerState.battleSettings[key] = !currentlyOn;
    if (PlayerState.battleSettings[key]) {
      if (key === 'speed3x') PlayerState.battleSettings.speed2x = false;
      if (key === 'speed2x') PlayerState.battleSettings.speed3x = false;
    }
    this.refresh(true);
  },

  toggleLockSettings() {
    PlayerState.battleSettings.locked = !PlayerState.battleSettings.locked;
    this.refresh(true);
  },

  // Launch the live 2D Battle Gameplay for the selected stage
  startSelectedStage() {
    DataHelper.syncEnergy();
    const map = this.maps.find(m => m.id === this.selectedMapId) || this.maps[0];
    const stageNum = this.selectedStageNum;

    if (!this.isStageUnlocked(map.id, stageNum)) {
      UI.showToast('This stage is still locked!', 'error');
      return;
    }

    if (PlayerState.deck.length === 0) {
      UI.showToast('Equip at least 1 unit before entering battle!', 'error');
      return;
    }

    const energyCost = this.getStageEnergyCost(map.id, stageNum);
    if (PlayerState.energy < energyCost) {
      UI.showToast(`Not enough Energy! Need ${energyCost} Energy.`, 'error');
      return;
    }

    const items = this.ensureBattleItems();
    let useSpeed3x = false;
    let useMaxLv = false;
    let useGoldHunter = false;

    if (PlayerState.battleSettings.speed3x) {
      if ((items.speed_3x || 0) > 0) {
        items.speed_3x -= 1;
        useSpeed3x = true;
      } else {
        PlayerState.battleSettings.speed3x = false;
      }
    }
    if (PlayerState.battleSettings.richCat) {
      if ((items.max_lv || 0) > 0) {
        items.max_lv -= 1;
        useMaxLv = true;
      } else {
        PlayerState.battleSettings.richCat = false;
      }
    }
    if (PlayerState.battleSettings.goldHunter) {
      if ((items.gold_hunter || 0) > 0) {
        items.gold_hunter -= 1;
        useGoldHunter = true;
      } else {
        PlayerState.battleSettings.goldHunter = false;
      }
    }

    const useSpeed2x = !useSpeed3x && !!PlayerState.battleSettings.speed2x;

    PlayerState.energy -= energyCost;
    UI.renderHUD();
    BattleModule.startStoryStage(map, stageNum, {
      useSpeed2x,
      useSpeed3x,
      useMaxLv,
      useGoldHunter
    });
  },

  // Called by BattleModule when the player destroys the Enemy Base
  onBattleVictory(map, stageNum, useGoldHunter = false) {
    const reward = this.getStageRewards(map, stageNum);
    const key = this.getStageKey(map.id, stageNum);

    if (reward.firstClear) {
      PlayerState.storyProgress.clearedStages.push(key);
    }

    PlayerState.yen += reward.yen;
    PlayerState.exp += reward.exp;
    PlayerState.traitRerolls += reward.rerolls;

    // Medal Drop Roll: Gold Hunter = 100% Gold! Otherwise None (35%), Bronze (35%), Silver (20%), Gold (10%)
    // Higher rarity already owned -> never drops a lower tier
    if (!PlayerState.storyProgress.medals) PlayerState.storyProgress.medals = {};
    if (!PlayerState.storyProgress.fullGoldMaps) PlayerState.storyProgress.fullGoldMaps = [];
    if (!PlayerState.unlockedBases) PlayerState.unlockedBases = ['free_base'];

    const currentMedal = PlayerState.storyProgress.medals[key] || 0;
    let rolledTier = 0;
    if (currentMedal < 3) {
      if (useGoldHunter) {
        rolledTier = 3; // 100% Gold Medal guaranteed
      } else {
        const roll = Math.random() * 100;
        if (roll < 10)      rolledTier = 3; // Gold
        else if (roll < 30) rolledTier = 2; // Silver
        else if (roll < 65) rolledTier = 1; // Bronze
        else                rolledTier = 0; // None
      }
    }

    let medalDrop = null;
    let unlockedBaseName = '';
    let fullGoldBonus = false;

    if (rolledTier > currentMedal) {
      PlayerState.storyProgress.medals[key] = rolledTier;
      medalDrop = this.MEDAL_INFO[rolledTier];

      const { anyCount, goldCount } = this.getMapMedalCounts(map.id);

      // Full 30/30 medals on this map -> unlock map base
      if (anyCount >= this.STAGES_PER_MAP && map.unlockBaseId && !PlayerState.unlockedBases.includes(map.unlockBaseId)) {
        PlayerState.unlockedBases.push(map.unlockBaseId);
        const meta = this.BASE_CATALOG.find(b => b.id === map.unlockBaseId);
        unlockedBaseName = meta ? meta.name : map.unlockBaseId;
      }

      // Full 30/30 Gold medals on this map -> +50 Max Energy permanently
      if (goldCount >= this.STAGES_PER_MAP && !PlayerState.storyProgress.fullGoldMaps.includes(map.id)) {
        PlayerState.storyProgress.fullGoldMaps.push(map.id);
        DataHelper.syncEnergy();
        PlayerState.energy = Math.min(PlayerState.maxEnergy, PlayerState.energy + 50);
        fullGoldBonus = true;
      }
    }

    // Auto-reset battle items after stage unless LOCKED (and auto-uncheck if out of stock)
    const items = this.ensureBattleItems();
    if (!PlayerState.battleSettings.locked) {
      PlayerState.battleSettings.speed2x = false;
      PlayerState.battleSettings.speed3x = false;
      PlayerState.battleSettings.richCat = false;
      PlayerState.battleSettings.goldHunter = false;
    } else {
      if ((items.speed_3x || 0) <= 0) PlayerState.battleSettings.speed3x = false;
      if ((items.max_lv || 0) <= 0) PlayerState.battleSettings.richCat = false;
      if ((items.gold_hunter || 0) <= 0) PlayerState.battleSettings.goldHunter = false;
    }

    // Automatically advance selection to the newly unlocked next stage
    if (stageNum < this.STAGES_PER_MAP) {
      this.selectedStageNum = stageNum + 1;
    }

    UI.renderHUD();
    return {
      ...reward,
      medalDrop,
      unlockedBaseName,
      fullGoldBonus
    };
  },

  refresh(preserveScroll = true) {
    const container = document.getElementById('app-content');
    if (!container || UI.currentTab !== 'play') return;

    const oldStageScroll = document.getElementById('story-stage-scroll');
    const savedStageScroll = preserveScroll && oldStageScroll ? oldStageScroll.scrollTop : 0;

    container.innerHTML = StageModule.render();

    const newStageScroll = document.getElementById('story-stage-scroll');
    if (newStageScroll && savedStageScroll > 0) {
      newStageScroll.scrollTop = savedStageScroll;
    }
  },

  renderEquippedTeamBox() {
    let slots = '';
    for (let i = 0; i < PlayerState.maxTeamSlots; i++) {
      const uid = PlayerState.deck[i];
      const invItem = PlayerState.inventory.find(x => x.uid === uid);

      if (invItem) {
        const unit = DataHelper.getUnit(invItem.unitId);
        const r = DataHelper.getRarity(unit.rarity);
        slots += `
          <div class="rounded-xl p-1.5 bg-slate-950 border flex flex-col items-center text-center" style="border-color: ${r.border}">
            ${AvatarHelper.renderImg(unit, 'unit', 'w-10 h-10 rounded-lg object-cover border border-slate-700 mb-1', invItem.traitId)}
            <div class="text-[10px] font-extrabold text-white truncate w-full">${unit.name}</div>
            <div class="text-[9px] font-bold text-slate-400">${DataHelper.formatLevel(invItem)}</div>
          </div>
        `;
      } else {
        slots += `
          <div class="rounded-xl p-1.5 bg-slate-950/60 border border-dashed border-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-500">
            Empty
          </div>
        `;
      }
    }

    return `
      <div class="neon-panel neon-panel-sky rounded-2xl p-3.5 shrink-0">
        <div class="flex items-center justify-between mb-2">
          <span class="font-game text-xs uppercase tracking-wider text-sky-300 neon-title">
            Equipped Team (${PlayerState.deck.length}/${PlayerState.maxTeamSlots})
          </span>
          <button onclick="UI.switchTab('unit')" class="text-[11px] font-extrabold text-indigo-300 hover:text-white transition">
            Edit Team &gt;
          </button>
        </div>
        <div class="grid grid-cols-5 gap-2">
          ${slots}
        </div>
      </div>
    `;
  },

  renderPreBattleSettingsBox() {
    const locked = PlayerState.battleSettings.locked;

    return `
      <div class="flex-1 neon-panel neon-panel-sky rounded-2xl p-3.5 flex flex-col justify-between gap-2.5 min-h-0 overflow-y-auto">
        <div>
          <div class="flex items-center justify-between mb-2">
            <div>
              <div class="font-game text-xs uppercase tracking-wider text-white neon-title">Pre-Battle Setup</div>
              <div class="text-[10px] font-bold text-slate-400">2x Speed is FREE • Other boosters consume 1 item per run (buy in Shop)</div>
            </div>
            <button onclick="StoryModule.toggleLockSettings()"
                    class="px-3 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider border transition ${
                      locked
                        ? 'bg-amber-500/20 text-amber-300 border-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.3)]'
                        : 'bg-slate-950 text-slate-400 hover:text-white border-slate-700'
                    }">
              ${locked ? 'LOCKED (AUTO)' : 'UNLOCKED'}
            </button>
          </div>

          <div class="grid grid-cols-2 gap-2">
            ${this.settingOptions.map(opt => {
              const qty = this.getItemQty(opt.iconKey);
              const outOfStock = !opt.free && qty <= 0;
              const active = !!PlayerState.battleSettings[opt.key] && !outOfStock;
              return `
                <button onclick="StoryModule.toggleSetting('${opt.key}')"
                        class="text-left p-2 rounded-xl border transition flex items-center gap-2.5 ${
                          active
                            ? 'bg-sky-500/20 border-sky-400 text-white shadow-[0_0_12px_rgba(56,189,248,0.22)]'
                            : outOfStock
                              ? 'bg-slate-950/60 border-slate-800/80 text-slate-500 opacity-75 hover:border-rose-500/50'
                              : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-600'
                        }">
                  <div class="w-9 h-9 rounded-lg bg-slate-900 border border-slate-700/80 flex items-center justify-center shrink-0 p-1">
                    ${opt.iconKey ? AvatarHelper.renderCurrencyIcon(opt.iconKey, 'w-7 h-7', opt.fallbackIcon) : `<span class="text-lg">${opt.fallbackIcon}</span>`}
                  </div>
                  <div class="min-w-0 flex-1">
                    <div class="flex items-center justify-between gap-1">
                      <span class="text-xs font-extrabold truncate ${active ? 'text-sky-300' : 'text-slate-200'}">${opt.label}</span>
                      <span class="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded shrink-0 ${
                        opt.free
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : outOfStock
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                            : 'bg-slate-900 text-amber-300 border border-amber-400/40'
                      }">
                        ${opt.free ? 'FREE' : `x${qty}`}
                      </span>
                    </div>
                    <div class="text-[10px] font-bold text-slate-400 truncate mt-0.5">${opt.desc}</div>
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  },

  renderRewardsBox(currentMap) {
    const stageNum = this.selectedStageNum;
    const reward = this.getStageRewards(currentMap, stageNum);
    const energyCost = this.getStageEnergyCost(currentMap.id, stageNum);
    const boss = reward.isBoss ? DataHelper.getBoss(currentMap.bosses[stageNum]) : null;
    const medalTier = this.getStageMedal(currentMap.id, stageNum);
    const medalObj = medalTier > 0 ? this.MEDAL_INFO[medalTier] : null;
    const hasEnoughEnergy = PlayerState.energy >= energyCost;

    return `
      <div class="neon-panel neon-panel-amber rounded-2xl p-3.5 shrink-0 flex flex-col gap-2.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div class="flex items-center gap-2">
              <span class="font-game text-sm font-bold text-white uppercase">
                ${currentMap.name} • Stage ${stageNum}
              </span>
              ${boss ? `<span class="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-rose-500/20 text-rose-300 border border-rose-500/50">BOSS: ${boss.name}</span>` : ''}
              ${medalObj ? `<span class="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-slate-950 border" style="color:${medalObj.color}; border-color:${medalObj.color}">${medalObj.icon} ${medalObj.label}</span>` : ''}
            </div>
            <div class="text-[10px] font-bold text-slate-400 mt-0.5">
              ${reward.firstClear ? 'First Clear Bonus Available • Medal Drop Chance' : 'Stage Cleared • Farm EXP & Higher Medals (🥉🥈🥇)'}
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <button onclick="StoryModule.startSelectedStage()"
                    class="px-5 py-2.5 rounded-xl font-game text-sm uppercase tracking-wider font-bold border transition ${
                      hasEnoughEnergy
                        ? 'bg-gradient-to-r from-amber-500 to-orange-600 hover:brightness-110 text-white border-amber-300 shadow-[0_0_18px_rgba(249,115,22,0.45)]'
                        : 'bg-slate-900 text-slate-500 border-slate-700 cursor-not-allowed'
                    }">
              PLAY STAGE (${energyCost} ⚡)
            </button>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2 text-xs font-extrabold">
          <span class="px-2.5 py-1 rounded-lg bg-slate-950 border border-emerald-400/40 text-emerald-400">
            +${reward.exp.toLocaleString()} EXP
          </span>
          ${reward.yen > 0 ? `
            <span class="px-2.5 py-1 rounded-lg bg-slate-950 border border-amber-400/40 text-amber-300">
              +${reward.yen.toLocaleString()} YEN (1st Clear)
            </span>
          ` : ''}
          ${reward.rerolls > 0 ? `
            <span class="px-2.5 py-1 rounded-lg bg-slate-950 border border-fuchsia-400/40 text-fuchsia-300">
              +${reward.rerolls} Trait Rerolls (Boss 1st)
            </span>
          ` : ''}
          <span class="px-2.5 py-1 rounded-lg bg-slate-950 border border-yellow-400/30 text-yellow-200">
            🏅 Medal Drop: 🥉 / 🥈 / 🥇
          </span>
        </div>
      </div>
    `;
  },

  render() {
    const currentMap = this.maps.find(m => m.id === this.selectedMapId) || this.maps[0];

    // Build 30 stages list for the Right Column
    let stageRows = '';
    for (let s = 1; s <= this.STAGES_PER_MAP; s++) {
      const unlocked = this.isStageUnlocked(currentMap.id, s);
      const cleared = this.isStageCleared(currentMap.id, s);
      const isBoss = this.isBossStage(s);
      const isSelected = this.selectedStageNum === s;
      const boss = isBoss ? DataHelper.getBoss(currentMap.bosses[s]) : null;
      const medalTier = this.getStageMedal(currentMap.id, s);
      const medalObj = medalTier > 0 ? this.MEDAL_INFO[medalTier] : null;

      stageRows += `
        <button onclick="StoryModule.selectStage(${s})"
                class="w-full text-left px-3 py-2.5 rounded-xl border transition flex items-center justify-between gap-2 ${
                  isSelected
                    ? 'bg-slate-800 border-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.25)]'
                    : unlocked
                      ? (isBoss ? 'bg-rose-950/40 border-rose-500/50 hover:border-rose-400' : 'bg-slate-950/90 border-slate-800 hover:border-slate-600')
                      : 'bg-slate-950/40 border-slate-900 opacity-50 cursor-not-allowed'
                }">
          <div class="min-w-0">
            <div class="flex items-center gap-1.5">
              <span class="font-game text-xs font-bold ${isBoss ? 'text-rose-400' : 'text-white'}">
                Stage ${s}
              </span>
              ${isBoss ? `<span class="px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase bg-rose-500/20 text-rose-300 border border-rose-500/50">BOSS</span>` : ''}
              ${medalObj ? `<span title="${medalObj.label} Medal" class="text-xs leading-none">${medalObj.icon}</span>` : ''}
            </div>
            <div class="text-[10px] font-bold text-slate-400 truncate mt-0.5">
              ${boss ? boss.name : (cleared ? 'EXP & Medal Farm' : '1st Clear: 50 YEN + EXP')}
            </div>
          </div>

          <span class="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded shrink-0 ${
            cleared
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              : unlocked
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'bg-slate-800 text-slate-500'
          }">
            ${cleared ? 'CLEAR' : unlocked ? 'OPEN' : 'LOCK'}
          </span>
        </button>
      `;
    }

    return `
      <div class="h-full grid grid-cols-12 gap-4 min-h-0">

        <!-- LEFT COLUMN: MAP LIST -->
        <div class="col-span-12 lg:col-span-3 neon-panel neon-panel-sky rounded-2xl p-4 flex flex-col min-h-0">
          <div class="font-game text-sm uppercase tracking-wider text-white neon-title mb-3 pb-2 border-b border-sky-400/20 shrink-0">
            Map List
          </div>
          <div class="flex-1 overflow-y-auto flex flex-col gap-2.5 pr-1">
            ${this.maps.map(m => {
              const unlocked = this.isMapUnlocked(m.id);
              const clearedCount = this.getClearedCount(m.id);
              const { anyCount, goldCount } = this.getMapMedalCounts(m.id);
              const active = m.id === currentMap.id;

              return `
                <button onclick="StoryModule.selectMap('${m.id}')"
                        class="w-full text-left p-3.5 rounded-xl border-2 transition ${
                          active
                            ? 'bg-slate-800 border-amber-400 shadow-[0_0_14px_rgba(251,191,36,0.2)]'
                            : unlocked
                              ? 'bg-slate-950 border-slate-800 hover:border-slate-600'
                              : 'bg-slate-950/40 border-slate-900 opacity-50'
                        }">
                  <div class="flex items-center justify-between gap-2 mb-1">
                    <span class="font-game text-sm font-bold text-white">${m.name}</span>
                    <span class="text-[10px] font-extrabold uppercase ${unlocked ? 'text-emerald-400' : 'text-slate-500'}">
                      ${unlocked ? `${clearedCount}/${this.STAGES_PER_MAP}` : 'LOCKED'}
                    </span>
                  </div>
                  <div class="text-[11px] font-bold text-slate-400">${m.subtitle}</div>
                  <div class="flex items-center justify-between text-[10px] font-extrabold mt-1.5">
                    <span class="text-amber-300">🏅 ${anyCount}/30</span>
                    <span class="text-yellow-300">🥇 ${goldCount}/30 ${goldCount >= this.STAGES_PER_MAP ? '(+50⚡)' : ''}</span>
                  </div>
                  <div class="mt-1.5 h-1.5 rounded-full bg-slate-900 overflow-hidden">
                    <div class="h-full rounded-full" style="width: ${(clearedCount / this.STAGES_PER_MAP) * 100}%; background: ${m.accent}"></div>
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- MIDDLE COLUMN: EQUIPPED TEAM + PRE-BATTLE SETUP (LOCKABLE) + REWARDS -->
        <div class="col-span-12 lg:col-span-6 flex flex-col gap-3.5 min-h-0">
          ${this.renderEquippedTeamBox()}
          ${this.renderPreBattleSettingsBox()}
          ${this.renderRewardsBox(currentMap)}
        </div>

        <!-- RIGHT COLUMN: STAGE LIST (1-30, BOSS EVERY 10 STAGES) -->
        <div class="col-span-12 lg:col-span-3 neon-panel neon-panel-amber rounded-2xl p-4 flex flex-col min-h-0">
          <div class="flex items-center justify-between mb-3 pb-2 border-b border-amber-400/20 shrink-0">
            <span class="font-game text-sm uppercase tracking-wider text-white neon-title">Stages</span>
            <span class="text-[11px] font-extrabold text-amber-300">
              ${this.getClearedCount(currentMap.id)}/${this.STAGES_PER_MAP}
            </span>
          </div>
          <div id="story-stage-scroll" class="flex-1 overflow-y-auto flex flex-col gap-2 pr-1">
            ${stageRows}
          </div>
        </div>

      </div>
    `;
  }
};