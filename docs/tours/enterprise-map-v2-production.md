# Enterprise map v2 production

## Research and truthfulness gate
- ATG source records: 29; ministry records: 10. Only anonymous/public portfolio shapes filmed; no minister identity or private row is shown.
- Event series catalogue: 9; event memory objects: 8. A catalogue count is not a count of completed summits or converted investments.
- ATG `intake_items` with `final_weight` 1 or 2 returned no rows. No press scan was started.
- Public KPI periods vary (2006–2024 among recently updated records). No stale figure is narrated as a current measurement.
- IMF 2026 Article IV: tourism slowing alongside construction. See source URLs in the production JSON; IMF report is context, not a measured result of GDPVision.
- The CIS public site shows its forthcoming April 2027 programme and interest form. It does not verify automated investor conversion.
- Ministry OS workspaces describe the intended service framework; stored ministry rows and an e-government blueprint do not prove deployed citizen workflows.
- Chamber 06 is Cabinet Decisions & Delivery; Chamber 09 is Digital Government Planning Studio. The approved plan's mistaken Cabinet numbering was corrected before voicing.

## Story
One clearly labelled illustrative tourism-linked infrastructure proposal follows evidence → decision workspaces → accountable ministers → service design → investor engagement → communications and the learning loop. The seven chapters address Cabinet, Finance, Tourism, Works, investment and communications together.

## Speech and framing
Puck, Google Gemini 2.5 Pro TTS. Each chapter is a continuous take. Actual word timings come from faster-whisper base.en on mono 16kHz PCM samples, avoiding an incompatible PyAV decoding path. The source recordings are unchanged. Matched anchor rectangles were measured from visible live DOM nodes; hidden mobile duplicates were excluded. Capture-only typography was enlarged for reading and the real map/fan re-framed without changing saved data.

## Checks
All nine bundled renderer tests and all fifteen existing map, portfolio and tour catalogue tests passed. Camera-plan validation rejects missing/off-screen targets, clipped transforms, late arrivals and holds shorter than 1.2 seconds. Motion rendering and final playback checks must pass before replacing the saved tour; the previous tour remains registered until then.
