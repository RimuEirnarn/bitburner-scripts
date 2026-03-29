// ─────────────────────────────────────────────
// math
// ─────────────────────────────────────────────


export const pi = Math.PI
export const e = Math.E
export const tau = 2 * Math.PI
export const inf = Infinity
export const nan = NaN

export const sqrt = Math.sqrt
export const cbrt = Math.cbrt
export const pow = Math.pow
export const exp = Math.exp
export const log = (x, base) => base !== undefined ? Math.log(x) / Math.log(base) : Math.log(x)
export const log2 = Math.log2
export const log10 = Math.log10
export const log1p = Math.log1p

export const ceil = Math.ceil
export const floor = Math.floor
export const trunc = Math.trunc
export const round = (x, n = 0) => Number(Math.round(x + 'e' + n) + 'e-' + n)
export const fabs = Math.abs
export const copysign = (x, y) => Math.abs(x) * Math.sign(y)

export const factorial = n => n <= 1 ? 1 : n * math.factorial(n - 1)
export const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a; }
export const lcm = (a, b) => Math.abs(a * b) / math.gcd(a, b)
export const comb = (n, k) => k > n ? 0 : [...range(Math.min(k, n - k))].reduce((acc, i) => acc * (n - i) / (i + 1), 1)
export const perm = (n, k) => k > n ? 0 : range(k).reduce((acc, i) => acc * (n - i), 1)

export const sin = Math.sin
export const cos = Math.cos
export const tan = Math.tan
export const asin = Math.asin
export const acos = Math.acos
export const atan = Math.atan
export const atan2 = Math.atan2
export const sinh = Math.sinh
export const cosh = Math.cosh
export const tanh = Math.tanh
export const asinh = Math.asinh
export const acosh = Math.acosh
export const atanh = Math.atanh
export const degrees = r => r * 180 / Math.PI
export const radians = d => d * Math.PI / 180

export const hypot = Math.hypot
export const dist = (p, q) => Math.hypot(...p.map((v, i) => v - q[i]))
export const prod = (iterable, start = 1) => iterable.reduce((a, b) => a * b, start)
export const fsum = arr => arr.reduce((a, b) => a + b, 0)
export const isfinite = Number.isFinite
export const isinf = x => !Number.isFinite(x) && !Number.isNaN(x)
export const isnan = Number.isNaN
export const isclose = (a, b, rel_tol = 1e-9, abs_tol = 0) =>
  Math.abs(a - b) <= Math.max(rel_tol * Math.max(Math.abs(a), Math.abs(b)), abs_tol)
export const nextafter = (x, y) => {
  if (x === y) return y;
  const buf = new ArrayBuffer(8);
  const view = new DataView(buf);
  view.setFloat64(0, x);
  let lo = view.getUint32(4), hi = view.getUint32(0);
  const big = (BigInt(hi) << 32n) | BigInt(lo >>> 0);
  const next = x < y ? big + 1n : big - 1n;
  view.setUint32(0, Number(next >> 32n)); view.setUint32(4, Number(next & 0xFFFFFFFFn));
  return view.getFloat64(0);
}
