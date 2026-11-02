# Work Status section UI specification

Verified on **2026-10-26**. Applies to the Work Status section of `openchamber-balance` (`contributes.statusSection`). The source baseline is local OpenChamber **2.5.2** and `@openchamber/sdk` **2.5.2**; re-check after a host upgrade and do not treat this document as a permanent API contract.

## Conclusion

The Balance section can align its **body rows** with the built-in **Usage** section, but cannot align the **title row** through the extension API:

- The built-in Usage title row is rendered by the host and contains a "smallest window label + percentage" summary and an icon refresh button.
- The extension's `setStatusControls` supports only text buttons and selectors; there is no summary field and no icon button. The host component renders extension controls as padded ghost text buttons.
- `contributes.statusSection.source`, added in 2.5.2, lets the host draw the body directly, but its row types have no provider brand logo, no bold provider name and no title summary, so the body would be further from the built-in Usage section than the current iframe. The extension therefore keeps `entry` and does not declare `source`.

Body alignment follows the row component actually used by the host's built-in Usage section: 28px fixed row height, 13px text, muted values, 6px radius, 8px inline spacing; title-row differences are recorded as a known API limitation.

## Host structure baseline

| Host part | 2.5.2 behaviour | Extension response |
| --- | --- | --- |
| Section shell | The host renders the title, icon, collapse arrow and section spacing | Do not repeat the title in the body |
| Title actions | `statusControls` supports at most 4 buttons/selectors, rendered as text buttons; no summary or icon buttons | Use only the short **Refresh** and **Manage** labels |
| Body rows | Built-in Usage uses the `qs` row: 28px high, 13px text, muted text, 6px radius, 4px padding | Use the same row structure, not cards |
| Provider icon | Built-in Usage uses the provider logo; images are 14px, original colour/black in the light theme and inverted to white in the dark theme | Use the same bundled source icons, coloured with foreground |
| Section height | The host adjusts through `setHeight` by content; frame limit 320px | Do not depend on a fixed height and do not reserve blank space |
| status frame | The host adds `mx-1` (4px left/right margin) and `rounded-md` to the iframe wrapper; the iframe itself is `bg-transparent` | Do not add a background to the body; set inline padding to 0 so the net indent matches `qs` `px-1` |

Reference source locations (minified names are only for this 2.5.2 check, not stable import paths):

- Built-in Usage section: `E9t` in `web-dist`; row component `qs`; title shell `Xd`.
- Extension status controls: `setStatusControls` / `onStatusControl` from `@openchamber/sdk`; host render component `e8t`.
- Host frame shell: `j8t`; the iframe status background is set to `bg-transparent` by the host.
- `statusSection.source`: SDK 2.5.2 `StatusSectionSource`, `GuestStatusView`, `guestStatusViewSchema`; host draw components `k8t` / `w8t`.
- Command Code icon: `command-code.svg` from the host assets (inline data URL of `provider-logos/command-code.svg`).
- StepFun icon: `https://models.dev/logos/stepfun.svg`, the same source the host uses for providers without a local logo.

## Title row

1. The section title, icon and collapse arrow come from the host; do not add another "Balance" title to the extension body.
2. When `features.statusControls` is available, register with `setStatusControls` after `host.onReady`:
   - `Refresh`: `kind: "button"`, disabled while loading.
   - `Manage`: `kind: "button"`, disabled until initialized.
3. Dispatch by `id` in `onStatusControl`; Refresh reuses the panel's forced refresh, Manage reuses `openManager` to open the same Balance side panel.
4. De-duplicate control state changes before sending to avoid host rate limits; only when registration fails or the host does not support it, show the old toolbar at the top of the body.
5. Do not put an "updated at" time in the title row. Keep the time in the full panel and the status section title compact.

> Limitation: extension status controls are host-provided text buttons and cannot reproduce the built-in Usage "summary + refresh icon" combination. Do not draw a second title row for this and do not switch to `source` for the title row.

## Body rows

Use flat rows uniformly: no card background, border, large amount or progress bar.

| Item | Specification (matching host `qs`) |
| --- | --- |
| Row height | `28px`, `min-height: 28px` |
| Row padding | `0`; the host status frame wrapper `mx-1` provides 4px, so the net indent matches `qs` `px-1` |
| Row radius | `6px` (`rounded-md`) |
| Row spacing | `0`; no extra margin between providers |
| Body font size | `13px` (`text-[0.8125rem]`) |
| line-height | Inherit `.bx` `1.5`; do not set `1.45` separately |
| Label colour | `var(--oc-muted)` |
| Value colour | `var(--oc-muted)`, `tabular-nums` |
| Value weight | `400`, no extra bold |
| Provider name | `13px`, `600`, `var(--oc-fg)` |
| Reset time | `11px`, muted, after the window label; today shows the time only, other days show short month/day, weekday and time |
| Provider icon | `14px`, `var(--oc-fg)`, 8px from the name; do not use muted |
| Between sections | Controlled by the host `mt-5` (20px); the body adds no margin |
| Background | Transparent; do not draw a `surface-muted` or `surface-background` block |

