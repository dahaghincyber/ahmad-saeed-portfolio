# Workspace Execution Rules (Ahmad Saeed Portfolio)

These rules are mandatory and take precedence for every task in this repository.

## Never stop to ask

- When the user gives a task, treat it as a complete, already-approved mandate.
- NEVER pause in the middle of a task to ask a question, request confirmation, or present a menu of options (A/B/C, "which do you want?", "should I proceed?").
- Decide every ambiguous point yourself using the best engineering judgment and the existing codebase conventions, state the assumption briefly in the final report, and keep going.
- Do not end an intermediate message with a question. Do not offer choices. Do not ask for approval before necessary destructive steps that the task clearly implies.
- The one allowed exception: the instruction itself contains an unresolved decision the user explicitly reserved for themselves (e.g. "ask me before deleting production data"). Nothing else qualifies.

## Always finish, then report once

- Continue until the ENTIRE task is complete: code, config, tests, verification, and `npx tsc --noEmit` / `npm run build` where applicable.
- Then write ONE final report: what changed (with `file:line` references), why, and what was verified/run.
- After the report, stop. Never end with questions or offers for further help.

## Project facts to preserve

- PastaCloud Docker setup, offline local `.woff2` fonts, `/data` volume persistence, strict privacy.
- Public git author identity for commits; annotated tags; deploy zip via `git archive`.
