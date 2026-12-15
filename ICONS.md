# Icons

## Origin

Rounded stroke icons in `src/components/icons.tsx`, built on the fullscreen icon's rules: thick, round-capped lines that sit beside Lilita One / Nunito Black labels on chunky "sticker" buttons.

## Rules

- Canvas: `viewBox="0 0 24 24"`; path points on a 0.5 grid. Line centers in 3.5–20.5 (ink reaches 2–22).
- Construction: stroked paths via the `Stroke` wrapper. One weight: stroke 3, never overridden per call (`strokeWidth` is removed from `IconProps`).
- Caps and joins: round. No corner radii beyond the round join, except where the object is round (book spine 2.5, pencil end).
- Solids: play and sparkle are filled with `currentColor` and still carry the 3 stroke, so their corners round like the lines.
- Small dots (eye pupil, slider knobs) are solid circles r=2, not rings: a ring's hole closes up below ~24px.
- Fillable body: closed outline path with no `fill` (eye, pencil, book, flag); open lines set `fill="none"`.
- Minimum gap between inks: 1.5 units.
- Tones: one, `currentColor`.

## Sizes

Shown at 14–52px inside scaled 1920×1080 / 1440×900 frames, one drawing for all sizes. Gaps checked at 22px.

## Decisions

- Eye-off is a filled outline (boolean: eye ring minus a 6-wide slash, plus a 3-wide slash). The pupil is dropped there: the cut left only slivers.
- Check-all: the second check's short arm is a 1-unit stub so the parallel long arms keep a 1.5 gap.
- Refresh: arc r=7.5 centered (12,13); the arrowhead corner sits on the arc's end at −45°.
- Infinity keeps its own 48×24 canvas and stroke 5: it replaces the "60s" text in the turn-time segment, so it matches 40px Lilita stems, not the icon weight.
- Crown is a colored podium illustration, not part of the set.

## Neighbors

Render new icons beside `fullscreen`, `pause` and `flag`.
