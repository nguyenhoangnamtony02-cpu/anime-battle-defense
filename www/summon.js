/* File: summon.js
   Hourly Rotating Banner (3 Random Mythicals Rate-Up every hour),
   Live Pity Progress integrated directly into the Summon Reveal Popup (fits all 10 cards with zero scroll),
   Cutscenes only for Mythical & Secret pulls + SoundFX */

const SummonModule = {
  COST_X1: 100,
  COST_X10: 900,
  lastResults: [],
  showResultModal: false,
  showRatesModal: false,
  effectUnit: null, // Cutscene overlay for Mythical & Secret only
  effectPhase: 'reveal', // 'blackout' | 'reveal'
  effectLocked: false,
  effectTimers: [],
  noticeMsg: '',
  timerHandle: null,

  init() {
    console.log('[SummonModule] Ready');
    if (this.timerHandle) clearInterval(this.timerHandle);
    this.timerHandle = setInterval(() => {
      if (UI.currentTab === 'summon') {
        const el = document.getElementById('banner-countdown');
        if (el) el.textContent = this.getCountdownText();
      }
    }, 1000);
  },

  getCurrentHourBucket() {
    return Math.floor(Date.now() / 3600000);
  },

  getCountdownText() {
    const now = Date.now();
    const nextHour = (Math.floor(now / 3600000) + 1) * 3600000;
    const diffSec = Math.max(0, Math.floor((nextHour - now) / 1000));
    const mins = String(Math.floor(diffSec / 60)).padStart(2, '0');
    const secs = String(diffSec % 60).padStart(2, '0');
    return `${mins}:${secs}`;
  },

  getFeaturedMythicals() {
    const allMythics = UNIT_LIST.filter(u => u.rarity === 'Mythical' && !u.evoOnly && !u.secretStageOnly);
    if (allMythics.length <= 3) return allMythics;

    let seed = this.getCurrentHourBucket() * 2654435761;
    const shuffled = [...allMythics];
    for (let i = shuffled.length - 1; i > 0; i--) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const j = seed % (i + 1);
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled.slice(0, 3);
  },

  rollOneUnit(featuredMythics) {
    PlayerState.pity.legend += 1;
    PlayerState.pity.mythic += 1;
    PlayerState.pity.secret += 1;

    let rarity = 'Common';

    // Check Pity thresholds (Secret 1000 > Mythic 100 > Legend 10)
    if (PlayerState.pity.secret >= 1000) {
      rarity = 'Secret';
    } else if (PlayerState.pity.mythic >= 100) {
      rarity = 'Mythical';
    } else if (PlayerState.pity.legend >= 10) {
      rarity = 'Legend';
    } else {
      const roll = Math.random() * 100;
      if (roll < 0.15)      rarity = 'Secret';
      else if (roll < 1.65) rarity = 'Mythical';
      else if (roll < 7.65) rarity = 'Legend';
      else if (roll < 24.0) rarity = 'Epic';
      else if (roll < 55.0) rarity = 'Rare';
      else                  rarity = 'Common';
    }

    // Reset corresponding pity counters
    if (rarity === 'Secret') {
      PlayerState.pity.secret = 0;
      PlayerState.pity.mythic = 0;
      PlayerState.pity.legend = 0;
    } else if (rarity === 'Mythical') {
      PlayerState.pity.mythic = 0;
      PlayerState.pity.legend = 0;
    } else if (rarity === 'Legend') {
      PlayerState.pity.legend = 0;
    }

    let pool = UNIT_LIST.filter(u => u.rarity === rarity && !u.evoOnly && !u.secretStageOnly);
    if (rarity === 'Mythical' && featuredMythics.length > 0) {
      if (Math.random() < 0.80) {
        pool = featuredMythics;
      } else {
        const others = pool.filter(m => !featuredMythics.some(f => f.id === m.id));
        if (others.length > 0) pool = others;
      }
    }

    const unit = pool[Math.floor(Math.random() * pool.length)];
    // Duplicate Check: Existing unit gains +1 (up to UserRank maxPlus), overflow converts into Tokens by rarity
    const existing = PlayerState.inventory.find(i => i.unitId === unit.id);
    if (existing) {
      const maxPlus = typeof UserRank !== 'undefined' ? UserRank.getMaxPlusLevel(unit.rarity) : 100;
      const currentPlus = existing.plusLv || 0;
      if (currentPlus < maxPlus) {
        existing.plusLv = currentPlus + 1;
        return { unit, status: 'PLUS', levelLabel: DataHelper.formatLevel(existing), tokenGain: 0 };
      } else {
        const tokenGain = RARITY_TOKEN_REWARD[unit.rarity] || 10;
        PlayerState.tokens += tokenGain;
        return { unit, status: 'TOKEN', levelLabel: DataHelper.formatLevel(existing), tokenGain };
      }
    }

    const newUid = 'inv_' + Date.now() + '_' + Math.floor(Math.random() * 100000);
    PlayerState.inventory.push({
      uid: newUid,
      unitId: unit.id,
      level: 1,
      plusLv: 0,
      traitId: 't_none',
      isEvo: false
    });

    return { unit, status: 'NEW', levelLabel: 'Lv.1', tokenGain: 0 };
  },

  summon(count) {
    const cost = count === 10 ? this.COST_X10 : this.COST_X1;
    if (PlayerState.yen < cost) {
      this.noticeMsg = `Not enough YEN! Need ${cost.toLocaleString()} YEN.`;
      this.refresh();
      return;
    }

    this.noticeMsg = '';
    PlayerState.yen -= cost;
    const featured = this.getFeaturedMythicals();

    const pulled = [];
    for (let i = 0; i < count; i++) {
      pulled.push(this.rollOneUnit(featured));
    }

    this.lastResults = pulled;
    this.showResultModal = true;

    // Cutscene ONLY for Mythical and Secret
    const cutscenePulls = pulled
      .map(entry => entry.unit)
      .filter(u => ['Mythical', 'Secret'].includes(u.rarity))
      .sort((a, b) => DataHelper.getRarity(b.rarity).order - DataHelper.getRarity(a.rarity).order);

    this.clearEffectTimers();
    this.effectUnit = cutscenePulls.length > 0 ? cutscenePulls[0] : null;
    if (this.effectUnit) {
      this.effectLocked = true;
      const isSecret = this.effectUnit.rarity === 'Secret';

      if (isSecret) {
        if (typeof SoundFX !== 'undefined') SoundFX.play('boss');
        // Phase 1: Pitch-black screen for 2 full seconds
        this.effectPhase = 'blackout';

        // Phase 2: Explode, brighten screen & reveal Secret unit with radiant aura
        this.effectTimers.push(setTimeout(() => {
          if (!this.effectUnit) return;
          if (typeof SoundFX !== 'undefined') SoundFX.play('secret');
          this.effectPhase = 'reveal';
          this.refresh();
        }, 2000));

        // Unlock click-to-continue after reveal animation settles
        this.effectTimers.push(setTimeout(() => {
          this.unlockCutsceneHint();
        }, 3600));
      } else {
        if (typeof SoundFX !== 'undefined') SoundFX.play('mythic');
        this.effectPhase = 'reveal';
        this.effectTimers.push(setTimeout(() => {
          this.unlockCutsceneHint();
        }, 2200));
      }
    } else if (typeof SoundFX !== 'undefined') {
      SoundFX.play('summon');
    }

    UI.renderHUD();
    this.refresh();
  },

  clearEffectTimers() {
    if (Array.isArray(this.effectTimers)) {
      this.effectTimers.forEach(t => clearTimeout(t));
    }
    this.effectTimers = [];
  },

  unlockCutsceneHint() {
    this.effectLocked = false;
    const hint = document.getElementById('summon-cutscene-hint');
    if (hint) {
      hint.innerHTML = `
        <button onclick="SummonModule.closeEffect()"
                class="px-6 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-sky-300/80 text-white font-game text-sm uppercase tracking-widest shadow-lg transition animate-pulse cursor-pointer">
          Click anywhere to view all results
        </button>
      `;
    }
  },

  closeEffect() {
    if (this.effectLocked) return;
    this.clearEffectTimers();
    this.effectUnit = null;
    this.effectPhase = 'reveal';
    this.refresh();
  },

  closeResultModal() {
    if (this.effectLocked) return;
    this.clearEffectTimers();
    this.showResultModal = false;
    this.effectUnit = null;
    this.effectPhase = 'reveal';
    this.refresh();
  },

  openRatesModal() {
    this.showRatesModal = true;
    this.refresh();
  },

  closeRatesModal() {
    this.showRatesModal = false;
    this.refresh();
  },

  refresh() {
    const container = document.getElementById('app-content');
    if (container && UI.currentTab === 'summon') {
      container.innerHTML = this.render();
    }
  },

  renderPityBars() {
    const legPct = Math.min(100, (PlayerState.pity.legend / 10) * 100);
    const mytPct = Math.min(100, (PlayerState.pity.mythic / 100) * 100);
    const secPct = Math.min(100, (PlayerState.pity.secret / 1000) * 100);

    return `
      <div class="grid grid-cols-3 gap-2.5 w-full shrink-0">
        <div class="bg-slate-950/90 border border-yellow-400/50 rounded-xl px-3 py-1.5">
          <div class="flex items-center justify-between text-[11px] font-extrabold text-yellow-300 mb-1">
            <span>LEGEND PITY</span>
            <span>${PlayerState.pity.legend}/10</span>
          </div>
          <div class="h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div class="h-full bg-yellow-400 transition-all duration-300" style="width: ${legPct}%"></div>
          </div>
        </div>

        <div class="bg-slate-950/90 border border-orange-400/50 rounded-xl px-3 py-1.5">
          <div class="flex items-center justify-between text-[11px] font-extrabold text-orange-300 mb-1">
            <span>MYTHIC PITY</span>
            <span>${PlayerState.pity.mythic}/100</span>
          </div>
          <div class="h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div class="h-full bg-orange-400 transition-all duration-300" style="width: ${mytPct}%"></div>
          </div>
        </div>

        <div class="bg-slate-950/90 border border-rose-500/60 rounded-xl px-3 py-1.5">
          <div class="flex items-center justify-between text-[11px] font-extrabold text-rose-400 mb-1">
            <span>SECRET PITY</span>
            <span>${PlayerState.pity.secret}/1000</span>
          </div>
          <div class="h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div class="h-full bg-rose-500 transition-all duration-300" style="width: ${secPct}%"></div>
          </div>
        </div>
      </div>
    `;
  },

  renderCutsceneOverlay() {
    const u = this.effectUnit;
    if (!u) return '';
    const r = DataHelper.getRarity(u.rarity);

    // SECRET EXCLUSIVE PHASE 1: 2-Second Pitch-Black Suspense Screen
    if (u.rarity === 'Secret' && this.effectPhase === 'blackout') {
      return `
        <div class="fixed inset-0 z-50 bg-black flex items-center justify-center overflow-hidden select-none">
          <div class="secret-void-core w-36 h-36 rounded-full pointer-events-none"
               style="background: radial-gradient(circle, #ffffff 0%, #ef4444 30%, #7e22ce 65%, transparent 100%); box-shadow: 0 0 80px rgba(239, 68, 68, 0.85);"></div>
        </div>
      `;
    }

    // SECRET EXCLUSIVE PHASE 2: Explosion + Bright Flash + Radiant Aura Reveal
    if (u.rarity === 'Secret') {
      const sparks = Array.from({ length: 28 }, (_, i) => {
        const angle = (i / 28) * Math.PI * 2;
        const dist = 175 + (i % 4) * 70;
        const tx = Math.round(Math.cos(angle) * dist);
        const ty = Math.round(Math.sin(angle) * dist);
        const col = i % 3 === 0 ? '#fef08a' : i % 3 === 1 ? '#ef4444' : '#c084fc';
        return `<span class="spark-particle absolute w-3.5 h-3.5 rounded-full pointer-events-none"
                      style="background: ${col}; box-shadow: 0 0 18px ${col}; --tx: ${tx}px; --ty: ${ty}px;"></span>`;
      }).join('');

      const booms = [
        { left: '24%', top: '30%', size: 120, color: '#ef4444', delay: '0s',    dur: '0.95s' },
        { left: '76%', top: '28%', size: 125, color: '#a855f7', delay: '0.18s', dur: '1.05s' },
        { left: '22%', top: '65%', size: 110, color: '#facc15', delay: '0.42s', dur: '0.92s' },
        { left: '78%', top: '64%', size: 115, color: '#f43f5e', delay: '0.58s', dur: '1.0s'  },
        { left: '50%', top: '20%', size: 135, color: '#ffffff', delay: '0.12s', dur: '1.08s' }
      ].map(b => `
        <div class="evo-boom-burst fixed pointer-events-none rounded-full"
             style="left: ${b.left}; top: ${b.top}; width: ${b.size}px; height: ${b.size}px; --delay: ${b.delay}; --dur: ${b.dur};
                    background: radial-gradient(circle, #ffffff 0%, ${b.color} 45%, transparent 75%);
                    box-shadow: 0 0 42px ${b.color};"></div>
      `).join('');

      return `
        <div onclick="SummonModule.closeEffect()"
             class="fixed inset-0 z-50 bg-slate-950 flex flex-col items-center justify-center p-6 cursor-pointer overflow-hidden"
             style="background: radial-gradient(circle, rgba(239,68,68,0.62) 0%, rgba(126,34,206,0.78) 42%, rgba(2,6,23,0.98) 82%);">

          <div class="evo-stage-shake relative w-full h-full flex flex-col items-center justify-center">
            <div class="sunburst-spin fixed w-[860px] h-[860px] rounded-full pointer-events-none opacity-35"
                 style="background: repeating-conic-gradient(from 0deg, #ef4444 0deg 8deg, #facc15 8deg 12deg, transparent 12deg 24deg);"></div>

            <div class="shockwave-ring fixed w-48 h-48 rounded-full pointer-events-none"
                 style="border: 12px solid #ef4444; box-shadow: 0 0 50px #ef4444;"></div>
            <div class="shockwave-ring fixed w-48 h-48 rounded-full pointer-events-none"
                 style="border: 8px solid #fef08a; box-shadow: 0 0 44px #facc15; animation-delay: 0.12s;"></div>
            <div class="shockwave-ring fixed w-48 h-48 rounded-full pointer-events-none"
                 style="border: 6px solid #c084fc; box-shadow: 0 0 40px #a855f7; animation-delay: 0.24s;"></div>

            <div class="fixed inset-0 flex items-center justify-center pointer-events-none">
              ${sparks}
            </div>
            ${booms}

            <div class="evo-reveal-unit flex flex-col items-center text-center relative z-20">
              <div class="px-5 py-1 rounded-full text-xs font-extrabold uppercase tracking-[0.28em] mb-4 border-2 shadow-[0_0_24px_rgba(239,68,68,0.85)]"
                   style="color: #fef08a; border-color: #ef4444; background: rgba(2,6,23,0.88)">
                ★ SECRET AWAKENED ★
              </div>

              <div class="relative flex items-center justify-center mb-4">
                <div class="secret-aura-ring absolute w-64 h-64 rounded-full pointer-events-none"
                     style="background: conic-gradient(from 0deg, rgba(239,68,68,0.85), rgba(250,204,21,0.75), rgba(168,85,247,0.85), rgba(239,68,68,0.85)); filter: blur(22px);"></div>
                <div class="absolute w-52 h-52 rounded-full border-2 border-amber-300/75 shadow-[0_0_50px_rgba(250,204,21,0.85)] animate-pulse pointer-events-none"></div>
                <div class="relative z-10 drop-shadow-[0_0_34px_rgba(254,240,138,0.95)]">
                  ${AvatarHelper.renderImg(u, 'unit', 'w-48 h-48')}
                </div>
              </div>

              <div class="font-game text-5xl sm:text-6xl font-bold italic uppercase tracking-wider drop-shadow-[0_0_32px_rgba(239,68,68,0.95)]"
                   style="color: ${r.color}">
                ${u.name}
              </div>

              <div class="text-xs font-extrabold text-amber-200 mt-2 px-4 py-1.5 rounded-xl bg-slate-950/80 border border-rose-500/60">
                HP ${u.hp.toLocaleString()} • ATK ${u.atk.toLocaleString()} • Type: ${u.type}
              </div>

              <div id="summon-cutscene-hint" class="mt-6 min-h-[44px] flex items-center justify-center">
                ${this.effectLocked ? `
                  <span class="text-xs font-extrabold uppercase tracking-widest text-amber-200/85">
                    Supreme Secret Power Unleashed...
                  </span>
                ` : `
                  <button onclick="SummonModule.closeEffect()"
                          class="px-6 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-sky-300/80 text-white font-game text-sm uppercase tracking-widest shadow-lg transition animate-pulse cursor-pointer">
                    Click anywhere to view all results
                  </button>
                `}
              </div>
            </div>
          </div>

          <div class="secret-flash-out fixed inset-0 z-50 pointer-events-none"
               style="background: radial-gradient(circle, #ffffff 0%, #fef08a 45%, #ef4444 100%);"></div>
        </div>
      `;
    }

    // MYTHICAL CUTSCENE
    const bgGlow = 'radial-gradient(circle, rgba(249,115,22,0.55) 0%, rgba(124,45,18,0.82) 50%, rgba(2,6,23,0.97) 100%)';

    return `
      <div onclick="SummonModule.closeEffect()"
           class="fixed inset-0 z-50 flex flex-col items-center justify-center p-6 cursor-pointer"
           style="background: ${bgGlow}">
        <div class="summon-flash fixed inset-0 bg-white pointer-events-none"></div>
        <div class="cutscene-pop flex flex-col items-center text-center relative z-10">
          <div class="px-4 py-1 rounded-full text-xs font-extrabold uppercase tracking-[0.25em] mb-4 border"
               style="color: ${r.color}; border-color: ${r.border}; background: rgba(2,6,23,0.75)">
            ${u.rarity} SUMMONED!
          </div>

          <div class="mb-4">
            ${AvatarHelper.renderImg(u, 'unit', 'w-32 h-32 rounded-2xl object-cover border-4 shadow-[0_0_40px_rgba(255,255,255,0.45)]')}
          </div>

          <div class="font-game text-5xl font-bold italic uppercase tracking-wider" style="color: ${r.color}">
            ${u.name}
          </div>

          <div class="text-xs font-bold text-slate-300 mt-2">
            HP ${u.hp.toLocaleString()} • ATK ${u.atk.toLocaleString()} • Type: ${u.type}
          </div>

          <div id="summon-cutscene-hint" class="mt-6 min-h-[44px] flex items-center justify-center">
            ${this.effectLocked ? `
              <span class="text-xs font-extrabold uppercase tracking-widest text-slate-300/80">
                ${u.rarity} Unit Awakened...
              </span>
            ` : `
              <button onclick="SummonModule.closeEffect()"
                      class="px-6 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-sky-300/80 text-white font-game text-sm uppercase tracking-widest shadow-lg transition animate-pulse cursor-pointer">
                Click anywhere to view all results
              </button>
            `}
          </div>
        </div>
      </div>
    `;
  },

  // Live Summon Reveal Popup — Sized in % (never vh!) so all 10 cards fit cleanly with ZERO scroll
  renderResultModal() {
    if (!this.showResultModal || this.effectUnit) return '';

    const isSingle = this.lastResults.length === 1;

    return `
      <div class="fixed inset-0 z-40 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3">
        <div class="cutscene-pop bg-slate-900 border-2 border-sky-400/70 rounded-3xl p-4 max-w-6xl w-full shadow-[0_0_50px_rgba(14,165,233,0.35)] flex flex-col gap-3 max-h-[96%]">

          <!-- Modal Header -->
          <div class="flex items-center justify-between shrink-0">
            <div class="flex items-baseline gap-3">
              <h3 class="font-game text-2xl font-bold italic uppercase text-white leading-none">
                RECRUITED UNITS (${this.lastResults.length})
              </h3>
              <span class="text-[11px] font-extrabold uppercase tracking-widest text-sky-300">Summon Complete</span>
            </div>
            <button onclick="SummonModule.closeResultModal()"
                    class="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-extrabold uppercase border border-slate-600">
              Close
            </button>
          </div>

          <!-- Live Pity Bars right inside the Summon Popup -->
          ${this.renderPityBars()}

          <!-- Pulled Unit Cards (Fits all 10 units in 5x2 cleanly without scrolling) -->
          <div class="flex-1 min-h-0 overflow-y-auto py-1 px-1 grid ${isSingle ? 'grid-cols-1 max-w-[220px] mx-auto w-full content-center' : 'grid-cols-5'} gap-2.5 content-center">
            ${this.lastResults.map(entry => {
              const u = entry.unit;
              const r = DataHelper.getRarity(u.rarity);
              const specialGlow = u.rarity === 'Secret'
                ? 'shadow-[0_0_24px_rgba(239,68,68,0.65)]'
                : u.rarity === 'Mythical'
                  ? 'shadow-[0_0_22px_rgba(249,115,22,0.55)]'
                  : u.rarity === 'Legend'
                    ? 'shadow-[0_0_18px_rgba(250,204,21,0.5)]'
                    : '';

              let statusBadge = `<span class="text-[10px] font-extrabold text-emerald-400 mt-0.5 truncate w-full">NEW UNIT!</span>`;
              if (entry.status === 'PLUS') {
                statusBadge = `<span class="text-[10px] font-extrabold text-sky-300 mt-0.5 truncate w-full">+1 (${entry.levelLabel})</span>`;
              } else if (entry.status === 'TOKEN') {
                statusBadge = `<span class="text-[10px] font-extrabold text-amber-300 mt-0.5 truncate w-full">+${entry.tokenGain} TOKENS</span>`;
              }

              return `
                <div class="unit-card p-2 flex flex-col items-center text-center ${specialGlow}" style="border-color: ${r.border}">
                  <span class="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded mb-1"
                        style="background: ${r.bg}; color: ${r.color}">
                    ${u.rarity}
                  </span>
                  ${AvatarHelper.renderImg(u, 'unit', 'w-16 h-16 mb-1')}
                  <div class="text-xs font-extrabold text-white truncate w-full leading-tight">${u.name}</div>
                  ${statusBadge}
                </div>
              `;
            }).join('')}
          </div>

          <!-- Instant Chain-Summon Controls -->
          <div class="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-slate-800 shrink-0">
            <div class="flex items-center gap-3 text-xs font-extrabold">
              <span class="text-amber-300">YEN: ${PlayerState.yen.toLocaleString()}</span>
              <span class="px-2.5 py-1 rounded-lg bg-slate-950 border border-cyan-400/50 text-cyan-300">
                TOKENS: ${PlayerState.tokens.toLocaleString()}
              </span>
            </div>
            <div class="flex items-center gap-2.5">
              <button onclick="SummonModule.summon(1)"
                      class="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 border border-sky-300 font-game text-xs uppercase font-bold text-white transition">
                Summon x1 (${this.COST_X1} YEN)
              </button>
              <button onclick="SummonModule.summon(10)"
                      class="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:brightness-110 border border-amber-300 font-game text-xs uppercase font-bold text-white transition">
                Summon x10 (${this.COST_X10} YEN)
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  renderRatesModal(featured) {
    if (!this.showRatesModal) return '';

    const tiers = [
      { rarity: 'Secret',   rate: 0.15,  pity: '1,000 Pulls' },
      { rarity: 'Mythical', rate: 1.50,  pity: '100 Pulls (80% Featured)' },
      { rarity: 'Legend',   rate: 6.00,  pity: '10 Pulls' },
      { rarity: 'Epic',     rate: 16.35, pity: '—' },
      { rarity: 'Rare',     rate: 31.00, pity: '—' },
      { rarity: 'Common',   rate: 45.00, pity: '—' }
    ];

    const featuredIds = new Set(featured.map(u => u.id));

    const tierSectionsHTML = tiers.map(t => {
      const r = DataHelper.getRarity(t.rarity);
      const pool = UNIT_LIST.filter(u => u.rarity === t.rarity && !u.evoOnly && !u.secretStageOnly);
      if (pool.length === 0) return '';

      let entries = [];
      if (t.rarity === 'Mythical') {
        const featUnits = pool.filter(u => featuredIds.has(u.id));
        const otherUnits = pool.filter(u => !featuredIds.has(u.id));
        const featPoolRate = otherUnits.length > 0 ? t.rate * 0.80 : t.rate;
        const otherPoolRate = otherUnits.length > 0 ? t.rate * 0.20 : 0;

        featUnits.forEach(u => {
          entries.push({ unit: u, pct: featPoolRate / featUnits.length, isFeatured: true });
        });
        otherUnits.forEach(u => {
          entries.push({ unit: u, pct: otherPoolRate / otherUnits.length, isFeatured: false });
        });
      } else {
        const eachPct = t.rate / pool.length;
        entries = pool.map(u => ({ unit: u, pct: eachPct, isFeatured: false }));
      }

      return `
        <div class="neon-box rounded-2xl p-3.5 border" style="border-color: ${r.border}66">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2.5 pb-2 border-b border-slate-800">
            <div class="flex items-center gap-2">
              <span class="px-2.5 py-0.5 rounded-lg text-[11px] font-extrabold uppercase"
                    style="background: ${r.bg}; color: ${r.color}; border: 1px solid ${r.border}">
                ${t.rarity}
              </span>
              <span class="font-game text-sm font-bold text-white">${t.rate.toFixed(2)}%</span>
            </div>
            <span class="text-[11px] font-bold text-slate-400">
              Pity: <span class="text-slate-200">${t.pity}</span>
            </span>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            ${entries.map(({ unit, pct, isFeatured }) => `
              <div class="rounded-xl p-2 bg-slate-950/90 border flex items-center gap-2 ${isFeatured ? 'ring-1 ring-orange-400/70' : ''}"
                   style="border-color: ${isFeatured ? '#fb923c' : `${r.border}44`}">
                ${AvatarHelper.renderImg(unit, 'unit', 'w-10 h-10 shrink-0')}
                <div class="min-w-0 flex-1">
                  <div class="flex items-center gap-1">
                    <span class="text-[11px] font-extrabold text-white truncate">${unit.name}</span>
                  </div>
                  <div class="flex items-center justify-between gap-1 mt-0.5">
                    <span class="text-[10px] font-extrabold" style="color: ${r.color}">${pct.toFixed(3)}%</span>
                    ${isFeatured ? `<span class="text-[8px] font-extrabold uppercase px-1 py-0.2 rounded bg-orange-500/25 text-orange-300 border border-orange-400/50">UP</span>` : ''}
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }).join('');

    return `
      <div onclick="if (event.target === this) SummonModule.closeRatesModal()"
           class="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
        <div class="cutscene-pop bg-slate-900 border-2 border-sky-400/75 rounded-3xl p-5 max-w-5xl w-full shadow-[0_0_50px_rgba(14,165,233,0.35)] flex flex-col gap-3 max-h-[94%]">

          <!-- Header -->
          <div class="flex items-center justify-between gap-3 shrink-0">
            <div>
              <div class="text-[11px] font-extrabold uppercase tracking-widest text-sky-300">Banner Details</div>
              <h3 class="font-game text-2xl font-bold italic uppercase text-white">SUMMON DROP RATES</h3>
            </div>
            <button onclick="SummonModule.closeRatesModal()"
                    class="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-extrabold uppercase border border-slate-600 transition">
              Close
            </button>
          </div>

          <!-- Rarity Overview Strip -->
          <div class="grid grid-cols-3 sm:grid-cols-6 gap-2 shrink-0">
            ${tiers.map(t => {
              const r = DataHelper.getRarity(t.rarity);
              return `
                <div class="rounded-xl p-2 bg-slate-950/90 border text-center" style="border-color: ${r.border}">
                  <div class="text-[10px] font-extrabold uppercase" style="color: ${r.color}">${t.rarity}</div>
                  <div class="font-game text-sm font-bold text-white mt-0.5">${t.rate}%</div>
                </div>
              `;
            }).join('')}
          </div>

          <!-- Unit-by-Unit Drop Rates -->
          <div class="flex-1 min-h-0 overflow-y-auto pr-1 flex flex-col gap-3">
            ${tierSectionsHTML}
          </div>

          <div class="text-[11px] font-bold text-slate-400 text-center pt-2 border-t border-slate-800 shrink-0">
            Note: Evolution-exclusive units (e.g. Gaku SSJ2) cannot be summoned and must be evolved in Upgrade → Evolution.
          </div>
        </div>
      </div>
    `;
  },

  render() {
    const featured = this.getFeaturedMythicals();

    return `
      ${this.renderCutsceneOverlay()}
      ${this.renderResultModal()}
      ${this.renderRatesModal(featured)}

      <div class="max-w-5xl mx-auto h-full flex flex-col justify-center">

        <!-- CENTERPIECE BANNER CARD -->
        <div class="bg-gradient-to-br from-slate-900 via-blue-950/85 to-slate-900 border-2 border-sky-400/60 rounded-3xl p-6 shadow-[0_0_40px_rgba(14,165,233,0.25)] flex flex-col gap-5">

          <!-- Header + Countdown & Tokens -->
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div class="text-xs font-extrabold uppercase tracking-widest text-sky-300">Hourly Rotating Banner</div>
              <h2 class="font-game text-3xl sm:text-4xl font-bold italic uppercase text-white">ANIME CATS SUMMON</h2>
              <div class="text-[11px] font-bold text-slate-400 mt-1">
                Secret 0.15% • Mythical 1.5% (80% Featured) • Legend 6% • Epic 16.35% • Rare 31% • Common 45%
              </div>
            </div>

            <div class="flex items-center gap-3">
              <button onclick="SummonModule.openRatesModal()"
                      class="px-4 py-2.5 rounded-2xl bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/70 text-sky-200 font-game text-xs uppercase tracking-wider font-bold shadow-[0_0_16px_rgba(56,189,248,0.28)] transition flex items-center gap-1.5">
                <span>📊</span>
                <span>Drop Rates</span>
              </button>
              <div class="bg-slate-950/90 border border-cyan-400/50 rounded-2xl px-4 py-2.5 text-center shadow-inner">
                <div class="text-[10px] font-extrabold uppercase text-slate-400">Max Dupe Tokens</div>
                <div class="font-game text-2xl font-bold text-cyan-300">${PlayerState.tokens.toLocaleString()}</div>
              </div>
              <div class="bg-slate-950/90 border border-sky-400/50 rounded-2xl px-4 py-2.5 text-center shadow-inner">
                <div class="text-[10px] font-extrabold uppercase text-slate-400">Next Rotation</div>
                <div id="banner-countdown" class="font-game text-2xl font-bold text-sky-300">${this.getCountdownText()}</div>
              </div>
            </div>
          </div>

          <!-- 3 Featured Rate-Up Mythicals -->
          <div>
            <div class="text-xs font-extrabold uppercase tracking-wider text-orange-300 mb-2.5">
              Featured Mythical Rate-Up (Rotates Every Hour)
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              ${featured.map(u => `
                <div class="bg-slate-950/90 border-2 border-orange-400/75 rounded-2xl p-4 flex items-center gap-3.5 shadow-[0_0_20px_rgba(249,115,22,0.22)]">
                  ${AvatarHelper.renderImg(u, 'unit', 'w-16 h-16 rounded-xl object-cover border-2 border-orange-400 shrink-0')}
                  <div class="min-w-0">
                    <span class="px-2 py-0.5 rounded text-[9px] font-extrabold uppercase bg-orange-500/20 text-orange-300 border border-orange-400/50">
                      Rate-Up Mythical
                    </span>
                    <div class="font-game text-lg font-bold text-white truncate mt-1">${u.name}</div>
                    <div class="text-xs font-bold text-slate-400">ATK ${u.atk} • HP ${u.hp}</div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Live Pity Progress -->
          ${this.renderPityBars()}

          <!-- Summon Action Buttons -->
          <div class="flex flex-wrap items-center justify-center sm:justify-end gap-4 pt-3 border-t border-slate-800">
            ${this.noticeMsg ? `<div class="text-xs font-bold text-rose-400 mr-auto">${this.noticeMsg}</div>` : ''}
            <button onclick="SummonModule.summon(1)"
                    class="px-7 py-3.5 rounded-2xl bg-sky-600 hover:bg-sky-500 border-2 border-sky-300 font-game text-base uppercase font-bold text-white shadow-[0_6px_20px_rgba(14,165,233,0.4)] transition hover:-translate-y-0.5">
              Summon x1 (${this.COST_X1} YEN)
            </button>
            <button onclick="SummonModule.summon(10)"
                    class="px-7 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 hover:brightness-110 border-2 border-amber-300 font-game text-base uppercase font-bold text-white shadow-[0_6px_24px_rgba(249,115,22,0.45)] transition hover:-translate-y-0.5">
              Summon x10 (${this.COST_X10} YEN)
            </button>
          </div>

        </div>

      </div>
    `;
  }
};