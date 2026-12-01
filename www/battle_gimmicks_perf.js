/* File: battle_gimmicks_perf.js
   Standalone Drop-In Addon for THE BATTLE DEFENSE:
   1. Battle FPS & Lag Fix (caps particles, dust, smoke, floats, shockwaves, VFX & throttles DOM sync)
   2. 3 Story Map Special Gimmicks (zero edits needed in battle.js):
      - Map 1 (New Sea): Conqueror's Haki — Enemies 5% / Boss 15% on attack stun ALL Ally units for 5s
      - Map 2 (Leaf Village): Shadow Clone Jutsu — Defeated enemies have 5% chance to split into 2 Clones
      - Map 3 (Earth): Planet Countdown — Destroy Enemy Base in 90s (150s Boss) or Earth explodes! */

const BattleGimmicksPerf = {
  hooked: false,
  _lastDomSyncMs: 0,

  init() {
    if (this.hooked || typeof BattleModule === 'undefined') return;
    this.hooked = true;

    const bm = BattleModule;
    bm.mapGimmick = null;

    // ---------------------------------------------------------
    // 1. PERFORMANCE / LAG FIX HOOKS
    // ---------------------------------------------------------

    // Cap running foot dust particles
    if (typeof bm.spawnRunDust === 'function') {
      const origDust = bm.spawnRunDust.bind(bm);
      bm.spawnRunDust = function (x, isAlly, isBoss = false) {
        if (Array.isArray(this.runDust) && this.runDust.length >= 22) return;
        return origDust(x, isAlly, isBoss);
      };
    }

    // Cap hit sparks
    if (typeof bm.spawnSparks === 'function') {
      const origSparks = bm.spawnSparks.bind(bm);
      bm.spawnSparks = function (x, y, color, count = 6, speed = 140) {
        if (!Array.isArray(this.particles)) return origSparks(x, y, color, count, speed);
        const room = 38 - this.particles.length;
        if (room <= 0) return;
        return origSparks(x, y, color, Math.min(count, room), speed);
      };
    }

    // Cap Battle Cats smoke puffs
    if (typeof bm.spawnBattleCatsSmoke === 'function') {
      const origSmoke = bm.spawnBattleCatsSmoke.bind(bm);
      bm.spawnBattleCatsSmoke = function (x, y, scale = 1, accent = '#fef08a') {
        if (Array.isArray(this.smokePuffs) && this.smokePuffs.length >= 7) {
          this.smokePuffs.shift();
        }
        return origSmoke(x, y, scale, accent);
      };
    }

    // Cap floating damage/status texts
    if (typeof bm.addFloat === 'function') {
      const origFloat = bm.addFloat.bind(bm);
      bm.addFloat = function (x, y, text, color) {
        if (Array.isArray(this.floats) && this.floats.length >= 16) {
          this.floats.shift();
        }
        return origFloat(x, y, text, color);
      };
    }

    // Cap death soul animations
    if (typeof bm.spawnSoul === 'function') {
      const origSoul = bm.spawnSoul.bind(bm);
      bm.spawnSoul = function (ent, isAlly) {
        if (Array.isArray(this.souls) && this.souls.length >= 12) {
          this.souls.shift();
        }
        return origSoul(ent, isAlly);
      };
    }

    // Throttle ultra-fast attacker VFX (e.g. Red Stickman) & cap active VFX strips
    if (typeof bm.onUnitAttackVfx === 'function') {
      const origVfx = bm.onUnitAttackVfx.bind(bm);
      bm.onUnitAttackVfx = function (attacker, targetX, targetY, isAlly) {
        if (isAlly && attacker && attacker.rarity === 'Exclusive') {
          if (Math.random() > 0.42) return;
        }
        if (Array.isArray(this.vfxEffects) && this.vfxEffects.length >= 14) {
          const dropIdx = this.vfxEffects.findIndex(v => !v.pendingImpact);
          if (dropIdx !== -1) this.vfxEffects.splice(dropIdx, 1);
        }
        if (Array.isArray(this.shockwaves) && this.shockwaves.length >= 10) {
          this.shockwaves.shift();
        }
        return origVfx(attacker, targetX, targetY, isAlly);
      };
    }

    // Throttle DOM sync (~10 FPS max) to eliminate mobile/desktop UI stutter during heavy battles
    if (typeof bm.syncControlsDOM === 'function') {
      const origSyncDom = bm.syncControlsDOM.bind(bm);
      bm.syncControlsDOM = function (force = false) {
        const now = performance.now();
        if (!force && now - BattleGimmicksPerf._lastDomSyncMs < 95) return;
        BattleGimmicksPerf._lastDomSyncMs = now;
        return origSyncDom();
      };

      // Force immediate HUD sync when player clicks Deploy / Wallet / Speed
      ['deployUnit', 'upgradeWallet', 'toggleSpeed'].forEach(fnName => {
        if (typeof bm[fnName] === 'function') {
          const origFn = bm[fnName].bind(bm);
          bm[fnName] = function (...args) {
            const res = origFn(...args);
            BattleGimmicksPerf._lastDomSyncMs = 0;
            if (typeof this.syncControlsDOM === 'function') this.syncControlsDOM(true);
            return res;
          };
        }
      });
    }

    // ---------------------------------------------------------
    // 2. STORY MAP GIMMICK INITIALIZATION HOOKS
    // ---------------------------------------------------------

    if (typeof bm.startStoryStage === 'function') {
      const origStory = bm.startStoryStage.bind(bm);
      bm.startStoryStage = function (map, stageNum, opts = {}) {
        const res = origStory(map, stageNum, opts);
        const isBoss = (typeof StoryModule !== 'undefined' && typeof StoryModule.isBossStage === 'function')
          ? StoryModule.isBossStage(stageNum)
          : (stageNum % 10 === 0);
        const m3Limit = isBoss ? 150 : 90;

        this.mapGimmick = {
          mapId: map ? map.id : 'm1',
          hakiCd: 0,
          hakiBannerTimer: 0,
          hakiFlash: 0,
          earthTimeLeft: (map && map.id === 'm3') ? m3Limit : 0,
          earthMaxTime: m3Limit,
          earthExploded: false,
          earthFlash: 0
        };
        BattleGimmicksPerf._lastDomSyncMs = 0;
        return res;
      };
    }

    ['startLegendStage', 'startChallenge', 'startSecretMiharkStage'].forEach(fnName => {
      if (typeof bm[fnName] === 'function') {
        const origFn = bm[fnName].bind(bm);
        bm[fnName] = function (...args) {
          this.mapGimmick = null;
          BattleGimmicksPerf._lastDomSyncMs = 0;
          return origFn(...args);
        };
      }
    });

    // ---------------------------------------------------------
    // 3. BATTLE UPDATE LOOP HOOK (M1 Haki, M2 Clone, M3 Countdown)
    // ---------------------------------------------------------

    if (typeof bm.update === 'function') {
      const origUpdate = bm.update.bind(bm);
      bm.update = function (dt, rawDt) {
        const isStoryGimmick = this.battleMode === 'story' && !!this.mapGimmick;
        const mg = this.mapGimmick;
        const safeRawDt = typeof rawDt === 'number' ? rawDt : dt;

        // Snapshot enemies before tick to detect attacks (Map 1) & deaths (Map 2)
        let prevEnemies = null;
        if (isStoryGimmick && Array.isArray(this.enemies)) {
          if (mg.mapId === 'm1') {
            for (let i = 0; i < this.enemies.length; i++) {
              this.enemies[i]._gmPrevHitDone = !!this.enemies[i].atkHitDone;
            }
          } else if (mg.mapId === 'm2') {
            prevEnemies = this.enemies.slice();
          }
        }

        const res = origUpdate(dt, rawDt);

        if (!isStoryGimmick || !this.active || this.paused || this.resultState) {
          return res;
        }

        // Update gimmick timers
        if (mg.hakiCd > 0) mg.hakiCd = Math.max(0, mg.hakiCd - dt);
        if (mg.hakiBannerTimer > 0) mg.hakiBannerTimer = Math.max(0, mg.hakiBannerTimer - safeRawDt);
        if (mg.hakiFlash > 0) mg.hakiFlash = Math.max(0, mg.hakiFlash - safeRawDt);
        if (mg.earthFlash > 0) mg.earthFlash = Math.max(0, mg.earthFlash - safeRawDt);

        // MAP 1: Conqueror's Haki (5% Enemy / 15% Boss on attack -> Stun ALL allies for 5s)
        if (
          mg.mapId === 'm1' &&
          mg.hakiCd <= 0 &&
          !this.baseExplosion &&
          Array.isArray(this.allies) &&
          this.allies.length > 0 &&
          Array.isArray(this.enemies)
        ) {
          for (let i = 0; i < this.enemies.length; i++) {
            const e = this.enemies[i];
            if (!e._gmPrevHitDone && e.atkHitDone) {
              const chance = e.isBoss ? 0.15 : 0.05;
              if (Math.random() < chance) {
                BattleGimmicksPerf.triggerMap1Haki(this, e);
                break;
              }
            }
          }
        }

        // MAP 2: Shadow Clone Jutsu (5% on enemy death -> splits into 2 Clones)
        if (mg.mapId === 'm2' && prevEnemies && !this.baseExplosion) {
          for (let i = 0; i < prevEnemies.length; i++) {
            const e = prevEnemies[i];
            if (!e || e.isClone || e.hp > 0) continue;
            if (!this.enemies.includes(e)) {
              BattleGimmicksPerf.tryMap2ShadowClone(this, e);
            }
          }
        }

        // MAP 3: Earth Destruction Countdown (90s / 150s Boss -> Instant Defeat)
        if (mg.mapId === 'm3' && !mg.earthExploded && !this.baseExplosion) {
          mg.earthTimeLeft = Math.max(0, mg.earthTimeLeft - dt);
          if (mg.earthTimeLeft <= 0) {
            mg.earthExploded = true;
            mg.earthFlash = 1.0;
            this.catBaseHp = 0;
            if (typeof this.addFloat === 'function') {
              this.addFloat((this.WORLD_W || 1200) / 2, 260, '☄️ EARTH DESTROYED!', '#ef4444');
            }
            if (typeof this.triggerBaseExplosion === 'function') {
              this.triggerBaseExplosion('cat');
            }
          }
        }

        return res;
      };
    }

    // ---------------------------------------------------------
    // 4. CANVAS DRAW HOOK (Gimmick Overlays, Banners & Countdown)
    // ---------------------------------------------------------

    if (typeof bm.draw === 'function') {
      const origDraw = bm.draw.bind(bm);
      bm.draw = function () {
        const res = origDraw();
        BattleGimmicksPerf.drawOverlays(this);
        return res;
      };
    }

    console.log('[BattleGimmicksPerf] FPS Optimizer & 3 Story Map Gimmicks Ready');
  },

  triggerMap1Haki(bm, caster) {
    const mg = bm.mapGimmick;
    if (!mg) return;
    mg.hakiCd = 6.5; // Prevents infinite overlapping stunlock
    mg.hakiBannerTimer = 2.3;
    mg.hakiFlash = 0.55;

    if (Array.isArray(bm.allies)) {
      bm.allies.forEach(a => {
        if (!a || a.hp <= 0) return;
        if (!a.statuses) a.statuses = { burn: null, bleed: null, stun: 0, stunImmune: 0, slow: 0, vfxTick: 0 };
        a.statuses.stun = Math.max(a.statuses.stun || 0, 5.0);
        if (typeof bm.addFloat === 'function') {
          bm.addFloat(a.x, a.y - (a.size || 64) * 0.65, '⚡ HAKI 5s!', '#ef4444');
        }
      });
    }

    if (Array.isArray(bm.shockwaves)) {
      bm.shockwaves.push({
        x: caster.x,
        y: caster.y,
        r: 24,
        maxR: 600,
        color: '#dc2626',
        life: 0.55,
        maxLife: 0.55
      });
      bm.shockwaves.push({
        x: caster.x,
        y: caster.y,
        r: 16,
        maxR: 450,
        color: '#09090b',
        life: 0.42,
        maxLife: 0.42
      });
    }

    if (typeof bm.triggerShake === 'function') bm.triggerShake(9, 0.28);
    if (typeof SoundFX !== 'undefined') SoundFX.play('boss');
  },

  tryMap2ShadowClone(bm, deadEnemy) {
    if (!deadEnemy || deadEnemy.isClone) return;
    if (!Array.isArray(bm.enemies) || bm.enemies.length >= 18) return;
    if (Math.random() >= 0.05) return;

    if (typeof bm.spawnBattleCatsSmoke === 'function') {
      bm.spawnBattleCatsSmoke(deadEnemy.x, deadEnemy.y, 1.3, '#e2e8f0');
    }
    if (typeof bm.addFloat === 'function') {
      bm.addFloat(deadEnemy.x, deadEnemy.y - (deadEnemy.size || 64) * 0.65, '💨 SHADOW CLONE!', '#38bdf8');
    }
    if (typeof SoundFX !== 'undefined') SoundFX.play('wave');

    const cloneHp = Math.max(40, Math.round((deadEnemy.maxHp || 100) * 0.55));
    const cloneAtk = Math.max(8, Math.round((deadEnemy.atk || 15) * 0.75));
    const minX = (bm.CAT_BASE_X || 120) + 60;
    const maxX = (bm.ENEMY_BASE_X || 1080) - 45;

    [-22, 22].forEach(dx => {
      const cx = Math.max(minX, Math.min(maxX, deadEnemy.x + dx));
      bm.enemies.push({
        id: deadEnemy.id,
        name: `${deadEnemy.name} (Clone)`,
        isBoss: false,
        isClone: true,
        img: deadEnemy.img,
        sheet3x3: deadEnemy.sheet3x3,
        x: cx,
        y: deadEnemy.y,
        hp: cloneHp,
        maxHp: cloneHp,
        atk: cloneAtk,
        range: deadEnemy.range,
        waveRange: deadEnemy.waveRange || 0,
        speed: (deadEnemy.speed || 14) * 1.08,
        atkInterval: deadEnemy.atkInterval || 1.2,
        atkDuration: deadEnemy.atkDuration || 0.45,
        atkTimer: 0.4,
        atkAnimTimer: 0,
        atkHitDone: false,
        rewardYen: Math.round((deadEnemy.rewardYen || 10) * 0.35),
        size: Math.round((deadEnemy.size || 64) * 0.86),
        walkPhase: Math.random() * 6,
        dustTimer: Math.random() * 0.2,
        animState: 'run',
        kbVel: 0,
        kbAir: 0,
        kbAirVel: 0,
        hitFlash: 0,
        statuses: { burn: null, bleed: null, stun: 0, stunImmune: 0, slow: 0, vfxTick: 0 }
      });
    });
  },

  drawOverlays(bm) {
    if (!bm || bm.battleMode !== 'story' || !bm.mapGimmick) return;
    const canvas = document.getElementById('battle-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = bm.WORLD_W || canvas.width;
    const H = bm.WORLD_H || canvas.height;
    const mg = bm.mapGimmick;

    // Map 1: Conqueror's Haki Red Flash & Alert Banner
    if (mg.mapId === 'm1') {
      if (mg.hakiFlash > 0) {
        ctx.save();
        ctx.fillStyle = `rgba(220, 38, 38, ${Math.min(0.42, mg.hakiFlash * 0.72)})`;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
      if (mg.hakiBannerTimer > 0) {
        ctx.save();
        ctx.fillStyle = 'rgba(2, 6, 23, 0.86)';
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(W / 2 - 270, 62, 540, 38, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fca5a5';
        ctx.font = 'bold 16px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText("⚡ CONQUEROR'S HAKI! ALL ALLIES STUNNED (5s)!", W / 2, 81);
        ctx.restore();
      }
    }

    // Map 2: Subtle Cyan Ring under Shadow Clones
    if (mg.mapId === 'm2' && Array.isArray(bm.enemies)) {
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
      ctx.lineWidth = 2;
      for (let i = 0; i < bm.enemies.length; i++) {
        const e = bm.enemies[i];
        if (!e || !e.isClone) continue;
        ctx.beginPath();
        ctx.ellipse(e.x, (bm.GROUND_Y || 440) - 2, (e.size || 56) * 0.32, 6, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Map 3: Earth Destruction Countdown Timer & Urgent Warning
    if (mg.mapId === 'm3') {
      const secs = Math.ceil(mg.earthTimeLeft);
      const mm = String(Math.floor(secs / 60)).padStart(2, '0');
      const ss = String(secs % 60).padStart(2, '0');
      const urgent = secs <= 20;
      const pulse = urgent ? (0.7 + Math.sin((bm.elapsed || 0) * 12) * 0.3) : 1;

      if (urgent && !mg.earthExploded) {
        ctx.save();
        ctx.strokeStyle = `rgba(239, 68, 68, ${0.35 * pulse})`;
        ctx.lineWidth = 18;
        ctx.strokeRect(0, 0, W, H);
        ctx.restore();
      }

      if (mg.earthFlash > 0) {
        ctx.save();
        ctx.fillStyle = `rgba(254, 240, 138, ${Math.min(0.85, mg.earthFlash)})`;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }

      ctx.save();
      ctx.fillStyle = urgent ? 'rgba(127, 29, 29, 0.92)' : 'rgba(2, 6, 23, 0.86)';
      ctx.strokeStyle = urgent ? '#ef4444' : '#fb923c';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(W / 2 - 140, 12, 280, 38, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = urgent ? '#fef08a' : '#fdba74';
      ctx.font = 'bold 16px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`☄️ EARTH BOOM: ${mm}:${ss}`, W / 2, 31);
      ctx.restore();
    }
  }
};

window.addEventListener('DOMContentLoaded', () => {
  BattleGimmicksPerf.init();
});