import { scan, scan_acquired } from "lib/hack.js"

/** @param {NS} ns */
export async function main(ns) {
  ns.disableLog("ALL")

  const host = "home"

  const scripts = {
    hack: "/primitives/hack.js",
    grow: "/primitives/grow.js",
    weaken: "/primitives/weaken.js"
  }

  const delayGap = 200
  const hackPercent = 0.08

  function freeRam() {
    return ns.getServerMaxRam(host) - ns.getServerUsedRam(host)
  }

  function getTargets() {
    const base = scan(ns, "home", 0)
    const extra = scan_acquired(ns, "home")
    return [...new Set([...base, ...extra])]
      .filter(s => ns.getServerMaxMoney(s) > 0)
      .sort((a, b) => ns.getServerMaxMoney(b) - ns.getServerMaxMoney(a))
  }

  async function prep(target) {
    while (
      ns.getServerSecurityLevel(target) > ns.getServerMinSecurityLevel(target) + 1 ||
      ns.getServerMoneyAvailable(target) < ns.getServerMaxMoney(target) * 0.95
    ) {
      const weakenThreads = Math.floor(freeRam() / ns.getScriptRam(scripts.weaken))
      if (weakenThreads > 0) ns.exec(scripts.weaken, host, weakenThreads, target, Date.now())
      await ns.sleep(3000)
    }
  }

  async function runBatch(target) {
    const maxMoney = ns.getServerMaxMoney(target)

    const hackThreads = Math.floor(ns.hackAnalyzeThreads(target, maxMoney * hackPercent))
    const growThreads = Math.ceil(ns.growthAnalyze(target, 1 / (1 - hackPercent)))

    const weakenThreads1 = Math.ceil((hackThreads * 0.002) / 0.05)
    const weakenThreads2 = Math.ceil((growThreads * 0.004) / 0.05)

    const totalRam =
      hackThreads * ns.getScriptRam(scripts.hack) +
      growThreads * ns.getScriptRam(scripts.grow) +
      (weakenThreads1 + weakenThreads2) * ns.getScriptRam(scripts.weaken)

    if (totalRam > freeRam()) return false

    const t0 = Date.now()

    ns.exec(scripts.hack, host, hackThreads, target, t0)
    await ns.sleep(delayGap)

    ns.exec(scripts.weaken, host, weakenThreads1, target, t0)
    await ns.sleep(delayGap)

    ns.exec(scripts.grow, host, growThreads, target, t0)
    await ns.sleep(delayGap)

    ns.exec(scripts.weaken, host, weakenThreads2, target, t0)

    return true
  }

  while (true) {
    const targets = getTargets().slice(0, 5)

    for (const target of targets) {
      await prep(target)

      const launched = await runBatch(target)
      if (!launched) break
    }

    await ns.sleep(1000)
  }
}
