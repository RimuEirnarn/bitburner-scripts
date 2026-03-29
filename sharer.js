/** @param {NS} ns */
export async function main(ns) {
  ns.disableLog("disableLog")
  ns.disableLog("run")
  const script = "primitives/share.js"
  const MIN_RAM = 65536
  const threads = Math.floor((MIN_RAM / ns.getScriptRam(script)))
  const ram_usage = threads * ns.getScriptRam(script)
  while (true) {
    ns.print(`Sharing with total ${ns.formatRam(ram_usage)}`)
    ns.run(script, threads)
    await ns.sleep(10000)
  }
}