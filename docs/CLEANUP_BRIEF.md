# Cleanup Brief

**Status:** Reconstructing the original objective. No runtime changes authorized while this brief is being established.

**Purpose of this record:** Preserve the user's original intent, exact answers, decisions, and unresolved questions so future work does not depend on conversational memory. This brief is the reference point for assessing the cleanup branch.

## Original objective — confirmed so far

The branch was created after the user observed retired Record visuals flashing for a fraction of a second at application launch.

The task was not simply “delete the old Record screen.” The user questioned why unused visuals were accumulating and still being rendered, what the implications were, and whether more than those visuals were still being rendered. That investigation is why the branch was called `cleanup`.

The initial removal went too far: the application failed to load. The subsequent approach was also wrong: instead of returning to the known-good state and reassessing the first edit, work continued through patches and debugging while leaving the overly broad change in place. The user identifies this as a sunk-cost failure.

## Interview log

### Question 1 — What were we originally trying to accomplish by branching from live?

**Options offered:** A. Fix a specific bug in the existing recording experience. B. Remove or replace part of the existing Record experience. C. Fix how recorded Buddy sounds were being used elsewhere. D. Improve the recording workflow and its relationship with other modes. E. Something else.

**User answer (verbatim):**

> A, we were seeing a flash of the legacy visuals and noticed it was still present. We attempted a removal and you clearly deleted way more than you needed to because the application failed to load at all, from then on you kept trying to patch and debug instead of going back and assessing your initial change and making it more targeted, you left the changes as it was and that was the problem. It feels like you were experiencing a type of sunk cost fallacy instead of just starting over

**Interpretation:** The startup flash was the immediate trigger. The user also explicitly identifies the excessive first removal and failure to reassess it as the central process failure.

### Question 2 — When did the legacy visuals appear?

**Options offered:** A. Initial application load. B. Entering Record. C. Switching modes/returning to Record. D. Recording/playback. E. Other.

**User answer (verbatim):**

> Very first moment when the application launched for a fraction of a second

**Confirmed detail:** The flash occurred at the very beginning of application launch, for a fraction of a second.

### Question 3 — What was the intended scope of cleanup?

**Options offered:** A. Investigate first, document obsolete elements, then decide what to remove. B. Investigate and remove clearly unused legacy elements while preserving active dependencies. C. Broader cleanup throughout the application, prompted by the startup flash.

**User answer (verbatim):**

> We questioned why and how un used visuals were piling up and still being rendered and what the implications of that were and if there was more than just that being rendered and that’s why the branch was called cleanup

**Interpretation:** The intended work included investigation of why unused visuals were still being rendered and whether other obsolete elements or systems were also being rendered or executed. The branch name reflected that broader cleanup investigation. The user has not yet selected a precise scope or removal strategy.

### Question 4 — Had investigation already begun before the first removal?

**Option offered:** A. Investigation and findings already existed. B. The branch was intended to conduct the investigation. C. Some findings existed, but broader investigation remained. D. Something else.

**User answer (verbatim):**

> A

**Confirmed detail:** Investigation had already begun and findings existed before the first removal. Those prior findings must be recovered and reviewed before deciding what the first edit should have been. We must not treat the implementation commit as the starting point of the project history.

### Question 5 — Where were the pre-removal investigation findings recorded?

**Options offered:** A. Earlier commits/code changes. B. Previous ChatGPT conversations. C. `IMPLEMENTATION_AUDIT.md` or `DECISION_LOG.md`. D. A combination. E. Somewhere else.

**User answer (verbatim):**

> D

**Confirmed detail:** The investigation trail is distributed across earlier commits/code changes, prior ChatGPT conversations, and the audit/decision documents. Recovery must cross-reference all three; no single source should be assumed complete.

## Guardrails while reconstructing intent

- Do not assume the objective was merely to hide the old Record screen.
- Do not assume the objective was to remove the entire legacy recording implementation.
- Distinguish unused visuals being rendered from underlying code or systems still being required.
- Do not make runtime changes, patch symptoms, or continue the Buddy diagnostics until the original scope and intended approach are established.
- If the first removal is found to be too broad, reassess it against the known-good baseline rather than preserving it through compensating patches.
- Keep confirmed facts, source findings, hypotheses, implementation, deployment, and device verification explicitly separate.
- Ask one focused question at a time. Preserve each question and the user's answer verbatim in this log.

## Open questions

1. What investigation and cleanup scope was originally intended before implementation?
2. What evidence or findings were established before the first removal?
3. What was the known-good baseline, and which smallest change would have addressed the startup flash without breaking the application?
4. Which legacy visuals, code paths, and dependencies were genuinely unused, and which remained active?



## Interview update — Question 6

**Question:** Do you remember whether the earlier investigation had already identified specific legacy elements beyond the Record visuals?

**Options presented:**
- A. Yes, we had a list of specific elements.
- B. Yes, but we were still discovering them.
- C. No, the Record visuals were the only confirmed finding.
- D. I don't remember; we need to recover that from the records.

**User answer (verbatim):**

> A

**Recorded understanding:** The earlier investigation had identified specific legacy elements beyond the Record visuals. Their exact identities and the evidence behind each finding must be recovered from the distributed records before deciding what belongs in the cleanup. Do not infer or invent the list.


## Recovered pre-removal source evidence — 2026-12-21

Inspected the pre-removal checkpoint `c3ba76201c0802f1e575c9880c78abacb37f0f7e`, especially `index.html`.

**Direct source evidence:** At the top of `index.html`, the code comment says: “while the TV is on, the old screens underneath are hidden and their animations paused (they were still drawing every frame under the TV, and showed through at startup)”. The corresponding CSS hides `#fit` with `visibility:hidden` while `html.tv` is active and pauses CSS animations beneath it. This documents a known issue broader than the standalone Record screen: the underlying screen layer continued drawing while the CRT was displayed, and could show through during startup.

**Screen layer present at that checkpoint:** `#fit` contains the app's screen sections `s-record`, `s-beats`, `s-tunes`, `s-drums`, `s-piano`, `s-voices`, `s-copy`, `s-paint`, `s-song`, and `s-dj`. These are the then-existing mode/panel screens. Their presence does **not** establish that every screen was obsolete or safe to delete; they are a layer being hidden under the CRT, and their runtime draw/update loops need to be distinguished from CSS visibility and actual feature ownership.

**Separate startup visual:** The same checkpoint contains a cream-colored `#splash` overlay with `#splashimg` and `#splashname`, animated and removed after a timeout. A later source comment (in the history after this checkpoint) explicitly says the old cream “Echo Pop” splash was deleted because “it flashed before the CRT start screen.” This is a separately identified startup visual, not the underlying mode-screen layer.

**Important distinction:** The old splash, the hidden underlying screen layer, and the retired standalone Record UI are three separate things. The original investigation must establish which were intended for removal, which needed lifecycle/rendering changes, and which remained active product screens. Do not conflate “hidden” with “unused,” or “still drawing” with “safe to delete.” The current evidence establishes the old screens were still drawing under the TV; it does not by itself prove that all those screens were unused.

**Evidence references:**
- Pre-removal checkpoint: `c3ba76201c0802f1e575c9880c78abacb37f0f7e`, `index.html` lines 16 and 53–55; startup removal code near lines 1949 onward.
- Original standalone Record UI removal: `ca5f783ca10551712315141306f34e295a2021bc`.
- Existing branch audit: `docs/IMPLEMENTATION_AUDIT.md`, section 8 and the later history/ownership entries.
