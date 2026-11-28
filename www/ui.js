/* File: ui.js
   Neon Battle Defense Main Menu, Glowing HUD (User Rank, Energy, YEN, EXP),
   User Rank Milestone System (50 -> 5200), Title Screen Mailbox (Update Notes),
   Save Manager (Import / Export Save) & Desktop-Style Toast Alerts */

const UserRank = {
  modalOpen: false,

  MILESTONES: [
    { rank: 50,   type: 'yen',     amount: 1000, label: '1,000 YEN' },
    { rank: 100,  type: 'trait',   amount: 10,   label: '10 Trait Rerolls' },
    { rank: 150,  type: 'stat',    amount: 10,   label: '10 Stats Rerolls' },
    { rank: 200,  type: 'star',    starId: 'star_red',     amount: 2, label: '2 Red Stars' },
    { rank: 250,  type: 'star',    starId: 'star_blue',    amount: 2, label: '2 Blue Stars' },
    { rank: 300,  type: 'star',    starId: 'star_green',   amount: 2, label: '2 Green Stars' },
    { rank: 350,  type: 'star',    starId: 'star_gold',    amount: 2, label: '2 Gold Stars' },
    { rank: 400,  type: 'star',    starId: 'star_purple',  amount: 2, label: '2 Purple Stars' },
    { rank: 450,  type: 'star',    starId: 'star_rainbow', amount: 2, label: '2 Rainbow Stars' },
    { rank: 500,  type: 'energy',  amount: 1,    label: '1 Full Energy Refill' },
    { rank: 550,  type: 'yen',     amount: 1000, label: '1,000 YEN' },
    { rank: 600,  type: 'trait',   amount: 10,   label: '10 Trait Rerolls' },
    { rank: 650,  type: 'stat',    amount: 10,   label: '10 Stats Rerolls' },
    { rank: 700,  type: 'star',    starId: 'star_red',     amount: 2, label: '2 Red Stars' },
    { rank: 750,  type: 'star',    starId: 'star_blue',    amount: 2, label: '2 Blue Stars' },
    { rank: 800,  type: 'star',    starId: 'star_green',   amount: 2, label: '2 Green Stars' },
    { rank: 850,  type: 'star',    starId: 'star_gold',    amount: 2, label: '2 Gold Stars' },
    { rank: 900,  type: 'star',    starId: 'star_purple',  amount: 2, label: '2 Purple Stars' },
    { rank: 950,  type: 'star',    starId: 'star_rainbow', amount: 2, label: '2 Rainbow Stars' },
    { rank: 1000, type: 'energy',  amount: 1,    label: '1 Full Energy Refill' },

    // Unlock Lv.10 -> Lv.20
    { rank: 1100, type: 'cap_lv',   rarity: 'Common',   cap: 20,  label: 'Common Max Level 10 → 20' },
    { rank: 1200, type: 'cap_lv',   rarity: 'Rare',     cap: 20,  label: 'Rare Max Level 10 → 20' },
    { rank: 1300, type: 'cap_lv',   rarity: 'Epic',     cap: 20,  label: 'Epic Max Level 10 → 20' },
    { rank: 1400, type: 'cap_lv',   rarity: 'Legend',   cap: 20,  label: 'Legend Max Level 10 → 20' },
    { rank: 1500, type: 'cap_lv',   rarity: 'Mythical', cap: 20,  label: 'Mythical Max Level 10 → 20' },
    { rank: 1600, type: 'cap_lv',   rarity: 'Secret',   cap: 20,  label: 'Secret Max Level 10 → 20' },
    { rank: 1700, type: 'cap_lv',   rarity: 'Divine',   cap: 20,  label: 'Divine Max Level 10 → 20' },
    { rank: 1800, type: 'cap_lv',   rarity: 'Astral',   cap: 20,  label: 'Astral Max Level 10 → 20' },

    // Unlock +100 -> +125
    { rank: 1900, type: 'cap_plus', rarity: 'Common',   cap: 125, label: 'Common Max Plus +100 → +125' },
    { rank: 2000, type: 'cap_plus', rarity: 'Rare',     cap: 125, label: 'Rare Max Plus +100 → +125' },
    { rank: 2100, type: 'cap_plus', rarity: 'Epic',     cap: 125, label: 'Epic Max Plus +100 → +125' },
    { rank: 2200, type: 'cap_plus', rarity: 'Legend',   cap: 125, label: 'Legend Max Plus +100 → +125' },
    { rank: 2300, type: 'cap_plus', rarity: 'Mythical', cap: 125, label: 'Mythical Max Plus +100 → +125' },
    { rank: 2400, type: 'cap_plus', rarity: 'Secret',   cap: 125, label: 'Secret Max Plus +100 → +125' },
    { rank: 2500, type: 'cap_plus', rarity: 'Divine',   cap: 125, label: 'Divine Max Plus +100 → +125' },
    { rank: 2600, type: 'cap_plus', rarity: 'Astral',   cap: 125, label: 'Astral Max Plus +100 → +125' },

    { rank: 2700, type: 'yen',     amount: 2000, label: '2,000 YEN' },
    { rank: 2800, type: 'trait',   amount: 20,   label: '20 Trait Rerolls' },
    { rank: 2900, type: 'stat',    amount: 20,   label: '20 Stats Rerolls' },
    { rank: 3000, type: 'star',    starId: 'star_red',     amount: 4, label: '4 Red Stars' },
    { rank: 3100, type: 'star',    starId: 'star_blue',    amount: 4, label: '4 Blue Stars' },
    { rank: 3200, type: 'star',    starId: 'star_green',   amount: 4, label: '4 Green Stars' },
    { rank: 3300, type: 'star',    starId: 'star_gold',    amount: 4, label: '4 Gold Stars' },
    { rank: 3400, type: 'star',    starId: 'star_purple',  amount: 4, label: '4 Purple Stars' },
    { rank: 3500, type: 'star',    starId: 'star_rainbow', amount: 4, label: '4 Rainbow Stars' },
    { rank: 3600, type: 'energy',  amount: 1,    label: '1 Full Energy Refill' },

    // Unlock Lv.20 -> Lv.30
    { rank: 3700, type: 'cap_lv',   rarity: 'Common',   cap: 30,  label: 'Common Max Level 20 → 30' },
    { rank: 3800, type: 'cap_lv',   rarity: 'Rare',     cap: 30,  label: 'Rare Max Level 20 → 30' },
    { rank: 3900, type: 'cap_lv',   rarity: 'Epic',     cap: 30,  label: 'Epic Max Level 20 → 30' },
    { rank: 4000, type: 'cap_lv',   rarity: 'Legend',   cap: 30,  label: 'Legend Max Level 20 → 30' },
    { rank: 4100, type: 'cap_lv',   rarity: 'Mythical', cap: 30,  label: 'Mythical Max Level 20 → 30' },
    { rank: 4200, type: 'cap_lv',   rarity: 'Secret',   cap: 30,  label: 'Secret Max Level 20 → 30' },
    { rank: 4300, type: 'cap_lv',   rarity: 'Divine',   cap: 30,  label: 'Divine Max Level 20 → 30' },
    { rank: 4400, type: 'cap_lv',   rarity: 'Astral',   cap: 30,  label: 'Astral Max Level 20 → 30' },

    // Unlock +125 -> +150
    { rank: 4500, type: 'cap_plus', rarity: 'Common',   cap: 150, label: 'Common Max Plus +125 → +150' },
    { rank: 4600, type: 'cap_plus', rarity: 'Rare',     cap: 150, label: 'Rare Max Plus +125 → +150' },
    { rank: 4700, type: 'cap_plus', rarity: 'Epic',     cap: 150, label: 'Epic Max Plus +125 → +150' },
    { rank: 4800, type: 'cap_plus', rarity: 'Legend',   cap: 150, label: 'Legend Max Plus +125 → +150' },
    { rank: 4900, type: 'cap_plus', rarity: 'Mythical', cap: 150, label: 'Mythical Max Plus +125 → +150' },
    { rank: 5000, type: 'cap_plus', rarity: 'Secret',   cap: 150, label: 'Secret Max Plus +125 → +150' },
    { rank: 5100, type: 'cap_plus', rarity: 'Divine',   cap: 150, label: 'Divine Max Plus +125 → +150' },
    { rank: 5200, type: 'cap_plus', rarity: 'Astral',   cap: 150, label: 'Astral Max Plus +125 → +150' }
  ],

  ensureState() {
    if (!Array.isArray(PlayerState.claimedUserRanks)) PlayerState.claimedUserRanks = [];
    if (!PlayerState.battleItems) {
      PlayerState.battleItems = { gold_hunter: 0, max_lv: 0, speed_3x: 0, energy_refill: 0 };
    }
    if (!PlayerState.stars) {
      PlayerState.stars = { star_green: 0, star_blue: 0, star_red: 0, star_purple: 0, star_gold: 0, star_rainbow: 0 };
    }
  },

  getRank() {
    if (!Array.isArray(PlayerState.inventory)) return 0;
    return PlayerState.inventory.reduce((sum, inv) => sum + (inv.level || 1) + (inv.plusLv || 0), 0);
  },

  getMaxExpLevel(rarity) {
    this.ensureState();
    let maxLv = 10;
    this.MILESTONES.forEach(m => {
      if (m.type === 'cap_lv' && m.rarity === rarity && PlayerState.claimedUserRanks.includes(m.rank)) {
        maxLv = Math.max(maxLv, m.cap);
      }
    });
    return maxLv;
  },

  getMaxPlusLevel(rarity) {
    this.ensureState();
    let maxPlus = 100;
    this.MILESTONES.forEach(m => {
      if (m.type === 'cap_plus' && m.rarity === rarity && PlayerState.claimedUserRanks.includes(m.rank)) {
        maxPlus = Math.max(maxPlus, m.cap);
      }
    });
    return maxPlus;
  },

  getClaimableList() {
    this.ensureState();
    const cur = this.getRank();
    return this.MILESTONES.filter(m => cur >= m.rank && !PlayerState.claimedUserRanks.includes(m.rank));
  },

  getNextTarget() {
    this.ensureState();
    return this.MILESTONES.find(m => !PlayerState.claimedUserRanks.includes(m.rank)) || null;
  },

  onPillClick() {
    const claimable = this.getClaimableList();
    if (claimable.length > 0) {
      this.claimMilestone(claimable[0].rank);
    } else {
      this.openModal();
    }
  },

  claimMilestone(rankNum) {
    this.ensureState();
    const m = this.MILESTONES.find(x => x.rank === rankNum);
    if (!m || this.getRank() < m.rank || PlayerState.claimedUserRanks.includes(m.rank)) return;

    PlayerState.claimedUserRanks.push(m.rank);

    if (m.type === 'yen') {
      PlayerState.yen += m.amount;
    } else if (m.type === 'trait') {
      PlayerState.traitRerolls = (PlayerState.traitRerolls || 0) + m.amount;
    } else if (m.type === 'stat') {
      PlayerState.statRerolls = (PlayerState.statRerolls || 0) + m.amount;
    } else if (m.type === 'star') {
      PlayerState.stars[m.starId] = (PlayerState.stars[m.starId] || 0) + m.amount;
    } else if (m.type === 'energy') {
      PlayerState.battleItems.energy_refill = (PlayerState.battleItems.energy_refill || 0) + m.amount;
    }

    if (m.type !== 'energy') {
      PlayerState.battleItems.energy_refill = (PlayerState.battleItems.energy_refill || 0) + 1;
    }

    const bonusText = m.type !== 'energy' ? ' + 1 Full Energy Refill' : '';
    UI.showToast(`User Rank ${m.rank} Claimed: ${m.label}${bonusText}!`, 'success', 2400);
    UI.renderHUD();

    if (this.modalOpen) {
      this.renderModalDOM();
    }
    if (['unit', 'bag', 'shop'].includes(UI.currentTab)) {
      UI.refreshCurrentTab();
    }
  },

  openModal() {
    this.modalOpen = true;
    this.renderModalDOM();
  },

  closeModal() {
    this.modalOpen = false;
    const el = document.getElementById('user-rank-modal');
    if (el) el.remove();
  },

  renderModalDOM() {
    let el = document.getElementById('user-rank-modal');
    if (!el) {
      el = document.createElement('div');
      el.id = 'user-rank-modal';
      (document.getElementById('game-stage') || document.body).appendChild(el);
    }

    const cur = this.getRank();
    const next = this.getNextTarget();
    const claimedCount = PlayerState.claimedUserRanks.length;
    const pct = next ? Math.min(100, (cur / next.rank) * 100) : 100;

    const upcoming = this.MILESTONES
      .filter(m => !PlayerState.claimedUserRanks.includes(m.rank))
      .slice(0, 12);

    el.innerHTML = `
      <div onclick="if (event.target === this) UserRank.closeModal()"
           class="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
        <div class="cutscene-pop bg-slate-900 border-2 border-amber-400/75 rounded-3xl p-5 max-w-xl w-full shadow-[0_0_50px_rgba(250,204,21,0.3)] flex flex-col gap-4 max-h-[85%]">

          <div class="flex items-center justify-between gap-3 shrink-0">
            <div>
              <div class="text-[11px] font-extrabold uppercase tracking-widest text-amber-300">Account Progression</div>
              <h3 class="font-game text-2xl font-bold italic uppercase text-white">USER RANK: ${cur.toLocaleString()}</h3>
              <div class="text-[11px] font-bold text-slate-400">Every Unit Level (+1 Lv or +1 Plus) grants +1 User Rank Point</div>
            </div>
            <button onclick="UserRank.closeModal()"
                    class="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-extrabold uppercase border border-slate-600 transition">
              Close
            </button>
          </div>

          ${next ? `
            <div class="neon-box rounded-2xl p-4 border border-amber-400/50 flex flex-col gap-2 shrink-0">
              <div class="flex items-center justify-between text-xs font-extrabold">
                <span class="text-amber-300 uppercase">Next Reward Target</span>
                <span class="text-white">${cur.toLocaleString()} / ${next.rank.toLocaleString()} pts</span>
              </div>
              <div class="h-2.5 rounded-full bg-slate-950 border border-slate-800 overflow-hidden">
                <div class="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-300" style="width: ${pct}%"></div>
              </div>
              <div class="flex items-center justify-between gap-2 mt-1">
                <div>
                  <div class="text-sm font-extrabold text-white">${next.label}</div>
                  ${next.type !== 'energy' ? `<div class="text-[11px] font-bold text-emerald-400">+ Bonus 1 Full Energy Refill</div>` : ''}
                </div>
                <span class="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-[11px] font-extrabold text-slate-300">
                  Need ${Math.max(0, next.rank - cur).toLocaleString()} more
                </span>
              </div>
            </div>
          ` : `
            <div class="neon-box rounded-2xl p-4 border border-emerald-400/60 text-center">
              <div class="font-game text-lg font-bold text-emerald-300">ALL USER RANK MILESTONES CLAIMED!</div>
            </div>
          `}

          <div class="flex-1 overflow-y-auto pr-1 flex flex-col gap-2">
            <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              Upcoming Rewards (${claimedCount}/${this.MILESTONES.length} Claimed)
            </div>
            ${upcoming.map(m => {
              const ready = cur >= m.rank;
              return `
                <div class="neon-box rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 border ${ready ? 'border-amber-400' : 'border-slate-800'}">
                  <div class="min-w-0">
                    <div class="flex items-center gap-2">
                      <span class="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-[10px] font-extrabold text-amber-300">
                        Rank ${m.rank.toLocaleString()}
                      </span>
                      <span class="text-xs font-extrabold text-white truncate">${m.label}</span>
                    </div>
                    ${m.type !== 'energy' ? `<div class="text-[10px] font-bold text-emerald-400 mt-0.5">+ 1 Full Energy Refill</div>` : ''}
                  </div>
                  ${ready ? `
                    <button onclick="UserRank.claimMilestone(${m.rank})"
                            class="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-game text-xs uppercase font-bold shadow animate-pulse shrink-0">
                      CLAIM
                    </button>
                  ` : `
                    <span class="text-[10px] font-extrabold text-slate-500 uppercase shrink-0">Locked</span>
                  `}
                </div>
              `;
            }).join('')}
          </div>

        </div>
      </div>
    `;
  }
};

