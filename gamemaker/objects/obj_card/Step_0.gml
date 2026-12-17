/// Animate flip, scale, glide and lift.
flip  = approach(flip, face_up ? 1 : 0, 0.07);
scale = lerp(scale, tscale, 0.18);

if (moving && !dragging) {
    x = lerp(x, tx, 0.18);
    y = lerp(y, ty, 0.18);
    if (point_distance(x, y, tx, ty) < 0.5) {
        x = tx;
        y = ty;
        moving = false;
    }
}

lift = lerp(lift, (hovered || dragging) ? 1 : 0, 0.25);
