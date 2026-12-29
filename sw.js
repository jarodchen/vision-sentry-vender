/* VisionSentry Service Worker
 * 目标：应用壳可离线打开（静态资源 Cache First），接口请求永不缓存。
 * 注意：接口是 POST 且带实时画面，绝不进缓存。
 *
 * 缓存名带构建戳（注册时以 /sw.js?v=<构建戳> 传入）：
 * 每次发版都是一个新缓存，activate 时把旧版本缓存整批清掉，不会出现“升级了还在吃旧壳”。
 */
const BUILD = new URL(self.location.href).searchParams.get('v') || 'dev'
const CACHE = 'vision-sentry-' + BUILD
const SHELL = ['./', './index.html', './favicon.svg', './manifest.webmanifest']

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return

  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return // 跨域接口一律走网络

  // 页面导航：网络优先，离线回退缓存的 index.html
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone()
          caches.open(CACHE).then((c) => c.put('./index.html', copy))
          return res
        })
        .catch(() => caches.match('./index.html').then((r) => r || Response.error()))
    )
    return
  }

  // 静态资源：缓存优先，回填缓存
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached
      return fetch(req)
        .then((res) => {
          if (res.ok && res.type === 'basic') {
            const copy = res.clone()
            caches.open(CACHE).then((c) => c.put(req, copy))
          }
          return res
        })
        .catch(() => Response.error())
    })
  )
})
