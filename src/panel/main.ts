// Two host surfaces share rendering; the status bundle never mounts relay management.
declare const IS_SECTION: boolean;
import { connectHost, HostRequestError, type GuestRequestMethod, type GuestStatusControl } from '@openchamber/sdk';
import { applyHostReady, mountButton, mountTabs, mountTextField, mountSpinner } from '@openchamber/sdk/ui';
import type { Provider, PublicRelay, UsageWindow } from '../shared/types.ts';
import { changesRelayOrigin, normalizeRelayUrl } from '../shared/relay-url.ts';
import { asNumber, parseProvider, parseRelay } from './data.ts';
import { formatBalance, formatReset, formatStatusReset, formatTime } from './format.ts';
import css from './style.css';
import { COMMAND_CODE_ICON, STEPFUN_ICON } from './provider-icons.ts';
import native from '../../ui/native.css';
import { openManager } from '../../ui/navigation.ts';

const host = connectHost({ requestTimeoutMs: 30_000 });
const root = document.querySelector<HTMLElement>('#root');
if (!root) throw new Error('Missing #root');
const style = document.createElement('style');
style.textContent = native + css;
document.head.append(style);
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text?: string): HTMLElementTagNameMap[K] => {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};

let providers: Provider[] = [];
let relays: PublicRelay[] = [];
let fetchedAt: number | null = null;
let locale = 'en-US';
let initialized = false;
let loading = false;
let loadingRelays = false;
let loadError: string | null = null;
let relayError: string | null = null;
let loadGeneration = 0;
let relayGeneration = 0;
let activeView: 'overview' | 'relays' = 'overview';
let tabSignature = '';
let editor: 'new' | PublicRelay | null = null;
let pendingDelete: string | null = null;
let operation: 'test' | 'save' | 'delete' | null = null;
let formName = '';
let formUrl = '';
let formKey = '';
let showKey = false;
let notice: { text: string; tone: 'success' | 'error' } | null = null;
let navigationMessage: string | null = null;
let statusControlsSupported = false;
let statusControlSignature = '';

const refreshBalances = (): void => { notice = null; void loadBalances(true); };
const openBalanceManager = (): void => {
  void openManager(host, { id: 'balance', name: 'Balance' }).catch((error) => { navigationMessage = error.message; render(); });
};
if (IS_SECTION) {
  host.onStatusControl((event) => {
    if (event.id === 'refresh') refreshBalances();
    else if (event.id === 'manage') openBalanceManager();
  });
}

const describeError = (error: unknown): string => {
  if (error instanceof HostRequestError) {
    if (error.code === 'NO_SERVICE') return 'Allow “Balance” to run its local service in Settings → Extensions.';
    if (error.code === 'SERVICE_FAILED') return 'The local service is not ready. Reload the extension and try again.';
    if (error.code === 'HOST_TIMEOUT') return 'The query took too long. Try again in a moment.';
    if (error.code === 'DISABLED') return 'The Balance extension is disabled. Enable it in the extension settings.';
    return 'Cannot reach the local service. Try again in a moment.';
  }
  return error instanceof Error ? error.message : 'The action failed. Try again.';
};
const request = async (method: GuestRequestMethod, path: string, options: { query?: Record<string, string>; body?: unknown } = {}): Promise<Record<string, unknown>> => {
  const response = await host.serviceRequest({ method, path, ...(options.query ? { query: options.query } : {}), ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }) });
  let data: Record<string, unknown>;
  try { data = JSON.parse(response.body) as Record<string, unknown>; }
  catch { throw new Error('The service returned unreadable data. Try again.'); }
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('The service returned data in an unexpected format.');
  if (response.status >= 400) throw new Error(typeof data.error === 'string' ? data.error : `Request failed (${response.status})`);
  return data;
};
const noteElement = (text: string, tone: 'success' | 'error' | 'warning' = 'warning'): HTMLElement => {
  const node = el('div', 'bx-notice', text);
  node.dataset.tone = tone;
  node.setAttribute('role', tone === 'error' ? 'alert' : 'status');
  return node;
};

