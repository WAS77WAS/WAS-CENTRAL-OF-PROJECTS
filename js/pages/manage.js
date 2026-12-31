GZ.management=({tr,L,esc,link,note,heading,detail,projects,full,launch,mark,favorite,historyList,supportLinks,rows,pill})=>{
 const base="https://github.com/WAS77WAS/WAS-CENTRAL-OF-PROJECTS";
 const unknown=()=>tr("Undetermined","غير محدد");
 const meta={
 editor:["rc","Windows x64","Private download · GitHub authorization required. Unsigned candidate.","تحميل خاص يتطلب صلاحية GitHub. الإصدار مرشح غير موقّع.","Review recording analysis, reactions, clip classification, local AI, 4K, automatic editing, library management and private uploads.","مراجعة تحليل التسجيلات وردود الفعل والتصنيف والذكاء المحلي و4K والمونتاج والمكتبة والرفع الخاص."],
 study:["development","Web · PWA","Verify backup restoration and uninterrupted exams before stable release.","اختبار استعادة النسخ واستمرار الاختبارات قبل الاستقرار.","Verify slide-only explanations, lecture organization, flashcards, Quiz, Midterm, Final and progress.","تحقق من الشرح من السلايدات فقط وتنظيم المحاضرات والبطاقات والاختبارات القصيرة والنصفية والنهائية والتقدم."],
 translator:["beta","Windows x64","Unsigned packages. Verify publisher signing and game compatibility.","حزم غير موقعة. يلزم التحقق من توقيع الناشر وتوافق الألعاب.","Test overlay, GPU fallback, latency and context preservation across games.","اختبار طبقة العرض ودعم معالج الرسومات وزمن الترجمة وحفظ السياق بين الألعاب."],
 gaming:["development","Web","Demo inventory and prices. Review data sources.","الأسعار والمخزون تجريبيان. راجع مصادر البيانات."],
 pulse:["development","Web · Windows","Validate rollback in each host before enabling unattended installation.","اختبار الرجوع داخل كل تطبيق قبل تفعيل التثبيت التلقائي."],
 center:["maintenance","Web · PWA","Fixes, security and compatibility only.","إصلاح الأخطاء والثغرات والحفاظ على التوافق فقط."],
 atlas:["development","Web · Node · Python","Validate template adoption before promoting shared standards.","تأكيد اعتماد القوالب قبل ترقية المعايير المشتركة."]
 };
 const future={
 index:["Ratings, reviews, search, personal lists, favorites, episode and game progress, averages, rankings, statistics, activity, official imports, export and backups. Bilingual responsive PWA with themes, Atlas and Pulse.","تقييم ومراجعات وبحث ومكتبة ومفضلة وقوائم المكتمل والحالي والمخطط وتتبع الحلقات والألعاب والمتوسط والترتيب والإحصاءات والنشاط والاستيراد الرسمي والتصدير والنسخ الاحتياطي. تطبيق ثنائي اللغة والمظهر مع Atlas وPulse."],
 cinema:["Licensed streaming, PS5 compatibility study and lower storage cost.","بث من مصادر مصرح بها ودراسة توافق PS5 وتقليل تكلفة التخزين."],
 shield:["Account protection, permissions, trusted updates, backups and recovery.","حماية الحسابات والصلاحيات وسلامة التحديثات والنسخ والاستعادة."]};
 const phases=["فكرة","تخطيط","تطوير","ألفا","تجريبي","مرشح للإصدار","مستقر","صيانة","مؤرشف"];
 const phase=s=>tr(s,phases[WAS.stages.indexOf(s)]);
 const labels={release:["Release","إصدار"],test:["Test","اختبار"],fix:["Fix","إصلاح"],idea:["Idea","فكرة"],issue:["Issue","مشكلة"],phase:["Phase","مرحلة"],done:["Completed","منجز"]};
 const past=[
 ["gaming","fix","2026-12-15","Improved field borders, keyboard focus and narrow comparison controls","تحسين حدود الحقول والتركيز بلوحة المفاتيح والمقارنة على الشاشات الصغيرة",base+"/tree/archive/college-v1"],
 ["center","done",null,"First bilingual launcher with encrypted local history","المشغّل الأول باللغتين وسجل محلي مشفّر",base+"/commit/c5149b9"],
 ["center","done",null,"Added verified, resumable download tools","إضافة أدوات للتحقق من التحميل واستئنافه",base+"/commit/38f7874"],
 ["center","fix",null,"Fallback to site metadata on GitHub API errors","قراءة بيانات الموقع عند تعذّر الوصول لواجهة GitHub",base+"/commit/a152dd0"],
 ["study","release",null,"Nawa 1.0.0 · offline shell with local PDF rendering","نواة 1.0.0 · تطبيق دون اتصال وعرض ملفات PDF محليًا","https://github.com/WAS77WAS/New-WAS-Study/commits/main/"],
 ["atlas","done",null,"Shared appearance, localization and PWA templates","قوالب تطبيقات الويب والمظهر واللغات المشتركة"],
 ["pulse","done",null,"Scoped web updates and desktop adapter contracts","تحديثات ويب مستقلة وعقود تكامل برامج سطح المكتب"],
 ["study","release","2026-12-30","Nawa 1.1.0 · Pulse and study tools","نواة 1.1.0 · نظام التحديث وأدوات الدراسة","https://github.com/WAS77WAS/New-WAS-Study/commits/main/"],
 ["study","fix","2026-12-30","1.1.1 · migrate cached versions on safe navigation","1.1.1 · ترحيل النسخ المحفوظة عند التنقل الآمن","https://github.com/WAS77WAS/New-WAS-Study/commits/main/"],
 ["study","release","2026-12-30","1.1.2 · automatic updates and local history","1.1.2 · تحديث تلقائي وسجل محلي","https://github.com/WAS77WAS/New-WAS-Study/commits/main/"],
 ["editor","release","2026-12-29","Private RC7 · Windows x64, unsigned","مرشح الإصدار السابع · ويندوز 64 بت، غير موقّع"],
 ["atlas","test","2026-12-31","Generated PWA upgrade gate passed","نجح فحص ترقية نموذج تطبيق الويب"],
 ["pulse","test","2026-12-31","Successive upgrades verified on both launch paths","اختبار تحديثين متتاليين على مساري التشغيل",base+"/actions/runs/52879838196"],
 ["gaming","done","2026-12-15","275 products and comparison engine","275 منتجاً ومحرك المقارنة",base+"/tree/archive/college-v1"],
 ["center","test","2026-12-30","Launcher checks passed","نجحت فحوص المشغّل",base+"/actions/runs/52677999347"],
 ["center","fix","2026-12-30","Offline feed fallback verified","التحقق من قراءة السجل المحلي دون شبكة",base+"/commit/932fae2"],
 ["study","done",null,"Nawa 1.2.0 · PDF import, exams and trophies listed in registry","نواة 1.2.0 · استيراد الملفات والاختبارات والجوائز موثقة في السجل",base+"/commit/c5f8358"],
 ["pulse","done",null,"Scoped Nawa web launch","فتح نواة عبر مسار التحديث المخصص",base+"/commit/d11b737"]];
 const records=new Map(),health=new Map();
 const eventRows=()=>[...past,...rows().map(r=>[r.project,"release",r.date.slice(0,10),r.version+" · "+r.notes[0],r.version+" · "+r.notes[1],r.files[0].url.split("/download/")[0]]),
 ...Array.from(records.values()).flatMap(m=>m.events.map(x=>[m.id,x.type,x.date,...x.text,projects.find(p=>p.id===m.id).repository]))]
 .sort((a,b)=>(b[2]||"").localeCompare(a[2]||""));
 const eventHTML=([id,type,date,en,ar,url])=>`<div class="event" data-id="${id}" data-type="${type}" data-day="${date||""}"><small>${date||unknown()} · ${L(labels[type])} · ${esc(projects.find(p=>p.id===id).name)}</small><p>${esc(tr(en,ar))} ${url?link(url,tr("Source","الدليل")):""}</p></div>`;
 const select=(id,values)=>`<select id="${id}" aria-label="${values[0][1]}">${values.map(([k,v])=>`<option value="${k}">${esc(v)}</option>`).join("")}</select>`;
 function hub(){
   const list=f=>projects.filter(p=>!!p.future===f).map(p=>`<a class="line" href="?project=${p.slug}">${mark(p)}<span><b>${esc(full(p))}</b>${note(f?tr("Development has not started","لم يبدأ التطوير"):L(meta[p.id]?.slice(2,4)||p.status))}</span> ↗</a>`).join("");
   return note(tr("Priorities and blockers · Open a project for its evidence.","الأولويات والعوائق · افتح المشروع لمراجعة الأدلة."))+list(false)+heading(tr("Future ideas","أفكار مستقبلية"),list(true))+
     heading(tr("Activity","سجل النشاط"),`<div class="filters2">${select("which",[["",tr("All projects","جميع المشاريع")],...projects.map(p=>[p.id,p.name])])}${select("kind2",[["",tr("All activities","كل الأنشطة")],...Object.entries(labels).map(([k,v])=>[k,L(v)])])}<input type="date" id="day" aria-label="${tr("Date","التاريخ")}"></div><div id="events">${eventRows().map(eventHTML).join("")}</div>`);
 }
 function project(p){
   const m=records.get(p.id),id=p.id,metaRow=meta[id]||["development","—",...p.status];
   const intro=`<article class="panel">${favorite(p)}${mark(p)}<h1>${esc(full(p))}</h1>${note(esc(L(p.about)))}`;
   if(p.future&&p.brief)return intro+note(esc(L(p.status))+" · Developed by WAS77WAS")+p.brief.map(([title,body])=>detail(esc(L(title)),note(esc(L(body))))).join("")+"</article>";
   if(p.future)return intro+note(tr("Idea · Development has not started","فكرة · لم يبدأ التطوير"))+heading(tr("Proposed features","الوظائف المقترحة"),L(future[id]||p.features))+"</article>";
   const rel=rows().filter(r=>r.project===id),v=rel[0],empty=note(tr("No verified records yet.","لا توجد سجلات موثقة بعد."));
   const next=esc(L(metaRow.slice(2,4))),pct=m?WAS.progress(m):[null,null];
   const verified=m?.tests?.filter(x=>x&&["pass","fail"].includes(x.result)&&typeof x.evidence==="string"&&x.evidence.startsWith("https://"));
   const readiness=k=>m?.gates?.[k]===true?tr("Verified","متحقق"):m?.gates?.[k]===false?tr("Pending","بانتظار التحقق"):null;
   const values=[["Last update","آخر تحديث",eventRows().find(x=>x[0]===id&&x[2])?.[2]],["Reported test pass rate","اجتياز الاختبارات الموثقة",verified?.length?Math.floor(100*verified.filter(x=>x.result==="pass").length/verified.length)+"%":null],["Deployment readiness","جاهزية النشر",readiness("deployment")],["Real use","جاهزية الاستخدام الفعلي",readiness("devices")],["Current","الحالي",v?.version||p.version],["Shared systems","الأنظمة المشتركة",({center:"Atlas · Pulse",study:"Atlas · Pulse",pulse:"Atlas",atlas:"Pulse"})[id]],["Previous","السابق",rel[1]?.version],["Stable","المستقر",id==="center"?p.version:rel.find(r=>r.channel==="stable")?.version],["Beta","التجريبي",rel.find(r=>r.channel==="beta")?.version],["Release date","تاريخ الإصدار",v?.date.slice(0,10)],["Implementation","التنفيذ",pct[0]===null?null:pct[0]+"%"],["Tested scope","نطاق المتطلبات المختبرة",pct[1]===null?null:pct[1]+"%"],["Stability","الاستقرار",phase(m?WAS.stage(m):metaRow[0])],["Availability","التوفر",L(p.status)]];
   const ev=types=>eventRows().filter(r=>r[0]===id&&types.includes(r[1])).map(eventHTML).join("")||empty;
   const changes=GZ.read("sync2.progress."+id);
   const history=Array.isArray(changes)?changes.filter(x=>Array.isArray(x?.metrics)).map(x=>note(esc(new Date(x.date).toLocaleDateString())+" · "+esc(x.metrics.join("% / "))+"% · "+esc(x.count)+tr(" requirements"," متطلبات"))).join(""):"";
   const tasks=(m?.requirements||[]).filter(x=>x.state==="working").map(x=>note(esc(L(x.text))+" · "+tr(x.state,["مخطط","جارٍ","منفذ","مختبر","متحقق"][WAS.states.indexOf(x.state)]))).join("");
   return intro+note(phase(m?WAS.stage(m):metaRow[0])+" · "+metaRow[1])+launch(p)+pill(p)+
    `<p data-health="${id}"></p><div class="filters2"><input id="inside" type="search" placeholder="${tr("Search details","بحث في التفاصيل")}">${select("topic",[["",tr("All sections","كل الأقسام")],["done",tr("Achievements","الإنجازات")],["task",tr("Tasks","المهام")]])}<button data-fold="1">${tr("Expand all","فتح الكل")}</button><button data-fold="0">${tr("Collapse all","طي الكل")}</button></div><div id="sections">`+
    detail(tr("Next step","الخطوة التالية"),note(next))+
    detail(tr("Progress & versions","التقدم والإصدارات"),history+values.map(([a,b,c])=>note(tr(a,b)+" · "+esc(c||unknown()))).join("")+note(tr("Percentages require a complete approved weighted scope. Availability does not prove stability.","تتطلب النسب متطلبات معتمدة وموزونة بالكامل. التوفر لا يثبت الاستقرار.")))+
    detail(tr("Completed & tests","الإنجازات والاختبارات"),ev(["done","test","release"]))+
    detail(tr("In progress","قيد التنفيذ"),tasks||empty)+detail(tr("Remaining","المتبقي"),(m?.requirements||[]).filter(x=>x.state==="planned").map(x=>note(esc(L(x.text)))).join("")+note(next)+note(esc(L(metaRow.slice(4).length?metaRow.slice(4):[ "Review open quality checks.","مراجعة شروط الجودة المفتوحة."]))))+
    detail(tr("Known issues","مشكلات معروفة"),note(next)+ev(["issue"]))+detail(tr("Fixed issues","إصلاحات سابقة"),ev(["fix"]))+
    detail(tr("Ideas","أفكار"),ev(["idea"]))+detail(tr("Roadmap","خارطة الطريق"),WAS.stages.map(phase).join(" · ")+ev(["phase"]))+
    detail(tr("Guide & requirements","الاستخدام والمتطلبات"),note(L(p.needs||p.status))+note(L(p.guide))+note(L(p.faq)))+
    detail(tr("Downloads & versions","التحميل والإصدارات"),historyList(p))+
    detail(tr("Technical details","تفاصيل تقنية"),note(L(p.features))+(id==="atlas"?note("Pulse 0.2.0 · Localization 0.2.1 · Design 0.2.0 · Web / PWA / API / Windows / AI"):"")+(p.repository?link(p.repository,tr("Public source","المصدر العام")):""))+
    detail(tr("Support","الدعم"),supportLinks(p))+"</div></article>";
 }
 document.addEventListener("click",e=>{if(e.target.dataset.fold)document.querySelectorAll("#sections details").forEach(d=>d.open=e.target.dataset.fold==="1")});
 document.addEventListener("input",()=>{
   const val=id=>document.getElementById(id)?.value||"";
   document.querySelectorAll(".event").forEach(x=>x.hidden=["which","kind2","day"].some((k,i)=>val(k)&&val(k)!==x.dataset[["id","type","day"][i]]));
   document.querySelectorAll("#sections>details").forEach((d,i)=>{
     const q=val("inside").toLowerCase(),type=val("topic");
     d.hidden=!d.textContent.toLowerCase().includes(q)||(type==="done"&&i!==2)||(type==="task"&&![0,3,4,5].includes(i));
     if(q&&!d.hidden)d.open=true;
   });
 });
 return {hub,project,records,health};
};
