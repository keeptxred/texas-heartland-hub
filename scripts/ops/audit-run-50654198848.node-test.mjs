import assert from 'node:assert/strict';
import test from 'node:test';
import {createHash,generateKeyPairSync,privateDecrypt,constants,createDecipheriv} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {auditReceipts,RECEIPTS, validateRecipientInput, validateDispatchInput} from './audit-run-50654198848.mjs';
const H=b=>createHash('sha256').update(b).digest('hex'),prefix='postgres-cold/2026-12-20/';
const key=generateKeyPairSync('rsa',{modulusLength:3072});
function fixture(id){
 const body=Buffer.from(JSON.stringify({format:'direct-cold-v1',project:'ftkznprjljkhymknvhye',kind:'feed',parent_ids:[String(id)],records:{texas_news_feed:[{id}],news_feed_normalization:[{feed_item_id:id}],newsroom_source_page_fetch_state:[]}}));
 const gz=gzipSync(body),gzip_sha256=H(gz),object_name=prefix+'direct-feed-'+gzip_sha256+'.json.gz';
 const manifest=Buffer.from(JSON.stringify({format:'direct-cold-v1',project:'ftkznprjljkhymknvhye',kind:'feed',parent_count:1,payload_bytes:body.length,payload_sha256:H(body),gzip_sha256,compressed_bytes:gz.length,object_name}));
 const path=prefix+'manifest-'+H(manifest)+'.json';
 return {r:{shard:id%32,parents:1,rows:2,manifest:path},objects:new Map([[path,manifest],[object_name,gz]])};
}
function db(objects,privateBucket=true){
 const reads=[];
 return {reads,storage:{getBucket:async()=>({data:{id:'shared-postgres-cold-archives',public:!privateBucket}}),from:(name)=>({download:async(path)=>{reads.push(path);return objects.has(path)?{data:new Blob([objects.get(path)])}:{error:{code:'404'}}}})}};
}
function decrypt(o){
 const session=privateDecrypt({key:key.privateKey,padding:constants.RSA_PKCS1_OAEP_PADDING,oaepHash:'sha256'},Buffer.from(o.wrapped,'base64'));
 const decipher=createDecipheriv('aes-256-gcm',session,Buffer.from(o.iv,'base64'));
 assert.equal(o.recipientSpkiSha256,H(key.publicKey.export({format:'der',type:'spki'})));
 decipher.setAAD(Buffer.from(o.context+':'+o.recipientSpkiSha256));decipher.setAuthTag(Buffer.from(o.tag,'base64'));
 assert.equal(H(Buffer.from(o.ciphertext,'base64')),o.ciphertextSha256);
 return JSON.parse(Buffer.concat([decipher.update(Buffer.from(o.ciphertext,'base64')),decipher.final()]).toString());
}
test('pinned 8 feed receipts and 23 parents, read only exact paths and recipient-only ciphertext',async()=>{
 assert.equal(RECEIPTS.length,8);assert.equal(RECEIPTS.reduce((a,r)=>a+r.parents,0),23);
 const a=fixture(123456789),b=fixture(123456790);
 const d=db(new Map([...a.objects,...b.objects]));
 const result=await auditReceipts(d,[a.r,b.r],key.publicKey.export({format:'der',type:'spki'}).toString('base64'),{expected:2});
 assert.deepEqual(d.reads,[...a.objects.keys(),...b.objects.keys()]);
 assert.equal(result.format,'rsa-oaep-sha256+a256gcm-spki-bound-v2');assert.equal(result.context,'ktr-direct-cold-audit:50654198848:156302353352:v2');
 const clear=decrypt(result);assert.equal(clear.count,2);assert.deepEqual(clear.receipts.map(x=>x.ids),[['123456789'],['123456790']]);assert.ok(!JSON.stringify(result).includes('123456789'));
 assert.throws(()=>decrypt({...result,tag:Buffer.alloc(16).toString('base64')}));
});
test('reject privacy, duplicate, wrong shard/count and tamper without leaking raw rows',async()=>{
 const a=fixture(3200000025);const pub=key.publicKey.export({format:'der',type:'spki'}).toString('base64');
 const go=(d,rows=[a.r],expected=1)=>auditReceipts(d,rows,pub,{expected});
 await assert.rejects(go(db(a.objects,false)),/bucket-privacy/);
 await assert.rejects(go(db(a.objects),[a.r,a.r],2),/duplicate-parent/);
 await assert.rejects(go(db(a.objects),[{...a.r,shard:0}]),/payload-id-shard/);
 await assert.rejects(go(db(a.objects),[{...a.r,parents:2}]),/manifest-identity/);
 await assert.rejects(go(db(a.objects),[{...a.r,rows:3}]),/payload-count/);
 const corruptManifest=new Map(a.objects);const bytes=Buffer.from(corruptManifest.get(a.r.manifest));bytes[0]^=1;corruptManifest.set(a.r.manifest,bytes);
 await assert.rejects(go(db(corruptManifest)),/manifest-hash/);
 const corruptGzip=new Map(a.objects);const p=[...a.objects.keys()][1],z=Buffer.from(a.objects.get(p));z[0]^=1;corruptGzip.set(p,z);
 await assert.rejects(go(db(corruptGzip)),/gzip-hash/);
 await assert.rejects(go(db(a.objects),[{...a.r,manifest:'private-other'}]),/manifest-path/);
});
test('ephemeral recipient: strict RSA3072 canonical SPKI and exactly one dispatch input',async()=>{
 const input=key.publicKey.export({format:'der',type:'spki'}).toString('base64');
 const expected=H(key.publicKey.export({format:'der',type:'spki'}));
 assert.equal(validateRecipientInput(input).fingerprint,expected);
 assert.equal(validateDispatchInput({inputs:{recipient_public_spki:input}},input).fingerprint,expected);
 const wrongSize=generateKeyPairSync('rsa',{modulusLength:2048}).publicKey.export({format:'der',type:'spki'}).toString('base64');
 const wrongType=generateKeyPairSync('ec',{namedCurve:'secp256k1'}).publicKey.export({format:'der',type:'spki'}).toString('base64');
 const wrongPss=generateKeyPairSync('rsa-pss',{modulusLength:3072}).publicKey.export({format:'der',type:'spki'}).toString('base64');
 const privateDer=key.privateKey.export({format:'der',type:'pkcs8'}).toString('base64');
 for(const bad of ['',input+'\n',input.replace(/=+$/,''),key.publicKey.export({format:'pem',type:'spki'}),wrongSize,wrongType,wrongPss,privateDer,'A'.repeat(564)]){
  if(bad!==input) assert.throws(()=>validateRecipientInput(bad),/recipient/);
 }
 assert.throws(()=>validateDispatchInput({inputs:{recipient_public_spki:input,path:'other'}},input),/dispatch-inputs/);
 assert.throws(()=>validateDispatchInput({inputs:{recipient_public_spki:input,fingerprint:expected}},input),/dispatch-inputs/);
 assert.throws(()=>validateDispatchInput({inputs:{recipient_public_spki:input}},wrongSize),/dispatch-input-mismatch/);
 assert.throws(()=>validateDispatchInput({inputs:[]},input),/dispatch-inputs/);
 const fake=fixture(3200000025), d=db(fake.objects);
 let bucketReads=0; const original=d.storage.getBucket;d.storage.getBucket=()=>{bucketReads++;return original()};
 await assert.rejects(auditReceipts(d,[fake.r],privateDer,{expected:1}),/recipient/);assert.equal(bucketReads,0);
 const result=await auditReceipts(d,[fake.r],input,{expected:1});assert.equal(result.recipientSpkiSha256,expected);
 assert.throws(()=>decrypt({...result,recipientSpkiSha256:'0'.repeat(64)}));
 assert.throws(()=>decrypt({...result,context:result.context+':changed'}));
});
