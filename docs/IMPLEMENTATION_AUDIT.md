# Core Working Principle — Reconsider the Change Before Repairing Its Fallout

When a change causes broad regressions, do not automatically treat each symptom as a separate defect to patch. A growing chain of fixes is evidence that the original change, its scope, or its assumptions may be wrong.

**Stop and reconsider the initiating change before adding more repairs.** Use the saved known-good baseline as the comparison point. Reconstruct the original intent, identify the first change after the baseline, and compare its actual scope and dependencies with the intended outcome. Separate the essential goal from behaviors that were bundled into the implementation. If the approach is unsound, return to the baseline (or a clean branch from it) and design a smaller, different change.

Working rules:

1. **Protect the baseline.** Treat the saved live version as the known-good reference. Never overwrite it or use it as an experimental workspace.
2. **Find the first divergence.** Trace the actual commit history from the baseline forward. Do not assume the latest visible symptom or a later patch is the root cause.
3. **Question the design, not just the symptoms.** Ask whether the initiating edit was too broad, coupled unrelated behaviors, changed ownership/lifecycle assumptions, or relied on an unsafe premise.
4. **Do not accumulate compensating patches.** Pause runtime fixes while the original change is under review. A patch is justified only when evidence shows it addresses an independent defect or is part of a deliberately redesigned solution.
5. **Preserve the goal; be willing to replace the implementation.** Define the smallest behavior change that achieves the original intent with the fewest dependencies and side effects.
6. **Validate in stages.** Make one coherent, isolated change; review its diff; run focused checks; deploy to preview; then test on the target device. Do not stack another change on an unverified one.
7. **Keep evidence explicit.** Label findings as user-observed, source-discovered, hypothesis, implemented, deployed, or device-verified. Never promote a hypothesis to a root cause without evidence.
8. **Record the reasoning as we go.** Update this audit and the decision log at each meaningful milestone, including rejected approaches and why they were rejected.

**Decision test:** If returning to a working state requires a growing number of repairs, stop. Revisit the earliest relevant change and redesign it instead of digging deeper into the consequences.

This principle governs cleanup and regression work on cleanup/record-legacy-removal. Keep the known-good baseline and main/release untouched.

---

# Echo Pop — Initial Implementation Audit

**Audit date:** 2026-12-20  
**Repository:** `mazew888-hub/kids-sampler`  
**Scope:** Read-only review of the current default branch. Findings describe inspected source, not approved product direction. This is an initial audit, not a full QA pass.

## Executive summary

The current app has a substantial working music-making foundation, but several recently confirmed product requirements are not represented in the inspected persistence/navigation code. The largest gaps are three save slots, exact Continue restoration, and a dedicated audiovisual Gallery. The current Library is a Buddy-sound library, not a finished Gallery for complete audiovisual creations.

## Findings by area

### 1. Startup and session restoration

**Inspected:** `boot.js`, `crt.js`, `index.html`

- `boot.js` runs an authored CRT startup sequence and transitions into the Record experience. It is not itself a microphone auto-recording flow.
- `index.html` initializes the active mode with `cur='record'`.
- The main app opens IndexedDB database `sound-squad`, object store `s`, and loads a single saved `state` record plus its associated `take`.
- If no saved take/pad state is available, the app creates a synthetic `demoTake()`, auto-chops it into pads, and seeds a default beat pattern.
- The CRT Record layer has comments stating that each open should visually begin clear, with no old Buddies/rainbow until the first new recording. The visible startup sequence should be tested end-to-end to ensure the underlying demo data does not contradict that experience.
- The inspected state save serializes the main state object `S`; the active mode variable `cur` is separate and was not seen being included in that saved object.

**Product comparison:**
- The product requirement is three save slots, New Game starting in Record, and Continue restoring the entire creative environment exactly where it was left off. The exact New Game slot-selection and overwrite behavior remains open.
- The inspected implementation currently has one persisted creative state and defaults the active mode to Record. Three slots and exact active-mode restoration were not found.

**Status:** Material product/implementation gap; verify against any other branch or uninspected persistence layer before implementation.

### 2. Recording and editing

**Inspected:** `crt.js`, `crt-edit.js`, `index.html`

- Recording uses the browser microphone and `MediaRecorder`; microphone access is requested when recording is initiated, with user-facing failure messaging if access is unavailable.
- The Record UI models a take as audio data plus Buddy pads with start/end spans.
- `crt-edit.js` supports trimming a part by dragging its edge.
- Buddy gestures include dragging a Buddy to a trash/bin target and holding a Buddy still to favorite/keep its sound.
- The main app's `autoChop()` derives sound segments from the take and creates pad spans. `applyChop()` rebuilds pads from the current take while carrying selected per-pad attributes forward when appropriate.

**Product comparison:**
- The editing workflow aligns with the principle that a chosen span is assigned to a Buddy.
- Re-record/re-edit behavior still needs explicit tests to confirm no stale old audio survives in buffers, pad references, or dependent modes.

**Status:** Core workflow exists; stale-audio replacement needs targeted verification.

### 3. Persistence and Library

**Inspected:** `index.html`, `crt-lib.js`

- Main creative state is stored in IndexedDB database `sound-squad`, object store `s`, under the keys `state` and `take`.
- A separate `lib` key in the same object store holds the Library collection.
- The Library captures individual Buddy sounds as reusable audio records with a generated name, sample data, Buddy face/color metadata, and timestamp.
- Library entries can be previewed, renamed, reused in Buddy slots, shared/imported as audio, and organized in the current interface.
- The CRT Library screen describes favoriting a Buddy sound and presents a ranked list of saved sounds.

**Product comparison:**
- This is a **Buddy-sound Library**, not evidence of a complete audiovisual Gallery.
- The product direction includes a personal on-device Gallery for complete audiovisual creations and audiovisual sharing/export, with no public community/social gallery. That dedicated creation-saving/export workflow was not identified in the inspected Library code.
- The three-slot session system is not present in the inspected persistence model. Gallery is intended to be one shared collection independent of save slots, with automatic creation saving; that collection/export flow was not found in the inspected code.

**Status:** Library exists; save-slot and audiovisual Gallery requirements remain gaps or require further code discovery.

### 4. Current mode architecture

**Inspected:** `index.html`, `beats.html`, `drums.html`, `jam.html`

The current `MODES` array in `index.html` contains these nine entries:
- Record
- Beats
- Tunes
- Piano
- Drums
- Jam (internal ID `copy`)
- Paint Music
- Song Maker
- DJ

The Library is opened from a separate dock shelf, not listed in that mode array. This differs from the user-discussed nine-destination set, which groups Tunes/Piano together and includes Library. Preserve both lists until the product terminology and destination structure are reconciled.

The current app uses an iframe for Beats, Drums, and Jam. The parent app hides while those pages are active to reduce rendering cost.

#### Beats

- `beats.html` reads the parent app's pad data and tempo.
- Tapping a step updates the parent pad's beat pattern, calls the parent's hit function, and calls the parent's save function.
- This provides a direct connection to the current Buddy/pad material.

**Status:** Shared-state connection is present; verify full lifecycle and mode-switch persistence.

#### Drums

- `drums.html` first attempts to use the parent app's Buddy/pad audio and hit function.
- If that path is unavailable, it synthesizes percussion using oscillators and generated noise.

**Status:** Real Buddy audio is the primary path when available; synthesized fallback exists. The product rule is that substitute sounds must never silently masquerade as the child's recorded material.

#### Jam

- `jam.html` currently implements a two-player, turn-based circular/ring music activity.
- Each turn has a practice lap, a countdown, and two loops that record the player's part; the two players contribute inside/outside layers before a combined finale/playback.
- Its Buddy-like sources use four hard-coded duration/envelope stand-ins, and the tones are generated with oscillators.
- The inspected Jam page does not connect to the parent app's recorded Buddy buffers.

**Status:** This is a concrete prototype with a specific two-player mechanic, but its relationship to the intended Buddy-based improvisation/jamming experience needs product reconciliation. Do not casually replace the two-player concept; first establish whether it remains an intended Jam capability.

### 5. Other mode functionality visible in the main app

**Inspected:** `index.html`

- **DJ** uses the app's Buddy buffers and includes turntable/scratch behavior, pitch/reverse controls, and audio effects.
- **Paint Music** maps drawn strokes to notes on a musical scale and uses the selected Buddy/pad as the sound source.
- **Song Maker** stores up to eight tape/chapter entries containing beat patterns and tune patterns. Tapes can be named, deleted, and loaded into Beats and Tunes.
- **Tunes** and **Piano** are distinct entries in the current code.
- Piano includes a singing/pitch-detection flow (`HUM` / `humNotes`) with note-hit feedback. The complete proposed singing practice flow still needs a dedicated comparison against code.

**Status:** Meaningful functionality exists in these modes; further review should map each one to the product outline and confirm the intended boundaries.

### 6. Pause and Level Select

**Inspected:** `beats.html`, `drums.html`, and the main app's `newPageChannels()` integration.

- Beats and Drums contain pause overlays with Continue and Channels controls; Beats also exposes Clear.
- The Channels action calls the parent `newPageChannels()`, which opens `CRTGUIDE`.
- In the main app, this is a guide/level-selection surface layered above the mode page.
- Exact parity and audio pause/resume behavior across all modes has not yet been tested.

**Status:** Functional destination is present; terminology and behavior need a full mode-by-mode audit.

### 7. Transformation and effects ownership

**Inspected:** `index.html`

- The main app defines a shared `FX` object with Echo, Cave, Radio, and Underwater controls. The code comment says these effects shape every mode; they are applied through the main output chain and saved in `S.fx`.
- Piano has a sound/instrument wheel with many built-in instruments and the child's Buddy sounds as selectable sources.
- DJ has its own local turntable controls and effects (including pitch, reverse/Backwards, Echo, Robot, Crunch, Stutter, and related controls).
- The source includes an explicit comment: “Silly Voices itself was removed 18 Dec.” A prior conversation summary described a Silly Voices concept that transformed recorded Buddy sounds rather than the child's live voice, but the current code does not establish it as an active feature.

**Product comparison:**
- The user's confirmed model distinguishes Buddy-level sound edits (which travel with the Buddy) from mode-specific instrument/environment treatments (which stay with the mode). Each mode should remember its own Buddy settings, and the child initiates transformations; the app must not unexpectedly alter a Buddy.
- The current shared `FX` object is global across modes, not visibly scoped per mode. DJ has its own local treatment controls. This does not yet demonstrate the intended transformation ownership model or per-mode memory.
- The code's app-wide effects may be intended as a global listening/environment treatment rather than Buddy-level edits. Their ownership needs explicit product mapping before refactoring.
- Silly Voices should remain unresolved unless the user explicitly decides to restore it.

