import { strict as A } from 'node:assert';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { test } from 'vitest';

const stripTypeScriptTypes = source => ts.transpile(source, { target: ts.ScriptTarget.ES2022 });
const worker = readFileSync(new URL('../routes/api/public/hooks/ingest-feeds.ts',import.meta.url),'utf8');
const relay = readFileSync(new URL('../../supabase/functions/ktr-rss-relay-priority/index.ts',import.meta.url),'utf8');
const body=stripTypeScriptTypes(worker.slice(worker.indexOf('async function fetchText'), worker.indexOf('async function mapWithConcurrency'))+
worker.slice(worker.indexOf('function sourceOuterFetchAttempts'),worker.indexOf('async function fetchSource')));
const relayBody=stripTypeScriptTypes(relay.slice(relay.indexOf('const RELAY_BASE')));
const priority='https://ftkznprjljkhymknvhye.supabase.co/functions/v1/ktr-rss-relay-priority?feed=test';
const direct='https://direct.invalid/feed';
const codeSet=new Set([408,425,500,502,503,504]);
test.each([
 ['priority',503,1,2,503],['priority',403,1,1,403],['priority',429,1,1,429],['priority',200,1,1,200],
 ['priority',0,1,2,502],['missing',503,1,0,503],['direct',503,2,0,503],['direct',403,1,0,403],['direct',429,1,0,429]
])("isolates retry layers for %s status %s", async (kind,status,outer,inner,expected) => {
 let w=0,r=0,handler;
 new Function('Deno','fetch','FEEDS','setTimeout',relayBody)({serve:f=>handler=f},async()=>{
  ++r;if(!status)throw Error('fixture source timed out');return new Response('fixture',{status});
 },new Set(['test']),f=>f());
 const api=new Function('fetch','TRANSIENT_STATUS','SOURCE_FETCH_TOTAL_BUDGET_MS','sleep',
 body+'\nreturn {fetchText,sourceOuterFetchAttempts};')(async()=>{
  ++w;return kind==='priority'?handler(new Request(priority)):new Response('fixture',{status});
 },codeSet,26000,async()=>{});
 const u=kind==='direct'?direct:priority;
 const observed=await api.fetchText(u,'rss',api.sourceOuterFetchAttempts(u,null,kind!=='direct',false));
 A.deepEqual([w,r,observed.status, observed.attempts],[outer,inner,expected,outer],kind+' '+status);
 if(kind==='priority'&&status===503){
  w=r=0;const original=await api.fetchText(u,'rss',2);
  A.deepEqual([w,r,original.status],[2,4,503]);
 }
 A.equal(api.sourceOuterFetchAttempts(priority,'https://fixed.invalid',true,false),1);
 A.equal(api.sourceOuterFetchAttempts(direct,null,false,true),1);
 A.equal(api.sourceOuterFetchAttempts(priority.replace('-priority',''),null,true,false),2);
 A.equal(api.sourceOuterFetchAttempts(priority.replace('-priority',''),null,true,true),2);
 A.equal(api.sourceOuterFetchAttempts(direct,'https://fixed.invalid',true,true),1);
 A.equal(api.sourceOuterFetchAttempts(priority.replace('.co/', '.co.evil.invalid/'),null,true,false),2);
 A.equal(api.sourceOuterFetchAttempts(priority.replace('/functions/', '/spoof/functions/'),null,true,false),2);
});