// TITLE SCREEN MAILBOX (UPDATE NOTES / CHANGELOG)
const MailboxManager = {
  modalOpen: false,
  READ_KEY: 'tbd_mailbox_last_read_id',

  UPDATES: [
    {
      id: 'upd_v1_4',
      version: 'v1.4 • THUNDER GOD UPDATE',
      date: '2026-11-28',
      title: 'Enel Secret Evolution & Shop Improvements',
      highlights: [
        'Added Enal Thunder God (Secret) — evolve Mythical Enal using Thunder God Drum Core.',
        'Added 12-Hour Rotating EXP Shop with Random Stars, Rerolls & Boosters.',
        'Added Revive Now (50 YEN) option on Defeat to restore base & max wallet.',
        'Stacked multi-boss HP bars cleanly & improved battle wave pacing.'
      ]
    },
    {
      id: 'upd_v1_3',
      version: 'v1.3 • LEGEND & RELICS',
      date: '2026-11-26',
      title: '100% Guaranteed Relic Drop & Widescreen UI',
      highlights: [
        'Legend Stage now drops a random-rarity Relic (Common → Astral) on every clear.',
        'Redesigned Unit Inventory layout for zero-scroll inspection on mobile.',
        'Enabled edge-to-edge fullscreen display on Android devices.'
      ]
    }
  ],

  hasUnread() {
    try {
      const latestId = this.UPDATES[0]?.id || '';
      return localStorage.getItem(this.READ_KEY) !== latestId;
    } catch (e) {
      return false;
    }
  },

  markRead() {
    try {
      if (this.UPDATES[0]?.id) {
        localStorage.setItem(this.READ_KEY, this.UPDATES[0].id);
      }
    } catch (e) {}
  },

  openModal() {
    this.modalOpen = true;
    this.markRead();
    this.renderModalDOM();
    if (typeof TitleScreen !== 'undefined' && TitleScreen.active) {
      TitleScreen.render();
    }
  },

  closeModal() {
    this.modalOpen = false;
    const el = document.getElementById('mailbox-modal-root');
    if (el) el.innerHTML = '';
  },

  renderModalDOM() {
    let root = document.getElementById('mailbox-modal-root');
    if (!root) {
      root = document.createElement('div');
      root.id = 'mailbox-modal-root';
      (document.getElementById('game-stage') || document.body).appendChild(root);
    }

    root.innerHTML = `
      <div onclick="if (event.target === this) MailboxManager.closeModal()"
           class="fixed inset-0 z-[70] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
        <div class="cutscene-pop bg-slate-900 border-2 border-amber-400/80 rounded-3xl p-5 max-w-xl w-full shadow-[0_0_50px_rgba(251,191,36,0.35)] flex flex-col gap-4 max-h-[88%]">
          <div class="flex items-center justify-between gap-3 shrink-0 pb-2 border-b border-slate-800">
            <div class="flex items-center gap-2.5">
              <span class="text-2xl">📬</span>
              <div>
                <div class="text-[10px] font-extrabold uppercase tracking-widest text-amber-300">Patch Notes &amp; News</div>
                <h3 class="font-game text-2xl font-bold italic uppercase text-white leading-none">UPDATE MAILBOX</h3>
              </div>
            </div>
            <button onclick="MailboxManager.closeModal()"
                    class="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-extrabold uppercase border border-slate-600 transition">
              Close
            </button>
          </div>

          <div class="flex-1 overflow-y-auto pr-1 flex flex-col gap-3">
            ${this.UPDATES.map((u, idx) => `
              <div class="neon-box rounded-2xl p-4 border ${idx === 0 ? 'border-amber-400/70 bg-amber-500/5' : 'border-slate-800'}">
                <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <span class="px-2.5 py-0.5 rounded-lg text-[10px] font-extrabold uppercase ${
                    idx === 0
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-400/60'
                      : 'bg-slate-800 text-slate-300 border border-slate-700'
                  }">
                    ${u.version}
                  </span>
                  <span class="text-[11px] font-bold text-slate-400">${u.date}</span>
                </div>
                <div class="font-game text-base font-bold text-white mb-2">${u.title}</div>
                <ul class="flex flex-col gap-1.5 text-xs font-bold text-slate-300">
                  ${u.highlights.map(line => `<li class="flex items-start gap-2"><span class="text-amber-300">•</span><span>${line}</span></li>`).join('')}
                </ul>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }
};

