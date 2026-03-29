export function autocomplete(data, args) {
  return data.scripts
}

/** @param {NS} ns */
export async function main(ns) {
  const script = ns.args[0]
  if (!script || !ns.fileExists(script)) {
    ns.tprint("No script found")
    return;
  }
  ns.tprint(ns.formatRam(ns.getScriptRam(script)))
}