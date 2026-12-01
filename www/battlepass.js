/* File: battlepass.js
   50-Level Battle Pass System (Manual / Major-Update Reset)
   - Change SEASON_ID below whenever you release a major update to reset all players to a fresh season
   - Free Track Lv.25 & Lv.50: Exclusive Units (Black Stickman & Red Stickman)
   - VIP Track (5,000 YEN): Enhanced rewards + Limit Tokens + 2 Exclusive Unit Skins (Reindeer Megomi Lv.25 & Santa Mite Lv.50) */

const BattlePassModule = {
  // === EASY SEASON CONFIG (Change SEASON_ID on a major update to reset Battle Pass) ===
  SEASON_ID: 's1_update1',
  SEASON_NAME: 'SEASON 1: AWAKENING',
  SEASON_SUBTITLE: 'Manual / Major Update Season • 50 Tiers',
  MAX_LEVEL: 50,
  VIP_COST_YEN: 5000,

  LV25_UNIT_ID: 'u_bp01',
  LV50_UNIT_ID: 'u_bp02',

  LV25_VIP_SKIN: {
    id: 'skin_bp_s1_25',
    unitId: 'u_r06',
    name: 'Reindeer Megomi',
    subtitle: 'VIP Lv.25 Skin • Megomi',
    img: 'assets/skins/skin_bp_s1_25.png',
    icon: '🦌'
  },
  LV50_VIP_SKIN: {
    id: 'skin_bp_s1_50',
    unitId: 'u_m04',
    name: 'Santa Mite',
    subtitle: 'VIP Lv.50 Skin • All Mite',
    img: 'assets/skins/skin_bp_s1_50.png',
    icon: '🎅'
  },

  _tiersCache: null,
  _autoScrolled: false,

  ensureExclusiveUnits() {
    if (typeof UNIT_LIST === 'undefined') return;
    if (!UNIT_LIST.some(u => u.id === this.LV25_UNIT_ID)) {
      UNIT_LIST.push({
        id: this.LV25_UNIT_ID,
        name: 'Black Stickman',
        rarity: 'Exclusive',
        hp: 1500,
        atk: 450,
        range: 38,
        cost: 550,
        cooldown: 14.0,
        speed: 26,
        type: 'Single',
        canEvo: false,
        bpExclusive: true,
        copyRatio: 0.5,
        customAtkInterval: 0.22,
        customAtkDuration: 0.22,
        passiveDesc: 'Always copies 50% HP & ATK of the strongest unit in your Equipped Team. Fast short-range striker.',
        img: ''
      });
    }
    if (!UNIT_LIST.some(u => u.id === this.LV50_UNIT_ID)) {
      UNIT_LIST.push({
        id: this.LV50_UNIT_ID,
        name: 'Red Stickman',
        rarity: 'Exclusive',
        hp: 3000,
        atk: 900,
        range: 32,
        cost: 750,
        cooldown: 16.0,
        speed: 30,
        type: 'Single',
        canEvo: false,
        bpExclusive: true,
        copyRatio: 1.0,
        customAtkInterval: 0.08,
        customAtkDuration: 0.14,
        passiveDesc: 'Always copies 100% HP & ATK of the strongest unit in your Equipped Team! Ultra-fast flurry at point-blank range.',
        img: ''
      });
    }
  },

  init() {
    this.ensureExclusiveUnits();
    this.ensureState();
    this.buildTiers();
    console.log('[BattlePassModule] Ready:', this.SEASON_ID);
  },

  ensureState() {
    if (typeof PlayerState === 'undefined') return null;
    if (!Array.isArray(PlayerState.unlockedUnitSkins)) {
      PlayerState.unlockedUnitSkins = [];
    }
    if (!PlayerState.equippedUnitSkins || typeof PlayerState.equippedUnitSkins !== 'object') {
      PlayerState.equippedUnitSkins = {};
    }
    if (!PlayerState.battlePass || PlayerState.battlePass.seasonId !== this.SEASON_ID) {
      PlayerState.battlePass = {
        seasonId: this.SEASON_ID,
        level: 1,
        exp: 0,
        vipUnlocked: false,
        claimedFree: [],
        claimedVip: []
      };
    }
    const bp = PlayerState.battlePass;
    if (typeof bp.level !== 'number' || bp.level < 1) bp.level = 1;
    if (bp.level > this.MAX_LEVEL) bp.level = this.MAX_LEVEL;
    if (typeof bp.exp !== 'number' || bp.exp < 0) bp.exp = 0;
    if (!Array.isArray(bp.claimedFree)) bp.claimedFree = [];
    if (!Array.isArray(bp.claimedVip)) bp.claimedVip = [];
    return bp;
  },

  getExpForLevel(lv) {
    if (lv >= this.MAX_LEVEL) return 0;
    return 150 + Math.floor((lv - 1) / 10) * 50;
  },

  addExp(amount, silent = false) {
    const gain = Math.max(0, Math.floor(Number(amount) || 0));
    if (gain <= 0) return { gain: 0, leveledUp: false };
    const bp = this.ensureState();
    if (!bp) return { gain: 0, leveledUp: false };

    const prevLv = bp.level;
    if (bp.level < this.MAX_LEVEL) {
      bp.exp += gain;
      while (bp.level < this.MAX_LEVEL) {
        const req = this.getExpForLevel(bp.level);
        if (bp.exp >= req) {
          bp.exp -= req;
          bp.level += 1;
        } else {
          break;
        }
      }
      if (bp.level >= this.MAX_LEVEL) {
        bp.level = this.MAX_LEVEL;
        bp.exp = 0;
      }
    }

    const leveledUp = bp.level > prevLv;
    this.updateBadgeDOM();
    if (typeof SaveManager !== 'undefined') SaveManager.saveToStorage();

    if (leveledUp && !silent && typeof UI !== 'undefined') {
      UI.showToast(`🎫 Battle Pass Level Up! Lv.${prevLv} → Lv.${bp.level}`, 'success', 1400);
    }

    return { gain, leveledUp, newLevel: bp.level };
  },

  resetSeasonNow(newSeasonId = null) {
    if (newSeasonId) this.SEASON_ID = String(newSeasonId);
    PlayerState.battlePass = {
      seasonId: this.SEASON_ID,
      level: 1,
      exp: 0,
      vipUnlocked: false,
      claimedFree: [],
      claimedVip: []
    };
    if (typeof SaveManager !== 'undefined') SaveManager.saveToStorage();
    this.updateBadgeDOM();
    if (typeof UI !== 'undefined' && UI.currentTab === 'battlepass') this.refresh(false);
  },

  buildTiers() {
    if (this._tiersCache) return this._tiersCache;
    const tiers = [];

    for (let lv = 1; lv <= this.MAX_LEVEL; lv++) {
      let free = null;
      let vip = null;

      if (lv === 25) {
        free = { type: 'unit', unitId: this.LV25_UNIT_ID, label: 'Exclusive Unit (Lv.25)', highlight: true };
        vip  = { type: 'skin', skin: this.LV25_VIP_SKIN, label: this.LV25_VIP_SKIN.name, highlight: true };
      } else if (lv === 50) {
        free = { type: 'unit', unitId: this.LV50_UNIT_ID, label: 'Exclusive Unit (Lv.50)', highlight: true };
        vip  = { type: 'skin', skin: this.LV50_VIP_SKIN, label: this.LV50_VIP_SKIN.name, highlight: true };
      } else {
        const scale = 1 + Math.floor((lv - 1) / 10) * 0.45;
        if (lv % 10 === 0) {
          free = { type: 'traitRerolls', qty: 4 + Math.floor(lv / 10) * 2, label: 'Trait Rerolls', highlight: true };
        } else if (lv % 5 === 0) {
          free = { type: 'yen', qty: Math.round(250 * scale), label: 'YEN', highlight: true };
        } else if (lv % 4 === 0) {
          free = { type: 'statRerolls', qty: 2 + Math.floor(lv / 15), label: 'Stats Rerolls' };
        } else if (lv % 3 === 0) {
          free = { type: 'randomStars', qty: 1 + Math.floor(lv / 20), label: 'Random Stars' };
        } else if (lv % 2 === 0) {
          free = { type: 'exp', qty: Math.round(1200 * scale), label: 'EXP' };
        } else if (lv % 7 === 0) {
          free = { type: 'battleItem', itemId: 'energy_refill', qty: 1, label: 'Energy Refill' };
        } else {
          free = { type: 'yen', qty: Math.round(120 * scale), label: 'YEN' };
        }

        if (lv % 10 === 0) {
          vip = { type: 'limitTokens', qty: 2 + Math.floor(lv / 15), label: 'Limit Tokens', highlight: true };
        } else if (lv % 5 === 0) {
          vip = { type: 'traitRerolls', qty: 6 + Math.floor(lv / 10) * 2, label: 'Trait Rerolls', highlight: true };
        } else if (lv % 6 === 0) {
          vip = { type: 'battleItem', itemId: lv >= 30 ? 'gold_hunter' : 'speed_3x', qty: 2, label: lv >= 30 ? 'Gold Hunter' : '3x Speed' };
        } else if (lv % 4 === 0) {
          vip = { type: 'statRerolls', qty: 4 + Math.floor(lv / 12), label: 'Stats Rerolls' };
        } else if (lv % 3 === 0) {
          vip = { type: 'randomStars', qty: 2 + Math.floor(lv / 15), label: 'Random Stars' };
        } else if (lv % 2 === 0) {
          vip = { type: 'yen', qty: Math.round(280 * scale), label: 'YEN' };
        } else {
          vip = { type: 'exp', qty: Math.round(2500 * scale), label: 'EXP' };
        }
      }

      tiers.push({ level: lv, free, vip });
    }

    this._tiersCache = tiers;
    return tiers;
  },

  canClaim(level, track) {
    const bp = this.ensureState();
    if (!bp) return false;
    if (bp.level < level) return false;
    if (track === 'vip') {
      return !!bp.vipUnlocked && !bp.claimedVip.includes(level);
    }
    return !bp.claimedFree.includes(level);
  },

  isClaimed(level, track) {
    const bp = this.ensureState();
    if (!bp) return false;
    return track === 'vip' ? bp.claimedVip.includes(level) : bp.claimedFree.includes(level);
  },

  getUnclaimedCount() {
    const bp = this.ensureState();
    if (!bp) return 0;
    let count = 0;
    for (let lv = 1; lv <= bp.level; lv++) {
      if (!bp.claimedFree.includes(lv)) count++;
      if (bp.vipUnlocked && !bp.claimedVip.includes(lv)) count++;
    }
    return count;
  },

  updateBadgeDOM() {
    const badge = document.getElementById('hud-bp-badge');
    if (!badge) return;
    const count = this.getUnclaimedCount();
    if (count > 0) {
      badge.textContent = count > 99 ? '99+' : String(count);
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  },

  grantRewardItem(reward) {
    if (!reward) return '';

    if (reward.type === 'yen') {
      PlayerState.yen = (PlayerState.yen || 0) + reward.qty;
      return `+${reward.qty.toLocaleString()} YEN`;
    }
    if (reward.type === 'exp') {
      PlayerState.exp = (PlayerState.exp || 0) + reward.qty;
      return `+${reward.qty.toLocaleString()} EXP`;
    }
    if (reward.type === 'traitRerolls') {
      PlayerState.traitRerolls = (PlayerState.traitRerolls || 0) + reward.qty;
      return `+${reward.qty} Trait Rerolls`;
    }
    if (reward.type === 'statRerolls') {
      PlayerState.statRerolls = (PlayerState.statRerolls || 0) + reward.qty;
      return `+${reward.qty} Stats Rerolls`;
    }
    if (reward.type === 'limitTokens') {
      PlayerState.limitTokens = (PlayerState.limitTokens || 0) + reward.qty;
      return `+${reward.qty} Limit Tokens`;
    }
    if (reward.type === 'battleItem') {
      if (!PlayerState.battleItems) PlayerState.battleItems = {};
      PlayerState.battleItems[reward.itemId] = (PlayerState.battleItems[reward.itemId] || 0) + reward.qty;
      return `+${reward.qty} ${reward.label}`;
    }
    if (reward.type === 'randomStars') {
      if (!PlayerState.stars) {
        PlayerState.stars = { star_green: 0, star_blue: 0, star_red: 0, star_purple: 0, star_gold: 0, star_rainbow: 0 };
      }
      const pool = typeof STAR_LIST !== 'undefined' ? STAR_LIST : [];
      for (let i = 0; i < reward.qty; i++) {
        if (pool.length === 0) break;
        const pick = pool[Math.floor(Math.random() * pool.length)];
        PlayerState.stars[pick.id] = (PlayerState.stars[pick.id] || 0) + 1;
      }
      return `+${reward.qty} Random Stars`;
    }
    if (reward.type === 'unit') {
      const u = DataHelper.getUnit(reward.unitId);
      if (!u) return 'Exclusive Unit';
      if (typeof DataHelper.markUnitDiscovered === 'function') {
        DataHelper.markUnitDiscovered(u.id);
      }
      const existing = PlayerState.inventory.find(i => i.unitId === u.id);
      if (existing) {
        const maxPlus = typeof UserRank !== 'undefined' ? UserRank.getMaxPlusLevel(u.rarity) : 100;
        if ((existing.plusLv || 0) < maxPlus) {
          existing.plusLv = (existing.plusLv || 0) + 1;
          return `${u.name} (+1 Dupe)`;
        }
        const tok = (typeof RARITY_TOKEN_REWARD !== 'undefined' && RARITY_TOKEN_REWARD[u.rarity]) || 350;
        PlayerState.tokens = (PlayerState.tokens || 0) + tok;
        return `${u.name} (+${tok} Tokens)`;
      }
      PlayerState.inventory.push({
        uid: `inv_bp_${u.id}_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        unitId: u.id,
        level: 1,
        plusLv: 0,
        limitBreak: 0,
        traitId: 't_none',
        isEvo: false,
        statRanks: { hp: 'A', atk: 'A', range: 'A' }
      });
      return `NEW Exclusive Unit: ${u.name}!`;
    }
    if (reward.type === 'skin' && reward.skin) {
      if (!Array.isArray(PlayerState.unlockedUnitSkins)) PlayerState.unlockedUnitSkins = [];
      if (!PlayerState.unlockedUnitSkins.includes(reward.skin.id)) {
        PlayerState.unlockedUnitSkins.push(reward.skin.id);
      }
      return `Unlocked Skin: ${reward.skin.name}! Equip in Inventory → Unit Skins`;
    }
    return '';
  },

  buyVipPass() {
    const bp = this.ensureState();
    if (!bp || bp.vipUnlocked) return;
    if ((PlayerState.yen || 0) < this.VIP_COST_YEN) {
      if (typeof SoundFX !== 'undefined') SoundFX.play('error');
      UI.showToast(`Not enough YEN! VIP Pass costs ${this.VIP_COST_YEN.toLocaleString()} YEN.`, 'error');
      return;
    }

    PlayerState.yen -= this.VIP_COST_YEN;
    bp.vipUnlocked = true;
    if (typeof SoundFX !== 'undefined') SoundFX.play('mythic');
    if (typeof SaveManager !== 'undefined') SaveManager.saveToStorage();
    UI.showToast('👑 VIP BATTLE PASS UNLOCKED! Claim all unlocked VIP rewards!', 'success', 1400);
    UI.renderHUD();
    this.updateBadgeDOM();
    this.refresh(true);
  },

  claimTier(level, track) {
    if (!this.canClaim(level, track)) return;
    const bp = this.ensureState();
    const tier = this.buildTiers().find(t => t.level === level);
    if (!tier) return;

    const reward = track === 'vip' ? tier.vip : tier.free;
    if (track === 'vip') bp.claimedVip.push(level);
    else bp.claimedFree.push(level);

    const summary = this.grantRewardItem(reward);
    if (typeof SoundFX !== 'undefined') {
      SoundFX.play(reward && (reward.type === 'unit' || reward.type === 'skin') ? 'mythic' : 'claim');
    }
    if (typeof SaveManager !== 'undefined') SaveManager.saveToStorage();
    UI.showToast(`Claimed Lv.${level} ${track.toUpperCase()}: ${summary}`, 'success', 1400);
    UI.renderHUD();
    this.updateBadgeDOM();
    this.refresh(true);
  },

  claimAll() {
    const bp = this.ensureState();
    if (!bp) return;
    const tiers = this.buildTiers();
    let count = 0;
    let specialMsg = '';

    tiers.forEach(t => {
      if (this.canClaim(t.level, 'free')) {
        bp.claimedFree.push(t.level);
        const msg = this.grantRewardItem(t.free);
        if (t.free && t.free.type === 'unit') specialMsg = msg;
        count++;
      }
      if (this.canClaim(t.level, 'vip')) {
        bp.claimedVip.push(t.level);
        const msg = this.grantRewardItem(t.vip);
        if (t.vip && t.vip.type === 'skin' && !specialMsg) specialMsg = msg;
        count++;
      }
    });

    if (count > 0) {
      if (typeof SoundFX !== 'undefined') SoundFX.play(specialMsg ? 'mythic' : 'claim');
      if (typeof SaveManager !== 'undefined') SaveManager.saveToStorage();
      UI.showToast(
        specialMsg ? `Claimed ${count} BP rewards (${specialMsg})` : `Claimed ${count} Battle Pass rewards!`,
        'success',
        1400
      );
      UI.renderHUD();
      this.updateBadgeDOM();
      this.refresh(true);
    }
  },

  scrollToLevel(targetLv) {
    const col = document.getElementById(`bp-tier-col-${targetLv}`);
    if (col) {
      col.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  },

  scrollStep(direction) {
    const scroller = document.getElementById('bp-tiers-scroll');
    if (!scroller) return;
    scroller.scrollBy({ left: direction * 480, behavior: 'smooth' });
  },

  handleWheel(e) {
    const scroller = document.getElementById('bp-tiers-scroll');
    if (!scroller) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault();
      scroller.scrollLeft += e.deltaY * 1.15;
    }
  },

  refresh(preserveScroll = true) {
    const container = document.getElementById('app-content');
    if (!container || UI.currentTab !== 'battlepass') return;

    const oldList = document.getElementById('bp-tiers-scroll');
    const savedScrollLeft = preserveScroll && oldList ? oldList.scrollLeft : 0;

    container.innerHTML = this.render();

    const newList = document.getElementById('bp-tiers-scroll');
    if (newList && savedScrollLeft > 0) {
      newList.scrollLeft = savedScrollLeft;
    }
  },

  renderRewardCell(level, track, reward, isVipLocked) {
    const claimed = this.isClaimed(level, track);
    const claimable = this.canClaim(level, track);

    let iconHTML = '🎁';
    let title = reward.label;
    let sub = reward.qty ? `x${reward.qty.toLocaleString()}` : '';
    let accentText = 'text-white';

    if (reward.type === 'yen') {
      iconHTML = AvatarHelper.renderCurrencyIcon('yen', 'w-7 h-7', '💴');
      title = `+${reward.qty.toLocaleString()} YEN`;
      sub = '';
      accentText = 'text-amber-300';
    } else if (reward.type === 'exp') {
      iconHTML = AvatarHelper.renderCurrencyIcon('exp', 'w-7 h-7', '✨');
      title = `+${reward.qty.toLocaleString()} EXP`;
      sub = '';
      accentText = 'text-emerald-300';
    } else if (reward.type === 'traitRerolls') {
      iconHTML = AvatarHelper.renderCurrencyIcon('trait_reroll', 'w-7 h-7', '🎲');
      title = `+${reward.qty} Trait`;
      sub = 'Reroll';
      accentText = 'text-fuchsia-300';
    } else if (reward.type === 'statRerolls') {
      iconHTML = AvatarHelper.renderCurrencyIcon('stat_reroll', 'w-7 h-7', '📊');
      title = `+${reward.qty} Stats`;
      sub = 'Reroll';
      accentText = 'text-cyan-300';
    } else if (reward.type === 'limitTokens') {
      iconHTML = AvatarHelper.renderCurrencyIcon('limit_token', 'w-7 h-7', '🌟');
      title = `+${reward.qty} Limit`;
      sub = 'Token';
      accentText = 'text-yellow-300';
    } else if (reward.type === 'randomStars') {
      iconHTML = AvatarHelper.renderCurrencyIcon('star_rainbow', 'w-7 h-7', '⭐');
      title = `+${reward.qty} Star${reward.qty > 1 ? 's' : ''}`;
      sub = 'Random';
      accentText = 'text-amber-200';
    } else if (reward.type === 'battleItem') {
      iconHTML = AvatarHelper.renderCurrencyIcon(reward.itemId, 'w-7 h-7', '⚡');
      title = `+${reward.qty} ${reward.label}`;
      sub = 'Booster';
      accentText = 'text-sky-300';
    } else if (reward.type === 'unit') {
      const u = typeof DataHelper !== 'undefined' ? DataHelper.getUnit(reward.unitId) : null;
      const ur = (typeof DataHelper !== 'undefined')
        ? DataHelper.getRarity(u ? u.rarity : 'Exclusive')
        : { color: '#f472b6' };
      iconHTML = (u && typeof AvatarHelper !== 'undefined') ? AvatarHelper.renderImg(u, 'unit', 'w-11 h-11') : '🐱';
      title = u ? u.name : 'Exclusive Unit';
      accentText = u && u.rarity === 'Exclusive' ? 'text-pink-300' : (u && u.rarity === 'Secret' ? 'text-rose-300' : 'text-orange-300');
      sub = u
        ? `<span style="color:${ur.color}">${u.rarity} • ${u.copyRatio ? `Copy ${Math.round(u.copyRatio * 100)}%` : 'BP'}</span>`
        : 'Exclusive';
    } else if (reward.type === 'skin' && reward.skin) {
      const skinObj = (typeof DataHelper !== 'undefined' && typeof DataHelper.getUnitSkin === 'function')
        ? (DataHelper.getUnitSkin(reward.skin.id) || reward.skin)
        : reward.skin;
      iconHTML = (typeof AvatarHelper !== 'undefined' && typeof AvatarHelper.renderUnitSkinImg === 'function')
        ? AvatarHelper.renderUnitSkinImg(skinObj, 'w-11 h-11', 'text-2xl')
        : `<span class="text-2xl leading-none">${skinObj.icon || '🎭'}</span>`;
      title = skinObj.name;
      sub = skinObj.unitId === 'u_m04' ? 'All Mite Skin' : skinObj.unitId === 'u_r06' ? 'Megomi Skin' : 'VIP Skin';
      accentText = 'text-amber-300';
    }

    const isSpecial = reward.type === 'unit' || reward.type === 'skin';
    const isExclusiveUnit = reward.type === 'unit';
    const cardBorder = claimable
      ? (track === 'vip'
          ? 'border-amber-300 bg-amber-500/20 shadow-[0_0_16px_rgba(251,191,36,0.3)] cursor-pointer hover:brightness-110'
          : isExclusiveUnit
            ? 'border-pink-400 bg-pink-500/20 shadow-[0_0_18px_rgba(236,72,153,0.45)] cursor-pointer hover:brightness-110'
            : 'border-emerald-400 bg-emerald-500/18 shadow-[0_0_14px_rgba(16,185,129,0.26)] cursor-pointer hover:brightness-110')
      : claimed
        ? 'border-emerald-500/35 bg-slate-950/55 opacity-75'
        : isSpecial
          ? (track === 'vip'
              ? 'border-amber-400/80 bg-gradient-to-b from-amber-950/60 to-slate-950/95'
              : 'border-pink-500/90 bg-gradient-to-b from-pink-950/60 to-slate-950/95 shadow-[0_0_16px_rgba(236,72,153,0.28)]')
          : isVipLocked
            ? 'border-slate-800/85 bg-slate-950/50 opacity-70'
            : 'border-slate-800 bg-slate-950/85';

    const actionHTML = claimable
      ? `<button onclick="event.stopPropagation(); BattlePassModule.claimTier(${level}, '${track}')"
                 class="w-full py-1 rounded-lg bg-gradient-to-r ${track === 'vip' ? 'from-amber-400 to-orange-500 text-slate-950 border-yellow-200' : 'from-emerald-500 to-teal-500 text-white border-emerald-300'} hover:brightness-110 font-game text-[10px] leading-tight uppercase font-bold border shadow transition active:scale-95 shrink-0">
           Claim
         </button>`
      : claimed
        ? `<div class="w-full py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[9px] leading-tight font-extrabold uppercase text-center shrink-0">✓ Claimed</div>`
        : isVipLocked
          ? `<div class="w-full py-1 rounded-lg bg-slate-900 border border-amber-500/35 text-amber-300/80 text-[9px] leading-tight font-extrabold uppercase text-center shrink-0">🔒 VIP</div>`
          : `<div class="w-full py-1 rounded-lg bg-slate-900 border border-slate-700 text-slate-500 text-[9px] leading-tight font-extrabold uppercase text-center shrink-0">Locked</div>`;

    return `
      <div ${claimable ? `onclick="BattlePassModule.claimTier(${level}, '${track}')"` : ''}
           class="h-full w-full min-h-0 overflow-hidden rounded-xl p-2 border flex flex-col items-center justify-between gap-1 text-center transition ${cardBorder}">
        <div class="${isSpecial ? 'w-11 h-11' : 'w-10 h-10'} rounded-xl bg-slate-900/90 border ${isExclusiveUnit ? 'border-pink-400/80 shadow-[0_0_12px_rgba(236,72,153,0.35)]' : isSpecial ? 'border-amber-400/60' : 'border-slate-700/80'} flex items-center justify-center shrink-0 overflow-hidden">
          ${iconHTML}
        </div>
        <div class="w-full min-w-0 leading-none">
          <div class="text-[11px] font-extrabold ${accentText} truncate leading-tight">${title}</div>
          ${sub ? `<div class="text-[9px] font-bold text-slate-400 truncate leading-tight mt-0.5">${sub}</div>` : ''}
        </div>
        ${actionHTML}
      </div>
    `;
  },

  render() {
    this.ensureExclusiveUnits();
    const bp = this.ensureState();
    const tiers = this.buildTiers();
    const isMax = bp.level >= this.MAX_LEVEL;
    const reqExp = this.getExpForLevel(bp.level);
    const pct = isMax ? 100 : Math.min(100, Math.round((bp.exp / Math.max(1, reqExp)) * 100));
    const unclaimed = this.getUnclaimedCount();

    return `
      <div class="max-w-6xl mx-auto h-full flex flex-col gap-2.5 min-h-0">

        <!-- TOP BANNER HEADER -->
        <div class="neon-panel neon-panel-amber rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2">
              <span class="px-2 py-0.5 rounded-lg bg-amber-500/20 border border-amber-400/60 text-amber-300 text-[10px] font-extrabold uppercase tracking-wider">
                🎫 BATTLE PASS
              </span>
              <span class="text-[11px] font-bold text-slate-400">${this.SEASON_SUBTITLE}</span>
            </div>
            <h2 class="font-game text-xl sm:text-2xl font-bold italic uppercase text-white neon-title leading-tight mt-0.5">
              ${this.SEASON_NAME}
            </h2>

            <!-- Level & EXP Bar -->
            <div class="mt-1.5 max-w-xl">
              <div class="flex items-center justify-between text-[11px] font-extrabold mb-1">
                <span class="text-amber-300">TIER LV.${bp.level} / ${this.MAX_LEVEL}</span>
                <span class="text-sky-300">${isMax ? 'MAX LEVEL REACHED' : `${bp.exp.toLocaleString()} / ${reqExp.toLocaleString()} BP EXP`}</span>
              </div>
              <div class="h-2 rounded-full bg-slate-950 border border-slate-700 overflow-hidden">
                <div class="h-full bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 transition-all duration-300" style="width: ${pct}%"></div>
              </div>
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="flex flex-wrap items-center gap-2 shrink-0">
            ${bp.vipUnlocked ? `
              <div class="px-4 py-2 rounded-2xl bg-gradient-to-r from-amber-500/25 to-yellow-500/20 border-2 border-yellow-300/80 text-yellow-200 font-game text-xs uppercase tracking-wider font-bold shadow-[0_0_18px_rgba(250,204,21,0.3)]">
                👑 VIP PASS ACTIVE
              </div>
            ` : `
              <button onclick="BattlePassModule.buyVipPass()"
                      class="px-4 py-2 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-500 to-orange-500 hover:brightness-110 text-slate-950 font-game text-xs uppercase tracking-wider font-bold border-2 border-yellow-200 shadow-[0_0_22px_rgba(250,204,21,0.5)] transition active:scale-95 flex items-center gap-1.5">
                <span>👑 UNLOCK VIP</span>
                <span class="px-2 py-0.5 rounded-lg bg-slate-950/20 text-slate-950 font-extrabold">${this.VIP_COST_YEN.toLocaleString()} YEN</span>
              </button>
            `}

            ${unclaimed > 0 ? `
              <button onclick="BattlePassModule.claimAll()"
                      class="px-4 py-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-110 text-white font-game text-xs uppercase tracking-wider font-bold border-2 border-emerald-300 shadow-[0_0_18px_rgba(16,185,129,0.45)] animate-pulse transition active:scale-95">
                Claim All (${unclaimed})
              </button>
            ` : ''}
          </div>
        </div>

        <!-- 50-LEVEL HORIZONTAL DUAL-TRACK PASS -->
        <div class="flex-1 neon-panel neon-panel-sky rounded-2xl p-3 flex flex-col gap-2 min-h-0">

          <!-- Toolbar: Hint + Quick Horizontal Navigation -->
          <div class="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-sky-400/20 shrink-0">
            <div class="text-[11px] font-bold text-slate-300">
              Earn BP EXP via <span class="text-sky-300">Battles &amp; Quests</span>
              <span class="text-slate-500 mx-1.5">•</span>
              <span class="text-amber-300">Scroll / Swipe ↔</span>
            </div>
            <div class="flex items-center gap-1.5">
              <button onclick="BattlePassModule.scrollStep(-1)" title="Scroll Left"
                      class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-extrabold text-slate-200 border border-slate-600 transition">
                ◀
              </button>
              <button onclick="BattlePassModule.scrollToLevel(${bp.level})"
                      class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[10px] font-extrabold uppercase text-sky-300 border border-slate-600 transition">
                Lv.${bp.level}
              </button>
              <button onclick="BattlePassModule.scrollToLevel(25)"
                      class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[10px] font-extrabold uppercase text-orange-300 border border-slate-600 transition">
                Lv.25
              </button>
              <button onclick="BattlePassModule.scrollToLevel(50)"
                      class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[10px] font-extrabold uppercase text-rose-300 border border-slate-600 transition">
                Lv.50
              </button>
              <button onclick="BattlePassModule.scrollStep(1)" title="Scroll Right"
                      class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-extrabold text-slate-200 border border-slate-600 transition">
                ▶
              </button>
            </div>
          </div>

          <!-- Horizontal Dual Track Area -->
          <div class="flex-1 min-h-0 flex gap-2">

            <!-- LEFT STICKY TRACK HEADERS -->
            <div class="w-24 sm:w-28 shrink-0 flex flex-col gap-2 py-1.5">
              <div class="h-9 shrink-0 rounded-xl bg-slate-950/90 border border-slate-700/80 flex items-center justify-center">
                <span class="font-game text-xs font-bold uppercase tracking-wider text-slate-300">TIER</span>
              </div>

              <div class="flex-1 min-h-0 rounded-xl bg-gradient-to-b from-emerald-950/75 to-slate-950/95 border border-emerald-400/50 flex flex-col items-center justify-center p-2 text-center gap-1">
                <span class="text-lg leading-none">🎁</span>
                <span class="font-game text-xs font-bold uppercase tracking-wider text-emerald-300 leading-tight">FREE PASS</span>
              </div>

              <div class="flex-1 min-h-0 rounded-xl bg-gradient-to-b from-amber-950/75 to-slate-950/95 border border-amber-400/60 flex flex-col items-center justify-center p-2 text-center gap-1">
                <span class="text-lg leading-none">👑</span>
                <span class="font-game text-xs font-bold uppercase tracking-wider text-amber-300 leading-tight">VIP PASS</span>
                <span class="text-[9px] font-extrabold uppercase ${bp.vipUnlocked ? 'text-emerald-300' : 'text-amber-200/80'}">
                  ${bp.vipUnlocked ? 'ACTIVE' : `${this.VIP_COST_YEN.toLocaleString()} YEN`}
                </span>
              </div>
            </div>

            <!-- RIGHT HORIZONTAL SCROLLABLE TIERS (LV.1 -> LV.50) -->
            <div id="bp-tiers-scroll"
                 onwheel="BattlePassModule.handleWheel(event)"
                 class="flex-1 min-w-0 overflow-x-auto overflow-y-hidden pb-1">
              <div class="flex flex-row gap-2 h-full w-max pr-2">
                ${tiers.map(t => {
                  const reached = bp.level >= t.level;
                  const nextReached = bp.level > t.level;
                  const isCurrent = bp.level === t.level;
                  const isMilestone = t.level === 25 || t.level === 50;

                  return `
                    <div id="bp-tier-col-${t.level}"
                         class="w-32 sm:w-36 shrink-0 h-full flex flex-col gap-2 rounded-2xl p-1.5 ${
                           isMilestone
                             ? 'bg-gradient-to-b from-amber-500/16 via-orange-500/10 to-rose-500/16 border border-amber-400/60'
                             : isCurrent
                               ? 'bg-sky-500/10 border border-sky-400/50'
                               : 'bg-slate-950/35 border border-slate-800/60'
                         }">

                      <!-- Top Level Node + Horizontal Progress Connector -->
                      <div class="h-9 shrink-0 relative flex items-center justify-center">
                        ${t.level > 1 ? `
                          <div class="absolute left-[-8px] right-1/2 top-1/2 -translate-y-1/2 h-1.5 rounded-l ${
                            reached ? 'bg-gradient-to-r from-amber-400 to-sky-400' : 'bg-slate-800'
                          }"></div>
                        ` : ''}
                        ${t.level < this.MAX_LEVEL ? `
                          <div class="absolute left-1/2 right-[-8px] top-1/2 -translate-y-1/2 h-1.5 rounded-r ${
                            nextReached ? 'bg-gradient-to-r from-sky-400 to-amber-400' : 'bg-slate-800'
                          }"></div>
                        ` : ''}

                        <div class="relative z-10 px-2.5 py-0.5 rounded-lg border-2 font-game text-[11px] font-bold flex items-center gap-1 ${
                          isMilestone
                            ? 'bg-gradient-to-r from-amber-500 to-rose-600 border-yellow-200 text-white shadow-[0_0_16px_rgba(250,204,21,0.55)]'
                            : isCurrent
                              ? 'bg-sky-500 border-sky-200 text-slate-950 shadow-[0_0_14px_rgba(56,189,248,0.6)]'
                              : reached
                                ? 'bg-sky-900/90 border-sky-400 text-sky-200'
                                : 'bg-slate-900 border-slate-700 text-slate-400'
                        }">
                          <span>LV.${t.level}</span>
                          ${isMilestone ? '<span>★</span>' : ''}
                        </div>
                      </div>

                      <!-- Free Track Card -->
                      <div class="flex-1 min-h-0 overflow-hidden">
                        ${this.renderRewardCell(t.level, 'free', t.free, false)}
                      </div>

                      <!-- VIP Track Card -->
                      <div class="flex-1 min-h-0 overflow-hidden">
                        ${this.renderRewardCell(t.level, 'vip', t.vip, !bp.vipUnlocked)}
                      </div>

                    </div>
                  `;
                }).join('')}
              </div>
            </div>

          </div>
        </div>

      </div>
    `;
  }
};