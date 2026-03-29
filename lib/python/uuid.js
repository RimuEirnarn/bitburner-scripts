// ─────────────────────────────────────────────
// uuid
// ─────────────────────────────────────────────

export const uuid4 = () => crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16); })
export const uuid1 () => uuid.uuid4()   // simplified
export class UUID { constructor(hex) { this.hex = hex.replace(/-/g, ''); } toString() { const h = this.hex; return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`; } }