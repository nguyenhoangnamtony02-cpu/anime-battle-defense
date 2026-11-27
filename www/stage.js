/* File: stage.js
   PLAY Mode Hub (Story, Raid, Challenge, Legend Stage)
   Neon Glass Style with Animated Hopping Unit Mascots on all 4 Mode Tiles */

const StageModule = {
  activeMode: null, // null | 'story' | 'raid' | 'challenge' | 'legend'

  init() {
    console.log('[StageModule] Ready');
  },

  selectMode(mode) {
    if (mode === 'raid') return; // Raid is chained & locked
    this.activeMode = mode;
    UI.switchTab('play', true);
  },

  backToModes() {
    this.activeMode = null;
    UI.switchTab('play', true);
  },

  getStorySummary() {
    if (typeof StoryModule === 'undefined') return '0/90 Cleared';
    const totalStages = StoryModule.maps.length * StoryModule.STAGES_PER_MAP;
    const cleared = PlayerState.storyProgress?.clearedStages?.length || 0;
    return `${cleared}/${totalStages} Cleared`;
  },

  renderModeSelectionHub() {
    const nextSec = DataHelper.syncEnergy();
    const isFull = PlayerState.energy >= PlayerState.maxEnergy;

    return `
      <div class="max-w-5xl mx-auto h-full flex flex-col gap-5">
        <!-- Header + Live Energy Pill -->
        <div class="flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div>
            <h2 class="font-game text-3xl font-bold uppercase tracking-wider text-white neon-title">Select Battle Mode</h2>
            <p class="text-xs font-bold text-slate-400 mt-0.5">Choose a battle mode to earn YEN, EXP, Trait Rerolls & rare rewards</p>
          </div>

          <div class="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-950/90 border border-sky-400/60 shadow-[0_0_14px_rgba(56,189,248,0.25)] text-xs font-extrabold">
            ${AvatarHelper.renderCurrencyIcon('energy', 'w-5 h-5', '⚡')}
            <span class="text-sky-200 uppercase">Energy:</span>
            <span class="text-cyan-300">${PlayerState.energy} / ${PlayerState.maxEnergy}</span>
            ${!isFull ? `<span class="text-[10px] text-slate-400 ml-1">(+1 in ${nextSec}s)</span>` : ''}
          </div>
        </div>

        <!-- 4 Big Mode Cards with Hopping Units -->
        <div class="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-5 min-h-0 pb-2">
          <!-- 1. STORY MODE -->
          <button onclick="StageModule.selectMode('story')"
                  class="relative overflow-hidden rounded-2xl p-6 text-left border-2 border-amber-400 bg-gradient-to-br from-amber-600/25 via-orange-800/20 to-slate-900 hover:brightness-115 hover:-translate-y-1 transition flex flex-col justify-between shadow-[0_8px_28px_rgba(245,158,11,0.3)]">
            <div class="flex items-center justify-between relative z-10">
              <span class="px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-200 text-[11px] font-extrabold uppercase tracking-wider">
                Campaign
              </span>
              <span class="text-xs font-extrabold text-amber-300 uppercase">
                ${this.getStorySummary()}
              </span>
            </div>
            ${UI.renderTileMascot('u_c04', 'w-24 h-24 sm:w-28 sm:h-28', 'right-20 bottom-10 opacity-95', '0.35s')}
            ${UI.renderTileMascot('u_c01', 'w-28 h-28 sm:w-32 sm:h-32', 'right-2 bottom-10', '0s')}
            <div class="relative z-10 max-w-[72%]">
              <div class="font-game text-4xl font-bold italic text-white uppercase tracking-wide">STORY</div>
              <div class="text-xs font-bold text-amber-100/80 mt-1">
                Conquer 3 Maps (90 Stages), defeat Bosses &amp; collect Medals to unlock Base Skins.
              </div>
            </div>
          </button>

          <!-- 2. RAID MODE (CHAINED & LOCKED — UNCLICKABLE) -->
          <div aria-disabled="true"
               class="relative overflow-hidden rounded-2xl p-6 text-left border-2 border-slate-700 bg-gradient-to-br from-rose-950/50 via-slate-900/90 to-slate-950 flex flex-col justify-between cursor-not-allowed select-none opacity-80">
            <div class="flex items-center justify-between relative z-10 opacity-45 grayscale">
              <span class="px-3 py-1 rounded-full bg-rose-500/20 border border-rose-400/50 text-rose-200 text-[11px] font-extrabold uppercase tracking-wider">
                Boss Rush
              </span>
              <span class="text-xs font-extrabold text-rose-300 uppercase">Locked</span>
            </div>
            <div class="opacity-30 grayscale pointer-events-none">
              ${UI.renderTileMascot('u_m01', 'w-24 h-24 sm:w-28 sm:h-28', 'right-20 bottom-10', '0.45s')}
              ${UI.renderTileMascot('u_s01', 'w-28 h-28 sm:w-32 sm:h-32', 'right-2 bottom-10', '0.1s')}
            </div>
            <div class="relative z-10 max-w-[72%] opacity-45 grayscale">
              <div class="font-game text-4xl font-bold italic text-white uppercase tracking-wide">RAID</div>
              <div class="text-xs font-bold text-rose-100/80 mt-1">
                Face powerful Raid Bosses for massive EXP, Evolution materials & bonus drops.
              </div>
            </div>

            <!-- Metallic Crossed Chains + Center Padlock Overlay -->
            <div class="absolute inset-0 z-20 pointer-events-none flex items-center justify-center bg-slate-950/45">
              <svg viewBox="0 0 400 220" preserveAspectRatio="none" class="absolute inset-0 w-full h-full">
                <!-- Diagonal Chain 1 (Top-Left to Bottom-Right) -->
                <line x1="-20" y1="-10" x2="420" y2="230" stroke="#0f172a" stroke-width="18" />
                <line x1="-20" y1="-10" x2="420" y2="230" stroke="#94a3b8" stroke-width="11" stroke-dasharray="16 8" stroke-linecap="round" />
                <line x1="-20" y1="-10" x2="420" y2="230" stroke="#334155" stroke-width="4" stroke-dasharray="16 8" />

                <!-- Diagonal Chain 2 (Bottom-Left to Top-Right) -->
                <line x1="-20" y1="230" x2="420" y2="-10" stroke="#0f172a" stroke-width="18" />
                <line x1="-20" y1="230" x2="420" y2="-10" stroke="#cbd5e1" stroke-width="11" stroke-dasharray="16 8" stroke-linecap="round" />
                <line x1="-20" y1="230" x2="420" y2="-10" stroke="#475569" stroke-width="4" stroke-dasharray="16 8" />
              </svg>

              <div class="relative z-30 flex flex-col items-center gap-1 px-4 py-2 rounded-2xl bg-slate-950/95 border-2 border-slate-400/80 shadow-[0_0_24px_rgba(0,0,0,0.9)]">
                <span class="text-3xl leading-none">🔒</span>
                <span class="font-game text-xs font-bold uppercase tracking-widest text-slate-200">LOCKED</span>
              </div>
            </div>
          </div>

          <!-- 3. CHALLENGE MODE -->
          <button onclick="StageModule.selectMode('challenge')"
                  class="relative overflow-hidden rounded-2xl p-6 text-left border-2 border-cyan-400 bg-gradient-to-br from-cyan-600/25 via-sky-800/20 to-slate-900 hover:brightness-115 hover:-translate-y-1 transition flex flex-col justify-between shadow-[0_8px_28px_rgba(34,211,238,0.28)]">
            <div class="flex items-center justify-between relative z-10">
              <span class="px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/50 text-cyan-200 text-[11px] font-extrabold uppercase tracking-wider">
                Special Rules
              </span>
              <span class="text-xs font-extrabold text-cyan-300 uppercase">Daily Trials</span>
            </div>
            ${UI.renderTileMascot('u_l05', 'w-24 h-24 sm:w-28 sm:h-28', 'right-20 bottom-10 opacity-95', '0.55s')}
            ${UI.renderTileMascot('u_m02', 'w-28 h-28 sm:w-32 sm:h-32', 'right-2 bottom-10', '0.2s')}
            <div class="relative z-10 max-w-[72%]">
              <div class="font-game text-4xl font-bold italic text-white uppercase tracking-wide">CHALLENGE</div>
              <div class="text-xs font-bold text-cyan-100/80 mt-1">
                Test your team under unique modifiers to farm Trait Rerolls & Stats Rerolls.
              </div>
            </div>
          </button>

          <!-- 4. LEGEND STAGE -->
          <button onclick="StageModule.selectMode('legend')"
                  class="relative overflow-hidden rounded-2xl p-6 text-left border-2 border-purple-400 bg-gradient-to-br from-purple-600/25 via-violet-800/20 to-slate-900 hover:brightness-115 hover:-translate-y-1 transition flex flex-col justify-between shadow-[0_8px_28px_rgba(168,85,247,0.3)]">
            <div class="flex items-center justify-between relative z-10">
              <span class="px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/50 text-purple-200 text-[11px] font-extrabold uppercase tracking-wider">
                Endgame
              </span>
              <span class="text-xs font-extrabold text-purple-300 uppercase">Extreme Difficulty</span>
            </div>
            ${UI.renderTileMascot('u_m04', 'w-24 h-24 sm:w-28 sm:h-28', 'right-20 bottom-10 opacity-95', '0.65s')}
            ${UI.renderTileMascot('u_m03', 'w-28 h-28 sm:w-32 sm:h-32', 'right-2 bottom-10', '0.3s')}
            <div class="relative z-10 max-w-[72%]">
              <div class="font-game text-4xl font-bold italic text-white uppercase tracking-wide">LEGEND STAGE</div>
              <div class="text-xs font-bold text-purple-100/80 mt-1">
                Elite anime chapters with extreme waves and exclusive Legendary rewards.
              </div>
            </div>
          </button>

        </div>
      </div>
    `;
  },

  render() {
    if (!this.activeMode) {
      return this.renderModeSelectionHub();
    }

    let title = '';
    let bodyHTML = '';

    if (this.activeMode === 'story') {
      title = 'Story Mode';
      bodyHTML = typeof StoryModule !== 'undefined' ? StoryModule.render() : '';
    } else if (this.activeMode === 'raid') {
      title = 'Raid Mode';
      bodyHTML = typeof RaidModule !== 'undefined' && RaidModule.render
        ? RaidModule.render()
        : `<div class="h-full neon-panel neon-panel-rose rounded-2xl p-8 flex items-center justify-center text-slate-300 font-bold">Raid Mode coming soon!</div>`;
    } else if (this.activeMode === 'challenge') {
      title = 'Challenge Mode';
      bodyHTML = typeof ChallengeModule !== 'undefined' && ChallengeModule.render
        ? ChallengeModule.render()
        : `<div class="h-full neon-panel neon-panel-cyan rounded-2xl p-8 flex items-center justify-center text-slate-300 font-bold">Challenge Mode coming soon!</div>`;
    } else if (this.activeMode === 'legend') {
      title = 'Legend Stage';
      bodyHTML = typeof LegendStageModule !== 'undefined' && LegendStageModule.render
        ? LegendStageModule.render()
        : `<div class="h-full neon-panel neon-panel-purple rounded-2xl p-8 flex items-center justify-center text-slate-300 font-bold">Legend Stage coming soon!</div>`;
    }

    return `
      <div class="max-w-6xl mx-auto h-full flex flex-col gap-3">
        <div class="flex flex-wrap items-center justify-between gap-2 shrink-0">
          <button onclick="StageModule.backToModes()"
                  class="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-extrabold uppercase tracking-wider border border-slate-700 transition">
            &lt; Back to Play
          </button>
          <span class="font-game text-sm uppercase tracking-wider text-amber-300">
            ${title}
          </span>
        </div>

        <div class="flex-1 min-h-0 overflow-hidden">
          ${bodyHTML}
        </div>
      </div>
    `;
  }
};