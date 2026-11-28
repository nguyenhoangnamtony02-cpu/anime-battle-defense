/* File: shop.js
   Dual-Currency Shop (Neon Glass Style):
   1. YEN SHOP: Permanent stock purchased with YEN
   2. EXP SHOP: Rotates every 12 hours with random limited-stock Stars, Trait Rerolls,
      Stats Rerolls, YEN packs & Battle Boosters purchased with EXP */

const ShopModule = {
  shopMode: 'yen', // 'yen' | 'exp'
  activeCategory: 'All',
  EXP_RESTOCK_MS: 12 * 60 * 60 * 1000, // 12 hours
  timerHandle: null,
  lastExpBucket: -1,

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

  // EXP SHOP POOL (Randomly rotated every 12 hours)
  EXP_POOL: [
    // Random Stars
    { id: 'exp_star_green',   category: 'Star',    name: 'Green Star x2',     subtitle: 'Challenge evolution star',             rarity: 'Common',   iconKey: 'star_green',   fallbackIcon: '⭐', qtyLabel: 'x2',   priceExp: 1200,  stock: 3, starId: 'star_green',   amount: 2 },
    { id: 'exp_star_blue',    category: 'Star',    name: 'Blue Star x2',      subtitle: 'Challenge evolution star',             rarity: 'Rare',     iconKey: 'star_blue',    fallbackIcon: '⭐', qtyLabel: 'x2',   priceExp: 1800,  stock: 3, starId: 'star_blue',    amount: 2 },
    { id: 'exp_star_red',     category: 'Star',    name: 'Red Star x2',       subtitle: 'Challenge evolution star',             rarity: 'Epic',     iconKey: 'star_red',     fallbackIcon: '⭐', qtyLabel: 'x2',   priceExp: 2500,  stock: 3, starId: 'star_red',     amount: 2 },
    { id: 'exp_star_purple',  category: 'Star',    name: 'Purple Star x2',    subtitle: 'Challenge evolution star',             rarity: 'Legend',   iconKey: 'star_purple',  fallbackIcon: '⭐', qtyLabel: 'x2',   priceExp: 3500,  stock: 2, starId: 'star_purple',  amount: 2 },
    { id: 'exp_star_gold',    category: 'Star',    name: 'Gold Star x2',      subtitle: 'Rare Mythical evolution star',         rarity: 'Mythical', iconKey: 'star_gold',    fallbackIcon: '⭐', qtyLabel: 'x2',   priceExp: 5000,  stock: 2, starId: 'star_gold',    amount: 2 },
    { id: 'exp_star_rainbow', category: 'Star',    name: 'Rainbow Star x1',   subtitle: 'Ultra-rare Secret evolution star',     rarity: 'Secret',   iconKey: 'star_rainbow', fallbackIcon: '⭐', qtyLabel: 'x1',   priceExp: 7500,  stock: 2, starId: 'star_rainbow', amount: 1 },

    // Rerolls
    { id: 'exp_trait_5',      category: 'Reroll',  name: 'Trait Reroll x5',   subtitle: 'Roll passive traits for your units',   rarity: 'Mythical', iconKey: 'trait_reroll', fallbackIcon: '🎲', qtyLabel: 'x5',   priceExp: 2000,  stock: 4, traitAmount: 5 },
    { id: 'exp_trait_15',     category: 'Reroll',  name: 'Trait Reroll x15',  subtitle: 'Bulk Trait Reroll bundle',             rarity: 'Secret',   iconKey: 'trait_reroll', fallbackIcon: '🎲', qtyLabel: 'x15',  priceExp: 5200,  stock: 2, traitAmount: 15 },
    { id: 'exp_stat_5',       category: 'Reroll',  name: 'Stats Reroll x5',   subtitle: 'Reroll HP / ATK / Range ranks',        rarity: 'Legend',   iconKey: 'stat_reroll',  fallbackIcon: '📊', qtyLabel: 'x5',   priceExp: 2000,  stock: 4, statAmount: 5 },
    { id: 'exp_stat_15',      category: 'Reroll',  name: 'Stats Reroll x15',  subtitle: 'Bulk Stats Reroll bundle',             rarity: 'Mythical', iconKey: 'stat_reroll',  fallbackIcon: '📊', qtyLabel: 'x15',  priceExp: 5200,  stock: 2, statAmount: 15 },

    // Items from YEN Shop (Boosters, Energy & YEN)
    { id: 'exp_gh_3',         category: 'Booster', name: 'Gold Hunter x3',    subtitle: '100% Gold Medal drop on Story win',    rarity: 'Legend',   iconKey: 'gold_hunter',  fallbackIcon: '🥇', qtyLabel: 'x3',   priceExp: 3200,  stock: 2, itemKey: 'gold_hunter',   amount: 3 },
    { id: 'exp_maxlv_3',      category: 'Booster', name: 'Max Lv x3',         subtitle: 'Start battle with Max Wallet Level',   rarity: 'Epic',     iconKey: 'max_lv',       fallbackIcon: '💰', qtyLabel: 'x3',   priceExp: 2200,  stock: 3, itemKey: 'max_lv',        amount: 3 },
    { id: 'exp_speed3x_3',    category: 'Booster', name: '3x Speed x3',       subtitle: 'Unlocks blazing 3x Battle Speed',      rarity: 'Epic',     iconKey: 'speed_3x',     fallbackIcon: '⏩', qtyLabel: 'x3',   priceExp: 2400,  stock: 3, itemKey: 'speed_3x',      amount: 3 },
    { id: 'exp_energy_1',     category: 'Energy',  name: 'Full Energy Refill',subtitle: 'Restores your Energy to 100% full',    rarity: 'Rare',     iconKey: 'energy_refill',fallbackIcon: '🔋', qtyLabel: 'x1',   priceExp: 1500,  stock: 3, itemKey: 'energy_refill', amount: 1 },
    { id: 'exp_yen_250',      category: 'YEN',     name: '250 YEN Pouch',     subtitle: 'Exchange excess EXP into YEN',         rarity: 'Rare',     iconKey: 'yen',          fallbackIcon: '💴', qtyLabel: '+250', priceExp: 3000,  stock: 3, yenAmount: 250 }
  ],

  init() {
    this.ensureBattleItems();
    this.ensureExpShopState();
    this.ensureTimer();
    console.log('[ShopModule] Ready');
  },

  ensureTimer() {
    if (this.timerHandle) return;
    this.timerHandle = setInterval(() => {
      if (UI.currentTab !== 'shop' || this.shopMode !== 'exp') return;
      const bucket = this.getExpBucket();
      if (this.lastExpBucket !== -1 && this.lastExpBucket !== bucket) {
        this.ensureExpShopState();
        this.refresh(false);
        return;
      }
      this.lastExpBucket = bucket;
      const el = document.getElementById('exp-shop-countdown');
      if (el) el.textContent = this.formatExpCountdown();
    }, 1000);
  },

  getExpBucket() {
    return Math.floor(Date.now() / this.EXP_RESTOCK_MS);
  },

  formatExpCountdown() {
    const now = Date.now();
    const nextReset = (this.getExpBucket() + 1) * this.EXP_RESTOCK_MS;
    let diff = Math.max(0, Math.floor((nextReset - now) / 1000));
    const h = String(Math.floor(diff / 3600)).padStart(2, '0');
    diff %= 3600;
    const m = String(Math.floor(diff / 60)).padStart(2, '0');
    const s = String(diff % 60).padStart(2, '0');
    return `${h}:${m}:${s}`;
  },

  ensureExpShopState() {
    const bucket = this.getExpBucket();
    if (!PlayerState.expShopState || PlayerState.expShopState.bucket !== bucket) {
      PlayerState.expShopState = {
        bucket,
        purchased: {}
      };
    }
    return PlayerState.expShopState;
  },

  // Deterministic 12h rotation: picks 8 random offers (guaranteed mix of Stars, Rerolls & Shop Items)
  getActiveExpOffers() {
    const bucket = this.getExpBucket();
    let seed = (bucket * 2654435761) >>> 0;
    const nextRand = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    const shuffle = (arr) => {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(nextRand() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };

    const stars = shuffle(this.EXP_POOL.filter(x => x.category === 'Star')).slice(0, 3);
    const rerolls = shuffle(this.EXP_POOL.filter(x => x.category === 'Reroll')).slice(0, 2);
    const shopItems = shuffle(this.EXP_POOL.filter(x => ['Booster', 'Energy', 'YEN'].includes(x.category))).slice(0, 3);

    return [...stars, ...rerolls, ...shopItems];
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

  setShopMode(mode) {
    this.shopMode = mode;
    this.activeCategory = 'All';
    this.refresh(false);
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

  buyExpItem(offerId) {
    const state = this.ensureExpShopState();
    const offers = this.getActiveExpOffers();
    const offer = offers.find(o => o.id === offerId);
    if (!offer) return;

    const bought = state.purchased[offer.id] || 0;
    const maxStock = offer.stock || 1;
    if (bought >= maxStock) {
      UI.showToast('Sold out! Wait for the 12h restock.', 'warn');
      return;
    }

    if ((PlayerState.exp || 0) < offer.priceExp) {
      UI.showToast(`Not enough EXP! Need ${offer.priceExp.toLocaleString()} EXP.`, 'error');
      return;
    }

    PlayerState.exp -= offer.priceExp;
    state.purchased[offer.id] = bought + 1;

    if (offer.starId) {
      if (!PlayerState.stars) {
        PlayerState.stars = { star_green: 0, star_blue: 0, star_red: 0, star_purple: 0, star_gold: 0, star_rainbow: 0 };
      }
      PlayerState.stars[offer.starId] = (PlayerState.stars[offer.starId] || 0) + (offer.amount || 1);
    } else if (offer.traitAmount) {
      PlayerState.traitRerolls = (PlayerState.traitRerolls || 0) + offer.traitAmount;
    } else if (offer.statAmount) {
      PlayerState.statRerolls = (PlayerState.statRerolls || 0) + offer.statAmount;
    } else if (offer.itemKey) {
      const items = this.ensureBattleItems();
      items[offer.itemKey] = (items[offer.itemKey] || 0) + (offer.amount || 1);
    } else if (offer.yenAmount) {
      PlayerState.yen = (PlayerState.yen || 0) + offer.yenAmount;
    }

    UI.showToast(`Purchased ${offer.name}!`, 'success');
    UI.renderHUD();
    this.refresh(true);
  },

  getOwnedDisplay(offer) {
    const items = this.ensureBattleItems();
    if (offer.starId) return `Owned: x${((PlayerState.stars && PlayerState.stars[offer.starId]) || 0).toLocaleString()}`;
    if (offer.itemKey) return `Owned: x${(items[offer.itemKey] || 0).toLocaleString()}`;
    if (offer.iconKey === 'trait_reroll' || offer.traitAmount) return `Owned: ${(PlayerState.traitRerolls || 0).toLocaleString()}`;
    if (offer.iconKey === 'stat_reroll' || offer.statAmount) return `Owned: ${(PlayerState.statRerolls || 0).toLocaleString()}`;
    if (offer.iconKey === 'exp') return `EXP: ${(PlayerState.exp || 0).toLocaleString()}`;
    if (offer.yenAmount) return `YEN: ${(PlayerState.yen || 0).toLocaleString()}`;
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
    this.ensureTimer();
    const items = this.ensureBattleItems();
    const isExpShop = this.shopMode === 'exp';

    // Top Mode Switcher (YEN SHOP vs EXP SHOP 12h)
    const modeTabsHTML = `
      <div class="flex items-center gap-2.5 shrink-0">
        <button onclick="ShopModule.setShopMode('yen')"
                class="px-5 py-2.5 rounded-2xl font-game text-sm uppercase tracking-wider font-bold border-2 transition flex items-center gap-2 ${
                  !isExpShop
                    ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white border-amber-200 shadow-[0_0_20px_rgba(245,158,11,0.5)]'
                    : 'bg-slate-950/90 text-slate-400 hover:text-white border-slate-700'
                }">
          ${AvatarHelper.renderCurrencyIcon('yen', 'w-5 h-5', '💴')}
          <span>YEN SHOP</span>
        </button>

        <button onclick="ShopModule.setShopMode('exp')"
                class="px-5 py-2.5 rounded-2xl font-game text-sm uppercase tracking-wider font-bold border-2 transition flex items-center gap-2 ${
                  isExpShop
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white border-emerald-200 shadow-[0_0_20px_rgba(16,185,129,0.5)]'
                    : 'bg-slate-950/90 text-slate-400 hover:text-white border-slate-700'
                }">
          ${AvatarHelper.renderCurrencyIcon('exp', 'w-5 h-5', '✨')}
          <span>EXP SHOP (12H)</span>
        </button>
      </div>
    `;

    if (isExpShop) {
      const state = this.ensureExpShopState();
      this.lastExpBucket = state.bucket;
      const activeOffers = this.getActiveExpOffers();
      const categories = ['All', 'Star', 'Reroll', 'Booster', 'Energy', 'YEN'];
      const filtered = activeOffers.filter(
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
        <div class="w-full h-full min-h-0 flex flex-col gap-3">

          <!-- EXP Shop Header with 12-Hour Countdown -->
          <div class="neon-panel neon-panel-emerald rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
            <div class="min-w-0">
              <div class="flex items-center gap-2">
                <h2 class="font-game text-xl font-bold uppercase tracking-wider text-white neon-title leading-none">EXP SHOP</h2>
                <span class="px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/50 text-[10px] font-extrabold uppercase text-emerald-300">12H Rotation</span>
              </div>
              <p class="text-[11px] font-bold text-slate-300/80 mt-1">
                Random Stars, Trait &amp; Stats Rerolls, YEN &amp; Battle Boosters — buy with EXP!
              </p>
            </div>

            <div class="flex flex-wrap items-center gap-2.5 shrink-0">
              ${modeTabsHTML}
              <div class="bg-slate-950/90 border border-emerald-400/70 rounded-xl px-3.5 py-1.5 text-center shadow-[0_0_16px_rgba(16,185,129,0.28)]">
                <div class="text-[9px] font-extrabold uppercase text-emerald-300 leading-none">Next Restock</div>
                <div id="exp-shop-countdown" class="font-game text-base font-bold text-white font-mono mt-0.5">${this.formatExpCountdown()}</div>
              </div>
            </div>
          </div>

          <!-- Category Filters -->
          <div class="flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div class="flex flex-wrap items-center gap-1.5">
              ${filterBtns}
            </div>
            <div class="text-xs font-extrabold text-emerald-300 px-3 py-1 rounded-xl bg-slate-950/90 border border-emerald-400/50">
              Your EXP: ${(PlayerState.exp || 0).toLocaleString()}
            </div>
          </div>

          <!-- EXP Shop Grid -->
          <div id="shop-grid-scroll" class="flex-1 min-h-0 overflow-y-auto pr-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 content-start pb-4">
            ${filtered.map(offer => {
              const r = DataHelper.getRarity(offer.rarity);
              const bought = state.purchased[offer.id] || 0;
              const maxStock = offer.stock || 1;
              const remaining = Math.max(0, maxStock - bought);
              const soldOut = remaining <= 0;
              const canAfford = !soldOut && (PlayerState.exp || 0) >= offer.priceExp;
              const ownedText = this.getOwnedDisplay(offer);

              return `
                <div class="neon-panel rounded-2xl p-4 border-2 flex flex-col justify-between gap-3 transition ${soldOut ? 'opacity-60' : 'hover:-translate-y-0.5'}"
                     style="border-color: ${soldOut ? '#334155' : `${r.border}88`}; box-shadow: 0 0 18px ${r.border}22">
                  <div>
                    <div class="flex items-center justify-between gap-2 mb-2.5">
                      <span class="px-2 py-0.5 rounded text-[9px] font-extrabold uppercase"
                            style="background: ${r.bg}; color: ${r.color}; border: 1px solid ${r.border}">
                        ${offer.category}
                      </span>
                      <span class="px-2 py-0.5 rounded text-[10px] font-extrabold border ${
                        soldOut
                          ? 'bg-rose-500/20 text-rose-300 border-rose-500/50'
                          : 'bg-slate-950 text-emerald-300 border-emerald-500/40'
                      }">
                        Stock: ${remaining}/${maxStock}
                      </span>
                    </div>

                    <div class="flex items-center gap-3 mb-2">
                      <div class="w-16 h-16 rounded-2xl neon-box flex items-center justify-center p-2 shrink-0 relative"
                           style="border-color: ${r.border}88">
                        ${AvatarHelper.renderCurrencyIcon(offer.iconKey, 'w-12 h-12', offer.fallbackIcon)}
                        <span class="absolute -bottom-1.5 -right-1.5 px-1.5 py-0.5 rounded-md bg-slate-950 border border-emerald-400/70 text-[9px] font-extrabold text-emerald-300">
                          ${offer.qtyLabel}
                        </span>
                      </div>
                      <div class="min-w-0">
                        <div class="font-game text-base font-bold text-white leading-tight">${offer.name}</div>
                        <div class="text-[11px] font-bold text-slate-400 mt-1 leading-snug">${offer.subtitle}</div>
                        <div class="text-[10px] font-extrabold text-slate-300 mt-1">${ownedText}</div>
                      </div>
                    </div>
                  </div>

                  <button onclick="ShopModule.buyExpItem('${offer.id}')"
                          ${!canAfford ? 'disabled' : ''}
                          class="w-full py-2.5 rounded-xl font-game text-xs uppercase tracking-wider font-bold border transition flex items-center justify-center gap-1.5 ${
                            soldOut
                              ? 'bg-slate-950 text-rose-400 border-rose-500/40 cursor-not-allowed'
                              : canAfford
                                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-110 text-white border-emerald-300 shadow-[0_0_16px_rgba(16,185,129,0.4)]'
                                : 'bg-slate-900/85 text-slate-500 border-slate-700 cursor-not-allowed'
                          }">
                    ${soldOut
                      ? '<span>SOLD OUT</span>'
                      : `${AvatarHelper.renderCurrencyIcon('exp', 'w-4 h-4', '✨')}<span>BUY • ${offer.priceExp.toLocaleString()} EXP</span>`
                    }
                  </button>
                </div>
              `;
            }).join('')}
          </div>

        </div>
      `;
    }

    // --- YEN SHOP ---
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
                    ? 'bg-amber-600 text-white border-amber-300 shadow-[0_0_14px_rgba(245,158,11,0.45)]'
                    : 'bg-slate-950/90 text-slate-400 hover:text-white border-slate-700'
                }">
          ${cat}
        </button>
      `;
    }).join('');

    return `
      <div class="w-full h-full min-h-0 flex flex-col gap-3">

        <!-- YEN Shop Header -->
        <div class="neon-panel neon-panel-amber rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <h2 class="font-game text-xl font-bold uppercase tracking-wider text-white neon-title leading-none">YEN SHOP</h2>
              <span class="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/50 text-[10px] font-extrabold uppercase text-amber-300">Permanent Stock</span>
            </div>
            <p class="text-[11px] font-bold text-slate-300/80 mt-1">
              Purchase Trait Rerolls, Stats Rerolls, EXP, Energy Refills &amp; Battle Boosters using YEN.
            </p>
          </div>

          ${modeTabsHTML}
        </div>

        <!-- Category Filters + Owned Booster Bar -->
        <div class="flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div class="flex flex-wrap items-center gap-1.5">
            ${filterBtns}
          </div>

          <div class="flex flex-wrap items-center gap-1.5 text-[11px] font-extrabold">
            <span class="px-2.5 py-1 rounded-xl bg-slate-950/90 border border-amber-400/50 text-amber-300 flex items-center gap-1.5">
              ${AvatarHelper.renderCurrencyIcon('gold_hunter', 'w-4 h-4', '🥇')}
              Gold: x${items.gold_hunter || 0}
            </span>
            <span class="px-2.5 py-1 rounded-xl bg-slate-950/90 border border-sky-400/50 text-sky-300 flex items-center gap-1.5">
              ${AvatarHelper.renderCurrencyIcon('max_lv', 'w-4 h-4', '💰')}
              Max Lv: x${items.max_lv || 0}
            </span>
            <span class="px-2.5 py-1 rounded-xl bg-slate-950/90 border border-fuchsia-400/50 text-fuchsia-300 flex items-center gap-1.5">
              ${AvatarHelper.renderCurrencyIcon('speed_3x', 'w-4 h-4', '⏩')}
              3x: x${items.speed_3x || 0}
            </span>
            <span class="px-2.5 py-1 rounded-xl bg-slate-950/90 border border-emerald-400/50 text-emerald-300 flex items-center gap-1.5">
              ${AvatarHelper.renderCurrencyIcon('energy_refill', 'w-4 h-4', '🔋')}
              Refill: x${items.energy_refill || 0}
            </span>
          </div>
        </div>

        <!-- YEN Shop Grid -->
        <div id="shop-grid-scroll" class="flex-1 min-h-0 overflow-y-auto pr-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 content-start pb-4">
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
                            ? 'bg-gradient-to-r from-amber-500 to-orange-600 hover:brightness-110 text-white border-amber-300 shadow-[0_0_16px_rgba(245,158,11,0.4)]'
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