const app = el('main', 'ext bx');
app.setAttribute('aria-label', 'Balances and quotas');
const top = el('header', 'bx-top');
const tabRoot = el('div', 'bx-tabs');
const toolbar = el('div', 'bx-toolbar');
const meta = el('div', 'bx-meta');
const count = el('span', 'bx-count');
const time = el('span', 'bx-time');
time.setAttribute('role', 'status');
meta.append(count, time);
const toolbarActions = el('div', 'bx-actions');
const refresh = mountButton(toolbarActions, { label: 'Refresh', variant: 'ghost', size: 'sm', onClick: refreshBalances });
if (IS_SECTION) mountButton(toolbarActions, { label: 'Manage', variant: 'ghost', size: 'sm', onClick: openBalanceManager });
toolbar.append(meta, toolbarActions);
top.append(toolbar);
const overview = el('section', 'bx-view');
overview.id = 'balance-overview';
overview.setAttribute('aria-label', 'Balance overview');
const alerts = el('div');
const list = el('div');
const footer = el('p', 'bx-footer', 'Balances are shown per service. Select Refresh to fetch the latest data.');
overview.append(alerts, list, footer);
const management = el('section', 'bx-view');
management.id = 'balance-relays';
management.setAttribute('aria-label', 'Relay management');
const managementContent = el('div');
const managementHead = el('div', 'bx-management-head');
managementHead.append(el('p', '', 'Manage the connections used to query balances'));
const add = mountButton(managementHead, { label: 'Add relay', size: 'sm', onClick: () => openEditor('new') });
const relayList = el('div');
managementContent.append(managementHead, relayList);
const editorRoot = el('div', 'bx-editor');
const editorHead = el('div', 'bx-editor-head');
const editorTitle = el('h2', 'bx-editor-title');
const cancel = mountButton(editorHead, { label: 'Cancel', variant: 'ghost', size: 'sm', onClick: () => closeEditor() });
editorHead.prepend(editorTitle);
const editorIntro = el('p', 'bx-editor-intro', 'Enter the connection details; you can test before saving.');
const form = el('form', 'bx-form');
form.noValidate = true;
form.addEventListener('submit', (event) => { event.preventDefault(); void saveRelay(); });
const nameRoot = el('div', 'bx-field');
const urlRoot = el('div', 'bx-field');
const keyRoot = el('div', 'bx-field');
const nameField = mountTextField(nameRoot, { label: 'Name', placeholder: 'For example: Daily use', value: '', onChange: (value) => { formName = value; nameField.update({ value, error: undefined }); clearTest(); } });
const urlField = mountTextField(urlRoot, { label: 'Service URL', placeholder: 'https://relay.example.com', value: '', helper: 'Paste the site address or an API URL ending in /v1.', onChange: (value) => { formUrl = value; urlField.update({ value, error: undefined }); clearTest(); } });
const keyField = mountTextField(keyRoot, { label: 'API Key', placeholder: "Enter this site's API Key", password: true, mono: true, value: '', onChange: (value) => { formKey = value; keyField.update({ value, error: undefined }); clearTest(); } });
const keyActions = el('div', 'bx-key-actions');
const reveal = mountButton(keyActions, { label: 'Show key', variant: 'ghost', size: 'xs', onClick: () => { showKey = !showKey; keyField.update({ password: !showKey }); reveal.update({ label: showKey ? 'Hide key' : 'Show key' }); } });
keyRoot.append(keyActions);
const testNote = el('div');
const formActions = el('div', 'bx-form-actions');
const test = mountButton(formActions, { label: 'Test connection', variant: 'outline', size: 'sm', onClick: () => { void testRelay(); } });
const saveRoot = el('span');
const save = mountButton(saveRoot, { label: 'Save', size: 'sm', onClick: () => {} });
saveRoot.querySelector('button')!.type = 'submit';
formActions.append(saveRoot);
form.append(nameRoot, urlRoot, keyRoot, testNote, formActions);
editorRoot.append(editorHead, editorIntro, form);
management.append(managementContent, editorRoot);
const tabs = !IS_SECTION ? mountTabs(tabRoot, { items: [{ id: 'overview', label: 'Overview' }, { id: 'relays', label: 'Relays' }], activeId: 'overview', onChange: (id) => {
  activeView = id === 'relays' ? 'relays' : 'overview';
  render();
  if (activeView === 'relays') void loadRelays();
} }) : null;
if (!IS_SECTION) top.prepend(tabRoot);
if (!IS_SECTION) app.append(top);
app.append(overview);
if (!IS_SECTION) app.append(management);
root.append(app);

