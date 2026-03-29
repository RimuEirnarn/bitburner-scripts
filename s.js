import {basename} from "lib/os.js"

/** @param {NS} ns */
export async function main(ns) {
  const status_ids = ns.ls("home").filter(s => s.startsWith("status/") && s.endsWith(".json"))
  for (const status of status_ids) {
    const base = basename(status)
    const r = base.split('-')
    const name = r.slice(0, -1).join('-')
    const pid = Number(r.at(-1).split('.')[0])
    ns.tprint(`${name} - ${pid}`)
  }
}