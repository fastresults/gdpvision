# Ministry Vault — a document & asset library for every Minister's Office

## Recommendation
Attach the library to the **ministry office**, not to the person. Ministers change after reshuffles or elections; the files belong to the ministry and carry over to the next minister, while each file still records who added it. The library is created automatically the moment a ministry office is set up for a country, so it is never missing.

## What the minister sees
1. **On the Minister's Desk** — a new "Library" tile in the tool rail and a compact strip: total files, space used, files added this week, and a drop zone ("Drop files here"). Dropping a file anywhere on the Desk uploads it to that ministry.
2. **Full Library page** (`/console/$code/office/$ministry/library`):
   - Large drag-and-drop area with live progress for several files at once.
   - Grid or list view with real thumbnails (images, PDF first page) and clear type icons.
   - Left side folders by purpose: Cabinet papers, Speeches & press, Reports, Contracts & agreements, Media (photos/video), Correspondence, Other — the system suggests a folder from the file name and type; the user can change it.
   - Search, filters (type, folder, owner, date, sensitivity), tags, favourites.
   - A side drawer per file: preview, details, version history, who added it, sensitivity level, "Send to Second Brain" and "Use in a Chamber".
3. **Statistics panel** — visual, in the Desk style:
   - Ring chart by document type (PDF, Word, spreadsheets, slides, images, video, audio, other).
   - Bars by folder, storage used vs. allowance, uploads over the last 90 days.
   - Lists: most recent, largest, files waiting for review, files with no folder or tags.

## Safety and sovereignty
- Private by default. Only people assigned to that ministry (plus country admins/super-admins) can see or upload. No public links.
- Sensitivity levels: Public, Internal, Confidential, Restricted. Restricted files are hidden from the AI unless an official approves.
- Nothing enters the Second Brain automatically — a person chooses "Send to Second Brain", which follows the existing no-duplicates rules.
- Uploads are checked for type and size (e.g. 100 MB per file), and duplicates are detected by file fingerprint so the same file isn't stored twice.

## Integration with what exists
- Chambers: a Chamber can attach a library file as evidence (e.g. a contract in Chamber 04, a speech in Chamber 05).
- Chief of Staff agent: "Find last month's tourism report" or "File this under Cabinet papers" by voice or text.
- Outgoing/Comms: finished drafts can be saved into "Speeches & press" automatically.

## Build order
1. Storage space and file records, with ministry-scoped access.
2. Upload (drag and drop, multiple files, progress) and the Library page with grid/list, folders, search, drawer.
3. Statistics panel and the Desk strip/tile.
4. Thumbnails, duplicate detection, versions.
5. Hooks: Send to Second Brain, Use in Chamber, Chief of Staff commands.

## Technical details
- Private storage bucket `ministry-assets`, path `<country>/<ministry_slug>/<asset_id>/<filename>`; storage.objects policies via a security-definer helper reusing ministry assignment access (`ministry_assignments`, `has_country_access`, `has_role`).
- Table `ministry_assets`: country_code, ministry_slug, folder, title, file_name, mime_type, kind (derived), size_bytes, sha256 (unique per ministry), sensitivity, tags text[], version, parent_asset_id, uploaded_by, brain_status, timestamps. GRANTs + RLS in the same migration; optional `ministry_asset_events` for audit.
- Stats via a server function aggregating by kind/folder/month; pure classification rules in `src/lib/office/assets.ts` with unit tests (type mapping, folder suggestion, duplicate detection).
- Uploads via signed upload URLs from a protected server fn; thumbnails stored alongside.
- UI in `src/components/office/library/*`, office theme tokens, `btn-*` classes, Desk drawer pattern.

## Optional ideas
- Storage allowance per ministry with warnings.
- Expiry/retention dates for contracts.
- Sync from email attachments or shared drives later.
