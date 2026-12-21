# Echo Pop — Decision Log

This log records product decisions and material changes to the Echo Pop baseline. It is chronological; superseded decisions remain visible with their replacement noted.

**Repository:** `mazew888-hub/kids-sampler`  
**Companion document:** [Product Outline Reconstruction](./PRODUCT_OUTLINE_RECONSTRUCTION.md)

## 2026-12-19 to 2026-12-20 — Product interview and direction

| ID | Area | Decision | Status | Rationale / implications |
|---|---|---|---|---|
| D-001 | Product vision | Echo Pop is a music-making and experimentation environment; music, not world exploration, is the center. | Confirmed | Product structure and navigation should serve immediate musical creation. A world hub is not a prerequisite. |
| D-002 | Audience | Intended audience is approximately ages 4 through adults. | Confirmed | Avoid designing the experience as though it is only for very young children. |
| D-003 | Musical scope | The product should excel at melodies, compositions/songs, rhythms/beats, sound combination/manipulation, improvisation, everyday-sound recording/transformation, and unusual textures. | Confirmed | The mode set should collectively support a broad creative playground, not a single narrow activity. |
| D-004 | Musical character | The music may be playful/surprising/chaotic, harmonious, or strange/unconventional; all three are desired. | Confirmed | Do not constrain the product to one musical mood or style. |
| D-005 | Navigation | New Game starts in Record. | Confirmed | Record is the entry point for creating source material. |
| D-006 | Session continuity | Continue restores the entire creative environment exactly where it was left off, including active mode and work/settings. | Confirmed | Continue is session restoration, not merely a shortcut to the last mode. Preserve the full creative state. |
| D-007 | Save slots | Provide three save slots. | Confirmed | The exact New Game slot-selection and overwrite behavior remains open; do not assume it. |
| D-008 | Mode navigation | A compact mode selector remains visible. | Confirmed | Children can move between modes without returning to a world hub. |
| D-009 | Mode roster | The nine destinations are Record, Library, Beats, Tunes/Piano, Drums, Jam, DJ, Paint, and Songs. | Confirmed roster; detailed designs open | Keep the complete set visible while defining each mode's purpose and cross-mode connections. |
| D-010 | Recording | After recording, the child edits each sound to the exact audio span assigned to a Buddy. | Confirmed | The edited span is the authoritative source for that Buddy. |
| D-011 | Re-recording | Replacing a recording must not leave stale audio from the previous recording attached or playing. | Confirmed | Audio identity and state replacement must be reliable across modes. |
| D-012 | Buddies | Buddies manifest differently in each area/mode and should support experimentation without becoming a distraction. | Confirmed | Their presentation can vary while retaining a clear relationship to the child's sound material. |
| D-013 | Creative continuity | Modes are distinct, but the shared creative state and musical material should carry across modes where appropriate. | Confirmed principle | Avoid isolated mini-app behavior; define explicit shared-state contracts. |
| D-014 | Audiovisual artwork | Music creates responsive artwork live; it moves, shifts, and forms as the music develops. | Confirmed | Visuals are part of the creative output, not unrelated decoration. |
| D-015 | Visual identity | Establish one shared Echo Pop visual identity with mode-specific visual personalities. | Confirmed | Modes should feel distinct without fragmenting the product identity. |
| D-016 | Art direction | Narita Boy is a strong art-direction reference. | Confirmed | Treat as an influence, not a requirement to copy. |
| D-017 | Creation saving | A child can save an individual audiovisual creation without ending the broader creative session. | Confirmed | Saving a piece must not terminate the ongoing musical playground. |
| D-018 | Gallery scope | Gallery is for personal on-device viewing and audiovisual sharing/export; no public community/social gallery. | Confirmed | Do not introduce public profiles, feeds, or community publishing as part of Gallery. |
| D-019 | Sharing | Share the complete audiovisual creation, preserving the relationship between music and artwork. | Confirmed direction | Do not reduce sharing to audio-only or a static image. Exact export format/platform behavior remains to be specified. |
| D-020 | Gallery deletion | Drag an item to the trash; pulling it back cancels; closing the lid confirms deletion. The trash appears when a creation is selected or dragged. | Confirmed | A playful physical interaction; the interaction should be understandable without reading instructions. |
| D-021 | Home World | Earlier explorable Home World concept is under reconsideration and may be cut. | Open | Do not build further world-hub dependencies until the user explicitly resolves this. |
| D-022 | Library / Gallery distinction | Library is for favorited/reusable Buddy sounds; Gallery is the shared collection of audiovisual creations. | Confirmed product distinction; implementation verified for Library | Do not collapse the two concepts. The current code implements the Buddy-sound Library; a dedicated audiovisual Gallery was not found in the inspected paths. |
| D-023 | Level Select naming | “Channels” currently functions as Level Select; keep functionality but eventually use an arcade-style name. | Confirmed direction; wording open | “Channels” is legacy television terminology; the user is not in a rush to rename it. |
| D-024 | Piano / singing practice | Singing flow includes a start button, countdown, singing capture, playback using current Piano-mode sounds, and retry or continue through falling-note feedback. | Confirmed concept; implementation open | Integrate with existing Piano sounds and established visuals. |
| D-025 | Practice tempo | Include a tempo slider; sung tempo is the top goal, with slower practice and possible adaptive speed increases/decreases based on performance. | Confirmed concept; details open | Preserve the child's original tempo as the target while allowing accessible practice. |
| D-026 | Opening screen | Present three destinations: New Game, Continue, and Gallery. | Confirmed | Gallery is a primary destination, not hidden inside a save slot. |
| D-027 | Gallery organization | Use one shared Gallery independent of save slots, showing creations across sessions. | Confirmed | Do not create a separate Gallery per save slot. |
| D-028 | Automatic creation saving | Save multiple audiovisual creations automatically without requiring children to manage files. | Confirmed direction (Q13=C) | The child should be able to create and revisit work without file-management chores. Exact save triggers/retention need definition. |
| D-029 | Gallery presentation | Q15 answer A; prior interpretation was one chronological visual collection. | Provisional interpretation | Exact option wording is not available; verify before treating chronology as locked. |
| D-030 | Shared Buddy sources | Every mode uses the child's current Buddy sound assignments. | Confirmed | Do not silently substitute generic sounds for the child's source material. |
| D-031 | Mode-specific Buddy treatment | Each mode remembers its own treatment of a Buddy. | Confirmed | Returning to a mode should restore that mode's treatment. |
| D-032 | Transformation scope | Some transformations travel with the Buddy across modes; others remain specific to the mode where they were created. | Confirmed | Model transformation ownership explicitly; do not assume all effects are global or all are local. |
| D-033 | Mode identity | Modes are distinct creative/listening experiences, not interchangeable interfaces for the same activity. | Confirmed | Define each mode's purpose and interaction identity while preserving shared Buddy source material. |
| D-034 | Transformation initiation | The child initiates sound transformations; the app must not unexpectedly alter Buddy sounds. | Confirmed | No automatic/unexpected sound alterations. |
| D-035 | Buddy-level edits | Edits that change the Buddy's sound travel with that Buddy across modes; original Buddy identity is preserved. | Confirmed | These are distinct from mode-specific instrument/environment treatments. |
| D-036 | Mode-specific treatments | Instrument, performance, and environment treatments remain local to their mode; each mode remembers its own Buddy settings. | Confirmed | Returning to a mode restores its own treatment rather than requiring re-creation. |
| D-037 | Silly Voices | A prior summary described a recorded-Buddy transformation concept, but current code explicitly says Silly Voices was removed on December 18. | Unresolved / not currently implemented | Do not treat it as a committed feature or conflate it with Piano instruments or app-wide effects. Decide separately whether it should return. |

