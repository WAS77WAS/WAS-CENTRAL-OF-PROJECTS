(() => {
  "use strict";
  const {state,icon,esc,params,projects} = GZ;
  if (params.has("gaming")) return;
  document.body.classList.add("hub");
  const tr=(en,ar)=>state.lang==="ar"?ar:en, L=pair=>tr(...pair);
  const link=(url,label,cls="")=>`<a class="${cls}" href="${esc(url)}">${label}</a>`;
  const q=(params.get("q")||"").trim().slice(0,80);
  const route=params.get("view")||"home";
  const current=projects.find(p=>[p.id,p.slug].includes(params.get("project")));
  const sections={
    home:["Launcher","المشغّل"], downloads:["Downloads","التحميلات"], updates:["Pulse · Updates","Pulse · التحديثات"],
    support:["Support","الدعم"], notices:["Notifications","الإشعارات"], account:["WAS Account","حساب WAS"], achievements:["Achievements","الإنجازات"]
  };
  const nav=id=>link("?view="+id,L(sections[id]),route===id&&!current&&!q?"selected":"");
  const heading=(title,content)=>`<section class="group"><h2>${title}</h2>${content}</section>`;
  const note=s=>`<p class="sub">${s}</p>`;
  const detail=(title,body)=>`<details><summary>${title}</summary>${body}</details>`;
  const values=k=>Array.isArray(GZ.read(k))?GZ.read(k):[];
  const favorite=p=>{
    const on=values("projects").includes(p.id);
    return `<button type="button" class="pin" data-pin="${p.id}" aria-pressed="${on}" aria-label="${tr("Favorite","المفضلة")} · ${esc(p.name)}">${icon("star")}</button>`;
  };
  const projectLink=p=>"?project="+p.slug;
  const full=p=>p.name+" — "+L(p.role);
  const version=p=>releases.find(r=>r.project===p.id)?.version||p.version;
  const mark=p=>`<span class="mark" style="--brand:${p.color}">${icon(p.icon)}</span>`;
  const published=new Map();
  const target=(p,url)=>p.pulse&&navigator.onLine?new URL("pulse.html?mode=auto",url).href:url;
  const pill=p=>p.pulse?'<small data-published="'+p.id+'">'+tr("Published","المنشور")+' · '+esc(published.get(p.id)||"—")+' · '+tr("Installed version shown in app","المثبّت يظهر داخل التطبيق")+'</small>':"";
  async function checkWeb(p){
    try{if(!navigator.onLine||location.protocol==="file:")throw Error("offline");published.set(p.id,(await Pulse.published(p.url)).version)}
    catch{published.set(p.id,tr("Unverified","غير مؤكّد"))}
    document.querySelectorAll('[data-published="'+p.id+'"]').forEach(el=>el.outerHTML=pill(p));
  }
  const launch=p=>{
    const download=releases.some(r=>r.project===p.id);
    const url=p.url||(download?"?view=downloads&project="+p.slug:null);
    return !url||p.future?"":`<a class="action" data-launch="${p.id}" href="${esc(target(p,url))}">${p.url?tr("Open","فتح"):tr("Downloads","التحميلات")} ↗</a>`+(p.pulse&&navigator.onLine?link(new URL("pulse.html?mode=update",p.url).href,tr("Update & open","تحديث وفتح"),"more"):"");
  };
  function card(p){
    const v=version(p);
    return `<article class="project">${favorite(p)}
      <a class="identity" href="${projectLink(p)}">${mark(p)}
        <h3 dir="ltr">${esc(p.name)}</h3><span class="role">${esc(L(p.role))}</span>
      </a>
      <small>${L(p.status)}${v?" · <bdi>"+esc(v)+"</bdi>":""}</small>
      ${pill(p)}<div class="buttons">${launch(p)}${link(projectLink(p),tr("Details","التفاصيل"),"more")}</div></article>`;
  }
  const grid=list=>`<div class="projectGrid">${list.map(card).join("")}</div>`;
  const brand=`<img src="images/was.svg" width="36" height="36" alt=""><span dir="ltr">WAS</span>`;
  GZ.renderHeader=()=>{
    document.querySelector("#top").innerHTML=`<div class="wrap bar">
      ${link("index.html",brand,"logo")}<nav>${Object.keys(sections).slice(0,4).map(nav).join("")}${nav("achievements")}</nav>
      <div class="preferences">${nav("notices")}${nav("account")}
      <button data-act="lang" aria-label="${GZ.t("langSwitchLabel")}">${tr("عربي","EN")}</button>
      <button data-act="theme" aria-label="${GZ.t(state.theme==="dark"?"themeLight":"themeDark")}">${icon(state.theme==="dark"?"sun":"moon")}</button></div>
      </div>`;
  };
  const shortcuts=()=>`<div class="quick">${link("index.html?gaming",icon("grid")+tr(" Gaming"," الألعاب والأجهزة"))}
    ${link("games.html",tr("Game library","مكتبة الألعاب"))}${link("compare.html",tr("Compare","المقارنة"))}
    ${link("accessories.html",tr("PC hardware","قطع الكمبيوتر"))}${link("cart.html#saved",tr("Wishlist","قائمة الأمنيات"))}</div>`;
  GZ.renderFooter=()=>document.querySelector("footer").innerHTML=`<div class="wrap">${shortcuts()}<p dir="ltr">WAS — Center of Projects · Developed by WAS77WAS</p></div>`;
  const original=GZ.pages.index.render;
  function home(){
    const pinned=projects.filter(p=>values("projects").includes(p.id));
    const recent=values("wasRecent").map(id=>projects.find(p=>p.id===id)).filter(Boolean);
    const row=list=>`<div class="quick">${list.map(p=>{
      const url=p.future?null:p.url||(version(p)?"?view=downloads&project="+p.slug:null);
      return url?`<a data-launch="${p.id}" href="${esc(target(p,url))}">${esc(full(p))} ↗</a>`:link(projectLink(p),esc(full(p)));
    }).join("")}</div>`;
    return `<div class="launch"><div class="emblem" aria-hidden="true"></div>
      <div class="overline" dir="ltr">Developed by WAS77WAS</div><h1 dir="ltr">WAS</h1>
      <p>${tr("Center of Projects","مركز المشاريع")}</p>
      <div class="finder">${icon("search")}<input id="global" type="search" maxlength="80" aria-label="${tr("Search","بحث")}" placeholder="${tr("Search apps, games and hardware","ابحث عن تطبيق أو لعبة أو جهاز")}">
      <button id="go">${tr("Search","بحث")}</button></div></div>`+
      (pinned.length?heading(tr("Favorites","المفضلة"),row(pinned)):"")+
      (recent.length?heading(tr("Recently opened","فُتحت مؤخراً"),row(recent)+`<button class="clearRecent" id="clearRecent">${tr("Clear history","مسح السجل")}</button>`):"")+
      heading(tr("Projects","المشاريع"),grid(projects))+

      heading(tr("Latest updates","آخر التحديثات"),news(false))+

      detail(tr("Install WAS","تثبيت WAS"),note(tr("Use Install app in your browser menu or Add to Home Screen where available. After the first online load you can reopen the catalog offline. Downloads and external sites still require internet.","اختر تثبيت التطبيق من قائمة المتصفح أو الإضافة إلى الشاشة الرئيسية عند توفرها. بعد التحميل الأول يمكنك فتح الكتالوج دون اتصال. تتطلب التحميلات والمواقع الخارجية الإنترنت.")))+
      detail(tr("How do favorites work?","كيف تعمل المفضلة؟"),note(tr("Use the star to pin projects on this browser. Your game wishlist stays separate.","استخدم النجمة لتثبيت المشاريع على هذا المتصفح. تبقى قائمة أمنيات المتجر مستقلة.")));
  }
  function search(main){
    original(main);
    const match=s=>s.toLowerCase().includes(q.toLowerCase());
    const apps=projects.filter(p=>match([p.name,p.id,...p.role,...p.about,...p.features].join(" ")));
    const services=Object.keys(sections).filter(k=>match(sections[k].join(" ")));
    if(apps.length||services.length){
      main.querySelector(".empty")?.remove();
      const n=GZ.searchGroups(q,0).reduce((a,g)=>a+g.total,0)+apps.length+services.length;
      main.querySelector("#search .lead").textContent=GZ.t("results",{n});
      main.querySelector("#search").insertAdjacentHTML("afterend",grid(apps)+'<div class="quick">'+services.map(nav).join("")+'</div>');
    }
    main.insertAdjacentHTML("afterbegin",note(tr("Store prices and inventory are simulated.","أسعار المتجر والمخزون تجريبية.")));
  }
  function project(p){
    const latest=releases.find(r=>r.project===p.id);
    const unknown=tr("Not published","غير معلن");
    return `<article class="panel">${favorite(p)}${mark(p)}
      <h1><bdi>${esc(p.name)}</bdi> — ${esc(L(p.role))}</h1>${note(L(p.about))}
      <p>${L(p.status)} ${p.pulse?pill(p):tr("Version","الإصدار")+" "+(latest?.version||p.version||unknown)}</p>
      ${launch(p)}
      ${p.repository?link(p.repository,tr("Public repository","المستودع العام"),"more"):""}
      ${heading(tr("Features","المميزات"),L(p.features))}
      ${heading(tr("Requirements","المتطلبات"),p.needs?L(p.needs):unknown)}
      ${detail(tr("Quick start","طريقة الاستخدام"),note(L(p.guide)))}
      ${detail(tr("FAQ","أسئلة شائعة"),note(L(p.faq)))}
      ${detail(tr("Changelog & previous versions","التغييرات والإصدارات السابقة"),historyList(p))}
      ${supportLinks(p)}</article>`;
  }
  function supportLinks(p){
    const issue=type=>"https://github.com/WAS77WAS/GameZone/issues/new?title="+encodeURIComponent("["+p.name+"] "+type);
    return `<div class="quick">${link(issue("Bug"),tr("Report a bug","إبلاغ عن خطأ"))}
    ${link(issue("Idea"),tr("Suggest a feature","إرسال اقتراح"))}</div>`+
    note(tr("Public GitHub issues. Review before submitting. Never include logs, recordings or personal data.","البلاغات عامة على GitHub. راجعها قبل الإرسال ولا ترفق سجلات أو تسجيلات أو بيانات شخصية."));
  }
  function support(){
    return note(tr("Choose a project for its guide and support links.","اختر مشروعاً لدليل الاستخدام وروابط الدعم."))+
      projects.map(p=>detail(esc(full(p)),note(L(p.guide))+note(L(p.faq))+supportLinks(p))).join("")+
      heading(tr("Known issues","مشكلات معروفة"),note(tr("Missing favorites? Use the same browser and site address and allow local storage. If a service is offline, open installed apps directly.","اختفت المفضلة؟ استخدم المتصفح وعنوان الموقع نفسيهما واسمح بالتخزين المحلي. عند تعطل خدمة افتح التطبيقات المثبتة مباشرة.")))+
      link("https://github.com/WAS77WAS/GameZone/issues",tr("Track public reports","متابعة البلاغات العامة"),"action");
  }
  const types={release:["Release","إصدار"],critical:["Important update","تحديث مهم"],fix:["Fix","إصلاح"],launch:["Launch","إطلاق"],outage:["Outage","توقف"],announcement:["Announcement","إعلان"]};
  const checked=k=>!values("muted").includes(k);
  function notices(){
    return note(tr("These filters affect this inbox only. They do not change app updates.","تؤثر الفلاتر في هذا الصندوق فقط، ولا تغيّر تحديثات التطبيقات."))+news(true)+heading(tr("Show in this browser","إظهار في هذا المتصفح"),Object.entries(types).map(([k,v])=>`<label><input type="checkbox" data-kind="${k}" ${checked(k)?"checked":""}> ${L(v)}</label>`).join(""));
  }
  function account(){
    return note(tr("Language, theme, favorites and notification settings are saved in this browser.","تُحفظ اللغة والمظهر والمفضلة وإعدادات الإشعارات في هذا المتصفح."))+
      grid(projects.filter(p=>values("projects").includes(p.id)))+
      link("?view=notices",L(sections.notices),"action")+'<div id="session"></div>';
  }
  const views={home,downloads,updates,support,notices,account,achievements:()=>GZ.achievements(tr,detail,note)};
  function render(main){
    const key=Object.hasOwn(views,route)?route:"home";
    document.title=(current?full(current):L(sections[key]))+" | WAS — Center of Projects · Developed by WAS77WAS";
    if(q)return search(main);
    if(params.has("project")&&!current){
      main.innerHTML="<h1>"+tr("Project unavailable","المشروع غير متاح")+"</h1>"+nav("home");
      return;
    }
    main.innerHTML=current&&key==="home"?project(current):key==="home"?home():
      `<h1>${key==="updates"?full(projects.find(p=>p.id==="pulse")):L(sections[key])}</h1><div class="panel">${views[key]()}</div>`;
  }
  GZ.pages.index={render(main){render(main); GZ.showAccount()}};
  function toggle(key,value){
    const set=new Set(values(key));
    if(set.has(value))set.delete(value);else set.add(value);
    GZ.save(key,[...set]);
    GZ.pages.index.render(document.querySelector("main"));
  }
  document.addEventListener("click",e=>{
    const opened=e.target.closest("[data-launch]");
    if(opened)GZ.save("wasRecent",[opened.dataset.launch,...values("wasRecent").filter(id=>id!==opened.dataset.launch)].slice(0,4));
    if(e.target.id==="clearRecent"){GZ.save("wasRecent",[]);GZ.render();return}
    const b=e.target.closest("button");
    if(!b)return;
    if(b.dataset.pin){toggle("projects",b.dataset.pin);document.querySelector('[data-pin="'+b.dataset.pin+'"]')?.focus({preventScroll:true})}
    if(b.id==="go"){
      const term=document.querySelector("#global").value.trim();
      if(term)location.href="?q="+encodeURIComponent(term);
    }
    if(b.id==="check"){b.disabled=true;refresh(true).finally(()=>{b.disabled=false})}
  });
  document.addEventListener("change",e=>{
    if(["channel","app"].includes(e.target.id)){
      document.querySelector("#result").textContent="";
      document.querySelector("#channelTip").textContent=document.querySelector("#channel").value==="beta"?
        tr("Beta builds may be unstable. Back up your data before testing. This choice applies to this check only.","قد تكون النسخ التجريبية غير مستقرة. انسخ بياناتك احتياطياً قبل التجربة. يخص الاختيار هذا الفحص فقط."):
        tr("Only stable builds will be shown. Changing channels does not modify the installed app.","تظهر الإصدارات المستقرة فقط. لا يؤدي تغيير القناة إلى تعديل التطبيق المثبت.");
    }
    if(e.target.dataset.kind){toggle("muted",e.target.dataset.kind);document.querySelector('[data-kind="'+e.target.dataset.kind+'"]')?.focus({preventScroll:true})}
  });
  let {releases,events}=GZ.feed;
  let connected;
  const pulseStatus=()=>connected===undefined?tr("Checking the public feed…","جارٍ فحص السجل العام…"):
    connected?tr("Pulse · Public feed online","Pulse · سجل الإصدارات متصل"):tr("Pulse · Saved releases only","Pulse · الإصدارات المحفوظة فقط");
  const validVersion=s=>typeof s==="string"&&/^\d{1,8}\.\d{1,8}\.\d{1,8}(-beta\.\d{1,8})?$/.test(s);
  const name=id=>{const p=projects.find(p=>p.id===id);return p&&full(p)};
  function validate(feed){
    if(feed.schema!==1||!Array.isArray(feed.events)||!Array.isArray(feed.releases))throw Error();
    for(const r of feed.releases){
      if(!name(r.project)||!validVersion(r.version)||!["beta","stable"].includes(r.channel)||
        !Array.isArray(r.notes)||!r.notes.every(n=>typeof n==="string")||!Number.isFinite(Date.parse(r.date))||
        !r.files.length||!r.files.every(f=>projects.find(p=>p.id===r.project)?.repository&&f.url.startsWith(projects.find(p=>p.id===r.project).repository+"/releases/download/")&&/^[a-f0-9]{64}$/.test(f.sha256)&&Number.isSafeInteger(f.size)&&f.size>0&&
          /^https:\/\/github\.com\/WAS77WAS\/[\w.-]+\/releases\/download\/v[\w.-]+\/[\w.-]+$/.test(f.url)&&
          f.url.endsWith("/v"+r.version+"/"+f.name)))throw Error();
    }
    for(const e of feed.events)if(!Object.hasOwn(types,e.type)||!Array.isArray(e.text)||!e.text.every(n=>typeof n==="string"))throw Error();
  }
  function news(filtered){
    const list=[...events,...releases.filter((r,i)=>releases.findIndex(a=>a.project===r.project&&a.channel===r.channel)===i)
      .map(r=>({type:"release",text:r.notes,r}))].filter(e=>!filtered||checked(e.type));
    return list.map(({r,type,text})=>`<div class="entry"><small>${L(types[type])}</small>
      ${r?link("?view=downloads&project="+r.project,esc(name(r.project))+" · "+r.version):""}
      ${note(esc(L(text)))}</div>`).join("")||note(tr("No notifications","لا توجد إشعارات"));
  }
  function packages(r){
    return `<h3 dir="ltr">${esc(name(r.project))} · ${r.version}</h3>
      <p>${esc(r.date.slice(0,10))} · ${esc(r.platform)} · ${r.signature==="unsigned"?tr("Unsigned","غير موقّع"):tr("Signature unverified","التوقيع غير متحقق")}</p>
      ${note(esc(L(r.notes)))}`+r.files.map(f=>{
        const help=f.name.endsWith(".zip")?tr("Portable · Extract to a new folder.","محمول · فك الضغط في مجلد جديد."):
          f.name.includes("Offline")?tr("Full Offline · Includes the model. Run after verification.","كامل · يشمل النموذج. شغّل بعد التحقق."):
          tr("Setup · Run after verification. Model download requires consent.","المثبّت · شغّل بعد التحقق. تنزيل النموذج يحتاج الموافقة.");
        return `<div class="entry">${link(f.url,esc(f.name),"action")} · ${(f.size/1048576).toFixed(1)} MiB
          ${note(help)}<code>SHA256  ${f.sha256}</code></div>`;
      }).join("");
  }
  function historyList(p){
    const list=releases.filter(r=>r.project===p.id);
    return list.map(r=>detail(r.version+" · "+esc(r.date.slice(0,10)),packages(r))).join("")||note(tr("No releases listed","لا توجد إصدارات مدرجة"));
  }
  function downloads(){
    return note(tr("Check the publisher and SHA256 before running. Do not bypass system warnings. Older builds may contain bugs.","تحقق من الناشر وبصمة الملف قبل التشغيل. لا تتجاوز تحذيرات النظام. قد تتضمن النسخ القديمة أخطاء."))+
      detail(tr("How to verify on Windows","طريقة التحقق على ويندوز"),note(tr("In PowerShell replace FILE with the full path. If the result differs, discard the file.","استبدل FILE بمسار الملف في PowerShell. إذا اختلفت النتيجة فتخلص من الملف."))+'<code>Get-FileHash -Algorithm SHA256 "FILE"</code>')+
      projects.filter(p=>!current||p===current).map(p=>{
        const rows=releases.filter(r=>r.project===p.id);
        return rows.length?packages(rows[0])+detail(tr("All versions","كل الإصدارات"),historyList(p)):
          `<div class="entry">${link(projectLink(p),esc(full(p)))} · ${p.url?launch(p):tr("No download","لا يوجد تحميل")}</div>`;
      }).join("");
  }
  function updates(){
    return `<p id="pulseState" role="status">${pulseStatus()}</p>`+
      detail(tr("Project status","حالة المشاريع"),projects.map(p=>note(esc(full(p))+" · "+L(p.status))).join(""))+news(false)+note(tr("The hub checks on opening. Enter your version for comparison. Beta is opt-in. No automatic installation.","يفحص المركز عند الفتح. أدخل إصدارك للمقارنة. القناة التجريبية اختيارية ولا يتم التثبيت تلقائياً."))+
      `<label>${tr("App","التطبيق")} <select id="app">${projects.map(p=>`<option value="${p.id}" ${version(p)&&p===projects.find(x=>version(x))?"selected":""}>${esc(full(p))}</option>`).join("")}</select></label>
      <label>${tr("Channel","القناة")} <select id="channel"><option value="stable">${tr("Stable","مستقرة")}</option><option value="beta">${tr("Beta","تجريبية")}</option></select></label>
      <p class="sub" role="status" id="channelTip"></p><label>${tr("Installed version","الإصدار المثبت")} <input id="installed" dir="ltr" maxlength="44" placeholder="0.2.0-beta.15"></label>
      <button class="action" id="check">${tr("Check now","تحقق الآن")}</button><div id="result" role="status"></div>`;
  }
  function compare(a,b){
    const [x,i]=a.split("-beta."),[y,j]=b.split("-beta.");
    return x.localeCompare(y,"en",{numeric:true})||Number(i??1e9)-Number(j??1e9);
  }
  async function refresh(manual){
    for(const p of projects.filter(p=>p.pulse))checkWeb(p);
    let online=false;
    try{
      if(location.protocol==="file:"||!navigator.onLine)throw Error("Using bundled releases");
      const response=await fetch("api/v1/manifest.json",{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(8000)});
      if(!response.ok||response.headers.has("X-GZ-Offline"))throw Error();
      const data=await response.json();
      validate(data);
      online=true;
      const changed=JSON.stringify(data)!==JSON.stringify({schema:1,releases,events});
      ({releases,events}=data);
      if(changed&&route!=="updates"&&!manual&&!document.querySelector("input:focus,textarea:focus,details[open]")&&route!=="account"&&route!=="achievements")render(document.querySelector("main"));
    }catch{ /* retain the reviewed snapshot */ }
    const health=document.querySelector("#pulseState");
    connected=online;
    if(health)health.textContent=pulseStatus();
    const out=document.querySelector("#result");
    if(!manual||!out)return;
    const v=document.querySelector("#installed").value.trim();
    const r=releases.find(r=>r.project===document.querySelector("#app").value&&r.channel===document.querySelector("#channel").value);
    out.innerHTML=note(online?tr("Checked online","تم الفحص عبر الشبكة"):tr("Offline snapshot only","بيانات محفوظة فقط"))+
      (!r?note(tr("No published build for this channel.","لا توجد نسخة منشورة لهذه القناة.")):
       (v?note(!validVersion(v)?tr("Invalid version","رقم إصدار غير صالح"):compare(r.version,v)>0?tr("Update available","يتوفر تحديث"):tr("No newer build","لا يوجد إصدار أحدث")):"")+packages(r));
  }
  addEventListener("pageshow",e=>{if(e.persisted)refresh(false)});
  addEventListener("online",()=>refresh(false));
  refresh(false);
})();
