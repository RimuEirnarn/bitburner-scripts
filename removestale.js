import { basename } from "lib/os.js"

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
  removeStallPIDs(ns)
}