# Toshkent ochiq shahar: iPhone ilovasi

O'yin fayllari `web` papkasida, ilova qobig'i `Ilova` papkasida. Hammasi ilova ichida turadi, o'ynash uchun internet kerak emas.
iOS 15 va undan yangi iPhone hamda iPad'da ishlashga mo'ljallangan, faqat gorizontal ekran.

**Halol eslatma:** bu loyiha Mac'siz muhitda tayyorlandi. O'yinning o'zi brauzerda sinalgan, lekin Swift qobig'i Xcode'da hali yig'ilmagan va iPhone'da sinalmagan. Birinchi yig'ishda xato chiqsa, xato matnini Claude'ga yuboring.

## 1-yo'l. Mac'siz, bepul: o'z iPhone'ingizga qo'yish

1. github.com da hisob oching va yangi **private** repozitoriy yarating.
2. Shu papkaning ichidagi hamma narsani (`.github` papkasi bilan) repozitoriyga yuklang. Eng osoni GitHub Desktop dasturi; brauzerda bir martada 100 tagacha fayl yuklanadi, shuning uchun `web/mash` papkasini alohida yuklang. Claude'ga GitHub hisobingizni ulasangiz, yuklash va yig'ishni uning o'zi qila oladi.
3. **Actions → iOS → Run workflow** tugmasini bosing. 5-15 daqiqada `ToshkentShahri-imzosiz` fayli tayyor bo'ladi, uni yuklab oling.
4. Kompyuterda (Windows ham bo'ladi) Sideloadly yoki AltStore orqali shu `.ipa` faylni o'z Apple hisobingiz bilan iPhone'ga qo'ying.

Bepul Apple hisobida ilova 7 kun ishlaydi, keyin qayta qo'yiladi. Bu yo'l faqat o'zingiz uchun, boshqalarga tarqatib bo'lmaydi.

## 2-yo'l. Mac bilan

1. `ToshkentShahri.xcodeproj` ni Xcode 26 yoki yangirog'ida oching.
2. **Signing & Capabilities** bo'limida o'z jamoangizni (Team) tanlang va **Bundle Identifier** ni o'zingizniki qilib o'zgartiring, masalan `uz.ismingiz.toshkent`.
3. iPhone'ni ulang va ▶ tugmasini bosing.

## 3-yo'l. Hammaga: TestFlight va App Store

Apple Developer Program a'zoligi kerak: yiliga 99 AQSH dollari. Keyin:

1. App Store Connect'da yangi ilova oching (Bundle ID yuqoridagi bilan bir xil bo'lsin).
2. **Users and Access → Integrations → App Store Connect API** da *Admin* huquqli kalit yarating.
3. GitHub repozitoriysida **Settings → Secrets and variables → Actions**:
   - Secrets: `APPLE_TEAM_ID`, `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8` (`.p8` faylning to'liq matni)
   - Variables: `BUNDLE_ID`
4. **Run workflow** da "TestFlight" belgisini yoqing.

Bu kalitlarni faqat GitHub'ning Secrets bo'limiga o'zingiz kiriting, hech kimga, jumladan Claude'ga ham yubormang.

Matnlar va tekshiruv ro'yxati: `hujjatlar/APP-STORE.md`. Maxfiylik sahifasi: `hujjatlar/maxfiylik.html` (uni biror saytga qo'yib, havolasini App Store Connect'ga yozasiz).

## O'yinni yangilash

Yangi versiyada faqat `web` papkasi almashadi. Har safar App Store'ga yuborishdan oldin versiya raqamini oshiring (`MARKETING_VERSION`).
