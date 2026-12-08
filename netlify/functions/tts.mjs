export default async (request) => {
  if (request.method !== "POST") {
    return Response.json({ error: "Metode tidak diizinkan." }, { status: 405 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: "API Key belum dipasang di Netlify. Tambahkan GEMINI_API_KEY pada Environment variables." },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const text = typeof body.text === "string" ? body.text : "";
    const voiceName = typeof body.voiceName === "string" ? body.voiceName : "Aoede";

    if (!text.trim()) {
      return Response.json({ error: "Teks narasi kosong." }, { status: 400 });
    }
    if (text.length > 8000) {
      return Response.json(
        { error: "Bagian teks terlalu panjang. Coba pecah menjadi bagian lebih pendek." },
        { status: 400 }
      );
    }

    const endpoint =
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent?key=" +
      encodeURIComponent(apiKey);

    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text }] }],
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName }
            }
          }
        }
      })
    });

    const data = await upstream.json();

    if (!upstream.ok) {
      return Response.json(
        { error: data?.error?.message || "Gagal membuat suara dari Gemini API." },
        { status: upstream.status }
      );
    }

    const parts = data?.candidates?.[0]?.content?.parts || [];
    const audioPart = parts.find((p) => p?.inlineData?.data);
    const audioBase64 = audioPart?.inlineData?.data;
    const mimeType = audioPart?.inlineData?.mimeType || "audio/wav";

    if (!audioBase64) {
      return Response.json(
        { error: "Respons Gemini tidak menyertakan data audio." },
        { status: 500 }
      );
    }

    return Response.json({
      audioBase64,
      mimeType
    });
  } catch (err) {
    return Response.json(
      { error: err?.message || "Terjadi kesalahan pada server TTS." },
      { status: 500 }
    );
  }
};
