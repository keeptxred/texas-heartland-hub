import {test} from 'node:test';
import assert from 'node:assert/strict';
import { SEARCH_RECOVERY_AUTHORITY_GUIDES as guides } from '../../src/data/search-recovery-authority.ts';
test('comparison uses lobbying activity year and exact official bands, not filing year',()=>{
 const g=guides['texas-lobbying-2026'];
 if(process.env.KTR_EXACT_DEC20_DISCLOSURE_PROOF==='1'||process.env.KTR_EXACT_DEC21_DISCLOSURE_PROOF==='1')assert.equal(g.updated,'2026-12-03');
 const s=g.sections.find(x=>x.heading.startsWith('Worked example'));
 assert.match(s.heading,/activity year/);assert.doesNotMatch(s.heading,/filing year/);
 assert.match(s.paragraphs.join(' '),/\$23,000 falls in LOBBCOMP02.*\$22,890.*LOBBCOMP01.*\$23,500/);
 assert.match(s.paragraphs[1],/even if you file, amend or look up the record in another year/);
 assert.match(s.paragraphs[1],/not an actual filer payment, estimate of spending, or a registration threshold/);
 if(process.env.KTR_EXACT_DEC20_DISCLOSURE_PROOF==='1')assert.ok(g.sections.some(x=>x.paragraphs.some(p=>p.includes('same three rows and classification codes were confirmed')&&p.includes('PDF printed December 20, 2026'))));
 if(process.env.KTR_EXACT_DEC21_DISCLOSURE_PROOF==='1'){const row=g.sections.find(x=>x.heading==='Real 2026 client–lobbyist disclosure examples');assert.ok(row?.paragraphs.some(p=>p.includes('PDF printed December 21, 2026')&&p.includes('match the filer ID under the specific client name')&&p.includes('compare the displayed start and end dates, classification and code')));}
});
test('unchanged Travis example distinguishes local filing and gap from no report',()=>{
 const g=guides['texas-campaign-finance-2026'];if(process.env.KTR_EXACT_DEC20_DISCLOSURE_PROOF==='1'||process.env.KTR_EXACT_DEC21_DISCLOSURE_PROOF==='1')assert.equal(g.updated,'2026-11-25');
 assert.ok(g.sections.some(s=>s.paragraphs.some(p=>p.includes('November 11, 2021 – Present')&&p.includes('does not establish that it was not filed'))));
});
import {readFileSync} from 'node:fs';
import {parseTexasLobbyExpenditures as parse} from './parse-texas-expenditures.mjs';
// Frozen editorial release proof retains independently audited
// source fingerprint snapshots. The Dec20 fingerprint refresh is not a
// guide-wide editorial verification or a new expenditure report.
const exactDec20SourceStates = {
 "2026-12-15T11:33:23.289Z": {
  "sourceChangesSinceLastCheck": [
   "registration-list",
   "2026-client-pdf",
   "2026-client-excel",
   "compensation-2026",
   "quarterly-expenditures"
  ],
  "sources": [
   {
    "id": "registration-list",
    "url": "https://www.ethics.texas.gov/data-reports/lobby/lobby-registration-lists/",
    "sizeBytes": 160303,
    "sha256": "1b9605c67bdc710abc76fd571f1a7aa6c32f52370eb447484be4b256069fef50"
   },
   {
    "id": "2026-client-pdf",
    "url": "https://www.ethics.texas.gov/data/search/lobby/2026/2026LobbyGroupByClient.pdf",
    "sizeBytes": 1639686,
    "sha256": "143b3cc4bd236bc3a4b53afde9835eac7c47b5bc90822ee2c17393fd9beb71a1"
   },
   {
    "id": "2026-client-excel",
    "url": "https://www.ethics.texas.gov/data/search/lobby/2026/2026LobbyGroupByClient.xlsx",
    "sizeBytes": 590225,
    "sha256": "e758a0fc061087d6f61fbbb6ac4f47515e39a806f5bb1fa1dda4511efd3b2ec4"
   },
   {
    "id": "compensation-2026",
    "url": "https://www.ethics.texas.gov/data-reports/lobby/",
    "sizeBytes": 144986,
    "sha256": "fdc9a7238f59666883c1ff965fd1850b12852708e85e7f6cee6a5b7528614ab0"
   },
   {
    "id": "quarterly-expenditures",
    "url": "https://www.ethics.texas.gov/data/search/lobby/LobbyExpendituresByCategory.pdf",
    "sizeBytes": 6510,
    "sha256": "5036de177ccd2d4964fa9a93d90af94c4d706bb0717897e0818c261168c4515d"
   },
   {
    "id": "adopted-rules",
    "url": "https://www.ethics.texas.gov/wp-content/uploads/2025/07/Rules.pdf",
    "sizeBytes": 1010057,
    "sha256": "acaeb3bf6a6f0bd9a8b1a2b0b2a4659ef3298fc287097605f3839afb5cd184c2"
   }
  ]
 },
 "2026-12-20T17:57:16.051Z": {
  "sourceChangesSinceLastCheck": [
   "registration-list",
   "2026-client-pdf",
   "2026-client-excel",
   "compensation-2026"
  ],
  "sources": [
   {
    "id": "registration-list",
    "url": "https://www.ethics.texas.gov/data-reports/lobby/lobby-registration-lists/",
    "sizeBytes": 160304,
    "sha256": "05334b0ca88155b4439d6d2002323225769ba079ed0ab302d8be878d2ff3406c"
   },
   {
    "id": "2026-client-pdf",
    "url": "https://www.ethics.texas.gov/data/search/lobby/2026/2026LobbyGroupByClient.pdf",
    "sizeBytes": 1643956,
    "sha256": "5442d22f7cdf5db1b11a011a3ccca3bf86a8128b7bb7e9a64a5857071b161b41"
   },
   {
    "id": "2026-client-excel",
    "url": "https://www.ethics.texas.gov/data/search/lobby/2026/2026LobbyGroupByClient.xlsx",
    "sizeBytes": 591623,
    "sha256": "afc907c99b1c8ae9b29bb9a7b4e17cd0055f339c7e035db0e3bdf7b0facbd485"
   },
   {
    "id": "compensation-2026",
    "url": "https://www.ethics.texas.gov/data-reports/lobby/",
    "sizeBytes": 144987,
    "sha256": "33f2900b02c23aa2787693a3fbcd0929aaf63317f60144868f77387a218d97a5"
   },
   {
    "id": "quarterly-expenditures",
    "url": "https://www.ethics.texas.gov/data/search/lobby/LobbyExpendituresByCategory.pdf",
    "sizeBytes": 6510,
    "sha256": "5036de177ccd2d4964fa9a93d90af94c4d706bb0717897e0818c261168c4515d"
   },
   {
    "id": "adopted-rules",
    "url": "https://www.ethics.texas.gov/wp-content/uploads/2025/07/Rules.pdf",
    "sizeBytes": 1010057,
    "sha256": "acaeb3bf6a6f0bd9a8b1a2b0b2a4659ef3298fc287097605f3839afb5cd184c2"
   }
  ]
 },
 "2026-12-20T23:40:31.320Z": {
  "sourceChangesSinceLastCheck": [
    "registration-list",
    "compensation-2026"
  ],
  "sources": [
    {
      "id": "registration-list",
      "url": "https://www.ethics.texas.gov/data-reports/lobby/lobby-registration-lists/",
      "sizeBytes": 160304,
      "sha256": "16843481149edfd78341a01b67ca99209f2b9255473e1881a7ec2e671afb85ea"
    },
    {
      "id": "2026-client-pdf",
      "url": "https://www.ethics.texas.gov/data/search/lobby/2026/2026LobbyGroupByClient.pdf",
      "sizeBytes": 1643956,
      "sha256": "5442d22f7cdf5db1b11a011a3ccca3bf86a8128b7bb7e9a64a5857071b161b41"
    },
    {
      "id": "2026-client-excel",
      "url": "https://www.ethics.texas.gov/data/search/lobby/2026/2026LobbyGroupByClient.xlsx",
      "sizeBytes": 591623,
      "sha256": "afc907c99b1c8ae9b29bb9a7b4e17cd0055f339c7e035db0e3bdf7b0facbd485"
    },
    {
      "id": "compensation-2026",
      "url": "https://www.ethics.texas.gov/data-reports/lobby/",
      "sizeBytes": 144987,
      "sha256": "84eb8ea47330eab751f319c7b860341edc861fecf6e5d12cf957b1d3d3648433"
    },
    {
      "id": "quarterly-expenditures",
      "url": "https://www.ethics.texas.gov/data/search/lobby/LobbyExpendituresByCategory.pdf",
      "sizeBytes": 6510,
      "sha256": "5036de177ccd2d4964fa9a93d90af94c4d706bb0717897e0818c261168c4515d"
    },
    {
      "id": "adopted-rules",
      "url": "https://www.ethics.texas.gov/wp-content/uploads/2025/07/Rules.pdf",
      "sizeBytes": 1010057,
      "sha256": "acaeb3bf6a6f0bd9a8b1a2b0b2a4659ef3298fc287097605f3839afb5cd184c2"
    }
  ]
}
};
import {createHash} from 'node:crypto';
const htmlIds=new Set(['registration-list','compensation-2026']);
const sourcePath='src/data/lobbying-2026-source-status.json';
const reviewedState=exactDec20SourceStates["2026-12-20T23:40:31.320Z"];
function gitBlob(bytes){return createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');}
function assertSignedBlob(bytes,expected){
 assert.match(expected??'',/^[0-9a-f]{40}$/,'authenticated signed source blob missing');
 assert.equal(gitBlob(bytes),expected,'source status bytes differ from signed deployment checkout');
}
function assertHtmlOnlySuccessor(status,previous,reviewed=reviewedState){
 assert.ok(previous&&Array.isArray(previous.sources),'authenticated previous source state required');
 assert.equal(new Date(status.checkedAt).toISOString(),status.checkedAt);
 assert.ok(Date.parse(status.checkedAt)>Date.parse(previous.checkedAt),'source check timestamp did not advance');
 assert.equal(status.registrationChangedSinceEditorialReview,true);
 assert.equal(status.explanation,'Last changed fingerprints of official sources, not the date of the latest GitHub Actions check or the currentness of any individual registration.');
 assert.equal(status.sources.length,6);assert.equal(previous.sources.length,6);
 for(let i=0;i<6;i++){
  const row=status.sources[i],before=previous.sources[i],pin=reviewed.sources[i];
  assert.deepEqual(Object.keys(row).sort(),['id','sha256','sizeBytes','url']);
  assert.equal(row.id,pin.id);assert.equal(row.url,pin.url);
  assert.equal(before.id,pin.id);assert.equal(before.url,pin.url);
  assert.match(row.sha256,/^[a-f0-9]{64}$/);assert.ok(Number.isSafeInteger(row.sizeBytes)&&row.sizeBytes>0);
  if(!htmlIds.has(row.id)){
   assert.deepEqual(row,pin,'PDF, spreadsheet or adopted-rule change requires independent editorial review');
   assert.deepEqual(before,pin,'prior content-critical source was not the audited version');
  }else assert.ok(row.sizeBytes>=1000&&row.sizeBytes<=2_000_000);
 }
 const changed=status.sources.filter((x,i)=>x.sha256!==previous.sources[i].sha256||x.url!==previous.sources[i].url).map(x=>x.id);
 assert.ok(changed.length>0&&changed.every(x=>htmlIds.has(x)),'only HTML fingerprint refresh is permitted');
 assert.deepEqual(status.sourceChangesSinceLastCheck,changed,'changed sources must equal the authenticated predecessor diff');
 assert.deepEqual(status.expenditures,previous.expenditures,'spending snapshot changed; editorial review required');
}
function verifyOfficialHtml(row,bytes){
 assert.equal(bytes.length,row.sizeBytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),row.sha256);
 const html=bytes.toString('utf8');assert.match(html,/<html[\s>]/i);
 if(row.id==='registration-list'){assert.ok(html.includes('2026LobbyGroupByClient.pdf'));assert.ok(html.includes('2026LobbyGroupByClient.xlsx'));}
 else {
  assert.equal(row.id,'compensation-2026');
  const plain=html.replace(/<[^>]+>/g,' ').replace(/&nbsp;|&#160;/g,' ').replace(/\s+/g,' ');
  assert.match(plain,/2026 Code Compensation Range[\s\S]{0,300}LOBBCOMP01\s+Less than \$22,890\s+LOBBCOMP02\s+\$22,890\s*(?:–|&ndash;|&#8211;|-)\s*\$57,219\.99/,'official 2026 activity-year compensation bands changed');
 }
}
async function assertCurrentSignedState(status,bytes){
 assertSignedBlob(bytes,process.env.KTR_SIGNED_TEC_STATUS_BLOB);
 // Historical source states are preserved as exact editorial checkpoints: an
 // invented or mixed version at an audited timestamp is never accepted.
 if(Object.hasOwn(exactDec20SourceStates,status.checkedAt)){assertExactDec20SourceState(status);return;}
 const previousBytes=readFileSync(process.env.KTR_PRIOR_TEC_STATUS_PATH??'');
 assertSignedBlob(previousBytes,process.env.KTR_PRIOR_TEC_STATUS_BLOB);
 const previous=JSON.parse(previousBytes);
 assertHtmlOnlySuccessor(status,previous);
 await verifyLiveOfficialHtml(status);
}
async function verifyLiveOfficialHtml(status){
 // A later automatic HTML-only check may proceed only if the actual official
 // bytes still match the signed snapshot and retained reader-facing facts.
 // Changed PDFs, spreadsheet, rules, or spending require a fresh editorial audit.
 for(const row of status.sources.filter(r=>htmlIds.has(r.id))){
  const response=await fetch(row.url,{redirect:'error',signal:AbortSignal.timeout(20000),headers:{'User-Agent':'KeepTXRed-SourceVerification/1.0','Accept':'text/html'}});
  assert.equal(response.status,200);
  const declared=Number(response.headers.get('content-length')??0);assert.ok(declared<=2_000_000);
  const chunks=[];let n=0;for await(const chunk of response.body){n+=chunk.length;assert.ok(n<=2_000_000);chunks.push(chunk);}
  verifyOfficialHtml(row,Buffer.concat(chunks));
 }
}
function assertExactDec20SourceState(status){
 const pinned=Object.hasOwn(exactDec20SourceStates,status.checkedAt)?exactDec20SourceStates[status.checkedAt]:undefined;
 assert.ok(pinned,'Exact Dec20 release must use an independently audited source check');
 assert.deepEqual(status.sources,pinned.sources,'Source IDs, URLs, byte sizes and fingerprints must match the same audited timestamp');
 assert.deepEqual(status.sourceChangesSinceLastCheck,pinned.sourceChangesSinceLastCheck,'Changed-source flags must match the same audited timestamp');
 assert.equal(status.registrationChangedSinceEditorialReview,true,'Fingerprint changes are not a new editorial review');
}
test('all exact audited source states accepted; mixed or invented states rejected',()=>{
 const states=Object.entries(exactDec20SourceStates).map(([checkedAt,pinned])=>({checkedAt,...structuredClone(pinned),registrationChangedSinceEditorialReview:true}));
 for(const status of states)assert.doesNotThrow(()=>assertExactDec20SourceState(status));
 const [old,current]=states;
 for(const wrong of [
  {...current,checkedAt:'2026-12-20T17:57:16.052Z'},
  {...current,checkedAt:'2026-12-21T00:00:00.000Z'},
  {...current,checkedAt:old.checkedAt},
  {...old,checkedAt:current.checkedAt},
  {...current,sourceChangesSinceLastCheck:old.sourceChangesSinceLastCheck},
  {...current,registrationChangedSinceEditorialReview:false},
  {...current,sources:[...current.sources,current.sources[0]]},
  {...current,sources:current.sources.slice(1)},
 ])assert.throws(()=>assertExactDec20SourceState(wrong));
 for(let i=0;i<4;i++){
  for(const field of ['sha256','sizeBytes','url']){
   const wrong=structuredClone(current);
   wrong.sources[i][field]=field==='sha256'?'0'.repeat(64):field==='sizeBytes'?wrong.sources[i].sizeBytes+1:'https://example.com/';
   assert.throws(()=>assertExactDec20SourceState(wrong));
  }
  const mixed=structuredClone(current);mixed.sources[i]=old.sources[i];
  assert.throws(()=>assertExactDec20SourceState(mixed));
 }
 for(const id of ['quarterly-expenditures','adopted-rules']){
  const wrong=structuredClone(current);wrong.sources.find(x=>x.id===id).sha256='0'.repeat(64);
  assert.throws(()=>assertExactDec20SourceState(wrong));
 }
});

test('signed snapshot and independently matched HTML-only successors fail closed',()=>{
 const previous={checkedAt:"2026-12-20T23:40:31.320Z",...structuredClone(reviewedState),registrationChangedSinceEditorialReview:true,explanation:'Last changed fingerprints of official sources, not the date of the latest GitHub Actions check or the currentness of any individual registration.',expenditures:{frozen:true}};
 const next=structuredClone(previous);next.checkedAt='2026-12-21T01:02:03.004Z';
 const html=Buffer.from('<html>2026LobbyGroupByClient.pdf 2026LobbyGroupByClient.xlsx '+'.'.repeat(1200)+'</html>');
 next.sources[0].sizeBytes=html.length;next.sources[0].sha256=createHash('sha256').update(html).digest('hex');next.sourceChangesSinceLastCheck=['registration-list'];
 const bytes=Buffer.from(JSON.stringify(next));
 const pin=gitBlob(bytes);
 assert.doesNotThrow(()=>assertSignedBlob(bytes,pin));assert.throws(()=>assertSignedBlob(Buffer.concat([bytes,Buffer.from(' ')]),pin),/signed deployment checkout/);
 assert.doesNotThrow(()=>assertHtmlOnlySuccessor(next,previous));assert.doesNotThrow(()=>verifyOfficialHtml(next.sources[0],html));
 assert.throws(()=>verifyOfficialHtml(next.sources[0],Buffer.from('wrong')),/Expected/);
 const compensation=Buffer.from('<html>2026 Code Compensation Range LOBBCOMPEQZERO $0 LOBBCOMP01 Less than $22,890 LOBBCOMP02 $22,890 &#8211; $57,219.99</html>');
 const compensationRow={...next.sources[3],sizeBytes:compensation.length,sha256:createHash('sha256').update(compensation).digest('hex')};
 assert.doesNotThrow(()=>verifyOfficialHtml(compensationRow,compensation));
 const wrongBand=Buffer.from(compensation.toString().replaceAll('22,890','22,240'));
 assert.throws(()=>verifyOfficialHtml({...compensationRow,sizeBytes:wrongBand.length,sha256:createHash('sha256').update(wrongBand).digest('hex')},wrongBand),/compensation bands changed/);
 const altered=Buffer.from('<html>'+'.'.repeat(1200)+'</html>');assert.throws(()=>verifyOfficialHtml({...next.sources[0],sizeBytes:altered.length,sha256:createHash('sha256').update(altered).digest('hex')},altered));
 for(const change of [
  r=>r.checkedAt=previous.checkedAt,
  r=>r.sourceChangesSinceLastCheck=['compensation-2026'],
  r=>r.sources[1].sha256='0'.repeat(64),
  r=>r.sources[2].url='https://example.com/file',
  r=>r.sources[4].sha256='0'.repeat(64),
  r=>r.sources[5].sha256='0'.repeat(64),
  r=>r.registrationChangedSinceEditorialReview=false,
  r=>r.expenditures={frozen:false},
 ]){const wrong=structuredClone(next);change(wrong);assert.throws(()=>assertHtmlOnlySuccessor(wrong,previous));}
});
test('exact published snapshot reconciles independently without global source restamp',async()=>{
 const statusBytes=readFileSync(sourcePath);
 const status=JSON.parse(statusBytes);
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
 if(process.env.KTR_EXACT_DEC20_DISCLOSURE_PROOF==='1')await assertCurrentSignedState(status,statusBytes);
});

 // Dec21 is a separate independently reviewed receipt; do not reinterpret the
 // historical Dec20 release or allow unknown source hashes to pass.
 const dec21Exact = {
  "checkedAt": "2026-12-21T22:09:21.659Z",
  "explanation": "Last changed fingerprints of official sources, not the date of the latest GitHub Actions check or the currentness of any individual registration.",
  "sourceChangesSinceLastCheck": [
    "registration-list",
    "2026-client-pdf",
    "2026-client-excel",
    "compensation-2026",
    "quarterly-expenditures"
  ],
  "expenditures": {
    "reportPrintedAt": "December 21, 2026 3:00:41 AM",
    "year2025": {
      "lobbyistCount": 1901,
      "categories": [
        {
          "category": "Transportation",
          "amount": 63945.62
        },
        {
          "category": "Food and beverages",
          "amount": 4216096.56
        },
        {
          "category": "Entertainment",
          "amount": 367640.25
        },
        {
          "category": "Gifts",
          "amount": 282441.86
        },
        {
          "category": "Awards",
          "amount": 33830.64
        },
        {
          "category": "Events",
          "amount": 65313.7
        },
        {
          "category": "Media",
          "amount": 14002768.76
        }
      ],
      "total": 19032037.39
    },
    "year2026": {
      "lobbyistCount": 1621,
      "categories": [
        {
          "category": "Transportation",
          "amount": 232887.65
        },
        {
          "category": "Food and beverages",
          "amount": 1413219.22
        },
        {
          "category": "Entertainment",
          "amount": 256878.06
        },
        {
          "category": "Gifts",
          "amount": 52041.38
        },
        {
          "category": "Awards",
          "amount": 11693.68
        },
        {
          "category": "Events",
          "amount": 58000
        },
        {
          "category": "Media",
          "amount": 344253.45
        }
      ],
      "total": 2368973.44
    }
  },
  "registrationChangedSinceEditorialReview": true,
  "sources": [
    {
      "id": "registration-list",
      "url": "https://www.ethics.texas.gov/data-reports/lobby/lobby-registration-lists/",
      "sizeBytes": 160304,
      "sha256": "d1a75acad297a209b068a6a45d210d1d68af1cd7576d4cc13e324ebea51581b3"
    },
    {
      "id": "2026-client-pdf",
      "url": "https://www.ethics.texas.gov/data/search/lobby/2026/2026LobbyGroupByClient.pdf",
      "sizeBytes": 1644131,
      "sha256": "ff67b5b253908a0ef09e983f54b2828ba19dcdebd0e5b0fca01e4ea13c61bcf0"
    },
    {
      "id": "2026-client-excel",
      "url": "https://www.ethics.texas.gov/data/search/lobby/2026/2026LobbyGroupByClient.xlsx",
      "sizeBytes": 591970,
      "sha256": "462eced1b14159a555fe44b61f2e43ba3e6c810c4e77dbc75c0ed014ec23135f"
    },
    {
      "id": "compensation-2026",
      "url": "https://www.ethics.texas.gov/data-reports/lobby/",
      "sizeBytes": 144987,
      "sha256": "1fad1d877d022e5a79ca558637e63bef0265290169990e8b9d3b3b675cb6e54b"
    },
    {
      "id": "quarterly-expenditures",
      "url": "https://www.ethics.texas.gov/data/search/lobby/LobbyExpendituresByCategory.pdf",
      "sizeBytes": 6513,
      "sha256": "96c8192e9d2c985f56ee9c6f36266984909cde8fc9290c32933f9f3ce19a0823"
    },
    {
      "id": "adopted-rules",
      "url": "https://www.ethics.texas.gov/wp-content/uploads/2025/07/Rules.pdf",
      "sizeBytes": 1010057,
      "sha256": "acaeb3bf6a6f0bd9a8b1a2b0b2a4659ef3298fc287097605f3839afb5cd184c2"
    }
  ]
};
 function assertDec21Snapshot(current){assert.deepEqual(current,dec21Exact,'Source snapshot must exactly equal the independently reviewed December 21 receipt');}

 function assertDec21HtmlSuccessor(status,previous){
  // Both versions must preserve Dec21's independently audited content-critical
  // source records and expenditure facts; a later check is not a new editorial review.
  assert.equal(new Date(previous.checkedAt).toISOString(),previous.checkedAt);
  assert.ok(Date.parse(previous.checkedAt)>=Date.parse(dec21Exact.checkedAt),'authenticated predecessor predates the independently reviewed receipt');
  assert.deepEqual(previous.expenditures,dec21Exact.expenditures,'prior expenditure differs from reviewed Dec21');
  assert.deepEqual(status.expenditures,dec21Exact.expenditures,'current expenditure differs from reviewed Dec21');
  assert.equal(previous.registrationChangedSinceEditorialReview,true);
  assert.equal(previous.explanation,dec21Exact.explanation);
  assertHtmlOnlySuccessor(status,previous,dec21Exact);
 }

 function expenditureFacts(report){const {reportPrintedAt,...facts}=report;return facts;}
 function reportTime(report){const t=Date.parse(report?.reportPrintedAt+' UTC');assert.ok(Number.isFinite(t),'invalid report print time');return t;}
 function assertSemanticSnapshotSuccessor(status,previous){
  assert.equal(new Date(status.checkedAt).toISOString(),status.checkedAt);
  assert.equal(new Date(previous.checkedAt).toISOString(),previous.checkedAt);
  assert.ok(Date.parse(previous.checkedAt)>=Date.parse(dec21Exact.checkedAt),'predecessor predates reviewed disclosure receipt');
  assert.ok(Date.parse(status.checkedAt)>Date.parse(previous.checkedAt),'signed snapshot time not advancing');
  assert.equal(status.explanation,dec21Exact.explanation);assert.equal(previous.explanation,dec21Exact.explanation);
  assert.equal(status.registrationChangedSinceEditorialReview,true);assert.equal(previous.registrationChangedSinceEditorialReview,true);
  for(const snapshot of [status,previous]){
   assert.deepEqual(expenditureFacts(snapshot.expenditures),expenditureFacts(dec21Exact.expenditures),'published material expenditure evidence changed');
   assert.ok(reportTime(snapshot.expenditures)>=reportTime(dec21Exact.expenditures));
   assert.ok(reportTime(snapshot.expenditures)<=Date.parse(snapshot.checkedAt),'report date after signed source check');
   assert.equal(snapshot.sources.length,6);
   for(let i=0;i<6;i++){
    const row=snapshot.sources[i],pin=dec21Exact.sources[i];
    assert.deepEqual(Object.keys(row).sort(),['id','sha256','sizeBytes','url']);
    assert.equal(row.id,pin.id);assert.equal(row.url,pin.url);
    assert.match(row.sha256,/^[a-f0-9]{64}$/);assert.ok(Number.isSafeInteger(row.sizeBytes)&&row.sizeBytes>0&&row.sizeBytes<=4_000_000);
    if(row.id==='adopted-rules')assert.deepEqual(row,pin,'adopted rules require new editorial review');
   }
  }
  assert.ok(reportTime(status.expenditures)>=reportTime(previous.expenditures),'report printed time regressed');
  const changed=status.sources.filter((row,i)=>row.sha256!==previous.sources[i].sha256||row.url!==previous.sources[i].url).map(r=>r.id);
  assert.ok(changed.length>0);assert.deepEqual(status.sourceChangesSinceLastCheck,changed,'changed-source flags not authenticated predecessor diff');
 }
 async function readExactOfficialDocument(row) {
  // All URLs originate in the independently audited six-source allowlist.
  assert.ok(dec21Exact.sources.some(pin=>pin.id===row.id&&pin.url===row.url));
  const res=await fetch(row.url,{redirect:'error',signal:AbortSignal.timeout(30000),headers:{'User-Agent':'KeepTXRed-SourceVerification/1.0 (+https://keeptxred.com/texas-government/reference/texas-lobbying-2026)','Accept':'*/*'}});
  assert.equal(res.status,200,row.id+' official source unavailable');
  assert.ok(Number(res.headers.get('content-length')??0)<=4_000_000);
  const parts=[];let n=0;for await(const chunk of res.body){n+=chunk.length;assert.ok(n<=4_000_000);parts.push(chunk);}
  const bytes=Buffer.concat(parts);
  assert.equal(bytes.length,row.sizeBytes,row.id+' live official bytes differ from signed snapshot size');
  assert.equal(createHash('sha256').update(bytes).digest('hex'),row.sha256,row.id+' live official bytes differ from signed snapshot hash');
  return bytes;
 }
 const reviewedClientFacts={"#1 A LifeSafer of Texas Interlock, Inc.":["54009","Cantella, Richard C.","02/16/2026","12/31/2026","PROSPECT","LOBBCOMP03"],"1A Smart Start LLC":["65598","Coffey, Debra","01/01/2026","12/31/2026","PAID","LOBBCOMP01"],"1AU Technologies, Inc":["70972","Hughs, Ruth R.","05/05/2026","12/31/2026","PROSPECT","LOBBCOMP04"]};
 function checkCurrentFactReceipt(pdf,xlsx,report,status){
  assert.deepEqual(pdf.facts,xlsx.facts,'client PDF and workbook disagree on illustrative rows');
  assert.deepEqual(pdf.facts,reviewedClientFacts,'illustrative client evidence differs from independently reviewed reader claims');
  assert.ok(pdf.printedDate>='2026-12-21'&&pdf.printedDate<=status.checkedAt.slice(0,10),'PDF print date is not a current source receipt');
  assert.deepEqual(report,status.expenditures,'independent official expenditure PDF parse differs from authenticated snapshot');
  assert.deepEqual(expenditureFacts(report),expenditureFacts(dec21Exact.expenditures),'new material reader claim requires editorial review');
  assert.equal((100*report.year2026.categories[1].amount/report.year2026.total).toFixed(1),'59.7');
 }
 async function verifyMateriallyUnchangedOfficialSources(status){
  // No fallback, mirror, data-only trust or hash waiver. Parse the same exact
  // signed official bytes; a new row or new expenditure fact stops the gate.
  const {execFileSync}=await import('node:child_process');
  const helper=new URL('./verify-current-client-rows.py',import.meta.url);
  const get=id=>readExactOfficialDocument(status.sources.find(x=>x.id===id));
  for(const row of status.sources.filter(x=>htmlIds.has(x.id)))verifyOfficialHtml(row,await get(row.id));
  const pdf=await get('2026-client-pdf'),xlsx=await get('2026-client-excel'),exp=await get('quarterly-expenditures');
  assert.equal(pdf.subarray(0,5).toString(),'%PDF-');assert.equal(exp.subarray(0,5).toString(),'%PDF-');
  const page=execFileSync('pdftotext',['-f','1','-l','1','-layout','-','-'],{input:pdf,maxBuffer:1_000_000,timeout:30000});
  const pdfRows=JSON.parse(execFileSync('python3',[helper.pathname,'pdf'],{input:page,maxBuffer:100_000,timeout:30000}).toString());
  const xlsxRows=JSON.parse(execFileSync('python3',[helper.pathname,'xlsx'],{input:xlsx,maxBuffer:100_000,timeout:30000}).toString());
  const report=parse(execFileSync('pdftotext',['-layout','-','-'],{input:exp,encoding:'utf8',maxBuffer:1_000_000,timeout:30000}));
  checkCurrentFactReceipt(pdfRows,xlsxRows,report,status);
  console.log(JSON.stringify({verifiedSourceCheckedAt:status.checkedAt,registryPrintedDate:pdfRows.printedDate,expenditurePrintedAt:report.reportPrintedAt,exactIllustrativeRows:3,expenditureCategories:report.year2026.categories.length,lobbyistCount:report.year2026.lobbyistCount,partialTotal:report.year2026.total,sourceFingerprints:status.sources.map(r=>({id:r.id,sha256:r.sha256,sizeBytes:r.sizeBytes}))}));
 }
 test('semantic successor requires authenticated official current facts, not only hashes',()=>{
  const previous=structuredClone(dec21Exact),next=structuredClone(previous);
  next.checkedAt='2026-12-22T14:06:00.895Z';next.expenditures.reportPrintedAt='December 22, 2026 3:00:32 AM';
  for(let i of [1,2,4])next.sources[i].sha256='a'.repeat(64);
  next.sourceChangesSinceLastCheck=['2026-client-pdf','2026-client-excel','quarterly-expenditures'];
  assert.doesNotThrow(()=>assertSemanticSnapshotSuccessor(next,previous));
  for(const change of [x=>x.expenditures.year2026.lobbyistCount=1619,x=>x.expenditures.year2026.categories[1].amount=1,x=>x.expenditures.year2026.total=1,x=>x.expenditures.year2025.lobbyistCount=1,x=>x.expenditures.reportPrintedAt='December 20, 2026 3:00:47 AM',x=>x.sources[5].sha256='a'.repeat(64),x=>x.sources[1].url='https://example.com/',x=>x.sourceChangesSinceLastCheck=['2026-client-pdf'],x=>x.registrationChangedSinceEditorialReview=false,x=>x.checkedAt=previous.checkedAt]){
   const wrong=structuredClone(next);change(wrong);assert.throws(()=>assertSemanticSnapshotSuccessor(wrong,previous));
  }
  const pdf={printedDate:'2026-12-22',facts:structuredClone(reviewedClientFacts)},xlsx={facts:structuredClone(pdf.facts)};
  assert.doesNotThrow(()=>checkCurrentFactReceipt(pdf,xlsx,next.expenditures,next));
  assert.throws(()=>checkCurrentFactReceipt(pdf,{facts:{...xlsx.facts,a:['changed']}},next.expenditures,next));
  assert.throws(()=>checkCurrentFactReceipt({...pdf,printedDate:'2026-12-20'},xlsx,next.expenditures,next));
  const changedFacts=structuredClone(pdf.facts);changedFacts['1A Smart Start LLC'][4]='PROSPECT';assert.throws(()=>checkCurrentFactReceipt({...pdf,facts:changedFacts},{facts:changedFacts},next.expenditures,next));
  const report=structuredClone(next.expenditures);report.year2026.total++;
  assert.throws(()=>checkCurrentFactReceipt(pdf,xlsx,report,next));
 });

 async function assertCurrentDec21SignedState(status,bytes){
  assertSignedBlob(bytes,process.env.KTR_SIGNED_TEC_STATUS_BLOB);
  if(status.checkedAt===dec21Exact.checkedAt){assertDec21Snapshot(status);return;}
  const prior=readFileSync(process.env.KTR_PRIOR_TEC_STATUS_PATH??'');
  assertSignedBlob(prior,process.env.KTR_PRIOR_TEC_STATUS_BLOB);
  const previous=JSON.parse(prior);
  const onlyHtml=JSON.stringify(status.expenditures)===JSON.stringify(dec21Exact.expenditures)&&status.sources.every((r,i)=>htmlIds.has(r.id)||JSON.stringify(r)===JSON.stringify(dec21Exact.sources[i]))&&previous.sources.every((r,i)=>htmlIds.has(r.id)||JSON.stringify(r)===JSON.stringify(dec21Exact.sources[i]));
  if(onlyHtml){assertDec21HtmlSuccessor(status,previous);await verifyLiveOfficialHtml(status);return;}
  assertSemanticSnapshotSuccessor(status,previous);
  await verifyMateriallyUnchangedOfficialSources(status);
 }
 test('authenticated Dec21 HTML-only successors retain content-critical evidence',()=>{
  const previous=structuredClone(dec21Exact);
  const html=Buffer.from('<html>2026LobbyGroupByClient.pdf 2026LobbyGroupByClient.xlsx '+'.'.repeat(1200)+'</html>');
  const next=structuredClone(previous);next.checkedAt='2026-12-22T07:02:06.898Z';next.sourceChangesSinceLastCheck=['registration-list'];
  next.sources[0].sizeBytes=html.length;next.sources[0].sha256=createHash('sha256').update(html).digest('hex');
  assert.doesNotThrow(()=>assertDec21HtmlSuccessor(next,previous));
  assert.doesNotThrow(()=>verifyOfficialHtml(next.sources[0],html));
  const third=structuredClone(next);third.checkedAt='2026-12-22T09:00:00.000Z';third.sourceChangesSinceLastCheck=['compensation-2026'];
  const bands=Buffer.from('<html>2026 Code Compensation Range LOBBCOMPEQZERO $0 LOBBCOMP01 Less than $22,890 LOBBCOMP02 $22,890 &#8211; $57,219.99</html>');
  // HTML source-size bounds are preserved, including substantial real source size.
  const substantialBands=Buffer.concat([bands,Buffer.from('.'.repeat(1200))]);
  third.sources[3].sha256=createHash('sha256').update(substantialBands).digest('hex');third.sources[3].sizeBytes=substantialBands.length;
  assert.doesNotThrow(()=>assertDec21HtmlSuccessor(third,next));assert.doesNotThrow(()=>verifyOfficialHtml(third.sources[3],substantialBands));
  for(const mutate of [
   x=>x.checkedAt=previous.checkedAt,x=>x.sourceChangesSinceLastCheck=['compensation-2026'],
   x=>x.sources[1].sha256='0'.repeat(64),x=>x.sources[2].sizeBytes++,x=>x.sources[4].sha256='0'.repeat(64),
   x=>x.sources[5].sha256='0'.repeat(64),x=>x.registrationChangedSinceEditorialReview=false,
   x=>x.expenditures.year2026.lobbyistCount=1619,
  ]){const wrong=structuredClone(next);mutate(wrong);assert.throws(()=>assertDec21HtmlSuccessor(wrong,previous));}
  for(const mutate of [
   x=>x.checkedAt='2026-12-20T23:40:31.320Z',x=>x.expenditures.year2026.lobbyistCount=1619,x=>x.sources[1].sha256='0'.repeat(64)
  ]){const wrong=structuredClone(previous);mutate(wrong);assert.throws(()=>assertDec21HtmlSuccessor(next,wrong));}
  const bytes=Buffer.from(JSON.stringify(next));const pin=gitBlob(bytes);assert.doesNotThrow(()=>assertSignedBlob(bytes,pin));
  assert.throws(()=>assertSignedBlob(bytes,'0'.repeat(40)),/signed deployment checkout/);
  assert.throws(()=>verifyOfficialHtml(next.sources[0],Buffer.from('<html>unverified</html>')));
  const wrong=Buffer.from(substantialBands.toString().replaceAll('22,890','22,240'));
  assert.throws(()=>verifyOfficialHtml({...third.sources[3],sha256:createHash('sha256').update(wrong).digest('hex')},wrong),/compensation bands changed/);
 });

 test('December 21 receipt rejects mixed or unreviewed content-critical source states',()=>{
  assert.doesNotThrow(()=>assertDec21Snapshot(structuredClone(dec21Exact)));
  for(const mutate of [
   x=>x.checkedAt='2026-12-21T22:09:21.660Z',
   x=>x.sources[1].sha256='0'.repeat(64),
   x=>x.sources[2].sizeBytes++,
   x=>x.sources[4].sha256='0'.repeat(64),
   x=>x.expenditures.reportPrintedAt='December 20, 2026 3:00:47 AM',
   x=>x.expenditures.year2026.lobbyistCount=1619,
   x=>x.sourceChangesSinceLastCheck=[],
   x=>x.registrationChangedSinceEditorialReview=false,
  ]){const altered=structuredClone(dec21Exact);mutate(altered);assert.throws(()=>assertDec21Snapshot(altered),/independently reviewed December 21 receipt/);}
 });
 test('December 21 expenditure report parses and reconciles independently',async()=>{
  const text=['December 21, 2026 3:00:41 AM','2025 1901 $63,945.62 $4,216,096.56 $367,640.25 $282,441.86 $33,830.64 $65,313.70 $14,002,768.76 $19,032,037.39','2026 1621 $232,887.65 $1,413,219.22 $256,878.06 $52,041.38 $11,693.68 $58,000.00 $344,253.45 $2,368,973.44'].join('\n');
  const fixture=parse(text);
  assert.deepEqual(fixture,dec21Exact.expenditures);
  assert.equal((100*fixture.year2026.categories[1].amount/fixture.year2026.total).toFixed(1),'59.7');
  assert.throws(()=>parse(text.replace('52,041.38','52,041.39')),/categories do not add to total for 2026/);
  if(process.env.KTR_EXACT_DEC21_DISCLOSURE_PROOF==='1'){
   const bytes=readFileSync(sourcePath);
   await assertCurrentDec21SignedState(JSON.parse(bytes),bytes);
  }
 });
