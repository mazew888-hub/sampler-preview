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


### 21. Restore CRT recording finalization after Record-screen removal (2026-12-21)

**Root cause:** The CRT recorder assigns `rec.onstop = finishRec` in `crt.js`, but the `finishRec()` implementation had lived in the retired Record-screen section of `index.html`. Removing that screen also removed the finalizer while leaving the CRT reference intact. The callback lookup therefore throws a `ReferenceError` during recorder setup, before `rec.start()`. This matches the user's iPhone Safari result, `REF ERROR`, and the source history confirms the previous finalizer's role.

**Restored ownership:** Moved the required finalization behavior into the CRT module: collect the MediaRecorder Blob, decode it to an AudioBuffer, downmix to mono Float32 audio, normalize the peak, snapshot the previous take, assign the new `S.take`, rebuild Buddy spans with `applyChop(false)`, refresh playback audio with `freshAudio()`, and start the CRT's own `crtSingBack()` sequence. The microphone tracks are stopped after capture. The retired Record screen remains removed; no old DOM or UI was restored.

**Defensive handling:** The CRT now owns its recorder variables locally and checks that its finalizer exists before constructing the recorder. Finalization errors are logged and return the CRT to a retryable state rather than leaving it stuck in the stopped/recording flow.

**Cache handling:** Bumped the CRT script URL to `crt.js?v=recfix1` in both cleanup branches.

**Scope:** Targeted restoration of the existing recording-to-take pipeline. No MIME type or recorder options changed. No changes to `main` or `release`; the cleanup PR remains unmerged. Runtime recording and playback still require the user's device retest.

**Next verification:** Confirm the Pages workflow succeeds, then test a fresh recording through the rainbow, Buddy creation, sing-back playback, and trim audition on iPhone Safari.
