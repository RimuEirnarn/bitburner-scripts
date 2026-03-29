/** @param {NS} ns */
export async function main(ns) {
  var counter = 100_000_000_000;
  while (counter) {
    await ns.hack("n00dles")
    counter--;
  }
}