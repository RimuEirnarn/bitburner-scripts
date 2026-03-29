// ─────────────────────────────────────────────
// json (thin wrappers)
// ─────────────────────────────────────────────

export const dumps =  (obj, indent) => JSON.stringify(obj, null, indent)
export const loads =  s => JSON.parse(s)
export const dump =   (obj, indent) => dumps(obj, indent)   // "write to string" alias
export const load =   s => json.loads(s)