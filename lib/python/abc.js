// ─────────────────────────────────────────────
// abc / interface checking
// ─────────────────────────────────────────────

export function abstractmethod(target, key, desc) {
  const fn = desc.value;
  desc.value = function (...args) {
    if (new.target) throw new TypeError(`Abstract method '${key}' must be implemented`);
    return fn.apply(this, args);
  };
  return desc;
}
