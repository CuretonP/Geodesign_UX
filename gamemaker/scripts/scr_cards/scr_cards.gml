/// CARD DATABASE
/// Each card has a FRONT (the text / activity side) and a REVERSE (the art side).
/// Cards are dealt reverse-up; click to flip. Order here = order in the pile.
/// To add a card: import two sprites, then add a card_make(...) line to the right deck.
/// To add a gameboard: import a sprite and set the deck's  board:  field.

function card_make(_deck, _title, _front, _back) {
    return { deck: _deck, title: _title, front: _front, back: _back };
}

function card_decks_define() {
    var _decks = [];

    // ---- Get Started: Instructions
    var _c0 = [];
    array_push(_c0, card_make(0, "Instructions 1 - Get Started", spr_instr_01_front, spr_instr_01_back));
    array_push(_c0, card_make(0, "Instructions 2 - Get Started", spr_instr_02_front, spr_instr_02_back));
    array_push(_c0, card_make(0, "Process 1 - Purpose", spr_instr_03_front, spr_instr_03_back));
    array_push(_c0, card_make(0, "Process 2 - Structure", spr_instr_04_front, spr_instr_04_back));
    array_push(_decks, { stage: "Get Started", name: "Instructions", colour: make_colour_rgb(217, 217, 217), board: -1, cards: _c0 });

    // ---- Stage 1: Baseline
    var _c1 = [];
    array_push(_c1, card_make(1, "What is the Study Area?", spr_base_01_front, spr_base_01_back));
    array_push(_c1, card_make(1, "Wicked Problems", spr_base_02_front, spr_base_02_back));
    array_push(_c1, card_make(1, "Who are the stakeholders?", spr_base_03_front, spr_base_03_back));
    array_push(_c1, card_make(1, "What is the duration & scale?", spr_base_04_front, spr_base_04_back));
    array_push(_c1, card_make(1, "What are the constraints & rules?", spr_base_05_front, spr_base_05_back));
    array_push(_c1, card_make(1, "What is the Land Use & Surface?", spr_base_06_front, spr_base_06_back));
    // Conflict & Resolution - can be played at any stage
    array_push(_c1, card_make(1, "Conflict - Disruption", spr_cr_01_front, spr_cr_01_back));
    array_push(_c1, card_make(1, "Resolution - Settlement", spr_cr_02_front, spr_cr_02_back));
    array_push(_decks, { stage: "Stage 1", name: "Baseline", colour: make_colour_rgb(241, 151, 44), board: spr_board_stage1, cards: _c1 });

    // ---- Stage 2: Geodesign
    var _c2 = [];
    array_push(_c2, card_make(2, "Representation Models", spr_geo_01_front, spr_geo_01_back));
    array_push(_c2, card_make(2, "Process Models", spr_geo_02_front, spr_geo_02_back));
    array_push(_c2, card_make(2, "Evaluation Models", spr_geo_03_front, spr_geo_03_back));
    array_push(_c2, card_make(2, "Change Models", spr_geo_04_front, spr_geo_04_back));
    array_push(_c2, card_make(2, "Impact Models", spr_geo_05_front, spr_geo_05_back));
    array_push(_c2, card_make(2, "Decision Models", spr_geo_06_front, spr_geo_06_back));
    // Conflict & Resolution - can be played at any stage
    array_push(_c2, card_make(2, "Conflict - Disruption", spr_cr_01_front, spr_cr_01_back));
    array_push(_c2, card_make(2, "Resolution - Settlement", spr_cr_02_front, spr_cr_02_back));
    array_push(_decks, { stage: "Stage 2", name: "Geodesign", colour: make_colour_rgb(94, 223, 232), board: spr_board_stage2, cards: _c2 });

    // ---- Stage 3: Methods
    var _c3 = [];
    array_push(_c3, card_make(3, "Methods - Instructions", spr_meth_00_front, spr_meth_00_back));
    array_push(_c3, card_make(3, "Back Casting", spr_meth_01_front, spr_meth_01_back));
    array_push(_c3, card_make(3, "Procedural", spr_meth_02_front, spr_meth_02_back));
    array_push(_c3, card_make(3, "Land-Surface-Model", spr_meth_03_front, spr_meth_03_back));
    array_push(_c3, card_make(3, "Agent-Based Model", spr_meth_04_front, spr_meth_04_back));
    array_push(_c3, card_make(3, "Participatory GIS", spr_meth_05_front, spr_meth_05_back));
    array_push(_c3, card_make(3, "Augmented", spr_meth_06_front, spr_meth_06_back));
    array_push(_c3, card_make(3, "Data Stories", spr_meth_07_front, spr_meth_07_back));
    array_push(_c3, card_make(3, "Voluntary Geographic Information (VGI)", spr_meth_08_front, spr_meth_08_back));
    array_push(_c3, card_make(3, "Data Dashboards", spr_meth_09_front, spr_meth_09_back));
    array_push(_c3, card_make(3, "Physical Modelling", spr_meth_10_front, spr_meth_10_back));
    array_push(_c3, card_make(3, "Perception Studies", spr_meth_11_front, spr_meth_11_back));
    // Conflict & Resolution - can be played at any stage
    array_push(_c3, card_make(3, "Conflict - Disruption", spr_cr_01_front, spr_cr_01_back));
    array_push(_c3, card_make(3, "Resolution - Settlement", spr_cr_02_front, spr_cr_02_back));
    array_push(_decks, { stage: "Stage 3", name: "Methods", colour: make_colour_rgb(180, 35, 165), board: spr_board_stage3, cards: _c3 });

    // ---- Stage 4: Outcomes
    var _c4 = [];
    array_push(_c4, card_make(4, "Representation", spr_out_01_front, spr_out_01_back));
    array_push(_c4, card_make(4, "Process", spr_out_02_front, spr_out_02_back));
    array_push(_c4, card_make(4, "Evaluation", spr_out_03_front, spr_out_03_back));
    array_push(_c4, card_make(4, "Change", spr_out_04_front, spr_out_04_back));
    array_push(_c4, card_make(4, "Impact", spr_out_05_front, spr_out_05_back));
    array_push(_c4, card_make(4, "Decisions", spr_out_06_front, spr_out_06_back));
    // Conflict & Resolution - can be played at any stage
    array_push(_c4, card_make(4, "Conflict - Disruption", spr_cr_01_front, spr_cr_01_back));
    array_push(_c4, card_make(4, "Resolution - Settlement", spr_cr_02_front, spr_cr_02_back));
    array_push(_decks, { stage: "Stage 4", name: "Outcomes", colour: make_colour_rgb(244, 221, 13), board: spr_board_stage4, cards: _c4 });

    // ---- Stage 5: Scenarios
    var _c5 = [];
    array_push(_c5, card_make(5, "Scenarios - Generate", spr_scen_01_front, spr_scen_01_back));
    array_push(_c5, card_make(5, "Possible Futures", spr_scen_02_front, spr_scen_02_back));
    array_push(_c5, card_make(5, "Plausible Futures", spr_scen_03_front, spr_scen_03_back));
    array_push(_c5, card_make(5, "Feasible Futures", spr_scen_04_front, spr_scen_04_back));
    array_push(_c5, card_make(5, "Alternative Futures", spr_scen_05_front, spr_scen_05_back));
    array_push(_c5, card_make(5, "Assemble ALL Scenarios", spr_scen_06_front, spr_scen_06_back));
    // Conflict & Resolution - can be played at any stage
    array_push(_c5, card_make(5, "Conflict - Disruption", spr_cr_01_front, spr_cr_01_back));
    array_push(_c5, card_make(5, "Resolution - Settlement", spr_cr_02_front, spr_cr_02_back));
    array_push(_decks, { stage: "Stage 5", name: "Scenarios", colour: make_colour_rgb(55, 91, 183), board: spr_board_stage5, cards: _c5 });

    // ---- Your own: Blanks
    var _c6 = [];
    array_push(_c6, card_make(6, "Blank card - write your own", spr_blank_01_front, spr_blank_01_back));
    array_push(_c6, card_make(6, "Blank card - write your own", spr_blank_02_front, spr_blank_02_back));
    array_push(_c6, card_make(6, "Blank card - write your own", spr_blank_03_front, spr_blank_03_back));
    array_push(_c6, card_make(6, "Blank card - write your own", spr_blank_04_front, spr_blank_04_back));
    array_push(_c6, card_make(6, "Blank card - write your own", spr_blank_05_front, spr_blank_05_back));
    array_push(_c6, card_make(6, "Blank card - write your own", spr_blank_06_front, spr_blank_06_back));
    array_push(_decks, { stage: "Your own", name: "Blanks", colour: make_colour_rgb(107, 198, 127), board: -1, cards: _c6 });

    return _decks;
}