**Status:** Material state-ownership question. Map each existing effect to Buddy-level, mode-level, or global/session-level state before implementation changes.

## Priority gaps against confirmed product decisions

| Priority | Product requirement | Current evidence | Gap |
|---|---|---|---|
| P0 | Three save slots | One IndexedDB `state` record | No slot model/UI found |
| P0 | Continue restores full creative environment exactly | Active mode defaults to Record; mode not found in saved state | Exact session restoration not found |
| P0 | New Game starts in Record; slot-selection/overwrite behavior is still open | One persisted state; no explicit New Game slot flow found | New Game and slot-selection flow needs product definition and implementation |
| P1 | Shared Gallery independent of save slots; automatic audiovisual creation saving and external audiovisual sharing | Library stores reusable Buddy audio; Song Maker stores beat/tune patterns | Dedicated audiovisual creation gallery/export not found |
| P1 | Consistent Buddy audio across modes | Beats/Drums connect to parent; Jam uses stand-ins | Cross-mode source integration inconsistent |
| P1 | Buddy edits travel; mode treatments stay local and are remembered per mode | Main FX object is global across modes; DJ has local effects; Silly Voices removed | Effect ownership and per-mode persistence do not yet match the intended model clearly |
| P1 | No silent substitute audio | Drums has generated fallback | Fallback presentation/labeling needs explicit design |
| P1 | Complete nine-destination product structure | Code tray and user-discussed destination set differ | Resolve Library vs Gallery and Tunes vs Piano |
| P2 | Rename Channels with arcade-style language | Channels/CRTGUIDE is present | Wording change deferred by user |
| P2 | Full pause/audio behavior consistency | Partial pause UI found | Test every mode |

## Recommended audit sequence

1. Verify the exact startup experience on device, including demo-take initialization and the visible Record opening.
2. Trace all state writes and reads; map the single-state IndexedDB model and Library persistence.
3. Map all mode transitions, shared buffers, transport stop/resume, and state retention.
4. Test recording replacement and Buddy span edits for stale audio.
5. Trace complete audiovisual save/share/export behavior, if present elsewhere in the repository.
6. Test pause/resume and Channels/Level Select across every mode.
7. Convert confirmed product gaps into an implementation plan only after the product-level destination structure is reconciled.

---

**Audit integrity note:** Findings above are based on source inspection of the current default branch, not runtime/device testing. Absence in the inspected paths is recorded as “not found,” not proof that no related implementation exists elsewhere.


## 8. Record legacy-removal cleanup — branch-specific audit (2026-12-20)

**Scope:** Isolated branch `cleanup/record-legacy-removal`; not the original default or release branch.

### Changes made

- Removed the retired standalone Record screen markup, its hidden compatibility controls, Record-only CSS, legacy microphone/MediaRecorder pipeline, waveform rendering, and drag-to-bin editing code from `index.html`.
- Removed the empty legacy screen from routing and the old Record-route waveform draw call.
- Retained the CRT as the Record experience; the CRT's `cur === 'record'` visibility contract and `recHero` startup behavior remain.
- Retained shared microphone/audio helpers required by CRT recording and Piano singing practice: `getMic()`, `primeSpareAudio()`, and `freshAudio()`.
- Retained CRT sound segmentation/editing and undo dependencies: `autoChop()`, `applyChop()`, `undoStack`, `snap()`, and `undoTake()`.
- Retained the `renderRecord()` no-op refresh hook and its original position in `renderAll()`. The CRT render wrapper still uses this hook to redraw at the established point in the render sequence.
- Changed the CRT undo pointer path to call `undoTake()` directly instead of invoking the removed hidden `#undo` control.
- Updated trim audition behavior in `crt-edit.js`: on release after moving a trim edge, audition the selected span once; tapping the highlighted range auditions it once; tapping the Buddy continues to audition once. This is not continuous looping.

### Source-level verification performed

- Retired Record DOM IDs and old Record-only CSS selectors were checked for removal.
- Legacy recorder/waveform/drag-edit code paths were checked for removal.
- Shared microphone helpers, CRT chop/edit, undo state, startup flags, routing, render hook ordering, and CRT redraw wrapper were checked for preservation.
- References to removed hidden controls were checked; the CRT undo path was updated to avoid the removed button.
- JavaScript syntax compilation passed for the seven inline scripts inspected across `index.html`, `crt.js`, `boot.js`, `crt-edit.js`, and `crt-lib.js`.
- No automated test suite or browser-test configuration was found in the inspected repository.

### Preview-only startup correction

The separate Pages preview initially showed a black screen. A missing closing `</style>` tag was found and corrected in the preview repository's `index.html` immediately before the `#fx` element. The preview commit `9ab5032fa6bf1eadedc663affe10c93d22bef6ed` deployed successfully (Actions run `50747430613`). The user then confirmed that the preview loads on their phone.

**Important boundary:** This HTML correction was made in `mazew888-hub/sampler-preview`, not yet in this canonical repository branch. Compare the exact markup and tag order before porting it; do not infer that balanced tag counts alone prove correct placement.

### Test status and remaining work

| Test / check | Status |
|---|---|
| Preview deploy completed | Passed |
| Preview loads on user's phone | Passed — user confirmed |
| Source-level cleanup checks | Passed |
| JavaScript syntax compilation | Passed |
| CRT startup and opening interaction | Not yet functionally regression-tested |
| Record a new take | Not yet regression-tested |
| Trim-edge release plays selected span once | Not yet regression-tested on device |
| Tap highlighted span plays once | Not yet regression-tested on device |
| Tap Buddy plays once | Existing behavior; recheck in regression pass |
| Buddy audio across other modes | Not yet regression-tested |
| Save/reopen creations | Not yet regression-tested |
| Preview-only style correction reconciled into canonical cleanup branch | Pending |
| Final PR review / merge | Pending; do not merge yet |

The user's statement that the preview “Works!” refers to the page loading, not completion of the functional checklist above. Keep source inspection, deployment status, and device-tested behavior clearly distinguished.


### Follow-up: canonical cleanup branch startup fix (2026-12-20)

Compared the preview repository's working `index.html` with the canonical `kids-sampler` cleanup branch. The preview contained one additional `</style>` immediately before `<div id="fx"></div>`; this was the confirmed markup difference associated with the black-page fix. Ported that exact correction to `kids-sampler` branch `cleanup/record-legacy-removal` in commit `69b74746fc5757a257cbccf0e433c1948551b3f5`. No changes were made to `main` or `release`.

The preview loading confirmation validates the preview deployment only. The canonical cleanup branch still requires a fresh Pages deployment or equivalent preview and device regression. Do not mark functional Record tests as passed until the user tests them.


### 9. CRT recording-start failure observed on device (2026-12-20)

**User-observed result:** The preview reaches the CRT Record stage, but the microphone remains idle when recording should begin. No rainbow appears and no on-screen error is shown. This is recorded as a failed manual test, not a pass.

**Source trace:**
- CRT tap handling calls `startFlow()`.
- `startFlow()` awaits the shared `getMic()` / `getUserMedia()` request before it schedules the 3-2-1-GO countdown and calls `beginRec(stream)`.
- If the microphone request rejects, the code should show “I NEED EARS!”; if the request remains pending, the countdown and recording never begin and no catch message is shown.
- The corresponding `startFlow()`, `getMic()`, and startup `primeMic()` implementations were compared between `checkpoint/record-before-cleanup-2026-12-20` and `cleanup/record-legacy-removal`; these sections are unchanged. The legacy Record removal did not directly alter this path.

**Leading hypothesis (not confirmed):** The browser microphone request is remaining pending or being blocked during the startup/permission handoff. The startup screen also calls `primeMic()` shortly after the initial press; that permission-preflight interaction should be investigated alongside the later CRT recording request.

**Status:** Recording-start regression reproduced by user. Root cause not yet established. Do not merge. Next diagnostic is to establish whether the browser presents a microphone permission prompt at the point of failure, then instrument or correct the permission handoff without masking errors.


### 10. Follow-up: no microphone permission prompt (2026-12-20)

**Additional user observation:** At the failed CRT recording interaction, iOS shows no microphone permission prompt.

**More precise source finding:**
- The startup `primeMic()` in `boot.js` may set `window.__micOK=true` solely because `navigator.permissions.query({name:'microphone'})` reports `granted`; that path returns without acquiring a live microphone stream.
- Later, `startFlow()` copies that flag into `MICOK=true` before requesting a stream.
- The 650 ms “TAP ALLOW!” waiting indicator is conditional on `!MICOK`, so this preflight flag suppresses the only visible waiting feedback even if the subsequent `getUserMedia()` call has not resolved.
- The actual countdown and `beginRec(stream)` are scheduled only after `getUserMedia()` resolves.

This explains how the CRT can remain visually idle with no permission prompt or waiting message while the stream request is unresolved. It does not yet prove why the request is unresolved on the user's device. The cleanup branch and checkpoint share this same code, so this behavior predates the legacy-screen removal.

**Next diagnostic:** Verify whether the shared microphone capture works from Piano singing practice. That separates a general browser/device microphone problem from the CRT recording flow. No code change has been made pending this check.


### 11. Follow-up: live app microphone works; Piano unavailable (2026-12-20)

**Additional user clarification:** The microphone works in the current live app. Piano is temporarily unavailable because it is marked “coming soon” during ongoing updates, so Piano singing practice cannot be used as a diagnostic at this time.

**Diagnostic consequence:** A general microphone hardware failure is unlikely. The remaining comparison is between the live app's working browser context and the preview's failing CRT flow. The earlier stale-readiness-flag finding remains a valid explanation for missing feedback, but it is not by itself proof of the stream-request root cause.

**Next diagnostic:** Establish whether the preview was opened in Safari or in an in-app browser. Browser/webview permission behavior and origin-specific microphone permission can differ even when the application code is identical. No code change has been made; do not merge.


### 12. Follow-up: preview opened in Safari (2026-12-20)

**Additional user clarification:** The failing preview was opened in Safari on iPhone, not ChatGPT's in-app browser.

**Diagnostic consequence:** An in-app webview limitation is not the explanation. The live app's microphone works in Safari, but the preview is a different web origin, so its site-specific microphone permission may differ. The unresolved microphone stream request and stale readiness-flag feedback suppression remain the leading code-level concerns; neither is confirmed as the root cause.

**Next diagnostic:** Check Safari's microphone permission for the preview site itself (Safari address-bar aA menu → Website Settings → Microphone). Record whether it is Ask, Allow, or Deny before changing code.

### 13. Follow-up: countdown completes but recording state never appears (2026-12-20)

