const FIRST_ANGLE = 140;
const STEP = 20;
// Poco più del blob: lasciare il dito lì annulla. È anche il raggio dell'area
// che risponde al tocco, più grande del blob disegnato.
export const DEAD_ZONE = 100;
// Distanza delle icone dal centro del blob.
export const FAN_RADIUS = 200;

// Quale categoria del ventaglio indica il dito, contando da sinistra.
// dx: quanto il dito è a destra del centro. dy: quanto è sopra.
export function fanIndexAt(
  dx: number,
  dy: number,
  count: number,
): number | null {
  "worklet";
  if (dy <= 0 || Math.hypot(dx, dy) < DEAD_ZONE) return null;

  const angle = Math.atan2(dy, dx) * (180 / Math.PI);
  const index = Math.round((FIRST_ANGLE - angle) / STEP);

  // Oltre i due estremi vale comunque la prima o l'ultima categoria.
  return Math.max(0, Math.min(count - 1, index));
}

// Direzione di una categoria, in gradi.
export function fanAngle(index: number) {
  return FIRST_ANGLE - index * STEP;
}

// Centro dell'icona rispetto al centro del blob. y è verso l'alto.
export function fanPosition(index: number) {
  const angle = fanAngle(index) * (Math.PI / 180);
  return { x: Math.cos(angle) * FAN_RADIUS, y: Math.sin(angle) * FAN_RADIUS };
}
