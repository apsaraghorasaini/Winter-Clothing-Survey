
const STORAGE_KEY = "winterStyleResponses";

// ==========================================
// 1. SURVEY QUESTIONS
// ==========================================

const questions = [
  {
    key: "age",
    title: "What is your age group?",
    type: "radio",
    options: [
      "Below 18",
      "18-25",
      "26-35",
      "36-45",
      "Above 45"
    ]
  },
  {
    key: "gender",
    title: "What is your gender? (Optional)",
    type: "radio",
    required: false,
    options: [
      "Female",
      "Male",
      "Non-binary",
      "Prefer not to say"
    ]
  },
  {
    key: "clothing",
    title: "Which winter clothing item do you prefer most?",
    type: "radio",
    options: [
      "Jacket",
      "Sweater",
      "Coat",
      "Hoodie",
      "Other"
    ]
  },
  {
    key: "color",
    title: "Which winter clothing colours do you prefer?",
    type: "radio",
    options: [
      "Black and Grey",
      "Blue and Navy",
      "White and Beige",
      "Brown and Earth Tones",
      "Bright Colours"
    ]
  },
  {
    key: "frequency",
    title: "How often do you purchase winter clothes?",
    type: "radio",
    options: [
      "Once a month",
      "Every 2 to 3 months",
      "Once a season",
      "Only when needed"
    ]
  },
  {
    key: "platform",
    title: "Where do you usually shop for winter clothes?",
    type: "radio",
    options: [
      "Online Shopping",
      "Shopping Mall",
      "Local Store",
      "Brand Store"
    ]
  },
  {
    key: "budget",
    title: "How much do you usually spend on winter clothes per season?",
    type: "radio",
    options: [
      "Below ₩50,000",
      "₩50,000 – ₩100,000",
      "₩100,001 – ₩200,000",
      "₩200,001 – ₩300,000",
      "Above ₩300,000"
    ]
  },
  {
    key: "factor",
    title: "What is the most important factor when buying winter clothes?",
    type: "radio",
    options: [
      "Price",
      "Quality",
      "Warmth",
      "Style and Design",
      "Brand"
    ]
  },
  {
    key: "material",
    title: "Which material do you prefer for winter clothing?",
    type: "radio",
    options: [
      "Wool",
      "Cotton",
      "Fleece",
      "Down or Synthetic Insulation",
      "No Preference"
    ]
  },
  {
    key: "shopping",
    title: "How often do you shop online for winter clothes?",
    type: "radio",
    options: [
      "Always",
      "Often",
      "Sometimes",
      "Rarely",
      "Never"
    ]
  },
  {
    key: "satisfaction",
    title: "How satisfied are you with your winter clothing purchases?",
    type: "radio",
    options: [
      "1 - Very Unsatisfied",
      "2 - Unsatisfied",
      "3 - Neutral",
      "4 - Satisfied",
      "5 - Very Satisfied"
    ]
  },
  {
    key: "suggestion",
    title: "What improvement would you like to see in winter clothing?",
    type: "textarea",
    required: false,
    help: "Optional: Share any suggestion in a few words."
  }
];

let currentQuestion = 0;
let answers = {};
let charts = {};

// ==========================================
// 2. HTML ELEMENTS
// ==========================================

const questionContainer = document.getElementById("question-container");
const progressBar = document.getElementById("progress-bar");
const questionCount = document.getElementById("question-count");

const previousBtn = document.getElementById("previous-btn");
const nextBtn = document.getElementById("next-btn");
const submitBtn = document.getElementById("submit-btn");

const surveyMessage = document.getElementById("survey-message");
const surveyForm = document.getElementById("survey-form");

// ==========================================
// 3. OLD DATA CONVERSION
// ==========================================

// Convert old dollar budget labels to Korean Won labels.
// This updates category names, not historical exchange rates.

function normalizeBudget(value) {
  const budgetMapping = {
    "Below $50": "Below ₩50,000",

    "$50–$100": "₩50,000 – ₩100,000",
    "$50-$100": "₩50,000 – ₩100,000",
    "$50â€“$100": "₩50,000 – ₩100,000",

    "$101–$200": "₩100,001 – ₩200,000",
    "$101-$200": "₩100,001 – ₩200,000",
    "$101â€“$200": "₩100,001 – ₩200,000",

    "$201–$300": "₩200,001 – ₩300,000",
    "$201-$300": "₩200,001 – ₩300,000",
    "$201â€“$300": "₩200,001 – ₩300,000",

    "Above $300": "Above ₩300,000"
  };

  return budgetMapping[value] || value || "";
}

