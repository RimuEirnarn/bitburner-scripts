import { acquire, copyPrimitives } from "lib/hack.js"

const SCHEMA = [
  ["target", ""],
  ["method", "analyze"],
  ["help", false],
  ["disable_log", false],
  ["who", ""],
  ["money_threshold", 1],
  ["use_default", false]
]
const METHODS = ["hack", "analyze", "stock", "attack"]
const OPTIONS = []
SCHEMA.forEach((compartment) => {
  OPTIONS.push("--" + compartment[0])
})

const HACK_SCRIPT = "/templates/hacking-template.js"
const STOCK_SCRIPT = "/templates/stock.js"
const ATTACK_SCRIPT = "/templates/attack.js"
const ATTACK_DEPLOYER = "/templates/attack-deployer.js"
const FLAGS = {
  disable_log: false,
  ns: null
}

function print(arg) {
  if (FLAGS.ns && !FLAGS.disable_log) FLAGS.ns.tprint(arg)
}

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

  const last = args.at(-1)
  const second_last = args.at(-2)
  //return [`'${data.command}'`, `"${data.command.at(-1)}"`, `!${last}`, `@${second_last}`, `+${OPTIONS}`]
  if (args.length == 0) {
    return OPTIONS;
  }
  if (data.command.at(-1) == ' ' && !OPTIONS.includes(last)) return OPTIONS // <-- FALSE

  switch (last) {
    case "--who":
    case "--target":
      return [...servers];
    case "--method":
      return METHODS
    default: {
      if (last.startsWith('-') || data.command.at(-1) == " ") {
        return [...fulfill(last, OPTIONS)]
      }
      if (["--target", "--who"].includes(last)) {
        return [...fulfill(last, servers)]
      }
      if (second_last == "--method") {
        return [...fulfill(last, METHODS)]
      }
    }
  }
}

function yesno(arg) {
  return arg ? "YES" : "NO"
}

/**
 * @param {NS} ns
 * @param {string} target
 * @param {string} script
 * @param {number} threads
 * @param {string[]} args
 */
function deploy(ns, target, script, threads = -1, args = []) {
  print(`Completed acquiring ${target}.`)
  if (ns.scp(script, target, "home")) {
    print(`[${target}] '${script}' template is installed.`)
  } else {
    print(`[${target}] '${script}' was not installed, aborting`)
    return
  }
  var server_size = ns.getServerMaxRam(target) - ns.getServerUsedRam(target)
  var script_size = ns.getScriptRam(script, target)
  if (threads <= 0) {
    var avail_thread = Math.floor(server_size / script_size)
    if (avail_thread == Infinity) {
      avail_thread = 1
    }
  } else {
    avail_thread = threads
  }

  if (ns.getServerMaxRam(target) == 0) {
    print("Cannot deploy, Max RAM is effectively zero.")
    return;
  }

  print(`Targeted ${target}`)
  ns.exec(script, target, { threads: avail_thread > 0 ? avail_thread : 1 }, ...args)
}

/**
 * @param {NS} ns
 * @param {Server} server
 */
function analyze(ns, server) {
  var target = server.hostname
  var server_money = server.moneyMax
  var server_availmoney = server.moneyAvailable
  var server_ram = server.maxRam
  var server_usedram = server.ramUsed
  var server_growrate = server.serverGrowth
  var server_minsec = server.minDifficulty
  var server_sec = server.hackDifficulty
  var server_basesec = server.baseDifficulty
  var server_numport = server.numOpenPortsRequired
  var server_rhl = server.requiredHackingSkill
  var server_backdoor = server.backdoorInstalled
  var server_cpu = server.cpuCores
  var server_ftp = server.ftpPortOpen
  var server_http = server.httpPortOpen
  var server_smtp = server.smtpPortOpen
  var server_ssh = server.sshPortOpen
  var server_sql = server.sqlPortOpen
  var server_isadmin = server.hasAdminRights
  var server_ip = server.ip
  var server_connected = server.isConnectedTo
  var server_ht = ns.getHackTime(target)
  var server_wt = ns.getWeakenTime(target)
  var server_gt = ns.getGrowTime(target)
  ns.tprint(`
on ${target} @ ${server_ip}:
\tServer CPU           : ${server_cpu}
\tServer Money         : ${ns.formatNumber(server_money)} @ ${ns.formatPercent(server_availmoney / server_money)} [${ns.formatPercent(server_growrate / 100)}]
\tServer RAM           : ${ns.formatRam(server_ram)} @ ${ns.formatPercent(server_usedram / server_ram)}
\tServer Security      : ${ns.formatNumber(server_sec)} [min=${ns.formatNumber(server_minsec)}] [base=${ns.formatNumber(server_basesec)}]
\tServer hacking level : ${ns.formatNumber(server_rhl, undefined, undefined, true)}
\tServer Backdoor      : ${yesno(server_backdoor)} 
\tServer Connected     : ${yesno(server_connected)}
\tServer Is Admin      : ${yesno(server_isadmin)}
\tServer Rate:
\t\t- Hack: ${ns.tFormat(server_ht, 2)}
\t\t- Grow: ${ns.tFormat(server_gt, 2)}
\t\t- Weak: ${ns.tFormat(server_wt, 2)}
\tPorts (${ns.formatNumber(server_numport, undefined, undefined, true)}):
\t\t- HTTP: ${yesno(server_http)}
\t\t- SMTP: ${yesno(server_smtp)}
\t\t- SQL : ${yesno(server_sql)}
\t\t- FTP : ${yesno(server_ftp)}
\t\t- SSH : ${yesno(server_ssh)}
`)
}


