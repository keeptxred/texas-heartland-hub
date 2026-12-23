/** Record the exact mandatory default first-page failure once per actual cache miss.
 * No reader input, URL, message, body, header or credentials are emitted. */
const KNOWN_DIRECTORY_CODES = new Set([
  '57014', '53300', '57P01', '57P02', '57P03', '08000', '08001', '08003',
  '08004', '08006', '42501', '40P01', '40001', '55P03', 'PGRST000',
  'PGRST001', 'PGRST002', 'PGRST003', 'PGRST103', 'PGRST301', 'PGRST302',
]);

export async function observeDefaultBillDirectoryRead<T>(read: () => Promise<T>): Promise<T> {
  const started = Date.now();
  try {
    return await read();
  } catch (error) {
    // Never pass the error itself to application logs. A provider error may
    // include arbitrary request text in its message or detail fields.
    try {
      const candidate = error && typeof error === 'object' ? error as { code?: unknown; name?: unknown } : {};
      const code = typeof candidate.code === 'string' && KNOWN_DIRECTORY_CODES.has(candidate.code) ? candidate.code : 'unclassified';
      const category = code !== 'unclassified' ? 'provider-code'
        : candidate.name === 'TimeoutError' ? 'transport-timeout'
        : candidate.name === 'AbortError' ? 'transport-aborted'
        : candidate.name === 'TypeError' ? 'transport-or-runtime'
        : 'unclassified';
      console.error('bill_directory_mandatory_read_failed', {
        stage: 'default_first_page_exact_count_wide',
        category,
        code,
        durationMs: Math.max(0, Math.min(60_000, Math.round(Date.now() - started))),
      });
    } catch {
      // Observation must never mask or replace the original failure.
    }
    throw error;
  }
}
