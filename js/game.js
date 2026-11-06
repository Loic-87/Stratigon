// Orchestrateur principal : état du jeu, mise à jour et rendu.
import { GRID_COLS, GRID_ROWS, CELL_SIZE, cellCenter } from './map.js';
import { MAPS, computeBuildableGrid, PATH_CLEARANCE } from './maps.js';
import { TOWER_TYPES, Tower } from './towers.js';
import { Enemy } from './enemies.js';
import { WAVES, WaveManager } from './waves.js';

const STARTING_GOLD = 150;
const STARTING_LIVES = 20;

export class Game {
  constructor(mapId) {
    this.mapId = mapId;
    this.path = MAPS[mapId].path;
    this.buildableGrid = computeBuildableGrid(mapId);

    this.gold = STARTING_GOLD;
    this.lives = STARTING_LIVES;
    this.state = 'playing'; // 'playing' | 'gameover' | 'victory'
    this.speedMultiplier = 1;

    this.towers = [];
    this.enemies = [];
    this.projectiles = [];

    this.waveManager = new WaveManager(WAVES);
    this.selectedTowerType = null;
    this.selectedTower = null;
    this.hoverCell = null;
  }

  isCellBuildable(col, row) {
    if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return false;
    return this.buildableGrid[row][col];
  }

  towerAt(col, row) {
    return this.towers.find((t) => t.col === col && t.row === row) || null;
  }

  canPlaceTower(type, col, row) {
    if (this.state !== 'playing') return false;
    if (!this.isCellBuildable(col, row)) return false;
    if (this.towerAt(col, row)) return false;
    return this.gold >= TOWER_TYPES[type].levels[0].cost;
  }

  placeTower(type, col, row) {
    if (!this.canPlaceTower(type, col, row)) return false;
    this.gold -= TOWER_TYPES[type].levels[0].cost;
    this.towers.push(new Tower(type, col, row));
    return true;
  }

  selectTowerAt(col, row) {
    this.selectedTower = this.towerAt(col, row);
    this.selectedTowerType = null;
  }

  deselectTower() {
    this.selectedTower = null;
  }

  upgradeSelectedTower() {
    const tower = this.selectedTower;
    if (!tower || !tower.canUpgrade()) return false;
    const cost = tower.upgradeCost();
    if (this.gold < cost) return false;
    this.gold -= cost;
    tower.upgrade();
    return true;
  }

  sellSelectedTower() {
    const tower = this.selectedTower;
    if (!tower) return false;
    this.gold += tower.sellValue();
    this.towers = this.towers.filter((t) => t !== tower);
    this.selectedTower = null;
    return true;
  }

  spawnEnemy(type) {
    this.enemies.push(new Enemy(type, this.path));
  }

  startNextWave() {
    return this.waveManager.startNextWave();
  }

  isWaveInProgress() {
    return this.waveManager.spawning || this.enemies.length > 0;
  }

  update(dt) {
    if (this.state !== 'playing') return;
    const scaledDt = dt * this.speedMultiplier;

    this.waveManager.update(scaledDt, (type) => this.spawnEnemy(type));

    for (const enemy of this.enemies) enemy.update(scaledDt);
    for (const tower of this.towers) {
      tower.update(scaledDt, this.enemies, (projectile) => this.projectiles.push(projectile));
    }
    for (const projectile of this.projectiles) projectile.update(scaledDt);
    this.projectiles = this.projectiles.filter((p) => !p.expired);

    for (const enemy of this.enemies) {
      if (enemy.reachedEnd && enemy.alive) {
        enemy.alive = false;
        enemy.leaked = true;
        this.lives--;
      }
    }

    for (const enemy of this.enemies) {
      if (!enemy.alive && !enemy.rewarded) {
        if (!enemy.leaked) this.gold += enemy.config.reward;
        enemy.rewarded = true;
      }
    }
    this.enemies = this.enemies.filter((e) => e.alive);
    if (this.selectedTower && !this.towers.includes(this.selectedTower)) {
      this.selectedTower = null;
    }

    if (this.lives <= 0) {
      this.lives = 0;
      this.state = 'gameover';
      return;
    }

    const waveFullyCleared =
      this.waveManager.currentWaveNumber > 0 && !this.waveManager.spawning && this.enemies.length === 0;
    if (waveFullyCleared && !this.waveManager.hasMoreWaves()) {
      this.state = 'victory';
    }
  }

  render(ctx) {
    this.drawMap(ctx);
    this.drawPlacementPreview(ctx);
    for (const tower of this.towers) tower.draw(ctx);
    for (const enemy of this.enemies) enemy.draw(ctx);
    for (const projectile of this.projectiles) projectile.draw(ctx);
    this.drawSelectedTowerRange(ctx);
  }

  drawMap(ctx) {
    ctx.fillStyle = '#05030d';
    ctx.fillRect(0, 0, GRID_COLS * CELL_SIZE, GRID_ROWS * CELL_SIZE);

    ctx.strokeStyle = 'rgba(34, 211, 238, 0.07)';
    ctx.lineWidth = 1;
    for (let col = 0; col <= GRID_COLS; col++) {
      ctx.beginPath();
      ctx.moveTo(col * CELL_SIZE, 0);
      ctx.lineTo(col * CELL_SIZE, GRID_ROWS * CELL_SIZE);
      ctx.stroke();
    }
    for (let row = 0; row <= GRID_ROWS; row++) {
      ctx.beginPath();
      ctx.moveTo(0, row * CELL_SIZE);
      ctx.lineTo(GRID_COLS * CELL_SIZE, row * CELL_SIZE);
      ctx.stroke();
    }

    this.drawPathLane(ctx);
  }

  // Piste des ennemis dessinée comme un néon : halo magenta autour d'un ruban sombre.
  drawPathLane(ctx) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.shadowColor = '#ec4899';
    ctx.shadowBlur = 20;
    ctx.strokeStyle = 'rgba(236, 72, 153, 0.9)';
    ctx.lineWidth = PATH_CLEARANCE * 2;
    this.strokePath(ctx);

    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#12081d';
    ctx.lineWidth = PATH_CLEARANCE * 1.5;
    this.strokePath(ctx);

    ctx.restore();
  }

  strokePath(ctx) {
    ctx.beginPath();
    this.path.forEach((point, i) => {
      if (i === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });
    ctx.stroke();
  }

  drawPlacementPreview(ctx) {
    if (!this.selectedTowerType || !this.hoverCell) return;
    const { col, row } = this.hoverCell;
    if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return;

    const valid = this.canPlaceTower(this.selectedTowerType, col, row);
    const { x, y } = cellCenter(col, row);
    const range = TOWER_TYPES[this.selectedTowerType].levels[0].range;

    ctx.fillStyle = valid ? 'rgba(74, 222, 128, 0.25)' : 'rgba(248, 113, 113, 0.25)';
    ctx.fillRect(col * CELL_SIZE, row * CELL_SIZE, CELL_SIZE, CELL_SIZE);

    ctx.save();
    ctx.shadowColor = valid ? '#4ade80' : '#f87171';
    ctx.shadowBlur = 12;
    ctx.strokeStyle = valid ? 'rgba(74, 222, 128, 0.7)' : 'rgba(248, 113, 113, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, range, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  drawSelectedTowerRange(ctx) {
    if (!this.selectedTower) return;
    ctx.save();
    ctx.shadowColor = '#fff';
    ctx.shadowBlur = 10;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.arc(this.selectedTower.x, this.selectedTower.y, this.selectedTower.stats.range, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}
