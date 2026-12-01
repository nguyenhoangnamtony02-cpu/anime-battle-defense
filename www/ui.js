/* File: ui.js
   Complete UI Core for THE BATTLE DEFENSE:
   - Web Audio SoundFX Engine (UI, Battle, Summon, Upgrade SFX)
   - Looping MusicManager (auto-loops on end, supports assets/music/{mode}.mp3/.ogg/.wav/.m4a)
   - Reworked UserRank System (Unit Level Caps + Machine Tech Level Caps 10->50 + Rich Rewards)
   - SaveManager (LocalStorage Auto-Save, Mobile-Safe Export/Import Code, Skip Summon Anim Toggle)
   - Single-Side Consolidated Lobby Dock (Daily Reward, Battle Pass, Quests, Gift Codes, Index, Settings) */

const SoundFX = {
  enabled: true,
  volume: 0.55,
  ctx: null,
  masterGain: null,
  STORAGE_KEY: 'tbd_sfx_settings_v1',

  init() {
    this.loadSettings();
    const unlock = () => {
      this.ensureContext();
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });

    // Subtle click SFX on interactive buttons across the app
    document.addEventListener('pointerdown', (e) => {
      if (!this.enabled) return;
      const target = e.target && e.target.closest ? e.target.closest('button, .menu-tile, .unit-card') : null;
      if (!target || target.disabled) return;
      if (target.id && (target.id.startsWith('deploy-btn-') || target.id === 'btn-wallet-upgrade' || target.id === 'btn-battle-speed')) {
        return;
      }
      this.play('click');
    }, { passive: true });
  },

  loadSettings() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.enabled === 'boolean') this.enabled = parsed.enabled;
        if (typeof parsed.volume === 'number') this.volume = Math.max(0, Math.min(1, parsed.volume));
      }
    } catch (e) {}
  },

  saveSettings() {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify({
        enabled: this.enabled,
        volume: this.volume
      }));
    } catch (e) {}
  },

  ensureContext() {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.value = -14;
        comp.ratio.value = 6;
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.enabled ? this.volume : 0;
        this.masterGain.connect(comp);
        comp.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch (e) {
      return null;
    }
  },

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, Number(val) || 0));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.enabled ? this.volume : 0, this.ctx.currentTime, 0.015);
    }
    this.saveSettings();
  },

  toggleMute() {
    this.enabled = !this.enabled;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.enabled ? this.volume : 0, this.ctx.currentTime, 0.015);
    }
    this.saveSettings();
    if (typeof MusicManager !== 'undefined') MusicManager.syncVolume();
    if (this.enabled) this.play('click');
    if (typeof UI !== 'undefined') UI.renderHUD();
    if (typeof SaveManager !== 'undefined' && SaveManager.modalOpen) SaveManager.renderSettingsModal();
  },

  tone(freq, endFreq, duration, type = 'sine', gainVal = 0.22, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.enabled) return;
    try {
      const t0 = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(40, freq), t0);
      if (endFreq && endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t0 + duration);
      }
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(gainVal, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t0);
      osc.stop(t0 + duration + 0.02);
    } catch (e) {}
  },

  noise(duration = 0.12, gainVal = 0.16, filterFreq = 1200, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.enabled) return;
    try {
      const t0 = ctx.currentTime + delay;
      const bufSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
      const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;

      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(filterFreq, t0);

      const g = ctx.createGain();
      g.gain.setValueAtTime(gainVal, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

      src.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain);
      src.start(t0);
      src.stop(t0 + duration + 0.02);
    } catch (e) {}
  },

  play(type) {
    if (!this.enabled) return;
    switch (type) {
      case 'click':
        this.tone(620, 440, 0.055, 'triangle', 0.12);
        break;
      case 'error':
        this.tone(220, 150, 0.14, 'sawtooth', 0.16);
        break;
      case 'deploy':
        this.tone(360, 740, 0.11, 'triangle', 0.22);
        this.tone(540, 880, 0.09, 'sine', 0.14, 0.04);
        break;
      case 'wallet':
        this.tone(587, 880, 0.09, 'triangle', 0.20);
        this.tone(880, 1175, 0.12, 'sine', 0.18, 0.07);
        break;
      case 'hit':
        this.noise(0.06, 0.12, 950);
        this.tone(190, 85, 0.07, 'square', 0.10);
        break;
      case 'wave':
        this.noise(0.18, 0.18, 2600);
        this.tone(920, 240, 0.22, 'sawtooth', 0.18);
        this.tone(1320, 480, 0.18, 'triangle', 0.14, 0.03);
        break;
      case 'laser':
        this.tone(1100, 260, 0.24, 'sawtooth', 0.18);
        this.tone(760, 180, 0.22, 'square', 0.12, 0.03);
        break;
      case 'explosion':
        this.noise(0.24, 0.24, 650);
        this.tone(140, 42, 0.26, 'sawtooth', 0.22);
        break;
      case 'baseBoom':
        this.noise(0.55, 0.32, 480);
        this.tone(120, 34, 0.55, 'sawtooth', 0.28);
        this.noise(0.35, 0.22, 850, 0.18);
        break;
      case 'boss':
        this.tone(180, 120, 0.25, 'sawtooth', 0.24);
        this.tone(160, 95, 0.30, 'sawtooth', 0.24, 0.22);
        break;
      case 'victory':
        this.tone(523, 523, 0.14, 'triangle', 0.22, 0.00);
        this.tone(659, 659, 0.14, 'triangle', 0.22, 0.11);
        this.tone(784, 784, 0.16, 'triangle', 0.24, 0.22);
        this.tone(1046, 1046, 0.34, 'triangle', 0.26, 0.34);
        break;
      case 'defeat':
        this.tone(392, 349, 0.20, 'sawtooth', 0.18, 0.00);
        this.tone(330, 294, 0.22, 'sawtooth', 0.18, 0.18);
        this.tone(262, 185, 0.38, 'sawtooth', 0.20, 0.36);
        break;
      case 'revive':
        this.tone(440, 880, 0.18, 'sine', 0.22, 0.00);
        this.tone(660, 1320, 0.26, 'triangle', 0.24, 0.10);
        break;
      case 'summon':
        this.tone(480, 720, 0.14, 'triangle', 0.18, 0.00);
        this.tone(720, 960, 0.18, 'sine', 0.18, 0.10);
        break;
      case 'mythic':
        this.tone(523, 784, 0.18, 'triangle', 0.22, 0.00);
        this.tone(659, 988, 0.20, 'triangle', 0.24, 0.12);
        this.tone(1046, 1568, 0.35, 'sine', 0.26, 0.24);
        break;
      case 'secret':
        this.noise(0.32, 0.25, 1100);
        this.tone(180, 720, 0.35, 'sawtooth', 0.24, 0.00);
        this.tone(523, 1046, 0.32, 'triangle', 0.24, 0.16);
        this.tone(784, 1568, 0.48, 'sine', 0.26, 0.30);
        break;
      case 'claim':
        this.tone(660, 990, 0.10, 'triangle', 0.20, 0.00);
        this.tone(990, 1320, 0.16, 'sine', 0.22, 0.08);
        break;
      default:
        this.tone(520, 420, 0.06, 'sine', 0.10);
        break;
    }
  }
};

const MusicManager = {
  enabled: true,
  volume: 0.45,
  audio: null,
  currentTrackKey: null,
  STORAGE_KEY: 'tbd_music_settings_v1',
  EXTS: ['mp3', 'ogg', 'wav', 'm4a'],
  _loadToken: 0,

  init() {
    this.loadSettings();
    const unlockBgm = () => {
      this.syncVolume();
      if (this.currentTrackKey && this.audio && this.audio.src && this.audio.paused && this.getEffectiveVolume() > 0) {
        this.audio.play().catch(() => {});
      }
    };
    window.addEventListener('pointerdown', unlockBgm, { passive: true });
    window.addEventListener('keydown', unlockBgm, { passive: true });
  },

  loadSettings() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.enabled === 'boolean') this.enabled = parsed.enabled;
        if (typeof parsed.volume === 'number') this.volume = Math.max(0, Math.min(1, parsed.volume));
      }
    } catch (e) {}
  },

  saveSettings() {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify({
        enabled: this.enabled,
        volume: this.volume
      }));
    } catch (e) {}
  },

  getEffectiveVolume() {
    if (!this.enabled || !SoundFX.enabled) return 0;
    return Math.max(0, Math.min(1, this.volume));
  },

  syncVolume() {
    if (!this.audio) return;
    const eff = this.getEffectiveVolume();
    this.audio.volume = eff;
    if (eff <= 0) {
      if (!this.audio.paused) this.audio.pause();
    } else if (this.currentTrackKey && this.audio.src && this.audio.paused) {
      this.audio.play().catch(() => {});
    }
  },

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, Number(val) || 0));
    this.saveSettings();
    this.syncVolume();
  },

  toggleMute() {
    this.enabled = !this.enabled;
    this.saveSettings();
    this.syncVolume();
    if (typeof SaveManager !== 'undefined' && SaveManager.modalOpen) SaveManager.renderSettingsModal();
  },

  playMode(modeKey, fallbackKeys = []) {
    if (!modeKey) return;
    if (this.currentTrackKey === modeKey && this.audio && this.audio.src && !this.audio.error) {
      this.syncVolume();
      return;
    }

    if (this.audio) {
      try {
        this.audio.pause();
      } catch (e) {}
    }

    const extras = Array.isArray(fallbackKeys) ? fallbackKeys : (fallbackKeys ? [fallbackKeys] : []);
    const keys = [];
    [modeKey, ...extras].forEach(k => {
      if (k && !keys.includes(k)) keys.push(k);
    });

    const candidates = [];
    keys.forEach(k => {
      this.EXTS.forEach(ext => {
        candidates.push({ key: k, src: `assets/music/${k}.${ext}` });
      });
    });

    this.currentTrackKey = modeKey;
    const token = ++this._loadToken;
    this._tryCandidate(candidates, 0, token);
  },

  _tryCandidate(candidates, idx, token) {
    if (token !== this._loadToken) return;
    if (idx >= candidates.length) {
      if (this.audio) {
        try {
          this.audio.pause();
          this.audio.removeAttribute('src');
        } catch (e) {}
      }
      return;
    }

    const cand = candidates[idx];
    const probe = new Audio();
    probe.loop = true;
    probe.preload = 'auto';

    const onReady = () => {
      probe.removeEventListener('canplay', onReady);
      probe.removeEventListener('loadeddata', onReady);
      probe.removeEventListener('error', onFail);

      if (token !== this._loadToken) {
        try {
          probe.pause();
          probe.removeAttribute('src');
        } catch (e) {}
        return;
      }

      if (this.audio && this.audio !== probe) {
        try {
          this.audio.pause();
          this.audio.removeAttribute('src');
        } catch (e) {}
      }

      this.audio = probe;
      this.audio.loop = true;
      this.audio.addEventListener('ended', () => {
        if (this.audio === probe && this.currentTrackKey && this.getEffectiveVolume() > 0) {
          probe.currentTime = 0;
          probe.play().catch(() => {});
        }
      });

      const eff = this.getEffectiveVolume();
      this.audio.volume = eff;
      if (eff > 0) {
        this.audio.play().catch(() => {});
      }
    };

    const onFail = () => {
      probe.removeEventListener('canplay', onReady);
      probe.removeEventListener('loadeddata', onReady);
      probe.removeEventListener('error', onFail);
      if (token !== this._loadToken) return;
      this._tryCandidate(candidates, idx + 1, token);
    };

    probe.addEventListener('canplay', onReady, { once: true });
    probe.addEventListener('loadeddata', onReady, { once: true });
    probe.addEventListener('error', onFail, { once: true });
    probe.src = cand.src;
    probe.load();
  }
};

