// Build only public routing rules. Keep the original storage origin for every app.
import fs from "node:fs";
import vm from "node:vm";
const root="https://was77was.github.io/WAS-CENTRAL-OF-PROJECTS/";
const ctx={GZ:{}};
vm.runInNewContext(fs.readFileSync("js/registry.js","utf8"),ctx);
const paths=new Map([["/",root],["/index.html",root]]);
for(const {slug,privacy} of ctx.GZ.projects){
  if(privacy!=="public"||!/^[a-z][a-z0-9-]*$/.test(slug))throw Error("Invalid public entry");
  for(const suffix of ["","/"])paths.set("/"+slug+suffix,root+slug+"/");
}
for(const view of ["achievements","account","downloads","support","notices","updates"]){
  for(const suffix of ["","/"])paths.set("/"+view+suffix,root+"?view="+view);
}
const dir="release/pages";
fs.mkdirSync(dir,{recursive:true});
fs.writeFileSync(dir+"/_redirects",[...paths].map(([path,target])=>path+" "+target+" 302").join("\n")+"\n");
fs.writeFileSync(dir+"/index.html",`<!doctype html><html lang="en"><meta charset="utf-8"><title>WAS — Center of Projects</title><meta http-equiv="refresh" content="0;url=${root}"><a href="${root}">WAS — Center of Projects</a></html>`);
fs.writeFileSync(dir+"/404.html",`<!doctype html><html lang="en"><meta charset="utf-8"><title>WAS</title><a href="${root}">WAS — Center of Projects</a></html>`);
if(fs.readdirSync(dir).sort().join(",")!=="404.html,_redirects,index.html")throw Error("Unexpected file in public alias build");
console.log(paths.size,"temporary HTTPS redirects");
