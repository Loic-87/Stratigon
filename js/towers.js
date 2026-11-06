// Types de tours (data-driven : ajouter une tour = ajouter une entrée ici).
// Chaque tour a 3 niveaux : levels[0] = pose, levels[1]/[2] = amélioration vers ce niveau.
import { cellCenter } from './map.js';
import { drawPolygon } from './utils.js';
import { Projectile } from './projectiles.js';

export const TOWER_TYPES = {
  turret: {
    name: 'Tourelle', color: '#4da3ff', shape: 'square', radius: 14, projectileSpeed: 420,
    levels: [
      { cost: 50, damage: 8, range: 110, fireRate: 0.35 },
      { cost: 40, damage: 12, range: 120, fireRate: 0.3 },
      { cost: 70, damage: 18, range: 130, fireRate: 0.25 },
    ],
  },
  cannon: {
    name: 'Canon', color: '#ff9c4d', shape: 'triangle', radius: 16, projectileSpeed: 300,
    levels: [
      { cost: 120, damage: 35, range: 90, fireRate: 1.1 },
      { cost: 90, damage: 55, range: 100, fireRate: 1.0 },
      { cost: 150, damage: 80, range: 110, fireRate: 0.9 },
    ],
  },
  sniper: {
    name: 'Sniper', color: '#b06bff', shape: 'circle', radius: 14, projectileSpeed: 600,
    levels: [
      { cost: 150, damage: 50, range: 220, fireRate: 1.6 },
      { cost: 120, damage: 75, range: 240, fireRate: 1.4 },
      { cost: 200, damage: 110, range: 260, fireRate: 1.2 },
    ],
  },
  gel: {
    name: 'Gel', color: '#5ad8e6', shape: 'diamond', radius: 14, projectileSpeed: 380,
    levels: [
      { cost: 90, damage: 5, range: 100, fireRate: 0.9, effect: { slowFactor: 0.5, slowDuration: 1.5 } },
      { cost: 70, damage: 8, range: 110, fireRate: 0.8, effect: { slowFactor: 0.42, slowDuration: 1.8 } },
      { cost: 110, damage: 12, range: 120, fireRate: 0.7, effect: { slowFactor: 0.35, slowDuration: 2.2 } },
    ],
  },
  mitrailleuse: {
    name: 'Mitrailleuse', color: '#c8e65a', shape: 'hexagon', radius: 14, projectileSpeed: 500,
    levels: [
      { cost: 100, damage: 4, range: 95, fireRate: 0.12 },
      { cost: 80, damage: 6, range: 100, fireRate: 0.1 },
      { cost: 130, damage: 9, range: 110, fireRate: 0.08 },
    ],
  },
};

export class Tower {
  constructor(type, col, row) {
    this.type = type;
    this.config = TOWER_TYPES[type];
    this.col = col;
    this.row = row;
    const { x, y } = cellCenter(col, row);
    this.x = x;
    this.y = y;
    this.cooldown = 0;
    this.level = 0;
    this.totalInvested = this.stats.cost;
  }

  get stats() {
    return this.config.levels[this.level];
  }

  canUpgrade() {
    return this.level < this.config.levels.length - 1;
  }

  upgradeCost() {
    return this.canUpgrade() ? this.config.levels[this.level + 1].cost : null;
  }

  upgrade() {
    if (!this.canUpgrade()) return false;
    this.level++;
    this.totalInvested += this.stats.cost;
    return true;
  }

  sellValue() {
    return Math.floor(this.totalInvested * 0.5);
  }

  // Cible l'ennemi le plus avancé sur le chemin parmi ceux à portée.
  findTarget(enemies) {
    let best = null;
    let bestProgress = -Infinity;
    for (const enemy of enemies) {
      if (!enemy.alive) continue;
      const dist = Math.hypot(enemy.x - this.x, enemy.y - this.y);
      if (dist <= this.stats.range && enemy.distanceTraveled > bestProgress) {
        best = enemy;
        bestProgress = enemy.distanceTraveled;
      }
    }
    return best;
  }

  update(dt, enemies, onProjectileSpawned) {
    this.cooldown -= dt;
    if (this.cooldown > 0) return;

    const target = this.findTarget(enemies);
    if (!target) return;

    onProjectileSpawned(
      new Projectile(this.x, this.y, target, this.stats.damage, this.config.projectileSpeed, this.stats.effect)
    );
    this.cooldown = this.stats.fireRate;
  }

  draw(ctx) {
    const { color, shape, radius } = this.config;

    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = 16;
    ctx.fillStyle = color;

    if (shape === 'circle') {
      ctx.beginPath();
      ctx.arc(this.x, this.y, radius, 0, Math.PI * 2);
      ctx.fill();
    } else if (shape === 'square') {
      ctx.fillRect(this.x - radius, this.y - radius, radius * 2, radius * 2);
    } else if (shape === 'triangle') {
      ctx.beginPath();
      ctx.moveTo(this.x, this.y - radius);
      ctx.lineTo(this.x + radius, this.y + radius);
      ctx.lineTo(this.x - radius, this.y + radius);
      ctx.closePath();
      ctx.fill();
    } else if (shape === 'diamond') {
      drawPolygon(ctx, this.x, this.y, radius, 4, 0);
    } else if (shape === 'hexagon') {
      drawPolygon(ctx, this.x, this.y, radius, 6, Math.PI / 6);
    }
    ctx.restore();

    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(this.x, this.y, radius + 4, 0, Math.PI * 2);
    ctx.stroke();

    // Petits points au-dessus de la tour pour indiquer son niveau.
    ctx.fillStyle = '#fff';
    for (let i = 0; i <= this.level; i++) {
      ctx.beginPath();
      ctx.arc(this.x - 6 + i * 6, this.y - radius - 8, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
