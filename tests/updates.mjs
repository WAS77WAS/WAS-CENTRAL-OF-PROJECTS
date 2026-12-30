import {activate,stage} from "../tools/update-client.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const ctx={GZ:{}};
for(const f of ["registry","releases"])vm.runInNewContext(fs.readFileSync("js/"+f+".js","utf8"),ctx);
const {projects,feed}=ctx.GZ;
assert.equal(JSON.stringify(feed),JSON.stringify(JSON.parse(fs.readFileSync("api/v1/manifest.json"))));
assert.equal(new Set(projects.map(p=>p.id)).size,projects.length);
for(const p of projects){
 assert.match(p.id,/^[a-z0-9-]+$/);
 for(const field of ["about","features","status","guide","faq"])assert.equal(p[field].filter(Boolean).length,2);
}
for(const r of feed.releases){
 assert(projects.some(p=>p.id===r.project));
 for(const f of r.files){
  assert.match(f.sha256,/^[a-f0-9]{64}$/);
  assert(f.url.endsWith("/v"+r.version+"/"+f.name));
  assert.equal(new URL(f.url).origin,"https://github.com");
  await assert.rejects(stage(f,"unused","wrong"),/Untrusted/);
 }
}
assert.equal(await activate({isIdle:()=>false}),"deferred");
let restored;
await assert.rejects(activate({isIdle:()=>true,snapshot:()=>"old",activate:()=>{},healthy:()=>false,restore:x=>restored=x}),/Health check/);
assert.equal(restored,"old");
console.log("Checked",feed.releases.length,"releases, digest rejection, busy and rollback adapter contracts");
