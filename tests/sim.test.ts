import { describe, expect, it } from 'vitest';
import { DEAD_END_TOKEN, DEMO_SEED, GOAL_TOKEN, LATENT_CYCLES, MAZE_SIZE } from '../src/explanations/reasoning/constants/sim';
import { createRng } from '../src/shared/rng';
import { generateMaze, route } from '../src/explanations/reasoning/sim/maze';
import { allTokens, explicitRun, latentBranches, support } from '../src/explanations/reasoning/sim/reasoning';

describe('simulation', () => {
  it('repeats the same random sequence for the same seed', () => {
    const a = createRng(3);
    const b = createRng(3);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it.each([1, 2, 5, 9, DEMO_SEED])('builds a perfect maze with a connected solution (seed %i)', (seed) => {
    const maze = generateMaze(MAZE_SIZE.medium, seed);
    const edges = maze.open.reduce((sum, n) => sum + n.length, 0) / 2;
    expect(edges).toBe(maze.size * maze.size - 1);
    expect(maze.solution[0]).toBe(maze.entrance);
    expect(maze.solution[maze.solution.length - 1]).toBe(maze.exit);
    for (let i = 1; i < maze.solution.length; i++) expect(maze.open[maze.solution[i - 1]]).toContain(maze.solution[i]);
  });

  it('ends both runs on the same solution', () => {
    const maze = generateMaze(MAZE_SIZE.medium, DEMO_SEED);
    const attempts = explicitRun(maze, DEMO_SEED);
    const last = attempts[attempts.length - 1];
    expect(last.success).toBe(true);
    expect(last.cells).toEqual(maze.solution);
    expect(attempts.slice(0, -1).every((a) => !a.success)).toBe(true);
    const branches = latentBranches(maze, DEMO_SEED, LATENT_CYCLES);
    const best = branches.filter((b) => support(b, LATENT_CYCLES, LATENT_CYCLES) > 0);
    expect(best).toHaveLength(1);
    expect(best[0].cells).toEqual(maze.solution);
  });

  it('shows two dead ends before the exit in the demo, with one end token per attempt', () => {
    const maze = generateMaze(MAZE_SIZE.medium, DEMO_SEED);
    const attempts = explicitRun(maze, DEMO_SEED);
    expect(attempts).toHaveLength(3);
    const tokens = allTokens(attempts);
    expect(tokens.filter((t) => t === DEAD_END_TOKEN)).toHaveLength(2);
    expect(tokens[tokens.length - 1]).toBe(GOAL_TOKEN);
  });

  it('weakens dead ends monotonically and strengthens the solution', () => {
    const maze = generateMaze(MAZE_SIZE.complex, 4);
    for (const b of latentBranches(maze, 4, LATENT_CYCLES)) {
      const a = support(b, 1, LATENT_CYCLES);
      const c = support(b, 2, LATENT_CYCLES);
      expect(b.success ? c >= a : c <= a).toBe(true);
    }
  });

  it('finds the route between two cells', () => {
    const maze = generateMaze(MAZE_SIZE.simple, 2);
    expect(route(maze.open, maze.exit, maze.entrance)).toEqual(maze.solution.toReversed());
  });
});
