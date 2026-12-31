// Shared public contract. No remote executable code.
globalThis.WAS = (() => {
 const stages=["idea","planning","development","alpha","beta","rc","stable","maintenance","archived"];
 const gates="requirements core critical tests performance usability data security install update rollback devices deployment google autosave sync isolation offline backup recovery acceptance".split(" ");
 const states=["planned","working","implemented","tested","verified"];
 function valid(m){
   const pair=a=>Array.isArray(a)&&a.length===2&&a.every(x=>typeof x==="string"&&x.trim()&&x.length<=1500);
   if(!m||(m.tests!==undefined&&!Array.isArray(m.tests))||m.schema!==1||m.privacy!=="public"||!/^[a-z][a-z0-9-]{0,48}$/.test(m.id)||!pair(m.name)||!pair(m.description)||!stages.includes(m.stage)||!Array.isArray(m.requirements)||!Array.isArray(m.events)||!m.gates)return false;
   const ids=new Set();
   for(const x of [...m.requirements,...m.events]){
     if(!x||!pair(x.text)||typeof x.id!=="string"||!x.id||ids.has(x.id))return false;
     ids.add(x.id);
   }
   return m.requirements.every(x=>states.includes(x.state)&&Number.isFinite(x.weight)&&x.weight>0&&(/^https:\/\//.test(x.evidence)||states.indexOf(x.state)<2))&&
    m.events.every(x=>["release","test","fix","issue","idea","phase","done"].includes(x.type)&&/^\d{4}-\d\d-\d\d$/.test(x.date));
 }
 function progress(m){
   if(!valid(m)||m.scopeApproved!==true||!m.requirements.length)return [null,null];
   const total=m.requirements.reduce((t,x)=>t+x.weight,0);
   return [2,3].map(i=>Math.floor(100*m.requirements.reduce((t,x)=>t+(states.indexOf(x.state)>=i?x.weight:0),0)/total));
 }
 function stage(m){
   if(!valid(m))throw Error("manifest");
   if(["stable","maintenance"].includes(m.stage)&&(!gates.every(k=>m.gates[k]===true)||progress(m)[1]!==100||m.openCritical!==0))return "development";
   return m.stage;
 }
 return {valid,progress,stage,stages,gates,states};
})();
