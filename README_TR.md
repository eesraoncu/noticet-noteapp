# NoteApp - Yapay Zekâ Destekli Akıllı Not Uygulaması

<p align="center">
  <img src="https://img.shields.io/badge/React_Native-0.81-61DAFB?style=for-the-badge&logo=react&logoColor=white" />
  <img src="https://img.shields.io/badge/Expo-54-000020?style=for-the-badge&logo=expo&logoColor=white" />
  <img src="https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=node.js&logoColor=white" />
  <img src="https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb&logoColor=white" />
  <img src="https://img.shields.io/badge/Google_Gemini-2.5_Flash-4285F4?style=for-the-badge&logo=google&logoColor=white" />
  <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
</p>

<p align="center">
  <a href="./README.md">Click here for English README</a>
</p>

---

## Genel Bakış

NoteApp, **React Native (Expo)** ile geliştirilmiş bir mobil uygulama ve **Node.js/Express** tabanlı bir backend API'den oluşan, yapay zekâ destekli bir not alma uygulamasıdır. **Google Gemini 2.5 Flash** modeli kullanılarak notların iyileştirilmesi, özetlenmesi ve akıllı etiketleme özellikleri sunulmaktadır. Uygulama; çevrimdışı destek, şifreli depolama, çoklu tema ve Markdown düzenleme gibi gelişmiş özellikler içermektedir.

---

## Özellikler

### Temel Özellikler
- **Not Oluşturma, Okuma, Güncelleme, Silme** — Gerçek zamanlı senkronizasyon
- **Markdown Editörü** — Canlı önizleme desteği
- **Tam Metin Arama** — Başlık, içerik ve etiketlerde arama
- **Etiketler ve Filtreler** — Etiket, favori ve sabitlenme durumuna göre filtreleme
- **Soft Delete ve Çöp Kutusu** — Silinen notları kurtarma veya kalıcı silme
- **Sabitlenmiş Notlar Widget'ı** — Önemli notlara hızlı erişim

### Yapay Zekâ Özellikleri (Google Gemini 2.5 Flash)
- **İyileştir** — Yazım, dilbilgisi ve noktalama hatalarını düzeltir, orijinal anlamını korur
- **Özetle** — Uzun notların kısa özetlerini oluşturur
- **Akıllı Etiketler** — Not içeriğinden otomatik etiket önerisi

### Güvenlik ve Gizlilik
- **JWT Kimlik Doğrulama** — 30 günlük token süresi
- **Şifre Hashleme** — bcrypt (12 tur)
- **Gizli Notlar** — PIN korumalı özel notlar
- **Şifreli Depolama** — Hassas veriler şifrelenerek saklanır
- **Güvenli Token Depolama** — Expo SecureStore ile kimlik bilgileri

### Kullanıcı Deneyimi
- **4 Tema** — Varsayılan (Pembe-Mor), Karanlık, Vintage (Sepia), Neon
- **Material Design 3** — React Native Paper ile modern arayüz
- **Çevrimdışı Destek** — Yerel önbellekleme ve senkronizasyon kuyruğu
- **Ekler** — Resim (galeri/kamera), belge, çizim
- **Çizim Tuvali** — Serbest el çizimi, kalem özelleştirme
- **Tanıtım Ekranı** — 3 slaytlı animasyonlu giriş
- **Yerel Bildirimler** — Hatırlatma ve uyarılar

### Kimlik Doğrulama
- **E-posta/Şifre** — Geleneksel kimlik doğrulama
- **Google ile Giriş** — Firebase entegrasyonu (hazır)
- **Apple ile Giriş** — iOS yerel kimlik doğrulama (hazır)

---

## Teknoloji Yığını

### Mobil Uygulama (Frontend)

| Teknoloji | Amaç |
|---|---|
| React Native 0.81 | Çoklu platform mobil framework |
| Expo 54 | Geliştirme platformu ve araçları |
| TypeScript 5.9 | Tip güvenli geliştirme |
| React Navigation | Yığın tabanlı navigasyon |
| React Native Paper | Material Design 3 UI bileşenleri |
| Axios | HTTP istemci (interceptor destekli) |
| Zustand | Hafif durum yönetimi |
| AsyncStorage | Yerel veri kalıcılığı |
| Expo SecureStore | Şifreli kimlik bilgisi depolama |
| Firebase Auth | Google/Apple ile giriş |
| Expo Image Picker | Kamera ve galeri erişimi |
| Expo Notifications | Yerel push bildirimleri |
| React Native Signature Canvas | Çizim özelliği |
| React Native Markdown Display | Markdown gösterimi |

