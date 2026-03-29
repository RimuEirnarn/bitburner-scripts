export const urlparse = url => new URL(url)
export const urlunparse = parts => parts.toString()
export const urlencode = params => new URLSearchParams(params).toString()
export const urldecode = s => Object.fromEntries(new URLSearchParams(s))
export const quote = s => encodeURIComponent(s)
export const unquote = s => decodeURIComponent(s)
export const quote_plus =  s => encodeURIComponent(s).replace(/%20/g, '+')
export const unquote_plus =  s => decodeURIComponent(s.replace(/\+/g, '%20'))
export const urljoin = (base, url) => new URL(url, base).toString()
export const urlsplit = url => { const u = new URL(url); return { scheme: u.protocol.slice(0, -1), netloc: u.host, path: u.pathname, query: u.search.slice(1), fragment: u.hash.slice(1) }; }
export const parse_qs =  s => {
  const result = {};
  for (const [k, v] of new URLSearchParams(s)) {
    if (result[k]) result[k].push(v);
    else result[k] = [v];
  }
  return result;
}