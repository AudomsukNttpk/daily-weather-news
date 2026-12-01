const MAX_ITEMS = 17 // what the page can show: 1 lead + 4 side + 12 more

// Some results are clusters: no top-level link, the articles sit in stories[].
export function flattenNews(results = []) {
  return results.flatMap((r) => (r.link ? [r] : (r.stories ?? []))).slice(0, MAX_ITEMS)
}