**Additional user observation:** With Safari's microphone permission for the preview set to **Allow**, the user retested. The CRT displays the full **3-2-1-GO** countdown, but after GO the screen remains unchanged: the microphone sits alone, with no rainbow or recording animation and no visible error.

**Diagnostic correction:** This observation supersedes the earlier leading hypothesis that the preview's getUserMedia() request is still pending before the countdown. The countdown is scheduled only after getMic() resolves, so the stream request has progressed far enough for the flow to reach the post-countdown handoff. The current failure boundary is therefore immediately after GO, at or within beginRec(stream), rather than the initial permission request.

**Source trace / leading hypothesis (not confirmed):**
- beginRec(stream) creates and starts the MediaRecorder, creates the analyser used for microphone-level/rainbow feedback, connects audio nodes, and only then changes the CRT mode to rec.
- The inspected sequence has no encompassing error handling around those operations. If an operation throws before the mode change, the countdown can finish while the UI remains on the idle microphone state, with no useful visible error.
- This sequence is a strong match for the reported symptom, but the exact failing operation has not been identified. The absence of a rainbow alone does not establish whether the recorder, analyser, audio graph, or state transition is failing.

**Status:** Manual device test failed after countdown. Safari microphone permission is confirmed Allow. Initial permission-prompt / pending-request theory is no longer the leading explanation for this specific attempt. Root cause remains unconfirmed. No code has been changed.

**Next action:** On cleanup/record-legacy-removal only, add targeted error handling and diagnostic feedback around the post-GO beginRec(stream) startup sequence. Capture which operation fails and ensure the user sees a clear failure state rather than a silent idle screen. If adding a timeout or handling late asynchronous results, stop any stream tracks that arrive after the attempt has been abandoned. Then deploy a fresh preview and retest on the user's iPhone. Keep main and release untouched; keep the PR unmerged until the full device regression passes.

### 14. Targeted post-GO failure containment added (2026-12-20)

**Change:** Added a try/catch around the GO-to-beginRec(stream) handoff in crt.js on cleanup/record-legacy-removal. If synchronous recorder/audio-graph/initialization work throws, the code now logs the exception with a [CRT] recording-start prefix, stops an active partial MediaRecorder without invoking normal take finalization, stops the acquired stream tracks, clears recorder references, returns the CRT to its resting state, and shows a visible TRY AGAIN! message.

**Scope boundary:** This is diagnostic containment, not a confirmed root-cause fix. It does not yet identify which browser API operation fails; the browser console error will identify the thrown exception on a device with remote inspection available. The normal recording path is unchanged when beginRec() succeeds.

**Commits:** kids-sampler cleanup branch: 1d16448abdedb480bc89961afe99cfa6afe76250. The same handoff guard was copied to the separate sampler-preview repository main branch: d1110dd7da4e38d42bef0bfbb7886b2ab92d7923.

**Verification status:** Source change is present in both branches. Device behavior and JavaScript runtime execution are not yet verified. Preview deployment status is pending confirmation. Do not mark recording as fixed or merge the cleanup PR until the user retests the deployed preview and the remaining regression checklist passes.

**Next:** Confirm the sampler-preview Pages deployment for commit d1110dd7da4e38d42bef0bfbb7886b2ab92d7923, then ask the user to retry one recording. If it still fails, the visible TRY AGAIN! message confirms the guarded startup threw; retrieve the Safari console exception if possible and fix the specific failing operation rather than broadening the workaround.

**Preview branch correction:** The Pages source is `sampler-preview` branch `cleanup/record-legacy-removal`, not `main`. The guard is present on the Pages source branch in commit `3e2f849b2a2b539ffc2aea931aed18ca70be113e`. A temporary copy made on the non-Pages `main` branch was reverted in commit `2626bd0711d8ce7264c718772a4a57991e9a0579`; `sampler-preview` main is back to its prior `crt.js` content. No deployment run was returned for the Pages-branch commit, so deployment is not yet confirmed.


### 15. Post-GO startup stage instrumentation (2026-12-20)

**User retest:** After the visible TRY AGAIN! containment was deployed to the preview, the user reports the countdown runs, then the microphone returns to its idle angry-face state with TRY AGAIN!. Tapping the microphone repeats the countdown and returns to the same failure state. This confirms the guarded synchronous `beginRec(stream)` call is throwing on the tested preview; retry is re-entering the same failing startup path.

**Change:** Added a lightweight stage marker immediately before each startup operation. On failure, the Safari-visible bubble now identifies the failing stage: `RECORDER`, `RECORDER START`, `AUDIO CONTEXT`, `MIC SOURCE`, `AUDIO ROUTE`, or `RECORD UI`. The console error also includes the stage and original exception. Existing cleanup of partial recorder state and microphone tracks remains in place. Normal successful recording behavior is unchanged.

**Scope:** This is diagnostic instrumentation, not a root-cause fix. It narrows the failing operation without requiring the user to access Safari's remote console. No root cause is claimed until the stage is reported. Only `cleanup/record-legacy-removal` is changed; `main` and `release` remain untouched. Do not merge until recording and the remaining regression checks pass.

**Next:** Confirm the Pages deployment of the instrumented preview branch, then ask the user to make one attempt and report the exact text after `TRY AGAIN:`.


### 16. Safari cache-busting for stage diagnostics (2026-12-21)

**User retest:** After the instrumented preview deployment, the user still reports the original plain `TRY AGAIN!` text rather than `TRY AGAIN: <stage>`. The deployed `crt.js` source contains the stage-specific bubble, so the plain message is inconsistent with the instrumented file being executed.

**Finding:** The HTML loaded `crt.js` from an unversioned URL (`crt.js`). A page-level query string does not guarantee that Safari will re-fetch that separate JavaScript asset. A cached pre-instrumentation `crt.js` is therefore a plausible explanation; it is not yet proven.

**Change:** Add a commit-specific query string to the CRT script URL in both the cleanup source branch and the Pages preview branch: `crt.js?v=3341cdf`. This forces a distinct asset URL for the diagnostic build without changing recording logic.

**Next:** Deploy the preview branch, open the newly versioned preview URL, and make one CRT recording attempt. Report the complete bubble text. If it still says only `TRY AGAIN!`, inspect whether another failure path is rendering that text before changing the recorder again.

**Safety:** No changes to `main` or `release`; PR remains unmerged.

### 17. Maintainability and hidden dependency review (2026-12-21)

**User concern:** The user asked whether it is normal for individual code elements to be this fragile, whether the code should be structured to make dependencies and failures easier to understand, and whether this concern should be tracked.

**Assessment:** Some browser-audio complexity is expected, particularly around iOS Safari microphone permissions, MediaRecorder lifecycle, AudioContext activation, and media-stream routing. However, the cleanup and recording investigation exposed avoidable maintainability risks: shared behavior was not clearly separated from the retired Record UI, dependencies were not obvious from the code boundaries, and a multi-step recording startup could fail without identifying which operation failed. These are not standards we should simply accept as normal.

**Direction:** Treat this as a maintainability work item, not as permission for an immediate broad rewrite. After the current recording failure is diagnosed and the functional regression pass is complete, review the audio/recording architecture with these goals:

- Make feature-specific UI and shared audio services clearly distinct.
- Make dependencies between CRT, shared microphone capture, audio context, recorder lifecycle, and other modes explicit.
- Give startup, failure, retry, and cleanup well-defined ownership and state transitions.
- Preserve original errors and provide stage-specific diagnostics; avoid generic failure handling that hides the cause.
- Identify shared functions and state before deleting or moving code; document why retained hooks/order dependencies exist.
- Add focused regression checks for shared behavior before and after changes, especially recording, trim audition, undo, Buddy audio, mode switching, and Piano singing when that mode is available.

**Current diagnostic status:** The cache-busting preview deployment for commit `a57f07837745be2f32ab60e0523555e21d81175d` completed successfully (GitHub Actions run `50752843401`, conclusion `success`). This confirms deployment only; it does not confirm the CRT recording issue is fixed. The next device test must establish whether the visible stage-specific diagnostic is now running and whether recording starts.

**Priority:** Track as a P1 maintainability / regression-risk item. Do not undertake a broad refactor while the current recording failure is unresolved. Keep `main` and `release` untouched and the cleanup PR unmerged until the device regression checklist passes.


### 18. CRT failure isolated to MediaRecorder construction (2026-12-21)

**User retest:** On the newly deployed cache-busted preview, the visible error is exactly `TRY AGAIN: RECORDER`.

**Source trace:** The diagnostic marker is set immediately before `new MediaRecorder(recStream)` in `beginRec(stream)`. The marker remains `RECORDER` until after that constructor returns and the recorder event handlers are assigned. Therefore the failure is occurring in this constructor-stage block, before `rec.start()`, AudioContext/analyser creation, microphone-source connection, audio routing, or the recording UI transition. The stage also covers the preceding simple assignments to `recStream` and `recChunks`, although the MediaRecorder constructor is the substantive operation in that block.

**Diagnostic conclusion:** Microphone acquisition has succeeded far enough for the countdown to run and pass a stream into `beginRec`. This is not evidence of a microphone-permission failure. The current leading suspect is construction of `MediaRecorder` with the acquired stream in iOS Safari, but the exact exception and cause are not yet known.

**Next diagnostic:** Surface the caught exception's `name` in the CRT bubble (and retain the full `name` and `message` in the console log), then deploy a fresh cache-busted preview. Do not guess at a MIME type or alter the recording pipeline until the exception is known. If the exception points to stream state/track validity, inspect the acquired stream's audio tracks; if it points to unsupported recorder configuration, check Safari's supported MIME types and choose a compatible format deliberately.

**Status:** Failure boundary narrowed to MediaRecorder construction; root cause still unconfirmed. No production behavior change or broad refactor authorized by this diagnostic. Keep `main` and `release` untouched and the PR unmerged.


### 19. MediaRecorder exception-name diagnostic (2026-12-21)

**Change:** Extended the existing post-GO recording-start catch block to show the caught exception name in the CRT bubble, for example `TRY AGAIN: RECORDER (NotSupportedError)`. The console now records the startup stage plus the exception name and message explicitly, while retaining the original exception object. The existing partial-recorder and microphone-track cleanup remains unchanged.

**Cache handling:** Updated the CRT script URL in `index.html` to `crt.js?v=recerr1` on both `cleanup/record-legacy-removal` branches (the source repository and the Pages preview repository), ensuring Safari requests this diagnostic asset under a fresh URL.

**Scope:** Diagnostic-only. No MIME type, recorder configuration, microphone acquisition, audio graph, or recording behavior was changed. No changes to `main` or `release`; the cleanup PR remains unmerged.

