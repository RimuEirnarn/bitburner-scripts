import { scan_acquired, pickBestTarget } from "lib/hack.js"

/**
 * @typedef ServerInfo
 * @prop {number} max_ram
 * @prop {number} used_ram
 * @prop {number} max_money
 * @prop {number} available_money
 * @prop {number} min_security
 * @prop {number} security
 * @prop {string} name
 */

/**
 * @param {NS} ns
 * @param {string} target
 * @returns {ServerInfo}
 */
function mapping(ns, target) {
  return {
    name: target,
    max_ram: ns.getServerMaxRam(target),
    used_ram: ns.getServerUsedRam(target),
    max_money: ns.getServerMaxMoney(target),
    available_money: ns.getServerMoneyAvailable(target),
    min_security: ns.getServerMinSecurityLevel(target),
    security: ns.getServerSecurityLevel(target)
  }
}

function pad(any, length = 20) {
  return String(any).padEnd(length)
}

/** Scan and returns server information (sorted on money)
 * @param {NS} ns
 * @param {number} [max=999]
 */
export function scan(ns, max = 999) {
  const targets = scan_acquired(ns, "home").map((a) => mapping(ns, a)).sort((a, b) => b.max_money - a.max_money)
  const best = pickBestTarget(ns)
  var output = []
  output.push(`${"NAME".padEnd(50)} - ${"MONEY".padEnd(20)} ${' '.repeat(10)} @ ${"RAM".padEnd(10)} ${"USAGE".padEnd(8)} | ${"SECURITY"}`)
  for (const target of targets) {
    const index = targets.indexOf(target)
    if (index >= max) break;
    if (target.name == best) target.name += '*'

    const money = ns.formatNumber(target.available_money)
    const maxm = ns.formatNumber(target.max_money)
    const money_percent = ((target.available_money/target.max_money)*100).toFixed(2)
    const maxr = ns.formatRam(target.max_ram)
    const usage = ((target.used_ram/target.max_ram)*100).toFixed(2)
    const sec = target.security.toFixed(2)
    const minsec = target.min_security.toFixed(2)
    const fmoney = pad(`${money}/${maxm}`, 20)
    const fmp = pad(`${money_percent}%`, 10)
    const fram = pad(maxr, 10)
    const fusage = pad(`[${usage}%]`, 8)
    output.push(`${target.name.padEnd(50)} - ${fmoney} ${fmp} @ ${fram} ${fusage} | ${sec}/${minsec}`)
  }
  return output
}