// SAVE MANAGER (AUTO-SAVE + EXPORT / IMPORT SAVE)
const SaveManager = {
  STORAGE_KEY: 'animebattle_save_v1',
  modalOpen: false,

  buildSavePayload() {
    return {
      v: 1,
      ts: Date.now(),
      state: {
        yen: PlayerState.yen,
        exp: PlayerState.exp,
        tokens: PlayerState.tokens,
        energy: PlayerState.energy,
        maxEnergy: PlayerState.maxEnergy,
        lastEnergyUpdate: PlayerState.lastEnergyUpdate,
        traitRerolls: PlayerState.traitRerolls,
        statRerolls: PlayerState.statRerolls,
        stars: PlayerState.stars,
        evoItems: PlayerState.evoItems,
        battleItems: PlayerState.battleItems,
        expShopState: PlayerState.expShopState,
        maxTeamSlots: PlayerState.maxTeamSlots,
        deck: PlayerState.deck,
        inventory: PlayerState.inventory,
        skippedTraits: PlayerState.skippedTraits,
        skippedStatRanks: PlayerState.skippedStatRanks,
        machineUpgrades: PlayerState.machineUpgrades,
        storyProgress: PlayerState.storyProgress,
        challengeProgress: PlayerState.challengeProgress,
        relics: PlayerState.relics,
        relicInventory: PlayerState.relicInventory,
        unlockedBases: PlayerState.unlockedBases,
        equippedBase: PlayerState.equippedBase,
        claimedUserRanks: PlayerState.claimedUserRanks,
        pity: PlayerState.pity,
        battleSettings: PlayerState.battleSettings,
        indexData: PlayerState.indexData
      }
    };
  },

  encodeSaveCode() {
    const json = JSON.stringify(this.buildSavePayload());
    return 'TBD1_' + btoa(unescape(encodeURIComponent(json)));
  },

  applySaveData(rawText) {
    if (!rawText || typeof rawText !== 'string') return false;
    let clean = rawText.trim();
    if (clean.startsWith('TBD1_')) {
      clean = decodeURIComponent(escape(atob(clean.slice(5))));
    }
    const parsed = JSON.parse(clean);
    const st = parsed && parsed.state ? parsed.state : parsed;
    if (!st || !Array.isArray(st.inventory)) return false;

    Object.assign(PlayerState, st);
    return true;
  },

  saveToStorage() {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.buildSavePayload()));
    } catch (e) {}
  },

  loadFromStorage() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (raw) {
        this.applySaveData(raw);
      }
    } catch (e) {}
  },

  enableAutoSave() {
    setInterval(() => this.saveToStorage(), 4000);
    window.addEventListener('beforeunload', () => this.saveToStorage());
  },

  openSettingsModal() {
    this.modalOpen = true;
    const root = document.getElementById('settings-modal-root');
    if (!root) return;

    const code = this.encodeSaveCode();
    root.innerHTML = `
      <div onclick="if (event.target === this) SaveManager.closeSettingsModal()"
           class="fixed inset-0 z-[70] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
        <div class="cutscene-pop bg-slate-900 border-2 border-sky-400/75 rounded-3xl p-5 max-w-lg w-full shadow-[0_0_50px_rgba(14,165,233,0.35)] flex flex-col gap-4">
          <div class="flex items-center justify-between gap-2 pb-2 border-b border-slate-800">
            <div>
              <div class="text-[10px] font-extrabold uppercase tracking-widest text-sky-300">Data &amp; Backup</div>
              <h3 class="font-game text-2xl font-bold italic uppercase text-white leading-none">SETTINGS &amp; SAVE</h3>
            </div>
            <button onclick="SaveManager.closeSettingsModal()"
                    class="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-extrabold uppercase border border-slate-600">
              Close
            </button>
          </div>

          <div class="flex flex-col gap-2">
            <div class="text-xs font-extrabold text-amber-300 uppercase">Export Save Code</div>
            <textarea id="save-export-box" readonly rows="3"
                      class="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-[11px] font-mono text-slate-300 focus:outline-none">${code}</textarea>
            <button onclick="SaveManager.copySaveCode()"
                    class="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-game text-xs uppercase font-bold border border-sky-300">
              📋 Copy Save Code
            </button>
          </div>

          <div class="flex flex-col gap-2 pt-2 border-t border-slate-800">
            <div class="text-xs font-extrabold text-emerald-300 uppercase">Import Save Code</div>
            <textarea id="save-import-box" rows="3" placeholder="Paste your TBD1_... save code here..."
                      class="w-full bg-slate-950 border border-slate-700 focus:border-emerald-400 rounded-xl p-2.5 text-[11px] font-mono text-white focus:outline-none"></textarea>
            <button onclick="SaveManager.importFromBox()"
                    class="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-game text-xs uppercase font-bold border border-emerald-300">
              📥 Load Save Code
            </button>
          </div>
        </div>
      </div>
    `;
  },

  closeSettingsModal() {
    this.modalOpen = false;
    const root = document.getElementById('settings-modal-root');
    if (root) root.innerHTML = '';
  },

  copySaveCode() {
    const box = document.getElementById('save-export-box');
    if (!box) return;
    box.select();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(box.value).catch(() => {});
    } else {
      document.execCommand('copy');
    }
    UI.showToast('Save Code copied to clipboard!', 'success');
  },

  importFromBox() {
    const box = document.getElementById('save-import-box');
    if (!box || !box.value.trim()) {
      UI.showToast('Paste a valid save code first!', 'error');
      return;
    }
    try {
      if (this.applySaveData(box.value)) {
        this.saveToStorage();
        UI.renderHUD();
        UI.refreshCurrentTab();
        this.closeSettingsModal();
        UI.showToast('Save loaded successfully!', 'success');
      } else {
        UI.showToast('Invalid save code format!', 'error');
      }
    } catch (e) {
      UI.showToast('Failed to decode save code!', 'error');
    }
  }
};

