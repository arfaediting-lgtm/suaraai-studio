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
      return Response.json({ error: "Bagian teks terlalu panjang. Coba pecah menjadi bagian lebih pendek." }, { status: 400 });
    }

    const endpoint =
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-tts:generateContent?key=" +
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
      const message = data?.error?.message || `Gemini API error ${upstream.status}`;
      return Response.json({ error: message }, { status: upstream.status });
    }

    const audioPart = data?.candidates?.[0]?.content?.parts?.find(p => p.inlineData?.data);
    if (!audioPart) {
      return Response.json({ error: "Gemini tidak mengembalikan audio. Coba lagi dengan teks lebih pendek." }, { status: 502 });
    }

    return Response.json({
      audioData: audioPart.inlineData.data,
      mimeType: audioPart.inlineData.mimeType || "audio/L16;codec=pcm;rate=24000"
    });
  } catch (error) {
    return Response.json({ error: error.message || "Terjadi kesalahan pada server." }, { status: 500 });
  }
};
