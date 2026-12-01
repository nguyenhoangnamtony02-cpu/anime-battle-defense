/* File: evo.js
   3-Column Evolution & Evo-Item Crafting UI:
   - Zero YEN requirement across all Craft & Evolution recipes
   - Nerfed Star & EXP requirements for smoother progression */

const EvoModule = {
  mode: 'unit', // 'unit' | 'item'
  selectedUid: null,
  selectedItemId: null,
  cinematic: null,
  cinematicTimers: [],

  // Craftable Evo Items (0 YEN + Nerfed Star Requirements)
  EVO_ITEMS: [
    {
      id: 'evo_gaku_ssj2',
      name: 'SSJ2 Awakening Core',
      rarity: 'Mythical',
      icon: '⚡',
      desc: 'Radiant Super Saiyan 2 aura relic required to evolve Common Gaku into Mythical Gaku SSJ2.',
      craftCost: {
        yen: 0,
        stars: { star_gold: 2, star_blue: 2, star_rainbow: 1 }
      }
    },
    {
      id: 'evo_enal_god',
      name: 'Thunder God Drum Core',
      rarity: 'Secret',
      icon: '🥁',
      desc: '200-Million-Volt Amaru Raijin relic required to evolve Mythical Enal into Secret Enal Thunder God.',
      craftCost: {
        yen: 0,
        stars: { star_gold: 3, star_purple: 3, star_rainbow: 2 }
      }
    }
  ],

  init() {
    this.ensureState();
    const list = this.getEvolvableUnits();
    if (list.length > 0 && !this.selectedUid) {
      this.selectedUid = list[0].uid;
    }
    if (!this.selectedItemId && this.EVO_ITEMS.length > 0) {
      this.selectedItemId = this.EVO_ITEMS[0].id;
    }
    console.log('[EvoModule] Ready');
  },

  ensureState() {
    if (!PlayerState.evoItems) PlayerState.evoItems = {};
    if (!PlayerState.stars) {
      PlayerState.stars = {
        star_green: 0,
        star_blue: 0,
        star_red: 0,
        star_purple: 0,
        star_gold: 0,
        star_rainbow: 0
      };
    }
  },

  getEvoItem(itemId) {
    return this.EVO_ITEMS.find(i => i.id === itemId) || this.EVO_ITEMS[0];
  },

  getOwnedEvoItemQty(itemId) {
    this.ensureState();
    return PlayerState.evoItems[itemId] || 0;
  },

  getStarMeta(starId) {
    if (typeof STAR_LIST !== 'undefined') {
      const found = STAR_LIST.find(s => s.id === starId);
      if (found) return found;
    }
    return { id: starId, name: starId, color: '#facc15' };
  },

  pickBetterStatRank(rankA, rankB) {
    if (typeof STAT_RANK_LIST === 'undefined') return rankA;
    const idxA = STAT_RANK_LIST.findIndex(r => r.rank === rankA);
    const idxB = STAT_RANK_LIST.findIndex(r => r.rank === rankB);
    return idxB > idxA ? rankB : rankA;
  },

  getEvolvableUnits() {
    return PlayerState.inventory
      .filter(inv => {
        const u = DataHelper.getUnit(inv.unitId);
        return u && u.canEvo;
      })
      .sort((a, b) => {
        const ua = DataHelper.getUnit(a.unitId);
        const ub = DataHelper.getUnit(b.unitId);
        const diff = DataHelper.getRarity(ub.rarity).order - DataHelper.getRarity(ua.rarity).order;
        if (diff !== 0) return diff;
        if (a.isEvo !== b.isEvo) return a.isEvo ? 1 : -1;
        return b.level - a.level;
      });
  },

  // Evolution Recipes (0 YEN + Nerfed Stars & EXP)
  getUnitEvoRecipe(unit) {
    if (!unit) return null;

    if (unit.id === 'u_c04') {
      return {
        evoItemId: 'evo_gaku_ssj2',
        evoItemQty: 1,
        yen: 0,
        exp: 3000,
        stars: { star_gold: 1, star_blue: 1 }
      };
    }

    if (unit.id === 'u_m03') {
      return {
        evoItemId: 'evo_enal_god',
        evoItemQty: 1,
        yen: 0,
        exp: 12000,
        stars: { star_gold: 2, star_purple: 2, star_rainbow: 1 }
      };
    }

    return null;
  },

  selectUnit(uid) {
    this.mode = 'unit';
    this.selectedUid = uid;
    this.refresh(true);
  },

  selectItem(itemId) {
    this.mode = 'item';
    this.selectedItemId = itemId;
    this.refresh(true);
  },

  canCraftItem(item) {
    this.ensureState();
    if (!item || !item.craftCost) return false;
    const yenReq = item.craftCost.yen || 0;
    if (yenReq > 0 && PlayerState.yen < yenReq) return false;
    const stars = item.craftCost.stars || {};
    for (const [starId, reqQty] of Object.entries(stars)) {
      if ((PlayerState.stars[starId] || 0) < reqQty) return false;
    }
    return true;
  },

  craftSelectedItem() {
    const item = this.getEvoItem(this.selectedItemId);
    if (!item) return;

    if (!this.canCraftItem(item)) {
      UI.showToast(`Not enough materials to craft ${item.name}!`, 'error');
      return;
    }

    const yenReq = item.craftCost.yen || 0;
    if (yenReq > 0) PlayerState.yen -= yenReq;
    Object.entries(item.craftCost.stars || {}).forEach(([starId, reqQty]) => {
      PlayerState.stars[starId] = Math.max(0, (PlayerState.stars[starId] || 0) - reqQty);
    });
    PlayerState.evoItems[item.id] = (PlayerState.evoItems[item.id] || 0) + 1;

    UI.showToast(`Crafted 1x ${item.name}!`, 'success');
    UI.renderHUD();
    this.refresh(true);
  },

  canEvolveUnit(invItem) {
    this.ensureState();
    if (!invItem || invItem.isEvo) return false;
    const unit = DataHelper.getUnit(invItem.unitId);
    if (!unit || !unit.canEvo) return false;

    const recipe = this.getUnitEvoRecipe(unit);
    if (!recipe) return false;
    if (this.getOwnedEvoItemQty(recipe.evoItemId) < recipe.evoItemQty) return false;
    if ((recipe.yen || 0) > 0 && PlayerState.yen < recipe.yen) return false;
    if ((recipe.exp || 0) > 0 && PlayerState.exp < recipe.exp) return false;
    for (const [starId, reqQty] of Object.entries(recipe.stars || {})) {
      if ((PlayerState.stars[starId] || 0) < reqQty) return false;
    }
    return true;
  },

  evolveSelectedUnit() {
    const invItem = PlayerState.inventory.find(i => i.uid === this.selectedUid);
    if (!invItem) return;
    const unit = DataHelper.getUnit(invItem.unitId);
    if (!unit || !unit.canEvo) return;

    if (invItem.isEvo) {
      UI.showToast(`${unit.name} is already Evolved!`, 'info');
      return;
    }

    if (!this.canEvolveUnit(invItem)) {
      UI.showToast(`Missing required Evolution materials for ${unit.name}!`, 'error');
      return;
    }

    const recipe = this.getUnitEvoRecipe(unit);
    const evoItem = this.getEvoItem(recipe.evoItemId);
    const starIds = Object.keys(recipe.stars || {});
    const oldRanks = { ...DataHelper.ensureUnitStatRanks(invItem) };
    const keptTraitId = invItem.traitId || 't_none';
    const keptLimitBreak = Math.max(0, Math.min(5, Number(invItem.limitBreak) || 0));

    if (typeof DataHelper.markUnitDiscovered === 'function') {
      DataHelper.markUnitDiscovered(unit.id);
      if (unit.evoTargetId) DataHelper.markUnitDiscovered(unit.evoTargetId);
    }

    PlayerState.evoItems[recipe.evoItemId] -= recipe.evoItemQty;
    if ((recipe.yen || 0) > 0) PlayerState.yen -= recipe.yen;
    if ((recipe.exp || 0) > 0) PlayerState.exp -= recipe.exp;
    Object.entries(recipe.stars || {}).forEach(([starId, reqQty]) => {
      PlayerState.stars[starId] = Math.max(0, (PlayerState.stars[starId] || 0) - reqQty);
    });

    if (unit.evoTargetId) {
      const targetUnit = DataHelper.getUnit(unit.evoTargetId);
      if (targetUnit) {
        const existingTarget = PlayerState.inventory.find(i => i.unitId === targetUnit.id && i.uid !== invItem.uid);

        if (existingTarget) {
          PlayerState.inventory = PlayerState.inventory.filter(i => i.uid !== invItem.uid);
          PlayerState.deck = PlayerState.deck.filter(uid => uid !== invItem.uid);
          if (Array.isArray(PlayerState.relicInventory)) {
            PlayerState.relicInventory.forEach(r => {
              if (r.equippedUnitUid === invItem.uid) r.equippedUnitUid = null;
            });
          }
          if (this.selectedUid === invItem.uid) {
            this.selectedUid = null;
          }

          // Inherit the highest Stat Rank per stat (existing vs newly evolved +1 tier)
          const existingRanks = { ...DataHelper.ensureUnitStatRanks(existingTarget) };
          const upgradedRanks = {
            hp: DataHelper.upgradeStatRank(oldRanks.hp),
            atk: DataHelper.upgradeStatRank(oldRanks.atk),
            range: DataHelper.upgradeStatRank(oldRanks.range)
          };
          const mergedRanks = {
            hp: this.pickBetterStatRank(existingRanks.hp, upgradedRanks.hp),
            atk: this.pickBetterStatRank(existingRanks.atk, upgradedRanks.atk),
            range: this.pickBetterStatRank(existingRanks.range, upgradedRanks.range)
          };
          const statsImproved =
            mergedRanks.hp !== existingRanks.hp ||
            mergedRanks.atk !== existingRanks.atk ||
            mergedRanks.range !== existingRanks.range;
          existingTarget.statRanks = mergedRanks;

          // Preserve the highest Limit Break star level when merging duplicate Evo
          const existingLb = Math.max(0, Math.min(5, Number(existingTarget.limitBreak) || 0));
          const mergedLb = Math.max(existingLb, keptLimitBreak);
          const lbImproved = mergedLb > existingLb;
          existingTarget.limitBreak = mergedLb;

          const maxPlus = typeof UserRank !== 'undefined' ? UserRank.getMaxPlusLevel(targetUnit.rarity) : 100;
          const currentPlus = existingTarget.plusLv || 0;
          if (currentPlus < maxPlus) {
            const plusGain = Math.min(25, maxPlus - currentPlus);
            existingTarget.plusLv = currentPlus + plusGain;

            if (typeof SaveManager !== 'undefined') SaveManager.saveToStorage();
            UI.renderHUD();
            this.startEvolutionCinematic({
              beforeUnit: unit,
              afterUnit: targetUnit,
              traitId: existingTarget.traitId || 't_none',
              evoItem,
              starIds,
              oldRanks: existingRanks,
              newRanks: mergedRanks,
              statsImproved,
              oldLimitBreak: existingLb,
              newLimitBreak: mergedLb,
              lbImproved,
              keptLimitBreak: mergedLb,
              isTransform: true,
              dupeMode: 'PLUS',
              plusGain,
              newLevelLabel: DataHelper.formatLevel(existingTarget)
            });
            return;
          } else {
            const tokenGain = RARITY_TOKEN_REWARD[targetUnit.rarity] || 100;
            PlayerState.tokens += tokenGain;

            if (typeof SaveManager !== 'undefined') SaveManager.saveToStorage();
            UI.renderHUD();
            this.startEvolutionCinematic({
              beforeUnit: unit,
              afterUnit: targetUnit,
              traitId: existingTarget.traitId || 't_none',
              evoItem,
              starIds,
              oldRanks: existingRanks,
              newRanks: mergedRanks,
              statsImproved,
              oldLimitBreak: existingLb,
              newLimitBreak: mergedLb,
              lbImproved,
              keptLimitBreak: mergedLb,
              isTransform: true,
              dupeMode: 'TOKEN',
              tokenGain,
              newLevelLabel: DataHelper.formatLevel(existingTarget)
            });
            return;
          }
        }

        const newRanks = {
          hp: DataHelper.upgradeStatRank(oldRanks.hp),
          atk: DataHelper.upgradeStatRank(oldRanks.atk),
          range: DataHelper.upgradeStatRank(oldRanks.range)
        };
        invItem.unitId = targetUnit.id;
        invItem.level = 1;
        invItem.plusLv = 0;
        invItem.isEvo = true;
        invItem.limitBreak = keptLimitBreak;
        invItem.statRanks = newRanks;

        if (typeof SaveManager !== 'undefined') SaveManager.saveToStorage();
        UI.renderHUD();
        this.startEvolutionCinematic({
          beforeUnit: unit,
          afterUnit: targetUnit,
          traitId: keptTraitId,
          evoItem,
          starIds,
          oldRanks,
          newRanks,
          keptLimitBreak,
          isTransform: true,
          dupeMode: 'NEW'
        });
        return;
      }
    }

    invItem.isEvo = true;
    invItem.limitBreak = keptLimitBreak;
    if (typeof SaveManager !== 'undefined') SaveManager.saveToStorage();
    UI.renderHUD();
    this.startEvolutionCinematic({
      beforeUnit: unit,
      afterUnit: unit,
      traitId: keptTraitId,
      evoItem,
      starIds,
      oldRanks,
      newRanks: oldRanks,
      keptLimitBreak,
      isTransform: false
    });
  },

  clearCinematicTimers() {
    this.cinematicTimers.forEach(t => clearTimeout(t));
    this.cinematicTimers = [];
  },

  startEvolutionCinematic(payload) {
    this.clearCinematicTimers();
    this.cinematic = {
      ...payload,
      phase: 'orbit',
      locked: true
    };
    this.refresh(true);

    this.cinematicTimers.push(setTimeout(() => {
      if (!this.cinematic) return;
      this.cinematic.phase = 'flash';
      this.refresh(true);
    }, 1850));

    this.cinematicTimers.push(setTimeout(() => {
      if (!this.cinematic) return;
      this.cinematic.phase = 'reveal';
      this.refresh(true);
    }, 2230));

    this.cinematicTimers.push(setTimeout(() => {
      if (!this.cinematic) return;
      this.cinematic.locked = false;
      const hint = document.getElementById('evo-cinematic-hint');
      if (hint) {
        hint.innerHTML = `
          <button onclick="EvoModule.closeCinematic()"
                  class="px-7 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-amber-300/80 text-amber-200 font-game text-sm uppercase tracking-widest shadow-lg transition animate-pulse cursor-pointer">
            Click anywhere to continue
          </button>
        `;
      }
    }, 3100));
  },

  closeCinematic() {
    if (!this.cinematic || this.cinematic.locked) return;
    const c = this.cinematic;
    const afterName = c.afterUnit ? c.afterUnit.name : 'Unit';
    const afterRarity = c.afterUnit ? c.afterUnit.rarity : '';
    this.clearCinematicTimers();
    this.cinematic = null;

    if (c.dupeMode === 'PLUS') {
      const rankNote = c.statsImproved ? ' & inherited better Stat Ranks!' : '!';
      UI.showToast(`Duplicate Evo: ${afterName} gained +${c.plusGain} (${c.newLevelLabel})${rankNote}`, 'success', 2400);
    } else if (c.dupeMode === 'TOKEN') {
      const rankNote = c.statsImproved ? ' & inherited better Stat Ranks!' : '!';
      UI.showToast(`Max +100 ${afterName} converted into +${c.tokenGain.toLocaleString()} Dupe Tokens${rankNote}`, 'warn', 2400);
    } else {
      UI.showToast(`Evolution Complete: ${afterName} (${afterRarity})!`, 'success', 2200);
    }
    this.refresh(true);
  },

  renderCinematicOverlay() {
    const c = this.cinematic;
    if (!c) return '';

    const afterR = DataHelper.getRarity(c.afterUnit.rarity);
    const trait = DataHelper.getTrait(c.traitId);

    if (c.phase === 'orbit' || c.phase === 'flash') {
      const orbitEntries = [];
      if (c.evoItem) {
        orbitEntries.push({ type: 'evo', item: c.evoItem });
        orbitEntries.push({ type: 'evo', item: c.evoItem });
      }
      (c.starIds || []).forEach(sid => {
        orbitEntries.push({ type: 'star', id: sid });
        orbitEntries.push({ type: 'star', id: sid });
      });
      if (orbitEntries.length === 0) {
        orbitEntries.push({ type: 'star', id: 'star_gold' }, { type: 'star', id: 'star_rainbow' });
      }

      const radius = 148;
      const orbitingHTML = orbitEntries.map((entry, i) => {
        const angle = (i / orbitEntries.length) * Math.PI * 2;
        const ox = Math.round(Math.cos(angle) * radius);
        const oy = Math.round(Math.sin(angle) * radius);
        const iconHTML = entry.type === 'evo'
          ? AvatarHelper.renderEvoItemIcon(entry.item, 'w-12 h-12', 'text-3xl')
          : AvatarHelper.renderCurrencyIcon(entry.id, 'w-11 h-11', '⭐');

        return `
          <div class="absolute top-1/2 left-1/2"
               style="transform: translate(calc(-50% + ${ox}px), calc(-50% + ${oy}px));">
            <div class="evo-orbit-item w-16 h-16 rounded-2xl bg-slate-950/90 border-2 border-amber-300/80 shadow-[0_0_24px_rgba(250,204,21,0.85)] flex items-center justify-center p-1.5">
              ${iconHTML}
            </div>
          </div>
        `;
      }).join('');

      return `
        <div class="fixed inset-0 z-50 bg-slate-950 flex flex-col items-center justify-center p-6 overflow-hidden"
             style="background: radial-gradient(circle, rgba(250,204,21,0.32) 0%, rgba(14,165,233,0.22) 38%, rgba(2,6,23,0.98) 78%);">

          <div class="sunburst-spin fixed w-[620px] h-[620px] rounded-full pointer-events-none opacity-25"
               style="background: repeating-conic-gradient(from 0deg, #facc15 0deg 10deg, transparent 10deg 24deg);"></div>

          <div class="relative z-10 flex flex-col items-center ${c.phase === 'flash' ? 'evo-stage-shake' : ''}">
            <div class="px-4 py-1 rounded-full bg-slate-950/85 border border-amber-400/70 text-amber-300 text-xs font-extrabold uppercase tracking-[0.25em] mb-6 animate-pulse">
              EVOLVING ${c.beforeUnit.name.toUpperCase()}...
            </div>

            <div class="relative w-80 h-80 flex items-center justify-center">
              <div class="evo-orbit-ring absolute inset-0 rounded-full border-2 border-dashed border-amber-300/50 shadow-[0_0_45px_rgba(250,204,21,0.35)]">
                ${orbitingHTML}
              </div>

              <div class="absolute w-44 h-44 rounded-full bg-amber-400/20 blur-2xl animate-pulse"></div>

              <div class="relative z-20 drop-shadow-[0_0_28px_rgba(250,204,21,0.75)]">
                ${AvatarHelper.renderImg(c.beforeUnit, 'unit', 'w-40 h-40', c.traitId)}
              </div>
            </div>

            <div class="mt-6 text-xs font-extrabold uppercase tracking-widest text-sky-300/90 animate-pulse">
              Absorbing Evolution Power...
            </div>
          </div>

          ${c.phase === 'flash' ? `
            <div class="evo-flash-in fixed inset-0 z-50 pointer-events-none"
                 style="background: radial-gradient(circle, #ffffff 0%, #fef9c3 48%, #ffffff 100%);"></div>
          ` : ''}
        </div>
      `;
    }

    const sparks = Array.from({ length: 24 }, (_, i) => {
      const angle = (i / 24) * Math.PI * 2;
      const dist = 160 + (i % 4) * 65;
      const tx = Math.round(Math.cos(angle) * dist);
      const ty = Math.round(Math.sin(angle) * dist);
      const col = i % 2 === 0 ? '#facc15' : '#38bdf8';
      return `<span class="spark-particle absolute w-3.5 h-3.5 rounded-full pointer-events-none"
                    style="background: ${col}; box-shadow: 0 0 16px ${col}; --tx: ${tx}px; --ty: ${ty}px;"></span>`;
    }).join('');

    const booms = [
      { left: '28%', top: '32%', size: 110, color: '#facc15', delay: '0s',    dur: '0.95s' },
      { left: '72%', top: '30%', size: 120, color: '#38bdf8', delay: '0.22s', dur: '1.05s' },
      { left: '24%', top: '62%', size: 105, color: '#f97316', delay: '0.45s', dur: '0.9s'  },
      { left: '76%', top: '60%', size: 115, color: '#fde047', delay: '0.65s', dur: '1.0s'  },
      { left: '50%', top: '22%', size: 130, color: '#ffffff', delay: '0.15s', dur: '1.1s'  },
      { left: '38%', top: '72%', size: 95,  color: '#38bdf8', delay: '0.8s',  dur: '0.95s' },
      { left: '64%', top: '70%', size: 100, color: '#fb923c', delay: '0.35s', dur: '0.88s' }
    ].map(b => `
      <div class="evo-boom-burst fixed pointer-events-none rounded-full"
           style="left: ${b.left}; top: ${b.top}; width: ${b.size}px; height: ${b.size}px; --delay: ${b.delay}; --dur: ${b.dur};
                  background: radial-gradient(circle, #ffffff 0%, ${b.color} 45%, transparent 75%);
                  box-shadow: 0 0 38px ${b.color};"></div>
    `).join('');

    return `
      <div onclick="EvoModule.closeCinematic()"
           class="fixed inset-0 z-50 bg-slate-950 flex flex-col items-center justify-center p-6 cursor-pointer overflow-hidden"
           style="background: radial-gradient(circle, rgba(249,115,22,0.52) 0%, rgba(250,204,21,0.28) 32%, rgba(2,6,23,0.98) 78%);">

        <div class="evo-stage-shake relative w-full h-full flex flex-col items-center justify-center">

          <div class="sunburst-spin fixed w-[820px] h-[820px] rounded-full pointer-events-none opacity-30"
               style="background: repeating-conic-gradient(from 0deg, ${afterR.color} 0deg 10deg, transparent 10deg 24deg);"></div>

          <div class="shockwave-ring fixed w-44 h-44 rounded-full pointer-events-none"
               style="border: 12px solid #facc15; box-shadow: 0 0 44px #facc15;"></div>
          <div class="shockwave-ring fixed w-44 h-44 rounded-full pointer-events-none"
               style="border: 8px solid #38bdf8; box-shadow: 0 0 38px #38bdf8; animation-delay: 0.14s;"></div>
          <div class="shockwave-ring fixed w-44 h-44 rounded-full pointer-events-none"
               style="border: 6px solid #ffffff; animation-delay: 0.28s;"></div>

          <div class="fixed inset-0 flex items-center justify-center pointer-events-none">
            ${sparks}
          </div>
          ${booms}

          <div class="evo-reveal-unit flex flex-col items-center text-center max-w-lg relative z-20">
            <div class="px-5 py-1 rounded-full text-xs font-extrabold uppercase tracking-[0.25em] mb-3 border shadow-lg"
                 style="color: ${afterR.color}; border-color: ${afterR.border}; background: rgba(2,6,23,0.85)">
              EVOLUTION COMPLETE • ${c.afterUnit.rarity.toUpperCase()}
            </div>

            <div class="my-2 relative flex items-center justify-center">
              <div class="absolute w-52 h-52 rounded-full blur-2xl opacity-60 animate-pulse"
                   style="background: radial-gradient(circle, #fef08a 0%, ${afterR.color} 55%, transparent 75%);"></div>
              <div class="relative z-10 drop-shadow-[0_0_32px_rgba(250,204,21,0.9)]">
                ${AvatarHelper.renderImg(c.afterUnit, 'unit', 'w-48 h-48', c.traitId)}
              </div>
            </div>

            <div class="font-game text-5xl sm:text-6xl font-bold italic uppercase tracking-wider drop-shadow-[0_0_32px_rgba(250,204,21,0.85)]"
                 style="color: ${afterR.color}">
              ${c.afterUnit.name}
            </div>

            <div class="mt-3 bg-slate-950/85 border rounded-2xl px-5 py-3 shadow-2xl flex flex-col gap-1.5 text-xs font-bold"
                 style="border-color: ${afterR.border}">
              ${c.dupeMode === 'PLUS' ? `
                <div class="flex flex-wrap items-center justify-center gap-2">
                  <span class="px-2.5 py-0.5 rounded-lg bg-sky-500/20 border border-sky-400/70 text-sky-300 font-extrabold">
                    DUPLICATE MERGE • +${c.plusGain}
                  </span>
                  <span class="px-2.5 py-0.5 rounded-lg bg-slate-900 border border-amber-400/60 text-amber-300 font-extrabold">
                    ${c.newLevelLabel}
                  </span>
                </div>
                <div class="text-emerald-400 text-xs font-extrabold">+${c.plusGain * 10}% Bonus ATK Added!</div>
                ${c.statsImproved ? `
                  <div class="flex flex-wrap items-center justify-center gap-2 text-[11px] font-extrabold mt-0.5">
                    <span class="text-emerald-400">HP: ${c.oldRanks.hp} → ${c.newRanks.hp}</span>
                    <span class="text-slate-500">•</span>
                    <span class="text-rose-400">ATK: ${c.oldRanks.atk} → ${c.newRanks.atk}</span>
                    <span class="text-slate-500">•</span>
                    <span class="text-sky-400">RNG: ${c.oldRanks.range} → ${c.newRanks.range}</span>
                  </div>
                ` : ''}
                ${c.lbImproved ? `
                  <div class="text-yellow-300 text-[11px] font-extrabold mt-0.5">★ Limit Break Inherited: ${c.oldLimitBreak}★ → ${c.newLimitBreak}★</div>
                ` : ''}
              ` : c.dupeMode === 'TOKEN' ? `
                <div class="flex flex-wrap items-center justify-center gap-2">
                  <span class="px-2.5 py-0.5 rounded-lg bg-amber-500/20 border border-amber-400/70 text-amber-300 font-extrabold">
                    ALREADY MAX +100
                  </span>
                  <span class="px-2.5 py-0.5 rounded-lg bg-cyan-500/20 border border-cyan-400/70 text-cyan-300 font-extrabold">
                    +${c.tokenGain.toLocaleString()} DUPE TOKENS
                  </span>
                </div>
                <div class="text-slate-300 text-[11px] font-bold">Converted into Dupe Tokens automatically!</div>
                ${c.statsImproved ? `
                  <div class="flex flex-wrap items-center justify-center gap-2 text-[11px] font-extrabold mt-0.5">
                    <span class="text-emerald-400">HP: ${c.oldRanks.hp} → ${c.newRanks.hp}</span>
                    <span class="text-slate-500">•</span>
                    <span class="text-rose-400">ATK: ${c.oldRanks.atk} → ${c.newRanks.atk}</span>
                    <span class="text-slate-500">•</span>
                    <span class="text-sky-400">RNG: ${c.oldRanks.range} → ${c.newRanks.range}</span>
                  </div>
                ` : ''}
                ${c.lbImproved ? `
                  <div class="text-yellow-300 text-[11px] font-extrabold mt-0.5">★ Limit Break Inherited: ${c.oldLimitBreak}★ → ${c.newLimitBreak}★</div>
                ` : ''}
              ` : `
                <div class="flex flex-wrap items-center justify-center gap-2">
                  <span class="px-2.5 py-0.5 rounded-lg bg-slate-900 border border-sky-400/50 text-sky-300">Lv.1</span>
                  <span class="px-2.5 py-0.5 rounded-lg bg-slate-900 border border-slate-700" style="color: ${trait.color}">
                    Trait Kept: ${trait.name}
                  </span>
                  ${c.keptLimitBreak > 0 ? `
                    <span class="px-2.5 py-0.5 rounded-lg bg-yellow-500/20 border border-yellow-400/60 text-yellow-300 font-extrabold">
                      ★ ${c.keptLimitBreak}★ Kept
                    </span>
                  ` : ''}
                </div>
                ${c.isTransform ? `
                  <div class="flex flex-wrap items-center justify-center gap-2 text-[11px] font-extrabold mt-0.5">
                    <span class="text-emerald-400">HP: ${c.oldRanks.hp} → ${c.newRanks.hp}</span>
                    <span class="text-slate-500">•</span>
                    <span class="text-rose-400">ATK: ${c.oldRanks.atk} → ${c.newRanks.atk}</span>
                    <span class="text-slate-500">•</span>
                    <span class="text-sky-400">RNG: ${c.oldRanks.range} → ${c.newRanks.range}</span>
                  </div>
                ` : `
                  <div class="text-emerald-400 text-xs font-extrabold">+35% Base HP &amp; ATK Awakened!</div>
                `}
              `}
            </div>

            <div id="evo-cinematic-hint" class="mt-6 min-h-[44px] flex items-center justify-center">
              ${c.locked ? `
                <span class="text-xs font-extrabold uppercase tracking-widest text-amber-200/85">
                  Mythical Power Awakened...
                </span>
              ` : `
                <button onclick="EvoModule.closeCinematic()"
                        class="px-7 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-amber-300/80 text-amber-200 font-game text-sm uppercase tracking-widest shadow-lg transition animate-pulse cursor-pointer">
                  Click anywhere to continue
                </button>
              `}
            </div>
          </div>
        </div>

        <div class="evo-flash-out fixed inset-0 z-50 pointer-events-none"
             style="background: radial-gradient(circle, #ffffff 0%, #fef9c3 55%, #ffffff 100%);"></div>
      </div>
    `;
  },

  refresh(preserveScroll = true) {
    const container = document.getElementById('app-content');
    if (!container || UI.currentTab !== 'evo') return;

    const scrollIds = ['evo-unit-scroll', 'evo-item-scroll', 'evo-req-scroll', 'evo-center-bot-scroll'];
    const saved = {};
    if (preserveScroll) {
      scrollIds.forEach(id => {
        const el = document.getElementById(id);
        if (el) saved[id] = el.scrollTop;
      });
    }

    container.innerHTML = UI.renderUpgradeHub('evo');

    if (preserveScroll) {
      scrollIds.forEach(id => {
        const el = document.getElementById(id);
        if (el && saved[id] > 0) el.scrollTop = saved[id];
      });
    }
  },

  renderCenterTop(invItem, unit) {
    if (this.mode === 'item') {
      const item = this.getEvoItem(this.selectedItemId);
      const r = DataHelper.getRarity(item.rarity);
      const owned = this.getOwnedEvoItemQty(item.id);

      return `
        <div class="neon-panel neon-panel-amber rounded-2xl p-4 flex flex-col justify-between shrink-0 relative overflow-hidden"
             style="background: linear-gradient(135deg, ${r.bg} 0%, rgba(7,13,34,0.95) 75%); border-color: ${r.border}; box-shadow: 0 0 22px ${r.border}33">
          <div class="flex items-center justify-between gap-2 mb-2">
            <span class="text-[10px] font-extrabold uppercase tracking-widest text-amber-300">
              Evo Material (Craft Mode)
            </span>
            ${invItem ? `
              <button onclick="EvoModule.selectUnit('${invItem.uid}')"
                      class="px-2.5 py-1 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-slate-600 text-[10px] font-extrabold text-sky-300 uppercase transition">
                &lt; Back to Unit
              </button>
            ` : ''}
          </div>

          <div class="flex items-center gap-4 py-1">
            <div class="w-24 h-24 rounded-2xl neon-box flex items-center justify-center p-2 shrink-0"
                 style="border-color: ${r.border}; box-shadow: 0 0 18px ${r.border}44">
              ${AvatarHelper.renderEvoItemIcon(item, 'w-20 h-20', 'text-5xl')}
            </div>
            <div class="min-w-0 flex-1">
              <span class="inline-block px-2 py-0.5 rounded text-[10px] font-extrabold uppercase"
                    style="background: ${r.bg}; color: ${r.color}; border: 1px solid ${r.border}">
                ${item.rarity} Evo Item
              </span>
              <div class="font-game text-2xl font-bold text-white truncate mt-1">${item.name}</div>
              <div class="text-xs font-extrabold text-amber-300 mt-0.5">
                Owned: x${owned.toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      `;
    }

    if (!invItem || !unit) {
      return `
        <div class="neon-panel neon-panel-amber rounded-2xl p-6 flex items-center justify-center text-slate-400 text-sm font-bold shrink-0">
          Select an evolvable unit on the left
        </div>
      `;
    }

    const targetUnit = unit.evoTargetId ? DataHelper.getUnit(unit.evoTargetId) : null;
    const r = DataHelper.getRarity(targetUnit ? targetUnit.rarity : unit.rarity);
    return `
      <div class="neon-panel neon-panel-amber rounded-2xl p-4 flex flex-col justify-between shrink-0 relative overflow-hidden"
           style="background: linear-gradient(135deg, ${r.bg} 0%, rgba(7,13,34,0.95) 75%); border-color: ${r.border}; box-shadow: 0 0 22px ${r.border}33">
        <div class="flex items-center justify-between gap-2 mb-2">
          <span class="text-[10px] font-extrabold uppercase tracking-widest text-amber-200/90">Unit Evolution</span>
          <span class="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase border ${
            invItem.isEvo
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/60'
              : 'bg-amber-500/20 text-amber-300 border-amber-400/60'
          }">
            ${invItem.isEvo ? 'AWAKENED (EVO)' : targetUnit ? `ASCEND → ${targetUnit.rarity.toUpperCase()}` : 'READY TO EVO'}
          </span>
        </div>

        <div class="flex items-center justify-around gap-3 py-1">
          <div class="flex flex-col items-center text-center">
            ${AvatarHelper.renderImg(unit, 'unit', 'w-24 h-24', invItem.traitId)}
            <div class="font-game text-base font-bold text-white mt-1 leading-tight">${unit.name}</div>
            <div class="text-[10px] font-bold text-slate-300">${DataHelper.formatLevel(invItem)}</div>
          </div>

          <div class="flex flex-col items-center gap-1">
            <span class="font-game text-2xl text-amber-300 drop-shadow-[0_0_10px_rgba(250,204,21,0.7)]">➔</span>
            <span class="text-[9px] font-extrabold uppercase text-amber-200">${targetUnit ? `${targetUnit.rarity} +1 Rank` : '+35% Power'}</span>
          </div>

          <div class="flex flex-col items-center text-center">
            <div class="relative">
              ${AvatarHelper.renderImg(targetUnit || unit, 'unit', 'w-24 h-24 drop-shadow-[0_0_16px_rgba(250,204,21,0.7)]', invItem.traitId)}
            </div>
            <div class="font-game text-base font-bold text-amber-300 mt-1 leading-tight">${targetUnit ? targetUnit.name : `${unit.name} (Evo)`}</div>
            <div class="text-[10px] font-extrabold text-emerald-400">${targetUnit ? `${targetUnit.rarity} • Lv.1` : 'Awakened Form'}</div>
          </div>
        </div>
      </div>
    `;
  },

  renderCenterBottom(invItem, unit) {
    if (this.mode === 'item') {
      const item = this.getEvoItem(this.selectedItemId);
      const users = UNIT_LIST.filter(u => u.canEvo && this.getUnitEvoRecipe(u).evoItemId === item.id);

      return `
        <div id="evo-center-bot-scroll" class="flex-1 neon-panel neon-panel-amber rounded-2xl p-4 flex flex-col gap-3 min-h-0 overflow-y-auto">
          <div class="font-game text-sm uppercase tracking-wider text-white neon-title pb-2 border-b border-amber-400/20">
            Evo Material Info
          </div>

          <div class="neon-box rounded-xl p-3.5 text-xs font-bold text-slate-300 leading-relaxed">
            ${item.desc}
          </div>

          <div>
            <div class="text-[10px] font-extrabold uppercase tracking-wider text-amber-300/80 mb-2">
              Used to Evolve Units (${users.length})
            </div>
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
              ${users.map(u => {
                const ur = DataHelper.getRarity(u.rarity);
                return `
                  <div class="neon-box rounded-xl p-2 flex items-center gap-2 border" style="border-color: ${ur.border}66">
                    ${AvatarHelper.renderImg(u, 'unit', 'w-10 h-10 shrink-0')}
                    <div class="min-w-0">
                      <div class="text-[11px] font-extrabold text-white truncate">${u.name}</div>
                      <div class="text-[9px] font-bold" style="color: ${ur.color}">${u.rarity}</div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      `;
    }

    if (!invItem || !unit) {
      return `
        <div class="flex-1 neon-panel neon-panel-amber rounded-2xl p-5 flex items-center justify-center text-slate-400 text-xs font-bold">
          Post-Evolution power details will appear here.
        </div>
      `;
    }

    const targetUnit = unit.evoTargetId ? DataHelper.getUnit(unit.evoTargetId) : null;
    const existingTarget = targetUnit
      ? PlayerState.inventory.find(i => i.unitId === targetUnit.id && i.uid !== invItem.uid)
      : null;
    const maxPlus = (typeof UserRank !== 'undefined' && targetUnit) ? UserRank.getMaxPlusLevel(targetUnit.rarity) : 100;
    const existingPlus = existingTarget ? (existingTarget.plusLv || 0) : 0;
    const dupeTokenReward = targetUnit ? (RARITY_TOKEN_REWARD[targetUnit.rarity] || 100) : 0;
    const oldRanks = DataHelper.ensureUnitStatRanks(invItem);
    const keptLb = Math.max(0, Math.min(5, Number(invItem.limitBreak) || 0));
    const existingLb = existingTarget ? Math.max(0, Math.min(5, Number(existingTarget.limitBreak) || 0)) : 0;
    const mergedLb = Math.max(existingLb, keptLb);
    const beforeStats = DataHelper.getUnitStats({ ...invItem, isEvo: false });

    let afterStats;
    let upgradedRanks = null;
    let existingRanks = null;
    let mergedRanks = null;
    let hasRankUpgrade = false;
    if (targetUnit) {
      upgradedRanks = {
        hp: DataHelper.upgradeStatRank(oldRanks.hp),
        atk: DataHelper.upgradeStatRank(oldRanks.atk),
        range: DataHelper.upgradeStatRank(oldRanks.range)
      };
      if (existingTarget) {
        existingRanks = DataHelper.ensureUnitStatRanks(existingTarget);
        mergedRanks = {
          hp: this.pickBetterStatRank(existingRanks.hp, upgradedRanks.hp),
          atk: this.pickBetterStatRank(existingRanks.atk, upgradedRanks.atk),
          range: this.pickBetterStatRank(existingRanks.range, upgradedRanks.range)
        };
        hasRankUpgrade =
          mergedRanks.hp !== existingRanks.hp ||
          mergedRanks.atk !== existingRanks.atk ||
          mergedRanks.range !== existingRanks.range;
      }
      afterStats = DataHelper.getUnitStats({
        ...invItem,
        unitId: targetUnit.id,
        level: 1,
        plusLv: 0,
        isEvo: true,
        limitBreak: existingTarget ? mergedLb : keptLb,
        statRanks: mergedRanks || upgradedRanks
      });
    } else {
      afterStats = DataHelper.getUnitStats({ ...invItem, isEvo: true });
    }

    const hpGain = afterStats.hp - beforeStats.hp;
    const atkGain = afterStats.atk - beforeStats.atk;

    return `
      <div id="evo-center-bot-scroll" class="flex-1 neon-panel neon-panel-amber rounded-2xl p-4 flex flex-col gap-3 min-h-0 overflow-y-auto">
        <div class="flex items-center justify-between pb-2 border-b border-amber-400/20">
          <span class="font-game text-sm uppercase tracking-wider text-white neon-title">Post-Evolution Power</span>
          <span class="text-[10px] font-extrabold uppercase text-emerald-400">
            ${targetUnit ? `${targetUnit.rarity} Transformation` : '+35% Base HP & ATK'}
          </span>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="neon-box rounded-xl p-3">
            <div class="text-[10px] font-extrabold uppercase text-slate-400 mb-1">Max HP</div>
            <div class="flex items-baseline gap-1.5 flex-wrap">
              <span class="text-xs font-bold text-slate-400">${beforeStats.hp.toLocaleString()}</span>
              <span class="text-amber-300 font-bold">→</span>
              <span class="text-base font-extrabold text-emerald-400">${afterStats.hp.toLocaleString()}</span>
            </div>
            <div class="text-[10px] font-extrabold text-emerald-300 mt-0.5">+${hpGain.toLocaleString()} HP</div>
          </div>

          <div class="neon-box rounded-xl p-3">
            <div class="text-[10px] font-extrabold uppercase text-slate-400 mb-1">ATK Power</div>
            <div class="flex items-baseline gap-1.5 flex-wrap">
              <span class="text-xs font-bold text-slate-400">${beforeStats.atk.toLocaleString()}</span>
              <span class="text-amber-300 font-bold">→</span>
              <span class="text-base font-extrabold text-rose-400">${afterStats.atk.toLocaleString()}</span>
            </div>
            <div class="text-[10px] font-extrabold text-rose-300 mt-0.5">+${atkGain.toLocaleString()} ATK</div>
          </div>
        </div>

        <div class="neon-box rounded-xl p-3 flex flex-col gap-1.5 text-xs">
          <div class="text-[10px] font-extrabold uppercase tracking-wider text-amber-300">Awakening Effects</div>
          ${targetUnit ? (existingTarget ? (existingPlus < maxPlus ? `
            <div class="text-sky-300 font-bold">• You already own <span class="text-orange-400">${targetUnit.name}</span> (${DataHelper.formatLevel(existingTarget)}).</div>
            <div class="text-emerald-300 font-bold">• Evolving again merges into your existing unit for <span class="text-amber-300">+${Math.min(25, maxPlus - existingPlus)}</span> (up to +${maxPlus})!</div>
            ${hasRankUpgrade ? `
              <div class="text-amber-200 font-bold">• Inherits better Stat Ranks: HP <span class="text-emerald-300">${existingRanks.hp}→${mergedRanks.hp}</span> • ATK <span class="text-rose-300">${existingRanks.atk}→${mergedRanks.atk}</span> • RNG <span class="text-sky-300">${existingRanks.range}→${mergedRanks.range}</span>.</div>
            ` : `
              <div class="text-slate-300 font-bold">• Keeps your existing unit's highest Stat Ranks (never downgrades).</div>
            `}
          ` : `
            <div class="text-amber-300 font-bold">• Your <span class="text-orange-400">${targetUnit.name}</span> is already at <span class="text-white">MAX +${maxPlus}</span>!</div>
            <div class="text-cyan-300 font-bold">• Evolving again automatically converts into <span class="text-amber-300">+${dupeTokenReward.toLocaleString()} Dupe Tokens</span>!</div>
            ${hasRankUpgrade ? `
              <div class="text-amber-200 font-bold">• Inherits better Stat Ranks: HP <span class="text-emerald-300">${existingRanks.hp}→${mergedRanks.hp}</span> • ATK <span class="text-rose-300">${existingRanks.atk}→${mergedRanks.atk}</span> • RNG <span class="text-sky-300">${existingRanks.range}→${mergedRanks.range}</span>.</div>
            ` : `
              <div class="text-slate-300 font-bold">• Keeps your existing unit's highest Stat Ranks (never downgrades).</div>
            `}
          `) : `
            <div class="text-slate-200 font-bold">• Transforms into exclusive <span class="text-orange-400">${targetUnit.name} (${targetUnit.rarity})</span> — cannot be rolled in Summon!</div>
            <div class="text-slate-200 font-bold">• Resets to <span class="text-sky-300">Lv.1</span> (no +1 dupe bonus), <span class="text-fuchsia-300">keeps current Trait</span> &amp; <span class="text-yellow-300">keeps ${keptLb}★ Limit Break</span>.</div>
            <div class="text-slate-200 font-bold">• Upgrades all Stat Ranks by <span class="text-amber-300">+1 Tier</span>: HP <span class="text-emerald-300">${oldRanks.hp}→${upgradedRanks.hp}</span> • ATK <span class="text-rose-300">${oldRanks.atk}→${upgradedRanks.atk}</span> • RNG <span class="text-sky-300">${oldRanks.range}→${upgradedRanks.range}</span>.</div>
          `) : `
            <div class="text-slate-200 font-bold">• Permanently grants <span class="text-emerald-400">+35% HP</span> and <span class="text-rose-400">+35% ATK</span> (stacks with Level, Trait &amp; Potential Ranks).</div>
            <div class="text-slate-200 font-bold">• Unlocks the <span class="text-amber-300">${unit.name} (Evo)</span> awakened title across all game modes.</div>
          `}
        </div>
      </div>
    `;
  },

  renderRightPanel(invItem, unit) {
    this.ensureState();

    // CRAFT MODE
    if (this.mode === 'item') {
      const item = this.getEvoItem(this.selectedItemId);
      const canCraft = this.canCraftItem(item);
      const stars = item.craftCost.stars || {};
      const yenCost = item.craftCost.yen || 0;
      const hasYen = PlayerState.yen >= yenCost;

      return `
        <div class="h-full neon-panel neon-panel-cyan rounded-2xl p-4 flex flex-col justify-between gap-3 min-h-0">
          <div class="flex flex-col min-h-0 flex-1">
            <div class="pb-2 mb-3 border-b border-cyan-400/20 shrink-0">
              <div class="font-game text-sm uppercase tracking-wider text-white neon-title">Craft Requirements</div>
              <div class="text-[10px] font-bold text-cyan-300 mt-0.5">Craft: ${item.name}</div>
            </div>

            <div id="evo-req-scroll" class="flex-1 overflow-y-auto pr-1 flex flex-col gap-2">
              ${Object.entries(stars).map(([starId, reqQty]) => {
                const sm = this.getStarMeta(starId);
                const owned = PlayerState.stars[starId] || 0;
                const ok = owned >= reqQty;
                return `
                  <div class="neon-box rounded-xl p-2.5 flex items-center justify-between gap-2 border ${ok ? 'border-emerald-500/40' : 'border-rose-500/40'}">
                    <div class="flex items-center gap-2 min-w-0">
                      ${AvatarHelper.renderCurrencyIcon(starId, 'w-7 h-7', '⭐')}
                      <div class="min-w-0">
                        <div class="text-xs font-extrabold truncate" style="color: ${sm.color}">${sm.name}</div>
                        <div class="text-[10px] font-bold text-slate-400">Challenge Star</div>
                      </div>
                    </div>
                    <span class="text-xs font-extrabold shrink-0 ${ok ? 'text-emerald-400' : 'text-rose-400'}">
                      ${owned} / ${reqQty}
                    </span>
                  </div>
                `;
              }).join('')}

              ${yenCost > 0 ? `
                <div class="neon-box rounded-xl p-2.5 flex items-center justify-between gap-2 border ${hasYen ? 'border-emerald-500/40' : 'border-rose-500/40'}">
                  <div class="flex items-center gap-2 min-w-0">
                    ${AvatarHelper.renderCurrencyIcon('yen', 'w-7 h-7', '💴')}
                    <div class="min-w-0">
                      <div class="text-xs font-extrabold text-amber-300">YEN</div>
                      <div class="text-[10px] font-bold text-slate-400">Craft Fee</div>
                    </div>
                  </div>
                  <span class="text-xs font-extrabold shrink-0 ${hasYen ? 'text-emerald-400' : 'text-rose-400'}">
                    ${yenCost.toLocaleString()}
                  </span>
                </div>
              ` : ''}
            </div>
          </div>

          <div class="pt-3 border-t border-cyan-400/20 shrink-0">
            <button onclick="EvoModule.craftSelectedItem()"
                    ${!canCraft ? 'disabled' : ''}
                    class="w-full py-3.5 rounded-xl font-game text-sm uppercase tracking-wider font-bold border transition ${
                      canCraft
                        ? 'bg-gradient-to-r from-cyan-500 to-sky-600 hover:brightness-110 text-white border-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.45)]'
                        : 'bg-slate-900/85 text-slate-500 border-slate-700 cursor-not-allowed'
                    }">
              CRAFT ${item.name}
            </button>
          </div>
        </div>
      `;
    }

    // UNIT MODE
    if (!invItem || !unit) {
      return `
        <div class="h-full neon-panel neon-panel-amber rounded-2xl p-5 flex items-center justify-center text-slate-400 text-xs font-bold">
          Select a Unit to view Evolution requirements.
        </div>
      `;
    }

    const recipe = this.getUnitEvoRecipe(unit);
    const evoItem = this.getEvoItem(recipe.evoItemId);
    const evoItemOwned = this.getOwnedEvoItemQty(evoItem.id);
    const evoItemOk = evoItemOwned >= recipe.evoItemQty;
    const yenCost = recipe.yen || 0;
    const expCost = recipe.exp || 0;
    const hasYen = PlayerState.yen >= yenCost;
    const hasExp = PlayerState.exp >= expCost;
    const canEvo = this.canEvolveUnit(invItem);

    return `
      <div class="h-full neon-panel neon-panel-amber rounded-2xl p-4 flex flex-col justify-between gap-3 min-h-0">
        <div class="flex flex-col min-h-0 flex-1">
          <div class="pb-2 mb-3 border-b border-amber-400/20 shrink-0">
            <div class="font-game text-sm uppercase tracking-wider text-white neon-title">Evolution Requirements</div>
            <div class="text-[10px] font-bold text-amber-300 mt-0.5">Click an Evo Item to switch to Craft</div>
          </div>

          <div id="evo-req-scroll" class="flex-1 overflow-y-auto pr-1 flex flex-col gap-2">
            <button type="button" onclick="EvoModule.selectItem('${evoItem.id}')"
                    class="w-full text-left neon-box rounded-xl p-2.5 flex items-center justify-between gap-2 border transition hover:brightness-125 ${
                      evoItemOk ? 'border-emerald-500/60' : 'border-amber-400/70'
                    }">
              <div class="flex items-center gap-2 min-w-0">
                <span class="w-9 h-9 rounded-lg bg-slate-900 border border-amber-400/50 flex items-center justify-center p-1 shrink-0">
                  ${AvatarHelper.renderEvoItemIcon(evoItem, 'w-7 h-7', 'text-lg')}
                </span>
                <div class="min-w-0">
                  <div class="text-xs font-extrabold text-amber-200 truncate">${evoItem.name}</div>
                  <div class="text-[9px] font-extrabold text-cyan-300 uppercase">Click to Craft &gt;</div>
                </div>
              </div>
              <span class="text-xs font-extrabold shrink-0 ${evoItemOk ? 'text-emerald-400' : 'text-rose-400'}">
                ${evoItemOwned} / ${recipe.evoItemQty}
              </span>
            </button>

            ${Object.entries(recipe.stars || {}).map(([starId, reqQty]) => {
              const sm = this.getStarMeta(starId);
              const owned = PlayerState.stars[starId] || 0;
              const ok = owned >= reqQty;
              return `
                <div class="neon-box rounded-xl p-2.5 flex items-center justify-between gap-2 border ${ok ? 'border-emerald-500/40' : 'border-rose-500/40'}">
                  <div class="flex items-center gap-2 min-w-0">
                    ${AvatarHelper.renderCurrencyIcon(starId, 'w-7 h-7', '⭐')}
                    <div class="min-w-0">
                      <div class="text-xs font-extrabold truncate" style="color: ${sm.color}">${sm.name}</div>
                      <div class="text-[10px] font-bold text-slate-400">Challenge Star</div>
                    </div>
                  </div>
                  <span class="text-xs font-extrabold shrink-0 ${ok ? 'text-emerald-400' : 'text-rose-400'}">
                    ${owned} / ${reqQty}
                  </span>
                </div>
              `;
            }).join('')}

            ${yenCost > 0 ? `
              <div class="neon-box rounded-xl p-2.5 flex items-center justify-between gap-2 border ${hasYen ? 'border-emerald-500/40' : 'border-rose-500/40'}">
                <div class="flex items-center gap-2 min-w-0">
                  ${AvatarHelper.renderCurrencyIcon('yen', 'w-7 h-7', '💴')}
                  <div class="min-w-0">
                    <div class="text-xs font-extrabold text-amber-300">YEN</div>
                    <div class="text-[10px] font-bold text-slate-400">Evo Fee</div>
                  </div>
                </div>
                <span class="text-xs font-extrabold shrink-0 ${hasYen ? 'text-emerald-400' : 'text-rose-400'}">
                  ${yenCost.toLocaleString()}
                </span>
              </div>
            ` : ''}

            ${expCost > 0 ? `
              <div class="neon-box rounded-xl p-2.5 flex items-center justify-between gap-2 border ${hasExp ? 'border-emerald-500/40' : 'border-rose-500/40'}">
                <div class="flex items-center gap-2 min-w-0">
                  ${AvatarHelper.renderCurrencyIcon('exp', 'w-7 h-7', '✨')}
                  <div class="min-w-0">
                    <div class="text-xs font-extrabold text-emerald-300">EXP</div>
                    <div class="text-[10px] font-bold text-slate-400">Awakening EXP</div>
                  </div>
                </div>
                <span class="text-xs font-extrabold shrink-0 ${hasExp ? 'text-emerald-400' : 'text-rose-400'}">
                  ${expCost.toLocaleString()}
                </span>
              </div>
            ` : ''}
          </div>
        </div>

        <div class="pt-3 border-t border-amber-400/20 shrink-0">
          <button onclick="EvoModule.evolveSelectedUnit()"
                  ${invItem.isEvo || !canEvo ? 'disabled' : ''}
                  class="w-full py-3.5 rounded-xl font-game text-sm uppercase tracking-wider font-bold border transition ${
                    invItem.isEvo
                      ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/50 cursor-default'
                      : canEvo
                        ? 'bg-gradient-to-r from-amber-500 to-orange-600 hover:brightness-110 text-white border-amber-300 shadow-[0_0_20px_rgba(249,115,22,0.5)]'
                        : 'bg-slate-900/85 text-slate-500 border-slate-700 cursor-not-allowed'
                  }">
            ${invItem.isEvo ? 'ALREADY EVOLVED' : 'EVOLVE UNIT'}
          </button>
        </div>
      </div>
    `;
  },

  render() {
    this.ensureState();
    const evolvableUnits = this.getEvolvableUnits();

    let invItem = evolvableUnits.find(i => i.uid === this.selectedUid);
    if (!invItem && evolvableUnits.length > 0) {
      invItem = evolvableUnits[0];
      this.selectedUid = invItem.uid;
    }
    if (!this.selectedItemId && this.EVO_ITEMS.length > 0) {
      this.selectedItemId = this.EVO_ITEMS[0].id;
    }

    const unit = invItem ? DataHelper.getUnit(invItem.unitId) : null;

    return `
      ${this.renderCinematicOverlay()}

      <div class="h-full grid grid-cols-12 gap-4 min-h-0">

        <div class="col-span-12 lg:col-span-4 flex flex-col gap-4 min-h-0">

          <div class="flex-[1.2] neon-panel neon-panel-amber rounded-2xl p-3.5 flex flex-col min-h-0">
            <div class="flex items-center justify-between mb-2 pb-2 border-b border-amber-400/20 shrink-0">
              <span class="font-game text-xs uppercase tracking-wider text-white neon-title">
                Evolvable Units (${evolvableUnits.length})
              </span>
              <span class="text-[10px] font-extrabold text-amber-300 uppercase">Select Unit</span>
            </div>

            <div id="evo-unit-scroll" class="flex-1 overflow-y-auto pr-1 grid grid-cols-2 sm:grid-cols-3 gap-2 content-start">
              ${evolvableUnits.length === 0 ? `
                <div class="col-span-full py-8 text-center text-slate-500 text-xs font-bold">
                  No evolvable units owned yet.
                </div>
              ` : evolvableUnits.map(item => {
                const u = DataHelper.getUnit(item.unitId);
                const r = DataHelper.getRarity(u.rarity);
                const isSelected = this.mode === 'unit' && this.selectedUid === item.uid;
                return `
                  <div onclick="EvoModule.selectUnit('${item.uid}')"
                       class="unit-card p-1.5 flex flex-col items-center text-center relative ${isSelected ? 'selected' : ''}"
                       style="border-color: ${r.border}">
                    ${item.isEvo ? `
                      <span class="absolute top-1 right-1 z-10 px-1 py-0.5 rounded bg-emerald-500 text-slate-950 text-[8px] font-extrabold uppercase">
                        EVO
                      </span>
                    ` : ''}
                    ${AvatarHelper.renderImg(u, 'unit', 'w-16 h-16 mb-1', item.traitId)}
                    <div class="text-[10px] font-extrabold text-white truncate w-full">${u.name}</div>
                    <div class="text-[9px] font-bold" style="color: ${r.color}">${u.rarity}</div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <div class="flex-1 neon-panel neon-panel-cyan rounded-2xl p-3.5 flex flex-col min-h-0">
            <div class="flex items-center justify-between mb-2 pb-2 border-b border-cyan-400/20 shrink-0">
              <span class="font-game text-xs uppercase tracking-wider text-white neon-title">
                Evo Materials (${this.EVO_ITEMS.length})
              </span>
              <span class="text-[10px] font-extrabold text-cyan-300 uppercase">Click to Craft</span>
            </div>

            <div id="evo-item-scroll" class="flex-1 overflow-y-auto pr-1 grid grid-cols-2 sm:grid-cols-3 gap-2 content-start">
              ${this.EVO_ITEMS.map(item => {
                const r = DataHelper.getRarity(item.rarity);
                const owned = this.getOwnedEvoItemQty(item.id);
                const isSelected = this.mode === 'item' && this.selectedItemId === item.id;
                return `
                  <div onclick="EvoModule.selectItem('${item.id}')"
                       class="unit-card p-2 flex flex-col items-center text-center relative ${isSelected ? 'selected' : ''}"
                       style="border-color: ${r.border}">
                    <span class="absolute top-1 right-1 text-[9px] font-extrabold text-amber-300">x${owned}</span>
                    <div class="my-1">${AvatarHelper.renderEvoItemIcon(item, 'w-10 h-10', 'text-2xl')}</div>
                    <div class="text-[10px] font-extrabold text-white truncate w-full">${item.name}</div>
                    <div class="text-[9px] font-bold" style="color: ${r.color}">${item.rarity}</div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

        </div>

        <div class="col-span-12 lg:col-span-5 flex flex-col gap-4 min-h-0">
          ${this.renderCenterTop(invItem, unit)}
          ${this.renderCenterBottom(invItem, unit)}
        </div>

        <div class="col-span-12 lg:col-span-3 min-h-0">
          ${this.renderRightPanel(invItem, unit)}
        </div>

      </div>
    `;
  }
};