// Controlled source contracts, not evidence of third party availability.
const assert=require("node:assert/strict");
require("../js/pages/standard.js");
const db=new Map();
global.GZ={read:k=>JSON.parse(db.get(k)||"null")};
Object.defineProperty(globalThis,"navigator",{value:{onLine:true}});global.location={protocol:"https:"};
global.localStorage={setItem:(k,v)=>db.set(k.slice(3),v)};
global.sessionStorage={getItem:()=>0,setItem:()=>{}};
require("../js/pages/live.js");
const p={id:"center",repository:"https://github.com/WAS77WAS/WAS-CENTRAL-OF-PROJECTS"};
const m=require("../was-project.json");
const management={health:new Map(),records:new Map()};
m.events=m.events.slice(0,1);
let rows=[];
const sync=()=>GZ.live({management,projects:[p],refresh:async()=>{},get:()=>rows,set:v=>rows=v,validate:()=>{}});
global.fetch=async url=>Response.json(url==="./was-project.json"?m:url.endsWith("/contents/")?[{name:"was-project.json"}]:url.includes("actions")?{workflow_runs:[{conclusion:"success"}]}:{content:Buffer.from(JSON.stringify(m)).toString("base64")});
(async()=>{
 await sync();
 assert.equal(management.records.get("center").events.length,1);
 m.version="2.0.0-rc.2";
 m.events.push({id:"sample",text:["Example","تجربة"],type:"issue",date:"2026-12-30"});
 await sync();await sync();
 assert.equal(management.records.get("center").events.length,2);
 assert.equal(p.version,m.version);
 m.events.push(m.events[0]);
 await sync();
 assert.equal(management.records.get("center").events.length,2);
 global.fetch=async()=>new Response("quota",{status:429});
 await sync();assert(!management.health.get("center").ok);
 assert.equal(management.records.get("center").events.length,2);
 global.fetch=async()=>{throw Error("offline")};
 await sync();
 assert(!management.health.get("center").ok);
 assert.equal(management.records.get("center").events.length,2);
 console.log("8 sync assertions passed");
})();

for(const id of ["atlas","study"]){
 const report=require("../api/"+id+".json");
 assert(WAS.valid(report)&&report.id===id&&!report.version);
 assert(report.events.some(e=>e.id==="pilot-sql"));
}