const inputs = [nameRoot, urlRoot, keyRoot].map((field, index) => {
  const input = field.querySelector('input')!;
  const note = field.querySelector('.oc-sdk-field-note')!;
  input.id = ['relay-name', 'relay-url', 'relay-key'][index];
  input.name = input.id;
  input.setAttribute('aria-label', ['Name', 'Service URL', 'API Key'][index]);
  input.autocomplete = index === 2 ? 'new-password' : 'off';
  input.spellcheck = false;
  input.maxLength = [60, 2048, 4096][index];
  note.id = `${input.id}-hint`;
  input.setAttribute('aria-describedby', note.id);
  return input;
});
inputs[1].inputMode = 'url';
const clearTest = (): void => { testNote.replaceChildren(); };
const syncBusy = (): void => {
  const busy = operation !== null;
  nameField.update({ disabled: busy });
  urlField.update({ disabled: busy });
  keyField.update({ disabled: busy });
  cancel.update({ disabled: busy });
  reveal.update({ disabled: busy });
  add.update({ disabled: busy || Boolean(relayError) || loadingRelays });
  test.update({ disabled: busy, loading: operation === 'test', label: operation === 'test' ? 'Testing…' : 'Test connection' });
  save.update({ disabled: busy, loading: operation === 'save', label: operation === 'save' ? 'Saving…' : editor === 'new' ? 'Add relay' : 'Save changes' });
};
function openEditor(value: 'new' | PublicRelay): void {
  if (operation) return;
  editor = value;
  pendingDelete = null;
  formName = value === 'new' ? '' : value.name;
  formUrl = value === 'new' ? '' : value.baseUrl;
  formKey = '';
  showKey = false;
  nameField.update({ value: formName, error: undefined });
  urlField.update({ value: formUrl, error: undefined });
  keyField.update({ value: '', error: undefined, password: true, placeholder: value === 'new' ? "Enter this site's API Key" : 'Leave blank to keep the existing key', helper: value === 'new' ? 'The full key is not shown after saving.' : 'Leave blank to keep the existing key; re-enter it when changing sites.' });
  reveal.update({ label: 'Show key' });
  clearTest();
  activeView = 'relays';
  render();
  management.scrollTop = 0;
  inputs[0].focus();
}
function closeEditor(): void {
  if (operation) return;
  editor = null;
  formKey = '';
  keyField.update({ value: '', password: true });
  clearTest();
  render();
  managementHead.querySelector('button')?.focus();
}
const validate = (requireName: boolean): { name: string; baseUrl: string; apiKey: string; id?: string } | null => {
  nameField.update({ error: undefined }); urlField.update({ error: undefined }); keyField.update({ error: undefined });
  let first: HTMLInputElement | null = null;
  if (requireName && !formName.trim()) { nameField.update({ error: 'Give this connection a recognizable name.' }); first = inputs[0]; }
  let baseUrl = '';
  try { baseUrl = normalizeRelayUrl(formUrl); }
  catch (error) { urlField.update({ error: describeError(error) }); first ??= inputs[1]; }
  let needsKey = editor === 'new';
  if (baseUrl && editor && editor !== 'new') needsKey = changesRelayOrigin(editor.baseUrl, baseUrl);
  if (needsKey && !formKey.trim()) { keyField.update({ error: editor === 'new' ? 'Enter an API Key.' : "When changing sites, enter the new site's API Key." }); first ??= inputs[2]; }
  if (first) { first.focus(); return null; }
  return { name: formName.trim(), baseUrl, apiKey: formKey.trim(), ...(editor && editor !== 'new' ? { id: editor.id } : {}) };
};
async function testRelay(): Promise<void> {
  if (operation || !editor) return;
  const data = validate(false);
  if (!data) return;
  operation = 'test'; clearTest(); syncBusy();
  try {
    const result = await request('POST', '/relays/test', { body: data });
    if (result.ok !== true) throw new Error(typeof result.error === 'string' ? result.error : 'Connection failed. Check the address and key.');
    const balance = result.balance as { value?: unknown; unit?: unknown } | null;
    const amount = balance && asNumber(balance.value) !== null ? ` · available ${formatBalance(asNumber(balance.value), typeof balance.unit === 'string' ? balance.unit : 'USD', locale)}` : '';
    testNote.replaceChildren(noteElement(`Connected${amount}. Not saved yet.`, 'success'));
  } catch (error) { testNote.replaceChildren(noteElement(describeError(error), 'error')); }
  finally { operation = null; syncBusy(); }
}
async function saveRelay(): Promise<void> {
  if (operation || !editor) return;
  const data = validate(true);
  if (!data) return;
  operation = 'save'; clearTest(); syncBusy();
  try {
    const result = await request('POST', '/relays', { body: data });
    relayGeneration += 1;
    loadingRelays = false;
    setRelays(result);
    editor = null;
    formKey = '';
    keyField.update({ value: '', password: true });
    activeView = 'overview';
    notice = { text: `Saved “${data.name}”.`, tone: 'success' };
    render();
    await loadBalances(true);
  } catch (error) { testNote.replaceChildren(noteElement(describeError(error), 'error')); }
  finally { operation = null; render(); }
}
async function deleteRelay(relay: PublicRelay): Promise<void> {
  if (operation) return;
  operation = 'delete'; render();
  try {
    const result = await request('DELETE', '/relays', { query: { id: relay.id } });
    relayGeneration += 1;
    loadingRelays = false;
    setRelays(result);
    providers = providers.filter((provider) => provider.id !== `relay:${relay.id}`);
    pendingDelete = null;
    await loadBalances(true);
  } catch (error) { relayError = describeError(error); }
  finally { operation = null; render(); }
}
const setRelays = (payload: Record<string, unknown>): void => {
  if (!Array.isArray(payload.relays)) throw new Error('The service did not return a relay list. Try again.');
  relays = payload.relays.map(parseRelay).filter((relay): relay is PublicRelay => relay !== null);
  relayError = null;
};

