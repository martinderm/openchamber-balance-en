/** Accept the two common pasted forms: a site root and an OpenAI-style /v1 base. */
export const normalizeRelayUrl = (input: string): string => {
  const value = input.trim();
  if (!value) throw new Error('Enter a service URL');
  let url: URL;
  try {
    url = new URL(value.includes('://') ? value : `https://${value}`);
  } catch {
    throw new Error('Enter a valid service URL, for example https://relay.example.com');
  }
  if (!['https:', 'http:'].includes(url.protocol) || !url.hostname) {
    throw new Error('The service URL must use HTTP or HTTPS');
  }
  if (url.username || url.password || url.search || url.hash) {
    throw new Error('The service URL must not contain credentials, query parameters or a fragment');
  }
  const pathname = url.pathname.replace(/\/+$/, '').replace(/\/v1$/i, '');
  return `${url.origin}${pathname}`;
};

export const changesRelayOrigin = (previous: string, next: string): boolean =>
  new URL(normalizeRelayUrl(previous)).origin !== new URL(normalizeRelayUrl(next)).origin;

/** Custom provider endpoints keep their path and query; only the origin is compared for key reuse. */
export const normalizeEndpointUrl = (input: string): string => {
  const value = input.trim();
  if (!value) throw new Error('Enter the API URL.');
  let url: URL;
  try {
    url = new URL(value.includes('://') ? value : `https://${value}`);
  } catch {
    throw new Error('Enter a valid API URL, such as https://api.example.com/v1/balance.');
  }
  if (!['https:', 'http:'].includes(url.protocol) || !url.hostname) {
    throw new Error('API URLs support only HTTP or HTTPS.');
  }
  if (url.username || url.password || url.hash) {
    throw new Error('API URLs cannot contain credentials or fragments.');
  }
  return url.toString();
};

export const changesEndpointOrigin = (previous: string, next: string): boolean =>
  new URL(normalizeEndpointUrl(previous)).origin !== new URL(normalizeEndpointUrl(next)).origin;
