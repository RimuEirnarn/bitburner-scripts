
// ─────────────────────────────────────────────
// contextlib-style helpers
// ─────────────────────────────────────────────

/** suppress(fn, ...exceptions) → result or undefined */
export function suppress(fn) {
  try { return fn(); } catch { return undefined; }
}

/** contextmanager(fn) — async-friendly enter/exit wrapper */
export function contextmanager(fn) {
  return async (...args) => {
    const gen = fn(...args);
    const { value: ctx } = gen.next();
    try { return ctx; } finally { gen.return(); }
  };
}