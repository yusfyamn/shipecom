import assert from "node:assert/strict"
import { test } from "node:test"
import { once } from "node:events"
import { createServer } from "node:net"
import { checkVersion, choosePort, host } from "./dev-tools.mjs"

test("minimum versions compare numerically", () => {
  assert.equal(checkVersion("22.23.3", "22.23.4"), false)
  assert.equal(checkVersion("22.23.4", "22.23.4"), true)
  assert.equal(checkVersion("24.1.0", "22.23.4"), true)
})

test("busy and reserved ports get distinct alternatives", async t => {
  const server = createServer().listen(0, host)
  t.after(() => server.close())
  await once(server, "listening")
  const port = server.address().port
  const used = new Set()
  const first = await choosePort(port, used)
  assert.notEqual(first, port)
  assert.notEqual(await choosePort(first, used), first)
  await assert.rejects(choosePort("bad"), { code: "INVALID_PORT" })
})
