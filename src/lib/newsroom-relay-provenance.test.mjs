import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { test } from 'vitest';
const stripTypeScriptTypes = source => ts.transpile(source, { target: ts.ScriptTarget.ES2022 });
const src=readFileSync(new URL('../routes/api/public/hooks/ingest-feeds.ts',import.meta.url),'utf8');
const body=stripTypeScriptTypes(src.slice(src.indexOf('async function fetchText'),src.indexOf('async function mapWithConcurrency')));
const base='https://ftkznprjljkhymknvhye.supabase.co/functions/v1/ktr-rss-relay';
const url=base+'?feed=google-private-test';
test.each([
 ['base',url,url,503,'google-private-test',false,'marked-upstream-http'],
 ['north',url.replace('relay?','relay-north?'),url.replace('relay?','relay-north?'),429,'google-private-test',false,'marked-upstream-http'],
 ['missing',url,url,503,null,false,'unconfirmed'],
 ['mismatch',url,url,403,'private-value',false,'unconfirmed'],
 ['redirect flag',url,url,503,'google-private-test',true,'unconfirmed'],
 ['wrong final',url,'https://other.invalid/',503,'google-private-test',false,'unconfirmed'],
 ['success',url,url,200,'google-private-test',false,null],
 ['spoof host',url.replace('.co/','.co.x.test/'),url,503,'google-private-test',false,null],
 ['spoof path',url.replace('/v1/','/v1/spoof/'),url,503,'google-private-test',false,null],
 ['fetch exception',url,url,0,null,false,null],
])("records safe relay provenance: %s", async (label,request,final,http,marker,redirected,want) => {
 let calls=0;const seen=[];
 const api=new Function('fetch','console','TRANSIENT_STATUS','SOURCE_FETCH_TOTAL_BUDGET_MS','sleep',body+'\nreturn fetchText;')(async()=>{
 ++calls;if(!http)throw Error('private error');const r=new Response('private body',{status:http,headers:marker?{'x-ktr-rss-source':marker}:undefined});
 Object.defineProperties(r,{url:{value:final},redirected:{value:redirected}});return r;
 },{warn:(...a)=>seen.push(a)},new Set([503]),26000,async()=>{});
 const result=await api(request,'rss',1);
 assert.equal(calls,1,label);assert.equal(result.status,http,label);assert.equal(result.attempts,1,label);
 assert.deepEqual(seen,[],label);
 if (want) assert.equal(result.error,`HTTP ${http} [relay=${label==='north'?'north':'base'}; provenance=${want}]`,label);
 else if (http >= 400) assert.equal(result.error,`HTTP ${http}`,label);
 else if (!http) assert.equal(result.error,'Error: private error',label);
 else assert.equal(result.error,undefined,label);
});
