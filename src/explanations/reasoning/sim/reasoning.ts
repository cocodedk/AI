import { DEAD_END_TOKEN, GOAL_TOKEN, MOVE_TOKEN } from '../constants/sim';
import { createRng } from '../../../shared/rng';
import { type Maze, shuffled } from './maze';

/** One explored route of the explicit run: the full path from the entrance and the tokens it generated. */
export interface Attempt {
  readonly cells: readonly number[];
  readonly success: boolean;
  readonly tokens: readonly string[];
}

/** A branch the latent run keeps in superposition: a route from the entrance to a dead end or the exit. */
export interface Branch {
  readonly cells: readonly number[];
  readonly success: boolean;
  readonly start: number;
  readonly prunedBy: number;
}

export function moveToken(maze: Maze, from: number, to: number): string {
  if (to === from - maze.size) return MOVE_TOKEN.up;
  if (to === from + maze.size) return MOVE_TOKEN.down;
  return to === from - 1 ? MOVE_TOKEN.left : MOVE_TOKEN.right;
}

/** Depth-first search in a seeded order: one token per choice at a junction, ✗ at a dead end, ✓ at the exit. */
export function explicitRun(maze: Maze, seed: number): Attempt[] {
  const rand = createRng(seed);
  const attempts: Attempt[] = [];
  const path: number[] = [];
  let pending: string[] = [];
  const visit = (cell: number, parent: number): boolean => {
    path.push(cell);
    const children = shuffled(
      maze.open[cell].filter((n) => n !== parent),
      rand,
    );
    if (cell === maze.exit || children.length === 0) {
      const success = cell === maze.exit;
      attempts.push({ cells: path.slice(), success, tokens: [...pending, success ? GOAL_TOKEN : DEAD_END_TOKEN] });
      pending = [];
      path.pop();
      return success;
    }
    for (const child of children) {
      if (children.length > 1) pending.push(moveToken(maze, cell, child));
      if (visit(child, cell)) return true;
    }
    path.pop();
    return false;
  };
  visit(maze.entrance, -1);
  return attempts;
}

export function allTokens(attempts: readonly Attempt[]): string[] {
  return attempts.flatMap((a) => a.tokens);
}

function leafRoutes(maze: Maze): number[][] {
  const out: number[][] = [];
  const walk = (cell: number, parent: number, path: number[]): void => {
    const next = [...path, cell];
    const children = maze.open[cell].filter((n) => n !== parent);
    if (cell === maze.exit || children.length === 0) {
      out.push(next);
      return;
    }
    for (const child of children) walk(child, cell, next);
  };
  walk(maze.entrance, -1, []);
  return out;
}

/**
 * The latent run's branches. A dead end whose wrong turn is short is ruled out early (small `prunedBy`),
 * a long one late; the exit route only gains support. Starting support comes from the seed.
 */
export function latentBranches(maze: Maze, seed: number, cycles: number): Branch[] {
  const rand = createRng(seed);
  const solution = new Set(maze.solution);
  const routes = leafRoutes(maze);
  const tail = (cells: number[]): number => cells.filter((c) => !solution.has(c)).length;
  const dead = routes.filter((r) => r[r.length - 1] !== maze.exit).toSorted((a, b) => tail(a) - tail(b));
  const branches: Branch[] = dead.map((cells, i) => ({
    cells,
    success: false,
    start: 0.35 + 0.4 * rand(),
    prunedBy: 1 + ((cycles - 1) * (i + 1)) / dead.length,
  }));
  branches.unshift({ cells: maze.solution.slice(), success: true, start: 0.5, prunedBy: cycles });
  return branches;
}

/** Support for a branch after `cycle` latent cycles (fractional cycles interpolate smoothly). */
export function support(branch: Branch, cycle: number, cycles: number): number {
  if (branch.success) return branch.start + ((1 - branch.start) * Math.min(cycle, cycles)) / cycles;
  return branch.start * Math.max(0, 1 - cycle / branch.prunedBy);
}
