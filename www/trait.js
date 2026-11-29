/* File: trait.js
   3-Column Trait Reroll UI (Left: Trait List w/ KEEP/SKIP Toggle,
   Center: Selected Rolling Unit + Unit Picker, Right: Trait Info, Current Trait & Roll)
   Includes Mythical/Secret Cutscenes & Cosmetic Aura Effects */

const TraitModule = {
  selectedUid: null,
  inspectedTraitId: 't_monarch',
  isRolling: false,
  confirmOverride: false,
  cutsceneTrait: null,
  cutsceneLocked: false,
  cutsceneTimer: null,
  noticeMsg: '',

  init() {
    // Ensure fresh saves always default all Legend/Mythical/Secret traits to KEEP (never auto-skip)
    if (!PlayerState.traitSkipInitialized) {
      PlayerState.skippedTraits = [];
      PlayerState.traitSkipInitialized = true;
    } else if (!Array.isArray(PlayerState.skippedTraits)) {
      PlayerState.skippedTraits = [];
    }

    const sorted = this.getSortedInventory();
    if (sorted.length > 0) {
      this.selectedUid = sorted[0].uid;
    }
    console.log('[TraitModule] Ready');
  },

  // Sort owned units Rarest First (Astral -> Divine -> Secret -> Mythical -> Legend -> Epic -> Rare -> Common)
  getSortedInventory() {
    return [...PlayerState.inventory].sort((a, b) => {
      const ua = DataHelper.getUnit(a.unitId);
      const ub = DataHelper.getUnit(b.unitId);
      if (!ua || !ub) return 0;
      const diff = DataHelper.getRarity(ub.rarity).order - DataHelper.getRarity(ua.rarity).order;
      if (diff !== 0) return diff;
      const lvDiff = (b.level + (b.plusLv || 0)) - (a.level + (a.plusLv || 0));
      return lvDiff !== 0 ? lvDiff : ub.atk - ua.atk;
    });
  },

  isRareTier(tier) {
    return tier === 'Legend' || tier === 'Mythical' || tier === 'Secret';
  },

  isCutsceneTier(tier) {
    return tier === 'Mythical' || tier === 'Secret';
  },

  isTraitSkipped(traitId) {
    if (!Array.isArray(PlayerState.skippedTraits)) PlayerState.skippedTraits = [];
    return PlayerState.skippedTraits.includes(traitId);
  },

  // Click a trait row in the Trait List: inspects its details safely without accidentally skipping it
  clickTraitInList(traitId) {
    this.inspectedTraitId = traitId;
    this.refresh(true);
  },

  // Toggle KEEP / SKIP for Legend, Mythical & Secret traits (defaults to KEEP)
  toggleSkipTrait(traitId, evt) {
    if (evt && typeof evt.stopPropagation === 'function') evt.stopPropagation();
    const trait = DataHelper.getTrait(traitId);
    if (!trait || !this.isRareTier(trait.tier)) return;

    if (!Array.isArray(PlayerState.skippedTraits)) PlayerState.skippedTraits = [];
    const idx = PlayerState.skippedTraits.indexOf(traitId);
    if (idx === -1) {
      PlayerState.skippedTraits.push(traitId);
    } else {
      PlayerState.skippedTraits.splice(idx, 1);
    }
    PlayerState.traitSkipInitialized = true;
    if (typeof SaveManager !== 'undefined' && typeof SaveManager.saveToStorage === 'function') {
      SaveManager.saveToStorage();
    }
    this.refresh(true);
  },

  selectUnit(uid) {
    this.selectedUid = uid;
    this.confirmOverride = false;
    this.noticeMsg = '';
    this.refresh(true);
  },

  closeCutscene() {
    if (this.cutsceneLocked) return;
    if (this.cutsceneTimer) {
      clearTimeout(this.cutsceneTimer);
      this.cutsceneTimer = null;
    }
    this.cutsceneTrait = null;
    this.refresh(true);
  },

  cancelConfirm() {
    this.confirmOverride = false;
    this.refresh(true);
  },

  // Weighted random roll from TRAIT_LIST (excluding t_none)
  rollRandomTrait() {
    const pool = TRAIT_LIST.filter(t => t.id !== 't_none' && t.rate > 0);
    const totalWeight = pool.reduce((sum, t) => sum + t.rate, 0);
    let r = Math.random() * totalWeight;
    for (const t of pool) {
      r -= t.rate;
      if (r <= 0) return t;
    }
    return pool[0];
  },

  attemptRoll(force = false) {
    if (this.isRolling) return;
    const invItem = PlayerState.inventory.find(i => i.uid === this.selectedUid);
    if (!invItem) return;

    if (PlayerState.traitRerolls <= 0) {
      UI.showToast('Out of Trait Rerolls!', 'error');
      return;
    }

    const currentTrait = DataHelper.getTrait(invItem.traitId);

    // Protect Legend+ traits unless the user clicked them to SKIP in Trait List
    if (!force && this.isRareTier(currentTrait.tier) && !this.isTraitSkipped(currentTrait.id)) {
      this.confirmOverride = true;
      this.refresh(true);
      return;
    }

    this.confirmOverride = false;
    PlayerState.traitRerolls -= 1;

    const rolled = this.rollRandomTrait();
    invItem.traitId = rolled.id;
    this.inspectedTraitId = rolled.id;

    UI.showToast(`Rolled Trait: ${rolled.name} (${rolled.tier})`, this.isRareTier(rolled.tier) ? 'warn' : 'info');
    UI.renderHUD();

    // Trigger Cutscene for Mythical & Secret traits (locked for 2.2s so spam-clicking cannot skip it)
    if (this.isCutsceneTier(rolled.tier)) {
      this.cutsceneTrait = rolled;
      this.cutsceneLocked = true;
      if (this.cutsceneTimer) clearTimeout(this.cutsceneTimer);
      this.cutsceneTimer = setTimeout(() => {
        this.cutsceneLocked = false;
        const hint = document.getElementById('trait-cutscene-hint');
        if (hint) {
          hint.innerHTML = `
            <button onclick="TraitModule.closeCutscene()"
                    class="px-6 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-amber-300/80 text-amber-200 font-game text-sm uppercase tracking-widest shadow-lg transition animate-pulse cursor-pointer">
              Click anywhere to continue
            </button>
          `;
        }
      }, 2200);
    }

    this.refresh(true);
  },

  refresh(preserveScroll = true) {
    const container = document.getElementById('app-content');
    if (!container) return;

    const scrollIds = ['trait-list-scroll', 'trait-unit-scroll', 'trait-right-scroll'];
    const savedScrolls = {};
    if (preserveScroll) {
      scrollIds.forEach(id => {
        const el = document.getElementById(id);
        if (el) savedScrolls[id] = el.scrollTop;
      });
    }

    container.innerHTML = UI.renderUpgradeHub('trait');

    if (preserveScroll) {
      scrollIds.forEach(id => {
        const el = document.getElementById(id);
        if (el && savedScrolls[id] > 0) el.scrollTop = savedScrolls[id];
      });
    }
  },

  renderCutsceneOverlay(unit) {
    const t = this.cutsceneTrait;
    if (!t) return '';

    const isSecret = t.tier === 'Secret';
    const bgStyle = isSecret
      ? 'background: radial-gradient(circle, rgba(239,68,68,0.6) 0%, rgba(88,28,135,0.88) 45%, rgba(2,6,23,0.98) 100%);'
      : t.id === 't_lunar'
        ? 'background: radial-gradient(circle, rgba(99,102,241,0.6) 0%, rgba(15,23,42,0.92) 65%, rgba(2,6,23,0.98) 100%);'
        : 'background: radial-gradient(circle, rgba(249,115,22,0.62) 0%, rgba(124,45,18,0.8) 48%, rgba(2,6,23,0.98) 100%);';

    // Generate 16 explosive burst sparks radiating outward
    const sparks = Array.from({ length: 16 }, (_, i) => {
      const angle = (i / 16) * Math.PI * 2;
      const dist = 130 + (i % 3) * 55;
      const tx = Math.round(Math.cos(angle) * dist);
      const ty = Math.round(Math.sin(angle) * dist);
      return `<span class="spark-particle absolute w-3 h-3 rounded-full pointer-events-none"
                    style="background: ${t.color}; box-shadow: 0 0 14px ${t.color}; --tx: ${tx}px; --ty: ${ty}px;"></span>`;
    }).join('');

    // Generate 24 copies of the rolled Trait Icon bursting outward from the center in all directions
    const iconSrc = AvatarHelper.getTraitIconPath(t.id);
    const iconFallback = AvatarHelper.buildTraitIconSVG(t.id);
    const burstIcons = AvatarHelper.hasTraitIcon(t.id)
      ? Array.from({ length: 24 }, (_, i) => {
          const angle = (i / 24) * Math.PI * 2 + ((i % 3) - 1) * 0.14;
          const dist = 210 + (i % 4) * 95;
          const tx = Math.round(Math.cos(angle) * dist);
          const ty = Math.round(Math.sin(angle) * dist);
          const rot = (i % 2 === 0 ? 1 : -1) * (120 + (i % 5) * 45);
          const sc = (0.75 + (i % 4) * 0.25).toFixed(2);
          const delay = ((i % 6) * 0.16).toFixed(2);
          const dur = (1.15 + (i % 4) * 0.22).toFixed(2);
          const sizePx = 44 + (i % 3) * 14;
          return `<img src="${iconSrc}"
                       onerror="this.onerror=null;this.src='${iconFallback}'"
                       class="trait-burst-icon absolute object-contain pointer-events-none"
                       style="width:${sizePx}px; height:${sizePx}px; --tx:${tx}px; --ty:${ty}px; --rot:${rot}deg; --sc:${sc}; --delay:${delay}s; --dur:${dur}s; filter: drop-shadow(0 0 14px ${t.color});" />`;
        }).join('')
      : '';

    return `
      <div onclick="TraitModule.closeCutscene()"
           class="fixed inset-0 z-50 flex flex-col items-center justify-center p-6 cursor-pointer overflow-hidden cutscene-shake"
           style="${bgStyle}">
        <!-- Screen Flash -->
        <div class="summon-flash fixed inset-0 bg-white pointer-events-none"></div>

        <!-- Rotating Sunburst Rays -->
        <div class="sunburst-spin fixed w-[760px] h-[760px] rounded-full pointer-events-none opacity-25"
             style="background: repeating-conic-gradient(from 0deg, ${t.color} 0deg 10deg, transparent 10deg 24deg);"></div>

        <!-- Triple Explosive Shockwave Rings -->
        <div class="shockwave-ring fixed w-40 h-40 rounded-full pointer-events-none"
             style="border: 10px solid ${t.color}; box-shadow: 0 0 40px ${t.color};"></div>
        <div class="shockwave-ring fixed w-40 h-40 rounded-full pointer-events-none"
             style="border: 6px solid #ffffff; animation-delay: 0.14s;"></div>
        <div class="shockwave-ring fixed w-40 h-40 rounded-full pointer-events-none"
             style="border: 8px solid ${t.color}; animation-delay: 0.28s;"></div>

        <!-- Bursting Sparks & Radial Trait Icon Explosion -->
        <div class="fixed inset-0 flex items-center justify-center pointer-events-none">
          ${sparks}
          ${burstIcons}
        </div>

        <div class="cutscene-pop flex flex-col items-center text-center max-w-md relative z-10">
          <div class="px-4 py-1 rounded-full text-xs font-extrabold uppercase tracking-[0.25em] mb-3 border shadow-lg"
               style="color: ${t.color}; border-color: ${t.color}; background: rgba(2,6,23,0.8)">
            ${isSecret ? 'SECRET EXPLOSION AWAKENED' : `${t.tier} TRAIT EXPLOSION`}
          </div>

          ${AvatarHelper.hasTraitIcon(t.id) ? `
            <div class="trait-hero-icon mb-1 relative z-20">
              ${AvatarHelper.renderTraitIcon(t.id, 'w-28 h-28', 'drop-shadow-[0_0_24px_rgba(255,255,255,0.85)]')}
            </div>
          ` : ''}

          <div class="mb-4 relative">
            ${AvatarHelper.renderImg(unit, 'unit', 'w-36 h-36', t.id)}
          </div>

          <div class="font-game text-5xl sm:text-6xl font-bold italic uppercase tracking-wider drop-shadow-[0_0_32px_rgba(255,255,255,0.85)]"
               style="color: ${t.color}">
            ${t.name}
          </div>

          <div class="text-sm font-bold text-slate-100 mt-3 bg-slate-950/85 border rounded-xl px-4 py-2.5 shadow-xl"
               style="border-color: ${t.color}88">
            ${t.desc}
          </div>

          <div id="trait-cutscene-hint" class="mt-6 min-h-[44px] flex items-center justify-center">
            ${this.cutsceneLocked ? `
              <span class="text-xs font-extrabold uppercase tracking-widest text-amber-200/80">
                Cosmetic Explosion Aura Unlocked...
              </span>
            ` : `
              <button onclick="TraitModule.closeCutscene()"
                      class="px-6 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-amber-300/80 text-amber-200 font-game text-sm uppercase tracking-widest shadow-lg transition animate-pulse cursor-pointer">
                Click anywhere to continue
              </button>
            `}
          </div>
        </div>
      </div>
    `;
  },

  renderConfirmModal(currentTrait) {
    if (!this.confirmOverride) return '';
    return `
      <div class="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="bg-slate-900 border-2 border-amber-400 rounded-2xl p-6 max-w-sm w-full text-center shadow-2xl">
          <div class="text-xs font-extrabold uppercase tracking-widest text-amber-400 mb-1">Rare Trait Protection</div>
          <h3 class="font-game text-xl font-bold text-white mb-2">Reroll over ${currentTrait.name}?</h3>
          <p class="text-xs font-bold text-slate-300 mb-5">
            This unit has a <span style="color: ${currentTrait.color}">${currentTrait.tier} (${currentTrait.name})</span> trait.
            Tip: Click any Legend+ trait in the Trait List on the left to toggle auto-skip.
          </p>
          <div class="grid grid-cols-2 gap-3">
            <button onclick="TraitModule.cancelConfirm()"
                    class="py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs uppercase">
              Keep Trait
            </button>
            <button onclick="TraitModule.attemptRoll(true)"
                    class="py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs uppercase">
              Roll Anyway
            </button>
          </div>
        </div>
      </div>
    `;
  },

  render() {
    const sortedUnits = this.getSortedInventory();
    const invItem = sortedUnits.find(i => i.uid === this.selectedUid) || sortedUnits[0];
    if (!invItem) {
      return `<div class="p-6 bg-slate-900 border border-slate-800 rounded-2xl text-slate-400 font-bold text-sm">No units in inventory.</div>`;
    }
    this.selectedUid = invItem.uid;

    const unit = DataHelper.getUnit(invItem.unitId);
    const r = DataHelper.getRarity(unit.rarity);
    const currentTrait = DataHelper.getTrait(invItem.traitId);
    const inspectedTrait = DataHelper.getTrait(this.inspectedTraitId) || currentTrait;
    const stats = DataHelper.getUnitStats(invItem);

    // Sort Trait List rarest first (Secret -> Mythical -> Legend -> Epic -> Rare)
    const tierOrder = { Secret: 5, Mythical: 4, Legend: 3, Epic: 2, Rare: 1 };
    const rollableTraits = TRAIT_LIST
      .filter(t => t.id !== 't_none')
      .sort((a, b) => (tierOrder[b.tier] || 0) - (tierOrder[a.tier] || 0));
    const totalWeight = rollableTraits.reduce((s, t) => s + t.rate, 0);

    return `
      ${this.renderCutsceneOverlay(unit)}
      ${this.renderConfirmModal(currentTrait)}

      <div class="h-full grid grid-cols-12 gap-4 min-h-0">

        <!-- LEFT COLUMN: TRAIT LIST (Legend, Mythical & Secret default KEEP, click button to toggle SKIP) -->
        <div class="col-span-12 lg:col-span-4 neon-panel neon-panel-purple rounded-2xl p-4 flex flex-col min-h-0">
          <div class="flex items-center justify-between mb-1 shrink-0">
            <div class="font-game text-sm uppercase tracking-wider text-white neon-title">Trait List</div>
            <span class="text-[10px] font-extrabold text-amber-300 uppercase">Click KEEP/SKIP</span>
          </div>
          <div class="text-[11px] font-bold text-slate-400 mb-3 pb-2 border-b border-fuchsia-400/20 shrink-0">
            Click a trait to inspect. Click KEEP/SKIP on Legend, Mythical or Secret traits to toggle auto-skip.
          </div>

          <div id="trait-list-scroll" class="flex-1 overflow-y-auto pr-1 flex flex-col gap-1.5">
            ${rollableTraits.map(t => {
              const pct = ((t.rate / totalWeight) * 100).toFixed(2);
              const isRare = this.isRareTier(t.tier);
              const skipped = this.isTraitSkipped(t.id);
              const isInspected = this.inspectedTraitId === t.id;

              return `
                <div onclick="TraitModule.clickTraitInList('${t.id}')"
                     class="w-full text-left px-3 py-2 rounded-xl border transition flex items-center justify-between gap-2 cursor-pointer ${
                       isInspected ? 'bg-slate-800 border-white/60' : 'bg-slate-950/90 border-slate-800 hover:border-slate-600'
                     }">
                  <div class="min-w-0">
                    <div class="flex items-center gap-1.5">
                      ${AvatarHelper.renderTraitIcon(t.id, 'w-5 h-5')}
                      <span class="text-xs font-extrabold truncate" style="color: ${t.color}">${t.name}</span>
                      <span class="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300">
                        ${t.tier}
                      </span>
                    </div>
                    <div class="text-[10px] font-bold text-slate-400 truncate mt-0.5">${t.desc}</div>
                  </div>

                  <div class="flex items-center gap-1.5 shrink-0">
                    <span class="text-[10px] font-extrabold text-slate-400">${pct}%</span>
                    ${isRare ? `
                      <button type="button"
                              onclick="TraitModule.toggleSkipTrait('${t.id}', event)"
                              class="px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase border transition ${
                                skipped
                                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/50 hover:bg-rose-500/35'
                                  : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 hover:bg-emerald-500/35'
                              }">
                        ${skipped ? 'SKIP' : 'KEEP'}
                      </button>
                    ` : ''}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- MIDDLE COLUMN: TOP (UNIT ROLLING) + BOTTOM (UNIT PICKER) -->
        <div class="col-span-12 lg:col-span-5 flex flex-col gap-4 min-h-0">

          <!-- TOP BOX: SELECTED UNIT CURRENTLY ROLLING TRAIT -->
          <div class="neon-panel neon-panel-purple rounded-2xl p-4 flex flex-col items-center justify-center relative overflow-hidden shrink-0"
               style="background: radial-gradient(circle at 50% 35%, ${currentTrait.color}2e 0%, rgba(7,13,34,0.94) 72%)">
            <div class="w-full flex items-center justify-between mb-2">
              <span class="text-[10px] font-extrabold uppercase tracking-widest text-fuchsia-200/80">Rolling Unit</span>
              <span class="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase"
                    style="background: ${r.bg}; color: ${r.color}; border: 1px solid ${r.border}">
                ${unit.rarity}
              </span>
            </div>

            <div class="my-1 flex flex-col items-center">
              ${AvatarHelper.hasTraitIcon(invItem.traitId) ? `
                <div class="-mb-2 z-10">
                  ${AvatarHelper.renderTraitIcon(invItem.traitId, 'w-10 h-10', 'drop-shadow-[0_0_10px_rgba(255,255,255,0.65)]')}
                </div>
              ` : ''}
              ${AvatarHelper.renderImg(unit, 'unit', 'w-36 h-36', invItem.traitId)}
            </div>

            <div class="font-game text-xl font-bold text-white leading-tight">${unit.name}</div>
            <div class="text-[11px] font-bold text-slate-300 mt-0.5">
              ${DataHelper.formatLevel(invItem)}
              ${stats.plusAtkBonusPct > 0 ? `<span class="text-rose-400 ml-1">(+${stats.plusAtkBonusPct}% ATK)</span>` : ''}
            </div>
            <div class="text-xs font-extrabold mt-1" style="color: ${currentTrait.color}">
              ${currentTrait.name} ${this.isCutsceneTier(currentTrait.tier) ? '• Cosmetic Aura Active' : ''}
            </div>
          </div>

          <!-- BOTTOM BOX: OWNED UNITS LIST (RAREST FIRST) -->
          <div class="flex-1 neon-panel neon-panel-purple rounded-2xl p-4 flex flex-col min-h-0">
            <div class="flex items-center justify-between mb-2.5 shrink-0">
              <div class="font-game text-xs uppercase tracking-wider text-fuchsia-200">
                Select Unit (${sortedUnits.length})
              </div>
              <span class="text-[10px] font-extrabold text-amber-300 uppercase">Rarest First</span>
            </div>
            <div id="trait-unit-scroll" class="flex-1 overflow-y-auto pr-1 grid grid-cols-2 sm:grid-cols-3 gap-2.5 content-start">
              ${sortedUnits.map(item => {
                const u = DataHelper.getUnit(item.unitId);
                const ur = DataHelper.getRarity(u.rarity);
                const ut = DataHelper.getTrait(item.traitId);
                const selected = item.uid === this.selectedUid;

                return `
                  <div onclick="TraitModule.selectUnit('${item.uid}')"
                       class="unit-card p-2 flex flex-col items-center text-center ${selected ? 'selected' : ''}"
                       style="border-color: ${ur.border}">
                    <span class="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded mb-1"
                          style="background: ${ur.bg}; color: ${ur.color}">
                      ${u.rarity}
                    </span>
                    ${AvatarHelper.renderImg(u, 'unit', 'w-full h-24 mb-1', item.traitId)}
                    <div class="text-[11px] font-extrabold text-white truncate w-full">${u.name}</div>
                    <div class="text-[10px] font-bold text-slate-400 truncate w-full">${DataHelper.formatLevel(item)}</div>
                    <div class="text-[10px] font-bold truncate w-full" style="color: ${ut.color}">${ut.name}</div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

        </div>

        <!-- RIGHT COLUMN: TRAIT INFO & STATS + CURRENT TRAIT + ROLL BUTTON -->
        <div id="trait-right-scroll" class="col-span-12 lg:col-span-3 neon-panel neon-panel-purple rounded-2xl p-4 flex flex-col justify-between gap-4 overflow-y-auto">

          <!-- Inspected Trait Details -->
          <div>
            <div class="text-[10px] font-extrabold uppercase tracking-widest text-fuchsia-300/80 mb-2">Trait Details</div>
            <div class="neon-box rounded-xl p-3 mb-4">
              <div class="flex items-center justify-between gap-1 mb-1">
                <span class="font-game text-base font-bold" style="color: ${inspectedTrait.color}">${inspectedTrait.name}</span>
                <span class="text-[10px] font-extrabold uppercase text-slate-400">${inspectedTrait.tier}</span>
              </div>
              <div class="text-xs font-bold text-slate-300 leading-relaxed">${inspectedTrait.desc}</div>
              ${this.isCutsceneTier(inspectedTrait.tier) ? `
                <div class="mt-2 pt-2 border-t border-slate-800 text-[10px] font-extrabold uppercase text-amber-300">
                  Includes Cutscene & Cosmetic Aura
                </div>
              ` : ''}
            </div>

            <!-- Current Unit Trait & Live Stats -->
            <div class="text-[10px] font-extrabold uppercase tracking-widest text-fuchsia-300/80 mb-2">Current Trait</div>
            <div class="neon-box rounded-xl p-3 mb-3" style="border-color: ${currentTrait.color}88; box-shadow: 0 0 14px ${currentTrait.color}22">
              <div class="font-game text-lg font-bold" style="color: ${currentTrait.color}">${currentTrait.name}</div>
              <div class="text-[11px] font-bold text-slate-400 mt-0.5">${currentTrait.desc}</div>
            </div>

            <div class="grid grid-cols-2 gap-2 text-xs">
              <div class="neon-box rounded-lg p-2">
                <div class="text-[9px] font-bold text-slate-400 uppercase">HP</div>
                <div class="font-extrabold text-emerald-400">${stats.hp.toLocaleString()}</div>
              </div>
              <div class="neon-box rounded-lg p-2">
                <div class="text-[9px] font-bold text-slate-400 uppercase">ATK</div>
                <div class="font-extrabold text-rose-400">${stats.atk.toLocaleString()}</div>
              </div>
              <div class="neon-box rounded-lg p-2">
                <div class="text-[9px] font-bold text-slate-400 uppercase">Speed</div>
                <div class="font-extrabold text-cyan-300">${stats.speed}</div>
              </div>
              <div class="neon-box rounded-lg p-2">
                <div class="text-[9px] font-bold text-slate-400 uppercase">CD</div>
                <div class="font-extrabold text-violet-400">${stats.cooldown}s</div>
              </div>
            </div>
          </div>

          <!-- Roll Action -->
          <div class="pt-3 border-t border-fuchsia-400/20">
            <div class="flex items-center justify-between text-xs font-extrabold mb-2">
              <span class="text-slate-300 uppercase">Trait Rerolls</span>
              <span class="text-fuchsia-300">${PlayerState.traitRerolls.toLocaleString()}</span>
            </div>
            <button onclick="TraitModule.attemptRoll(false)"
                    class="w-full py-3.5 rounded-xl font-game text-lg uppercase tracking-wider font-bold transition ${
                      PlayerState.traitRerolls > 0
                        ? 'bg-gradient-to-r from-fuchsia-600 to-purple-600 hover:brightness-115 text-white border border-fuchsia-300 shadow-[0_0_20px_rgba(217,70,239,0.5)]'
                        : 'bg-slate-900/80 text-slate-500 border border-slate-700 cursor-not-allowed'
                    }">
              ROLL (1)
            </button>
          </div>

        </div>

      </div>
    `;
  }
};