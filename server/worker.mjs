// Mount under /services/ on the same HTTPS origin as the account UI.
const random=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,"0")).join("");
const hash=async s=>btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s))))).replaceAll("+","-").replaceAll("/","_").replaceAll("=","");
const cookie=(name,value,age)=>`__Host-gz-${name}=${value}; Secure; HttpOnly; SameSite=Lax; Path=/; Max-Age=${age}`;
const json=(data,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
const redirect=(url,...cookies)=>{
  const headers=new Headers({location:url,"Cache-Control":"no-store","Referrer-Policy":"no-referrer"});
  for(const c of cookies)headers.append("Set-Cookie",c);
  return new Response(null,{status:302,headers});
};
const validList=a=>Array.isArray(a)&&a.length<=100&&a.every(x=>typeof x==="string"&&/^[a-z0-9-]{1,40}$/.test(x));
export async function handle(req,env){
  const url=new URL(req.url),path=url.pathname,post=req.method==="POST";
  if(!env.ORIGIN||url.origin!==env.ORIGIN||url.protocol!=="https:"||!env.DB)return json({},503);
  if(req.method!=="GET"&&!post)return json({},405);
  if(post&&(req.headers.get("Origin")!==env.ORIGIN||req.headers.get("Content-Type")!=="application/json"))return json({},403);
  const get=k=>req.headers.get("cookie")?.split(/; */).find(c=>c.startsWith("__Host-gz-"+k+"="))?.split("=")[1];
  const query=(sql,...params)=>env.DB.prepare(sql).bind(...params);
  const callback=env.ORIGIN+"/services/callback";
  const oauth={client_id:env.CLIENT_ID,redirect_uri:callback};
  if(!post&&path==="/services/login"){
    if(!env.CLIENT_ID||!env.CLIENT_SECRET)return json({},503);
    const state=random(),verifier=random();
    return redirect("https://github.com/login/oauth/authorize?"+new URLSearchParams({...oauth,state,code_challenge:await hash(verifier),code_challenge_method:"S256"}),
      cookie("state",state,600),cookie("pkce",verifier,600));
  }
  if(!post&&path==="/services/callback"){
    const code=url.searchParams.get("code"),verifier=get("pkce");
    if(!code||!verifier||!get("state")||get("state")!==url.searchParams.get("state"))return json({},403);
    const response=await fetch("https://github.com/login/oauth/access_token",{method:"POST",redirect:"error",headers:{Accept:"application/json"},
      body:new URLSearchParams({...oauth,code,client_secret:env.CLIENT_SECRET,code_verifier:verifier})});
    const token=await response.json();
    if(!response.ok||!token.access_token||token.scope)return json({},403);
    const user=await fetch("https://api.github.com/user",{redirect:"error",headers:{Authorization:"Bearer "+token.access_token,"User-Agent":"GameZone-Hub"}});
    const {id,login}=await user.json();
    if(!user.ok||!Number.isSafeInteger(id)||!login)return json({},403);
    const sid=random();
    await query("DELETE FROM sessions WHERE expires<=?",Date.now()).run();
    await query("INSERT INTO sessions VALUES(?,?,?,?)",await hash(sid),String(id),login,Date.now()+86400000).run();
    return redirect(env.ORIGIN+"/?view=account",cookie("sid",sid,86400),cookie("state","",0),cookie("pkce","",0));
  }
  const sid=get("sid");
  const session=sid&&await query("SELECT uid,login FROM sessions WHERE digest=? AND expires>?",await hash(sid),Date.now()).first();
  if(!session)return json({},401);
  const {uid,login}=session,admin=!!env.ADMIN_ID&&uid===env.ADMIN_ID;
  if(path.startsWith("/services/admin")&&!admin)return json({},403);
  if(!post){
    if(path==="/services/me")return json({login,admin,preferences:(await query("SELECT data FROM preferences WHERE uid=?",uid).first())?.data,
      tickets:(await query("SELECT id,kind,status FROM tickets WHERE uid=? ORDER BY id DESC LIMIT 50",uid).all()).results});
    if(path==="/services/admin")return json({tickets:(await query("SELECT id,kind,body,status FROM tickets ORDER BY id DESC LIMIT ?",100).all()).results,
      drafts:(await query("SELECT id,kind,body FROM drafts ORDER BY id DESC LIMIT ?",100).all()).results});
    return json({},404);
  }
  const size=Number(req.headers.get("content-length"));
  if(!size||size>12000)return json({},413);
  const data=await req.json().catch(()=>null);
  if(!data||typeof data!=="object")return json({},400);
  if(path==="/services/logout"){
    await query("DELETE FROM sessions WHERE uid=?",uid).run();
    return new Response("{}",{headers:{"Set-Cookie":cookie("sid","",0),"Cache-Control":"no-store"}});
  }
  if(path==="/services/preferences"){
    const {lang,theme,projects,muted}=data;
    if(!["ar","en"].includes(lang)||!["dark","light"].includes(theme)||!validList(projects)||!validList(muted))return json({},400);
    await query("INSERT OR REPLACE INTO preferences VALUES(?,?)",uid,JSON.stringify({lang,theme,projects,muted})).run();
    return json({ok:true});
  }
  if(path==="/services/admin/status"&&Number.isSafeInteger(data.id)&&["open","review","closed"].includes(data.status)){
    await query("UPDATE tickets SET status=? WHERE id=?",data.status,data.id).run();
    return json({ok:true});
  }
  if(typeof data.body!=="string"||!data.body.trim()||data.body.length>2000)return json({},400);
  if(path==="/services/tickets"&&["bug","idea"].includes(data.kind)){
    const count=await query("SELECT count(*) AS n FROM tickets WHERE uid=? AND created>?",uid,Date.now()-3600000).first();
    if(count.n>=10)return json({},429);
    await query("INSERT INTO tickets(uid,kind,body,created) VALUES(?,?,?,?)",uid,data.kind,data.body,Date.now()).run();
    return json({ok:true},201);
  }
  if(path==="/services/admin/drafts"&&["project","release","download","event","service","changelog"].includes(data.kind)){
    await query("INSERT INTO drafts(uid,kind,body,created) VALUES(?,?,?,?)",uid,data.kind,data.body,Date.now()).run();
    return json({ok:true},201);
  }
  return json({},400);
}
export default {async fetch(req,env){try{return await handle(req,env)}catch{return json({},503)}}};
