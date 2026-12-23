
const form = document.getElementById("resume-form");
const fileInput = document.getElementById("resume-file");
const dropZone = document.getElementById("drop-zone");
const fileInfo = document.getElementById("file-info");
const fileName = document.getElementById("file-name");
const jobDescription = document.getElementById("job-description");
const charCount = document.getElementById("char-count");

const loading = document.getElementById("loading");
const result = document.getElementById("result");
const errorMessage = document.getElementById("error-message");

const analyzeBtn = document.getElementById("analyze-btn");
const removeFileBtn = document.getElementById("remove-file");
const resetBtn = document.getElementById("reset-btn");

let selectedFile = null;

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove("hidden");
}

function validateFile(file) {
    if (!file) {
        showError("Please select your resume PDF.");
        return false;
    }

    if (
        file.type !== "application/pdf" &&
        !file.name.toLowerCase().endsWith(".pdf")
    ) {
        showError("Please upload a valid PDF file.");
        return false;
    }

    if (file.size > 5 * 1024 * 1024) {
        showError("File size should not exceed 5 MB.");
        return false;
    }

    return true;
}

function selectFile(file) {
    if (!validateFile(file)) return;

    selectedFile = file;
    fileName.textContent = file.name;
    fileInfo.classList.remove("hidden");
    errorMessage.classList.add("hidden");
}

fileInput.addEventListener("change", function () {
    if (fileInput.files.length > 0) {
        selectFile(fileInput.files[0]);
    }
});

dropZone.addEventListener("dragover", function (e) {
    e.preventDefault();
    dropZone.classList.add("drag-over");
});

dropZone.addEventListener("dragleave", function () {
    dropZone.classList.remove("drag-over");
});

dropZone.addEventListener("drop", function (e) {
    e.preventDefault();
    dropZone.classList.remove("drag-over");

    const file = e.dataTransfer.files[0];

    if (file) {
        selectFile(file);
    }
});

removeFileBtn.addEventListener("click", function () {
    selectedFile = null;
    fileInput.value = "";
    fileInfo.classList.add("hidden");
    errorMessage.classList.add("hidden");
});

// JOB DESCRIPTION CHARACTER COUNT
jobDescription.addEventListener("input", function () {
    charCount.textContent =
        jobDescription.value.length + " characters";
});

function displayList(elementId, items) {
    const container = document.getElementById(elementId);
    container.innerHTML = "";

    if (!Array.isArray(items) || items.length === 0) {
        const li = document.createElement("li");
        li.textContent = "No information available.";
        container.appendChild(li);
        return;
    }

    items.forEach(item => {
        const li = document.createElement("li");
        li.textContent = String(item);
        container.appendChild(li);
    });
}

function displaySkillsIn(elementId, skills) {
    const container = document.getElementById(elementId);
    container.innerHTML = "";

    if (!Array.isArray(skills) || skills.length === 0) {
        container.textContent = "No skills identified.";
        return;
    }

    skills.forEach(skill => {
        const span = document.createElement("span");
        span.className = "skill-tag";
        span.textContent = String(skill);
        container.appendChild(span);
    });
}

function displayResults(data) {
    const score = Math.max(0, Math.min(100, Number(data.overall_score) || 0));
    const matchScore = Math.max(0, Math.min(100, Number(data.job_match_score) || 0));

    document.getElementById("r-name").textContent =
        data.candidate_name || "Not identified";

    document.getElementById("r-summary").textContent =
        data.summary || "No summary available.";

    document.getElementById("r-score").textContent = score;

    document.getElementById("score-circle").style.background =
        `conic-gradient(#5146e5 ${score * 3.6}deg, #e9eaf2 0deg)`;

    document.getElementById("r-match-score").textContent = matchScore;

    document.getElementById("match-circle").style.background =
        `conic-gradient(#15976b ${matchScore * 3.6}deg, #e9eaf2 0deg)`;

    document.getElementById("score-feedback").textContent =
        score >= 80
            ? "Excellent! Your resume has a strong overall presentation."
            : score >= 60
            ? "Good progress! A few improvements can strengthen your resume."
            : "Your resume needs improvement. Follow the suggestions below.";

    document.getElementById("match-feedback").textContent =
        matchScore >= 80
            ? "Your resume shows a strong match with this job description."
            : matchScore >= 60
            ? "Your resume has a moderate match with this job."
            : "Your resume needs more alignment with this job description.";

    displaySkillsIn("r-skills", data.key_skills_found);
    displaySkillsIn("r-matched-skills", data.matched_skills);
    displaySkillsIn("r-missing-skills", data.missing_skills);

    displayList("r-weak", data.missing_or_weak_areas);
    displayList("r-suggestions", data.suggestions);

    result.classList.remove("hidden");

    result.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

form.addEventListener("submit", async function (e) {
    e.preventDefault();

    errorMessage.classList.add("hidden");
    result.classList.add("hidden");

    if (!selectedFile) {
        showError("Please upload your resume PDF first.");
        return;
    }

    const jobText = jobDescription.value.trim();

    if (!jobText) {
        showError("Please enter the job description.");
        jobDescription.focus();
        return;
    }

    loading.classList.remove("hidden");
    analyzeBtn.disabled = true;
    analyzeBtn.textContent = "Analyzing...";

    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("job_description", jobText);

    try {
        const response = await fetch("/upload-resume", {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (!response.ok || data.error) {
            throw new Error(
                data.detail || data.error || "Resume analysis failed."
            );
        }

        if (!data.analysis) {
            throw new Error("Invalid response from AI server.");
        }

        const analysis = data.analysis;

        if (
            !Number.isFinite(Number(analysis.overall_score)) ||
            !Number.isFinite(Number(analysis.job_match_score))
        ) {
            throw new Error("AI returned invalid score information.");
        }

        displayResults(analysis);

    } catch (error) {
        console.error("Resume Analysis Error:", error);

        showError(
            error.message || "Something went wrong. Please try again."
        );

    } finally {
        loading.classList.add("hidden");
        analyzeBtn.disabled = false;
        analyzeBtn.innerHTML = 'Analyze My Resume <span>→</span>';
    }
});

resetBtn.addEventListener("click", function () {
    selectedFile = null;
    fileInput.value = "";
    jobDescription.value = "";
    charCount.textContent = "0 characters";

    fileInfo.classList.add("hidden");
    result.classList.add("hidden");
    errorMessage.classList.add("hidden");
    loading.classList.add("hidden");

    analyzeBtn.disabled = false;
    analyzeBtn.innerHTML = 'Analyze My Resume <span>→</span>';

    form.reset();

    form.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
});
