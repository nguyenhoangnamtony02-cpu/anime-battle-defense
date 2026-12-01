/* File: daily_reward.js
   7-Day Rotating Daily Login Reward System (100% Offline Local-Date Based)
   - Auto-opens once per session upon entering Lobby if today's reward is unclaimed
   - Day 7 Jackpot: Guaranteed Random Mythical Unit (with celebratory reveal popup) + YEN + Gold Hunter
   - Cycles seamlessly back to Day 1 after Day 7 is claimed */

const DailyRewardModule = {
  modalOpen: false,
  autoPromptedThisSession: false,
  mythicReveal: null, // { unit, status, levelLabel, tokenGain }

  DAYS: [
    {
      day: 1,
      title: 'Day 1',
      subtitle: 'Starter Supply',
      iconType: 'currency',
      iconKey: 'yen',
      fallbackIcon: '💴',
      accent: '#fbbf24',
      rewards: { yen: 300, exp: 1500 },
      summary: '+300 YEN • +1,500 EXP'
    },
    {
      day: 2,
      title: 'Day 2',
      subtitle: 'Trait & Energy',
      iconType: 'currency',
      iconKey: 'trait_reroll',
      fallbackIcon: '🎲',
      accent: '#e879f9',
      rewards: { traitRerolls: 5, energyRefill: 1 },
      summary: '+5 Trait • +1 Refill'
    },
    {
      day: 3,
      title: 'Day 3',
      subtitle: 'Stats & Stars',
      iconType: 'currency',
      iconKey: 'stat_reroll',
      fallbackIcon: '📊',
      accent: '#22d3ee',
      rewards: { statRerolls: 5, randomStars: 2 },
      summary: '+5 Stats • +2 Stars'
    },
    {
      day: 4,
      title: 'Day 4',
      subtitle: 'Battle Boosters',
      iconType: 'currency',
      iconKey: 'speed_3x',
      fallbackIcon: '⏩',
      accent: '#38bdf8',
      rewards: { yen: 500, speed_3x: 2, max_lv: 2 },
      summary: '+500 YEN • +2 3x • +2 MaxLv'
    },
    {
      day: 5,
      title: 'Day 5',
      subtitle: 'Reroll Vault',
      iconType: 'currency',
      iconKey: 'trait_reroll',
      fallbackIcon: '🎲',
      accent: '#c084fc',
      rewards: { traitRerolls: 10, statRerolls: 10 },
      summary: '+10 Trait • +10 Stats'
    },
    {
      day: 6,
      title: 'Day 6',
      subtitle: 'Limit Ascend Pack',
      iconType: 'currency',
      iconKey: 'limit_token',
      fallbackIcon: '🌟',
      accent: '#facc15',
      rewards: { yen: 1000, exp: 5000, randomStars: 3, limitTokens: 2 },
      summary: '+1K YEN • +5K EXP • +2 Limit'
    },
    {
      day: 7,
      title: 'Day 7 • JACKPOT',
      subtitle: 'Random Mythical Unit!',
      isJackpot: true,
      iconType: 'mythic',
      accent: '#fb923c',
      rewards: { randomMythic: true, yen: 1000, gold_hunter: 2 },
      summary: '1 Random MYTHICAL Unit + 1,000 YEN + 2 Gold Hunter'
    }
  ],

  init() {
    this.ensureState();
    console.log('[DailyRewardModule] Ready');
  },

  getTodayKey() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  },

  ensureState() {
    if (typeof PlayerState === 'undefined') return null;
    if (!PlayerState.dailyReward || typeof PlayerState.dailyReward !== 'object') {
      PlayerState.dailyReward = {
        claimedDays: 0,     // 0..7 claimed inside current cycle
        lastClaimDate: '',  // 'YYYY-MM-DD'
        cycle: 1
      };
    }
    const dr = PlayerState.dailyReward;
    if (typeof dr.claimedDays !== 'number' || dr.claimedDays < 0 || dr.claimedDays > 7) {
      dr.claimedDays = 0;
    }
    if (typeof dr.lastClaimDate !== 'string') dr.lastClaimDate = '';
    if (typeof dr.cycle !== 'number' || dr.cycle < 1) dr.cycle = 1;

    // If all 7 days were claimed on a previous day, roll over cleanly into the next 7-day cycle
    const today = this.getTodayKey();
    if (dr.claimedDays >= 7 && dr.lastClaimDate && dr.lastClaimDate !== today) {
      dr.claimedDays = 0;
      dr.cycle += 1;
    }
    return dr;
  },

  canClaimToday() {
    const dr = this.ensureState();
    if (!dr) return false;
    return dr.lastClaimDate !== this.getTodayKey();
  },

  getNextClaimDayNumber() {
    const dr = this.ensureState();
    if (!dr) return 1;
    if (!this.canClaimToday()) return dr.claimedDays; // Already claimed today
    return Math.min(7, dr.claimedDays + 1);
  },

  getTimeUntilMidnightText() {
    const now = new Date();
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
    const sec = Math.max(0, Math.floor((tomorrow.getTime() - now.getTime()) / 1000));
    const h = String(Math.floor(sec / 3600)).padStart(2, '0');
    const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
    return `${h}h ${m}m`;
  },

  updateBadgeDOM() {
    const badge = document.getElementById('hud-daily-badge');
    if (!badge) return;
    if (this.canClaimToday()) {
      badge.textContent = '!';
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  },

  maybeAutoOpenOnLobby() {
    if (this.autoPromptedThisSession) return;
    this.autoPromptedThisSession = true;
    if (this.canClaimToday()) {
      setTimeout(() => {
        if (typeof UI !== 'undefined' && UI.currentTab === 'lobby' && !this.modalOpen) {
          this.openModal();
        }
      }, 450);
    }
  },

  rollRandomMythicalUnit() {
    if (typeof UNIT_LIST === 'undefined') return null;
    let pool = UNIT_LIST.filter(u =>
      u.rarity === 'Mythical' && !u.evoOnly && !u.secretStageOnly && !u.bpExclusive
    );
    if (pool.length === 0) {
      pool = UNIT_LIST.filter(u => u.rarity === 'Mythical');
    }
    if (pool.length === 0) return null;

    const unit = pool[Math.floor(Math.random() * pool.length)];
    if (typeof DataHelper !== 'undefined' && typeof DataHelper.markUnitDiscovered === 'function') {
      DataHelper.markUnitDiscovered(unit.id);
    }

    const existing = PlayerState.inventory.find(i => i.unitId === unit.id);
    if (existing) {
      const maxPlus = typeof UserRank !== 'undefined' ? UserRank.getMaxPlusLevel(unit.rarity) : 100;
      const curPlus = existing.plusLv || 0;
      if (curPlus < maxPlus) {
        existing.plusLv = curPlus + 1;
        return { unit, status: 'PLUS', levelLabel: DataHelper.formatLevel(existing), tokenGain: 0 };
      }
      const tokenGain = (typeof RARITY_TOKEN_REWARD !== 'undefined' && RARITY_TOKEN_REWARD[unit.rarity]) || 350;
      PlayerState.tokens = (PlayerState.tokens || 0) + tokenGain;
      return { unit, status: 'TOKEN', levelLabel: DataHelper.formatLevel(existing), tokenGain };
    }

    const newUid = 'inv_daily_' + unit.id + '_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
    PlayerState.inventory.push({
      uid: newUid,
      unitId: unit.id,
      level: 1,
      plusLv: 0,
      limitBreak: 0,
      traitId: 't_none',
      isEvo: false
    });
    return { unit, status: 'NEW', levelLabel: 'Lv.1', tokenGain: 0 };
  },

  claimToday() {
    const dr = this.ensureState();
    if (!dr || !this.canClaimToday()) {
      UI.showToast('You already claimed today\'s reward! Come back tomorrow.', 'info');
      return;
    }

    const nextDay = Math.min(7, dr.claimedDays + 1);
    const cfg = this.DAYS.find(d => d.day === nextDay);
    if (!cfg) return;

    const rw = cfg.rewards || {};
    if (rw.yen) PlayerState.yen = (PlayerState.yen || 0) + rw.yen;
    if (rw.exp) PlayerState.exp = (PlayerState.exp || 0) + rw.exp;
    if (rw.traitRerolls) PlayerState.traitRerolls = (PlayerState.traitRerolls || 0) + rw.traitRerolls;
    if (rw.statRerolls) PlayerState.statRerolls = (PlayerState.statRerolls || 0) + rw.statRerolls;
    if (rw.limitTokens) PlayerState.limitTokens = (PlayerState.limitTokens || 0) + rw.limitTokens;

    if (!PlayerState.battleItems) {
      PlayerState.battleItems = { gold_hunter: 0, max_lv: 0, speed_3x: 0, energy_refill: 0 };
    }
    if (rw.energyRefill) PlayerState.battleItems.energy_refill = (PlayerState.battleItems.energy_refill || 0) + rw.energyRefill;
    if (rw.speed_3x) PlayerState.battleItems.speed_3x = (PlayerState.battleItems.speed_3x || 0) + rw.speed_3x;
    if (rw.max_lv) PlayerState.battleItems.max_lv = (PlayerState.battleItems.max_lv || 0) + rw.max_lv;
    if (rw.gold_hunter) PlayerState.battleItems.gold_hunter = (PlayerState.battleItems.gold_hunter || 0) + rw.gold_hunter;

    if (rw.randomStars) {
      if (!PlayerState.stars) {
        PlayerState.stars = { star_green: 0, star_blue: 0, star_red: 0, star_purple: 0, star_gold: 0, star_rainbow: 0 };
      }
      const pool = typeof STAR_LIST !== 'undefined' ? STAR_LIST : [];
      for (let i = 0; i < rw.randomStars; i++) {
        if (pool.length === 0) break;
        const pick = pool[Math.floor(Math.random() * pool.length)];
        PlayerState.stars[pick.id] = (PlayerState.stars[pick.id] || 0) + 1;
      }
    }

    let mythicPull = null;
    if (rw.randomMythic) {
      mythicPull = this.rollRandomMythicalUnit();
    }

    dr.claimedDays = nextDay;
    dr.lastClaimDate = this.getTodayKey();

    if (typeof SaveManager !== 'undefined') SaveManager.saveToStorage();
    if (typeof SoundFX !== 'undefined') {
      SoundFX.play(mythicPull ? 'mythic' : 'claim');
    }

    this.mythicReveal = mythicPull;
    this.updateBadgeDOM();
    if (typeof UI !== 'undefined') {
      UI.renderHUD();
      UI.showToast(
        mythicPull
          ? `Day 7 Jackpot! Received MYTHICAL ${mythicPull.unit.name}!`
          : `Claimed Day ${nextDay} Daily Reward!`,
        'success',
        1400
      );
    }

    this.renderModal();
  },

  closeMythicReveal() {
    this.mythicReveal = null;
    this.renderModal();
  },

  openModal() {
    this.modalOpen = true;
    this.mythicReveal = null;
    if (typeof SaveManager !== 'undefined') SaveManager.modalOpen = false;
    if (typeof UserRank !== 'undefined') UserRank.modalOpen = false;
    if (typeof QuestModule !== 'undefined') QuestModule.modalOpen = false;
    if (typeof CodeModule !== 'undefined') CodeModule.modalOpen = false;
    this.renderModal();
  },

  closeModal() {
    this.modalOpen = false;
    this.mythicReveal = null;
    const root = document.getElementById('settings-modal-root');
    if (root) root.innerHTML = '';
  },

  renderRewardPills(rw) {
    const pills = [];
    if (rw.yen) pills.push(`<span class="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-400/50 text-amber-300 text-[9px] font-extrabold">+${rw.yen.toLocaleString()} YEN</span>`);
    if (rw.exp) pills.push(`<span class="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/50 text-emerald-300 text-[9px] font-extrabold">+${rw.exp.toLocaleString()} EXP</span>`);
    if (rw.traitRerolls) pills.push(`<span class="px-1.5 py-0.5 rounded bg-fuchsia-500/15 border border-fuchsia-400/50 text-fuchsia-300 text-[9px] font-extrabold">+${rw.traitRerolls} Trait</span>`);
    if (rw.statRerolls) pills.push(`<span class="px-1.5 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/50 text-cyan-300 text-[9px] font-extrabold">+${rw.statRerolls} Stats</span>`);
    if (rw.randomStars) pills.push(`<span class="px-1.5 py-0.5 rounded bg-yellow-500/15 border border-yellow-400/50 text-yellow-200 text-[9px] font-extrabold">+${rw.randomStars} Stars</span>`);
    if (rw.limitTokens) pills.push(`<span class="px-1.5 py-0.5 rounded bg-amber-400/20 border border-yellow-300/70 text-yellow-300 text-[9px] font-extrabold">+${rw.limitTokens} Limit</span>`);
    if (rw.energyRefill) pills.push(`<span class="px-1.5 py-0.5 rounded bg-sky-500/15 border border-sky-400/50 text-sky-300 text-[9px] font-extrabold">+${rw.energyRefill} Refill</span>`);
    if (rw.speed_3x) pills.push(`<span class="px-1.5 py-0.5 rounded bg-indigo-500/15 border border-indigo-400/50 text-indigo-300 text-[9px] font-extrabold">+${rw.speed_3x} 3x Speed</span>`);
    if (rw.max_lv) pills.push(`<span class="px-1.5 py-0.5 rounded bg-orange-500/15 border border-orange-400/50 text-orange-300 text-[9px] font-extrabold">+${rw.max_lv} Max Lv</span>`);
    if (rw.gold_hunter) pills.push(`<span class="px-1.5 py-0.5 rounded bg-yellow-500/20 border border-yellow-400/60 text-yellow-300 text-[9px] font-extrabold">+${rw.gold_hunter} Gold Hunter</span>`);
    return pills.join('');
  },

  renderMythicRevealOverlay() {
    const m = this.mythicReveal;
    if (!m || !m.unit) return '';
    const u = m.unit;
    const r = DataHelper.getRarity(u.rarity);
    let badgeTxt = '★ NEW MYTHICAL UNIT! ★';
    if (m.status === 'PLUS') badgeTxt = `DUPLICATE +1 (${m.levelLabel})`;
    else if (m.status === 'TOKEN') badgeTxt = `MAX DUPE • +${m.tokenGain} TOKENS`;

    return `
      <div onclick="DailyRewardModule.closeMythicReveal()"
           class="fixed inset-0 z-[150] bg-slate-950/92 backdrop-blur-md flex flex-col items-center justify-center p-6 cursor-pointer overflow-hidden"
           style="background: radial-gradient(circle, rgba(249,115,22,0.58) 0%, rgba(124,45,18,0.82) 45%, rgba(2,6,23,0.98) 85%);">
        <div class="sunburst-spin fixed w-[760px] h-[760px] rounded-full pointer-events-none opacity-30"
             style="background: repeating-conic-gradient(from 0deg, #fb923c 0deg 10deg, #facc15 10deg 14deg, transparent 14deg 26deg);"></div>
        <div class="cutscene-pop relative z-10 flex flex-col items-center text-center max-w-md">
          <div class="px-5 py-1 rounded-full bg-slate-950/90 border-2 border-orange-400 text-orange-300 text-xs font-extrabold uppercase tracking-[0.25em] mb-4 shadow-lg">
            DAY 7 MYTHICAL JACKPOT!
          </div>
          <div class="p-3 rounded-3xl bg-slate-950/75 border-2 border-orange-400 shadow-[0_0_45px_rgba(249,115,22,0.7)] mb-4">
            ${AvatarHelper.renderImg(u, 'unit', 'w-40 h-40')}
          </div>
          <div class="font-game text-5xl font-bold italic uppercase tracking-wider drop-shadow-[0_0_24px_rgba(249,115,22,0.9)]"
               style="color: ${r.color}">
            ${u.name}
          </div>
          <div class="mt-2 px-4 py-1 rounded-xl bg-emerald-500/20 border border-emerald-400/60 text-emerald-300 text-xs font-extrabold uppercase">
            ${badgeTxt}
          </div>
          <div class="text-xs font-bold text-slate-200 mt-2">
            HP ${u.hp.toLocaleString()} • ATK ${u.atk.toLocaleString()} • Type: ${u.type}
          </div>
          <button onclick="event.stopPropagation(); DailyRewardModule.closeMythicReveal();"
                  class="mt-6 px-7 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-amber-300 text-white font-game text-sm uppercase tracking-widest animate-pulse">
            Tap anywhere to continue
          </button>
        </div>
      </div>
    `;
  },

  renderModal() {
    const root = document.getElementById('settings-modal-root');
    if (!root) return;
    if (!this.modalOpen) {
      root.innerHTML = '';
      return;
    }

    const dr = this.ensureState();
    const canClaim = this.canClaimToday();
    const activeDay = canClaim ? Math.min(7, dr.claimedDays + 1) : dr.claimedDays;
    const regularDays = this.DAYS.slice(0, 6);
    const day7 = this.DAYS[6];

    const day7Claimed = dr.claimedDays >= 7;
    const day7Ready = canClaim && activeDay === 7;

    root.innerHTML = `
      ${this.renderMythicRevealOverlay()}
      <div onclick="if (event.target === this) DailyRewardModule.closeModal()"
           class="fixed inset-0 z-[130] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 modal-backdrop-in">
        <div class="cutscene-pop bg-slate-900 border-2 border-amber-400/85 rounded-3xl p-5 max-w-3xl w-full max-h-[92vh] shadow-[0_0_55px_rgba(251,191,36,0.32)] flex flex-col gap-3.5 overflow-y-auto">

          <!-- Header -->
          <div class="flex items-center justify-between gap-3 pb-2.5 border-b border-slate-800 shrink-0">
            <div>
              <div class="flex items-center gap-2">
                <span class="px-2 py-0.5 rounded-lg bg-amber-500/20 border border-amber-400/60 text-amber-300 text-[10px] font-extrabold uppercase tracking-wider">
                  📅 7-DAY LOGIN BONUS
                </span>
                <span class="text-[11px] font-bold text-slate-400">Cycle #${dr.cycle} • Progress ${dr.claimedDays}/7</span>
              </div>
              <h3 class="font-game text-2xl font-bold uppercase text-white mt-0.5">DAILY REWARDS</h3>
            </div>
            <button onclick="DailyRewardModule.closeModal()"
                    class="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-extrabold uppercase border border-slate-600 transition">
              Close
            </button>
          </div>

          <!-- Days 1 -> 6 Grid -->
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            ${regularDays.map(d => {
              const claimed = dr.claimedDays >= d.day;
              const isToday = canClaim && activeDay === d.day;
              return `
                <div ${isToday ? 'onclick="DailyRewardModule.claimToday()"' : ''}
                     class="rounded-2xl p-3 border-2 flex flex-col justify-between gap-2 transition ${
                       isToday
                         ? 'border-amber-300 bg-gradient-to-b from-amber-500/25 to-slate-950/95 shadow-[0_0_20px_rgba(251,191,36,0.35)] cursor-pointer hover:brightness-110'
                         : claimed
                           ? 'border-emerald-500/45 bg-slate-950/60 opacity-75'
                           : 'border-slate-800 bg-slate-950/85'
                     }">
                  <div class="flex items-center justify-between gap-1">
                    <span class="font-game text-xs font-bold uppercase ${isToday ? 'text-amber-300' : claimed ? 'text-emerald-300' : 'text-slate-300'}">
                      ${d.title}
                    </span>
                    ${claimed
                      ? `<span class="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-extrabold uppercase">✓ Done</span>`
                      : isToday
                        ? `<span class="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[9px] font-extrabold uppercase animate-pulse">Claim!</span>`
                        : `<span class="text-[9px] font-bold text-slate-500 uppercase">Locked</span>`
                    }
                  </div>

                  <div class="flex items-center gap-2.5">
                    <div class="w-11 h-11 rounded-xl bg-slate-900 border border-slate-700/80 flex items-center justify-center shrink-0">
                      ${AvatarHelper.renderCurrencyIcon(d.iconKey, 'w-7 h-7', d.fallbackIcon)}
                    </div>
                    <div class="min-w-0 flex-1 flex flex-wrap gap-1">
                      ${this.renderRewardPills(d.rewards)}
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          <!-- DAY 7 SPECIAL BANNER: RANDOM 1 MYTHICAL UNIT -->
          <div ${day7Ready ? 'onclick="DailyRewardModule.claimToday()"' : ''}
               class="rounded-2xl p-4 border-2 flex flex-wrap items-center justify-between gap-4 transition ${
                 day7Ready
                   ? 'border-orange-300 bg-gradient-to-r from-orange-600/35 via-amber-500/25 to-rose-600/30 shadow-[0_0_28px_rgba(249,115,22,0.45)] cursor-pointer hover:brightness-110'
                   : day7Claimed
                     ? 'border-emerald-500/50 bg-slate-950/70 opacity-80'
                     : 'border-orange-500/60 bg-gradient-to-r from-orange-950/55 via-slate-950/90 to-rose-950/45'
               }">
            <div class="flex items-center gap-3.5 min-w-0 flex-1">
              <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500/30 to-rose-600/30 border-2 border-orange-400 flex items-center justify-center text-3xl shrink-0 shadow-[0_0_20px_rgba(249,115,22,0.45)]">
                🔥
              </div>
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="px-2 py-0.5 rounded-lg bg-orange-500/25 border border-orange-400 text-orange-200 text-[10px] font-extrabold uppercase tracking-wider">
                    ★ DAY 7 GRAND JACKPOT ★
                  </span>
                  ${day7Claimed ? `<span class="px-2 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-300 text-[10px] font-extrabold uppercase">✓ CLAIMED</span>` : ''}
                </div>
                <div class="font-game text-xl sm:text-2xl font-bold text-white leading-tight mt-0.5">
                  1 RANDOM <span class="text-orange-400">MYTHICAL</span> UNIT
                </div>
                <div class="flex flex-wrap items-center gap-1.5 mt-1.5">
                  <span class="px-2 py-0.5 rounded bg-orange-500/20 border border-orange-400/70 text-orange-200 text-[10px] font-extrabold">🐱 100% Random Mythical</span>
                  ${this.renderRewardPills(day7.rewards)}
                </div>
              </div>
            </div>

            <div class="shrink-0">
              ${day7Ready ? `
                <span class="inline-block px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-game text-xs uppercase font-bold border border-yellow-200 shadow-lg animate-pulse">
                  OPEN MYTHIC!
                </span>
              ` : day7Claimed ? `
                <span class="text-xs font-extrabold text-emerald-300 uppercase">Cycle Complete ✓</span>
              ` : `
                <span class="text-xs font-extrabold text-orange-300/80 uppercase">${7 - dr.claimedDays} Day(s) Left</span>
              `}
            </div>
          </div>

          <!-- Footer Action Bar -->
          <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800 shrink-0">
            <div class="text-xs font-bold text-slate-400">
              ${canClaim
                ? `Day ${activeDay} reward is ready to claim now!`
                : `Today's reward claimed! Next reward resets in <span class="text-amber-300 font-extrabold">${this.getTimeUntilMidnightText()}</span>.`}
            </div>
            <button onclick="DailyRewardModule.claimToday()"
                    ${!canClaim ? 'disabled' : ''}
                    class="px-6 py-2.5 rounded-xl font-game text-sm uppercase tracking-wider font-bold border transition ${
                      canClaim
                        ? 'bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 hover:brightness-110 text-white border-amber-200 shadow-[0_0_20px_rgba(249,115,22,0.5)] active:scale-95'
                        : 'bg-slate-800 text-slate-500 border-slate-700 cursor-not-allowed'
                    }">
              ${canClaim ? `CLAIM DAY ${activeDay} REWARD` : 'CLAIMED TODAY ✓'}
            </button>
          </div>

        </div>
      </div>
    `;
  }
};