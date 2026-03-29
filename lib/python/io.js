// ─────────────────────────────────────────────
// io (in-memory streams)
// ─────────────────────────────────────────────

export class StringIO {
  constructor(initial = '') { this._buf = initial; this._pos = 0; }
  write(s)    { this._buf += s; return s.length; }
  read(n = -1){ const chunk = n < 0 ? this._buf.slice(this._pos) : this._buf.slice(this._pos, this._pos + n); this._pos += chunk.length; return chunk; }
  getvalue()  { return this._buf; }
  seek(pos)   { this._pos = pos; }
  tell()      { return this._pos; }
  truncate(pos = this._pos) { this._buf = this._buf.slice(0, pos); }
  readline()  { const i = this._buf.indexOf('\n', this._pos); const end = i === -1 ? this._buf.length : i + 1; const line = this._buf.slice(this._pos, end); this._pos = end; return line; }
  readlines() { return this._buf.slice(this._pos).split('\n').map((l, i, a) => i < a.length - 1 ? l + '\n' : l); }
}

export class BytesIO {
  constructor(initial = new Uint8Array()) { this._buf = initial instanceof Uint8Array ? initial : new TextEncoder().encode(initial); this._pos = 0; }
  write(data) { const b = data instanceof Uint8Array ? data : new TextEncoder().encode(data); const merged = new Uint8Array(this._buf.length + b.length); merged.set(this._buf); merged.set(b, this._buf.length); this._buf = merged; return b.length; }
  read(n = -1){ const chunk = n < 0 ? this._buf.slice(this._pos) : this._buf.slice(this._pos, this._pos + n); this._pos += chunk.length; return chunk; }
  getvalue()  { return this._buf; }
  seek(pos)   { this._pos = pos; }
  tell()      { return this._pos; }
}