// Fix old shopping frequency labels.

function normalizeFrequency(value) {
  const frequencyMapping = {
    "Every 2–3 months": "Every 2 to 3 months",
    "Every 2-3 months": "Every 2 to 3 months",
    "Every 2â€“3 months": "Every 2 to 3 months"
  };

  return frequencyMapping[value] || value || "";
}

// ==========================================
// 4. GET SAVED RESPONSES
// ==========================================

function getResponses() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    if (!Array.isArray(saved)) {
      return [];
    }

    // Update old saved data automatically.
    const updated = saved.map(response => ({
      ...response,
      budget: normalizeBudget(response.budget),
      frequency: normalizeFrequency(response.frequency)
    }));

    // Save the corrected data.
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(updated)
    );

    return updated;

  } catch (error) {
    console.error("Could not read saved responses:", error);
    return [];
  }
}

// ==========================================
// 5. DISPLAY SURVEY QUESTION
// ==========================================

function displayQuestion() {
  const question = questions[currentQuestion];

  const selectedAnswer = answers[question.key] || "";

  questionCount.textContent =
    `Question ${currentQuestion + 1} of ${questions.length}`;

  progressBar.style.width =
    `${((currentQuestion + 1) / questions.length) * 100}%`;

  let answerHTML = "";

  if (question.type === "textarea") {

    answerHTML = `
      <textarea
        class="text-answer"
        id="current-text-answer"
        name="${question.key}"
        rows="4"
        placeholder="Write your suggestion here..."
      >${escapeHTML(selectedAnswer)}</textarea>
    `;

  } else {

    answerHTML = `
      <div class="options-grid">
        ${question.options.map(option => `
          <label class="option-label">
            <input
              type="radio"
              name="${question.key}"
              value="${escapeHTML(option)}"
              ${selectedAnswer === option ? "checked" : ""}
            />
            <span>${escapeHTML(option)}</span>
          </label>
        `).join("")}
      </div>
    `;
  }

  questionContainer.innerHTML = `
    <h3 class="question-title">
      <span class="question-number">${currentQuestion + 1}</span>
      ${escapeHTML(question.title)}
    </h3>

    ${question.help
      ? `<p class="question-help">${escapeHTML(question.help)}</p>`
      : ""
    }

    ${answerHTML}
  `;

  previousBtn.style.visibility =
    currentQuestion === 0 ? "hidden" : "visible";

  nextBtn.classList.toggle(
    "hidden",
    currentQuestion === questions.length - 1
  );

  submitBtn.classList.toggle(
    "hidden",
    currentQuestion !== questions.length - 1
  );

  surveyMessage.textContent = "";
}

// ==========================================
// 6. SAVE CURRENT ANSWER
// ==========================================

function saveCurrentAnswer() {
  const question = questions[currentQuestion];

  if (question.type === "textarea") {

    const field = document.getElementById("current-text-answer");

    answers[question.key] = field
      ? field.value.trim()
      : "";

    return true;
  }

  const selected = document.querySelector(
    `input[name="${question.key}"]:checked`
  );

  if (!selected) {

    if (question.required === false) {
      answers[question.key] = "";
      return true;
    }

    surveyMessage.textContent =
      "Please select an answer before continuing.";

    return false;
  }

  answers[question.key] = selected.value;

  return true;
}

// ==========================================
// 7. NEXT BUTTON
// ==========================================

nextBtn.addEventListener("click", () => {

  if (!saveCurrentAnswer()) return;

  if (currentQuestion < questions.length - 1) {

    currentQuestion++;

    displayQuestion();
  }

});

// ==========================================
// 8. PREVIOUS BUTTON
// ==========================================

previousBtn.addEventListener("click", () => {

  saveCurrentAnswer();

  if (currentQuestion > 0) {

    currentQuestion--;

    displayQuestion();
  }

});

// ==========================================
// 9. SUBMIT SURVEY
// ==========================================

surveyForm.addEventListener("submit", event => {

  event.preventDefault();

  if (!saveCurrentAnswer()) return;

  const incomplete = questions.find(question =>
    question.required !== false &&
    !answers[question.key]
  );

  if (incomplete) {

    surveyMessage.textContent =
      `Please answer this question: ${incomplete.title}`;

    return;
  }

  const responses = getResponses();

  const response = {
    ...answers,
    date: new Date().toISOString(),
    responseNumber: responses.length + 1
  };

  try {

    responses.push(response);

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(responses)
    );

    answers = {};
    currentQuestion = 0;

    displayQuestion();

    updateDashboard();

    surveyMessage.textContent =
      "Thank you! Your response has been recorded successfully.";

    surveyMessage.style.color = "#28734B";

    surveyForm.reset();

    document.getElementById("results").scrollIntoView({
      behavior: "smooth"
    });

  } catch (error) {

    console.error("Could not save response:", error);

    surveyMessage.textContent =
      "Unable to save your response. Please check your browser storage.";

    surveyMessage.style.color = "#A44A32";
  }

});

