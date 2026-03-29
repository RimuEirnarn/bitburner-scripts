/** @param {NS} ns */
export async function main(ns) {
  const hostname = ns.getHostname()
  var target = ns.args.length == 1 ? ns.args[0] : hostname
  var seclevel;
  var moneyavail;
  // Defines how much money a server should have before we hack it
  const moneyThresh = ns.getServerMaxMoney(target) * 0.25;

  // Defines the minimum security level the target server can
  // have. If the target's security level is higher than this,
  // we'll weaken it before doing anything else
  const securityThresh = ns.getServerMinSecurityLevel(target);

  // Infinite loop that continously hacks/grows/weakens the target server
  while (true) {
    seclevel = ns.getServerSecurityLevel(target)
    moneyavail = ns.getServerMoneyAvailable(target)
    ns.print(`Server is at ${seclevel} (thres=${securityThresh}), money avail is ${ns.formatNumber(moneyavail)} (min=${ns.formatNumber(moneyThresh)})`)
    if (seclevel > securityThresh) {
      // If the server's security level is above our threshold, weaken it
      await ns.weaken(target);
    } else if (moneyavail < moneyThresh) {
      // If the server's money is less than our threshold, grow it
      await ns.grow(target);
    } else {
      // Otherwise, hack it
      await ns.hack(target);
    }
  }
}