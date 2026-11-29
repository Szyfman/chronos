# Chronos

Start with `documentation/PROJECT_STATUS.md`: what is published, what is in progress and on which branch, what is uncommitted, and the release plan. It is the handoff between chats — earlier chats may no longer exist, so the repository is the only memory. Check it against `git status` and `git log main -1` (git wins when they disagree), and update it whenever you merge into `main`, pause a feature midway or change a decision recorded there. Prompts to resume each line of work are in `documentation/RESUME_PROMPTS.md`.

Before changing anything, read `documentation/CLAUDE.md` (project rules) and, for the area you touch, its specs in `documentation/`.

Persistence is shared by every feature: before adding, changing or removing anything stored in `localStorage` (a new `chronos_*` key, a new field in an existing one, a new run flag), read `documentation/PERSISTENCE.md` and register the change there with its merge rule. Saved runs (`RUN_SAVE.md`) and cloud sync (`CLOUD_SYNC.md`) depend on that registry being complete.

`documentation/CLAUDE.md` and `documentation/PERSISTENCE.md` are edited by more than one chat: pull `main` before editing them.
