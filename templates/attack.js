import { setStatus } from "lib/broadcast_status.js"

function supressLog(ns, logger) {
  logger.forEach(ns.disableLog)
}

/** @param {NS} ns */
export async function main(ns) {
  const logs = ["getServerSecurityLevel", "getServerMoneyAvailable", "getServerMaxMoney", "getServerMinSecurityLevel", 'getScriptRam', 'getServerUsedRam']
  supressLog(ns, logs)
  const [target, amountP] = ns.args
  const amp = Math.max(Math.min(Number(amountP) || 1, 1), 0.1)
  if (!target) return;

  var seclevel;
  var moneyavail;
  // Defines how much money a server should have before we hack it
  const moneyThresh = ns.getServerMaxMoney(target) * amp;

  // Defines the minimum security level the target server can
  // have. If the target's security level is higher than this,
  // we'll weaken it before doing anything else
  const securityThresh = ns.getServerMinSecurityLevel(target) + 1;

  // Infinite loop that continously hacks/grows/weakens the target server
  while (true) {
    seclevel = ns.getServerSecurityLevel(target)
    moneyavail = ns.getServerMoneyAvailable(target)
    ns.print(`Server is at ${seclevel} (thres=${securityThresh}), money avail is ${ns.formatNumber(moneyavail)} (min=${ns.formatNumber(moneyThresh)})`)
    if (seclevel > securityThresh) {
      // If the server's security level is above our threshold, weaken it
      setStatus(ns, target, "weaken", Date.now())
      await ns.weaken(target);
    } else if (moneyavail < moneyThresh) {
      // If the server's money is less than our threshold, grow it
      setStatus(ns, target, "weaken", Date.now())
      await ns.grow(target);
    } else {
      // Otherwise, hack it
      setStatus(ns, target, "weaken", Date.now())
      await ns.hack(target);
    }
  }
}