## 2026-12-20 — Effects ownership audit

The current main app has an app-wide FX object (Echo, Cave, Radio, Underwater) applied across modes and persisted in the shared state. DJ has separate local turntable effects. The code comments that Silly Voices was removed December 18. This implementation does not yet demonstrate the confirmed product model of Buddy-carried edits versus per-mode treatments remembered independently. Map effect ownership before refactoring.

## 2026-12-20 — Mode responsibility mapping

A product-level responsibility map has been added to the outline, grounded in confirmed overall intent and clearly separated from current code evidence. It is a working architecture map, not approval of every interaction detail. The current code has nine tray entries (Record, Beats, Tunes, Piano, Drums, Jam, Paint Music, Song Maker, DJ) and a separate Buddy-sound Library. An earlier reconstruction grouped Tunes/Piano and counted Library among nine; the original interview wording is still needed to resolve this discrepancy. No destination is silently removed or renamed.

## 2026-12-20 — Shared source and transformation architecture

The user's later clarification establishes that transformations are child-initiated; Buddy-level sound edits travel with the Buddy while mode-specific instrument/environment treatments stay local; each mode remembers its own Buddy settings; and original Buddy identity is preserved. Silly Voices transforms recorded Buddy audio rather than the child's live voice. The exact transformation inventory and behavior when a Buddy source is re-recorded while transformed remain to be specified.

