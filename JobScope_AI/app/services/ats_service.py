from fastapi import APIRouter
from pydantic import BaseModel
import json
import re

from app.services.gemini_service import generate_text

router = APIRouter(prefix="/ai", tags=["AI"])


class ATSRequest(BaseModel):

    resume_text: str
    job_description: str
    user_experience: int
    user_stack: list[str]


@router.post("/ats-check")
def analyze_resume(data: ATSRequest):

    resume = data.resume_text.replace("\n", " ").strip()
    job_desc = data.job_description.replace("\n", " ").strip()

    prompt = f"""
    Analyze resume vs job description.

    Resume:
    {resume}

    Job Description:
    {job_desc}

    Experience: {data.user_experience} years
    Tech Stack: {data.user_stack}

    Return ONLY JSON:

    {{
        "ats_score": number (0-100),
        "compatibility": "High | Medium | Low",
        "missing_skills": ["skill1","skill2"],
        "recommendation": "short recommendation",
        "suggestions": ["suggestion1","suggestion2"]
    }}

    Return only JSON.
    """

    result = generate_text(prompt)

    cleaned = re.sub(r"```json|```", "", result).strip()

    return json.loads(cleaned)