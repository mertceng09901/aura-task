# AURA Task

> Günlük görevlerinizi oluşturun, öncelik verin ve takip edin — sade, modern ve hızlı.

## 📱 Ekran Görüntüleri

Expo Go ile telefonunuzda çalışan dark-theme görev yönetim uygulaması.

## 🚀 Özellikler

- ✅ Görev oluşturma, düzenleme ve silme
- ✅ Başlık + açıklama desteği
- ✅ 3 seviye öncelik (Yüksek / Orta / Düşük)
- ✅ Tamamlandı/tamamlanmadı toggle (animasyonlu)
- ✅ Aktif ve tamamlanan görevler ayrı bölümlerde
- ✅ Swipe-to-reveal düzenle & sil aksiyonları
- ✅ Kalıcı depolama (AsyncStorage — uygulama kapatılsa da veriler korunur)
- ✅ İlerleme çubuğu (kaç görev tamamlandı)
- ✅ Pull-to-refresh
- ✅ Dark theme, premium UI

## 🏗️ Teknoloji Stack

| Katman | Teknoloji |
|--------|-----------|
| Platform | Expo SDK 57 + React Native |
| Dil | TypeScript |
| State | Zustand + `persist` middleware |
| Depolama | AsyncStorage |
| Navigation | React Navigation (Native Stack) |
| CI/CD | Jenkins (Jenkinsfile) |

## 📁 Proje Yapısı

```
src/
├── types/          # Task, Priority tipleri
├── constants/      # Tema sistemi (renkler, spacing)
├── utils/          # Yardımcı fonksiyonlar
├── store/          # Zustand global state
├── components/     # PriorityBadge, TaskCard, TaskForm, ...
└── screens/        # HomeScreen
```

## 🔧 Kurulum & Çalıştırma

```bash
# Bağımlılıkları yükle
npm install

# Geliştirme sunucusunu başlat
npx expo start

# TypeScript kontrol
npx tsc --noEmit
```

### Expo Go ile Test

1. **Expo Go** uygulamasını telefonunuza yükleyin (SDK 57 gerektirir)
   - [iOS App Store](https://apps.apple.com/app/expo-go/id982107779)
   - [Android Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent)

2. Telefon ve bilgisayar aynı Wi-Fi ağında olmalı

3. `npx expo start` → QR kodu Expo Go ile tarayın

> ⚠️ **"Incompatible SDK version" hatası alıyorsanız:** Expo Go uygulamanızı Play Store/App Store'dan güncelleyin. Bu uygulama Expo **SDK 57** gerektirir.

## 🔄 CI/CD (Jenkins)

Pipeline aşamaları:
1. **Checkout** — Kaynak kodu al
2. **Setup Node** — Node.js ortamı
3. **Install Dependencies** — `npm ci`
4. **Type Check** — `tsc --noEmit`
5. **Lint** — ESLint
6. **Test** — Jest (varsa)
7. **Expo Export** — Web build (main branch)
8. **EAS Build** — Native binary (main / tag)

```bash
# Manuel pipeline tetikleme
# Jenkins web arayüzünden "Build Now" butonuna basın
```

## 📄 Lisans

MIT
