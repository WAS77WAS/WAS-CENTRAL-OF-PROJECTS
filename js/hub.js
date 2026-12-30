(() => {
  "use strict";
  const {state,icon,esc,params,projects} = GZ;
  if (params.has("gaming")) return;
  document.body.classList.add("hub");
  const tr=(en,ar)=>state.lang==="ar"?ar:en, L=pair=>tr(...pair);
  const link=(url,label,cls="")=>`<a class="${cls}" href="${esc(url)}">${label}</a>`;
  const q=(params.get("q")||"").trim().slice(0,80);
  const route=params.get("view")||"home";
  const current=projects.find(p=>p.id===params.get("project"));
  const sections={
    home:["My projects","مشاريعي"], downloads:["Downloads","التحميلات"], updates:["Updates","التحديثات"],
    support:["Support","الدعم"], notices:["Notifications","الإشعارات"], account:["Account","الحساب"]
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
  const projectLink=p=>"?project="+p.id;
  const card=p=>`<article class="project">${favorite(p)}
    <a href="${projectLink(p)}"><span class="mark">${icon(p.icon)}</span>
    <small>${L(p.status)}</small><h3 dir="auto">${esc(p.name)}</h3>${note(L(p.about))}</a></article>`;
  const grid=list=>`<div class="projectGrid">${list.map(card).join("")}</div>`;
  const brand=`<img src="images/logo.svg" width="36" height="36" alt=""><span dir="ltr">Game<b>Zone</b></span>`;
  GZ.renderHeader=()=>{
    document.querySelector("#top").innerHTML=`<div class="wrap bar">
      ${link("index.html",brand,"logo")}<nav>${Object.keys(sections).slice(0,4).map(nav).join("")}</nav>
      <div class="preferences">${nav("notices")}${nav("account")}
      <button data-act="lang" aria-label="${GZ.t("langSwitchLabel")}">${tr("عربي","EN")}</button>
      <button data-act="theme" aria-label="${GZ.t(state.theme==="dark"?"themeLight":"themeDark")}">${icon(state.theme==="dark"?"sun":"moon")}</button></div>
      </div>`;
  };
  const shortcuts=()=>`<div class="quick">${link("index.html?gaming",icon("grid")+" Gaming")}
    ${link("games.html",tr("Game library","مكتبة الألعاب"))}${link("compare.html",tr("Compare","المقارنة"))}
    ${link("accessories.html",tr("PC hardware","قطع الكمبيوتر"))}${link("cart.html#saved",tr("Wishlist","قائمة الأمنيات"))}</div>`;
  GZ.renderFooter=()=>document.querySelector("footer").innerHTML=`<div class="wrap">${shortcuts()}<p dir="ltr">GameZone — Powered by WAS77WAS</p></div>`;
  const original=GZ.pages.index.render;
  function home(){
    const pinned=projects.filter(p=>values("projects").includes(p.id));
    return `<div class="launch"><div class="emblem" aria-hidden="true"></div>
      <div class="overline" dir="ltr">POWERED BY WAS77WAS</div><h1 dir="ltr">Game<span>Zone</span></h1>
      <p>${tr("Your apps, games and updates in one place.","تطبيقاتك وألعابك وتحديثاتك في مكان واحد.")}</p>
      <div class="finder">${icon("search")}<input id="global" type="search" maxlength="80" aria-label="${tr("Search","بحث")}" placeholder="${tr("Search apps, games and hardware","ابحث عن تطبيق أو لعبة أو جهاز")}">
      <button id="go">${tr("Search","بحث")}</button></div></div>`+shortcuts()+
      (pinned.length?heading(tr("Favorites","المفضلة"),grid(pinned)):"")+
      heading(L(sections.home),grid(projects.filter(p=>!p.future)))+
      heading(tr("Latest updates","آخر التحديثات"),news(false))+
      heading(tr("Coming projects","مشاريع مستقبلية"),grid(projects.filter(p=>p.future)))+
      detail(tr("How do favorites work?","كيف تعمل المفضلة؟"),note(tr("Use the star to pin projects on this browser. Your game wishlist stays separate.","استخدم النجمة لتثبيت المشاريع على هذا المتصفح. تبقى قائمة أمنيات المتجر مستقلة.")));
  }
  function search(main){
    original(main);
    const match=s=>s.toLowerCase().includes(q.toLowerCase());
    const apps=projects.filter(p=>match([p.name,...p.about,...p.features].join(" ")));
    const services=Object.keys(sections).filter(k=>match(sections[k].join(" ")));
    if(apps.length||services.length){
      main.querySelector(".empty")?.remove();
      main.querySelector("#search").insertAdjacentHTML("afterend",grid(apps)+'<div class="quick">'+services.map(nav).join("")+'</div>');
    }
    main.insertAdjacentHTML("afterbegin",note(tr("Store prices and inventory are simulated.","أسعار المتجر والمخزون تجريبية.")));
  }
  function project(p){
    const latest=releases.find(r=>r.project===p.id);
    const unknown=tr("Not published","غير معلن");
    return `<article class="panel">${favorite(p)}<span class="mark">${icon(p.icon)}</span>
      <h1 dir="auto">${esc(p.name)}</h1>${note(L(p.about))}
      <p>${L(p.status)} · ${tr("Version","الإصدار")} ${latest?.version||unknown}</p>
      ${p.url?link(p.url,tr("Open","فتح"),"action"):""}
      ${latest?link("?view=downloads&project="+p.id,tr("Download","تحميل"),"action"):""}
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
      projects.map(p=>detail(p.name,note(L(p.guide))+note(L(p.faq))+supportLinks(p))).join("")+
      heading(tr("Known issues","مشكلات معروفة"),note(tr("Missing favorites? Use the same browser and site address and allow local storage. If a service is offline, open installed apps directly.","اختفت المفضلة؟ استخدم المتصفح وعنوان الموقع نفسيهما واسمح بالتخزين المحلي. عند تعطل خدمة افتح التطبيقات المثبتة مباشرة.")))+
      link("https://github.com/WAS77WAS/GameZone/issues",tr("Track public reports","متابعة البلاغات العامة"),"action");
  }
  const types={release:["Release","إصدار"],critical:["Important update","تحديث مهم"],fix:["Fix","إصلاح"],launch:["Launch","إطلاق"],outage:["Outage","توقف"],announcement:["Announcement","إعلان"]};
  const checked=k=>!values("muted").includes(k);
  function notices(){
    return news(true)+heading(tr("Show in this browser","إظهار في هذا المتصفح"),Object.entries(types).map(([k,v])=>`<label><input type="checkbox" data-kind="${k}" ${checked(k)?"checked":""}> ${L(v)}</label>`).join(""));
  }
  function account(){
    return note(tr("Guest · Language, theme, favorites and notification settings are saved in this browser.","زائر · تُحفظ اللغة والمظهر والمفضلة وإعدادات الإشعارات في هذا المتصفح."))+
      grid(projects.filter(p=>values("projects").includes(p.id)))+
      link("?view=notices",L(sections.notices),"action")+'<div id="session"></div>';
  }
  const views={home,downloads,updates,support,notices,account};
  function render(main){
    const key=Object.hasOwn(views,route)?route:"home";
    document.title=(current?.name||L(sections[key]))+" | GameZone — Powered by WAS77WAS";
    if(q)return search(main);
    main.innerHTML=current&&key==="home"?project(current):key==="home"?home():
      `<h1>${L(sections[key])}</h1><div class="panel">${views[key]()}</div>`;
  }
  GZ.pages.index={render};
  function toggle(key,value){
    const set=new Set(values(key));
    if(set.has(value))set.delete(value);else set.add(value);
    GZ.save(key,[...set]);
    render(document.querySelector("main"));
  }
  document.addEventListener("click",e=>{
    const b=e.target.closest("button");
    if(!b)return;
    if(b.dataset.pin)toggle("projects",b.dataset.pin);
    if(b.id==="go"){
      const term=document.querySelector("#global").value.trim();
      if(term)location.href="?q="+encodeURIComponent(term);
    }
    if(b.id==="check")refresh(true);
  });
  document.addEventListener("change",e=>{
    if(e.target.dataset.kind)toggle("muted",e.target.dataset.kind);
  });
  let releases=[];
  function news(){return nav("updates")}
  function downloads(){return nav("updates")}
  function updates(){return ""}
  function historyList(){return ""}
})();
