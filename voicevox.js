const fetch = require("node-fetch");
const fs = require("fs");

const VOICEVOX_URL = "http://172.16.2.100:50021";

async function synthesize(text) {
  try {
    // audio_query を作成
    const query = await fetch(`${VOICEVOX_URL}/audio_query?text=${encodeURIComponent(text)}&speaker=1`, {
      method: "POST"
    }).then(res => res.json());

    // 音声合成
    const audio = await fetch(`${VOICEVOX_URL}/synthesis?speaker=1`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(query)
    });

    const buffer = await audio.arrayBuffer();
    fs.writeFileSync("voice.wav", Buffer.from(buffer));
    console.log("✅ voice.wav が生成されました");
  } catch (err) {
    console.error("❌ エラー:", err);
  }
}

// 実行
synthesize("こんにちは！");
