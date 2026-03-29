import { planThreads, feedScript, freeRam, dispatchv2, totalRamNeed, preparev2 } from "lib/orchestrator.js"
import { scan_acquired, pickBestTarget } from "lib/hack.js"
import { basename } from "lib/os.js"

const MIN_SERVER_RAM = 32768 // 32TB
const MIN_WORKER_AMOUNT = 5
const dispatch = dispatchv2
const prepare = preparev2

/**
 * @param {NS} ns
 * @returns {string}
 */
function tryBuy(ns) {
  const purchased = ns.getPurchasedServers()
  const limit = ns.getPurchasedServerLimit() - purchased.length
  const cost = ns.getPurchasedServerCost(MIN_SERVER_RAM)
  if (limit == 0) return null;
  if (cost > ns.getServerMoneyAvailable("home")) return null;
  return ns.purchaseServer(`rimu-${purchased.length}`, MIN_SERVER_RAM)
}

/**
 * @param {NS} ns
 */
function removeStallPIDs(ns) {
  /** @type {string[]} */
  const status_ids = ns.ls("home").filter(s => s.startsWith("status/") && s.endsWith(".json"))
  for (const status of status_ids) {
    const base = basename(status)
    const r = base.split('-')
    const pid = Number(r.at(-1).split('.')[0])
    if (!ns.getRunningScript(pid)) ns.rm(status, "home")
  }
}

/**
 * Orchestrator: distributes HWGW batches across purchased servers (pserv-*)
 * Assumes worker scripts accept (target, t0) and internally align via Date.now().
 * @param {NS} ns
 */
export async function main(ns) {
  ns.disableLog("ALL")

  const scripts = {
    hack: "/primitives/hack.js",
    grow: "/primitives/grow.js",
    weaken: "/primitives/weaken.js"
  }
  feedScript(scripts)

  const delayGap = 200
  const hackPercent = 0.08

  const workers = ns.getPurchasedServers().filter(s => ns.getServerMaxRam(s) > 0)
  workers.push(...scan_acquired(ns, "home"))

  // --- helpers ---
  const ram = {
    hack: ns.getScriptRam(scripts.hack),
    grow: ns.getScriptRam(scripts.grow),
    weaken: ns.getScriptRam(scripts.weaken)
  }

  async function ensureWorkersHaveScripts() {
    for (const w of workers) {
      await ns.scp([scripts.hack, scripts.grow, scripts.weaken], w)
    }
  }

  await ensureWorkersHaveScripts()


  while (true) {
    removeStallPIDs(ns)
    const targets = [pickBestTarget(ns)]

    for (const target of targets) {
      ns.print(`Cooking ${target}`)
      await prepare(ns, target, workers, ram)

      const plan = planThreads(ns, target, hackPercent)

      // quick capacity check (sum of all workers)
      const totalFree = workers.reduce((a, w) => a + freeRam(w), 0)
      if (totalRamNeed(plan, ram) > totalFree) { await ns.sleep(1000); continue }

      const time = Date.now()

      // fire jobs with spacing but same t0 for timestamp sync
      ns.print(`Dispatching hack on ${target}`)
      const hack_status = await dispatch(ns, target, workers, ram, time, {
        hackThreads: plan.hackThreads,
        growThreads: 0,
        weakenThreads1: 0,
        weakenThreads2: 0
      })
      await ns.sleep(delayGap)

      ns.print(`Dispatching weaken (stage 1) on ${target}`)
      const weaken1_status = await dispatch(ns, target, workers, ram, time, {
        hackThreads: 0,
        growThreads: 0,
        weakenThreads1: plan.weakenThreads1,
        weakenThreads2: 0
      })
      await ns.sleep(delayGap)

      ns.print(`Dispatching grow on ${target}`)
      const grow_status = await dispatch(ns, target, workers, ram, time, {
        hackThreads: 0,
        growThreads: plan.growThreads,
        weakenThreads1: 0,
        weakenThreads2: 0
      })
      await ns.sleep(delayGap)

      ns.print(`Dispatching weaken (stage 2) on ${target}`)
      const weaken2_status = await dispatch(ns, target, workers, ram, time, {
        hackThreads: 0,
        growThreads: 0,
        weakenThreads1: 0,
        weakenThreads2: plan.weakenThreads2
      })

      // if any phase failed to fully dispatch, skip quickly to next target
      if (!(hack_status && weaken1_status && grow_status && weaken2_status)) continue
    }

    await ns.sleep(500)
  }
}
