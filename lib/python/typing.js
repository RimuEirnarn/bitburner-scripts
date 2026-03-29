// ─────────────────────────────────────────────
// typing helpers
// ─────────────────────────────────────────────

export const isinstance =  (val, type) => {
    if (type === Array)   return Array.isArray(val);
    if (type === 'int')   return Number.isInteger(val);
    if (type === 'float') return typeof val === 'number';
    if (type === 'str')   return typeof val === 'string';
    if (type === 'bool')  return typeof val === 'boolean';
    if (type === 'none')  return val === null || val === undefined;
    return val instanceof type;
  },
export const issubclass =  (Child, Parent) => Child === Parent || Child.prototype instanceof Parent
export const cast =  (type, val) => val           // identity — types are runtime only
//  get Optional() { return x => x; }  // nominal placeholder
export const Union =  (...types) => types