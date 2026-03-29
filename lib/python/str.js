// ─────────────────────────────────────────────
// str utilities (Python str methods as functions)
// ─────────────────────────────────────────────

export const center = (s, w, fillchar = ' ') => s.padStart(Math.floor((w + s.length) / 2), fillchar).padEnd(w, fillchar)
export const ljust = (s, w, fillchar = ' ') => s.padEnd(w, fillchar)
export const rjust = (s, w, fillchar = ' ') => s.padStart(w, fillchar)
export const zfill = (s, w) => s.padStart(w, '0')
export const count = (s, sub, start = 0, end = s.length) => { let n = 0, i = start; while ((i = s.indexOf(sub, i)) !== -1 && i < end) { n++; i += sub.length || 1; } return n; }
export const find = (s, sub, start = 0, end = s.length) => { const i = s.indexOf(sub, start); return i < end ? i : -1; }
export const rfind = (s, sub, start = 0, end = s.length) => s.lastIndexOf(sub, end - 1)
export const startswith = (s, prefix, start = 0) => s.startsWith(Array.isArray(prefix) ? prefix.find(p => s.startsWith(p, start)) || '', start)
export const endswith = (s, suffix, end) => { const t = end !== undefined ? s.slice(0, end) : s; return Array.isArray(suffix) ? suffix.some(x => t.endsWith(x)) : t.endsWith(suffix); }
export const strip = (s, chars) => chars ? s.replace(new RegExp(`^[${chars}]+|[${chars}]+$`, 'g'), '') : s.trim()
export const lstrip = (s, chars) => chars ? s.replace(new RegExp(`^[${chars}]+`), '') : s.trimStart()
export const rstrip = (s, chars) => chars ? s.replace(new RegExp(`[${chars}]+$`), '') : s.trimEnd()
export const split = (s, sep = null, maxsplit = -1) => {
  if (sep === null) return s.trim().split(/\s+/).slice(0, maxsplit === -1 ? undefined : maxsplit + 1);
  if (maxsplit === -1) return s.split(sep);
  const parts = [], re = sep.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  let rest = s, count = 0;
  const r = new RegExp(re);
  while (count < maxsplit) {
    const m = r.exec(rest);
    if (!m) break;
    parts.push(rest.slice(0, m.index));
    rest = rest.slice(m.index + m[0].length);
    count++;
  }
  parts.push(rest);
  return parts;
}
export const rsplit = (s, sep, maxsplit = -1) => {
  if (maxsplit === -1) return s.split(sep);
  const parts = s.split(sep);
  const head = parts.slice(0, -maxsplit);
  return head.length ? [head.join(sep), ...parts.slice(-maxsplit)] : parts;
}
export const partition = (s, sep) => { const i = s.indexOf(sep); return i === -1 ? [s, '', ''] : [s.slice(0, i), sep, s.slice(i + sep.length)]; }
export const rpartition = (s, sep) => { const i = s.lastIndexOf(sep); return i === -1 ? ['', '', s] : [s.slice(0, i), sep, s.slice(i + sep.length)]; }
export const removeprefix = (s, prefix) => s.startsWith(prefix) ? s.slice(prefix.length) : s
export const removesuffix = (s, suffix) => suffix && s.endsWith(suffix) ? s.slice(0, -suffix.length) : s
export const expandtabs = (s, tabsize = 8) => s.replace(/\t/g, ' '.repeat(tabsize))
export const isalpha = s => /^[A-Za-z]+$/.test(s)
export const isdigit = s => /^\d+$/.test(s)
export const isalnum = s => /^[A-Za-z0-9]+$/.test(s)
export const islower = s => s === s.toLowerCase() && /[a-z]/.test(s)
export const isupper = s => s === s.toUpperCase() && /[A-Z]/.test(s)
export const isspace = s => /^\s+$/.test(s)
export const istitle = s => s === s.replace(/\b\w/g, c => c.toUpperCase())
export const swapcase = s => s.split('').map(c => c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()).join('')
export const title = s => s.replace(/\b\w/g, c => c.toUpperCase())
export const join = (sep, iterable) => iterable.join(sep)
export const encode = s => new TextEncoder().encode(s)
export const decode = buf => new TextDecoder().decode(buf)
export const format = (template, ...args) => {
  let i = 0;
  return template.replace(/\{(\w*)\}/g, (_, k) => k === '' ? args[i++] : args[k]);
}