# openchamber-balance-en

English fork of [chenyuhao0628/openchamber-balance](https://github.com/chenyuhao0628/openchamber-balance). The upstream extension is Chinese-only; this fork keeps its behaviour and code structure but ships an English interface and documentation.

**Balance 0.5.2** brings AI service balances, quotas and reset times into one side panel and a compact Work Status section. It supports Command Code, StepFun, custom relay endpoints and user-defined balance APIs, keeps the last successful result when a refresh fails, and uses manual refresh in the panel. The separate host Usage card refreshes every three minutes while open, subject to the credential gate below. When the host advertises the Work Status summary capability, the folded Work Status header also shows a short summary per provider.

## Highlights

- Command Code, StepFun, custom relay balances and user-defined balance APIs in one overview.
- Used quota, remaining quota and reset time; amounts are right-aligned and currencies stay separate.
- Connection management with a connection test before saving, plus enable/disable toggles, one-click cloning, and per-card retry.
- Read-only reuse of custom Providers-page keys, restricted to the origin of the provider's configured `baseURL`. Changing scheme, host or port requires a separate, newly entered key; upstream redirects are not followed.
- Custom balance APIs: fill in the request URL, auth header and JSON field paths (or click paths directly from the test response JSON) to add a provider without changing code.
- OpenChamber quota provider: one card with up to 32 windows. The host calls it only when it holds an authorized `command-code`, `commandcode`, `stepfun-step-plan` or `stepfun` credential. Standalone keys alone do not trigger this card; the sidebar and Work Status panel remain available. Provider-bound connections stay in those panels, not the quota card.
- Account-aware caching, truly provider-scoped retries and configuration revision checks prevent obsolete queries from restoring changed or deleted connections. Quota history is separate, isolated by host credential fingerprint, and marks retained data with its successful time.
- Mapped fields, primitive JSON responses and public output are scrubbed of the keys used by the request. No fingerprint is returned to the panel.
- Work Status Refresh / Manage republish after a project or session directory change instead of disappearing until the section is folded and reopened.
- Folded Work Status summary (0.5.2): with `host.setStatusSummary` and the host `features.statusSummary` capability, the collapsed Work Status header shows one short item per provider (highest used window first, otherwise the balance, otherwise a failure note), re-published after directory or session changes. Older hosts are unaffected.
- Light, dark and narrow layouts that follow the host theme.
- Interface text is English; numbers and dates follow the host locale.

## Release notes (0.5.x)

- **0.5.2**: folded Work Status summary via `host.setStatusSummary`; `@openchamber/sdk` 2.12.0.
- **0.5.1**: `@openchamber/sdk` 2.10.0; controlled form inputs update their displayed value; stricter redaction (property names, numeric secrets, mixed percent encoding); quota reset timestamps rounded to integer milliseconds; origin-change validation catches malformed URLs.
- **0.5.0**: origin-bound credential reuse, no automatic upstream redirects, key redaction before field mapping and in public responses, synchronous config save against concurrent delete/toggle, quota history isolated by host credential fingerprint, single-card retry limited to one provider, 32-window cap notice, `@openchamber/sdk` 2.8.1.
- **0.4.2 / 0.4.1 / 0.4.0**: SDK 2.7.2; Work Status title-row controls republish after directory changes; discovery and read-only reuse of custom Providers-page keys, connection enable/disable, cloning and JSON path picker.
- **0.3.0 / 0.2.12**: OpenChamber 2.7 quota role and per-extension i18n with custom balance APIs.

## Screenshot

<img src="docs/screenshots/panel.jpg" alt="Balance panel" width="420">

*Historical synthetic preview with sample providers, not a 0.5.2 acceptance screenshot. No real account, credential or key is used.*

<img src="docs/screenshots/status.jpg" alt="Balance Work Status section" width="420">

*The compact Work Status section.*

## Install

In OpenChamber, open **Settings → Extensions → Add extension** and paste:

```text
https://github.com/martinderm/openchamber-balance-en
```

Requires OpenChamber **2.7.0 or newer** (built with SDK **2.12.0**; this does not certify every host version). The extension runs a local service on `127.0.0.1` and checks the host Bearer token. Saved relay keys are never returned by the list or balance APIs. After updating service code, disable and enable the extension, then reload the OpenChamber interface.

The host checks the `version` field in the repository's root `package.json` for updates. When a new version appears, click **Update** on the card; this is not a background replacement of the running service. Only Git URL installs update this way; folder and zip installs must be replaced manually.

The panel and Work Status copy are always English in this fork; they do not switch with the host language. Numbers and dates still follow the host locale.

## Supported data

| Provider | Data source used today | What is shown |
| --- | --- | --- |
| Command Code | `whoami`, `billing/credits`; optional `billing/subscriptions` and `usage/summary` | Remaining credits, 5-hour and weekly quotas; a derived monthly usage ratio and plan when the data is complete |
| StepFun (including step-plan) | `GET https://api.stepfun.com/v1/accounts` | Total balance, cash and voucher balance |
| Custom relay | Tries `/v1/usage`, dashboard billing and `/api/usage/token/` in order | Whatever balance, subscription or usage data the API provides |
| Custom balance API | Full URL, HTTP method, auth header and JSON field paths entered by the user | Balance, one quota window, plan and detail |

There is **no built-in OpenCode Go query**. Command Code's monthly total is the sum of usage this period and remaining credits; it is not a fixed allowance explicitly returned by the provider. Relay and custom API compatibility depends on the fields actually returned or the configured field paths.

Providers without credentials are not shown; a configured provider whose query fails is shown with its own error and does not hide the others.

## Install from a folder (development)

After the first checkout, run `npm ci`, `npm run typecheck` and `npm test` to build the panel and service scripts, then install:

1. In OpenChamber, choose **Settings → Extensions → Add from folder**.
2. Select this `openchamber-balance-en` directory.
3. Grant the local service and the four quota provider credentials when the host asks; the service runs with the current user's permissions.
4. Open the **Balance** side panel or the **Balance** Work Status section, or the host **Usage** card when the credential gate is met.

This version requires OpenChamber **2.7.0** or newer; older hosts cannot resolve the quota role. The verified UI reload entry is **OpenChamber menu → Reload interface**. It reloads the interface only and may keep the old local service. After service changes, disable and re-enable **Settings → Extensions → Balance**, then reload the interface. `npm run watch` only builds; it does not restart the host service. Real-host reload and visual checks for 0.5.2 are separate from the synthetic tests.

Uninstall through the host's extension settings; clean up configuration data separately.

## Refresh behaviour

- **No timed background refresh in the full panel.** The service queries upstream on the first balance request, then caches the result. Later reads first compare an in-process fingerprint of the locally selected credential and bound URL; unchanged means the cache is reused. A credential change clears the old account history, and an in-flight query re-checks before returning. The fingerprint is neither returned nor persisted; with no request there is no proactive detection, so reload or Refresh.
- **Refresh** forces a query; concurrent requests for the same configuration version and query scope are merged. The error card **Retry** uses `/balances?refresh=1&provider=<id>`, queries only that provider and merges the other existing results; different scopes run serially so they cannot overwrite each other. Configuration or account changes can trigger a full reload that rejects stale snapshots.
- Quota is a separate path: the host re-queries every 3 minutes while the page is open and the credential gate is met. It does not read the panel cache, local OpenCode configuration or local credentials. It keeps independent history for up to 8 host credential fingerprints; only failures in the same group retain history and mark the successful time. Concurrent calls in one group merge; more than 8 groups or a restart discards old history. This is host refresh behaviour, not an extension timer.
- Saving, deleting or toggling a connection uses a separate configuration revision to invalidate panel and quota snapshots at once. That revision is not mixed with the local credential fingerprint. Changing a connection also clears its history, so an old request cannot restore a deleted, disabled or account-changed connection.
- A service restart drops the in-memory cache. Panels do not broadcast to each other, so other open panels need a reload or Refresh.
- Single-provider refresh requires a valid full cache; on cold start, credential change or configuration invalidation, the first single-card request rebuilds the full list first so no other provider or new configuration is missed.
- After editing the configuration file directly, reload the extension service; the file is not watched, and a restart clears historical balances for old accounts.

## Managing connections

Switch to **Connections** in the Balance side panel. The Work Status section only shows a summary and has no management form.

- **Reuse Providers-page key (recommended):** discovers providers configured in `~/.config/opencode/opencode.json(c)`. A bound connection reads the provider credential at query time without saving a duplicate key. Binding, testing, saving and actual queries require the same origin (scheme, host and port) as the provider's current `baseURL`; without a verifiable URL, enter a separate query key. Provider-bound connections are queried only in the sidebar and Work Status, not in the quota card.
- **Auto-detect relay:** enter a name and service URL, and choose either a reused provider key or a separate query key. It tries `/v1/usage`, dashboard billing and `/api/usage/token/` in order.
- **Custom balance API:** enter the full URL, HTTP method, auth header and JSON field paths; supports paths such as `data.balance` or `data.items[0].remaining` and never executes user code. Click fields in the test response to fill the mapping.
- **Enable/disable, clone and per-card retry:** disabling keeps the configuration but pauses queries; cloning starts a new draft; a failed card in the overview can retry only its own provider.
- **Test connection:** queries upstream and shows the parsed result and the redacted raw JSON without saving the configuration.
- **Edit:** leave a standalone key blank to keep it. Changing scheme, host or port requires switching to a standalone key and entering a new key; reselecting `providerId` cannot bypass this. Same-origin paths may change; a drifted provider URL also blocks the old binding. Upstream redirects are not followed automatically; enter the final endpoint URL.
- **Remove:** select **Remove** and confirm inline; the confirmation can be cancelled. Confirming deletes the local configuration entry and updates the balance list.
- **Drafts:** switching tabs or themes keeps the current input; a successful save or Cancel clears the key from the form. Closing or reloading the interface does not keep a draft.

You can also maintain `~/.config/openchamber/balance/config.json` manually. An auto-detect relay has this shape; the key below is only a placeholder:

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

A custom balance API adds `kind` and `custom`; `baseUrl` is then the full request URL:

```json
{
  "relays": [
    {
      "id": "custom-example",
      "name": "Example provider",
      "baseUrl": "https://api.example.com/v1/balance",
      "apiKey": "REPLACE_WITH_YOUR_API_KEY",
      "kind": "custom",
      "custom": {
        "method": "GET",
        "authHeader": "Authorization",
        "authScheme": "bearer",
        "headers": "x-api-version: 2026-01-01",
        "body": "",
        "mapping": {
          "balancePath": "data.balance",
          "unit": "USD",
          "usedPath": "data.used",
          "limitPath": "data.limit",
          "usedPercentPath": "",
          "resetAtPath": "data.reset_at",
          "planPath": "data.plan",
          "detailPath": "data.note",
          "windowLabel": "Quota"
        }
      }
    }
  ]
}
```

`authScheme` `bearer` sends `Authorization: Bearer <key>`; `raw` sends the key directly as the header value. `usedPercentPath` takes priority over `usedPath` + `limitPath`; if neither is filled in, only the balance is shown. Extra headers and the request body must not contain the API key; the service rejects saving them and redacts the response again before it reaches the panel.

The service writes configuration through an atomic temporary-file replace with mode `0600`. Binding saves finish the asynchronous credential read first, then read the latest configuration and validate and write it synchronously, with no `await` in between, so they cannot overwrite a concurrent delete/toggle in the same process; this is not a cross-process lock, and external edits should still be followed by a service restart. A corrupt or unreadable configuration raises an error instead of being silently replaced; ensure the same permissions when creating the file by hand.

## How credentials are used

Command Code and StepFun in the sidebar are loaded read-only from the OpenCode SQLite credential table; if the database is unavailable, the legacy `auth.json` is tried. Providers without credentials are not shown. Provider-bound connections reuse the provider credential read-only; standalone query keys are stored in the extension configuration. `/quota` uses only the four static provider credentials passed by the host and the extension's standalone keys; it does not read local OpenCode configuration or credentials.

The service never returns stored keys through the list or balance APIs; it only returns metadata such as `hasKey`. Custom responses are redacted before field mapping, covering primitive values, nested objects, property names, plans and details; the final public response filters the keys used by that request again. Error logs do not output raw credential exceptions. A newly entered key still briefly exists in the panel form before being submitted to the local service through the host proxy; do not describe this design as "the panel never touches the key".

The original SQLite `active DESC, time_updated DESC` selection and legacy credential fallback are retained; inactive semantics are unchanged. The fingerprint only detects changes of the actually selected credential or bound URL; it is not a host account identity API and cannot detect account information changing behind the same key.

List, save, toggle, delete and test responses first read the current local credentials so bound-configuration redaction also covers keys appearing in names, URLs, mappings and historical configuration; plain and mixed percent encoding, hex case and form encoding are filtered too. Mutating operations wait for the credential read before reading the latest configuration and writing it synchronously, so an old snapshot cannot overwrite it. Quota still does not read local credentials.

## Known limitations

- In a session without a project, the Work Status **Manage** entry may not respond; open the **Balance** icon on the right instead.
- With only standalone query keys and none of the four static provider credentials, the host will not call quota; use the sidebar or Work Status instead.
- The cache has no cross-window realtime broadcast and configuration has no cross-process lock; other open panels need a reload, and external edits need a service restart.
- Real-host navigation, font/narrow-layout and reload behaviour for 0.5.0–0.5.2 still await visual acceptance; this document does not treat the old host's Chinese-path issue as a known failure for every newer version.
- The folded Work Status summary is drawn only when the host advertises `features.statusSummary`; older hosts keep the previous header behaviour.

### Known differences from built-in Usage

- **Title row:** built-in Usage shows a smallest-window summary and an icon refresh button; extension status controls are only text buttons/selectors, with no summary field and no icon button. This is an interface limitation. The folded summary in 0.5.2 uses the host's separate `setStatusSummary` API when available.
- **Failure and no data:** when a query fails and historical data exists, the Balance section keeps a muted error row and states the last success time; built-in Usage mainly relies on a provider-row tooltip. The explicit notice satisfies the Balance extension's stale rule.
- **Provider icons:** brand icons are used only for the supported Command Code and StepFun; custom connections have no mappable host logo, so no generic brand icon is invented.
- **Usage card:** one extension has only one card and merges multiple providers as windows, unlike built-in providers with one card each; use the full panel or Work Status section for the grouped detailed view.
- **Credential gate:** the manifest keeps the four static provider IDs `command-code`, `commandcode`, `stepfun-step-plan` and `stepfun`. With none of them configured the host shows not configured and **does not request `/quota`**, even if the extension has saved standalone keys. The public contract allows `providers: []` to always configure, but that removes built-in credential pass-through, so both cannot be kept. This version does not widen credential authorization, split the extension, or bypass host credential reading; a direct `/quota` test succeeding does not mean the host will call it.
- **Window cap:** at most 32 windows. Over the limit the extension keeps the first 31 and the 32nd explains the omitted count and points to the full panel; history windows carry their own "history" marking and last success time independently of the possibly truncated status windows.

Quota rules were checked on 2026-11-27 against the bundled `GUEST_SERVICES.md` "Usage provider" section of [`@openchamber/sdk`](https://www.npmjs.com/package/@openchamber/sdk) (originally 2.8.1; this fork now depends on 2.12.0) and the public [quota contract](https://github.com/openchamber/openchamber/blob/main/packages/sdk/GUEST_SERVICES.md#usage-provider-provides-quota). Tests use the installed SDK response schema, single-card ID and that version's documentation, which is not real host end-to-end acceptance.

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
| `src/panel/data.ts` / `format.ts` / `i18n.ts` | Defensive response parsing, amount and date formatting, English copy lookup shim |
| `src/service/main.ts` / `cache.ts` / `secrets.ts` | Local service, provider adapters, configuration/account cache invalidation and public response redaction |
| `src/service/quota.ts` / `contribution.ts` | Host quota provider validation and single-card window mapping |
| `src/service/opencode-config.ts` / `custom.ts` / `normalize.ts` | OpenCode provider discovery, custom API mapping/validation and response normalization |
| `src/shared/` | Shared types, i18n helpers, JSON paths and URL normalization |
| `panel/index.html` / `panel/section.html` | The two panel entry points |
| `ui/` | Shared navigation, native styles, scrollbar helper and folded Work Status summary |
| `scripts/build.mjs` | esbuild build and watch mode |
| `package.json` `openchamber` field | Panel, statusSection, service and quota manifest |
| `tests/` | Node unit tests and isolated HTTP integration tests |

`npm test` builds first, then runs the regression suite (65 tests in this sync). Use `npm run build` for a single build and `npm run watch` for continuous builds. `npm run preview` serves the built artifacts on `127.0.0.1` with synthetic provider data and never reads real credentials or balances; it is a display fixture, not a proxy for the real service or all management operations. CSS is compiled into both panel bundles; no external style requests are made.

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

## Work Status section UI specification

The structure, typography, icons, data order and host iframe limitations of the Work Status section are documented in [STATUS-SECTION.md](STATUS-SECTION.md).

## License

MIT. See [LICENSE](LICENSE). The original copyright notice is retained; this fork adds English interface copy and documentation.
