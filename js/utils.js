// Petites fonctions utilitaires partagées par le jeu.

export function distance(x1, y1, x2, y2) {
  return Math.hypot(x2 - x1, y2 - y1);
}

export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

// Distance la plus courte entre un point et un segment [x1,y1]-[x2,y2].
// Sert à savoir si une case de la grille est "sur le chemin" des ennemis.
export function distanceToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lengthSquared = dx * dx + dy * dy;

  if (lengthSquared === 0) {
    return distance(px, py, x1, y1);
  }

  let t = ((px - x1) * dx + (py - y1) * dy) / lengthSquared;
  t = clamp(t, 0, 1);

  const closestX = x1 + t * dx;
  const closestY = y1 + t * dy;
  return distance(px, py, closestX, closestY);
}

// Dessine un polygone régulier (losange = 4 côtés, hexagone = 6, etc.)
// Sert à donner des formes distinctes aux tours/ennemis sans dupliquer le code de dessin.
export function drawPolygon(ctx, x, y, radius, sides, rotation = 0) {
  ctx.beginPath();
  for (let i = 0; i < sides; i++) {
    const angle = rotation + (i * 2 * Math.PI) / sides;
    const px = x + radius * Math.cos(angle);
    const py = y + radius * Math.sin(angle);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}
