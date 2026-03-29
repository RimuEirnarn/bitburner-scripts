/** @param {NS} ns */
export async function main(ns) {
  ns.scriptKill("orchestrator.js", "home")
  ns.getPurchasedServers().forEach(server => {
    ns.killall(server, true)
  })
}