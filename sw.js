// サービスワーカー：オフラインでもゲームが動くようにファイルをキャッシュするよ

// キャッシュの名前（バージョンを変えると古いキャッシュを消して新しくするよ）
const CACHE_NAME = 'yakitori-master-v1';

// キャッシュしたいファイルのリスト
const FILES_TO_CACHE = [
    './',
    './index.html',
    './icon-512.png',
    './manifest.json'
];

// インストール時：ファイルをキャッシュに保存する
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(FILES_TO_CACHE);
        })
    );
    // すぐに新しいサービスワーカーを有効にする
    self.skipWaiting();
});

// 有効化時：古いキャッシュを消す
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keyList) => {
            return Promise.all(
                keyList.map((key) => {
                    // 今のバージョンと違う古いキャッシュは削除する
                    if (key !== CACHE_NAME) {
                        return caches.delete(key);
                    }
                })
            );
        })
    );
    // すべてのページでこのサービスワーカーを使う
    self.clients.claim();
});

// ネットワークリクエスト時：まずネットを見て、ダメならキャッシュを使う
self.addEventListener('fetch', (event) => {
    event.respondWith(
        fetch(event.request)
            .then((response) => {
                // ネットから取れたら、キャッシュにも保存しておく
                const responseClone = response.clone();
                caches.open(CACHE_NAME).then((cache) => {
                    cache.put(event.request, responseClone);
                });
                return response;
            })
            .catch(() => {
                // ネットがつながらないときはキャッシュから返す
                return caches.match(event.request);
            })
    );
});
