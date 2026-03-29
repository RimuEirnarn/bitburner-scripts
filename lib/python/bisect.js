// ─────────────────────────────────────────────
// bisect
// ─────────────────────────────────────────────

export const bisect_right = (a, x, lo = 0, hi = a.length) => {
  while (lo < hi) { const mid = (lo + hi) >> 1; if (a[mid] <= x) lo = mid + 1; else hi = mid; }
  return lo;
}
export const bisect_left = (a, x, lo = 0, hi = a.length) => {
  while (lo < hi) { const mid = (lo + hi) >> 1; if (a[mid] < x) lo = mid + 1; else hi = mid; }
  return lo;
}
export const insort_right = (a, x, lo = 0, hi = a.length) => { const i = bisect.bisect_right(a, x, lo, hi); a.splice(i, 0, x); }
export const insort_left = (a, x, lo = 0, hi = a.length) => { const i = bisect.bisect_left(a, x, lo, hi); a.splice(i, 0, x); }
export const bisect = (...args) => bisect.bisect_right(...args)
export const insort = (...args) => bisect.insort_right(...args)