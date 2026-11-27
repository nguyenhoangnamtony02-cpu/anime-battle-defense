/* File: stats_reroll.js
   Stats Reroll & Stat Swap (Transfer) System
   - Reroll HP / ATK / Range Potential Ranks (D -> Z+) using dedicated Stats Rerolls currency
   - Swap / Exchange Stat Ranks between any 2 owned Units */

const StatsRerollModule = {
  subMode: 'reroll', // 'reroll' | 'swap'
  selectedUid: null,
  swapUidA: null,
  swapUidB: null,
  noticeMsg: '',
  noticeType: 'info', // 'info' | 'success' | 'error'
  lastRollFlash: '',
  confirmTarget: null, // null | 'all' | 'hp' | 'atk' | 'range'
  confirmProtectedList: [],

  init() {
    const sorted = this.getSortedInventory();
    if (sorted.length > 0) {
      this.selectedUid = sorted[0].uid;
      this.swapUidA = sorted[0].uid;
      this.swapUidB = sorted[1] ? sorted[1].uid : sorted[0].uid;
    }
    console.log('[StatsRerollModule] Ready');
  },

  getSortedInventory() {
    return [...PlayerState.inventory].sort((a, b) => {
      const ua = DataHelper.getUnit(a.unitId);
      const ub = DataHelper.getUnit(b.unitId);
      if (!ua || !ub) return 0;
      const diff = DataHelper.getRarity(ub.rarity).order - DataHelper.getRarity(ua.rarity).order;
      if (diff !== 0) return diff;
      return (b.level + (b.plusLv || 0)) - (a.level + (a.plusLv || 0));
    });
  },

  setSubMode(mode) {
    this.subMode = mode;
    this.noticeMsg = '';
    const sorted = this.getSortedInventory();
    if (mode === 'swap') {
      if (!this.swapUidA || !PlayerState.inventory.some(i => i.uid === this.swapUidA)) {
        this.swapUidA = sorted[0]?.uid || null;
      }
      if (!this.swapUidB || !PlayerState.inventory.some(i => i.uid === this.swapUidB) || this.swapUidB === this.swapUidA) {
        const other = sorted.find(i => i.uid !== this.swapUidA);
        this.swapUidB = other ? other.uid : this.swapUidA;
      }
    }
    this.refresh(false);
  },

  selectUnit(uid) {
    this.selectedUid = uid;
    this.confirmTarget = null;
    this.confirmProtectedList = [];
    this.noticeMsg = '';
    this.refresh(true);
  },

  isRareRank(rankCode) {
    return ['S', 'SS', 'SSS', 'Z+'].includes(rankCode);
  },

  isRankSkipped(rankCode) {
    if (!PlayerState.skippedStatRanks) PlayerState.skippedStatRanks = [];
    return PlayerState.skippedStatRanks.includes(rankCode);
  },

  toggleSkipRank(rankCode) {
    if (!this.isRareRank(rankCode)) return;
    if (!PlayerState.skippedStatRanks) PlayerState.skippedStatRanks = [];
    const idx = PlayerState.skippedStatRanks.indexOf(rankCode);
    if (idx === -1) {
      PlayerState.skippedStatRanks.push(rankCode);
    } else {
      PlayerState.skippedStatRanks.splice(idx, 1);
    }
    this.refresh(true);
  },

  cancelConfirm() {
    this.confirmTarget = null;
    this.confirmProtectedList = [];
    this.refresh(true);
  },

  selectSwapUnit(slot, uid) {
    if (slot === 'A') this.swapUidA = uid;
    else this.swapUidB = uid;
    this.noticeMsg = '';
    this.refresh(true);
  },

  // Reroll all 3 stats (HP, ATK, Range) or 1 specific stat ('hp' | 'atk' | 'range') with S+ protection
  rerollStats(target = 'all', force = false) {
    const invItem = PlayerState.inventory.find(i => i.uid === this.selectedUid);
    if (!invItem) return;

    const cost = 1;
    if (PlayerState.statRerolls < cost) {
      UI.showToast('Out of Stats Rerolls!', 'error');
      return;
    }

    const ranks = DataHelper.ensureUnitStatRanks(invItem);

    // Check S / SS / SSS / Z+ protection unless marked SKIP in Potential Ranks list
    if (!force) {
      const keysToCheck = target === 'all' ? ['hp', 'atk', 'range'] : [target];
      const protectedHits = [];
      keysToCheck.forEach(k => {
        const rk = ranks[k];
        if (this.isRareRank(rk) && !this.isRankSkipped(rk)) {
          protectedHits.push({ stat: k.toUpperCase(), rank: rk });
        }
      });

      if (protectedHits.length > 0) {
        this.confirmTarget = target;
        this.confirmProtectedList = protectedHits;
        this.refresh(true);
        return;
      }
    }

    this.confirmTarget = null;
    this.confirmProtectedList = [];
    PlayerState.statRerolls -= cost;

    if (target === 'all') {
      ranks.hp = DataHelper.rollRandomStatRank().rank;
      ranks.atk = DataHelper.rollRandomStatRank().rank;
      ranks.range = DataHelper.rollRandomStatRank().rank;
      UI.showToast(`Rerolled: HP [${ranks.hp}] • ATK [${ranks.atk}] • RNG [${ranks.range}]`, 'success');
      this.lastRollFlash = 'all';
    } else {
      const rolled = DataHelper.rollRandomStatRank();
      ranks[target] = rolled.rank;
      const label = target.toUpperCase();
      UI.showToast(`Rerolled ${label} → Rank ${rolled.rank} (${rolled.label})`, 'success');
      this.lastRollFlash = target;
    }

    this.refresh(true);
  },

  // Swap all 3 stat ranks or a single stat ('all' | 'hp' | 'atk' | 'range') between Unit A and Unit B
  swapStatsBetweenUnits(target = 'all') {
    if (!this.swapUidA || !this.swapUidB || this.swapUidA === this.swapUidB) {
      UI.showToast('Select 2 different units to swap stats!', 'error');
      return;
    }

    const itemA = PlayerState.inventory.find(i => i.uid === this.swapUidA);
    const itemB = PlayerState.inventory.find(i => i.uid === this.swapUidB);
    if (!itemA || !itemB) return;

    const cost = 1;
    if (PlayerState.statRerolls < cost) {
      UI.showToast('Need 1 Stat Reroll to swap stats!', 'error');
      return;
    }

    PlayerState.statRerolls -= cost;
    const ranksA = DataHelper.ensureUnitStatRanks(itemA);
    const ranksB = DataHelper.ensureUnitStatRanks(itemB);
    const unitA = DataHelper.getUnit(itemA.unitId);
    const unitB = DataHelper.getUnit(itemB.unitId);

    if (target === 'all') {
      const tmp = { ...ranksA };
      itemA.statRanks = { ...ranksB };
      itemB.statRanks = tmp;
      UI.showToast(`Swapped ALL stats: ${unitA.name} ⇄ ${unitB.name}!`, 'success');
    } else {
      const tmp = ranksA[target];
      ranksA[target] = ranksB[target];
      ranksB[target] = tmp;
      UI.showToast(`Swapped ${target.toUpperCase()}: ${unitA.name} ⇄ ${unitB.name}!`, 'success');
    }

    this.refresh(true);
  },

  refresh(preserveScroll = true) {
    const container = document.getElementById('app-content');
    if (!container) return;

    const scrollIds = ['stats-rank-scroll', 'stats-unit-scroll', 'stats-right-scroll', 'stats-swap-scroll'];
    const savedScrolls = {};
    if (preserveScroll) {
      scrollIds.forEach(id => {
        const el = document.getElementById(id);
        if (el) savedScrolls[id] = el.scrollTop;
      });
    }

    container.innerHTML = UI.renderUpgradeHub('stats_reroll');

    if (preserveScroll) {
      scrollIds.forEach(id => {
        const el = document.getElementById(id);
        if (el && savedScrolls[id] > 0) el.scrollTop = savedScrolls[id];
      });
    }
  },

  renderRankPill(rankCode, large = false) {
    const r = DataHelper.getStatRank(rankCode);
    return `
      <span class="inline-flex items-center justify-center font-game font-bold rounded-lg border ${
        large ? 'px-3 py-1 text-lg min-w-[54px]' : 'px-1.5 py-0.5 text-[10px] min-w-[26px]'
      }"
            style="color: ${r.color}; background: ${r.bg}; border-color: ${r.color}88">
        ${r.rank}
      </span>
    `;
  },

  renderConfirmModal() {
    if (!this.confirmTarget || this.confirmProtectedList.length === 0) return '';
    const badges = this.confirmProtectedList.map(hit => {
      const r = DataHelper.getStatRank(hit.rank);
      return `<span class="px-2 py-0.5 rounded-lg border font-extrabold text-xs"
                    style="color: ${r.color}; background: ${r.bg}; border-color: ${r.color}88">
                ${hit.stat}: ${hit.rank}
              </span>`;
    }).join(' ');

    return `
      <div class="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="bg-slate-900 border-2 border-amber-400 rounded-2xl p-6 max-w-sm w-full text-center shadow-2xl">
          <div class="text-xs font-extrabold uppercase tracking-widest text-amber-400 mb-1">High Stat Protection</div>
          <h3 class="font-game text-xl font-bold text-white mb-2">Reroll over High Rank?</h3>
          <div class="flex flex-wrap items-center justify-center gap-1.5 mb-3">${badges}</div>
          <p class="text-xs font-bold text-slate-300 mb-5">
            Tip: Click any <span class="text-amber-300">S / SS / SSS / Z+</span> rank in the Potential Ranks list on the left to toggle auto-skip.
          </p>
          <div class="grid grid-cols-2 gap-3">
            <button onclick="StatsRerollModule.cancelConfirm()"
                    class="py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs uppercase">
              Keep Stats
            </button>
            <button onclick="StatsRerollModule.rerollStats('${this.confirmTarget}', true)"
                    class="py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs uppercase">
              Roll Anyway
            </button>
          </div>
        </div>
      </div>
    `;
  },

  renderTopBar() {
    const isReroll = this.subMode === 'reroll';
    return `
      <div class="neon-panel neon-panel-cyan rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div class="flex flex-wrap items-center gap-2">
          <button onclick="StatsRerollModule.setSubMode('reroll')"
                  class="px-4 py-2 rounded-xl font-game text-xs uppercase tracking-wider font-bold border transition ${
                    isReroll
                      ? 'bg-sky-600 text-white border-sky-300 shadow-[0_0_16px_rgba(56,189,248,0.5)]'
                      : 'bg-slate-950/90 text-slate-400 hover:text-white border-slate-700'
                  }">
            🎲 Reroll Stats
          </button>
          <button onclick="StatsRerollModule.setSubMode('swap')"
                  class="px-4 py-2 rounded-xl font-game text-xs uppercase tracking-wider font-bold border transition ${
                    !isReroll
                      ? 'bg-amber-600 text-white border-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.5)]'
                      : 'bg-slate-950/90 text-slate-400 hover:text-white border-slate-700'
                  }">
            🔄 Swap Stats (2 Units)
          </button>
        </div>

        <!-- Dedicated Stats Rerolls currency (only shown inside Stats Reroll) -->
        <div class="flex items-center gap-2 px-4 py-1.5 rounded-xl bg-slate-950/90 border border-cyan-400/70 shadow-[0_0_16px_rgba(34,211,238,0.3)]">
          <span class="text-[11px] font-extrabold uppercase tracking-wider text-cyan-200">STATS REROLLS:</span>
          <span class="font-game text-lg font-bold text-cyan-300">${PlayerState.statRerolls.toLocaleString()}</span>
        </div>
      </div>
    `;
  },

  renderRerollMode(sortedUnits) {
    const invItem = sortedUnits.find(i => i.uid === this.selectedUid) || sortedUnits[0];
    if (!invItem) {
      return `<div class="flex-1 neon-panel neon-panel-cyan rounded-2xl p-6 text-slate-400 font-bold text-sm">No units in inventory.</div>`;
    }
    this.selectedUid = invItem.uid;

    const unit = DataHelper.getUnit(invItem.unitId);
    const r = DataHelper.getRarity(unit.rarity);
    const stats = DataHelper.getUnitStats(invItem);
    const ranks = DataHelper.ensureUnitStatRanks(invItem);

    const statRows = [
      { key: 'hp',    label: 'HP',    val: stats.hp.toLocaleString(),  valColor: 'text-emerald-400', rankObj: stats.statRankObjs.hp },
      { key: 'atk',   label: 'ATK',   val: stats.atk.toLocaleString(), valColor: 'text-rose-400',    rankObj: stats.statRankObjs.atk },
      { key: 'range', label: 'Range', val: String(stats.range),        valColor: 'text-sky-400',     rankObj: stats.statRankObjs.range }
    ];

    const noticeColor = this.noticeType === 'error'
      ? 'bg-rose-500/15 border-rose-500/50 text-rose-300'
      : 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300';

    return `
      ${this.renderConfirmModal()}

      <div class="flex-1 grid grid-cols-12 gap-4 min-h-0">

        <!-- LEFT: STAT RANK RATES TABLE (Click S+ to toggle KEEP / SKIP) -->
        <div class="col-span-12 lg:col-span-3 neon-panel neon-panel-cyan rounded-2xl p-4 flex flex-col min-h-0">
          <div class="flex items-center justify-between mb-1 shrink-0">
            <div class="font-game text-sm uppercase tracking-wider text-white neon-title">Potential Ranks</div>
            <span class="text-[10px] font-extrabold text-cyan-300 uppercase">Click S+ to Skip</span>
          </div>
          <div class="text-[11px] font-bold text-slate-400 mb-3 pb-2 border-b border-cyan-400/20 shrink-0">
            Applies to HP, ATK & Range. Click S / SS / SSS / Z+ to toggle Skip.
          </div>
          <div id="stats-rank-scroll" class="flex-1 overflow-y-auto pr-1 flex flex-col gap-1.5">
            ${[...STAT_RANK_LIST].reverse().map(s => {
              const isRare = this.isRareRank(s.rank);
              const skipped = this.isRankSkipped(s.rank);
              return `
                <button type="button"
                        ${isRare ? `onclick="StatsRerollModule.toggleSkipRank('${s.rank}')"` : ''}
                        class="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 ${isRare ? 'hover:border-slate-500 cursor-pointer' : 'cursor-default'} flex items-center justify-between transition">
                  <div class="flex items-center gap-2">
                    ${this.renderRankPill(s.rank, false)}
                    <span class="text-xs font-extrabold" style="color: ${s.color}">${s.label}</span>
                  </div>
                  <div class="flex items-center gap-1.5">
                    <span class="text-[11px] font-bold text-slate-400">${s.rate}%</span>
                    ${isRare ? `
                      <span class="px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase border ${
                        skipped
                          ? 'bg-rose-500/20 text-rose-300 border-rose-500/50'
                          : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                      }">
                        ${skipped ? 'SKIP' : 'KEEP'}
                      </span>
                    ` : ''}
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- CENTER: SELECTED UNIT + UNIT PICKER -->
        <div class="col-span-12 lg:col-span-5 flex flex-col gap-4 min-h-0">
          <div class="neon-panel rounded-2xl p-4 flex items-center gap-4 shrink-0"
               style="background: linear-gradient(135deg, ${r.bg} 0%, rgba(7,13,34,0.95) 75%); border-color: ${r.border}; box-shadow: 0 0 22px ${r.border}33">
            ${AvatarHelper.renderImg(unit, 'unit', 'w-28 h-28 shrink-0', invItem.traitId)}
            <div class="min-w-0 flex-1">
              <span class="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase"
                    style="background: ${r.bg}; color: ${r.color}; border: 1px solid ${r.border}">
                ${unit.rarity}
              </span>
              <div class="font-game text-2xl font-bold text-white truncate mt-1">${unit.name}</div>
              <div class="text-xs font-bold text-slate-300">${DataHelper.formatLevel(invItem)}</div>
              <div class="flex items-center gap-1.5 mt-2">
                <span class="text-[10px] font-bold text-slate-400">HP</span>${this.renderRankPill(ranks.hp)}
                <span class="text-[10px] font-bold text-slate-400 ml-1">ATK</span>${this.renderRankPill(ranks.atk)}
                <span class="text-[10px] font-bold text-slate-400 ml-1">RNG</span>${this.renderRankPill(ranks.range)}
              </div>
            </div>
          </div>

          <div class="flex-1 neon-panel neon-panel-cyan rounded-2xl p-4 flex flex-col min-h-0">
            <div class="flex items-center justify-between mb-2.5 shrink-0">
              <span class="font-game text-xs uppercase tracking-wider text-cyan-200">Select Unit (${sortedUnits.length})</span>
              <span class="text-[10px] font-extrabold text-amber-300 uppercase">Rarest First</span>
            </div>
            <div id="stats-unit-scroll" class="flex-1 overflow-y-auto pr-1 grid grid-cols-2 sm:grid-cols-3 gap-2.5 content-start">
              ${sortedUnits.map(item => {
                const u = DataHelper.getUnit(item.unitId);
                const ur = DataHelper.getRarity(u.rarity);
                const sr = DataHelper.ensureUnitStatRanks(item);
                const selected = item.uid === this.selectedUid;
                return `
                  <div onclick="StatsRerollModule.selectUnit('${item.uid}')"
                       class="unit-card p-2 flex flex-col items-center text-center ${selected ? 'selected' : ''}"
                       style="border-color: ${ur.border}">
                    ${AvatarHelper.renderImg(u, 'unit', 'w-full h-20 mb-1', item.traitId)}
                    <div class="text-[11px] font-extrabold text-white truncate w-full">${u.name}</div>
                    <div class="flex items-center justify-center gap-1 mt-1">
                      ${this.renderRankPill(sr.hp)}
                      ${this.renderRankPill(sr.atk)}
                      ${this.renderRankPill(sr.range)}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>

        <!-- RIGHT: STAT ROLL CONTROLS -->
        <div id="stats-right-scroll" class="col-span-12 lg:col-span-4 neon-panel neon-panel-cyan rounded-2xl p-4 flex flex-col justify-between gap-4 overflow-y-auto">
          <div class="flex flex-col gap-3">
            <div class="font-game text-sm uppercase tracking-wider text-white neon-title">Unit Potential Stats</div>

            ${statRows.map(row => `
              <div class="neon-box rounded-xl p-3 flex items-center justify-between gap-2">
                <div class="flex items-center gap-3">
                  ${this.renderRankPill(row.rankObj.rank, true)}
                  <div>
                    <div class="text-[10px] font-extrabold uppercase text-slate-400">
                      ${row.label} <span style="color: ${row.rankObj.color}">(${row.rankObj.label})</span>
                    </div>
                    <div class="text-base font-extrabold ${row.valColor}">${row.val}</div>
                  </div>
                </div>
                <button onclick="StatsRerollModule.rerollStats('${row.key}')"
                        class="px-3 py-2 rounded-xl text-[11px] font-extrabold uppercase border transition ${
                          PlayerState.statRerolls > 0
                            ? 'bg-sky-600/30 hover:bg-sky-500/45 text-sky-200 border-sky-400/80 shadow-[0_0_12px_rgba(56,189,248,0.28)]'
                            : 'bg-slate-900 text-slate-500 border-slate-800 cursor-not-allowed'
                        }">
                  Roll (1)
                </button>
              </div>
            `).join('')}
          </div>

          <div class="pt-3 border-t border-cyan-400/20 flex flex-col gap-2.5">
            <button onclick="StatsRerollModule.rerollStats('all')"
                    class="w-full py-3.5 rounded-xl font-game text-base uppercase tracking-wider font-bold transition ${
                      PlayerState.statRerolls > 0
                        ? 'bg-gradient-to-r from-sky-500 to-indigo-600 hover:brightness-110 text-white border border-sky-300 shadow-[0_0_20px_rgba(56,189,248,0.45)]'
                        : 'bg-slate-900/80 text-slate-500 border border-slate-700 cursor-not-allowed'
                    }">
              🎲 ROLL ALL 3 STATS (1)
            </button>
            <button onclick="StatsRerollModule.setSubMode('swap')"
                    class="w-full py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/70 font-game text-xs uppercase tracking-wider font-bold text-amber-200 shadow-[0_0_14px_rgba(251,191,36,0.22)] transition">
              🔄 Swap Stats With Another Unit &gt;
            </button>
          </div>
        </div>

      </div>
    `;
  },

  renderSwapMode(sortedUnits) {
    if (sortedUnits.length < 2) {
      return `
        <div class="flex-1 bg-slate-900 border border-slate-800 rounded-2xl p-8 flex items-center justify-center text-slate-400 font-bold text-sm">
          You need at least 2 units in your inventory to swap stats.
        </div>
      `;
    }

    const itemA = sortedUnits.find(i => i.uid === this.swapUidA) || sortedUnits[0];
    const itemB = sortedUnits.find(i => i.uid === this.swapUidB) || sortedUnits[1];
    this.swapUidA = itemA.uid;
    this.swapUidB = itemB.uid;

    const unitA = DataHelper.getUnit(itemA.unitId);
    const unitB = DataHelper.getUnit(itemB.unitId);
    const statsA = DataHelper.getUnitStats(itemA);
    const statsB = DataHelper.getUnitStats(itemB);
    const rA = DataHelper.getRarity(unitA.rarity);
    const rB = DataHelper.getRarity(unitB.rarity);

    const noticeColor = this.noticeType === 'error'
      ? 'bg-rose-500/15 border-rose-500/50 text-rose-300'
      : 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300';

    const renderUnitDropdown = (slot, currentUid) => `
      <select onchange="StatsRerollModule.selectSwapUnit('${slot}', this.value)"
              class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-extrabold text-white focus:outline-none focus:border-amber-400">
        ${sortedUnits.map(item => {
          const u = DataHelper.getUnit(item.unitId);
          const sr = DataHelper.ensureUnitStatRanks(item);
          return `<option value="${item.uid}" ${item.uid === currentUid ? 'selected' : ''}>
            [${u.rarity}] ${u.name} (${DataHelper.formatLevel(item)}) — HP:${sr.hp} | ATK:${sr.atk} | RNG:${sr.range}
          </option>`;
        }).join('')}
      </select>
    `;

    const renderSwapCard = (label, slot, item, unit, rarityObj, stats) => `
      <div class="neon-panel border-2 rounded-2xl p-4 flex flex-col gap-3"
           style="border-color: ${rarityObj.border}; box-shadow: 0 0 22px ${rarityObj.border}33">
        <div class="flex items-center justify-between">
          <span class="font-game text-xs uppercase tracking-wider text-amber-300">${label}</span>
          <span class="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase"
                style="background: ${rarityObj.bg}; color: ${rarityObj.color}">
            ${unit.rarity}
          </span>
        </div>

        ${renderUnitDropdown(slot, item.uid)}

        <div class="flex items-center gap-3 neon-box rounded-xl p-3">
          ${AvatarHelper.renderImg(unit, 'unit', 'w-20 h-20 shrink-0', item.traitId)}
          <div class="min-w-0">
            <div class="font-game text-xl font-bold text-white truncate">${unit.name}</div>
            <div class="text-xs font-bold text-slate-400">${DataHelper.formatLevel(item)}</div>
          </div>
        </div>

        <div class="grid grid-cols-3 gap-2 text-center">
          <div class="neon-box rounded-xl p-2.5 flex flex-col items-center gap-1">
            <span class="text-[10px] font-extrabold text-slate-400">HP</span>
            ${this.renderRankPill(stats.statRanks.hp, true)}
            <span class="text-xs font-extrabold text-emerald-400">${stats.hp.toLocaleString()}</span>
          </div>
          <div class="neon-box rounded-xl p-2.5 flex flex-col items-center gap-1">
            <span class="text-[10px] font-extrabold text-slate-400">ATK</span>
            ${this.renderRankPill(stats.statRanks.atk, true)}
            <span class="text-xs font-extrabold text-rose-400">${stats.atk.toLocaleString()}</span>
          </div>
          <div class="neon-box rounded-xl p-2.5 flex flex-col items-center gap-1">
            <span class="text-[10px] font-extrabold text-slate-400">RANGE</span>
            ${this.renderRankPill(stats.statRanks.range, true)}
            <span class="text-xs font-extrabold text-sky-400">${stats.range}</span>
          </div>
        </div>
      </div>
    `;

    const sameUnit = itemA.uid === itemB.uid;

    return `
      <div id="stats-swap-scroll" class="flex-1 flex flex-col gap-4 min-h-0 overflow-y-auto pr-1">
        <div class="grid grid-cols-1 lg:grid-cols-11 gap-4 items-center">
          <div class="lg:col-span-5">
            ${renderSwapCard('UNIT A (SOURCE)', 'A', itemA, unitA, rA, statsA)}
          </div>

          <div class="lg:col-span-1 flex flex-col items-center justify-center gap-2 py-2">
            <div class="w-12 h-12 rounded-full bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center font-game text-2xl text-amber-300 shadow-[0_0_18px_rgba(251,191,36,0.3)]">
              ⇄
            </div>
            <span class="text-[10px] font-extrabold uppercase text-amber-200">SWAP</span>
          </div>

          <div class="lg:col-span-5">
            ${renderSwapCard('UNIT B (TARGET)', 'B', itemB, unitB, rB, statsB)}
          </div>
        </div>

        <!-- Swap Action Controls -->
        <div class="neon-panel neon-panel-amber rounded-2xl p-4 flex flex-col gap-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="font-game text-sm uppercase tracking-wider text-white neon-title">Choose What To Swap (Cost: 1 Stat Reroll)</div>
            <span class="text-[11px] font-bold text-slate-400">Exchanges Potential Ranks between Unit A & Unit B</span>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <button onclick="StatsRerollModule.swapStatsBetweenUnits('hp')"
                    ${sameUnit || PlayerState.statRerolls <= 0 ? 'disabled' : ''}
                    class="py-2.5 rounded-xl font-game text-xs uppercase font-bold border transition ${
                      !sameUnit && PlayerState.statRerolls > 0
                        ? 'bg-emerald-600/25 hover:bg-emerald-500/40 border-emerald-400/70 text-emerald-200'
                        : 'bg-slate-950 text-slate-600 border-slate-800 cursor-not-allowed'
                    }">
              ⇄ Swap HP Only (1)
            </button>
            <button onclick="StatsRerollModule.swapStatsBetweenUnits('atk')"
                    ${sameUnit || PlayerState.statRerolls <= 0 ? 'disabled' : ''}
                    class="py-2.5 rounded-xl font-game text-xs uppercase font-bold border transition ${
                      !sameUnit && PlayerState.statRerolls > 0
                        ? 'bg-rose-600/25 hover:bg-rose-500/40 border-rose-400/70 text-rose-200'
                        : 'bg-slate-950 text-slate-600 border-slate-800 cursor-not-allowed'
                    }">
              ⇄ Swap ATK Only (1)
            </button>
            <button onclick="StatsRerollModule.swapStatsBetweenUnits('range')"
                    ${sameUnit || PlayerState.statRerolls <= 0 ? 'disabled' : ''}
                    class="py-2.5 rounded-xl font-game text-xs uppercase font-bold border transition ${
                      !sameUnit && PlayerState.statRerolls > 0
                        ? 'bg-sky-600/25 hover:bg-sky-500/40 border-sky-400/70 text-sky-200'
                        : 'bg-slate-950 text-slate-600 border-slate-800 cursor-not-allowed'
                    }">
              ⇄ Swap Range Only (1)
            </button>
            <button onclick="StatsRerollModule.swapStatsBetweenUnits('all')"
                    ${sameUnit || PlayerState.statRerolls <= 0 ? 'disabled' : ''}
                    class="py-2.5 rounded-xl font-game text-xs uppercase font-bold border transition shadow-lg ${
                      !sameUnit && PlayerState.statRerolls > 0
                        ? 'bg-gradient-to-r from-amber-500 to-orange-600 hover:brightness-110 border-amber-300 text-white'
                        : 'bg-slate-950 text-slate-600 border-slate-800 cursor-not-allowed'
                    }">
              🔄 SWAP ALL STATS (1)
            </button>
          </div>
        </div>
      </div>
    `;
  },

  render() {
    const sortedUnits = this.getSortedInventory();
    return `
      <div class="h-full flex flex-col gap-3 min-h-0">
        ${this.renderTopBar()}
        ${this.subMode === 'reroll' ? this.renderRerollMode(sortedUnits) : this.renderSwapMode(sortedUnits)}
      </div>
    `;
  }
};