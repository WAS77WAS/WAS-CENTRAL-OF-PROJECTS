(() => {
  "use strict";
  // This origin hosts other Pages apps. Persist only ciphertext, never a passphrase or key.
  const storage="wasVault1", encoder=new TextEncoder();
  const kinds=[["Study","دراسة"],["Completed project","مشروع مكتمل"],["Stable release","إصدار مستقر"],["Certificate","شهادة"],["Trophy","تروفي"],["Rank","رتبة"],["Personal","شخصي"]];
  const publicRecords=[]; // Only owner-approved, documented records belong here.
  const random=n=>crypto.getRandomValues(new Uint8Array(n));
  async function derive(password,salt){
    const raw=await crypto.subtle.importKey("raw",encoder.encode(password),"PBKDF2",false,["deriveKey"]);
    return crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:600000,hash:"SHA-256"},raw,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
  }
  GZ.achievements=(tr,detail,note)=>{
    const history=rows=>rows.length?rows.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(r=>
      `<article class="entry"><small>${GZ.esc(r.date)} · ${tr(...kinds[r.kind])}</small><h3 dir="auto">${GZ.esc(r.title)}</h3></article>`).join(""):note(tr("No records yet.","لا توجد إنجازات مسجّلة بعد."));
    const stored=GZ.read(storage);
    queueMicrotask(()=>{
      const root=document.querySelector("#vault");
      if(!root)return;
      const $=s=>root.querySelector(s);
      const error=s=>{$("output").textContent=s};
      let key,rows,salt,snapshot=JSON.stringify(stored);
      function show(){
        $("#records").innerHTML=history(rows);
        $("#privateLog").hidden=false;
        $("#unlockBox").hidden=true;
        $("#when").value=new Date().toLocaleDateString("sv-SE");
      }
      root.onclick=async e=>{
        const b=e.target.closest("button");
        if(!b)return;
        if(b.id==="lock"){GZ.render();return}
        b.disabled=true;
        error("");
        try{
          if(b.id==="unlock"){
            const input=$("#pass");
            if(input.value.length<12)return error(tr("Use at least 12 characters.","استخدم 12 حرفاً على الأقل."));
            if(!stored&&input.value!==$("#again").value)return error(tr("Passphrases differ.","عبارتا المرور مختلفتان."));
            salt=stored?new Uint8Array(stored.salt):random(16);
            key=await derive(input.value,salt);
            input.value="";
            if($("#again"))$("#again").value="";
            rows=stored?JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:new Uint8Array(stored.iv)},key,new Uint8Array(stored.data)))):[];
            if(root.isConnected)show();
          }else if(b.id==="addRecord"){
            const title=$("#achievement").value.trim(),date=$("#when").value;
            if(!title||!date||!$("#when").checkValidity())return error(tr("Enter a title and date.","أدخل العنوان والتاريخ."));
            const next=[{title,date,kind:Number($("#kind").value)},...rows];
            const iv=random(12);
            const data=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,encoder.encode(JSON.stringify(next)));
            if(!root.isConnected)return;
            if(JSON.stringify(GZ.read(storage))!==snapshot)return error(tr("Reopen the log before saving.","أعد فتح السجل قبل الحفظ."));
            const record={salt:[...salt],iv:[...iv],data:[...new Uint8Array(data)]};
            GZ.save(storage,record);
            if(JSON.stringify(GZ.read(storage))!==JSON.stringify(record))return error(tr("Could not save on this device.","تعذر الحفظ على الجهاز."));
            rows=next;snapshot=JSON.stringify(record);
            $("#achievement").value="";show();
          }
        }catch{error(tr("Could not open or save this log. Check the passphrase and browser storage.","تعذر فتح السجل أو حفظه. افحص عبارة المرور وتخزين المتصفح."))}
        finally{b.disabled=false}
      };
    });
    return `<h2>${tr("Public achievements","الإنجازات العامة")}</h2>${history(publicRecords)}
      <div id="vault"><h2>${tr("Private log","السجل الخاص")}</h2>
      ${note(tr("Encrypted on this browser only. Nothing is published or imported from Nawa. Losing your passphrase or clearing site storage loses access. Lock after use.","مشفّر على هذا المتصفح فقط. لا يُنشر شيء ولا تُستورد بيانات نواة. ستفقد الوصول عند فقد عبارة المرور أو مسح بيانات الموقع. اقفل السجل بعد الاستخدام."))}
      <div id="unlockBox"><label>${tr("Separate passphrase · 12+ characters","عبارة مرور مستقلة · 12 حرفاً فأكثر")} <input type="password" autocomplete="off" id="pass"></label>
      ${stored?"":`<label>${tr("Confirm passphrase","تأكيد العبارة")} <input type="password" autocomplete="off" id="again"></label>`}
      <button class="action" id="unlock">${stored?tr("Unlock","فتح السجل"):tr("Start private log","بدء سجل خاص")}</button></div>
      <div hidden id="privateLog"><button id="lock" class="action">${tr("Lock","قفل")}</button>
      <label>${tr("Type","النوع")} <select id="kind">${kinds.map((v,i)=>`<option value="${i}">${tr(...v)}</option>`).join("")}</select></label>
      <label>${tr("Title","العنوان")} <input id="achievement" maxlength="140" autocomplete="off"></label>
      <label>${tr("Date","التاريخ")} <input id="when" type="date"></label>
      <button class="action" id="addRecord">${tr("Save privately","حفظ خاص")}</button><div id="records"></div></div><output role="status"></output></div>`;
  };
})();
