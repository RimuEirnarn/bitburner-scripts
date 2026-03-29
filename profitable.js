import {scan_acquired} from "lib/hack.js"

/** @param {NS} ns */
export async function main(ns) {
  const strpad = 38
  /** @type {string[]} */
  const targets = scan_acquired(ns, "home", 0)
  const mapped = targets.map((target) => [target, ns.getServerMaxMoney(target)])
  mapped.sort((a, b) => b[1] - a[1])
  mapped.forEach(target => {
    const [name, money] = target
    ns.tprint(`${name.padEnd(strpad)} ${ns.formatNumber(money)}`)
  })
}