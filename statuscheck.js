import { scan } from "lib/status.js"

/** @param {NS} ns */
export async function main(ns) {
  const output = scan(ns)
  ns.tprint("\n"+output.join("\n"))
}