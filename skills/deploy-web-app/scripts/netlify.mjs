import { execFile } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { DeploymentError, requireThat } from './static.mjs'

const run = promisify(execFile)
const version = '27.29.0'
const cli = join(homedir(), '.cache', 'deploy-web-app', 'cli-' + version, 'node_modules', 'netlify-cli')

export function checkCLI() {
  try {
    if (JSON.parse(readFileSync(join(cli, 'package.json'), 'utf8')).version === version) return
  } catch {
    /* Missing or incomplete install. */
  }
  throw new DeploymentError('Install netlify-cli@' + version + ' as described in SKILL.md before publishing.')
}

export function client(token, work) {
  async function get(path) {
    let response
    try {
      response = await fetch('https://api.netlify.com/api/v1/' + path, {
        headers: { Authorization: 'Bearer ' + token },
        redirect: 'error',
        signal: AbortSignal.timeout(15000),
      })
    } catch {
      throw new DeploymentError('Netlify API unreachable. Check connectivity before retrying.')
    }
    requireThat(response.status !== 401, 'PAT rejected. Ask for a replacement.')
    requireThat(response.status !== 403, 'Access denied. Check team membership, SSO and PAT permissions.')
    requireThat(
      response.ok,
      'Netlify lookup failed (HTTP ' + response.status + '). Check the target before retrying.',
    )
    return response.json()
  }

  async function command(args) {
    // No inherited Netlify login, API override, repository configuration or shell.
    const env = {
      PATH: process.env.PATH,
      HOME: work,
      USERPROFILE: work,
      XDG_CONFIG_HOME: work,
      CI: 'true',
      NETLIFY_TELEMETRY_DISABLED: '1',
      NO_COLOR: '1',
      NETLIFY_AUTH_TOKEN: token,
    }
    if (process.env.SystemRoot) env.SystemRoot = process.env.SystemRoot
    try {
      const { stdout } = await run(process.execPath, [join(cli, 'bin', 'run.js'), ...args, '--json'], {
        cwd: work,
        env,
        timeout: 180000,
        maxBuffer: 1024 * 1024,
      })
      return JSON.parse(stdout)
    } catch {
      // CLI errors may contain credentials, request details or paths.
      throw new DeploymentError(
        'Netlify CLI did not confirm the operation. Check the Netlify dashboard and saved target before retrying.',
      )
    }
  }

  async function team(slug) {
    const accounts = await get('accounts?per_page=100')
    requireThat(accounts.length, 'No accessible Netlify team. Check the PAT and team permissions.')
    if (!slug && accounts.length > 1) {
      const choices = accounts.map((a) => a.slug).filter((s) => /^[a-z\d-]+$/i.test(s))
      throw new DeploymentError('Select a team with --team. Available teams: ' + choices.join(', '))
    }
    const match = slug ? accounts.find((a) => a.slug === slug) : accounts[0]
    requireThat(match?.id && /^[a-z\d-]+$/i.test(match.slug), 'Requested team is unavailable for this PAT.')
    return match
  }

  return { get, command, team }
}

async function publicFile(origin, path) {
  const url = new URL(path, origin)
  requireThat(url.origin === origin, 'Unexpected asset origin.')
  const result = await fetch(url, {
    redirect: 'manual',
    signal: AbortSignal.timeout(12000),
    cache: 'no-store',
  })
  if (!result.ok) return null
  return Buffer.from(await result.arrayBuffer())
}

// A random per-upload file distinguishes this release from cached pages and login screens.
export async function verifyPublic(state, build) {
  const index = await publicFile(state.url, '/')
  if (!index || !index.length) return false
  const proof = await publicFile(state.url, '/demo-version-' + state.version + '.txt')
  if (proof?.toString() !== state.version) return false
  if (build.asset) {
    const asset = await publicFile(state.url, build.asset.url)
    if (!asset?.equals(readFileSync(build.asset.path))) return false
  }
  if (index.toString() === build.html) return true
  // Netlify may inject a badge into the HTML.
  const title = build.html.match(/<title\b[^>]*>[^<]*<\/title>/i)?.[0]
  return title ? index.includes(title) : /<(?:html|body|main|div|script)\b/i.test(index.toString())
}
