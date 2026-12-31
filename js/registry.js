// Keep storage IDs stable. Only approved public information belongs here.
GZ.projects = [
  {"id":"study",pulse:true,"slug":"nawa","name":"Nawa","role":["Smart Learning Platform","منصة التعلّم الذكي"],"icon":"bookmark","color":"#A78BFA","privacy":"public","repository":"https://github.com/WAS77WAS/New-WAS-Study","version":"1.2.0","feed":null,url:"https://was77was.github.io/New-WAS-Study/",status:["Study site available","موقع الدراسة متاح"],
   about:["Organize revision, quizzes and study progress.","نظّم المراجعة والاختبارات وتابع تقدّمك الدراسي."],
   features:["Local PDF import · Exam builder · Trophies","استيراد PDF محلي · منشئ اختبارات · إنجازات"],
   needs:["Web browser","متصفح ويب"],guide:["Open Nawa and add your own PDF. Slides are the only learning source. Use Install app on desktop or Add to Home Screen on mobile. Export a backup in Settings.","افتح نواة وأضف ملف PDF. السلايدات هي المصدر التعليمي الوحيد. اختر تثبيت التطبيق على الكمبيوتر أو الإضافة إلى الشاشة الرئيسية على الجوال. صدّر نسخة احتياطية من الإعدادات."],
   faq:["Does the hub read grades? No study records are imported.","هل يقرأ المركز الدرجات؟ لا يستورد أي سجلات دراسية."]},
  {"id":"editor","slug":"echo","name":"Echo","role":["AI Video Editor","محرّر فيديو بالذكاء الاصطناعي"],"icon":"bolt","color":"#ff987b","privacy":"public","repository":null,"version":"1.0.0-rc.7","feed":null,status:["Private release candidate","مرشح إصدار خاص"],
   about:["Smart editing for gameplay recordings and automated YouTube uploads.","مونتاج ذكي لتسجيلات الألعاب ورفع تلقائي إلى YouTube."],
   features:["Gameplay editing · YouTube workflow","تحرير التسجيلات · الرفع إلى يوتيوب"],
   guide:["Keep recordings on your device. No upload is needed here.","احتفظ بالتسجيلات على جهازك. لا حاجة لرفعها هنا."],
   faq:["Can I edit here? Editing runs separately from the hub.","هل أحرر من هنا؟ يعمل المحرر بشكل مستقل عن المركز."]},
  {"id":"translator","slug":"lingua","name":"Lingua","role":["AI Game Translator","مترجم ألعاب بالذكاء الاصطناعي"],"icon":"globe","color":"#64cffa","privacy":"public","repository":"https://github.com/WAS77WAS/WAS-Game-Translator","version":null,"feed":"api/v1/manifest.json",status:["Windows beta","تجريبي لويندوز"],
   about:["Translate game text into Arabic with local AI.","ترجم نصوص الألعاب إلى العربية بذكاء اصطناعي محلي."],
   features:["Screen text recognition · Local translation · Quality monitor","التعرف على نص الشاشة · ترجمة محلية · مراقبة الجودة"],
   needs:["Windows x64 with English OCR","ويندوز 64 بت مع التعرف الضوئي على النصوص الإنجليزية"],
   guide:["Install English OCR. Choose a package, verify it, then select the game text area. Model downloads need your consent.","ثبّت التعرف الضوئي الإنجليزي، واختر الحزمة وتحقق منها، ثم حدّد منطقة النص في اللعبة. يتطلب تنزيل النموذج موافقتك."],
   faq:["Does it work offline? Full Offline includes Qwen3 1.7B. Compatibility varies by game.","هل يعمل دون إنترنت؟ تشمل النسخة الكاملة نموذج Qwen3 1.7B. يختلف التوافق حسب اللعبة."]},
  {"id":"cinema","slug":"eclipse","name":"Eclipse","role":["Entertainment Hub","مركز الترفيه"],"icon":"list","color":"#ba9afa","privacy":"public","repository":null,"version":null,"feed":null,future:true,status:["Proposed","مقترح"],
   about:["Films, series and anime from authorized sources.","أفلام ومسلسلات وأنمي من مصادر مصرّح بها."],
   features:["Targeting PS5 and low storage usage","يستهدف PS5 وتقليل استهلاك التخزين"],
   guide:["Follow launch announcements for access instructions.","تابع إشعارات الإطلاق لمعرفة طريقة الوصول."],
   faq:["Is PS5 supported? This target is untested.","هل يدعم PS5؟ لم يُختبر هذا الهدف بعد."]},
  {"id":"shield","slug":"aegis","name":"Aegis","role":["Security & Protection","الأمان والحماية"],"icon":"shield","color":"#4adab7","privacy":"public","repository":null,"version":null,"feed":null,future:true,status:["Planned","مخطط له"],
   about:["Protection for apps, updates and user data.","حماية التطبيقات والتحديثات وبيانات المستخدم."],
   features:["Planned integrity checks and recovery","فحص السلامة والاسترجاع ضمن الخطة"],
   guide:["Keep system protection enabled and verify downloads before use.","أبقِ حماية النظام مفعّلة وتحقق من الملفات قبل الاستخدام."],
   faq:["Is Shield active? No protection service is running here.","هل الحماية نشطة؟ لا تعمل خدمة حماية هنا حالياً."]},
  {"id":"gaming","slug":"gamezone","name":"GameZone","role":["Gaming & Hardware Hub","مركز الألعاب والأجهزة"],"icon":"grid","color":"#ff5262","privacy":"public","repository":"https://github.com/WAS77WAS/WAS-CENTRAL-OF-PROJECTS","version":null,"feed":null,status:["Available","متاح"],url:"index.html?gaming",
   about:["Explore games, handhelds and PC hardware. Compare performance.","استكشف الألعاب والأجهزة المحمولة وقطع الكمبيوتر وقارن الأداء."],
   features:["Filters · Benchmarks · Wishlist · Demo store","فلاتر · اختبارات أداء · مفضلة · متجر تجريبي"],
   needs:["Browser with JavaScript","متصفح يدعم جافاسكربت"],
   guide:["Open a category, filter the list and select Compare on two or three similar items.","افتح تصنيفاً وصفّ النتائج واختر «قارن» لمنتجين أو ثلاثة من نفس الفئة."],
   faq:["Are prices live? Prices, stock and orders are simulated.","هل الأسعار مباشرة؟ الأسعار والمخزون والطلبات تجريبية."]},
  {"id":"pulse","slug":"pulse","name":"Pulse","role":["Universal Update System","نظام التحديثات الموحّد"],"icon":"chart","color":"#ffbe63","privacy":"public","repository":"https://github.com/WAS77WAS/WAS-CENTRAL-OF-PROJECTS","version":null,"feed":"api/v1/manifest.json",url:"?view=updates",status:["Atlas · Public feed","Atlas · سجل عام"],
   about:["Check available versions, release notes and packages.","تحقّق من الإصدارات المتاحة وتفاصيل التغييرات والحزم."],
   features:["Stable and beta channels · SHA256 · Release history","قنوات مستقرة وتجريبية · بصمات الملفات · سجل الإصدارات"],
   needs:["Browser and internet for new data","متصفح واتصال لجلب البيانات الجديدة"],
   guide:["Choose an app and channel, enter its version, then check for updates.","اختر التطبيق والقناة وأدخل إصدارك ثم افحص التحديثات."],
   faq:["Does Pulse install software? This page checks versions and links to downloads only.","هل يثبّت Pulse البرامج؟ تفحص الصفحة الإصدارات وتعرض روابط التحميل فقط."]}
];
for(const [id,name,role,about,icon] of [
 ["atlas","Atlas",["Shared Development Kit","المكتبات والقوالب المشتركة"],["Reusable project foundations. Pulse serves Nawa and WAS. Library adoption varies by project.","أساس مشترك للمشاريع. يستخدم نواة وWAS نظام Pulse ويختلف استخدام المكتبات الأخرى."],"grid"],
 ["center","WAS Center",["Center of Projects","مركز المشاريع"],["Open projects and track verified work in one place.","افتح المشاريع وتابع الأعمال الموثقة من مكان واحد."],"star"],
 ["index","Index",["Unified Entertainment Tracker · working title","متابعة الترفيه · اسم مؤقت"],["Unify ratings and progress for anime, films, series and games. Manga is proposed.","توحيد التقييمات والتقدم للأنمي والأفلام والمسلسلات والألعاب. المانجا اقتراح."],"list"]
]){
 const p={id,slug:id,name,role,about,icon,color:"#fe5265",privacy:"public",internal:true,future:id==="index",features:about,faq:about,guide:about,status:id==="index"?["Idea","فكرة"]:["In development","قيد التطوير"]};
 if(id==="center")Object.assign(p,{version:"2.0.0-rc.1",url:"./",repository:"https://github.com/WAS77WAS/WAS-CENTRAL-OF-PROJECTS"});
 GZ.projects.push(p);
}
GZ.projects.sort((a,b)=>["editor","study","translator","gaming","pulse","atlas","center","shield","cinema","index"].indexOf(a.id)-["editor","study","translator","gaming","pulse","atlas","center","shield","cinema","index"].indexOf(b.id));
