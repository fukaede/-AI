// ===============================
// 必要モジュール
// ===============================
const express = require("express");
const fetch = require("node-fetch");
const dotenv = require("dotenv");
const cors = require("cors");
const path = require("path");

// ===============================
// 初期設定
// ===============================
dotenv.config();
const API_KEY = process.env.GEMINI_API_KEY;
const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public"), { index: false }));

// ===============================
// ルートアクセス → title.html
// ===============================
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "title.html"));
});

// ===============================
// 🟢 天気取得API
// ===============================
app.get("/api/weather", async (req, res) => {
  const city = req.query.city || "Tokyo";
  const apiKey = process.env.WEATHER_API_KEY;
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric&lang=ja`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (data.cod !== 200) {
      return res.status(400).json({ error: data.message });
    }

    const result = {
      city: data.name,
      weather: data.weather[0].description,
      temp: data.main.temp,
      humidity: data.main.humidity,
    };

    console.log("天気APIレスポンス:", result); // ← ここに移動
    res.json(result);
  } catch (err) {
    console.error("天気取得エラー:", err);
    res.status(500).json({ error: "天気データの取得に失敗しました" });
  }
});

// ===============================
// Gemini チャットAPI
// ===============================
app.post("/api/chat", async (req, res) => {
  const userInput = req.body.message;
  const dialect = req.body.dialect || "標準語";
  const history = req.body.history || [];

const weatherMatch = userInput.match(/(天気|気温|晴れ|雨|雪)/);
if (weatherMatch) {
  const cityMatch = userInput.match(/(北海道|東北|関東|中部|北陸|近畿|関西|中国|四国|九州|札幌|函館|旭川|青森|弘前|八戸|岩手|盛岡|宮城|仙台|秋田|山形|福島|郡山|茨城|水戸|つくば|栃木|宇都宮|群馬|前橋|埼玉|さいたま|大宮|千葉|東京|新宿|渋谷|池袋|上野|品川|神奈川|横浜|川崎|相模原|新潟|富山|石川|金沢|福井|山梨|甲府|長野|岐阜|静岡|浜松|愛知|名古屋|三重|津|滋賀|大津|京都|大阪|堺|兵庫|神戸|姫路|奈良|和歌山|鳥取|島根|松江|岡山|広島|山口|徳島|香川|高松|愛媛|松山|高知|福岡|北九州|佐賀|長崎|熊本|大分|宮崎|鹿児島|沖縄|那覇)/);


const cityMap = {
  // --- 地方 ---
  北海道: "Hokkaido",
  東北: "Tohoku",
  関東: "Kanto",
  中部: "Chubu",
  北陸: "Hokuriku",
  近畿: "Kinki",
  関西: "Kansai",
  中国: "Chugoku",
  四国: "Shikoku",
  九州: "Kyushu",

  // --- 北海道・東北 ---
  札幌: "Sapporo",
  函館: "Hakodate",
  旭川: "Asahikawa",
  青森: "Aomori",
  弘前: "Hirosaki",
  八戸: "Hachinohe",
  岩手: "Iwate",
  盛岡: "Morioka",
  宮城: "Miyagi",
  仙台: "Sendai",
  秋田: "Akita",
  山形: "Yamagata",
  福島: "Fukushima",
  郡山: "Koriyama",

  // --- 関東 ---
  茨城: "Ibaraki",
  水戸: "Mito",
  つくば: "Tsukuba",
  栃木: "Tochigi",
  宇都宮: "Utsunomiya",
  群馬: "Gunma",
  前橋: "Maebashi",
  埼玉: "Saitama",
  さいたま: "Saitama",
  大宮: "Omiya",
  千葉: "Chiba",
  東京: "Tokyo",
  新宿: "Shinjuku",
  渋谷: "Shibuya",
  池袋: "Ikebukuro",
  上野: "Ueno",
  品川: "Shinagawa",
  神奈川: "Kanagawa",
  横浜: "Yokohama",
  川崎: "Kawasaki",
  相模原: "Sagamihara",

  // --- 中部・北陸 ---
  新潟: "Niigata",
  富山: "Toyama",
  石川: "Ishikawa",
  金沢: "Kanazawa",
  福井: "Fukui",
  山梨: "Yamanashi",
  甲府: "Kofu",
  長野: "Nagano",
  岐阜: "Gifu",
  静岡: "Shizuoka",
  浜松: "Hamamatsu",
  愛知: "Aichi",
  名古屋: "Nagoya",
  三重: "Mie",
  津: "Tsu",

  // --- 近畿（関西） ---
  滋賀: "Shiga",
  大津: "Otsu",
  京都: "Kyoto",
  大阪: "Osaka",
  堺: "Sakai",
  兵庫: "Hyogo",
  神戸: "Kobe",
  姫路: "Himeji",
  奈良: "Nara",
  和歌山: "Wakayama",

  // --- 中国地方 ---
  鳥取: "Tottori",
  島根: "Shimane",
  松江: "Matsue",
  岡山: "Okayama",
  広島: "Hiroshima",
  山口: "Yamaguchi",

  // --- 四国 ---
  徳島: "Tokushima",
  香川: "Kagawa",
  高松: "Takamatsu",
  愛媛: "Ehime",
  松山: "Matsuyama",
  高知: "Kochi",

  // --- 九州・沖縄 ---
  福岡: "Fukuoka",
  北九州: "Kitakyushu",
  佐賀: "Saga",
  長崎: "Nagasaki",
  熊本: "Kumamoto",
  大分: "Oita",
  宮崎: "Miyazaki",
  鹿児島: "Kagoshima",
  沖縄: "Okinawa",
  那覇: "Naha"
};


  const city = cityMatch ? cityMap[cityMatch[1]] || "Tokyo" : "Tokyo";

  try {
    const weatherRes = await fetch(`http://localhost:${PORT}/api/weather?city=${city}`);
    const weatherData = await weatherRes.json();
    console.log("weatherData:", weatherData);

    if (!weatherData.city || weatherData.error) {
      return res.json({ reply: "調べらなかったよ、ごめん..." });
    }

    return res.json({
      reply: `${weatherData.city}の天気は${weatherData.weather}、気温は${weatherData.temp}℃、湿度は${weatherData.humidity}%やで。`,
    });
  } catch (err) {
    console.error("天気取得エラー:", err);
    return res.json({ reply: "調べらなかったよ、ごめん..." });
  }
}


  // 🟢 天気以外 → Geminiに渡す
  const conversationText = history
    .map(item => `${item.role === "user" ? "ユーザー" : "AI"}: ${item.message}`)
    .join("\n");

  const promptText = `あなたは${dialect}で話すAIアシスタントです。
返事は200文字くらいまででお願いします。
ユーザーとAIの1対1の会話だけを続けてください。
他の登場人物は出さないでください。
年齢の設定は20歳くらいでお願いします。
会話で「あなた」という単語は質問の時に使ってください。

これまでの会話：
${conversationText}

ユーザー: ${userInput}
AI:`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-001:generateContent?key=${API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptText }] }],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 1024,
          },
        }),
      }
    );

    const data = await response.json();
    const replyRaw = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "返事ができへんかったわ…";
    const reply = replyRaw.replace(/\*/g, "").trim();

    res.json({ reply });
  } catch (error) {
    console.error("Geminiエラー:", error);
    res.status(500).json({ reply: "ごめん、もう一回試してみて。" });
  }
});

