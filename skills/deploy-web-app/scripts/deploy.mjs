import { createHash, randomUUID } from 'node:crypto'
import {
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { setTimeout as sleep } from 'node:timers/promises'
import { checkCLI, client, verifyPublic } from './netlify.mjs'
import { DeploymentError, inside, requireThat, stage } from './static.mjs'

const string = { type: 'string' }
const flag = { type: 'boolean' }
const validId = (id) => typeof id === 'string' && /^[a-z0-9-]+$/i.test(id)
const randomName = () => 'demo-' + randomUUID().slice(0, 18)
const root = join(homedir(), '.local', 'state', 'deploy-web-app')
let token, target

function credentials(options, source) {
  requireThat(
    Boolean(options.config) !== Boolean(options['token-stdin']),
    'Supply exactly one PAT source: --config FILE or --token-stdin.',
  )
  let config
  if (options.config) {
    try {
      const path = realpathSync(options.config)
      requireThat(!inside(source, path), 'Move the credential file outside the publish directory.')
      requireThat(lstatSync(path).isFile(), 'Expected a regular JSON configuration file.')
      config = JSON.parse(readFileSync(path, 'utf8'))
    } catch (error) {
      if (error instanceof DeploymentError) throw error
      throw new DeploymentError('Cannot read JSON config. Check its path, permissions and format.')
    }
  } else {
    requireThat(!process.stdin.isTTY, 'Pass the PAT over a non-echoing pipe or use --config FILE.')
    config = { NETLIFY_AUTH_TOKEN: readFileSync(0, 'utf8') }
  }
  const value = config?.NETLIFY_AUTH_TOKEN
  requireThat(
    typeof value === 'string' && /^[\x21-\x7e]+$/.test(value.trim()),
    'Missing or malformed NETLIFY_AUTH_TOKEN. Ask for the PAT again.',
  )
  token = value.trim()
  const team = config.NETLIFY_TEAM_SLUG
  requireThat(
    team === undefined || (typeof team === 'string' && /^[a-z\d-]+$/i.test(team)),
    'Invalid NETLIFY_TEAM_SLUG. Omit it if unknown.',
  )
  requireThat(!team || !options.team || team === options.team, 'The config and --team disagree.')
  return options.team || team
}

function stateStore(app) {
  mkdirSync(root, { recursive: true, mode: 0o700 })
  const file = join(root, createHash('sha256').update(app).digest('hex') + '.json')
  const lock = file + '.lock'
  try {
    mkdirSync(lock)
  } catch {
    throw new DeploymentError('App state locked. Check for an active deployment before removing ' + lock)
  }
  return {
    read: () => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null),
    save(data) {
      writeFileSync(file + '.tmp', JSON.stringify(data) + '\n', { mode: 0o600 })
      renameSync(file + '.tmp', file)
    },
    unlock: () => rmSync(lock, { recursive: true }),
  }
}

async function project(api, state) {
  requireThat(validId(state.id), 'Missing or invalid site ID.')
  const site = await api.get('sites/' + state.id)
  requireThat(
    site.id === state.id &&
      site.account_id === state.teamId &&
      site.account_slug === state.team &&
      site.name === state.name &&
      state.url === 'https://' + site.name + '.netlify.app' &&
      /^demo-[a-z0-9-]+$/.test(site.name) &&
      !site.custom_domain,
    'Project identity, domain or team changed. Resolve the target before continuing.',
  )
  return site
}