// TITLE / LOADING SCREEN
const TitleScreen = {
  active: true,
  BG_CANDIDATES: [
    'assets/backgrounds/loading_bg.png',
    'assets/backgrounds/loading_bg.jpg',
    'assets/backgrounds/loading_bg.webp',
    'assets/backgrounds/title_bg.png',
    'assets/backgrounds/title_bg.jpg',
    'assets/backgrounds/bg_title.png',
    'assets/backgrounds/bg_m1.png'
  ],
  MAIL_CANDIDATES: [
    'assets/ui/mailbox.png',
    'assets/ui/mail.png',
    'assets/mailbox.png',
    'assets/currencies/mailbox.png'
  ],

  init() {
    this.active = true;
    this.render();
  },

  startGame() {
    this.active = false;
    const el = document.getElementById('title-screen-overlay');
    if (el) el.classList.add('hidden');
  },

  handleBgError(imgEl) {
    const idx = parseInt(imgEl.dataset.idx || '0', 10) + 1;
    if (idx < this.BG_CANDIDATES.length) {
      imgEl.dataset.idx = String(idx);
      imgEl.src = this.BG_CANDIDATES[idx];
    } else {
      imgEl.style.display = 'none';
    }
  },

  handleMailError(imgEl) {
    const idx = parseInt(imgEl.dataset.idx || '0', 10) + 1;
    if (idx < this.MAIL_CANDIDATES.length) {
      imgEl.dataset.idx = String(idx);
      imgEl.src = this.MAIL_CANDIDATES[idx];
    } else {
      imgEl.style.display = 'none';
      if (imgEl.nextElementSibling) imgEl.nextElementSibling.style.display = 'inline';
    }
  },

  render() {
    const el = document.getElementById('title-screen-overlay');
    if (!el) return;
    el.classList.remove('hidden');
    const unread = MailboxManager.hasUnread();

    el.innerHTML = `
      <!-- Fullscreen Splash Background -->
      <img src="${this.BG_CANDIDATES[0]}" data-idx="0" onerror="TitleScreen.handleBgError(this)"
           class="absolute inset-0 w-full h-full object-cover" alt="" />
      <div class="absolute inset-0 bg-gradient-to-b from-slate-950/45 via-slate-950/35 to-slate-950/80"></div>

      <!-- Top-Right Mailbox Button -->
      <div class="relative z-10 w-full flex justify-end p-5">
        <button onclick="MailboxManager.openModal()"
                title="Update Notes &amp; News"
                class="relative w-14 h-14 rounded-2xl bg-slate-950/85 hover:bg-slate-900 border-2 border-amber-400/80 shadow-[0_0_24px_rgba(251,191,36,0.45)] flex items-center justify-center p-2 transition hover:scale-105 active:scale-95">
          <img src="${this.MAIL_CANDIDATES[0]}" data-idx="0" onerror="TitleScreen.handleMailError(this)"
               class="w-full h-full object-contain" alt="Mailbox" />
          <span style="display:none" class="text-2xl leading-none">📬</span>
          ${unread ? `
            <span class="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-600 border-2 border-white text-[10px] font-extrabold text-white flex items-center justify-center animate-bounce">
              !
            </span>
          ` : ''}
        </button>
      </div>

      <!-- Center Title Logo -->
      <div class="relative z-10 flex flex-col items-center text-center px-4 -mt-4">
        <div class="px-4 py-1 rounded-full bg-slate-950/80 border border-sky-400/60 text-sky-300 text-[11px] font-extrabold uppercase tracking-[0.28em] mb-2 shadow-lg">
          ANIME CAT TOWER DEFENSE
        </div>
        <h1 class="font-game text-5xl sm:text-6xl font-bold italic uppercase tracking-wider drop-shadow-[0_6px_24px_rgba(0,0,0,0.9)]">
          <span class="text-white">THE BATTLE</span>
          <span class="text-sky-400 ml-2">DEFENSE</span>
        </h1>
      </div>

      <!-- Bottom Action Buttons -->
      <div class="relative z-10 flex flex-col items-center gap-3 pb-8 px-4 w-full max-w-sm">
        <button onclick="TitleScreen.startGame()"
                class="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 hover:brightness-110 border-2 border-amber-200 font-game text-2xl font-bold italic uppercase tracking-widest text-white shadow-[0_10px_32px_rgba(249,115,22,0.65)] transition hover:-translate-y-0.5 active:translate-y-0">
          ▶ START
        </button>

        <button onclick="SaveManager.openSettingsModal()"
                class="w-full py-2.5 rounded-xl bg-slate-950/85 hover:bg-slate-900 border border-sky-400/60 text-sky-200 font-game text-xs uppercase tracking-wider font-bold shadow-lg transition flex items-center justify-center gap-2">
          <span>⚙</span>
          <span>SETTINGS (IMPORT / EXPORT SAVE)</span>
        </button>
      </div>
    `;
  }
};

