# Blur-up previews: how `lqip.json` would be generated (draft for review)

`public/assets/projects/lqip.json` maps `"<slug>/<file>"` to a tiny (24px wide, JPEG q40, about 0.6 KB) data-URI preview of each photo. The gallery shows it blurred behind the photo until the full image has loaded.

This PR includes a one-off `lqip.json` for the 17 current photos so the preview can be reviewed. It was generated locally from the 600px WebP exports. That file is generated content and should not be edited by hand.

## Proposed sustainable step (not applied anywhere)

`scripts/make-lqip.mjs` (draft, included for review only) rebuilds `lqip.json` from `manifest.json` and the WebP exports. The natural place to run it is the existing originals pipeline, straight after the exports and manifest are written, so the file is committed to website3 in the same deploy-key commit. This PR does not touch the originals repo or its workflow.

## New photos and missing previews

- A new photo has no entry until the step runs. The gallery handles that: a photo without an entry loads exactly as it does today (no placeholder, no hidden state).
- A photo whose preview fails to generate is skipped with a warning and left out of the file. `--strict` makes the step fail instead, if the pipeline should block on it.
- A stale entry (photo removed) is harmless and is dropped at the next run, because the file is rebuilt from the manifest every time.
- If `lqip.json` itself is missing or fails to load, the gallery works as before.

## Size

About 0.6 KB per photo. For 17 photos the file is 10.6 KB. Past roughly 100 photos, move the previews into per-project files or the manifest.