const renderWindow = (window: UsageWindow): HTMLElement => {
  const node = el('div', 'bx-window');
  node.dataset.tone = window.usedPercent >= 90 ? 'error' : window.usedPercent >= 70 ? 'warning' : 'normal';
  const row = el('div', 'bx-window-head');
  row.append(el('span', 'bx-window-label', window.label), el('span', 'bx-percent', `Used ${Math.round(window.usedPercent)}%`));
  const track = el('div', 'bx-track');
  track.setAttribute('role', 'progressbar');
  track.setAttribute('aria-label', `${window.label} used quota`);
  track.setAttribute('aria-valuemin', '0'); track.setAttribute('aria-valuemax', '100');
  track.setAttribute('aria-valuenow', String(Math.round(window.usedPercent)));
  const fill = el('div', 'bx-fill'); fill.style.width = `${Math.max(0, Math.min(100, window.usedPercent))}%`; track.append(fill);
  const foot = el('div', 'bx-window-foot');
  if (window.detail) foot.append(el('span', '', window.detail));
  const reset = formatReset(window.resetAt, locale);
  if (reset) { const text = el('span', 'bx-reset', reset); text.title = new Date(window.resetAt!).toLocaleString(locale); foot.append(text); }
  node.append(row, track);
  if (foot.childNodes.length) node.append(foot);
  return node;
};
const providerIcon = (providerId: string): SVGSVGElement | null => {
  const svg = providerId === 'command-code'
    ? COMMAND_CODE_ICON
    : providerId.startsWith('stepfun') ? STEPFUN_ICON : null;
  if (!svg) return null;
  const template = document.createElement('template');
  template.innerHTML = svg;
  const node = template.content.firstElementChild;
  if (!(node instanceof SVGSVGElement)) return null;
  node.setAttribute('class', 'bx-status-provider-icon');
  node.setAttribute('aria-hidden', 'true');
  node.setAttribute('focusable', 'false');
  return node;
};

