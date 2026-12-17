=== Geodesign UX Card Game ===
Contributors: futureenvironmentslab
Tags: geodesign, card game, workshop, climate, digital twins
Requires at least: 5.8
Tested up to: 6.7
Requires PHP: 7.4
Stable tag: 1.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Geodesign UX: Processes for Climate Futuring, a digital tabletop version of the workshop card pack.

== Description ==

A facilitated workshop card game for geodesign and climate futuring. Players:

* switch between five stage gameboards (Wicked Problems, Data Needs, Methods, Change Models, Scenarios) and iterate any stage
* drag cards from the Instructions, Baseline, Geodesign, Methods, Outcomes, Scenarios, Blanks and Conflict & Resolution decks onto the board
* write their own cards on the Blanks, commit them and edit them again
* tick methods against the six geodesign models in the Stage 3 Methods Helper
* fill in the Stage 1 wicked-problems table, project details, review decision and conflict / resolution
* add post-its in the stage colours, connectors and icons
* export the whole session as a PDF

Each player's session is saved in their own browser (local storage). Nothing is sent to your server.

== Installation ==

1. In WordPress go to Plugins > Add New > Upload Plugin and choose geodesign-ux.zip.
2. Activate the plugin.
3. Add the shortcode [geodesign_ux] to a page, or insert the "Geodesign UX Card Game" block.

Shortcode options:

* width: maximum width, e.g. [geodesign_ux width="1200px"] (default 100%)
* fullscreen: [geodesign_ux fullscreen="no"] hides the Full screen / new tab links under the game

The game is a fixed 16:9 stage that scales to the space it is given; a full-width page template works best.

== Credits ==

Card pack: Paul Cureton and Lisha He. Built on the DTNET+ card game engine.
Fonts: Jaldi (SIL Open Font License). PDF export: jsPDF (MIT). See the game/fonts and game/lib folders for licences.

== Changelog ==

= 1.0.0 =
* First release.
