import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const token = 'fake-credential-for-tests'
const script = resolve(import.meta.dirname, '../skills/deploy-web-app/scripts/deploy.mjs')
const fixture = (file) => join(import.meta.dirname, 'fixtures', file)
function setup(t) {
  const home = mkdtempSync(join(tmpdir(), 'demo-test-'))
  t.after(() => rmSync(home, { recursive: true, force: true }))
  const cli = join(home, '.cache/deploy-web-app/cli-27.29.0/node_modules/netlify-cli')
  mkdirSync(join(cli, 'bin'), { recursive: true })
  writeFileSync(join(cli, 'package.json'), '{"version":"27.29.0"}')
  copyFileSync(fixture('cli.cjs'), join(cli, 'bin/run.js'))
  const remote = join(cli, 'bin/remote.json')
  const read = () => JSON.parse(readFileSync(remote))
  const save = (data) => writeFileSync(remote, JSON.stringify(data))
  save({ sites: {}, calls: [], teams: [{ id: 'account', slug: 'team' }] })
  const config = join(home, 'credentials.json')
  writeFileSync(config, JSON.stringify({ NETLIFY_AUTH_TOKEN: token }))
  const app = join(home, 'example')
  const dir = join(app, 'dist')
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'index.html'), '<html><title>demo</title><script src="/app.js"></script></html>')
  writeFileSync(join(dir, 'app.js'), 'alert(1)')
  function run(mode, auth = ['--config', config], input, path = app) {
    const result = spawnSync(
      process.execPath,
      [
        '--import',
        fixture('network.mjs'),
        script,
        '--app',
        path,
        '--dir',
        join(path, 'dist'),
        '--mode',
        mode,
        ...auth,
      ],
      {
        env: {
          HOME: home,
          USERPROFILE: home,
          PATH: process.env.PATH,
          NETLIFY_SITE_ID: 'unrelated',
          MOCK_REMOTE: remote,
        },
        cwd: home,
        input,
        encoding: 'utf8',
        timeout: 10000,
      },
    )
    assert.equal(result.stderr, '')
    assert(!result.stdout.includes(token))
    const json = JSON.parse(result.stdout)
    assert.equal(result.status, json.error ? 1 : 0)
    const state = join(home, '.local/state/deploy-web-app')
    if (existsSync(state))
      for (const item of readdirSync(state)) assert(!readFileSync(join(state, item), 'utf8').includes(token))
    if (read().work) assert(!existsSync(read().work))
    return json
  }
  return { run, read, save, config, dir, app, home }
}

test('config creation, stdin update, signed-out verification, separate targets', (t) => {
  const { run, read, dir, home } = setup(t)
  assert.equal(run('check', []).status, 'checked')
  assert.deepEqual(read().calls, [])
  const first = run('new')
  assert.equal(first.status, 'public', JSON.stringify(first))
  assert(first.assetChecked)
  assert.match(run('new').error, /already/)
  writeFileSync(join(dir, 'app.js'), 'alert(2)')
  assert.match(run('verify').error, /output changed/)
  const second = run('update', ['--token-stdin'], token + '\n')
  assert.equal(second.url, first.url)
  assert.notEqual(second.deployId, first.deployId)
  assert.equal(run('verify').deployId, second.deployId)
  const other = join(home, 'another')
  mkdirSync(join(other, 'dist'), { recursive: true })
  writeFileSync(join(other, 'dist/index.html'), '<html>second demo</html>')
  const third = run('new', ['--token-stdin'], token, other)
  assert.equal(third.status, 'public')
  assert.notEqual(third.url, first.url)
  assert.deepEqual(read().calls, ['sites:create', 'deploy', 'deploy', 'sites:create', 'deploy'])
})

