// Gestion du HUD, de la sélection des tours, de l'écran de choix de carte et des entrées souris.
import { TOWER_TYPES } from './towers.js';
import { pixelToCell } from './map.js';
import { MAPS } from './maps.js';

export function setupMapSelect(onSelect) {
  const list = document.getElementById('map-select-list');

  Object.entries(MAPS).forEach(([mapId, map]) => {
    const btn = document.createElement('button');
    btn.className = 'map-card';
    btn.textContent = map.name;
    btn.addEventListener('click', () => onSelect(mapId));
    list.appendChild(btn);
  });
}

export function setupUI(game, canvas) {
  const goldValue = document.getElementById('gold-value');
  const livesValue = document.getElementById('lives-value');
  const waveValue = document.getElementById('wave-value');
  const startWaveBtn = document.getElementById('start-wave-btn');
  const speedBtn = document.getElementById('speed-btn');
  const towerButtons = Array.from(document.querySelectorAll('.tower-btn'));
  const overlay = document.getElementById('overlay');
  const overlayTitle = document.getElementById('overlay-title');
  const overlayMessage = document.getElementById('overlay-message');
  const restartBtn = document.getElementById('restart-btn');

  const towerInfo = document.getElementById('tower-info');
  const towerInfoName = document.getElementById('tower-info-name');
  const towerInfoLevel = document.getElementById('tower-info-level');
  const towerInfoStats = document.getElementById('tower-info-stats');
  const upgradeTowerBtn = document.getElementById('upgrade-tower-btn');
  const sellTowerBtn = document.getElementById('sell-tower-btn');

  towerButtons.forEach((btn) => {
    const type = btn.dataset.type;
    const config = TOWER_TYPES[type];
    btn.querySelector('.tower-btn-name').textContent = config.name;
    btn.querySelector('.tower-btn-cost').textContent = `${config.levels[0].cost} or`;
    btn.style.setProperty('--tower-color', config.color);

    btn.addEventListener('click', () => {
      game.deselectTower();
      if (game.selectedTowerType === type) {
        game.selectedTowerType = null;
      } else {
        game.selectedTowerType = type;
      }
      towerButtons.forEach((b) => b.classList.toggle('selected', b.dataset.type === game.selectedTowerType));
    });
  });

  // Le canevas est dessiné en 800x520 mais affiché à la largeur de l'écran (CSS width: 100%).
  // On convertit donc la position du pointeur (pixels affichés) en pixels du canevas avant de trouver la case.
  function eventToCell(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (event.clientX - rect.left) * scaleX;
    const y = (event.clientY - rect.top) * scaleY;
    return pixelToCell(x, y);
  }

  // Pointer events : un seul code pour la souris, le stylet et le tactile.
  canvas.addEventListener('pointermove', (event) => {
    game.hoverCell = eventToCell(event);
  });

  // Au doigt il n'y a pas de survol : on affiche l'aperçu (case + portée) là où l'on touche.
  canvas.addEventListener('pointerdown', (event) => {
    game.hoverCell = eventToCell(event);
  });

  canvas.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'mouse') game.hoverCell = null;
  });

  canvas.addEventListener('click', (event) => {
    const { col, row } = eventToCell(event);
    game.hoverCell = { col, row };
    const existingTower = game.towerAt(col, row);

    if (existingTower) {
      game.selectTowerAt(col, row);
      towerButtons.forEach((b) => b.classList.remove('selected'));
    } else {
      game.deselectTower();
      if (game.selectedTowerType) game.placeTower(game.selectedTowerType, col, row);
    }
  });

  startWaveBtn.addEventListener('click', () => {
    if (game.isWaveInProgress()) return;
    game.startNextWave();
  });

  speedBtn.addEventListener('click', () => {
    game.speedMultiplier = game.speedMultiplier === 1 ? 2 : 1;
    speedBtn.textContent = `Vitesse x${game.speedMultiplier}`;
  });

  upgradeTowerBtn.addEventListener('click', () => game.upgradeSelectedTower());
  sellTowerBtn.addEventListener('click', () => game.sellSelectedTower());

  restartBtn.addEventListener('click', () => {
    window.location.reload();
  });

  function refreshTowerInfo() {
    const tower = game.selectedTower;
    if (!tower) {
      towerInfo.classList.add('hidden');
      return;
    }

    towerInfo.classList.remove('hidden');
    towerInfoName.textContent = tower.config.name;
    towerInfoLevel.textContent = `Niveau ${tower.level + 1} / ${tower.config.levels.length}`;
    towerInfoStats.textContent =
      `Dégâts ${tower.stats.damage} · Portée ${Math.round(tower.stats.range)} · Cadence ${tower.stats.fireRate.toFixed(2)}s`;

    if (tower.canUpgrade()) {
      const cost = tower.upgradeCost();
      upgradeTowerBtn.textContent = `Améliorer (${cost} or)`;
      upgradeTowerBtn.disabled = game.gold < cost || game.state !== 'playing';
    } else {
      upgradeTowerBtn.textContent = 'Niveau max';
      upgradeTowerBtn.disabled = true;
    }
    sellTowerBtn.textContent = `Vendre (+${tower.sellValue()} or)`;
    sellTowerBtn.disabled = game.state !== 'playing';
  }

  function refresh() {
    goldValue.textContent = game.gold;
    livesValue.textContent = game.lives;
    waveValue.textContent = `${game.waveManager.currentWaveNumber} / ${game.waveManager.totalWaves}`;

    towerButtons.forEach((btn) => {
      const type = btn.dataset.type;
      btn.disabled = game.gold < TOWER_TYPES[type].levels[0].cost || game.state !== 'playing';
    });

    startWaveBtn.disabled = game.isWaveInProgress() || game.state !== 'playing';

    refreshTowerInfo();

    if (game.state === 'gameover') {
      overlay.classList.remove('hidden');
      overlayTitle.textContent = 'Défaite';
      overlayMessage.textContent = `Tu as tenu jusqu'à la vague ${game.waveManager.currentWaveNumber}.`;
    } else if (game.state === 'victory') {
      overlay.classList.remove('hidden');
      overlayTitle.textContent = 'Victoire !';
      overlayMessage.textContent = `Les ${game.waveManager.totalWaves} vagues ont été repoussées.`;
    }
  }

  return { refresh };
}
