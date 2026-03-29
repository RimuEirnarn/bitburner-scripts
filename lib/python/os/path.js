// ─────────────────────────────────────────────
// os.path (browser-safe path utilities)
// ─────────────────────────────────────────────

export const join = (...parts) => parts.join('/').replace(/\/+/g, '/')
export const basename = p => p.split('/').pop()
export const dirname = p => p.split('/').slice(0, -1).join('/') || '.'
export const splitext = p => { const b = path.basename(p); const dot = b.lastIndexOf('.'); return dot <= 0 ? [p, ''] : [p.slice(0, p.lastIndexOf('.')), p.slice(p.lastIndexOf('.'))]; }
export const split = p => [path.dirname(p), path.basename(p)]
export const exists = (ns, path) => ns
export const isabs = p => p.startsWith('/')
export const normpath = p => { const parts = p.split('/'); const stack = []; for (const part of parts) { if (part === '..') stack.pop(); else if (part && part !== '.') stack.push(part); } return (p.startsWith('/') ? '/' : '') + stack.join('/'); }
export const relpath = (p, base = '') => { /* simplified */ return p.startsWith(base) ? p.slice(base.length).replace(/^\//, '') : p; }
export const commonprefix = paths => { if (!paths.length) return ''; let prefix = paths[0]; for (const p of paths) while (!p.startsWith(prefix)) prefix = prefix.slice(0, -1); return prefix; }
export const extname = p => path.splitext(p)[1]