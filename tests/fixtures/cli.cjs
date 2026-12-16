// Runs as a child of the deployment helper with a fresh HOME for each invocation.
const fs = require('node:fs')
const assert = require('node:assert/strict')
const path = require('node:path')
const args = process.argv.slice(2)
const opt = (key) => args[args.indexOf(key) + 1]
const remote = path.join(__dirname, 'remote.json')
const data = JSON.parse(fs.readFileSync(remote))
assert.equal(process.env.NETLIFY_AUTH_TOKEN, 'fake-credential-for-tests')
assert.equal(process.env.NETLIFY_SITE_ID, undefined)
assert.equal(process.env.HOME, process.cwd())
assert(!args.join(' ').includes(process.env.NETLIFY_AUTH_TOKEN))
assert(args.includes('--json'))
data.calls.push(args[0])
let result
if (args[0] === 'sites:create') {
  assert(args.includes('--disable-linking'))
  assert.equal(opt('--account-slug'), 'team')
  const id = 'site-' + data.calls.length
  result = data.sites[id] = { id, name: opt('--name'), account_id: 'account', account_slug: 'team' }
} else {
  assert.equal(args[0], 'deploy')
  assert(args.includes('--no-build') && args.includes('--prod'))
  const site = data.sites[opt('--site')]
  const dir = opt('--dir')
  assert.equal(path.dirname(dir), process.cwd())
  data.work = process.cwd()
  if (!data.failUpload) {
    site.files = {}
    for (const file of fs.readdirSync(dir)) {
      site.files['/' + file] = fs.readFileSync(path.join(dir, file), 'utf8')
      assert(!site.files['/' + file].includes(process.env.NETLIFY_AUTH_TOKEN))
    }
    site.published_deploy = { id: 'deploy-' + data.calls.length }
    result = {
      site_id: site.id,
      deploy_id: site.published_deploy.id,
      url: 'https://' + site.name + '.netlify.app',
    }
  }
}
fs.writeFileSync(remote, JSON.stringify(data))
if (data.loseResponse === args[0] || !result) {
  console.error(process.env.NETLIFY_AUTH_TOKEN)
  process.exit(1)
}
console.log(JSON.stringify(result))
