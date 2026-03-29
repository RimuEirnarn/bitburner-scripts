const WEAKEN_COUNTER = 5
const GROW_COUNTER = 10

/** @param {NS} ns */
export async function main(ns) {
  ["getServerMinSecurityLevel", "getServerMoneyAvailable", 
  "getServerSecurityLevel", "sleep",
  "getServerMaxMoney"].forEach(part => ns.disableLog(part))
  const hostname = ns.getHostname()
  var target = ns.args.length == 1 ? ns.args[0] : hostname
  var seclevel;
  var grow_counter = GROW_COUNTER
  var mode = "GROW"
  if (!ns.hasRootAccess(target)) {
    ns.print("Cannot hack, no privilege")
    return
  }

  // Defines the minimum security level the target server can
  // have. If the target's security level is higher than this,
  // we'll weaken it before doing anything else
  const securityThresh = ns.getServerMinSecurityLevel(target);
  var money = ns.getServerMoneyAvailable(target)
  const maxmoney = ns.getServerMaxMoney(target)
  if (money >= maxmoney) {
    ns.print("Prematurely exitting due to maximum value reached")
    return;
  }

  // Infinite loop that continously hacks/grows/weakens the target server
  while (true) {
    seclevel = ns.getServerSecurityLevel(target)
    money = ns.getServerMoneyAvailable(target)
    ns.print(`Server is at ${seclevel} (thres=${securityThresh}) @ ${ns.formatNumber(money)}`)
    if (seclevel >= securityThresh && mode == "WEAKEN") {
      // If the server's security level is above our threshold, weaken it
      await ns.weaken(target);
      if (ns.getServerSecurityLevel(target) <= securityThresh) {
        mode = "GROW"
        grow_counter = GROW_COUNTER
      }
      await ns.asleep(1000)
      continue
    }
    while (grow_counter > 0 && money < maxmoney) {
      ns.print(`Growing... #${grow_counter}`)
      await ns.grow(target, {stock: true})
      money = ns.getServerMoneyAvailable(target)
      grow_counter--;
    }
    mode = "WEAKEN"
    grow_counter = 0;
    if (money >= maxmoney) {
      ns.print(`${target} has reached maximum, exitting.`);
      break
    }
    ns.asleep(1000)
  }

  while (ns.getServerSecurityLevel(target) > (securityThresh + 0.1)) {
    await ns.weaken(target)
  }
}