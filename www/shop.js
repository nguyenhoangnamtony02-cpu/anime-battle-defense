/* File: shop.js
   Item & Resource Shop (Neon Glass Style, 100% YEN currency):
   - Trait Rerolls (x10, x100)
   - Stats Rerolls (x10, x100)
   - EXP Packs (10k, 100k, 1M)
   - Gold Hunter (x5, x10, x15) — 100% Gold Medal Drop
   - Max Lv (x5, x10, x15) — Start Battle with Max Wallet Lv
   - Full Energy Refill (x1, x3, x5) — Restores Full Energy
   - 3x Speed (x5, x10, x15) — Unlock 3x Battle Speed */

const ShopModule = {
  activeCategory: 'All',

  CATALOG: [
    // --- TRAIT REROLLS ---
    {
      id: 'shop_trait_10',
      category: 'Reroll',
      name: 'Trait Reroll x10',
      subtitle: 'Roll passive traits for your units',
      rarity: 'Mythical',
      iconKey: 'trait_reroll',
      fallbackIcon: '🎲',
      qtyLabel: 'x10',
      priceYen: 250,
      apply() {
        PlayerState.traitRerolls = (PlayerState.traitRerolls || 0) + 10;
      }
    },
    {
      id: 'shop_trait_100',
      category: 'Reroll',
      name: 'Trait Reroll x100',
      subtitle: 'Bulk pack of 100 Trait Rerolls',
      rarity: 'Secret',
      iconKey: 'trait_reroll',
      fallbackIcon: '🎲',
      qtyLabel: 'x100',
      priceYen: 2200,
      apply() {
        PlayerState.traitRerolls = (PlayerState.traitRerolls || 0) + 100;
      }
    },

    // --- STATS REROLLS ---
    {
      id: 'shop_stat_10',
      category: 'Reroll',
      name: 'Stats Reroll x10',
      subtitle: 'Reroll HP / ATK / Range Potential Ranks',
      rarity: 'Legend',
      iconKey: 'stat_reroll',
      fallbackIcon: '📊',
      qtyLabel: 'x10',
      priceYen: 250,
      apply() {
        PlayerState.statRerolls = (PlayerState.statRerolls || 0) + 10;
      }
    },
    {
      id: 'shop_stat_100',
      category: 'Reroll',
      name: 'Stats Reroll x100',
      subtitle: 'Bulk pack of 100 Stats Rerolls',
      rarity: 'Mythical',
      iconKey: 'stat_reroll',
      fallbackIcon: '📊',
      qtyLabel: 'x100',
      priceYen: 2200,
      apply() {
        PlayerState.statRerolls = (PlayerState.statRerolls || 0) + 100;
      }
    },

    // --- EXP PACKS ---
    {
      id: 'shop_exp_10k',
      category: 'EXP',
      name: 'EXP Pack (10K)',
      subtitle: '+10,000 EXP for unit & machine upgrades',
      rarity: 'Rare',
      iconKey: 'exp',
      fallbackIcon: '✨',
      qtyLabel: '10,000',
      priceYen: 200,
      apply() {
        PlayerState.exp = (PlayerState.exp || 0) + 10000;
      }
    },
    {
      id: 'shop_exp_100k',
      category: 'EXP',
      name: 'EXP Pack (100K)',
      subtitle: '+100,000 EXP for fast progression',
      rarity: 'Epic',
      iconKey: 'exp',
      fallbackIcon: '✨',
      qtyLabel: '100,000',
      priceYen: 1800,
      apply() {
        PlayerState.exp = (PlayerState.exp || 0) + 100000;
      }
    },
    {
      id: 'shop_exp_1m',
      category: 'EXP',
      name: 'EXP Pack (1M)',
      subtitle: '+1,000,000 EXP mega bundle',
      rarity: 'Legend',
      iconKey: 'exp',
      fallbackIcon: '✨',
      qtyLabel: '1,000,000',
      priceYen: 15000,
      apply() {
        PlayerState.exp = (PlayerState.exp || 0) + 1000000;
      }
    },

    // --- GOLD HUNTER (100% Gold Medal Drop) ---
    {
      id: 'shop_gh_5',
      category: 'Booster',
      name: 'Gold Hunter x5',
      subtitle: '100% guaranteed Gold Medal drop on Story win',
      rarity: 'Legend',
      iconKey: 'gold_hunter',
      fallbackIcon: '🥇',
      qtyLabel: 'x5',
      priceYen: 500,
      itemKey: 'gold_hunter',
      amount: 5
    },
    {
      id: 'shop_gh_10',
      category: 'Booster',
      name: 'Gold Hunter x10',
      subtitle: '100% guaranteed Gold Medal drop on Story win',
      rarity: 'Mythical',
      iconKey: 'gold_hunter',
      fallbackIcon: '🥇',
      qtyLabel: 'x10',
      priceYen: 900,
      itemKey: 'gold_hunter',
      amount: 10
    },
    {
      id: 'shop_gh_15',
      category: 'Booster',
      name: 'Gold Hunter x15',
      subtitle: '100% guaranteed Gold Medal drop on Story win',
      rarity: 'Secret',
      iconKey: 'gold_hunter',
      fallbackIcon: '🥇',
      qtyLabel: 'x15',
      priceYen: 1250,
      itemKey: 'gold_hunter',
      amount: 15
    },

    // --- MAX LV (Start with Max Wallet Lv) ---
    {
      id: 'shop_maxlv_5',
      category: 'Booster',
      name: 'Max Lv x5',
      subtitle: 'Start battle with Max Wallet Level',
      rarity: 'Rare',
      iconKey: 'max_lv',
      fallbackIcon: '💰',
      qtyLabel: 'x5',
      priceYen: 300,
      itemKey: 'max_lv',
      amount: 5
    },
    {
      id: 'shop_maxlv_10',
      category: 'Booster',
      name: 'Max Lv x10',
      subtitle: 'Start battle with Max Wallet Level',
      rarity: 'Epic',
      iconKey: 'max_lv',
      fallbackIcon: '💰',
      qtyLabel: 'x10',
      priceYen: 550,
      itemKey: 'max_lv',
      amount: 10
    },
    {
      id: 'shop_maxlv_15',
      category: 'Booster',
      name: 'Max Lv x15',
      subtitle: 'Start battle with Max Wallet Level',
      rarity: 'Legend',
      iconKey: 'max_lv',
      fallbackIcon: '💰',
      qtyLabel: 'x15',
      priceYen: 750,
      itemKey: 'max_lv',
      amount: 15
    },

    // --- FULL ENERGY REFILL ---
    {
      id: 'shop_energy_1',
      category: 'Energy',
      name: 'Full Energy Refill x1',
      subtitle: 'Restores your Energy to 100% full',
      rarity: 'Rare',
      iconKey: 'energy_refill',
      fallbackIcon: '🔋',
      qtyLabel: 'x1',
      priceYen: 100,
      itemKey: 'energy_refill',
      amount: 1
    },
    {
      id: 'shop_energy_3',
      category: 'Energy',
      name: 'Full Energy Refill x3',
      subtitle: '3x Full Energy Refill packs',
      rarity: 'Epic',
      iconKey: 'energy_refill',
      fallbackIcon: '🔋',
      qtyLabel: 'x3',
      priceYen: 270,
      itemKey: 'energy_refill',
      amount: 3
    },
    {
      id: 'shop_energy_5',
      category: 'Energy',
      name: 'Full Energy Refill x5',
      subtitle: '5x Full Energy Refill packs',
      rarity: 'Legend',
      iconKey: 'energy_refill',
      fallbackIcon: '🔋',
      qtyLabel: 'x5',
      priceYen: 420,
      itemKey: 'energy_refill',
      amount: 5
    },

    // --- 3X SPEED ---
    {
      id: 'shop_speed3x_5',
      category: 'Booster',
      name: '3x Speed x5',
      subtitle: 'Unlocks blazing 3x Battle Speed for 1 stage',
      rarity: 'Rare',
      iconKey: 'speed_3x',
      fallbackIcon: '⏩',
      qtyLabel: 'x5',
      priceYen: 350,
      itemKey: 'speed_3x',
      amount: 5
    },
    {
      id: 'shop_speed3x_10',
      category: 'Booster',
      name: '3x Speed x10',
      subtitle: 'Unlocks blazing 3x Battle Speed for 1 stage',
      rarity: 'Epic',
      iconKey: 'speed_3x',
      fallbackIcon: '⏩',
      qtyLabel: 'x10',
      priceYen: 650,
      itemKey: 'speed_3x',
      amount: 10
    },
    {
      id: 'shop_speed3x_15',
      category: 'Booster',
      name: '3x Speed x15',
      subtitle: 'Unlocks blazing 3x Battle Speed for 1 stage',
      rarity: 'Legend',
      iconKey: 'speed_3x',
      fallbackIcon: '⏩',
      qtyLabel: 'x15',
      priceYen: 900,
      itemKey: 'speed_3x',
      amount: 15
    }
  ],

  init() {
    this.ensureBattleItems();
    console.log('[ShopModule] Ready');
  },

  ensureBattleItems() {
    if (!PlayerState.battleItems) {
      PlayerState.battleItems = {
        gold_hunter: 0,
        max_lv: 0,
        speed_3x: 0,
        energy_refill: 0
      };
    }
    return PlayerState.battleItems;
  },

  setCategory(cat) {
    this.activeCategory = cat;
    this.refresh(false);
  },

  buyItem(offerId) {
    const offer = this.CATALOG.find(o => o.id === offerId);
    if (!offer) return;

    if (PlayerState.yen < offer.priceYen) {
      UI.showToast(`Not enough YEN! Need ${offer.priceYen.toLocaleString()} YEN.`, 'error');
      return;
    }

    PlayerState.yen -= offer.priceYen;
    if (offer.itemKey) {
      const items = this.ensureBattleItems();
      items[offer.itemKey] = (items[offer.itemKey] || 0) + (offer.amount || 1);
    } else if (typeof offer.apply === 'function') {
      offer.apply();
    }

    UI.showToast(`Purchased ${offer.name}!`, 'success');
    UI.renderHUD();
    this.refresh(true);
  },

  getOwnedDisplay(offer) {
    const items = this.ensureBattleItems();
    if (offer.itemKey) return `Owned: x${(items[offer.itemKey] || 0).toLocaleString()}`;
    if (offer.iconKey === 'trait_reroll') return `Owned: ${(PlayerState.traitRerolls || 0).toLocaleString()}`;
    if (offer.iconKey === 'stat_reroll') return `Owned: ${(PlayerState.statRerolls || 0).toLocaleString()}`;
    if (offer.iconKey === 'exp') return `EXP: ${(PlayerState.exp || 0).toLocaleString()}`;
    return '';
  },

  refresh(preserveScroll = true) {
    const container = document.getElementById('app-content');
    if (!container || UI.currentTab !== 'shop') return;

    const oldGrid = document.getElementById('shop-grid-scroll');
    const savedScroll = preserveScroll && oldGrid ? oldGrid.scrollTop : 0;

    container.innerHTML = this.render();

    const newGrid = document.getElementById('shop-grid-scroll');
    if (newGrid && savedScroll > 0) {
      newGrid.scrollTop = savedScroll;
    }
  },

  render() {
    const items = this.ensureBattleItems();
    const categories = ['All', 'Reroll', 'EXP', 'Booster', 'Energy'];
    const filtered = this.CATALOG.filter(
      o => this.activeCategory === 'All' || o.category === this.activeCategory
    );

    const filterBtns = categories.map(cat => {
      const active = this.activeCategory === cat;
      return `
        <button onclick="ShopModule.setCategory('${cat}')"
                class="px-3.5 py-1.5 rounded-xl text-xs font-extrabold uppercase tracking-wider border transition ${
                  active
                    ? 'bg-emerald-600 text-white border-emerald-300 shadow-[0_0_14px_rgba(16,185,129,0.45)]'
                    : 'bg-slate-950/90 text-slate-400 hover:text-white border-slate-700'
                }">
          ${cat}
        </button>
      `;
    }).join('');

    return `
      <div class="max-w-6xl mx-auto h-full flex flex-col gap-4 min-h-0">

        <!-- Shop Header -->
        <div class="neon-panel neon-panel-emerald rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div>
            <div class="text-[11px] font-extrabold uppercase tracking-widest text-emerald-300">YEN Supply Store</div>
            <h2 class="font-game text-2xl font-bold uppercase tracking-wider text-white neon-title">BATTLE SHOP</h2>
            <p class="text-xs font-bold text-slate-300/80 mt-0.5">
              Purchase Trait Rerolls, Stats Rerolls, EXP, Energy Refills &amp; Battle Boosters using YEN.
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2 text-[11px] font-extrabold">
            <span class="px-2.5 py-1.5 rounded-xl bg-slate-950/90 border border-amber-400/50 text-amber-300 flex items-center gap-1.5">
              ${AvatarHelper.renderCurrencyIcon('gold_hunter', 'w-4 h-4', '🥇')}
              Gold Hunter: x${items.gold_hunter || 0}
            </span>
            <span class="px-2.5 py-1.5 rounded-xl bg-slate-950/90 border border-sky-400/50 text-sky-300 flex items-center gap-1.5">
              ${AvatarHelper.renderCurrencyIcon('max_lv', 'w-4 h-4', '💰')}
              Max Lv: x${items.max_lv || 0}
            </span>
            <span class="px-2.5 py-1.5 rounded-xl bg-slate-950/90 border border-fuchsia-400/50 text-fuchsia-300 flex items-center gap-1.5">
              ${AvatarHelper.renderCurrencyIcon('speed_3x', 'w-4 h-4', '⏩')}
              3x Speed: x${items.speed_3x || 0}
            </span>
            <span class="px-2.5 py-1.5 rounded-xl bg-slate-950/90 border border-emerald-400/50 text-emerald-300 flex items-center gap-1.5">
              ${AvatarHelper.renderCurrencyIcon('energy_refill', 'w-4 h-4', '🔋')}
              Refill: x${items.energy_refill || 0}
            </span>
          </div>
        </div>

        <!-- Category Filters -->
        <div class="flex flex-wrap items-center gap-2 shrink-0">
          ${filterBtns}
        </div>

        <!-- Shop Grid -->
        <div id="shop-grid-scroll" class="flex-1 overflow-y-auto pr-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 content-start pb-2">
          ${filtered.map(offer => {
            const r = DataHelper.getRarity(offer.rarity);
            const canAfford = PlayerState.yen >= offer.priceYen;
            const ownedText = this.getOwnedDisplay(offer);

            return `
              <div class="neon-panel rounded-2xl p-4 border-2 flex flex-col justify-between gap-3 transition hover:-translate-y-0.5"
                   style="border-color: ${r.border}88; box-shadow: 0 0 18px ${r.border}22">
                <div>
                  <div class="flex items-center justify-between gap-2 mb-2.5">
                    <span class="px-2 py-0.5 rounded text-[9px] font-extrabold uppercase"
                          style="background: ${r.bg}; color: ${r.color}; border: 1px solid ${r.border}">
                      ${offer.category}
                    </span>
                    <span class="text-[10px] font-extrabold text-slate-400">${ownedText}</span>
                  </div>

                  <div class="flex items-center gap-3 mb-2">
                    <div class="w-16 h-16 rounded-2xl neon-box flex items-center justify-center p-2 shrink-0 relative"
                         style="border-color: ${r.border}88">
                      ${AvatarHelper.renderCurrencyIcon(offer.iconKey, 'w-12 h-12', offer.fallbackIcon)}
                      <span class="absolute -bottom-1.5 -right-1.5 px-1.5 py-0.5 rounded-md bg-slate-950 border border-amber-400/70 text-[9px] font-extrabold text-amber-300">
                        ${offer.qtyLabel}
                      </span>
                    </div>
                    <div class="min-w-0">
                      <div class="font-game text-base font-bold text-white leading-tight">${offer.name}</div>
                      <div class="text-[11px] font-bold text-slate-400 mt-1 leading-snug">${offer.subtitle}</div>
                    </div>
                  </div>
                </div>

                <button onclick="ShopModule.buyItem('${offer.id}')"
                        ${!canAfford ? 'disabled' : ''}
                        class="w-full py-2.5 rounded-xl font-game text-xs uppercase tracking-wider font-bold border transition flex items-center justify-center gap-1.5 ${
                          canAfford
                            ? 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-110 text-white border-emerald-300 shadow-[0_0_16px_rgba(16,185,129,0.4)]'
                            : 'bg-slate-900/85 text-slate-500 border-slate-700 cursor-not-allowed'
                        }">
                  ${AvatarHelper.renderCurrencyIcon('yen', 'w-4 h-4', '💴')}
                  <span>BUY • ${offer.priceYen.toLocaleString()} YEN</span>
                </button>
              </div>
            `;
          }).join('')}
        </div>

      </div>
    `;
  }
};