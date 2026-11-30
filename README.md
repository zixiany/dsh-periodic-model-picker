# dsh-periodic-model-picker

[![License: GPL-3.0-or-later](https://img.shields.io/badge/license-GPL--3.0--or--later-blue.svg)](LICENSE)

A DeepSeek Harness (DSH) plugin that replaces the composer's model selector with a
periodic table. Each element maps to one provider/model pair from the session's
catalog, carries a headline note, and remembers a thinking "energy level" taken from
the model's own advertised reasoning efforts.

[中文说明](README.zh.md)

## Features

- **Element aliases.** 118 cells; assign any provider/model the session's catalog
  offers, give the cell a short headline note (up to 80 characters), and pick its
  energy level. The element symbol, note and level are what the composer shows.
- **Fill by provider.** The **Place** menu fills empty cells either in catalog order or
  by provider regions: with the second, each provider takes one contiguous run of the
  table, so a provider's elements form a single band instead of interleaving.
- **One-click clear.** **Clear** empties every element after a second confirming click
  and keeps the provider names you typed.
- **Automatic notes.** A new note is `provider name - model name`, so identically named
  models from different providers stay distinguishable. Typing your own note stops the
  follow; the **auto** button next to it restores it.
- **Provider names.** The editor can rename a provider for the whole book. The name is
  used in the provider menu, the narrow list, and every automatic note, and existing
  automatic notes follow the rename.
- **Energy rail.** A vertical, draggable excitation track that snaps to the levels the
  selected model actually advertises. "Natural state" means no explicit effort, so
  each request uses the adapter default. Electron orbits grow with the level;
  `prefers-reduced-motion` turns the animation off.
- **The picker stays open.** Choosing an element applies the selection but leaves the
  table open for comparison; close it by clicking outside, pressing Escape, or
  clicking the composer seat again.
- **One global element book.** Every session and workspace shares it. It is stored as
  `book.json` inside this package (override the path with the row's `storePath`
  config) and cached in the browser, so the UI keeps working when the host route is
  unavailable.
- **Narrow windows.** Below 760 px the grid degrades to a provider-grouped list with
  unassigned models one click away.
- **Bilingual UI** (zh/en) through the host locale service.

## Install

In DeepSeek Harness, open **Plugins → Add plugin** and enter one of:

- **The package name** — `dsh-periodic-model-picker`, or
  `dsh-periodic-model-picker@0.1.0` to pin a version. This resolves from the npm registry
  the profile is configured to use.
- **The repository** — `github:zixiany/dsh-periodic-model-picker`, or the URL
  `https://github.com/zixiany/dsh-periodic-model-picker`. pnpm clones it, so `git` must
  be installed and GitHub reachable; a public repository needs no account.
- **A local directory** — clone or copy this directory to disk, then choose it in the
  same dialog, or call the `install_bundle` tool with its absolute path.

Reload the page once if the composer seat does not switch immediately.

Requirements: DSH `0.2.2-rc.5` or a release whose
`conversation.input.model` slot still accepts a `priority` and an `inject` face.
No build step and no npm dependencies.

## Usage

1. Open a conversation. The composer's model seat shows an element badge, its note and
   the energy dots of the current model.
2. Click it to open the table. Use the **Place** menu once to fill the free cells — in
   catalog order, or grouped so each provider keeps one contiguous band — then edit
   cells individually. **Clear** empties the table again.
3. **Edit book** mode turns a click into an editor: provider, provider name, model,
   note, energy. The energy rail applies immediately for the current element and only
   drafts inside the editor, where **Apply** commits.
4. Keyboard: arrow keys move inside the table, `Enter` selects, `E` edits, `Escape`
   closes and returns focus to the seat.

## How it works

- The client half registers a replacement for the `conversation.input.model` seat with
  `priority: -1`, which shadows the shipped selector for the same slot.
- It reads the session's shared model directory (`ctx.modelDirectories`), so the
  `/model` popup and this table always agree on the current selection.
- Selecting submits the exact `{ provider, model, reasoningEffort? }` trio; omitted
  effort means "adapter default". A running step keeps the route it started with.
- The host half serves one exact Fetch route, `/api/periodic-model-picker/book`, on the
  authenticated channel. It rewrites `book.json` as a whole file and reports an
  unreadable file instead of replacing it.

## Data and privacy

- The element book is display-only aliases; it is never written into a session log and
  never sent to a model provider.
- Nothing leaves the machine. No network requests, no telemetry.
- The host writes exactly one JSON file. It never deletes anything else.

## Limitations

- Only the composer seat is replaced. The `/model` popup keeps its shipped look.
- Reasoning levels are limited to the ones the model adapter advertises.
- The seat replacement depends on the versioned slot contract; a future DSH release may
  change the option names and require an update here.
- Elements are assigned by model, so two elements pointing at the same model both
  resolve to the earlier (lower atomic number) cell for highlighting.

## Development

```
package.json        bundle manifest (dsh.bundle.patch + dsh.client)
cordis.patch.yml    the row this bundle inserts
index.js            host half: the element-book route
client.js           client half: seat replacement, element table, energy rail, book store
locale/*.json       Plugin Manager display metadata
docs/DETAIL.md      longer notes (Chinese)
```

`client.js` is plain JavaScript handed to the DSH module loader; there is no bundler.

## License

GPL-3.0-or-later. Copyright (C) 2026 zixiany. See [LICENSE](LICENSE).