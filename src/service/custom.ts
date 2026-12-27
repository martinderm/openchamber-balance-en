import type { CustomMapping, CustomRequest, UsageWindow } from '../shared/types.ts';
import type { Contribution } from './contribution.ts';
import { asNumber, makeBalance, makeWindow } from './normalize.ts';

const pathTokens = (path: string): string[] => {
  const cleaned = path.trim().replace(/^\$\.?/, '');
  if (!cleaned) return [];
  return cleaned.replace(/\[(\d+)\]/g, '.$1').split('.').filter((token) => token.length > 0);
};

/** Reads a dot/bracket path such as `data.accounts[0].remaining`. Never evaluates code. */
export const readPath = (value: unknown, path: string): unknown => {
  let current = value;
  for (const token of pathTokens(path)) {
    if (token === '__proto__' || token === 'prototype' || token === 'constructor') return undefined;
    if (Array.isArray(current)) {
      const index = Number(token);
      if (!Number.isInteger(index) || index < 0) return undefined;
      current = current[index];
    } else if (current && typeof current === 'object') {
      current = (current as Record<string, unknown>)[token];
    } else {
      return undefined;
    }
  }
  return current;
};

const textAt = (value: unknown, path: string): string | null => {
  if (!path.trim()) return null;
  const found = readPath(value, path);
  return typeof found === 'string' && found.trim() ? found.trim() : null;
};

const numberAt = (value: unknown, path: string): number | null => {
  if (!path.trim()) return null;
  return asNumber(readPath(value, path));
};

export const hasAnyCustomMapping = (mapping: CustomMapping): boolean => Boolean(
  mapping.balancePath.trim()
  || mapping.usedPath.trim()
  || mapping.limitPath.trim()
  || mapping.usedPercentPath.trim(),
);

export const validateCustomRequest = (
  request: CustomRequest,
  options: { allowEmptyMapping?: boolean } = {},
): void => {
  if (request.method !== 'GET' && request.method !== 'POST') throw new Error('The HTTP method must be GET or POST.');
  if (request.authHeader.trim().length > 100) throw new Error('The auth header name is too long.');
  if (request.headers.length > 8_000) throw new Error('The extra headers are too long.');
  if (request.body.length > 16_000) throw new Error('The request body is too long.');
  if (request.method === 'GET' && request.body.trim()) throw new Error('A GET request cannot include a body.');
  const { mapping } = request;
  if (!options.allowEmptyMapping && !hasAnyCustomMapping(mapping)) {
    throw new Error('Fill in at least a balance field or a quota field.');
  }
  if (mapping.balancePath.length > 300 || mapping.usedPath.length > 300 || mapping.limitPath.length > 300
    || mapping.usedPercentPath.length > 300 || mapping.resetAtPath.length > 300
    || mapping.planPath.length > 300 || mapping.detailPath.length > 300) {
    throw new Error('A response field path is too long.');
  }
  if (mapping.unit.length > 20) throw new Error('The unit is too long.');
  if (mapping.windowLabel.length > 40) throw new Error('The quota window label is too long.');
};

export const parseCustomContribution = (body: unknown, mapping: CustomMapping): Contribution => {
  if (!body || typeof body !== 'object') throw new Error('The custom API did not return a JSON object.');
  const unit = mapping.unit.trim() || 'USD';
  const balance = numberAt(body, mapping.balancePath);
  const plan = textAt(body, mapping.planPath);
  const detail = textAt(body, mapping.detailPath);
  const windows: UsageWindow[] = [];

  let usedPercent = numberAt(body, mapping.usedPercentPath);
  const used = numberAt(body, mapping.usedPath);
  const limit = numberAt(body, mapping.limitPath);
  if (usedPercent === null && used !== null && limit !== null && limit > 0) usedPercent = (used / limit) * 100;

  if (usedPercent !== null) {
    const resetAt = mapping.resetAtPath.trim() ? readPath(body, mapping.resetAtPath) : null;
    const countDetail = used !== null && limit !== null ? `${used} / ${limit}` : null;
    windows.push(makeWindow('custom', mapping.windowLabel.trim() || 'Quota', usedPercent, resetAt, countDetail));
  }

  if (balance === null && windows.length === 0) {
    throw new Error('The custom API returned no displayable balance or quota; check the field paths.');
  }
  return {
    plan,
    balance: balance === null ? null : makeBalance(balance, unit),
    detail,
    windows,
  };
};