// MAIN UI CONTROLLER
const UI = {
  currentTab: 'lobby',
  hudTimer: null,
  MENU_BG_CANDIDATES: [
    'assets/backgrounds/menu_bg.png',
    'assets/backgrounds/menu_bg.jpg',
    'assets/backgrounds/menu_bg.webp',
    'assets/backgrounds/lobby_bg.png',
    'assets/backgrounds/lobby_bg.jpg',
    'assets/backgrounds/bg_m1.png'
  ],

  init() {
    this.setupMenuBackground();
    this.renderHUD();
    this.switchTab('lobby', true);
    if (typeof TitleScreen !== 'undefined') TitleScreen.init();

    if (this.hudTimer) clearInterval(this.hudTimer);
    this.hudTimer = setInterval(() => {
      DataHelper.syncEnergy();
      this.renderHUD();
    }, 1000);
  },

  setupMenuBackground() {
    const img = document.getElementById('menu-bg-img');
    if (!img) return;
    let idx = 0;
    img.onerror = () => {
      idx++;
      if (idx < this.MENU_BG_CANDIDATES.length) {
        img.src = this.MENU_BG_CANDIDATES[idx];
      } else {
        img.onerror = null;
        img.style.display = 'none';
      }
    };
    img.src = this.MENU_BG_CANDIDATES[0];
  },

  showToast(msg, type = 'info', duration = 2200) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const styles = {
      success: 'bg-slate-900/95 border-emerald-400 text-emerald-200 shadow-[0_0_20px_rgba(16,185,129,0.4)]',
      error:   'bg-slate-900/95 border-rose-500 text-rose-200 shadow-[0_0_20px_rgba(244,63,94,0.4)]',
      warn:    'bg-slate-900/95 border-amber-400 text-amber-200 shadow-[0_0_20px_rgba(251,191,36,0.4)]',
      info:    'bg-slate-900/95 border-sky-400 text-sky-200 shadow-[0_0_20px_rgba(56,189,248,0.4)]'
    };
    const icons = { success: '✅', error: '⚠️', warn: '✨', info: '💬' };

    const toast = document.createElement('div');
    toast.className = `toast-enter pointer-events-auto px-4 py-2.5 rounded-xl border text-xs font-extrabold flex items-center gap-2 ${styles[type] || styles.info}`;
    toast.innerHTML = `<span>${icons[type] || '💬'}</span><span>${msg}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, duration);
  },

  useEnergyRefill() {
    DataHelper.syncEnergy();
    const items = PlayerState.battleItems || {};
    if ((items.energy_refill || 0) <= 0) {
      this.showToast('No Full Energy Refill items! Buy in Shop.', 'error');
      return;
    }
    if (PlayerState.energy >= PlayerState.maxEnergy) {
      this.showToast('Energy is already full!', 'info');
      return;
    }
    items.energy_refill -= 1;
    PlayerState.energy = PlayerState.maxEnergy;
    PlayerState.lastEnergyUpdate = Date.now();
    this.renderHUD();
    this.showToast(`Energy restored to ${PlayerState.maxEnergy}/${PlayerState.maxEnergy}!`, 'success');
    if (this.currentTab === 'bag' && typeof BagModule !== 'undefined') BagModule.refresh(true);
  },

  renderHUD() {
    const hud = document.getElementById('hud-resources');
    if (!hud) return;

    const nextSec = DataHelper.syncEnergy();
    const isFull = PlayerState.energy >= PlayerState.maxEnergy;
    const rankPts = typeof UserRank !== 'undefined' ? UserRank.getRank() : 0;
    const claimableCount = typeof UserRank !== 'undefined' ? UserRank.getClaimableList().length : 0;

    hud.innerHTML = `
      <!-- User Rank Pill -->
      <button onclick="UserRank.onPillClick()"
              class="px-3.5 py-1.5 rounded-full bg-slate-950/90 hover:bg-slate-900 border ${
                claimableCount > 0
                  ? 'border-amber-300 shadow-[0_0_16px_rgba(250,204,21,0.55)] animate-pulse'
                  : 'border-amber-400/50 shadow-[0_0_12px_rgba(250,204,21,0.2)]'
              } flex items-center gap-1.5 text-xs font-extrabold transition">
        <span>🏆</span>
        <span class="text-amber-300">RANK: ${rankPts.toLocaleString()}</span>
        ${claimableCount > 0 ? `<span class="px-1.5 py-0.2 rounded bg-amber-400 text-slate-950 text-[10px]">CLAIM (${claimableCount})</span>` : ''}
      </button>

      <!-- Energy Pill -->
      <div class="px-3.5 py-1.5 rounded-full bg-slate-950/90 border border-sky-400/60 shadow-[0_0_14px_rgba(56,189,248,0.25)] flex items-center gap-1.5 text-xs font-extrabold">
        ${AvatarHelper.renderCurrencyIcon('energy', 'w-4 h-4', '⚡')}
        <span class="text-cyan-300">ENERGY: ${PlayerState.energy} / ${PlayerState.maxEnergy}</span>
        ${!isFull ? `<span class="text-[10px] text-slate-400">(+${nextSec}s)</span>` : ''}
      </div>

      <!-- YEN Pill -->
      <div class="px-3.5 py-1.5 rounded-full bg-slate-950/90 border border-amber-400/60 shadow-[0_0_14px_rgba(250,204,21,0.25)] flex items-center gap-1.5 text-xs font-extrabold">
        ${AvatarHelper.renderCurrencyIcon('yen', 'w-4 h-4', '💴')}
        <span class="text-amber-300">YEN: ${PlayerState.yen.toLocaleString()}</span>
      </div>

      <!-- EXP Pill -->
      <div class="px-3.5 py-1.5 rounded-full bg-slate-950/90 border border-emerald-400/60 shadow-[0_0_14px_rgba(52,211,153,0.25)] flex items-center gap-1.5 text-xs font-extrabold">
        ${AvatarHelper.renderCurrencyIcon('exp', 'w-4 h-4', '✨')}
        <span class="text-emerald-300">EXP: ${PlayerState.exp.toLocaleString()}</span>
      </div>
    `;
  },

  renderTileMascot(unitId, sizeClass = 'w-24 h-24', posClass = 'right-2 bottom-2', delay = '0s') {
    const unit = DataHelper.getUnit(unitId);
    if (!unit) return '';
    return `
      <div class="absolute ${posClass} pointer-events-none menu-unit-hop" style="animation-delay: ${delay}">
        ${AvatarHelper.renderImg(unit, 'unit', sizeClass)}
      </div>
    `;
  },

  switchTab(tab, skipStop = false) {
    if (!skipStop && this.currentTab === 'battle' && tab !== 'battle' && typeof BattleModule !== 'undefined') {
      BattleModule.stop();
    }

    this.currentTab = tab;

    const header = document.querySelector('header');
    const backBtn = document.getElementById('btn-back-menu');
    const bgLayer = document.getElementById('menu-bg-layer');
    const mainEl = document.getElementById('app-content');

    if (header) header.classList.toggle('hidden', tab === 'battle');
    if (backBtn) backBtn.classList.toggle('hidden', tab === 'lobby' || tab === 'battle');
    if (bgLayer) bgLayer.classList.toggle('hidden', tab === 'battle');
    if (mainEl) {
      mainEl.className = tab === 'battle'
        ? 'flex-1 p-0 overflow-hidden relative z-10'
        : 'flex-1 p-4 overflow-hidden relative z-10';
    }

    this.refreshCurrentTab();
  },

  refreshCurrentTab() {
    const container = document.getElementById('app-content');
    if (!container) return;

    const tab = this.currentTab;
    if (tab === 'lobby') {
      container.innerHTML = this.renderLobby();
    } else if (['unit', 'bag', 'skin', 'relic'].includes(tab)) {
      container.innerHTML = this.renderInventoryHub(tab);
    } else if (['trait', 'stats_reroll', 'evo', 'machine'].includes(tab)) {
      container.innerHTML = this.renderUpgradeHub(tab);
    } else if (tab === 'play') {
      container.innerHTML = typeof StageModule !== 'undefined' ? StageModule.render() : '';
    } else if (tab === 'summon') {
      container.innerHTML = typeof SummonModule !== 'undefined' ? SummonModule.render() : '';
    } else if (tab === 'shop') {
      container.innerHTML = typeof ShopModule !== 'undefined' ? ShopModule.render() : '';
    } else if (tab === 'index') {
      container.innerHTML = typeof IndexModule !== 'undefined' ? IndexModule.render() : '';
    } else if (tab === 'battle' && typeof BattleModule !== 'undefined') {
      container.innerHTML = BattleModule.render();
      BattleModule.mountCanvas();
    }
  },

  renderLobby() {
    let teamSlotsHTML = '';
    for (let i = 0; i < PlayerState.maxTeamSlots; i++) {
      const uid = PlayerState.deck[i];
      const invItem = PlayerState.inventory.find(x => x.uid === uid);

      if (invItem) {
        const unit = DataHelper.getUnit(invItem.unitId);
        const r = DataHelper.getRarity(unit.rarity);
        teamSlotsHTML += `
          <div onclick="DeckModule.selectedUid='${uid}'; UI.switchTab('unit')"
               class="team-slot filled p-2 cursor-pointer hover:brightness-115"
               style="border-color: ${r.border}">
            ${AvatarHelper.renderImg(unit, 'unit', 'w-14 h-14 mb-1', invItem.traitId)}
            <div class="text-xs font-extrabold text-white truncate w-full text-center">${unit.name}</div>
            <div class="text-[10px] font-bold truncate" style="color: ${r.color}">${DataHelper.formatLevel(invItem)}</div>
          </div>
        `;
      } else {
        teamSlotsHTML += `
          <div onclick="UI.switchTab('unit')" class="team-slot p-2 cursor-pointer hover:border-sky-400">
            <span class="text-xs font-extrabold text-sky-300/60">+ Empty Slot</span>
          </div>
        `;
      }
    }

    return `
      <div class="max-w-6xl mx-auto h-full flex flex-col justify-between gap-4 py-1">

        <!-- 5 MAIN NEON MENU TILES -->
        <div class="flex-1 grid grid-cols-12 gap-4 min-h-0">

          <!-- LEFT COLUMN: INVENTORY + SHOP -->
          <div class="col-span-12 md:col-span-4 flex flex-col gap-4 min-h-0">
            <div onclick="UI.switchTab('unit')" class="menu-tile tile-unit flex-1 p-5">
              <div class="tile-inner flex-col justify-between">
                <span class="px-2.5 py-0.5 rounded-full bg-indigo-950/70 border border-indigo-300/50 text-indigo-200 text-[10px] font-extrabold uppercase w-fit">
                  Units • Bag • Relics
                </span>
                ${this.renderTileMascot('u_c04', 'w-24 h-24', 'right-1 bottom-1', '0.1s')}
                <div>
                  <div class="font-game text-3xl font-bold italic uppercase text-white tracking-wide">INVENTORY</div>
                  <div class="text-xs font-bold text-indigo-100/80">Manage Team, Relics &amp; Skins</div>
                </div>
              </div>
            </div>

            <div onclick="UI.switchTab('shop')" class="menu-tile tile-shop flex-1 p-5">
              <div class="tile-inner flex-col justify-between">
                <span class="px-2.5 py-0.5 rounded-full bg-emerald-950/70 border border-teal-300/50 text-teal-200 text-[10px] font-extrabold uppercase w-fit">
                  YEN &amp; 12H EXP Shop
                </span>
                ${this.renderTileMascot('u_c01', 'w-24 h-24', 'right-1 bottom-1', '0.35s')}
                <div>
                  <div class="font-game text-3xl font-bold italic uppercase text-white tracking-wide">SHOP</div>
                  <div class="text-xs font-bold text-teal-100/80">Rerolls, Stars, EXP &amp; Boosters</div>
                </div>
              </div>
            </div>
          </div>

          <!-- CENTER COLUMN: PLAY -->
          <div class="col-span-12 md:col-span-4 flex flex-col min-h-0">
            <div onclick="StageModule.activeMode=null; UI.switchTab('play')" class="menu-tile tile-play flex-1 p-6">
              <div class="tile-inner flex-col justify-between">
                <span class="px-3 py-1 rounded-full bg-amber-950/60 border border-yellow-200/70 text-yellow-100 text-xs font-extrabold uppercase w-fit">
                  Story • Challenge • Legend
                </span>
                ${this.renderTileMascot('u_s02', 'w-36 h-36', 'right-1 bottom-4', '0s')}
                <div>
                  <div class="font-game text-5xl font-bold italic uppercase text-white tracking-wider drop-shadow">PLAY</div>
                  <div class="text-sm font-extrabold text-amber-100 mt-1">Enter Battle &amp; Conquer Stages</div>
                </div>
              </div>
            </div>
          </div>

          <!-- RIGHT COLUMN: UPGRADE + SUMMON -->
          <div class="col-span-12 md:col-span-4 flex flex-col gap-4 min-h-0">
            <div onclick="UI.switchTab('trait')" class="menu-tile tile-upgrade flex-1 p-5">
              <div class="tile-inner flex-col justify-between">
                <span class="px-2.5 py-0.5 rounded-full bg-purple-950/70 border border-purple-300/50 text-purple-200 text-[10px] font-extrabold uppercase w-fit">
                  Traits • Stats • Evo • Tech
                </span>
                ${this.renderTileMascot('u_m05', 'w-24 h-24', 'right-1 bottom-1', '0.25s')}
                <div>
                  <div class="font-game text-3xl font-bold italic uppercase text-white tracking-wide">UPGRADE</div>
                  <div class="text-xs font-bold text-purple-100/80">Awaken &amp; Power Up Units</div>
                </div>
              </div>
            </div>

            <div onclick="UI.switchTab('summon')" class="menu-tile tile-summon flex-1 p-5">
              <div class="tile-inner flex-col justify-between">
                <span class="px-2.5 py-0.5 rounded-full bg-sky-950/70 border border-sky-300/50 text-sky-200 text-[10px] font-extrabold uppercase w-fit">
                  Hourly Rate-Up Banner
                </span>
                ${this.renderTileMascot('u_s01', 'w-24 h-24', 'right-1 bottom-1', '0.45s')}
                <div>
                  <div class="font-game text-3xl font-bold italic uppercase text-white tracking-wide">SUMMON</div>
                  <div class="text-xs font-bold text-sky-100/80">Recruit Mythical &amp; Secret Cats</div>
                </div>
              </div>
            </div>
          </div>

        </div>

        <!-- BOTTOM EQUIPPED TEAM BAR -->
        <div class="team-panel-glow rounded-2xl p-3.5 shrink-0">
          <div class="flex items-center justify-between mb-2">
            <span class="font-game text-xs uppercase tracking-widest text-sky-300">
              Equipped Team (${PlayerState.deck.length}/${PlayerState.maxTeamSlots})
            </span>
            <button onclick="UI.switchTab('unit')" class="text-xs font-extrabold text-amber-300 hover:text-white transition">
              Manage Team &gt;
            </button>
          </div>
          <div class="grid grid-cols-5 gap-3">
            ${teamSlotsHTML}
          </div>
        </div>

      </div>
    `;
  },

  renderInventoryHub(activeSubTab) {
    const tabs = [
      { id: 'unit',  label: 'Units',      icon: '🐱' },
      { id: 'bag',   label: 'Bag',        icon: '🎒' },
      { id: 'relic', label: 'Relics',     icon: '🏺' },
      { id: 'skin',  label: 'Base Skins', icon: '🏰' }
    ];

    let bodyHTML = '';
    if (activeSubTab === 'unit' && typeof DeckModule !== 'undefined') bodyHTML = DeckModule.render();
    else if (activeSubTab === 'bag' && typeof BagModule !== 'undefined') bodyHTML = BagModule.render();
    else if (activeSubTab === 'relic' && typeof RelicModule !== 'undefined') bodyHTML = RelicModule.render();
    else if (activeSubTab === 'skin' && typeof SkinModule !== 'undefined') bodyHTML = SkinModule.render();

    return `
      <div class="w-full h-full flex flex-col gap-3 min-h-0">
        <div class="flex items-center gap-2 shrink-0">
          ${tabs.map(t => `
            <button onclick="UI.switchTab('${t.id}')"
                    class="px-4 py-2 rounded-xl font-game text-xs uppercase tracking-wider font-bold border transition flex items-center gap-1.5 ${
                      activeSubTab === t.id
                        ? 'bg-sky-600 text-white border-sky-300 shadow-[0_0_16px_rgba(56,189,248,0.45)]'
                        : 'bg-slate-900/90 text-slate-400 hover:text-white border-slate-700'
                    }">
              <span>${t.icon}</span>
              <span>${t.label}</span>
            </button>
          `).join('')}
        </div>
        <div class="flex-1 min-h-0 overflow-hidden">
          ${bodyHTML}
        </div>
      </div>
    `;
  },

  renderUpgradeHub(activeSubTab) {
    const tabs = [
      { id: 'trait',        label: 'Trait Reroll', icon: '🎲' },
      { id: 'stats_reroll', label: 'Stats Reroll', icon: '📊' },
      { id: 'evo',          label: 'Evolution',    icon: '⚡' },
      { id: 'machine',      label: 'Machine',      icon: '⚙️' }
    ];

    let bodyHTML = '';
    if (activeSubTab === 'trait' && typeof TraitModule !== 'undefined') bodyHTML = TraitModule.render();
    else if (activeSubTab === 'stats_reroll' && typeof StatsRerollModule !== 'undefined') bodyHTML = StatsRerollModule.render();
    else if (activeSubTab === 'evo' && typeof EvoModule !== 'undefined') bodyHTML = EvoModule.render();
    else if (activeSubTab === 'machine' && typeof MachineModule !== 'undefined') bodyHTML = MachineModule.render();

    return `
      <div class="w-full h-full flex flex-col gap-3 min-h-0">
        <div class="flex items-center gap-2 shrink-0">
          ${tabs.map(t => `
            <button onclick="UI.switchTab('${t.id}')"
                    class="px-4 py-2 rounded-xl font-game text-xs uppercase tracking-wider font-bold border transition flex items-center gap-1.5 ${
                      activeSubTab === t.id
                        ? 'bg-fuchsia-600 text-white border-fuchsia-300 shadow-[0_0_16px_rgba(217,70,239,0.45)]'
                        : 'bg-slate-900/90 text-slate-400 hover:text-white border-slate-700'
                    }">
              <span>${t.icon}</span>
              <span>${t.label}</span>
            </button>
          `).join('')}
        </div>
        <div class="flex-1 min-h-0 overflow-hidden">
          ${bodyHTML}
        </div>
      </div>
    `;
  }
};