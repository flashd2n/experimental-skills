import { lstatSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { isAbsolute, join, relative, resolve, sep } from 'node:path'

export class DeploymentError extends Error {}

export function requireThat(condition, message) {
  if (!condition) throw new DeploymentError(message)
}

export function inside(parent, child) {
  const path = relative(parent, child)
  return path !== '..' && !path.startsWith('..' + sep) && !isAbsolute(path)
}

// These checks catch common mistakes. The agent still reviews what is safe to publish.
const excluded =
  /^(?:\.git|\.netlify|\.env(?:\..*)?|\.npmrc|\.ssh|\.aws|node_modules|package(?:-lock)?\.json|netlify\.toml|id_rsa|.*\.(?:pem|p12|key))$/i
const credentials =
  /NETLIFY_AUTH_TOKEN|nfp_[A-Za-z0-9_-]{20,}|-----BEGIN (?:\w+ )*PRIVATE KEY-----|(?:ghp_|github_pat_|sk-(?:proj-)?)[\w-]{25,}|AKIA[A-Z0-9]{16}/
const loopback = /(?:https?|wss?):\/\/(?:localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])(?=[:/?#\s"'`]|$)/i

export function stage(source, output, token) {
  const files = new Set()
  const digest = createHash('sha256')
  let html
  function visit(path) {
    const dir = join(source, path)
    mkdirSync(join(output, path), { recursive: true })
    for (const name of readdirSync(dir).sort()) {
      requireThat(
        !excluded.test(name),
        'Build contains source, dependency, or credential files. Select clean static output.',
      )
      const file = join(path, name)
      const input = join(source, file)
      const stat = lstatSync(input)
      if (stat.isDirectory()) {
        visit(file)
        continue
      }
      requireThat(stat.isFile(), 'Build contains a symlink or special file.')
      const data = readFileSync(input)
      requireThat(
        !token || (!file.includes(token) && !data.includes(token)),
        'Build contains the deployment credential.',
      )
      if (!data.includes(0)) {
        const text = data.toString('utf8')
        requireThat(!credentials.test(text), 'Possible credentials in the build. Inspect before publishing.')
        requireThat(
          !loopback.test(text),
          'Build references a local service. Use a publicly reachable endpoint.',
        )
        if (file === 'index.html') html = text
      }
      files.add(file)
      digest.update(JSON.stringify([file, data.length])).update(data)
      writeFileSync(join(output, file), data, { flag: 'wx' })
    }
  }
  visit('')
  requireThat(html?.trim(), 'Expected a nonempty index.html at the root of the static output.')
  const base = new URL(html.match(/<base\b[^>]*\bhref=["']([^"']*)/i)?.[1] ?? '/', 'https://demo.invalid/')
  let asset
  for (const [, ref] of html.matchAll(
    /<(?:script|img|link)\b[^>]*?\s(?:src|href)\s*=\s*["']([^"']+)["']/gi,
  )) {
    const url = new URL(ref, base)
    if (
      url.origin !== 'https://demo.invalid' ||
      !/\.(?:m?js|css|png|jpe?g|svg|webp|ico)$/i.test(url.pathname)
    )
      continue
    const path = resolve(output, '.' + decodeURIComponent(url.pathname))
    requireThat(
      inside(output, path) && files.has(relative(output, path)),
      'A local asset referenced by index.html is missing.',
    )
    asset ??= { path, url: url.pathname + url.search }
  }
  return { html, asset, files: files.size, digest: digest.digest('hex') }
}
