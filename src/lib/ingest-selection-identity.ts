// Diagnostic only: no selection, source fetch, database access or ingestion decision.
type SourceIdentityInput = { mode: string; url: string };
const MAX_CONFIGURED = 500;
const sha = async (value: string) => {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, "0")).join("");
};
const sourceKey = (s: SourceIdentityInput) => `${s.mode}:${s.url.toLowerCase()}`;
export async function buildIngestionSelectionIdentity(args: {
  configuredDirect: readonly SourceIdentityInput[];
  configuredGoogle: readonly SourceIdentityInput[];
  directCoreUrls: ReadonlySet<string>;
  directSelected: readonly SourceIdentityInput[];
  googleSelected: readonly SourceIdentityInput[];
  directSlot: number;
  googleSlot: number | null;
  supplementalPerRun: number;
  googlePerRun: number;
}) {
  const {configuredDirect,configuredGoogle,directCoreUrls,directSelected,googleSelected,directSlot,googleSlot,supplementalPerRun,googlePerRun}=args;
  if (configuredDirect.length + configuredGoogle.length > MAX_CONFIGURED) throw new Error("source identity manifest exceeds bound");
  const core = configuredDirect.filter(s=>directCoreUrls.has(s.url.toLowerCase()));
  const supplemental = configuredDirect.filter(s=>!directCoreUrls.has(s.url.toLowerCase())).sort((a,b)=>a.url.localeCompare(b.url));
  const all = [...core,...supplemental,...configuredGoogle];
  const keys = all.map(sourceKey);
  if (!keys.length || new Set(keys).size!==keys.length) throw new Error("duplicate configured source identity");
  const hashes=new Map(await Promise.all(keys.map(async key=>[key,await sha(key)] as const)));
  const ids=(sources: readonly SourceIdentityInput[])=>sources.map(s=>{
    const value=hashes.get(sourceKey(s));if(!value)throw new Error("selected source absent from manifest");return value;
  });
  const manifest={directCore:ids(core),directSupplemental:ids(supplemental),google:ids(configuredGoogle)};
  return {
    schema:1,
    algorithm:"rotated-direct-v1/google-loaded-order-v1",
    slotMillis:1800000,
    directSlot,googleSlot,supplementalPerRun,googlePerRun,
    manifest,
    manifestSha256:await sha(JSON.stringify(manifest)),
    selected:{direct:ids(directSelected),google:ids(googleSelected)},
  };
}
