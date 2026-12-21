# CRT Buddy sing-back flow

This note maps the Buddy arrival path so a maintainer can follow it without reconstructing the whole CRT module.

## Intended sequence

1. **Start the sing-back — `crtSingBack()`**
   - Switches the CRT to `sing`.
   - Resets `arrived` to `false` for each pad. This is deliberate: the Buddy layer should not show a Buddy as seated before its arrival is resolved.
   - Schedules a `ride(i, run, hang)` for each pad with a usable recorded buffer.
   - The `run` value is a cancellation token. A newer sing-back increments `singCancel`; callbacks from an older run must not continue animating.

2. **Visibility gate — `drawBuddies()`**
   - Rebuilds `BUD.list`.
   - A Buddy with `arrived[i] === false` is hidden and omitted from the render list.
   - Once arrival is marked true, the Buddy is added at `L.slots[i]` and `animBuddies()` handles its idle/reaction motion.
   - This gate controls whether the seated Buddy is drawn. It is separate from the temporary travel animation rendered through `fx`.

3. **Animated arrival — `ride(i, run, hang)` with geometry**
   - Reads the Buddy's first recorded segment from `segsOf(i)[0]`.
   - Uses that segment to find the source position on the rainbow.
   - Creates a temporary pop-up, rainbow-travel energy, and landing effect using `addFx()` / `addFxB()`.
   - The landing callback runs `landSquash(i)`, sets `arrived[i] = true`, invalidates the Buddy build, and calls `drawBuddies()`.
   - This is the intended animated route from the sound segment to the Buddy's final slot.

4. **Direct-reveal fallback — `ride(i, run, hang)` without a usable route**
   - The current early condition combines two different cases: no first segment (`!g`) **or** a stale/cancelled run (`run !== singCancel`).
   - It marks the Buddy arrived and redraws immediately.
   - This is not an animation. It is a visibility fallback that places the Buddy directly in its final slot.
   - If a Buddy appears late without travelling, inspect this branch before changing the animation design. First determine which condition fired.

## Diagnostic cautions

- The aggregate `geo` count in the temporary post-sing-back diagnostic means “number of pads for which `segsOf(i)` returned at least one segment.” It does **not** prove that every scheduled Buddy has a usable first segment at the time `ride()` runs.
- `ready` reports the number of true arrival flags; it does not say whether a Buddy arrived through the animation or the direct-reveal fallback.
- `visible` reports the current `BUD.list` length; it does not prove the travel effect was visible.
- Therefore, a useful next diagnostic must report per-Buddy first-segment availability and the exact fallback reason, while retaining the sing-back run token and effect timing.
- Do not interpret a successful deployment as proof of runtime behavior. Record code commit, Pages deployment, and user/device verification as separate milestones.

## Current finding — 2026-12-21

The user reports that Buddies now appear after a delay, but do not visibly animate into their positions. This is progress from the previously empty/hidden state, but animated arrival is still unresolved. The direct-reveal fallback is a plausible explanation, not yet a confirmed root cause. No runtime behavior was changed in the documentation/comment pass that recorded this finding.


## Buddy image-render diagnostic — implementation update (2026-12-21)

The diagnostic pass now tracks sprite lifecycle states (loaded, pending, error, or font-blocked) and snapshots each Buddy's visibility gate, arrived flag, poof state, render-list membership, sprite state, and image element status. The image element check includes completion, natural width, computed visibility/display, and layout bounds.

The final on-screen diagnostic bubble now includes render-list count, actually visible image count, loaded/pending/error sprite counts, global visibility-gate state, and poof-hidden count. The console receives the per-Buddy records. This instrumentation is observational only; it does not force visibility or alter animation behavior. Preview cache key: buddycheck7.
