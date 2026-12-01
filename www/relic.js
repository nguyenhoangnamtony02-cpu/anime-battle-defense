/* File: relic.js
   Inventory Hub -> Relics Management
   - Click "Select Unit to Equip" / "Change Unit" to open a full Unit Picker Modal
     styled identically to Stats Transfer's unit selector (Search + Rarity Filters + Team-First Grid)
   - Supports direct arrival from DeckModule (RelicModule.selectedUnitUid), instant equip/swap/unequip & salvage */

const RelicModule = {
  selectedRuid: null,
  selectedUnitUid: null, // Optional pre-selected unit when coming from Deck Inspector
  filterRarity: 'All',
  filterStatus: 'All', // 'All' | 'Equipped' | 'Unequipped'

  // Unit Picker Modal state (matches Stats Transfer style)
  pickerOpen: false,
  pickerFilterRarity: 'All',
  pickerSearch: '',

  SALVAGE_YEN_BY_RARITY: {
    Common: 40,
    Rare: 85,
    Epic: 160,
    Legend: 320,
    Mythical: 650,
    Secret: 1400,
    Divine: 2800,
    Astral: 5000
  },

  init() {
    this.ensureState();
    if (PlayerState.relicInventory.length > 0 && !this.selectedRuid) {
      this.selectedRuid = PlayerState.relicInventory[0].ruid;
    }
    console.log('[RelicModule] Ready');
  },

  ensureState() {
    if (typeof PlayerState === 'undefined') return;
    if (!Array.isArray(PlayerState.relicInventory)) PlayerState.relicInventory = [];
    if (!PlayerState.relics) PlayerState.relics = {};
  },

  selectRelic(ruid) {
    this.selectedRuid = ruid;
    this.refresh(true);
  },

  setFilterRarity(val) {
    this.filterRarity = val;
    this.refresh(false);
  },

  setFilterStatus(val) {
    this.filterStatus = val;
    this.refresh(false);
  },

  clearPreselectedUnit() {
    this.selectedUnitUid = null;
    this.refresh(true);
  },

  openUnitPicker(ruid = null) {
    if (ruid) this.selectedRuid = ruid;
    if (!this.selectedRuid) return;
    this.pickerOpen = true;
    this.pickerFilterRarity = 'All';
    this.pickerSearch = '';
    this.refresh(true);
  },

  closeUnitPicker() {
    this.pickerOpen = false;
    this.refresh(true);
  },

  setPickerFilter(rarity) {
    this.pickerFilterRarity = rarity;
    this.refresh(true);
  },

  setPickerSearch(val) {
    this.pickerSearch = (val || '').toLowerCase();
    // Update only the picker grid to keep search input focus smooth
    const grid = document.getElementById('relic-picker-grid');
    if (grid) {
      grid.innerHTML = this.renderPickerCards();
    } else {
      this.refresh(true);
    }
  },

  equipRelicToUnit(ruid, unitUid) {
    this.ensureState();
    const relicInst = PlayerState.relicInventory.find(r => r.ruid === ruid);
    const invUnit = PlayerState.inventory.find(i => i.uid === unitUid);
    if (!relicInst || !invUnit) return;

    // Unequip any other relic currently on this unit
    PlayerState.relicInventory.forEach(r => {
      if (r.equippedUnitUid === unitUid && r.ruid !== ruid) {
        r.equippedUnitUid = null;
      }
    });

    relicInst.equippedUnitUid = unitUid;
    this.pickerOpen = false;
    this.selectedUnitUid = null;

    const unitMeta = DataHelper.getUnit(invUnit.unitId);
    const relicMeta = DataHelper.getRelic(relicInst.relicId);
    if (typeof SoundFX !== 'undefined') SoundFX.play('deploy');
    if (typeof SaveManager !== 'undefined') SaveManager.saveToStorage();
    UI.showToast(
      `Equipped [${relicInst.rarity}] ${relicMeta ? relicMeta.name : 'Relic'} to ${unitMeta ? unitMeta.name : 'Unit'}!`,
      'success'
    );
    this.refresh(true);
  },

  unequipRelic(ruid) {
    this.ensureState();
    const relicInst = PlayerState.relicInventory.find(r => r.ruid === ruid);
    if (!relicInst || !relicInst.equippedUnitUid) return;

    relicInst.equippedUnitUid = null;
    if (typeof SoundFX !== 'undefined') SoundFX.play('click');
    if (typeof SaveManager !== 'undefined') SaveManager.saveToStorage();
    UI.showToast('Relic unequipped.', 'info');
    this.refresh(true);
  },

  salvageRelic(ruid) {
    this.ensureState();
    const idx = PlayerState.relicInventory.findIndex(r => r.ruid === ruid);
    if (idx === -1) return;
    const inst = PlayerState.relicInventory[idx];
    if (inst.equippedUnitUid) {
      UI.showToast('Unequip this Relic before salvaging!', 'warn');
      return;
    }

    const yenGain = this.SALVAGE_YEN_BY_RARITY[inst.rarity] || 40;
    PlayerState.relicInventory.splice(idx, 1);
    if (PlayerState.relics && PlayerState.relics[inst.relicId] > 0) {
      PlayerState.relics[inst.relicId] -= 1;
    }
    PlayerState.yen = (PlayerState.yen || 0) + yenGain;

    if (this.selectedRuid === ruid) {
      this.selectedRuid = PlayerState.relicInventory.length > 0 ? PlayerState.relicInventory[0].ruid : null;
    }

    if (typeof SoundFX !== 'undefined') SoundFX.play('claim');
    if (typeof SaveManager !== 'undefined') SaveManager.saveToStorage();
    UI.renderHUD();
    UI.showToast(`Salvaged [${inst.rarity}] Relic for +${yenGain.toLocaleString()} YEN!`, 'success');
    this.refresh(true);
  },

  getFilteredRelics() {
    this.ensureState();
    return PlayerState.relicInventory
      .filter(r => {
        const matchRarity = this.filterRarity === 'All' || r.rarity === this.filterRarity;
        const matchStatus = this.filterStatus === 'All'
          || (this.filterStatus === 'Equipped' && !!r.equippedUnitUid)
          || (this.filterStatus === 'Unequipped' && !r.equippedUnitUid);
        return matchRarity && matchStatus;
      })
      .sort((a, b) => {
        const eqDiff = (b.equippedUnitUid ? 1 : 0) - (a.equippedUnitUid ? 1 : 0);
        if (eqDiff !== 0) return eqDiff;
        const ordDiff = DataHelper.getRarity(b.rarity).order - DataHelper.getRarity(a.rarity).order;
        if (ordDiff !== 0) return ordDiff;
        return (a.relicId || '').localeCompare(b.relicId || '');
      });
  },

  getPickerUnits() {
    return (PlayerState.inventory || [])
      .filter(item => {
        const u = DataHelper.getUnit(item.unitId);
        if (!u) return false;
        const matchRarity = this.pickerFilterRarity === 'All' || u.rarity === this.pickerFilterRarity;
        const matchSearch = !this.pickerSearch || u.name.toLowerCase().includes(this.pickerSearch);
        return matchRarity && matchSearch;
      })
      .sort((a, b) => {
        const aTeam = PlayerState.deck.includes(a.uid) ? 1 : 0;
        const bTeam = PlayerState.deck.includes(b.uid) ? 1 : 0;
        if (aTeam !== bTeam) return bTeam - aTeam;
        const ua = DataHelper.getUnit(a.unitId);
        const ub = DataHelper.getUnit(b.unitId);
        const rDiff = DataHelper.getRarity(ub.rarity).order - DataHelper.getRarity(ua.rarity).order;
        if (rDiff !== 0) return rDiff;
        return (b.level || 1) - (a.level || 1);
      });
  },

  refresh(preserveScroll = true) {
    const container = document.getElementById('app-content');
    if (!container || UI.currentTab !== 'relic') return;

    const oldGrid = document.getElementById('relic-grid-scroll');
    const savedScroll = preserveScroll && oldGrid ? oldGrid.scrollTop : 0;

    container.innerHTML = UI.renderInventoryHub('relic');

    const newGrid = document.getElementById('relic-grid-scroll');
    if (newGrid && savedScroll > 0) newGrid.scrollTop = savedScroll;
  },

  renderPickerCards() {
    const units = this.getPickerUnits();
    const selRelic = PlayerState.relicInventory.find(r => r.ruid === this.selectedRuid);

    if (units.length === 0) {
      return `<div class="col-span-full py-12 text-center text-slate-500 text-xs font-bold">No matching units found.</div>`;
    }

    return units.map(item => {
      const u = DataHelper.getUnit(item.unitId);
      const r = DataHelper.getRarity(u.rarity);
      const trait = DataHelper.getTrait(item.traitId);
      const inTeam = PlayerState.deck.includes(item.uid);
      const currentRel = DataHelper.getUnitEquippedRelic(item.uid);
      const currentRelMeta = currentRel ? DataHelper.getRelic(currentRel.relicId) : null;
      const currentRelR = currentRel ? DataHelper.getRarity(currentRel.rarity) : null;
      const isSameRelic = selRelic && currentRel && currentRel.ruid === selRelic.ruid;

      return `
        <button type="button"
                onclick="RelicModule.equipRelicToUnit('${this.selectedRuid}', '${item.uid}')"
                class="unit-card p-2 text-left flex flex-col justify-between relative transition ${
                  isSameRelic ? 'ring-2 ring-emerald-400 bg-emerald-950/35' : ''
                }"
                style="border-color: ${r.border}">
          <div class="flex items-start justify-between gap-1 mb-1">
            <span class="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded"
                  style="background: ${r.bg}; color: ${r.color}">
              ${u.rarity}
            </span>
            ${inTeam ? `<span class="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-indigo-600 text-white">Team</span>` : ''}
          </div>

          <div class="flex justify-center items-center my-0.5 relative">
            ${AvatarHelper.renderImg(u, 'unit', 'w-20 h-20', item.traitId)}
            ${(item.limitBreak || 0) > 0 ? `
              <span class="absolute top-0 left-0 px-1 py-0.2 rounded bg-slate-950/90 border border-yellow-400/70 text-yellow-300 text-[9px] font-extrabold">
                ${item.limitBreak}★
              </span>
            ` : ''}
            ${currentRelMeta ? `
              <div title="Wearing [${currentRel.rarity}] ${currentRelMeta.name}"
                   class="absolute bottom-0 right-0 w-7 h-7 rounded-xl bg-slate-950/95 border-2 flex items-center justify-center p-0.5 shadow"
                   style="border-color: ${currentRelR.border}">
                ${AvatarHelper.renderRelicIcon(currentRelMeta, 'w-5 h-5')}
              </div>
            ` : ''}
          </div>

          <div class="text-center mt-0.5">
            <div class="text-xs font-extrabold text-white truncate">${u.name}</div>
            <div class="text-[10px] font-bold text-slate-400 truncate">
              ${DataHelper.formatLevel(item)} • <span style="color:${trait.color}">${trait.name}</span>
            </div>
            ${isSameRelic
              ? `<div class="text-[9px] font-extrabold text-emerald-400 uppercase mt-0.5">Equipped Here</div>`
              : currentRelMeta
                ? `<div class="text-[9px] font-extrabold text-amber-300 truncate mt-0.5">Swap Relic</div>`
                : `<div class="text-[9px] font-extrabold text-purple-300 uppercase mt-0.5">Click to Equip</div>`
            }
          </div>
        </button>
      `;
    }).join('');
  },

  renderUnitPickerModal() {
    if (!this.pickerOpen || !this.selectedRuid) return '';
    const relInst = PlayerState.relicInventory.find(r => r.ruid === this.selectedRuid);
    if (!relInst) return '';
    const relMeta = DataHelper.getRelic(relInst.relicId);
    const relR = DataHelper.getRarity(relInst.rarity);
    const stats = DataHelper.getRelicStats(relInst.relicId, relInst.rarity);
    const rarities = ['All', 'Exclusive', 'Secret', 'Mythical', 'Legend', 'Epic', 'Rare', 'Common'];

    return `
      <div onclick="if (event.target === this) RelicModule.closeUnitPicker()"
           class="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 modal-backdrop-in">
        <div class="cutscene-pop bg-slate-900 border-2 border-purple-400/80 rounded-3xl p-5 max-w-4xl w-full h-[86vh] max-h-[640px] shadow-[0_0_50px_rgba(168,85,247,0.35)] flex flex-col gap-3">

          <!-- Modal Header -->
          <div class="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-slate-800 shrink-0">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-12 h-12 rounded-2xl bg-slate-950 border-2 flex items-center justify-center p-1.5 shrink-0"
                   style="border-color: ${relR.border}">
                ${AvatarHelper.renderRelicIcon(relMeta, 'w-9 h-9')}
              </div>
              <div class="min-w-0">
                <div class="text-[10px] font-extrabold uppercase tracking-widest text-purple-300">Select Unit to Equip Relic</div>
                <h3 class="font-game text-xl font-bold text-white truncate">
                  <span style="color: ${relR.color}">[${relInst.rarity}]</span> ${relMeta ? relMeta.name : 'Relic'}
                </h3>
                <div class="text-[11px] font-bold text-slate-300">
                  +${stats.hpPct}% HP • +${stats.atkPct}% ATK${stats.cdPct > 0 ? ` • -${stats.cdPct}% CD` : ''}
                </div>
              </div>
            </div>

            <div class="flex items-center gap-2">
              <input type="text"
                     value="${this.pickerSearch}"
                     oninput="RelicModule.setPickerSearch(this.value)"
                     placeholder="Search unit..."
                     class="bg-slate-950/90 border border-purple-400/50 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-purple-300 w-40" />
              <button onclick="RelicModule.closeUnitPicker()"
                      class="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-extrabold uppercase border border-slate-600 transition">
                Close
              </button>
            </div>
          </div>

          <!-- Rarity Filters -->
          <div class="flex flex-wrap gap-1.5 shrink-0">
            ${rarities.map(rName => {
              const active = this.pickerFilterRarity === rName;
              const cfg = rName === 'All' ? { color: '#f8fafc', border: '#64748b' } : DataHelper.getRarity(rName);
              return `
                <button onclick="RelicModule.setPickerFilter('${rName}')"
                        class="px-2.5 py-1 rounded-lg text-xs font-extrabold border transition ${
                          active ? 'bg-slate-800 text-white' : 'bg-slate-950/70 text-slate-400 hover:text-white border-slate-800'
                        }"
                        style="${active ? `border-color: ${cfg.border}; color: ${cfg.color}` : ''}">
                  ${rName}
                </button>
              `;
            }).join('')}
          </div>

          <!-- Unit Selection Grid -->
          <div id="relic-picker-grid"
               class="flex-1 min-h-0 overflow-y-auto pr-1 grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5 content-start">
            ${this.renderPickerCards()}
          </div>

        </div>
      </div>
    `;
  },

  renderInspector(relInst) {
    if (!relInst) {
      return `
        <div class="h-full neon-panel neon-panel-purple rounded-2xl p-6 flex flex-col items-center justify-center text-center gap-2 text-slate-400">
          <div class="text-4xl opacity-60">🏺</div>
          <div class="font-game text-base text-slate-200">No Relic Selected</div>
          <div class="text-xs font-bold text-slate-400 max-w-xs">
            Clear Legend Stages (100% drop) to obtain powerful Relics from Common to Astral rarity!
          </div>
        </div>
      `;
    }

    const relMeta = DataHelper.getRelic(relInst.relicId);
    const r = DataHelper.getRarity(relInst.rarity);
    const stats = DataHelper.getRelicStats(relInst.relicId, relInst.rarity);
    const eqInv = relInst.equippedUnitUid
      ? PlayerState.inventory.find(i => i.uid === relInst.equippedUnitUid)
      : null;
    const eqUnit = eqInv ? DataHelper.getUnit(eqInv.unitId) : null;
    const eqUnitR = eqUnit ? DataHelper.getRarity(eqUnit.rarity) : null;

    const preUnitInv = this.selectedUnitUid
      ? PlayerState.inventory.find(i => i.uid === this.selectedUnitUid)
      : null;
    const preUnitMeta = preUnitInv ? DataHelper.getUnit(preUnitInv.unitId) : null;
    const salvageYen = this.SALVAGE_YEN_BY_RARITY[relInst.rarity] || 40;

    return `
      <div class="h-full neon-panel neon-panel-purple rounded-2xl p-4 flex flex-col justify-between gap-3 overflow-y-auto">
        <div class="flex flex-col gap-3">
          <!-- Relic Banner -->
          <div class="rounded-2xl p-3.5 border flex items-center gap-3"
               style="background: linear-gradient(135deg, ${r.bg} 0%, #0f172a 100%); border-color: ${r.border}; box-shadow: 0 0 20px ${r.border}33">
            <div class="w-20 h-20 rounded-2xl bg-slate-950/90 border-2 flex items-center justify-center p-2 shrink-0"
                 style="border-color: ${r.border}">
              ${AvatarHelper.renderRelicIcon(relMeta, 'w-16 h-16')}
            </div>
            <div class="min-w-0">
              <span class="inline-block px-2 py-0.5 rounded text-[10px] font-extrabold uppercase mb-1"
                    style="background: ${r.bg}; color: ${r.color}; border: 1px solid ${r.border}">
                ${relInst.rarity} Relic
              </span>
              <h3 class="font-game text-xl font-bold text-white leading-tight truncate">${relMeta ? relMeta.name : relInst.relicId}</h3>
              <div class="text-[11px] font-bold text-slate-300 mt-0.5">${relMeta ? relMeta.map : ''}</div>
            </div>
          </div>

          <!-- Stats Buffs -->
          <div class="grid grid-cols-3 gap-2 text-center">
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
              <div class="text-sm font-extrabold text-violet-400">${stats.cdPct > 0 ? `-${stats.cdPct}%` : '0%'}</div>
            </div>
          </div>

          <!-- Description -->
          ${relMeta && relMeta.desc ? `
            <div class="neon-box rounded-xl p-3 text-xs font-bold text-slate-300 leading-relaxed">
              ${relMeta.desc}
            </div>
          ` : ''}

          <!-- Currently Equipped On -->
          <div class="neon-box rounded-xl p-3 flex items-center justify-between gap-2.5">
            ${eqUnit ? `
              <div class="flex items-center gap-2.5 min-w-0">
                ${AvatarHelper.renderImg(eqUnit, 'unit', 'w-12 h-12 shrink-0', eqInv.traitId)}
                <div class="min-w-0">
                  <div class="text-[10px] font-extrabold uppercase text-emerald-300">Equipped On</div>
                  <div class="text-sm font-extrabold text-white truncate">${eqUnit.name}</div>
                  <div class="text-[10px] font-bold" style="color: ${eqUnitR.color}">${DataHelper.formatLevel(eqInv)} • ${eqUnit.rarity}</div>
                </div>
              </div>
              <button onclick="RelicModule.unequipRelic('${relInst.ruid}')"
                      class="px-3 py-1.5 rounded-xl bg-rose-600/25 hover:bg-rose-600/40 border border-rose-400/70 text-rose-300 text-[10px] font-extrabold uppercase shrink-0 transition">
                Unequip
              </button>
            ` : `
              <div class="text-xs font-bold text-slate-400 py-1">
                Not equipped on any unit yet.
              </div>
            `}
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="flex flex-col gap-2 pt-2 border-t border-purple-400/20 shrink-0">
          ${preUnitMeta ? `
            <button onclick="RelicModule.equipRelicToUnit('${relInst.ruid}', '${preUnitInv.uid}')"
                    class="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-110 text-white font-game text-xs uppercase tracking-wider font-bold border border-emerald-300 shadow-lg transition">
              Equip Directly to ${preUnitMeta.name}
            </button>
          ` : ''}

          <button onclick="RelicModule.openUnitPicker('${relInst.ruid}')"
                  class="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:brightness-110 text-white font-game text-sm uppercase tracking-wider font-bold border border-purple-300 shadow-[0_0_18px_rgba(168,85,247,0.45)] transition active:scale-95">
            ${eqUnit ? 'Change Equipped Unit' : 'Select Unit to Equip'}
          </button>

          <button onclick="RelicModule.salvageRelic('${relInst.ruid}')"
                  ${eqUnit ? 'disabled' : ''}
                  class="w-full py-2 rounded-xl font-game text-xs uppercase tracking-wider font-bold border transition ${
                    eqUnit
                      ? 'bg-slate-900/70 text-slate-600 border-slate-800 cursor-not-allowed'
                      : 'bg-slate-950/90 hover:bg-rose-950/50 text-amber-300 border-amber-400/50'
                  }">
            Salvage (+${salvageYen.toLocaleString()} YEN)
          </button>
        </div>
      </div>
    `;
  },

  render() {
    this.ensureState();
    const list = this.getFilteredRelics();

    let selRelic = PlayerState.relicInventory.find(r => r.ruid === this.selectedRuid);
    if (!selRelic && list.length > 0) {
      selRelic = list[0];
      this.selectedRuid = selRelic.ruid;
    }

    const preUnitInv = this.selectedUnitUid
      ? PlayerState.inventory.find(i => i.uid === this.selectedUnitUid)
      : null;
    const preUnitMeta = preUnitInv ? DataHelper.getUnit(preUnitInv.unitId) : null;

    const rarities = ['All', 'Astral', 'Divine', 'Secret', 'Mythical', 'Legend', 'Epic', 'Rare', 'Common'];

    return `
      ${this.renderUnitPickerModal()}

      <div class="w-full h-full grid grid-cols-12 gap-4 min-h-0">

        <!-- LEFT: RELIC INVENTORY GRID -->
        <div class="col-span-12 lg:col-span-8 neon-panel neon-panel-purple rounded-2xl p-4 flex flex-col min-h-0">
          ${preUnitMeta ? `
            <div class="mb-2.5 px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/60 flex items-center justify-between gap-2 shrink-0">
              <div class="text-xs font-extrabold text-emerald-200">
                Quick-Equip Mode for <span class="text-white">${preUnitMeta.name}</span> — Select any Relic below!
              </div>
              <button onclick="RelicModule.clearPreselectedUnit()"
                      class="px-2.5 py-0.5 rounded-lg bg-slate-900 border border-slate-600 text-[10px] font-extrabold text-slate-300 uppercase">
                Cancel
              </button>
            </div>
          ` : ''}

          <div class="flex flex-wrap items-center justify-between gap-2 mb-2.5 shrink-0">
            <div class="font-game text-base uppercase tracking-wider text-white neon-title">
              Relic Inventory (${list.length}/${PlayerState.relicInventory.length})
            </div>
            <div class="flex items-center gap-1.5">
              ${['All', 'Equipped', 'Unequipped'].map(st => `
                <button onclick="RelicModule.setFilterStatus('${st}')"
                        class="px-2.5 py-1 rounded-lg text-[11px] font-extrabold border transition ${
                          this.filterStatus === st
                            ? 'bg-purple-600 text-white border-purple-300'
                            : 'bg-slate-950/80 text-slate-400 hover:text-white border-slate-800'
                        }">
                  ${st}
                </button>
              `).join('')}
            </div>
          </div>

          <div class="flex flex-wrap gap-1.5 mb-3 pb-2.5 border-b border-purple-400/20 shrink-0">
            ${rarities.map(rName => {
              const active = this.filterRarity === rName;
              const cfg = rName === 'All' ? { color: '#f8fafc', border: '#64748b' } : DataHelper.getRarity(rName);
              return `
                <button onclick="RelicModule.setFilterRarity('${rName}')"
                        class="px-2.5 py-1 rounded-lg text-xs font-extrabold border transition ${
                          active ? 'bg-slate-800 text-white' : 'bg-slate-900/70 text-slate-400 hover:text-white border-slate-800'
                        }"
                        style="${active ? `border-color: ${cfg.border}; color: ${cfg.color}` : ''}">
                  ${rName}
                </button>
              `;
            }).join('')}
          </div>

          <div id="relic-grid-scroll" class="flex-1 overflow-y-auto pr-1 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 content-start">
            ${list.length === 0 ? `
              <div class="col-span-full py-12 text-center text-slate-500 font-bold text-sm">
                No Relics found. Clear Legend Stages to farm guaranteed Relics!
              </div>
            ` : list.map(inst => {
              const meta = DataHelper.getRelic(inst.relicId);
              const r = DataHelper.getRarity(inst.rarity);
              const st = DataHelper.getRelicStats(inst.relicId, inst.rarity);
              const isSelected = selRelic && selRelic.ruid === inst.ruid;
              const eqInv = inst.equippedUnitUid ? PlayerState.inventory.find(i => i.uid === inst.equippedUnitUid) : null;
              const eqU = eqInv ? DataHelper.getUnit(eqInv.unitId) : null;

              return `
                <div onclick="RelicModule.selectRelic('${inst.ruid}')"
                     class="unit-card p-2.5 flex flex-col justify-between relative ${isSelected ? 'selected' : ''}"
                     style="border-color: ${r.border}">
                  <div class="flex items-start justify-between gap-1 mb-1">
                    <span class="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded"
                          style="background: ${r.bg}; color: ${r.color}">
                      ${inst.rarity}
                    </span>
                    ${eqU ? `<span class="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-emerald-600/30 text-emerald-300 border border-emerald-400/50 truncate max-w-[60%]">${eqU.name}</span>` : ''}
                  </div>

                  <div class="flex justify-center items-center my-2 h-16">
                    ${AvatarHelper.renderRelicIcon(meta, 'w-14 h-14')}
                  </div>

                  <div class="text-center">
                    <div class="text-xs font-extrabold text-white truncate">${meta ? meta.name : inst.relicId}</div>
                    <div class="text-[10px] font-bold text-purple-300 mt-0.5 truncate">
                      +${st.hpPct}% HP • +${st.atkPct}% ATK
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- RIGHT: SELECTED RELIC INSPECTOR -->
        <div class="col-span-12 lg:col-span-4 min-h-0">
          ${this.renderInspector(selRelic)}
        </div>

      </div>
    `;
  }
};