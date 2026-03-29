/**
 * Supress logs, takes multiple loggers
 * @param {NS} ns
 * @param {string[]} logger
 */
export function supressLog(ns, logger) {
  logger.forEach(ns.disableLog)
}

/**
 * Get available RAM of a server, when target is not passed, default to this host
 * @param {NS} ns
 * @param {string?} target
 * @returns {number}
 */
export function getAvailableRam(ns, target = null) {
  const host = target || ns.getHostname()
  const max_ram = ns.getServerMaxRam(host)
  const used_ram = ns.getServerUsedRam(host)
  return max_ram - used_ram
}

/** 
 * @param {number} s
 * @returns {string}
 */
export function formatDate(s) {
  const options = {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    second: "numeric",
    hour: "numeric",
    minute: "numeric",
    timeZone: "Asia/Jakarta",
    timeZoneName: "short",
    hour12: false
  };
  return new Date(s).toLocaleString("id-ID", options)
}