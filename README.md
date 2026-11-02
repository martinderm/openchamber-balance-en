# openchamber-balance-en

English fork of [chenyuhao0628/openchamber-balance](https://github.com/chenyuhao0628/openchamber-balance). The upstream extension is Chinese-only; this fork keeps its behaviour and code structure but ships an English interface and documentation.

**Balance** brings AI service balances, quotas and reset times into one side panel and a compact Work Status section. It supports Command Code, StepFun and custom relay endpoints, keeps the last successful result when a refresh fails, and uses manual refresh instead of background polling.

## Highlights

- Command Code, StepFun and custom relay balances in one overview.
- Used quota, remaining quota and reset time; amounts are right-aligned and currencies stay separate.
- Relay management with a connection test before saving.
- Cached results, merged concurrent refreshes and immediate cache invalidation after a relay change.
- Light, dark and narrow layouts that follow the host theme.
- Interface text is English; numbers and dates follow the host locale.

## Screenshot

<img src="docs/screenshots/panel.jpg" alt="Balance panel" width="420">

*Synthetic preview with sample providers. No real account, credential or key is used.*

<img src="docs/screenshots/status.jpg" alt="Balance Work Status section" width="420">

*The compact Work Status section.*

## Install

In OpenChamber, open **Settings → Extensions → Add extension** and paste:

```text
https://github.com/martinderm/openchamber-balance-en
```

Requires OpenChamber **1.24.0 or newer**; tested on 2.5.3. The extension runs a local service on `127.0.0.1` and checks the host Bearer token. Saved relay keys are never returned by the list or balance APIs.

The host checks the `version` field in the repository's root `package.json` for updates. Only Git URL installs update automatically; folder and zip installs must be replaced manually.

## Supported data

| Provider | Data source used today | What is shown |
| --- | --- | --- |
| Command Code | `whoami`, `billing/credits`; optional `billing/subscriptions` and `usage/summary` | Remaining credits, 5-hour and weekly quotas; a derived monthly usage ratio and plan when the data is complete |
| StepFun (including step-plan) | `GET https://api.stepfun.com/v1/accounts` | Total balance, cash and voucher balance |
| Custom relay | Tries `/v1/usage`, dashboard billing and `/api/usage/token/` in order | Whatever balance, subscription or usage data the API provides |

There is **no built-in OpenCode Go query**. Command Code's monthly total is the sum of usage this period and remaining credits; it is not a fixed allowance explicitly returned by the provider. Relay compatibility depends on the fields actually returned.

Providers without credentials are not shown; a configured provider whose query fails is shown with its own error and does not hide the others.

## Install from a folder (development)

After the first checkout, run `npm ci`, `npm run typecheck` and `npm test` to build the panel and service scripts, then install:

1. In OpenChamber, choose **Settings → Extensions → Add from folder**.
2. Select this `openchamber-balance-en` directory.
3. Grant the local service when the host asks; the service runs with the current user's permissions.
4. Open the **Balance** side panel or the **Balance** Work Status section.

The verified UI reload entry is **OpenChamber menu → Reload interface**. It reloads the interface only and may keep the old local service. After service changes, disable and re-enable **Settings → Extensions → Balance**, then reload the interface. `npm run watch` only builds; it does not restart the host service.

Uninstall through the host's extension settings; clean up configuration data separately.

## Refresh behaviour

- **No timed background refresh.** The service queries upstream when it receives the first balance request, then caches the result; switching sessions or reopening the panel reuses the cache.
- **Refresh** forces a query; concurrent queries for the same configuration version are merged, and existing results stay visible while refreshing.
- Saving or removing a relay invalidates the cache immediately; an older in-flight request cannot bring back the previous configuration. The panel then queries balances again.
- A service restart drops the in-memory cache. Panels do not broadcast to each other, so other open panels need a reload or Refresh.
- After editing the configuration file directly, reload the extension service; the file is not watched, and a restart clears historical balances.

## Managing relays

Switch to **Relays** in the Balance side panel. The Work Status section only shows a summary and has no management form.

- **Add:** select **Add relay**, enter a name, service URL and API Key. **Test connection** queries upstream and explicitly states that nothing has been saved yet.
- **Edit:** leave the key blank to keep the stored key. If the protocol, host or port changes, enter the new site's key so the old key is never sent to a different site.
- **Remove:** select **Remove** and confirm inline. The local entry is deleted and the balance list updates.
- **Service URL:** accepts `relay.example.com`, `https://relay.example.com` or `https://relay.example.com/v1/`, normalized to `https://relay.example.com`; custom proxy paths are preserved. The URL must not contain credentials, query parameters or a fragment.
- **Drafts:** switching tabs or themes keeps the current input. A successful save or Cancel clears the key from the form. Closing or reloading the interface does not keep a draft.

You can also maintain `~/.config/openchamber/balance/config.json` manually; the key below is a placeholder:

```json
{
  "relays": [
    {
      "id": "relay-example",
      "name": "Example relay",
      "baseUrl": "https://relay.example.com",
      "apiKey": "REPLACE_WITH_YOUR_API_KEY"
    }
  ]
}
```

The service writes configuration through an atomic temporary-file replace with mode `0600`. A corrupt or unreadable file raises an error instead of being silently replaced with an empty list. Ensure the same permissions when creating the file by hand.

## How credentials are used

Command Code and StepFun credentials are loaded read-only from the OpenCode SQLite credential table; if the database is unavailable, the legacy `auth.json` is tried. Custom relays use the local configuration file above.

The service never returns stored keys through the list or balance APIs; it only returns metadata such as `hasKey`. A newly entered key exists briefly in the panel form and is submitted to the local service through the host proxy; provider requests are executed by the service. Do not describe this design as "the panel never touches the key".

## Known limitations

- In a session without a project, the Work Status **Manage** entry may not respond; open the **Balance** icon on the right instead.
- Host file requests can fail when a project path contains non-ASCII characters; use a session without a project as a workaround.

## Development

Run in this extension directory:

```sh
npm ci
npm run typecheck
npm test
```

| Source file | Responsibility / output |
| --- | --- |
| `src/panel/main.ts` / `style.css` | Interaction for both entry points and host theme styles |
| `src/panel/data.ts` / `format.ts` | Defensive response parsing, amount and date formatting |
| `src/service/main.ts` / `cache.ts` | Local service, provider adapters, configuration and cache invalidation |
| `src/shared/` | Shared types and URL normalization |
| `panel/index.html` / `panel/section.html` | The two panel entry points |
| `scripts/build.mjs` | esbuild build and watch mode |
| `package.json` `openchamber` field | Panel, statusSection and service manifest |
| `tests/` | Node unit tests and isolated HTTP integration tests |

`npm test` builds first, then runs the regression suite. Use `npm run build` for a single build and `npm run watch` for continuous builds. `npm run preview` serves the built artifacts on `127.0.0.1` with synthetic provider data and never reads real credentials or balances. CSS is compiled into both panel bundles; no external style requests are made.

The exit code is authoritative: on failure, old artifacts may still be present.

## Keeping the fork in sync with upstream

The fork is a public GitHub fork. Keep the upstream remote and merge rather than re-translating by hand:

```sh
git fetch upstream
git merge upstream/main
npm ci
npm test
```

`tests/english.test.ts` fails when a merge brings Chinese text into `src/`, `panel/`, `scripts/`, `service/`, `ui/` or `package.json`. Resolve those files by keeping upstream logic and translating only the new or changed strings. Documentation conflicts are expected because upstream keeps its docs in Chinese.

## License

MIT. See [LICENSE](LICENSE). The original copyright notice is retained; this fork adds English interface copy and documentation.
