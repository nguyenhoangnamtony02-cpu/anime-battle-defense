/* File: deck.js
   English Unit Inventory UI:
   Left Column: Equipped Team (Top) + Unit Inventory Grid (Bottom)
   Right Column: Full-Height Unit Data Inspector (Zero Scroll Needed) */

const DeckModule = {
  selectedUid: null,
  filterRarity: 'All',
  searchText: '',
  sortBy: 'rarity',
  noticeMsg: '',
  MAX_EXP_LEVEL: 10,

  init() {
    if (PlayerState.inventory.length > 0) {
      this.selectedUid = PlayerState.inventory[0].uid;
    }
    console.log('[DeckModule] Ready');
  },

  showNotice(msg, type = 'info') {
    UI.showToast(msg, type);
  },

  selectUnit(uid) {
    this.selectedUid = uid;
    this.refresh();
  },

  setFilter(rarity) {
    this.filterRarity = rarity;
    this.refresh();
  },

  setSearch(val) {
    this.searchText = val.toLowerCase();
    this.refresh();
  },

  setSort(val) {
    this.sortBy = val;
    this.refresh();
  },

  toggleEquip(uid) {
    const idx = PlayerState.deck.indexOf(uid);
    if (idx !== -1) {
      PlayerState.deck.splice(idx, 1);
    } else {
      if (PlayerState.deck.length >= PlayerState.maxTeamSlots) {
        this.showNotice(`Team is full (${PlayerState.maxTeamSlots}/${PlayerState.maxTeamSlots}). Unequip a unit first.`);
        return;
      }
      PlayerState.deck.push(uid);
    }
    this.refresh();
  },

  unequipAll() {
    if (PlayerState.deck.length === 0) return;
    PlayerState.deck = [];
    this.showNotice('Unequipped all units from your team.');
    this.refresh();
  },

  levelUp(uid) {
    const invItem = PlayerState.inventory.find(i => i.uid === uid);
    if (!invItem) return;

    const unit = DataHelper.getUnit(invItem.unitId);
    const maxLv = (typeof UserRank !== 'undefined' && unit) ? UserRank.getMaxExpLevel(unit.rarity) : this.MAX_EXP_LEVEL;

    if (invItem.level >= maxLv) {
      UI.showToast(`Max EXP Level (${maxLv}) reached! Raise User Rank to unlock higher cap.`, 'warn');
      return;
    }

    const stats = DataHelper.getUnitStats(invItem);

    if (PlayerState.exp < stats.expToNext) {
      UI.showToast(`Not enough EXP! Need ${stats.expToNext.toLocaleString()} EXP.`, 'error');
      return;
    }

    PlayerState.exp -= stats.expToNext;
    invItem.level += 1;
    UI.showToast(`Upgraded to Lv.${invItem.level}! (+1 User Rank)`, 'success');
    UI.renderHUD();
    this.refresh(true);
  },

  refresh(preserveScroll = true) {
    const container = document.getElementById('app-content');
    if (!container) return;

    const oldGrid = document.getElementById('deck-grid-scroll');
    const oldInspector = document.getElementById('deck-inspector-scroll');
    const savedGridScroll = preserveScroll && oldGrid ? oldGrid.scrollTop : 0;
    const savedInspectorScroll = preserveScroll && oldInspector ? oldInspector.scrollTop : 0;

    container.innerHTML = UI.renderInventoryHub('unit');

    const newGrid = document.getElementById('deck-grid-scroll');
    const newInspector = document.getElementById('deck-inspector-scroll');
    if (newGrid && savedGridScroll > 0) newGrid.scrollTop = savedGridScroll;
    if (newInspector && savedInspectorScroll > 0) newInspector.scrollTop = savedInspectorScroll;
  },

  getFilteredInventory() {
    return PlayerState.inventory
      .filter(item => {
        const unit = DataHelper.getUnit(item.unitId);
        if (!unit) return false;
        const matchRarity = this.filterRarity === 'All' || unit.rarity === this.filterRarity;
        const matchName = unit.name.toLowerCase().includes(this.searchText);
        return matchRarity && matchName;
      })
      .sort((a, b) => {
        const ua = DataHelper.getUnit(a.unitId);
        const ub = DataHelper.getUnit(b.unitId);
        if (this.sortBy === 'rarity') {
          const diff = DataHelper.getRarity(ub.rarity).order - DataHelper.getRarity(ua.rarity).order;
          return diff !== 0 ? diff : b.level - a.level;
        }
        if (this.sortBy === 'level') return b.level - a.level;
        if (this.sortBy === 'atk') return DataHelper.getUnitStats(b).atk - DataHelper.getUnitStats(a).atk;
        if (this.sortBy === 'hp') return DataHelper.getUnitStats(b).hp - DataHelper.getUnitStats(a).hp;
        return 0;
      });
  },

  renderRankTag(rankObj) {
    if (!rankObj) return '';
    return `<span class="px-1.5 py-0.5 rounded text-[9px] font-extrabold border"
                  style="color: ${rankObj.color}; background: ${rankObj.bg}; border-color: ${rankObj.color}66">${rankObj.rank}</span>`;
  },

  renderTeamStrip() {
    let slots = '';
    for (let i = 0; i < PlayerState.maxTeamSlots; i++) {
      const uid = PlayerState.deck[i];
      const invItem = PlayerState.inventory.find(x => x.uid === uid);

      if (invItem) {
        const unit = DataHelper.getUnit(invItem.unitId);
        const r = DataHelper.getRarity(unit.rarity);
        const isSelected = this.selectedUid === uid;
        const eqRel = DataHelper.getUnitEquippedRelic(invItem.uid);
        const relMeta = eqRel ? DataHelper.getRelic(eqRel.relicId) : null;
        const relRarity = eqRel ? DataHelper.getRarity(eqRel.rarity) : null;

        slots += `
          <div onclick="DeckModule.selectUnit('${uid}')"
               class="relative rounded-xl p-1.5 cursor-pointer transition flex items-center gap-2 bg-slate-900 border-2 ${isSelected ? 'ring-2 ring-white' : ''}"
               style="border-color: ${r.border}">
            ${AvatarHelper.renderImg(unit, 'unit', 'w-14 h-14 shrink-0', invItem.traitId)}
            <div class="min-w-0 flex-1">
              <div class="text-xs font-extrabold text-white truncate">${unit.name}</div>
              <div class="text-[10px] font-bold truncate" style="color: ${r.color}">${DataHelper.formatLevel(invItem)} • ${unit.rarity}</div>
            </div>
            ${relMeta ? `
              <div title="[${eqRel.rarity}] ${relMeta.name}"
                   class="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-lg bg-slate-950 border-2 flex items-center justify-center p-0.5 shadow-md"
                   style="border-color: ${relRarity.border}">
                ${AvatarHelper.renderRelicIcon(relMeta, 'w-4 h-4')}
              </div>
            ` : ''}
          </div>
        `;
      } else {
        slots += `
          <div class="rounded-xl p-2 border-2 border-dashed border-sky-400/35 bg-slate-950/60 flex items-center justify-center text-xs font-bold text-sky-300/60 min-h-[68px]">
            Slot ${i + 1} Empty
          </div>
        `;
      }
    }

    return `
      <div class="neon-panel neon-panel-sky rounded-2xl p-3 shrink-0">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div class="flex items-center gap-2.5">
            <span class="font-game text-xs uppercase tracking-widest text-sky-200 neon-title">
              Equipped Team (${PlayerState.deck.length}/${PlayerState.maxTeamSlots})
            </span>
            <button onclick="DeckModule.unequipAll()"
                    ${PlayerState.deck.length === 0 ? 'disabled' : ''}
                    class="px-2.5 py-0.5 rounded-lg text-[10px] font-extrabold uppercase tracking-wider border transition ${
                      PlayerState.deck.length > 0
                        ? 'bg-rose-600/25 hover:bg-rose-600/40 text-rose-300 border-rose-400/70'
                        : 'bg-slate-900/60 text-slate-600 border-slate-800 cursor-not-allowed'
                    }">
              Unequip All
            </button>
          </div>
          <span class="text-[11px] font-bold ${this.noticeMsg ? 'text-rose-400' : 'text-sky-300/70'}">
            ${this.noticeMsg || 'Click any unit to inspect or swap'}
          </span>
        </div>
        <div class="grid grid-cols-5 gap-2">
          ${slots}
        </div>
      </div>
    `;
  },

  renderInspector() {
    const invItem = PlayerState.inventory.find(i => i.uid === this.selectedUid);
    if (!invItem) {
      return `
        <div class="h-full neon-panel neon-panel-sky rounded-2xl p-6 flex items-center justify-center text-slate-400 text-sm font-bold">
          Select a unit on the left to inspect
        </div>
      `;
    }

    const unit = DataHelper.getUnit(invItem.unitId);
    const r = DataHelper.getRarity(unit.rarity);
    const trait = DataHelper.getTrait(invItem.traitId);
    const stats = DataHelper.getUnitStats(invItem);
    const isEquipped = PlayerState.deck.includes(invItem.uid);
    const maxLv = typeof UserRank !== 'undefined' ? UserRank.getMaxExpLevel(unit.rarity) : this.MAX_EXP_LEVEL;
    const isMaxLv = invItem.level >= maxLv;
    const canLevelUp = !isMaxLv && PlayerState.exp >= stats.expToNext;

    const eqRel = DataHelper.getUnitEquippedRelic(invItem.uid);
    const relMeta = eqRel ? DataHelper.getRelic(eqRel.relicId) : null;
    const relRarity = eqRel ? DataHelper.getRarity(eqRel.rarity) : null;
    const relStats = eqRel ? DataHelper.getRelicStats(eqRel.relicId, eqRel.rarity) : null;

    return `
      <div id="deck-inspector-scroll" class="h-full neon-panel neon-panel-sky rounded-2xl p-4 flex flex-col justify-between gap-2.5 overflow-y-auto">
        <div class="flex flex-col gap-2.5">
          <!-- Unit Portrait Banner -->
          <div class="rounded-2xl p-2.5 border relative overflow-hidden flex items-center gap-3"
               style="background: linear-gradient(135deg, ${r.bg} 0%, #0f172a 100%); border-color: ${r.border}; box-shadow: 0 0 18px ${r.border}33">
            ${AvatarHelper.renderImg(unit, 'unit', 'w-24 h-24 shrink-0', invItem.traitId)}
            <div class="min-w-0">
              <div class="inline-block px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider mb-1"
                   style="background: ${r.bg}; color: ${r.color}; border: 1px solid ${r.border}">
                ${unit.rarity}
              </div>
              <h3 class="font-game text-xl font-bold text-white leading-tight truncate">${unit.name}</h3>
              <div class="text-xs font-bold text-slate-300 mt-0.5">
                ${DataHelper.formatLevel(invItem)} • Type: <span class="text-white">${stats.type}</span>
              </div>
              ${(invItem.limitBreak || 0) > 0 ? `
                <div class="text-xs font-extrabold text-yellow-300 mt-0.5 tracking-wider drop-shadow-[0_0_8px_rgba(250,204,21,0.75)]">
                  ${'★'.repeat(Math.min(5, invItem.limitBreak || 0))}<span class="text-slate-600">${'★'.repeat(Math.max(0, 5 - (invItem.limitBreak || 0)))}</span>
                </div>
              ` : ''}
            </div>
          </div>

          <!-- Current Trait -->
          <div class="neon-box rounded-xl px-3 py-2">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Trait</span>
              <span class="text-[11px] font-extrabold uppercase px-2 py-0.5 rounded bg-slate-900 border border-slate-700"
                    style="color: ${trait.color}">
                ${trait.name}
              </span>
            </div>
            <div class="text-[11px] font-bold text-slate-400 mt-0.5 truncate">${trait.desc}</div>
          </div>

          ${unit.copyRatio ? `
            <div class="rounded-xl px-3 py-2 bg-pink-500/12 border border-pink-400/70">
              <div class="flex items-center justify-between gap-2">
                <span class="text-[10px] font-extrabold uppercase tracking-wider text-pink-300">✦ Exclusive Passive</span>
                <span class="px-1.5 py-0.2 rounded bg-pink-500/25 border border-pink-400/60 text-pink-200 text-[9px] font-extrabold uppercase">
                  Copy ${Math.round(unit.copyRatio * 100)}%
                </span>
              </div>
              <div class="text-[11px] font-bold text-pink-100 mt-0.5">
                ${stats.copiedFromName
                  ? `Copying <span class="text-white font-extrabold">${Math.round(unit.copyRatio * 100)}% HP &amp; ATK</span> from <span class="text-amber-300 font-extrabold">${stats.copiedFromName}</span>`
                  : 'Equip another unit in your Team to copy its HP & ATK!'}
              </div>
            </div>
          ` : ''}

          <!-- Equipped Relic on this Unit -->
          <div class="neon-box rounded-xl px-3 py-2 flex items-center justify-between gap-2"
               style="${relRarity ? `border-color: ${relRarity.border}88` : ''}">
            <div class="flex items-center gap-2 min-w-0">
              ${relMeta ? AvatarHelper.renderRelicIcon(relMeta, 'w-8 h-8') : `<span class="text-lg opacity-45">🏺</span>`}
              <div class="min-w-0">
                <div class="text-[10px] font-bold text-slate-400 uppercase leading-none">Relic</div>
                ${relMeta ? `
                  <div class="text-xs font-extrabold text-white truncate mt-0.5">
                    <span style="color: ${relRarity.color}">[${eqRel.rarity}]</span> ${relMeta.name}
                  </div>
                  <div class="text-[10px] font-bold text-purple-300 truncate">
                    +${relStats.hpPct}% HP • +${relStats.atkPct}% ATK${relStats.cdPct > 0 ? ` • -${relStats.cdPct}% CD` : ''}
                  </div>
                ` : `<div class="text-xs font-bold text-slate-500 mt-0.5">None Equipped</div>`}
              </div>
            </div>
            <button onclick="RelicModule.selectedUnitUid='${invItem.uid}'; UI.switchTab('relic')"
                    class="px-2.5 py-1 rounded-lg bg-purple-600/30 hover:bg-purple-500/45 border border-purple-400/60 text-purple-200 text-[10px] font-extrabold uppercase shrink-0 transition">
              ${relMeta ? 'Change' : 'Equip'}
            </button>
          </div>

          <!-- Unit Stats Grid (With Potential Ranks) -->
          <div class="grid grid-cols-2 gap-2">
            <div class="neon-box rounded-xl px-3 py-2">
              <div class="flex items-center justify-between">
                <span class="text-[10px] font-bold text-slate-400 uppercase">HP</span>
                ${this.renderRankTag(stats.statRankObjs?.hp)}
              </div>
              <div class="text-sm font-extrabold text-emerald-400 mt-0.5">${stats.hp.toLocaleString()}</div>
            </div>
            <div class="neon-box rounded-xl px-3 py-2">
              <div class="flex items-center justify-between">
                <span class="text-[10px] font-bold text-slate-400 uppercase">ATK</span>
                ${this.renderRankTag(stats.statRankObjs?.atk)}
              </div>
              <div class="text-sm font-extrabold text-rose-400 mt-0.5">${stats.atk.toLocaleString()}</div>
            </div>
            <div class="neon-box rounded-xl px-3 py-2">
              <div class="flex items-center justify-between">
                <span class="text-[10px] font-bold text-slate-400 uppercase">Range</span>
                ${this.renderRankTag(stats.statRankObjs?.range)}
              </div>
              <div class="text-sm font-extrabold text-sky-400 mt-0.5">${stats.range}</div>
            </div>
            <div class="neon-box rounded-xl px-3 py-2">
              <div class="text-[10px] font-bold text-slate-400 uppercase">Cost (Yen)</div>
              <div class="text-sm font-extrabold text-amber-400 mt-0.5">${stats.cost}</div>
            </div>
            <div class="neon-box rounded-xl px-3 py-2">
              <div class="text-[10px] font-bold text-slate-400 uppercase">Cooldown</div>
              <div class="text-sm font-extrabold text-violet-400 mt-0.5">${stats.cooldown}s</div>
            </div>
            <div class="neon-box rounded-xl px-3 py-2">
              <div class="text-[10px] font-bold text-slate-400 uppercase">Speed</div>
              <div class="text-sm font-extrabold text-cyan-300 mt-0.5">${stats.speed}</div>
            </div>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="flex flex-col gap-2 pt-2 border-t border-sky-400/20 shrink-0">
          <button onclick="DeckModule.toggleEquip('${invItem.uid}')"
                  class="w-full py-2.5 rounded-xl font-game text-sm uppercase tracking-wider font-bold transition ${
                    isEquipped
                      ? 'bg-rose-600/25 hover:bg-rose-600/35 text-rose-300 border border-rose-400/70 shadow-[0_0_14px_rgba(244,63,94,0.25)]'
                      : 'bg-gradient-to-r from-indigo-600 to-sky-600 hover:brightness-110 text-white border border-sky-300 shadow-[0_0_16px_rgba(56,189,248,0.35)]'
                  }">
            ${isEquipped ? 'Unequip from Team' : 'Equip to Team'}
          </button>

          <button onclick="DeckModule.levelUp('${invItem.uid}')"
                  class="w-full py-2.5 rounded-xl font-game text-sm uppercase tracking-wider font-bold transition ${
                    isMaxLv
                      ? 'bg-slate-900/90 text-amber-300 border border-amber-400/60 cursor-default'
                      : canLevelUp
                        ? 'bg-gradient-to-r from-emerald-600 to-teal-500 hover:brightness-110 text-white border border-emerald-300 shadow-[0_0_16px_rgba(16,185,129,0.38)]'
                        : 'bg-slate-900/80 text-slate-500 border border-slate-700 cursor-not-allowed'
                  }">
            ${isMaxLv ? `MAX EXP LEVEL (${maxLv})` : `Upgrade Lv.${invItem.level + 1} (${stats.expToNext.toLocaleString()} EXP)`}
          </button>
        </div>
      </div>
    `;
  },

  render() {
    const rarities = ['All', 'Common', 'Rare', 'Epic', 'Legend', 'Mythical', 'Secret', 'Exclusive', 'Divine', 'Astral'];
    const filtered = this.getFilteredInventory();

    const filterButtons = rarities.map(rName => {
      const active = this.filterRarity === rName;
      const cfg = rName === 'All' ? { color: '#f8fafc', border: '#64748b' } : DataHelper.getRarity(rName);
      return `
        <button onclick="DeckModule.setFilter('${rName}')"
                class="px-2.5 py-1 rounded-lg text-xs font-extrabold transition border ${
                  active ? 'bg-slate-800 text-white' : 'bg-slate-900/70 text-slate-400 hover:text-white border-slate-800'
                }"
                style="${active ? `border-color: ${cfg.border}; color: ${cfg.color}` : ''}">
          ${rName}
        </button>
      `;
    }).join('');

    const cardsHTML = filtered.length === 0
      ? `<div class="col-span-full py-12 text-center text-slate-500 font-bold text-sm">No units found.</div>`
      : filtered.map(item => {
          const unit = DataHelper.getUnit(item.unitId);
          const r = DataHelper.getRarity(unit.rarity);
          const trait = DataHelper.getTrait(item.traitId);
          const isEquipped = PlayerState.deck.includes(item.uid);
          const isSelected = this.selectedUid === item.uid;
          const eqRel = DataHelper.getUnitEquippedRelic(item.uid);
          const relMeta = eqRel ? DataHelper.getRelic(eqRel.relicId) : null;
          const relRarity = eqRel ? DataHelper.getRarity(eqRel.rarity) : null;

          return `
            <div onclick="DeckModule.selectUnit('${item.uid}')"
                 class="unit-card p-2 flex flex-col justify-between relative ${isSelected ? 'selected' : ''} ${unit.rarity === 'Exclusive' ? 'shadow-[0_0_16px_rgba(236,72,153,0.45)]' : ''}"
                 style="border-color: ${r.border}">
              <div class="flex items-start justify-between gap-1 mb-1">
                <span class="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded"
                      style="background: ${r.bg}; color: ${r.color}">
                  ${unit.rarity}
                </span>
                ${isEquipped ? `<span class="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-indigo-600 text-white">Team</span>` : ''}
              </div>

              <div class="flex justify-center items-center my-0.5 relative">
                ${AvatarHelper.renderImg(unit, 'unit', 'w-full h-24', item.traitId)}
                ${(item.limitBreak || 0) > 0 ? `
                  <span class="absolute top-0 left-0 px-1.5 py-0.2 rounded bg-slate-950/90 border border-yellow-400/70 text-yellow-300 text-[9px] font-extrabold">
                    ${item.limitBreak}★
                  </span>
                ` : ''}
                ${relMeta ? `
                  <div title="[${eqRel.rarity}] ${relMeta.name}"
                       class="absolute bottom-0 right-0 w-7 h-7 rounded-xl bg-slate-950/95 border-2 flex items-center justify-center p-0.5 shadow-lg"
                       style="border-color: ${relRarity.border}">
                    ${AvatarHelper.renderRelicIcon(relMeta, 'w-5 h-5')}
                  </div>
                ` : ''}
              </div>

              <div class="text-center">
                <div class="text-xs font-extrabold text-white truncate">${unit.name}</div>
                <div class="text-[10px] font-bold text-slate-400 mt-0.5 truncate">
                  ${DataHelper.formatLevel(item)} • <span style="color: ${trait.color}">${trait.name}</span>
                </div>
              </div>
            </div>
          `;
        }).join('');

    return `
      <div class="w-full h-full grid grid-cols-12 gap-4 min-h-0">

        <!-- LEFT COLUMN: EQUIPPED TEAM (TOP) + UNIT INVENTORY (BOTTOM) -->
        <div class="col-span-12 lg:col-span-8 flex flex-col gap-3 min-h-0">
          ${this.renderTeamStrip()}

          <div class="flex-1 neon-panel neon-panel-sky rounded-2xl p-3.5 flex flex-col min-h-0">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2.5 shrink-0">
              <div class="font-game text-base uppercase tracking-wider text-white neon-title">
                Unit Inventory (${filtered.length}/${PlayerState.inventory.length})
              </div>
              <div class="flex items-center gap-2">
                <input type="text"
                       value="${this.searchText}"
                       oninput="DeckModule.setSearch(this.value)"
                       placeholder="Search unit..."
                       class="bg-slate-950/90 border border-sky-400/40 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-sky-300 w-40" />
                <select onchange="DeckModule.setSort(this.value)"
                        class="bg-slate-950/90 border border-sky-400/40 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-200 focus:outline-none focus:border-sky-300">
                  <option value="rarity" ${this.sortBy === 'rarity' ? 'selected' : ''}>Sort: Rarity</option>
                  <option value="level"  ${this.sortBy === 'level'  ? 'selected' : ''}>Sort: Level</option>
                  <option value="atk"    ${this.sortBy === 'atk'    ? 'selected' : ''}>Sort: ATK</option>
                  <option value="hp"     ${this.sortBy === 'hp'     ? 'selected' : ''}>Sort: HP</option>
                </select>
              </div>
            </div>

            <div class="flex flex-wrap gap-1.5 mb-2.5 pb-2.5 border-b border-sky-400/20 shrink-0">
              ${filterButtons}
            </div>

            <div id="deck-grid-scroll" class="flex-1 overflow-y-auto pr-1 grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-5 gap-2.5 content-start">
              ${cardsHTML}
            </div>
          </div>
        </div>

        <!-- RIGHT COLUMN: FULL-HEIGHT UNIT DATA INSPECTOR (NO SCROLL NEEDED) -->
        <div class="col-span-12 lg:col-span-4 min-h-0">
          ${this.renderInspector()}
        </div>

      </div>
    `;
  }
};