## 2026-12-20 — Interview evidence requiring source recovery

The following answer fragments are preserved without interpreting missing question text or option meanings:

- Round 1: Q1 A, Q2 B, Q3 A.
- Round 2: Q8 “Not always.”
- Round 3: Q10 C, Q11 C, Q12 A; Q13 C and Q14 C have recovered meanings recorded above.
- Gallery follow-up: Q15 A; exact option wording is missing, and the prior interpretation (one chronological visual collection) remains provisional. Gallery deletion Q answer B; trash appears on selection/drag.
- Q16 and Q17–Q20: exact wording and answers not recovered.

Do not infer the meaning of letters where the original question and option text is missing.

## 2026-12-20 — Initial implementation audit

Read-only inspection of the current default branch found a single IndexedDB creative-state record rather than three save slots; the active mode is initialized separately to Record and was not found in the saved state. The current Library stores reusable Buddy audio. Beats and Drums connect to parent Buddy/pad data; Drums has synthesized fallback sounds. Jam is a standalone two-player ring prototype using stand-in Buddy envelopes and generated tones. These are implementation findings, not product decisions. See [Implementation Audit](./IMPLEMENTATION_AUDIT.md).

## Change history

### 2026-12-20 — Correction to initial reconstruction

The first reconstruction described Continue as opening only the last-opened mode. This was incomplete and is superseded by D-006: Continue restores the entire creative environment exactly where it was left off, including active mode and work/settings.

The first reconstruction also left the nine-destination set unresolved and treated Gallery's scope too broadly. The recovered baseline now records the three opening-screen destinations, the shared Gallery independent of save slots, automatic audiovisual creation saving, and the explicit exclusion of a public community gallery.



## 2026-12-20 — Tunes and Piano are separate modes

| ID | Area | Decision | Status | Rationale / implications |
|---|---|---|---|---|
| D-038 | Mode identity / roster | Tunes and Piano are very different experiences and remain separate modes. | Confirmed | The earlier reconstruction that grouped them as “Tunes / Piano” was incorrect. Keep separate responsibilities, state, and navigation identities. Continue reconciling the separate Library utility against the mode roster without reopening this decision. |

This correction supersedes the earlier grouped roster language in the reconstruction. Tunes is melodic pattern-building from Buddy sounds; Piano is direct instrument/keyboard play and includes the discussed singing/pitch-practice experience. Their exact cross-mode connections can be defined later without merging their identities.


## 2026-12-20 — Record cleanup and preview validation

The retired standalone Record screen and legacy recorder/editing path have been removed on the isolated `cleanup/record-legacy-removal` branch. The CRT remains the Record experience and continues to use shared microphone/audio helpers needed by CRT recording and Piano singing practice.

Preserved dependencies include `getMic()`, `primeSpareAudio()`, `freshAudio()`, CRT `autoChop/applyChop`, undo state and `undoTake()`, the `renderRecord()` refresh hook and its original position in `renderAll()`, and the CRT wrapper that redraws through that hook. The CRT undo pointer now calls `undoTake()` directly rather than invoking the removed hidden Record-screen button.

