import {scan} from "lib/status.js"

/** @param {NS} ns */
export async function main(ns) {
  ns.disableLog("ALL")
  while (true) {
    ns.clearLog()
    const output = scan(ns, 5)
    ns.print("\n"+output.join("\n"))
    await ns.sleep(1000)
  }
}