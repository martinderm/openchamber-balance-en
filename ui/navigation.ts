type SurfaceHost = { openSurface(surfaceId: string): Promise<void> };

const codeOf = (error: unknown): string => (
  error && typeof error === 'object' && 'code' in error && typeof error.code === 'string'
    ? error.code
    : ''
);

/** Both global tools open their single existing rail panel, regardless of chat scope. */
export async function openManager(
  host: SurfaceHost,
  panel: { id: string; name: string; locale?: string },
): Promise<void> {
  try {
    await host.openSurface(`plugin:${panel.id}`);
  } catch (error) {
    const code = codeOf(error);
    if (code === 'NO_DIRECTORY') {
      throw new Error(`Could not open "${panel.name}" directly here. Open it from the side rail icon.`);
    }
    if (code === 'UNSUPPORTED') {
      throw new Error(`This view cannot open "${panel.name}" directly. Open it from the side rail.`);
    }
    throw new Error(`Could not open "${panel.name}". Reload the interface and try again.`);
  }
}
