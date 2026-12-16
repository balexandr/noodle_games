# Holiday themes (design, 2026-12-15)

The hub switches to a holiday look on its own, by date in New York time.
Nothing to deploy on the day. Hub only; games and puzzle rules unchanged.

## What changes on a holiday

- **Particles** in the hero (same layer as December snow): themed shapes
  and colors, with a motion per holiday (falling, floating up, or twinkling
  in place for fireworks).
- **Greeting pill** next to the countdown ("Happy Halloween 🎃"), and under
  the date in the installed app's Today header.
- December snow and card snow caps stay for all of December; a December
  holiday adds its own particles on top of the snow look instead of
  replacing it.
- Reduced motion: particles hidden (as today), greeting stays.
- Colors follow the house rules: no purple, indigo, violet or hot pink.

## Holidays and windows

| Holiday | Dates | Look |
| --- | --- | --- |
| New Year | Dec 31 to Jan 1 | gold and white confetti, fireworks twinkle |
| Valentine's Day | Feb 14 | red and soft rose hearts, floating up |
| St. Patrick's Day | Mar 17 | green clovers, falling |
| Easter | Easter Sunday (computed) | pastel eggs (mint, butter, sky, peach), falling |
| Mother's Day | 2nd Sunday of May | flowers (coral, butter, mint), falling |
| Father's Day | 3rd Sunday of June | navy and sky stars, falling |
| Fourth of July | Jul 4 | red, white and blue fireworks twinkle |
| Halloween | Oct 24 to Oct 31 | pumpkins and gray bats, drifting |
| Thanksgiving | 4th Thursday of Nov | orange, rust and gold leaves, falling |
| Hanukkah | first candle to last day (table) | blue and gold flames and stars, floating up |
| Christmas | Dec 24 to Dec 25 | red and green ornaments plus the snow |

Hanukkah follows the Hebrew calendar, so it's a table (checked against
Hebcal/Chabad, first candle evening through the last day): 2026 Dec 4-12,
2027 Dec 24 - Jan 1 2028, 2028 Dec 12-20, 2029 Dec 1-9, 2030 Dec 20-28.
**Extend the table before 2031.** If two overlap (Hanukkah and Christmas in
2027), Christmas wins on Dec 24-25 and Hanukkah shows the other days.

Left out on purpose: somber or low-key days (MLK Day, Memorial Day,
Veterans Day, Labor Day).

## Preview

`?holiday=<id>` on the hub URL forces a theme (ids: newyear, valentines,
stpatricks, easter, mothersday, fathersday, july4, halloween, thanksgiving,
hanukkah, christmas). `?holiday=none` turns themes off.
