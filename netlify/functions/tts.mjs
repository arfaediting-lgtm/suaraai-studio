```html
<!DOCTYPE html>
<html lang="id" class="dark">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SuaraAI - Studio Text-to-Speech</title>
    <!-- Tailwind CSS -->
    <script src="https://cdn.tailwindcss.com"></script>
    <!-- Font Inter & Plus Jakarta Sans -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet">
    <!-- Lucide Icons -->
    <script src="https://unpkg.com/lucide@latest"></script>
    <!-- LameJS untuk encoding PCM ke MP3 murni di sisi klien -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/lamejs/1.2.1/lame.min.js"></script>
    <script>
        tailwind.config = {
            darkMode: 'class',
            theme: {
                extend: {
                    fontFamily: {
                        sans: ['Inter', 'sans-serif'],
                        display: ['Plus Jakarta Sans', 'sans-serif'],
                    },
                    colors: {
                        brand: {
                            50: '#f0fdfa',
                            100: '#ccfbf1',
                            400: '#2dd4bf',
                            500: '#14b8a6',
                            600: '#0d9488',
                            900: '#134e4a',
                        }
                    }
                }
            }
        }
    </script>
    <style>
        /* Kustomisasi Scrollbar */
        ::-webkit-scrollbar {
            width: 8px;
            height: 8px;
        }
        ::-webkit-scrollbar-track {
            background: rgba(15, 23, 42, 0.5);
        }
        ::-webkit-scrollbar-thumb {
            background: rgba(71, 85, 105, 0.8);
            border-radius: 4px;
        }
        ::-webkit-scrollbar-thumb:hover {
            background: rgba(100, 116, 139, 1);
        }

        /* Animasi Gelombang Audio */
        @keyframes soundwave {
            0%, 100% { height: 6px; }
            50% { height: 24px; }
        }
        .wave-bar {
            animation: soundwave 1s ease-in-out infinite;
        }
        .wave-bar:nth-child(2) { animation-delay: 0.1s; }
        .wave-bar:nth-child(3) { animation-delay: 0.2s; }
        .wave-bar:nth-child(4) { animation-delay: 0.3s; }
        .wave-bar:nth-child(5) { animation-delay: 0.4s; }
    </style>
</head>
<body class="bg-slate-950 text-slate-100 min-h-screen flex flex-col selection:bg-teal-500 selection:text-white">

    <!-- Navbar -->
    <header class="border-b border-slate-800/80 bg-slate-900/70 backdrop-blur-md sticky top-0 z-30">
        <div class="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-teal-500/20">
                    <i data-lucide="audio-waveform" class="w-6 h-6 text-slate-950"></i>
                </div>
                <div>
                    <h1 class="font-display font-bold text-lg sm:text-xl tracking-tight text-white">Suara<span class="text-teal-400">AI</span></h1>
                    <p class="text-[11px] text-slate-400 hidden sm:block">Studio Sintesis Suara Ekspresif & MP3</p>
                </div>
            </div>
            <div class="flex items-center gap-2">
                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-teal-500/10 text-teal-300 border border-teal-500/20">
                    <span class="w-2 h-2 rounded-full bg-teal-400 animate-pulse"></span>
                    Gemini TTS Engine
                </span>
            </div>
        </div>
    </header>

    <!-- Konten Utama -->
    <main class="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        
        <!-- Kotak Pesan Notifikasi (Pengganti alert) -->
        <div id="toast-container" class="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"></div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
            
            <!-- Kolom Kiri: Pengaturan Karakter & Vibe (5 Kolom di Desktop) -->
            <div class="lg:col-span-5 space-y-5">
                
                <!-- Kartu Pengaturan Suara -->
                <div class="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-5">
                    <div class="flex items-center gap-2 pb-3 border-b border-slate-800">
                        <i data-lucide="sliders" class="w-5 h-5 text-teal-400"></i>
                        <h2 class="font-display font-semibold text-base text-white">Konfigurasi Karakter Suara</h2>
                    </div>

                    <!-- 1. Dropdown Pilihan Bahasa -->
                    <div class="space-y-2">
                        <label for="language-select" class="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Bahasa & Aksen Utama
                        </label>
                        <div class="relative">
                            <select id="language-select" class="w-full appearance-none bg-slate-950 border border-slate-700/80 hover:border-teal-500/50 focus:border-teal-400 focus:ring-2 focus:ring-teal-500/20 rounded-xl px-4 py-3 text-sm text-white transition-all outline-none">
                                <option value="Bahasa Indonesia (id-ID)" selected>🇮🇩 Bahasa Indonesia (Natural)</option>
                                <option value="Bahasa Indonesia Logat Jakarta / Santai">🇮🇩 Bahasa Indonesia (Santai / Gaul)</option>
                                <option value="Bahasa Jawa Halus / Medok">🇮🇩 Bahasa Indonesia (Sentuhan Jawa)</option>
                                <option value="English US (en-US)">🇺🇸 English (United States)</option>
                                <option value="English UK (en-GB)">🇬🇧 English (United Kingdom)</option>
                                <option value="Japanese (ja-JP)">🇯🇵 Bahasa Jepang (日本語)</option>
                                <option value="Korean (ko-KR)">🇰🇷 Bahasa Korea (한국어)</option>
                                <option value="Arabic (ar-EG)">🇸🇦 Bahasa Arab (العربية)</option>
                            </select>
                            <i data-lucide="chevron-down" class="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"></i>
                        </div>
                    </div>

                    <!-- 2. Pilihan Jenis Kelamin (Pria / Wanita) -->
                    <div class="space-y-2">
                        <label class="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Jenis Kelamin Karakter
                        </label>
                        <div class="grid grid-cols-2 gap-3 p-1 bg-slate-950 rounded-xl border border-slate-800">
                            <button type="button" id="btn-gender-female" onclick="selectGender('female')" class="flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-semibold transition-all bg-teal-500 text-slate-950 shadow-md">
                                <i data-lucide="user-round" class="w-4 h-4"></i>
                                Wanita
                            </button>
                            <button type="button" id="btn-gender-male" onclick="selectGender('male')" class="flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-semibold transition-all text-slate-400 hover:text-white">
                                <i data-lucide="user" class="w-4 h-4"></i>
                                Pria
                            </button>
                        </div>
                    </div>

                    <!-- 3. Tipe Suara Sesuai Jenis Kelamin -->
                    <div class="space-y-2">
                        <div class="flex items-center justify-between">
                            <label for="voice-type-select" class="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                                Tipe & Karakter Suara
                            </label>
                            <span id="voice-badge" class="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-800 text-teal-300">Kore</span>
                        </div>
                        <div class="relative">
                            <select id="voice-type-select" onchange="updateVoiceDescription()" class="w-full appearance-none bg-slate-950 border border-slate-700/80 hover:border-teal-500/50 focus:border-teal-400 focus:ring-2 focus:ring-teal-500/20 rounded-xl px-4 py-3 text-sm text-white transition-all outline-none">
                                <!-- Diisi otomatis via JavaScript sesuai gender -->
                            </select>
                            <i data-lucide="chevron-down" class="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"></i>
                        </div>
                        <p id="voice-desc" class="text-xs text-slate-400 bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 leading-relaxed">
                            Suara wanita yang tegas, jernih, dan profesional. Cocok untuk narasi berita atau presentasi.
                        </p>
                    </div>

                    <!-- 4. Pilihan Emosi / Vibe -->
                    <div class="space-y-2">
                        <label for="emotion-select" class="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Emosi / Vibe Penyampaian
                        </label>
                        <div class="relative">
                            <select id="emotion-select" onchange="toggleCustomEmotion()" class="w-full appearance-none bg-slate-950 border border-slate-700/80 hover:border-teal-500/50 focus:border-teal-400 focus:ring-2 focus:ring-teal-500/20 rounded-xl px-4 py-3 text-sm text-white transition-all outline-none">
                                <option value="natural" selected>🎙️ Natural & Netral (Standar)</option>
                                <option value="ceria">😄 Ceria, Antusias & Bersemangat</option>
                                <option value="sedih">😢 Sedih, Haru & Melankolis</option>
                                <option value="puitis">🌙 Puitis, Lembut & Mendalam</option>
                                <option value="tegas">📢 Tegas, Berwibawa & Meyakinkan</option>
                                <option value="bisik">🤫 Berbisik, Misterius & Intim</option>
                                <option value="santai">☕ Santai, Ramah & Mengobrol</option>
                                <option value="dramatis">🎭 Dramatis & Penuh Ketegangan</option>
                                <option value="custom">✨ Kustom (Tulis gaya sendiri...)</option>
                            </select>
                            <i data-lucide="sparkles" class="w-4 h-4 text-teal-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"></i>
                        </div>
                        <!-- Input Kustom Emosi (Tersembunyi secara default) -->
                        <div id="custom-emotion-box" class="hidden pt-1">
                            <input type="text" id="custom-emotion-input" placeholder="Contoh: Bacakan seperti penyiar radio malam yang hangat..." class="w-full bg-slate-950 border border-slate-700 focus:border-teal-400 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none">
                        </div>
                    </div>

                </div>
            </div>

            <!-- Kolom Kanan: Area Narasi & Pemutar MP3 (7 Kolom di Desktop) -->
            <div class="lg:col-span-7 flex flex-col gap-5">
                
                <!-- Kartu Input Teks Narasi Tanpa Batas -->
                <div class="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl flex-1 flex flex-col">
                    <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800 mb-3">
                        <div class="flex items-center gap-2">
                            <i data-lucide="file-text" class="w-5 h-5 text-teal-400"></i>
                            <h2 class="font-display font-semibold text-base text-white">Naskah Narasi</h2>
                            <span class="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
                                Tanpa Batas Karakter
                            </span>
                        </div>
                        
                        <div class="flex items-center gap-2">
                            <button type="button" onclick="insertSampleText()" class="text-xs px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition flex items-center gap-1.5">
                                <i data-lucide="wand-2" class="w-3.5 h-3.5 text-teal-400"></i>
                                Contoh Teks
                            </button>
                            <button type="button" onclick="clearText()" class="text-xs px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-950/60 hover:text-rose-300 text-slate-400 transition flex items-center gap-1.5">
                                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                                Hapus
                            </button>
                        </div>
                    </div>

                    <!-- Textarea tanpa maxlength (Unlimited) -->
                    <textarea id="narration-input" rows="9" placeholder="Ketik atau tempel naskah panjang Anda di sini tanpa batasan karakter...&#10;&#10;Tips: Gunakan tanda baca seperti koma (,), titik (.), atau tanda seru (!) untuk mengatur jeda dan intonasi pernapasan suara AI." class="w-full flex-1 bg-slate-950/80 border border-slate-800 focus:border-teal-500/60 focus:ring-2 focus:ring-teal-500/20 rounded-xl p-4 text-base text-slate-100 placeholder-slate-600 resize-y outline-none leading-relaxed"></textarea>

                    <!-- Bar Informasi Karakter & Tombol Generate -->
                    <div class="mt-4 pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div class="flex items-center gap-4 text-xs text-slate-400">
                            <span>Karakter: <strong id="char-count" class="text-slate-200">0</strong> (∞)</span>
                            <span>Kata: <strong id="word-count" class="text-slate-200">0</strong></span>
                        </div>

                        <button type="button" id="generate-btn" onclick="handleGenerateSpeech()" class="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 font-bold text-sm shadow-lg shadow-teal-500/25 transition-all flex items-center justify-center gap-2.5 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed">
                            <i data-lucide="play" class="w-5 h-5 fill-slate-950"></i>
                            <span id="generate-btn-text">Buat Suara Sekarang</span>
                        </button>
                    </div>
                </div>

                <!-- Kartu Hasil Audio & Unduh MP3 -->
                <div id="audio-result-card" class="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl transition-all">
                    <div class="flex items-center justify-between mb-4">
                        <div class="flex items-center gap-2.5">
                            <div class="w-8 h-8 rounded-lg bg-teal-500/15 border border-teal-500/30 flex items-center justify-center text-teal-400">
                                <i data-lucide="headphones" class="w-4 h-4"></i>
                            </div>
                            <div>
                                <h3 class="font-display font-semibold text-sm text-white">Output Audio (Siap Unduh MP3)</h3>
                                <p id="audio-meta-info" class="text-xs text-slate-400">Belum ada audio yang dibuat</p>
                            </div>
                        </div>

                        <!-- Indikator Animasi Gelombang saat memproses/memutar -->
                        <div id="wave-visualizer" class="hidden items-end gap-1 h-6 px-2">
                            <span class="w-1 bg-teal-400 rounded-full wave-bar"></span>
                            <span class="w-1 bg-teal-400 rounded-full wave-bar"></span>
                            <span class="w-1 bg-teal-400 rounded-full wave-bar"></span>
                            <span class="w-1 bg-teal-400 rounded-full wave-bar"></span>
                            <span class="w-1 bg-teal-400 rounded-full wave-bar"></span>
                        </div>
                    </div>

                    <!-- Pemutar Audio Native -->
                    <div class="bg-slate-950 border border-slate-800 rounded-xl p-3 mb-4">
                        <audio id="audio-player" controls class="w-full h-10 accent-teal-500"></audio>
                    </div>

                    <!-- Tombol Unduh MP3 ke Penyimpanan Internal -->
                    <div class="flex flex-col sm:flex-row items-center gap-3">
                        <a id="download-mp3-btn" href="#" download="SuaraAI_Narasi.mp3" class="w-full py-3.5 px-5 rounded-xl bg-slate-800 text-slate-400 font-semibold text-sm flex items-center justify-center gap-2.5 transition-all pointer-events-none border border-slate-700/80">
                            <i data-lucide="download" class="w-5 h-5"></i>
                            <span>Unduh File MP3 ke Telepon</span>
                        </a>
                    </div>
                    <p class="text-[11px] text-slate-500 mt-2.5 text-center sm:text-left flex items-center justify-center sm:justify-start gap-1.5">
                        <i data-lucide="folder-down" class="w-3.5 h-3.5 text-teal-500"></i>
                        File otomatis dikonversi ke format <strong>.MP3 (128kbps)</strong> dan tersimpan di folder <em>Downloads</em> penyimpanan internal perangkat Anda.
                    </p>
                </div>

            </div>
        </div>
    </main>

    <script>
        // Inisialisasi ikon Lucide
        lucide.createIcons();

        // Konfigurasi API Gemini TTS
        const apiKey = ""; // Disediakan otomatis oleh lingkungan runtime
        const ttsModel = "gemini-2.5-flash-preview-tts";

        // Database Karakter Suara berdasarkan Jenis Kelamin
        // Menggunakan nama suara bawaan resmi dari Gemini TTS API
        const voiceCatalog = {
            female: [
                {
                    id: "Kore",
                    label: "Kore — Tegas & Profesional",
                    desc: "Suara wanita yang jernih, berwibawa, dan artikulasi jelas. Sangat cocok untuk berita, edukasi, dan presentasi formal."
                },
                {
                    id: "Aoede",
                    label: "Aoede — Lembut & Anggun",
                    desc: "Suara wanita yang ringan, menenangkan, dan ramah. Ideal untuk puisi, cerita pengantar tidur, atau narasi santai."
                },
                {
                    id: "Zephyr",
                    label: "Zephyr — Cerah & Energik",
                    desc: "Suara wanita yang ceria, penuh semangat, dan ekspresif. Cocok untuk konten promosi, vlog, atau hiburan."
                },
                {
                    id: "Leda",
                    label: "Leda — Muda & Segar",
                    desc: "Karakter suara wanita muda yang lincah dan modern. Pas untuk konten media sosial dan dialog kasual."
                },
                {
                 
