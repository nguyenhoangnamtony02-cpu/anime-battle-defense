/* File: quest_code.js
   Complete Quest System (Daily / Weekly / Special) & Gift Code Redeemer
   - Smooth tab switching (updates inner list only without tearing down modal shell)
   - Daily: 5 core quests (Kill, Play Time, Stage, Summon, Challenge) + Complete All bonus quest
   - Weekly: 5 higher-tier quests + Complete All bonus quest
   - Automatically awards Battle Pass EXP on Daily/Weekly quest claims & DEVUNLOCKALL
   - Special: Empty placeholder ready for future events
   - Gift Codes Modal includes Official Discord Server link button
   - Auto-tracks Kills, Play Time, Stage Clears, Challenges & Summons */

const QuestModule = {
  modalOpen: false,
  activeTab: 'daily', // 'daily' | 'weekly' | 'special'
  timerHandle: null,
  _lastPitySnap: null,

  DAILY_QUESTS: [
    {
      id: 'd_kill',
      stat: 'kills',
      title: 'Enemy Hunter',
      desc: 'Defeat 50 enemies in battle.',
      target: 50,
      reward: { yen: 350, exp: 2000, statRerolls: 1 }
    },
    {
      id: 'd_time',
      stat: 'playSeconds',
      formatType: 'time',
      title: 'Dedicated Defender',
      desc: 'Play the game for 10 minutes today.',
      target: 600,
      reward: { yen: 300, exp: 2500, traitRerolls: 1 }
    },
    {
      id: 'd_stage',
      stat: 'stagesCleared',
      title: 'Stage Conqueror',
      desc: 'Clear 3 stages in any battle mode.',
      target: 3,
      reward: { yen: 450, exp: 2500, traitRerolls: 2 }
    },
    {
      id: 'd_summon',
      stat: 'summons',
      title: 'Lucky Summoner',
      desc: 'Summon 5 units from Banners.',
      target: 5,
      reward: { yen: 450, exp: 2500, statRerolls: 2 }
    },
    {
      id: 'd_chal',
      stat: 'challengesPlayed',
      title: 'Daily Challenger',
      desc: 'Play 1 Challenge stage.',
      target: 1,
      reward: { yen: 500, exp: 3000, energyRefill: 1 }
    },
    {
      id: 'd_all',
      isCompleteAll: true,
      title: 'Daily Master (Complete All)',
      desc: 'Complete all 5 Daily Quests above for a bonus reward!',
      target: 5,
      reward: { yen: 1000, exp: 6000, traitRerolls: 5, statRerolls: 5, energyRefill: 1 }
    }
  ],

  WEEKLY_QUESTS: [
    {
      id: 'w_kill',
      stat: 'kills',
      title: 'Slayer Legend',
      desc: 'Defeat 400 enemies in battle this week.',
      target: 400,
      reward: { yen: 1500, exp: 10000, statRerolls: 5 }
    },
    {
      id: 'w_time',
      stat: 'playSeconds',
      formatType: 'time',
      title: 'Veteran Commander',
      desc: 'Play the game for 60 minutes this week.',
      target: 3600,
      reward: { yen: 1200, exp: 10000, energyRefill: 2 }
    },
    {
      id: 'w_stage',
      stat: 'stagesCleared',
      title: 'Campaign Hero',
      desc: 'Clear 20 stages in any battle mode.',
      target: 20,
      reward: { yen: 2000, exp: 15000, traitRerolls: 6 }
    },
    {
      id: 'w_summon',
      stat: 'summons',
      title: 'Grand Summoner',
      desc: 'Summon 35 units from Banners.',
      target: 35,
      reward: { yen: 2200, exp: 15000, traitRerolls: 6, statRerolls: 6 }
    },
    {
      id: 'w_chal',
      stat: 'challengesPlayed',
      title: 'Trial Master',
      desc: 'Play 5 Challenge stages.',
      target: 5,
      reward: { yen: 1800, exp: 12000, energyRefill: 2, traitRerolls: 3 }
    },
    {
      id: 'w_all',
      isCompleteAll: true,
      title: 'Weekly Grandmaster (Complete All)',
      desc: 'Complete all 5 Weekly Quests above for a massive jackpot!',
      target: 5,
      reward: { yen: 4500, exp: 30000, traitRerolls: 15, statRerolls: 15, energyRefill: 3 }
    }
  ],

  SPECIAL_QUESTS: [],

  getDayBucket() {
    const now = new Date();
    return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
  },

  getWeekBucket() {
    const msPerWeek = 7 * 24 * 60 * 60 * 1000;
    return Math.floor((Date.now() + 3 * 24 * 60 * 60 * 1000) / msPerWeek);
  },

  getTimeUntilDailyReset() {
    const now = new Date();
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
    return Math.max(0, Math.floor((tomorrow.getTime() - now.getTime()) / 1000));
  },

  getTimeUntilWeeklyReset() {
    const msPerWeek = 7 * 24 * 60 * 60 * 1000;
    const offset = 3 * 24 * 60 * 60 * 1000;
    const cur = Date.now() + offset;
    const nextStart = (Math.floor(cur / msPerWeek) + 1) * msPerWeek;
    return Math.max(0, Math.floor((nextStart - cur) / 1000));
  },

  formatCountdown(sec) {
    const d = Math.floor(sec / 86400);
    const h = Math.floor((sec % 86400) / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    const pad = (n) => String(n).padStart(2, '0');
    if (d > 0) return `${d}d ${pad(h)}h ${pad(m)}m`;
    return `${pad(h)}:${pad(m)}:${pad(s)}`;
  },

  formatDurationShort(sec) {
    const clamped = Math.max(0, Math.floor(sec));
    const m = Math.floor(clamped / 60);
    const s = clamped % 60;
    return s > 0 ? `${m}m ${String(s).padStart(2, '0')}s` : `${m}m`;
  },

  ensureState() {
    if (typeof PlayerState === 'undefined') return;
    const curDay = this.getDayBucket();
    const curWeek = this.getWeekBucket();

    if (!PlayerState.questData || typeof PlayerState.questData !== 'object') {
      PlayerState.questData = {
        dailyBucket: curDay,
        dailyStats: {},
        dailyClaimed: [],
        weeklyBucket: curWeek,
        weeklyStats: {},
        weeklyClaimed: [],
        specialClaimed: []
      };
    }

    const qd = PlayerState.questData;
    if (qd.dailyBucket !== curDay) {
      qd.dailyBucket = curDay;
      qd.dailyStats = {};
      qd.dailyClaimed = [];
    }
    if (qd.weeklyBucket !== curWeek) {
      qd.weeklyBucket = curWeek;
      qd.weeklyStats = {};
      qd.weeklyClaimed = [];
    }
    if (!qd.dailyStats) qd.dailyStats = {};
    if (!Array.isArray(qd.dailyClaimed)) qd.dailyClaimed = [];
    if (!qd.weeklyStats) qd.weeklyStats = {};
    if (!Array.isArray(qd.weeklyClaimed)) qd.weeklyClaimed = [];
    if (!Array.isArray(qd.specialClaimed)) qd.specialClaimed = [];
  },

  init() {
    this.ensureState();
    this.syncPitySnapshot();
    console.log('[QuestModule] Ready');
  },

  syncPitySnapshot() {
    if (typeof PlayerState === 'undefined' || !PlayerState.pity) return;
    this._lastPitySnap = {
      legend: PlayerState.pity.legend || 0,
      mythic: PlayerState.pity.mythic || 0,
      secret: PlayerState.pity.secret || 0
    };
  },

  checkSummonDelta() {
    if (typeof PlayerState === 'undefined' || !PlayerState.pity) return;
    const p = PlayerState.pity;
    const cur = {
      legend: p.legend || 0,
      mythic: p.mythic || 0,
      secret: p.secret || 0
    };
    if (!this._lastPitySnap) {
      this._lastPitySnap = cur;
      return;
    }
    const prev = this._lastPitySnap;
    let pulls = 0;
    if (cur.secret > prev.secret) {
      pulls = cur.secret - prev.secret;
    } else if (cur.mythic > prev.mythic) {
      pulls = cur.mythic - prev.mythic;
    } else if (cur.legend > prev.legend) {
      pulls = cur.legend - prev.legend;
    } else if (cur.secret < prev.secret || cur.mythic < prev.mythic || cur.legend < prev.legend) {
      pulls = 1;
    }
    this._lastPitySnap = cur;
    if (pulls > 0) {
      this.track('summons', pulls);
    }
  },

  tickSecond() {
    this.checkSummonDelta();
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
    this.track('playSeconds', 1, true);
  },

  track(statKey, amount = 1, silent = false) {
    if (!statKey || amount <= 0) return;
    this.ensureState();
    const qd = PlayerState.questData;
    qd.dailyStats[statKey] = (qd.dailyStats[statKey] || 0) + amount;
    qd.weeklyStats[statKey] = (qd.weeklyStats[statKey] || 0) + amount;
    this.updateBadgeDOM();

    if (this.modalOpen && !silent) {
      this.updateModalContent(false, true);
    } else if (this.modalOpen && silent && statKey === 'playSeconds') {
      this.updateLivePlaytimeDOM();
    }
  },

  getQuestProgress(tab, q) {
    this.ensureState();
    const qd = PlayerState.questData;
    if (q.isCompleteAll) {
      const list = this.getListForTab(tab).filter(item => !item.isCompleteAll);
      let completed = 0;
      list.forEach(item => {
        if (this.getQuestProgress(tab, item) >= item.target) {
          completed++;
        }
      });
      return completed;
    }
    if (tab === 'daily') return qd.dailyStats[q.stat] || 0;
    if (tab === 'weekly') return qd.weeklyStats[q.stat] || 0;
    return typeof q.getProgress === 'function' ? q.getProgress() : 0;
  },

  getQuestBpExp(tab, q) {
    if (!q) return 0;
    if (tab === 'weekly') return q.isCompleteAll ? 800 : 350;
    if (tab === 'daily') return q.isCompleteAll ? 300 : 120;
    return (q.reward && q.reward.bpExp) ? q.reward.bpExp : 0;
  },

  isClaimed(tab, questId) {
    this.ensureState();
    const qd = PlayerState.questData;
    if (tab === 'daily') return qd.dailyClaimed.includes(questId);
    if (tab === 'weekly') return qd.weeklyClaimed.includes(questId);
    return qd.specialClaimed.includes(questId);
  },

  getListForTab(tab) {
    if (tab === 'daily') return this.DAILY_QUESTS;
    if (tab === 'weekly') return this.WEEKLY_QUESTS;
    return this.SPECIAL_QUESTS;
  },

  getUnclaimedCount(tab = null) {
    this.ensureState();
    const tabs = tab ? [tab] : ['daily', 'weekly', 'special'];
    let count = 0;
    tabs.forEach(t => {
      this.getListForTab(t).forEach(q => {
        if (!this.isClaimed(t, q.id) && this.getQuestProgress(t, q) >= q.target) {
          count++;
        }
      });
    });
    return count;
  },

  updateBadgeDOM() {
    const badge = document.getElementById('hud-quest-badge');
    if (!badge) return;
    const count = this.getUnclaimedCount();
    if (count > 0) {
      badge.textContent = count > 99 ? '99+' : String(count);
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  },

  applyReward(reward) {
    if (!reward) return;
    if (reward.yen) PlayerState.yen = (PlayerState.yen || 0) + reward.yen;
    if (reward.exp) PlayerState.exp = (PlayerState.exp || 0) + reward.exp;
    if (reward.traitRerolls) PlayerState.traitRerolls = (PlayerState.traitRerolls || 0) + reward.traitRerolls;
    if (reward.statRerolls) PlayerState.statRerolls = (PlayerState.statRerolls || 0) + reward.statRerolls;
    if (reward.energyRefill) {
      if (!PlayerState.battleItems) PlayerState.battleItems = {};
      PlayerState.battleItems.energy_refill = (PlayerState.battleItems.energy_refill || 0) + reward.energyRefill;
    }
  },

  formatRewardTags(reward, bpExp = 0) {
    const tags = [];
    if (reward.yen) tags.push(`<span class="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-400/50 text-amber-300 text-[10px] font-extrabold">+${reward.yen.toLocaleString()} YEN</span>`);
    if (reward.exp) tags.push(`<span class="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/50 text-emerald-300 text-[10px] font-extrabold">+${reward.exp.toLocaleString()} EXP</span>`);
    if (bpExp > 0) tags.push(`<span class="px-2 py-0.5 rounded bg-orange-500/15 border border-orange-400/60 text-orange-300 text-[10px] font-extrabold">🎫 +${bpExp.toLocaleString()} BP EXP</span>`);
    if (reward.traitRerolls) tags.push(`<span class="px-2 py-0.5 rounded bg-fuchsia-500/15 border border-fuchsia-400/50 text-fuchsia-300 text-[10px] font-extrabold">+${reward.traitRerolls} Trait Reroll</span>`);
    if (reward.statRerolls) tags.push(`<span class="px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/50 text-cyan-300 text-[10px] font-extrabold">+${reward.statRerolls} Stats Reroll</span>`);
    if (reward.energyRefill) tags.push(`<span class="px-2 py-0.5 rounded bg-sky-500/15 border border-sky-400/50 text-sky-300 text-[10px] font-extrabold">+${reward.energyRefill} Energy Refill</span>`);
    return tags.join('');
  },

  claimQuest(tab, questId) {
    this.ensureState();
    const list = this.getListForTab(tab);
    const q = list.find(x => x.id === questId);
    if (!q || this.isClaimed(tab, questId)) return;
    if (this.getQuestProgress(tab, q) < q.target) return;

    const qd = PlayerState.questData;
    if (tab === 'daily') qd.dailyClaimed.push(questId);
    else if (tab === 'weekly') qd.weeklyClaimed.push(questId);
    else qd.specialClaimed.push(questId);

    this.applyReward(q.reward);
    const bpGain = this.getQuestBpExp(tab, q);
    if (bpGain > 0 && typeof BattlePassModule !== 'undefined' && typeof BattlePassModule.addExp === 'function') {
      BattlePassModule.addExp(bpGain, false);
    }

    if (typeof SoundFX !== 'undefined') SoundFX.play('claim');
    if (typeof SaveManager !== 'undefined') SaveManager.saveToStorage();
    UI.showToast(`Claimed: ${q.title}${bpGain > 0 ? ` (+${bpGain} BP EXP)` : ''}!`, 'success');
    UI.renderHUD();
    this.updateModalContent(false, true);
  },

  claimAllInTab() {
    this.ensureState();
    const tab = this.activeTab;
    const list = this.getListForTab(tab);
    const qd = PlayerState.questData;
    let count = 0;
    let totalBp = 0;

    list.forEach(q => {
      if (!this.isClaimed(tab, q.id) && this.getQuestProgress(tab, q) >= q.target) {
        if (tab === 'daily') qd.dailyClaimed.push(q.id);
        else if (tab === 'weekly') qd.weeklyClaimed.push(q.id);
        else qd.specialClaimed.push(q.id);
        this.applyReward(q.reward);
        const bpGain = this.getQuestBpExp(tab, q);
        if (bpGain > 0) totalBp += bpGain;
        count++;
      }
    });

    if (count > 0) {
      if (totalBp > 0 && typeof BattlePassModule !== 'undefined' && typeof BattlePassModule.addExp === 'function') {
        BattlePassModule.addExp(totalBp, false);
      }
      if (typeof SoundFX !== 'undefined') SoundFX.play('claim');
      if (typeof SaveManager !== 'undefined') SaveManager.saveToStorage();
      UI.showToast(
        `Claimed ${count} ${tab.toUpperCase()} rewards${totalBp > 0 ? ` (+${totalBp.toLocaleString()} BP EXP)` : ''}!`,
        'success'
      );
      UI.renderHUD();
      this.updateModalContent(false, true);
    }
  },

  setTab(tab) {
    if (this.activeTab === tab) return;
    this.activeTab = tab;
    this.updateModalContent(true, false);
  },

  getTimerTextForTab(tab) {
    if (tab === 'daily') return `Resets in ${this.formatCountdown(this.getTimeUntilDailyReset())}`;
    if (tab === 'weekly') return `Resets in ${this.formatCountdown(this.getTimeUntilWeeklyReset())}`;
    return 'Special Event & Account Missions';
  },

  openModal(tab = null) {
    if (tab) this.activeTab = tab;
    this.modalOpen = true;
    if (typeof SaveManager !== 'undefined') SaveManager.modalOpen = false;
    if (typeof UserRank !== 'undefined') UserRank.modalOpen = false;
    if (typeof CodeModule !== 'undefined') CodeModule.modalOpen = false;
    this.buildModalShell();
    this.updateModalContent(false, false);

    if (this.timerHandle) clearInterval(this.timerHandle);
    this.timerHandle = setInterval(() => {
      if (!this.modalOpen) {
        clearInterval(this.timerHandle);
        this.timerHandle = null;
        return;
      }
      const cdEl = document.getElementById('quest-reset-timer');
      if (cdEl) {
        cdEl.textContent = this.getTimerTextForTab(this.activeTab);
      }
    }, 1000);
  },

  closeModal() {
    this.modalOpen = false;
    if (this.timerHandle) {
      clearInterval(this.timerHandle);
      this.timerHandle = null;
    }
    const root = document.getElementById('settings-modal-root');
    if (root) root.innerHTML = '';
  },

  buildModalShell() {
    const root = document.getElementById('settings-modal-root');
    if (!root) return;

    const tabs = [
      { id: 'daily',   label: 'Daily' },
      { id: 'weekly',  label: 'Weekly' },
      { id: 'special', label: 'Special' }
    ];

    root.innerHTML = `
      <div id="quest-modal-shell"
           onclick="if (event.target === this) QuestModule.closeModal()"
           class="fixed inset-0 z-[130] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 modal-backdrop-in">
        <div class="cutscene-pop bg-slate-900 border-2 border-sky-400/80 rounded-3xl p-5 max-w-2xl w-full h-[560px] max-h-[88vh] shadow-[0_0_50px_rgba(56,189,248,0.3)] flex flex-col gap-3">

          <!-- Header -->
          <div class="flex items-center justify-between gap-3 shrink-0 pb-2.5 border-b border-slate-800">
            <div>
              <div class="text-[10px] font-extrabold uppercase tracking-widest text-sky-300">Missions &amp; Rewards</div>
              <h3 class="font-game text-2xl font-bold uppercase text-white">QUEST BOARD</h3>
              <div id="quest-reset-timer" class="text-[11px] font-bold text-slate-400">${this.getTimerTextForTab(this.activeTab)}</div>
            </div>
            <div class="flex items-center gap-2">
              <div id="quest-claim-all-wrap"></div>
              <button onclick="QuestModule.closeModal()"
                      class="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-extrabold uppercase border border-slate-600 transition">
                Close
              </button>
            </div>
          </div>

          <!-- Sub-Tabs (Persistent DOM — zero re-creation on switch) -->
          <div class="flex items-center gap-2 shrink-0">
            ${tabs.map(t => `
              <button id="quest-tab-btn-${t.id}"
                      onclick="QuestModule.setTab('${t.id}')"
                      class="relative px-4 py-2 rounded-xl font-game text-xs uppercase tracking-wider font-bold border transition-all duration-150 flex items-center gap-1.5 bg-slate-950/80 text-slate-400 hover:text-white border-slate-700">
                <span>${t.label}</span>
                <span id="quest-tab-cnt-${t.id}" class="hidden px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[9px] font-extrabold">0</span>
              </button>
            `).join('')}
          </div>

          <!-- Quest Items Container -->
          <div id="quest-list-scroll" class="flex-1 min-h-0 overflow-y-auto pr-1 flex flex-col gap-2.5 transition-opacity duration-150"></div>

        </div>
      </div>
    `;
  },

  updateLivePlaytimeDOM() {
    const tab = this.activeTab;
    if (tab !== 'daily' && tab !== 'weekly') return;
    const list = this.getListForTab(tab);
    list.forEach(q => {
      if (q.stat !== 'playSeconds') return;
      const prog = Math.min(q.target, this.getQuestProgress(tab, q));
      const pct = Math.max(0, Math.min(100, Math.round((prog / q.target) * 100)));
      const txtEl = document.getElementById(`q-prog-txt-${q.id}`);
      const barEl = document.getElementById(`q-prog-bar-${q.id}`);
      if (txtEl) {
        txtEl.textContent = `${this.formatDurationShort(prog)} / ${this.formatDurationShort(q.target)}`;
        if (prog >= q.target) {
          txtEl.classList.remove('text-sky-300');
          txtEl.classList.add('text-emerald-400');
        }
      }
      if (barEl) {
        barEl.style.width = `${pct}%`;
      }
    });
  },

  buildQuestListHTML(tab) {
    const list = this.getListForTab(tab);
    if (list.length === 0) {
      return `
        <div class="h-full rounded-2xl bg-slate-950/75 py-12 px-6 flex flex-col items-center justify-center text-center gap-2 border border-slate-800/90">
          <div class="text-4xl opacity-80">📜</div>
          <div class="font-game text-lg font-bold uppercase text-slate-200">
            No ${tab} Quests Yet
          </div>
          <div class="text-xs font-bold text-slate-400 max-w-xs">
            Special event missions and limited rewards will appear here soon!
          </div>
        </div>
      `;
    }

    return list.map(q => {
      const prog = Math.min(q.target, this.getQuestProgress(tab, q));
      const pct = Math.max(0, Math.min(100, Math.round((prog / q.target) * 100)));
      const claimed = this.isClaimed(tab, q.id);
      const canClaim = !claimed && prog >= q.target;
      const isMaster = !!q.isCompleteAll;
      const bpExp = this.getQuestBpExp(tab, q);

      const progLabel = q.formatType === 'time'
        ? `${this.formatDurationShort(prog)} / ${this.formatDurationShort(q.target)}`
        : `${prog.toLocaleString()} / ${q.target.toLocaleString()}`;

      const cardStyle = canClaim
        ? 'border-amber-400/90 bg-amber-500/12 shadow-[0_0_18px_rgba(251,191,36,0.16)]'
        : claimed
          ? 'border-emerald-500/35 bg-slate-950/55 opacity-70'
          : isMaster
            ? 'border-amber-400/45 bg-gradient-to-r from-amber-950/35 to-slate-950/85'
            : 'border-slate-800 bg-slate-950/75';

      return `
        <div class="rounded-2xl p-3.5 flex items-center justify-between gap-3 border transition-colors ${cardStyle}">
          <div class="min-w-0 flex-1 flex flex-col gap-1.5">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-1.5 min-w-0">
                ${isMaster ? `<span class="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/60 text-amber-300 text-[9px] font-extrabold uppercase shrink-0">👑 BONUS</span>` : ''}
                <span class="text-sm font-extrabold ${isMaster ? 'text-amber-200' : 'text-white'} truncate">${q.title}</span>
              </div>
              <span id="q-prog-txt-${q.id}" class="text-[11px] font-extrabold ${prog >= q.target ? 'text-emerald-400' : 'text-sky-300'} shrink-0">
                ${progLabel}
              </span>
            </div>
            <div class="text-xs font-bold text-slate-400">${q.desc}</div>
            <div class="w-full h-2 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
              <div id="q-prog-bar-${q.id}"
                   class="h-full transition-all duration-300 ${prog >= q.target ? 'bg-gradient-to-r from-emerald-400 to-teal-400' : isMaster ? 'bg-gradient-to-r from-amber-400 to-orange-500' : 'bg-gradient-to-r from-sky-500 to-indigo-400'}"
                   style="width: ${pct}%"></div>
            </div>
            <div class="flex flex-wrap items-center gap-1.5 pt-0.5">
              ${this.formatRewardTags(q.reward, bpExp)}
            </div>
          </div>

          <div class="shrink-0">
            ${canClaim ? `
              <button onclick="QuestModule.claimQuest('${tab}', '${q.id}')"
                      class="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:brightness-110 text-white text-xs font-extrabold uppercase border border-amber-300 shadow-lg transition active:scale-95">
                Claim
              </button>
            ` : claimed ? `
              <span class="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-extrabold uppercase">
                Claimed
              </span>
            ` : `
              <span class="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-500 text-[10px] font-extrabold uppercase">
                In Progress
              </span>
            `}
          </div>
        </div>
      `;
    }).join('');
  },

  updateModalContent(isTabSwitch = false, preserveScroll = true) {
    if (!this.modalOpen) return;
    const shell = document.getElementById('quest-modal-shell');
    if (!shell) {
      this.buildModalShell();
    }

    this.ensureState();
    const tab = this.activeTab;

    // 1. Update Timer Text
    const cdEl = document.getElementById('quest-reset-timer');
    if (cdEl) cdEl.textContent = this.getTimerTextForTab(tab);

    // 2. Update Claim All Button
    const claimWrap = document.getElementById('quest-claim-all-wrap');
    if (claimWrap) {
      const tabUnclaimed = this.getUnclaimedCount(tab);
      claimWrap.innerHTML = tabUnclaimed > 0
        ? `<button onclick="QuestModule.claimAllInTab()"
                   class="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-white text-xs font-extrabold uppercase border border-amber-300 transition active:scale-95">
             Claim All (${tabUnclaimed})
           </button>`
        : '';
    }

    // 3. Update Sub-Tab Pill Styles & Badges in-place (no DOM teardown)
    const tabStyles = {
      daily:   'bg-gradient-to-r from-sky-500 to-cyan-500 border-sky-300 text-white shadow-lg',
      weekly:  'bg-gradient-to-r from-purple-600 to-fuchsia-500 border-purple-300 text-white shadow-lg',
      special: 'bg-gradient-to-r from-amber-500 to-orange-500 border-amber-300 text-white shadow-lg'
    };
    const idleStyle = 'bg-slate-950/80 text-slate-400 hover:text-white border-slate-700';

    ['daily', 'weekly', 'special'].forEach(tId => {
      const btn = document.getElementById(`quest-tab-btn-${tId}`);
      if (btn) {
        const active = tab === tId;
        btn.className = `relative px-4 py-2 rounded-xl font-game text-xs uppercase tracking-wider font-bold border transition-all duration-150 flex items-center gap-1.5 ${active ? tabStyles[tId] : idleStyle}`;
      }
      const cntEl = document.getElementById(`quest-tab-cnt-${tId}`);
      if (cntEl) {
        const cnt = this.getUnclaimedCount(tId);
        if (cnt > 0) {
          cntEl.textContent = String(cnt);
          cntEl.classList.remove('hidden');
        } else {
          cntEl.classList.add('hidden');
        }
      }
    });

    // 4. Update Quest List smoothly
    const listEl = document.getElementById('quest-list-scroll');
    if (listEl) {
      const savedScroll = preserveScroll && !isTabSwitch ? listEl.scrollTop : 0;
      if (isTabSwitch) {
        listEl.style.opacity = '0.35';
      }
      listEl.innerHTML = this.buildQuestListHTML(tab);
      listEl.scrollTop = savedScroll;
      if (isTabSwitch) {
        requestAnimationFrame(() => {
          listEl.style.opacity = '1';
        });
      }
    }
  }
};

const CodeModule = {
  modalOpen: false,
  DISCORD_URL: 'https://discord.gg/Ez47NhMWpp',

  CODES: {
    RELEASE: { yen: 900, exp: 2000, traitRerolls: 10, statRerolls: 10, energyRefill: 1, desc: 'Release Launch Celebration!' },
    DEVUNLOCKALL: { unlockAll: true, isSecret: true, desc: 'Dev Test: Unlocked All Maps, Stages, Units, Battle Pass Lv.50 & Max Resources!' }
  },

  ensureState() {
    if (typeof PlayerState === 'undefined') return;
    if (!Array.isArray(PlayerState.redeemedCodes)) {
      PlayerState.redeemedCodes = [];
    }
  },

  openModal() {
    this.modalOpen = true;
    if (typeof SaveManager !== 'undefined') SaveManager.modalOpen = false;
    if (typeof UserRank !== 'undefined') UserRank.modalOpen = false;
    if (typeof QuestModule !== 'undefined') QuestModule.modalOpen = false;
    this.renderModal();
  },

  closeModal() {
    this.modalOpen = false;
    const root = document.getElementById('settings-modal-root');
    if (root) root.innerHTML = '';
  },

  applyDevUnlockAll() {
    if (typeof PlayerState === 'undefined') return;

    // 1. Full Currencies, Rerolls & Battle Pass Lv.50
    PlayerState.yen = (PlayerState.yen || 0) + 9999999;
    PlayerState.exp = (PlayerState.exp || 0) + 9999999;
    PlayerState.tokens = (PlayerState.tokens || 0) + 999999;
    PlayerState.limitTokens = (PlayerState.limitTokens || 0) + 999;
    PlayerState.traitRerolls = (PlayerState.traitRerolls || 0) + 9999;
    PlayerState.statRerolls = (PlayerState.statRerolls || 0) + 9999;
    if (typeof BattlePassModule !== 'undefined' && typeof BattlePassModule.addExp === 'function') {
      BattlePassModule.addExp(15000, true);
    }

    // 2. Full 6 Challenge Stars
    if (!PlayerState.stars) PlayerState.stars = {};
    const starIds = (typeof STAR_LIST !== 'undefined')
      ? STAR_LIST.map(s => s.id)
      : ['star_green', 'star_blue', 'star_red', 'star_purple', 'star_gold', 'star_rainbow'];
    starIds.forEach(id => {
      PlayerState.stars[id] = (PlayerState.stars[id] || 0) + 999;
    });

    // 3. Full Evo Materials
    if (!PlayerState.evoItems) PlayerState.evoItems = {};
    const evoIds = (typeof EvoModule !== 'undefined' && Array.isArray(EvoModule.EVO_ITEMS))
      ? EvoModule.EVO_ITEMS.map(e => e.id)
      : ['evo_gaku_ssj2', 'evo_enal_god'];
    evoIds.forEach(id => {
      PlayerState.evoItems[id] = (PlayerState.evoItems[id] || 0) + 99;
    });

    // 4. Full Battle Boosters
    if (!PlayerState.battleItems) PlayerState.battleItems = {};
    ['gold_hunter', 'max_lv', 'speed_3x', 'energy_refill'].forEach(k => {
      PlayerState.battleItems[k] = (PlayerState.battleItems[k] || 0) + 999;
    });

    // 5. Unlock All Units (Lv.10)
    if (typeof UNIT_LIST !== 'undefined') {
      if (!Array.isArray(PlayerState.inventory)) PlayerState.inventory = [];
      UNIT_LIST.forEach(u => {
        const owned = PlayerState.inventory.some(item => item.unitId === u.id);
        if (!owned) {
          PlayerState.inventory.push({
            uid: `inv_dev_${u.id}_${Math.floor(Math.random() * 10000)}`,
            unitId: u.id,
            level: 10,
            plusLv: 0,
            limitBreak: 0,
            traitId: 't_none',
            isEvo: false,
            statRanks: { hp: 'S', atk: 'S', range: 'S' }
          });
        }
      });
    }

    // 6. Unlock All Maps & All 90 Stages + Full Gold Medals
    if (!PlayerState.storyProgress) {
      PlayerState.storyProgress = { clearedStages: [], medals: {}, fullGoldMaps: [] };
    }
    if (!Array.isArray(PlayerState.storyProgress.clearedStages)) PlayerState.storyProgress.clearedStages = [];
    if (!PlayerState.storyProgress.medals) PlayerState.storyProgress.medals = {};
    if (!Array.isArray(PlayerState.storyProgress.fullGoldMaps)) PlayerState.storyProgress.fullGoldMaps = [];

    const mapIds = (typeof StoryModule !== 'undefined' && Array.isArray(StoryModule.maps))
      ? StoryModule.maps.map(m => m.id)
      : ['m1', 'm2', 'm3'];
    const perMap = (typeof StoryModule !== 'undefined' && StoryModule.STAGES_PER_MAP) ? StoryModule.STAGES_PER_MAP : 30;

    mapIds.forEach(mId => {
      for (let s = 1; s <= perMap; s++) {
        const key = `${mId}_${s}`;
        if (!PlayerState.storyProgress.clearedStages.includes(key)) {
          PlayerState.storyProgress.clearedStages.push(key);
        }
        PlayerState.storyProgress.medals[key] = 3;
      }
      if (!PlayerState.storyProgress.fullGoldMaps.includes(mId)) {
        PlayerState.storyProgress.fullGoldMaps.push(mId);
      }
    });

    // 7. Unlock All Base Skins
    if (!Array.isArray(PlayerState.unlockedBases)) PlayerState.unlockedBases = ['free_base'];
    const baseIds = (typeof BASE_LIST !== 'undefined')
      ? BASE_LIST.map(b => b.id)
      : ['free_base', 'base_1', 'base_2', 'base_3'];
    baseIds.forEach(bId => {
      if (!PlayerState.unlockedBases.includes(bId)) PlayerState.unlockedBases.push(bId);
    });

    // 8. Grant 1 Astral Copy of Every Relic
    if (typeof RELIC_LIST !== 'undefined' && typeof DataHelper !== 'undefined' && typeof DataHelper.addRelicToInventory === 'function') {
      RELIC_LIST.forEach(rel => {
        DataHelper.addRelicToInventory(rel.id, 'Astral');
      });
    }

    // 9. Discover All Units, Enemies & Bosses in Index
    if (!PlayerState.indexData) {
      PlayerState.indexData = { discoveredUnits: [], discoveredEnemies: [], discoveredBosses: [], claimedRewards: [] };
    }
    if (typeof DataHelper !== 'undefined' && typeof DataHelper.syncDiscoveredUnits === 'function') {
      DataHelper.syncDiscoveredUnits();
    }
    if (typeof ENEMY_LIST !== 'undefined') {
      ENEMY_LIST.forEach(e => {
        if (!PlayerState.indexData.discoveredEnemies.includes(e.id)) {
          PlayerState.indexData.discoveredEnemies.push(e.id);
        }
      });
    }
    if (typeof BOSS_LIST !== 'undefined') {
      BOSS_LIST.forEach(b => {
        if (!PlayerState.indexData.discoveredBosses.includes(b.id)) {
          PlayerState.indexData.discoveredBosses.push(b.id);
        }
      });
    }

    // 10. Sync & Refill Max Energy
    if (typeof DataHelper !== 'undefined' && typeof DataHelper.syncEnergy === 'function') {
      DataHelper.syncEnergy();
    }
    PlayerState.energy = PlayerState.maxEnergy || 200;
  },

  redeem() {
    this.ensureState();
    const input = document.getElementById('gift-code-input');
    const raw = input ? input.value.trim().toUpperCase() : '';
    if (!raw) {
      UI.showToast('Please enter a gift code!', 'error');
      return;
    }

    const reward = this.CODES[raw];
    if (!reward) {
      if (typeof SoundFX !== 'undefined') SoundFX.play('error');
      UI.showToast(`Invalid or expired code: "${raw}"`, 'error');
      return;
    }

    if (PlayerState.redeemedCodes.includes(raw)) {
      if (typeof SoundFX !== 'undefined') SoundFX.play('error');
      UI.showToast(`Code "${raw}" has already been redeemed!`, 'warn');
      return;
    }

    PlayerState.redeemedCodes.push(raw);
    if (reward.unlockAll) {
      this.applyDevUnlockAll();
    } else {
      QuestModule.applyReward(reward);
    }
    if (typeof SoundFX !== 'undefined') SoundFX.play('claim');
    if (typeof SaveManager !== 'undefined') SaveManager.saveToStorage();
    UI.renderHUD();
    if (typeof UI !== 'undefined' && UI.currentTab && UI.currentTab !== 'battle') {
      UI.switchTab(UI.currentTab, true);
    }
    UI.showToast(`Redeemed "${raw}"! ${reward.desc}`, 'success', 1400);
    this.renderModal();
  },

  renderModal() {
    const root = document.getElementById('settings-modal-root');
    if (!root) return;
    if (!this.modalOpen) {
      root.innerHTML = '';
      return;
    }

    this.ensureState();
    const redeemed = PlayerState.redeemedCodes || [];
    const publicCodes = Object.keys(this.CODES).filter(k => !this.CODES[k].isSecret);
    const redeemedPublic = redeemed.filter(k => publicCodes.includes(k));

    root.innerHTML = `
      <div onclick="if (event.target === this) CodeModule.closeModal()"
           class="fixed inset-0 z-[130] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 modal-backdrop-in">
        <div class="cutscene-pop bg-slate-900 border-2 border-emerald-400/80 rounded-3xl p-5 max-w-md w-full shadow-[0_0_50px_rgba(16,185,129,0.3)] flex flex-col gap-4">

          <div class="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-800">
            <div>
              <div class="text-[10px] font-extrabold uppercase tracking-widest text-emerald-300">Redeem Rewards</div>
              <h3 class="font-game text-2xl font-bold uppercase text-white">🎁 GIFT CODES</h3>
            </div>
            <button onclick="CodeModule.closeModal()"
                    class="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-extrabold uppercase border border-slate-600">
              Close
            </button>
          </div>

          <div class="flex flex-col gap-2.5">
            <label class="text-xs font-extrabold uppercase tracking-wider text-slate-300">Enter Code</label>
            <input id="gift-code-input" type="text" placeholder="Type code here (e.g. RELEASE)"
                   onkeydown="if (event.key === 'Enter') CodeModule.redeem()"
                   class="w-full bg-slate-950 border-2 border-slate-700 focus:border-emerald-400 rounded-xl px-4 py-3 text-sm font-extrabold uppercase tracking-widest text-white outline-none select-text transition" />
            <button onclick="CodeModule.redeem()"
                    class="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-white font-game text-sm uppercase tracking-wider font-bold border border-emerald-300 shadow-[0_0_18px_rgba(16,185,129,0.4)] transition active:scale-95">
              REDEEM CODE
            </button>
          </div>

          <div class="neon-box rounded-2xl p-3 flex flex-col gap-1.5">
            <div class="flex items-center justify-between text-[11px] font-extrabold text-slate-400 uppercase">
              <span>Redeemed Codes</span>
              <span class="text-emerald-300">${redeemedPublic.length} / ${publicCodes.length}</span>
            </div>
            ${redeemedPublic.length === 0 ? `
              <div class="text-xs font-bold text-slate-500">No codes redeemed yet. Try entering <span class="text-emerald-300">RELEASE</span>!</div>
            ` : `
              <div class="flex flex-wrap gap-1.5 pt-1">
                ${redeemedPublic.map(c => `<span class="px-2 py-0.5 rounded-lg bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[10px] font-extrabold">${c} ✓</span>`).join('')}
              </div>
            `}
          </div>

          <!-- Official Discord Server Banner -->
          <a href="${this.DISCORD_URL}" target="_blank" rel="noopener noreferrer"
             class="w-full px-4 py-3 rounded-2xl bg-[#5865F2] hover:bg-[#4752C4] border-2 border-indigo-300/70 shadow-[0_0_22px_rgba(88,101,242,0.45)] flex items-center justify-between gap-3 transition hover:scale-[1.015] active:scale-95">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <svg class="w-6 h-6 text-white fill-current" viewBox="0 0 127.14 96.36" aria-hidden="true">
                  <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,46,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5-12.74,11.44-12.74S96.23,46,96.12,53,91.08,65.69,84.69,65.69Z"/>
                </svg>
              </div>
              <div class="min-w-0 text-left">
                <div class="font-game text-sm font-bold uppercase tracking-wide text-white leading-tight">Join Official Discord</div>
                <div class="text-[11px] font-bold text-indigo-100/90 truncate">New Gift Codes, Banner &amp; Challenge Alerts!</div>
              </div>
            </div>
            <span class="px-2.5 py-1 rounded-lg bg-white/20 text-white text-[10px] font-extrabold uppercase shrink-0">JOIN &gt;</span>
          </a>

        </div>
      </div>
    `;

    const input = document.getElementById('gift-code-input');
    if (input) input.focus();
  }
};