import { DIFFICULTY_SEED, type Difficulty, LATENT_CYCLES, MAZE_SIZE } from '../constants/sim';
import { generateMaze, type Maze } from './maze';
import { allTokens, type Attempt, type Branch, explicitRun, latentBranches } from './reasoning';

/** Everything the frames read: one maze, the explicit run's attempts and tokens, the latent run's branches. */
export interface Run {
  readonly difficulty: Difficulty;
  readonly maze: Maze;
  readonly attempts: readonly Attempt[];
  readonly tokens: readonly string[];
  /** Index of the first token of each attempt, plus the total at the end. */
  readonly attemptStart: readonly number[];
  readonly branches: readonly Branch[];
}

export function createRun(difficulty: Difficulty, seed = DIFFICULTY_SEED[difficulty]): Run {
  const maze = generateMaze(MAZE_SIZE[difficulty], seed);
  const attempts = explicitRun(maze, seed);
  const attemptStart = [0];
  for (const a of attempts) attemptStart.push(attemptStart[attemptStart.length - 1] + a.tokens.length);
  return {
    difficulty,
    maze,
    attempts,
    tokens: allTokens(attempts),
    attemptStart,
    branches: latentBranches(maze, seed, LATENT_CYCLES),
  };
}
