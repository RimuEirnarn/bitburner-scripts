// ─────────────────────────────────────────────
// dataclasses
// ─────────────────────────────────────────────

/** dataclass(defaults) → class factory */
export function dataclass(fields) {
  return class {
    constructor(values = {}) {
      for (const [k, def] of Object.entries(fields))
        this[k] = values[k] !== undefined ? values[k] : (typeof def === 'function' ? def() : def);
    }
    asdict() { return { ...this }; }
    replace(updates) {
      return new this.constructor({ ...this.asdict(), ...updates });
    }
    toString() {
      return `${this.constructor.name}(${Object.entries(this).map(([k,v]) => `${k}=${JSON.stringify(v)}`).join(', ')})`;
    }
  };
}

/** field(default) — field descriptor for dataclass */
export const field = (defaultOrFactory) =>
  typeof defaultOrFactory === 'function' ? defaultOrFactory : () => defaultOrFactory;