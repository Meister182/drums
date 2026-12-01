# Drum Den

Cozy, interactive drum lessons, from absolute beginner to intermediate.
Live at <https://meister182.github.io/drums/>.

## What is in it

| Area | Route | What it does |
| --- | --- | --- |
| Learn | `#/` | 5 worlds, 24 lessons, about 100 graded exercises |
| Lesson | `#/lesson/<id>` | Theory, demos, widgets, exercises, quiz, printable worksheet |
| Practice | `#/practice/<lesson>/<exercise>` | Listen, then **Play it**: tap along and get scored |
| Shared exercise | `#/x/<code>` | An exercise carried entirely in a short link |
| Studio | `#/studio[/<code>]` | Teachers build, share, save and print exercises |
| Tools | `#/tools` | Metronome, Timing Dojo, Ear Training (8 levels, mixable figures, adaptive), Sight-Reading |
| Library | `#/library` | Saved exercises and progress |
| Settings | `#/settings` | Volumes, click sound, latency calibration, MIDI, style (Cozy pixel, Sketchbook, Studio) with light and dark mode, backup |
| Classic grid | `/legacy/` | The original notes-per-bar table, unchanged |

Old share links (`/drums/?sig=…`) redirect to `/drums/legacy/` with the same query.

## Input

- Keyboard: one lane (Space, F, J), hands (F = left, J = right), kit (J cymbal, F snare, K tom, Space kick, C hi-hat foot).
- Touch: on-screen pads (`pointerdown`, no click delay).
- Electronic kits: Web MIDI, General MIDI drum notes.

Tap times map to audio time with `AudioContext.getOutputTimestamp()`, plus a user offset from the calibration in Settings.

## Share links

A pattern packs into a bit stream (about 2 bits per step, plus title and instructions), then base64url.
When `deflate-raw` makes it shorter, the code starts with `z`, otherwise `a`.
A one-bar groove with a title is about 50 to 90 characters.
The code lives in the URL hash, so it never reaches a server.
Decoding validates every field and caps sizes.

## State

Everything stays in `localStorage` on the device: `drums2.settings`, `drums2.progress`, `drums2.library`, `drums2.log`, and `drums.lang` (shared with the classic grid).
Settings has export and import of a JSON backup.

## Security

- Static site, no backend, no cookies, no third-party requests. Fonts are self-hosted.
- A Content Security Policy ships as a `<meta>` tag in builds (`vite.config.ts`): scripts and styles from self only.
- The UI is built with DOM APIs (`src/core/dom.ts`), never with HTML strings, so text from links cannot become markup.
- All data from links, storage and backups is validated and clamped before use.

## Develop

```sh
npm ci
npm run dev      # http://localhost:5173/drums/
npm test         # vitest
npm run build    # type check and build to dist/
```

Pushing to `main` deploys through `.github/workflows/deploy.yml`.

## Layout

- `src/core/`: pattern model, rhythm spelling, notation (VexFlow), audio engine, grading, input, share codec, storage, sprites.
- `src/content/`: the curriculum, one file per world, checked by `tests/content.test.ts`.
- `src/views/`: one module per page.
- `src/legacy/`: the classic grid, kept as it was.

## Credits

Drum samples: MuldjordKit by Lars Muldjord, FreePats edition, CC BY 4.0. See `public/audio/CREDITS.txt`.
Drum samples provided by DrumGizmo.org.
Notation: VexFlow (MIT) with Bravura (OFL). Fonts: Pixelify Sans and Nunito (OFL). QR codes: qrcode-generator (MIT).
