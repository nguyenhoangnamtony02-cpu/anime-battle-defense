/* File: game_index.js
   English Encyclopedia Index: Units (Rarest First, permanently keeps pre-evolution units),
   Enemies (by Map), Bosses (by Map), Relics & Base Skins */

const IndexModule = {
  // Active tab: 'unit' | 'enemy' | 'boss' | 'relic' | 'base'
  activeCategory: 'unit',
  filterSub: 'All',
  searchText: '',
  selectedId: null,

  init() {
    if (typeof DataHelper !== 'undefined' && typeof DataHelper.syncDiscoveredUnits === 'function') {
      DataHelper.syncDiscoveredUnits();
    }
    console.log('[IndexModule] Ready');
  },

  setCategory(cat) {
    this.activeCategory = cat;
    this.filterSub = 'All';
    this.searchText = '';
    this.selectedId = null;
    this.refresh();
  },

  setFilter(val) {
    this.filterSub = val;
    this.refresh(false);
  },

  setSearch(val) {
    this.searchText = val.toLowerCase();
    this.refresh(false);
  },

  selectItem(id) {
    this.selectedId = id;
    this.refresh(true);
  },

  refresh(preserveScroll = true) {
    const container = document.getElementById('app-content');
    if (!container) return;

    // Save current scroll position so clicking a card never jumps back to top
    const oldGrid = document.getElementById('index-grid-scroll');
    const savedScroll = preserveScroll && oldGrid ? oldGrid.scrollTop : 0;

    container.innerHTML = this.render();

    const newGrid = document.getElementById('index-grid-scroll');
    if (newGrid && savedScroll > 0) {
      newGrid.scrollTop = savedScroll;
    }
  },

  // True if player currently has at least 1 copy in inventory
  isUnitOwned(unitId) {
    return Array.isArray(PlayerState.inventory) && PlayerState.inventory.some(item => item.unitId === unitId);
  },

  // True if player currently owns OR has ever obtained/evolved this unit before
  isUnitDiscovered(unitId) {
    if (typeof DataHelper !== 'undefined' && typeof DataHelper.isUnitDiscovered === 'function') {
      return DataHelper.isUnitDiscovered(unitId);
    }
    if (this.isUnitOwned(unitId)) return true;
    return !!(
      PlayerState.indexData &&
      Array.isArray(PlayerState.indexData.discoveredUnits) &&
      PlayerState.indexData.discoveredUnits.includes(unitId)
    );
  },

  isEntityDiscovered(entity, category) {
    if (category === 'unit')  return this.isUnitDiscovered(entity.id);
    if (category === 'enemy') return PlayerState.indexData.discoveredEnemies.includes(entity.id);
    if (category === 'boss')  return PlayerState.indexData.discoveredBosses.includes(entity.id);
    if (category === 'relic') {
      const inInv = Array.isArray(PlayerState.relicInventory) && PlayerState.relicInventory.some(r => r.relicId === entity.id);
      const inMap = !!(PlayerState.relics && (PlayerState.relics[entity.id] || 0) > 0);
      return inInv || inMap;
    }
    if (category === 'base')  return Array.isArray(PlayerState.unlockedBases) && PlayerState.unlockedBases.includes(entity.id);
    return false;
  },

  isRewardClaimable(entity, category) {
    return this.isEntityDiscovered(entity, category) && !PlayerState.indexData.claimedRewards.includes(entity.id);
  },

  claimDiscoveryReward(id) {
    if (PlayerState.indexData.claimedRewards.includes(id)) return;
    PlayerState.indexData.claimedRewards.push(id);
    PlayerState.yen += 50;
    if (typeof SaveManager !== 'undefined') SaveManager.saveToStorage();
    UI.renderHUD();
    this.refresh(true);
  },

  claimAllRewards() {
    let claimed = 0;
    UNIT_LIST.forEach(u => {
      if (this.isRewardClaimable(u, 'unit')) {
        PlayerState.indexData.claimedRewards.push(u.id);
        claimed++;
      }
    });
    ENEMY_LIST.forEach(e => {
      if (this.isRewardClaimable(e, 'enemy')) {
        PlayerState.indexData.claimedRewards.push(e.id);
        claimed++;
      }
    });
    BOSS_LIST.forEach(b => {
      if (this.isRewardClaimable(b, 'boss')) {
        PlayerState.indexData.claimedRewards.push(b.id);
        claimed++;
      }
    });
    RELIC_LIST.forEach(rel => {
      if (this.isRewardClaimable(rel, 'relic')) {
        PlayerState.indexData.claimedRewards.push(rel.id);
        claimed++;
      }
    });
    BASE_LIST.forEach(base => {
      if (this.isRewardClaimable(base, 'base')) {
        PlayerState.indexData.claimedRewards.push(base.id);
        claimed++;
      }
    });
    if (claimed > 0) {
      PlayerState.yen += claimed * 50;
      if (typeof SaveManager !== 'undefined') SaveManager.saveToStorage();
      UI.renderHUD();
      this.refresh(true);
    }
  },

  getTotalClaimableCount() {
    let count = 0;
    UNIT_LIST.forEach(u => { if (this.isRewardClaimable(u, 'unit')) count++; });
    ENEMY_LIST.forEach(e => { if (this.isRewardClaimable(e, 'enemy')) count++; });
    BOSS_LIST.forEach(b => { if (this.isRewardClaimable(b, 'boss')) count++; });
    RELIC_LIST.forEach(rel => { if (this.isRewardClaimable(rel, 'relic')) count++; });
    BASE_LIST.forEach(base => { if (this.isRewardClaimable(base, 'base')) count++; });
    return count;
  },

  getOwnedUnitCount() {
    return UNIT_LIST.filter(u => this.isUnitDiscovered(u.id)).length;
  },

  getFilteredList() {
    if (this.activeCategory === 'unit') {
      return UNIT_LIST
        .filter(u => {
          const match = this.filterSub === 'All' || u.rarity === this.filterSub;
          const discovered = this.isUnitDiscovered(u.id);
          const matchSearch = !this.searchText || (discovered && u.name.toLowerCase().includes(this.searchText));
          return match && matchSearch;
        })
        // Sort Rarest First (Astral -> Divine -> Secret -> Mythical -> Legend -> Epic -> Rare -> Common)
        .sort((a, b) => {
          const diff = DataHelper.getRarity(b.rarity).order - DataHelper.getRarity(a.rarity).order;
          return diff !== 0 ? diff : b.atk - a.atk;
        });
    }

    if (this.activeCategory === 'enemy') {
      return ENEMY_LIST.filter(e => {
        const match = this.filterSub === 'All' || e.map === this.filterSub;
        const discovered = this.isEntityDiscovered(e, 'enemy');
        const matchSearch = !this.searchText || (discovered && e.name.toLowerCase().includes(this.searchText));
        return match && matchSearch;
      });
    }

    if (this.activeCategory === 'boss') {
      return BOSS_LIST.filter(b => {
        const match = this.filterSub === 'All' || b.map === this.filterSub;
        const discovered = this.isEntityDiscovered(b, 'boss');
        const matchSearch = !this.searchText || (discovered && b.name.toLowerCase().includes(this.searchText));
        return match && matchSearch;
      });
    }

    if (this.activeCategory === 'relic') {
      return RELIC_LIST.filter(rel => {
        const match = this.filterSub === 'All' || rel.map === this.filterSub;
        const discovered = this.isEntityDiscovered(rel, 'relic');
        const matchSearch = !this.searchText || (discovered && rel.name.toLowerCase().includes(this.searchText));
        return match && matchSearch;
      });
    }

    if (this.activeCategory === 'base') {
      return BASE_LIST.filter(base => {
        const match = this.filterSub === 'All' || base.map === this.filterSub;
        const discovered = this.isEntityDiscovered(base, 'base');
        const matchSearch = !this.searchText || (discovered && base.name.toLowerCase().includes(this.searchText));
        return match && matchSearch;
      });
    }

    return [];
  },

  renderInspector(list) {
    let item = list.find(x => x.id === this.selectedId);
    if (!item && list.length > 0) {
      item = list[0];
      this.selectedId = item.id;
    }

    if (!item) {
      return `
        <div class="h-full neon-panel neon-panel-sky rounded-2xl p-6 flex items-center justify-center text-slate-400 text-sm font-bold">
          No data available
        </div>
      `;
    }

    const discovered = this.isEntityDiscovered(item, this.activeCategory);
    const claimable = this.isRewardClaimable(item, this.activeCategory);

    // Locked / Undiscovered Inspector
    if (!discovered) {
      return `
        <div class="h-full neon-panel neon-panel-sky rounded-2xl p-6 flex flex-col items-center justify-center text-center gap-3">
          <div class="w-24 h-24 rounded-2xl neon-box border-2 border-dashed border-sky-400/40 flex items-center justify-center font-game text-4xl text-sky-400/60">
            ?
          </div>
          <div class="font-game text-xl font-bold text-slate-300">UNDISCOVERED</div>
          <div class="text-xs font-bold text-slate-400 max-w-xs">
            ${this.activeCategory === 'unit'
              ? (item.bpExclusive
                  ? 'Reach Lv.25 or Lv.50 in the Battle Pass to unlock this exclusive unit and claim +50 Free YEN!'
                  : item.secretStageOnly
                  ? 'Clear Map 1 • Stage 30 (25% Secret Stage trigger) and defeat Mihark to unlock this exclusive entry and claim +50 Free YEN!'
                  : item.evoOnly
                    ? 'Evolve the base unit in Evolution to unlock this exclusive entry and claim +50 Free YEN!'
                    : 'Summon this unit to unlock its entry and claim +50 Free YEN!')
              : this.activeCategory === 'relic'
                ? 'Clear Legend Stages (100% drop) to obtain this Relic and claim +50 Free YEN!'
                : this.activeCategory === 'base'
                  ? 'Collect 30/30 Map Medals in Story Mode to unlock this Base Skin and claim +50 Free YEN!'
                  : 'Encounter this enemy in Battle to unlock its entry and claim +50 Free YEN!'}
          </div>
        </div>
      `;
    }

    const claimBanner = claimable ? `
      <button onclick="IndexModule.claimDiscoveryReward('${item.id}')"
              class="w-full mb-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-white font-game text-xs uppercase tracking-wider font-bold shadow-lg animate-pulse">
        Claim Discovery Bonus (+50 YEN)
      </button>
    ` : `
      <div class="mb-4 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[11px] font-extrabold text-center uppercase">
        +50 YEN Discovery Bonus Claimed
      </div>
    `;

    // 1. UNIT INSPECTOR
    if (this.activeCategory === 'unit') {
      const r = DataHelper.getRarity(item.rarity);
      const currentlyOwned = this.isUnitOwned(item.id);

      return `
        <div class="h-full neon-panel neon-panel-sky rounded-2xl p-5 flex flex-col justify-between overflow-y-auto">
          <div>
            ${claimBanner}
            <div class="rounded-2xl p-3 mb-4 border flex items-center gap-3"
                 style="background: linear-gradient(135deg, ${r.bg} 0%, #0f172a 100%); border-color: ${r.border}; box-shadow: 0 0 18px ${r.border}33">
              ${AvatarHelper.renderImg(item, 'unit', 'w-28 h-28 shrink-0')}
              <div class="min-w-0">
                <div class="flex items-center gap-1.5 mb-1">
                  <span class="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider"
                        style="background: ${r.bg}; color: ${r.color}; border: 1px solid ${r.border}">
                    ${item.rarity}
                  </span>
                  <span class="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider ${
                    currentlyOwned
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                  }">
                    ${currentlyOwned ? 'Owned' : 'Unlocked'}
                  </span>
                </div>
                <h3 class="font-game text-xl font-bold text-white leading-tight truncate">${item.name}</h3>
                <div class="text-xs font-bold text-slate-300 mt-0.5">
                  Type: <span class="text-white">${item.type}</span>
                </div>
              </div>
            </div>

            <div class="text-[11px] font-extrabold uppercase tracking-wider text-sky-300/80 mb-2">
              Base Stats (Level 1)
            </div>

            <div class="grid grid-cols-2 gap-2.5">
              <div class="neon-box rounded-xl p-3">
                <div class="text-[10px] font-bold text-slate-400 uppercase">HP</div>
                <div class="text-base font-extrabold text-emerald-400">${item.hp.toLocaleString()}</div>
              </div>
              <div class="neon-box rounded-xl p-3">
                <div class="text-[10px] font-bold text-slate-400 uppercase">ATK</div>
                <div class="text-base font-extrabold text-rose-400">${item.atk.toLocaleString()}</div>
              </div>
              <div class="neon-box rounded-xl p-3">
                <div class="text-[10px] font-bold text-slate-400 uppercase">Range</div>
                <div class="text-base font-extrabold text-sky-400">${item.range}</div>
              </div>
              <div class="neon-box rounded-xl p-3">
                <div class="text-[10px] font-bold text-slate-400 uppercase">Cost (Yen)</div>
                <div class="text-base font-extrabold text-amber-400">${item.cost}</div>
              </div>
              <div class="neon-box rounded-xl p-3">
                <div class="text-[10px] font-bold text-slate-400 uppercase">Cooldown</div>
                <div class="text-base font-extrabold text-violet-400">${item.cooldown}s</div>
              </div>
              <div class="neon-box rounded-xl p-3">
                <div class="text-[10px] font-bold text-slate-400 uppercase">Speed</div>
                <div class="text-base font-extrabold text-cyan-300">${item.speed}</div>
              </div>
            </div>

            ${item.passiveDesc ? `
              <div class="mt-3 rounded-xl p-3 bg-pink-500/12 border border-pink-400/70">
                <div class="text-[10px] font-extrabold uppercase tracking-wider text-pink-300 mb-1">
                  ✦ Exclusive Passive
                </div>
                <div class="text-xs font-bold text-pink-100 leading-relaxed">${item.passiveDesc}</div>
              </div>
            ` : ''}
          </div>

          <div class="pt-3 mt-4 border-t border-sky-400/20 text-xs text-slate-400 font-bold flex justify-between">
            <span>Unit ID:</span>
            <span class="text-slate-200 uppercase">${item.id}</span>
          </div>
        </div>
      `;
    }

    // 1B. RELIC INSPECTOR
    if (this.activeCategory === 'relic') {
      const r = DataHelper.getRarity(item.rarity);
      const minSt = DataHelper.getRelicStats(item.id, 'Common');
      const maxSt = DataHelper.getRelicStats(item.id, 'Astral');
      return `
        <div class="h-full neon-panel neon-panel-purple rounded-2xl p-5 flex flex-col justify-between overflow-y-auto">
          <div>
            ${claimBanner}
            <div class="rounded-2xl p-4 mb-4 border flex items-center gap-3"
                 style="background: linear-gradient(135deg, ${r.bg} 0%, #0f172a 100%); border-color: ${r.border}">
              <div class="w-20 h-20 rounded-2xl neon-box flex items-center justify-center p-2 shrink-0">
                ${AvatarHelper.renderRelicIcon(item, 'w-16 h-16')}
              </div>
              <div class="min-w-0">
                <span class="inline-block px-2 py-0.5 rounded text-[10px] font-extrabold uppercase mb-1"
                      style="background: ${r.bg}; color: ${r.color}; border: 1px solid ${r.border}">
                  Common → Astral Relic
                </span>
                <h3 class="font-game text-xl font-bold text-white leading-tight truncate">${item.name}</h3>
                <div class="text-xs font-bold text-slate-300 mt-0.5">${item.map}</div>
              </div>
            </div>

            <div class="neon-box rounded-xl p-3.5 text-xs font-bold text-slate-300 leading-relaxed mb-3">
              ${item.desc}
            </div>

            <div class="text-[10px] font-extrabold uppercase tracking-wider text-purple-300/80 mb-1.5">
              Buff Range (Common → Astral)
            </div>
            <div class="grid grid-cols-3 gap-2 text-center">
              <div class="neon-box rounded-xl p-2.5">
                <div class="text-[10px] font-bold text-slate-400 uppercase">HP</div>
                <div class="text-xs font-extrabold text-emerald-400">+${minSt.hpPct}% → +${maxSt.hpPct}%</div>
              </div>
              <div class="neon-box rounded-xl p-2.5">
                <div class="text-[10px] font-bold text-slate-400 uppercase">ATK</div>
                <div class="text-xs font-extrabold text-rose-400">+${minSt.atkPct}% → +${maxSt.atkPct}%</div>
              </div>
              <div class="neon-box rounded-xl p-2.5">
                <div class="text-[10px] font-bold text-slate-400 uppercase">CD</div>
                <div class="text-xs font-extrabold text-violet-400">-${minSt.cdPct}% → -${maxSt.cdPct}%</div>
              </div>
            </div>
          </div>

          <div class="pt-3 mt-4 border-t border-purple-400/20 text-xs text-slate-400 font-bold flex justify-between">
            <span>Relic ID:</span>
            <span class="text-slate-200 uppercase">${item.id}</span>
          </div>
        </div>
      `;
    }

    // 1C. BASE INSPECTOR
    if (this.activeCategory === 'base') {
      const r = DataHelper.getRarity(item.rarity);
      return `
        <div class="h-full neon-panel neon-panel-cyan rounded-2xl p-5 flex flex-col justify-between overflow-y-auto">
          <div>
            ${claimBanner}
            <div class="rounded-2xl p-4 mb-4 border flex items-center gap-3"
                 style="background: linear-gradient(135deg, ${r.bg} 0%, #0f172a 100%); border-color: ${r.border}">
              <div class="w-24 h-24 rounded-2xl neon-box flex items-center justify-center p-2 shrink-0">
                <img src="assets/base/${item.id}.png" onerror="this.style.display='none'" class="w-full h-full object-contain" alt="${item.name}" />
              </div>
              <div class="min-w-0">
                <span class="inline-block px-2 py-0.5 rounded text-[10px] font-extrabold uppercase mb-1"
                      style="background: ${r.bg}; color: ${r.color}; border: 1px solid ${r.border}">
                  Base Skin
                </span>
                <h3 class="font-game text-xl font-bold text-white leading-tight truncate">${item.name}</h3>
                <div class="text-xs font-bold text-slate-300 mt-0.5">${item.subtitle}</div>
              </div>
            </div>

            <div class="text-[11px] font-extrabold uppercase tracking-wider text-cyan-300/80 mb-2">
              Unlock Info
            </div>
            <div class="neon-box rounded-xl p-3.5 text-xs font-bold text-slate-300 leading-relaxed">
              ${item.unlockText}
            </div>
          </div>

          <div class="pt-3 mt-4 border-t border-cyan-400/20 text-xs text-slate-400 font-bold flex justify-between">
            <span>Base ID:</span>
            <span class="text-slate-200 uppercase">${item.id}</span>
          </div>
        </div>
      `;
    }

    // 2. ENEMY & BOSS INSPECTOR
    const isBoss = this.activeCategory === 'boss';
    const accentColor = isBoss ? '#f87171' : '#fb923c';
    const accentBorder = isBoss ? '#ef4444' : '#f97316';
    const accentBg = isBoss ? 'rgba(239, 68, 68, 0.16)' : 'rgba(249, 115, 22, 0.16)';
    const badgeLabel = isBoss ? (item.isRaid ? 'Raid Boss' : 'Stage Boss') : 'Enemy';

    return `
      <div class="h-full neon-panel ${isBoss ? 'neon-panel-rose' : 'neon-panel-amber'} rounded-2xl p-5 flex flex-col justify-between overflow-y-auto">
        <div>
          ${claimBanner}
          <div class="rounded-2xl p-3 mb-4 border flex items-center gap-3"
               style="background: linear-gradient(135deg, ${accentBg} 0%, #0f172a 100%); border-color: ${accentBorder}; box-shadow: 0 0 18px ${accentBorder}33">
            ${AvatarHelper.renderImg(item, isBoss ? 'boss' : 'enemy', 'w-28 h-28 shrink-0')}
            <div class="min-w-0">
              <div class="inline-block px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider mb-1"
                   style="background: ${accentBg}; color: ${accentColor}; border: 1px solid ${accentBorder}">
                ${badgeLabel}
              </div>
              <h3 class="font-game text-xl font-bold text-white leading-tight truncate">${item.name}</h3>
              <div class="text-xs font-bold text-slate-300 mt-0.5">${item.map}</div>
            </div>
          </div>

          <div class="text-[11px] font-extrabold uppercase tracking-wider text-slate-300 mb-2">
            Combat Stats
          </div>

          <div class="grid grid-cols-2 gap-2.5 mb-4">
            <div class="neon-box rounded-xl p-3">
              <div class="text-[10px] font-bold text-slate-400 uppercase">HP</div>
              <div class="text-base font-extrabold text-emerald-400">${item.hp.toLocaleString()}</div>
            </div>
            <div class="neon-box rounded-xl p-3">
              <div class="text-[10px] font-bold text-slate-400 uppercase">ATK</div>
              <div class="text-base font-extrabold text-rose-400">${item.atk.toLocaleString()}</div>
            </div>
            <div class="neon-box rounded-xl p-3">
              <div class="text-[10px] font-bold text-slate-400 uppercase">Range</div>
              <div class="text-base font-extrabold text-sky-400">${item.range}</div>
            </div>
            <div class="neon-box rounded-xl p-3">
              <div class="text-[10px] font-bold text-slate-400 uppercase">Speed</div>
              <div class="text-base font-extrabold text-cyan-300">${item.speed}</div>
            </div>
          </div>

          <div class="text-[11px] font-extrabold uppercase tracking-wider text-slate-300 mb-2">
            Defeat Rewards
          </div>

          <div class="grid grid-cols-2 gap-2.5">
            <div class="neon-box rounded-xl p-3">
              <div class="text-[10px] font-bold text-slate-400 uppercase">Yen</div>
              <div class="text-base font-extrabold text-amber-400">+${item.rewardYen.toLocaleString()}</div>
            </div>
            <div class="neon-box rounded-xl p-3">
              <div class="text-[10px] font-bold text-slate-400 uppercase">EXP</div>
              <div class="text-base font-extrabold text-emerald-400">+${item.rewardExp.toLocaleString()}</div>
            </div>
          </div>
        </div>

        <div class="pt-3 mt-4 border-t border-sky-400/20 text-xs text-slate-400 font-bold flex justify-between">
          <span>Entity ID:</span>
          <span class="text-slate-200 uppercase">${item.id}</span>
        </div>
      </div>
    `;
  },

  renderGridCards(list) {
    if (list.length === 0) {
      return `<div class="col-span-full py-12 text-center text-slate-500 font-bold text-sm">No matching entries found.</div>`;
    }

    if (this.activeCategory === 'unit') {
      return list.map(unit => {
        const r = DataHelper.getRarity(unit.rarity);
        const discovered = this.isUnitDiscovered(unit.id);
        const currentlyOwned = this.isUnitOwned(unit.id);
        const claimable = this.isRewardClaimable(unit, 'unit');
        const isSelected = this.selectedId === unit.id;

        if (!discovered) {
          return `
            <div onclick="IndexModule.selectItem('${unit.id}')"
                 class="unit-card p-2.5 flex flex-col justify-between opacity-55 ${isSelected ? 'selected' : ''}"
                 style="border-color: #334155">
              <div class="flex items-start justify-between gap-1 mb-2">
                <span class="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded"
                      style="background: ${r.bg}; color: ${r.color}">
                  ${unit.rarity}
                </span>
                <span class="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-500">???</span>
              </div>
              <div class="flex justify-center mb-2">
                <div class="w-16 h-16 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center font-game text-2xl text-slate-600">?</div>
              </div>
              <div class="text-center">
                <div class="text-xs font-extrabold text-slate-500 truncate">???</div>
                <div class="text-[10px] font-bold text-slate-600 mt-0.5">Not Unlocked</div>
              </div>
            </div>
          `;
        }

        return `
          <div onclick="IndexModule.selectItem('${unit.id}')"
               class="unit-card p-2 flex flex-col justify-between ${isSelected ? 'selected' : ''}"
               style="border-color: ${r.border}">
            <div class="flex items-start justify-between gap-1 mb-1">
              <span class="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded"
                    style="background: ${r.bg}; color: ${r.color}">
                ${unit.rarity}
              </span>
              ${claimable
                ? `<span class="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-amber-500 text-slate-950 animate-pulse">+50 YEN</span>`
                : currentlyOwned
                  ? `<span class="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-emerald-600/30 text-emerald-300 border border-emerald-500/40">Owned</span>`
                  : `<span class="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-sky-600/25 text-sky-300 border border-sky-400/40">Unlocked</span>`
              }
            </div>

            <div class="flex justify-center items-center my-0.5">
              ${AvatarHelper.renderImg(unit, 'unit', 'w-full h-28')}
            </div>

            <div class="text-center">
              <div class="text-xs font-extrabold text-white truncate">${unit.name}</div>
              <div class="text-[10px] font-bold text-slate-400 mt-0.5">HP ${unit.hp} • ATK ${unit.atk}</div>
            </div>
          </div>
        `;
      }).join('');
    }

    // Relic & Base Cards
    if (this.activeCategory === 'relic' || this.activeCategory === 'base') {
      const isRelic = this.activeCategory === 'relic';
      return list.map(entry => {
        const r = DataHelper.getRarity(entry.rarity);
        const discovered = this.isEntityDiscovered(entry, this.activeCategory);
        const claimable = this.isRewardClaimable(entry, this.activeCategory);
        const isSelected = this.selectedId === entry.id;

        if (!discovered) {
          return `
            <div onclick="IndexModule.selectItem('${entry.id}')"
                 class="unit-card p-2.5 flex flex-col justify-between opacity-55 ${isSelected ? 'selected' : ''}"
                 style="border-color: #334155">
              <div class="flex items-start justify-between gap-1 mb-2">
                <span class="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">${isRelic ? 'Relic' : 'Base'}</span>
                <span class="text-[10px] font-bold text-slate-500">???</span>
              </div>
              <div class="flex justify-center mb-2">
                <div class="w-16 h-16 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center font-game text-2xl text-slate-600">?</div>
              </div>
              <div class="text-center">
                <div class="text-xs font-extrabold text-slate-500 truncate">???</div>
                <div class="text-[10px] font-bold text-slate-600 mt-0.5">Not Unlocked</div>
              </div>
            </div>
          `;
        }

        return `
          <div onclick="IndexModule.selectItem('${entry.id}')"
               class="unit-card p-2.5 flex flex-col justify-between ${isSelected ? 'selected' : ''}"
               style="border-color: ${r.border}">
            <div class="flex items-start justify-between gap-1 mb-1">
              <span class="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded"
                    style="background: ${r.bg}; color: ${r.color}">
                ${entry.rarity}
              </span>
              ${claimable
                ? `<span class="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-amber-500 text-slate-950 animate-pulse">+50 YEN</span>`
                : `<span class="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-emerald-600/30 text-emerald-300 border border-emerald-500/40">Owned</span>`
              }
            </div>

            <div class="flex justify-center items-center my-2 h-20">
              ${isRelic
                ? AvatarHelper.renderRelicIcon(entry, 'w-16 h-16')
                : `<img src="assets/base/${entry.id}.png" onerror="this.style.display='none'" class="w-20 h-20 object-contain" alt="${entry.name}" />`
              }
            </div>

            <div class="text-center">
              <div class="text-xs font-extrabold text-white truncate">${entry.name}</div>
              <div class="text-[10px] font-bold text-slate-400 mt-0.5 truncate">${entry.map}</div>
            </div>
          </div>
        `;
      }).join('');
    }

    // Enemy & Boss cards
    const isBoss = this.activeCategory === 'boss';
    const accentColor = isBoss ? '#f87171' : '#fb923c';
    const accentBorder = isBoss ? '#ef4444' : '#f97316';
    const accentBg = isBoss ? 'rgba(239, 68, 68, 0.16)' : 'rgba(249, 115, 22, 0.16)';

    return list.map(mob => {
      const discovered = this.isEntityDiscovered(mob, this.activeCategory);
      const claimable = this.isRewardClaimable(mob, this.activeCategory);
      const isSelected = this.selectedId === mob.id;
      const mapShort = mob.map.split(':')[0];

      if (!discovered) {
        return `
          <div onclick="IndexModule.selectItem('${mob.id}')"
               class="unit-card p-2.5 flex flex-col justify-between opacity-55 ${isSelected ? 'selected' : ''}"
               style="border-color: #334155">
            <div class="flex items-start justify-between gap-1 mb-2">
              <span class="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">${mapShort}</span>
              <span class="text-[10px] font-bold text-slate-500">???</span>
            </div>
            <div class="flex justify-center mb-2">
              <div class="w-16 h-16 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center font-game text-2xl text-slate-600">?</div>
            </div>
            <div class="text-center">
              <div class="text-xs font-extrabold text-slate-500 truncate">???</div>
              <div class="text-[10px] font-bold text-slate-600 mt-0.5">Not Encountered</div>
            </div>
          </div>
        `;
      }

      return `
        <div onclick="IndexModule.selectItem('${mob.id}')"
             class="unit-card p-2 flex flex-col justify-between ${isSelected ? 'selected' : ''}"
             style="border-color: ${accentBorder}">
          <div class="flex items-start justify-between gap-1 mb-1">
            <span class="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded"
                  style="background: ${accentBg}; color: ${accentColor}">
              ${mapShort}
            </span>
            ${claimable
              ? `<span class="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-amber-500 text-slate-950 animate-pulse">+50 YEN</span>`
              : `<span class="text-[10px] font-bold text-amber-400">+${mob.rewardYen} Yen</span>`
            }
          </div>

          <div class="flex justify-center items-center my-0.5">
            ${AvatarHelper.renderImg(mob, isBoss ? 'boss' : 'enemy', 'w-full h-28')}
          </div>

          <div class="text-center">
            <div class="text-xs font-extrabold text-white truncate">${mob.name}</div>
            <div class="text-[10px] font-bold text-slate-400 mt-0.5">
              HP ${mob.hp.toLocaleString()} • ATK ${mob.atk}
            </div>
          </div>
        </div>
      `;
    }).join('');
  },

  renderSubFilters() {
    let options = [];
    if (this.activeCategory === 'unit') {
      options = ['All', 'Astral', 'Divine', 'Exclusive', 'Secret', 'Mythical', 'Legend', 'Epic', 'Rare', 'Common'];
    } else if (['enemy', 'boss', 'relic'].includes(this.activeCategory)) {
      options = ['All', 'Map 1: New Sea', 'Map 2: Leaf Village', 'Map 3: Earth'];
    } else if (this.activeCategory === 'base') {
      options = ['All', 'Default', 'Map 1: New Sea', 'Map 2: Leaf Village', 'Map 3: Earth'];
    }

    return `
      <div class="flex flex-wrap gap-1.5 mb-3 pb-3 border-b border-slate-800 shrink-0">
        ${options.map(opt => {
          const active = this.filterSub === opt;
          return `
            <button onclick="IndexModule.setFilter('${opt}')"
                    class="px-3 py-1 rounded-lg text-xs font-extrabold transition border ${
                      active
                        ? 'bg-slate-800 text-amber-300 border-amber-400'
                        : 'bg-slate-900/70 text-slate-400 hover:text-white border-slate-800'
                    }">
              ${opt}
            </button>
          `;
        }).join('')}
      </div>
    `;
  },

  render() {
    if (typeof DataHelper !== 'undefined' && typeof DataHelper.syncDiscoveredUnits === 'function') {
      DataHelper.syncDiscoveredUnits();
    }
    const list = this.getFilteredList();

    return `
      <div class="max-w-6xl mx-auto h-full flex flex-col gap-4">

        <!-- Category Tabs: UNITS / ENEMIES / BOSSES / RELICS / BASES -->
        <div class="neon-panel neon-panel-sky rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div class="flex flex-wrap items-center gap-2">
            <button onclick="IndexModule.setCategory('unit')"
                    class="px-4 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider border transition ${
                      this.activeCategory === 'unit'
                        ? 'bg-indigo-600 text-white border-sky-300 shadow-[0_0_14px_rgba(99,102,241,0.5)]'
                        : 'bg-slate-950/90 text-slate-400 hover:text-white border-slate-700'
                    }">
              Units (${UNIT_LIST.length})
            </button>

            <button onclick="IndexModule.setCategory('enemy')"
                    class="px-4 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider border transition ${
                      this.activeCategory === 'enemy'
                        ? 'bg-orange-600 text-white border-amber-300 shadow-[0_0_14px_rgba(249,115,22,0.5)]'
                        : 'bg-slate-950/90 text-slate-400 hover:text-white border-slate-700'
                    }">
              Enemies (${ENEMY_LIST.length})
            </button>

            <button onclick="IndexModule.setCategory('boss')"
                    class="px-4 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider border transition ${
                      this.activeCategory === 'boss'
                        ? 'bg-rose-600 text-white border-rose-300 shadow-[0_0_14px_rgba(244,63,94,0.5)]'
                        : 'bg-slate-950/90 text-slate-400 hover:text-white border-slate-700'
                    }">
              Bosses (${BOSS_LIST.length})
            </button>

            <button onclick="IndexModule.setCategory('relic')"
                    class="px-4 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider border transition ${
                      this.activeCategory === 'relic'
                        ? 'bg-purple-600 text-white border-purple-300 shadow-[0_0_14px_rgba(168,85,247,0.5)]'
                        : 'bg-slate-950/90 text-slate-400 hover:text-white border-slate-700'
                    }">
              Relics (${RELIC_LIST.length})
            </button>

            <button onclick="IndexModule.setCategory('base')"
                    class="px-4 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider border transition ${
                      this.activeCategory === 'base'
                        ? 'bg-cyan-600 text-white border-cyan-300 shadow-[0_0_14px_rgba(34,211,238,0.5)]'
                        : 'bg-slate-950/90 text-slate-400 hover:text-white border-slate-700'
                    }">
              Bases (${BASE_LIST.length})
            </button>
          </div>

          <div class="flex items-center gap-3">
            ${this.getTotalClaimableCount() > 0 ? `
              <button onclick="IndexModule.claimAllRewards()"
                      class="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-white text-xs font-extrabold uppercase shadow-[0_0_14px_rgba(245,158,11,0.45)] animate-pulse">
                Claim All (+${this.getTotalClaimableCount() * 50} YEN)
              </button>
            ` : ''}
            <div class="text-xs font-extrabold text-slate-200 neon-box px-3 py-1.5 rounded-lg">
              Collected: <span class="text-amber-300">${this.getOwnedUnitCount()}/${UNIT_LIST.length}</span>
            </div>
            <input type="text"
                   value="${this.searchText}"
                   oninput="IndexModule.setSearch(this.value)"
                   placeholder="Search..."
                   class="bg-slate-950/90 border border-sky-400/40 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400 w-40" />
          </div>
        </div>

        <!-- 2-Column Content: Left Grid + Right Inspector -->
        <div class="flex-1 grid grid-cols-12 gap-4 min-h-0">
          <div class="col-span-12 lg:col-span-8 neon-panel neon-panel-sky rounded-2xl p-4 flex flex-col min-h-0">
            ${this.renderSubFilters()}
            <div id="index-grid-scroll" class="flex-1 overflow-y-auto pr-1 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 content-start">
              ${this.renderGridCards(list)}
            </div>
          </div>

          <div class="col-span-12 lg:col-span-4 min-h-0">
            ${this.renderInspector(list)}
          </div>
        </div>

      </div>
    `;
  }
};