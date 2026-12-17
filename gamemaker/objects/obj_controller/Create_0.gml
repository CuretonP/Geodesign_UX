/// obj_controller - owns the piles, the table, input and the UI.
depth = 1000;   // draws the table / piles BEHIND the cards
randomize();

// ---------------------------------------------------------------- window
window_set_size(1600, 900);
centre_timer = 2;
display_set_gui_size(room_width, room_height);

// ---------------------------------------------------------------- fonts (Included Files: datafiles/fonts)
font_small = -1; font_ui = -1; font_big = -1;
var _f = "fonts/Jaldi-Bold.ttf";
if (file_exists(_f)) {
    font_small = font_add(_f, 17, false, false, 32, 255);
    font_ui    = font_add(_f, 23, false, false, 32, 255);
    font_big   = font_add(_f, 40, false, false, 32, 255);
}

// ---------------------------------------------------------------- layout
SIDEBAR_W   = 490;
TABLE_SCALE = 0.32;   // card size on the table   (sprites are max 900px)
PILE_SCALE  = 0.18;   // card size in the piles
PILE_HALF   = 81;     // half of the pile hit box (900 * 0.18 / 2)
BOARD_X1 = 510; BOARD_Y1 = 64; BOARD_X2 = 1900; BOARD_Y2 = 1030;

col_table_top = make_colour_rgb(14, 38, 27);
col_table_bot = make_colour_rgb(9, 28, 20);
col_side      = make_colour_rgb(8, 21, 16);
col_text_dim  = make_colour_rgb(150, 175, 165);

// ---------------------------------------------------------------- decks & piles
decks = card_decks_define();
piles = [];
var _px = [130, 360];
var _py = [215, 440, 665, 890];
for (var i = 0; i < array_length(decks); i++) {
    array_push(piles, { deck: decks[i], x: _px[i mod 2], y: _py[i div 2], cards: [] });
}

// boards: index into decks that have a gameboard (-1 = no board)
board_decks = [];
for (var i = 0; i < array_length(decks); i++) {
    if (decks[i].board != -1) array_push(board_decks, i);
}
board_current = -1;   // deck index whose board is on the table, -1 = none
board_zoom    = false;
tabs          = [];   // filled each frame in Draw GUI: { x1, y1, x2, y2, deck }

// ---------------------------------------------------------------- interaction state
grab = noone; grab_dx = 0; grab_dy = 0;
press_x = 0; press_y = 0; drag_started = false;
hover = noone; hover_pile = -1; hover_tab = -2;
inspect = noone;
last_click_inst = noone; last_click_time = 0;
top_depth = -10;
deal_counter = 0;
show_help = true;
toast_text = ""; toast_time = 0;

// ================================================================= methods
next_depth = function() {
    top_depth -= 1;
    return top_depth;
};

toast = function(_txt) {
    toast_text = _txt;
    toast_time = 120;
};

/// Slot k on the table: 4 columns x 3 rows, further cards cascade on top.
slot_pos = function(_k) {
    var _layer = _k div 12;
    var _i = _k mod 12;
    return [690 + (_i mod 4) * 330 + _layer * 28, 240 + (_i div 4) * 315 + _layer * 28];
};

next_free_slot = function() {
    for (var k = 0; k < 240; k++) {
        var _s = slot_pos(k);
        var _sx = _s[0], _sy = _s[1];
        var _free = true;
        with (obj_card) {
            if (point_distance(tx, ty, _sx, _sy) < 40) _free = false;
        }
        if (_free) return _s;
    }
    return [1200, 560];
};

/// Refill every pile from the deck lists. _shuffle shuffles the stage piles (not Instructions).
reset_table = function(_shuffle) {
    with (obj_card) instance_destroy();
    for (var i = 0; i < array_length(piles); i++) {
        var _p = piles[i];
        _p.cards = [];
        var _src = _p.deck.cards;
        for (var j = 0; j < array_length(_src); j++) array_push(_p.cards, _src[j]);
        if (_shuffle && i > 0) array_shuffle_inplace(_p.cards);
    }
    grab = noone; inspect = noone; deal_counter = 0; top_depth = -10;
};

deal_from = function(_i) {
    var _p = piles[_i];
    if (array_length(_p.cards) == 0) {
        toast(_p.deck.name + " pile is empty - press R to reset");
        return noone;
    }
    var _c = _p.cards[0];
    array_delete(_p.cards, 0, 1);
    var _s = next_free_slot();
    deal_counter += 1;
    if (_p.deck.board != -1) board_current = _i;   // show this stage's gameboard
    return instance_create_depth(_p.x, _p.y, next_depth(), obj_card, {
        card: _c, scale: PILE_SCALE, tscale: TABLE_SCALE,
        tx: _s[0], ty: _s[1], pile_index: _i, deal_id: deal_counter
    });
};

return_to_pile = function(_inst) {
    if (!instance_exists(_inst)) return;
    array_insert(piles[_inst.pile_index].cards, 0, _inst.card);
    if (grab == _inst) grab = noone;
    if (inspect == _inst) inspect = noone;
    instance_destroy(_inst);
};

card_at = function(_mx, _my) {
    var _best = noone, _bd = infinity;
    with (obj_card) {
        var _hw = sprite_get_width(card.back)  * scale * 0.5;
        var _hh = sprite_get_height(card.back) * scale * 0.5;
        if (abs(_mx - x) <= _hw && abs(_my - y) <= _hh && depth < _bd) {
            _bd = depth;
            _best = id;
        }
    }
    return _best;
};

pile_at = function(_mx, _my) {
    for (var i = 0; i < array_length(piles); i++) {
        if (abs(_mx - piles[i].x) <= PILE_HALF && abs(_my - piles[i].y) <= PILE_HALF) return i;
    }
    return -1;
};

tab_at = function(_mx, _my) {
    for (var i = 0; i < array_length(tabs); i++) {
        var _t = tabs[i];
        if (_mx >= _t.x1 && _mx <= _t.x2 && _my >= _t.y1 && _my <= _t.y2) return _t.deck;
    }
    return -2;
};

/// Table cards in the order they were dealt.
table_cards = function() {
    var _arr = [];
    with (obj_card) array_push(_arr, id);
    array_sort(_arr, function(_a, _b) { return _a.deal_id - _b.deal_id; });
    return _arr;
};

tidy_table = function() {
    var _arr = table_cards();
    for (var k = 0; k < array_length(_arr); k++) {
        var _s = slot_pos(k);
        _arr[k].tx = _s[0];
        _arr[k].ty = _s[1];
        _arr[k].moving = true;
        _arr[k].depth = next_depth();
    }
};

/// Board placement: fitted inside the table area.
board_rect = function(_spr) {
    var _w = sprite_get_width(_spr), _h = sprite_get_height(_spr);
    var _s = min((BOARD_X2 - BOARD_X1) / _w, (BOARD_Y2 - BOARD_Y1) / _h);
    return { x: (BOARD_X1 + BOARD_X2) * 0.5, y: (BOARD_Y1 + BOARD_Y2) * 0.5, s: _s,
             x1: (BOARD_X1 + BOARD_X2) * 0.5 - _w * _s * 0.5, y1: (BOARD_Y1 + BOARD_Y2) * 0.5 - _h * _s * 0.5,
             x2: (BOARD_X1 + BOARD_X2) * 0.5 + _w * _s * 0.5, y2: (BOARD_Y1 + BOARD_Y2) * 0.5 + _h * _s * 0.5 };
};

reset_table(false);
