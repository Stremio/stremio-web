# Stremio with seekbar hover thumbnails

This fork adds a frame preview above the seekbar when you hover it in the player.
Everything else is the official Stremio web interface.

## How it stays up to date
- **The app** is the official Flatpak from Flathub. It updates the normal way (`flatpak update`, or your software manager).
- **The interface** is rebuilt by `.github/workflows/thumbnails.yml` every 3 hours: it takes the newest
  official `development` code, puts the thumbnail patch on top, builds it and publishes it to
  https://antekstar.github.io/stremio-web/.
- If Stremio changes the seekbar so the patch no longer fits, that run fails (GitHub emails you)
  and the last good version stays live until the `thumbnails` branch is rebased.

## Install the launcher
Copy `com.stremio.Stremio.desktop` to `~/.local/share/applications/`. It replaces the menu entry for
Stremio with one that opens the official app with this interface. Delete the file to go back.

Or run once from a terminal:

    flatpak run com.stremio.Stremio --url "http://127.0.0.1:11470/proxy/d=https%3A%2F%2Fantekstar.github.io/stremio-web/"

## How the previews work
`src/routes/Player/ControlBar/SeekBar/useSeekPreview.js` asks Stremio's own streaming server for a frame
(`/thumb.jpg?from=<the URL mpv plays>&at=<seconds>`). Frames are cached per video. While the exact frame loads, the closest cached frame *at or before* the
hovered time is shown, never a later one, so previews can't spoil what's ahead. For HTTP streams (debrid, direct links)
an even grid of 40 frames is pre-fetched in the background; torrents only fetch on hover.
