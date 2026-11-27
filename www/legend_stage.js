/* File: legend_stage.js
   Legend Stage Mode:
   - 3 Extreme Stages corresponding to the 3 Story Maps (Map 1, Map 2, Map 3).
   - Unlocks per Map ONLY after clearing all 30/30 Story stages of that Map.
   - Difficulty matches Weekly Challenge (Extreme) and spawns ONLY the 3 Bosses of that Map.
   - 1% Drop Rate for that Map's exclusive Relic upon Victory! */

const LegendStageModule = {
  RELIC_DROP_CHANCE: 0.01, // 1% drop chance
  RELIC_PITY_MAX: 30,      // Guaranteed Relic at 30 clears per Map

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
    console.log('[LegendStageModule] Ready');
  },

  getRelicPity(mapId) {
    if (!PlayerState.legendPity) PlayerState.legendPity = { m1: 0, m2: 0, m3: 0 };
    return PlayerState.legendPity[mapId] || 0;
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

    PlayerState.energy -= cfg.energyCost;
    BattleModule.startLegendStage(cfg, map);
  },

  // Called by BattleModule on destroying the Enemy Base in Legend Stage
  onBattleVictory(legendCfg) {
    if (!PlayerState.relics) PlayerState.relics = {};
    if (!PlayerState.legendPity) PlayerState.legendPity = { m1: 0, m2: 0, m3: 0 };

    const mapId = legendCfg.mapId;
    const nextPity = (PlayerState.legendPity[mapId] || 0) + 1;
    const hitPity = nextPity >= this.RELIC_PITY_MAX;
    const hitChance = Math.random() < this.RELIC_DROP_CHANCE;

    let relicDrop = null;
    let pityCount = nextPity;

    if (hitPity || hitChance) {
      const relic = DataHelper.getRelic(legendCfg.relicId);
      if (relic) {
        const inst = DataHelper.addRelicToInventory(relic.id);
        relicDrop = {
          ...relic,
          ruid: inst.ruid,
          rolledRarity: inst.rarity,
          stats: DataHelper.getRelicStats(relic.id, inst.rarity)
        };
      }
      PlayerState.legendPity[mapId] = 0;
      pityCount = 0;
    } else {
      PlayerState.legendPity[mapId] = nextPity;
    }

    UI.renderHUD();

    return {
      isLegend: true,
      exp: 0,
      yen: 0,
      rerolls: 0,
      relicDrop,
      viaPity: hitPity && !!relicDrop,
      pityCount,
      pityMax: this.RELIC_PITY_MAX
    };
  },

  render() {
    DataHelper.syncEnergy();

    return `
      <div class="h-full flex flex-col gap-4 min-h-0 overflow-y-auto pr-1">

        <!-- Header Bar -->
        <div class="neon-panel neon-panel-purple rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div>
            <div class="text-[11px] font-extrabold uppercase tracking-widest text-purple-300">Endgame • Weekly Challenge Difficulty</div>
            <h2 class="font-game text-2xl font-bold uppercase tracking-wider text-white neon-title">LEGEND STAGE</h2>
            <p class="text-xs font-bold text-slate-300/80 mt-0.5">
              Clear 30/30 Story stages of a Map to unlock • Fight ONLY its 3 Bosses • 1% Relic Drop (Pity 30/30 per Map)!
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
            const pity = this.getRelicPity(cfg.mapId);
            const pityPct = Math.min(100, (pity / this.RELIC_PITY_MAX) * 100);

            return `
              <div class="neon-panel ${cfg.panelClass} border-2 ${unlocked ? cfg.borderClass : 'border-slate-700/80'} rounded-2xl p-5 flex flex-col justify-between gap-4 relative overflow-hidden">
                <div class="flex flex-col gap-3">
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

                  <!-- 1% Relic Drop Highlight -->
                  ${relic ? `
                    <div class="neon-box rounded-xl p-3 border border-amber-400/50 flex items-center gap-3">
                      <div class="w-12 h-12 rounded-xl bg-slate-900 border border-amber-400/60 flex items-center justify-center p-1.5 shrink-0">
                        ${AvatarHelper.renderRelicIcon(relic, 'w-10 h-10')}
                      </div>
                      <div class="min-w-0 flex-1">
                        <div class="flex items-center justify-between gap-1">
                          <span class="text-xs font-extrabold text-amber-300 truncate">${relic.name}</span>
                          <span class="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/60 text-[9px] font-extrabold text-amber-200 shrink-0">
                            1% DROP
                          </span>
                        </div>
                        <div class="text-[10px] font-bold text-slate-400 mt-0.5">
                          Owned: <span class="text-white">x${ownedRelicQty}</span> • Rolls Common → Astral
                        </div>
                      </div>
                    </div>
                  ` : ''}

                  <!-- Relic Pity Progress Bar (30 Clears Guaranteed) -->
                  <div class="neon-box rounded-xl p-3 border border-purple-400/45 flex flex-col gap-1.5">
                    <div class="flex items-center justify-between text-[11px] font-extrabold">
                      <span class="text-purple-300 uppercase">Relic Pity</span>
                      <span class="text-amber-300">${pity} / ${this.RELIC_PITY_MAX}</span>
                    </div>
                    <div class="h-2 rounded-full bg-slate-900 overflow-hidden">
                      <div class="h-full rounded-full transition-all duration-300"
                           style="width: ${pityPct}%; background: linear-gradient(90deg, ${cfg.accent}, #facc15)"></div>
                    </div>
                    <div class="text-[10px] font-bold text-slate-400">
                      Guaranteed <span class="text-amber-200">${relic ? relic.name : 'Relic'}</span> at ${this.RELIC_PITY_MAX}/${this.RELIC_PITY_MAX} clears
                    </div>
                  </div>
                </div>

                <!-- Enter Button -->
                <button onclick="LegendStageModule.startLegend('${cfg.id}')"
                        ${!unlocked ? 'disabled' : ''}
                        class="w-full py-3.5 rounded-xl font-game text-sm uppercase tracking-wider font-bold border transition ${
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