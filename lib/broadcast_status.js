/** Set worker's status
 * @param {NS} ns
 * @param {string} id
 * @param {string} target
 * @param {string} action
 * @param {number} ts
 * @param {number} [threads=0]
 */
export function setStatus(ns, target, action, ts, threads = 0) {
  const host = ns.getHostname()
  const pid = ns.pid
  if (host == "home") return;

  const id = `${host}-${pid}`
  const file = `/status/${id}.json`
  const thread = threads || ns.self().threads
  const status = {id, host, pid, target, action, ts, thread}

  ns.write(file, JSON.stringify(status), "w")
  return ns.scp(file, "home", host)
}

/** Set worker's status
 * @param {NS} ns
 * @param {string} id
 * @param {string} target
 * @param {string} action
 * @param {number} ts
 * @param {number} [threads=0]
 */
export function setStatusv2(ns, host, target, action, ts, threads = 0) {
  if (target == 'home') return;

  const id = target
  const file = `/status/${host}-${ns.pid}.json`
  const thread = threads
  const status = {id, host, pid: ns.pid, target, action, ts, thread}
  //ns.print(status)
  ns.write(file, JSON.stringify(status), "w")
}