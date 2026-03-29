/** @param {NS} ns */
export async function main(ns) {
  const targetRam = 32768 // 32 TB
  const cost = ns.getPurchasedServerCost(targetRam)
  const money = ns.getServerMoneyAvailable("home")
  const limit = ns.getPurchasedServerLimit()
  const ownedservers = ns.getPurchasedServers()
  const left = limit - ownedservers.length
  if (money < cost) {
    ns.tprint("Cannot buy more server, cost insufficient.")
    return;
  }
  if (left == 0) {
    ns.tprint("Cannot buy more servers, limit reached");
    return;
  }

  const newserver = ns.purchaseServer(`rimu-${ownedservers.length}`, targetRam)
  ns.tprint(`${newserver} @ \$${ns.formatNumber(cost)}, ${left} left`)
}