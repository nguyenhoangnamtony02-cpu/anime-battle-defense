/* File: battle.js
   Fullscreen Edge-to-Edge 2D Battle Gameplay (The Battle Cats style)
   - Full viewport canvas: Sky HUD (Menu w/ Warning, Stage, 2x Speed, Yen) & Underground Controls (Wallet + 5 Units)
   - Cat Cannon & Sniper Cat removed
   - Synced with Google Sheet enemies & bosses */

const BattleModule = {
  active: false,
  paused: false,
  rafId: null,
  lastTime: 0,

  map: null,
  stageNum: 1,
  result: null,
  rewardSummary: null,

  WORLD_W: 1280,
  WORLD_H: 720,
  GROUND_Y: 540,
  CAT_BASE_X: 110,
  ENEMY_BASE_X: 1170,

  catBaseHp: 3000,
  catBaseMaxHp: 3000,
  enemyBaseHp: 3000,
  enemyBaseMaxHp: 3000,

  battleYen: 200,
  walletLv: 1,
  MAX_WALLET_LV: 8,

  speed2x: false,

  allies: [],
  enemies: [],
  floats: [],
  slashes: [],
  cooldowns: {},
  imgCache: {},

  elapsed: 0,
  spawnTimer: 1.5,
  bossSpawned: false,
  bossBannerTimer: 0,
  bossEntity: null,

  canvas: null,
  ctx: null,
  uiSyncTimer: 0,
  resizeHandler: null,

  getWalletCap(lv) { return 1000 + (lv - 1) * 750; },
  getWalletIncome(lv) { return 45 + (lv - 1) * 28; },
  getWalletUpgradeCost(lv) { return lv >= this.MAX_WALLET_LV ? 0 : 180 + (lv - 1) * 160; },

  preloadImage(entity, category) {
    const key = `${category}_${entity.id}`;
    if (this.imgCache[key]) return this.imgCache[key];

    const img = new Image();
    img.onerror = () => {
      img.onerror = null;
      img.src = AvatarHelper.buildSVG(entity, category);
    };
    img.src = AvatarHelper.getAssetPath(entity, category);
    this.imgCache[key] = img;
    return img;
  },

  startStoryStage(map, stageNum) {
    this.stop();
    this.map = map;
    this.stageNum = stageNum;
    this.result = null;
    this.paused = false;
    this.rewardSummary = null;

    const mapIdx = map.id === 'm1' ? 0 : map.id === 'm2' ? 1 : 2;
    const scale = 1 + mapIdx * 2.2 + (stageNum - 1) * 0.14;

    this.catBaseMaxHp = 3500 + mapIdx * 1500;
    this.catBaseHp = this.catBaseMaxHp;

    const isBoss = stageNum % 10 === 0;
    this.enemyBaseMaxHp = Math.round((2200 + stageNum * 220) * (1 + mapIdx * 1.8) * (isBoss ? 1.5 : 1));
    this.enemyBaseHp = this.enemyBaseMaxHp;

    const cfg = PlayerState.battleSettings;
    this.speed2x = !!cfg.speed2x;
    this.walletLv = cfg.richCat ? this.MAX_WALLET_LV : 1;
    this.battleYen = cfg.richCat ? this.getWalletCap(this.walletLv) : 250;

    this.allies = [];
    this.enemies = [];
    this.floats = [];
    this.slashes = [];
    this.cooldowns = {};

    this.elapsed = 0;
    this.spawnTimer = 1.2;
    this.bossSpawned = false;
    this.bossBannerTimer = 0;
    this.bossEntity = isBoss ? DataHelper.getBoss(map.bosses[stageNum]) : null;
    this.stageScale = scale;

    PlayerState.deck.forEach(uid => {
      const inv = PlayerState.inventory.find(i => i.uid === uid);
      if (inv) this.preloadImage(DataHelper.getUnit(inv.unitId), 'unit');
    });
    ENEMY_LIST.filter(e => e.map === map.name).forEach(e => this.preloadImage(e, 'enemy'));
    if (this.bossEntity) this.preloadImage(this.bossEntity, 'boss');

    UI.switchTab('battle');
  },

  handleResize() {
    if (!this.canvas) return;
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const w = Math.max(640, Math.floor(rect.width));
    const h = Math.max(360, Math.floor(rect.height));
    this.canvas.width = w;
    this.canvas.height = h;
    this.WORLD_W = w;
    this.WORLD_H = h;
    // Leave bottom ~132px as the underground soil layer for Wallet + 5 Unit slots
    this.GROUND_Y = Math.max(240, h - 134);
    this.CAT_BASE_X = Math.max(84, Math.round(w * 0.09));
    this.ENEMY_BASE_X = Math.min(w - 84, Math.round(w * 0.91));
  },

  mountCanvas() {
    this.canvas = document.getElementById('battle-canvas');
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.handleResize();

    this.resizeHandler = () => this.handleResize();
    window.addEventListener('resize', this.resizeHandler);

    this.active = true;
    this.lastTime = performance.now();
    this.syncControlsDOM();
    this.loop(this.lastTime);
  },

  stop() {
    this.active = false;
    this.paused = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.resizeHandler) {
      window.removeEventListener('resize', this.resizeHandler);
      this.resizeHandler = null;
    }
  },

  // Warning modal when pressing Menu during an active battle
  openMenuWarning() {
    if (this.result) {
      this.exitToStory();
      return;
    }
    this.paused = true;
    const modal = document.getElementById('battle-menu-warning');
    if (modal) modal.classList.remove('hidden');
  },

  closeMenuWarning() {
    this.paused = false;
    this.lastTime = performance.now();
    const modal = document.getElementById('battle-menu-warning');
    if (modal) modal.classList.add('hidden');
  },

  confirmExitToLobby() {
    this.stop();
    UI.switchTab('lobby');
  },

  toggleSpeed() {
    this.speed2x = !this.speed2x;
    this.syncControlsDOM();
  },

  upgradeWallet() {
    if (this.result || this.paused || this.walletLv >= this.MAX_WALLET_LV) return;
    const cost = this.getWalletUpgradeCost(this.walletLv);
    if (this.battleYen < cost) return;
    this.battleYen -= cost;
    this.walletLv += 1;
    this.addFloat(this.CAT_BASE_X, this.GROUND_Y - 130, `WALLET LV.${this.walletLv}!`, '#facc15');
    this.syncControlsDOM();
  },

  deployUnit(uid) {
    if (this.result || this.paused) return;
    const inv = PlayerState.inventory.find(i => i.uid === uid);
    if (!inv) return;

    const base = DataHelper.getUnit(inv.unitId);
    const trait = DataHelper.getTrait(inv.traitId);
    const stats = DataHelper.getUnitStats(inv);

    if ((this.cooldowns[uid] || 0) > 0) return;
    if (trait.maxSpawn === 1 && this.allies.some(a => a.uid === uid)) return;
    if (this.battleYen < stats.cost) return;

    this.battleYen -= stats.cost;
    this.cooldowns[uid] = stats.cooldown;

    const sz = base.rarity === 'Secret' ? 84 : base.rarity === 'Mythical' ? 76 : 64;

    this.allies.push({
      uid: inv.uid,
      unitId: base.id,
      name: base.name,
      traitId: inv.traitId,
      trait,
      img: this.preloadImage(base, 'unit'),
      x: this.CAT_BASE_X + 38,
      y: this.GROUND_Y - sz / 2 + 4,
      hp: stats.hp,
      maxHp: stats.hp,
      atk: stats.atk,
      range: Math.max(52, stats.range * 0.78),
      speed: stats.speed * 3.3,
      atkInterval: 1.05,
      atkTimer: 0.2,
      type: stats.type,
      size: sz,
      walkPhase: Math.random() * 6,
      lunge: 0,
      hitFlash: 0
    });

    this.syncControlsDOM();
  },

  spawnEnemy(template, isBoss = false) {
    const list = isBoss ? PlayerState.indexData.discoveredBosses : PlayerState.indexData.discoveredEnemies;
    if (!list.includes(template.id)) list.push(template.id);

    const mult = isBoss ? (1 + (this.stageNum / 30) * 0.45) : (0.75 + this.stageNum * 0.055);
    const hp = Math.round(template.hp * mult);
    const atk = Math.round(template.atk * mult);
    const sz = isBoss ? 112 : 64;

    this.enemies.push({
      id: template.id,
      name: template.name,
      isBoss,
      img: this.preloadImage(template, isBoss ? 'boss' : 'enemy'),
      x: this.ENEMY_BASE_X - 38,
      y: this.GROUND_Y - sz / 2 + 4,
      hp,
      maxHp: hp,
      atk,
      range: Math.max(48, template.range * 0.72),
      speed: template.speed * 2.8,
      atkInterval: isBoss ? 1.35 : 1.15,
      atkTimer: 0.3,
      rewardYen: template.rewardYen,
      size: sz,
      walkPhase: Math.random() * 6,
      lunge: 0,
      hitFlash: 0
    });
  },

  addFloat(x, y, text, color) {
    this.floats.push({ x, y, text, color, life: 0.85, maxLife: 0.85 });
  },

  addSlash(x, y, color, radius = 26) {
    this.slashes.push({ x, y, color, radius, life: 0.22, maxLife: 0.22 });
  },

  loop(now) {
    if (!this.active) return;
    const rawDt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    if (!this.result && !this.paused) {
      const dt = rawDt * (this.speed2x ? 2 : 1);
      this.update(dt);
    }

    this.draw();
    this.rafId = requestAnimationFrame(t => this.loop(t));
  },

  update(dt) {
    this.elapsed += dt;

    const cap = this.getWalletCap(this.walletLv);
    this.battleYen = Math.min(cap, this.battleYen + this.getWalletIncome(this.walletLv) * dt);
    if (this.bossBannerTimer > 0) this.bossBannerTimer -= dt;

    for (const uid in this.cooldowns) {
      if (this.cooldowns[uid] > 0) this.cooldowns[uid] = Math.max(0, this.cooldowns[uid] - dt);
    }

    const mapEnemies = ENEMY_LIST.filter(e => e.map === this.map.name);
    if (this.bossEntity && !this.bossSpawned && (this.elapsed >= 5 || this.enemyBaseHp < this.enemyBaseMaxHp * 0.92)) {
      this.bossSpawned = true;
      this.bossBannerTimer = 2.6;
      this.spawnEnemy(this.bossEntity, true);
      this.allies.forEach(a => { a.x = Math.max(this.CAT_BASE_X + 25, a.x - 95); });
    }

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && mapEnemies.length > 0 && this.enemies.length < 18) {
      const unlockCount = Math.min(mapEnemies.length, Math.max(2, Math.ceil((this.stageNum / 30) * mapEnemies.length) + 1));
      const pool = mapEnemies.slice(0, unlockCount);
      this.spawnEnemy(pool[Math.floor(Math.random() * pool.length)], false);
      this.spawnTimer = Math.max(1.3, 3.6 - this.stageNum * 0.055) + Math.random() * 1.1;
    }

    // Allies
    for (const a of this.allies) {
      a.y = this.GROUND_Y - a.size / 2 + 4;
      if (a.hitFlash > 0) a.hitFlash -= dt;
      if (a.lunge > 0) a.lunge = Math.max(0, a.lunge - dt * 5);

      const targets = this.enemies.filter(e => e.hp > 0 && e.x >= a.x - 15 && e.x - a.x <= a.range);
      const hitEnemyBase = (this.ENEMY_BASE_X - a.x) <= a.range + 26;

      if (targets.length > 0 || hitEnemyBase) {
        a.atkTimer -= dt;
        if (a.atkTimer <= 0) {
          a.atkTimer = a.atkInterval;
          a.lunge = 1;
          if (targets.length > 0) {
            const hitList = a.type === 'AoE' ? targets : [targets.reduce((p, c) => (p.x < c.x ? p : c))];
            hitList.forEach(e => {
              e.hp -= a.atk;
              e.hitFlash = 0.14;
              this.addSlash(e.x, e.y, '#38bdf8', a.type === 'AoE' ? 36 : 24);
              this.addFloat(e.x, e.y - 42, `-${a.atk}`, '#fef08a');
              if (e.hp <= 0) {
                const gain = Math.round(e.rewardYen * (a.trait.yenMult || 1));
                this.battleYen = Math.min(cap, this.battleYen + gain);
                this.addFloat(e.x, e.y - 64, `+¥${gain}`, '#4ade80');
              }
            });
          } else if (hitEnemyBase) {
            this.enemyBaseHp = Math.max(0, this.enemyBaseHp - a.atk);
            this.addSlash(this.ENEMY_BASE_X - 10, this.GROUND_Y - 60, '#fb923c', 32);
            this.addFloat(this.ENEMY_BASE_X, this.GROUND_Y - 130, `-${a.atk}`, '#fb923c');
          }
        }
      } else {
        a.x += a.speed * dt;
        a.walkPhase += dt * 11;
      }
    }

    // Enemies
    for (const e of this.enemies) {
      if (e.hp <= 0) continue;
      e.y = this.GROUND_Y - e.size / 2 + 4;
      if (e.hitFlash > 0) e.hitFlash -= dt;
      if (e.lunge > 0) e.lunge = Math.max(0, e.lunge - dt * 5);

      const targets = this.allies.filter(a => a.hp > 0 && a.x <= e.x + 15 && e.x - a.x <= e.range);
      const hitCatBase = (e.x - this.CAT_BASE_X) <= e.range + 26;

      if (targets.length > 0 || hitCatBase) {
        e.atkTimer -= dt;
        if (e.atkTimer <= 0) {
          e.atkTimer = e.atkInterval;
          e.lunge = 1;
          if (targets.length > 0) {
            const hitList = e.isBoss ? targets : [targets.reduce((p, c) => (p.x > c.x ? p : c))];
            hitList.forEach(a => {
              a.hp -= e.atk;
              a.hitFlash = 0.14;
              this.addSlash(a.x, a.y, '#ef4444', e.isBoss ? 38 : 22);
              this.addFloat(a.x, a.y - 40, `-${e.atk}`, '#f87171');
            });
          } else if (hitCatBase) {
            this.catBaseHp = Math.max(0, this.catBaseHp - e.atk);
            this.addSlash(this.CAT_BASE_X + 10, this.GROUND_Y - 60, '#ef4444', 32);
            this.addFloat(this.CAT_BASE_X, this.GROUND_Y - 130, `-${e.atk}`, '#ef4444');
          }
        }
      } else {
        e.x -= e.speed * dt;
        e.walkPhase += dt * 10;
      }
    }

    this.allies = this.allies.filter(a => a.hp > 0);
    this.enemies = this.enemies.filter(e => e.hp > 0);

    this.floats.forEach(f => { f.y -= 36 * dt; f.life -= dt; });
    this.floats = this.floats.filter(f => f.life > 0);
    this.slashes.forEach(s => { s.life -= dt; });
    this.slashes = this.slashes.filter(s => s.life > 0);

    if (this.enemyBaseHp <= 0) {
      this.result = 'victory';
      this.rewardSummary = StoryModule.onBattleVictory(this.map, this.stageNum);
      this.renderEndOverlay();
    } else if (this.catBaseHp <= 0) {
      this.result = 'defeat';
      this.renderEndOverlay();
    }

    this.uiSyncTimer += dt;
    if (this.uiSyncTimer >= 0.1) {
      this.uiSyncTimer = 0;
      this.syncControlsDOM();
    }
  },

  draw() {
    if (!this.ctx || !this.canvas) return;
    const ctx = this.ctx;
    const W = this.WORLD_W;
    const H = this.WORLD_H;

    // 1. SKY GRADIENT
    const sky = ctx.createLinearGradient(0, 0, 0, this.GROUND_Y);
    if (this.map.id === 'm1') {
      sky.addColorStop(0, '#071738'); sky.addColorStop(0.6, '#133a7c'); sky.addColorStop(1, '#2563eb');
    } else if (this.map.id === 'm2') {
      sky.addColorStop(0, '#042318'); sky.addColorStop(0.6, '#0d4f32'); sky.addColorStop(1, '#16a34a');
    } else {
      sky.addColorStop(0, '#220b4c'); sky.addColorStop(0.6, '#6b21a8'); sky.addColorStop(1, '#c2410c');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, this.GROUND_Y);

    // Subtle distant clouds & hills
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.beginPath();
    ctx.arc(W * 0.22, this.GROUND_Y * 0.28, 60, 0, Math.PI * 2);
    ctx.arc(W * 0.27, this.GROUND_Y * 0.26, 46, 0, Math.PI * 2);
    ctx.arc(W * 0.72, this.GROUND_Y * 0.22, 70, 0, Math.PI * 2);
    ctx.arc(W * 0.78, this.GROUND_Y * 0.24, 52, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(2, 6, 23, 0.32)';
    ctx.beginPath();
    ctx.moveTo(0, this.GROUND_Y);
    ctx.quadraticCurveTo(W * 0.22, this.GROUND_Y - 120, W * 0.48, this.GROUND_Y);
    ctx.quadraticCurveTo(W * 0.74, this.GROUND_Y - 150, W, this.GROUND_Y);
    ctx.closePath();
    ctx.fill();

    // 2. UNDERGROUND EARTH / SOIL LAYER (Houses Wallet + Unit Deploy buttons)
    const earthGrad = ctx.createLinearGradient(0, this.GROUND_Y, 0, H);
    if (this.map.id === 'm1') {
      earthGrad.addColorStop(0, '#1e3a5f'); earthGrad.addColorStop(0.2, '#0f1f3a'); earthGrad.addColorStop(1, '#050c1b');
    } else if (this.map.id === 'm2') {
      earthGrad.addColorStop(0, '#3f2e1d'); earthGrad.addColorStop(0.2, '#271c12'); earthGrad.addColorStop(1, '#120c07');
    } else {
      earthGrad.addColorStop(0, '#4a2013'); earthGrad.addColorStop(0.2, '#2b120b'); earthGrad.addColorStop(1, '#120604');
    }
    ctx.fillStyle = earthGrad;
    ctx.fillRect(0, this.GROUND_Y, W, H - this.GROUND_Y);

    // Subtle underground stone/pebble texture
    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    for (let i = 0; i < 18; i++) {
      const rx = ((i * 137) % W);
      const ry = this.GROUND_Y + 24 + ((i * 53) % Math.max(20, H - this.GROUND_Y - 30));
      ctx.beginPath();
      ctx.ellipse(rx, ry, 18 + (i % 4) * 8, 7 + (i % 3) * 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crisp glowing grass / ground horizon strip
    ctx.fillStyle = this.map.accent;
    ctx.fillRect(0, this.GROUND_Y, W, 6);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(0, this.GROUND_Y + 6, W, 4);

    // 3. BASES
    this.drawBase(ctx, this.CAT_BASE_X, this.GROUND_Y, this.catBaseHp, this.catBaseMaxHp, '#38bdf8', 'CAT BASE', true);
    this.drawBase(ctx, this.ENEMY_BASE_X, this.GROUND_Y, this.enemyBaseHp, this.enemyBaseMaxHp, '#ef4444', 'ENEMY BASE', false);

    // 4. FIGHTERS
    this.allies.forEach(a => this.drawFighter(ctx, a, true));
    this.enemies.forEach(e => this.drawFighter(ctx, e, false));

    // 5. SLASH VFX
    this.slashes.forEach(s => {
      const a = s.life / s.maxLife;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = a;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius * (1.35 - a * 0.4), -0.8, 1.4);
      ctx.stroke();
      ctx.restore();
    });

    // 6. FLOATING DAMAGE & YEN TEXT
    ctx.font = 'bold 16px Nunito, sans-serif';
    ctx.textAlign = 'center';
    this.floats.forEach(f => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
      ctx.fillStyle = '#020617';
      ctx.fillText(f.text, f.x + 1, f.y + 1);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    });

    // 7. BOSS WARNING BANNER
    if (this.bossBannerTimer > 0 && this.bossEntity) {
      ctx.fillStyle = 'rgba(127, 29, 29, 0.9)';
      ctx.fillRect(0, this.GROUND_Y * 0.34, W, 68);
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 28px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`WARNING: BOSS ${this.bossEntity.name.toUpperCase()} APPEARED!`, W / 2, this.GROUND_Y * 0.34 + 44);
    }
  },

  drawBase(ctx, x, groundY, hp, maxHp, color, label, isCat) {
    ctx.fillStyle = isCat ? '#0f296b' : '#450a0a';
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.fillRect(x - 40, groundY - 135, 80, 135);
    ctx.strokeRect(x - 40, groundY - 135, 80, 135);

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - 38, groundY - 135); ctx.lineTo(x - 26, groundY - 162); ctx.lineTo(x - 10, groundY - 135);
    ctx.moveTo(x + 38, groundY - 135); ctx.lineTo(x + 26, groundY - 162); ctx.lineTo(x + 10, groundY - 135);
    ctx.fill();

    const pct = Math.max(0, hp / maxHp);
    ctx.fillStyle = '#020617';
    ctx.fillRect(x - 48, groundY - 184, 96, 14);
    ctx.fillStyle = color;
    ctx.fillRect(x - 46, groundY - 182, 92 * pct, 10);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.ceil(hp)} / ${maxHp}`, x, groundY - 190);
    ctx.fillText(label, x, groundY - 64);
  },

  drawFighter(ctx, f, isAlly) {
    const hop = Math.abs(Math.sin(f.walkPhase));
    const bob = hop * 7;
    const squashX = 1 + (1 - hop) * 0.08 - f.lunge * 0.06;
    const squashY = 1 - (1 - hop) * 0.08 + f.lunge * 0.08;
    const tilt = (isAlly ? 1 : -1) * (f.lunge * 0.22);
    const lungeOffset = (isAlly ? 1 : -1) * f.lunge * 16;

    const drawX = f.x + lungeOffset;
    const drawY = f.y - bob;
    const half = f.size / 2;

    // Ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.ellipse(drawX, this.GROUND_Y + 3, half * (0.76 - hop * 0.14), 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Mythical / Secret Trait Explosive Cosmetic Aura
    if (isAlly && f.trait && (f.trait.tier === 'Mythical' || f.trait.tier === 'Secret')) {
      const pulse = 1 + Math.sin(this.elapsed * 7) * 0.14;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = f.trait.color;
      ctx.lineWidth = f.trait.tier === 'Secret' ? 4.5 : 3.5;
      ctx.shadowColor = f.trait.color;
      ctx.shadowBlur = 22;
      ctx.beginPath();
      ctx.arc(drawX, drawY, (half + 6) * pulse, 0, Math.PI * 2);
      ctx.stroke();

      for (let i = 0; i < 4; i++) {
        const ang = this.elapsed * 4.5 + (i * Math.PI) / 2;
        const sx = drawX + Math.cos(ang) * (half + 10);
        const sy = drawY + Math.sin(ang) * (half + 10);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(sx, sy, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Draw Sprite with Squash & Stretch
    ctx.save();
    ctx.translate(drawX, drawY);
    ctx.rotate(tilt);
    ctx.scale((isAlly ? 1 : -1) * squashX, squashY);
    if (f.img && f.img.complete && f.img.naturalWidth > 0) {
      ctx.drawImage(f.img, -half, -half, f.size, f.size);
    }
    ctx.restore();

    if (f.hitFlash > 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath();
      ctx.arc(drawX, drawY, half * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }

    const pct = Math.max(0, f.hp / f.maxHp);
    const barW = f.isBoss ? 86 : 48;
    ctx.fillStyle = '#020617';
    ctx.fillRect(drawX - barW / 2, drawY - half - 12, barW, 6);
    ctx.fillStyle = isAlly ? '#4ade80' : (f.isBoss ? '#facc15' : '#f87171');
    ctx.fillRect(drawX - barW / 2 + 1, drawY - half - 11, (barW - 2) * pct, 4);
  },

  syncControlsDOM() {
    const yenEl = document.getElementById('battle-yen-text');
    if (yenEl) yenEl.textContent = `¥ ${Math.floor(this.battleYen).toLocaleString()} / ${this.getWalletCap(this.walletLv).toLocaleString()}`;

    const walletBtn = document.getElementById('btn-battle-wallet');
    if (walletBtn) {
      const upCost = this.getWalletUpgradeCost(this.walletLv);
      const isMax = this.walletLv >= this.MAX_WALLET_LV;
      const canBuy = !isMax && this.battleYen >= upCost;
      walletBtn.className = `w-full h-full rounded-2xl p-2 border-2 flex flex-col items-center justify-center text-center transition backdrop-blur-sm ${
        isMax ? 'bg-slate-900/80 border-amber-400/60 text-amber-300'
          : canBuy ? 'bg-amber-500/30 hover:bg-amber-500/45 border-amber-300 text-white cursor-pointer shadow-[0_0_18px_rgba(251,191,36,0.35)]'
          : 'bg-slate-950/75 border-slate-700 text-slate-500'
      }`;
      walletBtn.innerHTML = `<div class="font-game text-sm uppercase font-bold">Wallet Lv.${this.walletLv}</div><div class="text-xs font-extrabold text-amber-300 mt-0.5">${isMax ? 'MAX' : `¥${upCost}`}</div>`;
    }

    const spdBtn = document.getElementById('btn-battle-speed');
    if (spdBtn) {
      spdBtn.textContent = this.speed2x ? '2x SPEED: ON' : '2x SPEED: OFF';
      spdBtn.className = `px-3.5 py-1.5 rounded-xl text-xs font-extrabold uppercase border backdrop-blur-md transition ${
        this.speed2x
          ? 'bg-amber-500/35 text-amber-200 border-amber-300 shadow-[0_0_14px_rgba(251,191,36,0.4)]'
          : 'bg-slate-950/65 text-slate-300 hover:text-white border-slate-600/70'
      }`;
    }

    PlayerState.deck.forEach(uid => {
      const btn = document.getElementById(`battle-slot-${uid}`);
      if (!btn) return;
      const inv = PlayerState.inventory.find(i => i.uid === uid);
      if (!inv) return;
      const stats = DataHelper.getUnitStats(inv);
      const trait = DataHelper.getTrait(inv.traitId);
      const cd = this.cooldowns[uid] || 0;
      const monarchCap = trait.maxSpawn === 1 && this.allies.some(a => a.uid === uid);
      const canDeploy = cd <= 0 && !monarchCap && this.battleYen >= stats.cost;

      btn.style.opacity = canDeploy ? '1' : '0.48';
      const cdEl = document.getElementById(`battle-cd-${uid}`);
      if (cdEl) cdEl.textContent = monarchCap ? 'MAX 1' : cd > 0 ? `${cd.toFixed(1)}s` : `¥${stats.cost}`;
    });
  },

  renderEndOverlay() {
    const overlay = document.getElementById('battle-end-overlay');
    if (!overlay) return;
    const isWin = this.result === 'victory';
    const r = this.rewardSummary || { yen: 0, exp: 0, rerolls: 0 };
    const hasNext = isWin && this.stageNum < StoryModule.STAGES_PER_MAP;

    overlay.classList.remove('hidden');
    overlay.innerHTML = `
      <div class="cutscene-pop bg-slate-900 border-2 ${isWin ? 'border-amber-400' : 'border-rose-500'} rounded-3xl p-6 max-w-md w-full text-center shadow-2xl">
        <div class="font-game text-4xl font-bold italic uppercase ${isWin ? 'text-amber-300' : 'text-rose-400'}">${isWin ? 'VICTORY!' : 'DEFEAT'}</div>
        <div class="text-xs font-bold text-slate-300 mt-1 mb-4">${this.map.name} • Stage ${this.stageNum}</div>
        ${isWin ? `
          <div class="bg-slate-950 border border-slate-800 rounded-2xl p-3.5 mb-5 flex flex-wrap justify-center gap-2 text-xs font-extrabold">
            ${r.yen > 0 ? `<span class="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300">+${r.yen} YEN</span>` : ''}
            <span class="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-400">+${r.exp.toLocaleString()} EXP</span>
            ${r.rerolls > 0 ? `<span class="px-2.5 py-1 rounded-lg bg-fuchsia-500/20 text-fuchsia-300">+${r.rerolls} Trait Rerolls</span>` : ''}
          </div>
        ` : `<div class="text-xs font-bold text-slate-400 mb-5">Upgrade your units or roll stronger Traits, then try again!</div>`}
        <div class="flex items-center justify-center gap-3">
          <button onclick="BattleModule.exitToStory()" class="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-game text-xs uppercase font-bold border border-slate-600">Back to Story</button>
          ${hasNext
            ? `<button onclick="BattleModule.startStoryStage(BattleModule.map, ${this.stageNum + 1})" class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:brightness-110 text-white font-game text-xs uppercase font-bold">Next Stage (${this.stageNum + 1})</button>`
            : `<button onclick="BattleModule.startStoryStage(BattleModule.map, ${this.stageNum})" class="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-game text-xs uppercase font-bold">Play Again</button>`}
        </div>
      </div>
    `;
  },

  exitToStory() {
    this.stop();
    StageModule.activeMode = 'story';
    UI.switchTab('play', true);
  },

  render() {
    const deckButtons = PlayerState.deck.map(uid => {
      const inv = PlayerState.inventory.find(i => i.uid === uid);
      if (!inv) return '';
      const unit = DataHelper.getUnit(inv.unitId);
      const r = DataHelper.getRarity(unit.rarity);
      const stats = DataHelper.getUnitStats(inv);

      return `
        <button id="battle-slot-${uid}" onclick="BattleModule.deployUnit('${uid}')"
                class="h-full rounded-2xl bg-slate-950/80 hover:brightness-115 border-2 relative overflow-hidden flex flex-col items-center justify-center transition backdrop-blur-sm"
                style="border-color: ${r.border}">
          ${AvatarHelper.renderImg(unit, 'unit', 'w-full h-full object-contain p-1 pb-5', inv.traitId)}
          <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/95 via-slate-950/80 to-transparent px-1.5 pt-2 pb-1 flex items-center justify-between gap-1">
            <span class="text-[11px] font-extrabold text-white truncate">${unit.name}</span>
            <span id="battle-cd-${uid}" class="text-[11px] font-extrabold text-amber-300 shrink-0">¥${stats.cost}</span>
          </div>
        </button>
      `;
    }).join('');

    return `
      <div class="w-full h-full relative overflow-hidden bg-slate-950 select-none">

        <!-- FULL-BLEED BATTLE CANVAS -->
        <canvas id="battle-canvas" class="block w-full h-full"></canvas>

        <!-- SKY HUD OVERLAY (TOP): Menu button, Stage Name, Items (2x Speed / Max Lv), Battle Yen -->
        <div class="absolute top-3 inset-x-4 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div class="flex items-center gap-2.5 pointer-events-auto">
            <button onclick="BattleModule.openMenuWarning()"
                    class="px-4 py-1.5 rounded-xl bg-slate-950/75 hover:bg-rose-600/80 text-white border border-slate-500/70 hover:border-rose-300 text-xs font-extrabold uppercase tracking-wider backdrop-blur-md shadow-lg transition">
              MENU
            </button>
            <div class="px-3.5 py-1.5 rounded-xl bg-slate-950/60 border border-white/15 backdrop-blur-md font-game text-xs sm:text-sm font-bold text-white uppercase tracking-wide shadow">
              ${this.map.name} • Stage ${this.stageNum} ${this.bossEntity ? '• BOSS' : ''}
            </div>
          </div>

          <div class="flex items-center gap-2.5 pointer-events-auto">
            ${PlayerState.battleSettings.richCat ? `
              <span class="px-3 py-1.5 rounded-xl bg-emerald-500/25 border border-emerald-400/70 text-emerald-200 text-xs font-extrabold uppercase backdrop-blur-md">
                MAX LV
              </span>
            ` : ''}
            <button id="btn-battle-speed" onclick="BattleModule.toggleSpeed()"
                    class="px-3.5 py-1.5 rounded-xl text-xs font-extrabold uppercase border backdrop-blur-md">
              2x SPEED
            </button>
            <div id="battle-yen-text"
                 class="px-4 py-1.5 rounded-xl bg-slate-950/75 border-2 border-amber-400/80 font-game text-base font-bold text-amber-300 backdrop-blur-md shadow-[0_0_16px_rgba(251,191,36,0.28)]">
              ¥ ${Math.floor(this.battleYen)}
            </div>
          </div>
        </div>

        <!-- UNDERGROUND CONTROLS OVERLAY (BOTTOM): Wallet Upgrade + 5 Unit Deploy Slots -->
        <div class="absolute bottom-3 inset-x-4 z-20 h-[108px] grid grid-cols-12 gap-2.5 max-w-6xl mx-auto">
          <div class="col-span-3 sm:col-span-2">
            <button id="btn-battle-wallet" onclick="BattleModule.upgradeWallet()" class="w-full h-full rounded-2xl bg-slate-900/80 border-2 border-amber-400">
              Wallet Lv.1
            </button>
          </div>
          <div class="col-span-9 sm:col-span-10 grid grid-cols-5 gap-2.5">
            ${deckButtons}
          </div>
        </div>

        <!-- PAUSE & EXIT WARNING MODAL (When pressing MENU during battle) -->
        <div id="battle-menu-warning" class="hidden fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div class="cutscene-pop bg-slate-900 border-2 border-amber-400 rounded-3xl p-6 max-w-sm w-full text-center shadow-2xl">
            <div class="text-xs font-extrabold uppercase tracking-widest text-amber-400 mb-1">Battle Paused</div>
            <h3 class="font-game text-2xl font-bold text-white uppercase mb-2">Leave Battle?</h3>
            <p class="text-xs font-bold text-slate-300 mb-5">
              If you exit now, your current battle progress will be lost and spent Energy will not be refunded.
            </p>
            <div class="flex flex-col gap-2.5">
              <button onclick="BattleModule.closeMenuWarning()"
                      class="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-game text-sm uppercase font-bold border border-emerald-400">
                Continue Battle
              </button>
              <div class="grid grid-cols-2 gap-2.5">
                <button onclick="BattleModule.exitToStory()"
                        class="py-2.5 rounded-xl bg-amber-600/25 hover:bg-amber-600/40 text-amber-200 font-game text-xs uppercase font-bold border border-amber-400/60">
                  Back to Story
                </button>
                <button onclick="BattleModule.confirmExitToLobby()"
                        class="py-2.5 rounded-xl bg-rose-600/25 hover:bg-rose-600/40 text-rose-200 font-game text-xs uppercase font-bold border border-rose-500/60">
                  Main Menu
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- VICTORY / DEFEAT OVERLAY -->
        <div id="battle-end-overlay" class="hidden fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"></div>

      </div>
    `;
  }
};