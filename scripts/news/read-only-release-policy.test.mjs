import { describe, it, expect } from "vitest";
import { REPO, MARKER, BOOTSTRAP_PARENT, BOOTSTRAP_PATHS, READER_SCOPES, authorizeMode, authorizeEditorial, hasOlderReleaseWork, exactDeployRun, authorizePRPreflight, noOlderReleaseWork } from "./read-only-release-policy.mjs";
const sha="b".repeat(40),tree="c".repeat(40),head="d".repeat(40);
const diff=Object.entries(BOOTSTRAP_PATHS).map(([path,pin])=>({path,...pin,post:"e".repeat(40)}));
const manifest={schema:1,intent:"one-shot-bootstrap",parent:BOOTSTRAP_PARENT,reviewedPr:99,files:diff.filter(x=>x.path!==MARKER)};
const pr={number:99,merged:true,repository:REPO,base:"main",baseSha:BOOTSTRAP_PARENT,mergeSha:sha,headTree:tree,headSha:head,checkedHead:head,checkSuccess:true};
const verification={sha,sameRepo:true,branch:"main",success:true,attempt:1,event:"push"};
const facts={sha,current:sha,tree,parent:BOOTSTRAP_PARENT,repository:REPO,pr,verification,noOlderRelease:true,diff};
describe("exact protected read-only infrastructure",()=>{
  it("allows only reviewed bootstrap and preserves unmarked ordinary",()=>{
    expect(authorizeMode(facts,manifest)).toBe("read-only");
    expect(authorizeMode({...facts,verification:{...verification,event:"workflow_dispatch"}},manifest)).toBe("read-only");
    expect(authorizeMode({...facts,diff:diff.filter(x=>x.path!==MARKER)},null)).toBe("ordinary");
    expect(authorizeMode({...facts,diff:[...diff].reverse()},manifest)).toBe("read-only");
  });
  it("fails closed for stale, forged, absent or wide explicit intent",()=>{
    for(const [key,value] of Object.entries({sha:head,current:head,tree:head,parent:head,repository:"fork/repo",noOlderRelease:false,diff:[...diff,{path:"supabase/migrations/unreviewed.sql"}]})) expect(()=>authorizeMode({...facts,[key]:value},manifest)).toThrow();
    for(const [key,value] of Object.entries({sha:head,sameRepo:false,branch:"draft",success:false,attempt:2,event:"pull_request"})) expect(()=>authorizeMode({...facts,verification:{...verification,[key]:value}},manifest)).toThrow();
    for(const [key,value] of Object.entries({number:12,merged:false,repository:"fork/repo",base:"draft",baseSha:head,mergeSha:head,headTree:head,checkedHead:tree,checkSuccess:false})) expect(()=>authorizeMode({...facts,pr:{...pr,[key]:value}},manifest)).toThrow();
    for(const [key,value] of Object.entries({schema:2,intent:"unreviewed",parent:head,reviewedPr:0,files:manifest.files.slice(1),extra:true})) expect(()=>authorizeMode(facts,{...manifest,[key]:value})).toThrow();
    for(const delta of [{old:head},{post:head},{mode:"100755"},{status:"R"},{previousPath:"x"},{path:"wrong"}]) expect(()=>authorizeMode({...facts,diff:[{...diff[0],...delta},...diff.slice(1)]},manifest)).toThrow();
    expect(()=>authorizeMode(facts,null)).toThrow();
  });
  it("allows only exact independently reviewed reader stages after bootstrap",()=>{
    const parent="f".repeat(40);
    for(const [intent,scope] of Object.entries(READER_SCOPES)){
      const files=Object.entries(scope).map(([path,row])=>({path,...row})),marker={path:MARKER,status:"M",old:"1".repeat(40),post:"2".repeat(40),mode:"100644"};
      const next={...facts,parent,pr:{...pr,baseSha:parent},diff:[...files,marker]},approval={...manifest,intent,parent,files};
      expect(authorizeMode(next,approval)).toBe("read-only");
      expect(()=>authorizeMode({...next,diff:[{...files[0],post:"3".repeat(40)},...files.slice(1),marker]},approval)).toThrow();
      expect(()=>authorizeMode({...next,diff:[...files,{...marker,status:"A",old:null}]},approval)).toThrow();
      expect(()=>authorizeMode({...next,diff:[...files,marker,{path:"src/routes/api/public/hooks/ingest-feeds.ts",status:"M",old:"1".repeat(40),post:"2".repeat(40),mode:"100644"}]},approval)).toThrow();
    }
  });
  it("blocks active older release work without treating independent schedules as release triggers",()=>{
    const older={head_sha:head,event:"schedule",path:".github/workflows/ensure-cloudflare-production-current.yml"};
    expect(hasOlderReleaseWork([older],sha)).toBe(true);expect(hasOlderReleaseWork([{...older,head_sha:sha}],sha)).toBe(false);
    for(const path of [".github/workflows/deploy-cloudflare-after-verify.yml",".github/workflows/deploy-cloudflare-production.yml",".github/workflows/editorial-acceptance.yml"]) expect(hasOlderReleaseWork([{...older,path,event:"push"}],sha)).toBe(true);
    for(const path of [".github/workflows/live-newsroom-smoke.yml",".github/workflows/research-newsroom-evidence.yml"]){
      expect(hasOlderReleaseWork([{...older,path,event:"workflow_run"}],sha)).toBe(true);
      expect(hasOlderReleaseWork([{...older,path,event:"schedule"}],sha)).toBe(false);
      expect(hasOlderReleaseWork([{...older,path,event:"workflow_dispatch"}],sha)).toBe(false);
    }
    expect(hasOlderReleaseWork([{...older,path:".github/workflows/run-daily-news-now.yml",event:"workflow_dispatch"}],sha)).toBe(true);
    expect(()=>hasOlderReleaseWork([{...older,head_sha:""}],sha)).toThrow();
  });
  it("editorial push independently verifies reviewed PR, exact main and push provenance before suppressing scoring",()=>{
    const event={name:"push",attempt:"1",ref:"refs/heads/main",repository:REPO,after:sha};
    expect(authorizeEditorial(facts,manifest,event)).toBe("read-only");
    expect(authorizeEditorial({...facts,diff:diff.filter(x=>x.path!==MARKER)},null,event)).toBe("ordinary");
    for(const [key,value] of Object.entries({name:"workflow_dispatch",attempt:"2",ref:"refs/heads/draft",repository:"fork/repo",after:head}))expect(()=>authorizeEditorial(facts,manifest,{...event,[key]:value})).toThrow();
    expect(()=>authorizeEditorial({...facts,pr:{...pr,headTree:head}},manifest,event)).toThrow();
    expect(()=>authorizeEditorial(facts,null,event)).toThrow();
  });
  it("premerge verifies actual candidate identity and complete older-run inventory before marked release",()=>{
    const merge="a".repeat(40),base=BOOTSTRAP_PARENT,event={name:"pull_request",attempt:"1",ref:"refs/pull/99/merge",headRepo:REPO,baseRepo:REPO,baseRef:"main",headSha:head,baseSha:base,number:99};
    const candidate={head,base,merge,parents:[merge,base,head],tree,headTree:tree,current:base,repository:REPO,number:99,diff,event};
    let called=[];
    const inventory=(sha)=>{called.push(sha);return true};
    expect(authorizePRPreflight(candidate,manifest,inventory)).toBe("read-only-premerge");
    expect(called).toEqual([head]);
    called=[];
    expect(authorizePRPreflight({...candidate,diff:diff.filter(x=>x.path!==MARKER)},null,inventory)).toBe("ordinary");
    expect(called).toEqual([]);
    for(const [key,value] of Object.entries({head:base,base:head,merge:head,parents:[merge,head,base],tree:"1".repeat(40),headTree:"1".repeat(40),current:head,repository:"fork/repo",number:100,diff:[...diff,{path:"unapproved"}]}))
      expect(()=>authorizePRPreflight({...candidate,[key]:value},manifest,inventory)).toThrow();
    for(const [key,value] of Object.entries({name:"push",attempt:"2",ref:"refs/pull/100/merge",headRepo:"fork/repo",baseRepo:"other/repo",baseRef:"draft",headSha:base,baseSha:head,number:100}))
      expect(()=>authorizePRPreflight({...candidate,event:{...event,[key]:value}},manifest,inventory)).toThrow();
    expect(()=>authorizePRPreflight(candidate,{...manifest,reviewedPr:0},inventory)).toThrow();
    expect(()=>authorizePRPreflight(candidate,manifest,()=>false)).toThrow();
    expect(()=>authorizePRPreflight(candidate,manifest,()=>{throw Error("incomplete");})).toThrow();
    let statuses=[];
    const none=(path)=>{statuses.push(path);return {total_count:0,workflow_runs:[]}};
    const counts=[];
    expect(noOlderReleaseWork(head,none,(state,total,returned)=>counts.push([state,total,returned]))).toBe(true);
    expect(counts).toEqual(["queued","in_progress","requested","waiting","pending"].map(state=>[state,0,0]));
    expect(statuses).toEqual(["queued","in_progress","requested","waiting","pending"].map(state=>"actions/runs?per_page=100&status="+state));
    const old={head_sha:base,path:".github/workflows/ensure-cloudflare-production-current.yml",event:"schedule"};
    expect(noOlderReleaseWork(head,()=>({total_count:1,workflow_runs:[old]}))).toBe(false);
    expect(()=>noOlderReleaseWork(head,()=>({total_count:2,workflow_runs:[old]}))).toThrow();
    expect(()=>noOlderReleaseWork(head,()=>({total_count:1,workflow_runs:[{...old,head_sha:""}]}))).toThrow();
    expect(()=>noOlderReleaseWork(head,()=>({total_count:1,workflow_runs:[]}))).toThrow();
  });
  it("recovers only one exhaustively paginated global omission and closes against any observed race",()=>{
    const states=["queued","in_progress","requested","waiting","pending"],candidate=head;
    const row=(id,state="in_progress")=>({id,run_attempt:1,workflow_id:327505496,status:state,repository:{full_name:REPO},head_repository:{full_name:REPO},path:".github/workflows/shared-vitest.yml@main",head_sha:"a".repeat(40),head_branch:"main",event:"pull_request"});
    const all=Array.from({length:6},(_,i)=>row(i+1)),global=all.slice(0,5),calls=[];
    const run=(mutate=(q,r)=>r)=>{calls.length=0;let inProgressLarge=0,pageHits=0;
      const load=(path)=>{calls.push(path);const q=Object.fromEntries(new URLSearchParams(path.split("?")[1]));let data;
        if(q.status==="in_progress"&&q.per_page==="100"){inProgressLarge++;data={total_count:6,workflow_runs:global};}
        else if(q.status==="in_progress"&&q.per_page==="2"){pageHits++;let start=(Number(q.page)-1)*2;data={total_count:6,workflow_runs:all.slice(start,start+2)};}
        else data={total_count:0,workflow_runs:[]};
        return mutate({...q,inProgressLarge,pageHits,calls:calls.length},structuredClone(data));
      };return noOlderReleaseWork(candidate,load);
    };
    expect(run()).toBe(true);
    expect(calls.length).toBe(15);
    expect(calls.slice(0,5)).toEqual(states.map(s=>"actions/runs?per_page=100&status="+s));
    expect(calls.filter(s=>s.includes("per_page=2")).length).toBe(6);
    const alter=(q,r,fn)=>q.per_page==="2"&&q.page==="3"?fn(r):r;
    for(const path of ["deploy-cloudflare-after-verify","deploy-cloudflare-production","ensure-cloudflare-production-current","editorial-acceptance","live-newsroom-smoke","research-newsroom-evidence","run-daily-news-now"]){
      const event=path==="run-daily-news-now"?"workflow_dispatch":["live-newsroom-smoke","research-newsroom-evidence"].includes(path)?"workflow_run":"push";
      expect(run((q,r)=>alter(q,r,v=>{v.workflow_runs[1].path=".github/workflows/"+path+".yml";v.workflow_runs[1].event=event;return v;}))).toBe(false);
    }
    for(const path of ["live-newsroom-smoke","research-newsroom-evidence","run-daily-news-now"]){
      expect(run((q,r)=>alter(q,r,v=>{v.workflow_runs[1].path=".github/workflows/"+path+".yml";v.workflow_runs[1].event="schedule";return v;}))).toBe(true);
    }
    expect(run((q,r)=>q.per_page==="100"&&q.status==="in_progress"?{...r,workflow_runs:[{...r.workflow_runs[0],path:".github/workflows/deploy-cloudflare-production.yml"},...r.workflow_runs.slice(1)]}:r)).toBe(false);
    expect(calls.length).toBe(5);
    expect(run((q,r)=>alter(q,r,v=>{v.workflow_runs[1].run_attempt=2;return v;}))).toBe(true);
    for(const mutation of [
      (q,r)=>alter(q,r,v=>({...v,total_count:7})),
      (q,r)=>alter(q,r,v=>({...v,workflow_runs:v.workflow_runs.slice(0,1)})),
      (q,r)=>alter(q,r,v=>({...v,workflow_runs:[v.workflow_runs[0],row(1)]})),
      (q,r)=>alter(q,r,v=>{v.workflow_runs[1].status="queued";return v;}),
      (q,r)=>alter(q,r,v=>{v.workflow_runs[1].repository.full_name="fork/repo";return v;}),
      (q,r)=>alter(q,r,v=>{v.workflow_runs[1].workflow_id=0;return v;}),
      (q,r)=>alter(q,r,v=>{v.workflow_runs[1].path="unknown";return v;}),
      (q,r)=>alter(q,r,v=>{v.workflow_runs[1].head_sha="";return v;}),
      (q,r)=>alter(q,r,v=>{v.workflow_runs[1].event="";return v;}),
      (q,r)=>alter(q,r,v=>{v.workflow_runs[1].event="invented_event";return v;}),
      (q,r)=>q.per_page==="2"&&q.pageHits===6?alter(q,r,v=>{v.workflow_runs[1].run_attempt=2;return v;}):r,
      (q,r)=>q.per_page==="2"&&q.page==="1"?{...r,workflow_runs:[row(8),r.workflow_runs[1]]}:r,
      (q,r)=>q.per_page==="2"&&q.pageHits===6?{...r,workflow_runs:[r.workflow_runs[0],row(8)]}:r,
      (q,r)=>q.per_page==="2"&&q.pageHits===6?{...r,workflow_runs:[r.workflow_runs[0],{...r.workflow_runs[1],head_sha:"e".repeat(40)}]}:r,
      (q,r)=>q.status==="pending"&&q.calls>8?{total_count:1,workflow_runs:[row(7,"pending")]}:r,
      (q,r)=>q.status==="pending"&&q.calls<=5?{total_count:1,workflow_runs:[]}:r,
      (q,r)=>q.status==="in_progress"&&q.per_page==="100"?{...r,total_count:21}:r,
      (q,r)=>q.status==="queued"&&q.calls>8?{total_count:1,workflow_runs:[]}:r,
    ])expect(()=>run(mutation)).toThrow();
    expect(()=>run((q,r)=>q.per_page==="2"?(()=>{throw Error("denied")})():r)).toThrow();
  });
  it("authenticates exact successful upstream deploy identity only",()=>{
    const run={workflow_id:334803970,path:".github/workflows/deploy-cloudflare-after-verify.yml",head_sha:sha,head_repository:{full_name:REPO},head_branch:"main",event:"workflow_run",run_attempt:1,status:"completed",conclusion:"success"};
    expect(()=>exactDeployRun(run,sha)).not.toThrow();
    for(const [key,value] of Object.entries({workflow_id:1,path:"old",head_sha:head,head_repository:{full_name:"fork/repo"},head_branch:"draft",event:"workflow_dispatch",run_attempt:2,status:"in_progress",conclusion:"failure"}))expect(()=>exactDeployRun({...run,[key]:value},sha)).toThrow();
  });
});

