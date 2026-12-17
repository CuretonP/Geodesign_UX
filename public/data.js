// Geodesign UX card pack: Processes for Climate Futuring (Paul Cureton & Lisha He, ImaginationLancaster).
// Each card has a front (text side) and a reverse (art side). Conflict & Resolution cards can be played at any stage.
const SETS = [
 {
  "id": "instr",
  "tab": "Start",
  "name": "Instructions",
  "stage": "Get Started",
  "colour": "#D9D9D9"
 },
 {
  "id": "base",
  "tab": "1 Baseline",
  "name": "Baseline",
  "stage": "Stage 1",
  "colour": "#F1972C"
 },
 {
  "id": "geo",
  "tab": "2 Geodesign",
  "name": "Geodesign",
  "stage": "Stage 2",
  "colour": "#5EDFE8"
 },
 {
  "id": "meth",
  "tab": "3 Methods",
  "name": "Methods",
  "stage": "Stage 3",
  "colour": "#B423A5"
 },
 {
  "id": "out",
  "tab": "4 Outcomes",
  "name": "Outcomes",
  "stage": "Stage 4",
  "colour": "#F4DD0D"
 },
 {
  "id": "scen",
  "tab": "5 Scenarios",
  "name": "Scenarios",
  "stage": "Stage 5",
  "colour": "#375BB7"
 },
 {
  "id": "blank",
  "tab": "Blanks",
  "name": "Blanks",
  "stage": "Your own cards",
  "colour": "#6BC67F"
 },
 {
  "id": "cr",
  "tab": "C & R",
  "name": "Conflict & Resolution",
  "stage": "Any stage",
  "colour": "#DD7C6F"
 }
];
const DECK = [
 {
  "key": "i01",
  "set": "instr",
  "num": 1,
  "title": "Instructions 1 - Get Started",
  "land": false
 },
 {
  "key": "i02",
  "set": "instr",
  "num": 2,
  "title": "Instructions 2 - Get Started",
  "land": false
 },
 {
  "key": "i03",
  "set": "instr",
  "num": 3,
  "title": "Process 1 - Purpose",
  "land": false
 },
 {
  "key": "i04",
  "set": "instr",
  "num": 4,
  "title": "Process 2 - Structure",
  "land": false
 },
 {
  "key": "b01",
  "set": "base",
  "num": 1,
  "title": "What is the Study Area?",
  "land": true
 },
 {
  "key": "b02",
  "set": "base",
  "num": 2,
  "title": "Wicked Problems",
  "land": true
 },
 {
  "key": "b03",
  "set": "base",
  "num": 3,
  "title": "Who are the stakeholders?",
  "land": true
 },
 {
  "key": "b04",
  "set": "base",
  "num": 4,
  "title": "What is the duration & scale?",
  "land": true
 },
 {
  "key": "b05",
  "set": "base",
  "num": 5,
  "title": "What are the constraints & rules?",
  "land": true
 },
 {
  "key": "b06",
  "set": "base",
  "num": 6,
  "title": "What is the Land Use & Surface?",
  "land": true
 },
 {
  "key": "g01",
  "set": "geo",
  "num": 1,
  "title": "Representation Models",
  "land": false
 },
 {
  "key": "g02",
  "set": "geo",
  "num": 2,
  "title": "Process Models",
  "land": false
 },
 {
  "key": "g03",
  "set": "geo",
  "num": 3,
  "title": "Evaluation Models",
  "land": false
 },
 {
  "key": "g04",
  "set": "geo",
  "num": 4,
  "title": "Change Models",
  "land": false
 },
 {
  "key": "g05",
  "set": "geo",
  "num": 5,
  "title": "Impact Models",
  "land": false
 },
 {
  "key": "g06",
  "set": "geo",
  "num": 6,
  "title": "Decision Models",
  "land": false
 },
 {
  "key": "m00",
  "set": "meth",
  "num": 0,
  "title": "Methods - Instructions",
  "land": false
 },
 {
  "key": "m01",
  "set": "meth",
  "num": 1,
  "title": "Back Casting",
  "land": false
 },
 {
  "key": "m02",
  "set": "meth",
  "num": 2,
  "title": "Procedural",
  "land": false
 },
 {
  "key": "m03",
  "set": "meth",
  "num": 3,
  "title": "Land-Surface-Model",
  "land": false
 },
 {
  "key": "m04",
  "set": "meth",
  "num": 4,
  "title": "Agent-Based Model",
  "land": false
 },
 {
  "key": "m05",
  "set": "meth",
  "num": 5,
  "title": "Participatory GIS",
  "land": false
 },
 {
  "key": "m06",
  "set": "meth",
  "num": 6,
  "title": "Augmented",
  "land": false
 },
 {
  "key": "m07",
  "set": "meth",
  "num": 7,
  "title": "Data Stories",
  "land": false
 },
 {
  "key": "m08",
  "set": "meth",
  "num": 8,
  "title": "Voluntary Geographic Information (VGI)",
  "land": false
 },
 {
  "key": "m09",
  "set": "meth",
  "num": 9,
  "title": "Data Dashboards",
  "land": false
 },
 {
  "key": "m10",
  "set": "meth",
  "num": 10,
  "title": "Physical Modelling",
  "land": false
 },
 {
  "key": "m11",
  "set": "meth",
  "num": 11,
  "title": "Perception Studies",
  "land": false
 },
 {
  "key": "s01",
  "set": "scen",
  "num": 1,
  "title": "Scenarios - Generate",
  "land": true
 },
 {
  "key": "s02",
  "set": "scen",
  "num": 2,
  "title": "Possible Futures",
  "land": true
 },
 {
  "key": "s03",
  "set": "scen",
  "num": 3,
  "title": "Plausible Futures",
  "land": true
 },
 {
  "key": "s04",
  "set": "scen",
  "num": 4,
  "title": "Feasible Futures",
  "land": true
 },
 {
  "key": "s05",
  "set": "scen",
  "num": 5,
  "title": "Alternative Futures",
  "land": true
 },
 {
  "key": "s06",
  "set": "scen",
  "num": 6,
  "title": "Assemble ALL Scenarios",
  "land": true
 },
 {
  "key": "o01",
  "set": "out",
  "num": 1,
  "title": "Representation",
  "land": false
 },
 {
  "key": "o02",
  "set": "out",
  "num": 2,
  "title": "Process",
  "land": false
 },
 {
  "key": "o03",
  "set": "out",
  "num": 3,
  "title": "Evaluation",
  "land": false
 },
 {
  "key": "o04",
  "set": "out",
  "num": 4,
  "title": "Change",
  "land": false
 },
 {
  "key": "o05",
  "set": "out",
  "num": 5,
  "title": "Impact",
  "land": false
 },
 {
  "key": "o06",
  "set": "out",
  "num": 6,
  "title": "Decisions",
  "land": false
 },
 {
  "key": "c01",
  "set": "cr",
  "num": 1,
  "title": "Conflict - Disruption",
  "land": false
 },
 {
  "key": "c02",
  "set": "cr",
  "num": 2,
  "title": "Resolution - Settlement",
  "land": false
 },
{"key": "n01", "set": "blank", "num": 1, "title": "Blank card 1", "land": true, "blank": true},
{"key": "n02", "set": "blank", "num": 2, "title": "Blank card 2", "land": true, "blank": true},
{"key": "n03", "set": "blank", "num": 3, "title": "Blank card 3", "land": true, "blank": true},
{"key": "n04", "set": "blank", "num": 4, "title": "Blank card 4", "land": true, "blank": true},
{"key": "n05", "set": "blank", "num": 5, "title": "Blank card 5", "land": true, "blank": true},
{"key": "n06", "set": "blank", "num": 6, "title": "Blank card 6", "land": true, "blank": true}
];
const KINDS = {
 "1": {
  "stage": "Stage 1",
  "name": "Wicked Problems",
  "img": "ui/board1.webp",
  "cells": [
   [
    750.8,
    773.2,
    242.2,
    35,
    0,
    1
   ],
   [
    1009.0,
    773.2,
    242.2,
    35,
    0,
    2
   ],
   [
    1267.2,
    773.2,
    242.2,
    35,
    0,
    3
   ],
   [
    598.2,
    821.2,
    141.8,
    35,
    1,
    0
   ],
   [
    750.8,
    821.2,
    242.2,
    35,
    1,
    1
   ],
   [
    1009.0,
    821.2,
    242.2,
    35,
    1,
    2
   ],
   [
    1267.2,
    821.2,
    242.2,
    35,
    1,
    3
   ],
   [
    598.2,
    870.0,
    141.8,
    35,
    2,
    0
   ],
   [
    750.8,
    870.0,
    242.2,
    35,
    2,
    1
   ],
   [
    1009.0,
    870.0,
    242.2,
    35,
    2,
    2
   ],
   [
    1267.2,
    870.0,
    242.2,
    35,
    2,
    3
   ],
   [
    598.2,
    919.5,
    141.8,
    35,
    3,
    0
   ],
   [
    750.8,
    919.5,
    242.2,
    35,
    3,
    1
   ],
   [
    1009.0,
    919.5,
    242.2,
    35,
    3,
    2
   ],
   [
    1267.2,
    919.5,
    242.2,
    35,
    3,
    3
   ],
   [
    598.2,
    966.2,
    141.8,
    35,
    4,
    0
   ],
   [
    750.8,
    966.2,
    242.2,
    35,
    4,
    1
   ],
   [
    1009.0,
    966.2,
    242.2,
    35,
    4,
    2
   ],
   [
    1267.2,
    966.2,
    242.2,
    35,
    4,
    3
   ],
   [
    598.2,
    1015.8,
    141.8,
    35,
    5,
    0
   ],
   [
    750.8,
    1015.8,
    242.2,
    35,
    5,
    1
   ],
   [
    1009.0,
    1015.8,
    242.2,
    35,
    5,
    2
   ],
   [
    1267.2,
    1015.8,
    242.2,
    35,
    5,
    3
   ]
  ],
  "cellCols": [
   "Propositions",
   "Problem",
   "Known",
   "Unknown"
  ],
  "dec": [
   250,
   890
  ],
  "deck": "base"
 },
 "2": {
  "stage": "Stage 2",
  "name": "Data Needs",
  "img": "ui/board2.webp",
  "dec": null,
  "deck": "geo"
 },
 "3": {
  "stage": "Stage 3",
  "name": "Methods",
  "img": "ui/board3.webp",
  "dec": [
   629,
   912
  ],
  "deck": "meth"
 },
 "4": {
  "stage": "Stage 4",
  "name": "Change Models",
  "img": "ui/board5.webp",
  "dec": [
   245,
   902
  ],
  "deck": "out"
 },
 "5": {
  "stage": "Stage 5",
  "name": "Scenarios",
  "img": "ui/board4.webp",
  "dec": [
   674,
   912
  ],
  "deck": "scen"
 }
};
const PAGES = [
 {
  "tab": "Instructions 1",
  "title": "Instructions 1",
  "image": "cards/i01_front.webp",
  "art": "cards/i01_reverse.webp",
  "body": ""
 },
 {
  "tab": "Instructions 2",
  "title": "Instructions 2",
  "image": "cards/i02_front.webp",
  "art": "cards/i02_reverse.webp",
  "body": ""
 },
 {
  "tab": "Process 1",
  "title": "Process: Purpose",
  "image": "cards/i03_front.webp",
  "art": "cards/i03_reverse.webp",
  "body": ""
 },
 {
  "tab": "Process 2",
  "title": "Process: Structure",
  "image": "cards/i04_front.webp",
  "art": "cards/i04_reverse.webp",
  "body": ""
 },
 {
  "tab": "How to play",
  "title": "How to play",
  "image": "",
  "art": "cards/i03_reverse.webp",
  "body": "1.  Start a session. There is one gameboard for each stage - switch between them with the tabs along the top, or change a board's gameboard with the Gameboard menu. Press Iterate to start a new iteration of any stage's board.\n2.  Add your Project, Date, Iteration and Notes on each board.\n3.  Work through the stages in order: Baseline, Geodesign, Methods, Outcomes (with the Change Models board), Scenarios. Drag cards from the deck onto the board, or deal the next card. On a Stage 3 board, open the Methods Helper to tick which methods suit each geodesign model.\n4.  Play a Conflict or Resolution card at any stage when the group gets stuck.\n5.  Use the Blanks to write your own considerations: drag a blank onto the board, write the context and notes on it, click a coloured dot to choose its stage, then Commit. Right-click a committed card and choose Edit card to change it.\n6.  Add post-its and icons. Double-click a post-it to write; drag its dots to connect post-its.\n7.  Mark the Review Decision, Conflict? and Resolution?, then export your boards as a PDF.\n\nDouble-click a card to see its front and reverse. Press F to flip it, M to mute sounds."
 },
 {
  "tab": "Our Book",
  "title": "Geodesign, Urban Digital Twins, and Futures",
  "book": true,
  "url": "https://www.routledge.com/Geodesign-Urban-Digital-Twins-and-Futures/Cureton-Hartley/p/book/9781032748610?utm_source=cjaffiliates&utm_medium=affiliates&cjevent=b8ea23a4fa1211f181bc01a10a1981a8",
  "image": "",
  "art": "",
  "link": "",
  "authors": "Paul Cureton and Elliot Hartley",
  "publisher": "Routledge",
  "body": "Further reading for the Geodesign UX card game."
 }
];
// Stage 3 Methods Helper: which methods suit which geodesign model (shading = suggested fit); players tick their choices.
const HELPER = {"img": "ui/methods_helper.webp", "W": 2520, "H": 1473, "cw": 124, "ch": 101, "xs": [699, 858, 1016, 1175, 1333, 1491, 1650, 1808, 1967, 2125, 2284], "ys": [589, 719, 850, 980, 1111, 1241], "rows": ["Representation Model", "Process Model", "Evaluation Model", "Change Model", "Impact Model", "Decision Model"], "cols": [["Backcasting", "m01"], ["Data Stories", "m07"], ["VGI", "m08"], ["Participatory GIS", "m05"], ["Perception Studies", "m11"], ["Procedural", "m02"], ["Land Surface Model", "m03"], ["Agent Based-Modelling", "m04"], ["Data Dashboards", "m09"], ["Augmented", "m06"], ["Physical Model", "m10"]], "groups": [["People", 0, 4], ["Models", 5, 7], ["Platforms", 8, 10]]};
