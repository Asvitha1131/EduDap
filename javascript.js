
// ======================================
// ADAPTED - INTERACTIVE LEARNING PLATFORM
// ======================================


// 1. LOCAL STORAGE

const QUIZ_KEY = "adaptEdQuizzes";
const RESULT_KEY = "adaptEdResults";

function readData(key) {
    try {
        const savedData = localStorage.getItem(key);
        return savedData ? JSON.parse(savedData) : [];
    } catch (error) {
        console.error("Unable to read saved data:", error);
        return [];
    }
}

function saveData(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;
    } catch (error) {
        alert("Unable to save data in this browser.");
        console.error("Storage error:", error);
        return false;
    }
}


// 2. GET HTML ELEMENTS

const quizForm = document.getElementById("quizForm");
const questionBuilder = document.getElementById("questionBuilder");
const addQuestionBtn = document.getElementById("addQuestionBtn");

const studentForm = document.getElementById("studentForm");
const quizSelect = document.getElementById("quizSelect");
const quizQuestions = document.getElementById("quizQuestions");
const submitQuizBtn = document.getElementById("submitQuizBtn");
const studentResult = document.getElementById("studentResult");

const teacherQuizList = document.getElementById("teacherQuizList");

let questionNumber = 0;


// 3. NAVIGATION BETWEEN PAGES

function showView(viewId) {

    document.querySelectorAll(".view").forEach(function(view) {
        view.classList.remove("active");
    });

    document.getElementById(viewId).classList.add("active");

    document.querySelectorAll(".nav-link").forEach(function(button) {
        button.classList.toggle(
            "active",
            button.dataset.view === viewId
        );
    });

    if (viewId === "reports") {
        renderReports();
    }

    if (viewId === "teacher") {
        renderTeacherQuizzes();
    }

    if (viewId === "student") {
        populateQuizSelect();
    }
}

document.querySelectorAll("[data-view]").forEach(function(button) {

    button.addEventListener("click", function() {
        showView(button.dataset.view);
    });

});

document.querySelectorAll("[data-go]").forEach(function(button) {

    button.addEventListener("click", function() {
        showView(button.dataset.go);
    });

});


// 4. ADD QUESTIONS TO TEACHER FORM

function addQuestionEditor() {

    questionNumber++;

    const editor = document.createElement("div");

    editor.className = "question-editor";

    editor.innerHTML = `
        <h3>Question ${questionNumber}</h3>

        <label>Enter Question</label>

        <textarea
            class="question-text"
            placeholder="Enter your question here"
            rows="2"
            required
        ></textarea>

        <div class="option-inputs">

            <label>
                Option A
                <input class="option-input" type="text"
                    placeholder="Enter option A" required>
            </label>

            <label>
                Option B
                <input class="option-input" type="text"
                    placeholder="Enter option B" required>
            </label>

            <label>
                Option C
                <input class="option-input" type="text"
                    placeholder="Enter option C" required>
            </label>

            <label>
                Option D
                <input class="option-input" type="text"
                    placeholder="Enter option D" required>
            </label>

        </div>

        <label>Correct Answer</label>

        <select class="correct-answer">
            <option value="0">Option A</option>
            <option value="1">Option B</option>
            <option value="2">Option C</option>
            <option value="3">Option D</option>
        </select>

        <button type="button" class="remove-question">
            Remove Question
        </button>
    `;

    editor.dataset.number = questionNumber;

    questionBuilder.appendChild(editor);
}


// Add the first question automatically

addQuestionEditor();


// Add more questions

addQuestionBtn.addEventListener("click", function() {
    addQuestionEditor();
});


// 5. REMOVE QUESTIONS

questionBuilder.addEventListener("click", function(event) {

    if (event.target.classList.contains("remove-question")) {

        const editor = event.target.closest(".question-editor");

        editor.remove();

        // Keep at least one question

        if (questionBuilder.children.length === 0) {
            addQuestionEditor();
        }
    }

});


// 6. PUBLISH QUIZ

quizForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = document.getElementById("quizTitle").value.trim();

    const subject = document.getElementById("quizSubject").value.trim();

    const description = document
        .getElementById("quizDescription").value.trim();

    const editors = document.querySelectorAll(".question-editor");

    const questions = [];

    editors.forEach(function(editor) {

        const question = editor
            .querySelector(".question-text").value.trim();

        const options = Array.from(
            editor.querySelectorAll(".option-input")
        ).map(function(input) {
            return input.value.trim();
        });

        const correctAnswer = Number(
            editor.querySelector(".correct-answer").value
        );

        questions.push({
            question: question,
            options: options,
            correctAnswer: correctAnswer
        });

    });

    const newQuiz = {
        id: Date.now().toString(),
        title: title,
        subject: subject,
        description: description,
        questions: questions
    };

    const quizzes = readData(QUIZ_KEY);

    quizzes.push(newQuiz);

    if (!saveData(QUIZ_KEY, quizzes)) {
        return;
    }

    alert("Quiz published successfully!");

    quizForm.reset();

    questionBuilder.innerHTML = "";

    questionNumber = 0;

    addQuestionEditor();

    updateDashboard();
    renderTeacherQuizzes();
    populateQuizSelect();

});


// 7. DISPLAY PUBLISHED QUIZZES FOR TEACHERS

function escapeHTML(value) {

    const characters = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    };

    return String(value).replace(/[&<>"']/g, function(character) {
        return characters[character];
    });

}


function renderTeacherQuizzes() {

    const quizzes = readData(QUIZ_KEY);

    if (quizzes.length === 0) {

        teacherQuizList.innerHTML =
            "<p>No quizzes published yet.</p>";

        return;
    }

    teacherQuizList.innerHTML = quizzes.map(function(quiz) {

        return `
            <div class="quiz-item">

                <h3>${escapeHTML(quiz.title)}</h3>

                <p>Subject: ${escapeHTML(quiz.subject)}</p>

                <p>${quiz.questions.length} Questions</p>

            </div>
        `;

    }).join("");

}


// 8. DISPLAY QUIZZES FOR STUDENTS

function populateQuizSelect() {

    const quizzes = readData(QUIZ_KEY);

    const previousSelection = quizSelect.value;

    quizSelect.innerHTML =
        '<option value="">Select an available quiz</option>';

    quizzes.forEach(function(quiz) {

        const option = document.createElement("option");

        option.value = quiz.id;
        option.textContent = quiz.title;

        quizSelect.appendChild(option);

    });

    quizSelect.disabled = quizzes.length === 0;

    if (quizzes.some(function(quiz) {
        return quiz.id === previousSelection;
    })) {
        quizSelect.value = previousSelection;
    }

    renderSelectedQuiz();

}


// 9. LOAD SELECTED QUIZ QUESTIONS

function renderSelectedQuiz() {

    const quizzes = readData(QUIZ_KEY);

    const selectedQuiz = quizzes.find(function(quiz) {
        return quiz.id === quizSelect.value;
    });

    studentResult.classList.add("hidden");

    if (!selectedQuiz) {

        quizQuestions.innerHTML =
            "<p>No quiz selected. Choose an available quiz.</p>";

        submitQuizBtn.disabled = true;

        return;
    }

    quizQuestions.innerHTML = `
        <div class="quiz-item">
            <h2>${escapeHTML(selectedQuiz.title)}</h2>
            <p>${escapeHTML(selectedQuiz.description || "")}</p>
            <p>Subject: ${escapeHTML(selectedQuiz.subject)}</p>
        </div>
    `;

    selectedQuiz.questions.forEach(function(question, index) {

        const questionElement = document.createElement("div");

        questionElement.className = "student-question";

        questionElement.innerHTML = `
            <h3>
                ${index + 1}. ${escapeHTML(question.question)}
            </h3>

            ${question.options.map(function(option, optionIndex) {

                return `
                    <label class="answer-option">

                        <input
                            type="radio"
                            name="question-${index}"
                            value="${optionIndex}"
                            required
                        >

                        ${escapeHTML(option)}

                    </label>
                `;

            }).join("")}
        `;

        quizQuestions.appendChild(questionElement);

    });

    submitQuizBtn.disabled = false;

}


