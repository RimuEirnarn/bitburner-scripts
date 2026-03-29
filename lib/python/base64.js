// ─────────────────────────────────────────────
// base64
// ─────────────────────────────────────────────

export const b64encode = s => {
  if (typeof s === 'string') return btoa(unescape(encodeURIComponent(s)));
  return btoa(String.fromCharCode(...new Uint8Array(s)));
}
export const b64decode = s => {
  const binary = atob(s);
  return Uint8Array.from(binary, c => c.charCodeAt(0));
}
export const b64decode_str = s => decodeURIComponent(escape(atob(s)))
export const urlsafe_b64encode = s => base64.b64encode(s).replace(/\+/g, '-').replace(/\//g, '_')
export const urlsafe_b64decode = s => base64.b64decode(s.replace(/-/g, '+').replace(/_/g, '/'))
