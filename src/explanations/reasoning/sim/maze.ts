import { createRng } from '../../../shared/rng';

/** A perfect maze on an n×n grid: exactly one route between any two cells. Cell id = row * n + col. */
export interface Maze {
  readonly size: number;
  readonly open: readonly (readonly number[])[];
  readonly entrance: number;
  readonly exit: number;
  readonly solution: readonly number[];
}

export function cellRow(maze: Pick<Maze, 'size'>, cell: number): number {
  return Math.floor(cell / maze.size);
}

export function cellCol(maze: Pick<Maze, 'size'>, cell: number): number {
  return cell % maze.size;
}

function neighbours(size: number, cell: number): number[] {
  const r = Math.floor(cell / size);
  const c = cell % size;
  const out: number[] = [];
  if (r > 0) out.push(cell - size);
  if (r < size - 1) out.push(cell + size);
  if (c > 0) out.push(cell - 1);
  if (c < size - 1) out.push(cell + 1);
  return out;
}

export function shuffled<T>(items: readonly T[], rand: () => number): T[] {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function carve(size: number, rand: () => number): number[][] {
  const open: number[][] = Array.from({ length: size * size }, () => []);
  const seen = new Set<number>([0]);
  const stack = [0];
  while (stack.length > 0) {
    const cell = stack[stack.length - 1];
    const next = shuffled(neighbours(size, cell), rand).find((n) => !seen.has(n));
    if (next === undefined) {
      stack.pop();
      continue;
    }
    open[cell].push(next);
    open[next].push(cell);
    seen.add(next);
    stack.push(next);
  }
  return open;
}

/** The one route from `from` to `to`, found by walking the tree. */
export function route(open: readonly (readonly number[])[], from: number, to: number): number[] {
  const parent = new Map<number, number>([[from, -1]]);
  const queue = [from];
  while (queue.length > 0) {
    const cell = queue.shift() as number;
    for (const n of open[cell]) {
      if (!parent.has(n)) {
        parent.set(n, cell);
        queue.push(n);
      }
    }
  }
  const path: number[] = [];
  for (let c = to; c !== -1; c = parent.get(c) as number) path.unshift(c);
  return path;
}

export function generateMaze(size: number, seed: number): Maze {
  const open = carve(size, createRng(seed));
  const entrance = 0;
  const exit = size * size - 1;
  return { size, open, entrance, exit, solution: route(open, entrance, exit) };
}
