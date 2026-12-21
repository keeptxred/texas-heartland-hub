// Fail closed over the exact selected source matrix, never configured/deferred feeds.
const integer = x => Number.isSafeInteger(x) && x >= 0;
const success = x => x.status >= 200 && x.status < 300;
function safeText(value, limit = 180) {
  return String(value ?? "").replace(/https?:\/\/\S+/gi, "[URL]")
    .replace(/\b(?:bearer|authorization|api[_-]?key)\s*[:=]?\s*\S+/gi, "[redacted]")
    .replace(/[\u0000-\u001f\u007f]/g," ").slice(0, limit);
}
export function assessIngestionTransport(payload) {
  const {sourceCount, sourcesChecked, directSources, directSourcesConfigured, directSourcesChecked, directSourcesDeferred,
    googleNewsSourcesConfigured, googleNewsSourcesChecked, healthySources, quietSources, failedSources, diag} = payload;
  const counts = [sourceCount,sourcesChecked,directSources,directSourcesConfigured,directSourcesChecked,directSourcesDeferred,
    googleNewsSourcesConfigured,googleNewsSourcesChecked,healthySources,quietSources,failedSources];
  if (!counts.every(integer) || sourceCount < 1 || sourcesChecked < 1
    || sourceCount !== directSourcesConfigured + googleNewsSourcesConfigured
    || directSources !== directSourcesChecked || directSourcesChecked > directSourcesConfigured
    || directSourcesConfigured !== directSourcesChecked + directSourcesDeferred
    || googleNewsSourcesChecked > googleNewsSourcesConfigured
    || sourcesChecked !== directSourcesChecked + googleNewsSourcesChecked
    || healthySources + quietSources + failedSources !== sourcesChecked
    || !Array.isArray(diag) || diag.length !== sourcesChecked) {
    throw new Error("ingest-feeds missing or inconsistent configured/checked transport counts");
  }
  const identities = new Set();
  for (const d of diag) {
    if (typeof d?.sourceKey !== "string" || !d.sourceKey || d.sourceKey !== d.sourceKey.toLowerCase() || identities.has(d.sourceKey)
      || typeof d.source !== "string" || !d.source || !["direct","google"].includes(d.transportClass)
      || !integer(d.status) || (d.status !== 0 && (d.status < 100 || d.status > 599))
      || !integer(d.count) || !integer(d.attempts) || d.attempts < 1) {
      throw new Error("ingest-feeds missing, invalid or duplicate selected source diagnostic");
    }
    identities.add(d.sourceKey);
  }
  const direct = diag.filter(d=>d.transportClass==="direct");
  const google = diag.filter(d=>d.transportClass==="google");
  const failed = diag.filter(d=>!success(d));
  if (direct.length!==directSourcesChecked || google.length!==googleNewsSourcesChecked
    || failed.length!==failedSources || diag.filter(d=>success(d)&&d.count>0).length!==healthySources
    || diag.filter(d=>success(d)&&d.count===0).length!==quietSources) {
    throw new Error("ingest-feeds selected result statuses disagree with transport counts");
  }
  const detail = failed.slice(0,18).map(d=>{
    const status = d.status === 0 ? "no HTTP response" : "HTTP " + d.status;
    return safeText(d.source,75) + " ["+d.transportClass+"; "+status+"; attempts="+d.attempts
      +(d.error ? "; "+safeText(d.error) : "")+"]";
  }).join("; ");
  const countsText = "configured="+sourceCount+" checked="+sourcesChecked+" failed="+failedSources
    +" direct="+direct.length+"/"+directSourcesConfigured+" directFailed="+direct.filter(d=>!success(d)).length
    +" google="+google.length+"/"+googleNewsSourcesConfigured+" googleFailed="+google.filter(d=>!success(d)).length;
  return {failureRatio:failedSources/sourcesChecked, failedSources,sourcesChecked,sourceCount,countsText,detail};
}
