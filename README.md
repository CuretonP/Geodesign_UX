# Geodesign UX: Processes for Climate Futuring, the card game

A digital version of the **Geodesign UX** card pack, built to help groups work through a geodesign process for climate futures. Players move through five stage gameboards, play the cards for each stage, write their own considerations on blank cards, choose methods with the Methods Helper, and export the results as a PDF.

It runs in any modern browser. You can play on your own, put it on a WordPress site, or run a small server so several groups can play live at the same time.

**Play it online:** https://curetonp.github.io/Geodesign_UX/ · also on the [Future Environments Lab tools page](https://futureenvironmentslab.co.uk/tools/)

![A Stage 1 Wicked Problems gameboard in play, with dealt cards, post-its in the stage colours and the problems table filled in](docs/board.png)

## Why this game

Geodesign is a collaborative decision-making process for design and the natural sciences, first set out by Carl Steinitz. It is iterative and non-linear, and uses models as a way to explore and predict futures. The card pack gives non-traditional audiences a structure for that process: each stage's cards prompt the questions and activities, and the gameboards record where the group landed.

The card pack was created by **Paul Cureton and Lisha He** (ImaginationLancaster, Lancaster University) to facilitate collaborative workshops. Further reading: [*Geodesign, Urban Digital Twins, and Futures*](https://www.routledge.com/Geodesign-Urban-Digital-Twins-and-Futures/Cureton-Hartley/p/book/9781032748610) by Paul Cureton and Elliot Hartley (Routledge).

## The cards and gameboards

There are 48 cards, and each has a front (the questions and activity) and a reverse (the artwork). They are worked through in stage order:

| Stage | Deck | Cards | Gameboard |
|---|---|---|---|
| Get started | Instructions | Instructions 1–2, Process 1–2 | – |
| Stage 1 | Baseline | 6 | Wicked Problems |
| Stage 2 | Geodesign | 6 | Data Needs |
| Stage 3 | Methods | 12 (0–11) | Methods, with the **Methods Helper** |
| Stage 4 | Outcomes | 6 | Change Models |
| Stage 5 | Scenarios | 6 | Scenarios |
| Any stage | Blanks | 6 cards to write your own | – |
| Any stage | Conflict & Resolution | 2, also in every stage deck | – |

**Design files:** the card pack and gameboards are also available as a [Figma Community file](https://www.figma.com/community/file/1254026437116352677), with the original artwork, fonts and colours.

## How to play

1. Start a session. There is one gameboard for each stage: switch with the tabs, keys **1–5** or **PageUp/PageDown**, or press **Iterate** to start another iteration of any stage's board.
2. Add your **Project**, **Date**, **Iteration** and **Notes** on each board.
3. Work through the stages in order: drag cards from the deck onto the board, or deal the next card. Switching board switches the deck to match.
4. Play a **Conflict** or **Resolution** card whenever the group gets stuck.
5. Write your own considerations on a **Blank** card: write the context and notes, click a coloured dot to choose its stage, then **Commit**. Right-click a committed card and choose **Edit card** to change it.
6. On Stage 3, open the **Methods Helper** and tick which methods suit each geodesign model; it can place the chosen Methods cards on the board for you.
7. Add post-its and icons. Double-click a post-it to write on it, and drag the dots on its edges to connect post-its.
8. Mark the **Review Decision** (Yes, Maybe or No), **Conflict?** and **Resolution?**, then export your boards as a PDF.

Double-click a card to see its front and reverse. Press **F** to flip a card and **M** to mute the sounds.

![The menu, with the Instructions, Process, How to play and Our Book pages](docs/menu.png)

## Features

- **Five stage gameboards**, switchable, with up to ten boards per session (iterations of any stage).
- **Card viewer:** shows a card's front and reverse side by side, and places the card on the board either way up.
- **Blank cards** that players write on, commit and unlock again to edit.
- **Methods Helper** (Stage 3): a checklist of 11 methods against the six geodesign models (Representation, Process, Evaluation, Change, Impact, Decision), with the card pack's suggested fit shaded in.
- **Wicked problems table** on the Stage 1 board that players can type into.
- **Post-its** in the five stage colours, **connectors** between post-its, and **icons** (triangle, thumbs-up, question mark, Conflict and Resolution) that stick to the card or post-it they are added to.
- **Review Decision, Conflict? and Resolution?** markers, and Project, Date, Iteration and Notes fields, on every gameboard.
- **PDF export:** a picture of each board, the Methods Helper with its ticks, and a results page listing every card by stage, the blank cards' text, the problems table, post-its, connections and icons.
- **Autosave:** single-player sessions are saved in the browser, so you can carry on later.
- **Multiplayer:** players at the same table see each other's changes and pointers live.
- Subtle card and placement sounds, which you can mute.

## Ways to run it

| | What you need | Players |
|---|---|---|
| **GitHub Pages** | Nothing. This repository publishes itself (see below). | One per browser |
| **Any web host** | Upload the `public/` folder. | One per browser |
| **WordPress** | The plugin in `wordpress-plugin/` | One per browser |
| **Multiplayer server** | Node.js 18 or newer | Many players per table, many tables |
| **ArcGIS Pro** | ArcGIS Pro 3.3 or later | One per pane |
| **GameMaker** | GameMaker 2024 or newer (made for 2026.1.3) | Desktop build |

### Play in the browser (GitHub Pages)

Every push to `main` publishes the game to GitHub Pages using `.github/workflows/pages.yml`. To switch this on, go to the repository's **Settings > Pages** and set **Source** to **GitHub Actions**. The game then appears at https://curetonp.github.io/Geodesign_UX/.

GitHub Pages only serves files, so this copy is single-player.

To try it on your own computer, run a simple web server in the `public` folder, for example `python -m http.server`, and open `http://localhost:8000`. Opening `index.html` directly from disk shows the game, but browsers block its sounds and PDF export.

### Multiplayer

```bash
npm install
npm start
```

Open the address it prints. Players type a name and a **table name**, and everyone at the same table shares the same boards live. You can run it on a laptop for a workshop, or on a cloud host so people can play from anywhere. To restrict who can join, set an **access code**.

See **[docs/MULTIPLAYER.md](docs/MULTIPLAYER.md)** for hosting options, settings and backups. A `Dockerfile` is included.

### WordPress

The plugin in `wordpress-plugin/geodesign-ux/` adds a **Geodesign UX Card Game** block and a `[geodesign_ux]` shortcode. To install it:

1. Copy `public/` into the plugin folder and name the copy `game`. In this repository, `game` is a link to `public/`.
2. Zip the `geodesign-ux` folder.
3. In WordPress, go to **Plugins > Add New Plugin > Upload Plugin** and upload the zip.

Shortcode options: `[geodesign_ux width="1200px"]` sets a maximum width, and `fullscreen="no"` hides the Full screen and new-tab links. The plugin's `readme.txt` has the details. The WordPress version is single-player: it looks for a game server first and, finding none, saves each player's session in their browser.

### ArcGIS Pro

The add-in in `arcgis-pro-addin/` adds a **Geodesign UX** tab to the ArcGIS Pro ribbon. Its button opens the game in a pane that you can dock beside a map. Download **[GeodesignUX.esriAddinX](https://github.com/CuretonP/Geodesign_UX/raw/main/arcgis-pro-addin/GeodesignUX.esriAddinX)** (also on the [ArcGIS Pro add-in (latest)](https://github.com/CuretonP/Geodesign_UX/releases/tag/arcgis-pro-addin-latest) release) and double-click it to install. See [arcgis-pro-addin/README.md](arcgis-pro-addin/README.md).

### GameMaker

Open `gamemaker/GeodesignUX.yyp` in GameMaker. This version has all the cards in seven piles, the five gameboards, card flipping, dragging and close-up reading. It doesn't yet have post-its, blank-card writing, the Methods Helper, PDF export or multiplayer. See [gamemaker/README.md](gamemaker/README.md).

## Repository layout

```
public/                  the browser game (shared by every web version)
  index.html, game.js    page, styles and game logic
  ops.js                 board rules, shared by the browser and the server
  data.js                cards, decks, gameboards, Methods Helper and menu pages
  cards/ ui/             card fronts and reverses, gameboards and menu art (WebP)
  sounds/ fonts/ lib/    sounds, fonts, jsPDF
server.js                multiplayer server (Node.js + ws)
wordpress-plugin/        WordPress plugin
arcgis-pro-addin/        ArcGIS Pro add-in (ribbon button + game pane)
gamemaker/               GameMaker project
docs/                    multiplayer guide and screenshots
.github/workflows/       GitHub Pages deployment
```

The web game is plain HTML, CSS and JavaScript, with no build step. Every change to a board is an "operation" that `ops.js` checks and applies. The server runs the same checks and refuses anything they don't allow, so the browser and the server always agree on the rules. The game is built on the engine of the [DTNET+ Societal Impacts of Digital Twins card game](https://github.com/CuretonP/Future_Environments_Lab).

## Contributing

Issues and pull requests are welcome. To change the decks, gameboards, Methods Helper or menu pages, edit `public/data.js`; card images are in `public/cards/`, named by card key (for example `b01_front.webp` and `b01_reverse.webp`), and gameboards are `public/ui/board1.webp` to `board5.webp`. Please test a change in single-player and with two browser windows at the same multiplayer table before opening a pull request.

## Credits

- **Card pack and gameboards:** Paul Cureton and Lisha He, ImaginationLancaster, Lancaster University. Design files on [Figma Community](https://www.figma.com/community/file/1254026437116352677).
- **Published by:** [Future Environments Lab](https://futureenvironmentslab.co.uk/).
- **Method:** adapted from Steinitz, C. (2012) *A Framework for Geodesign: Changing Geography by Design*, Redlands: ESRI Press.

## Licences

- **Code:** GNU General Public License v3.0. See [LICENSE](LICENSE).
- **WordPress plugin:** GPL-2.0-or-later, the licence WordPress plugins usually carry. It can be shared under GPL v3 along with the rest of the code.
- **Card artwork, gameboards and text:** © Paul Cureton and Lisha He, and not covered by the code licence. Please ask before reusing them outside this game.
- **Fonts:** Jaldi, under the SIL Open Font License (see `public/fonts/`).
- **jsPDF 2.5.1:** MIT licence (see `public/lib/`).
