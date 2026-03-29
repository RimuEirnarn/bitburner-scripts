// ─────────────────────────────────────────────
// statistics
// ─────────────────────────────────────────────

export const mean = data => data.reduce((a, b) => a + b, 0) / data.length
export const fmean = data => data.reduce((a, b) => a + b, 0) / data.length
export const geometric_mean = data => Math.pow(data.reduce((a, b) => a * b, 1), 1 / data.length)
export const harmonic_mean = data => data.length / data.reduce((a, b) => a + 1 / b, 0)
export const median = data => {
  const s = [...data].sort((a, b) => a - b), n = s.length;
  return n % 2 ? s[~~(n / 2)] : (s[n / 2 - 1] + s[n / 2]) / 2;
}
export const median_low = data => { const s = [...data].sort((a, b) => a - b), n = s.length; return s[~~((n - 1) / 2)]; }
export const median_high = data => { const s = [...data].sort((a, b) => a - b), n = s.length; return s[~~(n / 2)]; }
export const mode = data => {
  const c = new Counter(data);
  return [...c.entries()].sort((a, b) => b[1] - a[1])[0][0];
}
export const multimode = data => {
  const c = new Counter(data);
  const max = Math.max(...c.values());
  return [...c.entries()].filter(([, v]) => v === max).map(([k]) => k);
}
export const pvariance = (data, mu) => {
  const m = mu !== undefined ? mu : statistics.mean(data);
  return data.reduce((a, b) => a + (b - m) ** 2, 0) / data.length;
}
export const variance = (data, xbar) => {
  const m = xbar !== undefined ? xbar : statistics.mean(data);
  return data.reduce((a, b) => a + (b - m) ** 2, 0) / (data.length - 1);
}
export const pstdev = (data, mu) => Math.sqrt(statistics.pvariance(data, mu))
export const stdev = (data, xbar) => Math.sqrt(statistics.variance(data, xbar))
export const quantiles = (data, n = 4) => {
  const s = [...data].sort((a, b) => a - b);
  return range(1, n).map(i => {
    const idx = i * (s.length - 1) / n;
    const lo = Math.floor(idx), hi = Math.ceil(idx);
    return s[lo] + (s[hi] - s[lo]) * (idx - lo);
  });
}
export const covariance = (x, y) => {
  const mx = statistics.mean(x), my = statistics.mean(y);
  return x.reduce((a, xi, i) => a + (xi - mx) * (y[i] - my), 0) / (x.length - 1);
}
export const correlation = (x, y) =>
  statistics.covariance(x, y) / (statistics.stdev(x) * statistics.stdev(y))