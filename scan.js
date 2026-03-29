
const SCHEMA = [
    ['target', 'home'],
    ['depth', 2],
    ['hackable', false],
    ['simplified', false]
]
const OPTIONS = []
SCHEMA.forEach((compartment) => {
  OPTIONS.push("--" + compartment[0])
})

/**
 * @param {string} potential
 * @param {string[]} data
 */
function fulfill(potential, data) {
  if (potential == "") return data
  const pots = []
  data.forEach((candidate) => {
    if (candidate.startsWith(potential)) pots.push(candidate)
  })
  return pots
}

/**
 * @param {AutocompleteData} data - context about the game, useful when autocompleting
 * @param {string[]} args - current arguments, not including "run script.js"
 * @returns {string[]} - the array of possible autocomplete options
 */
export function autocomplete(data, args) {
  const servers = data.servers;
  //return [`'${data.command}'`, `-'${data.command.at(-1)}'`]
  const last = args.at(-1)
  const second_last = args.at(-2)
  if (args.length == 0) {
    return OPTIONS;
  }
  if (data.command.at(-1) == ' ' && !OPTIONS.includes(last)) return OPTIONS
  var optcounter = {}
  args.forEach(arg => {
    if (OPTIONS.includes(arg)) {
      if (arg in optcounter) optcounter[arg]++;
      else optcounter[arg] = 1;
    }
  })

  switch (last) {
    case "--target":
      return [...servers];
    default: {
      if (last.startsWith('-')) {
        return [...fulfill(last, OPTIONS)]
      }
      if (second_last == '--target') {
        return [...fulfill(last, servers)]
      }
    }
  }
}

function yesno(arg) {
  return arg ? "YES" : "NO"
}

/**
 * @typedef ScanSchema
 * @prop hackable {boolean}
 * @prop simplified {boolean}
 */

/**
 * @param {string} ram
 * @param {string} hacklevel
 * @param {string} ports
 * @param {string} money
 */
function formatspec(ram, hacklevel, ports, money) {
  const rampadl = 8
  const hlpadl = 6
  const rampad = ' '.repeat(Math.max(rampadl - ram.length, 1))
  const hlpad = ' '.repeat(Math.max(hlpadl - hacklevel.length, 1))
  return `${ram}${rampad}|Lv. ${hlpad}${hacklevel}/${ports} |\$${money}`
}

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
 * @param {string} root
 * @param {ScanSchema} schema
 * @param {number} current_depth
 */
function tell(ns, target, root, schema, current_depth) {
  const padding = 54;
  var hacklevel = ns.getServerRequiredHackingLevel(target)
  var ports = ns.getServerNumPortsRequired(target)
  var pavail = getPortProbing(ns);
  const acquired = ns.hasRootAccess(target) ? "!" : ""
  const sroot = root != "home" ? `@${root}` : ""
  const base = `${'-'.repeat(Math.max(current_depth, 1))} ${target}${acquired} ${sroot}`
  const rpad = ' '.repeat(Math.max(padding - base.length, 1));
  if (!schema.hackable && !schema.simplified) {
    var ram = ns.formatRam(ns.getServerMaxRam(target), 0)
    var money = ns.formatNumber(ns.getServerMoneyAvailable(target))
    const fmt = formatspec(ram, hacklevel.toString(), ports.toString(), money)
    ns.tprint(`${base}${rpad} ${fmt}`)
  } else if (!schema.hackable && schema.simplified) {
    ns.tprint(`${base}`)
  } else {
    var ram = ns.formatRam(ns.getServerMaxRam(target), 0)
    var money = ns.formatNumber(ns.getServerMoneyAvailable(target))
    const fmt = formatspec(ram, hacklevel.toString(), ports.toString(), money)
    var chl = ns.getHackingLevel()
    if ((chl > hacklevel) && (!(acquired == "!")) && (pavail > ports)) {
      ns.tprint(`${base}${rpad} ${fmt}`)
    }
  }
}

/**
 * @param {NS} ns
 * @param {string} target
 * @param {number} current_depth
 * @param {ScanSchema} schema
 */
function scan(ns, target, current_depth, max_depth, schema) {
  if (current_depth > max_depth) {
    return
  }
  const data = ns.scan(target)
  const min_index = target == "home" ? 0 : 1
  //ns.tprint(`${target} -> ${data}`)
  if (data.length == 1) {
    //tell(ns, data[0], target, schema, current_depth)
    return
  }
  for (let i = min_index; i < data.length; i++) {
    tell(ns, data[i], target, schema, current_depth)
    if (i != (min_index - 1)) scan(ns, data[i], current_depth + 1, max_depth, schema)
  }
}

/** @param {NS} ns */
export async function main(ns) {
  const data = ns.flags(SCHEMA);

  var target = data['target']
  const depth = data['depth']
  if (!ns.serverExists(target)) {
    ns.tprint("Server not found!")
    return
  }

  scan(ns, target, 1, depth + 1, { hackable: data.hackable, simplified: data.simplified })
}