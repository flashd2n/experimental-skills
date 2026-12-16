# Public Netlify demos

**Implementation plan · Implemented with per-request credentials. Live pilot pending.**

When someone asks “Deploy this app for my demo,” the agent will publish the finished app to a dedicated Netlify project and return its verified public HTTPS URL. “Update this demo” will replace the app at the same address. Anyone with the link can open it without a Netlify account or password.

Development and testing stay on `localhost`. Only an explicit request to publish or update a live demo triggers the skill. “Production” means the project's main Netlify URL. These apps are for demonstrations only.

## Prototype decisions

| Decision | Proposed behavior |
| --- | --- |
| Hosting | Authenticated Netlify production deployments only. No draft, anonymous, or Git-based deployments. |
| Supported apps | Prebuilt static output such as `dist/`, `build/`, or `out/`, including client-side apps that use reachable external APIs. |
| Project ownership | One project per app in the owner's configured Netlify team. Generate a neutral, unique name and use the provided `netlify.app` domain. |
| Lifetime | Keep the published demo available until the owner takes it down. No automatic deletion or custom domain management. |
| Cost | Each published production deploy uses 15 credits on [credit-based plans](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/credit-based-pricing-plans/). Traffic also consumes credits. Check the owner's actual plan before the live pilot. |

## Ask for credentials at deployment time

For each new deployment request, ask the user to provide their Netlify personal access token (PAT) in chat or give the path to a local JSON config file. Accept a credential already supplied for that request. Recommend the file because chat history may retain messages. Ask for the team slug only when more than one team is available and the intended team is unclear.

- **Config file.** The agent reads the file through the helper using `--config`. Expect `{"NETLIFY_AUTH_TOKEN":"<PAT>","NETLIFY_TEAM_SLUG":"<optional-team>"}`. Keep it outside the app, skill, and source control. Read only the file the user specifies.
- **Chat.** Send the value to the helper's `--token-stdin` input over a non-echoing pipe. Never interpolate it into a command or echo it back. If the agent cannot safely pass input this way, use the file option.
- **Both paths.** Use the PAT only for Netlify API requests and the isolated CLI's [`NETLIFY_AUTH_TOKEN`](https://docs.netlify.com/api-and-cli-guides/cli-guides/get-started-with-cli/). Never save it in the skill, deployment state, output, or logs. On authentication failure, request a replacement. No anonymous or stored-login fallback.

Anyone can view a public demo without an account. Publishing requires an authorized token supplied by the operator. [Netlify's agreement, section 2.6](https://www.netlify.com/pdf/self-serve-subscription-agreement.pdf#page=3), limits credential sharing on user-limited plans. Revoke exposed tokens. A future organization-managed uploader could provide self-service without distributing a PAT.

## Implementation sequence

1. **Update skill instructions and discovery.** Revise `skills/deploy-web-app/SKILL.md` and `agents/openai.yaml` to distinguish a new public demo from an update. Keep ordinary development, local testing, and requests to prepare a build outside the deployment workflow.
2. **Validate the finished app.** Identify the intended output folder and check for a root `index.html`, required assets, working client-side routes, and runtime calls to localhost. If output is missing or stale, flag the build step before publishing. Stop on server-only dependencies, suspicious credentials, or confidential data. Stage only deployable files in a clean directory. Reject symlinks, source repositories, and environment files. Never execute app scripts with the PAT available.
3. **Implement the deployment helper.** Add `skills/deploy-web-app/scripts/deploy.mjs` with a pinned Netlify CLI dependency. Run from an isolated working directory so existing project links, configuration, and functions cannot redirect the upload. Verify the credential and target team. Check team visibility policy with the operator when unknown, since Netlify does not document a team visibility field in its public API. Stop if the team enforces private access. Report missing or expired credentials without prompting employees to log in.
4. **Select the correct project.** For a new app, use [`netlify sites:create`](https://cli.netlify.com/commands/sites/) with the configured team, a generated name, `--disable-linking`, and `--json`. Immediately save the returned site ID, team, and URL in owner-local state keyed by app. For updates, verify the saved ID and team against Netlify. If the mapping is missing or ambiguous, resolve the intended target before publishing. Never select an existing site by a name guess.
5. **Publish the staged files.** Run [`netlify deploy`](https://cli.netlify.com/commands/deploy/) with `--site <verified-id> --dir <staged-output> --no-build --prod --json`. Capture the deploy ID and main HTTPS URL. If a request times out, reconcile the remote state before retrying to avoid duplicate sites and deployment charges. Remove temporary files on success or failure.
6. **Check public access.** If a new demo starts private, direct the owner to [Project configuration → General → Visitor access → Project visibility](https://docs.netlify.com/manage/security/secure-access-to-sites/project-visibility/) and resume verification after it changes. Leave team-wide settings and unrelated projects untouched.
7. **Verify and report.** Open the main URL in a fresh session without cookies or authorization. Check for the expected version, a loaded asset, and a representative interaction or deep link. A login page or generic success status is insufficient. Return the public URL and checks passed. If verification fails, distinguish a published but inaccessible or unverified deployment from a failed upload. Preserve the site ID for recovery.

## Acceptance tests

| Test | Passing result |
| --- | --- |
| Local development request | No deployment helper or Netlify call runs. |
| Invalid output, exposed secret, or localhost dependency | No files are uploaded. The agent explains the blocker without revealing secret values. |
| PAT supplied via chat or JSON | Each path publishes with the supplied credential. No token reaches logs, state, or files served to visitors. |
| Missing PAT, wrong team, or mismatched site ID | No publication, anonymous fallback, or change to another app. |
| Interrupted deployment | The helper checks Netlify before repeating a write and reuses a project already created. |
| Private site or stale version | The agent withholds the verified-live claim and reports the specific problem. |
| First live demo | A signed-out visitor opens the generated URL and uses the app. No token appears in files served to visitors or in logs. |
| Updated demo | The same URL shows the revised version. A separate demo keeps its own URL and content. |

Run `node --test tests/deploy.test.mjs` for offline coverage with mocked CLI and API responses, disposable static fixtures, and a fake token. Run the skill validator after editing the instructions. The helper also supports a credential-free `check` mode and a read-only remote `verify` mode. See [the skill](skills/deploy-web-app/SKILL.md) for usage.

Use a harmless sample for the live pilot. Publishing one demo, updating it, and publishing a second demo would use **45 deployment credits** on a credit-based plan, plus traffic. Record the test URLs for owner cleanup.

Live testing requires a deployment request, a sample app, and a user-supplied PAT. Never use a real credential for automated tests.
