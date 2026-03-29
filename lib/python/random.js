// ─────────────────────────────────────────────
// random
// ─────────────────────────────────────────────

export const random = () => Math.random()
export const uniform = (a, b) => a + Math.random() * (b - a)
export const randint = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a
export const randrange = (start, stop, step = 1) => {
  const r = range(start, stop, step);
  return r[Math.floor(Math.random() * r.length)];
}
export const choice = seq => seq[Math.floor(Math.random() * seq.length)]
export const choices = (population, weights, k = 1) => {
  if (weights) {
    const total = weights.reduce((a, b) => a + b, 0);
    return Array.from({ length: k }, () => {
      let r = Math.random() * total;
      for (let i = 0; i < population.length; i++) {
        r -= weights[i];
        if (r <= 0) return population[i];
      }
      return population[population.length - 1];
    });
  }
  return Array.from({ length: k }, () => random.choice(population));
}
export const shuffle = arr => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export const sample = (population, k) => {
  const a = [...population];
  for (let i = a.length - 1; i >= a.length - k; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(-k);
}
export const gauss = (mu = 0, sigma = 1) => {
  const u = 1 - Math.random(), v = Math.random();
  return mu + sigma * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
export const normalvariate = (mu, sigma) => random.gauss(mu, sigma)
export const expovariate = lambda => -Math.log(1 - Math.random()) / lambda
export const seed = () => { /* Not supported in browser; Math.random is unseeded */ }