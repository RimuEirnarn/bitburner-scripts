
export const ascii_lowercase = 'abcdefghijklmnopqrstuvwxyz'
export const ascii_uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
export const ascii_letters = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
export const digits = '0123456789'
export const hexdigits = '0123456789abcdefABCDEF'
export const octdigits = '01234567'
export const punctuation = '!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~'
export const whitespace = ' \t\n\r\x0b\x0c'
export const printable = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~ \t\n\r\x0b\x0c'

export const capwords = s => s.trim().split(/\s+/).map(w => w[0].toUpperCase() + w.slice(1).toLowerCase()).join(' ')

/** Template with ${var} substitution */
export const Template = class {
  constructor(template) { this.template = template; }
  substitute(mapping) {
    return this.template.replace(/\$\{(\w+)\}/g, (_, k) => {
      if (!(k in mapping)) throw new Error(`Missing key: ${k}`);
      return mapping[k];
    });
  }
  safe_substitute(mapping) {
    return this.template.replace(/\$\{(\w+)\}/g, (match, k) => k in mapping ? mapping[k] : match);
  }
}