**Commits:** kids-sampler `crt.js`: `2ff7c8781d3d38558aa8aecd6a18cb4454378736`; kids-sampler `index.html`: `d4a09fde47929cf640ec814d479649bfb478b3ac`; sampler-preview `crt.js`: `d4bcf83f38626d980392a8ab6daadcfa96e56c49`; sampler-preview `index.html`: `ede9a76d2a950973f5b33c9a475b8df2ab578c81`.

**Deployment:** The sampler-preview Pages build and deploy completed successfully in workflow run `50755787560` (all three jobs succeeded). The deployed preview uses the fresh script URL `crt.js?v=recerr1`. Preview URL: `https://mazew888-hub.github.io/sampler-preview/?v=recerr1`.

**Next:** Ask the user to make one recording attempt and report the exact exception text. That name should determine the next investigation; do not select a MIME type or alter the recorder pipeline before that result is known.


### 20. Compact MediaRecorder availability diagnostic (2026-12-21)

**User retest:** The exception-name bubble was clipped by the fixed-width CRT speech bubble. The visible text began `TRY AGAIN: RECORDER (Refere...`, strongly suggesting a ReferenceError but not confirming the full exception name or message.

**Change:** Added a safe availability check using `typeof MediaRecorder !== 'undefined'` (expressed as a boolean) to the existing catch diagnostic. The browser console now records the startup stage, exception name, exception message, MediaRecorder availability, and original exception object. The CRT bubble now displays a short, legible diagnostic: `NO RECORDER API` when the global is absent, `REF ERROR` for a ReferenceError, the exception name when short enough, or `REC ERROR` otherwise. This avoids changing the fixed bubble geometry.

**Scope:** Diagnostic-only. No MIME type, recorder options, recording behavior, audio routing, or permission handling changed. Keep `main` and `release` untouched and the cleanup PR unmerged.

**Cache handling:** Bumped the CRT script URL to `crt.js?v=recerr2` in both the canonical cleanup branch and the Pages preview branch so Safari requests the updated diagnostic asset.

**Next:** Confirm the preview deployment, then ask for one recording attempt and the compact bubble text. Do not change recorder configuration until this distinguishes a missing API from another constructor error.


### 21. Restore CRT recording finalization after Record-screen removal (2026-12-21)

**Root cause:** The CRT recorder assigns `rec.onstop = finishRec` in `crt.js`, but the `finishRec()` implementation had lived in the retired Record-screen section of `index.html`. Removing that screen also removed the finalizer while leaving the CRT reference intact. The callback lookup therefore throws a `ReferenceError` during recorder setup, before `rec.start()`. This matches the user's iPhone Safari result, `REF ERROR`, and the source history confirms the previous finalizer's role.

**Restored ownership:** Moved the required finalization behavior into the CRT module: collect the MediaRecorder Blob, decode it to an AudioBuffer, downmix to mono Float32 audio, normalize the peak, snapshot the previous take, assign the new `S.take`, rebuild Buddy spans with `applyChop(false)`, refresh playback audio with `freshAudio()`, and start the CRT's own `crtSingBack()` sequence. The microphone tracks are stopped after capture. The retired Record screen remains removed; no old DOM or UI was restored.

**Defensive handling:** The CRT now owns its recorder variables locally and checks that its finalizer exists before constructing the recorder. Finalization errors are logged and return the CRT to a retryable state rather than leaving it stuck in the stopped/recording flow.

**Cache handling:** Bumped the CRT script URL to `crt.js?v=recfix1` in both cleanup branches.

**Scope:** Targeted restoration of the existing recording-to-take pipeline. No MIME type or recorder options changed. No changes to `main` or `release`; the cleanup PR remains unmerged. Runtime recording and playback still require the user's device retest.

**Next verification:** Confirm the Pages workflow succeeds, then test a fresh recording through the rainbow, Buddy creation, sing-back playback, and trim audition on iPhone Safari.

## 22. Temporary CRT Buddy visibility diagnostic
- Added a temporary, post-sing-back diagnostic only; recording, decoding, chopping, and playback behavior are unchanged.
- If the Buddy display remains empty, the CRT bubble reports a compact pad / decoded-buffer / geometry count plus hidden and rendered Buddy counts (`B#/#/# H# V#`); the structured console object also captures arrival readiness. A matching structured object is also logged as `[CRT Buddy diagnostic]` for browser inspection.
- Remove this diagnostic after the visibility failure is identified; it is not intended as a permanent player-facing feature.

## 23. Unconditional CRT sing-back watchdog state diagnostic (2026-12-21)
- The earlier `TICK` watchdog only displayed when the sing-back run was still current and `M.mode === 'sing'`; if either condition failed, it produced no visible result and concealed the state transition being investigated.
- Replaced that conditional with an unconditional three-second report. It records whether the timer fired, the run token, whether that run is still active, the current mode, recorder state, pad count, and the current arrival flags. The bubble reports a compact state code: `D=...` when the run remains active or `D!...` when it has been cancelled, followed by the current mode and an `R` suffix if recording is active.
- Diagnostic-only. No recording, audio, Buddy visibility, timing, or state-transition behavior is intentionally changed. The diagnostic bubble may temporarily replace the existing `LISTEN!` message.
- Cache-busted the CRT script URL to `crt.js?v=buddycheck4` in both cleanup branches.
- **Deployment status:** Source and preview commits were created; the latest preview Pages deployment has not yet been confirmed. Do not ask the user to retest until the Pages deployment for the new preview commit completes successfully.
- Keep `main` and `release` untouched; keep the cleanup PR draft and unmerged.


## 24. CRT Buddy sing-back landing visibility fix (2026-12-21)
- The `D=SIN` watchdog result confirmed the sing-back timer fired while its original run remained active in `sing` mode; the recorder was no longer active. This ruled out a cancelled run or a stuck recording state as the immediate explanation.
- Code inspection found that `drawBuddies()` intentionally hides every Buddy whose `arrived[i]` flag is false. The sing-back `ride()` landing callback animated the Buddy back to its slot but never changed that flag to true. As a result, the stationary Buddy could remain hidden after the ride animation.
- The landing callback now marks that Buddy as arrived and redraws the Buddy layer after its landing animation completes. This is limited to the sing-back arrival handoff; recording, decoding, chopping, and audio scheduling are unchanged.
- Bumped the CRT script cache key to `buddycheck5` in both cleanup branches.
- **Deployment status:** Source and preview changes are committed; the new preview deployment must complete successfully before another device test. The previous `D=SIN` result applies to the prior deployed diagnostic build, not this fix.
- Keep `main` and `release` untouched; keep the cleanup PR draft and unmerged.


## 25. CRT Buddy delayed visibility; arrival animation not observed (2026-12-21)

**User retest after successful `buddycheck6` deployment:** Buddies now appear after a period of time, but the user does not see them animate into their positions. This confirms eventual Buddy visibility/rendering has improved; it does not establish that the intended travel animation is playing.

**Relevant lifecycle found in source:**
1. `crtSingBack()` switches to `sing`, resets `arrived` to false for every pad, and schedules one `ride(i, run, ...)` call per usable recorded buffer.
2. `drawBuddies()` excludes any Buddy whose `arrived[i]` flag is false. This is the visibility gate.
3. `ride(i, run)` obtains the first segment from `segsOf(i)[0]`. With geometry and a current run, it creates the Buddy pop-up, rainbow-travel energy, and landing effects; the landing callback marks the Buddy arrived and redraws it.
4. If the segment is missing **or** the run token is stale, `ride()` currently takes a shared fallback branch: mark arrived, rebuild the Buddy list, and draw directly at the final slot. That path intentionally bypasses the travel animation. The two reasons are conflated in the current condition.

**Leading hypothesis:** The reported delayed stationary appearance is consistent with the direct-reveal fallback, especially if the per-Buddy first segment is absent. This is not confirmed. The existing aggregate `geo` diagnostic counts pads with any segment; it does not prove that each individual Buddy has the specific first segment needed by `ride()`, nor does it identify which fallback reason was taken.

**Next diagnostic work:** Split and log the fallback reasons per Buddy (missing segment versus stale run), and capture the per-pad first-segment availability alongside the scheduled ride and effect timing. Inspect whether the effects are created and remain active through the render loop. Only then decide whether the fault is geometry, scheduling/run cancellation, or effect rendering.

**Maintainability action:** Add source comments and a focused Buddy-flow note documenting the lifecycle, the visibility gate, the direct-reveal fallback, and the distinction between intended animated arrival and fallback reveal. Comments are explanatory only; no runtime behavior is changed in this documentation pass.

**Status:** Buddy visibility has improved; animated arrival remains unresolved. No new user test is requested until a meaningful diagnostic/code change is deployed. Keep source and preview synchronized on `cleanup/record-legacy-removal`; do not touch `main` or `release`.


## 26. Buddy images absent while audio and click VFX remain active (2026-12-21)

**Observed (user/device):** On the latest test, no Buddies render. Tapping either the rainbow audio or the expected Buddy positions still produces a small VFX effect at the corresponding position and plays the audio. This differs from the previous test, where Buddies eventually appeared but did not travel into place.

**Discovered (source):** The seated Buddy image path is separate from the click/VFX/audio path. `drawBuddies()` first applies `budsHidden()`, then populates `BUD.list` for eligible pads and calls `animBuddies()`. That function places each Buddy with `imgAt()`. Buddy sprite creation uses `sprite()`, which returns `null` while an image is pending and also clears its pending marker on image load error. `imgAt()` hides the image element when no sprite is available. The current diagnostic's `visible` value is only `BUD.list.length`; it does not prove that an image loaded or that the corresponding DOM image is displayed. `POOF.buds[i]` is also an explicit per-Buddy hide gate. The VFX effects are drawn through the independent `fx` layer.

**Interpretation:** Audio playback and tap VFX working show that the sound and interaction paths are alive. They do not establish that the Buddy sprite image has loaded or that the seated Buddy image element is visible.

**Hypotheses (unconfirmed):** The current blank state could be caused by a global visibility gate (`FRESHOPEN` / mode), per-Buddy poof state, empty render-list membership, sprite generation/load failure, or image-element placement/visibility. Do not select one without the expanded diagnostic.

**Next diagnostic:** For each Buddy, record: `budsHidden()` result and reason; `arrived[i]`; `POOF.buds[i]`; render-list membership; sprite key and whether it is cached, pending, loaded, or errored; and the corresponding image element's `display`, `src`, and geometry/transform state. Keep the existing audio/VFX evidence separate. Update the technical flow note and decision log when the cause is established. No device retest until a diagnostic change is committed to both branches and preview deployment succeeds.

**Status:** Regression observed; audio and click VFX still work; Buddy image rendering unresolved. No runtime fix has been made for this new observation.


