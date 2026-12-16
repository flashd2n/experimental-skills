import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

import { syncBuiltinESMExports } from 'node:module'
import timers from 'node:timers/promises'

// No real network calls or propagation waits.
timers.setTimeout = () => Promise.resolve()
syncBuiltinESMExports()
globalThis.fetch = async (input, options) => {
  const url = new URL(input)
  const data = JSON.parse(readFileSync(process.env.MOCK_REMOTE))
  if (url.host === 'api.netlify.com') {
    assert.equal(options.redirect, 'error')
    if (options.headers.Authorization !== 'Bearer fake-credential-for-tests')
      return new Response(null, { status: 401 })
    if (url.pathname === '/api/v1/accounts') return Response.json(data.teams)
    assert(url.pathname.startsWith('/api/v1/sites/'))
    return Response.json(data.sites[url.pathname.split('/').pop()])
  }
  assert(!options.headers)
  assert.equal(url.protocol, 'https:')
  const site = Object.values(data.sites).find((s) => s.name + '.netlify.app' === url.host)
  if (data.private) return new Response('<html>Log in</html>')
  if (data.stale && url.pathname.includes('demo-version-')) return new Response('stale')
  const body = site.files[url.pathname === '/' ? '/index.html' : url.pathname]
  return new Response(body, { status: body ? 200 : 404 })
}
