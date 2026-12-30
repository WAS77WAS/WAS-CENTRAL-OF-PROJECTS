import fs from "node:fs";
import vm from "node:vm";
const ctx={GZ:{}};
vm.runInNewContext(fs.readFileSync("js/registry.js","utf8"),ctx);
const used=new Set();
for(const {slug,name,role,privacy} of ctx.GZ.projects){
  if(privacy!=="public"||!/^[a-z][a-z0-9-]*$/.test(slug)||used.has(slug))throw Error("Invalid public slug");
  used.add(slug);
  const path=slug+"/index.html";
  if(fs.existsSync(slug)&&(!fs.existsSync(path)||!fs.readFileSync(path,"utf8").includes("<!-- WAS link -->")))throw Error("Reserved directory "+slug);
  const target=slug==="pulse"?"../?view=updates":"../?project="+slug;
  const title=(name+" — "+role[0]).replaceAll("&","&amp;").replaceAll("<","&lt;");
  fs.mkdirSync(slug,{recursive:true});
  fs.writeFileSync(path,`<!doctype html><!-- WAS link --><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title}</title><meta http-equiv="refresh" content="0;url=${target}"><a href="${target}">${title}</a></html>\n`);
}