const statusRow = (
  label: string,
  value: string,
  options: { reset?: string; title?: string; tone?: 'warning' | 'error'; muted?: boolean } = {},
): HTMLElement => {
  const row = el('div', 'bx-status-row');
  if (options.title) row.title = options.title;
  const labelWrap = el('span', 'bx-status-label-wrap');
  labelWrap.append(el('span', 'bx-status-label', label));
  if (options.reset) labelWrap.append(el('span', 'bx-status-reset', options.reset));
  const valueNode = el('span', 'bx-status-value', value);
  if (options.tone) valueNode.dataset.tone = options.tone;
  if (options.muted) valueNode.dataset.muted = 'true';
  row.append(labelWrap, valueNode);
  return row;
};

const renderStatusProvider = (provider: Provider): HTMLElement => {
  const node = el('article', 'bx-status-provider');
  node.setAttribute('aria-label', provider.name);
  const head = el('div', 'bx-status-row bx-status-provider-head');
  const nameWrap = el('span', 'bx-status-name-wrap');
  const icon = providerIcon(provider.id);
  if (icon) nameWrap.append(icon);
  nameWrap.append(el('span', 'bx-status-name', provider.name));
  head.append(nameWrap);

  const hasData = Boolean(provider.balance || provider.windows.length);
  const statusText = !provider.ok
    ? provider.error ?? 'Query failed. Refresh to try again.'
    : !hasData ? 'Connected, but the API does not provide a balance or quota yet.' : null;
  if (statusText) {
    const status = el('span', 'bx-status-status', statusText);
    status.title = statusText;
    if (!provider.ok) {
      status.setAttribute('role', 'alert');
      if (provider.stale && provider.updatedAt) status.title = `${statusText} · Showing the last successful result from ${formatTime(provider.updatedAt, locale, true)}.`;
    }
    head.append(status);
  }
  const headTitle = [provider.plan, statusText].filter(Boolean).join(' · ');
  if (headTitle) head.title = headTitle;
  node.append(head);

  for (const window of provider.windows) {
    const reset = formatReset(window.resetAt, locale);
    const compactReset = formatStatusReset(window.resetAt, locale);
    const tone = window.usedPercent >= 80 ? 'error' : window.usedPercent >= 50 ? 'warning' : undefined;
    node.append(statusRow(window.label, `${Math.round(window.usedPercent)}%`, {
      reset: compactReset ?? undefined,
      tone,
      title: [window.detail, reset].filter(Boolean).join(' · ') || undefined,
    }));
  }

  const balance = provider.balance;
  const showBalance = Boolean(balance && balance.value !== null
    && !(provider.id === 'command-code' && provider.windows.length > 0));
  if (showBalance && balance) {
    node.append(statusRow('Balance', formatBalance(balance.value, balance.unit, locale), {
      title: provider.stale ? 'Balance from the last successful query' : undefined,
    }));
  }

  if (!provider.ok && hasData) {
    const error = el('div', 'bx-status-row bx-status-error', provider.error ?? 'Query failed. Refresh to try again.');
    error.setAttribute('role', 'alert');
    if (provider.stale && provider.updatedAt) error.title = `Showing the last successful result from ${formatTime(provider.updatedAt, locale, true)}.`;
    node.append(error);
  }

  return node;
};

