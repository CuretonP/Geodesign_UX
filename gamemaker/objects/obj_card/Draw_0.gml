/// Draw the card with a fake 3D flip (horizontal squash) and a soft shadow.
var _spr  = (flip >= 0.5) ? card.front : card.back;
var _lift = 1 + 0.05 * lift;
var _sx   = scale * _lift * max(0.02, abs(cos(flip * pi)));
var _sy   = scale * _lift;
var _sh   = 6 + 14 * lift;

// shadow (sprite silhouette tinted black)
draw_sprite_ext(_spr, 0, x + _sh * 0.6, y + _sh, _sx, _sy, 0, c_black, 0.30 + 0.10 * lift);
// card
draw_sprite_ext(_spr, 0, x, y - 4 * lift, _sx, _sy, 0, c_white, 1);
