import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Route as WildcardRoute } from "./legislation-sync-proxy.$";

vi.mock("@tanstack/react-router", () => ({ createFileRoute: () => (definition: unknown) => definition }));

const workflow = readFileSync(new URL("../../../../.github/workflows/sync-texas-legislation.yml", import.meta.url), "utf8");
const proxy = readFileSync(new URL("./legislation-sync-proxy.$.ts", import.meta.url), "utf8");

const CANONICAL_PROXY = "https://keeptxred.com/api/admin/legislation-sync-proxy";

describe("legislation sync Worker proxy contract", () => {
  it("routes GitHub-hosted sync traffic directly through the canonical Worker origin", () => {
    expect(workflow).toContain(`SUPABASE_URL: ${CANONICAL_PROXY}`);
    expect(workflow).not.toContain("SUPABASE_URL: https://keeptxred-site.freddy-coppola.workers.dev/api/admin/legislation-sync-proxy");
    expect(workflow).toContain("workers.dev permanently redirects to keeptxred.com");
    expect(workflow).toContain("strips Authorization on a cross-origin redirect");
    expect(workflow).toContain("SUPABASE_SERVICE_ROLE_KEY: ${{ github.token }}");
    expect(workflow).not.toContain("${{ github.token }}::${{ github.run_id }}");
  });

  it("authenticates the exact active main workflow run from the packed short-lived credential", () => {
    expect(proxy).toContain('const EXPECTED_REPOSITORY = "keeptxred/texas-heartland-hub"');
    expect(proxy).toContain('const EXPECTED_WORKFLOW = ".github/workflows/sync-texas-legislation.yml"');
    expect(proxy).toContain('request.headers.get("x-github-run-id")');
    expect(proxy).toContain('request.headers.get("x-github-repository")');
    expect(proxy).toContain('bearer.lastIndexOf("::")');
    expect(proxy).toContain('run?.head_branch === "main"');
    expect(proxy).toContain('["schedule", "workflow_dispatch"].includes');
    expect(proxy).toContain('["queued", "in_progress"].includes');
    const syncScript = readFileSync(new URL("../../../../scripts/legislature/sync-texas-legislation.mjs", import.meta.url), "utf8");
    const subjectSyncScript = readFileSync(new URL("../../../../scripts/legislature/sync-bill-subjects.mjs", import.meta.url), "utf8");
    const relationshipSyncScript = readFileSync(new URL("../../../../scripts/legislature/link-bill-relationships.mjs", import.meta.url), "utf8");
    for (const script of [syncScript, subjectSyncScript, relationshipSyncScript]) {
      expect(script).toContain("'X-GitHub-Run-Id': process.env.GITHUB_RUN_ID");
      expect(script).toContain("'X-GitHub-Repository': process.env.GITHUB_REPOSITORY");
    }
  });

  it("restricts newly approved reconciliation jobs to two specific protected-main workflows", () => {
    const proxyEntrypoint = readFileSync(new URL("./legislation-sync-proxy.ts", import.meta.url), "utf8");
    for (const source of [proxy, proxyEntrypoint]) {
      expect(source).toContain('".github/workflows/quarterly-texas-legislation.yml"');
      expect(source).toContain('".github/workflows/recover-texas-bill-subjects.yml"');
      expect(source).toContain('run?.path === EXPECTED_WORKFLOW');
      expect(source).toContain('VERIFIED_MAINTENANCE_WORKFLOWS.has');
      expect(source).toContain('["schedule", "workflow_dispatch", "push"].includes(event)');
      expect(source).toContain('run?.head_branch === "main"');
      expect(source).toContain('["queued", "in_progress"].includes');
      expect(source).not.toContain('"pull_request"');
    }
  });

  it("keeps database access restricted to legislative tables and explicit RPCs", () => {
    expect(proxy).toContain('const ALLOWED_RPCS = new Set([');
    expect(proxy).toContain('"upsert_bidirectional_authority_relationship"');
    expect(proxy).toContain('"refresh_bill_relationships"');
    expect(proxy).toContain('"refresh_bill_committee_activity_edges"');
    expect(proxy).toContain('"prune_unapproved_bill_article_authority_edges"');
    expect(proxy).toContain('/^(?:bills|bill_[a-z0-9_]+|legislative_[a-z0-9_]+)$/i');
    expect(proxy).not.toContain("service_role");
  });
});

