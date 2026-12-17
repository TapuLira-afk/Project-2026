# REVIEW — TaskBoard explainer v2 (123 s, 1920×1080@30)

Date: 2026-12-17 · CLI: pinned `hyperframes@0.10.46` (see `package.json`) ·
Check: `.hyperframes/artifacts/checks/33a4d935-85d5-4aaf-8f4a-e28a0a1d4b53.json`
(`ok: true`, 0 errors, 0 runtime/layout/motion/contrast/craft/audio findings, 9 lint warnings triaged below) ·
Render: `renders/video_2026-12-17_19-27-57.mp4` — ffprobe: h264 + aac, 1920×1080@30,
**123.000 s**, 10.4 MB (3690 frames, rendered in 1 m 52 s).

## What v2 added over v1 (76 s → 123 s)

Four new reading sections — `feat` 46–54.6, `back` 54.2–72.6, `pipe` 72–90.6,
`docs` 104–114.6 — plus retimed `arch` (90–104.6, claim 96.8–103.8) and `end`
(114–123). The v1 split (0–50) is untouched. Total 123 s; `bed.wav` regenerated
to 123.5 s with the deterministic synth in `generate_audio.py`.

## Fixes applied after the v2 craft/layout review

1. **`.tag` → `.ftag` on the feat pills.** The global `.tag` class (`height:20px;
   display:inline-flex`) leaked into `.fcard .tag` and clipped the pill labels.
   Renamed with `flex:none; white-space:nowrap; padding:5px 16px` instead of
   patching `height:auto`. Verified in snapshots at 48/52 s. (`.tag` was the only
   global class leaking into the new sections — `.col/.cnt/.tcard/.due/.ring/
   .appChip/.tline` checked, no collisions.)
2. **`#fside` shortened to 22 words** (merged sentences) to clear `line_unread`.
3. **~30 reading font sizes bumped to ≥ 28 px** across feat/back/pipe/docs.
4. **`data-layout-ignore` on the 13 `.pj` rows** — they are a replica of the
   GitLab jobs table (texture, not captions); precedent: v1's simulated terminal.
   `data-layout-ignore` propagates to descendants via `closest()`.

Result: craft audit 0 findings; layout info dropped from 8 to 3 (the approved
crossfades, below).

## Lint warnings — kept deliberately

### 1. `composition_file_too_large` (580 lines)
Single-file composition by design: one paused root timeline on
`window.__timelines["main"]` choreographs seven sections that crossfade into
each other (split→feat 46–50, back→pipe 72.4, arch→docs 104, docs→end 114).
Splitting the file would fragment one choreography across timelines that must
stay frame-locked.

### 2. `timeline_track_too_dense` (7 timed elements)
The seven `.clip` sections *are* the film's acts (split/feat/back/pipe/docs/
arch/end). Each is a full-frame scene container, not a parallel composition.

### 3–9. `nested_structure_needs_subcomposition` (×7)
Each flagged `<section>` is a scene container whose nested divs the root
timeline tweens directly (cards stagger, wires draw via `stroke-dashoffset`,
panels slide while the next section enters). Extracting them would move those
tweens into child timelines the root can only advance by hand, breaking the
seek-safe contract (one paused root, deterministic `seek(t)`) for a cosmetic gain.

## Crossfades — approved intentional overlaps

0.6 s overlaps: split→feat (46–50), back→pipe (72.4), arch→docs (104–104.6),
docs→end (114–114.6). A verbose layout run reports `content_overlap` (info) at
72.39 s and 114.57 s — both sides of each seam carry content mid-fade; accepted
as transitions, not defects.

## QA performed

- `npx hyperframes check --json --no-cache` → `ok: true` (final run above; re-run
  after every edit, per project rule).
- Snapshots read frame-by-frame at 48/52 (feat pills fixed), 57/63/70 (back),
  75/82/88 (pipe), 93/99 (arch), 107/111 (docs), 117/121 (end); PIL crops used
  for the `.ftag` pills and the pipe's job-table rows.
- **Encoded-MP4 frames read** at 5/20/40/48 (split+feat), 57/70 (back),
  82/88 (pipe), 99 (arch), 111 (docs), 121 (end) — every section legible,
  correct hero, correct state.
- ffprobe on the final MP4: h264 + aac, 1920×1080, 30 fps, 123.000 s.
- Requirement check: 3 pods per service visible in the split terminal table
  (backend ×3, frontend ×3, postgres ×1) — matches `replicas: 3` deployments.

## Notes

- k3s VM 192.168.1.14 is unreachable from this machine: the k3s/Flux/k6 terminal
  is reconstructed from the README/guides, not from a live cluster.
- Repo package typos (`infraestructure`, `adaptaters`) are shown with the correct
  Spanish spelling in the video; the video never prints the typos.
- Pipeline facts come from the real GitLab pipeline #2846288214 (18 jobs,
  18 m 25 s, *Advertencia*); stage/job layout mirrors the real `c1/` config
  (13 jobs / 6 stages incl. cleanup).