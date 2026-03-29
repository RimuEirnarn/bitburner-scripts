import { scan, scan_acquired } from "lib/hack.js"
import { setStatusv2 } from "lib/broadcast_status.js"

/**
 * @typedef Scripts
 * @prop {string} hack
 * @prop {string} grow
 * @prop {string} weaken
 */

/** @type {Scripts} */
var scripts = {}

/**
 * @typedef Planner
 * @prop {number} hackThreads
 * @prop {number} growThreads
 * @prop {number} weakenThreads1
 * @prop {number} weakenThreads2
 */


/**
 * @typedef RAMSpec
 * @prop {number} hack
 * @prop {number} grow
 * @prop {number} weaken
 */

/** Feed NS into orchestrator library 
 * @param {NS} nsv
*/
function feed(nsv) {
  ns = nsv
}

/**
 * Feed scripts to library
 * @param {Scripts} script
 */
function feedScript(script) {
  scripts = script
}

/**
 * Prepare amount of threads of each jobs can have
 * @param {NS} ns
  * @param {string} target
  * @param {number} hackPercent
  * @returns {Planner}
*/
function planThreads(ns, target, hackPercent) {
  const maxMoney = ns.getServerMaxMoney(target)

  const hackThreads = Math.floor(ns.hackAnalyzeThreads(target, maxMoney * hackPercent))
  const growThreads = Math.ceil(ns.growthAnalyze(target, 1 / (1 - hackPercent)))

  const weakenThreads1 = Math.ceil((hackThreads * 0.002) / 0.05)
  const weakenThreads2 = Math.ceil((growThreads * 0.004) / 0.05)

  return { hackThreads, growThreads, weakenThreads1, weakenThreads2 }
}

/**
 * Compute free/available RAM from a host
 * @param {NS} ns
 * @param {string} host
 * @returns {number}
 */
function freeRam(ns, host) {
  return ns.getServerMaxRam(host) - ns.getServerUsedRam(host)
}

/**
 * @param {NS} ns
 */
function getTargets(ns) {
  const base = scan(ns, "home", 0)
  const extra = scan_acquired(ns, "home")
  return [...new Set([...base, ...extra])]
    .filter(s => ns.getServerMaxMoney(s) > 0)
    .sort((a, b) => ns.getServerMaxMoney(b) - ns.getServerMaxMoney(a))
}

/** Greedy spread of threads across workers
 * @param {NS} ns
 * @param {string} target
 * @param {string[]} workers
 * @param {RAMSpec} ram
 * @param {number} timestamp
 * @param {Planner} plan
 */
async function dispatch(ns, target, workers, ram, timestamp, plan) {
  /** Amount of threads */
  let remaining = {
    hack: plan.hackThreads,
    grow: plan.growThreads,
    w1: plan.weakenThreads1,
    w2: plan.weakenThreads2
  }

  // order matters: H -> W1 -> G -> W2 (keeps spacing consistent)
  const jobs = [
    { key: "hack", script: scripts.hack, ram: ram.hack },
    { key: "weaken1", script: scripts.weaken, ram: ram.weaken },
    { key: "grow", script: scripts.grow, ram: ram.grow },
    { key: "weaken2", script: scripts.weaken, ram: ram.weaken }
  ]

  for (const job of jobs) {
    for (const worker of workers) {
      if (remaining[job.key] <= 0) break
      const available_ram = freeRam(ns, worker)
      const average_threads_amount = Math.floor(available_ram / job.ram)
      if (average_threads_amount <= 0) { await ns.sleep(1000); continue }

      const threads_amount = Math.min(average_threads_amount, remaining[job.key])
      if (threads_amount > 0) {
        ns.exec(job.script, worker, threads_amount, target, timestamp)
        remaining[job.key] -= threads_amount
      }
    }
  }

  return (
    remaining.hack === 0 &&
    remaining.grow === 0 &&
    remaining.w1 === 0 &&
    remaining.w2 === 0
  )
}

/** Greedy spread of threads across workers
 * @param {NS} ns
 * @param {string} target
 * @param {string[]} workers
 * @param {RAMSpec} ram
 * @param {number} timestamp
 * @param {Planner} plan
 */
