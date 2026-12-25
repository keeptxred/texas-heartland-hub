import { currentNewsStatusMessage, type CurrentNewsReadStatus } from "@/lib/current-news-snapshot";

/** A read receipt is about availability of the feed, not a publication date. */
export function CurrentNewsReadNotice({ readStatus, checkedAt, count, completeEmptyMessage }: {
  readStatus: CurrentNewsReadStatus;
  checkedAt: string | null;
  count: number;
  completeEmptyMessage?: string;
}) {
  const status = readStatus === "complete"
    ? (count === 0 ? completeEmptyMessage : null)
    : currentNewsStatusMessage(readStatus, count);
  return (
    <div data-current-news-read-notice data-current-news-read-status={readStatus} data-current-news-read-count={count}>
      {status ? <p role="status" className="mb-3 rounded-md border border-border bg-muted/20 p-3 text-sm text-foreground">{status}</p> : null}
      {checkedAt ? <p className="mb-4 text-xs text-muted-foreground" data-current-news-read-receipt>Feed response received at <time dateTime={checkedAt}>{checkedAt.slice(0, 16).replace("T", " ")} UTC</time>. This is the response time, not a new report’s publication time.</p> : null}
    </div>
  );
}
