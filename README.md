# Electron Auto-Update Boilerplate

Minimal Electron app that auto-updates from GitHub Releases via [`electron-updater`](https://www.electron.build/auto-update).

## Files

- `main.js` — main process; wires up `autoUpdater` events
- `preload.js` — exposes a safe `electronAPI` to the renderer
- `index.html` — renderer UI showing version + update status
- `package.json` — scripts + `electron-builder` config (publish provider = `github`)

## Setup

```bash
npm install
npm start          # run in dev (autoUpdater is a no-op here)
```

## Configure the GitHub repo

In `package.json` under `build.publish`, set `owner` and `repo` to the GitHub repo that will host releases:

```json
"publish": {
  "provider": "github",
  "owner": "test",
  "repo": "test"
}
```

`electron-updater` reads release artifacts from `https://github.com/<owner>/<repo>/releases`.

## Releasing a new version

1. Bump `version` in `package.json` (e.g. `1.0.0` → `1.0.1`).
2. Export a GitHub Personal Access Token with `repo` scope:
   ```bash
   export GH_TOKEN=ghp_xxxxxxxxxxxx
   ```
3. Build and publish:
   ```bash
   npm run release
   ```

`electron-builder` will create a draft GitHub Release tagged `v<version>` and upload the platform installers plus the `latest.yml` / `latest-mac.yml` / `latest-linux.yml` files that the updater needs. Publish the draft when ready.

## How auto-update works

- On launch the app calls `autoUpdater.checkForUpdatesAndNotify()`.
- If a newer release exists, it downloads in the background.
- When the download finishes the user is prompted to restart and install.
- Pending updates also install automatically on next quit.

## Notes & gotchas

- **macOS code signing is required** for auto-update to work on macOS. Unsigned builds will download but fail to install.
- **Dev mode** (`npm start`) won't actually update — the updater requires a packaged build. To test locally, point `publish` at a private repo or use [`dev-app-update.yml`](https://www.electron.build/auto-update#debugging).
- Windows uses NSIS by default here; Squirrel.Windows is also supported by `electron-builder`.
- Linux auto-update only works for AppImage targets.
