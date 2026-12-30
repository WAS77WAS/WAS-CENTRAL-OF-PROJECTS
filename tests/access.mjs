import {DatabaseSync} from "node:sqlite";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {handle} from "../server/worker.mjs";
const db=new DatabaseSync(":memory:");
db.exec(readFileSync("server/schema.sql","utf8"));
const ORIGIN="https://example.test";
const env={ORIGIN,ADMIN_ID:"42",DB:{prepare(sql){
  const stmt=db.prepare(sql);
  return {bind(...args){return {first:()=>stmt.get(...args),run:()=>stmt.run(...args),all:()=>({results:stmt.all(...args)})}}};
}}};
const call=(path,id="",data,origin=ORIGIN)=>{
  const body=JSON.stringify(data);
  return handle(new Request(ORIGIN+"/services/"+path,{method:body?"POST":"GET",headers:{cookie:"__Host-gz-sid="+id,Origin:origin,"Content-Type":"application/json","Content-Length":String(body?.length||0)},body}),env);
};
for(const uid of ["42","7","3","expired"]){
  const digest=Buffer.from(await crypto.subtle.digest("SHA-256",Buffer.from(uid))).toString("base64url");
  db.prepare("INSERT INTO sessions VALUES(?,?,?,?)").run(digest,uid,"test",uid==="expired"?0:Date.now()+100000);
}
assert.equal((await call("callback")).status,403);
assert.equal((await call("admin")).status,401);
assert.equal((await call("admin","expired")).status,401);
assert.equal((await call("admin","7")).status,403);
assert.equal((await call("admin/drafts","7",{kind:"project",body:"test"})).status,403);
assert.equal((await call("admin/drafts","42",{kind:"project",body:"test"},"https://untrusted.test")).status,403);
assert.equal((await call("admin/drafts","42",{kind:"project",body:"test"})).status,201);
assert.equal((await call("tickets","7",{kind:"bug",body:"test"})).status,201);
assert.equal((await (await call("me","3")).json()).tickets.length,0);
assert.equal((await call("admin/status","42",{id:1,status:"closed"})).status,200);
assert.equal((await (await call("me","7")).json()).tickets[0].status,"closed");
assert.equal((await call("preferences","7",{lang:"ar",theme:"dark",projects:["study"],muted:[]})).status,200);
assert.equal((await call("logout","7",{})).status,200);
assert.equal((await call("me","7")).status,401);
console.log("14 access checks passed on local SQLite. OAuth provider not tested.");
