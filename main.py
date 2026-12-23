
from fastapi import FastAPI, UploadFile, File, Request, Form
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from google import genai
from google.genai import types
from dotenv import load_dotenv
import os
import json

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    raise ValueError("Gemini API key not found!")

client = genai.Client(api_key=GEMINI_API_KEY)

app = FastAPI()

app.mount("/static", StaticFiles(directory="static"), name="static")

templates = Jinja2Templates(directory="templates")


@app.get("/", response_class=HTMLResponse)
def home(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="index.html"
    )


@app.get("/test-gemini")
def test_gemini():
    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents="Say Hello! I am building an AI Resume Analyzer."
    )

    return {"response": response.text}


ANALYSIS_PROMPT = """
You are an expert resume reviewer and recruitment analyst.

Analyze the attached PDF resume and the provided job description.

Compare the candidate's skills, education, projects and experience
with the job requirements.

Return STRICT JSON ONLY in this structure:

{
    "candidate_name": "string",
    "overall_score": 0,
    "job_match_score": 0,
    "summary": "2-3 sentence resume assessment",
    "key_skills_found": ["skill1", "skill2"],
    "matched_skills": ["skill1", "skill2"],
    "missing_skills": ["skill1", "skill2"],
    "missing_or_weak_areas": ["area1", "area2"],
    "suggestions": ["suggestion1", "suggestion2", "suggestion3"]
}

RULES:

1. overall_score:
   Assess resume clarity, structure, projects and experience.
   Score must be between 0 and 100.

2. job_match_score:
   Compare resume qualifications against the job description.
   Score must be between 0 and 100.

3. key_skills_found:
   Identify skills actually present in the resume.

4. matched_skills:
   Identify skills supported by the resume that match job requirements.

5. missing_skills:
   Identify important job requirements not demonstrated in the resume.
   Do not assume the candidate has a skill without evidence.

6. missing_or_weak_areas:
   Mention resume weaknesses and areas needing improvement.

7. suggestions:
   Provide practical, specific recommendations.

8. Do not invent qualifications, experience or achievements.

9. If a detail is unavailable, use an empty string or empty array.

10. Return only valid JSON. No Markdown or code fences.
"""


@app.post("/upload-resume")
async def upload_resume(
    file: UploadFile = File(...),
    job_description: str = Form(...)
):

    if not file.filename.lower().endswith(".pdf"):
        return {"error": "Please upload a PDF resume."}

    if not job_description.strip():
        return {"error": "Please enter a job description."}

    pdf_bytes = await file.read()

    if len(pdf_bytes) > 5 * 1024 * 1024:
        return {"error": "PDF size should not exceed 5 MB."}

    if not pdf_bytes.startswith(b"%PDF-"):
        return {"error": "The uploaded file is not a valid PDF."}

    prompt = (
        ANALYSIS_PROMPT
        + "\n\nJOB DESCRIPTION:\n"
        + job_description.strip()
    )

    try:

        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=[
                types.Part.from_bytes(
                    data=pdf_bytes,
                    mime_type="application/pdf"
                ),
                prompt
            ]
        )

        raw_text = (response.text or "").strip()

        if raw_text.startswith("```"):
            raw_text = raw_text.split("\n", 1)[-1]
            raw_text = raw_text.rsplit("```", 1)[0].strip()

        analysis = json.loads(raw_text)

        required_fields = [
            "candidate_name",
            "overall_score",
            "job_match_score",
            "summary",
            "key_skills_found",
            "matched_skills",
            "missing_skills",
            "missing_or_weak_areas",
            "suggestions"
        ]

        for field in required_fields:
            if field not in analysis:
                raise ValueError(f"Missing response field: {field}")

        return {
            "filename": file.filename,
            "analysis": analysis
        }

    except json.JSONDecodeError:
        return {
            "error": "Could not parse Gemini response. Please try again."
        }

    except Exception as e:
        print("Resume analysis error:", str(e))
        return {
            "error": "Resume analysis failed. Please try again."
        }
