/**
 * Returns basename of a path
 * @param {string} path
 * @returns {string}
 */
function basename(path) {
  return path.split('/').at(-1)
}

/**
 * Returns filename and its extension
 * @param {string} path
 * @returns {string[]}
 */
function splitext(path) {
  const last_dot = path.lastIndexOf('.')
  if (last_dot == -1) return [path, '']
  return [path.slice(0, last_dot), path.slice(last_dot)]
}

export { basename, splitext }