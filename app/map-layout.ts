import type { Period } from "./map-field";

export type TileBox = { x: number; y: number; width: number; height: number };
const GAP = 26;

// The frame takes the photo's own ratio, keeping roughly the area of a size × size square.
export function tileBox(size: number, image?: { width: number; height: number }) {
  if (!image) return { width: size, height: size };
  const ratio = image.width / image.height;
  const width = Math.min(size * Math.sqrt(ratio), size * 1.6);
  return { width: Math.round(width), height: Math.round(width / ratio) };
}

// Frames of different shapes can touch, so nudge neighbours apart, including across the repeating edge.
export function settleTiles<T extends TileBox>(tiles: T[], period: Period): T[] {
  const next = tiles.map((tile) => ({ ...tile }));
  for (let pass = 0; pass < 300; pass++) {
    let moved = false;
    for (let i = 0; i < next.length; i++) for (let j = i + 1; j < next.length; j++) {
      for (let row = -1; row <= 1; row++) for (let col = -1; col <= 1; col++) {
        const a = next[i], b = next[j];
        const dx = b.x + col * period.width + row * period.stagger - a.x;
        const dy = b.y + row * period.height + col * period.columnDrop - a.y;
        const overX = (a.width + b.width) / 2 + GAP - Math.abs(dx);
        const overY = (a.height + b.height) / 2 + GAP - Math.abs(dy);
        if (overX <= .5 || overY <= .5) continue;
        moved = true;
        if (overX < overY) { const shift = overX / 2 * (dx < 0 ? -1 : 1); a.x -= shift; b.x += shift; }
        else { const shift = overY / 2 * (dy < 0 ? -1 : 1); a.y -= shift; b.y += shift; }
      }
    }
    if (!moved) break;
  }
  return next.map((tile) => ({ ...tile, x: Math.round(tile.x), y: Math.round(tile.y) }));
}
