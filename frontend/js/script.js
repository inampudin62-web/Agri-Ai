const micBtn = document.getElementById("micBtn");
const stopBtn = document.getElementById("stopBtn");
const voiceText = document.getElementById("voiceText");

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

function speak(text) {

    // Stop any current speech before starting new one
    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = "en-IN";
    speech.rate = 0.95;
    speech.pitch = 1;

    window.speechSynthesis.speak(speech);
}
function logout() {
    localStorage.clear();
    window.location.href = "login.html";
}


function generateAIResponse(input) {
    input = input.toLowerCase();


    if (!localStorage.getItem("token")) {
    window.location.href = "login.html";
}

    if (input.includes("weather")) {
        return "Today's weather is sunny with moderate humidity.";
    }
    else if (input.includes("price") || input.includes("market")) {
        return "Rice price is 2400 rupees and cotton is 7200 rupees today.";
    }
    else if (input.includes("hello") || input.includes("hi")) {
        return "Hello farmer Jithendra. How can I assist you today?";
    }
    else {
        return "I am your Agri AI assistant. Please ask about weather, crops or market trends.";
    }
}

if (SpeechRecognition) {

    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.continuous = false;

    micBtn.addEventListener("click", () => {
        recognition.start();
        voiceText.innerText = "Listening...";
        micBtn.classList.add("listening");
    });

   stopBtn.addEventListener("click", () => {
    recognition.stop();
    window.speechSynthesis.cancel();   // 🔥 THIS STOPS AI VOICE
    micBtn.classList.remove("listening");
    voiceText.innerText = "Stopped.";
});

recognition.onresult = async (event) => {

    const transcript = event.results[0][0].transcript;
    voiceText.innerText = "You said: " + transcript;

    voiceText.innerText = "Thinking... 🤖";

    try {
        const response = await fetch("http://localhost:5000/api/ai", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ message: transcript })
        });

        const data = await response.json();

        voiceText.innerText = "AI: " + data.reply;
        speak(data.reply);

    } catch (error) {
        voiceText.innerText = "Error connecting to AI.";
    }
};

    recognition.onend = () => {
        micBtn.classList.remove("listening");
    };

    recognition.onerror = (event) => {
        voiceText.innerText = "Error: " + event.error;
        micBtn.classList.remove("listening");
    };

} else {
    voiceText.innerText = "Speech Recognition not supported.";
}
function loadWeather() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(async (position) => {

            const lat = position.coords.latitude;
            const lon = position.coords.longitude;

            const response = await fetch(
                `http://localhost:5000/api/weather?lat=${lat}&lon=${lon}`
            );

            const data = await response.json();
            // Fetch AI crop advice
const adviceResponse = await fetch("http://localhost:5000/api/crop-advice", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    temp: data.temp,
    humidity: data.humidity,
    wind: data.wind
  })
});

const adviceData = await adviceResponse.json();

document.getElementById("weatherAlert").innerText = adviceData.advice;


            document.getElementById("temp").innerText = data.temp + " °C";
            document.getElementById("humidity").innerText = data.humidity + " %";
            document.getElementById("wind").innerText = data.wind + " km/h";
            const alertBox = document.getElementById("weatherAlert");

if (data.temp > 35) {
    alertBox.innerText = "⚠ High temperature! Increase irrigation.";
}
else if (data.wind > 15) {
    alertBox.innerText = "⚠ Strong winds! Avoid spraying pesticides.";
}
else if (data.humidity > 85) {
    alertBox.innerText = "⚠ High humidity! Risk of fungal diseases.";
}
else {
    alertBox.innerText = "✅ Weather conditions are normal for farming.";
}


        });
    }
}

loadWeather();
async function analyzePlant() {
    const fileInput = document.getElementById("plantImage");
    const resultBox = document.getElementById("imageResult");

    if (!fileInput.files[0]) {
        resultBox.innerText = "Please upload an image.";
        return;
    }

    const formData = new FormData();
    formData.append("image", fileInput.files[0]);

    resultBox.innerText = "Analyzing plant...";

    const response = await fetch("http://localhost:5000/api/disease", {
        method: "POST",
        body: formData
    });

    const data = await response.json();
    resultBox.innerText = data.reply;
}
// ================= AI SEARCH =================

async function searchAI() {
    const inputElement = document.getElementById("aiInput");

    if (!inputElement) {
        console.error("aiInput not found in HTML");
        return;
    }

    const input = inputElement.value;

    if (!input) {
        alert("Please enter a question");
        return;
    }

    const resultBox = document.getElementById("aiResult");
    resultBox.innerText = "Thinking...";

    const response = await fetch("http://localhost:5000/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input })
    });

    const data = await response.json();
    resultBox.innerText = data.reply;
}
async function loadNews() {
    try {
        const response = await fetch("http://localhost:5000/api/news");
        const articles = await response.json();

        const newsContainer = document.getElementById("newsContainer");

        if (!newsContainer) {
            console.error("newsContainer not found!");
            return;
        }

        if (!Array.isArray(articles)) {
            console.error("News data is not array:", articles);
            return;
        }

        newsContainer.innerHTML = "";

        articles.forEach(article => {
            const newsItem = document.createElement("div");

            newsItem.innerHTML = `
                <h4>${article.title || "No Title"}</h4>
                <p>${article.description || ""}</p>
                <a href="${article.url}" target="_blank">Read More</a>
                <hr/>
            `;

            newsContainer.appendChild(newsItem);
        });

    } catch (error) {
        console.error("News loading failed:", error);
    }
}
document.addEventListener("DOMContentLoaded", function () {
    loadNews();
    loadWeather();
});