/**
 * @param {NS} ns
 */
function hack(ns, target) {
  const exclusion = JSON.parse(ns.read("data/exclude.json"))
  if (exclusion.servers.includes(target)) {
    print(`Exclude list includes ${target}, aborting`)
    return
  }
  const server_money = ns.getServerMaxMoney(target)
  const server_availmoney = ns.getServerMoneyAvailable(target)
  var npercent = "???%";

  try {
    npercent = ns.formatPercent(server_availmoney / server_money)
  } catch (e) { }

  print(`${target} has ${ns.formatNumber(server_money)}, at ${npercent} availability`)
  if (server_money == 0) {
    print(`[${target}] Max return is 0, aborting.`)
    return;
  }

  acquire(ns, target)
  deploy(ns, target, HACK_SCRIPT)
}

/**
 * @param {NS} ns
 * @param {string} target
 * @param {string} who
 * @param {boolean} use_default
 */
function attack(ns, target, who, money_threshold = 1, use_default = false) {
  if (!who) {
    print("Cannot attack on unknown target")
    return
  }
  const exclusion = JSON.parse(ns.read("data/exclude.json"))
  if (exclusion.servers.includes(target) || exclusion.servers.includes(who)) {
    print(`Exclude list includes ${target} targeting ${who}, aborting`)
    return
  }
  const max_ram = ns.getServerMaxRam(target)
  const script_size_deply = ns.getScriptRam(ATTACK_DEPLOYER)

  if (max_ram == 0) {
    print(`Excluding a server with 0 RAM`)
    return
  }
  const mt = Math.max(Math.min(money_threshold, 1), 0.01)

  acquire(ns, target)
  copyPrimitives(ns, target, ["/primitives/share.js"])
  ns.scp("/lib/broadcast_status.js", target, "home")
  if (max_ram > (script_size_deply + 2 * 3) && !use_default) {
    ns.scp(['lib/orchestrator.js', 'lib/hack.js'], target, "home")
    deploy(ns, target, ATTACK_DEPLOYER, 1, [who, mt])
  } else {
    const script_size = ns.getScriptRam(ATTACK_SCRIPT)
    const threads = Math.floor((max_ram - ns.getServerUsedRam(target)) / script_size)
    deploy(ns, target, ATTACK_SCRIPT, threads, [who, mt])
  }
}

/**
 * @param {NS} ns
 */
function help(ns) {
  ns.tprint(`Target --- Flag, scan, and attack a server
Arguments:
  - target         : string    -- Target hostname
  - method         : string    -- Action method (hack, analyze, stock, attack)
  - who            : string?   -- (used by attack) target's attack target
  - money_threshold: number?   -- (used by attack) target's minimum money to hack (money%)
  - use_default    : boolean?  -- (used by attack) whether this script will use non-orchestrator script
`)
}

/**
 * @param {NS} ns
 * @param {string} target
 */
function stock(ns, target) {
  const max = ns.getServerMaxMoney(target)
  if (max == 0) {
    print("Max money is 0, aborting.")
    return
  }
  acquire(ns, target)
  ns.scp(["/lib/hack.js", "/lib/orchestrator.js"], target, "home")
  deploy(ns, target, STOCK_SCRIPT)
}

/** @param {NS} ns */
export async function main(ns) {
  const flags = ns.flags(SCHEMA)

  const target = flags.target
  const method = flags.method
  const who = flags.who
  const money_threshold = flags.money_threshold
  const use_default = flags.use_default
  FLAGS.disable_log = flags.disable_log
  FLAGS.ns = ns

  if (target == "") {
    ns.tprint("Required target to be set");
    return
  }
  const server = ns.getServer(target)

  if (flags.help) {
    help(ns)
    return
  }

  switch (method) {
    case "analyze":
      analyze(ns, server);
      return;
    case "hack":
      hack(ns, target);
      return;
    case "stock":
      stock(ns, target);
      return;
    case "attack":
      attack(ns, target, who, money_threshold, use_default);
      return;
    default:
      ns.tprint(`Unknown method ${method}`)
      return
  }
}