test('unsafe artifacts fail before publication', (t) => {
  const { dir, run, read, config } = setup(t)
  const misplaced = join(dir, 'credentials.json')
  copyFileSync(config, misplaced)
  assert.match(run('new', ['--config', misplaced]).error, /outside/)
  rmSync(misplaced)
  for (const [file, body] of [
    ['.env', 'x'],
    ['debug.txt', token],
    ['a.js', 'fetch("http://localhost:3000")'],
    ['key.pem', 'x'],
    ['a.js', 'NETLIFY_AUTH_TOKEN'],
  ]) {
    writeFileSync(join(dir, file), body)
    assert(run('new').error)
    rmSync(join(dir, file))
  }
  symlinkSync(config, join(dir, 'link'))
  assert.match(run('new').error, /symlink/)
  rmSync(join(dir, 'link'))
  rmSync(join(dir, 'app.js'))
  assert.match(run('new').error, /missing/)
  rmSync(join(dir, 'index.html'))
  assert.match(run('new').error, /index.html/)
  assert.deepEqual(read().calls, [])
})

test('missing, malformed and rejected credentials, team ambiguity and mismatch', (t) => {
  const { config, run, save, read } = setup(t)
  assert.match(run('new', []).error, /PAT source/)
  assert.match(run('new', ['--config', config + '.missing']).error, /cannot read/i)
  assert.match(run('new', ['--token-stdin'], 'incorrect').error, /rejected/)
  assert(run('new', ['--config', config, '--token-stdin'], token).error)
  writeFileSync(config, '{broken')
  assert.match(run('new').error, /JSON/)
  const teams = [...read().teams, { slug: 'other', id: 'account2' }]
  save({ ...read(), teams })
  assert.match(run('new', ['--token-stdin'], token).error, /Select a team/)
  writeFileSync(config, JSON.stringify({ NETLIFY_AUTH_TOKEN: token, NETLIFY_TEAM_SLUG: 'team' }))
  assert.equal(run('new').status, 'public')
  assert.match(run('update', ['--token-stdin', '--team', 'other'], token).error, /another team/)
  const data = read()
  data.sites['site-1'].id = 'wrong'
  save(data)
  assert.match(run('update').error, /identity/)
  assert.deepEqual(read().calls, ['sites:create', 'deploy'])
})

test('locked projects and untracked changes are never overwritten', (t) => {
  const { run, save, read } = setup(t)
  const first = run('new')
  const data = read()
  const site = data.sites[first.siteId]
  site.published_deploy.locked = true
  save(data)
  assert.match(run('update').error, /locked/)
  site.published_deploy = { id: 'somebody-elses-deployment' }
  save(data)
  assert.match(run('update').error, /version changed/)
  assert.deepEqual(read().calls, ['sites:create', 'deploy'])
})

test('private and stale successes never count as public, recheck makes no writes', (t) => {
  const { run, save, read } = setup(t)
  save({ ...read(), private: true })
  assert.match(run('new').error, /unverified/)
  save({ ...read(), private: false, stale: true })
  assert.match(run('verify').error, /unverified/)
  save({ ...read(), stale: false })
  assert.equal(run('verify').status, 'public')
  assert.deepEqual(read().calls, ['sites:create', 'deploy'])
})

test('lost CLI responses recover the exact remote project and deployment', (t) => {
  const { run, save, read, config } = setup(t)
  save({ ...read(), loseResponse: 'sites:create' })
  assert.match(run('new').error, /unconfirmed/)
  assert.match(run('new').error, /already/)
  assert.match(
    run('verify', ['--config', config, '--recover-site', 'site-1']).error,
    /without a recorded upload/,
  )
  save({ ...read(), loseResponse: 'deploy' })
  assert.equal(run('update').status, 'public')
  assert.deepEqual(read().calls, ['sites:create', 'deploy'])
})

test('failed upload requires deliberate retry and preserves the previous project', (t) => {
  const { run, save, read, config } = setup(t)
  const first = run('new')
  save({ ...read(), failUpload: true })
  assert.match(run('update').error, /unconfirmed/)
  assert.match(run('update').error, /uncertain/)
  assert.match(run('verify').error, /unconfirmed/)
  save({ ...read(), failUpload: false })
  assert.equal(run('update', ['--config', config, '--retry-failed']).url, first.url)
  assert.deepEqual(read().calls, ['sites:create', 'deploy', 'deploy', 'deploy'])
})
