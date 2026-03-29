// ─────────────────────────────────────────────
// datetime (lightweight)
// ─────────────────────────────────────────────

export class timedelta {
  constructor({ days = 0, seconds = 0, microseconds = 0, milliseconds = 0, minutes = 0, hours = 0, weeks = 0 } = {}) {
    this.total_seconds_ = weeks * 604800 + days * 86400 + hours * 3600 + minutes * 60 + seconds + milliseconds / 1e3 + microseconds / 1e6;
    this.days = Math.floor(this.total_seconds_ / 86400);
    this.seconds = Math.floor(this.total_seconds_ % 86400);
  }
  total_seconds() { return this.total_seconds_; }
  add(other) { return new timedelta({ seconds: this.total_seconds_ + other.total_seconds_ }); }
  toString() { return `${this.days} day(s), ${this.seconds}s`; }
}

export class date {
  constructor(year, month, day) { this._d = new Date(year, month - 1, day); }
  static today() { const d = new Date(); return new date(d.getFullYear(), d.getMonth() + 1, d.getDate()); }
  static fromisoformat(s) { const [y, m, d] = s.split('-').map(Number); return new date(y, m, d); }
  get year() { return this._d.getFullYear(); }
  get month() { return this._d.getMonth() + 1; }
  get day() { return this._d.getDate(); }
  get weekday() { return (this._d.getDay() + 6) % 7; } // Mon=0
  isoformat() { return this._d.toISOString().slice(0, 10); }
  strftime(fmt) {
    return fmt.replace('%Y', this.year).replace('%m', String(this.month).padStart(2, '0')).replace('%d', String(this.day).padStart(2, '0'));
  }
  toordinal() { return Math.floor(this._d / 86400000) + 719163; }
  add(td) { const ms = this._d.getTime() + td.total_seconds() * 1000; const n = new Date(ms); return new date(n.getFullYear(), n.getMonth() + 1, n.getDate()); }
  diff(other) { return new timedelta({ seconds: (this._d - other._d) / 1000 }); }
  toString() { return this.isoformat(); }
}

export class datetime {
  constructor(year, month, day, hour = 0, minute = 0, second = 0, ms = 0) {
    this._d = new Date(year, month - 1, day, hour, minute, second, ms);
  }
  static now() { const d = new Date(); return new datetime(d.getFullYear(), d.getMonth() + 1, d.getDate(), d.getHours(), d.getMinutes(), d.getSeconds(), d.getMilliseconds()); }
  static utcnow() { const d = new Date(); return new datetime(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds()); }
  static fromisoformat(s) { const d = new Date(s); return new datetime(d.getFullYear(), d.getMonth() + 1, d.getDate(), d.getHours(), d.getMinutes(), d.getSeconds()); }
  static fromtimestamp(ts) { return datetime.fromisoformat(new Date(ts * 1000).toISOString()); }
  get year() { return this._d.getFullYear(); }
  get month() { return this._d.getMonth() + 1; }
  get day() { return this._d.getDate(); }
  get hour() { return this._d.getHours(); }
  get minute() { return this._d.getMinutes(); }
  get second() { return this._d.getSeconds(); }
  timestamp() { return this._d.getTime() / 1000; }
  isoformat() { return this._d.toISOString(); }
  date() { return new date(this.year, this.month, this.day); }
  strftime(fmt) {
    return fmt
      .replace('%Y', this.year).replace('%m', String(this.month).padStart(2, '0'))
      .replace('%d', String(this.day).padStart(2, '0')).replace('%H', String(this.hour).padStart(2, '0'))
      .replace('%M', String(this.minute).padStart(2, '0')).replace('%S', String(this.second).padStart(2, '0'));
  }
  add(td) { const ms = this._d.getTime() + td.total_seconds() * 1000; const n = new Date(ms); return datetime.fromisoformat(n.toISOString()); }
  diff(other) { return new timedelta({ seconds: (this._d - other._d) / 1000 }); }
  toString() { return this.isoformat(); }
}