## 27. Buddy image-render instrumentation implemented (2026-12-21)

**Implemented:** Added sprite lifecycle tracking (loaded, pending, error, font-blocked) and a per-Buddy render snapshot. It records the global visibility gate, mode, FRESHOPEN, arrival and poof flags, render-list membership, sprite state, and the corresponding image element's completion, natural width, computed visibility/display, and layout bounds.

**Diagnostic output:** The end-of-sing-back bubble now reports render-list count, visible image count, loaded/pending/error sprite counts, global gate state, and poof-hidden count. The console diagnostic includes per-Buddy detail. The cache key was bumped to buddycheck7.

**Scope:** Diagnostic-only. No Buddy visibility, sprite-generation, click, audio, or animation behavior was intentionally changed. This instrumentation is intended to identify which stage is failing before any runtime fix is attempted.

**Verification status:** Commits were made to both cleanup/record-legacy-removal branches. Preview deployment and device behavior are not yet verified. Do not ask for a device retest until the Pages workflow succeeds.


## 28. Additional rainbow, lift, audio-sync, and countdown observations (2026-12-21)

**Observed (user/device):** The user reports lifted audio segments leave the original waveform, brackets, and rainbow visible underneath; rainbow formation audio appears ahead of the light; isolated bracket/wave shapes appear to drift downward while the mic wiggles; preview rainbow/VFX/heart geometry is narrower and more inward than live on iPhone; and a beep occurs after mic landing but before countdown.

**Source findings (not yet causal proof):**
- renderBulge() composes the lifted-row presentation from CV.BASE, optional CV.LV, cut-out row strips, and a separate lifted-row canvas. composeBase() draws the rainbow and the full parts image to the base canvas. The report that the original rainbow/waveform/brackets remain beneath the lifted strip is consistent with a missing/incorrect cutout or layer composition, but the exact cause needs visual comparison and inspection of BASE.ptClip / BUL.noRB and live-layer state.
- Sing-back scheduling places the Buddy bracket/tone at t0, ride at t0+.08, and Buddy sound/visible singing at t0+LEAD (LEAD=.3). This is a separate sequence from initial rainbow formation; inspect initial reveal/audio head timing separately.
- Layout construction derives the screen-space path and slots from D.phone plus the responsive transforms (wideLayout() / tallPhone()). The base rainbow path has edge-bleed handling in rbBox(), but VFX/heart/slots use transformed layout coordinates. The live-vs-preview mismatch needs an exact same-device comparison before adjusting geometry.
- The landed old-take poof path emits a short tone for each poof item using tone(520-i*18,180,.22,.045,'sine') before the countdown schedule. This is a plausible source of the pre-countdown beep if the observed test took that path. Sing-back separately emits tone(660,990,.09,.05,'sine') at each Buddy turn. Confirm the exact flow before changing either cue.

**Priority:** Buddy rendering and audio/light synchronization remain core correctness. Lift masking and live geometry parity are important presentation regressions. Falling bracket fragments are logged as lower-priority polish. Pre-countdown beep requires flow-specific confirmation.

**Status:** Observations logged; no runtime fixes for these five issues have been made. The Buddy render diagnostic (buddycheck7) remains the next device diagnostic after deployment is confirmed.


## 29. buddycheck7 deployment status (2026-12-21)

**Deployed:** Preview Pages workflow 50766581649 completed successfully for commit a2b5b67327fa1791e114e8f8c2d1601c0eb5a8d9. This includes the Buddy sprite lifecycle tracking, per-Buddy render snapshot, concise on-screen diagnostic, and buddycheck7 cache key. **Not yet verified:** No device diagnostic output has yet been captured to establish which render stage is failing. A later documentation-only workflow was still in progress; it does not alter the runtime diagnostic.


### 30. Pre-countdown beep — exact startup sequence clarified (2026-12-21)

**Observed (user/device):** The sequence is: title screen → Buddy jumps from the title logo to the top-left position → Buddy lands → Buddy sits briefly → isolated beep → countdown begins. The beep has no visible/action association and therefore feels detached from the interaction.

**Correction to the investigation framing:** Do not treat this primarily as an old-take poof symptom. The earlier source inspection found a tone in the landed old-take poof path before countdown scheduling, but that is only a candidate until it is matched to this exact title-to-recording flow. The new observation specifically identifies the startup sequence after the title screen.

**Next source trace:** Follow the title-screen exit, Buddy launch/landing callback, post-landing pause, beep/tone invocation, and countdown timer in execution order. Determine whether the tone is part of the startup sequence, a leftover poof/confirmation cue, or a separate scheduled sound. Record the call site and timing before making a targeted change.

**Status:** User observation clarified; no runtime change made. Do not remove the tone based on the earlier hypothesis alone. Keep source and preview synchronized on `cleanup/record-legacy-removal`; do not touch `main` or `release`.


### 31. Record screen removal — baseline and ownership boundary reconstructed (2026-12-21)

**History discovered (source repository):**

- `c3ba76201c0802f1e575c9880c78abacb37f0f7e` (17 Dec, 04:20 local) is the last commit immediately before the removal chain. Its `index.html` still contains the complete standalone Record screen: the illustrated mic, recording controls, waveform, Buddy pads, and editing/bin controls. Treat it as the **pre-removal checkpoint candidate**, not yet as a device-verified known-good release.
- `ca5f783ca10551712315141306f34e295a2021bc` (17 Dec, 07:57 local) is the removal change. The comparison from `c3ba762` to `ca5f783` spans two commits; the runtime removal itself changes `index.html`, with a small prebuild-check adjustment and removal of reference images. A second commit, `d26d8e96643ee2967016bd3ace71a25c879a68b4`, carries the same removal patch in the later history that leads to v48.
- **`crt.js` is unchanged across the actual `c3ba762` → `ca5f783` removal boundary.** In particular, the Buddy drawing/animation functions and CRT recording-start sequence were already present before the old screen was removed.

**What the removal actually did:**

1. Deleted the visible standalone Record screen markup.
2. Replaced the removed DOM with hidden stand-ins for legacy IDs (`recbtn`, `recring`, `recico`, `recsay`, `mysounds`, `wave`, `undo`, `autochop`, `recpads`, and `bin`).
3. Added an early return in `renderRecord()` when `window.CRT` exists, preventing the legacy screen from rebuilding its Buddy pads.

It did **not** remove the legacy `finishRec()` in `index.html`, nor the old event wiring attached to the now-hidden Record controls. The CRT's `beginRec()` still assigns the shared `finishRec` callback, while CRT already replaces the legacy `singBack()` with `crtSingBack()`. The resulting design is a **visual replacement with a compatibility bridge**, not a complete migration of recording ownership: CRT starts/stops capture and owns the visible sequence, while the legacy app finalizer still decodes and normalizes audio, updates `S.take`, applies chopping, and refreshes playback. Hidden DOM stand-ins keep old references from failing.

**Causal assessment:**

- The removal commit itself does not change `crt.js` or the Buddy renderer. Therefore it is **not direct source evidence** for the later missing-Buddy rendering regression.
- It does leave a fragile ownership seam: CRT capture depends on legacy finalization and hidden DOM compatibility. This remains worth redesigning, but it must not be treated as the cause of every later symptom without evidence.
- Later, separate changes introduced additional Buddy visibility state: `1da5483` added the per-Buddy `POOF.buds` hide gate for the old-take clearing sequence; `61fc549` added the `FRESHOPEN` gate to keep previous-session Buddies hidden until a new recording. The current source has both gates and the arrival/sprite/image diagnostics. These are investigation leads, not confirmed causes. Current code resets `POOF.buds` at the end of the old-take clearing sequence and clears `FRESHOPEN` as recording starts/finalizes.
- The `buddycheck7` device diagnostic records global visibility state, per-Buddy arrival/poof state, render-list membership, sprite status, and actual image-element visibility. Its output is still needed to identify which stage fails on the device.

**Status:** History and the removal's actual scope are reconstructed. No runtime code, branch pointer, or deployment was changed. Do not roll back to `c3ba762` yet: first establish whether the retained compatibility bridge is implicated, and distinguish that from later Buddy visibility/rendering changes. The pre-removal checkpoint remains a candidate pending confirmation of its device state.


### 32. Cleanup branch — legacy recorder removal and later migration (2026-12-21)

The earlier section records the first, 17 Dec visual removal (`ca5f783`). The cleanup branch then made a **second, materially different change**: it removed the remaining legacy Record DOM and recorder implementation.

**Immediate pre-cleanup checkpoint:** `6beb6401c2d4daf01185af40ef2822507cfd6755` (v60) is an ancestor of the cleanup removal. It still contains the hidden compatibility DOM and the global `finishRec()` in `index.html`. The compare from this checkpoint to the cleanup removal is 44 commits; it is the immediate pre-cleanup comparison point, not a claim that v60 is the original pre-screen-removal baseline.

**Cleanup sequence:**

1. **`4ca8e26b2b2a` — “Remove retired Record screen and legacy recorder.”** This deletes the hidden Record stand-ins, the old Record screen CSS/markup, old recorder variables and event handlers, and the global `finishRec()` from `index.html`. It also removes the old `renderRecord()` hook from `renderAll()`.
2. At this commit, **`crt.js` still has `rec.onstop=finishRec` in `beginRec()`, but no local `finishRec()` exists.** The function that recording completion depends on has been deleted before its replacement is added. This is a concrete broken dependency, not merely a possible architectural concern.
3. **`e9e3eab59835` — “Reconnect CRT redraw and undo without legacy Record DOM.”** Changes the CRT redraw wrapper from `renderRecord` to `renderAll`, so CRT redraw still follows app-level updates after the old hook is removed.
4. **`7a312e5b2aff` — “Preserve Record redraw hook without legacy screen.”** Restores a no-op `renderRecord()` in `index.html` and calls it from `renderAll()`. This preserves the shared refresh contract without restoring the old screen.
5. **`e39114827e78` — “Restore CRT recording finalization.”** Adds CRT-owned recorder state (`rec`, `recStream`, `recChunks`) and a local `async finishRec()`. The finalizer stops microphone tracks, builds and decodes the recording, downmixes and normalizes it, snapshots the prior take, updates `S.take`, applies chopping, refreshes audio, and starts `crtSingBack()`. `beginRec()` now checks that the finalizer exists before starting the recorder.

The compare from `4ca8e26` to `e391148` spans **32 commits**. The intervening history includes several recording-start diagnostics and error-reporting changes before the finalizer is restored. Those diagnostics should not all be assumed to share one cause; the missing finalizer itself is directly established by the source diff.

**Current architecture verified on `cleanup/record-legacy-removal`:**

