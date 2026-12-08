# FitTrack

Expo ve React Native ile geliştirilmiş fitness ve aktivite takip uygulaması. Yürüyüş, koşu ve bisiklet aktivitelerini kaydeder; adım, mesafe, süre, hız ve kalori verilerini gösterir. Kullanıcı verileri Firebase Authentication ve Cloud Firestore üzerinde saklanır.

> Bu proje eğitim amaçlı geliştirilmiştir. Kalori ve adım-mesafe hesapları basitleştirilmiş formüller kullanır.

## Özellikler

- E-posta ve şifre ile kayıt, giriş ve şifre sıfırlama
- Yürüyüş, koşu ve bisiklet aktivitesi kaydı
- Pedometer ile adım sayımı, GPS ile mesafe ve rota takibi
- Sensör veya GPS yoksa manuel adım, süre ve mesafe girişi
- Harita üzerinde aktivite rotası
- Günlük adım hedefi ve ilerleme göstergesi
- Aktivite geçmişinde filtreleme, düzenleme ve silme
- Günlük, haftalık ve aylık istatistikler; adım grafiği ve aktivite dağılımı
- Altı rozet ve yeni rozet bildirimi
- Günlük hatırlatıcı saati ve test bildirimi
- İvmeölçer ve jiroskop ekranı
- Türkçe arayüz, özel renk paleti ve Google Fonts (Andika, Marck Script)

## Ekranlar

| Ekran | Açıklama |
| --- | --- |
| Ana Sayfa | Günlük adım hedefi, mesafe, kalori, süre ve kazanılan rozetler |
| Aktivite | Canlı takip (GPS + pedometer) veya manuel aktivite kaydı |
| Geçmiş | Aktivite listesi; türe göre filtreleme, düzenleme, silme ve rota görüntüleme |
| Rozetler | Kazanılan ve kilitli rozetler, ilerleme çubuğu |
| Profil | Ad, günlük hedef, bildirim saati ve çıkış |
| İstatistikler | Günlük/haftalık/aylık özet, adım grafiği ve aktivite dağılımı |
| Sensörler | Accelerometer ve gyroscope verileri, gerçek zamanlı grafik |

## Kullanılan Teknolojiler

| Katman | Teknoloji |
| --- | --- |
| Mobil | Expo SDK 58, React Native 0.88, React 19 |
| Yönlendirme | Expo Router (dosya tabanlı) |
| Kimlik doğrulama | Firebase Authentication (E-posta/Şifre) |
| Veritabanı | Cloud Firestore (gerçek zamanlı dinleyiciler) |
| Harita | react-native-maps |
| Sensörler | expo-sensors (Pedometer, Accelerometer, Gyroscope) |
| Konum | expo-location |
| Bildirimler | expo-notifications |
| Grafikler | react-native-svg |
| Yerel depolama | AsyncStorage |
| Fontlar | @expo-google-fonts/andika, @expo-google-fonts/marck-script |

## Kurulum

### Gereksinimler

- Node.js 20 veya üzeri
- npm
- Fiziksel cihazda Expo Go veya development build
- Firebase hesabı

### 1. Projeyi indir

```bash
git clone https://github.com/yusuf8/FitTrack.git
cd FitTrack
npm install
```

### 2. Firebase projesini ayarla

1. [Firebase Console](https://console.firebase.google.com/) üzerinde yeni bir proje oluştur.
2. Projeye bir **Web uygulaması** (`</>`) ekle ve verilen `firebaseConfig` değerlerini kopyala.
3. `config/firebase.js` dosyasındaki `firebaseConfig` nesnesini bu değerlerle güncelle.
4. **Authentication → Sign-in method** bölümünde **Email/Password** sağlayıcısını etkinleştir.
5. **Firestore Database → Veritabanı oluştur** adımlarını tamamla.

```js
const firebaseConfig = {
  apiKey: '...',
  authDomain: '...',
  projectId: '...',
  storageBucket: '...',
  messagingSenderId: '...',
  appId: '...',
};
```

> Firebase web config değerleri istemci tarafında herkese açıktır. Asıl koruma Firestore güvenlik kuralları ile sağlanır.

### 3. Firestore güvenlik kuralları

Firestore, varsayılan "production mode" kurallarında tüm istemci erişimini engeller. Uygulamanın çalışması için **Firestore → Rules** bölümüne aşağıdaki kuralları yapıştır:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;

      match /{collection}/{doc} {
        allow read, write: if request.auth != null && request.auth.uid == uid;
      }
    }
  }
}
```

Bu kurallar, her kullanıcının yalnızca kendi `users/{uid}` dokümanına ve alt koleksiyonlarına erişmesine izin verir.

### 4. Uygulamayı çalıştır

```bash
npx expo start
```

- QR kodu Expo Go ile okutabilir veya terminalde `a` (Android) ya da `i` (iOS) tuşlarına basabilirsin.
- Harita, bildirimler, sensörler ve konum için fiziksel cihazda test etmek daha sağlıklıdır.
- Mağaza derlemesi alacaksan `react-native-maps` için Google Maps API anahtarı eklemen gerekir (Android).

## Firestore Veri Modeli

```
users/{uid}
├── name: string
├── email: string
├── dailyGoal: number
├── reminderEnabled: boolean
├── reminderHour: number
├── reminderMinute: number
├── createdAt: timestamp
│
├── activities/{activityId}
│   ├── type: "Yürüyüş" | "Koşu" | "Bisiklet"
│   ├── steps: number
│   ├── stepSource: "sensor" | "manual" | "none"
│   ├── duration: number            // saniye
│   ├── distance: number            // kilometre
│   ├── distanceSource: "gps" | "manual" | "step_estimate"
│   ├── calories: number
│   ├── speed: number               // km/sa
│   ├── date: "YYYY-MM-DD"
│   ├── goalAtSave: number
│   ├── route: { latitude, longitude, segment }[]
│   └── createdAt: timestamp
│
└── achievements/{badgeId}
    ├── name: string
    └── earnedAt: timestamp