Row structure:

```text
[provider icon] Provider name                        [optional: status]
Window label  Reset time                            Percentage
Window label  Reset time                            Percentage
Balance                                             Amount
```

## Data order and trade-offs

1. Render usage windows first, then **Balance**; this matches the built-in Usage order.
2. When Command Code already shows 5-hour, weekly or monthly windows, do not show **Balance**; the total would duplicate the monthly quota.
3. Keep **Balance** for StepFun when there are no windows.
4. The plan after the provider name (such as `GOAT` or `Prepaid`) does not take up status-section text; it goes into the `title` tooltip of the provider row. The full panel still shows the plan.
5. When a query fails:
   - Without balance/windows: place the error text on the right of the provider row, matching built-in Usage's provider status after the name; `role="alert"`, with the full reason in `title`.
   - With historical data: keep a muted error row and state "showing the last successful result"; this is the Balance extension's explicit stale notice. Built-in Usage uses only a tooltip; the difference is intentional.
6. When a provider is healthy but has no balance or windows: place "Connected, but the API does not provide a balance or quota yet" on the right of the provider row instead of a separate row; this approximates the built-in provider status.
7. When a provider has no balance, windows or error, do not invent a value and do not show 0.

## Icons

- Command Code: use the host's `command-code.svg`, inlined in `src/panel/provider-icons.ts`, with no network dependency.
- StepFun: use `stepfun.svg` from models.dev, matching the host's handling of providers without a local logo.
- Icons use `currentColor` with `var(--oc-fg)`, matching the host logo images (black in the light theme, inverted to white in the dark theme). Do not use muted.
- Do not force a generic icon onto an unknown provider; when adding a provider, first check whether the host has a matching logo.

## Height and narrow layout

- `statusSection.height` in the manifest is an initial hint and does not guarantee the final height; keep using `setHeight` when the body changes.
- In a 280–320px narrow layout, keep single-line ellipsis: provider name, window label and status text may truncate; values do not wrap.
- Do not nest a scroll area inside a row; long error messages are scrolled or truncated by the outer section.

## 2.5.2 `statusSection.source` check

2.5.2 adds `statusSection.source: { path, interval? }`, which lets the host periodically `GET` the extension service and draw a `GuestStatusView` without an iframe. It solves frame background, padding and font fallback, but does not fit this extension:

1. Row content is `line` / `note`; `line.icon` accepts only Remixicon names, so Command Code/StepFun brand SVGs cannot be used.
2. Row labels are uniformly muted 13px; provider names cannot be rendered as `font-semibold` + foreground.
3. The title row is still drawn by the host `Xd` and text controls, so `source` still cannot provide the built-in Usage summary or icon refresh.
4. `source` can declare only one section; hosts that support it prefer source, and only older hosts fall back to `entry`, so it cannot be chosen per host.
5. Source polling is host behaviour; this extension has no timed upstream refresh today. Returning only the cache on the service side would still introduce an extra host polling path.

Keep `entry` + `setStatusControls`. Re-evaluate if the host adds brand icons, rich text or summaries to `GuestStatusView`, or icons and summaries to status controls.

## Implementation locations

| File | Responsibility |
| --- | --- |
| `src/panel/main.ts` | `IS_SECTION` branch, `setStatusControls`, `renderStatusProvider`, window/balance row order, inline provider status |
| `src/panel/style.css` | Transparent background, net 4px indent, row layout and narrow-layout overrides under `html[data-oc-surface="status"]` |
| `src/panel/format.ts` | Status-section reset time format (today shows the time only) |
| `src/panel/provider-icons.ts` | Inline SVGs for Command Code / StepFun |
| `package.json` | Title, initial height and entry of `contributes.statusSection` |
| `panel/section.html` / `panel/section.js` | Built status-section entry and script; do not edit the artifacts by hand |

## Acceptance checklist

- [ ] When the host supports status controls, Refresh/Manage appear in the title row and the body has no second title or toolbar.
- [ ] When the host does not support them, the body toolbar returns and refresh/manage still work.
- [ ] Row height 28px, body 13px, provider name 600/foreground, values muted/tabular, no cards/progress bars/large amounts.
- [ ] The status iframe background is transparent with no self-drawn light block; row padding is 0 and the net indent matches the host `qs` 4px.
- [ ] Command Code and StepFun use their official icons in foreground; unknown providers show no invented icon.
- [ ] Window rows precede the balance row; reset time is 11px; today shows the time only, other days show short month/day, weekday and time.
- [ ] No extra margin between providers; section spacing is controlled by the host.
- [ ] Readable in light/dark themes, a 280px narrow layout, while loading, when a query fails and with long names.
- [ ] `npm run typecheck` and `npm test` pass; verify against the real host after reloading, not only in the preview.
