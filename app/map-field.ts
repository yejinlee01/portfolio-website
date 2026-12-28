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

export const occurrenceId = (col: number, row: number, id: string) => `${col}/${row}/${id}`;