```

## Rozetler

| Rozet | Koşul |
| --- | --- |
| İlk Adım | İlk aktiviteyi kaydetmek |
| Hedef Avcısı | Günlük adım hedefine ulaşmak |
| Kaşif | Toplam 5 km mesafeye ulaşmak |
| İstikrar | 3 gün üst üste aktivite kaydetmek |
| Aktif Hafta | 7 gün üst üste aktivite kaydetmek |
| Maraton Yolcusu | Toplam 42,195 km mesafeye ulaşmak |

Rozet kaydı `runTransaction` ile yapılır, aynı rozet ikinci kez eklenmez.

## Proje Yapısı

```
fittrack/
├── app/
│   ├── (auth)/
│   │   ├── giris.js
│   │   └── kayit.js
│   ├── (main)/
│   │   ├── dashboard.js
│   │   ├── aktivite.js
│   │   ├── gecmis.js
│   │   ├── istatistik.js
│   │   ├── rozetler.js
│   │   ├── profil.js
│   │   └── sensorler.js
│   ├── _layout.js
│   └── index.js
├── components/
│   ├── UI.js
│   ├── HedefGostergesi.js
│   └── RotaHaritasi.js
├── config/
│   └── firebase.js
├── constants/
│   ├── badges.js
│   └── theme.js
├── context/
│   └── AuthContext.js
├── hooks/
│   ├── useFitTrack.js
│   └── useWorkout.js
├── services/
│   ├── firestoreService.js
│   └── notificationService.js
├── utils/
│   └── calculations.js
├── app.json
└── package.json
```

## Hesaplamalar

Tüm formüller `utils/calculations.js` içinde tutulur:

- **Mesafe:** GPS varsa haversine ile ölçülür; yoksa manuel giriş veya adım × 0,70 m kullanılır.
- **Kalori:** Yürüyüş 4, koşu 9, bisiklet 6 kcal/dakika katsayısıyla hesaplanır.
- **Hız:** Toplam mesafe / aktif süre (km/sa).
- **GPS filtresi:** 25 metreden daha düşük doğruluklu noktalar yok sayılır; 3 metrenin altındaki küçük oynamalar ve türüne göre hız sınırını aşan sıçramalar filtrelenir.

Bu değerler eğitim amaçlıdır; tıbbi veya sportif ölçüm cihazlarının yerini tutmaz.

## Komutlar

| Komut | Açıklama |
| --- | --- |
| `npm start` | Expo geliştirme sunucusunu başlatır |
| `npm run android` | Android cihaz/emülatörde açar |
| `npm run ios` | iOS cihaz/simülatörde açar |
| `npm run web` | Web tarayıcısında açar |
| `npm run lint` | ESLint kontrolü çalıştırır |

## Sorun Giderme

- **`auth/operation-not-allowed`:** Firebase Console'da Email/Password sağlayıcısı açık değil.
- **`Missing or insufficient permissions`:** Firestore kuralları yukarıdaki gibi değil.
- **`auth/invalid-api-key` veya bağlantı hatası:** `config/firebase.js` içindeki değerler eksik ya da yanlış.
- **Harita boş görünüyor:** Expo Go'da sorun olmaması gerekir; Android mağaza derlemesinde Google Maps API anahtarı gerekir.
- **Bildirim gelmiyor:** Bildirim izni verildiğinden ve cihazın bildirimleri kapalı olmadığından emin ol. Android 13+ için bildirim kanalı ilk açılışta oluşturulur.

## Notlar

- Uygulama arka plana geçtiğinde aktif aktivite duraklatılır; arka planda adım takibi yapılmaz.
- `node_modules`, `.expo`, `firebase-debug.log` ve yerel `.env*.local` dosyaları sürüm kontrolüne dahil değildir.
- Firebase JS SDK kullanıldığı için `google-services.json` veya `GoogleService-Info.plist` gerekmez.

## Lisans

MIT lisansı ile lisanslanmıştır. Ayrıntılar için [LICENSE](LICENSE) dosyasına bakabilirsin.
# FittTrack
