const assert=require('node:assert/strict');
require('../js/pages/standard.js');
const m=require('../was-project.json');
assert(WAS.valid(m));
assert.equal(WAS.stage(m),'development');
assert.equal(m.gates.acceptance,false);
assert.deepEqual(WAS.progress(m),[66,66]);
m.scopeApproved=false;
assert.deepEqual(WAS.progress(m),[null,null]);
for(const stage of WAS.stages){
 m.stage=stage;
 assert.equal(WAS.stage(m),['stable','maintenance'].includes(stage)?'development':stage);
}
m.requirements=[{id:'one',text:['Work','عمل'],weight:1,state:'tested',evidence:'https://example.org/result'}];
m.scopeApproved=true;m.openCritical=0;
for(const k of WAS.gates)m.gates[k]=true;
for(const stage of ['stable','maintenance']){m.stage=stage;assert.equal(WAS.stage(m),stage)}
m.openCritical=1;assert.equal(WAS.stage(m),'development');
m.requirements.push({id:'two',text:['More','إضافة'],weight:3,state:'planned'});
assert.deepEqual(WAS.progress(m),[25,25]);
m.requirements[1].state='implemented';m.requirements[1].evidence='https://example.org/source';
assert.deepEqual(WAS.progress(m),[100,25]);
m.events.push(m.events[0]);assert(!WAS.valid(m));
console.log('19 contract assertions passed');
