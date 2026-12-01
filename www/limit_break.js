/* File: limit_break.js
   Upgrade Hub -> Limit Break (1★ to 5★ Star Ascension)
   - Uses exclusive `limit_token` currency (assets/currencies/limit_token.png) earned ONLY from Challenge Mode
   - Costs: 1★ (1), 2★ (5), 3★ (10), 4★ (15), 5★ (20)
   - Permanently boosts HP, ATK, Range & Cooldown — fully preserved through Evolution */

const LimitBreakModule = {
  selectedUid: null,
  filterRarity: 'All',
  searchText: '',
  justUpgradedUid: null,
  justUpgradedTimer: null,

  init() {
    this.ensureState();
    if (PlayerState.inventory.length > 0 && !this.selectedUid) {
      this.selectedUid = PlayerState.inventory[0].uid;
    }
    console.log('[LimitBreakModule] Ready');
  },

  ensureState() {
    if (typeof PlayerState === 'undefined') return;
    if (typeof PlayerState.limitTokens !== 'number' || Number.isNaN(PlayerState.limitTokens)) {
      PlayerState.limitTokens = 0;
    }
  },

  getMaxStars() {
    return (typeof LIMIT_BREAK_CONFIG !== 'undefined' && LIMIT_BREAK_CONFIG.length)
      ? LIMIT_BREAK_CONFIG.length
      : 5;
  },

  getUnitStars(invItem) {
    if (!invItem) return 0;
    return Math.max(0, Math.min(this.getMaxStars(), Number(invItem.limitBreak) || 0));
  },

  getNextTier(invItem) {
    const cur = this.getUnitStars(invItem);
    if (cur >= this.getMaxStars()) return null;
    return DataHelper.getLimitBreakTier(cur + 1);
  },

  selectUnit(uid) {
    this.selectedUid = uid;
    this.refresh(true);
  },

  setFilter(rarity) {
    this.filterRarity = rarity;
    this.refresh(false);
  },

  setSearch(val) {
    this.searchText = (val || '').toLowerCase();
    this.refresh(false);
  },

  getFilteredUnits() {
    return PlayerState.inventory
      .filter(item => {
        const u = DataHelper.getUnit(item.unitId);
        if (!u) return false;
        const matchRarity = this.filterRarity === 'All' || u.rarity === this.filterRarity;
        const matchName = u.name.toLowerCase().includes(this.searchText);
        return matchRarity && matchName;
      })
      .sort((a, b) => {
        const aEq = PlayerState.deck.includes(a.uid) ? 1 : 0;
        const bEq = PlayerState.deck.includes(b.uid) ? 1 : 0;
        if (aEq !== bEq) return bEq - aEq;
        const ua = DataHelper.getUnit(a.unitId);
        const ub = DataHelper.getUnit(b.unitId);
        const diff = DataHelper.getRarity(ub.rarity).order - DataHelper.getRarity(ua.rarity).order;
        if (diff !== 0) return diff;
        const starDiff = this.getUnitStars(b) - this.getUnitStars(a);
        if (starDiff !== 0) return starDiff;
        return b.level - a.level;
      });
  },

  performLimitBreak() {
    this.ensureState();
    const invItem = PlayerState.inventory.find(i => i.uid === this.selectedUid);
    if (!invItem) return;

    const unit = DataHelper.getUnit(invItem.unitId);
    const curStars = this.getUnitStars(invItem);
    const nextTier = this.getNextTier(invItem);

    if (!nextTier) {
      UI.showToast(`${unit ? unit.name : 'Unit'} is already at MAX 5★ Limit Break!`, 'info');
      return;
    }

    if ((PlayerState.limitTokens || 0) < nextTier.cost) {
      if (typeof SoundFX !== 'undefined') SoundFX.play('error');
      UI.showToast(`Not enough Limit Tokens! Need ${nextTier.cost} (Challenge exclusive).`, 'error');
      return;
    }

    PlayerState.limitTokens -= nextTier.cost;
    invItem.limitBreak = curStars + 1;

    if (typeof SaveManager !== 'undefined') SaveManager.saveToStorage();
    if (typeof SoundFX !== 'undefined') {
      SoundFX.play(invItem.limitBreak >= 5 ? 'mythic' : 'claim');
    }

    this.justUpgradedUid = invItem.uid;
    if (this.justUpgradedTimer) clearTimeout(this.justUpgradedTimer);
    this.justUpgradedTimer = setTimeout(() => {
      this.justUpgradedUid = null;
    }, 900);

    UI.showToast(
      `Limit Break Success! ${unit ? unit.name : 'Unit'} reached ${invItem.limitBreak}★ (${nextTier.label})!`,
      'success',
      1400
    );
    UI.renderHUD();
    this.refresh(true);
  },

  renderStarRow(stars, sizeClass = 'text-xl') {
    const max = this.getMaxStars();
    let html = '';
    for (let i = 1; i <= max; i++) {
      const filled = i <= stars;
      html += `<span class="${sizeClass} leading-none transition-all duration-300 ${
        filled
          ? 'text-yellow-300 drop-shadow-[0_0_10px_rgba(250,204,21,0.85)] scale-105'
          : 'text-slate-700'
      }">★</span>`;
    }
    return `<div class="inline-flex items-center gap-1">${html}</div>`;
  },

  refresh(preserveScroll = true) {
    const container = document.getElementById('app-content');
    if (!container || UI.currentTab !== 'limit_break') return;

    const scrollIds = ['lb-unit-scroll', 'lb-tier-scroll'];
    const saved = {};
    if (preserveScroll) {
      scrollIds.forEach(id => {
        const el = document.getElementById(id);
        if (el) saved[id] = el.scrollTop;
      });
    }

    container.innerHTML = UI.renderUpgradeHub('limit_break');

    if (preserveScroll) {
      scrollIds.forEach(id => {
        const el = document.getElementById(id);
        if (el && saved[id] > 0) el.scrollTop = saved[id];
      });
    }
  },

  renderCenterPanel(invItem, unit) {
    if (!invItem || !unit) {
      return `
        <div class="h-full neon-panel neon-panel-amber rounded-2xl p-6 flex items-center justify-center text-slate-400 text-sm font-bold">
          Select a unit on the left to Limit Break
        </div>
      `;
    }

    const r = DataHelper.getRarity(unit.rarity);
    const curStars = this.getUnitStars(invItem);
    const maxStars = this.getMaxStars();
    const isMax = curStars >= maxStars;
    const nextTier = this.getNextTier(invItem);
    const curStats = DataHelper.getUnitStats(invItem);
    const nextStats = nextTier
      ? DataHelper.getUnitStats({ ...invItem, limitBreak: curStars + 1 })
      : curStats;
    const isFlashing = this.justUpgradedUid === invItem.uid;

    const statDiffRow = (label, curVal, nextVal, suffix, colorCls, lowerIsBetter = false) => {
      const changed = !isMax && curVal !== nextVal;
      const diff = nextVal - curVal;
      const diffStr = lowerIsBetter
        ? `${diff.toFixed(2)}${suffix}`
        : `+${diff.toLocaleString()}${suffix}`;

      return `
        <div class="neon-box rounded-xl px-3 py-2 flex flex-col gap-0.5">
          <span class="text-[10px] font-extrabold uppercase text-slate-400">${label}</span>
          <div class="flex items-baseline gap-1.5 flex-wrap">
            <span class="text-sm font-extrabold ${colorCls}">${curVal.toLocaleString()}${suffix}</span>
            ${changed ? `
              <span class="text-amber-300 text-xs font-extrabold">→</span>
              <span class="text-sm font-extrabold text-white">${nextVal.toLocaleString()}${suffix}</span>
            ` : ''}
          </div>
          ${changed ? `<span class="text-[10px] font-extrabold text-emerald-400">${diffStr}</span>` : `<span class="text-[10px] font-bold text-slate-500">${isMax ? 'MAXED' : 'No change'}</span>`}
        </div>
      `;
    };

    const tiers = typeof LIMIT_BREAK_CONFIG !== 'undefined' ? LIMIT_BREAK_CONFIG : [];

    return `
      <div class="h-full flex flex-col gap-3.5 min-h-0">
        <!-- Top Showcase -->
        <div class="neon-panel neon-panel-amber rounded-2xl p-4 shrink-0 relative overflow-hidden ${isFlashing ? 'cutscene-pop ring-2 ring-yellow-300' : ''}"
             style="background: linear-gradient(135deg, ${r.bg} 0%, rgba(7,13,34,0.95) 75%); border-color: ${r.border}; box-shadow: 0 0 22px ${r.border}33">
          <div class="flex items-center justify-between gap-2 mb-2">
            <span class="text-[10px] font-extrabold uppercase tracking-widest text-yellow-300">
              Star Limit Break
            </span>
            <span class="px-2.5 py-0.5 rounded-lg text-[10px] font-extrabold uppercase border ${
              isMax
                ? 'bg-yellow-400/25 text-yellow-200 border-yellow-300/80'
                : 'bg-slate-950/85 text-amber-300 border-amber-400/60'
            }">
              ${isMax ? '★ MAX 5★ AWAKENED ★' : `STAGE ${curStars} / ${maxStars} ★`}
            </span>
          </div>

          <div class="flex items-center gap-4">
            <div class="relative shrink-0">
              ${AvatarHelper.renderImg(unit, 'unit', 'w-24 h-24', invItem.traitId)}
            </div>
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-2">
                <span class="px-2 py-0.5 rounded text-[9px] font-extrabold uppercase"
                      style="background: ${r.bg}; color: ${r.color}; border: 1px solid ${r.border}">
                  ${unit.rarity}
                </span>
                <span class="text-[11px] font-bold text-slate-300">${DataHelper.formatLevel(invItem)}</span>
              </div>
              <div class="font-game text-2xl font-bold text-white truncate mt-0.5">${unit.name}</div>
              <div class="mt-1.5 flex items-center gap-2">
                ${this.renderStarRow(curStars, 'text-2xl')}
                ${!isMax ? `<span class="text-xs font-extrabold text-amber-300">➔ ${curStars + 1}★</span>` : ''}
              </div>
            </div>
          </div>
        </div>

        <!-- Bottom: Live Stat Preview + 5-Star Tier List -->
        <div class="flex-1 neon-panel neon-panel-amber rounded-2xl p-4 flex flex-col gap-3 min-h-0">
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 shrink-0">
            ${statDiffRow('HP', curStats.hp, nextStats.hp, '', 'text-emerald-400')}
            ${statDiffRow('ATK', curStats.atk, nextStats.atk, '', 'text-rose-400')}
            ${statDiffRow('Range', curStats.range, nextStats.range, '', 'text-sky-400')}
            ${statDiffRow('Cooldown', curStats.cooldown, nextStats.cooldown, 's', 'text-violet-400', true)}
          </div>

          <div class="flex-1 min-h-0 flex flex-col">
            <div class="text-[10px] font-extrabold uppercase tracking-wider text-amber-300/90 mb-1.5 shrink-0">
              Star Bonuses &amp; Token Costs (Preserved on Evolution)
            </div>
            <div id="lb-tier-scroll" class="flex-1 overflow-y-auto pr-1 flex flex-col gap-1.5">
              ${tiers.map(t => {
                const unlocked = curStars >= t.star;
                const isNext = curStars + 1 === t.star;
                return `
                  <div class="rounded-xl px-3 py-2 border flex items-center justify-between gap-2 text-xs ${
                    unlocked
                      ? 'bg-emerald-500/12 border-emerald-400/55'
                      : isNext
                        ? 'bg-amber-500/15 border-amber-400/80 shadow-[0_0_12px_rgba(251,191,36,0.18)]'
                        : 'bg-slate-950/75 border-slate-800/90 opacity-75'
                  }">
                    <div class="flex items-center gap-2 min-w-0">
                      <span class="font-game text-xs font-bold shrink-0 ${unlocked ? 'text-yellow-300' : isNext ? 'text-amber-300' : 'text-slate-400'}">
                        ${t.star}★
                      </span>
                      <span class="text-[11px] font-extrabold truncate ${unlocked ? 'text-white' : 'text-slate-300'}">
                        ${t.label}
                      </span>
                    </div>
                    <div class="shrink-0 flex items-center gap-1.5">
                      ${unlocked ? `
                        <span class="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[9px] font-extrabold uppercase">ACTIVE</span>
                      ` : `
                        <span class="px-2 py-0.5 rounded bg-slate-900 border border-amber-400/40 text-amber-300 text-[10px] font-extrabold flex items-center gap-1">
                          ${AvatarHelper.renderCurrencyIcon('limit_token', 'w-3.5 h-3.5', '🌟')}
                          ${t.cost}
                        </span>
                      `}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  },

  renderRightPanel(invItem, unit) {
    this.ensureState();
    const ownedTokens = PlayerState.limitTokens || 0;
    const curStars = invItem ? this.getUnitStars(invItem) : 0;
    const nextTier = invItem ? this.getNextTier(invItem) : null;
    const isMax = invItem && !nextTier;
    const canBreak = !!invItem && !!nextTier && ownedTokens >= nextTier.cost;

    return `
      <div class="h-full neon-panel neon-panel-amber rounded-2xl p-4 flex flex-col justify-between gap-3 min-h-0">
        <div class="flex flex-col gap-3 overflow-y-auto pr-0.5">
          <div class="pb-2 border-b border-amber-400/20">
            <div class="font-game text-sm uppercase tracking-wider text-white neon-title">Limit Break</div>
            <div class="text-[10px] font-bold text-amber-300 mt-0.5">Challenge-Exclusive Ascension</div>
          </div>

          <!-- Owned Limit Tokens Wallet -->
          <div class="neon-box rounded-2xl p-3.5 border border-amber-400/60 flex items-center gap-3">
            <div class="w-12 h-12 rounded-xl bg-slate-900 border border-amber-400/70 flex items-center justify-center p-1.5 shrink-0 shadow-[0_0_14px_rgba(251,191,36,0.28)]">
              ${AvatarHelper.renderCurrencyIcon('limit_token', 'w-9 h-9', '🌟')}
            </div>
            <div class="min-w-0">
              <div class="text-[10px] font-extrabold uppercase text-slate-400">Your Limit Tokens</div>
              <div class="font-game text-2xl font-bold text-amber-300 leading-tight">${ownedTokens.toLocaleString()}</div>
            </div>
          </div>

          <!-- Next Upgrade Cost Box -->
          ${invItem && unit ? (
            isMax ? `
              <div class="neon-box rounded-xl p-3.5 border border-yellow-400/70 text-center">
                <div class="text-2xl mb-1">🌟</div>
                <div class="font-game text-sm font-bold text-yellow-300 uppercase">MAX 5★ REACHED</div>
                <div class="text-[11px] font-bold text-slate-300 mt-1">
                  ${unit.name} has reached maximum Limit Break power!
                </div>
              </div>
            ` : `
              <div class="neon-box rounded-xl p-3 border ${canBreak ? 'border-emerald-400/65' : 'border-rose-500/50'} flex flex-col gap-2">
                <div class="flex items-center justify-between text-[11px] font-extrabold">
                  <span class="text-slate-300 uppercase">Next Star</span>
                  <span class="text-yellow-300">${curStars}★ ➔ ${curStars + 1}★</span>
                </div>
                <div class="flex items-center justify-between bg-slate-950/90 rounded-lg px-2.5 py-2 border border-slate-800">
                  <div class="flex items-center gap-2">
                    ${AvatarHelper.renderCurrencyIcon('limit_token', 'w-6 h-6', '🌟')}
                    <span class="text-xs font-extrabold text-white">Limit Token</span>
                  </div>
                  <span class="text-xs font-extrabold ${canBreak ? 'text-emerald-400' : 'text-rose-400'}">
                    ${ownedTokens.toLocaleString()} / ${nextTier.cost}
                  </span>
                </div>
                <div class="text-[11px] font-extrabold text-emerald-300 text-center">
                  ${nextTier.label}
                </div>
              </div>
            `
          ) : ''}

          <!-- Exclusive Drop Source Guide -->
          <div class="neon-box rounded-xl p-3 flex flex-col gap-1.5 text-[11px]">
            <div class="text-[10px] font-extrabold uppercase tracking-wider text-cyan-300">
              How to Get Limit Tokens
            </div>
            <div class="text-slate-300 font-bold">Only drops in <span class="text-cyan-300">Challenge Mode</span>:</div>
            <div class="flex items-center justify-between text-emerald-300 font-extrabold">
              <span>• 30-Min Challenge</span>
              <span>+1 Token</span>
            </div>
            <div class="flex items-center justify-between text-orange-300 font-extrabold">
              <span>• 24-Hour Challenge</span>
              <span>+5 Tokens</span>
            </div>
            <div class="flex items-center justify-between text-rose-300 font-extrabold">
              <span>• Weekly Challenge</span>
              <span>+15 Tokens</span>
            </div>
            <div class="pt-1.5 mt-1 border-t border-slate-800 text-[10px] font-extrabold text-amber-200">
              ✦ Stars stay 100% preserved when evolving a unit!
            </div>
          </div>
        </div>

        <div class="pt-3 border-t border-amber-400/20 shrink-0">
          <button onclick="LimitBreakModule.performLimitBreak()"
                  ${!canBreak ? 'disabled' : ''}
                  class="w-full py-3.5 rounded-xl font-game text-sm uppercase tracking-wider font-bold border transition ${
                    isMax
                      ? 'bg-yellow-950/60 text-yellow-300 border-yellow-400/60 cursor-default'
                      : canBreak
                        ? 'bg-gradient-to-r from-amber-400 via-yellow-500 to-orange-500 hover:brightness-110 text-slate-950 border-yellow-200 shadow-[0_0_20px_rgba(250,204,21,0.55)] active:scale-95'
                        : 'bg-slate-900/85 text-slate-500 border-slate-700 cursor-not-allowed'
                  }">
            ${isMax ? 'MAX 5★ LIMIT BREAK' : nextTier ? `LIMIT BREAK (${nextTier.cost} TOKENS)` : 'SELECT UNIT'}
          </button>
        </div>
      </div>
    `;
  },

  render() {
    this.ensureState();
    const filtered = this.getFilteredUnits();

    let invItem = PlayerState.inventory.find(i => i.uid === this.selectedUid);
    if (!invItem && filtered.length > 0) {
      invItem = filtered[0];
      this.selectedUid = invItem.uid;
    } else if (!invItem && PlayerState.inventory.length > 0) {
      invItem = PlayerState.inventory[0];
      this.selectedUid = invItem.uid;
    }
    const unit = invItem ? DataHelper.getUnit(invItem.unitId) : null;
    const rarities = ['All', 'Common', 'Rare', 'Epic', 'Legend', 'Mythical', 'Secret', 'Exclusive'];

    return `
      <div class="h-full grid grid-cols-12 gap-4 min-h-0">

        <!-- LEFT COLUMN: UNIT SELECTOR -->
        <div class="col-span-12 lg:col-span-4 neon-panel neon-panel-amber rounded-2xl p-3.5 flex flex-col min-h-0">
          <div class="flex items-center justify-between gap-2 mb-2 shrink-0">
            <span class="font-game text-xs uppercase tracking-wider text-white neon-title">
              Select Unit (${filtered.length})
            </span>
            <input type="text"
                   value="${this.searchText}"
                   oninput="LimitBreakModule.setSearch(this.value)"
                   placeholder="Search..."
                   class="bg-slate-950/90 border border-amber-400/40 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-amber-300 w-32" />
          </div>

          <div class="flex flex-wrap gap-1 mb-2.5 pb-2 border-b border-amber-400/20 shrink-0">
            ${rarities.map(rName => {
              const active = this.filterRarity === rName;
              const cfg = rName === 'All' ? { color: '#f8fafc', border: '#64748b' } : DataHelper.getRarity(rName);
              return `
                <button onclick="LimitBreakModule.setFilter('${rName}')"
                        class="px-2 py-0.5 rounded-md text-[10px] font-extrabold border transition ${
                          active ? 'bg-slate-800 text-white' : 'bg-slate-950/70 text-slate-400 hover:text-white border-slate-800'
                        }"
                        style="${active ? `border-color: ${cfg.border}; color: ${cfg.color}` : ''}">
                  ${rName}
                </button>
              `;
            }).join('')}
          </div>

          <div id="lb-unit-scroll" class="flex-1 overflow-y-auto pr-1 grid grid-cols-2 sm:grid-cols-3 gap-2 content-start">
            ${filtered.length === 0 ? `
              <div class="col-span-full py-10 text-center text-slate-500 text-xs font-bold">No units found.</div>
            ` : filtered.map(item => {
              const u = DataHelper.getUnit(item.unitId);
              const r = DataHelper.getRarity(u.rarity);
              const stars = this.getUnitStars(item);
              const isSelected = this.selectedUid === item.uid;
              return `
                <div onclick="LimitBreakModule.selectUnit('${item.uid}')"
                     class="unit-card p-1.5 flex flex-col items-center text-center relative ${isSelected ? 'selected' : ''}"
                     style="border-color: ${r.border}">
                  ${stars > 0 ? `
                    <span class="absolute top-1 right-1 z-10 px-1.5 py-0.2 rounded bg-slate-950/90 border border-yellow-400/70 text-yellow-300 text-[9px] font-extrabold">
                      ${stars}★
                    </span>
                  ` : ''}
                  ${AvatarHelper.renderImg(u, 'unit', 'w-16 h-16 mb-1', item.traitId)}
                  <div class="text-[10px] font-extrabold text-white truncate w-full">${u.name}</div>
                  <div class="text-[9px] font-bold" style="color: ${r.color}">${DataHelper.formatLevel(item)}</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- CENTER COLUMN: STAR SHOWCASE & STAT PREVIEW -->
        <div class="col-span-12 lg:col-span-5 min-h-0">
          ${this.renderCenterPanel(invItem, unit)}
        </div>

        <!-- RIGHT COLUMN: LIMIT TOKEN & ACTION -->
        <div class="col-span-12 lg:col-span-3 min-h-0">
          ${this.renderRightPanel(invItem, unit)}
        </div>

      </div>
    `;
  }
};