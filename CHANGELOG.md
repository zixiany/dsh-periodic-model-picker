# Changelog

## 0.1.0 — 2026-11-28

- Replace the composer model seat with a periodic table of element aliases
  (`conversation.input.model`, `priority: -1`).
- Element book: per-cell provider/model, headline note, and a thinking energy level;
  stored in `book.json` through one authenticated host route.
- Draggable energy rail that snaps to the model's advertised reasoning levels.
- Choosing an element applies the selection without closing the table.
- Narrow-window list fallback, bilingual UI, keyboard navigation.