const UserRank = {
  modalOpen: false,

  // Reworked Milestones: Richer Currencies, Rerolls, Stars, Boosters, Limit Tokens + Machine Level Cap Unlocks (10->50)
  MILESTONES: [
    { rank: 10,   type: 'reward', yen: 350, exp: 1500, energyRefill: 1, label: 'Starter Pack' },
    { rank: 25,   type: 'reward', yen: 400, exp: 3000, traitRerolls: 5, label: 'Training Bundle' },
    { rank: 50,   type: 'reward', yen: 500, traitRerolls: 8, statRerolls: 8, speed_3x: 2, label: 'Reroll & Speed Starter' },
    { rank: 75,   type: 'reward', exp: 5000, randomStars: 3, max_lv: 2, label: 'Star & Wallet Pack' },
    { rank: 100,  type: 'cap_exp', rarity: 'Common',   cap: 20, yen: 300, label: 'Common Max EXP Lv.10 → 20' },
    { rank: 150,  type: 'cap_exp', rarity: 'Rare',     cap: 20, yen: 350, label: 'Rare Max EXP Lv.10 → 20' },
    { rank: 200,  type: 'cap_exp', rarity: 'Epic',     cap: 20, traitRerolls: 6, label: 'Epic Max EXP Lv.10 → 20' },
    { rank: 250,  type: 'reward', yen: 800, statRerolls: 10, limitTokens: 1, label: 'Commander Milestone' },
    { rank: 300,  type: 'cap_exp', rarity: 'Legend',   cap: 20, traitRerolls: 8, label: 'Legend Max EXP Lv.10 → 20' },
    { rank: 350,  type: 'cap_machine', cap: 20, exp: 8000, label: 'Machine Tech Max Lv.10 → 20' },
    { rank: 400,  type: 'cap_exp', rarity: 'Mythical', cap: 20, statRerolls: 10, label: 'Mythical Max EXP Lv.10 → 20' },
    { rank: 500,  type: 'cap_exp', rarity: 'Secret',   cap: 20, yen: 1000, limitTokens: 2, label: 'Secret Max EXP Lv.10 → 20' },
    { rank: 650,  type: 'reward', yen: 1500, traitRerolls: 20, statRerolls: 15, gold_hunter: 3, label: 'Veteran Jackpot' },
    { rank: 800,  type: 'cap_exp', rarity: 'Common',   cap: 30, exp: 12000, label: 'Common Max EXP Lv.20 → 30' },
    { rank: 900,  type: 'cap_exp', rarity: 'Rare',     cap: 30, traitRerolls: 10, label: 'Rare Max EXP Lv.20 → 30' },
    { rank: 1000, type: 'cap_exp', rarity: 'Epic',     cap: 30, yen: 1500, randomStars: 6, label: 'Epic Max EXP Lv.20 → 30' },
    { rank: 1100, type: 'cap_machine', cap: 30, exp: 18000, limitTokens: 3, label: 'Machine Tech Max Lv.20 → 30' },
    { rank: 1200, type: 'cap_exp', rarity: 'Legend',   cap: 30, traitRerolls: 15, label: 'Legend Max EXP Lv.20 → 30' },
    { rank: 1400, type: 'cap_exp', rarity: 'Mythical', cap: 30, statRerolls: 15, label: 'Mythical Max EXP Lv.20 → 30' },
    { rank: 1600, type: 'cap_exp', rarity: 'Secret',   cap: 30, yen: 2000, limitTokens: 5, label: 'Secret Max EXP Lv.20 → 30' },
    { rank: 1800, type: 'reward', yen: 2500, traitRerolls: 30, statRerolls: 30, energyRefill: 5, label: 'Grand Marshal Vault' },
    { rank: 2000, type: 'cap_plus', rarity: 'Common',   cap: 125, randomStars: 8, label: 'Common Max Plus +100 → +125' },
    { rank: 2200, type: 'cap_plus', rarity: 'Rare',     cap: 125, traitRerolls: 15, label: 'Rare Max Plus +100 → +125' },
    { rank: 2400, type: 'cap_plus', rarity: 'Epic',     cap: 125, statRerolls: 15, label: 'Epic Max Plus +100 → +125' },
    { rank: 2500, type: 'cap_machine', cap: 40, exp: 35000, limitTokens: 6, label: 'Machine Tech Max Lv.30 → 40' },
    { rank: 2600, type: 'cap_plus', rarity: 'Legend',   cap: 125, yen: 2500, label: 'Legend Max Plus +100 → +125' },
    { rank: 2800, type: 'cap_plus', rarity: 'Mythical', cap: 125, traitRerolls: 25, label: 'Mythical Max Plus +100 → +125' },
    { rank: 3000, type: 'cap_plus', rarity: 'Secret',   cap: 125, yen: 3500, limitTokens: 8, label: 'Secret Max Plus +100 → +125' },
    { rank: 3500, type: 'cap_exp',  rarity: 'Divine',   cap: 30,  traitRerolls: 35, statRerolls: 35, label: 'Divine Max EXP Lv.10 → 30' },
    { rank: 4000, type: 'cap_exp',  rarity: 'Astral',   cap: 30,  yen: 5000, limitTokens: 10, label: 'Astral Max EXP Lv.10 → 30' },
    { rank: 4500, type: 'cap_machine', cap: 50, exp: 60000, limitTokens: 12, label: 'Machine Tech Max Lv.40 → 50 (MAX)' },
    { rank: 5100, type: 'cap_plus', rarity: 'Divine',   cap: 150, traitRerolls: 50, statRerolls: 50, label: 'Divine Max Plus +125 → +150' },
    { rank: 5200, type: 'cap_plus', rarity: 'Astral',   cap: 150, yen: 10000, limitTokens: 20, label: 'Astral Max Plus +125 → +150' }
  ],

  ensureState() {
    if (typeof PlayerState === 'undefined') return;
    if (!Array.isArray(PlayerState.claimedUserRanks)) PlayerState.claimedUserRanks = [];
    if (!PlayerState.stars) {
      PlayerState.stars = { star_green: 0, star_blue: 0, star_red: 0, star_purple: 0, star_gold: 0, star_rainbow: 0 };
    }
    if (!PlayerState.battleItems) {
      PlayerState.battleItems = { gold_hunter: 0, max_lv: 0, speed_3x: 0, energy_refill: 0 };
    }
  },

  getRank() {
    if (typeof PlayerState === 'undefined' || !Array.isArray(PlayerState.inventory)) return 0;
    return PlayerState.inventory.reduce((sum, item) => sum + (item.level || 1) + (item.plusLv || 0), 0);
  },

  getMaxExpLevel(rarity) {
    this.ensureState();
    let cap = 10;
    const matchRarity = rarity === 'Exclusive' ? 'Secret' : rarity;
    const claimed = PlayerState.claimedUserRanks || [];
    this.MILESTONES.forEach(m => {
      if (m.type === 'cap_exp' && m.rarity === matchRarity && claimed.includes(m.rank)) {
        cap = Math.max(cap, m.cap);
      }
    });
    return cap;
  },

  getMaxPlusLevel(rarity) {
    this.ensureState();
    let cap = 100;
    const matchRarity = rarity === 'Exclusive' ? 'Secret' : rarity;
    const claimed = PlayerState.claimedUserRanks || [];
    this.MILESTONES.forEach(m => {
      if (m.type === 'cap_plus' && m.rarity === matchRarity && claimed.includes(m.rank)) {
        cap = Math.max(cap, m.cap);
      }
    });
    return cap;
  },

  getMaxMachineLevel() {
    this.ensureState();
    let cap = 10;
    const claimed = PlayerState.claimedUserRanks || [];
    this.MILESTONES.forEach(m => {
      if (m.type === 'cap_machine' && claimed.includes(m.rank)) {
        cap = Math.max(cap, m.cap);
      }
    });
    return cap;
  },

  getUnclaimedCount() {
    this.ensureState();
    const cur = this.getRank();
    const claimed = PlayerState.claimedUserRanks || [];
    return this.MILESTONES.filter(m => cur >= m.rank && !claimed.includes(m.rank)).length;
  },

  applyMilestoneRewards(m) {
    if (!m) return;
    if (m.yen) PlayerState.yen = (PlayerState.yen || 0) + m.yen;
    if (m.exp) PlayerState.exp = (PlayerState.exp || 0) + m.exp;
    if (m.traitRerolls) PlayerState.traitRerolls = (PlayerState.traitRerolls || 0) + m.traitRerolls;
    if (m.statRerolls) PlayerState.statRerolls = (PlayerState.statRerolls || 0) + m.statRerolls;
    if (m.limitTokens) PlayerState.limitTokens = (PlayerState.limitTokens || 0) + m.limitTokens;
    if (m.energyRefill) PlayerState.battleItems.energy_refill = (PlayerState.battleItems.energy_refill || 0) + m.energyRefill;
    if (m.speed_3x) PlayerState.battleItems.speed_3x = (PlayerState.battleItems.speed_3x || 0) + m.speed_3x;
    if (m.max_lv) PlayerState.battleItems.max_lv = (PlayerState.battleItems.max_lv || 0) + m.max_lv;
    if (m.gold_hunter) PlayerState.battleItems.gold_hunter = (PlayerState.battleItems.gold_hunter || 0) + m.gold_hunter;
    if (m.randomStars) {
      const pool = typeof STAR_LIST !== 'undefined' ? STAR_LIST : [];
      for (let i = 0; i < m.randomStars; i++) {
        if (pool.length === 0) break;
        const pick = pool[Math.floor(Math.random() * pool.length)];
        PlayerState.stars[pick.id] = (PlayerState.stars[pick.id] || 0) + 1;
      }
    }
  },

  formatMilestoneTags(m) {
    const tags = [];
    if (m.type === 'cap_machine') {
      tags.push(`<span class="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/70 text-emerald-200 text-[10px] font-extrabold">⚙️ Machine Max Lv.${m.cap}</span>`);
    } else if (m.type === 'cap_exp') {
      tags.push(`<span class="px-2 py-0.5 rounded bg-sky-500/20 border border-sky-400/70 text-sky-200 text-[10px] font-extrabold">⬆️ ${m.rarity} Lv.${m.cap}</span>`);
    } else if (m.type === 'cap_plus') {
      tags.push(`<span class="px-2 py-0.5 rounded bg-purple-500/20 border border-purple-400/70 text-purple-200 text-[10px] font-extrabold">✨ ${m.rarity} +${m.cap}</span>`);
    }
    if (m.yen) tags.push(`<span class="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-400/50 text-amber-300 text-[10px] font-extrabold">+${m.yen.toLocaleString()} YEN</span>`);
    if (m.exp) tags.push(`<span class="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/50 text-emerald-300 text-[10px] font-extrabold">+${m.exp.toLocaleString()} EXP</span>`);
    if (m.traitRerolls) tags.push(`<span class="px-2 py-0.5 rounded bg-fuchsia-500/15 border border-fuchsia-400/50 text-fuchsia-300 text-[10px] font-extrabold">+${m.traitRerolls} Trait</span>`);
    if (m.statRerolls) tags.push(`<span class="px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/50 text-cyan-300 text-[10px] font-extrabold">+${m.statRerolls} Stats</span>`);
    if (m.limitTokens) tags.push(`<span class="px-2 py-0.5 rounded bg-yellow-500/20 border border-yellow-300/70 text-yellow-300 text-[10px] font-extrabold">🌟 +${m.limitTokens} Limit</span>`);
    if (m.randomStars) tags.push(`<span class="px-2 py-0.5 rounded bg-amber-400/15 border border-amber-300/50 text-amber-200 text-[10px] font-extrabold">⭐ +${m.randomStars} Stars</span>`);
    if (m.energyRefill) tags.push(`<span class="px-2 py-0.5 rounded bg-sky-500/15 border border-sky-400/50 text-sky-300 text-[10px] font-extrabold">⚡ +${m.energyRefill} Refill</span>`);
    if (m.speed_3x) tags.push(`<span class="px-2 py-0.5 rounded bg-indigo-500/15 border border-indigo-400/50 text-indigo-300 text-[10px] font-extrabold">⏩ +${m.speed_3x} 3x</span>`);
    if (m.max_lv) tags.push(`<span class="px-2 py-0.5 rounded bg-orange-500/15 border border-orange-400/50 text-orange-300 text-[10px] font-extrabold">💰 +${m.max_lv} MaxLv</span>`);
    if (m.gold_hunter) tags.push(`<span class="px-2 py-0.5 rounded bg-yellow-500/20 border border-yellow-400/60 text-yellow-300 text-[10px] font-extrabold">🥇 +${m.gold_hunter} Gold</span>`);
    return tags.join('');
  },

  claimMilestone(rank) {
    this.ensureState();
    const m = this.MILESTONES.find(x => x.rank === rank);
    if (!m) return;
    if (this.getRank() < m.rank || PlayerState.claimedUserRanks.includes(m.rank)) return;

    PlayerState.claimedUserRanks.push(m.rank);
    this.applyMilestoneRewards(m);

    SoundFX.play(m.type === 'cap_machine' ? 'mythic' : 'claim');
    if (typeof SaveManager !== 'undefined') SaveManager.saveToStorage();
    UI.showToast(`Claimed Rank ${m.rank}: ${m.label}`, 'success');
    UI.renderHUD();
    if (UI.currentTab === 'machine' && typeof MachineModule !== 'undefined') MachineModule.refresh();
    this.renderModal(false);
  },

  claimAll() {
    this.ensureState();
    const cur = this.getRank();
    let count = 0;
    this.MILESTONES.forEach(m => {
      if (cur >= m.rank && !PlayerState.claimedUserRanks.includes(m.rank)) {
        PlayerState.claimedUserRanks.push(m.rank);
        this.applyMilestoneRewards(m);
        count++;
      }
    });
    if (count > 0) {
      SoundFX.play('claim');
      if (typeof SaveManager !== 'undefined') SaveManager.saveToStorage();
      UI.showToast(`Claimed ${count} User Rank rewards!`, 'success');
      UI.renderHUD();
      if (UI.currentTab === 'machine' && typeof MachineModule !== 'undefined') MachineModule.refresh();
      this.renderModal(false);
    }
  },

  openModal() {
    this.modalOpen = true;
    if (typeof SaveManager !== 'undefined') SaveManager.modalOpen = false;
    if (typeof QuestModule !== 'undefined') QuestModule.modalOpen = false;
    if (typeof CodeModule !== 'undefined') CodeModule.modalOpen = false;
    if (typeof DailyRewardModule !== 'undefined') DailyRewardModule.modalOpen = false;
    this.renderModal(true);
  },

  closeModal() {
    this.modalOpen = false;
    const root = document.getElementById('settings-modal-root');
    if (root) root.innerHTML = '';
  },

  renderModal(animate = false) {
    const root = document.getElementById('settings-modal-root');
    if (!root) return;
    if (!this.modalOpen) {
      root.innerHTML = '';
      return;
    }

    const oldList = document.getElementById('userrank-list-scroll');
    const savedScroll = oldList ? oldList.scrollTop : 0;

    this.ensureState();
    const curRank = this.getRank();
    const claimed = PlayerState.claimedUserRanks || [];
    const unclaimedCount = this.getUnclaimedCount();
    const machineCap = this.getMaxMachineLevel();

    root.innerHTML = `
      <div onclick="if (event.target === this) UserRank.closeModal()"
           class="fixed inset-0 z-[130] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
        <div class="${animate ? 'cutscene-pop ' : ''}bg-slate-900 border-2 border-amber-400/80 rounded-3xl p-5 max-w-2xl w-full shadow-[0_0_50px_rgba(251,191,36,0.3)] flex flex-col gap-3 max-h-[90%]">
          <div class="flex items-center justify-between gap-3 shrink-0 pb-2.5 border-b border-slate-800">
            <div>
              <div class="flex items-center gap-2">
                <span class="text-[10px] font-extrabold uppercase tracking-widest text-amber-300">Account Progression</span>
                <span class="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/60 text-emerald-300 text-[10px] font-extrabold">
                  ⚙️ Machine Cap: Lv.${machineCap}/50
                </span>
              </div>
              <h3 class="font-game text-2xl font-bold uppercase text-white">USER RANK: <span class="text-amber-300">${curRank.toLocaleString()}</span></h3>
              <div class="text-[11px] font-bold text-slate-400">Sum of all owned Unit Levels (+Plus). Raise Rank to unlock Unit &amp; Machine Level Caps!</div>
            </div>
            <div class="flex items-center gap-2">
              ${unclaimedCount > 0 ? `
                <button onclick="UserRank.claimAll()"
                        class="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-white text-xs font-extrabold uppercase border border-amber-300 animate-pulse">
                  Claim All (${unclaimedCount})
                </button>
              ` : ''}
              <button onclick="UserRank.closeModal()"
                      class="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-extrabold uppercase border border-slate-600">
                Close
              </button>
            </div>
          </div>

          <div id="userrank-list-scroll" class="flex-1 min-h-0 overflow-y-auto pr-1 flex flex-col gap-2">
            ${this.MILESTONES.map(m => {
              const isClaimed = claimed.includes(m.rank);
              const canClaim = curRank >= m.rank && !isClaimed;
              const isMachine = m.type === 'cap_machine';
              return `
                <div class="neon-box rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3 border ${
                  canClaim
                    ? 'border-amber-400/90 bg-amber-500/12'
                    : isClaimed
                      ? 'border-emerald-500/35 opacity-75'
                      : isMachine
                        ? 'border-emerald-400/50 bg-emerald-950/25'
                        : 'border-slate-800'
                }">
                  <div class="min-w-0 flex-1 flex flex-col gap-1">
                    <div class="flex items-center gap-2">
                      <span class="px-2 py-0.5 rounded bg-slate-950 border ${isMachine ? 'border-emerald-400/60 text-emerald-300' : 'border-amber-400/50 text-amber-300'} text-[10px] font-extrabold shrink-0">
                        RANK ${m.rank.toLocaleString()}
                      </span>
                      <span class="text-xs font-extrabold ${isMachine ? 'text-emerald-200' : 'text-white'} truncate">${m.label}</span>
                    </div>
                    <div class="flex flex-wrap items-center gap-1.5">
                      ${this.formatMilestoneTags(m)}
                    </div>
                  </div>
                  ${canClaim ? `
                    <button onclick="UserRank.claimMilestone(${m.rank})"
                            class="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:brightness-110 text-white text-[11px] font-extrabold uppercase border border-amber-300 shrink-0">
                      Claim
                    </button>
                  ` : isClaimed ? `
                    <span class="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-extrabold uppercase shrink-0">
                      Claimed
                    </span>
                  ` : `
                    <span class="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-slate-500 text-[10px] font-extrabold uppercase shrink-0">
                      Locked
                    </span>
                  `}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    const newList = document.getElementById('userrank-list-scroll');
    if (newList && savedScroll > 0) {
      newList.scrollTop = savedScroll;
    }
  }
};

