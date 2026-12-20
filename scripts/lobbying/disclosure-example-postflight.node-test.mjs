import {test} from 'node:test';
import assert from 'node:assert/strict';
import { SEARCH_RECOVERY_AUTHORITY_GUIDES as guides } from '../../src/data/search-recovery-authority.ts';
test('comparison uses lobbying activity year and exact official bands, not filing year',()=>{
 const g=guides['texas-lobbying-2026'];
 if(process.env.KTR_EXACT_DEC20_DISCLOSURE_PROOF==='1')assert.equal(g.updated,'2026-12-03');
 const s=g.sections.find(x=>x.heading.startsWith('Worked example'));
 assert.match(s.heading,/activity year/);assert.doesNotMatch(s.heading,/filing year/);
 assert.match(s.paragraphs.join(' '),/\$23,000 falls in LOBBCOMP02.*\$22,890.*LOBBCOMP01.*\$23,500/);
 assert.match(s.paragraphs[1],/even if you file, amend or look up the record in another year/);
 assert.match(s.paragraphs[1],/not an actual filer payment, estimate of spending, or a registration threshold/);
 if(process.env.KTR_EXACT_DEC20_DISCLOSURE_PROOF==='1')assert.ok(g.sections.some(x=>x.paragraphs.some(p=>p.includes('same three rows and classification codes were confirmed')&&p.includes('PDF printed December 20, 2026'))));
});
test('unchanged Travis example distinguishes local filing and gap from no report',()=>{
 const g=guides['texas-campaign-finance-2026'];if(process.env.KTR_EXACT_DEC20_DISCLOSURE_PROOF==='1')assert.equal(g.updated,'2026-11-25');
 assert.ok(g.sections.some(s=>s.paragraphs.some(p=>p.includes('November 11, 2021 – Present')&&p.includes('does not establish that it was not filed'))));
});
import {readFileSync} from 'node:fs';
import {parseTexasLobbyExpenditures as parse} from './parse-texas-expenditures.mjs';
test('exact published snapshot reconciles independently without global source restamp',()=>{
 const status=JSON.parse(readFileSync('src/data/lobbying-2026-source-status.json','utf8'));
 const text=['December 20, 2026 3:00:47 AM','2025 1901 $63,945.62 $4,216,096.56 $367,640.25 $282,441.86 $33,830.64 $65,313.70 $14,002,768.76 $19,032,037.39','2026 1619 $232,887.65 $1,413,219.22 $256,878.06 $52,041.38 $11,693.68 $58,000.00 $344,253.45 $2,368,973.44'].join('\n');
 const fixture=parse(text);
 const fixtureSource={id:'quarterly-expenditures',url:'https://www.ethics.texas.gov/data/search/lobby/LobbyExpendituresByCategory.pdf',sizeBytes:6510,sha256:'5036de177ccd2d4964fa9a93d90af94c4d706bb0717897e0818c261168c4515d'};
 assert.equal(fixture.reportPrintedAt,'December 20, 2026 3:00:47 AM');
 assert.deepEqual(fixture.year2026.categories.map(x=>Math.round(x.amount*100)),[23288765,141321922,25687806,5204138,1169368,5800000,34425345]);
 assert.deepEqual([fixture.year2025.total,fixture.year2026.lobbyistCount,fixture.year2026.total],[19032037.39,1619,2368973.44]);
 assert.throws(()=>parse(text.replace('52,041.38','52,041.39')),/categories do not add to total for 2026/);
 const source=status.sources.filter(x=>x.id==='quarterly-expenditures');
 assert.equal(source.length,1);
 assert.equal(source[0].url,fixtureSource.url);
 assert.match(source[0].sha256,/^[0-9a-f]{64}$/);
 assert.ok(Number.isSafeInteger(source[0].sizeBytes)&&source[0].sizeBytes>0);
 assert.ok(Number.isFinite(Date.parse(status.checkedAt)));
 assert.equal(typeof status.registrationChangedSinceEditorialReview,'boolean');
 const current=status.expenditures;
 const currentStamp=Date.parse(current.reportPrintedAt+' UTC');
 assert.ok(Number.isFinite(currentStamp)&&currentStamp>=Date.parse(fixture.reportPrintedAt+' UTC'),'Current snapshot is older than the audited source');
 for(const year of ['year2025','year2026']){
  const row=current[year];
  assert.deepEqual(row.categories.map(x=>x.category),fixture[year].categories.map(x=>x.category));
  assert.ok(Number.isSafeInteger(row.lobbyistCount)&&row.lobbyistCount>0);
  const cents=value=>{
   assert.ok(Number.isFinite(value)&&value>=0);
   const rounded=Math.round(value*100);
   assert.ok(Number.isSafeInteger(rounded)&&Math.abs(value-rounded/100)<1e-9,'Amount must be exact cents');
   return rounded;
  };
  assert.equal(row.categories.reduce((sum,x)=>sum+cents(x.amount),0),cents(row.total));
 }
 // An unattended source refresh may legitimately advance the report date, the
 // global check timer, and source fingerprints after this editorial release.
 // A release receipt still has to reproduce the pinned December 20 document.
 if(current.reportPrintedAt===fixture.reportPrintedAt||process.env.KTR_EXACT_DEC20_DISCLOSURE_PROOF==='1'){
  assert.deepEqual(current,fixture);
  assert.deepEqual(source[0],fixtureSource);
 }
 if(process.env.KTR_EXACT_DEC20_DISCLOSURE_PROOF==='1'){
  assert.equal(status.checkedAt,'2026-12-15T11:33:23.289Z');
  assert.equal(status.registrationChangedSinceEditorialReview,true);
 }
});
