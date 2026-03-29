// ─────────────────────────────────────────────
// itertools
// ─────────────────────────────────────────────

/** range(stop) | range(start, stop, step) → Array
 * @param {number} start
 * @param {number} stop
 * @param {number} step
 */
export function range(start, stop, step = 1) {
  if (stop === undefined) { stop = start; start = 0; }
  const result = [];
  if (step > 0) for (let i = start; i < stop; i += step) result.push(i);
  else if (step < 0) for (let i = start; i > stop; i += step) result.push(i);
  return result;
}

/** zip(...iterables) → Array of tuples (stops at shortest) */
export function zip(...iterables) {
  const len = Math.min(...iterables.map(i => i.length));
  return Array.from({ length: len }, (_, i) => iterables.map(a => a[i]));
}

/** zip_longest(...iterables, fillvalue=undefined) → Array of tuples (extends to longest) */
export function zip_longest(iterables, fillvalue = undefined) {
  const len = Math.max(...iterables.map(i => i.length));
  return Array.from({ length: len }, (_, i) =>
    iterables.map(a => i < a.length ? a[i] : fillvalue)
  );
}

/** enumerate(iterable, start=0) → [[index, value], ...] */
export function enumerate(iterable, start = 0) {
  return iterable.map((v, i) => [i + start, v]);
}

/** chain(...iterables) → flattened Array */
export function chain(...iterables) {
  return [].concat(...iterables);
}

/** islice(iterable, stop) | islice(iterable, start, stop, step=1) */
export function islice(iterable, start, stop, step = 1) {
  if (stop === undefined) { stop = start; start = 0; }
  return iterable.filter((_, i) => i >= start && i < stop && (i - start) % step === 0);
}

/** product(...iterables) → cartesian product */
export function product(...iterables) {
  return iterables.reduce((acc, curr) =>
    acc.flatMap(a => curr.map(b => [...a, b])), [[]]
  );
}

/** permutations(iterable, r?) */
export function permutations(iterable, r = iterable.length) {
  if (r === 0) return [[]];
  const result = [];
  for (let i = 0; i < iterable.length; i++) {
    const rest = [...iterable.slice(0, i), ...iterable.slice(i + 1)];
    for (const p of permutations(rest, r - 1)) result.push([iterable[i], ...p]);
  }
  return result;
}

/** combinations(iterable, r) */
export function combinations(iterable, r) {
  if (r === 0) return [[]];
  const result = [];
  for (let i = 0; i <= iterable.length - r; i++) {
    for (const c of combinations(iterable.slice(i + 1), r - 1))
      result.push([iterable[i], ...c]);
  }
  return result;
}

/** combinations_with_replacement(iterable, r) */
export function combinations_with_replacement(iterable, r) {
  if (r === 0) return [[]];
  const result = [];
  for (let i = 0; i < iterable.length; i++) {
    for (const c of combinations_with_replacement(iterable.slice(i), r - 1))
      result.push([iterable[i], ...c]);
  }
  return result;
}

/** groupby(iterable, key?) → Map<key, value[]> */
export function groupby(iterable, key = x => x) {
  const map = new Map();
  for (const item of iterable) {
    const k = key(item);
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(item);
  }
  return map;
}

/** takewhile(predicate, iterable) */
export function takewhile(predicate, iterable) {
  const result = [];
  for (const item of iterable) {
    if (!predicate(item)) break;
    result.push(item);
  }
  return result;
}

/** dropwhile(predicate, iterable) */
export function dropwhile(predicate, iterable) {
  let dropping = true;
  return iterable.filter(item => {
    if (dropping && predicate(item)) return false;
    dropping = false;
    return true;
  });
}

/** compress(data, selectors) */
export function compress(data, selectors) {
  return data.filter((_, i) => selectors[i]);
}

/** accumulate(iterable, fn=add) */
export function accumulate(iterable, fn = (a, b) => a + b) {
  const result = [];
  let acc = iterable[0];
  result.push(acc);
  for (let i = 1; i < iterable.length; i++) {
    acc = fn(acc, iterable[i]);
    result.push(acc);
  }
  return result;
}

/** cycle(iterable, n) — returns n full repetitions */
export function cycle(iterable, n) {
  return Array.from({ length: n }, () => [...iterable]).flat();
}

/** repeat(value, n) */
export function repeat(value, n) {
  return Array(n).fill(value);
}

/** pairwise(iterable) → [[a,b],[b,c],...] */
export function pairwise(iterable) {
  return iterable.slice(0, -1).map((v, i) => [v, iterable[i + 1]]);
}

/** flatten(iterable, depth=1) */
export function flatten(iterable, depth = 1) {
  return iterable.flat(depth);
}