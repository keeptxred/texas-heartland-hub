import { describe, it, expect } from "vitest";
import { selectRotatedSourceWindow } from "../../src/lib/ingest-source-window.ts";
import { buildIngestionSelectionIdentity } from "../../src/lib/ingest-selection-identity.ts";
import { inspectPayload, bindReceipt, verifyReleaseReceipt, validateSourceEvidence, verifiedOriginalArtifact, digest } from "./source-read-only-receipt.mjs";
const direct=Array.from({length:98},(_,i)=>({mode:"rss",url:"https://direct.example/"+i}));
const google=Array.from({length:33},(_,i)=>({mode:"rss",url:"https://google.example/"+i}));
const core=new Set(direct.slice(0,35).map(x=>x.url)),slot=6,start=slot*1800000+1000,end=start+1500;
async function fixture(failed=0){
 const selected=selectRotatedSourceWindow(direct,core,12,slot),gs=Array.from({length:10},(_,i)=>google[(slot*10+i)%google.length]);
 const id=await buildIngestionSelectionIdentity({configuredDirect:direct,configuredGoogle:google,directCoreUrls:core,directSelected:selected.selected,googleSelected:gs,directSlot:slot,googleSlot:slot,supplementalPerRun:12,googlePerRun:10});
 const diag=[...selected.selected,...gs].map((s,i)=>({sourceKey:s.mode+":"+s.url.toLowerCase(),source:"Fixture "+i,transportClass:i<selected.selected.length?"direct":"google",status:i<failed?503:200,count:i<failed?0:1,attempts:1}));
 return {ok:true,mode:"source-read-only-v1",verificationOnly:true,databaseWritesAttempted:0,fetched:19,inserted:0,candidates:0,rssBodiesRecovered:0,attributionBatches:0,attributionSplits:0,attributionRetries:0,attributionFailures:0,nativeMinted:0,aiCalls:0,selectionIdentity:id,diag,sourceCount:131,sourcesChecked:diag.length,directSources:selected.selected.length,directSourcesConfigured:98,directSourcesChecked:selected.selected.length,directSourcesDeferred:selected.deferred,directSourceWindows:selected.windows,googleNewsSourcesConfigured:33,googleNewsSourcesChecked:gs.length,healthySources:diag.length-failed,quietSources:0,failedSources:failed};
}
const expected={sourceSha:"a".repeat(40),worker:"11111111-1111-1111-1111-111111111111",run:"123",attempt:"1"},dep="22222222-2222-2222-2222-222222222222";
const open={schema:1,...expected,deployment:dep},close={worker:expected.worker,deployment:dep};
describe("real read-only strict source evidence",()=>{
 it("uses the existing manifest/selection and 10% strict threshold",async()=>{
  const payload=await fixture(5),source=inspectPayload(payload,start,end);
  expect(source.selectionIdentity.counts.checked).toBe(57);expect(source.selectionIdentity.counts.failed).toBe(5);
  const failure=await fixture(6);expect(()=>inspectPayload(failure,start,end)).toThrow();
  for(const [key,value] of Object.entries({ok:false,mode:"ordinary",verificationOnly:false,databaseWritesAttempted:1,fetched:0,inserted:1,candidates:1,rssBodiesRecovered:1,attributionBatches:1,attributionSplits:1,attributionRetries:1,attributionFailures:1,nativeMinted:1,aiCalls:1,selectionIdentity:null,healthySources:0,diag:[...payload.diag].reverse()}))expect(()=>inspectPayload({...payload,[key]:value},start,end)).toThrow();
 });
 it("binds exact signed current Worker and authenticates original evidence",async()=>{
  const source=inspectPayload(await fixture(),start,end),record=bindReceipt(open,close,source,expected);
  expect(verifyReleaseReceipt(JSON.parse(JSON.stringify(record)),expected)).toEqual(record);
  for(const delta of [{worker:"33333333-3333-3333-3333-333333333333"},{deployment:"33333333-3333-3333-3333-333333333333"}])expect(()=>bindReceipt(open,{...close,...delta},source,expected)).toThrow();
  for(const delta of [{sourceSha:"b".repeat(40)},{run:"456"},{attempt:"2"}])expect(()=>verifyReleaseReceipt(record,{...expected,...delta})).toThrow();
  expect(()=>validateSourceEvidence({...source,inserted:1})).toThrow();
  expect(()=>verifyReleaseReceipt({...record,source:{...source,fetched:1}},expected)).toThrow();
  const bytes=Buffer.from("fixture"),meta={name:"exact",id:4,expired:false,size_in_bytes:bytes.length,digest:"sha256:"+digest(bytes)};
  expect(()=>verifiedOriginalArtifact(meta,bytes,"exact")).not.toThrow();
  for(const delta of [{expired:true},{digest:"sha256:bad"},{size_in_bytes:0},{name:"wrong"}])expect(()=>verifiedOriginalArtifact({...meta,...delta},bytes,"exact")).toThrow();
 });
});
