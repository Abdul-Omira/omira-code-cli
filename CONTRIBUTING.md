# Contributing to OMIRA Code

Thanks for your interest in contributing!

## Development setup

```bash
git clone https://github.com/Abdul-Omira/omira-code-cli.git
cd omira-code-cli
npm install
npm run build
npm test
```

## Workflow

1. Fork the repo and create a branch from `main`
2. Make your changes with tests where practical
3. Run the full check suite before pushing:

```bash
npm run lint        # ESLint
npm run typecheck   # tsc --noEmit
npm test            # Jest
npm run build       # must compile clean
```

4. Open a pull request with a clear description of what changed and why

## Code style

- TypeScript strict mode; no `any` unless interfacing with untyped APIs
- Prettier formatting (`npm run format`)
- Keep commands small; put shared logic in modules under `src/`

## Reporting bugs

Open an issue with your OS, Node version, the command you ran, and expected vs actual behavior.
