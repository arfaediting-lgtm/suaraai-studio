function pcm16ToWavBase64(base64Pcm, sampleRate = 24000, numChannels = 1) {
  const pcmBuffer = Buffer.from(base64Pcm, "base64");
  const byteRate = sampleRate * numChannels * 2;
  const blockAlign = numChannels * 2;
  const dataSize = pcmBuffer.length;
  const header = Buffer.alloc(44);

  header.write("RIFF", 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(dataSize, 40);

  return Buffer.concat([header, pcmBuffer]).toString("base64");
}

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

    const models = ["gemini-2.5-flash-preview-tts", "gemini-2.5-pro-preview-tts"];
    let lastError = "Gagal membuat suara dari Gemini API.";

    for (const model of models) {
      const endpoint =
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=` +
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
        lastError = data?.error?.message || lastError;
        continue;
      }

      const parts = data?.candidates?.[0]?.content?.parts || [];
      const audioPart = parts.find((p) => p?.inlineData?.data);

      if (!audioPart?.inlineData?.data) {
        lastError = "Server tidak mengirim data audio.";
        continue;
      }

      const rawBase64 = audioPart.inlineData.data;
      const rawMime = audioPart.inlineData.mimeType || "audio/pcm";
      const rateMatch = /rate=(\d+)/i.exec(rawMime);
      const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;

      const isPcm = /pcm|l16/i.test(rawMime);
      const finalBase64 = isPcm ? pcm16ToWavBase64(rawBase64, sampleRate, 1) : rawBase64;
      const finalMimeType = isPcm ? "audio/wav" : rawMime;

      return Response.json({
        audioBase64: finalBase64,
        mimeType: finalMimeType
      });
    }

    return Response.json({ error: lastError }, { status: 500 });
  } catch (err) {
    return Response.json(
      { error: err?.message || "Terjadi kesalahan pada server TTS." },
      { status: 500 }
    );
  }
};
          
