import { scan, scan_acquired } from "lib/hack.js"

/** @param {NS} ns */
export async function main(ns) {
  const base = scan(ns, "home", 0)
  const extra = scan_acquired(ns, "home")
  const targets = [...new Set([...base, ...extra])].filter(t => ns.getServerMaxRam(t) > 0)

  ns.scriptKill("daemon/hack.js", "home")
  ns.scriptKill("daemon/v2/hack.js", "home")
  targets.forEach(ns.killall)
}