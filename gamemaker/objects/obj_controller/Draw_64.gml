/// UI on top of everything: header, board tabs, hints, toast, close-up, board zoom, help.
var _W = display_get_gui_width();
var _H = display_get_gui_height();
draw_set_halign(fa_left);
draw_set_valign(fa_top);

// ---------------------------------------------------------------- header (sidebar)
font_use(font_big);
draw_text_shadowed(30, 18, "Geodesign UX", c_white, 1);
font_use(font_small);
draw_text_shadowed(32, 70, "Processes for Climate Futuring", col_text_dim, 1);

// ---------------------------------------------------------------- board tabs
tabs = [];
if (array_length(board_decks) > 0) {
    font_use(font_small);
    var _tx = BOARD_X1;
    var _list = [-1];
    for (var k = 0; k < array_length(board_decks); k++) array_push(_list, board_decks[k]);
    for (var k = 0; k < array_length(_list); k++) {
        var _d   = _list[k];
        var _lbl = (_d == -1) ? "No board" : decks[_d].stage + " board";
        var _tw  = string_width(_lbl) + 30;
        var _sel = (board_current == _d);
        var _hot = (hover_tab == _d);
        var _col = (_d == -1) ? c_white : decks[_d].colour;
        draw_set_alpha(_sel ? 0.95 : (_hot ? 0.45 : 0.25));
        draw_set_colour(_sel ? _col : c_black);
        draw_roundrect_ext(_tx, 14, _tx + _tw, 50, 14, 14, false);
        draw_set_alpha(1);
        draw_set_colour(_sel ? c_black : _col);
        draw_set_valign(fa_middle);
        draw_text(_tx + 15, 32, _lbl);
        draw_set_valign(fa_top);
        array_push(tabs, { x1: _tx, y1: 14, x2: _tx + _tw, y2: 50, deck: _d });
        _tx += _tw + 8;
    }
}

// ---------------------------------------------------------------- hint bar
draw_set_colour(c_black);
draw_set_alpha(0.55);
draw_rectangle(0, _H - 40, _W, _H, false);
draw_set_alpha(1);
font_use(font_small);
draw_set_colour(col_text_dim);
draw_set_valign(fa_middle);
draw_text(20, _H - 20, "Click pile / 1-7: deal    Click card: flip    Drag: move (drop on its pile to return)    Right-click / double-click: read    F flip all    T tidy    B board    Z zoom board    R reset    Shift+R shuffle    H help    F11 fullscreen");
draw_set_valign(fa_top);

// ---------------------------------------------------------------- toast
if (toast_time > 0) {
    var _a = min(1, toast_time / 20);
    font_use(font_ui);
    var _tw = string_width(toast_text) + 40;
    var _cx = (SIDEBAR_W + _W) * 0.5;
    draw_set_alpha(0.8 * _a);
    draw_set_colour(c_black);
    draw_roundrect_ext(_cx - _tw * 0.5, _H - 100, _cx + _tw * 0.5, _H - 56, 20, 20, false);
    draw_set_halign(fa_center);
    draw_set_valign(fa_middle);
    draw_set_alpha(_a);
    draw_set_colour(c_white);
    draw_text(_cx, _H - 78, toast_text);
    draw_set_alpha(1);
    draw_set_halign(fa_left);
    draw_set_valign(fa_top);
}

