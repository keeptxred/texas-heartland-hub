interface AbortablePostgrestBuilder<T> {
  retry(enabled: boolean): T;
  abortSignal(signal: AbortSignal): T;
}

/** Stop waiting on a stalled gateway and never replay a directory request.
 * Transport abort does not guarantee cancellation of already-started DB work.
 * Do not change SQL, exact counts, cache freshness, or route error policy here.
 */
export function boundBillDirectoryRequest<T extends AbortablePostgrestBuilder<T>>(builder: T, timeoutMs: number): T {
  return builder.retry(false).abortSignal(AbortSignal.timeout(timeoutMs));
}
