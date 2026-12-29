/** The first subject identity read has failed; classify without logging its URL, body or credentials. */
const KNOWN_CODES = new Set([
  "57014", "53300", "08000", "08001", "08003", "08004", "08006",
  "57P01", "57P02", "57P03", "42501", "40P01", "40001", "55P03",
  "PGRST000", "PGRST001", "PGRST002", "PGRST003", "PGRST301", "PGRST302",
]);
const MAX_BYTES = 4096;
const MAX_DIAGNOSTIC_MS = 1000;
export const SUBJECT_FIRST_READ_STAGE = "subject_bill_identity_first_page";

async function readBoundedCode(response) {
  let reader;
  let timeout;
  try {
    if (!response.body || !/(?:^|\b)application\/(?:json|[^;\s]+\+json)(?:\s*;|\s*$)/i.test(response.headers.get("content-type") || "")) return "unclassified";
    reader = response.body.getReader();
    const bytes = new Uint8Array(MAX_BYTES);
    let length = 0;
    const classify = async () => {
      for (;;) {
        const {done, value} = await reader.read();
        if (done) break;
        if (!(value instanceof Uint8Array) || value.length > MAX_BYTES - length) return "unclassified";
        bytes.set(value, length);
        length += value.length;
      }
      const parsed = JSON.parse(new TextDecoder("utf-8", {fatal: true}).decode(bytes.subarray(0, length)));
      if (parsed && typeof parsed.code === "string" && KNOWN_CODES.has(parsed.code)) return parsed.code;
      // This is the exact wildcard proxy denial envelope, not proof of why
      // Github verification denied the request. Do not expose arbitrary error text.
      if (response.status === 401 && parsed && !Array.isArray(parsed) &&
          Object.keys(parsed).length === 1 && parsed.error === "Unauthorized GitHub Actions run") {
        return "proxy_denial_envelope";
      }
      return "unclassified";
    };
    return await Promise.race([classify(), new Promise(resolve => { timeout = setTimeout(() => resolve("unclassified"), MAX_DIAGNOSTIC_MS); })]);
  } catch {
    return "unclassified";
  } finally {
    clearTimeout(timeout);
    if (reader) void reader.cancel().catch(() => {});
  }
}

export async function subjectFirstReadFailure(response) {
  return new Error(`stage=${SUBJECT_FIRST_READ_STAGE} status=${response.status} code=${await readBoundedCode(response)}`);
}

export function subjectFirstReadTransportFailure(error) {
  const kind = error?.name === "TimeoutError" ? "timeout" : error?.name === "AbortError" ? "aborted" : "transport";
  return new Error(`stage=${SUBJECT_FIRST_READ_STAGE} status=none code=${kind}`);
}