A trim interaction refinement was also made in `crt-edit.js`: releasing a trim-edge drag plays the newly selected span once; tapping the highlighted span plays it once; Buddy taps continue to play their sound once. This is a one-shot audition, not continuous looping. The user clarified that the expected behavior is playback once after release and on tapping either the highlighted range or Buddy.

### Preview deployment incident and resolution

A separate repository, `mazew888-hub/sampler-preview`, was used to host a safe GitHub Pages preview. Its Pages source is the `cleanup/record-legacy-removal` branch at the repository root. The first deployed preview displayed a black page on the user's phone. Inspection found a missing closing `</style>` tag in `index.html`; the preview-only correction was committed as:

- Repository: `mazew888-hub/sampler-preview`
- Branch: `cleanup/record-legacy-removal`
- Commit: `9ab5032fa6bf1eadedc663affe10c93d22bef6ed`
- Message: `Restore missing style closure in cleanup preview`
- GitHub Actions Pages deployment run: `50747430613` (completed successfully)
- Preview: https://mazew888-hub.github.io/sampler-preview/?v=9ab5032

The user confirmed on 2026-12-20 that the cache-busted preview now loads (“Works!”). This confirms page startup/rendering on the user's phone, but does **not** yet constitute a full functional regression pass. The style-tag correction currently exists in the separate preview repository; do not assume it has been ported to `kids-sampler` cleanup branch.

### Current change-control position

- Original `kids-sampler/main` and `release` remain untouched at the original checkpoint.
- The cleanup work remains isolated on `cleanup/record-legacy-removal`; its draft PR is not merged.
- The separate preview repository is for validation only and is not the source of truth.
- Do not merge or port changes to the live/default branch until the focused device regression pass is complete and the preview-only HTML correction has been reconciled against the canonical cleanup branch.


## 2026-12-20 — Preview fix reconciled into cleanup branch

After the user confirmed that the cache-busted GitHub Pages preview loaded successfully, the exact missing `</style>` closure was compared between the preview and canonical cleanup branch. The only difference in the relevant location was the missing closing tag immediately before `<div id="fx"></div>`. The same correction has now been applied to `kids-sampler` on `cleanup/record-legacy-removal` in commit `69b74746fc5757a257cbccf0e433c1948551b3f5`. This remains isolated from `main` and `release`.


## 2026-12-20 — CRT recording-start failure found during preview test

The user reports that the CRT Record stage reaches the microphone interaction but recording does not start: the microphone remains idle, no rainbow appears, and no on-screen error is shown.

Source comparison between the original checkpoint and cleanup branch found no changes to the CRT `startFlow()` sequence, shared `getMic()`, or startup `primeMic()`. The recording flow awaits `getUserMedia()` before showing its countdown; a pending permission request would therefore leave the CRT apparently idle without reaching the normal rejection message. This is a diagnostic hypothesis, not a confirmed root cause.

The recording-start manual test is now marked failed. The cleanup PR must remain unmerged until this is diagnosed and the full recording path passes on device.


## 2026-12-21 — CRT Buddy visibility restored; sing-back travel animation still unresolved

The user retested the deployed `buddycheck6` preview and reports that Buddies now appear after a delay, but do not visibly animate into their positions. This is a real improvement over the prior empty/hidden state: Buddy rendering eventually occurs. It does **not** yet prove that the intended travel animation is running.

Code inspection identified a direct-reveal fallback in `ride(i, run)`: when the first sound segment is missing, or when the sing-back run token is no longer current, the function marks the Buddy as arrived and redraws it immediately instead of creating the pop-up / rainbow-travel / landing effects. These two causes currently share one condition and are not yet distinguished by the visible diagnostic. This is a leading investigation path, not a confirmed root cause.

Next investigation: record the fallback reason per Buddy and trace the scheduled `ride()` call, its source segment geometry, and the animation effect lifecycle. Do not change the intended motion or simply force an animation until the cause is established. The next device test should follow a meaningful code/diagnostic change and report the full diagnostic result.

Maintain a chronological progress record for every material user-observed improvement, code finding, diagnostic change, deployment, and regression. Keep `kids-sampler` and `sampler-preview` synchronized on `cleanup/record-legacy-removal`; keep `main` and `release` untouched.


