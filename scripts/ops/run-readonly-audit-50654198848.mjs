import {createClient} from '@supabase/supabase-js';
import {readFileSync,writeFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {auditExactRun,validateDispatchInput} from './audit-run-50654198848.mjs';

try {
  if(process.env.GITHUB_REPOSITORY!=='keeptxred/texas-heartland-hub'||
    process.env.GITHUB_EVENT_NAME!=='workflow_dispatch'||
    process.env.GITHUB_REF!=='refs/heads/main'||
    process.env.GITHUB_ACTOR!=='keeptxred'||
    !/^[a-f0-9]{40}$/.test(process.env.GITHUB_SHA||'')||
    !process.env.RUNNER_TEMP||!process.env.GITHUB_EVENT_PATH||!process.env.SUPABASE_SERVICE_ROLE_KEY)
    throw Error('not authorized');
  const eventPath=process.env.GITHUB_EVENT_PATH; // trusted runner path, never supplied by dispatch input
  if(statSync(eventPath).size>262144)throw Error('oversize event');
  const event=JSON.parse(readFileSync(eventPath,'utf8'));
  const recipient=process.env.RECIPIENT_PUBLIC_SPKI;
  const validated=validateDispatchInput(event,recipient); // before constructing service client or any read
  const db=createClient('https://ftkznprjljkhymknvhye.supabase.co',process.env.SUPABASE_SERVICE_ROLE_KEY,
    {auth:{persistSession:false,autoRefreshToken:false}});
  const envelope=await auditExactRun(db,recipient);
  if(envelope.recipientSpkiSha256!==validated.fingerprint)throw Error('recipient mismatch');
  const path=join(process.env.RUNNER_TEMP,'ktr-run-50654198848-id-evidence.enc.json');
  writeFileSync(path,JSON.stringify(envelope),{mode:0o600,flag:'wx'});
  console.log('Verified 8 pinned private feed archive manifests and 23 parent IDs. Encrypted evidence produced.');
} catch {
  console.error('Pinned read-only archive audit failed closed; no raw payload or ID exported.');
  process.exitCode=1;
}
