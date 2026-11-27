/* File: machine.js
   Machine Upgrade System: Base Health, Battle Wallet (Income / Cap / Upgrade Cost), and Max Energy */

const MachineModule = {
  MAX_LV: 20,
  noticeMsg: '',
  noticeType: 'info',

  upgrades: [
    {
      key: 'baseHp',
      name: 'Base Health',
      subtitle: 'Increases Cat Base Max HP in battle',
      accent: '#38bdf8',
      border: 'border-sky-400/60',
      badgeBg: 'bg-sky-500/20 text-sky-300 border-sky-400/50',
      icon: '🏰',
      baseCost: 500,
      stepCost: 450,
      formatCurrent(lv) {
        const bonus = (lv - 1) * 500;
        return `+${bonus.toLocaleString()} Base HP`;
      },
      formatNext(lv) {
        return `+${(lv * 500).toLocaleString()} Base HP (+500)`;
      }
    },
    {
      key: 'wallet',
      name: 'Wallet Machine',
      subtitle: 'Increases battle wallet income, cap & lowers upgrade cost',
      accent: '#facc15',
      border: 'border-amber-400/60',
      badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-400/50',
      icon: '💰',
      baseCost: 600,
      stepCost: 550,
      formatCurrent(lv) {
        const extra = lv - 1;
        return `+${extra * 8}% Income • +${(extra * 150).toLocaleString()} Cap • -${extra * 2}% Cost`;
      },
      formatNext(lv) {
        return `+${lv * 8}% Income • +${(lv * 150).toLocaleString()} Cap • -${lv * 2}% Cost`;
      }
    },
    {
      key: 'energy',
      name: 'Energy Core',
      subtitle: 'Increases Max Energy capacity to play more stages',
      accent: '#4ade80',
      border: 'border-emerald-400/60',
      badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50',
      icon: '⚡',
      baseCost: 750,
      stepCost: 650,
      formatCurrent(lv) {
        const maxE = 50 + (lv - 1) * 5;
        return `Max Energy: ${maxE}`;
      },
      formatNext(lv) {
        const nextE = 50 + lv * 5;
        return `Max Energy: ${nextE} (+5)`;
      }
    }
  ],

  getLevel(key) {
    if (!PlayerState.machineUpgrades) {
      PlayerState.machineUpgrades = { baseHp: 1, wallet: 1, energy: 1 };
    }
    return PlayerState.machineUpgrades[key] || 1;
  },

  getUpgradeCost(cfg, lv) {
    if (lv >= this.MAX_LV) return 0;
    return cfg.baseCost + (lv - 1) * cfg.stepCost;
  },

  upgrade(key) {
    const cfg = this.upgrades.find(u => u.key === key);
    if (!cfg) return;

    const lv = this.getLevel(key);
    if (lv >= this.MAX_LV) {
      UI.showToast(`${cfg.name} is already at MAX Level!`, 'info');
      return;
    }

    const cost = this.getUpgradeCost(cfg, lv);
    if (PlayerState.exp < cost) {
      UI.showToast(`Not enough EXP! Need ${cost.toLocaleString()} EXP.`, 'error');
      return;
    }

    PlayerState.exp -= cost;
    PlayerState.machineUpgrades[key] = lv + 1;

    if (key === 'energy') {
      DataHelper.syncEnergy();
      PlayerState.energy = Math.min(PlayerState.maxEnergy, PlayerState.energy + 5);
    }

    UI.showToast(`Upgraded ${cfg.name} to Lv.${lv + 1}!`, 'success');
    UI.renderHUD();
    this.refresh();
  },

  refresh() {
    const container = document.getElementById('app-content');
    if (container && UI.currentTab === 'machine') {
      const oldScroll = document.getElementById('machine-scroll');
      const savedScroll = oldScroll ? oldScroll.scrollTop : 0;

      container.innerHTML = UI.renderUpgradeHub('machine');

      const newScroll = document.getElementById('machine-scroll');
      if (newScroll && savedScroll > 0) {
        newScroll.scrollTop = savedScroll;
      }
    }
  },

  render() {
    const bonus = DataHelper.getMachineBonuses();

    return `
      <div id="machine-scroll" class="h-full flex flex-col gap-4 min-h-0 overflow-y-auto pr-1">

        <!-- Header Summary -->
        <div class="neon-panel neon-panel-emerald rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div>
            <div class="text-[11px] font-extrabold uppercase tracking-widest text-emerald-300">Base & Economy Tech</div>
            <h2 class="font-game text-2xl font-bold uppercase tracking-wider text-white neon-title">MACHINE UPGRADES</h2>
            <p class="text-xs font-bold text-slate-300/80 mt-0.5">
              Upgrade Cat Base HP, Battle Wallet (Income / Cap / Cost), and Max Energy using EXP.
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2 text-xs font-extrabold">
            <span class="px-3 py-1.5 rounded-xl bg-slate-950/90 border border-sky-400/60 text-sky-300 shadow-[0_0_12px_rgba(56,189,248,0.22)]">
              +${bonus.baseHpBonus.toLocaleString()} Base HP
            </span>
            <span class="px-3 py-1.5 rounded-xl bg-slate-950/90 border border-amber-400/60 text-amber-300 shadow-[0_0_12px_rgba(250,204,21,0.22)]">
              +${Math.round((bonus.walletIncomeMult - 1) * 100)}% Wallet
            </span>
            <span class="px-3 py-1.5 rounded-xl bg-slate-950/90 border border-emerald-400/60 text-emerald-300 shadow-[0_0_12px_rgba(52,211,153,0.22)]">
              Max Energy: ${PlayerState.maxEnergy}
            </span>
          </div>
        </div>

        <!-- 3 Machine Upgrade Cards -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1">
          ${this.upgrades.map(cfg => {
            const lv = this.getLevel(cfg.key);
            const isMax = lv >= this.MAX_LV;
            const cost = this.getUpgradeCost(cfg, lv);
            const canAfford = !isMax && PlayerState.exp >= cost;
            const pct = Math.min(100, (lv / this.MAX_LV) * 100);

            return `
              <div class="neon-panel border-2 ${cfg.border} rounded-2xl p-5 flex flex-col justify-between gap-4 transition hover:-translate-y-0.5"
                   style="box-shadow: 0 0 26px ${cfg.accent}2e, inset 0 0 18px ${cfg.accent}14">
                <div>
                  <div class="flex items-start justify-between gap-2 mb-3">
                    <div class="w-14 h-14 rounded-2xl neon-box flex items-center justify-center text-3xl"
                         style="border-color: ${cfg.accent}66; box-shadow: 0 0 14px ${cfg.accent}33">
                      ${cfg.icon}
                    </div>
                    <span class="px-2.5 py-1 rounded-lg text-xs font-extrabold uppercase border ${cfg.badgeBg}">
                      LV.${lv} / ${this.MAX_LV}
                    </span>
                  </div>

                  <div class="font-game text-xl font-bold text-white uppercase tracking-wide">${cfg.name}</div>
                  <div class="text-xs font-bold text-slate-300/80 mt-1 leading-relaxed">${cfg.subtitle}</div>

                  <!-- Progress Bar -->
                  <div class="mt-4">
                    <div class="h-2.5 rounded-full bg-slate-950 border border-slate-700/80 overflow-hidden">
                      <div class="h-full rounded-full transition-all duration-300" style="width: ${pct}%; background: ${cfg.accent}; box-shadow: 0 0 10px ${cfg.accent}"></div>
                    </div>
                  </div>

                  <!-- Current & Next Effect -->
                  <div class="mt-4 flex flex-col gap-2">
                    <div class="neon-box rounded-xl p-3">
                      <div class="text-[10px] font-extrabold uppercase text-slate-400">Current Bonus</div>
                      <div class="text-xs font-extrabold text-white mt-0.5">${cfg.formatCurrent(lv)}</div>
                    </div>
                    <div class="neon-box rounded-xl p-3">
                      <div class="text-[10px] font-extrabold uppercase text-slate-400">Next Level</div>
                      <div class="text-xs font-extrabold mt-0.5" style="color: ${cfg.accent}">
                        ${isMax ? 'MAXED OUT' : cfg.formatNext(lv)}
                      </div>
                    </div>
                  </div>
                </div>

                <button onclick="MachineModule.upgrade('${cfg.key}')"
                        ${isMax || !canAfford ? 'disabled' : ''}
                        class="w-full py-3.5 rounded-xl font-game text-sm uppercase tracking-wider font-bold border transition ${
                          isMax
                            ? 'bg-slate-900/90 text-amber-300 border-amber-400/60 cursor-default shadow-[0_0_14px_rgba(250,204,21,0.2)]'
                            : canAfford
                              ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-white border-emerald-300 shadow-[0_0_18px_rgba(16,185,129,0.45)]'
                              : 'bg-slate-900/80 text-slate-500 border-slate-700 cursor-not-allowed'
                        }">
                  ${isMax ? 'MAX LEVEL' : `UPGRADE (${cost.toLocaleString()} EXP)`}
                </button>
              </div>
            `;
          }).join('')}
        </div>

      </div>
    `;
  }
};