const renderProvider = (provider: Provider): HTMLElement => {
  const node = el('article', 'bx-provider');
  node.setAttribute('aria-label', provider.name);
  const header = el('div', 'bx-provider-head');
  const identity = el('div');
  const name = el('h2', 'bx-name', provider.name); name.title = provider.name;
  identity.append(name);
  if (provider.plan) identity.append(el('div', 'bx-plan', provider.plan));
  const balance = el('div', 'bx-balance');
  const value = provider.balance?.value ?? null;
  const unit = provider.balance?.unit ?? '';
  balance.append(el('strong', 'bx-amount', formatBalance(value, unit, locale)), el('span', 'bx-amount-label', value !== null ? (provider.stale ? 'Last balance' : unit === 'credits' ? 'Credits left' : 'Available balance') : 'No balance available'));
  header.append(identity, balance);
  node.append(header);
  if (provider.detail) node.append(el('p', 'bx-detail', provider.detail));
  if (provider.windows.length) { const windows = el('div', 'bx-windows'); windows.append(...provider.windows.map(renderWindow)); node.append(windows); }
  if (!provider.ok) {
    const warning = noteElement(provider.error ?? 'Query failed. Refresh to try again.', provider.stale ? 'warning' : 'error');
    if (provider.stale && provider.updatedAt) warning.append(el('p', '', `Showing the last successful result from ${formatTime(provider.updatedAt, locale, true)}.`));
    node.append(warning);
  } else if (!provider.balance && !provider.windows.length && !provider.detail) node.append(el('p', 'bx-detail', 'Connected, but the API does not provide a balance or quota yet.'));
  return node;
};
const empty = (title: string, body: string, action?: () => void, label = 'Add relay'): HTMLElement => {
  const node = el('div', 'bx-empty'); node.append(el('h2', '', title), el('p', '', body));
  if (action) mountButton(node, { label, size: 'sm', onClick: action });
  return node;
};
function renderRelays(): void {
  relayList.replaceChildren();
  if (relayError) {
    const message = noteElement(relayError, 'error');
    mountButton(message, { label: 'Retry', size: 'sm', variant: 'ghost', onClick: () => { void loadRelays(); } });
    relayList.append(message);
  }
  if (loadingRelays && !relays.length) { relayList.append(el('p', 'bx-detail', 'Loading relays…')); return; }
  if (!relays.length && !relayError) relayList.append(empty('No relays yet', 'Add a connection to see its balance and quota in the overview.'));
  for (const relay of relays) {
    const row = el('div', 'bx-relay');
    const line = el('div', 'bx-relay-line');
    const info = el('div', 'bx-relay-info');
    info.append(el('h3', 'bx-relay-name', relay.name), el('p', 'bx-relay-url', relay.baseUrl));
    const actions = el('div', 'bx-relay-actions');
    mountButton(actions, { label: 'Edit', size: 'sm', variant: 'ghost', disabled: operation !== null, onClick: () => openEditor(relay) });
    mountButton(actions, { label: 'Remove', size: 'sm', variant: 'ghost', disabled: operation !== null, onClick: () => { pendingDelete = relay.id; renderRelays(); } });
    line.append(info, actions); row.append(line);
    if (pendingDelete === relay.id) {
      const confirmation = noteElement(`Remove the connection “${relay.name}”? The stored key will be deleted from the local configuration.`);
      const buttons = el('div', 'bx-actions');
      mountButton(buttons, { label: 'Cancel', size: 'sm', variant: 'ghost', disabled: operation !== null, onClick: () => { pendingDelete = null; renderRelays(); } });
      mountButton(buttons, { label: 'Remove', size: 'sm', variant: 'destructive', loading: operation === 'delete', onClick: () => { void deleteRelay(relay); } });
      confirmation.append(buttons); row.append(confirmation);
    }
    relayList.append(row);
  }
}
const syncStatusControls = (): void => {
  if (!IS_SECTION || !statusControlsSupported) return;
  const controls: GuestStatusControl[] = [
    { kind: 'button', id: 'refresh', label: 'Refresh', disabled: loading || !initialized },
    { kind: 'button', id: 'manage', label: 'Manage', disabled: !initialized },
  ];
  const signature = JSON.stringify(controls);
  if (signature === statusControlSignature) return;
  statusControlSignature = signature;
  void host.setStatusControls(controls).catch(() => {
    statusControlsSupported = false;
    statusControlSignature = '';
    if (!top.isConnected) app.prepend(top);
  });
};

