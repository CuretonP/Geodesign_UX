/// obj_card - one physical card on the table.
/// Set by the creator (via instance_create_depth struct):
///   card        : struct from card_decks_define()  { title, front, back, deck }
///   scale       : current draw scale (starts at pile size)
///   tscale      : target draw scale (table size)
///   tx, ty      : target position
///   pile_index  : which pile the card came from (for returning it)
///   deal_id     : order the card was dealt in (for tidy / browsing)

flip     = 0;      // 0 = reverse (art) showing, 1 = front (text) showing
face_up  = false;  // target side
moving   = true;   // gliding towards tx, ty
dragging = false;
hovered  = false;
lift     = 0;      // 0..1 hover / drag lift
