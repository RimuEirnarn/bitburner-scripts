const BASE_SLEEP = 120

/**
 * @param {NS} ns
 * @param {string} path
 * @param {any} defaults
 */
function read_or(ns, path, defaults) {
  try {
    return JSON.parse(ns.read(path))
  } catch (_) {
    return defaults
  }
}

/** @param {NS} ns */
export async function main(ns) {
  ns.disableLog("getScriptRam")
  ns.disableLog("getRunningScript")
  ns.disableLog("sleep")
  ns.disableLog("run")
  var targets = ["omnitek", "blade"]
  const DEFAULT = [...targets]
  const MAX_RAM = 16384
  const script_path = "/templates/stock.js"
  const config_path = "/data/stock-daemon.json"
  const script_size = ns.getScriptRam(script_path)
  const avg_thread = Math.floor(Math.floor(MAX_RAM / script_size) / targets.length)
  const runtime = {}

  while (true) {
    targets = read_or(ns, config_path, DEFAULT)
    targets.forEach(target => {
      if (target in runtime) {
        if (ns.getRunningScript(runtime[target])) {
          return
        }
      }
      const pid = ns.run(script_path, avg_thread, target)
      ns.print(`Growing ${target} (${pid})`)
      if (pid) runtime[target] = pid
    })
    await ns.sleep(BASE_SLEEP * 1000)
  }
}