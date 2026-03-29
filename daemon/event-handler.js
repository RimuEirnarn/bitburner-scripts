/**
 * @typedef ConfigSchema
 * @prop {Object.<string, string[]>} listeners To be precise, this is [attribute]: [script] handlers
 * @prop {Object.<string, number>} interval Event intervals
 */

const BASE_SLEEP = 10 // second
/**
 * @typedef Store
 * @prop {ConfigSchema} config
 */

/** @type {Store} */
const store = {
  config: {}
}

/** 
 * Prepare calls to multiple scripts
 * @param {NS} ns
 * @param {string[]} scripts
 * @returns {() => null}
*/
function prepare(ns, scripts) {
  return () => scripts.forEach(script => ns.run(script))
}

/** @param {NS} ns */
export async function main(ns) {
  /** @type {number[]} */
  const interval_store = []
  /** @type {ConfigSchema} */
  var config = JSON.parse(ns.read("data/event-handler.config.json"))
  store.config = config;
  for (const key in config.interval) {
    const timer = Object.hasOwn(config.interval, key) ? config.interval[key] : -1
    const listeners = Object.hasOwn(config.listeners, key) ? config.listeners[key] : []
    if (listeners.length && timer != -1) {
      interval_store.push(setInterval(prepare(ns, listeners), timer))
    }
  }
  while (interval_store.length) {
    await ns.asleep(BASE_SLEEP * 1000)
  }
}