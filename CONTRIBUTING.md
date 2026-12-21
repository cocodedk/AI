# Contributing to AI

Thanks for helping. This project is a small site of short animations that explain how AI language models work. It is written in TypeScript with Vite, and tested with Vitest.

## Local Setup
1. Install Node.js 22 (22.12 or newer), 24, or 26 and newer, which comes with npm.
2. Clone the repository.
3. Install the dependencies:
   ```
   npm install
   ```

## Install Git Hooks
```
./scripts/install-hooks.sh
```

Run this once after cloning. It turns on two checks:
- `commit-msg` checks that your commit message follows Conventional Commits.
- `pre-push` only lets you push to a repository under `github.com/cocodedk`, and blocks force-push to `main`.

If you work from your own fork, skip the hooks: the `pre-push` check would refuse a push to your fork.

## Build and Test Commands
```
npm run dev          # start the dev server
npm test             # run the tests
npx tsc --noEmit     # check the types
npm run build        # type-check and build for production
npm run coverage     # tests with a coverage report
```

## Coding Style
- TypeScript in strict mode. Unused variables and parameters are errors.
- Keep files small and focused, under 200 lines.
- A number or string that means something (a limit, a colour, a timing) is a named constant in a `constants/` folder (`src/shared/constants/`, or the explanation's own), not a literal in the code.
- Keep the animation deterministic: use the seeded random numbers from `createRng` in `src/shared/rng.ts`, never `Math.random`.

## Branches and Commits
Never commit directly to `main`. Open a pull request from a branch whose prefix matches the Conventional Commit type of the PR. Branch names are kebab-case.

| Branch prefix | Conventional Commit type | Example |
|---|---|---|
| `feature/` | `feat:` | `feature/add-speed-control` |
| `fix/` | `fix:` | `fix/maze-wall-overlap` |
| `chore/` | `chore:` | `chore/update-dependencies` |
| `docs/` | `docs:` | `docs/update-contributing` |
| `refactor/` | `refactor:` | `refactor/split-draw-code` |
| `ci/` | `ci:` | `ci/add-dependabot` |

A commit message looks like `<type>(<optional scope>): <description>`, for example `fix: keep the labels inside the frame`.

## Local Git Setup
Run these once after cloning (Windows contributors use `core.autocrlf true` instead of `input`):
```
git config pull.rebase true          # rebase on pull instead of a merge commit
git config core.autocrlf input       # turn CRLF into LF on commit (macOS/Linux)
git config push.autoSetupRemote true # git push works without -u the first time
git config --global init.defaultBranch main # default branch name for new repos
```

## Good to Know About the Hooks
- `core.hooksPath` is a per-checkout setting and is not committed. A fresh clone has no active hooks until you run `./scripts/install-hooks.sh`.
- `git push --no-verify` skips the hooks by design. It stops accidents, not bad intent.
- Pushes from the GitHub web page or from CI do not run the hooks.

## PR Checklist
- [ ] `npm test` passes.
- [ ] `npx tsc --noEmit` passes.
- [ ] Checked the change in a browser (`npm run dev`) for anything you changed on screen.
- [ ] Updated the docs if behaviour changed.