// Update questions whenever student changes the quiz

quizSelect.addEventListener("change", function() {
    renderSelectedQuiz();
});


// 10. SUBMIT STUDENT ANSWERS

studentForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const studentName = document
        .getElementById("studentName").value.trim();

    const quizzes = readData(QUIZ_KEY);

    const selectedQuiz = quizzes.find(function(quiz) {
        return quiz.id === quizSelect.value;
    });

    if (!selectedQuiz) {
        alert("Please select a valid quiz.");
        return;
    }

    let score = 0;

    selectedQuiz.questions.forEach(function(question, index) {

        const selectedOption = document.querySelector(
            `input[name="question-${index}"]:checked`
        );

        if (
            selectedOption &&
            Number(selectedOption.value) === question.correctAnswer
        ) {
            score++;
        }

    });

    const totalQuestions = selectedQuiz.questions.length;

    const percentage = Math.round(
        (score / totalQuestions) * 100
    );

    const attempt = {

        studentName: studentName,

        quizTitle: selectedQuiz.title,

        score: score,

        total: totalQuestions,

        percentage: percentage,

        date: new Date().toLocaleDateString()

    };

    const results = readData(RESULT_KEY);

    results.push(attempt);

    if (!saveData(RESULT_KEY, results)) {
        return;
    }

    displayResult(attempt);

    updateDashboard();

    renderReports();

});


// 11. DISPLAY RESULT

function displayResult(attempt) {

    studentResult.classList.remove("hidden");

    studentResult.innerHTML = `
        <h2>Quiz Completed!</h2>

        <p>Well done, ${escapeHTML(attempt.studentName)}!</p>

        <div class="result-score">
            ${attempt.percentage}%
        </div>

        <p>
            Your Score:
            ${attempt.score} / ${attempt.total}
        </p>

        <p>
            Quiz: ${escapeHTML(attempt.quizTitle)}
        </p>
    `;

    studentResult.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}


// 12. UPDATE HOME DASHBOARD

function updateDashboard() {

    const quizzes = readData(QUIZ_KEY);

    const results = readData(RESULT_KEY);

    const totalAttempts = results.length;

    const averageScore = totalAttempts > 0
        ? Math.round(
            results.reduce(function(sum, result) {
                return sum + result.percentage;
            }, 0) / totalAttempts
        )
        : 0;

    document.getElementById("totalQuizzes").textContent =
        quizzes.length;

    document.getElementById("totalAttempts").textContent =
        totalAttempts;

    document.getElementById("averageScore").textContent =
        averageScore + "%";

}


// 13. GENERATE STUDENT REPORTS

function renderReports() {

    const results = readData(RESULT_KEY);

    const totalAttempts = results.length;

    let average = 0;
    let highest = 0;

    if (totalAttempts > 0) {

        const totalPercentage = results.reduce(
            function(sum, result) {
                return sum + result.percentage;
            },
            0
        );

        average = Math.round(totalPercentage / totalAttempts);

        highest = Math.max(
            ...results.map(function(result) {
                return result.percentage;
            })
        );

    }

    document.getElementById("reportAttempts").textContent =
        totalAttempts;

    document.getElementById("reportAverage").textContent =
        average + "%";

    document.getElementById("reportBest").textContent =
        highest + "%";


    const reportTable = document.getElementById("reportTable");

    if (results.length === 0) {

        reportTable.innerHTML = `
            <tr>
                <td colspan="4">No attempts recorded yet.</td>
            </tr>
        `;

        return;
    }


    reportTable.innerHTML = results.map(function(result) {

        return `
            <tr>
                <td>${escapeHTML(result.studentName)}</td>

                <td>${escapeHTML(result.quizTitle)}</td>

                <td>
                    ${result.score} / ${result.total}
                </td>

                <td>${result.percentage}%</td>
            </tr>
        `;

    }).join("");

}


// 14. INITIALISE WEBSITE

function initialiseWebsite() {

    updateDashboard();

    renderTeacherQuizzes();

    populateQuizSelect();

    renderReports();

}

initialiseWebsite();
    