/// Input handling.
if (centre_timer > 0) { centre_timer--; if (centre_timer == 0) window_center(); }
if (toast_time > 0) toast_time--;

if (keyboard_check_pressed(vk_f11)) window_set_fullscreen(!window_get_fullscreen());
if (keyboard_check_pressed(ord("H"))) { show_help = !show_help; exit; }

var _mx = mouse_x, _my = mouse_y;

// ---------------------------------------------------------------- help overlay
if (show_help) {
    if (mouse_check_button_pressed(mb_left) || mouse_check_button_pressed(mb_right)
    ||  keyboard_check_pressed(vk_escape) || keyboard_check_pressed(vk_space) || keyboard_check_pressed(vk_enter)) {
        show_help = false;
    }
    exit;
}

// ---------------------------------------------------------------- board zoom overlay
if (board_zoom) {
    if (mouse_check_button_pressed(mb_left) || mouse_check_button_pressed(mb_right)
    ||  keyboard_check_pressed(vk_escape) || keyboard_check_pressed(ord("Z"))) board_zoom = false;
    exit;
}

// ---------------------------------------------------------------- card close-up (inspect)
if (inspect != noone) {
    if (!instance_exists(inspect)) {
        inspect = noone;
    } else {
        if (mouse_check_button_pressed(mb_left) || keyboard_check_pressed(vk_space)) inspect.face_up = !inspect.face_up;
        if (mouse_check_button_pressed(mb_right) || keyboard_check_pressed(vk_escape) || keyboard_check_pressed(vk_enter)) inspect = noone;
        var _dir = keyboard_check_pressed(vk_right) - keyboard_check_pressed(vk_left);
        if (_dir != 0 && inspect != noone) {
            var _arr = table_cards();
            var _n = array_length(_arr);
            for (var k = 0; k < _n; k++) {
                if (_arr[k] == inspect) { inspect = _arr[(k + _dir + _n) mod _n]; break; }
            }
        }
        with (obj_card) hovered = false;
        exit;
    }
}

// ---------------------------------------------------------------- keyboard shortcuts
for (var i = 0; i < min(9, array_length(piles)); i++) {
    if (keyboard_check_pressed(ord(string(i + 1)))) deal_from(i);
}
if (keyboard_check_pressed(ord("F"))) {
    var _any_down = false;
    with (obj_card) if (!face_up) _any_down = true;
    with (obj_card) face_up = _any_down;
}
if (keyboard_check_pressed(ord("T"))) tidy_table();
if (keyboard_check_pressed(ord("R"))) {
    var _shuf = keyboard_check(vk_shift);
    reset_table(_shuf);
    toast(_shuf ? "Table cleared - stage piles shuffled" : "Table cleared - piles back in order");
}
if (keyboard_check_pressed(ord("B")) && array_length(board_decks) > 0) {
    // cycle: none -> board 1 -> board 2 ... -> none
    var _idx = -1;
    for (var k = 0; k < array_length(board_decks); k++) if (board_decks[k] == board_current) _idx = k;
    _idx += 1;
    board_current = (_idx >= array_length(board_decks)) ? -1 : board_decks[_idx];
}
if (keyboard_check_pressed(ord("Z")) && board_current != -1) { board_zoom = true; exit; }

// ---------------------------------------------------------------- hover
hover = (grab != noone && instance_exists(grab)) ? grab : card_at(_mx, _my);
with (obj_card) hovered = (id == other.hover);
hover_pile = (hover == noone) ? pile_at(_mx, _my) : -1;
hover_tab  = (hover == noone) ? tab_at(_mx, _my) : -2;

if ((keyboard_check_pressed(vk_delete) || keyboard_check_pressed(vk_backspace)) && hover != noone) {
    return_to_pile(hover);
    hover = noone;
}

// ---------------------------------------------------------------- mouse: press
if (mouse_check_button_pressed(mb_left)) {
    if (hover != noone) {
        grab = hover;
        grab_dx = grab.x - _mx; grab_dy = grab.y - _my;
        press_x = _mx; press_y = _my;
        drag_started = false;
        grab.depth = next_depth();
    } else if (hover_pile >= 0) {
        if (keyboard_check(vk_shift)) {
            array_shuffle_inplace(piles[hover_pile].cards);
            toast(piles[hover_pile].deck.name + " pile shuffled");
        } else {
            deal_from(hover_pile);
        }
    } else if (hover_tab != -2) {
        board_current = hover_tab;
    }
}

if (mouse_check_button_pressed(mb_right)) {
    if (hover != noone) {
        inspect = hover;
    } else if (board_current != -1 && _mx > SIDEBAR_W) {
        board_zoom = true;
    }
}

// ---------------------------------------------------------------- mouse: drag / release
if (grab != noone) {
    if (!instance_exists(grab)) {
        grab = noone;
    } else {
        if (mouse_check_button(mb_left)) {
            if (!drag_started && point_distance(press_x, press_y, _mx, _my) > 6) {
                drag_started = true;
                grab.dragging = true;
            }
            if (drag_started) {
                grab.x = _mx + grab_dx; grab.y = _my + grab_dy;
                grab.tx = grab.x;       grab.ty = grab.y;
                grab.moving = false;
            }
        }
        if (mouse_check_button_released(mb_left)) {
            var _g = grab;
            grab = noone;
            if (drag_started) {
                _g.dragging = false;
                if (pile_at(_mx, _my) == _g.pile_index) return_to_pile(_g);   // drop back on its own pile
            } else {
                if (last_click_inst == _g && current_time - last_click_time < 350) {
                    inspect = _g;                 // double-click = open the close-up
                    last_click_inst = noone;
                } else {
                    _g.face_up = !_g.face_up;     // single click = flip
                    last_click_inst = _g;
                    last_click_time = current_time;
                }
            }
        }
    }
}
