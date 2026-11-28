/* File: ui.js
   Neon Battle Defense Main Menu, Glowing HUD (User Rank, Energy, YEN, EXP),
   User Rank Milestone System (50 -> 5200), Title Screen Mailbox (Update Notes),
   Save Manager + Dev Test Mode (Unlock All & Infinite) */

const UserRank = {
  modalOpen: false,

  // Full User Rank milestone table (50 -> 5200)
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

  // 1 point per unit level (including +level)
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
        <div class="cutscene-pop bg-slate-900 border-2 border-amber-400/75 rounded-3xl p-5 max-w-xl w-full shadow-[0_0_50px_rgba(250,204,21,0.3)] flex flex-col gap-4 max-h-[85vh]">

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
                      <span class="px-2 py-0.5 rounded bg-slate-900 border border-amber-400/50 text-[10px] font-extrabold text-amber-300">
                        RANK ${m.rank.toLocaleString()}
                      </span>
                      <span class="text-xs font-extrabold text-white truncate">${m.label}</span>
                    </div>
                    ${m.type !== 'energy' ? `<div class="text-[10px] font-bold text-emerald-400 mt-0.5">+ 1 Full Energy Refill</div>` : ''}
                  </div>
                  ${ready ? `
                    <button onclick="UserRank.claimMilestone(${m.rank})"
                            class="px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 text-white font-game text-[11px] uppercase font-bold border border-amber-300 shrink-0">
                      Claim
                    </button>
                  ` : `
                    <span class="text-[10px] font-bold text-slate-500 shrink-0">Locked</span>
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

/* ============================================================================
   MAILBOX / UPDATE LOG SYSTEM (Shown on Title / Loading Screen)
   Add new entries at the TOP of UPDATES whenever you release a new update!
   ============================================================================ */
const MailboxManager = {
  READ_KEY: 'THE_BATTLE_DEFENSE_LAST_READ_MAIL',
  modalOpen: false,
  iconSrc: '',

  UPDATES: [
    {
      id: 'v1.1.0',
      version: 'Update v1.1',
      date: 'NEW',
      badge: 'LATEST',
      title: 'Mobile Fullscreen, Unit UI & Auto-Update',
      notes: [
        'Added Title Screen Mailbox to view upcoming patch notes & update logs.',
        'Redesigned Unit Inventory layout: Equipped Team + Unit List on the left, full-height Unit Data on the right (no scrolling needed).',
        'Fixed Summon x10 result popup layout so all 10 recruited units display cleanly on phones.',
        'Enabled True Edge-to-Edge Fullscreen & Auto-Scale Viewport for all mobile devices.',
        'Added Settings → Dev Test Mode (Unlock All & Infinite) for rapid bug testing.'
      ]
    },
    {
      id: 'v1.0.0',
      version: 'Update v1.0',
      date: 'LAUNCH',
      badge: 'RELEASE',
      title: 'The Battle Defense Official Release',
      notes: [
        '46 Anime Cat Units from Common to Secret with 3×3 animated sprites & VFX.',
        'Story Mode (3 Maps • 90 Stages), Timed Challenge Mode & Extreme Legend Stages.',
        'Trait Reroll, Potential Stat Ranks (D → Z+), Evolution, Machine Upgrades & Relics.',
        'Local Auto-Save + Export / Import Save Code & JSON Backup in Settings.'
      ]
    }
  ],

  probeIcon() {
    const candidates = [
      'assets/ui/mailbox.png',
      'assets/ui/mail.png',
      'assets/ui/mailbox.webp',
      'assets/icons/mailbox.png',
      'assets/icons/mail.png',
      'assets/mailbox.png',
      'assets/mail.png',
      'assets/currencies/mailbox.png'
    ];
    let idx = 0;
    const img = new Image();
    img.onload = () => {
      this.iconSrc = candidates[idx];
      const el = document.getElementById('title-mailbox-icon');
      const fb = document.getElementById('title-mailbox-fallback');
      if (el) {
        el.src = this.iconSrc;
        el.classList.remove('hidden');
      }
      if (fb) fb.classList.add('hidden');
    };
    img.onerror = () => {
      idx++;
      if (idx < candidates.length) img.src = candidates[idx];
    };
    img.src = candidates[0];
  },

  hasUnread() {
    try {
      const latestId = this.UPDATES[0]?.id || '';
      return localStorage.getItem(this.READ_KEY) !== latestId;
    } catch (e) {
      return true;
    }
  },

  markAllRead() {
    try {
      const latestId = this.UPDATES[0]?.id || '';
      localStorage.setItem(this.READ_KEY, latestId);
    } catch (e) {}
    const dot = document.getElementById('title-mailbox-badge');
    if (dot) dot.classList.add('hidden');
  },

  openModal() {
    this.modalOpen = true;
    this.markAllRead();
    this.renderModal();
  },

  closeModal() {
    this.modalOpen = false;
    const el = document.getElementById('mailbox-modal');
    if (el) el.remove();
  },

  renderModal() {
    let el = document.getElementById('mailbox-modal');
    if (!el) {
      el = document.createElement('div');
      el.id = 'mailbox-modal';
      (document.getElementById('game-stage') || document.body).appendChild(el);
    }

    el.innerHTML = `
      <div onclick="if (event.target === this) MailboxManager.closeModal()"
           class="fixed inset-0 z-[80] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
        <div class="cutscene-pop bg-slate-900 border-2 border-amber-400/80 rounded-3xl p-5 max-w-2xl w-full shadow-[0_0_50px_rgba(250,204,21,0.35)] flex flex-col gap-4 max-h-[90%]">

          <!-- Header -->
          <div class="flex items-center justify-between gap-3 shrink-0 pb-3 border-b border-slate-800">
            <div class="flex items-center gap-3">
              <div class="w-12 h-12 rounded-2xl bg-slate-950 border border-amber-400/60 flex items-center justify-center p-1.5 shrink-0">
                ${this.iconSrc
                  ? `<img src="${this.iconSrc}" class="w-full h-full object-contain" alt="Mail" />`
                  : `<span class="text-2xl">📬</span>`
                }
              </div>
              <div>
                <div class="text-[10px] font-extrabold uppercase tracking-widest text-amber-300">Developer Notices</div>
                <h3 class="font-game text-2xl font-bold italic uppercase text-white">MAILBOX &amp; UPDATES</h3>
              </div>
            </div>
            <button onclick="MailboxManager.closeModal()"
                    class="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-extrabold uppercase border border-slate-600 transition">
              Close
            </button>
          </div>

          <!-- Patch Notes List -->
          <div class="flex-1 min-h-0 overflow-y-auto pr-1 flex flex-col gap-3">
            ${this.UPDATES.map((u, idx) => `
              <div class="neon-box rounded-2xl p-4 border ${idx === 0 ? 'border-amber-400/65 bg-amber-500/5' : 'border-slate-700/80'} flex flex-col gap-2">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="flex items-center gap-2">
                    <span class="px-2.5 py-0.5 rounded-lg text-[10px] font-extrabold uppercase ${
                      idx === 0
                        ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950'
                        : 'bg-slate-800 text-slate-300 border border-slate-700'
                    }">
                      ${u.version}
                    </span>
                    <span class="font-game text-base font-bold text-white">${u.title}</span>
                  </div>
                  <span class="text-[10px] font-extrabold uppercase tracking-wider ${idx === 0 ? 'text-amber-300' : 'text-slate-400'}">
                    ${u.date}
                  </span>
                </div>
                <ul class="flex flex-col gap-1.5 pl-1 mt-1">
                  ${u.notes.map(line => `
                    <li class="text-xs font-bold text-slate-200 flex items-start gap-2 leading-relaxed">
                      <span class="text-sky-400 shrink-0 mt-0.5">✦</span>
                      <span>${line}</span>
                    </li>
                  `).join('')}
                </ul>
              </div>
            `).join('')}
          </div>

        </div>
      </div>
    `;
  }
};

const SaveManager = {
  STORAGE_KEY: 'THE_BATTLE_DEFENSE_SAVE_V1',
  modalOpen: false,

  saveToLocal() {
    try {
      if (typeof PlayerState === 'undefined') return;
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(PlayerState));
    } catch (e) {
      console.warn('[SaveManager] Save failed:', e);
    }
  },

  mergeIntoPlayerState(parsed) {
    if (!parsed || typeof parsed !== 'object' || typeof PlayerState === 'undefined') return false;

    const nestedKeys = [
      'storyProgress',
      'pity',
      'battleSettings',
      'battleItems',
      'stars',
      'evoItems',
      'relics',
      'legendPity',
      'machineUpgrades',
      'challengeProgress',
      'indexData'
    ];

    Object.keys(parsed).forEach(k => {
      if (nestedKeys.includes(k) && parsed[k] && typeof parsed[k] === 'object' && !Array.isArray(parsed[k])) {
        PlayerState[k] = { ...(PlayerState[k] || {}), ...parsed[k] };
      } else {
        PlayerState[k] = parsed[k];
      }
    });

    if (typeof DataHelper !== 'undefined' && DataHelper.syncEnergy) {
      DataHelper.syncEnergy();
    }
    return true;
  },

  loadFromLocal() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      return this.mergeIntoPlayerState(parsed);
    } catch (e) {
      console.warn('[SaveManager] Load failed:', e);
      return false;
    }
  },

  // DEV / BUG-TEST MODE: Unlock all units, stages, medals, skins, relics, index + infinite resources
  unlockAllForTesting() {
    if (typeof PlayerState === 'undefined') return;

    // 1. Infinite Currencies & Rerolls
    PlayerState.yen = 999999999;
    PlayerState.exp = 999999999;
    PlayerState.tokens = 999999;
    PlayerState.traitRerolls = 99999;
    PlayerState.statRerolls = 99999;

    // 2. Infinite Battle Boosters & Energy Refills
    PlayerState.battleItems = {
      gold_hunter: 999,
      max_lv: 999,
      speed_3x: 999,
      energy_refill: 999
    };

    // 3. Infinite 6 Challenge Stars & Evo Materials
    PlayerState.stars = {
      star_green: 999,
      star_blue: 999,
      star_red: 999,
      star_purple: 999,
      star_gold: 999,
      star_rainbow: 999
    };
    PlayerState.evoItems = {
      ...(PlayerState.evoItems || {}),
      evo_gaku_ssj2: 99
    };

    // 4. Unlock ALL Units in UNIT_LIST (keep existing ones, add all missing ones at Lv.10)
    if (typeof UNIT_LIST !== 'undefined') {
      const ownedIds = new Set(PlayerState.inventory.map(i => i.unitId));
      UNIT_LIST.forEach((u, idx) => {
        if (!ownedIds.has(u.id)) {
          PlayerState.inventory.push({
            uid: `dev_${u.id}_${idx}`,
            unitId: u.id,
            level: 10,
            plusLv: 0,
            traitId: 't_none',
            isEvo: false,
            statRanks: { hp: 'S', atk: 'S', range: 'S' }
          });
        }
      });
    }

    // 5. Clear ALL 90 Story Stages + Full Gold Medals (unlocks all Maps, Legend Stages & Challenges)
    const clearedStages = [];
    const medals = {};
    ['m1', 'm2', 'm3'].forEach(mapId => {
      for (let s = 1; s <= 30; s++) {
        const key = `${mapId}_${s}`;
        clearedStages.push(key);
        medals[key] = 3; // Gold Medal
      }
    });
    PlayerState.storyProgress = {
      clearedStages,
      medals,
      fullGoldMaps: ['m1', 'm2', 'm3']
    };

    // 6. Unlock ALL 4 Base Skins
    PlayerState.unlockedBases = ['free_base', 'base_1', 'base_2', 'base_3'];

    // 7. Unlock ALL 3 Relics in Astral rarity
    if (!Array.isArray(PlayerState.relicInventory)) PlayerState.relicInventory = [];
    if (!PlayerState.relics) PlayerState.relics = {};
    if (typeof RELIC_LIST !== 'undefined') {
      RELIC_LIST.forEach((rel, idx) => {
        const hasAstral = PlayerState.relicInventory.some(r => r.relicId === rel.id && r.rarity === 'Astral');
        if (!hasAstral) {
          PlayerState.relicInventory.push({
            ruid: `dev_rel_${rel.id}_${idx}`,
            relicId: rel.id,
            rarity: 'Astral',
            equippedUnitUid: null
          });
        }
        PlayerState.relics[rel.id] = Math.max(PlayerState.relics[rel.id] || 0, 1);
      });
    }

    // 8. Max ALL Machine Upgrades (Lv.20)
    PlayerState.machineUpgrades = { baseHp: 20, wallet: 20, energy: 20 };

    // 9. Discover ALL Enemies & Bosses in Index
    if (!PlayerState.indexData) {
      PlayerState.indexData = { discoveredEnemies: [], discoveredBosses: [], claimedRewards: [] };
    }
    if (typeof ENEMY_LIST !== 'undefined') {
      PlayerState.indexData.discoveredEnemies = ENEMY_LIST.map(e => e.id);
    }
    if (typeof BOSS_LIST !== 'undefined') {
      PlayerState.indexData.discoveredBosses = BOSS_LIST.map(b => b.id);
    }

    // 10. Sync & Refill Huge Energy
    if (typeof DataHelper !== 'undefined' && DataHelper.syncEnergy) {
      DataHelper.syncEnergy();
    }
    PlayerState.maxEnergy = Math.max(PlayerState.maxEnergy || 50, 9999);
    PlayerState.energy = 9999;

    this.saveToLocal();
    UI.renderHUD();
    if (!TitleScreen.visible) {
      UI.refreshCurrentTab();
    }
    UI.showToast('TEST MODE: Unlocked ALL Units, Stages, Skins, Relics & Infinite Resources!', 'success', 3000);
    this.closeSettingsModal();
  },

  resetSaveToFresh() {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
    } catch (e) {}
    location.reload();
  },

  getSaveCode() {
    this.saveToLocal();
    const json = JSON.stringify(PlayerState);
    return btoa(unescape(encodeURIComponent(json)));
  },

  parseSaveInput(rawInput) {
    const trimmed = (rawInput || '').trim();
    if (!trimmed) return null;
    if (trimmed.startsWith('{')) {
      return JSON.parse(trimmed);
    }
    const decoded = decodeURIComponent(escape(atob(trimmed)));
    return JSON.parse(decoded);
  },

  copySaveCode() {
    try {
      const code = this.getSaveCode();
      const box = document.getElementById('settings-export-box');
      if (box) box.value = code;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(() => {
          UI.showToast('Save Code copied to clipboard!', 'success');
        }).catch(() => {
          if (box) { box.select(); document.execCommand('copy'); }
          UI.showToast('Save Code copied!', 'success');
        });
      } else {
        if (box) { box.select(); document.execCommand('copy'); }
        UI.showToast('Save Code copied!', 'success');
      }
    } catch (e) {
      UI.showToast('Could not generate save code!', 'error');
    }
  },

  downloadSaveFile() {
    try {
      this.saveToLocal();
      const json = JSON.stringify(PlayerState, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'the_battle_defense_save.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      UI.showToast('Downloaded save file (.json)!', 'success');
    } catch (e) {
      UI.showToast('Export file failed!', 'error');
    }
  },

  importFromText() {
    const input = document.getElementById('settings-import-box');
    if (!input || !input.value.trim()) {
      UI.showToast('Please paste a Save Code or JSON first!', 'warn');
      return;
    }
    try {
      const parsed = this.parseSaveInput(input.value);
      if (!parsed || !Array.isArray(parsed.inventory)) {
        UI.showToast('Invalid save data format!', 'error');
        return;
      }
      this.mergeIntoPlayerState(parsed);
      this.saveToLocal();
      UI.renderHUD();
      if (!TitleScreen.visible) {
        UI.refreshCurrentTab();
      }
      UI.showToast('Save imported successfully!', 'success', 2400);
      this.closeSettingsModal();
    } catch (e) {
      UI.showToast('Invalid Save Code or corrupted JSON!', 'error');
    }
  },

  importFromFile(fileInput) {
    const file = fileInput?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = this.parseSaveInput(ev.target.result);
        if (!parsed || !Array.isArray(parsed.inventory)) {
          UI.showToast('Invalid save file!', 'error');
          return;
        }
        this.mergeIntoPlayerState(parsed);
        this.saveToLocal();
        UI.renderHUD();
        if (!TitleScreen.visible) {
          UI.refreshCurrentTab();
        }
        UI.showToast(`Imported save from "${file.name}"!`, 'success', 2400);
        this.closeSettingsModal();
      } catch (e) {
        UI.showToast('Could not read save file!', 'error');
      }
    };
    reader.readAsText(file);
  },

  openSettingsModal() {
    this.modalOpen = true;
    this.renderModal();
  },

  closeSettingsModal() {
    this.modalOpen = false;
    const root = document.getElementById('settings-modal-root');
    if (root) root.innerHTML = '';
  },

  renderModal() {
    const root = document.getElementById('settings-modal-root');
    if (!root) return;

    const currentCode = this.getSaveCode();
    root.innerHTML = `
      <div onclick="if (event.target === this) SaveManager.closeSettingsModal()"
           class="fixed inset-0 z-[70] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
        <div class="cutscene-pop bg-slate-900 border-2 border-sky-400/75 rounded-3xl p-5 max-w-lg w-full shadow-[0_0_50px_rgba(14,165,233,0.35)] flex flex-col gap-3.5 max-h-[92%] overflow-y-auto">

          <div class="flex items-center justify-between gap-2">
            <div>
              <div class="text-[10px] font-extrabold uppercase tracking-widest text-sky-300">System &amp; Backup</div>
              <h3 class="font-game text-2xl font-bold italic uppercase text-white">SETTINGS — SAVE DATA</h3>
            </div>
            <button onclick="SaveManager.closeSettingsModal()"
                    class="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-extrabold uppercase border border-slate-600 transition">
              Close
            </button>
          </div>

          <!-- DEV TEST MODE: UNLOCK ALL & INFINITE -->
          <div class="neon-box rounded-2xl p-3.5 border border-fuchsia-400/65 bg-fuchsia-950/20 flex flex-col gap-2">
            <div class="flex items-center justify-between gap-2">
              <span class="font-game text-sm uppercase text-fuchsia-300">🧪 Dev Test Mode (Bug Hunting)</span>
              <span class="text-[10px] font-bold text-slate-400">1-Click Unlock</span>
            </div>
            <div class="grid grid-cols-3 gap-2">
              <button onclick="SaveManager.unlockAllForTesting()"
                      class="col-span-2 py-2.5 rounded-xl bg-gradient-to-r from-fuchsia-600 to-purple-600 hover:brightness-110 text-white font-game text-xs uppercase tracking-wider font-bold border border-fuchsia-300 shadow-[0_0_16px_rgba(217,70,239,0.45)] transition">
                🔓 UNLOCK ALL &amp; INFINITE
              </button>
              <button onclick="SaveManager.resetSaveToFresh()"
                      class="py-2.5 rounded-xl bg-rose-600/25 hover:bg-rose-600/40 text-rose-200 font-game text-xs uppercase font-bold border border-rose-400/60 transition">
                🔄 RESET
              </button>
            </div>
          </div>

          <!-- IMPORT SAVE SECTION -->
          <div class="neon-box rounded-2xl p-3.5 border border-amber-400/50 flex flex-col gap-2">
            <div class="flex items-center justify-between gap-2">
              <span class="font-game text-sm uppercase text-amber-300">📥 Import Save</span>
              <label class="px-3 py-1 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/70 text-amber-200 text-[11px] font-extrabold uppercase cursor-pointer transition">
                📂 Load .JSON File
                <input type="file" accept=".json,.txt,application/json" onchange="SaveManager.importFromFile(this)" class="hidden" />
              </label>
            </div>
            <textarea id="settings-import-box" rows="2"
                      placeholder="Paste your Save Code or JSON here..."
                      class="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-xl p-2 text-xs text-slate-200 font-mono outline-none resize-none select-text"></textarea>
            <button onclick="SaveManager.importFromText()"
                    class="w-full py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:brightness-110 text-white font-game text-xs uppercase tracking-wider font-bold border border-amber-300 shadow-[0_0_16px_rgba(249,115,22,0.4)] transition">
              Import Save Data
            </button>
          </div>

          <!-- EXPORT / BACKUP SAVE SECTION -->
          <div class="neon-box rounded-2xl p-3.5 border border-sky-400/45 flex flex-col gap-2">
            <div class="flex items-center justify-between gap-2">
              <span class="font-game text-sm uppercase text-sky-300">📤 Export / Backup Save</span>
              <span class="text-[10px] font-bold text-emerald-400">Auto-Save Active</span>
            </div>
            <textarea id="settings-export-box" rows="2" readonly
                      class="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-[10px] text-slate-400 font-mono outline-none resize-none select-all">${currentCode}</textarea>
            <div class="grid grid-cols-2 gap-2.5">
              <button onclick="SaveManager.copySaveCode()"
                      class="py-2 rounded-xl bg-sky-600/30 hover:bg-sky-500/45 border border-sky-400/70 text-sky-200 font-game text-xs uppercase font-bold transition">
                📋 Copy Save Code
              </button>
              <button onclick="SaveManager.downloadSaveFile()"
                      class="py-2 rounded-xl bg-emerald-600/30 hover:bg-emerald-500/45 border border-emerald-400/70 text-emerald-200 font-game text-xs uppercase font-bold transition">
                ⬇️ Download .JSON
              </button>
            </div>
          </div>

        </div>
      </div>
    `;
  }
};

const TitleScreen = {
  visible: true,
  loaded: false,
  bgSrc: '',

  init() {
    const el = document.getElementById('title-screen-overlay');
    if (!el) return;
    this.visible = true;
    this.probeTitleBg();
    MailboxManager.probeIcon();
    this.render();

    setTimeout(() => {
      const fill = document.getElementById('title-load-bar');
      if (fill) fill.style.width = '100%';
    }, 60);

    setTimeout(() => {
      this.loaded = true;
      const loadWrap = document.getElementById('title-loading-wrap');
      const btnWrap = document.getElementById('title-actions-wrap');
      if (loadWrap) loadWrap.classList.add('hidden');
      if (btnWrap) btnWrap.classList.remove('hidden');
    }, 900);
  },

  probeTitleBg() {
    const candidates = [
      'assets/backgrounds/title_bg.png',
      'assets/backgrounds/title_bg.jpg',
      'assets/backgrounds/title_bg.webp',
      'assets/backgrounds/loading.png',
      'assets/backgrounds/loading.jpg',
      'assets/backgrounds/bg_title.png',
      'assets/backgrounds/bg_title.jpg'
    ];
    let idx = 0;
    const img = new Image();
    img.onload = () => {
      this.bgSrc = candidates[idx];
      const bgEl = document.getElementById('title-screen-bg-img');
      if (bgEl) {
        bgEl.src = this.bgSrc;
        bgEl.classList.remove('hidden');
      }
    };
    img.onerror = () => {
      idx++;
      if (idx < candidates.length) img.src = candidates[idx];
    };
    img.src = candidates[0];
  },

  startGame() {
    this.visible = false;
    const el = document.getElementById('title-screen-overlay');
    if (el) {
      el.style.transition = 'opacity 0.3s ease';
      el.style.opacity = '0';
      setTimeout(() => {
        el.classList.add('hidden');
        el.style.opacity = '1';
      }, 300);
    }
    UI.switchTab('lobby', true);
  },

  render() {
    const el = document.getElementById('title-screen-overlay');
    if (!el) return;

    const unread = MailboxManager.hasUnread();

    el.classList.remove('hidden');
    el.innerHTML = `
      <!-- Fullscreen Splash Background Image -->
      <img id="title-screen-bg-img" src="${this.bgSrc}" alt=""
           class="${this.bgSrc ? '' : 'hidden'} absolute inset-0 w-full h-full object-cover object-center" />
      <div class="absolute inset-0 bg-gradient-to-b from-slate-950/65 via-slate-950/20 to-slate-950/90"></div>

      <!-- TOP-RIGHT MAILBOX / UPDATE NOTICE BUTTON -->
      <button onclick="MailboxManager.openModal()"
              title="Update Log &amp; Notices"
              class="absolute top-5 right-5 z-20 flex flex-col items-center gap-1 p-2.5 rounded-2xl bg-slate-950/80 hover:bg-slate-900 border-2 border-amber-400/80 backdrop-blur-md shadow-[0_6px_24px_rgba(250,204,21,0.4)] hover:scale-105 active:scale-95 transition cursor-pointer">
        <div class="w-12 h-12 flex items-center justify-center">
          <img id="title-mailbox-icon" src="${MailboxManager.iconSrc}" alt="Mail"
               class="${MailboxManager.iconSrc ? '' : 'hidden'} w-full h-full object-contain drop-shadow" />
          <span id="title-mailbox-fallback" class="${MailboxManager.iconSrc ? 'hidden' : ''} text-3xl leading-none">📬</span>
        </div>
        <span class="font-game text-[11px] font-bold uppercase tracking-wider text-amber-300 leading-none">UPDATES</span>
        <span id="title-mailbox-badge"
              class="${unread ? '' : 'hidden'} absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-rose-500 border-2 border-amber-200 text-white font-game text-xs font-bold flex items-center justify-center shadow-[0_0_12px_rgba(244,63,94,0.95)] animate-bounce">
          !
        </span>
      </button>

      <!-- Top Game Logo -->
      <div class="relative z-10 pt-10 sm:pt-14 px-6 text-center flex flex-col items-center">
        <div class="px-4 py-1 rounded-full bg-slate-950/75 border border-sky-400/60 text-sky-300 text-[11px] font-extrabold uppercase tracking-[0.28em] mb-3 backdrop-blur-sm">
          Anime Cat Tower Defense
        </div>
        <h1 class="font-game text-4xl sm:text-6xl font-bold italic uppercase tracking-wider drop-shadow-[0_6px_22px_rgba(0,0,0,0.9)]">
          <span class="text-white">THE BATTLE</span>
          <span class="text-sky-400 ml-2">DEFENSE</span>
        </h1>
      </div>

      <!-- Bottom Loading Bar -> 2 Options: START & SETTINGS -->
      <div class="relative z-10 pb-10 sm:pb-14 px-6 w-full max-w-md flex flex-col items-center gap-4">

        <!-- Brief Loading Bar -->
        <div id="title-loading-wrap" class="${this.loaded ? 'hidden' : ''} w-full flex flex-col items-center gap-2">
          <div class="text-xs font-extrabold uppercase tracking-[0.25em] text-amber-300 drop-shadow animate-pulse">
            Loading Battle Assets...
          </div>
          <div class="w-full h-3 rounded-full bg-slate-950/85 border border-sky-400/60 overflow-hidden p-0.5 shadow-lg">
            <div id="title-load-bar"
                 class="h-full rounded-full bg-gradient-to-r from-sky-400 via-amber-400 to-orange-500 transition-all duration-700 ease-out"
                 style="width: 12%"></div>
          </div>
        </div>

        <!-- 2 Options: START & SETTINGS -->
        <div id="title-actions-wrap" class="${this.loaded ? '' : 'hidden'} w-full flex flex-col gap-3 cutscene-pop">
          <button onclick="TitleScreen.startGame()"
                  class="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 hover:brightness-110 active:scale-[0.98] text-white font-game text-2xl italic uppercase tracking-widest font-bold border-2 border-yellow-200 shadow-[0_8px_32px_rgba(249,115,22,0.65)] transition cursor-pointer">
            ▶ START
          </button>

          <button onclick="SaveManager.openSettingsModal()"
                  class="w-full py-3 rounded-2xl bg-slate-950/85 hover:bg-slate-900 active:scale-[0.98] text-sky-200 font-game text-base uppercase tracking-wider font-bold border-2 border-sky-400/75 backdrop-blur-md shadow-[0_4px_20px_rgba(14,165,233,0.35)] transition flex items-center justify-center gap-2 cursor-pointer">
            <span>⚙</span>
            <span>SETTINGS (IMPORT / EXPORT SAVE)</span>
          </button>
        </div>

      </div>
    `;
  }
};

// Auto-load saved data from localStorage & mount Title Screen once DOM is ready
SaveManager.loadFromLocal();
window.addEventListener('DOMContentLoaded', () => {
  TitleScreen.init();
});

const UI = {
  currentTab: 'lobby',
  menuBgReady: false,
  menuBgTried: false,

  showToast(msg, type = 'info', duration = 1800) {
    if (!msg) return;
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'fixed bottom-4 right-4 z-[100] flex flex-col items-end gap-2 pointer-events-none max-w-xs w-full';
      (document.getElementById('game-stage') || document.body).appendChild(container);
    }

    const styles = {
      success: 'bg-slate-950/95 border-emerald-400/80 text-emerald-200 shadow-[0_6px_22px_rgba(16,185,129,0.35)]',
      error:   'bg-slate-950/95 border-rose-500/85 text-rose-200 shadow-[0_6px_22px_rgba(244,63,94,0.35)]',
      warn:    'bg-slate-950/95 border-amber-400/80 text-amber-200 shadow-[0_6px_22px_rgba(250,204,21,0.35)]',
      info:    'bg-slate-950/95 border-sky-400/80 text-sky-200 shadow-[0_6px_22px_rgba(56,189,248,0.35)]'
    };
    const dotColors = {
      success: 'bg-emerald-400',
      error:   'bg-rose-400',
      warn:    'bg-amber-400',
      info:    'bg-sky-400'
    };

    const toast = document.createElement('div');
    toast.className = `toast-enter pointer-events-auto px-3.5 py-2.5 rounded-xl border text-xs font-extrabold flex items-center gap-2.5 backdrop-blur-md transition-all duration-300 ${styles[type] || styles.info}`;
    toast.innerHTML = `<span class="w-2 h-2 rounded-full shrink-0 ${dotColors[type] || dotColors.info}"></span><span class="leading-snug">${msg}</span>`;

    container.appendChild(toast);
    while (container.children.length > 4) {
      container.removeChild(container.firstChild);
    }

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(24px)';
      setTimeout(() => toast.remove(), 260);
    }, duration);
  },

  initMenuBg() {
    if (this.menuBgTried) return;
    this.menuBgTried = true;

    const candidates = [
      'assets/backgrounds/bg_lobby.png',
      'assets/backgrounds/bg_lobby.jpg',
      'assets/backgrounds/bg_lobby.jpeg',
      'assets/backgrounds/bg_lobby.webp',
      'assets/backgrounds/bg_menu.png',
      'assets/backgrounds/bg_menu.jpg',
      'assets/backgrounds/bg_menu.webp'
    ];
    let idx = 0;
    const probe = new Image();

    probe.onload = () => {
      this.menuBgReady = true;
      const imgEl = document.getElementById('menu-bg-img');
      const layerEl = document.getElementById('menu-bg-layer');
      if (imgEl) imgEl.src = candidates[idx];
      if (layerEl && this.currentTab !== 'battle') {
        layerEl.classList.remove('hidden');
      }
    };

    probe.onerror = () => {
      idx++;
      if (idx < candidates.length) {
        probe.src = candidates[idx];
      }
    };

    probe.src = candidates[0];
  },

  renderTileMascot(unitId, sizeClass = 'w-20 h-20', posClass = 'right-2 bottom-1', delay = '0s') {
    const unit = DataHelper.getUnit(unitId);
    if (!unit) return '';
    return `
      <div class="absolute ${posClass} pointer-events-none select-none z-0">
        <div class="menu-unit-hop" style="animation-delay: ${delay}">
          ${AvatarHelper.renderImg(unit, 'unit', sizeClass)}
        </div>
      </div>
    `;
  },

  renderHUD() {
    const hud = document.getElementById('hud-resources');
    if (!hud) return;

    DataHelper.syncEnergy();
    UserRank.ensureState();
    const refillQty = PlayerState.battleItems.energy_refill || 0;
    const canRefill = refillQty > 0 && PlayerState.energy < PlayerState.maxEnergy;

    const userRankVal = UserRank.getRank();
    const claimableCount = UserRank.getClaimableList().length;

    const yenFallback = `<svg viewBox="0 0 24 24" class="w-4 h-4 fill-sky-400 shrink-0"><path d="M12 2L2 9l10 13L22 9 12 2z"/></svg>`;
    const expFallback = `<svg viewBox="0 0 24 24" class="w-4 h-4 fill-lime-400 shrink-0"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`;

    hud.innerHTML = `
      <button onclick="UserRank.onPillClick()"
              title="${claimableCount > 0 ? 'Click to claim User Rank reward!' : 'Click to view next User Rank reward & target'}"
              class="relative flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 hover:bg-slate-800 border ${
                claimableCount > 0
                  ? 'border-amber-400 shadow-[0_0_16px_rgba(250,204,21,0.5)]'
                  : 'border-amber-400/55 shadow-[0_0_12px_rgba(250,204,21,0.22)]'
              } transition cursor-pointer whitespace-nowrap">
        <span class="text-sm leading-none">🏆</span>
        <span class="text-[11px] font-extrabold tracking-wider text-amber-200 uppercase">RANK:</span>
        <span class="text-sm font-extrabold text-amber-300">${userRankVal.toLocaleString()}</span>
        ${claimableCount > 0 ? `
          <span class="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-500 border-2 border-amber-200 text-white font-game text-xs font-bold flex items-center justify-center shadow-[0_0_12px_rgba(244,63,94,0.9)] animate-bounce">
            !
          </span>
        ` : ''}
      </button>

      <div class="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-cyan-400/60 shadow-[0_0_12px_rgba(34,211,238,0.25)] whitespace-nowrap">
        ${AvatarHelper.renderCurrencyIcon('energy', 'w-5 h-5', '⚡')}
        <span class="text-[11px] font-extrabold tracking-wider text-cyan-200 uppercase">ENERGY:</span>
        <span class="text-sm font-extrabold text-cyan-300">${PlayerState.energy} / ${PlayerState.maxEnergy}</span>
        ${canRefill ? `
          <button onclick="UI.useEnergyRefill()"
                  title="Use 1 Full Energy Refill (Owned: x${refillQty})"
                  class="ml-0.5 px-2 py-0.5 rounded-full bg-emerald-500/25 hover:bg-emerald-500/45 border border-emerald-400 text-[10px] font-extrabold text-emerald-200 transition">
            +FULL
          </button>
        ` : ''}
      </div>

      <div class="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-sky-400/60 shadow-[0_0_12px_rgba(56,189,248,0.25)] whitespace-nowrap">
        ${AvatarHelper.renderCurrencyIcon('yen', 'w-5 h-5', yenFallback)}
        <span class="text-[11px] font-extrabold tracking-wider text-sky-200 uppercase">YEN:</span>
        <span class="text-sm font-extrabold text-amber-300">${PlayerState.yen.toLocaleString()}</span>
      </div>

      <div class="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-emerald-400/60 shadow-[0_0_12px_rgba(52,211,153,0.25)] whitespace-nowrap">
        ${AvatarHelper.renderCurrencyIcon('exp', 'w-5 h-5', expFallback)}
        <span class="text-[11px] font-extrabold tracking-wider text-emerald-200 uppercase">EXP:</span>
        <span class="text-sm font-extrabold text-emerald-400">${PlayerState.exp.toLocaleString()}</span>
      </div>
    `;

    SaveManager.saveToLocal();
  },

  useEnergyRefill() {
    DataHelper.syncEnergy();
    if (!PlayerState.battleItems) {
      PlayerState.battleItems = { gold_hunter: 0, max_lv: 0, speed_3x: 0, energy_refill: 0 };
    }
    if ((PlayerState.battleItems.energy_refill || 0) <= 0) {
      this.showToast('No Full Energy Refills owned! Buy them in Shop.', 'error');
      return;
    }
    if (PlayerState.energy >= PlayerState.maxEnergy) {
      this.showToast('Energy is already full!', 'info');
      return;
    }

    PlayerState.battleItems.energy_refill -= 1;
    PlayerState.energy = PlayerState.maxEnergy;
    this.showToast(`Energy restored to ${PlayerState.maxEnergy} / ${PlayerState.maxEnergy}!`, 'success');
    this.renderHUD();
    if (['bag', 'shop', 'play'].includes(this.currentTab)) {
      this.switchTab(this.currentTab, true);
    }
  },

  renderEquippedTeamPanel() {
    let slots = '';
    for (let i = 0; i < PlayerState.maxTeamSlots; i++) {
      const uid = PlayerState.deck[i];
      const invItem = PlayerState.inventory.find(x => x.uid === uid);

      if (invItem) {
        const unit = DataHelper.getUnit(invItem.unitId);
        const r = DataHelper.getRarity(unit.rarity);
        slots += `
          <div onclick="DeckModule.selectedUid='${uid}'; UI.switchTab('unit')"
               class="team-slot filled p-2 cursor-pointer hover:brightness-115 transition relative overflow-hidden"
               style="border-color: ${r.border}">
            ${AvatarHelper.renderImg(unit, 'unit', 'w-14 h-14 sm:w-16 sm:h-16', invItem.traitId)}
            <div class="text-[11px] font-extrabold text-white truncate w-full text-center mt-1">${unit.name}</div>
            <div class="text-[9px] font-bold" style="color: ${r.color}">${DataHelper.formatLevel(invItem)}</div>
          </div>
        `;
      } else {
        slots += `
          <div onclick="UI.switchTab('unit')"
               class="team-slot p-2 cursor-pointer hover:border-sky-400/70 transition min-h-[96px]">
            <span class="text-xs font-extrabold text-sky-300/60">+ Slot ${i + 1}</span>
          </div>
        `;
      }
    }

    return `
      <div class="team-panel-glow rounded-2xl p-3.5 shrink-0">
        <div class="flex items-center justify-between mb-2">
          <span class="font-game text-xs uppercase tracking-widest text-sky-200 neon-title">
            Equipped Team (${PlayerState.deck.length}/${PlayerState.maxTeamSlots})
          </span>
          <button onclick="UI.switchTab('unit')"
                  class="text-[11px] font-extrabold text-amber-300 hover:text-white uppercase tracking-wider transition">
            Manage Team &gt;
          </button>
        </div>
        <div class="grid grid-cols-5 gap-2.5">
          ${slots}
        </div>
      </div>
    `;
  },

  renderLobby() {
    return `
      <div class="max-w-5xl mx-auto h-full flex flex-col justify-between gap-4">

        <!-- TOP 5 NEON MENU TILES -->
        <div class="flex-1 grid grid-cols-12 gap-4 min-h-0">

          <!-- LEFT COLUMN: INVENTORY + SHOP -->
          <div class="col-span-12 md:col-span-4 flex flex-col gap-4 min-h-0">
            <div onclick="UI.switchTab('inventory')" class="menu-tile tile-unit flex-1 p-5 min-h-[120px]">
              ${this.renderTileMascot('u_c02', 'w-24 h-24 sm:w-28 sm:h-28', 'right-2 bottom-1', '0s')}
              <div class="tile-inner flex-col items-start justify-between text-left">
                <span class="px-2.5 py-0.5 rounded-full bg-indigo-950/60 border border-indigo-300/50 text-[10px] font-extrabold uppercase tracking-wider text-indigo-200">
                  Units • Bag • Skin • Relic
                </span>
                <div class="max-w-[66%]">
                  <div class="font-game text-3xl sm:text-4xl font-bold italic uppercase text-white drop-shadow leading-none">INVENTORY</div>
                  <div class="text-xs font-bold text-indigo-100/85 mt-1">Manage team, items &amp; relics</div>
                </div>
              </div>
            </div>

            <div onclick="UI.switchTab('shop')" class="menu-tile tile-shop flex-1 p-5 min-h-[120px]">
              ${this.renderTileMascot('u_r04', 'w-24 h-24 sm:w-28 sm:h-28', 'right-2 bottom-1', '0.35s')}
              <div class="tile-inner flex-col items-start justify-between text-left">
                <span class="px-2.5 py-0.5 rounded-full bg-emerald-950/60 border border-teal-300/50 text-[10px] font-extrabold uppercase tracking-wider text-teal-200">
                  YEN Store
                </span>
                <div class="max-w-[66%]">
                  <div class="font-game text-3xl sm:text-4xl font-bold italic uppercase text-white drop-shadow leading-none">SHOP</div>
                  <div class="text-xs font-bold text-teal-100/85 mt-1">Rerolls, EXP, Energy &amp; Boosters</div>
                </div>
              </div>
            </div>
          </div>

          <!-- CENTER: BIG PLAY TILE -->
          <div class="col-span-12 md:col-span-4 flex flex-col min-h-0">
            <div onclick="StageModule.activeMode=null; UI.switchTab('play')" class="menu-tile tile-play flex-1 p-6 min-h-[180px]">
              ${this.renderTileMascot('u_c01', 'w-24 h-24 sm:w-28 sm:h-28', 'left-8 top-14 opacity-95', '0.55s')}
              ${this.renderTileMascot('u_c04', 'w-28 h-28 sm:w-32 sm:h-32', 'right-6 top-12', '0.15s')}
              <div class="tile-inner flex-col items-start justify-between text-left">
                <span class="px-3 py-1 rounded-full bg-amber-950/55 border border-yellow-200/70 text-[11px] font-extrabold uppercase tracking-widest text-yellow-100">
                  Battle Modes
                </span>
                <div class="mt-auto">
                  <div class="font-game text-5xl sm:text-6xl font-bold italic uppercase text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)] leading-none">
                    PLAY
                  </div>
                  <div class="text-xs font-extrabold text-amber-950/90 bg-yellow-200/90 inline-block px-2.5 py-0.5 rounded-lg mt-1.5">
                    Story • Challenge • Legend Stage
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- RIGHT COLUMN: UPGRADE + SUMMON -->
          <div class="col-span-12 md:col-span-4 flex flex-col gap-4 min-h-0">
            <div onclick="UI.switchTab('upgrade')" class="menu-tile tile-upgrade flex-1 p-5 min-h-[120px]">
              ${this.renderTileMascot('u_m02', 'w-24 h-24 sm:w-28 sm:h-28', 'right-2 bottom-1', '0.25s')}
              <div class="tile-inner flex-col items-start justify-between text-left">
                <span class="px-2.5 py-0.5 rounded-full bg-purple-950/60 border border-purple-300/50 text-[10px] font-extrabold uppercase tracking-wider text-purple-200">
                  Power Up
                </span>
                <div class="max-w-[66%]">
                  <div class="font-game text-3xl sm:text-4xl font-bold italic uppercase text-white drop-shadow leading-none">UPGRADE</div>
                  <div class="text-xs font-bold text-purple-100/85 mt-1">Traits, Stats, Evo &amp; Machine</div>
                </div>
              </div>
            </div>

            <div onclick="UI.switchTab('summon')" class="menu-tile tile-summon flex-1 p-5 min-h-[120px]">
              ${this.renderTileMascot('u_s01', 'w-24 h-24 sm:w-28 sm:h-28', 'right-2 bottom-1', '0.45s')}
              <div class="tile-inner flex-col items-start justify-between text-left">
                <span class="px-2.5 py-0.5 rounded-full bg-sky-950/60 border border-sky-200/60 text-[10px] font-extrabold uppercase tracking-wider text-sky-100">
                  Hourly Banner
                </span>
                <div class="max-w-[66%]">
                  <div class="font-game text-3xl sm:text-4xl font-bold italic uppercase text-white drop-shadow leading-none">SUMMON</div>
                  <div class="text-xs font-bold text-sky-100/90 mt-1">Recruit Mythical &amp; Secret Units</div>
                </div>
              </div>
            </div>
          </div>

        </div>

        <!-- BOTTOM EQUIPPED TEAM STRIP -->
        ${this.renderEquippedTeamPanel()}

      </div>
    `;
  },

  renderInventorySelectionHub() {
    const ownedRelics = Array.isArray(PlayerState.relicInventory) ? PlayerState.relicInventory.length : 0;
    const unlockedBases = Array.isArray(PlayerState.unlockedBases) ? PlayerState.unlockedBases.length : 1;

    return `
      <div class="max-w-5xl mx-auto h-full flex flex-col gap-5">
        <div class="shrink-0">
          <h2 class="font-game text-3xl font-bold uppercase tracking-wider text-white neon-title">Inventory</h2>
          <p class="text-xs font-bold text-slate-400 mt-0.5">Manage your Units, Bag items, Base Skins, and Relics</p>
        </div>

        <div class="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-5 min-h-0 pb-2">
          <!-- 1. UNIT -->
          <button onclick="UI.switchTab('unit')"
                  class="relative overflow-hidden rounded-2xl p-6 text-left border-2 border-sky-400 bg-gradient-to-br from-indigo-600/25 via-sky-800/20 to-slate-900 hover:brightness-115 hover:-translate-y-1 transition flex flex-col justify-between shadow-[0_8px_28px_rgba(56,189,248,0.28)]">
            <div class="flex items-center justify-between relative z-10">
              <span class="px-3 py-1 rounded-full bg-sky-500/20 border border-sky-400/50 text-sky-200 text-[11px] font-extrabold uppercase">Squad &amp; Level</span>
              <span class="text-xs font-extrabold text-sky-300">${PlayerState.inventory.length} Units</span>
            </div>
            ${this.renderTileMascot('u_r02', 'w-28 h-28', 'right-3 bottom-8', '0s')}
            <div class="relative z-10 max-w-[70%]">
              <div class="font-game text-4xl font-bold italic text-white uppercase">UNIT</div>
              <div class="text-xs font-bold text-sky-100/80 mt-1">Equip your 5-unit team, inspect Potential Ranks &amp; upgrade Levels.</div>
            </div>
          </button>

          <!-- 2. BAG -->
          <button onclick="UI.switchTab('bag')"
                  class="relative overflow-hidden rounded-2xl p-6 text-left border-2 border-amber-400 bg-gradient-to-br from-amber-600/25 via-orange-800/20 to-slate-900 hover:brightness-115 hover:-translate-y-1 transition flex flex-col justify-between shadow-[0_8px_28px_rgba(245,158,11,0.28)]">
            <div class="flex items-center justify-between relative z-10">
              <span class="px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-200 text-[11px] font-extrabold uppercase">Items &amp; Stars</span>
              <span class="text-xs font-extrabold text-amber-300">Consumables</span>
            </div>
            ${this.renderTileMascot('u_e03', 'w-28 h-28', 'right-3 bottom-8', '0.25s')}
            <div class="relative z-10 max-w-[70%]">
              <div class="font-game text-4xl font-bold italic text-white uppercase">BAG</div>
              <div class="text-xs font-bold text-amber-100/80 mt-1">View Rerolls, Battle Boosters, Energy Refills, Tokens &amp; Challenge Stars.</div>
            </div>
          </button>

          <!-- 3. SKIN -->
          <button onclick="UI.switchTab('skin')"
                  class="relative overflow-hidden rounded-2xl p-6 text-left border-2 border-cyan-400 bg-gradient-to-br from-cyan-600/25 via-teal-800/20 to-slate-900 hover:brightness-115 hover:-translate-y-1 transition flex flex-col justify-between shadow-[0_8px_28px_rgba(34,211,238,0.28)]">
            <div class="flex items-center justify-between relative z-10">
              <span class="px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/50 text-cyan-200 text-[11px] font-extrabold uppercase">Cat Base</span>
              <span class="text-xs font-extrabold text-cyan-300">${unlockedBases}/4 Unlocked</span>
            </div>
            ${this.renderTileMascot('u_l03', 'w-28 h-28', 'right-3 bottom-8', '0.45s')}
            <div class="relative z-10 max-w-[70%]">
              <div class="font-game text-4xl font-bold italic text-white uppercase">SKIN</div>
              <div class="text-xs font-bold text-cyan-100/80 mt-1">Equip unlocked Map Base Skins earned from Story Mode Medals.</div>
            </div>
          </button>

          <!-- 4. RELIC -->
          <button onclick="UI.switchTab('relic')"
                  class="relative overflow-hidden rounded-2xl p-6 text-left border-2 border-purple-400 bg-gradient-to-br from-purple-600/25 via-fuchsia-800/20 to-slate-900 hover:brightness-115 hover:-translate-y-1 transition flex flex-col justify-between shadow-[0_8px_28px_rgba(168,85,247,0.3)]">
            <div class="flex items-center justify-between relative z-10">
              <span class="px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/50 text-purple-200 text-[11px] font-extrabold uppercase">Legend Drops</span>
              <span class="text-xs font-extrabold text-purple-300">${ownedRelics} Owned</span>
            </div>
            ${this.renderTileMascot('u_m03', 'w-28 h-28', 'right-3 bottom-8', '0.6s')}
            <div class="relative z-10 max-w-[70%]">
              <div class="font-game text-4xl font-bold italic text-white uppercase">RELIC</div>
              <div class="text-xs font-bold text-purple-100/80 mt-1">Equip Common → Astral Relics directly onto your Units for massive buffs.</div>
            </div>
          </button>
        </div>
      </div>
    `;
  },

  renderInventoryHub(activeSub = 'unit') {
    const tabs = [
      { id: 'unit',  label: 'UNIT',  activeCls: 'bg-sky-600 text-white border-sky-300' },
      { id: 'bag',   label: 'BAG',   activeCls: 'bg-amber-600 text-white border-amber-300' },
      { id: 'skin',  label: 'SKIN',  activeCls: 'bg-cyan-600 text-white border-cyan-300' },
      { id: 'relic', label: 'RELIC', activeCls: 'bg-purple-600 text-white border-purple-300' }
    ];

    let bodyHTML = '';
    if (activeSub === 'unit')  bodyHTML = typeof DeckModule  !== 'undefined' ? DeckModule.render()  : '';
    if (activeSub === 'bag')   bodyHTML = typeof BagModule   !== 'undefined' ? BagModule.render()   : '';
    if (activeSub === 'skin')  bodyHTML = typeof SkinModule  !== 'undefined' ? SkinModule.render()  : '';
    if (activeSub === 'relic') bodyHTML = typeof RelicModule !== 'undefined' ? RelicModule.render() : '';

    return `
      <div class="max-w-6xl mx-auto h-full flex flex-col gap-3">
        <div class="flex flex-wrap items-center justify-between gap-2 shrink-0">
          <button onclick="UI.switchTab('inventory')"
                  class="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-extrabold uppercase tracking-wider border border-slate-700 transition">
            &lt; Back to Inventory
          </button>
          <div class="flex items-center gap-1.5">
            ${tabs.map(t => `
              <button onclick="UI.switchTab('${t.id}')"
                      class="px-3.5 py-1.5 rounded-xl text-xs font-extrabold uppercase tracking-wider border transition ${
                        activeSub === t.id
                          ? t.activeCls
                          : 'bg-slate-900/85 text-slate-400 hover:text-white border-slate-700'
                      }">
                ${t.label}
              </button>
            `).join('')}
          </div>
        </div>
        <div class="flex-1 min-h-0 overflow-hidden">
          ${bodyHTML}
        </div>
      </div>
    `;
  },

  renderUpgradeSelectionHub() {
    return `
      <div class="max-w-5xl mx-auto h-full flex flex-col gap-5">
        <div class="shrink-0">
          <h2 class="font-game text-3xl font-bold uppercase tracking-wider text-white neon-title">Upgrade Lab</h2>
          <p class="text-xs font-bold text-slate-400 mt-0.5">Enhance Traits, Potential Stat Ranks, Unit Evolution &amp; Base Machines</p>
        </div>

        <div class="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-5 min-h-0 pb-2">
          <!-- 1. TRAIT REROLL -->
          <button onclick="UI.switchTab('trait')"
                  class="relative overflow-hidden rounded-2xl p-6 text-left border-2 border-fuchsia-400 bg-gradient-to-br from-fuchsia-600/25 via-purple-800/20 to-slate-900 hover:brightness-115 hover:-translate-y-1 transition flex flex-col justify-between shadow-[0_8px_28px_rgba(217,70,239,0.28)]">
            <div class="flex items-center justify-between relative z-10">
              <span class="px-3 py-1 rounded-full bg-fuchsia-500/20 border border-fuchsia-400/50 text-fuchsia-200 text-[11px] font-extrabold uppercase">Passives</span>
              <span class="text-xs font-extrabold text-fuchsia-300">Owned: ${(PlayerState.traitRerolls || 0).toLocaleString()}</span>
            </div>
            ${this.renderTileMascot('u_s01', 'w-28 h-28', 'right-3 bottom-8', '0s')}
            <div class="relative z-10 max-w-[70%]">
              <div class="font-game text-4xl font-bold italic text-white uppercase">TRAIT REROLL</div>
              <div class="text-xs font-bold text-fuchsia-100/80 mt-1">Roll powerful Traits from Rare up to Secret Monarch with cosmetic auras.</div>
            </div>
          </button>

          <!-- 2. STATS REROLL -->
          <button onclick="UI.switchTab('stats_reroll')"
                  class="relative overflow-hidden rounded-2xl p-6 text-left border-2 border-cyan-400 bg-gradient-to-br from-cyan-600/25 via-sky-800/20 to-slate-900 hover:brightness-115 hover:-translate-y-1 transition flex flex-col justify-between shadow-[0_8px_28px_rgba(34,211,238,0.28)]">
            <div class="flex items-center justify-between relative z-10">
              <span class="px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/50 text-cyan-200 text-[11px] font-extrabold uppercase">Potential D → Z+</span>
              <span class="text-xs font-extrabold text-cyan-300">Owned: ${(PlayerState.statRerolls || 0).toLocaleString()}</span>
            </div>
            ${this.renderTileMascot('u_m01', 'w-28 h-28', 'right-3 bottom-8', '0.25s')}
            <div class="relative z-10 max-w-[70%]">
              <div class="font-game text-4xl font-bold italic text-white uppercase">STATS REROLL</div>
              <div class="text-xs font-bold text-cyan-100/80 mt-1">Reroll HP / ATK / Range Potential Ranks or Swap Stats between 2 units.</div>
            </div>
          </button>

          <!-- 3. EVOLUTION -->
          <button onclick="UI.switchTab('evo')"
                  class="relative overflow-hidden rounded-2xl p-6 text-left border-2 border-amber-400 bg-gradient-to-br from-amber-600/25 via-orange-800/20 to-slate-900 hover:brightness-115 hover:-translate-y-1 transition flex flex-col justify-between shadow-[0_8px_28px_rgba(251,191,36,0.3)]">
            <div class="flex items-center justify-between relative z-10">
              <span class="px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-200 text-[11px] font-extrabold uppercase">Awakening</span>
              <span class="text-xs font-extrabold text-amber-300">Craft &amp; Evolve</span>
            </div>
            ${this.renderTileMascot('u_m05', 'w-28 h-28', 'right-3 bottom-8', '0.45s')}
            <div class="relative z-10 max-w-[70%]">
              <div class="font-game text-4xl font-bold italic text-white uppercase">EVOLUTION</div>
              <div class="text-xs font-bold text-amber-100/80 mt-1">Craft Awakening Cores from Challenge Stars &amp; evolve units into Mythical forms.</div>
            </div>
          </button>

          <!-- 4. MACHINE -->
          <button onclick="UI.switchTab('machine')"
                  class="relative overflow-hidden rounded-2xl p-6 text-left border-2 border-emerald-400 bg-gradient-to-br from-emerald-600/25 via-teal-800/20 to-slate-900 hover:brightness-115 hover:-translate-y-1 transition flex flex-col justify-between shadow-[0_8px_28px_rgba(16,185,129,0.28)]">
            <div class="flex items-center justify-between relative z-10">
              <span class="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-[11px] font-extrabold uppercase">Base Tech</span>
              <span class="text-xs font-extrabold text-emerald-300">EXP Upgrades</span>
            </div>
            ${this.renderTileMascot('u_m04', 'w-28 h-28', 'right-3 bottom-8', '0.6s')}
            <div class="relative z-10 max-w-[70%]">
              <div class="font-game text-4xl font-bold italic text-white uppercase">MACHINE</div>
              <div class="text-xs font-bold text-emerald-100/80 mt-1">Upgrade Cat Base Health, Wallet Machine Income/Cap, and Max Energy Core.</div>
            </div>
          </button>
        </div>
      </div>
    `;
  },

  renderUpgradeHub(activeSub = 'trait') {
    const labels = {
      trait: 'TRAIT REROLL',
      stats_reroll: 'STATS REROLL',
      evo: 'EVOLUTION',
      machine: 'MACHINE UPGRADES'
    };

    let bodyHTML = '';
    if (activeSub === 'trait')        bodyHTML = typeof TraitModule       !== 'undefined' ? TraitModule.render()       : '';
    if (activeSub === 'stats_reroll') bodyHTML = typeof StatsRerollModule !== 'undefined' ? StatsRerollModule.render() : '';
    if (activeSub === 'evo')          bodyHTML = typeof EvoModule         !== 'undefined' ? EvoModule.render()         : '';
    if (activeSub === 'machine')      bodyHTML = typeof MachineModule     !== 'undefined' ? MachineModule.render()     : '';

    return `
      <div class="max-w-6xl mx-auto h-full flex flex-col gap-3">
        <div class="flex flex-wrap items-center justify-between gap-2 shrink-0">
          <button onclick="UI.switchTab('upgrade')"
                  class="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-extrabold uppercase tracking-wider border border-slate-700 transition">
            &lt; Back to Upgrade
          </button>
          <span class="font-game text-sm uppercase tracking-wider text-fuchsia-300">
            ${labels[activeSub] || 'UPGRADE'}
          </span>
        </div>
        <div class="flex-1 min-h-0 overflow-hidden">
          ${bodyHTML}
        </div>
      </div>
    `;
  },

  switchTab(tab, force = false) {
    if (!force && this.currentTab === tab && tab !== 'lobby') return;

    if (this.currentTab === 'battle' && tab !== 'battle' && typeof BattleModule !== 'undefined') {
      BattleModule.stop();
    }

    this.currentTab = tab;
    this.initMenuBg();
    this.renderHUD();

    const isBattle = tab === 'battle';
    const headerEl = document.querySelector('header');
    const mainEl = document.getElementById('app-content');
    const backBtn = document.getElementById('btn-back-menu');
    const bgLayer = document.getElementById('menu-bg-layer');

    if (headerEl) headerEl.classList.toggle('hidden', isBattle);
    if (backBtn) backBtn.classList.toggle('hidden', tab === 'lobby' || isBattle);
    if (bgLayer && this.menuBgReady) bgLayer.classList.toggle('hidden', isBattle);

    if (mainEl) {
      mainEl.className = isBattle
        ? 'flex-1 p-0 overflow-hidden relative z-10'
        : 'flex-1 p-5 overflow-hidden relative z-10';
    }

    if (!mainEl) return;

    if (tab === 'lobby') {
      mainEl.innerHTML = this.renderLobby();
    } else if (tab === 'inventory') {
      mainEl.innerHTML = this.renderInventorySelectionHub();
    } else if (['unit', 'bag', 'skin', 'relic'].includes(tab)) {
      mainEl.innerHTML = this.renderInventoryHub(tab);
    } else if (tab === 'upgrade') {
      mainEl.innerHTML = this.renderUpgradeSelectionHub();
    } else if (['trait', 'stats_reroll', 'evo', 'machine'].includes(tab)) {
      mainEl.innerHTML = this.renderUpgradeHub(tab);
    } else if (tab === 'play') {
      mainEl.innerHTML = typeof StageModule !== 'undefined' ? StageModule.render() : '';
    } else if (tab === 'summon') {
      mainEl.innerHTML = typeof SummonModule !== 'undefined' ? SummonModule.render() : '';
    } else if (tab === 'shop') {
      mainEl.innerHTML = typeof ShopModule !== 'undefined' ? ShopModule.render() : '';
    } else if (tab === 'index') {
      mainEl.innerHTML = typeof IndexModule !== 'undefined' ? IndexModule.render() : '';
    } else if (tab === 'battle') {
      mainEl.innerHTML = typeof BattleModule !== 'undefined' ? BattleModule.render() : '';
      if (typeof BattleModule !== 'undefined') BattleModule.mountCanvas();
    }
  },

  refreshCurrentTab() {
    this.switchTab(this.currentTab || 'lobby', true);
  }
};