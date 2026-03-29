/**
 * @param {NS} ns
 * @param {string} target
 * @param {number} current_depth
 * @returns {string[]}
 */
function scan(ns, target, current_depth) {
  var ret = []
  const data = ns.scan(target)
  const min_index = target == "home" ? 0 : 1
  for (let i = min_index; i < data.length; i++) {
    var script_run = ns.scriptRunning('hacking-template.js', data[i])
    var chl = ns.getHackingLevel()
    var hacklevel = ns.getServerRequiredHackingLevel(data[i])
    if ((chl >= hacklevel) && (!ns.hasRootAccess(data[i]))) {
      ret.push(data[i]);
    }
    ret.push(...scan(ns, data[i], current_depth + 1))
  }
  return ret
}

/** @param {NS} ns */
async function nuke(ns) {
  var ports = 0
  const scripts = []
  const root = 'home'
  const targets = scan(ns, root, 0)
  ns.print(`Scanning acquirable targets, found ${targets.length}`)
  
  if (ns.fileExists("BruteSSH.exe")) {ports++; scripts.push((target) => ns.brutessh(target))};
  if (ns.fileExists("FTPCrack.exe")) {ports++; scripts.push((target) => ns.ftpcrack(target))};
  if (ns.fileExists("relaySMTP.exe")) {ports++; scripts.push((target) => ns.relaysmtp(target))};
  if (ns.fileExists("HTTPWorm.exe")) {ports++; scripts.push((target) => ns.httpworm(target))};
  if (ns.fileExists("SQLInject.exe")) {ports++; scripts.push((target) => ns.sqlinject(target))};

  
  targets.forEach(target => {
    const portReq = ns.getServerNumPortsRequired(target)
    const can = ports >= portReq
    ns.print(`Trying to acquire ${target}... ${can ? "Acquired" : "Fail"} (${ports}/${portReq})`)
    if (!can) return;
    scripts.forEach(fn => fn(target))
    ns.nuke(target)
  })
}

/** @param {NS} ns */
export async function main(ns) {
  ns.disableLog("ALL")
  while (true) {
    ns.clearLog()
    await nuke(ns)
    await ns.sleep(5000)
  }
}