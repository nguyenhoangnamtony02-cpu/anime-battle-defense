/* File: machine.js
   Upgrade Hub -> Machine Tech (Base HP, Wallet Tech, Energy Reactor)
   - Dynamic Max Level Cap unlocked via User Rank milestones (Lv.10 -> Lv.20 -> Lv.30 -> Lv.40 -> Lv.50)
   - Directly powers DataHelper.getMachineBonuses() & BattleModule */

const MachineModule = {
  MACHINES: [
    {
      key: 'baseHp',
      name: 'Cat Base Armor',
      subtitle: 'Fortifies Base Max HP in all battles',
      icon: '🏰',
      accent: '#38bdf8',
      panelClass: 'neon-panel-sky',
      borderClass: 'border-sky-400/75',
      btnClass: 'from-sky-500 to-indigo-600 border-sky-300',
      getStatLabel(lv) {
        return `+${((lv - 1) * 500).toLocaleString()} Base HP`;
      },
      getDeltaLabel() {
        return '+500 Base HP / lv';
      }
    },
    {
      key: 'wallet',
      name: 'Battle Wallet Tech',
      subtitle: 'Boosts in-battle YEN rate, cap & upgrade discount',
      icon: '💰',
      accent: '#fbbf24',
      panelClass: 'neon-panel-amber',
      borderClass: 'border-amber-400/75',
      btnClass: 'from-amber-500 to-orange-600 border-amber-300',
      getStatLabel(lv) {
        const inc = (lv - 1) * 8;
        const cap = (lv - 1) * 150;
        const disc = Math.min(55, Math.round((lv - 1) * 1.2));
        return `+${inc}% Rate • +${cap} Cap • -${disc}% Cost`;
      },
      getDeltaLabel() {
        return '+8% Rate • +150 Cap / lv';
      }
    },
    {
      key: 'energy',
      name: 'Energy Reactor',
      subtitle: 'Permanently expands Max Energy capacity',
      icon: '⚡',
      accent: '#34d399',
      panelClass: 'neon-panel-emerald',
      borderClass: 'border-emerald-400/75',
      btnClass: 'from-emerald-500 to-teal-600 border-emerald-300',
      getStatLabel(lv) {
        return `+${((lv - 1) * 5).toLocaleString()} Max Energy`;
      },
      getDeltaLabel() {
        return '+5 Max Energy / lv';
      }
    }
  ],

  init() {
    this.ensureState();
    console.log('[MachineModule] Ready');
  },

  ensureState() {
    if (typeof PlayerState === 'undefined') return;
    if (!PlayerState.machineUpgrades || typeof PlayerState.machineUpgrades !== 'object') {
      PlayerState.machineUpgrades = { baseHp: 1, wallet: 1, energy: 1 };
    }
    ['baseHp', 'wallet', 'energy'].forEach(k => {
      if (typeof PlayerState.machineUpgrades[k] !== 'number' || PlayerState.machineUpgrades[k] < 1) {
        PlayerState.machineUpgrades[k] = 1;
      }
    });
  },

  getMaxLevel() {
    if (typeof UserRank !== 'undefined' && typeof UserRank.getMaxMachineLevel === 'function') {
      return UserRank.getMaxMachineLevel();
    }
    return 10;
  },

  getNextCapUnlockInfo() {
    const curCap = this.getMaxLevel();
    if (typeof UserRank === 'undefined' || !Array.isArray(UserRank.MILESTONES)) return null;
    const next = UserRank.MILESTONES
      .filter(m => m.type === 'cap_machine' && m.cap > curCap)
      .sort((a, b) => a.rank - b.rank)[0];
    return next || null;
  },

  getUpgradeCostExp(curLv) {
    const step = Math.max(0, curLv - 1);
    return Math.round(300 + step * 220 + step * step * 35);
  },

  upgrade(key) {
    this.ensureState();
    const curLv = PlayerState.machineUpgrades[key] || 1;
    const maxLv = this.getMaxLevel();

    if (curLv >= maxLv) {
      const nextUnlock = this.getNextCapUnlockInfo();
      if (typeof SoundFX !== 'undefined') SoundFX.play('error');
      UI.showToast(
        nextUnlock
          ? `Max Lv.${maxLv} reached! Reach User Rank ${nextUnlock.rank.toLocaleString()} to unlock Lv.${nextUnlock.cap}.`
          : `Machine is already at absolute MAX Lv.${maxLv}!`,
        'warn'
      );
      return;
    }

    const costExp = this.getUpgradeCostExp(curLv);
    if ((PlayerState.exp || 0) < costExp) {
      if (typeof SoundFX !== 'undefined') SoundFX.play('error');
      UI.showToast(`Not enough EXP! Need ${costExp.toLocaleString()} EXP.`, 'error');
      return;
    }

    PlayerState.exp -= costExp;
    PlayerState.machineUpgrades[key] = curLv + 1;

    if (key === 'energy' && typeof DataHelper !== 'undefined' && typeof DataHelper.syncEnergy === 'function') {
      DataHelper.syncEnergy();
      PlayerState.energy = Math.min(PlayerState.maxEnergy, (PlayerState.energy || 0) + 5);
    }

    if (typeof SoundFX !== 'undefined') SoundFX.play('wallet');
    if (typeof SaveManager !== 'undefined') SaveManager.saveToStorage();

    const meta = this.MACHINES.find(m => m.key === key);
    UI.showToast(`${meta ? meta.name : 'Machine'} upgraded to Lv.${curLv + 1}!`, 'success');
    UI.renderHUD();
    this.refresh();
  },

  refresh() {
    const container = document.getElementById('app-content');
    if (container && UI.currentTab === 'machine') {
      container.innerHTML = UI.renderUpgradeHub('machine');
    }
  },

  render() {
    this.ensureState();
    const maxLv = this.getMaxLevel();
    const nextCap = this.getNextCapUnlockInfo();
    const curRank = typeof UserRank !== 'undefined' ? UserRank.getRank() : 0;

    return `
      <div class="h-full flex flex-col gap-3.5 min-h-0 overflow-y-auto pr-1">

        <!-- Header Banner showing User Rank Machine Cap -->
        <div class="neon-panel neon-panel-emerald rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div>
            <div class="text-[11px] font-extrabold uppercase tracking-widest text-emerald-300">Base &amp; Economy Technology</div>
            <h2 class="font-game text-2xl font-bold uppercase text-white neon-title">MACHINE TECH LAB</h2>
            <div class="text-xs font-bold text-slate-300 mt-0.5">
              Current Cap: <span class="text-amber-300 font-extrabold">Lv.${maxLv} / 50</span>
              ${nextCap
                ? ` • Next Cap (<span class="text-emerald-300">Lv.${nextCap.cap}</span>) unlocks at <span class="text-amber-300">User Rank ${nextCap.rank.toLocaleString()}</span> (You: ${curRank.toLocaleString()})`
                : ` • <span class="text-yellow-300">ALL MACHINE CAPS UNLOCKED!</span>`}
            </div>
          </div>

          <button onclick="UserRank.openModal()"
                  class="px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/75 text-amber-200 font-game text-xs uppercase tracking-wider font-bold transition shrink-0">
            🏆 View User Rank Caps
          </button>
        </div>

        <!-- 3 Machine Upgrade Cards -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 flex-1">
          ${this.MACHINES.map(m => {
            const lv = PlayerState.machineUpgrades[m.key] || 1;
            const atCap = lv >= maxLv;
            const costExp = this.getUpgradeCostExp(lv);
            const canAfford = !atCap && (PlayerState.exp || 0) >= costExp;
            const pct = Math.min(100, Math.round((lv / Math.max(1, maxLv)) * 100));

            return `
              <div class="neon-panel ${m.panelClass} border-2 ${m.borderClass} rounded-2xl p-5 flex flex-col justify-between gap-4">
                <div class="flex flex-col gap-3">
                  <div class="flex items-center justify-between gap-2">
                    <div class="w-14 h-14 rounded-2xl bg-slate-950/90 border border-slate-700 flex items-center justify-center text-3xl shrink-0">
                      ${m.icon}
                    </div>
                    <div class="text-right">
                      <span class="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 font-game text-sm font-bold text-white">
                        LV.${lv} <span class="text-slate-400 text-xs">/ ${maxLv}</span>
                      </span>
                      <div class="text-[10px] font-extrabold uppercase mt-1" style="color: ${m.accent}">
                        ${m.getDeltaLabel()}
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 class="font-game text-xl font-bold text-white leading-tight">${m.name}</h3>
                    <p class="text-xs font-bold text-slate-400 mt-0.5">${m.subtitle}</p>
                  </div>

                  <div class="h-2 rounded-full bg-slate-950 border border-slate-800 overflow-hidden">
                    <div class="h-full transition-all duration-300" style="width: ${pct}%; background: ${m.accent}"></div>
                  </div>

                  <div class="neon-box rounded-xl p-3 flex flex-col gap-1.5 text-xs">
                    <div class="flex items-center justify-between">
                      <span class="text-slate-400 font-bold uppercase text-[10px]">Current Bonus</span>
                      <span class="font-extrabold text-white">${m.getStatLabel(lv)}</span>
                    </div>
                    ${!atCap ? `
                      <div class="flex items-center justify-between pt-1 border-t border-slate-800">
                        <span class="text-slate-400 font-bold uppercase text-[10px]">Next (Lv.${lv + 1})</span>
                        <span class="font-extrabold text-emerald-300">${m.getStatLabel(lv + 1)}</span>
                      </div>
                    ` : `
                      <div class="pt-1 border-t border-slate-800 text-[11px] font-extrabold text-amber-300">
                        ${nextCap ? `Raise User Rank to ${nextCap.rank.toLocaleString()} for Lv.${nextCap.cap}!` : 'Absolute Maximum Level Reached!'}
                      </div>
                    `}
                  </div>
                </div>

                <button onclick="MachineModule.upgrade('${m.key}')"
                        ${!canAfford ? 'disabled' : ''}
                        class="w-full py-3.5 rounded-xl font-game text-sm uppercase tracking-wider font-bold border transition ${
                          atCap
                            ? 'bg-slate-900/90 text-amber-300 border-amber-400/50 cursor-not-allowed'
                            : canAfford
                              ? `bg-gradient-to-r ${m.btnClass} hover:brightness-110 text-white shadow-lg active:scale-95`
                              : 'bg-slate-900/85 text-slate-500 border-slate-700 cursor-not-allowed'
                        }">
                  ${atCap ? `CAP REACHED (LV.${maxLv})` : `UPGRADE (${costExp.toLocaleString()} EXP)`}
                </button>
              </div>
            `;
          }).join('')}
        </div>

      </div>
    `;
  }
};