const SaveManager = {
  STORAGE_KEY: 'animebattle_save_v2',
  PREFS_KEY: 'tbd_ui_prefs_v1',
  skipSummonAnim: false,
  _prefsLoaded: false,
  modalOpen: false,
  autoSaveTimer: null,

  loadPrefs() {
    if (this._prefsLoaded) return;
    this._prefsLoaded = true;
    try {
      const raw = localStorage.getItem(this.PREFS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.skipSummonAnim === 'boolean') {
          this.skipSummonAnim = parsed.skipSummonAnim;
        }
      }
    } catch (e) {}
  },

  savePrefs() {
    try {
      localStorage.setItem(this.PREFS_KEY, JSON.stringify({
        skipSummonAnim: !!this.skipSummonAnim
      }));
    } catch (e) {}
  },

  isSkipSummonAnim() {
    this.loadPrefs();
    return !!this.skipSummonAnim;
  },

  toggleSkipSummonAnim() {
    this.loadPrefs();
    this.skipSummonAnim = !this.skipSummonAnim;
    this.savePrefs();
    if (typeof SoundFX !== 'undefined') SoundFX.play('click');
    if (typeof UI !== 'undefined') {
      UI.showToast(
        this.skipSummonAnim
          ? 'Skip Summon Animation: ON (Instant results)'
          : 'Skip Summon Animation: OFF (Reveal 1-by-1)',
        'info'
      );
    }
    if (this.modalOpen) this.renderSettingsModal();
  },

  saveToStorage() {
    if (typeof PlayerState === 'undefined') return;
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(PlayerState));
    } catch (e) {}
  },

  loadFromStorage() {
    if (typeof PlayerState === 'undefined') return false;
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        Object.assign(PlayerState, parsed);
        return true;
      }
    } catch (e) {}
    return false;
  },

  enableAutoSave() {
    if (this.autoSaveTimer) clearInterval(this.autoSaveTimer);
    this.autoSaveTimer = setInterval(() => this.saveToStorage(), 5000);
    window.addEventListener('beforeunload', () => this.saveToStorage());
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') this.saveToStorage();
    });
  },

  exportSaveCode() {
    try {
      this.saveToStorage();
      const json = JSON.stringify(PlayerState);
      return btoa(unescape(encodeURIComponent(json)));
    } catch (e) {
      return '';
    }
  },

  copySaveCode() {
    const code = this.exportSaveCode();
    if (!code) {
      UI.showToast('Failed to export save code.', 'error');
      return;
    }
    const ta = document.getElementById('settings-export-box');
    if (ta) {
      ta.value = code;
      ta.focus();
      ta.select();
      try {
        ta.setSelectionRange(0, code.length);
      } catch (e) {}
    }

    const fallbackCopy = () => {
      let ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (e) {}
      if (!ok) {
        try {
          const ghost = document.createElement('textarea');
          ghost.value = code;
          ghost.setAttribute('readonly', '');
          ghost.style.position = 'fixed';
          ghost.style.opacity = '0';
          document.body.appendChild(ghost);
          ghost.focus();
          ghost.select();
          ghost.setSelectionRange(0, code.length);
          ok = document.execCommand('copy');
          document.body.removeChild(ghost);
        } catch (e) {}
      }
      UI.showToast(
        ok ? 'Save Code copied!' : 'Tap & hold box to copy Save Code.',
        ok ? 'success' : 'info'
      );
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code)
        .then(() => UI.showToast('Save Code copied to clipboard!', 'success'))
        .catch(() => fallbackCopy());
    } else {
      fallbackCopy();
    }
  },

  decodeSaveString(rawInput) {
    if (!rawInput || typeof rawInput !== 'string') throw new Error('Empty code');
    const trimmed = rawInput.trim();

    if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
      return JSON.parse(trimmed);
    }

    let b64 = trimmed
      .replace(/^["'`]+|["'`]+$/g, '')
      .replace(/[\s\u200B-\u200D\uFEFF]+/g, '')
      .replace(/-/g, '+')
      .replace(/_/g, '/');

    const pad = b64.length % 4;
    if (pad === 2) b64 += '==';
    else if (pad === 3) b64 += '=';

    const bin = atob(b64);

    try {
      const json = decodeURIComponent(escape(bin));
      return JSON.parse(json);
    } catch (e1) {
      try {
        const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
        const json = new TextDecoder('utf-8').decode(bytes);
        return JSON.parse(json);
      } catch (e2) {
        return JSON.parse(bin);
      }
    }
  },

  importSaveCode() {
    const input = document.getElementById('settings-import-box');
    const code = input ? input.value.trim() : '';
    if (!code) {
      UI.showToast('Paste a valid Save Code first!', 'error');
      return;
    }
    try {
      const parsed = this.decodeSaveString(code);
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.inventory)) {
        throw new Error('Missing inventory data');
      }

      Object.assign(PlayerState, parsed);

      if (typeof DataHelper !== 'undefined' && typeof DataHelper.syncDiscoveredUnits === 'function') {
        DataHelper.syncDiscoveredUnits();
      }
      if (typeof UserRank !== 'undefined') UserRank.ensureState();
      if (typeof DailyRewardModule !== 'undefined') DailyRewardModule.ensureState();
      if (typeof QuestModule !== 'undefined') {
        QuestModule.ensureState();
        QuestModule.syncPitySnapshot();
      }
      if (typeof DataHelper !== 'undefined' && typeof DataHelper.syncEnergy === 'function') {
        DataHelper.syncEnergy();
      }
      if (typeof DeckModule !== 'undefined' && Array.isArray(PlayerState.inventory) && PlayerState.inventory.length > 0) {
        DeckModule.selectedUid = PlayerState.inventory[0].uid;
      }

      try {
        if (typeof App !== 'undefined' && App.RESET_MARKER_KEY) {
          localStorage.setItem(App.RESET_MARKER_KEY, 'done');
        }
      } catch (e) {}

      this.saveToStorage();
      UI.renderHUD();
      this.closeSettingsModal();
      UI.switchTab(UI.currentTab === 'battle' ? 'lobby' : UI.currentTab, true);
      if (typeof SoundFX !== 'undefined') SoundFX.play('claim');
      UI.showToast('Save Data imported successfully!', 'success');
    } catch (e) {
      console.error('[SaveManager.importSaveCode]', e);
      if (typeof SoundFX !== 'undefined') SoundFX.play('error');
      UI.showToast('Invalid or incomplete Save Code! Make sure you copied the full code.', 'error', 1400);
    }
  },

  resetSave() {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
      window.location.reload();
    } catch (e) {}
  },

  openSettingsModal() {
    this.modalOpen = true;
    UserRank.modalOpen = false;
    if (typeof QuestModule !== 'undefined') QuestModule.modalOpen = false;
    if (typeof CodeModule !== 'undefined') CodeModule.modalOpen = false;
    if (typeof DailyRewardModule !== 'undefined') DailyRewardModule.modalOpen = false;
    this.renderSettingsModal();
  },

  closeSettingsModal() {
    this.modalOpen = false;
    const root = document.getElementById('settings-modal-root');
    if (root) root.innerHTML = '';
  },

  renderSettingsModal() {
    const root = document.getElementById('settings-modal-root');
    if (!root) return;
    if (!this.modalOpen) {
      root.innerHTML = '';
      return;
    }

    const sfxPct = Math.round((SoundFX.volume || 0) * 100);
    const bgmPct = Math.round((MusicManager.volume || 0) * 100);
    const exportCode = this.exportSaveCode();
    const skipSummon = this.isSkipSummonAnim();

    root.innerHTML = `
      <div onclick="if (event.target === this) SaveManager.closeSettingsModal()"
           class="fixed inset-0 z-[130] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
        <div class="cutscene-pop bg-slate-900 border-2 border-sky-400/75 rounded-3xl p-5 max-w-lg w-full shadow-[0_0_50px_rgba(56,189,248,0.3)] flex flex-col gap-4 max-h-[92%] overflow-y-auto">

          <div class="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-800">
            <div>
              <div class="text-[10px] font-extrabold uppercase tracking-widest text-sky-300">System &amp; Audio</div>
              <h3 class="font-game text-2xl font-bold uppercase text-white">SETTINGS</h3>
            </div>
            <button onclick="SaveManager.closeSettingsModal()"
                    class="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-extrabold uppercase border border-slate-600">
              Close
            </button>
          </div>

          <!-- AUDIO CONTROLS -->
          <div class="neon-box rounded-2xl p-3.5 flex flex-col gap-3">
            <div class="text-xs font-extrabold uppercase tracking-wider text-sky-300">Audio Settings</div>

            <div class="flex items-center justify-between gap-3">
              <div class="flex items-center gap-2 min-w-[110px]">
                <button onclick="SoundFX.toggleMute()"
                        class="px-2.5 py-1 rounded-lg border text-xs font-extrabold ${SoundFX.enabled ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/60' : 'bg-rose-500/20 text-rose-300 border-rose-400/60'}">
                  ${SoundFX.enabled ? '🔊 SFX ON' : '🔇 SFX OFF'}
                </button>
              </div>
              <input type="range" min="0" max="100" value="${sfxPct}"
                     oninput="SoundFX.setVolume(this.value / 100); document.getElementById('sfx-vol-lbl').textContent = this.value + '%';"
                     class="flex-1 accent-sky-400 cursor-pointer" />
              <span id="sfx-vol-lbl" class="text-xs font-extrabold text-slate-200 w-10 text-right">${sfxPct}%</span>
            </div>

            <div class="flex items-center justify-between gap-3">
              <div class="flex items-center gap-2 min-w-[110px]">
                <button onclick="MusicManager.toggleMute()"
                        class="px-2.5 py-1 rounded-lg border text-xs font-extrabold ${MusicManager.enabled ? 'bg-purple-500/20 text-purple-300 border-purple-400/60' : 'bg-rose-500/20 text-rose-300 border-rose-400/60'}">
                  ${MusicManager.enabled ? '🎵 BGM ON' : '🔇 BGM OFF'}
                </button>
              </div>
              <input type="range" min="0" max="100" value="${bgmPct}"
                     oninput="MusicManager.setVolume(this.value / 100); document.getElementById('bgm-vol-lbl').textContent = this.value + '%';"
                     class="flex-1 accent-purple-400 cursor-pointer" />
              <span id="bgm-vol-lbl" class="text-xs font-extrabold text-slate-200 w-10 text-right">${bgmPct}%</span>
            </div>
          </div>

          <!-- SUMMON ANIMATION TOGGLE -->
          <div class="neon-box rounded-2xl p-3.5 flex items-center justify-between gap-3">
            <div class="min-w-0">
              <div class="text-xs font-extrabold uppercase tracking-wider text-amber-300">Skip Summon Animation</div>
              <div class="text-[11px] font-bold text-slate-400">
                ${skipSummon ? 'ON: Instant summary results.' : 'OFF: Cinematic + 1-by-1 unit reveal.'}
              </div>
            </div>
            <button onclick="SaveManager.toggleSkipSummonAnim()"
                    class="px-3.5 py-1.5 rounded-xl border text-xs font-extrabold uppercase shrink-0 transition ${
                      skipSummon
                        ? 'bg-amber-500/25 text-amber-300 border-amber-400/75 shadow-[0_0_12px_rgba(251,191,36,0.3)]'
                        : 'bg-slate-800 text-slate-300 border-slate-600 hover:text-white'
                    }">
              ${skipSummon ? '⚡ SKIP: ON' : '🎬 ANIM: ON'}
            </button>
          </div>

          <!-- EXPORT SAVE -->
          <div class="neon-box rounded-2xl p-3.5 flex flex-col gap-2">
            <div class="flex items-center justify-between">
              <span class="text-xs font-extrabold uppercase tracking-wider text-amber-300">Export Save Code</span>
              <button onclick="SaveManager.copySaveCode()"
                      class="px-3 py-1 rounded-lg bg-amber-500/25 hover:bg-amber-500/40 border border-amber-400/70 text-amber-200 text-[11px] font-extrabold uppercase">
                Copy Code
              </button>
            </div>
            <textarea id="settings-export-box" readonly rows="2"
                      class="w-full bg-slate-950 border border-slate-700 rounded-xl p-2 text-[10px] font-mono text-slate-300 focus:outline-none select-all">${exportCode}</textarea>
          </div>

          <!-- IMPORT SAVE -->
          <div class="neon-box rounded-2xl p-3.5 flex flex-col gap-2">
            <span class="text-xs font-extrabold uppercase tracking-wider text-emerald-300">Import Save Code</span>
            <textarea id="settings-import-box" rows="2" placeholder="Paste your Save Code here..."
                      class="w-full bg-slate-950 border border-slate-700 rounded-xl p-2 text-[10px] font-mono text-white focus:outline-none focus:border-emerald-400 select-text"></textarea>
            <button onclick="SaveManager.importSaveCode()"
                    class="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-game text-xs uppercase font-bold border border-emerald-300 transition">
              Import &amp; Load Save
            </button>
          </div>

          <div class="flex items-center justify-between pt-2 border-t border-slate-800">
            <span class="text-[11px] font-bold text-slate-400">Auto-Save runs every 5 seconds.</span>
            <button onclick="SaveManager.saveToStorage(); UI.showToast('Progress saved!', 'success');"
                    class="px-4 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-extrabold uppercase border border-sky-300">
              Save Now
            </button>
          </div>

        </div>
      </div>
    `;
  }
};

