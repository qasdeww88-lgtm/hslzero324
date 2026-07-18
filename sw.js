const CACHE_NAME = 'trend-menu-v3';
// الملفات التي سيتم تخزينها مؤقتاً في هاتف الزبون لتعمل بدون نت
const ASSETS = [
  'index.html',
  './'
];

// مرحلة التثبيت: حفظ ملف المنيو داخل الجهاز
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(ASSETS);
    }).then(() => self.skipWaiting())
  );
});

// مرحلة التفعيل: إزالة الكاش القديم وتحديث البيانات
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys.map(key => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// الاستجابة للطلبات: محاولة جلب كود جديد، وإذا لم يتوفر نت يتم تشغيل الكاش المحفوظ فوراً
self.addEventListener('fetch', event => {
  // نقوم بفحص ومعالجة طلبات التطبيق نفسه فقط لتفادي مشاكل الحماية في سفاري
  if (event.request.url.startsWith(self.location.origin)) {
    event.respondWith(
      caches.match(event.request).then(cachedResponse => {
        if (cachedResponse) {
          // جلب النسخة الأحدث من الإنترنت في الخلفية لتحديث المنيو للمرة القادمة
          fetch(event.request).then(networkResponse => {
            if (networkResponse.status === 200) {
              caches.open(CACHE_NAME).then(cache => cache.put(event.request, networkResponse));
            }
          }).catch(() => {});
          
          return cachedResponse;
        }
        return fetch(event.request);
      })
    );
  }
});