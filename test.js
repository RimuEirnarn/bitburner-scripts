import {schema, RefProcesses, RefScripts, RefServers, RefServersPublic, RefTexts, setNS, printf} from "lib/argcomplete_helper.js"

const SCHEMA = schema()
  .push("servers", "home", RefServers)
  .push("public", "home", RefServersPublic)
  .push('texts', "", RefTexts)
  .push("process", "", RefProcesses)
  .push('scripts', "", RefScripts)
  .push('random', false, null, true)
  .push('type', "abc", (_) => ['abc', 'def'])

/**
 * @param {AutocompleteData} data - context about the game, useful when autocompleting
 * @param {string[]} args - current arguments, not including "run script.js"
 * @returns {string[]} - the array of possible autocomplete options
 */
export function autocomplete(data, args) {
  //return [`'${data.command}'`, `+'${args.toString()}'`]
  const result = SCHEMA.loop(data, args)
  return result
}

/** @param {NS} ns */
export async function main(ns) {
  setNS(ns)
  // const flags = ns.flags(SCHEMA.build())
  //ns.tprint(flags)
  /** @type {AutocompleteData} */
  const mockrefs = {
    scripts: ['agus.js', 'bambang.js', 'agung.js'],
    txts: ['agus.txt', 'bambang.txt', 'agung.js'],
    processes: ['agus.js', 'bambang.js', 'agung.js'],
    servers: ['agus', 'bambang', 'agung', 'pserv-agung'],
    command: 'run test.js '+ns.args.join(" ")
  }
  ns.tprint(autocomplete(mockrefs, [...ns.args]))
}