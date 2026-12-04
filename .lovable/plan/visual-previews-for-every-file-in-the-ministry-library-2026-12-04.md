# Visual previews for every file in the Ministry Library

Today only images show a picture; PDFs, audio, video, Word, Excel and slides show a plain icon. Goal: every card looks like its contents.

## What each file type shows

| Type | Card preview | Open (detail drawer) |
|---|---|---|
| PDF | First-page image + page count badge | Scrollable page viewer, page thumbnails strip |
| Audio | Waveform drawing + duration | Player with live waveform, scrub, speed; optional AI transcript + summary |
| Video | Poster frame + duration | Inline player |
| Word / text | First lines of text on a paper card | Readable text preview |
| Excel / CSV | Mini table (first rows) or mini chart of first numeric column | Sortable table preview |
| Slides | First slide image | Slide strip |
| Other | Engraved type badge with file extension, size | Metadata only |

## How previews are made

- Generated in the browser at upload time (no extra service): PDF first page via pdf.js, video frame via a hidden video element, audio waveform via Web Audio peaks, CSV/text via reading the first lines.
- Saved once next to the file in the ministry's private storage and stored in the existing thumbnail field, so the grid loads fast and stays inside ministry access rules.
- Office files (Word/Excel/slides): extract text/first rows in the browser; a picture render is optional later.
- Existing files: a "Generate previews" button backfills missing ones.
- Fallback always shows the engraved type badge, never a blank tile.

## Extra visuals
- Hover a card: quick peek (PDF page flip, audio 5-second play).
- Statistics panel adds total audio/video minutes and PDF pages.
- AI "Summarise" on audio and PDF writes a short brief into the file's notes (opt-in, per file).

## Technical details
- `useAssetUploader.ts`: add `makePreview(file)` per kind → PNG blob + metadata (pages, duration, peaks JSON) uploaded to `<ministry>/thumbs/<id>.png`.
- Small migration: add `preview_meta jsonb` to the assets table (pages, duration_s, peaks, excerpt).
- `assets.functions.ts` already signs `thumbnail_path`; extend to return `preview_meta`.
- New `AssetPreview` component used by grid and `AssetDetailDrawer`; pdfjs-dist worker loaded from the package, imported client-only.
- Tests for kind → preview strategy mapping.
