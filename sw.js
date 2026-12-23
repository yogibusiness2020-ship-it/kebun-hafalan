/* Service worker Kebun Hafalanku.
   - Hanya menyimpan aset dasar aplikasi (halaman, manifest, ikon) milik situs ini sendiri.
   - Tidak menyentuh permintaan ke situs lain (API Qur'an, audio, font) dan tidak menyimpan data pribadi/progres anak:
     progres disimpan oleh aplikasi di penyimpanan perangkat, bukan lewat cache ini.
   - Versi baru menunggu sampai pengguna menekan "Perbarui" (pesan SKIP_WAITING). Naikkan VERSI saat ada perubahan. */
const VERSI = "kebun-v2";
const ASET = ["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/maskable-512.png", "./icons/apple-touch-icon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSI).then(c => c.addAll(ASET))); });
self.addEventListener("message", e => { if (e.data && e.data.type === "SKIP_WAITING") self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("kebun-") && k !== VERSI).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== self.location.origin) return;           // biarkan lewat apa adanya
  if (r.mode === "navigate") {                                                    // halaman: jaringan dulu, cadangan dari cache
    e.respondWith(fetch(r).then(res => { if (res.ok && res.type === "basic") { const c = res.clone(); caches.open(VERSI).then(ch => ch.put("./index.html", c)); } return res; })
      .catch(() => caches.match("./index.html")));
    return;
  }
  if (ASET.some(a => new URL(a, self.location).href === u.href)) {                // aset dasar: cache dulu
    e.respondWith(caches.match(r).then(h => h || fetch(r)));
  }
});
