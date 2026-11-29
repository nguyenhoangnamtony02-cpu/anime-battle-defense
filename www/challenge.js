/* File: challenge.js
   3-Tier Timed Challenge Mode + Pre-Battle Boosters (2x Speed, 3x Speed, Max Lv & Lock)
   - 30m Challenge (Easy):    EXP, 5 Trait, 3 Stats Reroll, 50 YEN, Random 2 Stars
   - 24h Challenge (Hard):    Requires Mythical — EXP, 25 Trait, 15 Stats Reroll, 250 YEN, Random 5 Stars
   - 1 Week Challenge (Extreme): Requires Secret + Monarch — EXP, 150 Trait, 100 Stats Reroll, 900 YEN, Random 15 Stars
   Rules:
   - Each timer rotation randomly selects 3 DISTINCT Story stages (1 per difficulty).
   - Must have cleared that exact stage in Story Mode to enter.
   - Each challenge can only be cleared ONCE per rotation; wait for timer reset to play again. */

const ChallengeModule = {
  notice: '',
  timerHandle: null,
  lastBuckets: {},
  pendingTierId: null,

  boosterOptions: [
    { key: 'speed2x', label: '2x Speed', desc: 'Double speed',          free: true,  iconKey: null,       fallbackIcon: '⚡' },
    { key: 'speed3x', label: '3x Speed', desc: 'Triple speed (1/run)',  free: false, iconKey: 'speed_3x', fallbackIcon: '⏩' },
    { key: 'richCat', label: 'Max Lv',   desc: 'Max Wallet Lv (1/run)', free: false, iconKey: 'max_lv',   fallbackIcon: '💰' }
  ],

  TIERS: [
    {
      id: 'c30m',
      title: '30-MINUTE CHALLENGE',
      difficultyLabel: 'EASY',
      reqHint: 'Recommended: Standard Team',
      durationMs: 30 * 60 * 1000,
      energyCost: 5,
      accent: '#34d399',
      panelClass: 'neon-panel-emerald',
      borderClass: 'border-emerald-400/75',
      badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/60',
      btnClass: 'from-emerald-500 to-teal-600 border-emerald-300 shadow-[0_0_18px_rgba(16,185,129,0.45)]',
      scaling: {
        hpMult: 1.15,
        atkMult: 1.10,
        baseHpMult: 1.15,
        spawnRateMult: 1.0,
        forceBoss: false
      },
      rewards: {
        exp: 500,
        traitRerolls: 5,
        statRerolls: 3,
        yen: 50,
        randomStars: 2
      }
    },
    {
      id: 'c24h',
      title: '24-HOUR CHALLENGE',
      difficultyLabel: 'HARD',
      reqHint: 'Recommended: Mythical Units',
      durationMs: 24 * 60 * 60 * 1000,
      energyCost: 15,
      accent: '#fb923c',
      panelClass: 'neon-panel-amber',
      borderClass: 'border-orange-400/80',
      badgeClass: 'bg-orange-500/20 text-orange-300 border-orange-400/60',
      btnClass: 'from-orange-500 to-amber-600 border-amber-300 shadow-[0_0_20px_rgba(249,115,22,0.5)]',
      scaling: {
        hpMult: 12.0,
        atkMult: 5.5,
        baseHpMult: 10.0,
        spawnRateMult: 1.35,
        forceBoss: true
      },
      rewards: {
        exp: 3500,
        traitRerolls: 25,
        statRerolls: 15,
        yen: 250,
        randomStars: 5
      }
    },
    {
      id: 'c7d',
      title: 'WEEKLY CHALLENGE',
      difficultyLabel: 'EXTREME',
      reqHint: 'Recommended: Secret Unit + Monarch',
      durationMs: 7 * 24 * 60 * 60 * 1000,
      energyCost: 25,
      accent: '#f43f5e',
      panelClass: 'neon-panel-rose',
      borderClass: 'border-rose-500/85',
      badgeClass: 'bg-rose-500/20 text-rose-300 border-rose-400/60',
      btnClass: 'from-rose-600 to-purple-700 border-rose-300 shadow-[0_0_22px_rgba(244,63,94,0.55)]',
      scaling: {
        hpMult: 55.0,
        atkMult: 20.0,
        baseHpMult: 45.0,
        spawnRateMult: 1.65,
        forceBoss: true
      },
      rewards: {
        exp: 15000,
        traitRerolls: 150,
        statRerolls: 100,
        yen: 900,
        randomStars: 15
      }
    }
  ],

  init() {
    this.ensureBattleItems();
    this.ensureTimer();
    console.log('[ChallengeModule] Ready');
  },

  ensureBattleItems() {
    if (!PlayerState.battleItems) {
      PlayerState.battleItems = { gold_hunter: 0, max_lv: 0, speed_3x: 0, energy_refill: 0 };
    }
    return PlayerState.battleItems;
  },

  getItemQty(iconKey) {
    if (!iconKey) return Infinity;
    const items = this.ensureBattleItems();
    return items[iconKey] || 0;
  },

  toggleBooster(key) {
    const opt = this.boosterOptions.find(o => o.key === key);
    if (!opt) return;

    const currentlyOn = !!PlayerState.battleSettings[key];
    if (!currentlyOn && !opt.free) {
      const qty = this.getItemQty(opt.iconKey);
      if (qty <= 0) {
        UI.showToast(`Out of ${opt.label}! Buy more in Shop.`, 'error');
        return;
      }
    }

    PlayerState.battleSettings[key] = !currentlyOn;
    if (PlayerState.battleSettings[key]) {
      if (key === 'speed3x') PlayerState.battleSettings.speed2x = false;
      if (key === 'speed2x') PlayerState.battleSettings.speed3x = false;
    }
    this.refresh();
  },

  toggleLockBoosters() {
    PlayerState.battleSettings.locked = !PlayerState.battleSettings.locked;
    this.refresh();
  },

  ensureTimer() {
    if (this.timerHandle) return;
    this.timerHandle = setInterval(() => {
      if (UI.currentTab !== 'play' || StageModule.activeMode !== 'challenge') return;
      let rotated = false;
      this.TIERS.forEach(tier => {
        const bucket = this.getCurrentBucket(tier);
        if (this.lastBuckets[tier.id] !== undefined && this.lastBuckets[tier.id] !== bucket) {
          rotated = true;
        }
        this.lastBuckets[tier.id] = bucket;
        const el = document.getElementById(`challenge-timer-${tier.id}`);
        if (el) el.textContent = this.formatRemaining(tier);
      });
      if (rotated) {
        this.refresh();
      }
    }, 1000);
  },

  getCurrentBucket(tier) {
    return Math.floor(Date.now() / tier.durationMs);
  },

  formatRemaining(tier) {
    const now = Date.now();
    const nextReset = (Math.floor(now / tier.durationMs) + 1) * tier.durationMs;
    let diff = Math.max(0, Math.floor((nextReset - now) / 1000));

    const days = Math.floor(diff / 86400);
    diff %= 86400;
    const hours = Math.floor(diff / 3600);
    diff %= 3600;
    const mins = Math.floor(diff / 60);
    const secs = diff % 60;

    const pad = (n) => String(n).padStart(2, '0');
    if (days > 0) return `${days}d ${pad(hours)}:${pad(mins)}:${pad(secs)}`;
    if (hours > 0) return `${pad(hours)}:${pad(mins)}:${pad(secs)}`;
    return `${pad(mins)}:${pad(secs)}`;
  },

  // Deterministic hash so each cycle picks a consistent random stage across refreshes
  seededIndex(seed, mod) {
    let h = (seed ^ 0x9e3779b9) >>> 0;
    h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
    h = (h ^ (h >>> 16)) >>> 0;
    return h % mod;
  },

  // Returns a map of { c7d: stageObj, c24h: stageObj, c30m: stageObj } — guaranteed 3 DIFFERENT Story stages
  getActiveAssignments() {
    const allStages = [];
    const maps = typeof StoryModule !== 'undefined' ? StoryModule.maps : [];
    const perMap = typeof StoryModule !== 'undefined' ? StoryModule.STAGES_PER_MAP : 30;

    maps.forEach(m => {
      for (let s = 1; s <= perMap; s++) {
        allStages.push({
          key: `${m.id}_${s}`,
          map: m,
          mapId: m.id,
          stageNum: s
        });
      }
    });

    if (allStages.length === 0) return {};

    // Assign longest duration first (c7d -> c24h -> c30m) so shorter timers never collide with longer ones
    const orderedIds = ['c7d', 'c24h', 'c30m'];
    const usedKeys = new Set();
    const result = {};

    orderedIds.forEach((tierId, idx) => {
      const tier = this.TIERS.find(t => t.id === tierId);
      const bucket = this.getCurrentBucket(tier);
      let attempt = 0;
      let picked = allStages[0];

      while (attempt < allStages.length) {
        const seed = bucket * 100003 + (idx + 1) * 7919 + attempt * 31;
        const cand = allStages[this.seededIndex(seed, allStages.length)];
        if (!usedKeys.has(cand.key)) {
          picked = cand;
          usedKeys.add(cand.key);
          break;
        }
        attempt++;
      }

      result[tierId] = {
        ...picked,
        bucket,
        storyCleared: StoryModule.isStageCleared(picked.mapId, picked.stageNum),
        alreadyCleared: this.isClearedThisCycle(tierId, bucket)
      };
    });

    return result;
  },

  isClearedThisCycle(tierId, bucket) {
    if (!PlayerState.challengeProgress) {
      PlayerState.challengeProgress = { c30m: -1, c24h: -1, c7d: -1 };
    }
    return PlayerState.challengeProgress[tierId] === bucket;
  },

  openBoosterModal(tierId) {
    DataHelper.syncEnergy();
    const tier = this.TIERS.find(t => t.id === tierId);
    if (!tier) return;

    const assignments = this.getActiveAssignments();
    const assign = assignments[tierId];
    if (!assign) return;

    if (!assign.storyCleared) {
      UI.showToast(`Locked! Clear ${assign.map.name} - Stage ${assign.stageNum} in Story first.`, 'warn');
      return;
    }
    if (assign.alreadyCleared) {
      UI.showToast('Already cleared this rotation! Wait for timer reset.', 'info');
      return;
    }
    if (PlayerState.deck.length === 0) {
      UI.showToast('Equip at least 1 unit before entering Challenge!', 'error');
      return;
    }
    if (PlayerState.energy < tier.energyCost) {
      UI.showToast(`Not enough Energy! Need ${tier.energyCost} Energy.`, 'error');
      return;
    }

    this.pendingTierId = tierId;
    this.refresh();
  },

  closeBoosterModal() {
    this.pendingTierId = null;
    this.refresh();
  },

  confirmStartChallenge() {
    const tierId = this.pendingTierId;
    if (!tierId) return;
    this.pendingTierId = null;
    this.startChallenge(tierId);
  },

  startChallenge(tierId) {
    DataHelper.syncEnergy();
    const tier = this.TIERS.find(t => t.id === tierId);
    if (!tier) return;

    const assignments = this.getActiveAssignments();
    const assign = assignments[tierId];
    if (!assign) return;

    if (!assign.storyCleared) {
      UI.showToast(`Locked! Clear ${assign.map.name} - Stage ${assign.stageNum} in Story first.`, 'warn');
      return;
    }

    if (assign.alreadyCleared) {
      UI.showToast('Already cleared this rotation! Wait for timer reset.', 'info');
      return;
    }

    if (PlayerState.deck.length === 0) {
      UI.showToast('Equip at least 1 unit before entering Challenge!', 'error');
      return;
    }

    if (PlayerState.energy < tier.energyCost) {
      UI.showToast(`Not enough Energy! Need ${tier.energyCost} Energy.`, 'error');
      return;
    }

    // Consume enabled Pre-Battle Boosters
    const items = this.ensureBattleItems();
    let useSpeed3x = false;
    let useMaxLv = false;

    if (PlayerState.battleSettings.speed3x) {
      if ((items.speed_3x || 0) > 0) {
        items.speed_3x -= 1;
        useSpeed3x = true;
      } else {
        PlayerState.battleSettings.speed3x = false;
      }
    }
    if (PlayerState.battleSettings.richCat) {
      if ((items.max_lv || 0) > 0) {
        items.max_lv -= 1;
        useMaxLv = true;
      } else {
        PlayerState.battleSettings.richCat = false;
      }
    }
    const useSpeed2x = !useSpeed3x && !!PlayerState.battleSettings.speed2x;

    PlayerState.energy -= tier.energyCost;
    UI.renderHUD();
    BattleModule.startChallenge(tier, assign.map, assign.stageNum, assign.bucket, {
      useSpeed2x,
      useSpeed3x,
      useMaxLv
    });
  },

  // Called by BattleModule upon destroying the Enemy Base in Challenge Mode
  onBattleVictory(challengeCfg) {
    const { tier, bucket } = challengeCfg;
    if (!PlayerState.challengeProgress) {
      PlayerState.challengeProgress = { c30m: -1, c24h: -1, c7d: -1 };
    }
    if (!PlayerState.stars) {
      PlayerState.stars = { star_green: 0, star_blue: 0, star_red: 0, star_purple: 0, star_gold: 0, star_rainbow: 0 };
    }

    // Mark cleared for this rotation so it cannot be replayed until reset
    PlayerState.challengeProgress[tier.id] = bucket;

    const r = tier.rewards;
    PlayerState.exp += r.exp;
    PlayerState.traitRerolls += r.traitRerolls;
    PlayerState.statRerolls += r.statRerolls;
    PlayerState.yen += r.yen;

    // Roll random stars out of the 6 stars
    const starCounts = {};
    const pool = typeof STAR_LIST !== 'undefined' ? STAR_LIST : [];
    for (let i = 0; i < r.randomStars; i++) {
      if (pool.length === 0) break;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      PlayerState.stars[pick.id] = (PlayerState.stars[pick.id] || 0) + 1;
      starCounts[pick.id] = (starCounts[pick.id] || 0) + 1;
    }

    const rolledStars = Object.keys(starCounts).map(id => {
      const meta = pool.find(s => s.id === id) || { id, name: id, color: '#facc15' };
      return {
        id,
        name: meta.name,
        color: meta.color,
        qty: starCounts[id]
      };
    });

    // Auto-reset boosters unless LOCKED
    const items = this.ensureBattleItems();
    if (!PlayerState.battleSettings.locked) {
      PlayerState.battleSettings.speed2x = false;
      PlayerState.battleSettings.speed3x = false;
      PlayerState.battleSettings.richCat = false;
    } else {
      if ((items.speed_3x || 0) <= 0) PlayerState.battleSettings.speed3x = false;
      if ((items.max_lv || 0) <= 0) PlayerState.battleSettings.richCat = false;
    }

    UI.renderHUD();
    return {
      isChallenge: true,
      yen: r.yen,
      exp: r.exp,
      rerolls: r.traitRerolls,
      statRerolls: r.statRerolls,
      rolledStars
    };
  },

  refresh() {
    const container = document.getElementById('app-content');
    if (container && UI.currentTab === 'play' && StageModule.activeMode === 'challenge') {
      container.innerHTML = StageModule.render();
    }
  },

  renderBoosterModal(assignments) {
    if (!this.pendingTierId) return '';
    const tier = this.TIERS.find(t => t.id === this.pendingTierId);
    if (!tier) return '';
    const assign = assignments[this.pendingTierId];
    const stageLabel = assign ? `${assign.map.name} • Stage ${assign.stageNum}` : '';
    const locked = !!PlayerState.battleSettings.locked;

    return `
      <div onclick="if (event.target === this) ChallengeModule.closeBoosterModal()"
           class="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="cutscene-pop bg-slate-900 border-2 border-cyan-400/80 rounded-3xl p-5 max-w-md w-full shadow-[0_0_45px_rgba(34,211,238,0.35)] flex flex-col gap-4">

          <div class="flex items-start justify-between gap-3 pb-2.5 border-b border-slate-800">
            <div>
              <div class="text-[10px] font-extrabold uppercase tracking-widest text-cyan-300">Pre-Battle Boosters</div>
              <h3 class="font-game text-xl font-bold uppercase text-white leading-tight mt-0.5">${tier.title}</h3>
              ${stageLabel ? `<div class="text-[11px] font-bold text-slate-400 mt-0.5">${stageLabel}</div>` : ''}
            </div>
            <button onclick="ChallengeModule.toggleLockBoosters()"
                    class="px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider border transition shrink-0 ${
                      locked
                        ? 'bg-amber-500/20 text-amber-300 border-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.3)]'
                        : 'bg-slate-950 text-slate-400 hover:text-white border-slate-700'
                    }">
              ${locked ? 'LOCKED (AUTO)' : 'UNLOCKED'}
            </button>
          </div>

          <div class="flex flex-col gap-2">
            ${this.boosterOptions.map(opt => {
              const qty = this.getItemQty(opt.iconKey);
              const outOfStock = !opt.free && qty <= 0;
              const active = !!PlayerState.battleSettings[opt.key] && !outOfStock;
              return `
                <button onclick="ChallengeModule.toggleBooster('${opt.key}')"
                        class="w-full text-left px-3.5 py-2.5 rounded-xl border transition flex items-center justify-between gap-3 ${
                          active
                            ? 'bg-sky-500/20 border-sky-400 text-white shadow-[0_0_14px_rgba(56,189,248,0.28)]'
                            : outOfStock
                              ? 'bg-slate-950/60 border-slate-800 text-slate-500 opacity-75 hover:border-rose-500/50'
                              : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'
                        }">
                  <div class="flex items-center gap-3 min-w-0">
                    <span class="w-9 h-9 rounded-xl bg-slate-900 border border-slate-700/80 flex items-center justify-center shrink-0">
                      ${opt.iconKey ? AvatarHelper.renderCurrencyIcon(opt.iconKey, 'w-6 h-6', opt.fallbackIcon) : `<span class="text-lg">${opt.fallbackIcon}</span>`}
                    </span>
                    <div class="min-w-0">
                      <div class="text-xs font-extrabold ${active ? 'text-sky-200' : 'text-white'}">${opt.label}</div>
                      <div class="text-[10px] font-bold text-slate-400 truncate">${opt.desc}</div>
                    </div>
                  </div>
                  <div class="flex items-center gap-2 shrink-0">
                    <span class="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded ${
                      opt.free
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : outOfStock
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                          : 'bg-slate-900 text-amber-300 border border-amber-400/40'
                    }">
                      ${opt.free ? 'FREE' : `x${qty}`}
                    </span>
                    <span class="w-5 h-5 rounded-md border flex items-center justify-center text-[11px] font-extrabold ${
                      active ? 'bg-sky-400 border-sky-200 text-slate-950' : 'bg-slate-900 border-slate-700 text-transparent'
                    }">✓</span>
                  </div>
                </button>
              `;
            }).join('')}
          </div>

          <div class="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-800">
            <button onclick="ChallengeModule.closeBoosterModal()"
                    class="py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-game text-xs uppercase font-bold border border-slate-600 transition">
              Cancel
            </button>
            <button onclick="ChallengeModule.confirmStartChallenge()"
                    class="py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:brightness-110 text-white font-game text-sm uppercase tracking-wider font-bold border border-amber-300 shadow-[0_0_20px_rgba(249,115,22,0.5)] transition">
              ▶ START (${tier.energyCost} ⚡)
            </button>
          </div>

        </div>
      </div>
    `;
  },

  render() {
    this.ensureTimer();
    const assignments = this.getActiveAssignments();

    return `
      ${this.renderBoosterModal(assignments)}
      <div class="h-full flex flex-col gap-3 min-h-0 overflow-y-auto pr-1">

        <!-- Header Bar -->
        <div class="neon-panel neon-panel-cyan rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div>
            <div class="text-[11px] font-extrabold uppercase tracking-widest text-cyan-300">Timed Rotation Trials</div>
            <h2 class="font-game text-2xl font-bold uppercase tracking-wider text-white neon-title">CHALLENGE MODE</h2>
            <p class="text-xs font-bold text-slate-300/80 mt-0.5">
              Each timer picks a different Story stage. Clear it in Story to unlock • 1 clear per rotation!
            </p>
          </div>
          <div class="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-950/90 border border-sky-400/60 text-xs font-extrabold">
            ${AvatarHelper.renderCurrencyIcon('energy', 'w-5 h-5', '⚡')}
            <span class="text-sky-200 uppercase">Energy:</span>
            <span class="text-cyan-300">${PlayerState.energy} / ${PlayerState.maxEnergy}</span>
          </div>
        </div>

        <!-- 3 Challenge Tier Cards -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 flex-1">
          ${this.TIERS.map(tier => {
            const assign = assignments[tier.id];
            this.lastBuckets[tier.id] = assign ? assign.bucket : -1;
            const r = tier.rewards;
            const stageLabel = assign ? `${assign.map.name} — Stage ${assign.stageNum}` : 'Unknown Stage';
            const lockedStory = !assign || !assign.storyCleared;
            const cleared = assign && assign.alreadyCleared;
            const canPlay = !lockedStory && !cleared;

            let btnLabel = `PLAY (${tier.energyCost} Energy)`;
            if (cleared) btnLabel = 'CLEARED • WAIT RESET';
            else if (lockedStory) btnLabel = 'LOCKED (CLEAR STORY)';

            return `
              <div class="neon-panel ${tier.panelClass} border-2 ${tier.borderClass} rounded-2xl p-4 flex flex-col justify-between gap-3">
                <div class="flex flex-col gap-2.5">
                  <!-- Top Row: Difficulty Badge + Live Reset Countdown -->
                  <div class="flex items-center justify-between gap-2">
                    <span class="px-2.5 py-1 rounded-lg text-[11px] font-extrabold uppercase border ${tier.badgeClass}">
                      ${tier.difficultyLabel}
                    </span>
                    <div class="px-2.5 py-1 rounded-lg bg-slate-950/90 border border-slate-700 text-[11px] font-extrabold text-slate-300">
                      Reset: <span id="challenge-timer-${tier.id}" class="text-amber-300 font-mono">${this.formatRemaining(tier)}</span>
                    </div>
                  </div>

                  <!-- Title & Requirement Hint -->
                  <div>
                    <div class="font-game text-xl font-bold text-white uppercase tracking-wide leading-tight">${tier.title}</div>
                    <div class="text-[11px] font-bold mt-0.5" style="color: ${tier.accent}">${tier.reqHint}</div>
                  </div>

                  <!-- Selected Random Story Stage Box -->
                  <div class="neon-box rounded-xl p-3 border ${lockedStory ? 'border-rose-500/50' : cleared ? 'border-emerald-500/50' : 'border-sky-400/40'}">
                    <div class="flex items-center justify-between gap-2 mb-1">
                      <span class="text-[10px] font-extrabold uppercase text-slate-400">Active Challenge Stage</span>
                      <span class="px-2 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                        cleared
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/50'
                          : lockedStory
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-400/50'
                            : 'bg-sky-500/20 text-sky-300 border border-sky-400/50'
                      }">
                        ${cleared ? 'CLEARED (1/1)' : lockedStory ? 'STORY LOCKED' : 'OPEN (0/1)'}
                      </span>
                    </div>
                    <div class="font-game text-sm font-bold text-white truncate">${stageLabel}</div>
                    ${lockedStory ? `
                      <div class="text-[10px] font-bold text-rose-300 mt-1">
                        Clear this stage in Story Mode to unlock!
                      </div>
                    ` : ''}
                  </div>

                  <!-- All Rewards Preview -->
                  <div>
                    <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                      Clear Rewards
                    </div>
                    <div class="grid grid-cols-2 gap-2 text-xs font-extrabold">
                      <div class="neon-box rounded-lg px-2.5 py-1.5 flex items-center gap-2">
                        ${AvatarHelper.renderCurrencyIcon('exp', 'w-5 h-5', '✨')}
                        <span class="text-emerald-400">+${r.exp.toLocaleString()} EXP</span>
                      </div>
                      <div class="neon-box rounded-lg px-2.5 py-1.5 flex items-center gap-2">
                        ${AvatarHelper.renderCurrencyIcon('yen', 'w-5 h-5', '💴')}
                        <span class="text-amber-300">+${r.yen.toLocaleString()} YEN</span>
                      </div>
                      <div class="neon-box rounded-lg px-2.5 py-1.5 flex items-center gap-2">
                        ${AvatarHelper.renderCurrencyIcon('trait_reroll', 'w-5 h-5', '🎲')}
                        <span class="text-fuchsia-300">+${r.traitRerolls} Trait</span>
                      </div>
                      <div class="neon-box rounded-lg px-2.5 py-1.5 flex items-center gap-2">
                        ${AvatarHelper.renderCurrencyIcon('stat_reroll', 'w-5 h-5', '📊')}
                        <span class="text-cyan-300">+${r.statRerolls} Stats</span>
                      </div>
                      <div class="col-span-2 neon-box rounded-lg px-2.5 py-1.5 flex items-center justify-between gap-2 border border-amber-400/35">
                        <div class="flex items-center gap-2">
                          ${AvatarHelper.renderCurrencyIcon('star_rainbow', 'w-5 h-5', '⭐')}
                          <span class="text-amber-200">Random ${r.randomStars} Stars</span>
                        </div>
                        <span class="text-[10px] font-bold text-slate-400">(from 6 Stars)</span>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Enter Challenge Button -->
                <button onclick="ChallengeModule.openBoosterModal('${tier.id}')"
                        ${!canPlay ? 'disabled' : ''}
                        class="w-full py-3 rounded-xl font-game text-sm uppercase tracking-wider font-bold border transition ${
                          canPlay
                            ? `bg-gradient-to-r ${tier.btnClass} hover:brightness-110 text-white`
                            : cleared
                              ? 'bg-emerald-950/60 text-emerald-300/80 border-emerald-500/40 cursor-not-allowed'
                              : 'bg-slate-900/85 text-slate-500 border-slate-700 cursor-not-allowed'
                        }">
                  ${btnLabel}
                </button>
              </div>
            `;
          }).join('')}
        </div>

      </div>
    `;
  }
};