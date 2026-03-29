// ─────────────────────────────────────────────
// hashlib (browser SubtleCrypto wrappers — async)
// ─────────────────────────────────────────────

export const _encode = s => new TextEncoder().encode(s)
export const _hex = buf => Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('')
export const md5 = async () => { throw new Error('MD5 not supported by SubtleCrypto. Use sha256.'); }
export const sha1 = async s => hashlib._hex(await crypto.subtle.digest('SHA-1', hashlib._encode(s)))
export const sha256 = async s => hashlib._hex(await crypto.subtle.digest('SHA-256', hashlib._encode(s)))
export const sha384 = async s => hashlib._hex(await crypto.subtle.digest('SHA-384', hashlib._encode(s)))
export const sha512 = async s => hashlib._hex(await crypto.subtle.digest('SHA-512', hashlib._encode(s)))
export const new_ = algo => ({
  _parts: [],
  update(data) { this._parts.push(data); return this; },
  async hexdigest() { return hashlib[algo](this._parts.join('')); }
})