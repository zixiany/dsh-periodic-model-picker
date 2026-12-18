# Changelog

## 0.2.2 — 2026-12-18

- Declare `engines.dsh` as `>=0.2.2-0 <0.4.0-0`, so the plugin states the DSH versions it
  supports and covers DSH 0.3.0-rc.4. No runtime code changed.

## 0.2.1 — 2026-12-01

- The Chinese README is now `README.md`, so GitHub and npm show it first; the English
  text moved to `README.en.md`.

## 0.2.0 — 2026-11-30

- Clear the whole book in one action, behind a two-click confirm; provider names are kept.
- Fill by provider: the place menu offers catalog order or provider regions, where each
  provider takes one contiguous run of the table instead of interleaving.
- Notes follow `provider name - model name` until you type your own; an **auto** button
  restores the automatic note.
- The editor can rename a provider for the whole book; the name is used in the provider
  dropdown, the narrow list, and every automatic note, and existing automatic notes
  follow the rename.
- Notes may now be up to 80 characters (was 40).
- The book file gains an optional `providers` map; older books still load.

## 0.1.0 — 2026-11-28

- Replace the composer model seat with a periodic table of element aliases
  (`conversation.input.model`, `priority: -1`).
- Element book: per-cell provider/model, headline note, and a thinking energy level;
  stored in `book.json` through one authenticated host route.
- Draggable energy rail that snaps to the model's advertised reasoning levels.
- Choosing an element applies the selection without closing the table.
- Narrow-window list fallback, bilingual UI, keyboard navigation.