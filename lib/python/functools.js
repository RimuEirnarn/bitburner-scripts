// ─────────────────────────────────────────────
// functools
// ─────────────────────────────────────────────

/** reduce(fn, iterable, initial?) */
export function reduce(fn, iterable, initial) {
  return initial !== undefined
    ? iterable.reduce(fn, initial)
    : iterable.reduce(fn);
}

/** partial(fn, ...args) → new function with args pre-filled */
export function partial(fn, ...partialArgs) {
  return (...args) => fn(...partialArgs, ...args);
}

/** lru_cache(fn, maxsize=128) — memoize with LRU eviction */
export function lru_cache(fn, maxsize = 128) {
  const cache = new Map();
  return function (...args) {
    const key = JSON.stringify(args);
    if (cache.has(key)) {
      const val = cache.get(key);
      cache.delete(key);
      cache.set(key, val);
      return val;
    }
    const result = fn.apply(this, args);
    if (cache.size >= maxsize) cache.delete(cache.keys().next().value);
    cache.set(key, result);
    return result;
  };
}

/** memoize(fn) — unbounded memoize */
export function memoize(fn) {
  const cache = new Map();
  return function (...args) {
    const key = JSON.stringify(args);
    if (cache.has(key)) return cache.get(key);
    const result = fn.apply(this, args);
    cache.set(key, result);
    return result;
  };
}

/** compose(...fns) — right-to-left */
export function compose(...fns) {
  return x => fns.reduceRight((v, f) => f(v), x);
}

/** pipe(...fns) — left-to-right */
export function pipe(...fns) {
  return x => fns.reduce((v, f) => f(v), x);
}

/** cmp_to_key(cmp) — convert comparator to sort key (returns comparator for Array.sort) */
export function cmp_to_key(cmp) {
  return (a, b) => cmp(a, b);
}


// ─────────────────────────────────────────────
// functools: total_ordering helper
// ─────────────────────────────────────────────

/** Add comparison methods from __eq__ and __lt__ */
export function total_ordering(cls) {
  const proto = cls.prototype;
  if (!proto.__eq__ || !proto.__lt__) throw new Error('Need __eq__ and __lt__');
  proto.__le__ = function(other) { return this.__lt__(other) || this.__eq__(other); };
  proto.__gt__ = function(other) { return !this.__lt__(other) && !this.__eq__(other); };
  proto.__ge__ = function(other) { return !this.__lt__(other); };
  return cls;
}