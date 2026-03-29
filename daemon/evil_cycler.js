import { scan_acquired, scan } from "lib/hack.js"

const BASE_SLEEP = 5

/** @param {NS} ns */
export async function main(ns) {
  const root = 'home'
  const exclude = JSON.parse(ns.read("/data/exclude.json")).servers
  const MAX_RAM = Math.min(16384, (ns.getServerMaxRam("home") - ns.getServerUsedRam("home") - 16))
  const scripts = {
    hack: "/primitives/hack.js",
    weaken: "/primitives/weaken.js",
    grow: "/primitives/grow.js"
  }
  const script_size = ns.getScriptRam(scripts.hack)
  const avg_thread = Math.floor(MAX_RAM / script_size)

  while (true) {
    /** @type {string[]} */
    ns.disableLog("ALL")
    /** @type {string[]} */
    const targets = scan(ns, root, 0)
    targets.push(...scan_acquired(ns, root).filter(
      (e) => !targets.includes(e) && (ns.getServerMaxRam(e) != 0) && (ns.getServerMaxMoney(e) != 0 && !exclude.includes(e))
    ))
    for (const target of targets) {
      if (!ns.hasRootAccess(target)) continue;
      ns.print("Mwahahaha: "+target)
      const maxmoney = ns.getServerMaxMoney(target)
      const money = ns.getServerMoneyAvailable(target)
      const [sec, thresholdsec] = [ns.getServerSecurityLevel(target), ns.getServerMinSecurityLevel(target)]
      if (money < maxmoney) ns.run(scripts.grow, avg_thread, target, 200)
      if (sec > thresholdsec) ns.run(scripts.weaken, avg_thread, target, 200)
      if (money >= maxmoney) ns.run(scripts.hack, avg_thread, target, 200)
      if (sec > thresholdsec) ns.run(scripts.weaken, avg_thread, target, 200)
    }
    await ns.asleep(BASE_SLEEP * 1000)
  }
}