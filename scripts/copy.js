const SCRIPTS = [
  "/primitive/hack.js",
  "/primitive/grow.js",
  "/primitive/weaken.js",
  "/workers/batch.js"
]

export function autocomplete(data, args) {
  return data.servers.filter((server) => server.startsWith("rimu-"))
}

/** @param {NS} ns */
export async function main(ns) {
  ["disableLog", "getServerMaxRam", "hasRootAccess"].forEach(ns.disableLog)
  const targets = ns.args

  if (targets.length == 0) {
    ns.print("Cannot copy, total target is 0")
    return;
  }


  targets.forEach(target => {
    if (target == 'home') return;
    if (!ns.hasRootAccess(target) || ns.getServerMaxRam(target) == 0) {
      ns.print(`${target} either cannot be copied or has 0 RAM`)
      return
    }
    ns.scp(SCRIPTS, target, "home")
  })
}