describe("legislation proxy runtime conditional verification", () => {
  const route = WildcardRoute as unknown as { server: { handlers: { POST: (args: {request: Request})=>Promise<Response> } } };
  const call = (token: string, run: string) => route.server.handlers.POST({
    request: new Request(CANONICAL_PROXY + "/rest/v1/bill_actions?on_conflict=fixture", {
      method:"POST", body:"[]", headers:{"authorization":"Bearer "+token,
       "x-github-run-id":run,"x-github-repository":"keeptxred/texas-heartland-hub"},
    }),
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.restoreAllMocks(); });
  it("revalidates each protected request, isolates token/run proofs and fails closed on an invalid or denied revalidation", async () => {
    vi.stubEnv("SUPABASE_URL","https://fixture.invalid");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY","sb_secret_synthetic");
    let clock=1_000,github=0,db=0,dbStatus=200;
    vi.spyOn(Date,"now").mockImplementation(()=>clock);
    const logs=vi.spyOn(console,"warn").mockImplementation(()=>{});
    type Plan = (headers: Headers, url: string)=>Response | Promise<Response>;
    const planned: Plan[]=[];
    vi.stubGlobal("fetch",vi.fn(async (url: string,init: RequestInit)=>{
      const headers=new Headers(init.headers);
      if(url.startsWith("https://api.github.com/")){
        github++;
        expect(headers.get("authorization")).toMatch(/^Bearer synthetic-/);
        expect(init.cache).toBe("no-store");
        expect(init.method).toBe("GET");
        expect(init.redirect).toBe("error");
        expect(init.signal).toBeInstanceOf(AbortSignal);
        const next=planned.shift();
        if(!next)throw new Error("unexpected fallback or retry");
        return next(headers,url);
      }
      expect(url).toBe("https://fixture.invalid/rest/v1/bill_actions?on_conflict=fixture");
      expect(init.body).toBe("[]");
      db++;
      return new Response('{"from":"database"}',{status:dbStatus,headers:{"content-type":"application/json"}});
    }));
    const run = {id:701,repository:{full_name:"keeptxred/texas-heartland-hub"},head_repository:{full_name:"keeptxred/texas-heartland-hub"},event:"push",status:"in_progress",
      head_branch:"main",head_sha:"a".repeat(40),path:".github/workflows/quarterly-texas-legislation.yml"};
    const complete=(changed={},tag: string|null='"fixture-etag"')=>Response.json({...run,...changed},
      {headers:tag?{etag:tag}:{}});
    const notModified=(tag: string|null='"fixture-etag"')=>new Response(null,{status:304,
      headers:tag?{etag:tag}:{}});
    const none=(h: Headers)=>expect(h.get("if-none-match")).toBeNull();
    const known=(h: Headers)=>expect(h.get("if-none-match")).toBe('"fixture-etag"');
    const check=async (plan:Plan | Plan[],status:number,token="synthetic-leader",id="701")=>{
      const before=github;
      const list=Array.isArray(plan)?plan:[plan];
      planned.push(...list);
      const result=await call(token,id);
      expect(result.status).toBe(status);
      expect(github).toBe(before+list.length);
      expect(planned).toHaveLength(0);
      return result;
    };
    await check(h=>{none(h);return complete();},200);
    await check(h=>{known(h);return notModified();},200);
    const beforeReject=db;
    await check(h=>{none(h);return notModified();},401,"synthetic-rotated");
    await check(h=>{none(h);return notModified();},401,"synthetic-leader","702");
    expect(db).toBe(beforeReject);
    // An unusable sent conditional may perform exactly one full read. It does
    // not authorize a DB request until the full exact run response is checked.
    await check([h=>{known(h);return notModified(null);},h=>{none(h);return new Response(null,{status:401});}],401);
    await check(h=>{none(h);return complete();},200);
    const beforeMissing=db;
    await check([h=>{known(h);return notModified(null);},h=>{none(h);expect(db).toBe(beforeMissing);return complete();}],200);
    expect(db).toBe(beforeMissing+1);
    const beforeMismatch=db;
    await check([h=>{known(h);return notModified('"mismatch"');},h=>{none(h);expect(db).toBe(beforeMismatch);return complete();}],200);
    expect(db).toBe(beforeMismatch+1);
    for(const invalid of [
      {id:702}, {repository:{full_name:"different/repo"}}, {head_repository:{full_name:"different/repo"}},
      {event:"pull_request"}, {path:".github/workflows/untrusted.yml"}, {status:"completed"}, {head_branch:"feature"},
      {head_sha:"b".repeat(40)}, {head_sha:"missing"},
    ]){
      const before=db;
      await check([h=>{known(h);return notModified(null);},h=>{none(h);return complete(invalid);}],401);
      expect(db).toBe(before);
      await check(h=>{none(h);return complete();},200);
    }
    for(const status of [304,403,429,500]){
      const before=db;
      await check([h=>{known(h);return notModified(null);},h=>{none(h);return new Response(null,{status});}],401);
      expect(db).toBe(before);
      await check(h=>{none(h);return complete();},200);
    }
    const beforeBroken=db;
    await check([h=>{known(h);return notModified(null);},h=>{none(h);return new Response("not JSON",{status:200});}],401);
    expect(db).toBe(beforeBroken);
    await check(h=>{none(h);return complete();},200);
    await check([h=>{known(h);return notModified(null);},h=>{none(h);throw new Error("synthetic full validation transport");}],401);
    expect(db).toBe(beforeBroken+1);
    await check(h=>{none(h);return complete();},200);

    // The observed initial GitHub run lookup transport exception must never
    // become authorization or retry a database request. Only one fresh read.
    const beforeTransport=db;
    await check([h=>{known(h);throw new TypeError("synthetic private transport");},
      h=>{none(h);expect(db).toBe(beforeTransport);return complete();}],200);
    expect(db).toBe(beforeTransport+1);
    for(const invalid of [{id:702},{status:"completed"},{head_sha:"b".repeat(40)},{head_branch:"feature"},{path:".github/workflows/untrusted.yml"}]){
      const before=db;
      await check([h=>{known(h);throw new TypeError("synthetic private transport");},h=>{none(h);return complete(invalid);}],401);
      expect(db).toBe(before);
      await check(h=>{none(h);return complete();},200);
    }
    for(const unavailable of [
      (h:Headers)=>{none(h);throw new TypeError("synthetic private transport");},
      (h:Headers)=>{none(h);return notModified();},
      (h:Headers)=>{none(h);return new Response(null,{status:429});},
      (h:Headers)=>{none(h);return new Response(null,{status:403,headers:{"x-ratelimit-remaining":"0"}});},
      (h:Headers)=>{none(h);return new Response(null,{status:500});},
    ]){
      const before=db;
      await check([h=>{known(h);throw new TypeError("synthetic private transport");},unavailable],401);
      expect(db).toBe(before);
      await check(h=>{none(h);return complete();},200);
    }
    const beforeColdTransport=db;
    await check([h=>{none(h);throw new TypeError("synthetic private transport");},h=>{none(h);expect(db).toBe(beforeColdTransport);return complete({id:880});}],200,"synthetic-cold","880");
    expect(db).toBe(beforeColdTransport+1);
    expect(logs.mock.calls.some(x=>x[0]==="legislation_proxy_github_transport_revalidate")).toBe(true);
    expect(logs.mock.calls.some(x=>x[0]==="legislation_proxy_github_transport_denied")).toBe(true);
    expect(JSON.stringify(logs.mock.calls)).not.toContain("synthetic private transport");
    // An expired proof while the conditional is in flight cannot authenticate.
    const beforeExpired=db;
    await check([h=>{known(h);clock+=30_001;return notModified();},h=>{none(h);expect(db).toBe(beforeExpired);return complete();}],200);
    expect(db).toBe(beforeExpired+1);
    const beforeRate=db;
    await check(h=>{known(h);return new Response(null,{status:304,headers:{"x-ratelimit-remaining":"0"}});},401);
    expect(db).toBe(beforeRate);
    await check(h=>{none(h);return complete();},200);
    await check(h=>{known(h);return new Response(null,{status:304,headers:{"retry-after":"10"}});},401);
    expect(db).toBe(beforeRate+1);
    await check(h=>{none(h);return complete();},200);
    const beforeDirectDenial=db;
    await check(h=>{known(h);return new Response(null,{status:401});},401);
    await check(h=>{none(h);return notModified();},401);
    await check(h=>{none(h);return new Response(null,{status:403,headers:{"x-ratelimit-remaining":"0"}});},401);
    await check(h=>{none(h);return new Response(null,{status:429});},401);
    await check(h=>{none(h);return complete({status:"completed"});},401);
    await check(h=>{none(h);return complete({head_branch:"feature"});},401);
    expect(db).toBe(beforeDirectDenial);
    await check(h=>{none(h);return complete({},null);},200);
    await check(h=>{none(h);return notModified();},401);
    await check(h=>{none(h);return complete();},200);
    clock+=30_001;
    await check(h=>{none(h);return notModified();},401);
    await check(h=>{none(h);return complete();},200);
    const beforeConcurrentGithub=github,beforeConcurrentDb=db;
    for(let i=0;i<32;i++)planned.push(h=>{known(h);return notModified();});
    const simultaneous=await Promise.all(Array.from({length:32},()=>call("synthetic-leader","701")));
    expect(simultaneous.map(result=>result.status)).toEqual(Array(32).fill(200));
    expect(github-beforeConcurrentGithub).toBe(32);
    expect(db-beforeConcurrentDb).toBe(32);
    // The in-flight old conditional cannot authenticate against a concurrently
    // replaced proof. Both operations independently require full valid responses.
    let started!:()=>void,release!: (response:Response)=>void;
    const entered=new Promise<void>(r=>{started=r;});
    const held=new Promise<Response>(r=>{release=r;});
    const raceGithub=github,raceDb=db;
    planned.push(h=>{known(h);started();return held;});
    const older=call("synthetic-leader","701");
    await entered;
    planned.push(h=>{known(h);return notModified(null);},h=>{none(h);return complete({},'"new-fixture-etag"');});
    expect((await call("synthetic-leader","701")).status).toBe(200);
    expect(db).toBe(raceDb+1);
    planned.push(h=>{none(h);return complete();});
    release(notModified());
    expect((await older).status).toBe(200);
    expect(github-raceGithub).toBe(4);
    expect(db-raceDb).toBe(2);
    expect(planned).toHaveLength(0);
    expect(logs.mock.calls.some(x=>x[0]==="legislation_proxy_github_conditional_revalidate" &&
      (x[1] as {reason?:string})?.reason==="concurrent_proof_changed")).toBe(true);
    // A bounded map cannot retain the stale leader proof after 33 newer runs.
    for(let i=0;i<33;i++) await check(h=>{none(h);return complete({id:1000+i});},200,
      "synthetic-churn-"+i,String(1000+i));
    await check(h=>{none(h);return notModified();},401);
    dbStatus=401;
    const upstream=await check(h=>{none(h);return complete({id:7000});},401,"synthetic-new","7000");
    expect(await upstream.text()).toBe('{"from":"database"}');
    expect(upstream.headers.get("content-type")).toBe("application/json");
    expect(logs.mock.calls.some(x=>x[0]==="legislation_proxy_database_auth_denied")).toBe(true);
    expect(logs.mock.calls.some(x=>x[0]==="legislation_proxy_github_verification_denied" &&
      (x[1] as {rateLimited?:boolean})?.rateLimited===true)).toBe(true);
    for (const privateToken of ["synthetic-leader","synthetic-rotated","sb_secret_synthetic","fixture-etag","new-fixture-etag"])
      expect(JSON.stringify(logs.mock.calls)).not.toContain(privateToken);
  });
});

