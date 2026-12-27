// src/service/main.ts
import http from "node:http";
import fs2 from "node:fs";
import os from "node:os";
import path2 from "node:path";
import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import { AsyncLocalStorage } from "node:async_hooks";

// src/shared/relay-url.ts
var normalizeRelayUrl = (input) => {
  const value = input.trim();
  if (!value) throw new Error("Enter a service URL");
  let url;
  try {
    url = new URL(value.includes("://") ? value : `https://${value}`);
  } catch {
    throw new Error("Enter a valid service URL, for example https://relay.example.com");
  }
  if (!["https:", "http:"].includes(url.protocol) || !url.hostname) {
    throw new Error("The service URL must use HTTP or HTTPS");
  }
  if (url.username || url.password || url.search || url.hash) {
    throw new Error("The service URL must not contain credentials, query parameters or a fragment");
  }
  const pathname = url.pathname.replace(/\/+$/, "").replace(/\/v1$/i, "");
  return `${url.origin}${pathname}`;
};
var changesRelayOrigin = (previous, next) => new URL(normalizeRelayUrl(previous)).origin !== new URL(normalizeRelayUrl(next)).origin;
var normalizeEndpointUrl = (input) => {
  const value = input.trim();
  if (!value) throw new Error("Enter the API URL.");
  let url;
  try {
    url = new URL(value.includes("://") ? value : `https://${value}`);
  } catch {
    throw new Error("Enter a valid API URL, such as https://api.example.com/v1/balance.");
  }
  if (!["https:", "http:"].includes(url.protocol) || !url.hostname) {
    throw new Error("API URLs support only HTTP or HTTPS.");
  }
  if (url.username || url.password || url.hash) {
    throw new Error("API URLs cannot contain credentials or fragments.");
  }
  return url.toString();
};
var changesEndpointOrigin = (previous, next) => new URL(normalizeEndpointUrl(previous)).origin !== new URL(normalizeEndpointUrl(next)).origin;

// src/service/cache.ts
var createBalanceCache = (load) => {
  let cached = null;
  let previous = [];
  let revision = 0;
  const pending = /* @__PURE__ */ new Map();
  let tail = Promise.resolve();
  const get = async (force = false, providerId) => {
    const started = revision;
    if (!force && cached) return cached;
    if (!cached) providerId = void 0;
    const scope = providerId ?? "*";
    let entry = pending.get(scope);
    if (!entry || entry.revision !== started) {
      const promise = tail.catch(() => void 0).then(async () => {
        if (revision !== started) return { fetchedAt: Date.now(), providers: [] };
        const result = await load(previous, providerId);
        if (revision === started) {
          const providers = providerId ? previous.flatMap((provider) => provider.id === providerId ? result.providers.filter((item) => item.id === providerId) : [provider]) : result.providers;
          if (providerId && !previous.some((provider) => provider.id === providerId)) {
            providers.push(...result.providers.filter((provider) => provider.id === providerId));
          }
          cached = { ...result, providers };
          previous = providers;
          return cached;
        }
        return result;
      });
      entry = { revision: started, promise };
      pending.set(scope, entry);
      tail = promise;
      void promise.finally(() => {
        if (pending.get(scope)?.promise === promise) pending.delete(scope);
      }).catch(() => void 0);
    }
    try {
      const result = await entry.promise;
      return revision === started ? result : get();
    } catch (error) {
      if (revision !== started) return get();
      throw error;
    }
  };
  const invalidate = (providerId) => {
    revision += 1;
    cached = null;
    previous = providerId ? previous.filter((provider) => provider.id !== providerId) : [];
    tail = Promise.resolve();
  };
  return { get, invalidate };
};
var failedProvider = (id, name, error, previous) => ({
  id,
  name,
  ok: false,
  plan: previous?.plan ?? null,
  balance: previous?.balance ?? null,
  detail: previous?.detail ?? null,
  windows: previous?.windows ?? [],
  updatedAt: previous?.updatedAt ?? null,
  stale: previous?.updatedAt != null,
  error
});