async function dispatchv2(ns, target, workers, ram, timestamp, plan) {
  /** Amount of threads */
  let remaining = {
    hack: plan.hackThreads,
    grow: plan.growThreads,
    w1: plan.weakenThreads1,
    w2: plan.weakenThreads2
  }

  // order matters: H -> W1 -> G -> W2 (keeps spacing consistent)
  const jobs = [
    { key: "hack", script: scripts.hack, ram: ram.hack },
    { key: "weaken1", script: scripts.weaken, ram: ram.weaken },
    { key: "grow", script: scripts.grow, ram: ram.grow },
    { key: "weaken2", script: scripts.weaken, ram: ram.weaken }
  ]

  for (const job of jobs) {
    for (const worker of workers) {
      if (remaining[job.key] <= 0) break
      const available_ram = freeRam(ns, worker)
      const average_threads_amount = Math.floor(available_ram / job.ram)
      if (average_threads_amount <= 0) { await ns.sleep(1000); continue }

      const threads_amount = Math.min(average_threads_amount, remaining[job.key])
      if (threads_amount > 0) {
        setStatusv2(ns, worker, target, job.key, Date.now(), threads_amount)
        ns.exec(job.script, worker, threads_amount, target, timestamp)
        remaining[job.key] -= threads_amount
      }
    }
  }

  return (
    remaining.hack === 0 &&
    remaining.grow === 0 &&
    remaining.w1 === 0 &&
    remaining.w2 === 0
  )
}

/**
 * Prepare/cook a server until well done
 * @param {NS} ns
 * @param {string} target
 * @param {string[]} workers
 * @param {RAMSpec} ram
 * @param {number?} moneyPercent
 */
async function prepare(ns, target, workers, ram, moneyPercent = 1) {
  while (true) {
    const security = ns.getServerSecurityLevel(target)
    const minimal_security = ns.getServerMinSecurityLevel(target)
    const money = ns.getServerMoneyAvailable(target)
    const maxMoney = ns.getServerMaxMoney(target)

    if (security > minimal_security + 1) {
      // fix security first
      for (const worker of workers) {
        const worker_threads = Math.floor(freeRam(ns, worker) / ram.weaken)
        if (worker_threads > 0) ns.exec(scripts.weaken, worker, worker_threads, target, Date.now())
      }
    } else if (money < maxMoney * moneyPercent) {
      // grow + counter weaken
      for (const worker of workers) {
        const free_thread = freeRam(ns, worker)

        const grow_thread = Math.floor(free_thread / (ram.grow + ram.weaken))
        if (grow_thread <= 0) { continue }

        const weaken_thread = Math.ceil((grow_thread * 0.004) / 0.05)

        ns.exec(scripts.grow, worker, grow_thread, target, Date.now())
        ns.exec(scripts.weaken, worker, weaken_thread, target, Date.now())
      }
    } else {
      break
    }
    await ns.sleep(3000)
  }
}

/**
 * Prepare/cook a server until well done
 * @param {NS} ns
 * @param {string} target
 * @param {string[]} workers
 * @param {RAMSpec} ram
 * @param {number?} moneyPercent
 */
async function preparev2(ns, target, workers, ram, moneyPercent = 1) {
  while (true) {
    const security = ns.getServerSecurityLevel(target)
    const minimal_security = ns.getServerMinSecurityLevel(target)
    const money = ns.getServerMoneyAvailable(target)
    const maxMoney = ns.getServerMaxMoney(target)

    if (security > minimal_security + 1) {
      // fix security first
      for (const worker of workers) {
        const worker_threads = Math.floor(freeRam(ns, worker) / ram.weaken)
        if (worker_threads > 0) {
          setStatusv2(ns, worker, target, "prepare1", Date.now(), worker_threads)
          ns.exec(scripts.weaken, worker, worker_threads, target, Date.now())
        }
      }
    } else if (money < maxMoney * moneyPercent) {
      // grow + counter weaken
      for (const worker of workers) {
        const free_thread = freeRam(ns, worker)

        const grow_thread = Math.floor(free_thread / (ram.grow + ram.weaken))
        if (grow_thread <= 0) { continue }

        const weaken_thread = Math.ceil((grow_thread * 0.004) / 0.05)
        setStatusv2(ns, worker, target, "prepare2", Date.now(), grow_thread + weaken_thread)
        ns.exec(scripts.grow, worker, grow_thread, target, Date.now())
        ns.exec(scripts.weaken, worker, weaken_thread, target, Date.now())
      }
    } else {
      break
    }
    await ns.sleep(3000)
  }
}

/**
 * Compute total ram needed
 * @param {Planner} plan
 * @param {RAMSpec} ram
 */
function totalRamNeed(plan, ram) {
    return (
      plan.hackThreads * ram.hack +
      plan.growThreads * ram.grow +
      (plan.weakenThreads1 + plan.weakenThreads2) * ram.weaken
    )
  }

export { planThreads, feed, feedScript, freeRam, getTargets, dispatch, dispatchv2, prepare, preparev2, totalRamNeed }