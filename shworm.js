import { scan, scan_acquired } from "lib/hack.js"

/** @param {NS} ns */
export async function main(ns) {
  const script = "/primitives/share.js"
  const size = ns.getScriptRam(script)
  while (true) {
    const base = scan(ns, "home", 0)
    const extra = scan_acquired(ns, "home")
    const targets = [...new Set([...base, ...extra])].filter(t => ns.getServerMaxRam(t) > 0)
  

    targets.forEach(target => {
      if (!ns.fileExists(script, target)) ns.scp(script, target)
      const avg_threads = Math.floor((ns.getServerMaxRam(target) - ns.getServerUsedRam(target)) / size)
      if (avg_threads > 0) ns.exec(script, target, avg_threads)
    })
    await ns.sleep(10000)
  }
}