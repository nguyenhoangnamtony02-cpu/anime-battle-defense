/* File: skin.js
   Inventory -> Skin UI (Base Skins):
   Allows players to view, inspect, and equip unlocked Cat Base skins (free_base, base_1, base_2, base_3). */

const SkinModule = {
  selectedId: null,

  SKINS: [
    {
      id: 'free_base',
      name: 'Starter House',
      subtitle: 'Default Cat Base',
      mapId: null,
      rarity: 'Common',
      unlockText: 'Unlocked by default for all players.'
    },
    {
      id: 'base_1',
      name: 'Pirate Ship',
      subtitle: 'Map 1: New Sea Base',
      mapId: 'm1',
      rarity: 'Rare',
      unlockText: 'Collect 30/30 Medals (Bronze, Silver, or Gold) across Map 1: New Sea.'
    },
    {
      id: 'base_2',
      name: 'Ramen Shop',
      subtitle: 'Map 2: Leaf Village Base',
      mapId: 'm2',
      rarity: 'Epic',
      unlockText: 'Collect 30/30 Medals (Bronze, Silver, or Gold) across Map 2: Leaf Village.'
    },
    {
      id: 'base_3',
      name: 'Capsule Base',
      subtitle: 'Map 3: Earth Base',
      mapId: 'm3',
      rarity: 'Legend',
      unlockText: 'Collect 30/30 Medals (Bronze, Silver, or Gold) across Map 3: Earth.'
    }
  ],

  isUnlocked(baseId) {
    if (!PlayerState.unlockedBases) PlayerState.unlockedBases = ['free_base'];
    return PlayerState.unlockedBases.includes(baseId);
  },

  selectSkin(baseId) {
    this.selectedId = baseId;
    this.refresh(true);
  },

  equipBase(baseId) {
    const skin = this.SKINS.find(s => s.id === baseId);
    if (!skin) return;

    if (!this.isUnlocked(baseId)) {
      UI.showToast(`Locked! ${skin.unlockText}`, 'warn');
      return;
    }

    PlayerState.equippedBase = baseId;
    this.selectedId = baseId;
    UI.showToast(`Equipped Base Skin: ${skin.name}`, 'success');
    this.refresh(true);
  },

  refresh(preserveScroll = true) {
    const container = document.getElementById('app-content');
    if (!container || UI.currentTab !== 'skin') return;

    const oldGrid = document.getElementById('skin-grid-scroll');
    const savedScroll = preserveScroll && oldGrid ? oldGrid.scrollTop : 0;

    container.innerHTML = UI.renderInventoryHub('skin');

    const newGrid = document.getElementById('skin-grid-scroll');
    if (newGrid && savedScroll > 0) {
      newGrid.scrollTop = savedScroll;
    }
  },

  renderInspector() {
    const equippedId = PlayerState.equippedBase || 'free_base';
    const skin = this.SKINS.find(s => s.id === this.selectedId)
      || this.SKINS.find(s => s.id === equippedId)
      || this.SKINS[0];
    this.selectedId = skin.id;

    const r = DataHelper.getRarity(skin.rarity);
    const unlocked = this.isUnlocked(skin.id);
    const isEquipped = equippedId === skin.id;
    const progress = (skin.mapId && typeof StoryModule !== 'undefined')
      ? StoryModule.getMapMedalCounts(skin.mapId)
      : null;

    return `
      <div class="h-full neon-panel neon-panel-cyan rounded-2xl p-5 flex flex-col justify-between overflow-y-auto">
        <div>
          <div class="rounded-2xl p-4 mb-4 border flex flex-col items-center text-center gap-2"
               style="background: linear-gradient(135deg, ${r.bg} 0%, #0f172a 100%); border-color: ${r.border}; box-shadow: 0 0 18px ${r.border}33">
            <div class="w-36 h-36 rounded-2xl neon-box flex items-center justify-center p-3 ${unlocked ? '' : 'grayscale opacity-60'}"
                 style="border-color: ${r.border}">
              <img src="assets/base/${skin.id}.png"
                   onerror="this.style.display='none'"
                   class="w-full h-full object-contain drop-shadow-[0_6px_14px_rgba(0,0,0,0.65)]"
                   alt="${skin.name}" />
            </div>

            <div class="flex items-center gap-1.5 mt-1">
              <span class="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider"
                    style="background: ${r.bg}; color: ${r.color}; border: 1px solid ${r.border}">
                Base Skin
              </span>
              <span class="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider border ${
                isEquipped
                  ? 'bg-sky-500/20 text-sky-300 border-sky-400/60'
                  : unlocked
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/60'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
              }">
                ${isEquipped ? 'Equipped' : unlocked ? 'Unlocked' : 'Locked'}
              </span>
            </div>

            <h3 class="font-game text-2xl font-bold text-white leading-tight">${skin.name}</h3>
            <div class="text-xs font-bold text-slate-300">${skin.subtitle}</div>
          </div>

          <div class="text-[11px] font-extrabold uppercase tracking-wider text-cyan-300/80 mb-2">
            Unlock Requirement
          </div>
          <div class="neon-box rounded-xl p-3.5 text-xs font-bold text-slate-300 leading-relaxed mb-3">
            ${skin.unlockText}
          </div>

          ${progress ? `
            <div class="neon-box rounded-xl p-3 flex flex-col gap-2">
              <div class="flex items-center justify-between text-xs font-extrabold">
                <span class="text-amber-300">🏅 Map Medals: ${progress.anyCount} / 30</span>
                <span class="text-yellow-300">🥇 Gold: ${progress.goldCount} / 30</span>
              </div>
              <div class="h-2 rounded-full bg-slate-900 overflow-hidden">
                <div class="h-full rounded-full bg-gradient-to-r from-cyan-400 to-sky-500"
                     style="width: ${Math.min(100, (progress.anyCount / 30) * 100)}%"></div>
              </div>
              <div class="text-[10px] font-bold text-slate-400">
                Full 30/30 Gold Medals on this map also grants +50 Max Energy permanently!
              </div>
            </div>
          ` : ''}
        </div>

        <div class="pt-3 mt-4 border-t border-cyan-400/20">
          <button onclick="SkinModule.equipBase('${skin.id}')"
                  ${!unlocked || isEquipped ? 'disabled' : ''}
                  class="w-full py-3 rounded-xl font-game text-sm uppercase tracking-wider font-bold border transition ${
                    isEquipped
                      ? 'bg-sky-500/20 text-sky-300 border-sky-400/60 cursor-default'
                      : unlocked
                        ? 'bg-gradient-to-r from-cyan-500 to-sky-600 hover:brightness-110 text-white border-cyan-300 shadow-[0_0_16px_rgba(34,211,238,0.45)]'
                        : 'bg-slate-900/80 text-slate-500 border-slate-700 cursor-not-allowed'
                  }">
            ${isEquipped ? 'EQUIPPED' : unlocked ? 'EQUIP BASE SKIN' : 'LOCKED'}
          </button>
        </div>
      </div>
    `;
  },

  render() {
    const unlockedCount = this.SKINS.filter(s => this.isUnlocked(s.id)).length;
    const equippedId = PlayerState.equippedBase || 'free_base';

    return `
      <div class="h-full grid grid-cols-12 gap-4 min-h-0">
        <!-- LEFT: BASE SKINS GRID -->
        <div class="col-span-12 lg:col-span-8 neon-panel neon-panel-cyan rounded-2xl p-4 flex flex-col min-h-0">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-3 pb-3 border-b border-cyan-400/20 shrink-0">
            <div>
              <div class="font-game text-base uppercase tracking-wider text-white neon-title">
                Base Skins (${unlockedCount}/${this.SKINS.length})
              </div>
              <div class="text-[11px] font-bold text-slate-400">
                Clear Story stages to drop Medals and unlock each Map's Base Skin
              </div>
            </div>
          </div>

          <div id="skin-grid-scroll" class="flex-1 overflow-y-auto pr-1 grid grid-cols-2 sm:grid-cols-3 gap-3 content-start">
            ${this.SKINS.map(skin => {
              const r = DataHelper.getRarity(skin.rarity);
              const unlocked = this.isUnlocked(skin.id);
              const isEquipped = equippedId === skin.id;
              const isSelected = (this.selectedId || equippedId) === skin.id;
              const progress = (skin.mapId && typeof StoryModule !== 'undefined')
                ? StoryModule.getMapMedalCounts(skin.mapId)
                : null;

              return `
                <div onclick="SkinModule.selectSkin('${skin.id}')"
                     class="unit-card p-3 flex flex-col items-center text-center justify-between gap-2 ${isSelected ? 'selected' : ''} ${unlocked ? '' : 'opacity-65'}"
                     style="border-color: ${isEquipped ? '#38bdf8' : unlocked ? r.border : '#334155'}">
                  <div class="w-full flex items-center justify-between gap-1">
                    <span class="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded"
                          style="background: ${r.bg}; color: ${r.color}">
                      ${skin.mapId ? skin.mapId.toUpperCase() : 'FREE'}
                    </span>
                    <span class="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded ${
                      isEquipped
                        ? 'bg-sky-500 text-slate-950'
                        : unlocked
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : 'bg-slate-800 text-slate-400'
                    }">
                      ${isEquipped ? 'EQUIPPED' : unlocked ? 'OWNED' : 'LOCKED'}
                    </span>
                  </div>

                  <div class="w-24 h-24 rounded-2xl neon-box flex items-center justify-center p-2 my-1 ${unlocked ? '' : 'grayscale'}">
                    <img src="assets/base/${skin.id}.png"
                         onerror="this.style.display='none'"
                         class="w-full h-full object-contain"
                         alt="${skin.name}" />
                  </div>

                  <div class="w-full">
                    <div class="text-xs font-extrabold text-white truncate">${skin.name}</div>
                    <div class="text-[10px] font-bold text-slate-400 mt-0.5 truncate">
                      ${progress ? `🏅 ${progress.anyCount}/30 Medals` : 'Default Base'}
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- RIGHT: SKIN INSPECTOR -->
        <div class="col-span-12 lg:col-span-4 min-h-0">
          ${this.renderInspector()}
        </div>
      </div>
    `;
  }
};