GZ.live=async({projects,management,refresh,validate,get,set})=>{
 const {health,records}=management;
 const last=readTime();
 function readTime(){try{return Number(sessionStorage.getItem("wasChecked"))}catch{return 0}}
 const online=location.protocol!=="file:"&&navigator.onLine;
 const read=k=>GZ.read("sync2."+k);
 function save(k,v){try{localStorage.setItem("gz.sync2."+k,JSON.stringify(v))}catch{}}
 const json=async url=>{
   if(!online)throw Error("offline");
   const r=await fetch(url,{credentials:"omit",redirect:"error",cache:"no-store",signal:AbortSignal.timeout(8000)});
   if(!r.ok)throw Error("unavailable");
   return r.json();
 };
 const restore=(p,m)=>{
   if(!WAS.valid(m)||m.id!==p.id)return;
   records.set(p.id,m);
   const entry=read("progress."+p.id)||[];
   const metrics=WAS.progress(m);
   if(metrics[0]!==null&&Array.isArray(entry)&&entry[0]?.metrics?.join()!==metrics.join()){
     save("progress."+p.id,[{date:Date.now(),metrics,count:m.requirements.length},...entry].slice(0,50));
   }
   p.future=WAS.stage(m)==="idea";
   if(typeof m.version==="string"&&/^\d+\.\d+\.\d+(-[a-z]+\.\d+)?$/.test(m.version))p.version=m.version;
 };
 for(const p of projects){
   restore(p,read(p.id)?.manifest);
   health.set(p.id,{date:read(p.id)?.date,ok:false});
 }
 const repo=p=>"https://api.github.com/repos/"+p.repository.split("github.com/")[1];
 const feeds=projects.filter(p=>p.repository&&!["gaming","pulse"].includes(p.id));
 const cache=read("release");
 function merge(rows){
   validate({schema:1,releases:rows,events:[]});
   const unique=new Map();
   for(const r of [...rows,...get()])if(!unique.has(r.project+":"+r.version))unique.set(r.project+":"+r.version,r);
   set([...unique.values()].sort((a,b)=>b.version.localeCompare(a.version,"en",{numeric:true})));
 }
 try{if(cache)merge(cache)}catch{}
 const feedOnline=await refresh(false);
 try{if(cache)merge(cache)}catch{}
 if(online&&Date.now()-last<900000&&!document.querySelector("#sync:disabled")){
   for(const p of projects){const data=read(p.id);if(data)health.set(p.id,data)}
   return;
 }
 if(online)try{sessionStorage.setItem("wasChecked",Date.now())}catch{}
 await Promise.allSettled(feeds.map(async p=>{
   const prefix=repo(p);
   const previous=read(p.id)||{};
   const [source,ci,list]=await Promise.allSettled([
    json(prefix+"/contents/"),json(prefix+"/actions/runs?per_page=1"),
    p.feed?json(prefix+"/releases?per_page=50"):Promise.resolve([])
   ]);
   const h={ok:Array.isArray(source.value)&&(!p.feed||Array.isArray(list.value)),date:previous.date,manifest:previous.manifest};
   if(h.ok){
     if(source.value.some(f=>f.name==="was-project.json")){
       const raw=await json(prefix+"/contents/was-project.json");
       const m=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(raw.content),c=>c.charCodeAt(0))));
       if(!WAS.valid(m)||m.id!==p.id)throw Error("invalid manifest");
       h.manifest=m;restore(p,m);
     }
     h.date=Date.now();
   }
   if(!h.ok&&online){
     if(p.id==="center"){
       const m=await json("./was-project.json");
       if(WAS.valid(m)&&m.id===p.id){restore(p,m);h.manifest=m;h.source="website"}
     }else if(p.pulse&&typeof Pulse!=="undefined"){
       const m=await Pulse.published(p.url);
       p.version=m.version;h.source="website";
     }else if(p.feed&&feedOnline)h.source="feed";
     if(h.source)h.date=Date.now();
   }
   const run=ci.value?.workflow_runs?.[0];
   if(run)h.ci=run.conclusion||run.status;
   if(p.feed&&list.value){
     const rows=list.value.filter(r=>!r.draft&&r.published_at&&/^v\d+\.\d+\.\d+(-beta\.\d+)?$/.test(r.tag_name)).map(r=>{
       const version=r.tag_name.slice(1);
       const known=get().find(x=>x.project===p.id&&x.version===version);
       const files=r.assets.filter(a=>/\.(zip|exe)$/i.test(a.name)&&a.digest?.startsWith("sha256:")).map(a=>({name:a.name,size:a.size,url:a.browser_download_url,sha256:a.digest.slice(7)}));
       return {project:p.id,version,files,channel:r.prerelease?"beta":"stable",date:r.published_at,platform:known?.platform||"Windows",signature:known?.signature||"unknown",notes:known?.notes||["New public release","إصدار عام جديد"]};
     }).filter(r=>r.files.length);
     if(rows.length){merge(rows);save("release",rows)}
   }
   health.set(p.id,h);save(p.id,h);
 }));
 for(const id of ["gaming","pulse"])health.set(id,health.get("center"));
};
