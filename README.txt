# SuaraAI Studio

Website statis dengan Netlify Function sebagai proxy aman untuk Gemini TTS.

## File
- `index.html`: tampilan dan fungsi browser.
- `netlify/functions/tts.mjs`: server-side proxy ke Gemini API.
- `netlify.toml`: konfigurasi Netlify.

## Deploy
1. Buat akun Netlify dan deploy folder proyek ini (atau ZIP yang sudah diekstrak) sebagai situs baru.
2. Di dashboard situs Netlify, buka **Project configuration / Site configuration → Environment variables**.
3. Tambahkan variable:
   - Key: `GEMINI_API_KEY`
   - Value: API key milikmu dari Google AI Studio.
   Pastikan scope mencakup Functions.
4. Deploy ulang situs setelah menambahkan variable.
5. Buka URL situs Netlify melalui Chrome Android.

Jangan pernah menaruh API key di `index.html`, membagikannya, atau mengunggahnya ke repositori publik.

## Catatan
- Penggunaan Gemini API dapat memiliki kuota dan biaya sesuai akun/proyek Google. Periksa batas pemakaian sebelum membuat banyak audio.
- Browser Android biasanya menyimpan file unduhan ke folder Download. Jika download tidak berjalan di embedded preview, uji melalui Chrome biasa.
- Model TTS yang digunakan: `gemini-2.5-flash-tts`.
