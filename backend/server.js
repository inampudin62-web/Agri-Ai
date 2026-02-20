const express = require("express");
const cors = require("cors");
require("dotenv").config();
const authRoutes = require("./routes/auth");
const fetch = require("node-fetch");

const OpenAI = require("openai").default;

const app = express();
app.use(cors());
app.use(express.json());
const path = require("path");
app.use(express.static(path.join(__dirname, "../frontend")));
app.use("/api", authRoutes);


const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

app.get("/", (req, res) => {
  res.send("Agri-Ai Backend Running with OpenAI 🚀");
});

app.post("/api/crop-advice", async (req, res) => {
  try {
    const { temp, humidity, wind } = req.body;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You are an agriculture expert AI assistant for Indian farmers."
        },
        {
          role: "user",
          content: `Temperature: ${temp}°C, Humidity: ${humidity}%, Wind Speed: ${wind} km/h. Give smart farming advice for today.`
        }
      ]
    });

    res.json({
      advice: completion.choices[0].message.content
    });

  } catch (error) {
    console.error("Crop Advice Error:", error);
    res.status(500).json({ error: "Failed to generate crop advice" });
  }
});


app.get("/api/weather", async (req, res) => {
  try {
    const { lat, lon, city } = req.query;

    let url = "";

    if (lat && lon) {
      url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${process.env.WEATHER_API_KEY}`;
    } else if (city) {
      url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${process.env.WEATHER_API_KEY}`;
    } else {
      return res.status(400).json({ error: "No location provided" });
    }

    const response = await fetch(url);
    const data = await response.json();

    if (!data.main) {
      return res.status(400).json({ error: "Invalid weather data" });
    }

    res.json({
      temp: data.main.temp,
      humidity: data.main.humidity,
      wind: data.wind.speed,
      description: data.weather[0].description
    });

  } catch (error) {
    console.error("Weather Error:", error);
    res.status(500).json({ error: "Weather fetch failed" });
  }
});
app.post("/api/ai", async (req, res) => {
  try {
    const { message } = req.body;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You are Agri-AI, an agriculture assistant helping farmers with crops, fertilizers, weather and market advice."
        },
        {
          role: "user",
          content: message
        }
      ]
    });

    res.json({
      reply: completion.choices[0].message.content
    });

  } catch (error) {
    console.error("OpenAI Error:", error);
    res.status(500).json({ error: "AI failed" });
  }
});

const multer = require("multer");
const upload = multer({ storage: multer.memoryStorage() });

app.post("/api/disease", upload.single("image"), async (req, res) => {
    try {
        const base64Image = req.file.buffer.toString("base64");

        const response = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                {
                    role: "user",
                    content: [
                        { type: "text", text: "Analyze this plant image. Identify disease and give treatment." },
                        {
                            type: "image_url",
                            image_url: {
                                url: `data:image/jpeg;base64,${base64Image}`
                            }
                        }
                    ]
                }
            ]
        });

        res.json({ reply: response.choices[0].message.content });

    } catch (error) {
        console.error(error);
        res.status(500).json({ reply: "Disease detection failed." });
    }
});

app.post("/api/ai", async (req, res) => {
    try {
        const { message } = req.body;

        const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                { role: "system", content: "You are an agricultural expert helping farmers." },
                { role: "user", content: message }
            ],
        });

        res.json({
            reply: completion.choices[0].message.content
        });

    } catch (error) {
        console.error("AI Error:", error);
        res.status(500).json({ reply: "AI connection failed." });
    }
});

app.get("/api/news", async (req, res) => {
    try {
        const response = await fetch(
            `https://newsapi.org/v2/everything?q=agriculture&language=en&sortBy=publishedAt&apiKey=${process.env.NEWS_API_KEY}`
        );

        const data = await response.json();

        if (data.status !== "ok") {
            console.error("News API returned error:", data);
            return res.status(500).json({ error: "News API failed" });
        }

        res.json(data.articles.slice(0, 5));

    } catch (error) {
        console.error("Server error:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});
app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});
