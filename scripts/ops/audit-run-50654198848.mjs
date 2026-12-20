import {createHash, createPublicKey, publicEncrypt, constants, randomBytes, createCipheriv} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {validateDirectSnapshot} from './direct-cold-archive.mjs';

const PROJECT='ftkznprjljkhymknvhye';
const BUCKET='shared-postgres-cold-archives';
const PREFIX='postgres-cold/2026-12-20/';
const CONTEXT='ktr-direct-cold-audit:50654198848:156302353352:v2';
export const RECEIPTS=Object.freeze([
  {
    "shard": 21,
    "parents": 2,
    "rows": 6,
    "manifest": "postgres-cold/2026-12-20/manifest-ca6939430fa6ce9051c0fdc28246685ee1776471ff6e640d3c425ba81f6b7a22.json"
  },
  {
    "shard": 22,
    "parents": 1,
    "rows": 3,
    "manifest": "postgres-cold/2026-12-20/manifest-0e1fae85bb0a24a17c2521a9da2ab3f4000f8cb4a930eb7868f749625cc30e64.json"
  },
  {
    "shard": 23,
    "parents": 1,
    "rows": 3,
    "manifest": "postgres-cold/2026-12-20/manifest-65ad77cbc3c1831005b63af9164a06925ad2d5183a419979de143ea525c5563a.json"
  },
  {
    "shard": 24,
    "parents": 1,
    "rows": 3,
    "manifest": "postgres-cold/2026-12-20/manifest-6f20f4c45b13bd807258fa959c19c0301b9dc8820ce78c4354a22b35a6cf8254.json"
  },
  {
    "shard": 25,
    "parents": 2,
    "rows": 6,
    "manifest": "postgres-cold/2026-12-20/manifest-3c4bef0e332169c605c38064305c54cca4a83032eedc8d7f4ad699e452274143.json"
  },
  {
    "shard": 26,
    "parents": 4,
    "rows": 11,
    "manifest": "postgres-cold/2026-12-20/manifest-ef009750d7bfe79bb813ce11209a0b51f0f4e054b060f1f742428f40b32bb2d3.json"
  },
  {
    "shard": 27,
    "parents": 3,
    "rows": 6,
    "manifest": "postgres-cold/2026-12-20/manifest-58b991fd8550ed02e1a5fcc331affd9ea80d751578ea538840db5e4fd4146e0f.json"
  },
  {
    "shard": 28,
    "parents": 9,
    "rows": 21,
    "manifest": "postgres-cold/2026-12-20/manifest-876a0099fa7deea9bc018ee3b47fcfa54d351111ea52940c50280447b4134c15.json"
  }
]);
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const strict=(ok,code)=>{if(!ok)throw new Error('Archive audit failed: '+code)};
const count=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
function checked(response,code){strict(response&&!response.error&&response.data,code);return response.data;}
async function download(bucket,path,max){
 const blob=checked(await bucket.download(path),'download');
 strict(count(blob.size,1,max),'download-size');
 const bytes=Buffer.from(await blob.arrayBuffer());
 strict(bytes.length===blob.size,'download-length');
 return bytes;
}
async function verifyOne(bucket,r) {
 strict(/^postgres-cold\/2026-12-20\/manifest-[a-f0-9]{64}\.json$/.test(r.manifest),'manifest-path');
 const manifest=await download(bucket,r.manifest,16000);
 strict(r.manifest===PREFIX+'manifest-'+sha(manifest)+'.json','manifest-hash');
 let m;try{m=JSON.parse(manifest.toString('utf8'))}catch{throw Error('Archive audit failed: manifest-json')}
 const keys=['compressed_bytes','format','gzip_sha256','kind','object_name','parent_count','payload_bytes','payload_sha256','project'];
 strict(m && JSON.stringify(Object.keys(m).sort())===JSON.stringify(keys),'manifest-keys');
 strict(m.format==='direct-cold-v1'&&m.project===PROJECT&&m.kind==='feed'&&m.parent_count===r.parents,'manifest-identity');
 strict(count(m.payload_bytes,1,4000000)&&count(m.compressed_bytes,1,4500000),'manifest-bounds');
 strict(/^[a-f0-9]{64}$/.test(m.payload_sha256)&&/^[a-f0-9]{64}$/.test(m.gzip_sha256),'manifest-digests');
 strict(m.object_name===PREFIX+'direct-feed-'+m.gzip_sha256+'.json.gz','payload-path');
 const gz=await download(bucket,m.object_name,m.compressed_bytes);
 strict(gz.length===m.compressed_bytes&&sha(gz)===m.gzip_sha256,'gzip-hash');
 let body;try{body=gunzipSync(gz,{maxOutputLength:4000000})}catch{throw Error('Archive audit failed: invalid-gzip')}
 strict(body.length===m.payload_bytes&&sha(body)===m.payload_sha256,'payload-hash');
 const payload=body.toString('utf8');
 strict(Buffer.from(payload,'utf8').equals(body),'payload-utf8');
 let parsed, proof;
 try {proof=validateDirectSnapshot(payload,'feed',r.parents);parsed=JSON.parse(payload)}catch{throw Error('Archive audit failed: payload-schema')}
 strict(proof.parents===r.parents&&proof.rows===r.rows,'payload-count');
 const ids=parsed.parent_ids;
 strict(ids.every(id=>/^[1-9][0-9]{0,18}$/.test(id)&&BigInt(id)<=9223372036854775807n&&Number(BigInt(id)%32n)===r.shard),'payload-id-shard');
 return {manifest:r.manifest,shard:r.shard,ids}; // private in process only
}
// Exactly one owner dispatch input: canonical base64 SPKI DER, never PEM/private key.
export function validateRecipientInput(input){
 strict(typeof input==='string'&&input.length>=500&&input.length<=640&&/^[A-Za-z0-9+/]+={0,2}$/.test(input),'recipient-format');
 const raw=Buffer.from(input,'base64');
 strict(raw.toString('base64')===input,'recipient-canonical-base64');
 let key;try{key=createPublicKey({key:raw,format:'der',type:'spki'})}catch{throw Error('Archive audit failed: recipient-SPKI')}
 strict(key.asymmetricKeyType==='rsa'&&key.asymmetricKeyDetails.modulusLength===3072&&key.asymmetricKeyDetails.publicExponent===65537n,'recipient-RSA3072');
 strict(Buffer.from(key.export({format:'der',type:'spki'})).equals(raw),'recipient-canonical-SPKI');
 return {key,fingerprint:sha(raw)};
}
export function validateDispatchInput(event,envInput){
 const inputs=event?.inputs;
 strict(inputs&&typeof inputs==='object'&&!Array.isArray(inputs)&&Object.keys(inputs).length===1&&Object.hasOwn(inputs,'recipient_public_spki'),'dispatch-inputs');
 strict(inputs.recipient_public_spki===envInput,'dispatch-input-mismatch');
 return validateRecipientInput(envInput);
}
function encrypt(out,recipient,context){
 const {key,fingerprint}=recipient;
 const aad=context+':'+fingerprint;
 const session=randomBytes(32),iv=randomBytes(12);let clear;
 try {
  clear=Buffer.from(JSON.stringify(out),'utf8');
  const cipher=createCipheriv('aes-256-gcm',session,iv);
  cipher.setAAD(Buffer.from(aad,'utf8'));
  const ciphertext=Buffer.concat([cipher.update(clear),cipher.final()]);
  const wrapped=publicEncrypt({key,padding:constants.RSA_PKCS1_OAEP_PADDING,oaepHash:'sha256'},session);
  return {format:'rsa-oaep-sha256+a256gcm-spki-bound-v2',context,recipientSpkiSha256:fingerprint,iv:iv.toString('base64'),tag:cipher.getAuthTag().toString('base64'),wrapped:wrapped.toString('base64'),ciphertext:ciphertext.toString('base64'),ciphertextSha256:sha(ciphertext)};
 } finally {session.fill(0);clear?.fill(0);}
}
export async function auditReceipts(db, receipts, recipientInput, {context=CONTEXT,expected=23}={}){
 const recipient=validateRecipientInput(recipientInput); // reject before even bucket metadata read
 const meta=checked(await db.storage.getBucket(BUCKET),'bucket');
 strict(meta.id===BUCKET&&meta.public===false,'bucket-privacy');
 const bucket=db.storage.from(BUCKET);
 const evidence=[];
 const allIds=new Set();
 for(const r of receipts){
  const item=await verifyOne(bucket,r);
  for(const id of item.ids){strict(!allIds.has(id),'duplicate-parent');allIds.add(id)}
  evidence.push(item);
 }
 strict(allIds.size===expected,'total-count');
 return encrypt({run:'50654198848',job:'156302353352',count:expected,receipts:evidence},recipient,context);
}
export async function auditExactRun(db, recipient){
 return auditReceipts(db, RECEIPTS, recipient); // no SQL, upload, RPC or retirement
}

