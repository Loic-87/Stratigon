// Projectile tiré par une tour vers un ennemi ciblé.
export class Projectile {
  constructor(x, y, target, damage, speed, effect = null) {
    this.x = x;
    this.y = y;
    this.target = target;
    this.damage = damage;
    this.speed = speed;
    this.effect = effect;
    this.expired = false;
    this.prevX = x;
    this.prevY = y;
  }

  update(dt) {
    this.prevX = this.x;
    this.prevY = this.y;

    if (!this.target.alive) {
      this.expired = true;
      return;
    }

    const dx = this.target.x - this.x;
    const dy = this.target.y - this.y;
    const dist = Math.hypot(dx, dy);
    const step = this.speed * dt;

    if (step >= dist) {
      this.target.takeDamage(this.damage);
      if (this.effect) this.target.applySlow(this.effect.slowFactor, this.effect.slowDuration);
      this.expired = true;
    } else {
      this.x += (dx / dist) * step;
      this.y += (dy / dist) * step;
    }
  }

  draw(ctx) {
    ctx.save();
    ctx.shadowColor = '#fff8d6';
    ctx.shadowBlur = 10;

    ctx.strokeStyle = 'rgba(255, 248, 214, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(this.prevX, this.prevY);
    ctx.lineTo(this.x, this.y);
    ctx.stroke();

    ctx.fillStyle = '#fff8d6';
    ctx.beginPath();
    ctx.arc(this.x, this.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
