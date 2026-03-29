/** @param {NS} ns */
export async function main(ns) {
  const data = await fetch("https://rimueirnarn.pythonanywhere.com/api/revision")
  await data.json().
    then((resp) => ns.tprint(resp))
    .catch((e) => ns.tprint(e))
}