// ─────────────────────────────────────────────
// re (RegExp wrappers)
// ─────────────────────────────────────────────

export const compile = (pattern, flags = '') => new RegExp(pattern, flags)
export const match = (pattern, s, flags = '') => new RegExp('^' + pattern, flags).exec(s)
export const search = (pattern, s, flags = '') => new RegExp(pattern, flags).exec(s)
export const findall = (pattern, s, flags = 'g') => s.match(new RegExp(pattern, flags)) || []
export const finditer = (pattern, s, flags = 'g') => [...s.matchAll(new RegExp(pattern, flags))]
export const sub = (pattern, repl, s, count = 0, flags = 'g') => {
  const r = new RegExp(pattern, count ? '' : flags);
  if (count) {
    let c = 0;
    return s.replace(new RegExp(pattern, 'g'), m => c++ < count ? (typeof repl === 'function' ? repl(m) : repl) : m);
  }
  return s.replace(r, repl);
}
export const subn = (pattern, repl, s, flags = 'g') => {
  let count = 0;
  const result = s.replace(new RegExp(pattern, flags), (...args) => { count++; return typeof repl === 'function' ? repl(...args) : repl; });
  return [result, count];
}
export const split = (pattern, s, maxsplit = 0, flags = '') => s.split(new RegExp(pattern, flags)).slice(0, maxsplit || undefined)
export const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
export const fullmatch = (pattern, s, flags = '') => new RegExp('^(?:' + pattern + ')$', flags).exec(s)
export const IGNORECASE = 'i'
export const MULTILINE = 'm'
export const DOTALL = 's'
export const VERBOSE = 'x'
export const GLOBAL = 'g'