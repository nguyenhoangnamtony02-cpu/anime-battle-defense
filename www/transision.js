// ... existing code ...
  allies: [],
  enemies: [],
  floats: [],
  vfxList: [],
  particles: [],
  afterimages: [],
  barrageList: [],
  cooldowns: {},
  imgCache: {},
  sheetCache: {},
  skillImgCache: {},
  skillSheetCache: {},

  shakeTimer: 0,
  shakeMag: 0,
  ultimateDimTimer: 0,
  ultimateColor: '#a855f7',

  elapsed: 0,
// ... existing code ...
  getWalletCap(lv) { return 1000 + (lv - 1) * 750; },
  getWalletIncome(lv) { return 45 + (lv - 1) * 28; },
  getWalletUpgradeCost(lv) { return lv >= this.MAX_WALLET_LV ? 0 : 180 + (lv - 1) * 160; },

  // Signature Skill Choreography for ALL 45 Units (Common -> Secret)
  getSkillProfile(id) {
    const map = {
      // --- COMMON (10) ---
      u_c01: { name: 'GUM-GUM GATLING!',      mode: 'barrage',      color: '#ef4444', core: '#fef08a', mult: 1.85, hits: 14 },
      u_c02: { name: 'RASENGAN BARRAGE!',     mode: 'barrage',      color: '#38bdf8', core: '#ffffff', mult: 1.85, hits: 10 },
      u_c03: { name: 'GETSUGA TENSHO!',       mode: 'flash_slash',  color: '#06b6d4', core: '#0f172a', mult: 1.95, hits: 1 },
      u_c04: { name: 'KAMEHAMEHA!',           mode: 'aerial_blast', color: '#38bdf8', core: '#ffffff', mult: 2.00, hits: 1 },
      u_c05: { name: 'BLACK FLASH!',          mode: 'barrage',      color: '#dc2626', core: '#090d16', mult: 2.05, hits: 8 },
      u_c06: { name: 'DELAWARE SMASH!',       mode: 'barrage',      color: '#22c55e', core: '#bbf7d0', mult: 1.90, hits: 10 },
      u_c07: { name: 'HINOKAMI KAGURA!',      mode: 'flash_slash',  color: '#f97316', core: '#fef08a', mult: 1.95, hits: 1 },
      u_c08: { name: 'CHAINSAW RAMPAGE!',     mode: 'barrage',      color: '#ea580c', core: '#fef08a', mult: 1.90, hits: 12 },
      u_c09: { name: 'MUTILATION!',           mode: 'flash_slash',  color: '#8b5cf6', core: '#ffffff', mult: 1.95, hits: 1 },
      u_c10: { name: 'JAJANKEN: ROCK!',       mode: 'barrage',      color: '#facc15', core: '#ffffff', mult: 2.05, hits: 6 },

      // --- RARE (13) ---
      u_r01: { name: 'STARBURST DUAL!',       mode: 'flash_slash',  color: '#38bdf8', core: '#e0f2fe', mult: 1.95, hits: 1 },
      u_r02: { name: 'ONI GIRI!',             mode: 'flash_slash',  color: '#22c55e', core: '#ffffff', mult: 2.00, hits: 1 },
      u_r03: { name: 'CHIDORI STREAM!',       mode: 'flash_slash',  color: '#6366f1', core: '#ffffff', mult: 2.05, hits: 1 },
      u_r04: { name: 'DIABLE JAMBE!',         mode: 'barrage',      color: '#f97316', core: '#fef08a', mult: 1.95, hits: 12 },
      u_r05: { name: 'GALICK GUN!',           mode: 'aerial_blast', color: '#a855f7', core: '#f3e8ff', mult: 2.05, hits: 1 },
      u_r06: { name: 'NUE THUNDER!',          mode: 'sky_strike',   color: '#818cf8', core: '#ffffff', mult: 1.95, hits: 1 },
      u_r07: { name: 'HOWITZER IMPACT!',      mode: 'aerial_blast', color: '#f97316', core: '#fef08a', mult: 2.10, hits: 1 },
      u_r08: { name: 'BEAST FANG RUSH!',      mode: 'barrage',      color: '#38bdf8', core: '#ffffff', mult: 1.95, hits: 12 },
      u_r09: { name: 'BLOOD HAMMER!',         mode: 'sky_strike',   color: '#e11d48', core: '#fecdd3', mult: 2.05, hits: 1 },
      u_r10: { name: 'GODSPEED WHIRLWIND!',   mode: 'flash_slash',  color: '#22d3ee', core: '#ffffff', mult: 2.05, hits: 1 },
      u_r11: { name: 'ORA ORA RUSH!',         mode: 'barrage',      color: '#c084fc', core: '#facc15', mult: 2.05, hits: 16 },
      u_r12: { name: 'TITAN STRIKE!',         mode: 'barrage',      color: '#f59e0b', core: '#ffffff', mult: 2.00, hits: 8 },
      u_r13: { name: 'KAGUNE FLURRY!',        mode: 'barrage',      color: '#ef4444', core: '#1e1b4b', mult: 1.95, hits: 11 },

      // --- EPIC (11) ---
      u_e01: { name: 'SPECIAL BEAM CANNON!',  mode: 'aerial_blast', color: '#d946ef', core: '#fef08a', mult: 2.15, hits: 1 },
      u_e02: { name: 'LIGHTNING BLADE!',      mode: 'flash_slash',  color: '#38bdf8', core: '#ffffff', mult: 2.15, hits: 1 },
      u_e03: { name: 'FLAME EMPEROR!',        mode: 'aerial_blast', color: '#f97316', core: '#fef08a', mult: 2.20, hits: 1 },
      u_e04: { name: 'DARK SHADOW ABYSS!',    mode: 'aerial_blast', color: '#6366f1', core: '#090d16', mult: 2.10, hits: 1 },
      u_e05: { name: 'BLADE STORM!',          mode: 'flash_slash',  color: '#e2e8f0', core: '#38bdf8', mult: 2.15, hits: 1 },
      u_e06: { name: 'THUNDERCLAP & FLASH!',  mode: 'flash_slash',  color: '#facc15', core: '#ffffff', mult: 2.25, hits: 1 },
      u_e07: { name: 'CRYSTAL WING VOLLEY!',  mode: 'aerial_blast', color: '#f43f5e', core: '#fecdd3', mult: 2.10, hits: 1 },
    record.src = `assets/${folder}/${entity.id}.png`;
    this.imgCache[key] = record;
    return record;
  },

  // Automatically checks for a 4-frame horizontal sprite sheet: assets/{folder}/{id}_sheet.png
  preloadSheet(entity, category) {
    const key = `${category}_${entity.id}`;
    if (this.sheetCache[key]) return this.sheetCache[key];

    const folder = category === 'boss' ? 'bosses' : category === 'enemy' ? 'enemies' : 'units';
    const record = { img: new Image(), ready: false, frames: 4 };
    record.img.onload = () => {
      if (record.img.naturalWidth >= record.img.naturalHeight * 2) {
        record.ready = true;
      }
    };
    record.img.onerror = () => {
      record.ready = false;
    };
    record.img.src = `assets/${folder}/${entity.id}_sheet.png`;
    this.sheetCache[key] = record;
    return record;
  },

  // Method 1 Loader: Checks for single custom Skill Pose PNG (assets/{folder}/{id}_skill.png)
  preloadSkillImage(entity, category) {
    const key = `${category}_${entity.id}`;
    if (this.skillImgCache[key]) return this.skillImgCache[key];

    const folder = category === 'boss' ? 'bosses' : category === 'enemy' ? 'enemies' : 'units';
    const record = { img: new Image(), ready: false };
    record.img.onload = () => {
      if (record.img.naturalWidth > 0) record.ready = true;
    };
    record.img.onerror = () => {
      record.ready = false;
    };
    record.img.src = `assets/${folder}/${entity.id}_skill.png`;
    this.skillImgCache[key] = record;
    return record;
  },

  // Multi-Frame Skill Sheet Loader: Auto-detects frame count from width/height (assets/{folder}/{id}_skill_sheet.png)
  preloadSkillSheet(entity, category) {
    const key = `${category}_${entity.id}`;
    if (this.skillSheetCache[key]) return this.skillSheetCache[key];

    const folder = category === 'boss' ? 'bosses' : category === 'enemy' ? 'enemies' : 'units';
    const record = { img: new Image(), ready: false, frames: 1 };
    record.img.onload = () => {
      const w = record.img.naturalWidth;
      const h = record.img.naturalHeight;
      if (w >= h * 1.8 && h > 0) {
        record.frames = Math.max(2, Math.round(w / h));
        record.ready = true;
      }
    };
    record.img.onerror = () => {
      record.ready = false;
    };
    record.img.src = `assets/${folder}/${entity.id}_skill_sheet.png`;
    this.skillSheetCache[key] = record;
    return record;
  },

  startStoryStage(map, stageNum) {
// ... existing code ...
    this.allies = [];
    this.enemies = [];
    this.floats = [];
    this.vfxList = [];
    this.particles = [];
    this.afterimages = [];
    this.barrageList = [];
    this.cooldowns = {};
    this.shakeTimer = 0;
    this.shakeMag = 0;
    this.ultimateDimTimer = 0;

    this.elapsed = 0;
    this.spawnTimer = 1.2;
    this.bossSpawned = false;
    this.bossBannerTimer = 0;
    this.bossEntity = isBoss ? DataHelper.getBoss(map.bosses[stageNum]) : null;
    this.stageScale = scale;

    PlayerState.deck.forEach(uid => {
      const inv = PlayerState.inventory.find(i => i.uid === uid);
      if (inv) {
        const u = DataHelper.getUnit(inv.unitId);
        this.preloadImage(u, 'unit');
        this.preloadSheet(u, 'unit');
        this.preloadSkillImage(u, 'unit');
        this.preloadSkillSheet(u, 'unit');
      }
    });
    ENEMY_LIST.filter(e => e.map === map.name).forEach(e => {
// ... existing code ...
    this.allies.push({
      uid: inv.uid,
      unitId: base.id,
      name: base.name,
      rarity: base.rarity,
      traitId: inv.traitId,
      trait,
      vfx: this.getVfxProfile(base.id, false),
      skill: this.getSkillProfile(base.id),
      img: this.preloadImage(base, 'unit'),
      sheet: this.preloadSheet(base, 'unit'),
      skillImg: this.preloadSkillImage(base, 'unit'),
      skillSheet: this.preloadSkillSheet(base, 'unit'),
      x: this.CAT_BASE_X + 38,
      y: this.GROUND_Y - sz / 2 + 6,
      flyY: 0,
      hp: stats.hp,
      maxHp: stats.hp,
      atk: stats.atk,
      range: Math.max(52, stats.range * 0.78),
      speed: stats.speed * 3.3,
      atkInterval: 1.05,
      atkTimer: 0.25,
      type: stats.type,
      size: sz,
      walkPhase: Math.random() * 6,
      animState: 'run',
      atkAnimTimer: 0,
      skillCharge: 0,
      skillMaxCharge: 3,
      skillTimer: 0,
      skillMaxTimer: 0.65,
      skillTargetX: 0,
      skillTargetY: 0,
      skillFired: false,
      barrageSpawnTimer: 0,
      lunge: 0,
      kbVel: 0,
      hitFlash: 0
    });

    this.syncControlsDOM();
  },
// ... existing code ...
  spawnAttackVfx(attacker, targetX, targetY, isAlly) {
    const prof = attacker.vfx || { style: 'punch', color: '#38bdf8', core: '#ffffff', heavy: false };
    this.vfxList.push({
      style: prof.style,
      sx: attacker.x + (isAlly ? 24 : -24),
      sy: attacker.y - (attacker.flyY || 0) - 6,
      tx: targetX,
      ty: targetY,
      color: prof.color,
      core: prof.core,
      isAlly,
      heavy: prof.heavy || attacker.type === 'AoE',
      life: prof.style === 'beam' ? 0.30 : 0.24,
      maxLife: prof.style === 'beam' ? 0.30 : 0.24
    });

    this.spawnSparks(targetX, targetY, prof.color, prof.heavy ? 12 : 6, prof.heavy ? 210 : 140);
    if (prof.heavy) {
      this.triggerShake(attacker.rarity === 'Secret' || attacker.isBoss ? 9 : 5, 0.16);
    }
  },

  // Triggers Signature Skill Choreography (Method 1) for any of the 45 units
  triggerUnitSkill(a, targets, hitEnemyBase) {
    const sk = a.skill;
    a.skillCharge = 0;
    a.skillMaxTimer = sk.mode === 'aerial_blast' ? 0.72 : 0.60;
    a.skillTimer = a.skillMaxTimer;
    a.skillFired = false;
    a.barrageSpawnTimer = 0;

    const frontTarget = targets.length > 0
      ? targets.reduce((p, c) => (p.x < c.x ? p : c))
      : null;

    a.skillTargetX = frontTarget ? frontTarget.x : this.ENEMY_BASE_X - 24;
    a.skillTargetY = frontTarget ? frontTarget.y : this.GROUND_Y - 64;

    // Floating Signature Skill Callout Banner above the unit
    this.addFloat(a.x, a.y - a.size * 0.65 - 26, sk.name, sk.color);
    this.spawnSparks(a.x, a.y - 10, sk.color, 16, 220);

    if (sk.dimSky) {
      this.ultimateDimTimer = 0.68;
      this.ultimateColor = sk.color;
    }

    // Flash-slash blinks across enemies immediately with multiple afterimages
    if (sk.mode === 'flash_slash') {
      for (let i = 0; i < 4; i++) {
        this.afterimages.push({
          x: a.x + ((a.skillTargetX - a.x) * (i + 1)) / 4,
          y: a.y - (i % 2) * 14,
          size: a.size,
          isAlly: true,
          img: a.img,
          sheet: a.sheet,
          frameIdx: 3,
          life: 0.34,
          maxLife: 0.34
        });
      }
      this.executeSkillImpact(a);
    }
  },

  // Applies the big Signature Skill damage & giant VFX blast
  executeSkillImpact(a) {
    if (a.skillFired) return;
    a.skillFired = true;

    const sk = a.skill;
    const cap = this.getWalletCap(this.walletLv);
    const skillDmg = Math.round(a.atk * (sk.mult || 2.0));
    const splashRadius = sk.mode === 'aerial_blast' || sk.mode === 'sky_strike' ? 140 : 105;

    // Spawn giant Signature Skill VFX
    this.vfxList.push({
      style: sk.mode === 'aerial_blast' ? 'mega_beam' : sk.mode === 'sky_strike' ? 'mega_sky' : sk.mode === 'flash_slash' ? 'mega_slash' : 'mega_smash',
      sx: a.x + 28,
      sy: a.y - (a.flyY || 0) - 10,
      tx: a.skillTargetX,
      ty: a.skillTargetY,
      color: sk.color,
      core: sk.core,
      isAlly: true,
      heavy: true,
      life: 0.42,
      maxLife: 0.42
    });

    this.spawnSparks(a.skillTargetX, a.skillTargetY, sk.color, 24, 280);
    this.spawnSparks(a.skillTargetX, a.skillTargetY, sk.core, 12, 200);
    this.triggerShake(sk.dimSky ? 13 : 8, 0.24);

    // Hit all enemies in skill splash zone
    const hitEnemies = this.enemies.filter(e => e.hp > 0 && Math.abs(e.x - a.skillTargetX) <= splashRadius);
    if (hitEnemies.length > 0) {
      hitEnemies.forEach(e => {
        e.hp -= skillDmg;
        e.hitFlash = 0.20;
        if (!e.isBoss) {
          e.kbVel = Math.max(e.kbVel, 220);
        }
        this.addFloat(e.x, e.y - 54, `-${skillDmg.toLocaleString()}!`, sk.color);
        if (e.hp <= 0) {
          const gain = Math.round(e.rewardYen * (a.trait.yenMult || 1));
          this.battleYen = Math.min(cap, this.battleYen + gain);
          this.addFloat(e.x, e.y - 76, `+¥${gain}`, '#4ade80');
          this.spawnSparks(e.x, e.y, e.isBoss ? '#facc15' : sk.color, e.isBoss ? 28 : 14, 240);
        }
      });
    } else if ((this.ENEMY_BASE_X - a.x) <= a.range + 60) {
      this.enemyBaseHp = Math.max(0, this.enemyBaseHp - skillDmg);
      this.addFloat(this.ENEMY_BASE_X, this.GROUND_Y - 140, `-${skillDmg.toLocaleString()}!`, sk.color);
    }
  },

  addFloat(x, y, text, color) {
// ... existing code ...
  update(dt) {
    this.elapsed += dt;
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    if (this.ultimateDimTimer > 0) this.ultimateDimTimer = Math.max(0, this.ultimateDimTimer - dt);

    const cap = this.getWalletCap(this.walletLv);
// ... existing code ...
    // Update Allies
    for (const a of this.allies) {
      a.y = this.GROUND_Y - a.size / 2 + 6;
      if (a.hitFlash > 0) a.hitFlash -= dt;
      if (a.atkAnimTimer > 0) a.atkAnimTimer = Math.max(0, a.atkAnimTimer - dt);
      if (a.lunge > 0) a.lunge = Math.max(0, a.lunge - dt * 5.2);

      // Update active Signature Skill Choreography
      if (a.skillTimer > 0) {
        a.skillTimer = Math.max(0, a.skillTimer - dt);
        const progress = 1 - a.skillTimer / a.skillMaxTimer;
        const mode = a.skill.mode;

        if (mode === 'aerial_blast') {
          // Ascend smoothly into sky, charge sphere, then fire beam/orb at 48% progress
          const targetLift = a.skill.dimSky ? 88 : 62;
          a.flyY = Math.sin(Math.min(1, progress * 1.15) * Math.PI) * targetLift;
          if (progress >= 0.48 && !a.skillFired) {
            this.executeSkillImpact(a);
          }
        } else if (mode === 'sky_strike') {
          a.flyY = Math.sin(progress * Math.PI) * 52;
          if (progress >= 0.42 && !a.skillFired) {
            this.executeSkillImpact(a);
          }
        } else if (mode === 'barrage') {
          a.flyY = 6;
          a.lunge = 1.15;
          a.barrageSpawnTimer -= dt;
          if (a.barrageSpawnTimer <= 0 && progress < 0.82) {
            a.barrageSpawnTimer = 0.042;
            const spreadY = (Math.random() - 0.5) * 44;
            this.barrageList.push({
              x: a.x + 28,
              y: a.y + spreadY,
              vx: 640 + Math.random() * 180,
              vy: spreadY * 0.6,
              color: a.skill.color,
              core: a.skill.core,
              size: 11 + Math.random() * 6,
              life: 0.24,
              maxLife: 0.24
            });
          }
          if (progress >= 0.55 && !a.skillFired) {
            this.executeSkillImpact(a);
          }
        } else {
          a.flyY = 0;
        }
      } else {
        a.flyY = Math.max(0, (a.flyY || 0) - 240 * dt);
      }

      // Knockback physics
      if (Math.abs(a.kbVel) > 4) {
        a.x = Math.max(this.CAT_BASE_X + 20, a.x + a.kbVel * dt);
        a.kbVel *= Math.pow(0.04, dt);
      }

      const targets = this.enemies.filter(e => e.hp > 0 && e.x >= a.x - 15 && e.x - a.x <= a.range);
      const hitEnemyBase = (this.ENEMY_BASE_X - a.x) <= a.range + 26;

      if (a.skillTimer > 0) {
        a.animState = 'skill';
      } else if (targets.length > 0 || hitEnemyBase) {
        a.atkTimer -= dt;
        if (a.atkAnimTimer > 0) {
          a.animState = 'attack';
        } else if (a.atkTimer <= 0.18) {
          a.animState = 'windup';
        } else {
          a.animState = 'idle';
        }

        if (a.atkTimer <= 0) {
          a.atkTimer = a.atkInterval;
          a.atkAnimTimer = 0.28;
          a.animState = 'attack';
          a.lunge = 1;
          a.skillCharge += 1;

          // Trigger Signature Skill when gauge reaches 3 hits!
          if (a.skillCharge >= a.skillMaxCharge) {
            this.triggerUnitSkill(a, targets, hitEnemyBase);
            continue;
          }

          if (a.vfx.style === 'slash' || a.vfx.heavy) this.spawnAfterimage(a, true);

          if (targets.length > 0) {
            const hitList = a.type === 'AoE' ? targets : [targets.reduce((p, c) => (p.x < c.x ? p : c))];
            const mainT = hitList[0];
            this.spawnAttackVfx(a, mainT.x, mainT.y, true);

            hitList.forEach(e => {
              e.hp -= a.atk;
              e.hitFlash = 0.14;
              if (!e.isBoss && (a.vfx.heavy || a.atk > e.maxHp * 0.28)) {
                e.kbVel = Math.max(e.kbVel, 140);
              }
              this.addFloat(e.x, e.y - 46, `-${a.atk}`, '#fef08a');
              if (e.hp <= 0) {
                const gain = Math.round(e.rewardYen * (a.trait.yenMult || 1));
                this.battleYen = Math.min(cap, this.battleYen + gain);
                this.addFloat(e.x, e.y - 68, `+¥${gain}`, '#4ade80');
                this.spawnSparks(e.x, e.y, e.isBoss ? '#facc15' : '#fb923c', e.isBoss ? 24 : 12, 220);
              }
            });
          } else if (hitEnemyBase) {
            this.enemyBaseHp = Math.max(0, this.enemyBaseHp - a.atk);
            this.spawnAttackVfx(a, this.ENEMY_BASE_X - 16, this.GROUND_Y - 64, true);
            this.addFloat(this.ENEMY_BASE_X, this.GROUND_Y - 130, `-${a.atk}`, '#fb923c');
          }
        }
      } else {
        a.animState = 'run';
        a.x += a.speed * dt;
// ... existing code ...
    // Update VFX, Particles, Afterimages & Floating Numbers
    this.floats.forEach(f => { f.y -= 36 * dt; f.life -= dt; });
    this.floats = this.floats.filter(f => f.life > 0);

    this.vfxList.forEach(v => { v.life -= dt; });
    this.vfxList = this.vfxList.filter(v => v.life > 0);

    this.afterimages.forEach(g => { g.life -= dt; });
    this.afterimages = this.afterimages.filter(g => g.life > 0);

    this.barrageList.forEach(b => {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
    });
    this.barrageList = this.barrageList.filter(b => b.life > 0);

    this.particles.forEach(p => {
// ... existing code ...
    ctx.fillStyle = this.map.accent;
    ctx.fillRect(-16, this.GROUND_Y, W + 32, 6);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(-16, this.GROUND_Y + 6, W + 32, 4);

    // Ultimate Sky Dimming for Mythical & Secret Signature Skills
    if (this.ultimateDimTimer > 0) {
      const dimAlpha = Math.min(0.56, (this.ultimateDimTimer / 0.68) * 0.65);
      ctx.fillStyle = `rgba(2, 6, 23, ${dimAlpha})`;
      ctx.fillRect(-16, -16, W + 32, H + 32);
    }

    // 3. BASES
    this.drawBase(ctx, this.CAT_BASE_X, this.GROUND_Y, this.catBaseHp, this.catBaseMaxHp, '#38bdf8', 'CAT BASE', true);
    this.drawBase(ctx, this.ENEMY_BASE_X, this.GROUND_Y, this.enemyBaseHp, this.enemyBaseMaxHp, '#ef4444', 'ENEMY BASE', false);

    // 4. DASH AFTERIMAGES
// ... existing code ...
    // 5. FIGHTERS
    this.allies.forEach(a => this.drawFighter(ctx, a, true));
    this.enemies.forEach(e => this.drawFighter(ctx, e, false));

    // 5B. RAPID BARRAGE PHANTOM FISTS / CLONES
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    this.barrageList.forEach(b => {
      const a = Math.max(0, b.life / b.maxLife);
      ctx.globalAlpha = a * 0.9;
      ctx.fillStyle = b.color;
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.ellipse(b.x, b.y, b.size * 1.4, b.size * 0.75, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = b.core;
      ctx.beginPath();
      ctx.arc(b.x + b.size * 0.45, b.y, b.size * 0.45, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // 6. ANIME ATTACK VFX
    this.vfxList.forEach(v => this.drawVfx(ctx, v));
// ... existing code ...
    } else if (v.style === 'mega_beam') {
      // Giant Aerial Signature Beam / Destruction Sphere Blast
      const thickness = 44 * (1 - t * 0.55);
      ctx.strokeStyle = v.color;
      ctx.lineWidth = thickness;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(v.sx, v.sy);
      ctx.lineTo(v.tx, v.ty);
      ctx.stroke();

      ctx.strokeStyle = v.core;
      ctx.lineWidth = thickness * 0.45;
      ctx.beginPath();
      ctx.moveTo(v.sx, v.sy);
      ctx.lineTo(v.tx, v.ty);
      ctx.stroke();

      const blastR = 88 * (0.45 + t * 0.85);
      ctx.fillStyle = v.color;
      ctx.beginPath();
      ctx.arc(v.tx, v.ty, blastR, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = v.core;
      ctx.lineWidth = 5 * (1 - t * 0.7);
      ctx.beginPath();
      ctx.arc(v.tx, v.ty, blastR * 1.25, 0, Math.PI * 2);
      ctx.stroke();
    } else if (v.style === 'mega_sky') {
      // Giant Sky Pillar (El Thor / Amaterasu / Ice Pillar / Blood Hammer)
      const pillarW = 64 * (1 - t * 0.5);
      const grad = ctx.createLinearGradient(v.tx, 0, v.tx, this.GROUND_Y);
      grad.addColorStop(0, v.core);
      grad.addColorStop(0.5, v.color);
      grad.addColorStop(1, v.core);
      ctx.fillStyle = grad;
      ctx.fillRect(v.tx - pillarW / 2, 0, pillarW, this.GROUND_Y);

      ctx.strokeStyle = v.core;
      ctx.lineWidth = 6 * (1 - t * 0.6);
      ctx.beginPath();
      ctx.ellipse(v.tx, this.GROUND_Y, 95 * (0.4 + t * 0.8), 22 * (0.4 + t * 0.8), 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (v.style === 'mega_slash') {
      // Triple Crossing Anime Crescent Slashes
      ctx.translate(v.tx, v.ty);
      const r = 82 * (0.7 + t * 0.45);
      [-0.45, 0.45, 0].forEach((ang, idx) => {
        ctx.save();
        ctx.rotate(ang);
        ctx.strokeStyle = idx === 2 ? v.core : v.color;
        ctx.lineWidth = (idx === 2 ? 8 : 14) * (1 - t * 0.65);
        ctx.beginPath();
        ctx.moveTo(-r, -r * 0.55);
        ctx.quadraticCurveTo(0, 0, r, r * 0.55);
        ctx.stroke();
        ctx.restore();
      });
    } else if (v.style === 'mega_smash') {
      // Giant Barrage Finisher Shockwave Rings
      const r = 86 * (0.45 + t * 0.85);
      ctx.strokeStyle = v.color;
      ctx.lineWidth = 10 * (1 - t * 0.7);
      ctx.beginPath();
      ctx.arc(v.tx, v.ty, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = v.core;
      ctx.lineWidth = 5 * (1 - t * 0.7);
      ctx.beginPath();
      ctx.arc(v.tx, v.ty, r * 0.65, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // Anime Punch / Shockwave Impact
// ... existing code ...
    const isMoving = f.animState === 'run';
    const isWindup = f.animState === 'windup';
    const isAttack = f.animState === 'attack';
    const isSkill = f.animState === 'skill';

    const hop = isMoving ? Math.abs(Math.sin(f.walkPhase)) : 0;
    const bob = hasSheet ? hop * 3 : 0;

    // Anticipation pull-back on windup, sharp lunge on attack/skill
    const pullBack = isWindup ? -10 : 0;
    const lungeDist = (isAttack || isSkill) ? f.lunge * 22 : 0;
    const offsetX = (isAlly ? 1 : -1) * (pullBack + lungeDist);
    // Draw multi-frame *_skill_sheet.png if available, else *_skill.png with anime transition juice, else 4-frame sheet, else smooth spine-bend PNG
    const hasSkillSheet = isSkill && f.skillSheet && f.skillSheet.ready;
    const hasSkillImg = isSkill && f.skillImg && f.skillImg.ready;
    const skillProgress = isSkill
      ? Math.min(0.999, Math.max(0, 1 - (f.skillTimer / (f.skillMaxTimer || 0.65))))
      : 0;

    ctx.save();
    ctx.translate(drawX, drawY);
    ctx.scale(isAlly ? 1 : -1, 1);

    if (hasSkillSheet) {
      // Multi-frame horizontal sprite sheet (auto-detected frame count: 2, 3, 4, 6, 8...)
      const frameIdx = Math.min(f.skillSheet.frames - 1, Math.floor(skillProgress * f.skillSheet.frames));
      const fw = f.skillSheet.img.naturalWidth / f.skillSheet.frames;
      const fh = f.skillSheet.img.naturalHeight;
      const pop = 1.08 + Math.sin(skillProgress * Math.PI) * 0.12;
      const sSize = f.size * pop;
      const sHalf = sSize / 2;
      ctx.drawImage(f.skillSheet.img, frameIdx * fw, 0, fw, fh, -sHalf, -sHalf, sSize, sSize);
    } else if (isSkill) {
      // Smooth Anime Transition Juice (eliminates 1-FPS snap when using single-pose *_skill.png or static sprite):
      // 0%..18%: Anticipation crouch squash -> 18%..27%: White flash cut-in -> 27%..100%: Elastic pop + energy vibration
      if (skillProgress < 0.18) {
        const t = skillProgress / 0.18;
        ctx.translate(0, half * 0.16 * t);
        ctx.rotate(-0.15 * t);
        ctx.scale(1 + 0.18 * t, 1 - 0.22 * t);
        if (f.img && f.img.complete && f.img.naturalWidth > 0) {
          ctx.drawImage(f.img, -half, -half, f.size, f.size);
        }
      } else {
        const sinceSwap = skillProgress - 0.18;
        const elastic = 1.14 + Math.exp(-sinceSwap * 13) * 0.26;
        const vibX = Math.sin(this.elapsed * 58) * 2.2 * (1 - skillProgress);
        const vibY = Math.cos(this.elapsed * 46) * 1.6 * (1 - skillProgress);
        const sSize = f.size * elastic;
        const sHalf = sSize / 2;

        ctx.translate(vibX, vibY);
        const activeImg = hasSkillImg ? f.skillImg.img : f.img;
        if (activeImg && activeImg.complete && activeImg.naturalWidth > 0) {
          ctx.drawImage(activeImg, -sHalf, -sHalf, sSize, sSize);
        }

        // 2-frame anime impact flash right on the pose transition
        if (skillProgress < 0.27) {
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 0.72;
          if (activeImg && activeImg.complete && activeImg.naturalWidth > 0) {
            ctx.drawImage(activeImg, -sHalf, -sHalf, sSize, sSize);
          }
          ctx.globalAlpha = 1;
          ctx.globalCompositeOperation = 'source-over';
        }
      }
    } else if (hasSheet) {
      let frameIdx = 0;
      if (isAttack) frameIdx = 3;
      else if (isWindup) frameIdx = 2;
      else if (isMoving) frameIdx = Math.floor(f.walkPhase / 2.2) % 2;
      else frameIdx = 0;

      const fw = f.sheet.img.naturalWidth / f.sheet.frames;
      const fh = f.sheet.img.naturalHeight;
      ctx.drawImage(f.sheet.img, frameIdx * fw, 0, fw, fh, -half, -half, f.size, f.size);
    } else if (f.img && f.img.complete && f.img.naturalWidth > 0) {
      this.drawSmoothAnimeSprite(ctx, f.img, f, half);
    }
    ctx.restore();
// ... existing code ...
    const pct = Math.max(0, f.hp / f.maxHp);
    const barW = f.isBoss ? 104 : 60;
    ctx.fillStyle = '#020617';
    ctx.fillRect(drawX - barW / 2, drawY - half - 12, barW, 6);
    ctx.fillStyle = isAlly ? '#4ade80' : (f.isBoss ? '#facc15' : '#f87171');
    ctx.fillRect(drawX - barW / 2 + 1, drawY - half - 11, (barW - 2) * pct, 4);

    // 3-Pip Signature Skill Charge Gauge right below HP bar for Allies
    if (isAlly && f.skillMaxCharge) {
      const pipW = (barW - 4) / f.skillMaxCharge;
      for (let i = 0; i < f.skillMaxCharge; i++) {
        const filled = i < (f.skillCharge || 0) || f.skillTimer > 0;
        ctx.fillStyle = filled ? (f.skill?.color || '#38bdf8') : 'rgba(15, 23, 42, 0.85)';
        ctx.fillRect(drawX - barW / 2 + i * (pipW + 2), drawY - half - 5, pipW, 3);
      }
    }
  },
// ... existing code ...