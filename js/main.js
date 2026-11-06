// Point d'entrée : écran de choix de carte, puis initialise le jeu, l'UI, et lance la boucle de jeu.
import { CANVAS_WIDTH, CANVAS_HEIGHT } from './map.js';
import { Game } from './game.js';
import { setupUI, setupMapSelect } from './ui.js';

const canvas = document.getElementById('game-canvas');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;
const ctx = canvas.getContext('2d');

const mapSelectOverlay = document.getElementById('map-select');
const gameWrapper = document.getElementById('game-wrapper');

setupMapSelect((mapId) => {
  mapSelectOverlay.classList.add('hidden');
  gameWrapper.classList.remove('hidden');
  startGame(mapId);
});

function startGame(mapId) {
  const game = new Game(mapId);
  const ui = setupUI(game, canvas);

  let lastTime = performance.now();

  function loop(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05); // borne le pas de temps (onglet en arrière-plan, etc.)
    lastTime = now;

    game.update(dt);
    game.render(ctx);
    ui.refresh();

    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
}
