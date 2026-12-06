# راهنمای اجرای SourceWise — از صفر

## ۱. این پروژه چیست؟

SourceWise یک سیستم **Product Sourcing & Price Comparison** است که با MERN ساخته شده:

- **MongoDB:** نگهداری معلومات محصولات، Supplierها و Quotationها
- **Express + Node.js:** API، Login، محاسبات، تولید Excel و تحلیل کمکی
- **React:** داشبورد و فورم‌ها

این پروژه سیستم فروش آنلاین با پرداخت مشتری نیست؛ یک سیستم **تحقیق تدارکاتی و مقایسه پیشنهادهای تأمین‌کنندگان** است.

## ۲. پیش‌نیازها

- Node.js نسخه 20.19 یا بالاتر (ترجیحاً Node 22)
- npm
- MongoDB 7 یا MongoDB Atlas
- VS Code
- اتصال انترنت برای نخستین `npm install` (اجرای داخلی بعد از نصب به انترنت نیاز ندارد؛ قابلیت AI آنلاین مستثنی است)

## ۳. مراحل نصب

در فولدر پروژه Terminal باز کنید:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

اگر Windows دارید، می‌توانید فایل‌های `.env.example` را در File Explorer کپی کرده و نام آن‌ها را `.env` بگذارید. سپس فایل `server/.env` را باز کنید و این سه مقدار را واقعی تنظیم کنید:

- `ADMIN_EMAIL` — ایمیلی که برای ورود خودتان استفاده می‌کنید
- `ADMIN_PASSWORD` — رمز قوی حداقل ۱۲ کاراکتر، بدون متن `REPLACE_WITH`
- `JWT_SECRET` — متن تصادفی امن، حداقل ۳۲ کاراکتر

تولید Secret در Terminal:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

اگر MongoDB محلی روی Port 27017 دارید نیازی به Docker نیست. در غیر آن:

```bash
docker compose up -d mongodb
```

سپس در فولدر اصلی:

```bash
npm run install:all
npm run dev
```

در Browser آدرس `http://localhost:5173` را باز کنید. با ایمیل و رمزی که در `.env` تعیین کرده‌اید وارد شوید.

## ۴. تمرین سناریوی عملی

۱. یک محصول وارد کنید: Business Laptop با Quantity برابر 10 و Requirements مشخص.

۲. دو Supplier واقعی را از وبسایت‌های معتبر پیدا کنید. **به‌جای اختراع قیمت، با Supplier تماس بگیرید یا آدرس Public Listing و تاریخ مشاهده را ثبت کنید.**

۳. از صفحه Quotations قیمت واحد، Shipping و سایر مصارف، مدت تحویل، وضعیت موجودی و سند Source را ثبت کنید.

۴. ابتدا وضعیت Verification را `Unverified` بگذارید؛ بعد از بررسی واقعی مدارک در صورت مناسب بودن `Manually checked` را انتخاب کرده و توضیح بدهید چه موردی را بررسی کردید.

۵. از صفحه `Compare & reports` قیمت نهایی، Lead Time و Score را ببینید و گزارش Excel دریافت کنید.

۶. در صورت تمایل OpenAI API key را فقط در **server/.env** وارد کنید تا تحلیل AI فعال شود. بدون API key نیز Rule-Based Analysis کار می‌کند.

## ۵. محاسبه قیمت تمام‌شده

```text
Total Landed Cost = (Unit Price × Required Quantity) + Shipping + Tax + Other Costs
```

مثال آموزشی: Unit Price = 500 USD، Quantity = 10، Shipping = 150، Tax = 80، Other = 20:

`5,000 + 150 + 80 + 20 = 5,250 USD`

این عدد قیمت **تخمینی براساس ورودی کاربر** است و ممکن است مصارف اضافی در معامله واقعی وجود داشته باشد.

## ۶. معلومات واقعی و غیرواقعی

سیستم Supplier و قیمت واقعی را خودکار پیدا نمی‌کند. **همه قیمت‌ها باید توسط کاربر وارد شوند.** اگر دستور `seed:demo` را اجرا کنید، معلومات تخیلی با علامت `DEMO` اضافه می‌شوند، و هرگز نباید در معامله واقعی استفاده شوند.

## ۷. تست و Build

```bash
npm test
npm run build
```

وقتی در Windows دستور `cp` کار نکرد، از File Explorer یا PowerShell `Copy-Item` استفاده کنید.

## ۸. معرفی در Presentation

«من یک سیستم MERN برای مدیریت Product Sourcing و مقایسه Quotationها ایجاد کرده‌ام. کاربر می‌تواند Requirements، Supplierها و قیمت‌ها را ثبت کند؛ سیستم Landed Cost را محاسبه کرده و گزارش Excel و تحلیل کمکی ارائه می‌کند. در این نسخه قیمت‌ها به‌صورت دستی از منابع واقعی ثبت می‌شوند و سیستم آن‌ها را به شکل مستقل تصدیق نمی‌کند.»
