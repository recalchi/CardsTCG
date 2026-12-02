// Explicit administrator migration; email and deck input are supplied locally.
// Uses the Firebase CLI session, never embeds service account credentials.
import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const [email, path, cliRoot] = process.argv.slice(2);
if (!email || !path || !cliRoot) throw Error('Usage: node scripts/assign_deck.mjs EMAIL DECK_JSON FIREBASE_CLI_DIRECTORY');
const require=createRequire(import.meta.url);
const auth=require(`${cliRoot}/lib/auth.js`);
const account=auth.getGlobalDefaultAccount();
const token=await auth.getAccessToken(account.tokens.refresh_token,['https://www.googleapis.com/auth/cloud-platform']);
const headers={Authorization:`Bearer ${token.access_token}`,'Content-Type':'application/json'};
const project='tcg-yugioh';
const response=await fetch(`https://identitytoolkit.googleapis.com/v1/projects/${project}/accounts:lookup`,{method:'POST',headers,body:JSON.stringify({email:[email]})});
if(!response.ok) throw Error(`Account lookup failed: ${response.status}`);
const {users}=await response.json();
assert.equal(users?.length,1,'Exactly one existing account required');
assert.equal(users[0].email.toLowerCase(),email.toLowerCase());
assert.equal(users[0].emailVerified,true,'Verified email required');
const input=JSON.parse(await readFile(path,'utf8'));
const deck=Array.isArray(input)?input.find(d=>d.id==='chaos-ra'):input;
assert(deck?.main?.length===40 && deck.extra.length===1 && deck.side.length===4);
const base=`https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents/users/${users[0].localId}/decks`;
const id='chaos-ra-personal';
const value=v=>Array.isArray(v)?{arrayValue:{values:v.map(value)}}:typeof v==='number'?{integerValue:String(v)}:{stringValue:v};
const fields=Object.fromEntries(['name','format','main','extra','side'].map(k=>[k,value(deck[k])]));
fields.updatedAt={timestampValue:new Date().toISOString()};
const before=await fetch(`${base}/${id}`,{headers});
if(before.status===404){
 const created=await fetch(`${base}?documentId=${id}`,{method:'POST',headers,body:JSON.stringify({fields})});
 if(!created.ok)throw Error(`Save failed: ${created.status}`);
} else if(!before.ok)throw Error(`Read failed: ${before.status}`);
const after=await fetch(`${base}/${id}`,{headers});
assert(after.ok);
const saved=await after.json();
for(const k of ['main','extra','side'])assert.deepEqual(saved.fields[k].arrayValue.values?.map(v=>Number(v.integerValue))||[],deck[k]);
console.log('Personal deck saved and read back: 40 Main, 1 Extra, 4 Side. Existing documents preserved.');
