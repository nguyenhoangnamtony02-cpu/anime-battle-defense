/* File: www/secret_cinematic.js
   Drop-in Cinematic Transition for Secret Stage (Mihark)
   - Automatically hooks BattleModule.startSecretMiharkStage without modifying battle.js
   - Plays a 3-phase fullscreen anime cutscene:
     1. Anomaly Darkness & Boss Warning
     2. Emerald Greatsword Slash tearing across the screen
     3. Mihark Secret Reveal + Auto/Click Enter into Battle (with 2.2s prep grace time) */

const SecretCinematic = {
  active: false,
  timers: [],
  pendingArgs: null,
  origStartFn: null,

  init() {
    if (typeof BattleModule === 'undefined' || typeof BattleModule.startSecretMiharkStage !== 'function') {
      return;
    }
    if (BattleModule._secretCinematicHooked) return;

    this.origStartFn = BattleModule.startSecretMiharkStage.bind(BattleModule);
    BattleModule._secretCinematicHooked = true;

    BattleModule.startSecretMiharkStage = (map, opts = {}) => {
      if (opts && opts._skipCinematic) {
        return this.launchBattleNow(map, opts);
      }
      this.play(map, opts);
    };

    this.injectStyles();
    console.log('[SecretCinematic] Hooked BattleModule.startSecretMiharkStage');
  },

  injectStyles() {
    if (document.getElementById('secret-cinematic-styles')) return;
    const style = document.createElement('style');
    style.id = 'secret-cinematic-styles';
    style.textContent = `
      @keyframes scSlashTear {
        0%   { transform: translate(-50%, -50%) rotate(-16deg) scaleX(0); opacity: 0; }
        18%  { transform: translate(-50%, -50%) rotate(-16deg) scaleX(1.15); opacity: 1; }
        70%  { transform: translate(-50%, -50%) rotate(-16deg) scaleX(1.25) scaleY(2.2); opacity: 0.95; }
        100% { transform: translate(-50%, -50%) rotate(-16deg) scaleX(1.3) scaleY(0.1); opacity: 0; }
      }
      @keyframes scEmeraldFlash {
        0%   { opacity: 0; }
        25%  { opacity: 0.95; }
        100% { opacity: 0; }
      }
      @keyframes scMiharkPop {
        0%   { opacity: 0; transform: scale(0.68) translateY(18px); }
        65%  { opacity: 1; transform: scale(1.05) translateY(-2px); }
        100% { opacity: 1; transform: scale(1) translateY(0); }
      }
      @keyframes scWarnPulse {
        0%, 100% { opacity: 0.65; transform: scale(0.98); }
        50%      { opacity: 1; transform: scale(1.03); }
      }
      .sc-slash-tear   { animation: scSlashTear 0.85s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
      .sc-emerald-flash { animation: scEmeraldFlash 0.72s ease-out forwards; }
      .sc-mihark-pop   { animation: scMiharkPop 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
      .sc-warn-pulse   { animation: scWarnPulse 0.75s ease-in-out infinite; }
    `;
    document.head.appendChild(style);
  },

  clearTimers() {
    this.timers.forEach(t => clearTimeout(t));
    this.timers = [];
  },

  removeOverlay() {
    const el = document.getElementById('secret-mihark-cinematic');
    if (el) el.remove();
  },

  play(map, opts = {}) {
    if (this.active) return;
    this.active = true;
    this.pendingArgs = { map, opts };
    this.clearTimers();

    // Pause current battle loop cleanly during transition
    if (typeof BattleModule !== 'undefined') {
      BattleModule.paused = true;
      BattleModule.resultState = null;
    }

    if (typeof SoundFX !== 'undefined') SoundFX.play('boss');

    this.renderPhase('warning');

    // Phase 2: Giant Emerald Sword Slash tears across the screen
    this.timers.push(setTimeout(() => {
      if (!this.active) return;
      if (typeof SoundFX !== 'undefined') {
        SoundFX.play('wave');
        SoundFX.play('secret');
      }
      this.renderPhase('slash');
    }, 1050));

    // Phase 3: Mihark Dramatic Reveal
    this.timers.push(setTimeout(() => {
      if (!this.active) return;
      this.renderPhase('reveal');
    }, 1780));

    // Auto-enter Secret Battle cleanly after reveal settles
    this.timers.push(setTimeout(() => {
      if (!this.active) return;
      this.finishAndEnterBattle();
    }, 4400));
  },

  renderPhase(phase) {
    this.removeOverlay();

    const overlay = document.createElement('div');
    overlay.id = 'secret-mihark-cinematic';
    overlay.className = 'fixed inset-0 z-[220] bg-black flex flex-col items-center justify-center overflow-hidden select-none';

    const miharkUnit =
      (typeof DataHelper !== 'undefined' && (DataHelper.getUnit('u_m06') || DataHelper.getBoss('b_secret_m1'))) ||
      { id: 'u_m06', name: 'Mihark', rarity: 'Mythical', img: 'assets/units/u_m06.png' };

    if (phase === 'warning') {
      overlay.innerHTML = `
        <div class="absolute inset-0 pointer-events-none"
             style="background: radial-gradient(circle, rgba(16,185,129,0.18) 0%, rgba(2,6,23,0.98) 72%);"></div>

        <div class="relative z-10 flex flex-col items-center text-center px-6 sc-warn-pulse">
          <div class="px-5 py-1.5 rounded-full bg-emerald-950/90 border-2 border-emerald-400/80 text-emerald-300 text-xs font-extrabold uppercase tracking-[0.3em] shadow-[0_0_24px_rgba(16,185,129,0.55)] mb-4">
            ⚠ SECRET ANOMALY DETECTED ⚠
          </div>
          <div class="font-game text-3xl sm:text-5xl font-bold italic uppercase tracking-wider text-white drop-shadow-[0_0_24px_rgba(16,185,129,0.75)]">
            A SHADOW APPROACHES...
          </div>
          <div class="text-xs sm:text-sm font-extrabold uppercase tracking-[0.25em] text-emerald-300/80 mt-3">
            STAGE 30 CLEARED • HIDDEN CHALLENGER AWAKENING
          </div>
        </div>
      `;
    } else if (phase === 'slash') {
      overlay.innerHTML = `
        <div class="evo-stage-shake relative w-full h-full flex items-center justify-center overflow-hidden"
             style="background: radial-gradient(circle, rgba(16,185,129,0.42) 0%, rgba(2,6,23,0.98) 75%);">
          <!-- Giant Diagonal Emerald Sword Slash Tearing Across Screen -->
          <div class="sc-slash-tear absolute top-1/2 left-1/2 w-[150vw] h-16 sm:h-24 pointer-events-none"
               style="background: linear-gradient(90deg, transparent 0%, #10b981 18%, #ffffff 50%, #34d399 82%, transparent 100%);
                      box-shadow: 0 0 60px #10b981, 0 0 120px #34d399;"></div>
          <div class="sc-slash-tear absolute top-1/2 left-1/2 w-[140vw] h-5 pointer-events-none"
               style="background: linear-gradient(90deg, transparent 0%, #ffffff 30%, #ffffff 70%, transparent 100%);
                      box-shadow: 0 0 36px #ffffff; animation-delay: 0.06s;"></div>
        </div>
        <div class="sc-emerald-flash fixed inset-0 pointer-events-none"
             style="background: radial-gradient(circle, #ffffff 0%, #a7f3d0 45%, #10b981 100%);"></div>
      `;
    } else {
      const spriteHTML = (typeof AvatarHelper !== 'undefined' && typeof AvatarHelper.renderImg === 'function')
        ? AvatarHelper.renderImg(miharkUnit, 'unit', 'w-44 h-44 sm:w-52 sm:h-52')
        : `<img src="assets/units/u_m06.png" class="w-44 h-44 object-contain" alt="Mihark" />`;

      overlay.onclick = () => this.finishAndEnterBattle();
      overlay.className += ' cursor-pointer';
      overlay.innerHTML = `
        <div class="evo-stage-shake relative w-full h-full flex flex-col items-center justify-center p-6 overflow-hidden"
             style="background: radial-gradient(circle, rgba(16,185,129,0.5) 0%, rgba(6,78,59,0.65) 38%, rgba(2,6,23,0.98) 80%);">

          <!-- Rotating Emerald Sunburst -->
          <div class="sunburst-spin fixed w-[860px] h-[860px] rounded-full pointer-events-none opacity-30"
               style="background: repeating-conic-gradient(from 0deg, #10b981 0deg 8deg, #34d399 8deg 12deg, transparent 12deg 24deg);"></div>

          <!-- Shockwave Rings -->
          <div class="shockwave-ring fixed w-44 h-44 rounded-full pointer-events-none"
               style="border: 10px solid #10b981; box-shadow: 0 0 42px #10b981;"></div>
          <div class="shockwave-ring fixed w-44 h-44 rounded-full pointer-events-none"
               style="border: 6px solid #a7f3d0; box-shadow: 0 0 32px #34d399; animation-delay: 0.14s;"></div>

          <div class="sc-mihark-pop relative z-20 flex flex-col items-center text-center max-w-xl">
            <div class="px-5 py-1 rounded-full bg-slate-950/90 border-2 border-emerald-400 text-emerald-300 text-xs font-extrabold uppercase tracking-[0.28em] shadow-[0_0_22px_rgba(16,185,129,0.7)] mb-3">
              ⚔ SECRET STAGE UNLOCKED ⚔
            </div>

            <div class="relative flex items-center justify-center my-1">
              <div class="absolute w-56 h-56 rounded-full blur-2xl opacity-65 animate-pulse"
                   style="background: radial-gradient(circle, #a7f3d0 0%, #10b981 55%, transparent 75%);"></div>
              <div class="relative z-10 drop-shadow-[0_0_32px_rgba(52,211,153,0.95)]">
                ${spriteHTML}
              </div>
            </div>

            <div class="font-game text-5xl sm:text-6xl font-bold italic uppercase tracking-wider text-emerald-300 drop-shadow-[0_0_32px_rgba(16,185,129,0.95)]">
              MIHARK
            </div>

            <div class="text-xs sm:text-sm font-extrabold uppercase tracking-widest text-emerald-100/90 mt-1">
              The World's Greatest Swordsman Challenges You!
            </div>

            <div class="mt-3 flex flex-wrap items-center justify-center gap-2 text-[11px] font-extrabold">
              <span class="px-3 py-1 rounded-xl bg-slate-950/85 border border-emerald-400/60 text-emerald-300">
                ⚡ All Unit Cooldowns Reset
              </span>
              <span class="px-3 py-1 rounded-xl bg-slate-950/85 border border-amber-400/60 text-amber-300">
                🔥 Boosters Preserved
              </span>
            </div>

            <button onclick="event.stopPropagation(); SecretCinematic.finishAndEnterBattle();"
                    class="mt-5 px-7 py-2.5 rounded-xl bg-emerald-500/25 hover:bg-emerald-500/40 border-2 border-emerald-300 text-white font-game text-sm uppercase tracking-widest shadow-[0_0_20px_rgba(16,185,129,0.55)] transition animate-pulse cursor-pointer">
              ENTER BATTLE ▶
            </button>
          </div>
        </div>

        <div class="evo-flash-out fixed inset-0 z-50 pointer-events-none"
             style="background: radial-gradient(circle, #ffffff 0%, #a7f3d0 50%, #10b981 100%);"></div>
      `;
    }

    document.body.appendChild(overlay);
  },

  finishAndEnterBattle() {
    if (!this.active) return;
    const args = this.pendingArgs || {};
    this.active = false;
    this.pendingArgs = null;
    this.clearTimers();
    this.removeOverlay();
    this.launchBattleNow(args.map, args.opts);
  },

  launchBattleNow(map, opts = {}) {
    if (typeof this.origStartFn === 'function') {
      this.origStartFn(map, opts);
      // Give the player 2.2 seconds after entering the field before Mihark spawns
      if (typeof BattleModule !== 'undefined' && BattleModule.battleMode === 'secret') {
        BattleModule.spawnTimer = Math.max(BattleModule.spawnTimer || 0, 2.2);
      }
    }
  }
};

window.addEventListener('DOMContentLoaded', () => {
  SecretCinematic.init();
});