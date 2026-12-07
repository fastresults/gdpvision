# Refresh replaced tour media when Play is pressed

## Confirmed cause

The new Full Enterprise Map render is installed and plays correctly on a freshly loaded presentation. An already-open page can retain the previous tour record in the shared presentation cache: Play, Replay, chapter selection, and “Walk me through it” use the video URL already held by the player without checking for a replacement.

A browser reproduction loaded the previous record, restored the live server response, and pressed Play: the old video continued playing. Reloading the same page immediately switched to `enterprise_map_current_visuals.mp4`. No video render, upload, or database replacement is needed.

## Fix

- Refresh the saved tour record when a viewer deliberately starts playback, rather than requiring a page reload.
- Apply a changed video, poster, duration, and chapter set before starting the requested playback action.
- Route every entry point through the same behavior: the player’s Play button, Replay, chapter selection, and the map’s “Walk me through it” button.
- Preserve the existing expanded-player, single-audio, chapter, and scroll-restoration behavior. Avoid background polling and avoid restarting a tour that is already playing.
- If the refresh request fails, keep the existing playable tour available instead of leaving the viewer stuck.

## Regression coverage

Add a browser regression check that initially supplies the previous tour record, then supplies the refreshed record without reloading the page. Confirm Play and “Walk me through it” switch to the new asset and begin playback, and cover Replay and chapter selection against the same replacement path.

Re-run the established presentation tour-position QA to confirm that refreshing media introduces no page jumps, layout shifts, duplicate playback, or collapse problems. Verify the refreshed tour on Proposals 1 and 5 with no browser errors.

## Technical scope

The change is confined to `TourPlayer` playback coordination and its QA coverage. The approved Puck narration, refreshed MP4 and poster, saved script, chapters, database row, and other tours remain unchanged.