describe("startup recovery proxy observation", () => {
  const route = WildcardRoute as unknown as { server: { handlers: { GET: (args: { request: Request }) => Promise<Response> } } };
  afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.restoreAllMocks(); });
  it("classifies only exact startup read failures without changing response, throw, or request count", async () => {
    vi.stubEnv("SUPABASE_URL", "https://fixture.invalid");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "sb_secret_recovery_private");
    const log = vi.spyOn(console, "warn").mockImplementation(() => {});
    const query = "legislature_number=eq.89&session_code=eq.R&order=started_at.desc&limit=25";
    let next = 9300;
    const failureTag = "legislation_proxy_startup_recovery_failure";
    const original = new Error("private token and URL must never be logged");
    const firstTransport = Object.assign(new TypeError("private URL transport"), { cause: { code: "ECONNRESET" } });
    const fallbackTransport = new DOMException("private token timeout", "TimeoutError");
    const attackerTransport = Object.assign(new Error("private transport"), { name: "PRIVATE_NAME", code: "PRIVATE_CODE" });
    const execute = (stage: string, databaseResponse?: Response,
      path = "/rest/v1/legislative_sync_runs?" + query) => {
      const id = ++next;
      let github = 0, db = 0;
      vi.stubGlobal("fetch", vi.fn(async (url: string, init: RequestInit) => {
        if (url.startsWith("https://api.github.com/")) {
          github++;
          if (stage === "auth-transport") throw github === 1 ? firstTransport : fallbackTransport;
          if (stage === "auth-transport-unknown") throw attackerTransport;
          if (stage === "auth-recovered" && github === 1) throw firstTransport;
          if (stage === "auth-deny") return new Response(null, { status: 401 });
          return Response.json({id, repository:{full_name:"keeptxred/texas-heartland-hub"},
            head_repository:{full_name:"keeptxred/texas-heartland-hub"}, event:"schedule",
            status:"in_progress", head_branch:"main", head_sha:"a".repeat(40),
            path:".github/workflows/sync-texas-legislation.yml"});
        }
        db++;
        expect(url).toBe("https://fixture.invalid" + path);
        expect(init.method).toBe("GET");
        expect(init.body).toBeUndefined();
        if (stage === "db-throw") throw original;
        return databaseResponse!;
      }));
      if (stage === "auth-throw") vi.spyOn(crypto.subtle, "digest").mockRejectedValueOnce(original);
      const call = route.server.handlers.GET({ request: new Request(CANONICAL_PROXY + path, {
        headers: {authorization:"Bearer recovery_private_token_" + id,
          "x-github-run-id":String(id),"x-github-repository":"keeptxred/texas-heartland-hub"},
      })});
      return {call, counts:()=>[github,db]};
    };
    const observations=()=>log.mock.calls.filter(x=>x[0]===failureTag);
    for(const [stage,expected,count] of [["auth-throw","github_verification_throw",0],["db-throw","database_fetch_throw",1]] as const) {
      log.mockClear();
      const x=execute(stage);
      await expect(x.call).rejects.toBe(original);
      expect(x.counts()).toEqual([stage === "auth-throw" ? 0 : 1,count]);
      expect(observations()).toEqual([[failureTag,{stage:expected,status:null,code:"unclassified"}]]);
    }
    log.mockClear();
    const transportDenied = execute("auth-transport");
    expect((await transportDenied.call).status).toBe(401);
    expect(transportDenied.counts()).toEqual([2,0]);
    expect(observations()).toEqual([[failureTag,{stage:"github_transport_denied",status:401,code:"unclassified",
      initial:{name:"TypeError",code:"ECONNRESET"},fallback:{name:"TimeoutError",code:"unclassified"}}]]);
    expect(JSON.stringify(log.mock.calls)).not.toMatch(/private URL transport|private token timeout|recovery_private_token|sb_secret_recovery_private/);
    log.mockClear();
    const unknownDenied = execute("auth-transport-unknown");
    expect((await unknownDenied.call).status).toBe(401);
    expect(unknownDenied.counts()).toEqual([2,0]);
    expect(observations()).toEqual([[failureTag,{stage:"github_transport_denied",status:401,code:"unclassified",
      initial:{name:"unclassified",code:"unclassified"},fallback:{name:"unclassified",code:"unclassified"}}]]);
    expect(JSON.stringify(log.mock.calls)).not.toMatch(/PRIVATE_NAME|PRIVATE_CODE|private transport/);
    log.mockClear();
    const recovered = execute("auth-recovered", new Response("[]",{status:200}));
    expect((await recovered.call).status).toBe(200);
    expect(recovered.counts()).toEqual([2,1]);
    expect(observations()).toHaveLength(0);
    log.mockClear();
    const unrelatedTransport = execute("auth-transport",undefined,"/rest/v1/bills?limit=25");
    expect((await unrelatedTransport.call).status).toBe(401);
    expect(unrelatedTransport.counts()).toEqual([2,0]);
    expect(observations()).toHaveLength(0);
    log.mockClear();
    const bodyFailed = new Response(new ReadableStream({start(c){c.error(original)}}),{status:500});
    const bodyCase=execute("body-throw",bodyFailed);
    await expect(bodyCase.call).rejects.toBe(original);
    expect(bodyCase.counts()).toEqual([1,1]);
    expect(observations()).toEqual([[failureTag,{stage:"database_body_throw",status:500,code:"unclassified"}]]);
    for(const [status,body,type,code] of [
      [500,'{"code":"57014","message":"private token"}',"application/json","57014"],
      [503,'{"code":"PGRST003","details":"private URL"}',"application/json","PGRST003"],
      [500,'{"code":"PRIVATE"}',"application/json","unclassified"],
      [500,'{"code":"57014"}',"text/html","unclassified"],
      [500,'{"code":"57014"',"application/json","unclassified"],
      [500,JSON.stringify({code:"57014",private:"x".repeat(4096)}),"application/json","unclassified"],
    ] as const) {
      log.mockClear();
      const x=execute("db-http",new Response(body,{status,headers:{"content-type":type}}));
      const result=await x.call;
      expect(result.status).toBe(status);
      expect(await result.text()).toBe(body);
      expect(result.headers.get("content-type")).toBe(type);
      expect(x.counts()).toEqual([1,1]);
      expect(observations()).toEqual([[failureTag,{stage:"database_http",status,code}]]);
    }
    for(const [stage,response,path,expected,db] of [
      ["auth-deny",undefined,undefined,401,0],
      ["healthy",new Response("[]",{status:200}),undefined,200,1],
      ["unrelated",new Response("private",{status:500}),"/rest/v1/bills?limit=25",500,1],
      ["duplicate",new Response("private",{status:500}),"/rest/v1/legislative_sync_runs?"+query+"&limit=25",500,1],
      ["different limit",new Response("private",{status:500}),"/rest/v1/legislative_sync_runs?"+query.replace("limit=25","limit=24"),500,1],
    ] as const) {
      log.mockClear();
      const x=execute(stage,response,path);
      expect((await x.call).status).toBe(expected);
      expect(x.counts()).toEqual([1,db]);
      expect(observations()).toHaveLength(0);
    }
    const captured=JSON.stringify(log.mock.calls);
    expect(captured).not.toContain("recovery_private_token");
    expect(captured).not.toContain("sb_secret_recovery_private");
  });
});
