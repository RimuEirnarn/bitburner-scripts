// ─────────────────────────────────────────────
// pprint
// ─────────────────────────────────────────────

export const pprint =  (obj, indent = 2) => console.log(JSON.stringify(obj, null, indent))
export const pformat = (obj, indent = 2) => JSON.stringify(obj, null, indent)