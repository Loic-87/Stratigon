// Cartes jouables (data-driven : ajouter une carte = ajouter une entrée ici).
import { GRID_COLS, GRID_ROWS, CELL_SIZE, gridToPixel } from './map.js';
import { distanceToSegment } from './utils.js';

export const MAPS = {
  serpentin: {
    name: 'Serpentin',
    // Les ennemis entrent hors écran à gauche et sortent hors écran en bas.
    path: [
      gridToPixel(-1, 1),
      gridToPixel(17, 1),
      gridToPixel(17, 4),
      gridToPixel(2, 4),
      gridToPixel(2, 7),
      gridToPixel(17, 7),
      gridToPixel(17, 10),
      gridToPixel(2, 10),
      gridToPixel(2, 12),
      gridToPixel(2, 13),
    ],
  },
  croisee: {
    name: 'Croisée',
    // Les ennemis entrent hors écran en haut et sortent hors écran en bas : zigzag plus serré.
    path: [
      gridToPixel(2, -1),
      gridToPixel(2, 3),
      gridToPixel(8, 3),
      gridToPixel(8, 6),
      gridToPixel(4, 6),
      gridToPixel(4, 9),
      gridToPixel(14, 9),
      gridToPixel(14, 3),
      gridToPixel(18, 3),
      gridToPixel(18, 11),
      gridToPixel(10, 11),
      gridToPixel(10, 13),
    ],
  },
};

// Une case est bloquée (non constructible) si son centre est proche du chemin.
// Exportée pour que le rendu (game.js) dessine la piste lumineuse avec la même largeur.
export const PATH_CLEARANCE = CELL_SIZE * 0.65;

function isOnPath(path, x, y) {
  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i];
    const b = path[i + 1];
    if (distanceToSegment(x, y, a.x, a.y, b.x, b.y) < PATH_CLEARANCE) {
      return true;
    }
  }
  return false;
}

const buildableGridCache = new Map();

// Calculée une seule fois par carte : évite de refaire le calcul de distance à chaque frame.
export function computeBuildableGrid(mapId) {
  if (buildableGridCache.has(mapId)) return buildableGridCache.get(mapId);

  const path = MAPS[mapId].path;
  const grid = [];
  for (let row = 0; row < GRID_ROWS; row++) {
    const rowData = [];
    for (let col = 0; col < GRID_COLS; col++) {
      const { x, y } = gridToPixel(col, row);
      rowData.push(!isOnPath(path, x, y));
    }
    grid.push(rowData);
  }

  buildableGridCache.set(mapId, grid);
  return grid;
}
