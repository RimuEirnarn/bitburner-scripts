export function autocomplete(data, args) {
  return data.servers
}

/** @param {NS} ns */
export async function main(ns) {
  const target = ns.args.length == 1 ? ns.args[0] : "n00dles"
  const growtime = ns.getGrowTime(target)
  const weaktime = ns.getWeakenTime(target)
  const hacktime = ns.getHackTime(target)
  const timed = [growtime, weaktime, hacktime]
  timed.sort((a, b) => b - a)
  const batch = timed[0] + 

  ns.tprint(`
Time: ${ns.tFormat(growtime, 2)} (grow) ${ns.tFormat(weaktime, 2)} (weaken) ${ns.tFormat(hacktime, 2)}
Total: ${ns.tFormat(growtime+weaktime+hacktime, 2)}
Batch time: `)
}