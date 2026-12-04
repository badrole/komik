# Mihon Web — Source File (untuk dirombak tampilannya)

Paket ini berisi **semua source file** web Mihon yang sedang berjalan di
https://mihon-agen.duckdns.org (server v2.4.2373, WebUI r3518).
Dipaketkan 4 Des 2026.

## Isi paket

| Folder / file | Isinya |
|---|---|
| `Suwayomi-WebUI-r3518/` | **TAMPILAN (yang mau dirombak).** Source React + TypeScript + Vite dari WebUI yang persis sedang berjalan di server (commit `41443eab`, release `[Release] v20260929.01`, 29 Sep 2026). |
| `Suwayomi-Server-2.4.2373/` | Backend server (Kotlin). **Tidak perlu disentuh** kalau cuma rombak tampilan. |
| `custom/enhance.js` | Modifikasi yang sudah berjalan sekarang di server: tombol melayang "Cari Komik" + "Install App". Disuntik nginx ke setiap halaman. Kalau WebUI dirombak total, file ini mungkin perlu disesuaikan (class/struktur DOM bisa berubah). |
| `custom/nginx-mihon.conf` | Rekonstruksi konfigurasi nginx di VPS (bukan salinan byte-per-byte, tapi semua aturannya ada: sub_filter enhance.js, meta iOS, cache daftar ekstensi, cache aset 1 tahun, repo-id.json). |

`node_modules` **tidak disertakan** — install sendiri saat build (lihat bawah).

## Cara build WebUI (tampilan)

Butuh: **Node >= 24.20** dan **pnpm 11.1.2**.

```bash
cd Suwayomi-WebUI-r3518
pnpm setup        # install dependency + siapkan file env
pnpm build        # hasil build ada di folder build/
```

Untuk coba di laptop sendiri sebelum deploy:

```bash
pnpm dev          # buka http://localhost:3000 (butuh server Mihon jalan untuk API-nya)
```

## Cara deploy hasil rombakan ke VPS (tanpa rebuild JAR)

Cara paling gampang: **sajikan hasil build langsung dari nginx**, API tetap
di-proxy ke server JAR yang sudah jalan.

1. Upload isi folder `build/` ke VPS, misal `/home/ubuntu/mihon/webui/`.
2. Di `/etc/nginx/sites-available/mihon`, ubah `location /` jadi menyajikan
   file statis itu (dengan fallback ke `index.html` untuk routing SPA),
   sementara `location /api/`, `/graphql`, dan endpoint API lain tetap
   `proxy_pass http://127.0.0.1:4567`.
3. **Biarkan aturan sub_filter enhance.js tetap ada** — kalau tidak,
   tombol "Cari Komik" hilang.
4. `sudo nginx -t && sudo systemctl reload nginx`, lalu cek situsnya.

Cara lain (lebih ribet, tidak disarankan): `pnpm build-zip` di folder WebUI,
lalu ganti `WebUI.zip` di dalam JAR dan rebuild server — butuh Gradle + JDK.

## Memperingan (yang kamu minta)

Beberapa arah yang bisa dilakukan di source WebUI:

- **Hapus halaman/fitur yang tidak dipakai** (misal menu Settings tertentu,
  downloader, atau tab yang tidak pernah dibuka) — kurangi route + komponen.
- **Kurangi ukuran bundle**: cek `vite.config.ts` (code splitting / manualChunks),
  hapus locale bahasa yang tidak dipakai, dan ganti gambar/icon besar.
- **Kurangi request awal**: halaman Library dan Browse saat ini memuat banyak
  data sekaligus — batasi jumlah item per halaman / lazy-load gambar cover.
- **Cache sudah ada di nginx** (daftar ekstensi 1 menit, aset 1 tahun) —
  jangan dihapus saat rombak `nginx-mihon.conf`.

## Catatan penting

- WebUI ini ngomong ke server lewat **GraphQL + REST API** — selama endpoint
  API tidak diubah, tampilan boleh dirombak total tanpa menyentuh server.
- Kalau rombakanmu mengubah struktur halaman (misal route `/sources/all/search`
  dihapus), tombol "Cari Komik" di `enhance.js` akan rusak — sesuaikan juga.
- Server tetap jalan di port 4567, auth tetap `none` (akses terbuka, tanpa password).