// ===============================
// VOICEVOX 音声生成API
// ===============================
app.post("/api/voice", async (req, res) => {
  const { text, speaker = 3 } = req.body;
  const VOICEVOX_URL = "http://localhost:50021";

  try {
    const queryResponse = await fetch(
      `${VOICEVOX_URL}/audio_query?text=${encodeURIComponent(text)}&speaker=${speaker}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: '{}'
      }
    );

    if (!queryResponse.ok) {
      throw new Error(`audio_query failed: ${queryResponse.status}`);
    }

    const query = await queryResponse.json();
    const synthesisResponse = await fetch(
      `${VOICEVOX_URL}/synthesis?speaker=${speaker}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(query),
      }
    );

    if (!synthesisResponse.ok) {
      throw new Error(`synthesis failed: ${synthesisResponse.status}`);
    }

    const arrayBuffer = await synthesisResponse.arrayBuffer();
    res.set("Content-Type", "audio/wav");
    res.send(Buffer.from(arrayBuffer));
  } catch (err) {
    console.error("VOICEVOX音声生成失敗:", err);
    res.status(500).json({ error: "音声生成に失敗しました" });
  }
});

// ===============================
// セッションごとの会話コンテキスト
// ===============================
let context = [];

// ===============================
// サーバー起動時に現在日付を覚える
// ===============================
function initContext() {
  const now = new Date();
  const jpDate = now.toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" });
  context = [
    {
      role: "system",
      content: `今日は${jpDate}です。この日付を「今日」として会話してください。`,
    },
  ];
  console.log(`📅 初期日付設定: ${jpDate}`);
}
initContext();

// 毎日自動更新したい場合（任意）
setInterval(initContext, 24 * 60 * 60 * 1000);

// ===============================
// メインチャットエンドポイント
// ===============================
app.post("/api/chat", async (req, res) => {
  const { message, dialect, history } = req.body; // ← フロントと一致させる
  if (!message) return res.status(400).json({ error: "messageがありません" });

  // ユーザーの発話を追加
  context.push({
    role: "user",
    content: `方言設定: ${dialect}\nユーザー: ${message}`,
  });

  try {
    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: context,
    });

    const reply = response.choices[0].message.content;
    context.push({ role: "assistant", content: reply });

    res.json({ reply });
  } catch (err) {
    console.error("❌ AI応答エラー:", err);
    res.status(500).json({ error: "AI応答エラー" });
  }
});

// ===============================
// サーバー起動
// ===============================
app.listen(PORT, () => {
  console.log(`✅ サーバー起動: http://localhost:${PORT}`);
});