function render(): void {
  const errors = providers.filter((provider) => !provider.ok).length;
  count.textContent = IS_SECTION ? '' : `${providers.length} ${providers.length === 1 ? 'service' : 'services'}${errors ? ` · ${errors} to retry` : ''}`;
  time.textContent = loading ? 'Updating…' : fetchedAt ? `Updated ${formatTime(fetchedAt, locale, new Date(fetchedAt).toDateString() !== new Date().toDateString())}` : '';
  time.title = fetchedAt ? new Date(fetchedAt).toLocaleString(locale) : '';
  refresh.update({ loading, disabled: !initialized, label: loading ? 'Refreshing' : 'Refresh' });
  overview.hidden = !IS_SECTION && activeView !== 'overview';
  management.hidden = IS_SECTION || activeView !== 'relays';
  footer.hidden = IS_SECTION || providers.length === 0;
  list.setAttribute('aria-busy', String(loading));
  alerts.replaceChildren();
  if (navigationMessage) alerts.append(noteElement(navigationMessage));
  if (notice) alerts.append(noteElement(notice.text, notice.tone));
  if (loadError) alerts.append(noteElement(`${loadError}${providers.length ? ' The last data remains visible.' : ''}`, 'error'));
  list.replaceChildren();
  if (!initialized || (loading && !providers.length)) {
    const pending = el('div', 'bx-loading'); mountSpinner(pending, { label: initialized ? 'Loading balances…' : 'Connecting to OpenChamber…' }); list.append(pending);
  } else if (!providers.length) {
    list.append(empty(loadError ? 'Balances are unavailable' : 'No balances to show', loadError ? "Select Refresh to try again, or check the extension's local service permission." : 'Configure Command Code or StepFun in OpenCode, or add a relay.', IS_SECTION ? undefined : () => openEditor('new')));
  } else list.append(...providers.map(IS_SECTION ? renderStatusProvider : renderProvider));
  syncStatusControls();
  if (!IS_SECTION) {
    const signature = `${activeView}:${relays.length}`;
    if (signature !== tabSignature) {
      const hadFocus = tabRoot.contains(document.activeElement);
      tabs?.update({ activeId: activeView, items: [{ id: 'overview', label: 'Overview' }, { id: 'relays', label: 'Relays', count: relays.length || undefined }] });
      tabSignature = signature;
      tabRoot.querySelector('[role="tablist"]')?.setAttribute('aria-label', 'Balance views');
      for (const tab of tabRoot.querySelectorAll<HTMLElement>('[role="tab"]')) {
        tab.id = `balance-tab-${tab.dataset.id}`;
        tab.setAttribute('aria-controls', `balance-${tab.dataset.id}`);
        if (hadFocus && tab.dataset.id === activeView) tab.focus();
      }
      overview.setAttribute('role', 'tabpanel');
      overview.setAttribute('aria-labelledby', 'balance-tab-overview');
      management.setAttribute('role', 'tabpanel');
      management.setAttribute('aria-labelledby', 'balance-tab-relays');
    }
    managementContent.hidden = editor !== null;
    editorRoot.hidden = editor === null;
    editorTitle.textContent = editor === 'new' ? 'Add relay' : 'Edit relay';
    if (!editor) renderRelays();
    syncBusy();
  }
}
async function loadBalances(force = false): Promise<void> {
  if (loading && !force) return;
  const generation = ++loadGeneration;
  loading = true; loadError = null; render();
  try {
    const payload = await request('GET', '/balances', force ? { query: { refresh: '1' } } : {});
    if (generation !== loadGeneration) return;
    if (!Array.isArray(payload.providers)) throw new Error('The service did not return a valid balance list.');
    providers = payload.providers.map(parseProvider).filter((provider): provider is Provider => provider !== null);
    fetchedAt = asNumber(payload.fetchedAt);
  } catch (error) { if (generation === loadGeneration) loadError = describeError(error); }
  finally { if (generation === loadGeneration) { loading = false; render(); } }
}
async function loadRelays(): Promise<void> {
  if (IS_SECTION || loadingRelays) return;
  const generation = ++relayGeneration;
  loadingRelays = true; relayError = null; render();
  try { const payload = await request('GET', '/relays'); if (generation === relayGeneration) setRelays(payload); }
  catch (error) { if (generation === relayGeneration) relayError = describeError(error); }
  finally { if (generation === relayGeneration) { loadingRelays = false; render(); } }
}
host.onReady((context) => {
  applyHostReady(context, document.documentElement);
  // The interface copy is English; date and number formatting follow the host locale.
  locale = context.locale || 'en-US';
  document.documentElement.lang = 'en';
  statusControlsSupported = IS_SECTION && context.features?.statusControls === true;
  if (IS_SECTION && !statusControlsSupported && !top.isConnected) app.prepend(top);
  if (initialized) { render(); return; }
  initialized = true;
  void loadBalances();
  if (!IS_SECTION) void loadRelays();
});
if (IS_SECTION) {
  let lastHeight = -1;
  new ResizeObserver(() => {
    const height = Math.ceil(app.getBoundingClientRect().height);
    if (height > 0 && height !== lastHeight) { lastHeight = height; void host.setHeight(height).catch(() => undefined); }
  }).observe(app);
}
render();
