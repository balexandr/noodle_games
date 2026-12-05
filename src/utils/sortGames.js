// Newest launch date first. Same-day ties go to whichever game is later in
// the list, so a freshly appended game leads its launch day.
export function sortByNewest(games) {
  return games
    .map((game, index) => [game, index])
    .sort(([a, ai], [b, bi]) => b.launched.localeCompare(a.launched) || bi - ai)
    .map(([game]) => game)
}

// Highest average first, then most ratings. Unrated games sink to the end
// in their original order.
// stats: { [gameId]: { avg, count } }
export function sortByRating(games, stats) {
  return [...games].sort((a, b) => {
    const ra = stats[a.id]
    const rb = stats[b.id]
    if (!ra && !rb) return 0
    if (!ra) return 1
    if (!rb) return -1
    if (rb.avg !== ra.avg) return rb.avg - ra.avg
    return rb.count - ra.count
  })
}
