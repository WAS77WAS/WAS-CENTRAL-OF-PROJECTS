import fs from "node:fs";
import {createHash} from "node:crypto";
const list=[...fs.readdirSync(".").filter(f=>f.endsWith(".html")),"manifest.webmanifest","images/logo.svg","images/was.svg","images/icon-192.png","images/icon-512.png",
 ...["js","css"].flatMap(d=>fs.readdirSync(d,{recursive:true}).filter(f=>/\.(js|css)$/.test(f)).map(f=>d+"/"+f.replaceAll("\\","/")))].sort();
const source=fs.readFileSync("tools/worker.txt","utf8").replaceAll("\r\n","\n");
const h=createHash("sha256").update(source);
for(const file of list)h.update(file).update(file.endsWith(".png")?fs.readFileSync(file):fs.readFileSync(file,"utf8").replaceAll("\r\n","\n"));
fs.writeFileSync("sw.js",`const version="gz-hub-${h.digest("hex").slice(0,16)}";\nconst shell=${JSON.stringify(list)};\n${source}`);