// ==========================================
// 10. MOST COMMON ANSWER
// ==========================================

function mostCommon(responses, key) {

  const counts = {};

  responses.forEach(response => {

    const value = response[key];

    if (value) {
      counts[value] = (counts[value] || 0) + 1;
    }

  });

  const sorted = Object.entries(counts)
    .sort((a, b) => b[1] - a[1]);

  return sorted.length ? sorted[0][0] : "—";
}

// ==========================================
// 11. COUNT ANSWERS
// ==========================================

function countAnswers(responses, key, options) {

  return options.map(option =>

    responses.filter(response =>
      response[key] === option
    ).length

  );

}

// ==========================================
// 12. CREATE CHART
// ==========================================

function createChart(canvasId, type, labels, values) {

  const canvas = document.getElementById(canvasId);

  if (!canvas || typeof Chart === "undefined") return;

  if (charts[canvasId]) {
    charts[canvasId].destroy();
  }

  charts[canvasId] = new Chart(canvas, {

    type,

    data: {

      labels,

      datasets: [{

        label: "Number of Responses",

        data: values,

        backgroundColor: [
          "#172B4D",
          "#547DAA",
          "#A9C7E8",
          "#C58B68",
          "#D7E4F3",
          "#7895B5"
        ],

        borderColor: "#FFFFFF",

        borderWidth: 2,

        borderRadius: type === "bar" ? 6 : 0

      }]

    },

    options: {

      responsive: true,

      maintainAspectRatio: true,

      plugins: {

        legend: {

          display: type !== "bar",

          position: "bottom"

        },

        tooltip: {

          callbacks: {

            label: function(context) {

              return `Number of Responses: ${context.raw}`;

            }

          }

        }

      },

      scales: type === "bar" ? {

        y: {

          beginAtZero: true,

          ticks: {
            precision: 0
          }

        }

      } : {}

    }

  });

}

// ==========================================
// 13. UPDATE DASHBOARD
// ==========================================

function updateDashboard() {

  const responses = getResponses();

  const totalElement =
    document.getElementById("total-responses");

  const popularElement =
    document.getElementById("popular-clothing");

  const onlineElement =
    document.getElementById("online-shoppers");

  const ratingElement =
    document.getElementById("average-rating");

  // Total responses

  if (totalElement) {
    totalElement.textContent = responses.length;
  }

  // Most popular clothing

  if (popularElement) {
    popularElement.textContent =
      mostCommon(responses, "clothing");
  }

  // Online shopping percentage

  const onlineCount = responses.filter(response =>
    ["Always", "Often", "Sometimes"].includes(response.shopping)
  ).length;

  const onlinePercentage = responses.length
    ? Math.round(
        (onlineCount / responses.length) * 100
      )
    : 0;

  if (onlineElement) {
    onlineElement.textContent = `${onlinePercentage}%`;
  }

  // Average satisfaction rating

  const ratings = responses

    .map(response => {

      const match = String(
        response.satisfaction || ""
      ).match(/^([1-5])/);

      return match ? Number(match[1]) : null;

    })

    .filter(rating => rating !== null);

  const average = ratings.length

    ? (
        ratings.reduce((sum, rating) => sum + rating, 0) /
        ratings.length
      ).toFixed(1)

    : "0";

  if (ratingElement) {
    ratingElement.textContent = `${average} / 5`;
  }

  // ========================================
  // CLOTHING PREFERENCE CHART
  // ========================================

  const clothingOptions = [
    "Jacket",
    "Sweater",
    "Coat",
    "Hoodie",
    "Other"
  ];

  createChart(
    "clothingChart",
    "doughnut",
    clothingOptions,
    countAnswers(responses, "clothing", clothingOptions)
  );

  // ========================================
  // SHOPPING FREQUENCY CHART
  // ========================================

  const frequencyOptions = [
    "Once a month",
    "Every 2 to 3 months",
    "Once a season",
    "Only when needed"
  ];

  createChart(
    "frequencyChart",
    "bar",
    frequencyOptions,
    countAnswers(responses, "frequency", frequencyOptions)
  );

  // ========================================
  // SHOPPING PLATFORM CHART
  // ========================================

  const platformOptions = [
    "Online Shopping",
    "Shopping Mall",
    "Local Store",
    "Brand Store"
  ];

  createChart(
    "platformChart",
    "pie",
    platformOptions,
    countAnswers(responses, "platform", platformOptions)
  );

  // ========================================
  // WINTER CLOTHING BUDGET CHART
  // ALL PRICES IN KOREAN WON
  // ========================================

  const budgetOptions = [
    "Below ₩50,000",
    "₩50,000 – ₩100,000",
    "₩100,001 – ₩200,000",
    "₩200,001 – ₩300,000",
    "Above ₩300,000"
  ];

  createChart(
    "budgetChart",
    "bar",
    budgetOptions,
    countAnswers(responses, "budget", budgetOptions)
  );

  // ========================================
  // RECENT SURVEY RESPONSES TABLE
  // ========================================

  const tableBody =
    document.getElementById("responses-table");

  if (!tableBody) return;

  if (responses.length === 0) {

    tableBody.innerHTML = `
      <tr>
        <td colspan="6" class="empty-row">
          No responses yet. Complete the survey to see results.
        </td>
      </tr>
    `;

    return;
  }

  tableBody.innerHTML = responses

    .slice(-10)

    .reverse()

    .map(response => `

      <tr>

        <td>
          ${escapeHTML(formatDate(response.date))}
        </td>

        <td>
          ${escapeHTML(response.age)}
        </td>

        <td>
          ${escapeHTML(response.clothing)}
        </td>

        <td>
          ${escapeHTML(response.platform)}
        </td>

        <td>
          ${escapeHTML(response.budget)}
        </td>

        <td>
          ${escapeHTML(response.satisfaction)}
        </td>

      </tr>

    `).join("");

}