## 2026-12-21 — Buddy rendering regression: audio and click VFX work, Buddy images absent

The user retested and now reports a regression from the immediately preceding test: no Buddies are visible. Tapping the rainbow audio or the positions where Buddies should appear still triggers a small VFX effect at the expected position and plays the associated audio. This confirms that the relevant interaction/audio path remains active; it does not establish that the Buddy sprites or seated image layer are rendering.

Source inspection shows the seated Buddy path has multiple independent stages: `budsHidden()` gates the whole layer; `drawBuddies()` builds `BUD.list` and requests Buddy sprites; `animBuddies()` places each sprite through `imgAt()`; and the sprite helper can return `null` while an image is pending or after a load error. The current diagnostic reports list counts but not sprite load success or actual image-element visibility. The temporary VFX layer is separate, so working click VFX does not prove the Buddy image path works.

This is now the active regression and supersedes the previous assumption that Buddies merely arrive late. No root cause is confirmed. The next diagnostic must report, per Buddy, the visibility-gate result, render-list membership, sprite cache/pending/error/load state, and image element display/src state. Also capture `FRESHOPEN` and `POOF.buds` state. Do not ask the user to retest until this diagnostic change is committed to both repos and the preview deployment succeeds.


## 2026-12-21 — Buddy render-path instrumentation added

After the user reported that Buddies were absent while click VFX and audio still worked, added diagnostic-only tracking for the seated Buddy image path. Sprite lifecycle now distinguishes loaded, pending, error, and font-blocked states. A per-Buddy snapshot records visibility gates, arrival/poof state, render-list membership, and actual image-element completion/visibility/geometry. The end-of-sing-back diagnostic bubble now includes image and sprite counts, with per-Buddy detail in the console.

This is instrumentation only; no runtime rendering or animation behavior was intentionally changed. The preview cache key is buddycheck7. Both source and preview branches were updated. Deployment and device verification remain pending.


## 2026-12-21 — Additional recording/rainbow presentation observations

The user reported five further observations from the current preview test:

1. **Lifted-row layering regression (observed):** When a rainbow audio segment is selected and lifted, the audio waveform, brackets, and rainbow remain visible underneath the lifted section. The user says this was not happening in the live version/previous expected behavior. Investigate composition and masking between the base layer, live layer, and lifted-row canvas; do not assume the visual overlap is intentional.
2. **Audio/light synchronization (observed):** During rainbow formation, audio appears before the moving light has visually produced that section. Desired behavior is that sound does not lead its visual source. Investigate timing and coordinate mapping for the light head, audio playback, and segment reveal; determine whether the light is too slow or audio starts too early before changing timing.
3. **Falling bracket/wave fragments (observed, lower priority):** While the microphone character wiggles, isolated audio-wave/bracket shapes appear to travel downward. User dislikes this look and considers it a later visual-detail issue. Track as polish unless shared code reveals a direct cause with higher-priority rendering issues.
4. **Rainbow width / VFX placement mismatch (observed):** Compared with live on iPhone, preview rainbow is pulled inward from the left and right screen edges. Preview VFX and heart landing also sit significantly farther inward than expected. User expects the rainbow to wrap closer to the screen edges and VFX/heart placement to follow that wider composition. Treat live geometry as the reference; compare layout transforms, safe-area/viewport scaling, rainbow path, edge bleed, and VFX/heart coordinate transforms. Do not tune by guesswork without a live reference capture or exact device dimensions.
5. **Unexpected pre-countdown beep (observed):** After the microphone character lands, a beep is heard before the countdown begins. Source inspection finds explicit per-item poof tones in the landed old-take clearing path (tone(520-i*18,180,.22,.045,'sine')) before T0 schedules the countdown. This is a plausible source for the reported beep only when that poof path runs; confirm which flow the user was testing before treating it as the cause. The sing-back sequence also has a distinct short tone at each Buddy's turn (tone(660,990,.09,.05,'sine')), so do not conflate those sounds.