describe("fixed additional reader scopes reviewed with the bootstrap",()=>{
  it("preserves the initial three and authorizes only six exact later scopes",()=>{
    expect(Object.entries(READER_SCOPES).map(([intent,scope])=>[intent,Object.keys(scope).length])).toEqual([
      ["reader-stage-1",2],["reader-stage-2",8],["reader-stage-3",2],
      ["reader-stage-5-government-history",5],["reader-stage-6-political-history",15],
      ["reader-stage-7-tefa",3],["reader-stage-8-policy-route-and-facts",64],
      ["reader-stage-9-data-eight",8],["reader-stage-10-finite-guide-metadata",15],
    ]);
    const seen=new Set(),parent="f".repeat(40),marker={path:MARKER,status:"M",old:"1".repeat(40),post:"2".repeat(40),mode:"100644"};
    const event={name:"push",attempt:"1",ref:"refs/heads/main",repository:REPO,after:sha};
    for(const [intent,scope] of Object.entries(READER_SCOPES)){
      const files=Object.entries(scope).map(([path,row])=>({path,...row}));
      for(const row of files){
        expect(seen.has(row.path)).toBe(false);seen.add(row.path);
        expect(/^(?:\.github\/|src\/server\.ts$|src\/start\.ts$|src\/routes\/api\/|supabase\/|scripts\/news\/)/.test(row.path)).toBe(false);
      }
      const next={...facts,parent,pr:{...pr,baseSha:parent},diff:[...files,marker]},approval={...manifest,intent,parent,files};
      expect(authorizeMode(next,approval)).toBe("read-only");
      expect(authorizeEditorial(next,approval,event)).toBe("read-only");
      for(const mutation of [{old:"9".repeat(40)},{post:"9".repeat(40)},{mode:"100755"},{status:"R"},{path:"src/server.ts"},{previousPath:"other"}]){
        const bad={...files[0],...mutation},changed=[bad,...files.slice(1)];
        expect(()=>authorizeMode({...next,diff:[...changed,marker]},{...approval,files:changed})).toThrow();
      }
      expect(()=>authorizeMode({...next,diff:[...files.slice(1),marker]},approval)).toThrow();
      expect(()=>authorizeMode({...next,diff:[files[0],...files.slice(1,-1),files[0],marker]},approval)).toThrow();
      expect(()=>authorizeMode(next,{...approval,intent:"reader-stage-4-civic-metadata"})).toThrow();
      expect(()=>authorizeMode(next,{...approval,intent:"reader-*"})).toThrow();
      expect(()=>authorizeMode({...next,diff:[...files,{...marker,status:"M",mode:"100755"}]},approval)).toThrow();
      expect(authorizeMode({...next,diff:files},null)).toBe("ordinary");
    }
    expect(seen.size).toBe(122);
  });
});
