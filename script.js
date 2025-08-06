const searchBtn = document.getElementById("searchBtn");
const wordInput = document.getElementById("wordInput");
const resultDiv = document.getElementById("result");
const errorDiv = document.getElementById("error");
const historyList = document.getElementById("historyList");
const dailyWord = document.getElementById("dailyWord");
const langSelect = document.getElementById("langSelect");

// 🔍 Search
searchBtn.addEventListener("click", () => {
  const word = wordInput.value.trim();
  if (!word) return;
  fetchMeaning(word);
});

function fetchMeaning(word) {
  fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`)
    .then(res => res.json())
    .then(data => {
      if (data.title) {
        resultDiv.classList.add("hidden");
        errorDiv.classList.remove("hidden");
      } else {
        const meaning = data[0].meanings[0];
        const phonetic = data[0].phonetics[0]?.text || "N/A";

        document.getElementById("wordTitle").textContent = data[0].word;
        document.getElementById("partOfSpeech").textContent = meaning.partOfSpeech;
        document.getElementById("definition").textContent = meaning.definitions[0].definition;
        document.getElementById("phonetics").textContent = phonetic;

        resultDiv.classList.remove("hidden");
        errorDiv.classList.add("hidden");

        updateHistory(data[0].word);
        translateWord(data[0].word);
      }
    })
    .catch(() => {
      resultDiv.classList.add("hidden");
      errorDiv.classList.remove("hidden");
    });
}

// 🗣️ Speak
document.getElementById("speakBtn").addEventListener("click", () => {
  const word = document.getElementById("wordTitle").textContent;
  const utterance = new SpeechSynthesisUtterance(word);
  speechSynthesis.speak(utterance);
});

// 📋 Copy
document.getElementById("copyBtn").addEventListener("click", () => {
  const text = `
Word: ${document.getElementById("wordTitle").textContent}
Part of Speech: ${document.getElementById("partOfSpeech").textContent}
Meaning: ${document.getElementById("definition").textContent}
Phonetics: ${document.getElementById("phonetics").textContent}
  `;
  navigator.clipboard.writeText(text).then(() => {
    alert("Copied to clipboard!");
  });
});

// 🔁 Word history
function updateHistory(word) {
  let history = JSON.parse(localStorage.getItem("wordwise-history")) || [];
  history.unshift(word);
  history = [...new Set(history)].slice(0, 5);
  localStorage.setItem("wordwise-history", JSON.stringify(history));
  renderHistory();
}

function renderHistory() {
  let history = JSON.parse(localStorage.getItem("wordwise-history")) || [];
  historyList.innerHTML = "";
  history.forEach(w => {
    const li = document.createElement("li");
    li.textContent = w;
    li.classList.add("cursor-pointer", "hover:underline");
    li.addEventListener("click", () => fetchMeaning(w));
    historyList.appendChild(li);
  });
}

// 🌟 Word of the day
function fetchWordOfTheDay() {
  const maxAttempts = 10; // Avoid infinite loop
  let attempt = 0;

  function getValidWord() {
    fetch("https://random-word-api.herokuapp.com/word")
      .then(res => res.json())
      .then(data => {
        const randomWord = data[0];
        // Now check if it's available in the dictionary
        fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${randomWord}`)
          .then(res => res.json())
          .then(dictData => {
            if (!dictData.title) {
              // Valid word found!
              dailyWord.textContent = randomWord;
              dailyWord.onclick = () => fetchMeaning(randomWord);
            } else {
              // Word not found, try again
              attempt++;
              if (attempt < maxAttempts) {
                getValidWord();
              } else {
                dailyWord.textContent = "unavailable";
              }
            }
          })
          .catch(() => {
            // Error fetching dictionary, fallback
            dailyWord.textContent = "unavailable";
          });
      });
  }

  getValidWord();
}


// 🌍 Translate using MyMemory API
function translateWord(word) {
  const lang = langSelect.value;
  fetch(`https://api.mymemory.translated.net/get?q=${word}&langpair=en|${lang}`)
    .then(res => res.json())
    .then(data => {
      document.getElementById("translatedWord").textContent = data.responseData.translatedText;
    });
}

// 🚀 Init
renderHistory();
fetchWordOfTheDay();