const TitleScreen = {
  shown: false,
  updateModalOpen: false,
  assetsReady: false,
  isExiting: false,

  UPDATE_NOTES: {
    version: 'Anime Battle Defense [Update 1]',
    subtitle: 'Update Log',
    lines: [
      '+ Battle Pass 50 Tiers (Lv.25 & Lv.50 Exclusives + VIP Skins)',
      '+ Limit Break 1★ -> 5★ (Challenge Limit Tokens)',
      '+ 7-Day Daily Rewards (Day 7 Random Mythical Unit!)',
      '+ Reworked User Rank + Machine Cap Unlocks (Lv.10 -> Lv.50)',
      '+ Summon Opening Cinematic & 1-by-1 Reveal (Skip in Settings)'
    ]
  },

  openUpdateModal() {
    this.updateModalOpen = true;
    this.renderUpdateModal();
  },

  closeUpdateModal() {
    this.updateModalOpen = false;
    this.renderUpdateModal();
  },

  renderUpdateModal() {
    const root = document.getElementById('title-update-modal');
    if (!root) return;
    if (!this.updateModalOpen) {
      root.innerHTML = '';
      return;
    }

    const notes = this.UPDATE_NOTES;
    root.innerHTML = `
      <div onclick="if (event.target === this) TitleScreen.closeUpdateModal()"
           class="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 modal-backdrop-in">
        <div class="cutscene-pop bg-slate-900 border-2 border-amber-400/85 rounded-3xl p-5 max-w-md w-full shadow-[0_0_50px_rgba(251,191,36,0.3)] flex flex-col gap-3 max-h-[88%]">
          <div class="flex items-center justify-between gap-3 pb-2.5 border-b border-slate-800 shrink-0">
            <div class="flex items-center gap-2.5">
              <span class="text-2xl leading-none">📬</span>
              <div>
                <div class="text-[10px] font-extrabold uppercase tracking-widest text-amber-300">${notes.subtitle}</div>
                <h3 class="font-game text-xl font-bold text-white leading-tight">${notes.version}</h3>
              </div>
            </div>
            <button onclick="TitleScreen.closeUpdateModal()"
                    class="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-extrabold uppercase border border-slate-600 transition">
              Close
            </button>
          </div>

          <div class="flex-1 min-h-0 overflow-y-auto pr-1 flex flex-col gap-2">
            <div class="neon-box rounded-2xl p-4 border border-slate-700/80 flex flex-col gap-1.5">
              <div class="font-game text-base font-bold text-amber-300 mb-1">${notes.version}</div>
              ${notes.lines.map(line => `
                <div class="text-sm font-extrabold text-slate-100 leading-relaxed">${line}</div>
              `).join('')}
            </div>
          </div>

          <div class="pt-2 border-t border-slate-800 flex justify-end shrink-0">
            <button onclick="TitleScreen.closeUpdateModal()"
                    class="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:brightness-110 text-white font-game text-xs uppercase tracking-wider font-bold border border-amber-300">
              OK
            </button>
          </div>
        </div>
      </div>
    `;
  },

  preloadAllUIAssets() {
    const items = [];
    const seen = new Set();

    const addUnitAsset = (unitId) => {
      if (!unitId || seen.has(`u_${unitId}`)) return;
      const u = typeof DataHelper !== 'undefined' ? DataHelper.getUnit(unitId) : null;
      if (!u || typeof AvatarHelper === 'undefined') return;
      seen.add(`u_${unitId}`);
      items.push({ src: AvatarHelper.getAssetPath(u, 'unit'), entityId: u.id });
    };

    ['u_c01', 'u_r02', 'u_s01', 'u_m05', 'u_m03'].forEach(addUnitAsset);
    if (typeof PlayerState !== 'undefined' && Array.isArray(PlayerState.deck)) {
      PlayerState.deck.forEach(uid => {
        const inv = (PlayerState.inventory || []).find(i => i.uid === uid);
        if (inv) addUnitAsset(inv.unitId);
      });
    }

    ['energy', 'yen', 'exp'].forEach(k => {
      items.push({ src: `assets/currencies/${k}.png`, entityId: null });
    });

    const total = Math.max(1, items.length);
    let doneCount = 0;
    let finished = false;

    const updateBar = (pct) => {
      const fill = document.getElementById('title-preload-fill');
      const txt = document.getElementById('title-preload-text');
      const clamped = Math.max(0, Math.min(100, Math.round(pct)));
      if (fill) fill.style.width = `${clamped}%`;
      if (txt) txt.textContent = `LOADING UI ASSETS... ${clamped}%`;
    };

    const finishPreload = () => {
      if (finished) return;
      finished = true;
      this.assetsReady = true;
      updateBar(100);

      setTimeout(() => {
        const loader = document.getElementById('title-preload-box');
        const actions = document.getElementById('title-action-buttons');
        if (loader) {
          loader.style.opacity = '0';
          loader.style.transform = 'scale(0.96)';
          setTimeout(() => loader.classList.add('hidden'), 180);
        }
        if (actions) {
          actions.classList.remove('hidden');
          actions.classList.add('cutscene-pop');
        }
      }, 220);
    };

    const safetyTimer = setTimeout(finishPreload, 2600);

    items.forEach(item => {
      const img = new Image();
      const markDone = () => {
        if (item.entityId && typeof AvatarHelper !== 'undefined' && img.naturalWidth > 0) {
          AvatarHelper.getSheetLayout(img, item.entityId);
        }
        doneCount++;
        updateBar((doneCount / total) * 100);
        if (doneCount >= total) {
          clearTimeout(safetyTimer);
          finishPreload();
        }
      };
      img.onload = () => {
        if (typeof img.decode === 'function') {
          img.decode().then(markDone).catch(markDone);
        } else {
          markDone();
        }
      };
      img.onerror = markDone;
      img.src = item.src;
    });
  },

  show() {
    const el = document.getElementById('title-screen-overlay');
    if (!el) return;
    this.shown = true;
    this.isExiting = false;
    this.assetsReady = false;
    this.updateModalOpen = false;
    el.classList.remove('hidden', 'title-exit');
    el.innerHTML = `
      <div class="absolute inset-0 z-0">
        <img src="assets/backgrounds/title_bg.png"
             onerror="this.onerror=null;this.src='assets/backgrounds/title_bg.jpg';this.onerror=function(){this.onerror=null;this.src='logo.jpg';this.onerror=function(){this.style.display='none';};};"
             class="w-full h-full object-cover opacity-85" alt="" />
        <div class="absolute inset-0 bg-gradient-to-b from-slate-950/35 via-slate-950/45 to-slate-950/90"></div>
      </div>

      <div class="relative z-10 w-full flex justify-end p-5 title-enter-item" style="--delay: 80ms">
        <button onclick="TitleScreen.openUpdateModal()" title="Update Notes"
                class="w-14 h-14 rounded-2xl bg-slate-900/85 hover:bg-slate-800 border-2 border-amber-400/90 shadow-[0_0_20px_rgba(251,191,36,0.45)] flex items-center justify-center text-3xl backdrop-blur-sm transition hover:scale-105 active:scale-95">
          📬
        </button>
      </div>

      <div class="relative z-10 flex flex-col items-center text-center px-6 my-auto">
        <div class="title-enter-item px-4 py-1 rounded-full bg-slate-950/80 border border-sky-400/60 text-sky-300 text-[11px] font-extrabold uppercase tracking-[0.25em] mb-3 shadow-lg" style="--delay: 120ms">
          ANIME CAT TOWER DEFENSE
        </div>
        <h1 class="title-enter-item font-game text-5xl sm:text-6xl font-bold italic uppercase tracking-wider drop-shadow-[0_6px_28px_rgba(14,165,233,0.7)]" style="--delay: 220ms">
          <span class="text-white">THE BATTLE</span>
          <span class="text-sky-400 ml-2">DEFENSE</span>
        </h1>
      </div>

      <div class="relative z-10 flex flex-col items-center gap-3 pb-10 w-full max-w-xs px-4 min-h-[124px] justify-end">
        <div id="title-preload-box" class="w-full flex flex-col items-center gap-2 transition-all duration-200">
          <div id="title-preload-text" class="text-[11px] font-extrabold uppercase tracking-widest text-sky-200 drop-shadow">
            LOADING UI ASSETS... 0%
          </div>
          <div class="w-full h-3 rounded-full bg-slate-950/90 border border-sky-400/50 overflow-hidden shadow-inner relative">
            <div id="title-preload-fill"
                 class="h-full bg-gradient-to-r from-sky-400 via-cyan-300 to-amber-300 transition-all duration-150 relative overflow-hidden"
                 style="width: 8%">
              <div class="loading-shimmer absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/60 to-transparent"></div>
            </div>
          </div>
        </div>

        <div id="title-action-buttons" class="hidden w-full flex flex-col items-center gap-3">
          <button onclick="TitleScreen.startGame()"
                  class="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 hover:brightness-110 text-white font-game text-2xl uppercase tracking-widest font-bold border-2 border-amber-200 shadow-[0_8px_32px_rgba(249,115,22,0.65)] transition hover:scale-[1.02] active:scale-95">
            ▶ START
          </button>
          <button onclick="SaveManager.openSettingsModal()"
                  class="w-full py-2.5 rounded-xl bg-slate-950/80 hover:bg-slate-900 text-slate-200 text-xs font-extrabold uppercase tracking-wider border border-slate-600/80 transition">
            ⚙ SETTINGS (IMPORT / EXPORT SAVE)
          </button>
        </div>
      </div>

      <div id="title-update-modal"></div>
    `;

    this.preloadAllUIAssets();
  },

  startGame() {
    if (this.isExiting) return;
    this.isExiting = true;
    SoundFX.ensureContext();
    SoundFX.play('claim');
    MusicManager.playMode('menu');
    this.shown = false;
    this.updateModalOpen = false;

    if (typeof UI !== 'undefined') {
      UI.switchTab('lobby', true);
    }

    const el = document.getElementById('title-screen-overlay');
    if (el) {
      el.classList.add('title-exit');
      setTimeout(() => {
        el.classList.add('hidden');
        el.classList.remove('title-exit');
        el.innerHTML = '';
        this.isExiting = false;
        if (typeof DailyRewardModule !== 'undefined' && typeof DailyRewardModule.maybeAutoOpenOnLobby === 'function') {
          DailyRewardModule.maybeAutoOpenOnLobby();
        }
      }, 420);
    } else {
      this.isExiting = false;
      if (typeof DailyRewardModule !== 'undefined' && typeof DailyRewardModule.maybeAutoOpenOnLobby === 'function') {
        DailyRewardModule.maybeAutoOpenOnLobby();
      }
    }
  }
};

