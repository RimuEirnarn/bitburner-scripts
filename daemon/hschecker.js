import { formatDate } from "lib/utils.js"

/** @typedef StatusInfo
 * @prop {string} id
 * @prop {string} host
 * @prop {number} pid
 * @prop {string} target
 * @prop {string} action
 * @prop {number} thread
 * @prop {string} ts
 */

/** @returns {string} */
function pad(s, max = 20) {
  return String(s).padEnd(max)
}

/**
 * @param {StatusInfo} s
 */
function formatStatus(s) {
  return `${pad(s.pid, 6)} ${s.host.padEnd(20)} ${s.target.padEnd(20)} ${String(s.thread).padEnd(8)} ${s.action.padEnd(8)} ${formatDate(s.ts).padEnd(40)}`
}

/** @param {NS} ns */
export async function main(ns) {
  ns.disableLog("ALL")
  while (true) {
    ns.clearLog()
    const status_ids = ns.ls("home").filter(s => s.startsWith("status/") && s.endsWith(".json"))
    const output = [`${"PID".padEnd(6)} ${"HOST".padEnd(20)} ${"TARGET".padEnd(20)} ${"THREADS".padEnd(8)} ${"ACTION".padEnd(8)} ${"DATE".padEnd(40)}`]
    const datas = status_ids.map((status) => JSON.parse(ns.read(status))).sort((a, b) => { b.pid - a.pid })
    for (const data of datas) {
      output.push(formatStatus(data))
    }
    ns.print("\n" + output.join('\n'))
    await ns.sleep(5000)
  }
}