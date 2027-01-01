# WAS — Center of Projects

**Developed by WAS77WAS** · [Open WAS](https://was77was.github.io/WAS-CENTRAL-OF-PROJECTS/) · [Project links](ACCESS.md) · [Achievements](https://was77was.github.io/WAS-CENTRAL-OF-PROJECTS/?view=achievements) · [Pulse](https://was77was.github.io/WAS-CENTRAL-OF-PROJECTS/pulse/)

افتح الرابط عبر HTTPS ثم اختر تثبيت التطبيق أو الإضافة إلى الشاشة الرئيسية إذا أتاح المتصفح ذلك. أغلق جميع النوافذ القديمة لتفعيل التحديث. لا تمسح بيانات الموقع. تبقى المشاريع مستقلة وتُفتح نواة على عنوانها الحالي. لإضافة مشروع راجع [دليل التسجيل](PROJECT-REGISTRY.md).

## GameZone foundation

## التشغيل

افتح index.html للمعاينة المحلية. لتجربة التحديثات والتخزين دون اتصال استخدم خادم ملفات محلياً، مثلاً `python -m http.server 8000 --bind 127.0.0.1` ثم افتح http://127.0.0.1:8000/. لا تضع ملفات خاصة في مجلد التقديم.

حُفظت [نسخة الجامعة](https://github.com/WAS77WAS/WAS-CENTRAL-OF-PROJECTS/tree/archive/college-v1) بتاريخها. يستخدم المتجر الأصلي 275 منتجاً، منها 75 لعبة. الأسعار والمخزون والسلة والطلبات لأغراض تجريبية. لا توجد مدفوعات. بيانات المواصفات موثقة بدرجات متفاوتة في صفحات المنتجات.

## Development

Start with [AGENTS](AGENTS.md), [architecture](ARCHITECTURE.md), [registry](PROJECT-REGISTRY.md), [update contract](UPDATE-STANDARD.md) and [tests](TESTING.md). Review [security](SECURITY.md), [privacy](PRIVACY.md), [costs](HOSTING-COSTS.md), [roadmap](ROADMAP.md) and [changes](CHANGELOG.md).

[2.0.0 Stable · Maintenance](MAINTENANCE.md) · [Candidate history](CENTER-2.md)

## 2027-01-01 · 2.0.1-rc.1
Reopened account integration for owner review. Historical acceptance covers the previous release only. The hub compares public builds, keeps personal sync separate from service readiness, checks GitHub release metadata before linking catalog files, and filters common sensitive support fields. Private access and binary integrity require separate verification. Local contract and SQLite checks passed. Require green upgrade CI, live verification and two-device acceptance before stable.

## Distribution boundary
Only the allowlisted artifact built by node tools/package-public.mjs is for Pages. Do not serve this repository root as the public site. Existing archive and previously disclosed metadata are preserved. Legacy documentation describes prior versions.
