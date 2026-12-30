// Set this only on the deployment with same-origin /services routes.
GZ.accountsEnabled=false;
GZ.showAccount=async function(){
  const el=GZ.$("#session");
  if(!el)return;
  const {esc,state}=GZ;
  const tr=(en,ar)=>state.lang==="ar"?ar:en;
  if(!GZ.accountsEnabled){
    el.textContent=tr("WAS Account is not connected on this host. You can use the launcher without signing in.","حساب WAS غير مربوط على هذا الموقع. يمكنك استخدام المشغّل دون تسجيل الدخول.");
    return;
  }
  const request=async(path,data)=>{
    const r=await fetch("/services/"+path,{cache:"no-store",redirect:"error",...(data?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)}:{})});
    if(!r.ok)throw Error(r.status);
    return r.json();
  };
  const button=(id,label)=>`<button class="action" data-service="${id}">${label}</button>`;
  const fail=()=>{el.querySelector("output").textContent=tr("Request failed. Try again.","تعذر إتمام الطلب. حاول مجدداً.")};
  el.innerHTML="<output></output>";
  try{
    const me=await request("me");
    const editor=(kinds,type,label)=>`<label>${label}<select id="${type}Kind">${kinds.map(([v,l])=>`<option value="${v}">${l}</option>`).join("")}</select>
      <textarea maxlength="2000" id="${type}Body"></textarea></label>${button(type,tr("Submit","إرسال"))}`;
    const list=tickets=>tickets.map(row=>`<p>#${Number(row.id)} · ${esc(row.kind)} · ${esc(row.status)} ${esc(row.body||"")}</p>`).join("");
    el.innerHTML=`<output></output><h2>${esc(me.login)}</h2>
      ${button("save",tr("Sync my settings","مزامنة إعداداتي"))}
      ${me.preferences?button("restore",tr("Restore settings","استرجاع الإعدادات")):""}
      ${button("logout",tr("End all sessions","إنهاء جميع الجلسات"))}
      ${editor([["bug",tr("Bug","خطأ")],["idea",tr("Idea","اقتراح")]],"ticket",tr("Private support · omit personal data","دعم خاص · تجنب البيانات الشخصية"))}
      ${list(me.tickets)}`;
    if(me.admin){
      const rows=await request("admin");
      el.insertAdjacentHTML("beforeend",`<h2>${tr("Administration","لوحة الإدارة")}</h2>${list(rows.tickets)}
        <label>${tr("Ticket number","رقم البلاغ")}<input id="ticketId" type="number"></label>
        <select id="status"><option>open</option><option>review</option><option>closed</option></select>${button("status",tr("Update","تحديث"))}
        ${editor([["project","Project / مشروع"],["release","Release / إصدار"],["download","Download / تحميل"],["event","Announcement / إعلان"],["service","Service / خدمة"],["changelog","Changes / تغييرات"]],"draft",tr("Save for review only","حفظ للمراجعة فقط"))}
        ${list(rows.drafts.map(d=>({...d,status:"draft"})))}`);
    }
    el.onclick=async e=>{
      const id=e.target.dataset.service;
      if(!id)return;
      const value=key=>el.querySelector("#"+key).value;
      try{
        if(id==="restore"){
          const data=JSON.parse(me.preferences);
          for(const k of ["theme","lang","projects","muted"])GZ.save(k,data[k]);
          location.reload();
          return;
        }
        if(id==="save")await request("preferences",{theme:state.theme,lang:state.lang,projects:GZ.read("projects")||[],muted:GZ.read("muted")||[]});
        if(id==="logout")await request("logout",{});
        if(id==="status")await request("admin/status",{id:Number(value("ticketId")),status:value("status")});
        if(id==="ticket"||id==="draft")await request(id==="ticket"?"tickets":"admin/drafts",{kind:value(id+"Kind"),body:value(id+"Body")});
        GZ.showAccount();
      }catch{fail()}
    };
  }catch(e){
    if(e.message==="401")el.innerHTML=`<a href="/services/login">${tr("Sign in with GitHub","تسجيل الدخول عبر GitHub")}</a>`;
    else fail();
  }
};
