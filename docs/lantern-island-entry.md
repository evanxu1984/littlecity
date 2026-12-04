# Lantern Island entry

- `npm run build` produces the public visitor build. The root address and old Animal Town link
  both open Lantern Island. The browser does not use generic town saves, scenario names, seeds
  or shared-town fragments to choose the map. Existing Animal Town checkpoints are still read
  with the previous key. Generic Little City saves and their keys are left alone.
- The public menu does not expose land editing, new islands, or generic import and growth.
  Photography, residents, venues and time-of-day observation remain available.
- `npm run dev` keeps the workshop and its existing QA routes. Use
  `/?scenario=animal-town-v4` for Lantern Island or `/gallery/` for the gallery. To build those
  workshop pages locally, run `npm run build -- --mode workshop`. Do not deploy workshop output.
- This is the arrival slice, not the entire tourist episode. The first visit opens at the dock
  and offers a shortcut to Rustle. It does not introduce a controllable tourist or story choices.
