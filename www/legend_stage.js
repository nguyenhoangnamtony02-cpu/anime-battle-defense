/* File: legend_stage.js
   Legend Stage Mode + Pre-Battle Boosters (2x Speed, 3x Speed, Max Lv & Lock):
   - 3 Extreme Stages corresponding to the 3 Story Maps (Map 1, Map 2, Map 3).
   - Unlocks per Map ONLY after clearing all 30/30 Story stages of that Map.
   - Difficulty matches Weekly Challenge (Extreme) and spawns ONLY the 3 Bosses of that Map.
   - 100% Guaranteed Drop for that Map's exclusive Relic (Random Common -> Astral rarity)! */

const LegendStageModule = {
  pendingLegendId: null,
  boosterOptions: [
    { key: 'speed2x', label: '2x Speed', desc: 'Double speed',          free: true,  iconKey: null,       fallbackIcon: '⚡' },
    { key: 'speed3x', label: '3x Speed', desc: 'Triple speed (1/run)',  free: false, iconKey: 'speed_3x', fallbackIcon: '⏩' },
    { key: 'richCat', label: 'Max Lv',   desc: 'Max Wallet Lv (1/run)', free: false, iconKey: 'max_lv',   fallbackIcon: '💰' }
  ],

  STAGES: [
    {
      id: 'leg_m1',
      mapId: 'm1',
      title: 'LEGEND: NEW SEA',
      subtitle: 'All 3 New Sea Bosses • Extreme Boss Rush',
      relicId: 'rel_m1',
      energyCost: 25,
      accent: '#38bdf8',
      panelClass: 'neon-panel-sky',
      borderClass: 'border-sky-400/80',
      btnClass: 'from-sky-500 to-indigo-600 border-sky-300 shadow-[0_0_20px_rgba(56,189,248,0.45)]'
    },
    {
      id: 'leg_m2',
      mapId: 'm2',
      title: 'LEGEND: LEAF VILLAGE',
      subtitle: 'All 3 Leaf Village Bosses • Extreme Boss Rush',
      relicId: 'rel_m2',
      energyCost: 25,
      accent: '#4ade80',
      panelClass: 'neon-panel-emerald',
      borderClass: 'border-emerald-400/80',
      btnClass: 'from-emerald-500 to-teal-600 border-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.45)]'
    },
    {
      id: 'leg_m3',
      mapId: 'm3',
      title: 'LEGEND: EARTH',
      subtitle: 'All 3 Earth Bosses • Extreme Boss Rush',
      relicId: 'rel_m3',
      energyCost: 25,
      accent: '#f43f5e',
      panelClass: 'neon-panel-rose',
      borderClass: 'border-rose-500/85',
      btnClass: 'from-rose-600 to-purple-700 border-rose-300 shadow-[0_0_22px_rgba(244,63,94,0.5)]'
    }
  ],

  init() {
    this.ensureBattleItems();
    console.log('[LegendStageModule] Ready');
  },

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

  toggleBooster(key) {
    const opt = this.boosterOptions.find(o => o.key === key);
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
    this.refresh();
  },

  toggleLockBoosters() {
    PlayerState.battleSettings.locked = !PlayerState.battleSettings.locked;
    this.refresh();
  },

  refresh() {
    const container = document.getElementById('app-content');
    if (container && UI.currentTab === 'play' && StageModule.activeMode === 'legend') {
      container.innerHTML = StageModule.render();
    }
  },

  isMapLegendUnlocked(mapId) {
    if (typeof StoryModule === 'undefined') return false;
    return StoryModule.getClearedCount(mapId) >= StoryModule.STAGES_PER_MAP;
  },

  getMapBosses(map) {
    if (!map || !map.bosses) return [];
    return [10, 20, 30]
      .map(k => DataHelper.getBoss(map.bosses[k]))
      .filter(Boolean);
  },

  openBoosterModal(legendId) {
    DataHelper.syncEnergy();
    const cfg = this.STAGES.find(s => s.id === legendId);
    if (!cfg) return;
    const map = StoryModule.maps.find(m => m.id === cfg.mapId);
    if (!map) return;

    if (!this.isMapLegendUnlocked(cfg.mapId)) {
      UI.showToast(`Locked! Clear all 30/30 stages of ${map.name} in Story first.`, 'warn');
      return;
    }
    if (PlayerState.deck.length === 0) {
      UI.showToast('Equip at least 1 unit before entering Legend Stage!', 'error');
      return;
    }
    if (PlayerState.energy < cfg.energyCost) {
      UI.showToast(`Not enough Energy! Need ${cfg.energyCost} Energy.`, 'error');
      return;
    }

    this.pendingLegendId = legendId;
    this.refresh();
  },

  closeBoosterModal() {
    this.pendingLegendId = null;
    this.refresh();
  },

  confirmStartLegend() {
    const legendId = this.pendingLegendId;
    if (!legendId) return;
    this.pendingLegendId = null;
    this.startLegend(legendId);
  },

  startLegend(legendId) {
    DataHelper.syncEnergy();
    const cfg = this.STAGES.find(s => s.id === legendId);
    if (!cfg) return;

    const map = StoryModule.maps.find(m => m.id === cfg.mapId);
    if (!map) return;

    if (!this.isMapLegendUnlocked(cfg.mapId)) {
      UI.showToast(`Locked! Clear all 30/30 stages of ${map.name} in Story first.`, 'warn');
      return;
    }

    if (PlayerState.deck.length === 0) {
      UI.showToast('Equip at least 1 unit before entering Legend Stage!', 'error');
      return;
    }

    if (PlayerState.energy < cfg.energyCost) {
      UI.showToast(`Not enough Energy! Need ${cfg.energyCost} Energy.`, 'error');
      return;
    }

    // Consume enabled Pre-Battle Boosters
    const items = this.ensureBattleItems();
    let useSpeed3x = false;
    let useMaxLv = false;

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
    const useSpeed2x = !useSpeed3x && !!PlayerState.battleSettings.speed2x;

    PlayerState.energy -= cfg.energyCost;
    UI.renderHUD();
    BattleModule.startLegendStage(cfg, map, {
      useSpeed2x,
      useSpeed3x,
      useMaxLv
    });
  },

  // Called by BattleModule on destroying the Enemy Base in Legend Stage
  onBattleVictory(legendCfg) {
    if (!PlayerState.relics) PlayerState.relics = {};
    if (!Array.isArray(PlayerState.relicInventory)) PlayerState.relicInventory = [];
    if (!PlayerState.battleSettings) PlayerState.battleSettings = {};

    let relicDrop = null;
    const relicId = legendCfg && legendCfg.relicId;
    const relic = relicId
      ? ((typeof DataHelper !== 'undefined' && typeof DataHelper.getRelic === 'function')
          ? DataHelper.getRelic(relicId)
          : (typeof RELIC_LIST !== 'undefined' ? RELIC_LIST.find(r => r.id === relicId) : null))
      : null;

    if (relic) {
      let inst = null;
      if (typeof DataHelper !== 'undefined' && typeof DataHelper.addRelicInstance === 'function') {
        inst = DataHelper.addRelicInstance(relic.id);
      } else {
        // Safe fallback if data.js lacks addRelicInstance
        const table = typeof RELIC_RARITY_TABLE !== 'undefined' ? RELIC_RARITY_TABLE : [
          { rarity: 'Common', rate: 38, mult: 0.5 },
          { rarity: 'Rare', rate: 28, mult: 0.75 },
          { rarity: 'Epic', rate: 17, mult: 1.0 },
          { rarity: 'Legend', rate: 9.5, mult: 1.35 },
          { rarity: 'Mythical', rate: 4.5, mult: 1.8 },
          { rarity: 'Secret', rate: 2.0, mult: 2.4 },
          { rarity: 'Divine', rate: 0.75, mult: 3.2 },
          { rarity: 'Astral', rate: 0.25, mult: 4.2 }
        ];
        const total = table.reduce((s, t) => s + t.rate, 0);
        let roll = Math.random() * total;
        let picked = table[0].rarity;
        for (const row of table) {
          roll -= row.rate;
          if (roll <= 0) { picked = row.rarity; break; }
        }
        inst = {
          ruid: 'rel_' + Date.now() + '_' + Math.floor(Math.random() * 100000),
          relicId: relic.id,
          rarity: picked,
          equippedUnitUid: null
        };
        PlayerState.relicInventory.push(inst);
        PlayerState.relics[relic.id] = (PlayerState.relics[relic.id] || 0) + 1;
      }

      const rarityName = (inst && inst.rarity) || 'Common';
      let stats = null;
      if (typeof DataHelper !== 'undefined' && typeof DataHelper.getRelicStats === 'function') {
        stats = DataHelper.getRelicStats(relic.id, rarityName);
      } else {
        const multMap = { Common: 0.5, Rare: 0.75, Epic: 1.0, Legend: 1.35, Mythical: 1.8, Secret: 2.4, Divine: 3.2, Astral: 4.2 };
        const m = multMap[rarityName] || 1.0;
        stats = {
          hpPct: Math.round((relic.baseHpPct || 10) * m),
          atkPct: Math.round((relic.baseAtkPct || 10) * m),
          cdPct: Math.round((relic.baseCdPct || 0) * m)
        };
      }
      relicDrop = { ...relic, rolledRarity: rarityName, stats };
    }

    // Auto-reset boosters unless LOCKED
    const items = this.ensureBattleItems();
    if (!PlayerState.battleSettings.locked) {
      PlayerState.battleSettings.speed2x = false;
      PlayerState.battleSettings.speed3x = false;
      PlayerState.battleSettings.richCat = false;
    } else {
      if ((items.speed_3x || 0) <= 0) PlayerState.battleSettings.speed3x = false;
      if ((items.max_lv || 0) <= 0) PlayerState.battleSettings.richCat = false;
    }

    UI.renderHUD();
    return {
      isLegend: true,
      yen: 0,
      exp: 0,
      rerolls: 0,
      relicDrop
    };
  },

  renderBoosterModal() {
    if (!this.pendingLegendId) return '';
    const cfg = this.STAGES.find(s => s.id === this.pendingLegendId);
    if (!cfg) return '';
    const locked = !!PlayerState.battleSettings.locked;

    return `
      <div onclick="if (event.target === this) LegendStageModule.closeBoosterModal()"
           class="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="cutscene-pop bg-slate-900 border-2 border-purple-400/80 rounded-3xl p-5 max-w-md w-full shadow-[0_0_45px_rgba(168,85,247,0.35)] flex flex-col gap-4">

          <div class="flex items-start justify-between gap-3 pb-2.5 border-b border-slate-800">
            <div>
              <div class="text-[10px] font-extrabold uppercase tracking-widest text-purple-300">Pre-Battle Boosters</div>
              <h3 class="font-game text-xl font-bold uppercase text-white leading-tight mt-0.5">${cfg.title}</h3>
            </div>
            <button onclick="LegendStageModule.toggleLockBoosters()"
                    class="px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider border transition shrink-0 ${
                      locked
                        ? 'bg-amber-500/20 text-amber-300 border-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.3)]'
                        : 'bg-slate-950 text-slate-400 hover:text-white border-slate-700'
                    }">
              ${locked ? 'LOCKED (AUTO)' : 'UNLOCKED'}
            </button>
          </div>

          <div class="flex flex-col gap-2">
            ${this.boosterOptions.map(opt => {
              const qty = this.getItemQty(opt.iconKey);
              const outOfStock = !opt.free && qty <= 0;
              const active = !!PlayerState.battleSettings[opt.key] && !outOfStock;
              return `
                <button onclick="LegendStageModule.toggleBooster('${opt.key}')"
                        class="w-full text-left px-3.5 py-2.5 rounded-xl border transition flex items-center justify-between gap-3 ${
                          active
                            ? 'bg-sky-500/20 border-sky-400 text-white shadow-[0_0_14px_rgba(56,189,248,0.28)]'
                            : outOfStock
                              ? 'bg-slate-950/60 border-slate-800 text-slate-500 opacity-75 hover:border-rose-500/50'
                              : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'
                        }">
                  <div class="flex items-center gap-3 min-w-0">
                    <span class="w-9 h-9 rounded-xl bg-slate-900 border border-slate-700/80 flex items-center justify-center shrink-0">
                      ${opt.iconKey ? AvatarHelper.renderCurrencyIcon(opt.iconKey, 'w-6 h-6', opt.fallbackIcon) : `<span class="text-lg">${opt.fallbackIcon}</span>`}
                    </span>
                    <div class="min-w-0">
                      <div class="text-xs font-extrabold ${active ? 'text-sky-200' : 'text-white'}">${opt.label}</div>
                      <div class="text-[10px] font-bold text-slate-400 truncate">${opt.desc}</div>
                    </div>
                  </div>
                  <div class="flex items-center gap-2 shrink-0">
                    <span class="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded ${
                      opt.free
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : outOfStock
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                          : 'bg-slate-900 text-amber-300 border border-amber-400/40'
                    }">
                      ${opt.free ? 'FREE' : `x${qty}`}
                    </span>
                    <span class="w-5 h-5 rounded-md border flex items-center justify-center text-[11px] font-extrabold ${
                      active ? 'bg-sky-400 border-sky-200 text-slate-950' : 'bg-slate-900 border-slate-700 text-transparent'
                    }">✓</span>
                  </div>
                </button>
              `;
            }).join('')}
          </div>

          <div class="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-800">
            <button onclick="LegendStageModule.closeBoosterModal()"
                    class="py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-game text-xs uppercase font-bold border border-slate-600 transition">
              Cancel
            </button>
            <button onclick="LegendStageModule.confirmStartLegend()"
                    class="py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:brightness-110 text-white font-game text-sm uppercase tracking-wider font-bold border border-amber-300 shadow-[0_0_20px_rgba(249,115,22,0.5)] transition">
              ▶ START (${cfg.energyCost} ⚡)
            </button>
          </div>

        </div>
      </div>
    `;
  },

  render() {
    DataHelper.syncEnergy();

    return `
      ${this.renderBoosterModal()}
      <div class="h-full flex flex-col gap-3 min-h-0 overflow-y-auto pr-1">

        <!-- Header Bar -->
        <div class="neon-panel neon-panel-purple rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div>
            <div class="text-[11px] font-extrabold uppercase tracking-widest text-purple-300">Endgame • Weekly Challenge Difficulty</div>
            <h2 class="font-game text-2xl font-bold uppercase tracking-wider text-white neon-title">LEGEND STAGE</h2>
            <p class="text-xs font-bold text-slate-300/80 mt-0.5">
              Clear 30/30 Story stages of a Map to unlock • Fight ONLY its 3 Bosses • 100% Guaranteed Relic Drop (Random Common → Astral)!
            </p>
          </div>
          <div class="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-950/90 border border-purple-400/60 text-xs font-extrabold">
            ${AvatarHelper.renderCurrencyIcon('energy', 'w-5 h-5', '⚡')}
            <span class="text-purple-200 uppercase">Energy:</span>
            <span class="text-cyan-300">${PlayerState.energy} / ${PlayerState.maxEnergy}</span>
          </div>
        </div>

        <!-- 3 Legend Stage Cards (1 per Map) -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 flex-1">
          ${this.STAGES.map(cfg => {
            const map = StoryModule.maps.find(m => m.id === cfg.mapId);
            const clearedCount = StoryModule.getClearedCount(cfg.mapId);
            const unlocked = this.isMapLegendUnlocked(cfg.mapId);
            const bosses = this.getMapBosses(map);
            const relic = DataHelper.getRelic(cfg.relicId);
            const ownedRelicQty = (Array.isArray(PlayerState.relicInventory) && relic)
              ? PlayerState.relicInventory.filter(r => r.relicId === relic.id).length
              : 0;

            return `
              <div class="neon-panel ${cfg.panelClass} border-2 ${unlocked ? cfg.borderClass : 'border-slate-700/80'} rounded-2xl p-4 flex flex-col justify-between gap-3 relative overflow-hidden">
                <div class="flex flex-col gap-2.5">
                  <!-- Top Row -->
                  <div class="flex items-center justify-between gap-2">
                    <span class="px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase border bg-rose-500/20 text-rose-300 border-rose-400/60">
                      EXTREME (WEEKLY TIER)
                    </span>
                    <span class="px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase border ${
                      unlocked
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/60'
                        : 'bg-slate-900 text-slate-400 border-slate-700'
                    }">
                      ${unlocked ? 'UNLOCKED' : `STORY ${clearedCount}/30`}
                    </span>
                  </div>

                  <!-- Title -->
                  <div>
                    <div class="font-game text-xl font-bold text-white uppercase tracking-wide leading-tight">${cfg.title}</div>
                    <div class="text-[11px] font-bold mt-0.5" style="color: ${cfg.accent}">${cfg.subtitle}</div>
                  </div>

                  <!-- 3 Bosses Roster (ONLY these 3 Bosses spawn!) -->
                  <div class="neon-box rounded-xl p-3 border border-rose-500/35">
                    <div class="flex items-center justify-between mb-2">
                      <span class="text-[10px] font-extrabold uppercase text-rose-300">☠ 3 Bosses Only (No Trash Mobs)</span>
                    </div>
                    <div class="grid grid-cols-3 gap-2">
                      ${bosses.map(b => `
                        <div class="bg-slate-950/90 border border-rose-500/40 rounded-lg p-1.5 flex flex-col items-center text-center">
                          ${AvatarHelper.renderImg(b, 'boss', 'w-12 h-12')}
                          <div class="text-[9px] font-extrabold text-white truncate w-full mt-1">${b.name}</div>
                        </div>
                      `).join('')}
                    </div>
                  </div>

                  <!-- 100% Guaranteed Relic Drop Highlight -->
                  ${relic ? `
                    <div class="neon-box rounded-xl p-3 border border-amber-400/50 flex items-center gap-3">
                      <div class="w-12 h-12 rounded-xl bg-slate-900 border border-amber-400/60 flex items-center justify-center p-1.5 shrink-0">
                        ${AvatarHelper.renderRelicIcon(relic, 'w-10 h-10')}
                      </div>
                      <div class="min-w-0 flex-1">
                        <div class="flex items-center justify-between gap-1">
                          <span class="text-xs font-extrabold text-amber-300 truncate">${relic.name}</span>
                          <span class="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/60 text-[9px] font-extrabold text-emerald-200 shrink-0">
                            100% DROP
                          </span>
                        </div>
                        <div class="text-[10px] font-bold text-slate-400 mt-0.5">
                          Owned: <span class="text-white">x${ownedRelicQty}</span> • Random Rarity (Common → Astral)
                        </div>
                      </div>
                    </div>
                  ` : ''}
                </div>

                <!-- Enter Button -->
                <button onclick="LegendStageModule.openBoosterModal('${cfg.id}')"
                        ${!unlocked ? 'disabled' : ''}
                        class="w-full py-3 rounded-xl font-game text-sm uppercase tracking-wider font-bold border transition ${
                          unlocked
                            ? `bg-gradient-to-r ${cfg.btnClass} hover:brightness-110 text-white`
                            : 'bg-slate-900/90 text-slate-500 border-slate-700 cursor-not-allowed'
                        }">
                  ${unlocked ? `PLAY LEGEND (${cfg.energyCost} ⚡)` : `LOCKED (CLEAR ${map ? map.name : cfg.mapId} 30/30)`}
                </button>
              </div>
            `;
          }).join('')}
        </div>

      </div>
    `;
  }
};