const UI = {
  currentTab: 'lobby',
  energyTimerHandle: null,
  defaultStageMode: null,

  init() {
    SoundFX.init();
    MusicManager.init();
    SaveManager.loadPrefs();
    UserRank.ensureState();
    if (typeof StageModule !== 'undefined') {
      this.defaultStageMode = StageModule.activeMode;
    }
    this.setupMenuBackground();
    this.renderHUD();
    this.switchTab('lobby', true);
    TitleScreen.show();

    if (this.energyTimerHandle) clearInterval(this.energyTimerHandle);
    this.energyTimerHandle = setInterval(() => {
      if (typeof DataHelper !== 'undefined' && typeof DataHelper.syncEnergy === 'function') {
        DataHelper.syncEnergy();
      }
      if (typeof QuestModule !== 'undefined' && typeof QuestModule.tickSecond === 'function') {
        QuestModule.tickSecond();
      }
      this.updateEnergyHUDTextOnly();
    }, 1000);
  },

  resetPlayMode() {
    if (typeof StageModule !== 'undefined') {
      StageModule.activeMode = this.defaultStageMode;
    }
    if (typeof ChallengeModule !== 'undefined') {
      ChallengeModule.pendingTierId = null;
    }
    if (typeof LegendStageModule !== 'undefined') {
      LegendStageModule.pendingLegendId = null;
    }
  },

  setupMenuBackground() {
    const layer = document.getElementById('menu-bg-layer');
    const img = document.getElementById('menu-bg-img');
    if (!layer || !img) return;

    const names = ['menu_bg', 'ui_bg', 'bg_menu', 'bg_ui', 'lobby_bg', 'bg_lobby', 'main_bg', 'bg_main', 'menu', 'lobby', 'title_bg'];
    const exts = ['png', 'jpg', 'jpeg', 'webp'];
    const candidates = [];
    names.forEach(n => {
      exts.forEach(ext => candidates.push(`assets/backgrounds/${n}.${ext}`));
    });
    ['menu_bg', 'ui_bg', 'bg'].forEach(n => {
      exts.forEach(ext => candidates.push(`assets/ui/${n}.${ext}`));
    });

    let idx = 0;

    img.className = 'w-full h-full object-cover opacity-75';
    const shade = layer.querySelector('div');
    if (shade) {
      shade.className = 'absolute inset-0 bg-gradient-to-b from-slate-950/35 via-slate-950/25 to-slate-950/65';
    }

    img.onload = () => {
      if (img.naturalWidth > 0) {
        layer.classList.remove('hidden');
        if (this.currentTab !== 'battle') {
          layer.classList.remove('opacity-0');
        }
      }
    };
    img.onerror = () => {
      idx++;
      if (idx < candidates.length) {
        img.src = candidates[idx];
      } else {
        img.onerror = null;
        layer.classList.add('hidden');
      }
    };
    img.src = candidates[0];
  },

  showToast(msg, type = 'info', duration = 1050) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    while (container.children.length >= 2) {
      container.firstElementChild.remove();
    }

    const styles = {
      success: 'bg-emerald-950/95 border-emerald-400/80 text-emerald-200',
      error:   'bg-rose-950/95 border-rose-400/80 text-rose-200',
      warn:    'bg-amber-950/95 border-amber-400/80 text-amber-200',
      info:    'bg-slate-900/95 border-sky-400/80 text-sky-200'
    };

    const toast = document.createElement('div');
    toast.className = `toast-enter pointer-events-none px-3.5 py-2 rounded-xl border text-xs font-extrabold shadow-xl backdrop-blur-md transition-opacity duration-200 ${styles[type] || styles.info}`;
    toast.textContent = msg;
    container.appendChild(toast);

    const safeDur = Math.min(duration, 1400);
    setTimeout(() => {
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 180);
    }, safeDur);
  },

  useEnergyRefill() {
    if (!PlayerState.battleItems) PlayerState.battleItems = {};
    const qty = PlayerState.battleItems.energy_refill || 0;
    if (qty <= 0) {
      this.showToast('No Full Energy Refills left! Buy in Shop.', 'error');
      return;
    }
    DataHelper.syncEnergy();
    if (PlayerState.energy >= PlayerState.maxEnergy) {
      this.showToast('Your Energy is already full!', 'info');
      return;
    }
    PlayerState.battleItems.energy_refill = qty - 1;
    PlayerState.energy = PlayerState.maxEnergy;
    SoundFX.play('claim');
    this.showToast(`Energy restored to ${PlayerState.maxEnergy}/${PlayerState.maxEnergy}!`, 'success');
    this.renderHUD();
    if (this.currentTab === 'bag' && typeof BagModule !== 'undefined') BagModule.refresh(true);
  },

  updateEnergyHUDTextOnly() {
    const valEl = document.getElementById('hud-energy-val');
    const timerEl = document.getElementById('hud-energy-timer');
    if (!valEl) return;

    const cur = PlayerState.energy || 0;
    const max = PlayerState.maxEnergy || 50;
    const txt = `${cur} / ${max}`;
    if (valEl.textContent !== txt) valEl.textContent = txt;

    if (timerEl) {
      if (cur >= max) {
        if (timerEl.textContent !== '') timerEl.textContent = '';
      } else {
        const nextSec = (typeof DataHelper !== 'undefined' && typeof DataHelper.getNextEnergySeconds === 'function')
          ? DataHelper.getNextEnergySeconds()
          : 60;
        const tTxt = `(+${nextSec}s)`;
        if (timerEl.textContent !== tTxt) timerEl.textContent = tTxt;
      }
    }
  },

  updateIndexBadgeDOM() {
    const badge = document.getElementById('hud-index-badge');
    if (!badge || typeof IndexModule === 'undefined' || typeof IndexModule.getTotalClaimableCount !== 'function') return;
    const count = IndexModule.getTotalClaimableCount();
    if (count > 0) {
      badge.textContent = count > 99 ? '99+' : String(count);
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  },

  renderHUD() {
    const hud = document.getElementById('hud-resources');
    if (!hud || typeof PlayerState === 'undefined') return;
    if (typeof DataHelper !== 'undefined' && typeof DataHelper.syncEnergy === 'function') {
      DataHelper.syncEnergy();
    }

    const rank = UserRank.getRank();
    const unclaimed = UserRank.getUnclaimedCount();
    const yen = (PlayerState.yen || 0).toLocaleString();
    const exp = (PlayerState.exp || 0).toLocaleString();
    const energy = PlayerState.energy || 0;
    const maxEnergy = PlayerState.maxEnergy || 50;
    const nextSec = energy < maxEnergy && typeof DataHelper !== 'undefined' && typeof DataHelper.getNextEnergySeconds === 'function'
      ? `(+${DataHelper.getNextEnergySeconds()}s)`
      : '';

    hud.innerHTML = `
      <button onclick="UserRank.openModal()"
              class="relative px-3.5 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-amber-400/60 text-amber-300 text-xs font-extrabold flex items-center gap-1.5 shadow-[0_0_12px_rgba(251,191,36,0.2)] transition">
        <span>🏆</span>
        <span>RANK: ${rank.toLocaleString()}</span>
        ${unclaimed > 0 ? `<span class="ml-1 px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[9px] font-extrabold animate-pulse">${unclaimed}</span>` : ''}
      </button>

      <div class="px-3.5 py-1.5 rounded-xl bg-slate-900/90 border border-cyan-400/60 text-cyan-300 text-xs font-extrabold flex items-center gap-1.5">
        ${typeof AvatarHelper !== 'undefined' ? AvatarHelper.renderCurrencyIcon('energy', 'w-4 h-4', '⚡') : '⚡'}
        <span id="hud-energy-val">${energy} / ${maxEnergy}</span>
        <span id="hud-energy-timer" class="text-[10px] text-slate-400">${nextSec}</span>
      </div>

      <div class="px-3.5 py-1.5 rounded-xl bg-slate-900/90 border border-amber-400/70 text-amber-300 text-xs font-extrabold flex items-center gap-1.5">
        ${typeof AvatarHelper !== 'undefined' ? AvatarHelper.renderCurrencyIcon('yen', 'w-4 h-4', '💴') : '💴'}
        <span>YEN: ${yen}</span>
      </div>

      <div class="px-3.5 py-1.5 rounded-xl bg-slate-900/90 border border-emerald-400/70 text-emerald-300 text-xs font-extrabold flex items-center gap-1.5">
        ${typeof AvatarHelper !== 'undefined' ? AvatarHelper.renderCurrencyIcon('exp', 'w-4 h-4', '✨') : '✨'}
        <span>EXP: ${exp}</span>
      </div>
    `;

    if (typeof QuestModule !== 'undefined' && typeof QuestModule.updateBadgeDOM === 'function') {
      QuestModule.updateBadgeDOM();
    }
    if (typeof BattlePassModule !== 'undefined' && typeof BattlePassModule.updateBadgeDOM === 'function') {
      BattlePassModule.updateBadgeDOM();
    }
    if (typeof DailyRewardModule !== 'undefined' && typeof DailyRewardModule.updateBadgeDOM === 'function') {
      DailyRewardModule.updateBadgeDOM();
    }
    this.updateIndexBadgeDOM();
  },

  switchTab(tab, force = false) {
    if (!force && this.currentTab === tab) return;

    const leavingBattle = this.currentTab === 'battle' && tab !== 'battle';
    if (leavingBattle && typeof BattleModule !== 'undefined' && BattleModule.active) {
      BattleModule.stop();
    }

    this.currentTab = tab;

    const header = document.querySelector('header');
    const backBtn = document.getElementById('btn-back-menu');
    const main = document.getElementById('app-content');
    const bgLayer = document.getElementById('menu-bg-layer');

    const isBattle = tab === 'battle';
    if (header) header.classList.toggle('hidden', isBattle);
    if (backBtn) backBtn.classList.toggle('hidden', tab === 'lobby' || isBattle);
    if (bgLayer) bgLayer.classList.toggle('opacity-0', isBattle);

    if (main) {
      main.className = isBattle
        ? 'flex-1 p-0 overflow-hidden relative z-10'
        : 'flex-1 p-4 overflow-hidden relative z-10';
    }

    if (!isBattle && !TitleScreen.shown) {
      MusicManager.playMode('menu');
    }

    if (!main) return;

    try {
      if (tab === 'lobby') {
        this.resetPlayMode();
        main.innerHTML = this.renderLobby();
      } else if (tab === 'play') {
        try {
          main.innerHTML = typeof StageModule !== 'undefined' ? StageModule.render() : StoryModule.render();
        } catch (playErr) {
          console.error('[StageModule.render Error]', playErr);
          const box = document.getElementById('debug-error-box');
          if (box) {
            box.classList.remove('hidden');
            box.innerHTML += `<div class="mb-1">❌ <b>Play Error:</b> ${playErr.message}</div>`;
          }
          if (typeof StoryModule !== 'undefined') {
            main.innerHTML = StoryModule.render();
          }
        }
      } else if (['unit', 'bag', 'unit_skin', 'skin', 'relic'].includes(tab)) {
        main.innerHTML = this.renderInventoryHub(tab);
      } else if (['trait', 'stats_reroll', 'evo', 'limit_break', 'machine'].includes(tab)) {
        main.innerHTML = this.renderUpgradeHub(tab);
      } else if (tab === 'summon') {
        main.innerHTML = typeof SummonModule !== 'undefined' ? SummonModule.render() : '';
      } else if (tab === 'shop') {
        main.innerHTML = typeof ShopModule !== 'undefined' ? ShopModule.render() : '';
      } else if (tab === 'index') {
        main.innerHTML = typeof IndexModule !== 'undefined' ? IndexModule.render() : '';
      } else if (tab === 'battlepass') {
        main.innerHTML = typeof BattlePassModule !== 'undefined' ? BattlePassModule.render() : '';
      } else if (tab === 'battle') {
        main.innerHTML = typeof BattleModule !== 'undefined' ? BattleModule.render() : '';
        if (typeof BattleModule !== 'undefined' && typeof BattleModule.mountCanvas === 'function') {
          BattleModule.mountCanvas();
        }
      }

      if (!isBattle && tab !== 'lobby' && main.firstElementChild) {
        main.firstElementChild.classList.add('tab-enter');
      }
    } catch (tabErr) {
      console.error(`[UI.switchTab:${tab} Error]`, tabErr);
      const box = document.getElementById('debug-error-box');
      if (box) {
        box.classList.remove('hidden');
        box.innerHTML += `<div class="mb-1">❌ <b>Tab ${tab} Error:</b> ${tabErr.message}</div>`;
      }
    }

    this.renderHUD();
  },

  renderTileMascot(entityOrId, arg2 = '', arg3 = '', arg4 = '') {
    if (typeof AvatarHelper === 'undefined') return '';
    let category = 'unit';
    let posClass = '';
    let sizeClass = 'w-24 h-24';
    let delay = '0s';

    [arg2, arg3, arg4].forEach(arg => {
      if (typeof arg === 'number') {
        delay = `${arg}s`;
        return;
      }
      if (typeof arg !== 'string') return;
      const val = arg.trim();
      if (!val) return;
      if (val === 'unit' || val === 'enemy' || val === 'boss') {
        category = val;
      } else if (/^\d+(\.\d+)?m?s$/.test(val)) {
        delay = val;
      } else if (/(?:^|\s)-?(?:right|left|top|bottom|inset)-/.test(val)) {
        posClass = posClass ? `${posClass} ${val}` : val;
      } else if (/(?:^|\s)(?:w|h)-/.test(val)) {
        sizeClass = val;
      } else {
        posClass = posClass ? `${posClass} ${val}` : val;
      }
    });

    if (!posClass) posClass = 'right-3 bottom-1';

    let entity = null;
    if (entityOrId && typeof entityOrId === 'object') {
      entity = entityOrId;
    } else if (typeof entityOrId === 'string' && typeof DataHelper !== 'undefined') {
      if (category === 'boss' || entityOrId.startsWith('b_')) {
        category = 'boss';
        entity = DataHelper.getBoss(entityOrId);
      } else if (category === 'enemy' || entityOrId.startsWith('e_')) {
        category = 'enemy';
        entity = typeof ENEMY_LIST !== 'undefined' ? ENEMY_LIST.find(e => e.id === entityOrId) : null;
      } else {
        entity = DataHelper.getUnit(entityOrId);
      }
    }

    if (!entity) return '';
    return `
      <div class="absolute ${posClass} pointer-events-none z-0">
        <div class="menu-unit-hop" style="animation-delay: ${delay}">
          ${AvatarHelper.renderImg(entity, category, sizeClass)}
        </div>
      </div>
    `;
  },

  renderLobby() {
    const getTileUnit = (id) => (typeof DataHelper !== 'undefined' ? DataHelper.getUnit(id) : null);
    const tileChar = (id, sizeClass, delay) => {
      const u = getTileUnit(id);
      if (!u || typeof AvatarHelper === 'undefined') return '';
      return `
        <div class="menu-unit-hop pointer-events-none shrink-0" style="animation-delay: ${delay}">
          ${AvatarHelper.renderImg(u, 'unit', sizeClass)}
        </div>
      `;
    };

    let slotsHTML = '';
    for (let i = 0; i < PlayerState.maxTeamSlots; i++) {
      const uid = PlayerState.deck[i];
      const invItem = PlayerState.inventory.find(x => x.uid === uid);

      if (invItem) {
        const unit = DataHelper.getUnit(invItem.unitId);
        const r = DataHelper.getRarity(unit.rarity);
        const delay = (i * 0.22).toFixed(2);
        slotsHTML += `
          <div onclick="DeckModule.selectedUid='${uid}'; UI.switchTab('unit')"
               class="team-slot filled p-2 cursor-pointer transition hover:brightness-115"
               style="border-color: ${r.border}">
            <div class="menu-unit-hop" style="animation-delay: ${delay}s">
              ${AvatarHelper.renderImg(unit, 'unit', 'w-16 h-16 sm:w-20 sm:h-20', invItem.traitId)}
            </div>
            <div class="text-xs font-extrabold text-white truncate w-full text-center mt-1">${unit.name}</div>
            <div class="text-[10px] font-bold" style="color: ${r.color}">${DataHelper.formatLevel(invItem)}</div>
          </div>
        `;
      } else {
        slotsHTML += `
          <div onclick="UI.switchTab('unit')"
               class="team-slot p-3 cursor-pointer hover:border-sky-400/70">
            <span class="text-xl text-sky-400/50 mb-1">+</span>
            <span class="text-[11px] font-extrabold text-sky-300/60 uppercase">Slot ${i + 1}</span>
          </div>
        `;
      }
    }

    return `
      <div class="w-full h-full flex items-center justify-center gap-3 sm:gap-4 py-1">

        <!-- MAIN LOBBY CONTENT (Expanded neatly now that all mini buttons are grouped on the right) -->
        <div class="flex-1 max-w-6xl h-full flex flex-col justify-between gap-4 min-w-0">

          <!-- 5 MAIN NEON TILES -->
          <div class="flex-1 grid grid-cols-12 gap-4 min-h-0">
            <!-- LEFT COLUMN: INVENTORY + SHOP -->
            <div class="col-span-12 md:col-span-4 flex flex-col gap-4 min-h-0">
              <button onclick="UI.switchTab('unit')" class="menu-tile tile-unit flex-1 text-left p-5 ui-stagger-in" style="--stagger: 40ms">
                <div class="tile-inner items-end justify-between gap-2">
                  <div class="flex flex-col justify-between h-full min-w-0">
                    <span class="text-xs font-extrabold uppercase tracking-widest text-indigo-200/90">Team • Bag • Relics</span>
                    <div>
                      <div class="font-game text-3xl sm:text-4xl font-bold italic uppercase text-white drop-shadow">INVENTORY</div>
                      <div class="text-xs font-bold text-indigo-100/80 mt-0.5">Manage Units, Skins &amp; Relics</div>
                    </div>
                  </div>
                  ${tileChar('u_c01', 'w-24 h-24 sm:w-28 sm:h-28', '0s')}
                </div>
              </button>

              <button onclick="UI.switchTab('shop')" class="menu-tile tile-shop flex-1 text-left p-5 ui-stagger-in" style="--stagger: 120ms">
                <div class="tile-inner items-end justify-between gap-2">
                  <div class="flex flex-col justify-between h-full min-w-0">
                    <span class="text-xs font-extrabold uppercase tracking-widest text-teal-100/90">YEN &amp; 12h EXP Shop</span>
                    <div>
                      <div class="font-game text-3xl sm:text-4xl font-bold italic uppercase text-white drop-shadow">SHOP</div>
                      <div class="text-xs font-bold text-teal-50/85 mt-0.5">Rerolls, Boosters &amp; Stars</div>
                    </div>
                  </div>
                  ${tileChar('u_r02', 'w-24 h-24 sm:w-28 sm:h-28', '0.25s')}
                </div>
              </button>
            </div>

            <!-- CENTER HERO: PLAY -->
            <div class="col-span-12 md:col-span-4 flex flex-col min-h-0">
              <button onclick="UI.resetPlayMode(); UI.switchTab('play')" class="menu-tile tile-play flex-1 text-left p-6 ui-stagger-in" style="--stagger: 80ms">
                <div class="tile-inner flex-col justify-between">
                  <span class="inline-block self-start px-3 py-1 rounded-full bg-slate-950/35 border border-amber-100/60 text-xs font-extrabold uppercase tracking-widest text-amber-100">
                    Story • Challenge • Legend
                  </span>
                  <div class="flex items-center justify-center my-auto py-1">
                    ${tileChar('u_s01', 'w-36 h-36 sm:w-44 sm:h-44', '0.15s')}
                  </div>
                  <div>
                    <div class="font-game text-5xl sm:text-6xl font-bold italic uppercase text-white drop-shadow-[0_4px_14px_rgba(0,0,0,0.45)] leading-none">
                      PLAY
                    </div>
                    <div class="text-sm font-extrabold text-amber-50 mt-2">
                      Enter Battle &amp; Conquer Stages ▶
                    </div>
                  </div>
                </div>
              </button>
            </div>

            <!-- RIGHT COLUMN: UPGRADE + SUMMON -->
            <div class="col-span-12 md:col-span-4 flex flex-col gap-4 min-h-0">
              <button onclick="UI.switchTab('trait')" class="menu-tile tile-upgrade flex-1 text-left p-5 ui-stagger-in" style="--stagger: 160ms">
                <div class="tile-inner items-end justify-between gap-2">
                  <div class="flex flex-col justify-between h-full min-w-0">
                    <span class="text-xs font-extrabold uppercase tracking-widest text-purple-200/90">Trait • Stats • Evo • Limit Break</span>
                    <div>
                      <div class="font-game text-3xl sm:text-4xl font-bold italic uppercase text-white drop-shadow">UPGRADE</div>
                      <div class="text-xs font-bold text-purple-100/85 mt-0.5">Reroll, Evolve, Limit Break &amp; Tech</div>
                    </div>
                  </div>
                  ${tileChar('u_m05', 'w-24 h-24 sm:w-28 sm:h-28', '0.35s')}
                </div>
              </button>

              <button onclick="UI.switchTab('summon')" class="menu-tile tile-summon flex-1 text-left p-5 ui-stagger-in" style="--stagger: 220ms">
                <div class="tile-inner items-end justify-between gap-2">
                  <div class="flex flex-col justify-between h-full min-w-0">
                    <span class="text-xs font-extrabold uppercase tracking-widest text-sky-100/90">Hourly Mythical Rate-Up</span>
                    <div>
                      <div class="font-game text-3xl sm:text-4xl font-bold italic uppercase text-white drop-shadow">SUMMON</div>
                      <div class="text-xs font-bold text-sky-50/85 mt-0.5">Recruit Legend, Mythical &amp; Secret</div>
                    </div>
                  </div>
                  ${tileChar('u_m03', 'w-24 h-24 sm:w-28 sm:h-28', '0.5s')}
                </div>
              </button>
            </div>
          </div>

          <!-- BOTTOM: EQUIPPED TEAM STRIP -->
          <div class="team-panel-glow rounded-2xl p-3.5 shrink-0 ui-stagger-in" style="--stagger: 270ms">
            <div class="flex items-center justify-between mb-2">
              <span class="font-game text-xs uppercase tracking-widest text-sky-200 neon-title">
                Equipped Team (${PlayerState.deck.length}/${PlayerState.maxTeamSlots})
              </span>
              <button onclick="UI.switchTab('unit')" class="text-xs font-extrabold text-amber-300 hover:text-white transition">
                Edit Team &gt;
              </button>
            </div>
            <div class="grid grid-cols-5 gap-2.5">
              ${slotsHTML}
            </div>
          </div>

        </div>

        <!-- CONSOLIDATED RIGHT SIDE UTILITY DOCK (All 6 Mini Buttons Grouped on 1 Side) -->
        <div class="neon-panel neon-panel-sky rounded-2xl p-2 flex flex-col items-center justify-center gap-2 shrink-0 ui-stagger-in" style="--stagger: 150ms">
          <button onclick="DailyRewardModule.openModal()" title="Daily Rewards"
                  class="relative w-14 h-12 rounded-xl bg-slate-900/90 hover:bg-slate-800 border-2 border-yellow-400/85 shadow-[0_0_14px_rgba(250,204,21,0.3)] flex flex-col items-center justify-center transition hover:scale-105 active:scale-95">
            <span class="text-lg leading-none">📅</span>
            <span class="text-[8px] font-extrabold uppercase text-yellow-200 leading-tight mt-0.5">Daily</span>
            <span id="hud-daily-badge" class="hidden absolute -top-1.5 -right-1.5 px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[9px] font-extrabold shadow animate-pulse">!</span>
          </button>

          <button onclick="UI.switchTab('battlepass')" title="Battle Pass"
                  class="relative w-14 h-12 rounded-xl bg-slate-900/90 hover:bg-slate-800 border-2 border-orange-400/85 shadow-[0_0_14px_rgba(249,115,22,0.3)] flex flex-col items-center justify-center transition hover:scale-105 active:scale-95">
            <span class="text-lg leading-none">🎫</span>
            <span class="text-[8px] font-extrabold uppercase text-orange-200 leading-tight mt-0.5">Pass</span>
            <span id="hud-bp-badge" class="hidden absolute -top-1.5 -right-1.5 px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[9px] font-extrabold shadow animate-pulse">0</span>
          </button>

          <button onclick="QuestModule.openModal()" title="Quests"
                  class="relative w-14 h-12 rounded-xl bg-slate-900/90 hover:bg-slate-800 border-2 border-amber-400/80 shadow-[0_0_14px_rgba(251,191,36,0.28)] flex flex-col items-center justify-center transition hover:scale-105 active:scale-95">
            <span class="text-lg leading-none">📜</span>
            <span class="text-[8px] font-extrabold uppercase text-amber-200 leading-tight mt-0.5">Quests</span>
            <span id="hud-quest-badge" class="hidden absolute -top-1.5 -right-1.5 px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[9px] font-extrabold shadow animate-pulse">0</span>
          </button>

          <button onclick="CodeModule.openModal()" title="Gift Codes"
                  class="w-14 h-12 rounded-xl bg-slate-900/90 hover:bg-slate-800 border-2 border-emerald-400/80 shadow-[0_0_14px_rgba(16,185,129,0.28)] flex flex-col items-center justify-center transition hover:scale-105 active:scale-95">
            <span class="text-lg leading-none">🎁</span>
            <span class="text-[8px] font-extrabold uppercase text-emerald-200 leading-tight mt-0.5">Codes</span>
          </button>

          <button onclick="UI.switchTab('index')" title="Index"
                  class="relative w-14 h-12 rounded-xl bg-slate-900/90 hover:bg-slate-800 border-2 border-sky-400/80 shadow-[0_0_14px_rgba(56,189,248,0.28)] flex flex-col items-center justify-center transition hover:scale-105 active:scale-95">
            <span class="text-lg leading-none">📖</span>
            <span class="text-[8px] font-extrabold uppercase text-sky-200 leading-tight mt-0.5">Index</span>
            <span id="hud-index-badge" class="hidden absolute -top-1.5 -right-1.5 px-1.5 py-0.2 rounded-full bg-amber-500 text-slate-950 text-[9px] font-extrabold shadow animate-pulse">0</span>
          </button>

          <button onclick="SaveManager.openSettingsModal()" title="Settings"
                  class="w-14 h-12 rounded-xl bg-slate-900/90 hover:bg-slate-800 border-2 border-slate-400/70 shadow-[0_0_14px_rgba(148,163,184,0.22)] flex flex-col items-center justify-center transition hover:scale-105 active:scale-95">
            <span class="text-lg leading-none">⚙️</span>
            <span class="text-[8px] font-extrabold uppercase text-slate-200 leading-tight mt-0.5">Config</span>
          </button>
        </div>

      </div>
    `;
  },

  renderInventoryHub(activeSub) {
    const tabs = [
      { id: 'unit',      label: 'Units',      color: 'from-indigo-600 to-sky-600 border-sky-300' },
      { id: 'bag',       label: 'Bag',        color: 'from-amber-500 to-orange-600 border-amber-300' },
      { id: 'unit_skin', label: 'Unit Skins', color: 'from-pink-600 to-rose-600 border-pink-300' },
      { id: 'skin',      label: 'Base Skins', color: 'from-cyan-600 to-teal-600 border-cyan-300' },
      { id: 'relic',     label: 'Relics',     color: 'from-purple-600 to-fuchsia-600 border-purple-300' }
    ];

    let bodyHTML = '';
    if (activeSub === 'unit' && typeof DeckModule !== 'undefined') bodyHTML = DeckModule.render();
    else if (activeSub === 'bag' && typeof BagModule !== 'undefined') bodyHTML = BagModule.render();
    else if (activeSub === 'unit_skin' && typeof UnitSkinModule !== 'undefined') bodyHTML = UnitSkinModule.render();
    else if (activeSub === 'skin' && typeof SkinModule !== 'undefined') bodyHTML = SkinModule.render();
    else if (activeSub === 'relic' && typeof RelicModule !== 'undefined') bodyHTML = RelicModule.render();

    return `
      <div class="max-w-6xl mx-auto h-full flex flex-col gap-3 min-h-0">
        <div class="flex items-center justify-between gap-2 shrink-0">
          <div class="flex flex-wrap items-center gap-2">
            ${tabs.map(t => {
              const active = activeSub === t.id;
              return `
                <button onclick="UI.switchTab('${t.id}')"
                        class="px-4 py-2 rounded-xl font-game text-xs uppercase tracking-wider font-bold border transition ${
                          active
                            ? `bg-gradient-to-r ${t.color} text-white shadow-lg`
                            : 'bg-slate-900/90 text-slate-400 hover:text-white border-slate-700'
                        }">
                  ${t.label}
                </button>
              `;
            }).join('')}
          </div>
          <span class="text-xs font-extrabold uppercase tracking-widest text-sky-300 hidden sm:inline">INVENTORY HUB</span>
        </div>

        <div class="flex-1 min-h-0 overflow-hidden">
          ${bodyHTML}
        </div>
      </div>
    `;
  },

  renderUpgradeHub(activeSub) {
    const tabs = [
      { id: 'trait',        label: 'Trait Reroll', color: 'from-fuchsia-600 to-purple-600 border-fuchsia-300' },
      { id: 'stats_reroll', label: 'Stats Reroll', color: 'from-cyan-600 to-sky-600 border-cyan-300' },
      { id: 'evo',          label: 'Evolution',    color: 'from-amber-500 to-orange-600 border-amber-300' },
      { id: 'limit_break',  label: 'Limit Break',  color: 'from-yellow-500 to-amber-500 border-yellow-200' },
      { id: 'machine',      label: 'Machine',      color: 'from-emerald-600 to-teal-600 border-emerald-300' }
    ];

    let bodyHTML = '';
    if (activeSub === 'trait' && typeof TraitModule !== 'undefined') bodyHTML = TraitModule.render();
    else if (activeSub === 'stats_reroll' && typeof StatsRerollModule !== 'undefined') bodyHTML = StatsRerollModule.render();
    else if (activeSub === 'evo' && typeof EvoModule !== 'undefined') bodyHTML = EvoModule.render();
    else if (activeSub === 'limit_break' && typeof LimitBreakModule !== 'undefined') bodyHTML = LimitBreakModule.render();
    else if (activeSub === 'machine' && typeof MachineModule !== 'undefined') bodyHTML = MachineModule.render();

    return `
      <div class="max-w-6xl mx-auto h-full flex flex-col gap-3 min-h-0">
        <div class="flex items-center justify-between gap-2 shrink-0">
          <div class="flex flex-wrap items-center gap-2">
            ${tabs.map(t => {
              const active = activeSub === t.id;
              return `
                <button onclick="UI.switchTab('${t.id}')"
                        class="px-4 py-2 rounded-xl font-game text-xs uppercase tracking-wider font-bold border transition ${
                          active
                            ? `bg-gradient-to-r ${t.color} text-white shadow-lg`
                            : 'bg-slate-900/90 text-slate-400 hover:text-white border-slate-700'
                        }">
                  ${t.label}
                </button>
              `;
            }).join('')}
          </div>
          <span class="text-xs font-extrabold uppercase tracking-widest text-purple-300 hidden sm:inline">UPGRADE HUB</span>
        </div>

        <div class="flex-1 min-h-0 overflow-hidden">
          ${bodyHTML}
        </div>
      </div>
    `;
  }
};

