---
name: deploy-web-app
description: Publish or update a prebuilt static web app as a live, public Netlify production demo when the user asks for an internet-accessible link. Run and test apps on localhost during development, outside this skill.
---

# Deploy a public web demo

**During development, run and test the app on `localhost`. This skill covers live deployment only.** Use it when the user requests publication or an update. Each demo gets a persistent HTTPS address anyone can open without signing in. Use authenticated production deployments only.

## Prepare the output

1. Identify the app root, requested version, and finished static directory (`dist`, `build`, `out`, or equivalent). Use the same app root for future updates. If output is missing or stale, complete the project's normal build separately before handling credentials. Stop for a required local backend, server rendering, or functions without a static export.
2. Review the intended public files for sensitive data, source maps, keys, dependencies on local services, and unsafe redirects. Check that deep links have appropriate routing in the output. The isolated upload ignores repository configuration. Never upload an entire source repository.
3. Use Node.js 22.13+ and run the local preflight. In the examples, set `SKILL` to this skill's absolute directory, `APP` to the app root, and `OUTPUT` to the finished folder. Use absolute paths.

```sh
node "$SKILL/scripts/deploy.mjs" --mode check --app "$APP" --dir "$OUTPUT"
```

This checks common mistakes without contacting Netlify. Resolve any errors before publishing. The checks cannot recognize all secrets or validate every runtime dependency.

For a new deployment or update, install the pinned CLI once if missing, outside the app and without credentials. Run from a trusted directory.

```sh
npm install --prefix "$HOME/.cache/deploy-web-app/cli-27.29.0" --no-save --ignore-scripts --no-audit --no-fund netlify-cli@27.29.0
```

## Ask for the PAT

**Ask the user for a Netlify personal access token (PAT) for each deployment request** unless they already supplied it or a config file for this request. Explain that this publishes the build to the public internet and uses the token owner's Netlify plan.

> Please provide your Netlify PAT in chat or give me the path to a local JSON config file containing it. I recommend the file because chat history may retain the token. You can create a short-lived token in [Netlify user settings](https://app.netlify.com/user/applications).

- **File.** Read the user-designated file through the helper's `--config` option. Never print its contents or source it as shell code. Use the JSON format below. Optionally add a `NETLIFY_TEAM_SLUG` string. Recommend a private file outside the repository and publish directory.
- **Chat.** Accept the supplied PAT. Use a process API with a non-echoing stdin pipe to send the token directly to `--token-stdin` in place of `--config "$CONFIG"`. Close stdin after writing. Keep the token out of command text, arguments, temporary files, logs, and replies. If the tool cannot pass it privately, ask for a file path instead.
- Never search for credentials, use an ambient login, or persist the PAT. Ask for a replacement if rejected. Use the same supplied credential for retries of this request only.

```json
{
  "NETLIFY_AUTH_TOKEN": "<personal access token>"
}
```

## Publish or update

Use `new` for the first publication and `update` for an explicitly requested replacement of the same demo. Resolve ambiguity with the user. If the team is unknown and several are available, ask which to use and add `--team <slug>`. Check whether team policy permits public demos with the operator if unclear. Stop if all projects must stay private.

```sh
node "$SKILL/scripts/deploy.mjs" --mode new --app "$APP" --dir "$OUTPUT" --config "$CONFIG"
```

The helper stages the finished files, creates a dedicated project or verifies the saved target, and publishes with `--prod --no-build`. It stores project IDs, team, URL, and deployment metadata under `~/.local/state/deploy-web-app/`, keyed by the canonical app path. If an app moves, find its original mapping before updating. Never guess a target or silently create a replacement.

## Verify and report

The helper checks the main URL, a unique version marker, and a referenced asset when available without sending the PAT to the public site. On `status: public`, open the returned URL signed out and check a representative interaction or deep link. Return the clickable main URL, who can access it, and which checks passed. Disclose any checks you couldn't perform. Keep development testing on localhost.

- **Private or stale response.** Report the unverified status. For a private demo, direct the owner to [Project configuration → General → Visitor access → Project visibility](https://docs.netlify.com/manage/security/secure-access-to-sites/project-visibility/) and select public production access for this project only. Leave team-wide settings unchanged. Run the same command with `--mode verify` to recheck without publishing.
- **Uncertain upload.** Run `verify` and inspect the dashboard. Only after confirming the prior attempt failed and no deployment is in progress, retry with `--mode update --retry-failed`. Each production publish can consume credits.
- **Interrupted creation.** Match the exact generated project name and team in the dashboard. Use `--mode verify --recover-site <id>` to recover an existing project. If no project exists, confirm this with the owner before clearing only the corresponding pending record. Never delete a remote project as a recovery step.
