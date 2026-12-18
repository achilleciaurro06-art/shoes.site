/**
 * Geometrie di "passaggio" fra scene: lo stato finale di una scena
 * coincide con quello iniziale della successiva (nessun salto visivo).
 */
export const STAGE = {
  /** Titoli: posizione verticale del box (top). */
  titleTop: 290,

  /** Scena 1 → 2: lo stickman imprenditore. */
  owner1: { x: 540, y: 1440, scale: 1.7 },
  owner2: { x: 230, y: 1480, scale: 0.8 },

  /** Barra di ricerca → finestra browser (fine scena 2 / inizio scena 3). */
  searchBar: { x: 80, y: 700, w: 920, h: 120 },
  winA: { x: 80, y: 700, w: 920, h: 600 },
  /** Monitor protagonista (scena 3). */
  winB: { x: 80, y: 690, w: 920, h: 800 },
  /** Finestra spostata (scena 4). */
  winC: { x: 60, y: 620, w: 800, h: 510 },
  /** Card contatto → notifica. */
  contactCard: { x: 500, y: 930, w: 470, h: 360 },
  notif: { x: 80, y: 640, w: 920, h: 112, gap: 126 },
  chartCard: { x: 400, y: 1010, w: 600, h: 410 },
  center: { x: 540, y: 960 },
};
