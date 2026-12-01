/* File: summon.js
   Hourly Rotating Banner (3 Random Mythicals Rate-Up every hour),
   Full Anime Gacha Intro Cinematic (Shooting Star + Summon Portal colored by highest pulled rarity)
   + 1-by-1 Unit Reveal Sequence (respects Settings -> Skip Summon Animation)
   + Live Pity Progress integrated into Summon Reveal Popup + SoundFX */

const SummonModule = {
  COST_X1: 100,
  COST_X10: 900,
  lastResults: [],
  showResultModal: false,
  showRatesModal: false,

  // Legacy instant-mode Mythical/Secret cutscene state (when Skip Summon Animation is ON)
  effectUnit: null,
  effectPhase: 'reveal', // 'blackout' | 'reveal'
  effectLocked: false,
  effectTimers: [],

  // Full Gacha Cinematic + 1-by-1 Reveal state (when Skip Summon Animation is OFF)
  seqActive: false,
  seqPhase: null, // 'intro' | 'reveal'
  seqIntroStage: 'drop', // 'drop' | 'charge' | 'fakeout'
  seqHighestRarity: 'Common',
  seqIndex: 0,
  seqSubPhase: 'reveal', // 'blackout' | 'reveal' (for Secret cards)
  seqLocked: false,

  noticeMsg: '',
  timerHandle: null,

  RARITY_FX: {
    Common:   { primary: '#94a3b8', secondary: '#e2e8f0', glow: 'rgba(148,163,184,0.42)', bg: 'radial-gradient(circle, rgba(100,116,139,0.42) 0%, rgba(15,23,42,0.92) 55%, rgba(2,6,23,0.99) 100%)' },
    Rare:     { primary: '#22d3ee', secondary: '#7dd3fc', glow: 'rgba(34,211,238,0.55)',  bg: 'radial-gradient(circle, rgba(6,182,212,0.5) 0%, rgba(12,74,110,0.78) 48%, rgba(2,6,23,0.98) 100%)' },
    Epic:     { primary: '#e879f9', secondary: '#c084fc', glow: 'rgba(217,70,239,0.62)',  bg: 'radial-gradient(circle, rgba(192,38,211,0.55) 0%, rgba(88,28,135,0.82) 48%, rgba(2,6,23,0.98) 100%)' },
    Legend:   { primary: '#facc15', secondary: '#fef08a', glow: 'rgba(250,204,21,0.72)',  bg: 'radial-gradient(circle, rgba(234,179,8,0.58) 0%, rgba(113,63,18,0.82) 48%, rgba(2,6,23,0.98) 100%)' },
    Mythical: { primary: '#fb923c', secondary: '#fde047', glow: 'rgba(249,115,22,0.82)',  bg: 'radial-gradient(circle, rgba(249,115,22,0.62) 0%, rgba(124,45,18,0.84) 48%, rgba(2,6,23,0.98) 100%)' },
    Secret:   { primary: '#ef4444', secondary: '#c084fc', glow: 'rgba(239,68,68,0.9)',    bg: 'radial-gradient(circle, rgba(239,68,68,0.65) 0%, rgba(126,34,206,0.78) 42%, rgba(2,6,23,0.99) 84%)' }
  },

  init() {
    this.injectSummonStyles();
    console.log('[SummonModule] Ready');
    if (this.timerHandle) clearInterval(this.timerHandle);
    this.timerHandle = setInterval(() => {
      if (UI.currentTab === 'summon') {
        const el = document.getElementById('banner-countdown');
        if (el) el.textContent = this.getCountdownText();
      }
    }, 1000);
  },

  injectSummonStyles() {
    if (document.getElementById('summon-cinematic-styles')) return;
    const style = document.createElement('style');
    style.id = 'summon-cinematic-styles';
    style.textContent = `
      @keyframes smMeteorDrop {
        0%   { transform: translate(42vw, -46vh) rotate(135deg) scale(0.55); opacity: 0; }
        12%  { opacity: 1; }
        82%  { transform: translate(0, 0) rotate(135deg) scale(1.25); opacity: 1; }
        100% { transform: translate(-2vw, 2vh) rotate(135deg) scale(2.4); opacity: 0; }
      }
      @keyframes smPortalSpin {
        0%   { transform: rotate(0deg) scale(0.86); }
        50%  { transform: rotate(180deg) scale(1.06); }
        100% { transform: rotate(360deg) scale(0.86); }
      }
      @keyframes smPortalSpinRev {
        0%   { transform: rotate(360deg) scale(1.04); }
        50%  { transform: rotate(180deg) scale(0.92); }
        100% { transform: rotate(0deg) scale(1.04); }
      }
      @keyframes smCoreCharge {
        0%   { transform: scale(0.35); opacity: 0.45; }
        60%  { transform: scale(1.25); opacity: 1; }
        100% { transform: scale(2.6); opacity: 0; }
      }
      @keyframes smCardRevealPop {
        0%   { opacity: 0; transform: scale(0.58) translateY(26px); }
        62%  { opacity: 1; transform: scale(1.05) translateY(-4px); }
        100% { opacity: 1; transform: scale(1) translateY(0); }
      }
      @keyframes smCardFlash {
        0%   { opacity: 0.9; }
        100% { opacity: 0; }
      }
      @keyframes smTwinkle {
        0%, 100% { opacity: 0.2; transform: scale(0.7); }
        50%      { opacity: 0.95; transform: scale(1.25); }
      }
      @keyframes smBeamSweep {
        0%   { transform: scaleY(0.1) scaleX(0.3); opacity: 0; }
        35%  { transform: scaleY(1.2) scaleX(1.1); opacity: 0.95; }
        100% { transform: scaleY(1.6) scaleX(2.4); opacity: 0; }
      }
      .sm-meteor-drop    { animation: smMeteorDrop 1.05s cubic-bezier(0.22, 0.85, 0.36, 1) forwards; }
      .sm-portal-spin    { animation: smPortalSpin 6s linear infinite; }
      .sm-portal-spin-r  { animation: smPortalSpinRev 4.5s linear infinite; }
      .sm-core-charge    { animation: smCoreCharge 0.78s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
      .sm-card-pop       { animation: smCardRevealPop 0.38s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
      .sm-card-flash     { animation: smCardFlash 0.45s ease-out forwards; }
      .sm-twinkle        { animation: smTwinkle var(--dur, 1.8s) ease-in-out var(--delay, 0s) infinite; }
      .sm-beam-sweep     { animation: smBeamSweep 0.72s ease-out forwards; }
    `;
    document.head.appendChild(style);
  },

  isSkipAnimEnabled() {
    return typeof SaveManager !== 'undefined' &&
      typeof SaveManager.isSkipSummonAnim === 'function' &&
      SaveManager.isSkipSummonAnim();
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
    const allMythics = UNIT_LIST.filter(u => u.rarity === 'Mythical' && !u.evoOnly && !u.secretStageOnly && !u.bpExclusive);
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

    let pool = UNIT_LIST.filter(u => u.rarity === rarity && !u.evoOnly && !u.secretStageOnly && !u.bpExclusive);
    if (rarity === 'Mythical' && featuredMythics.length > 0) {
      if (Math.random() < 0.80) {
        pool = featuredMythics;
      } else {
        const others = pool.filter(m => !featuredMythics.some(f => f.id === m.id));
        if (others.length > 0) pool = others;
      }
    }

    const unit = pool[Math.floor(Math.random() * pool.length)];
    if (typeof DataHelper.markUnitDiscovered === 'function') {
      DataHelper.markUnitDiscovered(unit.id);
    }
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
      if (typeof SoundFX !== 'undefined') SoundFX.play('error');
      this.refresh();
      return;
    }

    this.injectSummonStyles();
    this.clearEffectTimers();

    this.noticeMsg = '';
    PlayerState.yen -= cost;
    const featured = this.getFeaturedMythicals();

    const pulled = [];
    for (let i = 0; i < count; i++) {
      pulled.push(this.rollOneUnit(featured));
    }

    if (typeof SaveManager !== 'undefined') SaveManager.saveToStorage();
    if (typeof QuestModule !== 'undefined' && typeof QuestModule.checkSummonDelta === 'function') {
      QuestModule.checkSummonDelta();
    }

    this.lastResults = pulled;
    this.showResultModal = true;
    this.effectUnit = null;
    this.seqActive = false;
    this.seqPhase = null;

    // 1. SKIP ANIMATION ON (Settings) -> Classic instant behavior
    if (this.isSkipAnimEnabled()) {
      const cutscenePulls = pulled
        .map(entry => entry.unit)
        .filter(u => ['Mythical', 'Secret'].includes(u.rarity))
        .sort((a, b) => DataHelper.getRarity(b.rarity).order - DataHelper.getRarity(a.rarity).order);

      this.effectUnit = cutscenePulls.length > 0 ? cutscenePulls[0] : null;
      if (this.effectUnit) {
        this.effectLocked = true;
        const isSecret = this.effectUnit.rarity === 'Secret';

        if (isSecret) {
          if (typeof SoundFX !== 'undefined') SoundFX.play('boss');
          this.effectPhase = 'blackout';

          this.effectTimers.push(setTimeout(() => {
            if (!this.effectUnit) return;
            if (typeof SoundFX !== 'undefined') SoundFX.play('secret');
            this.effectPhase = 'reveal';
            this.refresh();
          }, 2000));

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
      return;
    }

    // 2. SKIP ANIMATION OFF (Default) -> Opening Portal/Meteor Cinematic -> 1-by-1 Reveal!
    const highestUnit = [...pulled]
      .map(e => e.unit)
      .sort((a, b) => DataHelper.getRarity(b.rarity).order - DataHelper.getRarity(a.rarity).order)[0];

    this.seqActive = true;
    this.seqPhase = 'intro';
    this.seqIntroStage = 'drop';
    this.seqHighestRarity = highestUnit ? highestUnit.rarity : 'Common';
    this.seqIndex = 0;
    this.seqSubPhase = 'reveal';
    this.seqLocked = true;

    const isSecretPull = this.seqHighestRarity === 'Secret';
    const isMythicPull = this.seqHighestRarity === 'Mythical';

    if (typeof SoundFX !== 'undefined') {
      SoundFX.play('summon');
    }

    // Meteor hits portal -> Charge burst (1000ms)
    this.effectTimers.push(setTimeout(() => {
      if (!this.seqActive || this.seqPhase !== 'intro') return;
      this.seqIntroStage = 'charge';
      if (typeof SoundFX !== 'undefined') {
        if (isSecretPull) SoundFX.play('boss');
        else if (isMythicPull) SoundFX.play('mythic');
        else if (this.seqHighestRarity === 'Legend') SoundFX.play('claim');
        else SoundFX.play('wave');
      }
      this.refresh();
    }, 980));

    // Secret / Mythical get a brief dramatic crack/upgrade hype beat before card #1
    if (isSecretPull || isMythicPull) {
      this.effectTimers.push(setTimeout(() => {
        if (!this.seqActive || this.seqPhase !== 'intro') return;
        this.seqIntroStage = 'fakeout';
        if (typeof SoundFX !== 'undefined') {
          SoundFX.play(isSecretPull ? 'secret' : 'explosion');
        }
        this.refresh();
      }, 1580));

      this.effectTimers.push(setTimeout(() => {
        if (!this.seqActive || this.seqPhase !== 'intro') return;
        this.startRevealAtIndex(0);
      }, 2280));
    } else {
      this.effectTimers.push(setTimeout(() => {
        if (!this.seqActive || this.seqPhase !== 'intro') return;
        this.startRevealAtIndex(0);
      }, 1680));
    }

    UI.renderHUD();
    this.refresh();
  },

  startRevealAtIndex(idx) {
    this.clearEffectTimers();
    if (!this.seqActive) return;

    if (idx >= this.lastResults.length) {
      this.finishSequenceToSummary();
      return;
    }

    this.seqPhase = 'reveal';
    this.seqIndex = idx;
    const entry = this.lastResults[idx];
    const rarity = entry && entry.unit ? entry.unit.rarity : 'Common';

    if (rarity === 'Secret') {
      // Dramatic Secret blackout suspense -> explosive reveal
      this.seqSubPhase = 'blackout';
      this.seqLocked = true;
      if (typeof SoundFX !== 'undefined') SoundFX.play('boss');
      this.refresh();

      this.effectTimers.push(setTimeout(() => {
        if (!this.seqActive || this.seqIndex !== idx) return;
        this.seqSubPhase = 'reveal';
        if (typeof SoundFX !== 'undefined') SoundFX.play('secret');
        this.refresh();
      }, 1450));

      this.effectTimers.push(setTimeout(() => {
        if (!this.seqActive || this.seqIndex !== idx) return;
        this.seqLocked = false;
        this.updateSeqNextHint();
      }, 2550));
      return;
    }

    this.seqSubPhase = 'reveal';
    this.seqLocked = true;

    if (typeof SoundFX !== 'undefined') {
      if (rarity === 'Mythical') SoundFX.play('mythic');
      else if (rarity === 'Legend') SoundFX.play('claim');
      else if (rarity === 'Epic') SoundFX.play('deploy');
      else SoundFX.play('summon');
    }

    const lockMs = rarity === 'Mythical' ? 950 : rarity === 'Legend' ? 420 : 180;
    this.refresh();

    this.effectTimers.push(setTimeout(() => {
      if (!this.seqActive || this.seqIndex !== idx) return;
      this.seqLocked = false;
      this.updateSeqNextHint();
    }, lockMs));
  },

  updateSeqNextHint() {
    const el = document.getElementById('summon-seq-hint');
    if (!el) return;
    const isLast = this.seqIndex >= this.lastResults.length - 1;
    el.innerHTML = `
      <span class="px-5 py-2 rounded-xl bg-white/15 border border-white/40 text-white font-game text-xs sm:text-sm uppercase tracking-widest animate-pulse">
        ${isLast ? 'Tap anywhere to view summary ▶' : `Tap anywhere for next (${this.seqIndex + 2}/${this.lastResults.length}) ▶`}
      </span>
    `;
  },

  nextReveal() {
    if (!this.seqActive || this.seqPhase !== 'reveal' || this.seqLocked) return;
    this.startRevealAtIndex(this.seqIndex + 1);
  },

  skipSequence() {
    this.clearEffectTimers();
    this.seqActive = false;
    this.seqPhase = null;
    this.seqLocked = false;
    this.effectUnit = null;
    this.effectLocked = false;
    this.showResultModal = true;
    if (typeof SoundFX !== 'undefined') SoundFX.play('click');
    this.refresh();
  },

  finishSequenceToSummary() {
    this.clearEffectTimers();
    this.seqActive = false;
    this.seqPhase = null;
    this.seqLocked = false;
    this.showResultModal = true;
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
    if (this.effectLocked || this.seqActive) return;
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

  // FULL GACHA OPENING CINEMATIC + 1-BY-1 REVEAL OVERLAY
  renderSequenceOverlay() {
    if (!this.seqActive) return '';

    const skipBtnHTML = `
      <button onclick="event.stopPropagation(); SummonModule.skipSequence()"
              class="fixed top-4 right-5 z-[60] px-4 py-2 rounded-xl bg-slate-900/85 hover:bg-slate-800 border border-slate-500/80 text-slate-100 font-game text-xs uppercase tracking-wider font-bold shadow-xl backdrop-blur-md transition active:scale-95">
        SKIP ▶▶
      </button>
    `;

    // ---- PHASE 1: OPENING SHOOTING STAR & SUMMON PORTAL CINEMATIC ----
    if (this.seqPhase === 'intro') {
      const topRarity = this.seqHighestRarity || 'Common';
      // During initial drop, Mythical/Secret tease with bright gold before upgrading on fakeout!
      const displayRarity = (this.seqIntroStage === 'drop' && (topRarity === 'Mythical' || topRarity === 'Secret'))
        ? 'Legend'
        : topRarity;
      const fx = this.RARITY_FX[displayRarity] || this.RARITY_FX.Common;
      const isFakeout = this.seqIntroStage === 'fakeout';
      const isCharge = this.seqIntroStage === 'charge';

      const starsBg = Array.from({ length: 24 }, (_, i) => {
        const lx = ((i * 37 + 11) % 94) + 3;
        const ty = ((i * 53 + 7) % 90) + 5;
        const sz = (i % 3) + 2;
        return `<span class="sm-twinkle absolute rounded-full bg-white pointer-events-none"
                      style="left:${lx}%; top:${ty}%; width:${sz}px; height:${sz}px; --dur:${(1.2 + (i % 5) * 0.35).toFixed(2)}s; --delay:${((i % 7) * 0.18).toFixed(2)}s;"></span>`;
      }).join('');

      const introTitle = isFakeout
        ? (topRarity === 'Secret' ? '⚡ ANOMALY BREAK • SECRET SIGNAL! ⚡' : '🔥 LIMIT BREAK • MYTHICAL AURA! 🔥')
        : isCharge
          ? 'SUMMON GATE OPENING...'
          : 'CALLING FROM THE STARS...';

      return `
        <div class="fixed inset-0 z-50 bg-slate-950 flex flex-col items-center justify-center overflow-hidden select-none"
             style="background: ${isFakeout && topRarity === 'Secret' ? 'radial-gradient(circle, rgba(239,68,68,0.55) 0%, rgba(88,28,135,0.65) 40%, #000000 85%)' : fx.bg};">
          ${skipBtnHTML}
          ${starsBg}

          <div class="${isFakeout || isCharge ? 'evo-stage-shake' : ''} relative w-full h-full flex flex-col items-center justify-center">
            <!-- Rotating Summon Magic Gate -->
            <div class="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center">
              <div class="sm-portal-spin absolute inset-0 rounded-full border-4 border-dashed pointer-events-none"
                   style="border-color: ${fx.primary}; box-shadow: 0 0 55px ${fx.glow}, inset 0 0 40px ${fx.glow};"></div>
              <div class="sm-portal-spin-r absolute inset-6 rounded-full border-2 pointer-events-none opacity-85"
                   style="border-color: ${fx.secondary}; box-shadow: 0 0 32px ${fx.glow};"></div>

              <!-- Central Portal Core -->
              <div class="w-28 h-28 rounded-full pointer-events-none transition-all duration-300 ${isCharge || isFakeout ? 'sm-core-charge' : 'animate-pulse'}"
                   style="background: radial-gradient(circle, #ffffff 0%, ${fx.secondary} 38%, ${fx.primary} 72%, transparent 100%); box-shadow: 0 0 70px ${fx.primary};"></div>

              <!-- Falling Shooting Star Meteor (Drop Stage) -->
              ${this.seqIntroStage === 'drop' ? `
                <div class="sm-meteor-drop absolute pointer-events-none flex items-center">
                  <div class="w-10 h-10 rounded-full bg-white"
                       style="box-shadow: 0 0 35px #ffffff, 0 0 70px ${fx.primary};"></div>
                  <div class="w-56 h-3 -ml-4 rounded-full"
                       style="background: linear-gradient(90deg, #ffffff 0%, ${fx.primary} 35%, transparent 100%);"></div>
                </div>
              ` : ''}

              <!-- Impact Shockwaves & Beam Sweep (Charge / Fakeout Stage) -->
              ${(isCharge || isFakeout) ? `
                <div class="shockwave-ring absolute w-36 h-36 rounded-full pointer-events-none"
                     style="border: 10px solid ${fx.primary}; box-shadow: 0 0 44px ${fx.primary};"></div>
                <div class="shockwave-ring absolute w-36 h-36 rounded-full pointer-events-none"
                     style="border: 6px solid #ffffff; animation-delay: 0.12s;"></div>
                <div class="sm-beam-sweep absolute w-24 h-[120vh] pointer-events-none"
                     style="background: linear-gradient(90deg, transparent 0%, ${fx.primary} 35%, #ffffff 50%, ${fx.primary} 65%, transparent 100%);"></div>
              ` : ''}
            </div>

            <div class="mt-8 px-5 py-1.5 rounded-full bg-slate-950/80 border text-xs sm:text-sm font-extrabold uppercase tracking-[0.26em] shadow-lg"
                 style="color: ${fx.secondary}; border-color: ${fx.primary};">
              ${introTitle}
            </div>
          </div>

          ${isFakeout ? `
            <div class="sm-card-flash fixed inset-0 z-50 pointer-events-none"
                 style="background: radial-gradient(circle, #ffffff 0%, ${fx.primary} 65%, transparent 100%);"></div>
          ` : ''}
        </div>
      `;
    }

    // ---- PHASE 2: 1-BY-1 UNIT REVEAL ----
    const entry = this.lastResults[this.seqIndex];
    if (!entry || !entry.unit) return '';
    const u = entry.unit;
    const r = DataHelper.getRarity(u.rarity);
    const fx = this.RARITY_FX[u.rarity] || this.RARITY_FX.Common;
    const total = this.lastResults.length;
    const isLast = this.seqIndex >= total - 1;

    // Secret Unit Suspense Blackout inside 1-by-1 Reveal
    if (u.rarity === 'Secret' && this.seqSubPhase === 'blackout') {
      return `
        <div class="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center overflow-hidden select-none">
          ${skipBtnHTML}
          <div class="secret-void-core w-36 h-36 rounded-full pointer-events-none"
               style="background: radial-gradient(circle, #ffffff 0%, #ef4444 30%, #7e22ce 65%, transparent 100%); box-shadow: 0 0 85px rgba(239,68,68,0.9);"></div>
          <div class="mt-8 text-xs font-extrabold uppercase tracking-[0.3em] text-rose-300/80 animate-pulse">
            ${this.seqIndex + 1} / ${total} • SECRET PRESENCE DETECTED...
          </div>
        </div>
      `;
    }

    const isSecret = u.rarity === 'Secret';
    const isMythic = u.rarity === 'Mythical';
    const isLegend = u.rarity === 'Legend';
    const showSunburst = isSecret || isMythic || isLegend;

    let statusBadgeHTML = `<span class="px-3 py-1 rounded-xl bg-emerald-500/20 border border-emerald-400/70 text-emerald-300 text-xs font-extrabold uppercase">★ NEW UNIT!</span>`;
    if (entry.status === 'PLUS') {
      statusBadgeHTML = `<span class="px-3 py-1 rounded-xl bg-sky-500/20 border border-sky-400/70 text-sky-300 text-xs font-extrabold uppercase">DUPLICATE +1 • ${entry.levelLabel}</span>`;
    } else if (entry.status === 'TOKEN') {
      statusBadgeHTML = `<span class="px-3 py-1 rounded-xl bg-amber-500/20 border border-amber-400/70 text-amber-300 text-xs font-extrabold uppercase">MAX +100 • +${entry.tokenGain} TOKENS</span>`;
    }

    const sparksHTML = (isSecret || isMythic)
      ? Array.from({ length: isSecret ? 24 : 16 }, (_, i) => {
          const angle = (i / (isSecret ? 24 : 16)) * Math.PI * 2;
          const dist = 155 + (i % 4) * 58;
          const tx = Math.round(Math.cos(angle) * dist);
          const ty = Math.round(Math.sin(angle) * dist);
          const col = i % 2 === 0 ? fx.primary : fx.secondary;
          return `<span class="spark-particle absolute w-3 h-3 rounded-full pointer-events-none"
                        style="background:${col}; box-shadow:0 0 14px ${col}; --tx:${tx}px; --ty:${ty}px;"></span>`;
        }).join('')
      : '';

    const progressDotsHTML = total > 1
      ? `
        <div class="flex items-center justify-center gap-2 mt-4">
          ${this.lastResults.map((res, idx) => {
            const dotR = DataHelper.getRarity(res.unit.rarity);
            const revealed = idx <= this.seqIndex;
            const current = idx === this.seqIndex;
            return `
              <span class="rounded-full transition-all duration-200 ${current ? 'w-3.5 h-3.5 ring-2 ring-white scale-110' : 'w-2.5 h-2.5'}"
                    style="background: ${revealed ? dotR.color : 'rgba(51,65,85,0.85)'}; ${current ? `box-shadow: 0 0 12px ${dotR.color};` : ''}"></span>
            `;
          }).join('')}
        </div>
      `
      : '';

    return `
      <div onclick="SummonModule.nextReveal()"
           class="fixed inset-0 z-50 bg-slate-950 flex flex-col items-center justify-center p-5 cursor-pointer overflow-hidden select-none"
           style="background: ${fx.bg};">
        ${skipBtnHTML}

        <!-- Top-Left Counter -->
        <div class="fixed top-4 left-5 z-[60] px-4 py-1.5 rounded-xl bg-slate-950/85 border border-slate-700 text-xs font-extrabold uppercase tracking-widest text-slate-200 backdrop-blur-md">
          SUMMON <span class="text-sky-300">${this.seqIndex + 1}</span> / ${total}
        </div>

        <div class="${isSecret || isMythic ? 'evo-stage-shake' : ''} relative w-full h-full flex flex-col items-center justify-center">
          ${showSunburst ? `
            <div class="sunburst-spin fixed w-[820px] h-[820px] rounded-full pointer-events-none opacity-25"
                 style="background: repeating-conic-gradient(from 0deg, ${fx.primary} 0deg 8deg, ${fx.secondary} 8deg 12deg, transparent 12deg 24deg);"></div>
          ` : ''}

          ${(isSecret || isMythic || isLegend) ? `
            <div class="shockwave-ring fixed w-44 h-44 rounded-full pointer-events-none"
                 style="border: 10px solid ${fx.primary}; box-shadow: 0 0 42px ${fx.primary};"></div>
          ` : ''}

          ${sparksHTML ? `<div class="fixed inset-0 flex items-center justify-center pointer-events-none">${sparksHTML}</div>` : ''}

          <!-- Keyed by seqIndex via unique wrapper so pop animation retriggers cleanly on every card -->
          <div id="summon-card-stage-${this.seqIndex}" class="sm-card-pop relative z-20 flex flex-col items-center text-center max-w-lg">
            <div class="px-5 py-1 rounded-full text-xs font-extrabold uppercase tracking-[0.26em] mb-3 border-2 shadow-lg"
                 style="color: ${r.color}; border-color: ${r.border}; background: rgba(2,6,23,0.88); box-shadow: 0 0 22px ${fx.glow};">
              ${isSecret ? '★ SECRET AWAKENED ★' : `${u.rarity.toUpperCase()} UNIT`}
            </div>

            <div class="relative flex items-center justify-center my-2">
              <div class="absolute w-52 h-52 rounded-full blur-2xl opacity-65 pointer-events-none"
                   style="background: radial-gradient(circle, ${fx.secondary} 0%, ${fx.primary} 55%, transparent 75%);"></div>
              ${isSecret ? `
                <div class="secret-aura-ring absolute w-60 h-60 rounded-full pointer-events-none"
                     style="background: conic-gradient(from 0deg, rgba(239,68,68,0.85), rgba(250,204,21,0.75), rgba(168,85,247,0.85), rgba(239,68,68,0.85)); filter: blur(18px);"></div>
              ` : ''}
              <div class="relative z-10 p-2 rounded-3xl bg-slate-950/45 border-2 shadow-2xl"
                   style="border-color: ${r.border}; box-shadow: 0 0 36px ${fx.glow};">
                ${AvatarHelper.renderImg(u, 'unit', 'w-40 h-40 sm:w-48 sm:h-48')}
              </div>
            </div>

            <div class="font-game text-4xl sm:text-5xl font-bold italic uppercase tracking-wider mt-1"
                 style="color: ${r.color}; text-shadow: 0 0 26px ${fx.glow};">
              ${u.name}
            </div>

            <div class="mt-2.5 flex flex-wrap items-center justify-center gap-2">
              ${statusBadgeHTML}
              <span class="px-3 py-1 rounded-xl bg-slate-950/85 border border-slate-700 text-xs font-bold text-slate-200">
                HP ${u.hp.toLocaleString()} • ATK ${u.atk.toLocaleString()} • ${u.type}
              </span>
            </div>

            ${progressDotsHTML}

            <div id="summon-seq-hint" class="mt-5 min-h-[40px] flex items-center justify-center">
              ${this.seqLocked ? `
                <span class="text-xs font-extrabold uppercase tracking-widest text-slate-300/75">
                  Summoning...
                </span>
              ` : `
                <span class="px-5 py-2 rounded-xl bg-white/15 border border-white/40 text-white font-game text-xs sm:text-sm uppercase tracking-widest animate-pulse">
                  ${isLast ? 'Tap anywhere to view summary ▶' : `Tap anywhere for next (${this.seqIndex + 2}/${total}) ▶`}
                </span>
              `}
            </div>
          </div>
        </div>

        <div class="sm-card-flash fixed inset-0 z-50 pointer-events-none"
             style="background: radial-gradient(circle, #ffffff 0%, ${fx.primary} 65%, transparent 100%);"></div>
      </div>
    `;
  },

  renderCutsceneOverlay() {
    if (this.seqActive) return '';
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
    if (!this.showResultModal || this.effectUnit || this.seqActive) return '';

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
      const pool = UNIT_LIST.filter(u => u.rarity === t.rarity && !u.evoOnly && !u.secretStageOnly && !u.bpExclusive);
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
      ${this.renderSequenceOverlay()}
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