// ---------------------------------------------------------------- card close-up
if (inspect != noone && instance_exists(inspect)) {
    draw_set_alpha(0.82);
    draw_set_colour(c_black);
    draw_rectangle(0, 0, _W, _H, false);
    draw_set_alpha(1);

    var _c   = inspect.card;
    var _spr = (inspect.flip >= 0.5) ? _c.front : _c.back;
    var _s   = min(1500 / sprite_get_width(_spr), 900 / sprite_get_height(_spr));
    var _sx  = _s * max(0.02, abs(cos(inspect.flip * pi)));
    draw_sprite_ext(_spr, 0, _W * 0.5 + 10, 490 + 14, _sx, _s, 0, c_black, 0.5);
    draw_sprite_ext(_spr, 0, _W * 0.5, 490, _sx, _s, 0, c_white, 1);

    var _d = decks[_c.deck];
    draw_set_halign(fa_center);
    font_use(font_ui);
    draw_text_shadowed(_W * 0.5, 960, _d.stage + "  -  " + _d.name + "  -  " + _c.title + (inspect.face_up ? "  (front)" : "  (reverse)"), c_white, 1);
    font_use(font_small);
    draw_text_shadowed(_W * 0.5, 998, "Click / Space: flip      Left / Right: other table cards      Right-click / Esc: back to table", col_text_dim, 1);
    draw_set_halign(fa_left);
}

// ---------------------------------------------------------------- board zoom
if (board_zoom && board_current != -1) {
    draw_set_alpha(0.88);
    draw_set_colour(c_black);
    draw_rectangle(0, 0, _W, _H, false);
    draw_set_alpha(1);
    var _b  = decks[board_current].board;
    var _bs = min(1860 / sprite_get_width(_b), 1000 / sprite_get_height(_b));
    draw_sprite_ext(_b, 0, _W * 0.5, 520, _bs, _bs, 0, c_white, 1);
    draw_set_halign(fa_center);
    font_use(font_small);
    draw_text_shadowed(_W * 0.5, 1040, decks[board_current].stage + " gameboard  -  click / Esc to return", col_text_dim, 1);
    draw_set_halign(fa_left);
}

// ---------------------------------------------------------------- help
if (show_help) {
    draw_set_alpha(0.9);
    draw_set_colour(c_black);
    draw_rectangle(0, 0, _W, _H, false);
    draw_set_alpha(1);

    var _x = 260, _y = 110;
    font_use(font_big);
    draw_text_shadowed(_x, _y, "Geodesign UX  -  Processes for Climate Futuring", c_white, 1);
    font_use(font_ui);
    draw_text_shadowed(_x, _y + 62, "A collaborative card game for geodesign workshops. Work through the stages in colour order:", col_text_dim, 1);

    var _yy = _y + 130;
    for (var i = 0; i < array_length(decks); i++) {
        var _d = decks[i];
        draw_set_colour(_d.colour);
        draw_circle(_x + 14, _yy + 15, 13, false);
        draw_set_colour(c_white);
        draw_circle(_x + 14, _yy + 15, 13, true);
        draw_text_shadowed(_x + 44, _yy, _d.stage + "  -  " + _d.name + "   (" + string(array_length(_d.cards)) + " cards)", c_white, 1);
        _yy += 46;
    }
    draw_text_shadowed(_x, _yy + 10, "Each stage pile also holds a Conflict and a Resolution card - play them whenever the group gets stuck.", col_text_dim, 1);

    var _cx = 1100, _cy = _y + 130;
    var _keys = [
        ["Click a pile  /  1 - 7", "deal the next card"],
        ["Click a card", "flip front / reverse"],
        ["Drag a card", "move it around the table"],
        ["Drop on its own pile", "return the card"],
        ["Right-click  /  double-click", "read the card close up"],
        ["F  /  T", "flip all  /  tidy the table"],
        ["B  /  Z", "switch gameboard  /  zoom board"],
        ["Shift + click a pile", "shuffle that pile"],
        ["R  /  Shift + R", "reset in order  /  reset shuffled"],
        ["H  /  F11", "this help  /  fullscreen"]
    ];
    font_use(font_small);
    for (var i = 0; i < array_length(_keys); i++) {
        draw_text_shadowed(_cx, _cy + i * 40, _keys[i][0], c_white, 1);
        draw_text_shadowed(_cx + 300, _cy + i * 40, _keys[i][1], col_text_dim, 1);
    }

    draw_set_halign(fa_center);
    font_use(font_ui);
    draw_text_shadowed(_W * 0.5, _H - 120, "Click anywhere to start", c_white, 0.6 + 0.4 * sin(current_time / 300));
    draw_set_halign(fa_left);
}
