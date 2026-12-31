import fs from "node:fs";
import vm from "node:vm";
const ctx={GZ:{}};
vm.runInNewContext(fs.readFileSync("js/registry.js","utf8"),ctx);
const shortcuts=ctx.GZ.projects.map(p=>p.slug+"/");
import {createHash} from "node:crypto";
const list=[...shortcuts,...fs.readdirSync(".").filter(f=>f.endsWith(".html")),"manifest.webmanifest","images/logo.svg","images/was.svg","images/icon-192.png","images/icon-512.png",
 ...["js","css"].flatMap(d=>fs.readdirSync(d,{recursive:true}).filter(f=>/\.(js|css)$/.test(f)).map(f=>d+"/"+f.replaceAll("\\","/")))].sort();
const source=fs.readFileSync("tools/worker.txt","utf8").replaceAll("\r\n","\n");
const h=createHash("sha256").update(source);
const digests={};
for(const file of list){
  const src=file.endsWith("/")?file+"index.html":file;
  const bytes=file.endsWith(".png")?fs.readFileSync(src):fs.readFileSync(src,"utf8").replaceAll("\r\n","\n");
  digests[file]=createHash("sha256").update(bytes).digest("hex");
  h.update(file).update(bytes);
}
fs.writeFileSync("sw.js",`const version="gz-hub-${h.digest("hex").slice(0,16)}";\nconst shell=${JSON.stringify(list)};\nconst digests=${JSON.stringify(digests)};\n${source}`);
