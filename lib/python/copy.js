
// ─────────────────────────────────────────────
// copy
// ─────────────────────────────────────────────


export const copy = obj => Array.isArray(obj) ? [...obj] : typeof obj === 'object' && obj !== null ? { ...obj } : obj
export const deepcopy = obj => JSON.parse(JSON.stringify(obj))