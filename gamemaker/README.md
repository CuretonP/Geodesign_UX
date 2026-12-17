# Geodesign UX: Processes for Climate Futuring (GameMaker)

A desktop version of the Geodesign UX card game: a digital table with the card pack in seven piles and a gameboard for each stage. Every card has a front (the questions and activity) and a reverse (the artwork).

## Open it
1. Open `GeodesignUX.yyp` in GameMaker (2024 or newer, made for 2026.1.3).
2. GameMaker may ask to update the project format. Accept, then press **Run (F5)**.

## Piles

| Key | Pile | Cards | Gameboard |
|---|---|---|---|
| 1 | Get Started: Instructions | Instructions 1–2, Process 1–2 | none |
| 2 | Stage 1: Baseline | 6 + Conflict + Resolution | Wicked Problems |
| 3 | Stage 2: Geodesign | 6 + Conflict + Resolution | Data Needs |
| 4 | Stage 3: Methods | 12 + Conflict + Resolution | Methods |
| 5 | Stage 4: Outcomes | 6 + Conflict + Resolution | Change Models |
| 6 | Stage 5: Scenarios | 6 + Conflict + Resolution | Scenarios |
| 7 | Blanks | 6 | none |

## Controls
- **Click a pile / 1–7:** deal the next card. It lands reverse (art) side up, and that stage's gameboard appears.
- **Click a card:** flip it. **Drag:** move it. **Drop it on its own pile:** return it.
- **Right-click / double-click:** read the card full-screen; Space flips it, Left/Right moves through the cards on the table.
- **B / tabs above the table:** switch gameboard. **Z / right-click the board:** zoom the board.
- **F** flip all · **T** tidy · **Shift+click pile** shuffle that pile · **R** reset · **Shift+R** reset shuffled · **Delete** return the hovered card · **H** help · **F11** fullscreen

## Not in this version yet
Post-its, connectors and icons, writing on the blank cards, the Methods Helper, the Stage 1 table, PDF export and multiplayer are in the web version (`public/`) only.

## Editing the deck
Everything is in `scripts/scr_cards`. Card order in a pile = line order. To add a card, import a front and a reverse sprite (origin: middle centre) and add a `card_make(...)` line. To add or replace a board, import a sprite and set the deck's `board:` field.

The UI font is Jaldi (SIL Open Font Licence, in `datafiles/fonts`), loaded at runtime.
