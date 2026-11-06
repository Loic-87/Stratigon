// Grille du jeu : dimensions et conversions case <-> pixel (indépendant de la carte choisie).
export const CELL_SIZE = 40;
export const GRID_COLS = 20;
export const GRID_ROWS = 13;
export const CANVAS_WIDTH = GRID_COLS * CELL_SIZE;
export const CANVAS_HEIGHT = GRID_ROWS * CELL_SIZE;

export function gridToPixel(col, row) {
  return { x: col * CELL_SIZE + CELL_SIZE / 2, y: row * CELL_SIZE + CELL_SIZE / 2 };
}

export function cellCenter(col, row) {
  return gridToPixel(col, row);
}

export function pixelToCell(x, y) {
  return { col: Math.floor(x / CELL_SIZE), row: Math.floor(y / CELL_SIZE) };
}