**Priority framing:** Core correctness: missing Buddy rendering and audio/light sync. Presentation fidelity: lifted-row masking and matching live rainbow/VFX/heart geometry. Later polish: falling bracket fragments. Audio cue: investigate the unexpected pre-countdown beep; likely source is identifiable but not confirmed against the exact observed flow.

These are user-observed reports, not confirmed code causes. Preserve the distinction in subsequent audit entries. Continue to keep source and preview synchronized on cleanup/record-legacy-removal; no changes to main or release.


## 2026-12-21 — Buddy render diagnostic deployed

GitHub Pages workflow run 50766581649 completed successfully for preview commit a2b5b67327fa1791e114e8f8c2d1601c0eb5a8d9, which contains the buddycheck7 sprite/render instrumentation and matching cache-busted index.html. The diagnostic is deployed; device verification of its output is still pending. A later documentation-only Pages run 50766788083 was in progress at the time of this entry and does not change the diagnostic runtime.


## 2026-12-21 — Clarified pre-countdown beep sequence

The user clarified the exact observed startup sequence: after the title screen, the Buddy jumps from the title logo to the top-left position, lands, sits still briefly, an isolated beep plays, and only then does the countdown begin.

**Interpretation:** The beep is perceived as an unexplained cue because it is not synchronized with the Buddy's jump, landing, or another visible action. Treat this as a startup-sequence audio/presentation issue, not as a generic recording beep.

The previously identified old-take poof tone remains only a possible code lead. The exact startup path and tone source have not been established. Trace the title-to-CRT startup and countdown scheduling before changing or removing any sound. Preserve any intentional audio cue that has a clear gameplay or interaction purpose; the goal is to remove or reposition only the orphaned cue.


## 2026-12-21 — Core working principle: reconsider the initiating change

Agreed working method for cleanup and regression work: when an edit causes broad regressions or requires a growing chain of repairs, stop adding compensating patches and reconsider the initiating change. Reconstruct the history from the saved known-good live baseline, identify the first divergence, compare the actual edit with its original intent, and determine whether the scope or assumptions were wrong. Preserve the intended outcome but be willing to discard the implementation and redesign it as a smaller, isolated change from a clean baseline. Validate one coherent change at a time through diff review, focused checks, preview deployment, and device testing. Keep observations, source findings, hypotheses, implementation, deployment, and device verification clearly distinguished. This principle is now placed at the top of docs/IMPLEMENTATION_AUDIT.md and governs future work on cleanup/record-legacy-removal. No runtime code or branch history has been changed by recording this principle.


## 2026-12-21 — Record screen removal: history and ownership boundary reconstructed

The last commit immediately before the old standalone Record screen was removed is `c3ba76201c0802f1e575c9880c78abacb37f0f7e` (17 Dec, 04:20 local). It still contains the complete standalone Record UI. The removal is `ca5f783ca10551712315141306f34e295a2021bc` (17 Dec, 07:57 local); a later history commit, `d26d8e9`, repeats the same removal patch. The pre-removal commit is a checkpoint candidate, not yet confirmed as a device-verified release.

The intended product outcome remains: **the CRT is the only visible Record experience.** However, the removal did not fully migrate recording ownership. It removed the old screen markup, inserted hidden compatibility elements for legacy DOM IDs, and stopped `renderRecord()` from rebuilding the old pads. It left the old `finishRec()` and event wiring in `index.html`; CRT capture still calls the shared finalizer. CRT already owned the visible sequence and replaced the old sing-back callback. This is a visual replacement with a legacy compatibility bridge, not a clean separation.

The removal commit did not change `crt.js`; the Buddy renderer was the same immediately before and after it. Later commits separately added Buddy visibility gates (`POOF.buds` for old-take clearing and `FRESHOPEN` for a clean new session). Those are plausible investigation leads, but neither the removal nor these later gates are confirmed as the cause of the current missing-Buddy symptom. The deployed `buddycheck7` diagnostic should identify whether the failing stage is a global gate, per-Buddy arrival/poof state, sprite generation, or the actual image element.

**Direction:** Preserve the CRT-only visible experience. If the compatibility bridge proves to be a source of regressions, replace it with an explicit recording/finalization contract rather than restoring the old screen or adding more hidden placeholders. No runtime code or branch history was changed in this investigation.