- `index.html` no longer contains `s-record`, `recbtn`, `recpads`, `wave`, the old global `finishRec()`, or the old Record-button handler.
- `crt.js` now owns `beginRec()`, `finishRec()`, `stopRec()`, and the CRT sing-back callback.
- The no-op `renderRecord()` remains as a shared refresh hook; `renderAll()` calls it, and CRT wraps `renderAll()` to redraw its surface.
- The CRT still calls the shared app-level `undoTake()`; this is an explicit code-level dependency, not a hidden DOM placeholder.
- Runtime files `index.html`, `crt.js`, `boot.js`, `crt-edit.js`, and `crt-lib.js` have matching blob hashes in source and preview repositories.

**Revised causal assessment:** The product decision to make CRT the only visible Record experience is not itself the defect. The first removal (`ca5f783`) kept a compatibility bridge. The later cleanup (`4ca8e26`) removed the legacy implementation before moving its finalizer into CRT, creating a demonstrably broken intermediate state. The later migration repaired that specific ownership gap. Do not roll back the entire CRT-only direction on this evidence alone.

**Separate Buddy issue:** The Buddy arrival change (`286633a`) and subsequent `buddycheck7` diagnostics concern the seated Buddy visibility lifecycle. They are not the same defect as the missing recording finalizer. Continue to use the deployed per-Buddy diagnostic to identify the actual visibility failure; do not conflate the two.

**Status:** Source history and the current recorder ownership are now established. No runtime code or branch pointer was changed during this investigation; only the audit/decision documentation is being updated. The exact device state at the immediate pre-cleanup v60 checkpoint has not been independently verified.


## 2026-12-21 — Buddy visibility: reassessing the earliest state gates

The current Buddy symptom is: seated Buddy images are absent, while tapping the corresponding sound/slot still plays audio and produces local VFX. The source shows that playback and VFX are independent of the seated Buddy image layer, so this symptom does not by itself indicate a sprite-load failure.

**A concrete global-gate candidate is now identified.** In the earlier `61fc549` checkpoint, `FRESHOPEN` was initialized to `false`. In the current cleanup branch it is initialized to `true` (19 Dec change). `budsHidden()` returns true whenever `FRESHOPEN` is true, and `drawBuddies()` then hides every seated Buddy image before sprite placement. The flag is cleared only by `stopRec()` / `finishRec()` after a new recording. Meanwhile `poke()` calls `hit()` and emits its local reaction/VFX without checking `FRESHOPEN`. Therefore, a session with an existing take but no new recording since page load can produce exactly the reported pattern: audio and VFX work while every Buddy image remains hidden.

This is a **source-proven mechanism and strong hypothesis**, not yet a confirmed explanation of the user's exact device state. The next assessment should establish the intended startup contract: whether existing saved audio should remain playable while its Buddies are hidden, and when the fresh-open gate should end. Do not add another diagnostic, force Buddy visibility, or patch individual rendering stages before resolving that product/state decision.

The earlier `POOF.buds` change (`1da5483`) is a separate temporary old-take-clearing mechanism. Its reset is scheduled when the clearing sequence transitions to countdown; it is not currently the strongest explanation for persistent invisibility. The later arrival gate (`arrived[i]`) is also separate and should not be treated as the initiating change without evidence.

**Status:** source-discovered; strong hypothesis; not device-verified. No runtime code changed.


## 2026-12-21 — Recovered pre-removal rendering investigation evidence

Inspected the pre-removal checkpoint `c3ba76201c0802f1e575c9880c78abacb37f0f7e`.

At the top of `index.html`, a source comment explicitly documents that the old screens underneath the CRT “were still drawing every frame under the TV, and showed through at startup.” The associated rule hides `#fit` while `html.tv` is active and pauses CSS animations in that subtree. This is evidence of an underlying screen-layer rendering/lifecycle problem, not merely an obsolete Record screen.

At that checkpoint, the hidden `#fit` layer contains `s-record`, `s-beats`, `s-tunes`, `s-drums`, `s-piano`, `s-voices`, `s-copy`, `s-paint`, `s-song`, and `s-dj`. These correspond to then-existing app screens/modes. Do not label all of them obsolete or delete them based on this evidence: the comment proves continued drawing beneath the CRT, not that their features were unused. Trace their rendering loops and ownership separately from their CSS visibility.

The same checkpoint contains a separate cream `#splash` / `#splashimg` / `#splashname` startup overlay. A later source comment says the old cream “Echo Pop” splash was deleted because it flashed before the CRT start screen. This is distinct from both the underlying mode-screen layer and the retired standalone Record UI.

**Recovered distinction:** (1) old cream startup splash; (2) underlying app screen layer continuing to draw beneath the CRT; (3) retired standalone Record screen. Treat these as separate findings. “Hidden” does not mean “unused,” and “still drawing” does not mean “safe to delete.” The original cleanup scope must be reconstructed before choosing removal boundaries.

Evidence: checkpoint `c3ba76201c0802f1e575c9880c78abacb37f0f7e`, `index.html` line 16 and lines 53–55; Record-screen removal commit `ca5f783ca10551712315141306f34e295a2021bc`.

---

# Current Session Handoff — 2026-12-21

## Original objective and scope — requires one explicit confirmation

The records contain two distinct starting points that must not be conflated:

1. **Technical startup/rendering issue:** recovered source evidence at checkpoint `c3ba76201c0802f1e575c9880c78abacb37f0f7e` says the old app screens beneath the CRT were continuing to draw and showed through at startup. The same checkpoint has a separate old cream splash overlay that was later removed because it flashed before the CRT start screen. These are separate rendering/lifecycle concerns. The exact original user-reported symptom and success criteria need to be confirmed before choosing a fix.
2. **Product-level implementation gaps:** the initial audit identified three save slots, exact Continue restoration, and a dedicated audiovisual Gallery as major gaps against confirmed product decisions. These are a separate product roadmap, not the same technical startup issue.

The confirmed product decision that CRT is the only visible Record experience is a desired outcome. The historical cleanup/removal implementation is not itself the objective and must not be defended merely because work has accumulated around it.

## Current repository state

- Source: `mazew888-hub/kids-sampler`, branch `cleanup/record-legacy-removal`, latest documentation commit before this handoff: `ef7f2a9bc228a81e0cd9393e10bc125f4879b3d4`.
- Preview: `mazew888-hub/sampler-preview`, branch `cleanup/record-legacy-removal`, latest documentation commit before this handoff: `2d7d446c883fe74ad65d9c7bfc04ca79cc34e44b`.
- `PROJECT_WORKFLOW.md`, `IMPLEMENTATION_AUDIT.md`, and `DECISION_LOG.md` were reread in both repositories in this session. The three canonical records were aligned before this handoff update.
- Eight runtime files were verified byte-identical across source and preview.
- `main` and `release` remain untouched.
- Draft PR #1 remains open and unmerged. No runtime code, deployment, or merge was performed in this session.

## Regression firewall — do not let these replace the original objective

The following are later issues or consequences in the cleanup/diagnostic chain, not automatically the primary task:
- The intermediate missing `finishRec()` dependency introduced during the legacy-recorder deletion sequence. It was later restored in CRT; do not reopen it without new evidence.
- Buddy arrival/visibility behavior, including `FRESHOPEN`, `POOF.buds`, `arrived[i]`, and the buddycheck diagnostics. These need not be chased unless they directly block the confirmed original objective or the user reprioritizes them.
- Lift masking, audio/light timing, preview geometry parity, falling fragments, and the pre-countdown beep. They are separate reported observations with different priority and evidence status.
- The draft PR's broad Record cleanup scope. Do not continue expanding it simply because it is the active branch.

No further Buddy diagnostic or compensating runtime patch should be added by default. First establish the original problem and trace the first relevant divergence from the known-good baseline.

## Baseline and first investigation targets

- `c3ba76201c0802f1e575c9880c78abacb37f0f7e` is the pre-visual-Record-removal checkpoint candidate. It is not yet established as a device-verified known-good release.
- `ca5f783ca10551712315141306f34e295a2021bc` is the first visual Record-screen removal in the reconstructed history.
- `4ca8e26b2b2a` is the later cleanup commit that removed hidden legacy DOM and the legacy finalizer before the finalizer was restored in CRT. The later ownership repair is recorded in this audit.
- Before changing code, compare the earliest relevant baseline to the first change that actually addresses the confirmed original symptom. Map render loops, screen ownership, visibility/lifecycle, and CRT layering. Do not infer that deleting hidden screens is the only or safest solution.

## Forward plan

1. **Confirm the primary starting issue:** is the task we must return to the CRT startup visual bleed / underlying screens drawing beneath the CRT, or the separate product-level gaps (save slots, exact Continue, Gallery)?
2. For the confirmed technical startup issue, reconstruct the exact original observation and success criteria from the baseline/history; identify the first divergence and determine whether the existing cleanup change addressed the cause or merely removed one visible layer.
3. Build a minimal ownership/rendering map and propose one isolated solution. Preserve mode functionality and shared state; do not delete a hidden screen until its rendering and feature ownership are understood.
4. Only after the plan is agreed, make one targeted change, review the complete diff, run focused checks, deploy preview if authorized, and request one meaningful device verification.
5. Update this handoff with evidence and the next action. Do not branch into Buddy polish or other secondary symptoms unless the evidence connects them to the primary objective.

**Immediate next action:** obtain the user's confirmation of which of the two distinct starting points above they mean. No runtime change is authorized or planned before that is clear.


---

# Current Session Handoff — 2026-12-21 (single objective confirmed)

## The one objective — confirmed by the user

The user explicitly confirmed that the work is to address **both**:
1. The old app screens showing through the CRT at startup.
2. The underlying cleanup concern: genuinely unused and unseen elements or processes still firing while the visible application is running.

The user's scope clarification:

> “The fact that there are layers of unused and unseen things firing off at the same time as the visible app is a concern. It does not mean that we rip out code that makes the current app function or any of the scripts that are running to maintain the current application. What it means are actually unused elements and cleaning that up.”

**This is the only active objective.** Do not work on save slots, Continue, Gallery, Buddy visibility, audio/presentation polish, other mode issues, or any unrelated problem until the user confirms this objective is resolved. Record unrelated findings if necessary, but do not act on them.

## Success criteria

- The old underlying screens no longer show through the CRT during startup or while the CRT is the visible experience.
- Genuinely unused/obsolete hidden elements and their unnecessary activity are removed or prevented from running.
- Current application behavior and all required scripts, shared services, state, render hooks, timers, and dependencies continue to work.
- No new chain of regressions is accepted as cleanup progress.
- The user verifies the result in the preview/device before the task is called resolved.
- No unrelated work begins before the user confirms resolution.

## Required distinction

Classify each item before changing it:

1. **Active shared infrastructure — preserve.** Functions, scripts, state, audio services, callbacks, timers, render hooks, and lifecycle code that current visible features depend on.
2. **Legitimate mode-specific functionality — preserve, but make appropriately inactive when its mode is inactive if safe.** A real mode's UI or feature is not obsolete merely because it is hidden behind the CRT.
3. **Genuinely unused legacy elements/activity — cleanup candidates.** Confirm no active call sites, state ownership, feature dependency, or lifecycle responsibility before removal or deactivation.
4. **Uncertain/shared dependency — do not remove yet.** Trace it until its owner and consumers are known.

Hiding an element is not proof that its work stops. A loop running continuously is not proof that it is safe to delete. A feature that is inactive should not perform needless work, but its required implementation must remain available when that feature is used.

## Work completed in this session — source investigation only

**Repository/branch:** mazew888-hub/kids-sampler, cleanup/record-legacy-removal. The companion repository is mazew888-hub/sampler-preview on the same branch.

- Re-read the canonical workflow, implementation audit, and decision log from both repositories. The workflow and decision log contents were reviewed; the implementation audit's full chronological history and latest handoff were inspected.
- Confirmed the prior handoff's ambiguity is resolved: the user chose the CRT bleed and hidden/unused background activity as one combined cleanup objective, not the separate product roadmap.
- Compared index.html, crt.js, and boot.js at pre-removal checkpoint c3ba76201c0802f1e575c9880c78abacb37f0f7e and current cleanup branch.
- Current index.html hides #fit while html.tv is active. This is a visibility rule, not proof that JavaScript activity in that subtree stops.
- Current source contains persistent animation loops in index.html, including vloop, eqLoop, paintLoop, djLoop, and ringLoop; some are mode-gated internally, while others perform recurring work regardless of the active mode. The exact dependency and cost of each has not yet been established.
- crt.js has its own frame loop that exits without rescheduling when the CRT root is hidden; this is an example of an existing lifecycle gate, not proof that all other loops should use the same implementation.
- A global diagnostic recorder/monitor was added near the top of current index.html; it instruments AudioContext creation and audio source starts and samples audio/performance activity for a limited period. Its ongoing necessity and dependencies need review before deciding whether it should remain, be opt-in, or be removed.
- Many other intervals are explicitly tied to active audio/recording/transport or diagnostics. They must not be called obsolete without tracing start/stop ownership and consumers.
- No runtime code was changed, deployed, or merged during this investigation. This is analysis, not a completed fix.

## Evidence status

**User-confirmed:** old underlying screens show through the CRT; the user is concerned that unused hidden layers/elements continue firing; preserve scripts and code required by the current application; clean up genuinely unused elements only.

**Source-discovered:** the #fit subtree is hidden with CSS under html.tv; persistent animation loops and intervals exist in the app source; some are mode-gated and some are not; CRT's own loop checks its root visibility; a global diagnostic monitor is present.

**Not yet established:** which specific loops materially contribute to the visible bleed; which hidden elements are truly unused; which loops are needed for shared state/audio synchronization; which loops can be paused safely by mode or CRT visibility; whether the global monitor is still required; the exact first runtime change that introduced the observed bleed; device reproduction on the candidate baseline.

## Baseline and investigation anchors

- c3ba76201c0802f1e575c9880c78abacb37f0f7e: pre-visual-Record-removal checkpoint candidate; contains source comment documenting old screens drawing beneath CRT and showing through at startup. Not yet confirmed as device-verified known-good.
- ca5f783ca10551712315141306f34e295a2021bc: first visual Record-screen removal; distinct from the broader hidden-screen rendering issue.
- 4ca8e26b2b2a: later cleanup removal of hidden legacy Record DOM and finalizer before CRT ownership was restored. Do not treat this as the whole cleanup objective.
- Current source inspection found the #fit CSS hide and the loop inventory described above. This does not yet identify the first causative change or prove that any particular loop is safe to remove.

## Regression firewall — explicitly out of scope

Do not pursue:
- Save slots, Continue restoration, or Gallery.
- Buddy arrival/visibility, FRESHOPEN, POOF.buds, arrived[i], or buddycheck diagnostics unless direct evidence shows they block the confirmed cleanup objective.
- Lift masking, audio/light timing, rainbow geometry, falling fragments, or pre-countdown beep.
- Unrelated mode redesign, polish, or broad architecture refactoring.
- Further removal of current mode screens or shared scripts based only on their being hidden.

If an unrelated defect appears, log it briefly as out of scope and continue the current investigation.

## Next single action

Build a source-backed ownership/lifecycle inventory for every persistent loop and recurring timer in the current index.html, crt.js, and boot.js: record its purpose, what it reads/writes, which visible feature owns it, when it starts, how it stops, whether it is gated by active mode/CRT visibility/page visibility, and whether it has live consumers while CRT is active. Compare that inventory to the pre-removal checkpoint and relevant history. From that evidence, identify only the truly unnecessary activity and the smallest safe change. **Do not edit runtime code until that inventory identifies a specific target and its dependencies.**

## Session discipline

At every material milestone, update this handoff in both repositories. Keep the original objective at the top of the active plan. Do not switch objectives because a new symptom is easier to inspect. Do not claim progress until a cleanup is implemented and its success criteria are verified. No runtime changes, deployment, merge, or protected-branch changes are authorized by this handoff.


## 2026-12-21 — Recurring-work ownership inventory and startup-visibility boundary

**Repositories/branches:** `mazew888-hub/kids-sampler` and `mazew888-hub/sampler-preview`, both on `cleanup/record-legacy-removal`. Branch heads verified against the previously recorded documentation commits: kids-sampler `037eacc093a41e590e7a693754b010d226fcef22`; sampler-preview `57d4009c556bf626ef0633c0c00fd37287af81a2`. Each branch compares identical to its recorded head. The required canonical documents have matching blob IDs across both repositories. Relevant runtime files are byte-identical across repositories: `index.html` blob `6ae8e3f23190607e7f1b77c3e058fd320d16b40f`, `crt.js` blob `139dfec685da4429bb9236fec8ba1698b85fe0b0`, and `boot.js` blob `378c101e52c31f04e3ac88f3cc268c8d752f9bc1`.

### Comparison with the pre-removal checkpoint

Compared current source with `c3ba76201c0802f1e575c9880c78abacb37f0f7e`.

- The `html.tv #fit { visibility:hidden }` rule and the comment describing old screens drawing beneath the TV and showing through at startup already existed at that checkpoint (baseline `index.html` line 16). The issue therefore predates the first visual Record-screen removal `ca5f783ca10551712315141306f34e295a2021bc`; that removal cannot be assumed to be its cause.
- The persistent application loops `vloop`, `kalLoop`, `ringLoop`, `fxLoop`, `eqLoop`, `paintLoop`, and `djLoop` also existed at the checkpoint. They are not newly introduced by the Record-screen removal.
- The current `booting` class and its 20-second fallback are present in current `index.html` but absent from the checkpoint. They add a second temporary visibility gate; they do not explain the older baseline issue by themselves.
- This comparison does not yet identify the first change that caused the visual bleed or establish a device-verified known-good baseline.

### Loop and timer ownership inventory

| Process | Owner / purpose | Start and stop conditions | Activity while CRT is visible | Classification |
|---|---|---|---|---|
| `EPREC` recorder RAF (`index.html` 1–33) | Startup hitch/audio/performance capture; `crt.js` hitch-log `send()` consumes `EPREC.text()` (around line 705). | Starts at page load; records for 180 seconds, then pauses; can restart when the hitch meter requests it. | Samples analyser data and records audio/performance events during its capture window. | **Preserve.** It has a live diagnostic consumer; it is not unused, even though it is instrumentation rather than a player-facing feature. |
| `vloop` (`index.html` 689–693) | Shared audio-clock visual-event queue; executes callbacks queued by `atSound()`. | Starts at page load and currently reschedules forever; no stop condition. | Checks the queue every frame, including when empty. | **Shared infrastructure; do not remove.** Demand-driven scheduling may be possible, but all queue producers and callback timing must be traced first. |
| `kalLoop` (`index.html` 1069) | Drums kaleidoscope frame update. | Starts at page load; currently reschedules forever. | Only creates/updates the kaleidoscope when `cur === 'drums'`; otherwise it still schedules a frame. | **Mode-specific safe-gating candidate.** Preserve the Drums feature; establish a reliable resume path through mode changes before changing the loop. |
| `ringLoop` (`index.html` 1175–1176) | Updates the Play control's progress-ring SVG from transport time. | Starts at page load; currently reschedules forever. | Looks up and updates the old app's Play-ring element even while the Record CRT is the active visible experience. | **Mode/visibility-gating candidate.** The control remains legitimate in modes that use it; pause only when its owning UI is inactive and resume on entry. |
| `fxLoop` (`index.html` 1297–1333) | Piano visual effects, rising bars/bubbles and Fluid simulation. | Starts on piano note interaction; exits when the current mode has no FX host. | Already stops itself outside its owning mode. | **Existing lifecycle gate; preserve.** |
| `eqLoop` (`index.html` 1427–1430) | Beats/Tunes/Drums audio-reactive display. | Starts at page load; currently reschedules forever. | Calls drawing code only for Beats, Tunes, or Drums; otherwise it still schedules a frame. | **Mode-specific safe-gating candidate.** Preserve the visualizers and establish a resume path before changing it. |
| `paintLoop` (`index.html` 1546–1547) | Paint-mode playhead and canvas redraw. | Starts at page load; currently reschedules forever. | Does useful work only in Paint; otherwise it still schedules a frame. | **Mode-specific safe-gating candidate.** Preserve Paint functionality; establish a resume path before changing it. |
| `djLoop` (`index.html` 1591–1600) | DJ vinyl motion and deck playback-rate control. | Starts at page load; currently reschedules forever. | In DJ it updates vinyl/deck rate; outside DJ it actively resets an existing deck's rate to zero. | **Preserve for now.** The non-DJ branch has a live transport-safety responsibility; do not gate until deck teardown and mode-exit behavior are fully traced. |
| CRT `frame` / `loop()` (`crt.js` 710–733, 835) | Visible Record CRT animation, acting, effects, and composition. | Scheduled on demand; frame exits without rescheduling when the CRT root has class `hide`. | Runs while the Record CRT is visible; stops when hidden. | **Correct existing lifecycle gate; preserve.** |
| CRT visibility sync poll (`crt.js` 1171–1188) | Reconciles CRT root visibility and `html.tv` with `cur === 'record'`. | Starts during CRT initialization; polls every 250 ms indefinitely. | Cheap state comparison while CRT is visible. | **Uncertain/redundant candidate, not yet removable.** `show()` is also wrapped to call `sync()`, but all direct mode/state transitions must be checked before replacing the poll. |
| CRT face warm-up (`crt.js`, recursive timeout near end of file) | Pre-bakes a limited set of face sprites to avoid first-use stalls. | Starts after a delay; stops when its queue is empty; repeats every 1.5 seconds while work remains. | Runs only when CRT is visible, in rest mode, after an idle period, and outside boot/guide/edit/effect activity. | **Preserve.** Explicitly gated and has a rendering-performance purpose. |
| CRT Library sprite warm-up (`crt-lib.js` 220) | Prepares Library panel/list sprites so the first Library opening is responsive. | Polls every 1.5 seconds; only works while Library is shut, CRT is visible, and CRT mode is rest. | Performs limited preloading while the Library panel is closed. | **Preserve pending evidence.** This is hidden preparation for a real CRT feature, not an unused old screen. |
| Boot animation RAF (`boot.js` 222–288) | Visible power-on / PRESS START sequence and transition into CRT. | Starts after DOM readiness unless `?noboot`; continues while the start screen is waiting or the animation is playing; stops after `off()` sets `ended` and removes the boot elements. | Intentionally owns the visible startup screen; not an underlying mode loop. | **Preserve.** It is the startup experience, not obsolete background activity. |

