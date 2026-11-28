/* File: relic.js
   Inventory -> Relic UI (Neon Glass Style):
   - Supports 8 Relic Rarities (Common -> Astral) with scaling stat buffs
   - Displays custom Relic images from assets/relics/{id}.png
   - Allows equipping / unequipping each Relic directly onto any owned Unit */

const RelicModule = {
  selectedRuid: null,
  selectedUnitUid: null,
  filterRarity: 'All',

  getInventory() {
    if (!Array.isArray(PlayerState.relicInventory)) PlayerState.relicInventory = [];
    return [...PlayerState.relicInventory].sort((a, b) => {
      const diff = DataHelper.getRarity(b.rarity).order - DataHelper.getRarity(a.rarity).order;
      if (diff !== 0) return diff;
      if (!!a.equippedUnitUid !== !!b.equippedUnitUid) return a.equippedUnitUid ? -1 : 1;
      return a.relicId.localeCompare(b.relicId);
    });
  },

  getSortedUnits() {
    return [...PlayerState.inventory].sort((a, b) => {
      const ua = DataHelper.getUnit(a.unitId);
      const ub = DataHelper.getUnit(b.unitId);
      if (!ua || !ub) return 0;
      const diff = DataHelper.getRarity(ub.rarity).order - DataHelper.getRarity(ua.rarity).order;
      return diff !== 0 ? diff : b.level - a.level;
    });
  },

  setFilter(rarity) {
    this.filterRarity = rarity;
    this.refresh(false);
  },

  selectRelic(ruid) {
    this.selectedRuid = ruid;
    const inst = this.getInventory().find(r => r.ruid === ruid);
    if (inst && inst.equippedUnitUid) {
      this.selectedUnitUid = inst.equippedUnitUid;
    }
    this.refresh(true);
  },

  selectTargetUnit(unitUid) {
    this.selectedUnitUid = unitUid;
    this.refresh(true);
  },

  equipToSelectedUnit(ruid) {
    const inst = PlayerState.relicInventory.find(r => r.ruid === ruid);
    if (!inst) return;

    const units = this.getSortedUnits();
    const targetUid = this.selectedUnitUid || (units[0] ? units[0].uid : null);
    const invUnit = PlayerState.inventory.find(u => u.uid === targetUid);
    if (!invUnit) {
      UI.showToast('Select a Unit to equip this Relic!', 'warn');
      return;
    }

    // Unequip any other relic currently on that target unit
    PlayerState.relicInventory.forEach(r => {
      if (r.equippedUnitUid === invUnit.uid && r.ruid !== inst.ruid) {
        r.equippedUnitUid = null;
      }
    });

    inst.equippedUnitUid = invUnit.uid;
    const relicMeta = DataHelper.getRelic(inst.relicId);
    const unitMeta = DataHelper.getUnit(invUnit.unitId);
    UI.showToast(`Equipped [${inst.rarity}] ${relicMeta.name} → ${unitMeta.name}!`, 'success');
    this.refresh(true);
  },

  unequipRelic(ruid) {
    const inst = PlayerState.relicInventory.find(r => r.ruid === ruid);
    if (!inst || !inst.equippedUnitUid) return;

    const relicMeta = DataHelper.getRelic(inst.relicId);
    inst.equippedUnitUid = null;
    UI.showToast(`Unequipped ${relicMeta ? relicMeta.name : 'Relic'}.`, 'info');
    this.refresh(true);
  },

  refresh(preserveScroll = true) {
    const container = document.getElementById('app-content');
    if (!container || UI.currentTab !== 'relic') return;

    const oldGrid = document.getElementById('relic-grid-scroll');
    const savedScroll = preserveScroll && oldGrid ? oldGrid.scrollTop : 0;

    container.innerHTML = UI.renderInventoryHub('relic');

    const newGrid = document.getElementById('relic-grid-scroll');
    if (newGrid && savedScroll > 0) {
      newGrid.scrollTop = savedScroll;
    }
  },

  renderInspector(filteredList) {
    let inst = filteredList.find(r => r.ruid === this.selectedRuid);
    if (!inst && filteredList.length > 0) {
      inst = filteredList[0];
      this.selectedRuid = inst.ruid;
    }

    if (!inst) {
      return `
        <div class="h-full neon-panel neon-panel-purple rounded-2xl p-6 flex flex-col items-center justify-center text-center gap-3">
          <div class="text-5xl opacity-50">🏺</div>
          <div class="font-game text-lg font-bold text-slate-300">No Relics Owned Yet</div>
          <div class="text-xs font-bold text-slate-400 max-w-xs">
            Clear Legend Stages (100% guaranteed drop) to obtain Relics with random rarities from Common up to Astral!
          </div>
          <button onclick="StageModule.activeMode='legend'; UI.switchTab('play', true)"
                  class="mt-1 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-game text-xs uppercase font-bold border border-purple-300">
            Go to Legend Stage &gt;
          </button>
        </div>
      `;
    }

    const relic = DataHelper.getRelic(inst.relicId);
    const r = DataHelper.getRarity(inst.rarity);
    const stats = DataHelper.getRelicStats(inst.relicId, inst.rarity);
    const units = this.getSortedUnits();
    if (!this.selectedUnitUid || !units.some(u => u.uid === this.selectedUnitUid)) {
      this.selectedUnitUid = inst.equippedUnitUid || (units[0] ? units[0].uid : null);
    }

    const equippedInv = inst.equippedUnitUid
      ? PlayerState.inventory.find(u => u.uid === inst.equippedUnitUid)
      : null;
    const equippedUnit = equippedInv ? DataHelper.getUnit(equippedInv.unitId) : null;
    const isEquippedOnSelected = equippedInv && equippedInv.uid === this.selectedUnitUid;

    return `
      <div class="h-full neon-panel neon-panel-purple rounded-2xl p-5 flex flex-col justify-between gap-3 overflow-y-auto">
        <div>
          <!-- Relic Banner -->
          <div class="rounded-2xl p-4 mb-3 border flex flex-col items-center text-center gap-2"
               style="background: linear-gradient(135deg, ${r.bg} 0%, #0f172a 100%); border-color: ${r.border}; box-shadow: 0 0 22px ${r.border}44">
            <div class="w-28 h-28 rounded-2xl neon-box flex items-center justify-center p-2.5"
                 style="border-color: ${r.border}">
              ${AvatarHelper.renderRelicIcon(relic, 'w-22 h-22')}
            </div>

            <div class="flex items-center gap-1.5 mt-1">
              <span class="px-2.5 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider"
                    style="background: ${r.bg}; color: ${r.color}; border: 1px solid ${r.border}">
                ${inst.rarity}
              </span>
              ${equippedUnit ? `
                <span class="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-purple-500/25 text-purple-200 border border-purple-400">
                  ON ${equippedUnit.name}
                </span>
              ` : `
                <span class="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-slate-800 text-slate-300 border border-slate-700">
                  UNEQUIPPED
                </span>
              `}
            </div>

            <h3 class="font-game text-2xl font-bold text-white leading-tight">${relic.name}</h3>
            <div class="text-[11px] font-bold text-slate-300">${relic.map}</div>
          </div>

          <!-- Scaled Stats -->
          <div class="text-[10px] font-extrabold uppercase tracking-wider text-purple-300/80 mb-1.5">
            Unit Buff (${inst.rarity} Scaling)
          </div>
          <div class="grid grid-cols-3 gap-2 text-center mb-3">
            <div class="neon-box rounded-xl p-2.5">
              <div class="text-[10px] font-bold text-slate-400 uppercase">HP</div>
              <div class="text-sm font-extrabold text-emerald-400">+${stats.hpPct}%</div>
            </div>
            <div class="neon-box rounded-xl p-2.5">
              <div class="text-[10px] font-bold text-slate-400 uppercase">ATK</div>
              <div class="text-sm font-extrabold text-rose-400">+${stats.atkPct}%</div>
            </div>
            <div class="neon-box rounded-xl p-2.5">
              <div class="text-[10px] font-bold text-slate-400 uppercase">CD</div>
              <div class="text-sm font-extrabold text-violet-400">-${stats.cdPct}%</div>
            </div>
          </div>

          <!-- Unit Picker for Equipping -->
          <div class="text-[10px] font-extrabold uppercase tracking-wider text-purple-300/80 mb-1.5">
            Equip to Unit
          </div>
          <select onchange="RelicModule.selectTargetUnit(this.value)"
                  class="w-full bg-slate-950 border border-purple-400/50 rounded-xl px-3 py-2 text-xs font-extrabold text-white focus:outline-none focus:border-amber-400 mb-2">
            ${units.map(inv => {
              const u = DataHelper.getUnit(inv.unitId);
              const curRel = DataHelper.getUnitEquippedRelic(inv.uid);
              const curTag = curRel
                ? (curRel.ruid === inst.ruid ? ' ★ Equipped Here' : ` (Has ${curRel.rarity} Relic)`)
                : '';
              return `<option value="${inv.uid}" ${inv.uid === this.selectedUnitUid ? 'selected' : ''}>
                [${u.rarity}] ${u.name} (${DataHelper.formatLevel(inv)})${curTag}
              </option>`;
            }).join('')}
          </select>
        </div>

        <!-- Equip / Unequip Action Buttons -->
        <div class="pt-3 border-t border-purple-400/20 flex flex-col gap-2">
          <button onclick="RelicModule.equipToSelectedUnit('${inst.ruid}')"
                  ${units.length === 0 || isEquippedOnSelected ? 'disabled' : ''}
                  class="w-full py-3 rounded-xl font-game text-sm uppercase tracking-wider font-bold border transition ${
                    isEquippedOnSelected
                      ? 'bg-purple-500/20 text-purple-300 border-purple-400/60 cursor-default'
                      : 'bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:brightness-110 text-white border-purple-300 shadow-[0_0_18px_rgba(168,85,247,0.45)]'
                  }">
            ${isEquippedOnSelected ? 'EQUIPPED ON THIS UNIT' : 'EQUIP TO UNIT'}
          </button>

          ${equippedUnit ? `
            <button onclick="RelicModule.unequipRelic('${inst.ruid}')"
                    class="w-full py-2.5 rounded-xl bg-rose-600/25 hover:bg-rose-600/35 text-rose-300 border border-rose-400/70 font-game text-xs uppercase tracking-wider font-bold transition">
              UNEQUIP FROM ${equippedUnit.name}
            </button>
          ` : ''}
        </div>
      </div>
    `;
  },

  render() {
    const allRelics = this.getInventory();
    const rarities = ['All', 'Astral', 'Divine', 'Secret', 'Mythical', 'Legend', 'Epic', 'Rare', 'Common'];
    const filtered = allRelics.filter(inst => this.filterRarity === 'All' || inst.rarity === this.filterRarity);

    const filterBtns = rarities.map(rName => {
      const active = this.filterRarity === rName;
      const cfg = rName === 'All' ? { color: '#f8fafc', border: '#64748b' } : DataHelper.getRarity(rName);
      return `
        <button onclick="RelicModule.setFilter('${rName}')"
                class="px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition border ${
                  active ? 'bg-slate-800 text-white' : 'bg-slate-900/70 text-slate-400 hover:text-white border-slate-800'
                }"
                style="${active ? `border-color: ${cfg.border}; color: ${cfg.color}` : ''}">
          ${rName}
        </button>
      `;
    }).join('');

    return `
      <div class="h-full grid grid-cols-12 gap-4 min-h-0">
        <!-- LEFT: OWNED RELIC INSTANCES GRID -->
        <div class="col-span-12 lg:col-span-8 neon-panel neon-panel-purple rounded-2xl p-4 flex flex-col min-h-0">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2.5 shrink-0">
            <div>
              <div class="font-game text-base uppercase tracking-wider text-white neon-title">
                Owned Relics (${filtered.length}/${allRelics.length})
              </div>
              <div class="text-[11px] font-bold text-slate-400">
                Common → Astral rarity • Higher rarity grants stronger Unit buffs
              </div>
            </div>
          </div>

          <div class="flex flex-wrap gap-1.5 mb-3 pb-3 border-b border-purple-400/20 shrink-0">
            ${filterBtns}
          </div>

          <div id="relic-grid-scroll" class="flex-1 overflow-y-auto pr-1 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 content-start">
            ${filtered.length === 0 ? `
              <div class="col-span-full py-12 text-center text-slate-500 font-bold text-sm">
                No relics found. Clear Legend Stages to drop Relics!
              </div>
            ` : filtered.map(inst => {
              const relic = DataHelper.getRelic(inst.relicId);
              const r = DataHelper.getRarity(inst.rarity);
              const stats = DataHelper.getRelicStats(inst.relicId, inst.rarity);
              const isSelected = (this.selectedRuid || filtered[0].ruid) === inst.ruid;
              const eqInv = inst.equippedUnitUid ? PlayerState.inventory.find(u => u.uid === inst.equippedUnitUid) : null;
              const eqUnit = eqInv ? DataHelper.getUnit(eqInv.unitId) : null;

              return `
                <div onclick="RelicModule.selectRelic('${inst.ruid}')"
                     class="unit-card p-2.5 flex flex-col items-center text-center justify-between gap-1.5 ${isSelected ? 'selected' : ''}"
                     style="border-color: ${r.border}">
                  <div class="w-full flex items-center justify-between gap-1">
                    <span class="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded"
                          style="background: ${r.bg}; color: ${r.color}">
                      ${inst.rarity}
                    </span>
                    ${eqUnit ? `
                      <span class="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-purple-600 text-white truncate max-w-[68px]">
                        ${eqUnit.name}
                      </span>
                    ` : ''}
                  </div>

                  <div class="w-20 h-20 rounded-2xl neon-box flex items-center justify-center p-2 my-0.5"
                       style="border-color: ${r.border}66">
                    ${AvatarHelper.renderRelicIcon(relic, 'w-16 h-16')}
                  </div>

                  <div class="w-full">
                    <div class="text-xs font-extrabold text-white truncate">${relic.name}</div>
                    <div class="text-[10px] font-bold text-slate-400 mt-0.5">
                      +${stats.hpPct}% HP • +${stats.atkPct}% ATK
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- RIGHT: RELIC INSPECTOR & EQUIP TO UNIT -->
        <div class="col-span-12 lg:col-span-4 min-h-0">
          ${this.renderInspector(filtered)}
        </div>
      </div>
    `;
  }
};