# HALLS AI OS

HALLS AI OS adalah satu aplikasi chat berbasis Next.js yang mengirim pesan ke Google Gemini. Aplikasi menyediakan pilihan model Gemini, pengaturan lokal untuk API key, access code, dan system prompt, serta tampilan dark mode yang responsif.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FcHalls-claud%2F-halls-ai-os-final-project)

## Struktur

```text
app/                  Halaman chat, Settings, dan API route
lib/gemini.ts          Klien server untuk Google Gemini API
public/                Aset statis dan file situs
.github/workflows/     CI dan CodeQL
```

Ini bukan kumpulan dashboard, bot, atau beberapa aplikasi web terpisah.

## FreeLLMAPI (opsi integrasi)

Titik integrasi server yang paling sesuai adalah `app/api/chat/route.ts`: route ini menerima pesan dari UI dan dapat meneruskannya ke backend AI tanpa mengekspos key ke browser. Klien backend sebaiknya ditempatkan di `lib/` (misalnya `lib/freellmapi.ts`), mengikuti pola `lib/gemini.ts`. UI chat berada di `app/page.tsx`; pengaturan yang ditampilkan pengguna berada di `app/settings/page.tsx`.

Contoh variabel untuk FreeLLMAPI tersedia di `.env.example`. Salin ke `.env.local` dan isi `FREELLMAPI_API_KEY` secara lokal. `FREELLMAPI_BASE_URL` mengarah ke server lokal; klien server nantinya menambahkan path `/v1/chat/completions`. Kedua variabel ini belum digunakan oleh implementasi saat ini, yang masih mengirim permintaan ke Gemini. Jangan gunakan awalan `NEXT_PUBLIC_` untuk variabel rahasia.

## Menjalankan secara lokal

Prasyarat: Node.js 20.9+ dan npm.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Buka `http://localhost:3000`. Isi API key pada halaman **Settings**, atau isi `GOOGLE_GENERATIVE_AI_API_KEY` di `.env.local`. `GEMINI_API_KEY` didukung sebagai fallback server. Jangan commit file env berisi secret.

## Pemeriksaan

```bash
npm run lint
npm run build
```

Lihat [DEPLOYMENT.md](./DEPLOYMENT.md) untuk deploy ke Vercel.
