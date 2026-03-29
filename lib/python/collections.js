// ─────────────────────────────────────────────
// collections
// ─────────────────────────────────────────────

/** Counter — count element frequencies */
export class Counter extends Map {
  constructor(iterable = []) {
    super();
    for (const item of iterable) this.set(item, (this.get(item) || 0) + 1);
  }
  most_common(n) {
    const entries = [...this.entries()].sort((a, b) => b[1] - a[1]);
    return n !== undefined ? entries.slice(0, n) : entries;
  }
  elements() {
    const result = [];
    for (const [k, v] of this) for (let i = 0; i < v; i++) result.push(k);
    return result;
  }
  update(iterable) {
    for (const item of iterable) this.set(item, (this.get(item) || 0) + 1);
  }
  subtract(iterable) {
    for (const item of iterable) this.set(item, (this.get(item) || 0) - 1);
  }
  total() {
    return [...this.values()].reduce((a, b) => a + b, 0);
  }
}

/** defaultdict — Map with a default factory */
export class defaultdict extends Map {
  constructor(defaultFactory, entries = []) {
    super(entries);
    this.defaultFactory = defaultFactory;
  }
  get(key) {
    if (!this.has(key)) this.set(key, this.defaultFactory());
    return super.get(key);
  }
}

/** deque — double-ended queue with optional maxlen */
export class deque {
  constructor(iterable = [], maxlen = null) {
    this._data = [...iterable];
    this.maxlen = maxlen;
    if (maxlen !== null && this._data.length > maxlen)
      this._data = this._data.slice(-maxlen);
  }
  get length() { return this._data.length; }
  append(item)      { this._data.push(item);    if (this.maxlen !== null && this._data.length > this.maxlen) this._data.shift(); }
  appendleft(item)  { this._data.unshift(item); if (this.maxlen !== null && this._data.length > this.maxlen) this._data.pop(); }
  pop()             { return this._data.pop(); }
  popleft()         { return this._data.shift(); }
  extend(iterable)  { for (const i of iterable) this.append(i); }
  extendleft(iterable) { for (const i of iterable) this.appendleft(i); }
  rotate(n = 1) {
    const len = this._data.length;
    if (!len) return;
    const k = ((n % len) + len) % len;
    this._data = [...this._data.slice(len - k), ...this._data.slice(0, len - k)];
  }
  clear() { this._data = []; }
  copy() { return new deque([...this._data], this.maxlen); }
  toArray() { return [...this._data]; }
  [Symbol.iterator]() { return this._data[Symbol.iterator](); }
}

/** OrderedDict — insertion-order Map (Map already does this; adds move_to_end) */
export class OrderedDict extends Map {
  move_to_end(key, last = true) {
    if (!this.has(key)) throw new Error(`Key not found: ${key}`);
    const val = this.get(key);
    this.delete(key);
    if (last) this.set(key, val);
    else {
      const entries = [[key, val], ...this.entries()];
      this.clear();
      for (const [k, v] of entries) this.set(k, v);
    }
  }
}

/** namedtuple(name, fields) → constructor */
export function namedtuple(name, fields) {
  const cls = class {
    constructor(...args) {
      fields.forEach((f, i) => { this[f] = args[i]; });
      Object.freeze(this);
    }
    _asdict() {
      return Object.fromEntries(fields.map(f => [f, this[f]]));
    }
    _replace(updates) {
      return new cls(...fields.map(f => updates[f] !== undefined ? updates[f] : this[f]));
    }
    toString() {
      return `${name}(${fields.map(f => `${f}=${JSON.stringify(this[f])}`).join(', ')})`;
    }
  };
  Object.defineProperty(cls, 'name', { value: name });
  cls._fields = fields;
  return cls;
}