## 2026-12-21 — Cleanup branch: legacy recorder removal and migration order

The cleanup branch made a second change after the original visual Record-screen removal. Commit `4ca8e26` (“Remove retired Record screen and legacy recorder”) deleted the hidden legacy DOM and the global `finishRec()` from `index.html`. But `crt.js` still assigned `rec.onstop=finishRec` in `beginRec()`, with no local finalizer defined. This left recording completion pointing at a function that had just been deleted.

The integration was restored in stages: `e9e3eab` reconnected CRT redraw to `renderAll()`; `7a312e5` restored a no-op `renderRecord()` as a shared refresh hook; and `e391148` moved recorder state and the full finalization pipeline into `crt.js`. That finalizer now stops mic tracks, decodes/downmixes/normalizes the take, updates app state, applies chopping, refreshes audio, and starts CRT sing-back.

**Decision:** Keep the product direction—CRT is the only visible Record experience. The failure was in migration order and ownership: the legacy finalizer was deleted before CRT had its replacement. The current branch now has CRT-owned capture/finalization and no old Record DOM or global finalizer. Do not roll back the CRT-only experience solely because of that intermediate failure. Continue to investigate Buddy rendering separately with the deployed diagnostic; it is a distinct lifecycle problem.


## 2026-12-21 — Buddy visibility: reassess the global fresh-open gate before patching

The latest source comparison changes the priority of the investigation. The earlier `61fc549` checkpoint initialized `FRESHOPEN=false`; current cleanup-branch source initializes it to `true`. Because `budsHidden()` treats this flag as a global Buddy visibility veto, and only a new recording clears it, an existing take can remain playable while its seated Buddy images are deliberately hidden. The tap path (`poke()` → `hit()` + local VFX) does not depend on the Buddy image layer. This is a direct source-level explanation for the reported audio/VFX-without-Buddies pattern if the user is interacting with a take loaded at page open.

**Decision:** Stop adding Buddy diagnostics and compensating visibility patches. Reassess the intended fresh-open behaviour first, then decide whether the global gate is too broad or whether the startup/playback contract needs a different state transition. Do not change runtime code until that decision is clear and the intended behaviour is compared with the earlier checkpoint. `POOF.buds` and `arrived[i]` remain distinct lifecycle mechanisms, not reasons to patch the current symptom independently.

**Evidence status:** source-discovered mechanism; strong hypothesis; device state not yet verified. No runtime changes made.

## 2026-12-21 — Decision log reconciliation

Compared the complete decision logs on `cleanup/record-legacy-removal` in `kids-sampler` and `sampler-preview`. Restored the December 20 Record cleanup, preview deployment incident/resolution, and CRT recording-start failure history that was present in the `kids-sampler` log but absent from `sampler-preview`. Retained the existing Buddy-visibility entries; the comparison found no additional preview-only decision-log entries. Both repositories now carry the same chronological decision record. This documentation reconciliation changes no product decisions and no runtime code.


## 2026-12-21 — Cleanup objective and scope explicitly confirmed

The user clarified the single objective for the cleanup/record-legacy-removal workstream:

> “Yes the old one showing through. But also that it exists in the first place. The fact that there are layers of unused and unseen things firing off at the same time as the visible app is a concern. It does not mean that we rip out code that makes the current app function or any of the scripts that are running to maintain the current application. What it means are actually unused elements and cleaning that up.”

**Confirmed scope:** Fix both (1) the old app screens showing through the CRT at startup and (2) genuinely unused/obsolete hidden elements or processes continuing to run alongside the visible CRT. Preserve active application infrastructure and all dependencies needed by the current app. Trace ownership and dependencies before removing or pausing anything.

**Execution constraint:** This is the only active problem. Do not work on save slots, Continue, Gallery, Buddy visibility/presentation, audio polish, unrelated mode issues, or other defects until the user confirms this cleanup objective is resolved. Record unrelated findings without acting on them. If a cleanup edit damages active functionality, stop and reassess or revert the initiating edit instead of layering compensating patches.

This entry records the user's explicit scope clarification; it does not authorize a runtime code change.
