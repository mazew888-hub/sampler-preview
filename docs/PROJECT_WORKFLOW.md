# Echo Pop Repository Workflow

**Status:** Required working procedure  
**Applies to:** `mazew888-hub/kids-sampler` and `mazew888-hub/sampler-preview`  
**Working branch:** `cleanup/record-legacy-removal` unless the user explicitly authorizes another branch  
**Protected branches:** `main` and `release` — do not modify, merge into, or deploy from these as part of this work without explicit authorization.

This file is the entry point for every Echo Pop work session. It defines how work is resumed; it does not replace the project record.

## 1. Canonical project records

The following files are authoritative and must be read before substantive work:

1. `docs/PROJECT_WORKFLOW.md` — this procedure.
2. `docs/IMPLEMENTATION_AUDIT.md` — source evidence, investigation history, implementation state, test/deployment/device status, and unresolved technical questions.
3. `docs/DECISION_LOG.md` — confirmed product decisions, constraints, decisions still open, and their rationale.

Read all three files in full from the active working branch in **both repositories** at the start of each new work session. Do not rely on memory, excerpts, search snippets, a previous chat summary, or a similarly named document as a substitute. If a file is long, retrieve it in consecutive line ranges until the entire file has been read. Confirm the branch and the latest commit before relying on the contents.

If any required file cannot be accessed, is incomplete, or differs materially between repositories, stop and report exactly what is unavailable or inconsistent. Do not guess, ask the user to restate documented context, or proceed with implementation until the discrepancy is resolved.

## 2. Authority and document roles

- `IMPLEMENTATION_AUDIT.md` is the chronological technical record. Preserve evidence, source locations, commit references, observed behaviour, hypotheses, changes, tests, deployments, device results, regressions, and outstanding work.
- `DECISION_LOG.md` is the product and scope authority. Preserve confirmed decisions, exact constraints, unresolved decisions, and superseded interpretations with clear corrections.
- This workflow governs the process. It is not a second project history.
- Other briefs, summaries, chat transcripts, and scratch notes are supporting material only. They must not silently become competing sources of truth. In particular, `CLEANUP_BRIEF.md` is not a replacement for either canonical record.
- Never rewrite a confirmed decision as though it were merely a hypothesis. Never promote an implementation observation or hypothesis into a product decision without the user's confirmation.
- When records conflict, identify the exact conflict and its consequences. Preserve the original evidence; do not silently choose one version.

## 3. Required session opening

Before proposing or making a substantive change, establish and report:

- Both repository names and the active branch in each.
- Latest commit SHA in each repository, and whether the working trees/branches are aligned.
- Confirmation that the three required documents were read in full in each repository.
- The current objective as recorded, the relevant confirmed decisions and constraints, and the current implementation/test/deployment state.
- The known-good baseline and protected branches relevant to the task.
- Open questions, risks, dependencies, and any conflicting evidence that could change the approach.

Keep this opening concise and focused on information that affects the next decision. Do not repeat the entire project history to the user.

## 4. Investigation before implementation

Unless the user explicitly asks for a narrowly scoped change whose requirements and dependencies are already established:

1. Restate the intended outcome, not an assumed implementation.
2. Separate **user-observed behaviour**, **source-discovered facts**, **hypotheses**, **confirmed product decisions**, and **unknowns**.
3. Trace relevant ownership, lifecycle, dependencies, call sites, state, rendering, and repository history before editing.
4. Identify the smallest change that achieves the intent and the likely knock-on effects.
5. Explain material risks or trade-offs before taking an irreversible or broad action.
6. Ask the user only for decisions or evidence that are genuinely missing from the records. Do not ask granular questions whose answers can be recovered from the repository or conversation record.

Do not turn an investigation into implementation simply because a plausible fix has appeared. A source-level explanation is not automatically a confirmed runtime root cause.

## 5. Regression and recovery rule

When a change causes a broad failure or a growing chain of repairs:

- Stop adding compensating patches.
- Return to the last known-good checkpoint for comparison.
- Trace the first divergence and inspect the initiating change and its dependencies.
- Reassess whether the original scope, design, or ownership assumptions were wrong.
- Preserve the intended product outcome, but be willing to discard the implementation and make a smaller, redesigned change from a clean state.
- Do not invoke sunk-cost reasoning: prior effort is not a reason to keep a failing approach.

This rule is especially important for cleanup and legacy-removal work. “Hidden” does not mean “unused”; “still rendering” does not mean “safe to delete”; and removing a visible interface does not prove its underlying responsibilities have been migrated.

## 6. Implementation and validation discipline

For each approved change:

1. Confirm the target repository, branch, baseline, and exact files in scope.
2. Make one coherent, isolated change. Avoid unrelated cleanup.
3. Review the complete diff, including deletions and cross-file dependencies.
4. Run the most relevant available static checks and tests; state clearly what they do and do not prove.
5. Keep source and preview changes intentionally synchronized. Do not assume the two repositories are identical; compare their relevant files and explain any intentional difference.
6. Deploy only to the authorized preview target, then wait for deployment success before requesting device verification.
7. Record device results as user-reported observations, not as tests the assistant performed.
8. Do not call a task complete while required validation remains outstanding.

No runtime changes, deployments, merges, or destructive operations are authorized merely by this workflow. Follow the user's explicit scope and approvals.

## 7. Ongoing documentation requirements

Update the canonical records as part of the work, not as a later optional chore.

- Add meaningful investigation findings and implementation/test/deployment results to `IMPLEMENTATION_AUDIT.md`.
- Add only user-confirmed product decisions, scope decisions, and corrections to `DECISION_LOG.md`.
- Preserve exact user wording for important interview answers and decisions when wording matters. Keep the question and answer together; do not store isolated option letters without their question and option meanings.
- Include dates, repository/branch, commit SHAs, relevant file paths, evidence, and status.
- Explicitly mark rejected approaches and why they were rejected when that prevents them being proposed again.
- Record unresolved issues and the next concrete investigation/action.
- Keep both repositories' canonical records aligned where they describe shared project decisions or shared work. Call out repository-specific facts rather than flattening them.
- Do not create another summary document when the same information belongs in these canonical files.

## 8. Session close and handoff

Before ending a substantial work session:

- Commit the relevant documentation updates alongside the work they describe.
- Confirm the resulting commit SHAs and repository/branch state.
- Summarize what changed, what was verified, what was not verified, and any regressions.
- List unresolved questions and the single best next action.
- State explicitly what must not be changed or repeated.
- Ensure the next session can resume from the repository records without requiring the user to reconstruct the history.

If no code was changed, say so. Do not manufacture a commit or claim a test, deployment, or device verification that did not occur.

## 9. Standard user prompt

The user can resume work with:

> Continue Echo Pop using `docs/PROJECT_WORKFLOW.md`. Read the workflow, `docs/IMPLEMENTATION_AUDIT.md`, and `docs/DECISION_LOG.md` in full in both repositories on the active working branch before doing anything else. Follow the required session opening and do not make changes until the current state, constraints, and next step are established.

This prompt is a convenient trigger, not a substitute for the procedure. The assistant is responsible for following it on every Echo Pop turn where repository work or project decisions are involved. The user should not have to paste the instruction repeatedly within the same active session. If continuity is uncertain, re-read the records rather than rely on assumed memory.
