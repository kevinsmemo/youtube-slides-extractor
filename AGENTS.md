# YouTube Slides Extractor

- This repo is the Chrome extension only. Tampermonkey userscripts stay in `kevinsmemo/tampermonkey-scripts`.
- Live unpacked source is `chrome-extension/`. Public store source is `store/`; do not edit or commit `store/dist/` or ZIP files.
- Update checks read `https://raw.githubusercontent.com/kevinsmemo/youtube-slides-extractor/main/chrome-extension/manifest.json`.
- Public repo: no private URLs, tokens, credentials, member video IDs, or browsing data.
- After changing the personal edition, run the `chrome-extension/test-*.cjs` files and `store/build.mjs` plus `store/test-store.cjs`.

## Release and recovery

- Use GitHub version tags as recovery points. Before editing, fetch main and tags, check the live manifest version and compare the live files with the matching tag. Preserve any uncommitted changes. Use temporary workspaces for checks and avoid permanent local backup copies.
- For authorized releases, review the public diff and run both test suites. Commit each version separately, verify the manifest, and create an annotated vX.Y.Z tag. Never move an existing tag. Push main and the new tags atomically.
- Fetch each published tag into a fresh checkout. Compare chrome-extension/ byte for byte with its source and rerun the tests. Record the commit and results before removing any temporary copy. Confirm deletion of any pre-existing backup with the owner.
- For rollback, verify the selected tag in isolation. Preserve unsynced work, then restore chrome-extension/ from the verified tag and reload the unpacked extension. Check the running version and capture controls. Git tags cover source files only.
