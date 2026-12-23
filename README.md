
# ResumeIQ – AI Resume Analyzer

ResumeIQ is an AI-powered web application built using Python and FastAPI. It uses Google Gemini AI to analyze PDF resumes against job descriptions, generate ATS scores, identify matched and missing skills, and provide actionable suggestions to improve resumes.

## Features

- Upload resumes in PDF format.
- Analyze resumes using Google Gemini AI.
- Generate overall resume scores.
- Calculate job match scores.
- Identify matched and missing skills.
- Highlight weak areas in resumes.
- Provide suggestions to improve resumes.

## How It Works

1. Upload a PDF resume.
2. Enter the job description.
3. Click the Analyze Resume button.
4. Gemini AI analyzes the resume.
5. View the overall score, job match score, matched skills, missing skills, and improvement suggestions.

## Technologies Used

- Python
- FastAPI
- HTML
- CSS
- JavaScript
- Google Gemini API

## Project Structure

```text
ResumeIQ/
│
├── main.py
├── requirements.txt
├── templates/
│   └── index.html
├── static/
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── script.js
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/priya20031112/ResumeIQ-AI-Resume-Analyzer.git
```

### 2. Navigate to the Project Folder

```bash
cd ResumeIQ-AI-Resume-Analyzer
```

### 3. Create a Virtual Environment

```bash
python -m venv venv
```

### 4. Activate the Virtual Environment

```bash
venv\Scripts\activate
```

### 5. Install Required Packages

```bash
pip install -r requirements.txt
```

### 6. Configure Gemini API Key

Create a `.env` file in the project root directory and add your API key:

```env
GEMINI_API_KEY=your_api_key
```

### 7. Run the Application

```bash
uvicorn main:app --reload
```

### 8. Open in Browser

```text
http://127.0.0.1:8000
```

## Future Enhancements

- Downloadable resume analysis reports.
- Support for multiple resume formats.
- Enhanced ATS analysis.
- More detailed resume improvement recommendations.

## Author

**Hari Priya**

GitHub: [priya20031112](https://github.com/priya20031112)

## Project Repository

[ResumeIQ – AI Resume Analyzer](https://github.com/priya20031112/ResumeIQ-AI-Resume-Analyzer)

