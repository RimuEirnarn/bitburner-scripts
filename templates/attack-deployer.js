import { planThreads, dispatch, prepare, freeRam, totalRamNeed, feedScript } from "lib/orchestrator.js"
import { setStatus } from "lib/broadcast_status.js"

const scripts = {
  weaken: "/primitives/weaken.js",
  hack: "/primitives/hack.js",
  grow: "/primitives/grow.js"
}

function supressLog(ns, logger) {
  logger.forEach(ns.disableLog)
}

/** compute cost
 * @param {NS} ns
 * @param {string} hostname
 * @param {number} size
 * @param {number} comparedTo
 */
function computeThreads(ns, hostname, size, comparedTo = 999999999) {
  return Math.min(Math.floor(freeRam(ns, hostname) / size), comparedTo)
}

/** Runs an deployable script
 * @param {NS} ns
 * @param {string} hostname
 * @param {string} target
 */
async function deployable(ns, hostname, target, amp = 1) {
  const workers = [hostname]
  // prepare
  const ram = {
    hack: ns.getScriptRam(scripts.hack),
    weaken: ns.getScriptRam(scripts.weaken),
    grow: ns.getScriptRam(scripts.grow)
  }


  while (true) {
    setStatus(ns, target, "prepare", Date.now())
    await prepare(ns, target, workers, ram, amp)
    const plan = planThreads(ns, target, amp)

    // quick capacity check (sum of all workers)
    const totalFree = freeRam(ns, hostname)
    const plannedRam = totalRamNeed(plan, ram)
    ns.print(`Total RAM needed is ${ns.formatRam(totalRamNeed(plan, ram))}`)
    if (plannedRam > totalFree) {
      ns.print("May continue, expect some inefficiency.")
    }

    const time = Date.now()
    const delayGap = 200
    var threads;

    // fire jobs with spacing but same t0 for timestamp sync
    ns.print(`Dispatching hack on ${target}`)
    threads = computeThreads(ns, hostname, ram.hack, plan.hackThreads)
    setStatus(ns, target, "hack", Date.now(), threads)
    const hack_status = await dispatch(ns, target, workers, ram, time, {
      hackThreads: plan.hackThreads,
      growThreads: 0,
      weakenThreads1: 0,
      weakenThreads2: 0
    })
    await ns.sleep(delayGap)

    ns.print(`Dispatching weaken (stage 1) on ${target}`)
    threads = computeThreads(ns, hostname, ram.hack, plan.weakenThreads1)
    setStatus(ns, target, "weaken", Date.now(), threads)
    const weaken1_status = await dispatch(ns, target, workers, ram, time, {
      hackThreads: 0,
      growThreads: 0,
      weakenThreads1: plan.weakenThreads1,
      weakenThreads2: 0
    })
    await ns.sleep(delayGap)

    ns.print(`Dispatching grow on ${target}`)
    threads = computeThreads(ns, hostname, ram.hack, plan.growThreads)
    setStatus(ns, target, "grow", Date.now(), threads)
    const grow_status = await dispatch(ns, target, workers, ram, time, {
      hackThreads: 0,
      growThreads: plan.growThreads,
      weakenThreads1: 0,
      weakenThreads2: 0
    })
    await ns.sleep(delayGap)

    ns.print(`Dispatching weaken (stage 2) on ${target}`)
    threads = computeThreads(ns, hostname, ram.hack, plan.weakenThreads2)
    setStatus(ns, target, "weaken", Date.now())
    const weaken2_status = await dispatch(ns, target, workers, ram, time, {
      hackThreads: 0,
      growThreads: 0,
      weakenThreads1: 0,
      weakenThreads2: plan.weakenThreads2
    })
    await ns.sleep(5000)

    // if any phase failed to fully dispatch, skip quickly to next target
    if (!(hack_status && weaken1_status && grow_status && weaken2_status)) { await ns.sleep(1000); continue }
  }
}

/** @param {NS} ns */
export async function main(ns) {
  feedScript(scripts)
  const logs = ["getServerSecurityLevel", "getServerMoneyAvailable", "getServerMaxMoney", "getServerMinSecurityLevel", 'getScriptRam', 'getServerUsedRam', 'getServerMaxRam', 'sleep']
  supressLog(ns, logs)
  const [target, amountP] = ns.args
  const amp = Math.max(Math.min(Number(amountP) || 1, 1), 0.1)

  if (!target) return;

  await deployable(ns, ns.getHostname(), target, amp)
}