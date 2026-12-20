import { describe, expect, it } from "vitest";
import { isSubstantiveEventPrimary, findEventPrimaryFeedRecords, primaryRecordMatchesEvent } from "./newsroom-primary-evidence";
import { extractLinkedPrimaryRecordUrls } from "./newsroom-source-page.server";
import { getNewsContextGraphLinks } from "./government-graph";
import type { ResearchPacketSource } from "./newsroom-research-packet";

const subject = "NVIDIA reinstates Jensen Huang as CEO";
const official: ResearchPacketSource = {
  feedItemId: 1, title: "NVIDIA Board Reinstates Jensen Huang as President, CEO and Board Director",
  source: "NVIDIA", url: "https://nvidianews.nvidia.com/news/nvidia-board-reinstates-jensen-huang-as-president-ceo-and-board-director",
  publishedAt: "2026-11-23T12:00:00Z", description: "",
  extractedBody: "NVIDIA's board reinstates Jensen Huang as president and CEO, and as a member of the board of directors. The company announced the leadership decision in an official release and described the board action.",
  isPrimarySource: true, sourceReputationScore: 100,
};
describe("event-specific first-party evidence", () => {
  it("recognizes the direct NVIDIA announcement", () => {
    expect(isSubstantiveEventPrimary(official, subject)).toBe(true);
    expect(isSubstantiveEventPrimary({...official, url:"https://example.com/nvidia"}, subject)).toBe(false);
    expect(isSubstantiveEventPrimary({...official, url:"https://nvidianews.nvidia.com.evil.example/news/x"}, subject)).toBe(false);
    expect(isSubstantiveEventPrimary({...official, extractedBody:"", description:""}, subject)).toBe(false);
  });

  it("requires the same leadership event when the same executive appears in multiple headlines", () => {
    const title = official.title;
    const body = official.extractedBody;
    expect(primaryRecordMatchesEvent("jensen huang returns nvidia as ceo", title, body)).toBe(true);
    expect(primaryRecordMatchesEvent("nvidia s board directors brings jensen huang back as ceo", title, body)).toBe(true);
    expect(primaryRecordMatchesEvent("NVIDIA CEO Jensen Huang resigns", title, body)).toBe(false);
    expect(primaryRecordMatchesEvent("NVIDIA investigates CEO Jensen Huang", title, body)).toBe(false);
    expect(primaryRecordMatchesEvent("NVIDIA reinstates Jensen Huang as CEO", "NVIDIA CEO Jensen Huang resigns", body)).toBe(false);
  });
  it("matches a missing official feed row without inventing URLs", () => {
    const record = {id:1,title:official.title,source:official.source,link:official.url,pub_date:official.publishedAt,description:official.description,extracted_body:official.extractedBody,source_reputation_score:100};
    expect(findEventPrimaryFeedRecords(subject,[record],new Set()).map(s=>s.url)).toEqual([official.url]);
    expect(findEventPrimaryFeedRecords(subject,[record],new Set([1]))).toEqual([]);
    expect(primaryRecordMatchesEvent(subject,"NVIDIA launches new GPU","NVIDIA announces a graphics card")).toBe(false);
    expect(primaryRecordMatchesEvent("SB 49 introduced","Senate Bill 49 introduced","The legislature filed a bill")).toBe(true);
  });

  it("rejects an actual unrelated municipal official record from a Lufkin zoning packet", () => {
    const zoningSubject = "lufkin city council votes against zoning change 47 home affordable housing proposal";
    const wrongRecord = { feedItemId: 7418089, title: "City Council appoints new City Attorney", source: "Galveston Municipal News — CivicEngage", url: "https://www.galvestontx.gov/CivicAlerts.aspx?aid=2114", publishedAt: "2026-12-17", description: "", extractedBody: "City Council appoints new City Attorney &#x2022; Galveston, TX Skip to Main Content Create a Website Account - Manage notification subscriptions, save form progress and more. Website Sign In Home News Flash City Council appoints new City Attorney News Flash City Council appoints new City Attorney Community News Posted on December 17, 2026 Leah Simon began her first week as Galveston's City Attorney following her appointment by City Council during its December meeting. She brings more than 30 years of legal experience to the role, including work as a civil litigator, in-house city attorney and outside legal counsel to cities, boards and commis", isPrimarySource: true, sourceReputationScore: 90 };
    expect(primaryRecordMatchesEvent(zoningSubject, wrongRecord.title, wrongRecord.extractedBody)).toBe(false);
    expect(isSubstantiveEventPrimary(wrongRecord, zoningSubject)).toBe(false);
    expect(findEventPrimaryFeedRecords(zoningSubject, [{id:wrongRecord.feedItemId,title:wrongRecord.title,source:wrongRecord.source,link:wrongRecord.url,pub_date:wrongRecord.publishedAt,description:wrongRecord.description,extracted_body:wrongRecord.extractedBody,source_reputation_score:90}],new Set())).toEqual([]);
    // Synthetic positive record: no invented live city document is asserted.
    const correct = {...wrongRecord, title:"Lufkin City Council denies zoning change for 47-home affordable housing proposal", source:"City of Lufkin", url:"https://example.gov/council/record", extractedBody:"Lufkin City Council denied a zoning change for a 47-home affordable housing proposal. The council's action on the proposed housing development followed the second public reading of the zoning request."};
    expect(isSubstantiveEventPrimary(correct,zoningSubject)).toBe(true);
    expect(isSubstantiveEventPrimary({...correct,title:"Galveston City Council denies zoning change for 47-home affordable housing proposal"},zoningSubject)).toBe(false);
    expect(isSubstantiveEventPrimary({...correct,title:"Lufkin City Council changes city attorney appointment"},zoningSubject)).toBe(false);
    expect(isSubstantiveEventPrimary({...correct,title:"Lufkin City Council December 15 meeting agenda"},zoningSubject)).toBe(false);
  });
  it("follows only genuine first-party article anchors, not menus or spoofed domains", () => {
    const html = `<nav><a href="https://www.sec.gov/other">Menu</a></nav><article><a href="${official.url}">Company announcement</a><a href="https://nvidianews.nvidia.com.evil.example/news/fake">Fake</a><a href="https://www.sec.gov/Archives/edgar/data/1045810/000104581026000090/nvda-20261122.htm">Filing</a><a href="https://lrl.texas.gov/currentissues/clips/resultsLinkclip.cfm">Clipping</a></article>`;
    expect(extractLinkedPrimaryRecordUrls(html, "https://publisher.example/story")).toEqual([official.url, "https://www.sec.gov/Archives/edgar/data/1045810/000104581026000090/nvda-20261122.htm"]);
  });
  it("never suggests unrelated Texas statutes for a corporate leadership story", () => {
    expect(getNewsContextGraphLinks("NVIDIA reinstates Jensen Huang as CEO: what the decision means for Texas")).toEqual([]);
  });
});