### Backend (API Sunucusu)

| Teknoloji | Amaç |
|---|---|
| Node.js | JavaScript çalışma ortamı |
| Express 4.18 | Web framework |
| TypeScript 5.9 | Tip güvenli geliştirme |
| MongoDB | NoSQL veritabanı |
| Mongoose 9.1 | MongoDB için ODM |
| Google Generative AI SDK | Gemini 2.5 Flash entegrasyonu |
| JSON Web Token | Kimlik doğrulama |
| bcryptjs | Şifre hashleme |
| Zod 4.3 | İstek doğrulama |
| Swagger UI Express | İnteraktif API dokümantasyonu |
| dotenv | Ortam değişkeni yönetimi |
| tsx | TypeScript çalıştırma ve hot reload |

---

## Proje Yapısı

```
note-app-1/
├── backend/                          # Node.js/Express API sunucusu
│   ├── src/
│   │   ├── db/
│   │   │   └── connection.ts         # MongoDB bağlantı yöneticisi
│   │   ├── middleware/
│   │   │   └── auth.ts               # JWT kimlik doğrulama middleware'i
│   │   ├── models/
│   │   │   ├── Note.ts               # Not şeması ve modeli
│   │   │   └── User.ts               # Kullanıcı şeması ve modeli
│   │   ├── routes/
│   │   │   ├── ai.ts                 # AI endpoint'leri (iyileştir, özetle)
│   │   │   ├── auth.ts               # Auth endpoint'leri (kayıt, giriş)
│   │   │   └── notes.ts              # Not CRUD + AI iyileştirme
│   │   ├── services/
│   │   │   └── gemini.ts             # Gemini AI servis katmanı
│   │   ├── types/
│   │   │   └── express.d.ts          # TypeScript tip genişletmeleri
│   │   ├── openapi.ts                # OpenAPI/Swagger spesifikasyonu
│   │   ├── server.ts                 # Uygulama giriş noktası
│   │   └── validators.ts             # Zod doğrulama şemaları
│   ├── package.json
│   └── tsconfig.json
│
├── note-app-mobile/                   # React Native mobil uygulama
│   ├── src/
│   │   ├── data/                     # Veri katmanı
│   │   │   ├── api/                  # API istemcileri
│   │   │   ├── auth/                 # Firebase kimlik doğrulama
│   │   │   ├── config/               # Yapılandırma dosyaları
│   │   │   └── storage/              # Yerel depolama yöneticileri
│   │   ├── presentation/             # Sunum katmanı
│   │   │   ├── components/           # Yeniden kullanılabilir bileşenler
│   │   │   ├── navigation/           # Navigasyon yapısı
│   │   │   ├── screens/              # Uygulama ekranları
│   │   │   └── theme/                # Tema sistemi
│   │   ├── types/                    # Tip tanımları
│   │   └── utils/                    # Yardımcı fonksiyonlar
│   ├── App.tsx                       # Kök bileşen
│   ├── app.json                      # Expo yapılandırması
│   └── package.json
│
├── README.md                         # İngilizce dokümantasyon
└── README_TR.md                      # Türkçe dokümantasyon
```

---

## API Endpoint'leri

### Kimlik Doğrulama
| Metod | Endpoint | Auth | Açıklama |
|-------|----------|------|----------|
| `POST` | `/api/auth/register` | Hayır | Yeni kullanıcı kaydı |
| `POST` | `/api/auth/signin` | Hayır | Kimlik bilgileri ile giriş |
| `PUT` | `/api/auth/pin` | Hayır | Gizli notlar PIN güncelleme |

### Notlar
| Metod | Endpoint | Auth | Açıklama |
|-------|----------|------|----------|
| `GET` | `/api/notes` | Evet | Tüm notları listele (sayfalama, sıralama) |
| `GET` | `/api/notes/favorites` | Evet | Favori notları listele |
| `GET` | `/api/notes/trash` | Evet | Çöp kutusundaki notları listele |
| `GET` | `/api/notes/search?q=...` | Evet | Notlarda ara |
| `GET` | `/api/notes/:id` | Evet | Tek bir notu getir |
| `POST` | `/api/notes` | Evet | Yeni not oluştur |
| `PUT` | `/api/notes/:id` | Evet | Notu güncelle |
| `POST` | `/api/notes/:id/improve` | Evet | Notu AI ile iyileştir |
| `DELETE` | `/api/notes/:id` | Evet | Notu sil (soft/hard delete) |

