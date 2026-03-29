export function autocomplete(data, args) {
  return data.servers
}

/** @param {NS} ns */
export async function main(ns) {
  var [target, time = 0] = ns.args
  time = Number(ns.args[1]) || 0
  const delay = time - Date.now()
  if (delay > 0) await ns.sleep(delay)

  await ns.weaken(target)
}