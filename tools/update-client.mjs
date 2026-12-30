// Public releases only. Caller supplies a trusted SHA256 and an app-owned staging directory.
import {createHash} from "node:crypto";
import {createReadStream,createWriteStream} from "node:fs";
import {mkdir,stat,rename,unlink} from "node:fs/promises";
import {join} from "node:path";
import {pipeline} from "node:stream/promises";
export async function latest(project,channel="stable"){
  const r=await fetch("https://was77was.github.io/WAS-CENTRAL-OF-PROJECTS/api/v1/manifest.json",{redirect:"error",signal:AbortSignal.timeout(8000)});
  if(!r.ok)throw Error("Manifest unavailable");
  const data=await r.json();
  if(data.schema!==1)throw Error("Unsupported update schema");
  return data.releases.find(row=>row.project===project&&row.channel===channel);
}
async function download(url,start,signal){
  const headers={Range:"bytes="+start+"-","Accept-Encoding":"identity"};
  let r=await fetch(url,{headers,redirect:"manual",signal});
  if(r.status===302){
    const target=new URL(r.headers.get("location"));
    if(target.origin!=="https://release-assets.githubusercontent.com")throw Error("Unexpected asset origin");
    r=await fetch(target,{headers,redirect:"error",signal});
  }
  return r;
}
export async function stage(file,dir,pinnedDigest,signal){
  const {url,size,sha256}=file;
  if(!/^https:\/\/github\.com\/WAS77WAS\/[\w-]+\/releases\/download\/v[\w.-]+\/[\w.-]+$/.test(url)||
    !Number.isSafeInteger(size)||size<=0||size>2147483648||!/^[0-9a-f]{64}$/.test(sha256)||sha256!==pinnedDigest)throw Error("Untrusted package");
  await mkdir(dir,{recursive:true,mode:0o700});
  const ready=join(dir,sha256+".verified"),part=ready+".part";
  let offset=await stat(part).then(s=>s.size,e=>{if(e.code==="ENOENT")return 0;throw e});
  if(offset>size)throw Error("Invalid partial file");
  if(offset<size){
    const r=await download(url,offset,signal);
    if(r.status===200)offset=0;
    else if(r.status!==206||r.headers.get("content-range")!==`bytes ${offset}-${size-1}/${size}`)throw Error("Invalid range");
    if(Number(r.headers.get("content-length"))!==size-offset)throw Error("Invalid length");
    await pipeline(r.body,createWriteStream(part,{flags:offset?"a":"w",mode:0o600}),{signal});
  }
  const hash=createHash("sha256");
  for await(const chunk of createReadStream(part))hash.update(chunk);
  if((await stat(part)).size!==size||hash.digest("hex")!==sha256){
    await unlink(part);
    throw Error("Integrity check failed");
  }
  await rename(part,ready);
  return ready;
}
// Host adapter must implement atomic activation and keep user data outside the application directory.
export async function activate(host,candidate){
  if(!await host.isIdle())return "deferred";
  const previous=await host.snapshot();
  try{
    await host.activate(candidate);
    if(!await host.healthy())throw Error("Health check failed");
    return "active";
  }catch(error){
    await host.restore(previous);
    throw error;
  }
}
