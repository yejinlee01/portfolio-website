export type Point = { x: number; y: number };
export type Bounds = { left: number; top: number; right: number; bottom: number };
export type Period = { width: number; height: number; stagger: number; columnDrop: number };

export function mapCells(bounds: Bounds, period: Period, padX = 0, padY = padX) {
  const cells = [];
  const determinant = period.width * period.height - period.stagger * period.columnDrop;
  const corners = [bounds.left - padX, bounds.right + padX].flatMap(x => [bounds.top - padY, bounds.bottom + padY].map(y => ({
    col: (x * period.height - y * period.stagger) / determinant,
    row: (y * period.width - x * period.columnDrop) / determinant,
  })));
  const columns = corners.map(corner => corner.col), rows = corners.map(corner => corner.row);
  // The repeated art sits in rectangular cells, so keep a neighbor on each side
  // of the slanted grid before clipping individual images and paths.
  for (let row = Math.floor(Math.min(...rows)) - 1; row <= Math.ceil(Math.max(...rows)); row++) {
    for (let col = Math.floor(Math.min(...columns)) - 1; col <= Math.ceil(Math.max(...columns)); col++) {
      cells.push({ col, row, x: col * period.width + row * period.stagger, y: row * period.height + col * period.columnDrop });
    }
  }
  return cells;
}

export function nearestCopy(a: Point, b: Point, period: Period) {
  let best = { col: 0, row: 0, x: b.x, y: b.y };
  let distance = Math.hypot(b.x - a.x, b.y - a.y);
  for (let row = -1; row <= 1; row++) for (let col = -1; col <= 1; col++) {
    const x = b.x + col * period.width + row * period.stagger;
    const y = b.y + row * period.height + col * period.columnDrop;
    const next = Math.hypot(x - a.x, y - a.y);
    if (next < distance) { best = { col, row, x, y }; distance = next; }
  }
  return best;
}

export const occurrenceId = (col: number, row: number, id: string) => `${col}/${row}/${id}`;

export function ripplingPath(a: Point, b: Point, seed: number, phase: number) {
  const dx = b.x - a.x, dy = b.y - a.y, length = Math.max(1, Math.hypot(dx, dy));
  const bend = Math.min(48, length * .17) * (seed % 2 ? 1 : -1);
  const waves = Math.max(1.2, length / 154);
  const strength = Math.min(15, length * .065);
  const steps = Math.max(5, Math.min(26, Math.ceil(length / 37)));
  const point = (t: number) => {
    const wave = Math.sin(Math.PI * t) * (bend * Math.sin(2 * Math.PI * t) + strength * Math.sin(2 * Math.PI * waves * t + phase + seed * 1.4));
    return { x: a.x + dx * t - dy / length * wave, y: a.y + dy * t + dx / length * wave };
  };
  const tangent = (t: number) => {
    const h = .0001, before = point(t - h), after = point(t + h);
    return { x: (after.x - before.x) / (2 * h * 3 * steps), y: (after.y - before.y) / (2 * h * 3 * steps) };
  };
  const coords = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  let d = `M ${coords(a.x, a.y)}`;
  for (let i = 0; i < steps; i++) {
    const t1 = i / steps, t2 = (i + 1) / steps;
    const first = point(t1), second = point(t2), left = tangent(t1), right = tangent(t2);
    d += ` C ${coords(first.x + left.x, first.y + left.y)} ${coords(second.x - right.x, second.y - right.y)} ${coords(second.x, second.y)}`;
  }
  return d;
}
