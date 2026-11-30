# 0001: Drum Den, a lesson site around the classic grid

Date: 2026-11-30. Status: accepted.

## Context

v1 is one page: a notes-per-bar table with a score, playback, share links and print.
The goal for v2 is a full static site with lessons from absolute beginner to intermediate, interactive exercises, short share links, PDF sheets and a cozy look.
It must stay static on GitHub Pages.

## Decisions

- **Keep v1 as the classic grid.** It moves to `/legacy/` unchanged. Old query-string links redirect there.
- **One pattern model.** A pattern is a metre, a grid (steps per beat), bars, tempo, one hit row per instrument (rest, hit, accent, ghost) and an optional sticking row. Lessons, the studio, share links, playback, notation and grading all use it.
- **Hash routing.** Deep links work on Pages without a 404 fallback, and share codes in the hash never reach a server.
- **Graded play-along.** Taps from keys, pads or MIDI are matched to expected strokes per lane inside a window. Scores give up to three stars; the third needs the goal tempo.
- **Compact share codes.** Bit-packed, optionally deflated, base64url. They replace the long query strings of v1.
- **PDF through print.** Print styles, scores redrawn at a fixed width, and a QR code to the exercise.
- **Local state only.** `localStorage` with versioned keys, validation, and a JSON backup.
- **Bilingual.** English and Brazilian Portuguese, matching v1.
- **Look.** Pixel sprites drawn as SVG from text, Pixelify Sans headings, Nunito body text, warm palette and a night theme.

## Consequences

- Content lives in TypeScript and is tested for shape and parseability.
- Adding an instrument or a field to the code format needs a new code version.
- The VexFlow chunk stays large (about 400 kB gzipped). It is shared by both pages and cached.
