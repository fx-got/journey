# AI Workflow

## Tools Used

- OpenCode code assistant in the local repository workspace
- File inspection and search tools for reading source files and locating code paths
- Patch-based file editing for code and documentation updates
- Terminal commands for dependency installation and verification

## How The Workflow Was Used

The workflow was used as a review-and-implementation loop. The assistant first inspected the repository structure, then reviewed the backend, API routes, frontend flow, visual design direction, and deliverables against the code test requirements. After identifying gaps, the assistant implemented targeted fixes and added automated tests.

## Prompt Style

The prompts were practical and task-based, for example:

- review the project against the task requirements
- find architectural issues, duplicate code, and missing deliverables
- add structured tests for backend, API, and frontend flows
- fix missing submission items such as README and AI documentation
- project architecture
- improve the UI and visual presentation of the resort map and booking flow

Shared chat transcript:

- Ukrainian architecture chat: https://chatgpt.com/share/6a48f91e-8bf4-83eb-8a7f-b26cc1e447c9

## Main Steps

1. Inspect the repository and compare it against the task requirements.
2. Review backend parsing, validation, and in-memory booking behavior.
3. Review frontend booking flow, error handling, and user interactions.
4. Refine the UI design and presentation of the map and booking modal.
5. Add and run automated tests for core behavior.
6. Fix submission gaps in documentation and startup behavior.

## Approximate Iteration Count

- 1 pass for repository and architecture review
- 1 pass for identifying missing deliverables and runtime issues
- 1 pass for adding the automated test stack and writing tests
- 1 pass for fixing test issues and verifying the suite
- 1 pass for documentation and submission-readiness cleanup

## What The AI Helped With

- Repository audit against the code test brief
- UI and design iteration for the map and booking experience
- Test strategy for backend, API, and UI coverage
- Test implementation with Vitest and Testing Library
- Documentation drafting for `README.md` and `AI.md`
- Validation of build, lint, and test commands

## Human Decisions

- Final project positioning and submission choices
- Final screenshot capture and placement as `screenshot.png`
- Review of documentation wording and any final polish before submission