async function publish(options, store, work, output, build, slug) {
  const api = client(token, work)
  const mode = options.mode
  let state = store.read()
  requireThat(
    mode === 'new' ? !state : state,
    state
      ? 'This app already has a target. Use verify or update for this app.'
      : 'No deployment recorded for this app path. Locate the original app or explicitly request a new project.',
  )
  const team = await api.team(slug || state?.team)
  if (state) {
    requireThat(state.teamId === team.id && state.team === team.slug, 'Saved target belongs to another team.')
  }
  if (mode !== 'verify') checkCLI()
  if (!state) {
    state = { name: randomName(), team: team.slug, teamId: team.id }
    store.save(state)
    let created
    try {
      created = await api.command([
        'sites:create',
        '--account-slug',
        team.slug,
        '--name',
        state.name,
        '--disable-linking',
      ])
    } catch {
      throw new DeploymentError(
        'Creation unconfirmed for ' +
          state.name +
          '. Check the team dashboard. Recover with verify --recover-site ID before retrying.',
      )
    }
    requireThat(
      validId(created.id) &&
        /^demo-[a-z0-9-]+$/.test(created.name) &&
        (!created.account_slug || created.account_slug === team.slug),
      'Unexpected Netlify creation response. Check the team dashboard.',
    )
    state.id = created.id
    state.name = created.name
    state.url = 'https://' + created.name + '.netlify.app'
    store.save(state)
  } else if (!state.id) {
    requireThat(
      mode === 'verify' && validId(options['recover-site']),
      'Check the dashboard for ' + state.name + '. Use verify --recover-site ID with its exact ID.',
    )
    state.id = options['recover-site']
    state.url = 'https://' + state.name + '.netlify.app'
    await project(api, state)
    store.save(state)
  }
  let site = await project(api, state)
  target = state.url
  if (mode !== 'verify') {
    const previous = site.published_deploy
    requireThat(
      !previous?.locked && !site.prevent_non_git_prod_deploys,
      'Publishing is locked for this site.',
    )
    requireThat(
      (previous?.id ?? null) === (state.deployId ?? null),
      'The published version changed. Verify the target before updating.',
    )
    requireThat(
      !state.pending || options['retry-failed'],
      'Deployment outcome uncertain. Use verify first. Do not repeat the upload.',
    )
    requireThat(!options['retry-failed'] || state.pending, 'No interrupted upload to retry.')
    state.digest = build.digest
    state.version = randomUUID()
    state.pending = true
    writeFileSync(join(output, 'demo-version-' + state.version + '.txt'), state.version, { flag: 'wx' })
    store.save(state)
    try {
      const result = await api.command([
        'deploy',
        '--site',
        state.id,
        '--dir',
        output,
        '--no-build',
        '--prod',
      ])
      requireThat(result.site_id === state.id && validId(result.deploy_id), 'Invalid deployment response.')
      state.deployId = result.deploy_id
      state.pending = false
      store.save(state)
    } catch {
      // A timeout may happen after a successful POST. Only perform reads from here on.
      site = await project(api, state)
      if (!site.published_deploy || site.published_deploy.id === state.deployId) {
        throw new DeploymentError('Upload unconfirmed. Check the dashboard and use verify before any retry.')
      }
    }
  }
  requireThat(state.version, 'Project exists without a recorded upload. Use update to publish to it.')
  requireThat(
    state.digest === build.digest,
    'Local output changed since publication. Verify with the original build or request an update.',
  )
  for (const delay of [0, 1500, 3500]) {
    if (delay) await sleep(delay)
    site = await project(api, state)
    const published = site.published_deploy
    if (
      !validId(published?.id) ||
      (state.pending ? published.id === state.deployId : published.id !== state.deployId)
    )
      continue
    let visible
    try {
      visible = await verifyPublic(state, build)
    } catch {
      visible = false
    }
    if (!visible) continue
    state.deployId = published.id
    state.pending = false
    store.save(state)
    return {
      status: 'public',
      url: state.url,
      siteId: state.id,
      deployId: state.deployId,
      assetChecked: Boolean(build.asset),
    }
  }
  const published = site.published_deploy?.id === state.deployId && !state.pending
  throw new DeploymentError(
    (published ? 'Published, public access or content unverified.' : 'Publication unconfirmed.') +
      ' Check project visibility, the latest deploy and assets. Use verify without uploading again.',
  )
}

async function main() {
  const { values: options } = parseArgs({
    options: {
      app: string,
      dir: string,
      mode: string,
      config: string,
      team: string,
      'token-stdin': flag,
      'recover-site': string,
      'retry-failed': flag,
    },
  })
  const check = options.mode === 'check'
  requireThat(
    options.app && options.dir && ['check', 'new', 'update', 'verify'].includes(options.mode),
    'Expected --app APP_ROOT --dir STATIC_OUTPUT --mode check|new|update|verify.',
  )
  requireThat(!options['retry-failed'] || options.mode === 'update', 'Retry requires update mode.')
  requireThat(!options['recover-site'] || options.mode === 'verify', 'Recovery requires verify mode.')
  requireThat(!lstatSync(options.dir).isSymbolicLink(), 'Select a real build directory.')
  const app = realpathSync(options.app)
  const source = realpathSync(options.dir)
  requireThat(
    lstatSync(app).isDirectory() && lstatSync(source).isDirectory(),
    'Expected app and build directories.',
  )
  const work = realpathSync(mkdtempSync(join(tmpdir(), 'public-demo-')))
  let store
  try {
    requireThat(!inside(source, work), 'Select only the static build output.')
    const slug = check ? undefined : credentials(options, source)
    const output = join(work, 'public')
    const build = stage(source, output, token)
    if (check) return { status: 'checked', files: build.files }
    store = stateStore(app)
    return await publish(options, store, work, output, build, slug)
  } finally {
    store?.unlock()
    rmSync(work, { recursive: true, force: true })
  }
}

function report(value) {
  const message = JSON.stringify(value)
  console.log(token && message.includes(token) ? '{"error":"Sensitive output suppressed."}' : message)
}
try {
  report(await main())
} catch (error) {
  report({
    error:
      error instanceof DeploymentError
        ? error.message
        : 'Check arguments, paths, permissions, config and saved state.',
    target,
  })
  process.exitCode = 1
}