// src/service/normalize.ts
var asNumber = (value) => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
};
var clampPercent = (value) => Math.min(100, Math.max(0, value));
var toTimestamp = (value) => {
  const numeric = asNumber(value);
  if (numeric !== null) {
    if (numeric <= 0) return null;
    const ms = numeric < 1e12 ? numeric * 1e3 : numeric;
    return Math.round(ms);
  }
  if (typeof value === "string") {
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? null : Math.round(parsed);
  }
  return null;
};
var formatReset = (timestamp) => {
  if (timestamp === null) return null;
  const date = new Date(timestamp);
  if (!Number.isFinite(date.getTime())) return null;
  const now = /* @__PURE__ */ new Date();
  const sameDay = date.toDateString() === now.toDateString();
  return sameDay ? date.toLocaleTimeString(void 0, { hour: "2-digit", minute: "2-digit" }) : date.toLocaleString(void 0, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
};
var makeWindow = (key, label, usedPercent, resetAtRaw, detail) => {
  const used = clampPercent(usedPercent);
  const resetAt = toTimestamp(resetAtRaw);
  return {
    key,
    label,
    usedPercent: used,
    remainingPercent: clampPercent(100 - used),
    resetAt,
    resetAtText: formatReset(resetAt),
    detail: detail ?? null
  };
};
var windowFromCounts = (key, label, usedRaw, capRaw, resetAtRaw) => {
  const used = asNumber(usedRaw);
  const cap = asNumber(capRaw);
  if (used === null || cap === null || cap <= 0) return null;
  const round = (value) => (Math.round(value * 100) / 100).toString();
  return makeWindow(key, label, used / cap * 100, resetAtRaw, `${round(used)} / ${round(cap)}`);
};
var moneyLabel = (value, unit) => {
  const symbol = unit === "USD" || unit === "$" ? "$" : unit === "CNY" || unit === "\xA5" ? "\xA5" : "";
  return symbol ? `${symbol}${value.toFixed(2)}` : `${Math.round(value * 10) / 10} ${unit}`;
};
var shortPlanLabel = (plan) => {
  if (!plan) return null;
  if (!/^[a-z0-9]+(?:[-_][a-z0-9]+)+$/i.test(plan)) return plan;
  const last = plan.split(/[-_]/).pop() ?? plan;
  return last.toUpperCase();
};
var makeBalance = (value, unit) => value === null ? null : { value, label: moneyLabel(value, unit), unit };

// src/service/custom.ts
var pathTokens = (path3) => {
  const cleaned = path3.trim().replace(/^\$\.?/, "");
  if (!cleaned) return [];
  return cleaned.replace(/\[(\d+)\]/g, ".$1").split(".").filter((token2) => token2.length > 0);
};
var readPath = (value, path3) => {
  let current = value;
  for (const token2 of pathTokens(path3)) {
    if (token2 === "__proto__" || token2 === "prototype" || token2 === "constructor") return void 0;
    if (Array.isArray(current)) {
      const index = Number(token2);
      if (!Number.isInteger(index) || index < 0) return void 0;
      current = current[index];
    } else if (current && typeof current === "object") {
      current = current[token2];
    } else {
      return void 0;
    }
  }
  return current;
};
var textAt = (value, path3) => {
  if (!path3.trim()) return null;
  const found = readPath(value, path3);
  return typeof found === "string" && found.trim() ? found.trim() : null;
};
var numberAt = (value, path3) => {
  if (!path3.trim()) return null;
  return asNumber(readPath(value, path3));
};
var hasAnyCustomMapping = (mapping) => Boolean(
  mapping.balancePath.trim() || mapping.usedPath.trim() || mapping.limitPath.trim() || mapping.usedPercentPath.trim()
);
var validateCustomRequest = (request, options = {}) => {
  if (request.method !== "GET" && request.method !== "POST") throw new Error("The HTTP method must be GET or POST.");
  if (request.authHeader.trim().length > 100) throw new Error("The auth header name is too long.");
  if (request.headers.length > 8e3) throw new Error("The extra headers are too long.");
  if (request.body.length > 16e3) throw new Error("The request body is too long.");
  if (request.method === "GET" && request.body.trim()) throw new Error("A GET request cannot include a body.");
  const { mapping } = request;
  if (!options.allowEmptyMapping && !hasAnyCustomMapping(mapping)) {
    throw new Error("Fill in at least a balance field or a quota field.");
  }
  if (mapping.balancePath.length > 300 || mapping.usedPath.length > 300 || mapping.limitPath.length > 300 || mapping.usedPercentPath.length > 300 || mapping.resetAtPath.length > 300 || mapping.planPath.length > 300 || mapping.detailPath.length > 300) {
    throw new Error("A response field path is too long.");
  }
  if (mapping.unit.length > 20) throw new Error("The unit is too long.");
  if (mapping.windowLabel.length > 40) throw new Error("The quota window label is too long.");
};
var parseCustomContribution = (body, mapping) => {
  if (!body || typeof body !== "object") throw new Error("The custom API did not return a JSON object.");
  const unit = mapping.unit.trim() || "USD";
  const balance = numberAt(body, mapping.balancePath);
  const plan = textAt(body, mapping.planPath);
  const detail = textAt(body, mapping.detailPath);
  const windows = [];
  let usedPercent = numberAt(body, mapping.usedPercentPath);
  const used = numberAt(body, mapping.usedPath);
  const limit = numberAt(body, mapping.limitPath);
  if (usedPercent === null && used !== null && limit !== null && limit > 0) usedPercent = used / limit * 100;
  if (usedPercent !== null) {
    const resetAt = mapping.resetAtPath.trim() ? readPath(body, mapping.resetAtPath) : null;
    const countDetail = used !== null && limit !== null ? `${used} / ${limit}` : null;
    windows.push(makeWindow("custom", mapping.windowLabel.trim() || "Quota", usedPercent, resetAt, countDetail));
  }
  if (balance === null && windows.length === 0) {
    throw new Error("The custom API returned no displayable balance or quota; check the field paths.");
  }
  return {
    plan,
    balance: balance === null ? null : makeBalance(balance, unit),
    detail,
    windows
  };
};

// src/service/opencode-config.ts
import fs from "node:fs";
import path from "node:path";
var NATIVE_USAGE_PROVIDER_IDS = /* @__PURE__ */ new Set([
  "anthropic",
  "claude",
  "openai",
  "codex",
  "cursor",
  "deepseek",
  "deepinfra",
  "google",
  "gemini",
  "antigravity",
  "kimi-for-coding",
  "moonshotai",
  "openrouter",
  "zai-coding-plan",
  "zhipuai-coding-plan",
  "minimax-coding-plan",
  "minimax-cn-coding-plan",
  "github-copilot",
  "nano-gpt",
  "ollama-cloud",
  "opencode",
  "opencode-go",
  "xai",
  "zenmux",
  "kilo",
  "neuralwatt",
  "wafer",
  "exe-dev",
  "hyper",
  "cline-pass",
  "command-code",
  "commandcode",
  "stepfun-step-plan",
  "stepfun"
]);
var VALID_PROVIDER_ID = /^[a-zA-Z0-9._:@/-]{1,120}$/;
var stripJsonc = (input) => {
  let out = "";
  let inString = false;
  let escaped = false;
  let index = 0;
  while (index < input.length) {
    const ch = input[index];
    const next = input[index + 1];
    if (inString) {
      out += ch;
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === '"') inString = false;
      index += 1;
      continue;
    }
    if (ch === '"') {
      inString = true;
      out += ch;
      index += 1;
      continue;
    }
    if (ch === "/" && next === "/") {
      index += 2;
      while (index < input.length && input[index] !== "\n") index += 1;
      continue;
    }
    if (ch === "/" && next === "*") {
      index += 2;
      while (index < input.length && !(input[index] === "*" && input[index + 1] === "/")) {
        if (input[index] === "\n") out += "\n";
        index += 1;
      }
      index += 2;
      continue;
    }
    out += ch;
    index += 1;
  }
  let cleaned = "";
  inString = false;
  escaped = false;
  for (let i = 0; i < out.length; i += 1) {
    const ch = out[i];
    if (inString) {
      cleaned += ch;
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') {
      inString = true;
      cleaned += ch;
      continue;
    }
    if (ch === ",") {
      let lookahead = i + 1;
      while (lookahead < out.length && /\s/.test(out[lookahead])) lookahead += 1;
      if (out[lookahead] === "}" || out[lookahead] === "]") continue;
    }
    cleaned += ch;
  }
  return cleaned;
};
var isRecord = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);
var sanitizeConfigBaseUrl = (raw) => {
  if (typeof raw !== "string" || !raw.trim()) return null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    parsed.username = "";
    parsed.password = "";
    parsed.search = "";
    parsed.hash = "";
    return normalizeRelayUrl(parsed.toString());
  } catch {
    try {
      return normalizeRelayUrl(raw.trim());
    } catch {
      return null;
    }
  }
};
var extractLiteralKey = (raw) => {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed || /^\{env:[^}]+\}$/i.test(trimmed) || /^\$\{[^}]+\}$/.test(trimmed)) return null;
  return trimmed;
};
var resolveOpencodeConfigDir = (homeDir, env = process.env) => {
  if (env.OPENCODE_CONFIG_DIR && env.OPENCODE_CONFIG_DIR.trim()) {
    return env.OPENCODE_CONFIG_DIR.trim();
  }
  if (env.XDG_CONFIG_HOME && env.XDG_CONFIG_HOME.trim()) {
    return path.join(env.XDG_CONFIG_HOME.trim(), "opencode");
  }
  return path.join(homeDir, ".config", "opencode");
};
var readOpencodeProviderConfigs = (configDir) => {
  const merged = /* @__PURE__ */ new Map();
  for (const filename of ["opencode.json", "opencode.jsonc"]) {
    const fullPath = path.join(configDir, filename);
    let raw;
    try {
      raw = fs.readFileSync(fullPath, "utf8");
    } catch {
      continue;
    }
    let doc;
    try {
      doc = JSON.parse(stripJsonc(raw));
    } catch {
      continue;
    }
    if (!isRecord(doc)) continue;
    for (const rootKey of ["provider", "providers"]) {
      const section = doc[rootKey];
      if (!isRecord(section)) continue;
      for (const [id, entry] of Object.entries(section)) {
        if (!VALID_PROVIDER_ID.test(id) || !isRecord(entry)) continue;
        const options = isRecord(entry.options) ? entry.options : null;
        const settings = isRecord(entry.settings) ? entry.settings : null;
        const previous = merged.get(id);
        const name = typeof entry.name === "string" && entry.name.trim() ? entry.name.trim().slice(0, 60) : previous?.name ?? id;
        const rawUrl = settings?.baseURL ?? settings?.baseUrl ?? options?.baseURL ?? options?.baseUrl ?? entry.api;
        const baseUrl = rawUrl === void 0 ? previous?.baseUrl ?? null : sanitizeConfigBaseUrl(rawUrl);
        const inlineApiKey = extractLiteralKey(settings?.apiKey ?? options?.apiKey ?? entry.apiKey) ?? previous?.inlineApiKey ?? null;
        merged.set(id, { id, name, baseUrl, inlineApiKey });
      }
    }
  }
  return merged;
};
var listOpencodeProviderCandidates = (configs, credentialIds) => {
  const hasCredSet = new Set(credentialIds);
  const allIds = /* @__PURE__ */ new Set([...configs.keys(), ...hasCredSet]);
  const list = [];
  for (const id of allIds) {
    if (!VALID_PROVIDER_ID.test(id)) continue;
    const cfg = configs.get(id);
    const hasCredential = hasCredSet.has(id) || Boolean(cfg?.inlineApiKey);
    const baseUrl = cfg?.baseUrl ?? null;
    const isCustomConfig = Boolean(cfg && baseUrl && !NATIVE_USAGE_PROVIDER_IDS.has(id));
    if (!hasCredential && !baseUrl) continue;
    list.push({
      id,
      name: cfg?.name ?? id,
      baseUrl,
      hasCredential,
      isCustomConfig
    });
  }
  return list.sort((a, b) => {
    if (a.isCustomConfig !== b.isCustomConfig) return a.isCustomConfig ? -1 : 1;
    if (a.hasCredential !== b.hasCredential) return a.hasCredential ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
};

// src/service/quota.ts
var MAX_WINDOWS = 32;
var MAX_LABEL = 128;
var MAX_ERROR = 2e3;
var isRecord2 = (value) => !!value && typeof value === "object" && !Array.isArray(value);
var truncate = (value, max = MAX_LABEL) => value.length > max ? `${value.slice(0, max - 1)}\u2026` : value;
var readQuotaRequest = (body) => {
  if (!isRecord2(body)) return null;
  if (body.v !== 1 || body.method !== "usage.read") return null;
  if (typeof body.requestId !== "string" || !body.requestId || body.requestId.length > 200) return null;
  if (typeof body.provider !== "string" || !body.provider || body.provider.length > 128) return null;
  const input = body.input;
  if (!isRecord2(input) || !isRecord2(input.credentials)) return null;
  if (!Object.values(input.credentials).every(isRecord2)) return null;
  return {
    requestId: body.requestId,
    provider: body.provider,
    credentials: input.credentials
  };
};
var quotaCredential = (value) => {
  if (!isRecord2(value)) return null;
  if ((value.type === "api" || value.type === "key") && typeof value.key === "string" && value.key) {
    return { key: value.key, kind: "api" };
  }
  if (value.type === "oauth" && typeof value.access === "string" && value.access) {
    return { key: value.access, kind: "oauth" };
  }
  return null;
};
var uniqueKey = (windows, base) => {
  if (!windows[base]) return base;
  for (let index = 2; index < 100; index += 1) {
    const candidate = `${truncate(base, MAX_LABEL - 5)} (${index})`;
    if (!windows[candidate]) return candidate;
  }
  return truncate(base, MAX_LABEL);
};
var buildQuotaUsage = (input) => {
  const windows = {};
  let added = 0;
  const add = (providerName, label, window) => {
    added += 1;
    if (added > MAX_WINDOWS) return;
    const key = uniqueKey(windows, truncate(`${providerName} \xB7 ${label}`));
    windows[key] = window;
  };
  for (const provider of input.providers) {
    const historical = provider.stale && provider.updatedAt != null ? `Last success ${new Date(provider.updatedAt).toISOString()} \xB7 ` : "";
    const label = (value) => historical ? `${value} (history)` : value;
    const hasData = provider.ok && (provider.balance !== null || provider.windows.length > 0 || !!provider.detail);
    if (provider.windows.length > 0) {
      for (const window of provider.windows) {
        add(provider.name, label(window.label), {
          usedPercent: window.usedPercent,
          ...window.resetAt === null || !Number.isFinite(window.resetAt) || window.resetAt < 0 ? {} : { resetAt: Math.round(window.resetAt) },
          ...historical || window.detail ? { valueLabel: truncate(historical + (window.detail ?? "")) } : {}
        });
      }
    }
    if (provider.balance) {
      add(provider.name, label("Balance"), {
        usedPercent: null,
        valueLabel: truncate(historical + provider.balance.label)
      });
    }
    if (provider.windows.length === 0 && !provider.balance) {
      add(provider.name, "Status", {
        usedPercent: null,
        valueLabel: truncate(
          provider.ok ? provider.detail ?? "Connected, but the API does not provide a balance or quota yet" : provider.error ?? "Query failed"
        )
      });
    } else if (!provider.ok) {
      add(provider.name, "Status", {
        usedPercent: null,
        valueLabel: truncate(provider.error ?? "Last result kept; this query failed")
      });
    } else if (!hasData) {
      add(provider.name, "Status", {
        usedPercent: null,
        valueLabel: "Connected, but the API does not provide a balance or quota yet"
      });
    }
  }
  const plans = [...new Set(
    input.providers.map((provider) => provider.plan).filter((plan) => !!plan)
  )];
  const failures = input.providers.filter((provider) => !provider.ok).map((provider) => `${provider.name}: ${provider.error ?? "Query failed"}`);
  const live = input.providers.some((provider) => provider.ok);
  const overflow = added > MAX_WINDOWS ? `More than 32 quota windows; ${added - MAX_WINDOWS + 1} omitted. Open the Balance panel for the full result.` : "";
  if (overflow) {
    delete windows[Object.keys(windows).at(-1)];
    windows["Balance \xB7 Display limit"] = { usedPercent: null, valueLabel: overflow };
  }
  const notices = [...failures.slice(0, 2), ...overflow ? [overflow] : []];
  const usage = added > 0 ? { windows } : null;
  return {
    ok: live,
    configured: input.configured,
    ...notices.length > 0 ? { error: truncate(notices.join("; "), MAX_ERROR) } : {},
    planLabel: plans.length > 0 ? truncate(plans.join(" \xB7 ")) : null,
    usage
  };
};

// src/service/secrets.ts
var MIN_SECRET_LENGTH = 4;
var MAX_REGEX_SECRET_LENGTH = 128;
var SAFE_PROTOCOL_KEYS = /* @__PURE__ */ new Set([
  "id",
  "name",
  "ok",
  "plan",
  "balance",
  "detail",
  "windows",
  "updatedAt",
  "stale",
  "error",
  "fetchedAt",
  "providers",
  "relays",
  "baseUrl",
  "hasKey",
  "providerId",
  "enabled",
  "kind",
  "custom",
  "usage",
  "configured",
  "usedPercent",
  "remainingPercent",
  "resetAt",
  "resetAtText",
  "valueLabel",
  "planLabel",
  "value",
  "label",
  "unit",
  "key",
  "raw",
  "data",
  "method",
  "authHeader",
  "authScheme",
  "headers",
  "body",
  "mapping",
  "balancePath",
  "usedPath",
  "limitPath",
  "usedPercentPath",
  "resetAtPath",
  "planPath",
  "detailPath",
  "windowLabel",
  "hasCredential",
  "isCustomConfig"
]);
var escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
var buildMatcher = (secret) => {
  if (secret.length <= MAX_REGEX_SECRET_LENGTH) {
    const pattern = new RegExp(Array.from(secret, (char) => {
      const encoded2 = [...Buffer.from(char)].map((byte) => `%${byte.toString(16).padStart(2, "0").replace(/[a-f]/g, (hex) => `[${hex}${hex.toUpperCase()}]`)}`).join("");
      return `(?:${escapeRegExp(char)}|${encoded2}${char === " " ? "|\\+" : ""})`;
    }).join(""), "g");
    return (text) => text.replace(pattern, "{key}");
  }
  const encoded = encodeURIComponent(secret);
  const formEncoded = encoded.replace(/%20/g, "+");
  const variants = [.../* @__PURE__ */ new Set([secret, encoded, formEncoded, encoded.toLowerCase(), formEncoded.toLowerCase()])];
  return (text) => {
    let result = text;
    for (const variant of variants) {
      if (variant && result.includes(variant)) {
        result = result.split(variant).join("{key}");
      }
    }
    return result;
  };
};
var sanitizeSecrets = (value, secrets) => {
  const values = [...new Set(secrets)].filter((item) => typeof item === "string" && item.length >= MIN_SECRET_LENGTH).sort((a, b) => b.length - a.length);
  if (values.length === 0) return value;
  const matchers = values.map(buildMatcher);
  const numericSet = new Set(values);
  const redact2 = (text) => matchers.reduce((result, fn) => fn(result), text);
  const visit = (entry) => {
    if (typeof entry === "string") return redact2(entry);
    if (typeof entry === "number" && numericSet.has(String(entry))) return null;
    if (Array.isArray(entry)) return entry.map(visit);
    if (entry && typeof entry === "object") {
      return Object.fromEntries(Object.entries(entry).map(([key, item]) => [
        SAFE_PROTOCOL_KEYS.has(key) ? key : redact2(key),
        visit(item)
      ]));
    }
    return entry;
  };
  return visit(value);
};

// src/service/main.ts
var port = Number(process.env.OPENCHAMBER_SERVICE_PORT);
var token = process.env.OPENCHAMBER_SERVICE_TOKEN ?? "";
if (!port || !token) {
  console.error("OPENCHAMBER_SERVICE_PORT and OPENCHAMBER_SERVICE_TOKEN are required");
  process.exit(1);
}
var HOME = os.homedir();
var OPENCODE_DATA_DIR = path2.join(HOME, ".local", "share", "opencode");
var OPENCODE_DB_FILE = path2.join(
  OPENCODE_DATA_DIR,
  process.env.OPENCODE_DB && process.env.OPENCODE_DB !== ":memory:" ? process.env.OPENCODE_DB : "opencode.db"
);
var CONFIG_DIR = path2.join(HOME, ".config", "openchamber", "balance");
var CONFIG_FILE = path2.join(CONFIG_DIR, "config.json");
var REQUEST_TIMEOUT_MS = 8e3;
var PLACEHOLDER_INLINE_SECRETS = /* @__PURE__ */ new Set([
  "ollama",
  "none",
  "empty",
  "dummy",
  "null",
  "true",
  "false",
  "test",
  "local",
  "placeholder"
]);
var responseSecrets = new AsyncLocalStorage();
var rememberSecret = (secret, options = {}) => {
  if (!secret || secret.length < 4) return;
  if (options.fromInlineConfig && PLACEHOLDER_INLINE_SECRETS.has(secret.trim().toLowerCase())) return;
  responseSecrets.getStore()?.add(secret);
};
var tokenMatches = (header) => {
  const expected = `Bearer ${token}`;
  if (typeof header !== "string") return false;
  const a = Buffer.from(header);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
};
var safeResponse = (value) => sanitizeSecrets(value, responseSecrets.getStore() ?? []);
var configRevision = 0;
var projectCredential = (raw) => {
  let value = raw;
  if (typeof raw === "string") {
    try {
      value = JSON.parse(raw);
    } catch {
      return null;
    }
  }
  if (!value || typeof value !== "object") return null;
  const record = value;
  if (record.type === "key" && typeof record.key === "string" && record.key) return { key: record.key, kind: "api" };
  if (record.type === "oauth" && typeof record.access === "string" && record.access) return { key: record.access, kind: "oauth" };
  if (typeof record.key === "string" && record.key) return { key: record.key, kind: "api" };
  if (typeof record.access === "string" && record.access) return { key: record.access, kind: "oauth" };
  return null;
};
var databaseSyncPromise = null;
var loadDatabaseSync = () => {
  if (!databaseSyncPromise) {
    databaseSyncPromise = import("node:sqlite").then((module) => module.DatabaseSync ?? null).catch(() => null);
  }
  return databaseSyncPromise;
};
var readStoreCredentials = async () => {
  const result = {};
  const DatabaseSync = await loadDatabaseSync();
  if (DatabaseSync && fs2.existsSync(OPENCODE_DB_FILE)) {
    let db = null;
    try {
      db = new DatabaseSync(OPENCODE_DB_FILE, { readOnly: true });
      const rows = db.prepare(
        "SELECT integration_id, value, active, time_updated FROM credential WHERE integration_id IS NOT NULL ORDER BY integration_id, active DESC, time_updated DESC"
      ).all();
      for (const row of rows) {
        const id = typeof row.integration_id === "string" ? row.integration_id : "";
        if (!id || id in result) continue;
        const credential = projectCredential(row.value);
        if (credential) result[id] = credential;
      }
      return result;
    } catch {
      console.warn("balance service: could not read OpenCode credentials database");
    } finally {
      try {
        db?.close();
      } catch {
      }
    }
  }
  try {
    const legacy = JSON.parse(fs2.readFileSync(path2.join(OPENCODE_DATA_DIR, "auth.json"), "utf8"));
    for (const [id, entry] of Object.entries(legacy)) {
      const credential = projectCredential(entry);
      if (credential) result[id] = credential;
    }
  } catch {
  }
  return result;
};
var readCredentials = async () => {
  const result = await readStoreCredentials();
  for (const credential of Object.values(result)) rememberSecret(credential.key);
  const configs = readOpencodeProviderConfigs(resolveOpencodeConfigDir(HOME));
  for (const [id, cfg] of configs.entries()) {
    if (!(id in result) && cfg.inlineApiKey) {
      result[id] = { key: cfg.inlineApiKey, kind: "api" };
      rememberSecret(cfg.inlineApiKey, { fromInlineConfig: true });
    }
  }
  return result;
};
var firstCredential = (credentials, ids) => {
  for (const id of ids) {
    const found = credentials[id];
    if (found?.key) return found;
  }
  return null;
};
var storedText = (value, max, fallback = "") => {
  if (value === void 0) return fallback;
  if (typeof value !== "string" || value.length > max) throw new Error();
  return value;
};
var parseStoredCustom = (value) => {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
  const record = value;
  const mappingRecord = record.mapping;
  if (!mappingRecord || typeof mappingRecord !== "object" || Array.isArray(mappingRecord)) throw new Error();
  const mapping = mappingRecord;
  const method = record.method === "POST" ? "POST" : "GET";
  const authScheme = record.authScheme === "raw" ? "raw" : "bearer";
  return {
    method,
    authHeader: storedText(record.authHeader, 100),
    authScheme,
    headers: storedText(record.headers, 8e3),
    body: storedText(record.body, 16e3),
    mapping: {
      balancePath: storedText(mapping.balancePath, 300),
      unit: storedText(mapping.unit, 20, "USD") || "USD",
      usedPath: storedText(mapping.usedPath, 300),
      limitPath: storedText(mapping.limitPath, 300),
      usedPercentPath: storedText(mapping.usedPercentPath, 300),
      resetAtPath: storedText(mapping.resetAtPath, 300),
      planPath: storedText(mapping.planPath, 300),
      detailPath: storedText(mapping.detailPath, 300),
      windowLabel: storedText(mapping.windowLabel, 40, "Quota") || "Quota"
    }
  };
};
var parseStoredRelay = (value) => {
  if (!value || typeof value !== "object") throw new Error();
  const record = value;
  if (typeof record.id !== "string" || typeof record.name !== "string" || typeof record.baseUrl !== "string" || typeof record.apiKey !== "string") throw new Error();
  const providerId = record.providerId === void 0 || record.providerId === "" ? void 0 : typeof record.providerId === "string" && VALID_PROVIDER_ID.test(record.providerId) ? record.providerId : (() => {
    throw new Error();
  })();
  const enabled = record.enabled === void 0 ? true : Boolean(record.enabled);
  const kind = record.kind === "custom" ? "custom" : "auto";
  const base = {
    id: record.id,
    name: record.name,
    baseUrl: record.baseUrl,
    apiKey: record.apiKey,
    ...providerId ? { providerId } : {},
    enabled,
    kind
  };
  if (kind === "auto") return base;
  return {
    ...base,
    custom: parseStoredCustom(record.custom)
  };
};
var RequestError = class extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
};
var CustomMappingTestError = class extends Error {
  constructor(message, raw) {
    super(message);
    this.raw = raw;
  }
};
var readConfig = () => {
  let raw;
  try {
    raw = fs2.readFileSync(CONFIG_FILE, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return { relays: [] };
    throw new RequestError(500, "Could not read the connection configuration. Check file permissions.");
  }
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error();
    const relays = parsed.relays ?? [];
    if (!Array.isArray(relays)) throw new Error();
    const parsedRelays = relays.map(parseStoredRelay);
    for (const relay of parsedRelays) rememberSecret(relay.apiKey);
    return { relays: parsedRelays };
  } catch {
    throw new RequestError(500, "The connection configuration is malformed. Repair config.json and try again; the existing file was not changed.");
  }
};
var writeConfig = (config) => {
  fs2.mkdirSync(CONFIG_DIR, { recursive: true, mode: 448 });
  const temporary = `${CONFIG_FILE}.${randomUUID()}.tmp`;
  try {
    fs2.writeFileSync(temporary, JSON.stringify(config, null, 2), { mode: 384 });
    fs2.renameSync(temporary, CONFIG_FILE);
  } catch {
    try {
      fs2.unlinkSync(temporary);
    } catch {
    }
    throw new RequestError(500, "Saving failed. Check the write permission of the configuration directory.");
  }
};
var fetchJson = async (url, headers, signal = AbortSignal.timeout(REQUEST_TIMEOUT_MS), init = {}) => {
  const response = await fetch(url, { headers, signal, method: init.method, body: init.body, redirect: "error" });
  const text = await response.text();
  let body = null;
  try {
    body = JSON.parse(text);
  } catch {
    body = null;
  }
  return { status: response.status, ok: response.ok, body };
};
var COMMAND_CODE_HEADERS = {
  Accept: "application/json",
  "User-Agent": "command-code/0.40.0",
  "x-cli-environment": "production",
  "x-command-code-version": "0.40.0"
};
var fetchCommandCode = async (credential) => {
  if (!credential) return { configured: false };
  const headers = {
    ...COMMAND_CODE_HEADERS,
    Authorization: `Bearer ${credential.key}`,
    "x-api-key": credential.key
  };
  const whoami = await fetchJson("https://api.commandcode.ai/alpha/whoami", headers);
  if (!whoami.ok) throw new Error(`Command Code whoami returned HTTP ${whoami.status}`);
  const org = whoami.body?.org ?? null;
  const orgId = org && typeof org.id === "string" ? org.id : null;
  const creditsUrl = orgId ? `https://api.commandcode.ai/alpha/billing/credits?orgId=${encodeURIComponent(orgId)}` : "https://api.commandcode.ai/alpha/billing/credits";
  const [credits, subscriptions, summary] = await Promise.all([
    fetchJson(creditsUrl, headers),
    fetchJson("https://api.commandcode.ai/alpha/billing/subscriptions", headers).catch(() => null),
    fetchJson("https://api.commandcode.ai/alpha/usage/summary", headers).catch(() => null)
  ]);
  if (!credits.ok) throw new Error(`Command Code billing API returned HTTP ${credits.status}`);
  const body = credits.body;
  const subscriptionData = subscriptions?.ok ? subscriptions.body?.data ?? null : null;
  const periodEnd = subscriptionData?.currentPeriodEnd ?? subscriptionData?.expiresAt ?? null;
  const periodSpent = summary?.ok ? asNumber(summary.body?.totalCredits) ?? asNumber(summary.body?.totalCost) : null;
  const monthlyCredits = asNumber(body?.credits?.monthlyCredits);
  const windows = [];
  const fiveHour = windowFromCounts("5h", "5 hours", body?.windowLimits?.fiveHour?.used, body?.windowLimits?.fiveHour?.cap, body?.windowLimits?.fiveHour?.resetAt);
  const weekly = windowFromCounts("weekly", "Weekly", body?.windowLimits?.weekly?.used, body?.windowLimits?.weekly?.cap, body?.windowLimits?.weekly?.resetAt);
  if (fiveHour) windows.push(fiveHour);
  if (weekly) windows.push(weekly);
  if (periodSpent !== null && monthlyCredits !== null && periodSpent >= 0 && monthlyCredits >= 0) {
    const cap = periodSpent + monthlyCredits;
    if (cap > 0) {
      const round = (value) => (Math.round(value * 100) / 100).toString();
      windows.push(makeWindow("monthly", "Monthly", periodSpent / cap * 100, periodEnd, `${round(periodSpent)} / ${round(cap)}`));
    }
  }
  const planId = typeof subscriptionData?.planId === "string" ? subscriptionData.planId : null;
  return {
    plan: shortPlanLabel(planId) ?? (org ? "Organization" : null),
    windows,
    balance: makeBalance(monthlyCredits, "credits")
  };
};
var fetchStepfun = async (credential) => {
  if (!credential) return { configured: false };
  const answer = await fetchJson("https://api.stepfun.com/v1/accounts", {
    Accept: "application/json",
    Authorization: `Bearer ${credential.key}`
  });
  if (!answer.ok) throw new Error(`StepFun account API returned HTTP ${answer.status}`);
  const body = answer.body;
  const total = asNumber(body?.balance);
  const cash = asNumber(body?.total_cash_balance);
  const voucher = asNumber(body?.total_voucher_balance);
  const parts = [];
  if (cash !== null) parts.push(`Cash \xA5${cash.toFixed(2)}`);
  if (voucher !== null) parts.push(`Voucher \xA5${voucher.toFixed(2)}`);
  return {
    plan: "Prepaid",
    balance: makeBalance(total, "CNY"),
    detail: parts.length > 0 ? parts.join(" \xB7 ") : null
  };
};
var parseSub2Api = (body) => {
  const unit = typeof body.unit === "string" ? body.unit : "USD";
  const plan = typeof body.planName === "string" ? body.planName : null;
  const remaining = asNumber(body.remaining) ?? asNumber(body.balance);
  const windows = [];
  const quota = body.quota;
  if (quota && typeof quota === "object") {
    const window = windowFromCounts("quota", "Quota", quota.used, quota.limit, quota.reset_at);
    if (window) windows.push(window);
  }
  const subscription = body.subscription;
  if (subscription && typeof subscription === "object") {
    const percent = asNumber(subscription.used_percent);
    if (percent !== null) windows.push(makeWindow("subscription", "Subscription", percent, subscription.reset_at));
  }
  return {
    plan,
    balance: makeBalance(remaining, unit),
    windows
  };
};
var parseDashboardBilling = (subscription, usage) => {
  const limit = asNumber(subscription.hard_limit_usd) ?? asNumber(subscription.system_hard_limit_usd);
  if (limit === null) throw new Error("Could not read hard_limit_usd");
  const usedCents = usage ? asNumber(usage.total_usage) : null;
  const used = usedCents === null ? null : usedCents / 100;
  const windows = used === null ? [] : [makeWindow("billing", "Quota", limit > 0 ? used / limit * 100 : 0, null, `$${used.toFixed(2)} / $${limit.toFixed(2)}`)];
  return { plan: "Pay as you go", balance: makeBalance(used === null ? null : limit - used, "USD"), windows, detail: used === null ? "The API did not provide usage, so the remaining balance cannot be calculated" : null };
};
var fetchRelay = async (relay, apiKey) => {
  const base = normalizeRelayUrl(relay.baseUrl);
  const deadline = AbortSignal.timeout(12e3);
  const headers = { Accept: "application/json", Authorization: `Bearer ${apiKey}` };
  const query = async (url) => {
    try {
      return await fetchJson(url, headers, deadline);
    } catch (error) {
      if (deadline.aborted) throw error;
      return { ok: false, status: 0, body: null };
    }
  };
  const usage = await query(`${base}/v1/usage`);
  if (usage.ok && usage.body && typeof usage.body === "object") {
    const record = usage.body;
    if ("remaining" in record || "balance" in record || "subscription" in record || "quota" in record) {
      return parseSub2Api(record);
    }
  }
  const subscription = await query(`${base}/v1/dashboard/billing/subscription`);
  if (subscription.ok && subscription.body && typeof subscription.body === "object" && "hard_limit_usd" in subscription.body) {
    const usageDetail = await query(`${base}/v1/dashboard/billing/usage`);
    return parseDashboardBilling(
      subscription.body,
      usageDetail.ok && usageDetail.body && typeof usageDetail.body === "object" ? usageDetail.body : null
    );
  }
  const newApi = await query(`${base}/api/usage/token/`);
  if (newApi.ok && newApi.body && typeof newApi.body === "object") {
    const data = newApi.body.data ?? newApi.body;
    const remaining = asNumber(data.total_available);
    const used = asNumber(data.total_used);
    const granted = asNumber(data.total_granted);
    if (remaining !== null) {
      const total = granted ?? (used !== null ? remaining + used : null);
      return {
        plan: "New API",
        balance: makeBalance(remaining / 5e5, "USD"),
        detail: total !== null ? `Total quota $${(total / 5e5).toFixed(2)}` : null
      };
    }
  }
  throw new Error(
    [usage.status, subscription.status, newApi.status].includes(401) ? "Authentication failed. Check whether the API key is valid." : [usage.status, subscription.status, newApi.status].includes(403) ? "This key cannot query balances (some relays separate inference keys from billing tokens; edit to enter a dedicated billing key)." : "The balance API was not recognized. Check the service URL and whether the site supports balance queries."
  );
};
var parseHeaderLines = (raw) => {
  const headers = {};
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const separator = trimmed.indexOf(":");
    if (separator <= 0) throw new Error("Each extra header must use the form Name: value.");
    const name = trimmed.slice(0, separator).trim();
    const value = trimmed.slice(separator + 1).trim();
    if (!/^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/.test(name) || /[\r\n]/.test(value)) {
      throw new Error("The extra headers are not formatted correctly.");
    }
    headers[name] = value;
  }
  return headers;
};
var redact = (text, secret) => secret ? text.split(secret).join("{key}") : text;
var sanitizeRawBody = (raw, secret) => {
  return sanitizeSecrets(raw, [secret, ...responseSecrets.getStore() ?? []]);
};
var fetchCustom = async (relay, apiKey, options = {}) => {
  const custom = relay.custom;
  if (!custom) throw new Error("The custom API is missing its request configuration.");
  validateCustomRequest(custom, { allowEmptyMapping: options.testMode === true });
  if (apiKey && (custom.headers.includes(apiKey) || custom.body.includes(apiKey))) {
    throw new Error("Do not put the API key in extra headers or the request body.");
  }
  const headers = { Accept: "application/json", ...parseHeaderLines(custom.headers) };
  const authHeader = custom.authHeader.trim();
  if (authHeader && apiKey) headers[authHeader] = custom.authScheme === "bearer" ? `Bearer ${apiKey}` : apiKey;
  if (custom.method === "POST" && custom.body.trim() && !Object.keys(headers).some((name) => name.toLowerCase() === "content-type")) {
    headers["Content-Type"] = "application/json";
  }
  const answer = await fetchJson(relay.baseUrl, headers, void 0, {
    method: custom.method,
    body: custom.method === "POST" && custom.body.trim() ? custom.body : void 0
  });
  if (!answer.ok) throw new Error(`The custom API returned HTTP ${answer.status}.`);
  const safeRaw = sanitizeRawBody(answer.body, apiKey);
  if (options.testMode && !hasAnyCustomMapping(custom.mapping)) {
    throw new CustomMappingTestError("Response received. Click fields below or enter JSON paths before saving.", safeRaw);
  }
  try {
    return sanitizeSecrets({ ...parseCustomContribution(safeRaw, custom.mapping), raw: safeRaw }, [apiKey]);
  } catch (error) {
    if (options.testMode && safeRaw && typeof safeRaw === "object") {
      throw new CustomMappingTestError(describeError(error), safeRaw);
    }
    throw error;
  }
};
var assertProviderOrigin = (providerId, baseUrl) => {
  const configured = readOpencodeProviderConfigs(resolveOpencodeConfigDir(HOME)).get(providerId)?.baseUrl;
  if (!configured || changesEndpointOrigin(configured, baseUrl)) {
    throw new RequestError(400, "Reused keys are restricted to the configured provider origin. Check its URL or use a separate API key.");
  }
};
var resolveRelayApiKey = (relay, credentials, options = {}) => {
  if (relay.apiKey) return relay.apiKey;
  if (relay.providerId) {
    if (options.quotaMode) return null;
    const found = credentials[relay.providerId];
    if (found?.key) {
      assertProviderOrigin(relay.providerId, relay.baseUrl);
      return found.key;
    }
    throw new Error(`No credential found for "${relay.providerId}" on the Providers page. Configure it there first or switch to a separate key.`);
  }
  if (options.quotaMode) return null;
  throw new Error("Enter an API key.");
};
var fetchConnection = async (relay, credentials, options = {}) => {
  const apiKey = resolveRelayApiKey(relay, credentials, options);
  if (apiKey === null) return { configured: false };
  return relay.kind === "custom" ? fetchCustom(relay, apiKey, { testMode: options.testMode }) : fetchRelay(relay, apiKey);
};
var BUILTIN_PROVIDERS = [
  { id: "command-code", name: "Command Code", credentialIds: ["command-code", "commandcode"], fetch: fetchCommandCode },
  { id: "stepfun", name: "StepFun", credentialIds: ["stepfun-step-plan", "stepfun"], fetch: fetchStepfun }
];
var buildProviders = async (previous, credentials, options = {}) => {
  const relays = readConfig().relays.filter((relay) => relay.enabled !== false);
  const jobs = [
    ...BUILTIN_PROVIDERS.map((provider) => ({
      id: provider.id,
      name: provider.name,
      run: () => provider.fetch(firstCredential(credentials, provider.credentialIds))
    })),
    ...relays.map((relay) => ({
      id: `relay:${relay.id}`,
      name: relay.name,
      kind: relay.kind ?? "auto",
      run: () => fetchConnection(relay, credentials, { quotaMode: options.quotaMode })
    }))
  ];
  const providers = await Promise.all(
    jobs.filter((job) => !options.providerId || job.id === options.providerId).map(async (job) => {
      try {
        const contribution = await job.run();
        if (contribution.configured === false) return null;
        return safeResponse({
          id: job.id,
          name: job.name,
          ...job.kind ? { kind: job.kind } : {},
          ok: true,
          plan: contribution.plan ?? null,
          balance: contribution.balance ?? null,
          detail: contribution.detail ?? null,
          windows: contribution.windows ?? [],
          updatedAt: Date.now(),
          stale: false
        });
      } catch (error) {
        const failed = failedProvider(job.id, job.name, describeError(error), previous.find((provider) => provider.id === job.id));
        return safeResponse(job.kind ? { ...failed, kind: job.kind } : failed);
      }
    })
  );
  return providers.filter((provider) => provider !== null);
};
var balanceCredentials = {};
var balanceFingerprint = "";
var fingerprint = (credentials, extra = null) => createHash("sha256").update(JSON.stringify([Object.entries(credentials).sort(([a], [b]) => a.localeCompare(b)), extra])).digest("hex");
var balanceCache = createBalanceCache(async (previous, providerId) => ({
  fetchedAt: Date.now(),
  providers: await buildProviders(previous, balanceCredentials, { providerId })
}));
var syncBalanceCredentials = async () => {
  const credentials = await readCredentials();
  const origins = [...readOpencodeProviderConfigs(resolveOpencodeConfigDir(HOME))].map(([id, config]) => [id, config.baseUrl]);
  const current = fingerprint(credentials, origins);
  if (current !== balanceFingerprint) {
    balanceCredentials = credentials;
    balanceFingerprint = current;
    balanceCache.invalidate();
  }
};
var getBalances = async (force, providerId) => {
  await syncBalanceCredentials();
  const started = balanceFingerprint;
  const result = await balanceCache.get(force, providerId);
  const returned = balanceFingerprint;
  await syncBalanceCredentials();
  return started === balanceFingerprint && returned === balanceFingerprint ? result : getBalances(false);
};
var quotaCaches = /* @__PURE__ */ new Map();
var invalidateConfig = (providerId) => {
  configRevision += 1;
  balanceCache.invalidate(providerId);
  for (const cache of quotaCaches.values()) cache.invalidate(providerId);
};
var buildQuotaData = async (raw) => {
  const started = configRevision;
  try {
    const credentials = {};
    for (const [id, value] of Object.entries(raw)) {
      const credential = quotaCredential(value);
      if (credential) {
        credentials[id] = credential;
        rememberSecret(credential.key);
      }
    }
    const activeRelays = readConfig().relays.filter((relay) => relay.enabled !== false);
    const quotaRelays = activeRelays.filter((relay) => relay.apiKey.length > 0);
    const configured = quotaRelays.length > 0 || BUILTIN_PROVIDERS.some(
      (provider) => firstCredential(credentials, provider.credentialIds) !== null
    );
    if (!configured) {
      return {
        ok: false,
        configured: true,
        error: activeRelays.some((relay) => Boolean(relay.providerId)) ? "Connections reusing provider keys are active in the Balance sidebar and Work Status section." : "Add a connection in the Balance panel, or sign in to Command Code/StepFun in OpenChamber Providers",
        usage: null
      };
    }
    const identity = fingerprint(credentials);
    let cache = quotaCaches.get(identity);
    if (!cache) {
      cache = createBalanceCache(async (previous) => ({
        fetchedAt: Date.now(),
        providers: await buildProviders(previous, credentials, { quotaMode: true })
      }));
      if (quotaCaches.size >= 8) quotaCaches.delete(quotaCaches.keys().next().value);
      quotaCaches.set(identity, cache);
    }
    const { providers } = await cache.get(true);
    if (started !== configRevision) return buildQuotaData(raw);
    return safeResponse(buildQuotaUsage({ providers, configured }));
  } catch (error) {
    if (started !== configRevision) return buildQuotaData(raw);
    return { ok: false, configured: true, error: describeError(error), usage: null };
  }
};
function describeError(error) {
  if (error instanceof Error && ["TimeoutError", "AbortError"].includes(error.name)) return "The query timed out. Refresh later.";
  if (error instanceof TypeError) return "Could not connect to the service. Check the network or service URL.";
  if (error instanceof Error && error.message.trim()) return error.message;
  return "The query failed. Try again later.";
}
var json = (res, status, body) => {
  res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
  res.end(JSON.stringify(safeResponse(body)));
};
var readBody = (req) => new Promise((resolve, reject) => {
  const chunks = [];
  let size = 0;
  let failed = false;
  req.on("data", (chunk) => {
    if (failed) return;
    size += chunk.length;
    if (size > 64 * 1024) {
      failed = true;
      chunks.length = 0;
      reject(new RequestError(413, "The request is too large. Shorten the fields and try again"));
    } else chunks.push(chunk);
  });
  req.on("error", () => reject(new RequestError(400, "The request was interrupted. Try again")));
  req.on("end", () => {
    if (failed) return;
    try {
      const parsed = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error();
      resolve(parsed);
    } catch {
      reject(new RequestError(400, "The request body must be a valid JSON object"));
    }
  });
});
var publicRelay = (relay) => ({
  id: relay.id,
  name: relay.name,
  baseUrl: relay.baseUrl,
  hasKey: relay.apiKey.length > 0,
  ...relay.providerId ? { providerId: relay.providerId } : {},
  enabled: relay.enabled !== false,
  kind: relay.kind ?? "auto",
  ...relay.kind === "custom" && relay.custom ? {
    custom: {
      ...relay.custom,
      headers: redact(relay.custom.headers, relay.apiKey),
      body: redact(relay.custom.body, relay.apiKey)
    }
  } : {}
});
var field = (body, key, max) => {
  const value = typeof body[key] === "string" ? body[key].trim() : "";
  if (value.length > max) throw new RequestError(400, `${key} exceeds the length limit`);
  return value;
};
var nestedText = (record, key, max, fallback = "") => {
  const value = record[key];
  if (value === void 0) return fallback;
  if (typeof value !== "string") throw new RequestError(400, `${key} must be text.`);
  if (value.length > max) throw new RequestError(400, `${key} exceeds the length limit`);
  return value;
};
var customRequest = (body, apiKey, options = {}) => {
  const raw = body.custom;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new RequestError(400, "The custom API configuration is missing.");
  const record = raw;
  const rawMapping = record.mapping;
  if (!rawMapping || typeof rawMapping !== "object" || Array.isArray(rawMapping)) throw new RequestError(400, "The response field mapping is missing.");
  const mapping = rawMapping;
  const request = {
    method: record.method === "POST" ? "POST" : "GET",
    authHeader: nestedText(record, "authHeader", 100, "Authorization").trim(),
    authScheme: record.authScheme === "raw" ? "raw" : "bearer",
    headers: nestedText(record, "headers", 8e3),
    body: nestedText(record, "body", 16e3),
    mapping: {
      balancePath: nestedText(mapping, "balancePath", 300).trim(),
      unit: nestedText(mapping, "unit", 20, "USD").trim() || "USD",
      usedPath: nestedText(mapping, "usedPath", 300).trim(),
      limitPath: nestedText(mapping, "limitPath", 300).trim(),
      usedPercentPath: nestedText(mapping, "usedPercentPath", 300).trim(),
      resetAtPath: nestedText(mapping, "resetAtPath", 300).trim(),
      planPath: nestedText(mapping, "planPath", 300).trim(),
      detailPath: nestedText(mapping, "detailPath", 300).trim(),
      windowLabel: nestedText(mapping, "windowLabel", 40, "Quota").trim() || "Quota"
    }
  };
  try {
    validateCustomRequest(request, options);
  } catch (error) {
    throw new RequestError(400, error instanceof Error ? error.message : "The custom API configuration is invalid.");
  }
  if (apiKey && (request.headers.includes(apiKey) || request.body.includes(apiKey))) {
    throw new RequestError(400, "Do not put the API key in extra headers or the request body.");
  }
  return request;
};
var resolveRelay = (body, config, options = {}) => {
  const id = field(body, "id", 128);
  const stored = id ? config.relays.find((relay) => relay.id === id) : void 0;
  if (id && !stored) throw new RequestError(404, "This connection was removed. Reopen the management page.");
  const kind = body.kind === "custom" ? "custom" : "auto";
  let baseUrl;
  try {
    baseUrl = kind === "custom" ? normalizeEndpointUrl(field(body, "baseUrl", 4096)) : normalizeRelayUrl(field(body, "baseUrl", 2048));
  } catch (error) {
    throw new RequestError(400, describeError(error));
  }
  const rawProviderId = field(body, "providerId", 120);
  if (rawProviderId && !VALID_PROVIDER_ID.test(rawProviderId)) {
    throw new RequestError(400, "Invalid provider ID format.");
  }
  let apiKey = "";
  let providerId;
  const typedKey = field(body, "apiKey", 4096);
  rememberSecret(typedKey);
  let originChanged = false;
  if (stored) {
    try {
      originChanged = stored.kind === "custom" || kind === "custom" ? changesEndpointOrigin(stored.baseUrl, baseUrl) : changesRelayOrigin(stored.baseUrl, baseUrl);
    } catch {
      originChanged = true;
    }
  }
  if (rawProviderId) {
    if (originChanged) throw new RequestError(400, "When changing the site URL, enter that site's API Key again.");
    assertProviderOrigin(rawProviderId, baseUrl);
    providerId = rawProviderId;
    apiKey = "";
  } else {
    if (!typedKey && stored?.apiKey && originChanged) {
      throw new RequestError(400, "When changing the site URL, enter that site's API Key again.");
    }
    apiKey = typedKey || stored?.apiKey || "";
    if (!apiKey) throw new RequestError(400, "Enter an API key.");
  }
  const enabled = typeof body.enabled === "boolean" ? body.enabled : stored?.enabled ?? true;
  const custom = kind === "custom" ? customRequest(body, apiKey, { allowEmptyMapping: options.forTest === true }) : void 0;
  return {
    id: stored?.id ?? randomUUID(),
    name: field(body, "name", 60),
    baseUrl,
    apiKey,
    ...providerId ? { providerId } : {},
    enabled,
    kind,
    ...custom ? { custom } : {}
  };
};
var handle = async (req, res) => {
  if (!tokenMatches(req.headers.authorization)) throw new RequestError(401, "unauthorized");
  let url;
  try {
    url = new URL(req.url ?? "/", "http://127.0.0.1");
  } catch {
    throw new RequestError(400, "The request URL is invalid.");
  }
  if (url.pathname === "/health" && req.method === "GET") {
    json(res, 200, { ok: true });
  } else if (url.pathname === "/balances" && req.method === "GET") {
    json(res, 200, await getBalances(url.searchParams.get("refresh") === "1", url.searchParams.get("provider") || void 0));
  } else if (url.pathname === "/opencode-providers" && req.method === "GET") {
    const [storeCredentials, configs] = await Promise.all([
      readStoreCredentials(),
      Promise.resolve(readOpencodeProviderConfigs(resolveOpencodeConfigDir(HOME)))
    ]);
    for (const credential of Object.values(storeCredentials)) rememberSecret(credential.key);
    for (const config of configs.values()) if (config.inlineApiKey) rememberSecret(config.inlineApiKey, { fromInlineConfig: true });
    json(res, 200, {
      providers: listOpencodeProviderCandidates(configs, Object.keys(storeCredentials))
    });
  } else if (url.pathname === "/quota" && req.method === "POST") {
    const body = await readBody(req);
    const request = readQuotaRequest(body);
    if (!request) {
      json(res, 400, { ok: false, error: { message: "invalid quota request" } });
      return;
    }
    json(res, 200, { ok: true, data: await buildQuotaData(request.credentials) });
  } else if (url.pathname === "/relays" && req.method === "GET") {
    await readCredentials();
    json(res, 200, { relays: readConfig().relays.map(publicRelay) });
  } else if (url.pathname === "/relays/test" && req.method === "POST") {
    const body = await readBody(req);
    const credentials = await readCredentials();
    const relay = resolveRelay(body, readConfig(), { forTest: true });
    try {
      const contribution = await fetchConnection(relay, credentials, { testMode: true });
      json(res, 200, { ok: true, baseUrl: relay.baseUrl, ...contribution });
    } catch (error) {
      if (error instanceof CustomMappingTestError) {
        json(res, 200, { ok: false, error: error.message, raw: error.raw });
      } else {
        json(res, 200, { ok: false, error: describeError(error) });
      }
    }
  } else if (url.pathname === "/relays/toggle" && req.method === "POST") {
    const body = await readBody(req);
    const id = field(body, "id", 128);
    if (!id) throw new RequestError(400, "Missing connection ID.");
    await readCredentials();
    const config = readConfig();
    const target = config.relays.find((relay) => relay.id === id);
    if (!target) throw new RequestError(404, "This connection was removed. Reopen the management page.");
    target.enabled = Boolean(body.enabled);
    writeConfig(config);
    invalidateConfig(`relay:${id}`);
    json(res, 200, { relays: config.relays.map(publicRelay) });
  } else if (url.pathname === "/relays" && req.method === "POST") {
    const body = await readBody(req);
    const credentials = await readCredentials();
    const config = readConfig();
    const relay = resolveRelay(body, config);
    if (!relay.name) throw new RequestError(400, "Enter a connection name.");
    if (relay.providerId && relay.kind === "custom" && relay.custom) {
      const resolvedKey = credentials[relay.providerId]?.key ?? "";
      if (resolvedKey && (relay.custom.headers.includes(resolvedKey) || relay.custom.body.includes(resolvedKey))) {
        throw new RequestError(400, "Do not put the API key in extra headers or the request body.");
      }
    }
    const index = config.relays.findIndex((item) => item.id === relay.id);
    if (index >= 0) config.relays[index] = relay;
    else config.relays.push(relay);
    writeConfig(config);
    invalidateConfig(`relay:${relay.id}`);
    json(res, 200, { relays: config.relays.map(publicRelay) });
  } else if (url.pathname === "/relays" && req.method === "DELETE") {
    const id = url.searchParams.get("id");
    if (!id) throw new RequestError(400, "Missing connection ID.");
    await readCredentials();
    const config = readConfig();
    config.relays = config.relays.filter((relay) => relay.id !== id);
    writeConfig(config);
    invalidateConfig(`relay:${id}`);
    json(res, 200, { relays: config.relays.map(publicRelay) });
  } else throw new RequestError(404, "not-found");
};
var server = http.createServer((req, res) => {
  responseSecrets.run(/* @__PURE__ */ new Set(), () => {
    void handle(req, res).catch((error) => {
      if (!res.headersSent && !res.destroyed) {
        json(res, error instanceof RequestError ? error.status : 500, {
          error: error instanceof RequestError ? error.message : "The local service failed to process the request. Try again."
        });
      }
    });
  });
});
server.listen(port, "127.0.0.1");
