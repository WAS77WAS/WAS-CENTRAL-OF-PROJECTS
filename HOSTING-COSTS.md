# WAS · خيارات الدخول المجانية

حزمة التحويل الاختيارية تحتوي على 28 قاعدة مؤقتة وملفي HTML. لا يوجد حجز لاسم Cloudflare حتى الآن. [حدود Pages المجانية](https://developers.cloudflare.com/pages/platform/limits/) تشمل 500 عملية بناء في الشهر و20,000 ملف للموقع. [حد التحويلات](https://developers.cloudflare.com/pages/configuration/redirects/) هو 2,000 قاعدة ثابتة و100 ديناميكية. عند حجز اسم مستخدم مسبقاً قد [تضيف Cloudflare أحرفاً](https://developers.cloudflare.com/pages/get-started/direct-upload/). لا تتطلب هذه الحزمة قاعدة بيانات أو Workers. راجع [ACCESS.md](ACCESS.md).

# الاستضافة والتكلفة

لم تُشترَ خدمات أو نطاقات. يعاد استخدام رابط GitHub Pages الحالي والملفات العامة في GitHub Releases. لا يوجد اشتراك إضافي للمركز. لا يتضمن ذلك تكلفة اتصال المستخدم أو استهلاك باقات حساباته.

| الخيار | الحد المنشور | القرار |
|---|---|---|
| [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) | موقع منشور حتى 1 GB ونقل شهري مرن 100 GB | واجهة عامة وبيانات فقط. راجع شروط الاستخدام قبل أي نشاط تجاري |
| [GitHub Releases](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases) | كل ملف أصغر من 2 GiB | روابط مباشرة للحزم العامة. الحزمة الكاملة الحالية 1,989,984,105 بايت |
| [Workers Free](https://developers.cloudflare.com/workers/platform/limits/) | 100,000 طلب يومياً و10 ms وقت معالج للطلب | مرشح اختياري للهوية والتذاكر. تجنّب تمرير المثبتات |
| [D1](https://developers.cloudflare.com/d1/platform/pricing/) | حصص منفصلة للتخزين وقراءة وكتابة الصفوف | راقب الحصص واحذف الجلسات المنتهية وقلل الاحتفاظ. لم تُنشأ قاعدة سحابية |

ثبّت حدود الطلبات وراجع الحصص قبل الربط. عند بلوغ الحد عطّل العمليات الخلفية مع بقاء الواجهة المحلية. لا ترقّ الخطة تلقائياً.
