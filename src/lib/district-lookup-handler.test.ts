import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { handleDistrictLookup } from "../routes/api.elections.district-lookup";

const request = (body: string) => new Request("https://keeptxred.com/api/elections/district-lookup", { method: "POST", body });
const address = JSON.stringify({address:"100 Example St, Austin, TX"});
const match = { matchedAddress: "100 EXAMPLE ST, AUSTIN, TX", coordinates: {x:-97.7,y:30.3} };

describe("district lookup request and geography safeguards", () => {
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-14T18:00:00Z")); });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });
  it.each(["null","[]","42","\"text\"","not JSON","{}"])("rejects invalid request %s without upstream requests", async body => {
    const fetcher=vi.fn();vi.stubGlobal("fetch",fetcher);
    const result=await handleDistrictLookup(request(body));
    expect(result.status).toBe(400); expect(fetcher).not.toHaveBeenCalled();
    expect(result.headers.get("cache-control")).toBe("no-store");
  });
  it("does not pick an arbitrary match from multiple Census addresses",async()=>{
    const fetcher=vi.fn().mockResolvedValue(Response.json({result:{addressMatches:[match,{...match,coordinates:{x:-96,y:31}}]}}));
    vi.stubGlobal("fetch",fetcher);
    expect((await handleDistrictLookup(request(address))).status).toBe(404);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  function mockDistricts(ambiguous = false) {
    vi.stubGlobal("fetch",vi.fn(async (input: string | URL) => {
      const url=new URL(input);
      if(url.pathname.includes("onelineaddress"))return Response.json({result:{addressMatches:[match]}});
      if(url.pathname.endsWith("MapServer"))return Response.json({layers:[
        {id:0,name:"120th Congressional Districts"},{id:4,name:"119th Congressional Districts"},
        {id:1,name:"2026 State Legislative Districts - Upper"},{id:2,name:"2026 State Legislative Districts - Lower"},
      ]});
      if(url.pathname.endsWith("/4/query"))return Response.json({features:[{attributes:{CD119:"035"}},...(ambiguous?[{attributes:{CD119:"036"}}]:[])]});
      if(url.pathname.endsWith("/1/query"))return Response.json({features:[{attributes:{SLDU:"014"}}]});
      if(url.pathname.endsWith("/2/query"))return Response.json({features:[{attributes:{SLDL:"049"}}]});
      throw Error("Unexpected map layer");
    }));
  }
  it("selects the seated Congress and returns normalized three-district identifiers",async()=>{
    mockDistricts();
    const response=await handleDistrictLookup(request(address));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({matchedAddress:match.matchedAddress,districts:{congressional:"35",texasSenate:"14",texasHouse:"49"}});
  });
  it("fails closed on an ambiguous boundary instead of selecting the first district",async()=>{
    mockDistricts(true);
    expect((await handleDistrictLookup(request(address))).status).toBe(422);
  });
  it("returns a recoverable service error on upstream failure",async()=>{
    vi.stubGlobal("fetch",vi.fn().mockRejectedValue(new Error("synthetic network failure")));
    vi.spyOn(console,"error").mockImplementation(()=>{});
    expect((await handleDistrictLookup(request(address))).status).toBe(502);
  });
});
