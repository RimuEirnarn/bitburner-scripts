const PRIMITIVES = [
  "/primitives/hack.js",
  "/primitives/weaken.js",
  "/primitives/grow.js",
  "/primitives/share.js"
]

/**
 * @param {NS} ns
 */
function getPortProbing(ns) {
  var counter = 0;
  if (ns.fileExists("BruteSSH.exe")) counter++;
  if (ns.fileExists("FTPCrack.exe")) counter++;
  if (ns.fileExists("relaySMTP.exe")) counter++;
  if (ns.fileExists("HTTPWorm.exe")) counter++;
  if (ns.fileExists("SQLInject.exe")) counter++;
  return counter
}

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
  const avail_ports = getPortProbing(ns)
  for (let i = min_index; i < data.length; i++) {
    var chl = ns.getHackingLevel()
    var hacklevel = ns.getServerRequiredHackingLevel(data[i])
    var ports = ns.getServerNumPortsRequired(data[i])
    if ((chl >= hacklevel) && (!ns.hasRootAccess(data[i])) && (avail_ports >= ports)) {
      if ((ns.getServerMaxMoney(data[i]) == 0) || (ns.getServerMaxRam(data[i]) == 0)) 1 + 1;
      else ret.push(data[i]);
    }
    ret.push(...scan(ns, data[i], current_depth + 1))
  }
  return ret
}

/**
 * @param {NS} ns
 * @param {string} target
 * @param {number} current_depth
 * @returns {string[]}
 */
function scan_acquired(ns, target, current_depth = 0) {
  var ret = []
  const data = ns.scan(target)
  const min_index = target == "home" ? 0 : 1
  const avail_ports = getPortProbing(ns)
  for (let i = min_index; i < data.length; i++) {
    var chl = ns.getHackingLevel()
    var hacklevel = ns.getServerRequiredHackingLevel(data[i])
    var ports = ns.getServerNumPortsRequired(data[i])
    if ((chl >= hacklevel) && ns.hasRootAccess(data[i]) && (avail_ports >= ports)) {
      if (ns.getServerMaxMoney(data[i]) == 0) 1 + 1;
      else ret.push(data[i]);
    }
    ret.push(...scan_acquired(ns, data[i], current_depth + 1))
  }
  return ret
}

/**
 * Scans all servers
 * @param {NS} ns
 * @param {string} target
 */
function scan_all(ns, target) {
  var ret = []
  const data = ns.scan(target)
  const min_index = target == 'home' ? 0 : 1
  for (let i = min_index; i < data.length; i++) {
    ret.push(data[i])
    ret.push(...scan_all(ns, data[i]))
  }
  return ret
}

/**
 * @param {NS} ns
 * @param {string} target
 */
function acquire(ns, target) {
  if (ns.fileExists("BruteSSH.exe", 'home')) ns.brutessh(target);
  if (ns.fileExists("FTPCrack.exe", 'home')) ns.ftpcrack(target);
  if (ns.fileExists("relaySMTP.exe", 'home')) ns.relaysmtp(target);
  if (ns.fileExists("HTTPWorm.exe", 'home')) ns.httpworm(target);
  if (ns.fileExists("SQLInject.exe", 'home')) ns.sqlinject(target);

  return ns.nuke(target)
}

/** Select best candidate for botnet attack, either from full scan or from selected candidates
 * @param {NS} ns
 * @param {string[]?} targets
 */
function pickBestTarget(ns, targets = []) {
  const exclude_list = JSON.parse(ns.read("data/exclude.json") || '{"servers": []}').servers
  const servers = scan_all(ns, "home").filter(s => !exclude_list.includes(s));

  let best = "n00dles";
  let bestScore = 0;

  for (const s of servers) {
    if (s == "home" || s.startsWith("rimu-")) continue;
    if (!ns.hasRootAccess(s)) continue;

    const maxMoney = ns.getServerMaxMoney(s);
    const growth = ns.getServerGrowth(s);
    const minSec = ns.getServerMinSecurityLevel(s);

    if (maxMoney <= 0) continue;

    const score = maxMoney * growth / minSec;
    //ns.tprint(`${s}: ${ns.formatNumber(score)} ${ns.formatNumber(bestScore)} ${score > bestScore}`)

    if (score > bestScore) {
      bestScore = score;
      best = s;
    }
  }

  return best;
}

/**
 * Copy primitive scripts to target
 * @param {NS} ns
 * @param {string} target
 * @param {string[]?} except Exception to some primitives, must be path name to script
 */
function copyPrimitives(ns, target, except = []) {
  const files = PRIMITIVES.filter(file => !except.includes(file))
  ns.scp(files, target, "home")
}

export { getPortProbing, scan, scan_acquired, scan_all, acquire, copyPrimitives, pickBestTarget }