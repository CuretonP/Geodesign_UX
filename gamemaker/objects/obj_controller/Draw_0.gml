/// Table, gameboard and piles (depth 1000 = behind every card).
draw_set_alpha(1);

// table felt
draw_rectangle_colour(0, 0, room_width, room_height, col_table_top, col_table_top, col_table_bot, col_table_bot, false);

// gameboard
if (board_current != -1) {
    var _bspr = decks[board_current].board;
    var _r = board_rect(_bspr);
    draw_sprite_ext(_bspr, 0, _r.x + 8, _r.y + 12, _r.s, _r.s, 0, c_black, 0.35);
    draw_sprite_ext(_bspr, 0, _r.x, _r.y, _r.s, _r.s, 0, c_white, 1);
} else {
    // faint slot marks so the empty table reads as a play area
    draw_set_colour(c_white);
    draw_set_alpha(0.05);
    for (var k = 0; k < 12; k++) {
        var _s = slot_pos(k);
        draw_roundrect_ext(_s[0] - 104, _s[1] - 146, _s[0] + 104, _s[1] + 146, 24, 24, false);
    }
    draw_set_alpha(1);
}

// sidebar
draw_set_colour(col_side);
draw_set_alpha(0.92);
draw_rectangle(0, 0, SIDEBAR_W, room_height, false);
draw_set_alpha(1);

// piles
draw_set_halign(fa_center);
draw_set_valign(fa_middle);
for (var i = 0; i < array_length(piles); i++) {
    var _p = piles[i];
    var _n = array_length(_p.cards);
    var _hot = (hover_pile == i);
    var _ps  = PILE_SCALE * (_hot ? 1.05 : 1);

    // labels
    font_use(font_small);
    draw_text_shadowed(_p.x, _p.y - 112, _p.deck.stage, _p.deck.colour, 1);
    font_use(font_ui);
    draw_text_shadowed(_p.x, _p.y - 90, _p.deck.name, c_white, 1);

    if (_n == 0) {
        draw_set_colour(c_white);
        draw_set_alpha(0.25);
        draw_roundrect_ext(_p.x - 58, _p.y - 80, _p.x + 58, _p.y + 80, 18, 18, true);
        draw_set_alpha(1);
        font_use(font_small);
        draw_text_shadowed(_p.x, _p.y, "Empty", col_text_dim, 1);
    } else {
        var _k = min(_n, 4);
        for (var j = _k - 1; j >= 0; j--) {
            var _spr = _p.cards[j].back;
            var _o = j * 3;
            draw_sprite_ext(_spr, 0, _p.x + _o + 5, _p.y + _o + 7, _ps, _ps, 0, c_black, 0.35);
            draw_sprite_ext(_spr, 0, _p.x + _o, _p.y + _o - (_hot ? 4 : 0), _ps, _ps, 0, c_white, 1);
        }
    }

    // key + count
    font_use(font_small);
    draw_text_shadowed(_p.x, _p.y + 96, "[" + string(i + 1) + "]  " + string(_n) + " / " + string(array_length(_p.deck.cards)), col_text_dim, 1);
}
draw_set_halign(fa_left);
draw_set_valign(fa_top);
