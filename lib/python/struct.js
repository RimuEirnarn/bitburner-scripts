// ─────────────────────────────────────────────
// struct-like (DataView helpers)
// ─────────────────────────────────────────────


export const pack = (format, ...values) => {
  // simplified: handles B (uint8), H (uint16), I (uint32), f (float32), d (float64)
  const buf = new ArrayBuffer(values.length * 8);
  const view = new DataView(buf);
  let offset = 0;
  [...format].forEach((f, i) => {
    switch (f) {
      case 'B': view.setUint8(offset, values[i]); offset += 1; break;
      case 'H': view.setUint16(offset, values[i]); offset += 2; break;
      case 'I': view.setUint32(offset, values[i]); offset += 4; break;
      case 'f': view.setFloat32(offset, values[i]); offset += 4; break;
      case 'd': view.setFloat64(offset, values[i]); offset += 8; break;
    }
  });
  return new Uint8Array(buf, 0, offset);
}
export const calcsize = format => [...format].reduce((a, f) => a + ({ B: 1, H: 2, I: 4, f: 4, d: 8 }[f] || 0), 0)

