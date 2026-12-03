// Скользящее окно в памяти: не больше `max` событий с ключа (IP) за `windowMs`.
export function createRateLimiter({ max, windowMs, now = () => Date.now() }) {
  const hits = new Map()

  function sweep(t) {
    for (const [key, times] of hits) {
      const fresh = times.filter((x) => t - x < windowMs)
      if (fresh.length) hits.set(key, fresh)
      else hits.delete(key)
    }
  }
  const timer = setInterval(() => sweep(now()), Math.min(windowMs, 60_000))
  timer.unref?.()

  return {
    /** true — разрешено (и событие учтено), false — лимит исчерпан. */
    take(key) {
      const t = now()
      const times = (hits.get(key) || []).filter((x) => t - x < windowMs)
      if (times.length >= max) {
        hits.set(key, times)
        return false
      }
      times.push(t)
      hits.set(key, times)
      return true
    },
    stop() { clearInterval(timer) },
  }
}
