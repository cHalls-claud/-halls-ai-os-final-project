# Deploy HALLS AI OS ke Vercel

## Deploy sekali klik

1. Buka [Vercel New Project](https://vercel.com/new) dan import repository ini.
2. Pastikan Framework Preset terdeteksi sebagai **Next.js**. Build command default `npm run build` sudah sesuai.
3. Sebelum deploy, tambahkan environment variable `GOOGLE_GENERATIVE_AI_API_KEY` pada Project Settings → Environment Variables. Tambahkan `ACCESS_CODE` bila aplikasi perlu dilindungi kode akses.
4. Klik **Deploy**. Setiap push berikutnya ke branch produksi akan memicu deployment baru.

Alternatif melalui Vercel CLI:

```bash
npm install
npx vercel
npx vercel --prod
```

## Konfigurasi Gemini

Di Google AI Studio, buat API key lalu simpan sebagai `GOOGLE_GENERATIVE_AI_API_KEY` di Vercel. Server juga menerima `GEMINI_API_KEY` sebagai fallback. API key dapat diisi melalui Settings pada browser; pengaturan itu disimpan dalam localStorage browser tersebut dan dikirim ke API route melalui body POST, bukan URL. Jangan masukkan key ke source code atau commit file env.

Model yang tersedia: `gemini-2.0-flash` (default), `gemini-1.5-pro`, dan `gemini-1.5-flash`. Setelah deployment, buka `/settings` dan gunakan **Test Connection** untuk memeriksa koneksi Gemini.

Jika `ACCESS_CODE` diatur sebagai environment variable server, pengguna harus memasukkan kode yang sama di Settings. Simpan environment variables pada Production, Preview, dan Development sesuai kebutuhan; setelah mengubahnya, redeploy agar berlaku.

## Pengembangan lokal

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Buka `http://localhost:3000`. Jalankan `npm run lint` dan `npm run build` untuk pemeriksaan lokal.