### Yapay Zekâ
| Metod | Endpoint | Auth | Açıklama |
|-------|----------|------|----------|
| `POST` | `/api/ai/improve` | Hayır | İçeriği AI ile iyileştir |
| `POST` | `/api/ai/summarize` | Hayır | İçeriği AI ile özetle |

---

## Kurulum

### Ön Koşullar

- **Node.js** >= 18
- **npm** veya **yarn**
- **MongoDB** (Atlas veya yerel)
- **Expo CLI** (`npm install -g expo-cli`)
- **Google Gemini API Anahtarı** ([Buradan alın](https://aistudio.google.com/app/apikey))
- **Android Studio** / **Xcode** (emülatör için)

### 1. Repoyu Klonlayın

```bash
git clone https://github.com/your-username/note-app.git
cd note-app
```

### 2. Backend Kurulumu

```bash
cd backend
npm install
```

`.env` dosyası oluşturun:

```env
MONGODB_URI=mongodb+srv://<kullanıcı>:<şifre>@cluster.mongodb.net/noteapp
JWT_SECRET=gizli-anahtarınız
GEMINI_API_KEY=gemini-api-anahtarınız
PORT=4000
CORS_ORIGIN=*
```

Geliştirme sunucusunu başlatın:

```bash
npm run dev
```

API `http://localhost:4000` adresinde, Swagger dokümantasyonu ise `http://localhost:4000/api-docs` adresinde erişime hazır olacaktır.

### 3. Mobil Uygulama Kurulumu

```bash
cd note-app-mobile
npm install
```

`src/data/api/config.ts` dosyasında API URL'sini güncelleyin:
- **Android Emülatör:** `http://10.0.2.2:4000`
- **iOS Simülatör:** `http://localhost:4000`
- **Fiziksel Cihaz:** `http://<ip-adresiniz>:4000`

Uygulamayı başlatın:

```bash
npx expo start
```

---

## Mimari

```
┌─────────────────────────────────────────────────┐
│                 Mobil Uygulama                   │
│  ┌───────────┐  ┌──────────┐  ┌──────────────┐ │
│  │  Ekranlar │  │Bileşenler│  │  Navigasyon  │ │
│  │(UI Katmanı)│ │          │  │              │ │
│  └─────┬─────┘  └────┬─────┘  └──────────────┘ │
│        │              │                          │
│  ┌─────┴──────────────┴─────┐                   │
│  │      Veri Katmanı        │                   │
│  │  ┌─────┐ ┌───────┐      │                   │
│  │  │ API │ │Depolama│      │                   │
│  │  └──┬──┘ └───────┘      │                   │
│  └─────┼────────────────────┘                   │
└────────┼────────────────────────────────────────┘
         │ HTTPS (Axios)
┌────────┼────────────────────────────────────────┐
│        ▼      Backend API                        │
│  ┌──────────┐  ┌──────────┐  ┌───────────────┐ │
│  │ Route'lar│→ │Middleware │→ │  Doğrulayıcı  │ │
│  └────┬─────┘  └──────────┘  └───────────────┘ │
│       │                                          │
│  ┌────┴─────┐  ┌──────────┐  ┌───────────────┐ │
│  │ Servisler│  │  Modeller │→ │   MongoDB     │ │
│  │(Gemini AI)│ │(Mongoose) │  │   (Atlas)     │ │
│  └──────────┘  └──────────┘  └───────────────┘ │
└──────────────────────────────────────────────────┘
```

---

## Ortam Değişkenleri

| Değişken | Açıklama | Zorunlu |
|----------|----------|---------|
| `MONGODB_URI` | MongoDB bağlantı dizesi | Evet |
| `JWT_SECRET` | JWT imzalama için gizli anahtar | Evet |
| `GEMINI_API_KEY` | Google Gemini API anahtarı | Evet |
| `PORT` | Sunucu portu (varsayılan: 4000) | Hayır |
| `CORS_ORIGIN` | İzin verilen CORS kaynakları | Hayır |

---

## Komutlar

### Backend

| Komut | Çalıştırma | Açıklama |
|-------|-----------|----------|
| `dev` | `npm run dev` | Hot reload ile geliştirme sunucusu |
| `build` | `npm run build` | TypeScript derleme |
| `start` | `npm start` | Üretim sürümünü çalıştır |

### Mobil Uygulama

| Komut | Çalıştırma | Açıklama |
|-------|-----------|----------|
| `start` | `npx expo start` | Expo geliştirme sunucusunu başlat |
| `android` | `npx expo run:android` | Android'de çalıştır |
| `ios` | `npx expo run:ios` | iOS'ta çalıştır |

---

## Lisans

Bu proje MIT Lisansı altında lisanslanmıştır.
