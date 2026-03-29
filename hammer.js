import { scan_acquired } from "lib/hack.js"
import { supressLog } from "lib/utils.js"

const RESERVE = 16

/** @param {NS} ns */
function freeRam(ns) {
  return ns.getServerMaxRam('home') - (ns.getServerUsedRam('home') + 16)
}

/** @param {NS} ns */
export async function main(ns) {
  supressLog(ns, ["ALL"])
  ns.enableLog("run")
  const script = "/primitives/weaken.js"
  const size = ns.getScriptRam(script)
  var pid = 0
  while (true) {
    const servers = scan_acquired(ns, "home").filter(s => ns.getServerMaxMoney(s) > 0)
    for (const server of servers) {
      if (ns.getServerSecurityLevel(server) < (ns.getServerMinSecurityLevel(server) + 1)) { await ns.sleep(1000); continue }

      if (ns.getRunningScript(pid)) ns.print(`Waiting for ${pid} to finish`)
      while (ns.getRunningScript(pid)) { await ns.sleep(1000) }
      var count = 20

      var avail = freeRam(ns)
      while (avail < 0 && count > 0) {
        avail = freeRam(ns)
        await ns.sleep(1000)
        count--;
      }
      if (avail < 0) { await ns.sleep(1000); continue }

      var threads = Math.floor(avail / size)
      ns.print(`${server}: ${avail} -> ${threads} (${avail / size})`)
      if (threads <= 0) threads = 1
      pid = ns.run(script, threads, server)
      await ns.sleep(1000)
    }
  }
}