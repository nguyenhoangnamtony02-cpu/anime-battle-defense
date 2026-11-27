/* File: bag.js
   Inventory Bag UI (Neon Glass Style):
   Displays all owned Rerolls, Tokens, Currencies & Consumable Items with Inspector panel */

const BagModule = {
  activeFilter: 'All',
  selectedId: 'item_trait_reroll',
  searchText: '',

  // Builds live item list synced directly with PlayerState
  getItems() {
    DataHelper.syncEnergy();

    const baseItems = [
      {
        id: 'item_trait_reroll',
        name: 'Trait Reroll',
        category: 'Reroll',
        rarity: 'Mythical',
        qty: PlayerState.traitRerolls || 0,
        iconKey: 'trait_reroll',
        icon: '🎲',
        desc: 'Used in Trait Reroll to roll random passive Traits (Rare to Secret Monarch) for your units.',
        actionLabel: 'Go to Trait Reroll',
        actionTab: 'trait'
      },
      {
        id: 'item_stat_reroll',
        name: 'Stats Reroll',
        category: 'Reroll',
        rarity: 'Legend',
        qty: PlayerState.statRerolls || 0,
        iconKey: 'stat_reroll',
        icon: '📊',
        desc: 'Used in Stats Reroll to reroll HP / ATK / Range Potential Ranks (D → Z+) or Swap Stats between 2 units.',
        actionLabel: 'Go to Stats Reroll',
        actionTab: 'stats_reroll'
      },
      {
        id: 'item_tokens',
        name: 'Dupe Tokens',
        category: 'Currency',
        rarity: 'Epic',
        qty: PlayerState.tokens || 0,
        iconKey: 'tokens',
        icon: '🪙',
        desc: 'Earned when summoning duplicates of units already at +100. Can be spent in the Shop.',
        actionLabel: 'Go to Shop',
        actionTab: 'shop'
      }
    ];

    // Add owned Battle Boosters & Energy Refill items
    const bItems = PlayerState.battleItems || {};
    baseItems.push(
      {
        id: 'item_gold_hunter',
        name: 'Gold Hunter',
        category: 'Booster',
        rarity: 'Legend',
        qty: bItems.gold_hunter || 0,
        iconKey: 'gold_hunter',
        icon: '🥇',
        desc: 'Toggle in Story Pre-Battle Setup to guarantee a 100% Gold Medal drop upon victory (consumes 1 per run).',
        actionLabel: 'Go to Story',
        actionTab: 'play'
      },
      {
        id: 'item_max_lv',
        name: 'Max Lv',
        category: 'Booster',
        rarity: 'Epic',
        qty: bItems.max_lv || 0,
        iconKey: 'max_lv',
        icon: '💰',
        desc: 'Toggle in Story Pre-Battle Setup to start the battle at Max Wallet Level (consumes 1 per run).',
        actionLabel: 'Go to Story',
        actionTab: 'play'
      },
      {
        id: 'item_speed_3x',
        name: '3x Speed',
        category: 'Booster',
        rarity: 'Epic',
        qty: bItems.speed_3x || 0,
        iconKey: 'speed_3x',
        icon: '⏩',
        desc: 'Toggle in Story Pre-Battle Setup to unlock blazing 3x Battle Speed for that run (consumes 1 per run).',
        actionLabel: 'Go to Story',
        actionTab: 'play'
      },
      {
        id: 'item_energy_refill',
        name: 'Full Energy Refill',
        category: 'Booster',
        rarity: 'Rare',
        qty: bItems.energy_refill || 0,
        iconKey: 'energy_refill',
        icon: '🔋',
        desc: 'Instantly restores your Energy back to 100% Max Energy.',
        actionLabel: 'Use (+Full Energy)',
        actionFn: 'UI.useEnergyRefill()'
      }
    );

    // Add 6 Star items earned from Challenge Mode
    if (typeof STAR_LIST !== 'undefined') {
      if (!PlayerState.stars) {
        PlayerState.stars = { star_green: 0, star_blue: 0, star_red: 0, star_purple: 0, star_gold: 0, star_rainbow: 0 };
      }
      STAR_LIST.forEach(star => {
        baseItems.push({
          id: `item_${star.id}`,
          name: star.name,
          category: 'Star',
          rarity: star.rarity,
          qty: PlayerState.stars[star.id] || 0,
          iconKey: star.id,
          icon: '⭐',
          desc: `Rare ${star.name} obtained from Challenge Mode (30m, 24h & Weekly Challenges).`,
          actionLabel: 'Go to Challenge',
          actionTab: 'play'
        });
      });
    }

    // Support any extra custom items added later in PlayerState.bagItems
    if (Array.isArray(PlayerState.bagItems)) {
      PlayerState.bagItems.forEach(extra => {
        if (extra && (extra.qty || 0) > 0) {
          baseItems.push(extra);
        }
      });
    }

    return baseItems.filter(item => (item.qty || 0) > 0);
  },

  setFilter(cat) {
    this.activeFilter = cat;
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
    if (!container || UI.currentTab !== 'bag') return;

    const oldGrid = document.getElementById('bag-grid-scroll');
    const savedScroll = preserveScroll && oldGrid ? oldGrid.scrollTop : 0;

    container.innerHTML = UI.renderInventoryHub('bag');

    const newGrid = document.getElementById('bag-grid-scroll');
    if (newGrid && savedScroll > 0) {
      newGrid.scrollTop = savedScroll;
    }
  },

  renderInspector(items) {
    let item = items.find(i => i.id === this.selectedId);
    if (!item && items.length > 0) {
      item = items[0];
      this.selectedId = item.id;
    }

    if (!item) {
      return `
        <div class="h-full neon-panel neon-panel-amber rounded-2xl p-6 flex items-center justify-center text-slate-400 text-sm font-bold">
          Select an item to inspect
        </div>
      `;
    }

    const r = DataHelper.getRarity(item.rarity || 'Common');
    const qtyDisplay = item.qtyText || item.qty.toLocaleString();

    return `
      <div class="h-full neon-panel neon-panel-amber rounded-2xl p-5 flex flex-col justify-between overflow-y-auto">
        <div>
          <div class="rounded-2xl p-4 mb-4 border flex items-center gap-4"
               style="background: linear-gradient(135deg, ${r.bg} 0%, #0f172a 100%); border-color: ${r.border}; box-shadow: 0 0 18px ${r.border}33">
            <div class="w-20 h-20 rounded-2xl neon-box flex items-center justify-center text-4xl shrink-0 p-2"
                 style="border-color: ${r.border}">
              ${item.iconKey ? AvatarHelper.renderCurrencyIcon(item.iconKey, 'w-14 h-14', item.icon || '📦') : (item.icon || '📦')}
            </div>
            <div class="min-w-0">
              <span class="inline-block px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider mb-1"
                    style="background: ${r.bg}; color: ${r.color}; border: 1px solid ${r.border}">
                ${item.category}
              </span>
              <h3 class="font-game text-xl font-bold text-white leading-tight truncate">${item.name}</h3>
              <div class="text-xs font-extrabold text-amber-300 mt-1">
                Owned: ${qtyDisplay}
              </div>
            </div>
          </div>

          <div class="text-[11px] font-extrabold uppercase tracking-wider text-amber-300/80 mb-2">
            Item Description
          </div>
          <div class="neon-box rounded-xl p-3.5 text-xs font-bold text-slate-300 leading-relaxed mb-4">
            ${item.desc}
          </div>
        </div>

        <div class="pt-3 border-t border-amber-400/20">
          ${item.actionFn ? `
            <button onclick="${item.actionFn}"
                    class="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-110 text-white font-game text-sm uppercase tracking-wider font-bold border border-emerald-300/80 shadow-[0_0_16px_rgba(16,185,129,0.4)] transition">
              ${item.actionLabel || 'Use Item'}
            </button>
          ` : item.actionTab ? `
            <button onclick="UI.switchTab('${item.actionTab}')"
                    class="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:brightness-110 text-white font-game text-sm uppercase tracking-wider font-bold border border-amber-300/80 shadow-[0_0_16px_rgba(249,115,22,0.4)] transition">
              ${item.actionLabel || 'Use Item'} &gt;
            </button>
          ` : ''}
        </div>
      </div>
    `;
  },

  render() {
    const allItems = this.getItems();
    const categories = ['All', 'Reroll', 'Booster', 'Currency', 'Star'];
    const filtered = allItems.filter(item => {
      const matchCat = this.activeFilter === 'All' || item.category === this.activeFilter;
      const matchSearch = !this.searchText || item.name.toLowerCase().includes(this.searchText);
      return matchCat && matchSearch;
    });

    const filterButtons = categories.map(cat => {
      const active = this.activeFilter === cat;
      return `
        <button onclick="BagModule.setFilter('${cat}')"
                class="px-3 py-1 rounded-lg text-xs font-extrabold transition border ${
                  active
                    ? 'bg-slate-800 text-amber-300 border-amber-400'
                    : 'bg-slate-900/70 text-slate-400 hover:text-white border-slate-800'
                }">
          ${cat}
        </button>
      `;
    }).join('');

    const cardsHTML = filtered.length === 0
      ? `<div class="col-span-full py-12 text-center text-slate-500 font-bold text-sm">No items found in bag.</div>`
      : filtered.map(item => {
          const r = DataHelper.getRarity(item.rarity || 'Common');
          const isSelected = this.selectedId === item.id;
          const qtyDisplay = item.qtyText || item.qty.toLocaleString();

          return `
            <div onclick="BagModule.selectItem('${item.id}')"
                 class="unit-card p-3 flex flex-col items-center text-center justify-between gap-2 ${isSelected ? 'selected' : ''}"
                 style="border-color: ${r.border}">
              <div class="w-full flex items-center justify-between gap-1">
                <span class="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded"
                      style="background: ${r.bg}; color: ${r.color}">
                  ${item.category}
                </span>
                <span class="text-[10px] font-extrabold text-amber-300">x${qtyDisplay}</span>
              </div>

              <div class="w-16 h-16 rounded-2xl neon-box flex items-center justify-center text-3xl my-1 p-2"
                   style="border-color: ${r.border}66">
                ${item.iconKey ? AvatarHelper.renderCurrencyIcon(item.iconKey, 'w-12 h-12', item.icon || '📦') : (item.icon || '📦')}
              </div>

              <div class="w-full">
                <div class="text-xs font-extrabold text-white truncate">${item.name}</div>
                <div class="text-[10px] font-bold text-slate-400 mt-0.5">${qtyDisplay}</div>
              </div>
            </div>
          `;
        }).join('');

    return `
      <div class="h-full grid grid-cols-12 gap-4 min-h-0">
        <!-- LEFT: BAG ITEMS GRID -->
        <div class="col-span-12 lg:col-span-8 neon-panel neon-panel-amber rounded-2xl p-4 flex flex-col min-h-0">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-3 shrink-0">
            <div class="font-game text-base uppercase tracking-wider text-white neon-title">
              Bag Items (${filtered.length})
            </div>
            <input type="text"
                   value="${this.searchText}"
                   oninput="BagModule.setSearch(this.value)"
                   placeholder="Search item..."
                   class="bg-slate-950/90 border border-amber-400/40 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-300 w-44" />
          </div>

          <div class="flex flex-wrap gap-1.5 mb-3 pb-3 border-b border-amber-400/20 shrink-0">
            ${filterButtons}
          </div>

          <div id="bag-grid-scroll" class="flex-1 overflow-y-auto pr-1 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 content-start">
            ${cardsHTML}
          </div>
        </div>

        <!-- RIGHT: ITEM INSPECTOR -->
        <div class="col-span-12 lg:col-span-4 min-h-0">
          ${this.renderInspector(filtered)}
        </div>
      </div>
    `;
  }
};