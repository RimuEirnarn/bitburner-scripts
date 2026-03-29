import { basename, splitext } from "/lib/os.js"

const globals = {
  boottime: 0,
  exclude: []
}

/**
 * @param {NS} ns
 */
function start_daemon(ns) {
  const daemons = ns.ls('home', "daemon/")
  for (const daemon of daemons) {
    const name = splitext(basename(daemon))[0]
    if (globals.exclude.includes(basename(daemon))) continue;
    ns.tprint(`[START] Starting ${name} service...`)
    if (!ns.scriptRunning(daemon, "home")) {
      const start = performance.now()
      const code = ns.run(daemon)
      const end = performance.now()
      globals.boottime += end - start
      if (code != 0) ns.tprint(`[OK   ] Started ${name} (PID ${code})`)
      else ns.tprint(`[ERR  ] ${name} crashed`)
    } else {
      ns.tprint(`[SKIP ] ${name} already runs`)
    }
  }
}

/**
 * @param {NS} ns
 */
function start_event(ns) {
  ns.tprint("[START] Starting event handling service")
  if (!ns.scriptRunning("/daemon/event-handler.js", 'home')) {
    const code = ns.run("/daemon/event-handler.js")
    if (code != 0) ns.tprint("[OK   ] Started event handling service")
    else ns.tprint("[ERR  ] Event handler cannot be started")
  } else {
    ns.tprint("[SKIP ] Event handler already runs")
  }
}

/** @param {NS} ns */
export async function main(ns) {
  const target = 'home'
  if (ns.getHostname() != target) throw new Error("Not home")
  globals.exclude = JSON.parse(ns.read("/data/daemon.exclude.json"))
  start_daemon(ns)
  //start_event(ns)

  ns.tprint(`BOOT COMPLETED [${(globals.boottime / 1000).toFixed(2)} seconds]`)
}