// ==========================================
// 14. FORMAT DATE
// ==========================================

function formatDate(value) {

  if (!value) return "";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString();

}

// ==========================================
// 15. ESCAPE HTML
// ==========================================

function escapeHTML(value) {

  return String(value ?? "").replace(
    /[&<>"']/g,

    character => ({

      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"

    })[character]

  );

}

// ==========================================
// 16. CSV EXPORT
// ==========================================

function csvCell(value) {

  let text = String(value ?? "");

  // Prevent spreadsheet formula execution.

  if (/^[=+\-@]/.test(text)) {
    text = "'" + text;
  }

  return `"${text.replace(/"/g, '""')}"`;

}

function exportCSV() {

  const responses = getResponses();

  if (responses.length === 0) {

    alert("There are no survey responses to download yet.");

    return;
  }

  const fields = [

    ["Date", "date"],
    ["Age Group", "age"],
    ["Gender", "gender"],
    ["Preferred Winter Clothing", "clothing"],
    ["Preferred Colour", "color"],
    ["Purchase Frequency", "frequency"],
    ["Shopping Platform", "platform"],
    ["Seasonal Budget (KRW)", "budget"],
    ["Most Important Purchase Factor", "factor"],
    ["Preferred Material", "material"],
    ["Online Shopping Frequency", "shopping"],
    ["Satisfaction", "satisfaction"],
    ["Suggested Improvement", "suggestion"]

  ];

  const rows = [

    fields.map(field => field[0]),

    ...responses.map(response =>

      fields.map(field =>

        field[1] === "date"

          ? formatDate(response.date)

          : field[1] === "budget"

            ? normalizeBudget(response.budget)

            : response[field[1]]

      )

    )

  ];

  const csvContent = rows

    .map(row =>
      row.map(csvCell).join(",")
    )

    .join("\r\n");

  const blob = new Blob(

    ["\uFEFF" + csvContent],

    {
      type: "text/csv;charset=utf-8;"
    }

  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;

  link.download = "WinterStyle_Survey_Responses.csv";

  document.body.appendChild(link);

  link.click();

  link.remove();

  URL.revokeObjectURL(url);

}

// ==========================================
// 17. EXPORT BUTTON
// ==========================================

const exportButton =
  document.getElementById("export-btn");

if (exportButton) {

  exportButton.addEventListener(
    "click",
    exportCSV
  );

}

// ==========================================
// 18. REFRESH BUTTON
// ==========================================

const refreshButton =
  document.getElementById("refresh-btn");

if (refreshButton) {

  refreshButton.addEventListener(
    "click",
    updateDashboard
  );

}

// ==========================================
// 19. INITIALIZE WEBSITE
// ==========================================

displayQuestion();

updateDashboard();
