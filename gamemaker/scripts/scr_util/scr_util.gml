/// Small helpers used across the project.

/// Move _a towards _b by at most _amt.
function approach(_a, _b, _amt) {
    if (_a < _b) return min(_a + _amt, _b);
    return max(_a - _amt, _b);
}

/// Fisher-Yates shuffle (in place) - returns the same array.
function array_shuffle_inplace(_arr) {
    for (var i = array_length(_arr) - 1; i > 0; i--) {
        var j = irandom(i);
        var t = _arr[i];
        _arr[i] = _arr[j];
        _arr[j] = t;
    }
    return _arr;
}

/// Text with a soft drop shadow.
function draw_text_shadowed(_x, _y, _str, _col, _alpha) {
    draw_set_alpha(_alpha * 0.6);
    draw_set_colour(c_black);
    draw_text(_x + 2, _y + 2, _str);
    draw_set_alpha(_alpha);
    draw_set_colour(_col);
    draw_text(_x, _y, _str);
    draw_set_alpha(1);
}

/// Sets a runtime font, falling back to the built-in font if loading failed.
function font_use(_font) {
    if (_font != -1 && font_exists(_font)) draw_set_font(_font);
    else draw_set_font(-1);
}
