# Sezgi: Akıllı Klinik

Web Tasarımının Temelleri dersi final projesi. Kurgusal bir akıllı kliniğin Türkçe ve İngilizce tanıtım sitesi.

**Canlı site:** _(Vercel'e yüklenince eklenecek)_

## Tasarım

Arayüz tasarımı: [Aesthetic Clinic Website Design](https://www.figma.com/community/file/1691572832120044490), Sara Ranjbar, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Fotoğraflar da bu dosyadandır; kırpıldı ve WebP'ye çevrildi. Kod, metinler, logo, analiz çizimleri ve 3D klinik bu proje için hazırlandı; hazır site şablonu kullanılmadı.

Tasarımdan bilerek ayrılan yerler: önce/sonra hasta fotoğraflarının yerinde analiz katmanını gösteren kaydırıcı, hasta yorumlarının yerinde kurgusal örnek senaryolar var. "Kliniği gez" sayfası, dil seçimi ve 404 sayfası tasarımda yoktu, aynı stille eklendi.

## Teknolojiler

- Next.js (App Router), React, TypeScript
- Tailwind CSS
- Three.js ("Kliniği gez" sayfasındaki 3D klinik)
- Playfair Display, Marcellus ve Inter yazı tipleri (Fontsource), Lucide ikonları
- Geliştirmede yapay zekâ desteği: Claude

## Kurulum

Node.js 20.9 veya üstü gerekir.

```bash
npm install
npm run dev
```

Site http://localhost:3000 adresinde açılır. Yayın derlemesi için `npm run build`, ardından `npm start`.

Vercel dışında ya da kendi alan adınla yayınlarsan `NEXT_PUBLIC_SITE_URL` değişkenine site adresini yaz (örnek: `https://sezgi.example`). Vercel adresi kendiliğinden bulunur.

## 3D klinik turu

`/tr/tour` sayfasında kaydırdıkça bir hasta altı odayı gezer. Dışarıdan 3D model kullanılmadı; bina, eşyalar ve kişiler Three.js ile kodda kuruldu.

- `scene/stops.ts`: odaların yeri, hastanın yolu, kamera açıları
- `scene/kit.ts`: renkler, parçaları tek modele birleştiren `Builder`, ekran çizen `Screen`
- `scene/building.ts`, `furnish.ts`, `person.ts`: bina, oda eşyaları ve sistemleri, kişiler
- `scene/index.ts`: ışık, kamera ve kaydırmaya bağlı hareket
- `ClinicTour.tsx`: kartlar, butonlar ve canlı durum

3D kod yalnızca bu sayfada iner. WebGL açılmazsa yerinde bir görsel kalır; hareketi azalt tercihi açıksa kamera kaymadan geçer.

## Klasörler

| Yer | İçerik |
|---|---|
| `app/globals.css` | Stil rehberi: renk, font, boşluk ve köşe değerleri |
| `app/[lang]/` | Sayfalar (`/tr` ve `/en`) ve 404 |
| `components/ui/` | Buton, logo, başlık gibi tekrar kullanılan parçalar |
| `components/home/`, `components/sections/` | Ana sayfa bölümleri ve birden çok sayfada kullanılanlar |
| `components/tour/` | 3D klinik turu |
| `components/forms/`, `lib/form.ts` | İletişim ve randevu formu, doğrulama kuralları |
| `app/api/form/` | Formun sunucu tarafındaki denetimi (veri kaydedilmez) |
| `dictionaries/` | Türkçe ve İngilizce metinler |
| `lib/site.ts` | Marka adı, menü ve iletişim bilgileri |
| `lib/services.ts` | Hizmetlerin görselleri ve hekimleri |
| `lib/seo.ts`, `app/sitemap.ts`, `app/robots.ts`, `app/llms.txt/` | Arama motoru ve yapay zekâ arama dosyaları |
| `proxy.ts` | Tarayıcı diline göre yönlendirme |
