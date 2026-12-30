import fs from 'node:fs';
const repo='WAS77WAS/WAS-Game-Translator';
const source=process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2])):await fetch('https://api.github.com/repos/'+repo+'/releases?per_page=100').then(r=>r.json());
const releases=source.filter(r=>!r.draft&&r.published_at).map(r=>{
  const version=r.tag_name.slice(1);
  if(!/^\d+\.\d+\.\d+(-beta\.\d+)?$/.test(version))throw Error(version);
  const files=r.assets.filter(a=>/\.(exe|zip)$/i.test(a.name)).map(a=>{
    if(!a.digest?.startsWith('sha256:')||!a.browser_download_url.startsWith('https://github.com/'+repo+'/releases/download/'+r.tag_name+'/'))throw Error(a.name);
    return {name:a.name,size:a.size,sha256:a.digest.slice(7),url:a.browser_download_url};
  });
  const notes=version==='0.2.0-beta.16'?["Resumable updates, transfer speed and estimated time. Includes a rollback test.","استئناف التحديثات وعرض السرعة والوقت المتبقي واختبار الاسترجاع."]:
    r.body.includes("Translation Quality Monitor")?["Quality monitor and optional diagnostics export.","مراقبة الجودة وتصدير التشخيصات اختيارياً."]:
    ["Windows x64 build with setup and portable packages.","نسخة ويندوز 64 بت مع مثبّت وحزمة محمولة."];
  return {project:"translator",version,channel:r.prerelease?"beta":"stable",platform:"windows-x64",date:r.published_at,signature:r.body.includes('Unsigned')?'unsigned':'unknown',notes,files};
}).sort((a,b)=>b.version.localeCompare(a.version,'en',{numeric:true}));
if(!releases.length)throw Error("Empty release list");
const path="api/v1/manifest.json";
const previous=fs.existsSync(path)?JSON.parse(fs.readFileSync(path)):{events:[],releases:[]};
const fresh=new Set(releases.map(r=>r.version));
for(const r of previous.releases){
  if(r.project!=="translator"||!fresh.has(r.version))releases.push(r);
}
const json=JSON.stringify({schema:1,releases,events:previous.events},null,2);
fs.writeFileSync('api/v1/manifest.json',json+'\n');
fs.writeFileSync('js/releases.js','GZ.feed='+JSON.stringify(JSON.parse(json))+';\n');
