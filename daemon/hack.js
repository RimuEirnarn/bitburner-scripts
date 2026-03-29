import { scan_acquired, scan, pickBestTarget } from "lib/hack.js"
import { planThreads, totalRamNeed, getTargets } from "lib/orchestrator.js"
import { getAvailableRam, formatDate } from "lib/utils.js"
import { basename } from "lib/os.js"

const BASE_SLEEP = 30
const ram = {
  weaken: 1.75,
  hack: 1.75,
  grow: 1.75
}

/**
 * @param {NS} ns
 * @param {string} host
 * @param {string} candidate
 * @param {number} moneyPercent
 * @returns {boolean}
 */
function eligible(ns, host, candidate, moneyPercent) {
  const script_ram = ns.getScriptRam("templates/attack-deployer.js")
  const server_ram = ns.getServerMaxRam(host)
  const pram = ram.hack
  const planned = planThreads(ns, candidate, moneyPercent)
  return server_ram > (script_ram + (pram * 4) + 4)
}

/**
 * @param {NS} ns
 */
function killStale(ns, old_target) {
  for (const target of getTargets(ns)) {
    const pids = ns.ps(target).filter(process => process.filename.includes("attack"))
    for (const process of pids) {
      if (process.args[0] == old_target) { ns.killall(target); break }
    }
  }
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

/** @param {NS} ns */
export async function main(ns) {
  ns.disableLog("ALL")
  const root = 'home'
  const exclude = JSON.parse(ns.read("/data/exclude.json")).servers
  var best = pickBestTarget(ns)
  var previous_best = best
  const moneyPercent = 0.3
  const targetscript_ram = ns.getScriptRam("scripts/target.js")
  ns.print(`Eligibility for deployer: ${ns.formatRam(totalRamNeed(planThreads(ns, best, moneyPercent), ram))}`)

  while (true) {
    // best = pickBestTarget(ns)
    // while (exclude.includes(best)) {
    //   best = pickBestTarget(ns)
    //   await ns.sleep(1000)
    // }
    ns.clearLog()
    ns.print(`${formatDate(Date.now())} Started new cycle`)
    // if (best != previous_best) {
    //   ns.print(`Killing scripts in favor of ${best} (previous was ${previous_best})`)
    //   killStale(ns, previous_best)
    //   previous_best = best
    // }

    removeStallPIDs(ns)
    const targets = scan(ns, root, 0)
    targets.push(...scan_acquired(ns, root).filter(
      (e) => !targets.includes(e) && (ns.getServerMaxRam(e) != 0) && (ns.getServerMaxMoney(e) != 0) && !exclude.includes(e)
    ))
    for (const target of targets) {
      const is_running1 = ns.scriptRunning("/templates/attack.js", target)
      const is_running2 = ns.scriptRunning("/templates/attack-deployer.js", target)
      const eligibility = eligible(ns, target, best, moneyPercent)
      if (exclude.includes(target)) continue;
      if (!is_running1 && !is_running2) {
        while (targetscript_ram > getAvailableRam(ns)) {
          await ns.sleep(100)
        }
        ns.run("/scripts/target.js", {}, ...[
          '--target', target,
          '--method', 'attack', '--disable_log',
          "--who", best,
          "--money_threshold", moneyPercent,
          eligibility ? "" : "--use_default"])
        ns.print(`Acquiring ${target} to attack ${best}`)
      }
    }
    await ns.sleep(BASE_SLEEP * 1000)
  }
}