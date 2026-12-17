# MediQueue
موقع حجز وإدارة طابور العيادات. React + Vite، وExpress + MongoDB.

## المميزات
- المريض: حجز لنفس اليوم، متابعة الدور، إلغاء، سجل وتقييم، استعادة كلمة المرور.
- السكرتارية والدكتور: إدارة الطابور. الإدارة: لوحة الإدارة. شاشة دور عامة.

## التشغيل
المطلوب: Node.js 22 وداتا بيز MongoDB (مثل Atlas).

1. انسخ `server/.env.example` إلى `server/.env` و`.env.example` إلى `.env` واملأ القيم.
2. السيرفر: `cd server && npm install && npm start`
3. الموقع (terminal تاني): `npm install && npm run dev`

من غير `VITE_API_URL` الموقع بيشتغل ببيانات المتصفح فقط.

## النشر على Render
- New > Web Service واختار الـ repo.
- Build: `npm install && npm run build && cd server && npm install`
- Start: `node server/index.js`
- Variables: `MONGODB_URI`, `JWT_SECRET`, `VITE_API_URL` (رابط الموقع من غير / في الآخر), `STAFF_PASSWORD`, `TZ=Africa/Cairo`
- لإرسال كود الباسورد بالإيميل: `SMTP_USER`, `SMTP_PASS` (Gmail App Password). من غيرهم الكود بيظهر في log السيرفر.

## حدود النسخة
مشروع تعليمي: لا تُدخل بيانات مرضى حقيقية. تعديلين من الموظفين في نفس اللحظة ممكن واحد يغطي التاني.
