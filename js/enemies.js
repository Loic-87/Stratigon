// Types d'ennemis (data-driven : ajouter un ennemi = ajouter une entrée ici).
import { drawPolygon } from './utils.js';

export const ENEMY_TYPES = {
  basic: { name: 'Basique', hp: 60, speed: 70, reward: 8, color: '#ff5c5c', shape: 'circle', radius: 12 },
  fast: { name: 'Rapide', hp: 30, speed: 135, reward: 6, color: '#ffe14d', shape: 'triangle', radius: 10 },
  tank: { name: 'Tank', hp: 220, speed: 40, reward: 18, color: '#3fae5c', shape: 'square', radius: 15 },
  blinde: {
    name: 'Blindé', hp: 150, speed: 55, reward: 14, color: '#6b7280', shape: 'octagon', radius: 14,
    armor: 8, // réduit chaque coup reçu (min 1 dégât)
  },
  regen: {
    name: 'Régénérant', hp: 90, speed: 65, reward: 12, color: '#2dd4bf', shape: 'pentagon', radius: 12,
    regenPerSecond: 6, // récupère des PV en continu s'il n'est pas achevé rapidement
  },
};

export class Enemy {
  constructor(type, path) {
    this.type = type;
    this.config = ENEMY_TYPES[type];
    this.path = path;
    this.hp = this.config.hp;
    this.maxHp = this.config.hp;
    this.speed = this.config.speed;
    this.x = path[0].x;
    this.y = path[0].y;
    this.waypointIndex = 0;
    this.distanceTraveled = 0;
    this.alive = true;
    this.rewarded = false;
    this.reachedEnd = false;
    this.slowFactor = 1;
    this.slowTimer = 0;
  }

  applySlow(factor, duration) {
    this.slowFactor = factor;
    this.slowTimer = duration;
  }

  update(dt) {
    if (this.config.regenPerSecond) {
      this.hp = Math.min(this.maxHp, this.hp + this.config.regenPerSecond * dt);
    }

    if (this.slowTimer > 0) {
      this.slowTimer -= dt;
    }
    const effectiveSpeed = this.speed * (this.slowTimer > 0 ? this.slowFactor : 1);
    let remaining = effectiveSpeed * dt;

    while (remaining > 0 && this.waypointIndex < this.path.length - 1) {
      const target = this.path[this.waypointIndex + 1];
      const dx = target.x - this.x;
      const dy = target.y - this.y;
      const segmentDist = Math.hypot(dx, dy);

      if (segmentDist <= remaining) {
        this.x = target.x;
        this.y = target.y;
        this.distanceTraveled += segmentDist;
        remaining -= segmentDist;
        this.waypointIndex++;
      } else {
        const ratio = remaining / segmentDist;
        this.x += dx * ratio;
        this.y += dy * ratio;
        this.distanceTraveled += remaining;
        remaining = 0;
      }
    }

    if (this.waypointIndex >= this.path.length - 1) {
      this.reachedEnd = true;
    }
  }

  takeDamage(amount) {
    const effectiveDamage = Math.max(1, amount - (this.config.armor || 0));
    this.hp -= effectiveDamage;
    if (this.hp <= 0) this.alive = false;
  }

  draw(ctx) {
    const { color, shape, radius } = this.config;

    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = 12;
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
    } else if (shape === 'octagon') {
      drawPolygon(ctx, this.x, this.y, radius, 8, Math.PI / 8);
    } else if (shape === 'pentagon') {
      drawPolygon(ctx, this.x, this.y, radius, 5, -Math.PI / 2);
    }
    ctx.restore();

    if (this.slowTimer > 0) {
      ctx.strokeStyle = 'rgba(90, 216, 230, 0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(this.x, this.y, radius + 4, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (this.hp < this.maxHp) {
      const barWidth = radius * 2;
      const barHeight = 4;
      const barX = this.x - radius;
      const barY = this.y - radius - 10;
      ctx.fillStyle = '#2a2a2a';
      ctx.fillRect(barX, barY, barWidth, barHeight);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(barX, barY, barWidth * (this.hp / this.maxHp), barHeight);
    }
  }
}
