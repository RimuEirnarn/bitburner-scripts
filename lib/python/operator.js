// ─────────────────────────────────────────────
// operator
// ─────────────────────────────────────────────

export const add = (a, b) => a + b
export const sub = (a, b) => a - b
export const mul = (a, b) => a * b
export const truediv = (a, b) => a / b
export const floordiv = (a, b) => Math.floor(a / b)
export const mod = (a, b) => a % b
export const pow = (a, b) => a ** b
export const neg = a => -a
export const pos = a => +a
export const abs = a => Math.abs(a)
export const eq = (a, b) => a === b
export const ne = (a, b) => a !== b
export const lt = (a, b) => a < b
export const le = (a, b) => a <= b
export const gt = (a, b) => a > b
export const ge = (a, b) => a >= b
export const and_ = (a, b) => a & b
export const or_ = (a, b) => a | b
export const xor = (a, b) => a ^ b
export const not_ = a => !a
export const inv = a => ~a
export const lshift = (a, b) => a << b
export const rshift = (a, b) => a >> b
export const getitem = (obj, key) => obj[key]
export const setitem = (obj, key, val) => { obj[key] = val; }
export const delitem = (obj, key) => { delete obj[key]; }
export const contains = (obj, item) => Array.isArray(obj) ? obj.includes(item) : item in obj
export const concat = (a, b) => a.concat(b)
export const itemgetter = (...keys) => obj => keys.length === 1 ? obj[keys[0]] : keys.map(k => obj[k])
export const attrgetter = (...attrs) => obj => attrs.length === 1 ? obj[attrs[0]] : attrs.map(a => obj[a])
export const methodcaller = (name, ...args) => obj => obj[name](...args)