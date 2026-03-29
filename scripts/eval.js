
/** @param {NS} ns */
export async function main(ns) {
  const command = ns.args.join(" ")
  ns.tprint(eval(command))
}