// === INVENTORY -> UNIT SKINS MODULE ===
const UnitSkinModule = {
  selectedSkinId: null,
  filterStatus: 'All', // 'All' | 'Unlocked' | 'Locked'

  ensureState() {
    if (typeof PlayerState === 'undefined') return;
    if (!Array.isArray(PlayerState.unlockedUnitSkins)) PlayerState.unlockedUnitSkins = [];
    if (!PlayerState.equippedUnitSkins || typeof PlayerState.equippedUnitSkins !== 'object') {
      PlayerState.equippedUnitSkins = {};
    }
  },

  selectSkin(skinId) {
    this.selectedSkinId = skinId;
    this.refresh(true);
  },

  setFilter(status) {
    this.filterStatus = status;
    this.refresh(false);
  },

  isUnlocked(skinId) {
    this.ensureState();
    return PlayerState.unlockedUnitSkins.includes(skinId);
  },

  isEquipped(skin) {
    this.ensureState();
    return !!skin && PlayerState.equippedUnitSkins[skin.unitId] === skin.id;
  },

  toggleEquip(skinId) {
    this.ensureState();
    const skin = typeof DataHelper !== 'undefined' ? DataHelper.getUnitSkin(skinId) : null;
    if (!skin) return;

    if (!this.isUnlocked(skin.id)) {
      if (typeof SoundFX !== 'undefined') SoundFX.play('error');
      UI.showToast(`Locked! Unlock ${skin.name} via ${skin.source}.`, 'warn');
      return;
    }

    if (this.isEquipped(skin)) {
      delete PlayerState.equippedUnitSkins[skin.unitId];
      if (typeof SoundFX !== 'undefined') SoundFX.play('click');
      UI.showToast(`Unequipped ${skin.name} (Restored default look).`, 'info');
    } else {
      PlayerState.equippedUnitSkins[skin.unitId] = skin.id;
      if (typeof SoundFX !== 'undefined') SoundFX.play('claim');
      UI.showToast(`Equipped ${skin.name}!`, 'success');
    }

    if (typeof SaveManager !== 'undefined') SaveManager.saveToStorage();
    this.refresh(true);
  },

  getFilteredSkins() {
    const catalog = typeof UNIT_SKIN_LIST !== 'undefined' ? UNIT_SKIN_LIST : [];
    return catalog.filter(s => {
      const unlocked = this.isUnlocked(s.id);
      if (this.filterStatus === 'Unlocked') return unlocked;
      if (this.filterStatus === 'Locked') return !unlocked;
      return true;
    });
  },

  refresh(preserveScroll = true) {
    const container = document.getElementById('app-content');
    if (!container || UI.currentTab !== 'unit_skin') return;
    const oldGrid = document.getElementById('unitskin-grid-scroll');
    const saved = preserveScroll && oldGrid ? oldGrid.scrollTop : 0;
    container.innerHTML = UI.renderInventoryHub('unit_skin');
    const newGrid = document.getElementById('unitskin-grid-scroll');
    if (newGrid && saved > 0) newGrid.scrollTop = saved;
  },

  renderInspector(skin) {
    if (!skin) {
      return `
        <div class="h-full neon-panel neon-panel-rose rounded-2xl p-6 flex flex-col items-center justify-center text-center gap-2 text-slate-400">
          <div class="text-4xl opacity-70">🎭</div>
          <div class="font-game text-base text-slate-200">Select a Unit Skin</div>
          <div class="text-xs font-bold text-slate-400 max-w-xs">
            Unlock exclusive skins in the VIP Battle Pass and equip them here!
          </div>
        </div>
      `;
    }

    const r = DataHelper.getRarity(skin.rarity || 'Exclusive');
    const baseUnit = DataHelper.getUnit(skin.unitId);
    const baseUnitR = baseUnit ? DataHelper.getRarity(baseUnit.rarity) : r;
    const ownsBaseUnit = Array.isArray(PlayerState.inventory) && PlayerState.inventory.some(i => i.unitId === skin.unitId);
    const unlocked = this.isUnlocked(skin.id);
    const equipped = this.isEquipped(skin);

    return `
      <div class="h-full neon-panel neon-panel-rose rounded-2xl p-4 flex flex-col justify-between gap-3 overflow-y-auto">
        <div class="flex flex-col gap-3">
          <!-- Skin Showcase -->
          <div class="rounded-2xl p-4 border flex flex-col items-center text-center gap-2"
               style="background: linear-gradient(135deg, ${r.bg} 0%, #0f172a 100%); border-color: ${r.border}; box-shadow: 0 0 22px ${r.border}38">
            <div class="flex items-center gap-1.5">
              <span class="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase"
                    style="background: ${r.bg}; color: ${r.color}; border: 1px solid ${r.border}">
                ${skin.rarity} Skin
              </span>
              <span class="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase border ${
                equipped
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/60'
                  : unlocked
                    ? 'bg-sky-500/20 text-sky-300 border-sky-400/60'
                    : 'bg-slate-900 text-slate-400 border-slate-700'
              }">
                ${equipped ? 'Equipped' : unlocked ? 'Unlocked' : 'Locked'}
              </span>
            </div>

            <div class="w-36 h-36 rounded-2xl bg-slate-950/75 border-2 flex items-center justify-center p-2 my-1"
                 style="border-color: ${r.border}">
              ${AvatarHelper.renderUnitSkinImg(skin, 'w-32 h-32', 'text-6xl')}
            </div>

            <h3 class="font-game text-2xl font-bold text-white leading-tight">${skin.name}</h3>
            <div class="text-xs font-bold text-pink-200/90">${skin.subtitle}</div>
          </div>

          <!-- Compatible Base Unit -->
          ${baseUnit ? `
            <div class="neon-box rounded-xl p-3 flex items-center justify-between gap-2.5">
              <div class="flex items-center gap-2.5 min-w-0">
                ${AvatarHelper.renderImg({ ...baseUnit, _ignoreSkin: true }, 'unit', 'w-12 h-12 shrink-0')}
                <div class="min-w-0">
                  <div class="text-[10px] font-extrabold uppercase text-slate-400">For Unit</div>
                  <div class="text-sm font-extrabold text-white truncate">${baseUnit.name}</div>
                  <div class="text-[10px] font-bold" style="color: ${baseUnitR.color}">${baseUnit.rarity}</div>
                </div>
              </div>
              <span class="px-2 py-1 rounded-lg text-[10px] font-extrabold uppercase border shrink-0 ${
                ownsBaseUnit
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50'
                  : 'bg-rose-500/15 text-rose-300 border-rose-400/50'
              }">
                ${ownsBaseUnit ? 'Owned' : 'Not Owned'}
              </span>
            </div>
          ` : ''}

          <!-- Source & Description -->
          <div class="neon-box rounded-xl p-3 flex flex-col gap-1.5 text-xs">
            <div class="flex items-center justify-between">
              <span class="text-[10px] font-extrabold uppercase text-amber-300">Unlock Source</span>
              <span class="text-[11px] font-extrabold text-white">${skin.source}</span>
            </div>
            <div class="text-slate-300 font-bold leading-relaxed">${skin.desc}</div>
            <div class="text-[10px] font-mono text-slate-500 pt-1 border-t border-slate-800">
              File: ${skin.img}
            </div>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="flex flex-col gap-2 pt-2 border-t border-pink-400/20 shrink-0">
          ${unlocked ? `
            <button onclick="UnitSkinModule.toggleEquip('${skin.id}')"
                    class="w-full py-3 rounded-xl font-game text-sm uppercase tracking-wider font-bold border transition active:scale-95 ${
                      equipped
                        ? 'bg-rose-600/25 hover:bg-rose-600/40 text-rose-200 border-rose-400/70'
                        : 'bg-gradient-to-r from-pink-500 to-rose-600 hover:brightness-110 text-white border-pink-300 shadow-[0_0_18px_rgba(236,72,153,0.45)]'
                    }">
              ${equipped ? 'Unequip Skin (Use Default)' : `Equip ${skin.name}`}
            </button>
          ` : `
            <button onclick="UI.switchTab('battlepass')"
                    class="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:brightness-110 text-white font-game text-sm uppercase tracking-wider font-bold border border-amber-300 shadow-lg transition active:scale-95">
              🎫 Go to Battle Pass
            </button>
          `}
        </div>
      </div>
    `;
  },

  render() {
    this.ensureState();
    const catalog = typeof UNIT_SKIN_LIST !== 'undefined' ? UNIT_SKIN_LIST : [];
    const list = this.getFilteredSkins();
    const unlockedCount = catalog.filter(s => this.isUnlocked(s.id)).length;

    let selSkin = list.find(s => s.id === this.selectedSkinId);
    if (!selSkin && list.length > 0) {
      selSkin = list[0];
      this.selectedSkinId = selSkin.id;
    }

    return `
      <div class="w-full h-full grid grid-cols-12 gap-4 min-h-0">

        <!-- LEFT: UNIT SKINS GRID -->
        <div class="col-span-12 lg:col-span-8 neon-panel neon-panel-rose rounded-2xl p-4 flex flex-col min-h-0">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-3 pb-2.5 border-b border-pink-400/20 shrink-0">
            <div>
              <div class="font-game text-base uppercase tracking-wider text-white neon-title">
                Unit Skins (${unlockedCount}/${catalog.length} Unlocked)
              </div>
              <div class="text-[11px] font-bold text-slate-400">
                Equip cosmetic skins to transform your Units in Lobby, Inventory &amp; Battle!
              </div>
            </div>
            <div class="flex items-center gap-1.5">
              ${['All', 'Unlocked', 'Locked'].map(st => `
                <button onclick="UnitSkinModule.setFilter('${st}')"
                        class="px-3 py-1 rounded-lg text-xs font-extrabold border transition ${
                          this.filterStatus === st
                            ? 'bg-pink-600 text-white border-pink-300'
                            : 'bg-slate-950/80 text-slate-400 hover:text-white border-slate-800'
                        }">
                  ${st}
                </button>
              `).join('')}
            </div>
          </div>

          <div id="unitskin-grid-scroll" class="flex-1 overflow-y-auto pr-1 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 content-start">
            ${list.length === 0 ? `
              <div class="col-span-full py-12 text-center text-slate-500 text-sm font-bold">
                No skins match this filter.
              </div>
            ` : list.map(skin => {
              const r = DataHelper.getRarity(skin.rarity || 'Exclusive');
              const unlocked = this.isUnlocked(skin.id);
              const equipped = this.isEquipped(skin);
              const isSelected = selSkin && selSkin.id === skin.id;
              const baseUnit = DataHelper.getUnit(skin.unitId);

              return `
                <div onclick="UnitSkinModule.selectSkin('${skin.id}')"
                     class="unit-card p-2.5 flex flex-col justify-between relative ${isSelected ? 'selected' : ''} ${!unlocked ? 'opacity-65' : ''}"
                     style="border-color: ${equipped ? '#34d399' : r.border}">
                  <div class="flex items-start justify-between gap-1 mb-1">
                    <span class="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded"
                          style="background: ${r.bg}; color: ${r.color}">
                      ${skin.rarity}
                    </span>
                    ${equipped
                      ? `<span class="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-emerald-500 text-slate-950">Equipped</span>`
                      : unlocked
                        ? `<span class="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-sky-500/25 text-sky-300 border border-sky-400/50">Owned</span>`
                        : `<span class="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">🔒</span>`
                    }
                  </div>

                  <div class="flex justify-center items-center my-2 h-24">
                    ${AvatarHelper.renderUnitSkinImg(skin, 'w-24 h-24', 'text-5xl')}
                  </div>

                  <div class="text-center">
                    <div class="text-xs font-extrabold text-white truncate">${skin.name}</div>
                    <div class="text-[10px] font-bold text-pink-300 truncate mt-0.5">
                      For: ${baseUnit ? baseUnit.name : skin.unitId}
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- RIGHT: SKIN INSPECTOR -->
        <div class="col-span-12 lg:col-span-4 min-h-0">
          ${this.renderInspector(selSkin)}
        </div>

      </div>
    `;
  }
};