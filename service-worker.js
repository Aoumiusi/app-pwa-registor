// キャッシュの名前とバージョン
const CACHE_NAME = 'register-app-v1.1.0';

// キャッシュするファイルリスト
const CACHE_ASSETS = [
  './',
  'index.html',
  'manifest.json',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-192.png',
  'icon-maskable-512.png'
];

// インストール時に実行
self.addEventListener('install', event => {
  console.log('Service Worker: Installing...');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Service Worker: Caching Files');
        return cache.addAll(CACHE_ASSETS);
      })
      .then(() => self.skipWaiting())
  );
});

// アクティベート時に実行
self.addEventListener('activate', event => {
  console.log('Service Worker: Activated');
  
  // 古いキャッシュを削除
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cache => {
          if (cache !== CACHE_NAME) {
            console.log('Service Worker: Clearing Old Cache');
            return caches.delete(cache);
          }
        })
      );
    })
  );
});

// フェッチ時に実行
self.addEventListener('fetch', event => {
  console.log('Service Worker: Fetching');
  
  event.respondWith(
    // キャッシュを先に確認し、なければネットワークから取得
    caches.match(event.request)
      .then(response => {
        if (response) {
          return response;
        }
        
        // キャッシュになければネットワークから取得して、キャッシュに追加
        return fetch(event.request)
          .then(networkResponse => {
            // レスポンスが有効な場合はキャッシュに追加
            if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
              return networkResponse;
            }
            
            // レスポンスのクローンを作成（レスポンスは一度しか使えないため）
            const responseToCache = networkResponse.clone();
            
            caches.open(CACHE_NAME)
              .then(cache => {
                cache.put(event.request, responseToCache);
              });
              
            return networkResponse;
          });
      })
      .catch(() => {
        // オフライン時や取得できない場合の処理
        // 例えば、オフラインページを表示するなど
      })
  );
});