Other recurring intervals in `index.html` are tied to live operations: sound-effect sustain loops, microphone analysis, held Drum rolls, audio-engine health/output/clock monitoring, debug-only Sound Doctor sampling, video recording countdown, transport scheduling, and DJ effect ramps. They have identifiable owners and event-specific lifecycles; none is approved for removal by this inventory. One-shot timeouts are not classified as persistent loops. The same ownership rule applies: inspect the matching stop/cleanup path before changing any of them.

### Findings and next action

1. The current hidden mode loops are not genuinely unused features. Several do no mode-specific work while Record CRT is active but continue requesting animation frames. They are the strongest **safe-gating candidates**, not deletion candidates. No gating change is approved yet.
2. The global hitch recorder is consumed by the CRT hitch-log feature. Do not remove it as dead code.
3. The CRT and Library pre-warm tasks are explicitly gated to active/idle CRT states. Preserve them.
4. The baseline already contained the TV hide rule and the major mode loops. The visual bleed is therefore not explained by the later Record-screen removal or by those loops simply being newly added.
5. No runtime code was changed, deployed, merged, or device-tested during this investigation.

**Next single action:** trace the startup visibility/stacking sequence frame by frame in source and history: initial `html.tv` / `booting` classes, when `#crt` is created and shown, the `sync()` transitions, the stacking contexts and any descendants of `#fit` that can override inherited visibility, and any other top-level layers that can appear above the CRT. Identify the first point at which an old screen can actually paint. Do not make runtime changes until this explains the reported bleed and identifies the smallest fix.

**Scope lock remains unchanged:** no work on Buddy presentation, save/Continue/Gallery, audio polish, unrelated mode defects, or broad refactoring. No cleanup candidate is to be changed merely because it is hidden or continuously scheduled.


## 2026-12-21 — Startup visibility and stacking trace: no source-level paint path identified yet

Continued the same cleanup investigation through the original visibility commits, current startup code, and the active page's stacking layers. No runtime code was changed.

### Relevant history

- `d5efc431692b1b204dca49dc72e4c171371b457a` (17 Dec): introduced the initial `<html class="tv">`, `html.tv #fit { visibility:hidden }`, and the `sync()` update that toggles the `tv` class with the Record CRT's visibility. Its commit message explicitly says the old screens kept animating underneath and showed through at startup.
- `630ed4a836abbe25af0e222c6d5a64765def77c9` (18 Dec): added the `booting` class and `html.booting #fit { visibility:hidden }`, with removal on `echopop-boot-done` and a 20-second fallback. Its stated purpose was to keep old pages hidden until the start screen hands over.
- `ca5f783ca10551712315141306f34e295a2021bc` / `d26d8e96643ee2967016bd3ace71a25c879a68b4` (17 Dec): removed the old standalone Record-screen contents. This is later than the original TV-hide rule and does not introduce that rule.
- `3ae92c9fcc95604a2029a23079311560d7882908` (19 Dec): removed an old preview copy that still had the cream start screen. This is a historical preview/cache-related cleanup lead, not evidence that the current branch still contains that splash.

### Current source sequence

1. The HTML document begins with `class="tv"`; the static hide rule is in the head before `#fit` is parsed. The separate `booting` class is also added in the head before the app body is parsed.
2. The main app initializes `cur='record'` (`index.html` around line 1614). The CRT's `visible()` returns whether `cur === 'record'`; `sync()` toggles the CRT root's `hide` class and the document's `tv` class together (`crt.js` around lines 1109 and 1171).
3. `crt.js` creates the CRT root with class `hide`, then schedules `sync()` immediately and also wraps `show()` so mode changes call `sync()`. The app later calls `show(cur)` after its initial state load.
4. The CRT root is fixed to the viewport, has an opaque background, and uses z-index 60. The boot screen/canvas sit above it at z-index approximately 2.1 billion and are removed by the boot handoff.
5. `#fit` is hidden while `html.tv` is present. The only explicit visibility overrides found beneath it are the open shelf and shelf veil, intended to be shown above the CRT. The `#fit` z-index is raised to 65 only while `tvshelf` is active.
6. Other top-level layers found: the new-page iframe is initially `display:none` at z-index 60; the orientation overlay is z-index 95 and is displayed only in landscape; the performance version marker and diagnostic labels use very high z-indexes only in diagnostic contexts.

### Service worker check

Current `sw.js` uses cache name `echo-pop-v66`, calls `skipWaiting()` and `clients.claim()`, and uses network-first fetches for navigations and HTML/JS/JSON, falling back to cache only when the network request fails. This does not rule out a stale/offline client, but the source does not show a normal cache-first path that would routinely serve an old HTML/JS build.

### What this establishes — and what it does not

**Source-discovered:** the intended startup path hides `#fit` before body parsing; the CRT root is opaque and above the ordinary app; the TV and boot visibility classes are both present; the old standalone Record markup was removed separately; the active source does not reveal a normal startup transition that should expose `#fit`.

**Not established:** which exact pixels/content the user is seeing; whether the visible material is actually the old `#fit` app, an old CRT composition, the prior cream splash, or another layer; whether a device/browser is running a stale client; whether a runtime class/stacking state differs from the source's intended startup state.

The source therefore does **not** justify another speculative CSS patch or deleting any screen. We need to identify the actual visible layer before changing code.

### Next single action

Obtain one screenshot or short screen recording of the exact moment the old screen appears, ideally showing the complete device display and the startup transition. Use it to identify the visual layer, then trace only that layer's owner and first paint. Until that evidence exists, do not change the TV hide rule, boot sequence, CRT root, service worker, or mode loops.


---

# Current Session Handoff — 2026-12-21 (lifecycle inventory and startup trace)

## Single active objective

Fix the old app screens showing through the CRT at startup and identify/remove or safely deactivate genuinely unused hidden elements and background activity. Preserve every active feature, shared service, script, state owner, render hook, timer, and dependency. No unrelated work until the user verifies this objective is resolved.

## Repository state

- Working branch: `cleanup/record-legacy-removal` in both repositories.
- Latest documentation commits: `kids-sampler` `992a96e18f4683f581616a0e3a321583207df7c8`; `sampler-preview` `1c1ed084a09b2f17b01b4fd04df9b6a8124b5adf`.
- The three canonical documents remain aligned across repositories; latest audit blob: `1c29420a77ac04ae020676d65eb31950f4e89b67`.
- Relevant runtime source blobs remain identical in both repositories: `index.html` `6ae8e3f23190607e7f1b77c3e058fd320d16b40f`, `crt.js` `139dfec685da4429bb9236fec8ba1698b85fe0b0`, `boot.js` `378c101e52c31f04e3ac88f3cc268c8d752f9bc1`.
- No runtime source was changed, deployed, or merged. `main` and `release` remain out of scope.

## Completed investigation

- Read the required canonical records and latest prior handoff; confirmed the single objective and scope lock.
- Built a lifecycle inventory of persistent RAF loops and recurring timers in `index.html`, `crt.js`, `boot.js`, and the directly relevant `crt-lib.js` warm-up.
- Compared the main persistent loops and the TV hide rule with checkpoint `c3ba76201c0802f1e575c9880c78abacb37f0f7e`. The major mode loops and original `html.tv #fit` hide rule predate the Record-screen removal.
- Traced the original hide-rule commit `d5efc431692b1b204dca49dc72e4c171371b457a` and the boot handoff gate `630ed4a836abbe25af0e222c6d5a64765def77c9`.
- Identified inactive-mode RAF loops as safe-gating candidates, not deletion candidates. The audio-clock visual queue, DJ deck reset branch, CRT animation, boot animation, CRT face warm-up, Library sprite warm-up, audio health monitors, and hitch recorder have identifiable consumers and must be preserved unless further evidence proves otherwise.
- Confirmed the hitch recorder is consumed by the CRT hitch-log feature; it is not dead code.
- Traced the current startup visibility and stacking rules. Source intends to hide `#fit` before body parsing, show an opaque CRT root above the app, and keep the boot overlay above both. No normal startup path exposing the old app was found in static source.

## Evidence status

**User-confirmed:** old screens show through the CRT at startup; unnecessary hidden/background activity is also a concern; preserve active application infrastructure.

**Source-discovered:** CSS and class transitions intended to hide `#fit`; old Record UI removal is a separate change; several legitimate mode loops continue requesting frames while inactive; a few are safe-gating candidates; the diagnostic recorder has a live hitch-log consumer.

**Unknown:** which exact visual layer/content the user sees; whether the visible material is `#fit`, an old CRT composition, the old cream splash, or another layer; whether the device/browser's runtime class and stacking state match source; which inactive-mode loops should be gated after their resume/exit paths are fully traced.

## Next single action

Obtain a screenshot or short screen recording of the exact moment the old screen appears, ideally showing the full display and startup transition. Identify the actual visible layer first, then trace its owner and first paint. Do not make a speculative CSS/boot/service-worker change or alter any loop until that evidence identifies a concrete target.

## Do not repeat or change

- Do not remove hidden screens, mode implementations, shared scripts, the hitch recorder, audio services, or timers solely because they are hidden or run continuously.
- Do not revisit Buddy visibility, save/Continue/Gallery, audio/presentation polish, unrelated mode issues, or broad refactoring.
- Do not edit runtime code, deploy, merge, or touch protected branches without explicit authorization.
- Do not claim the objective is solved until the user verifies both visual bleed and safe cleanup in the preview/device.
