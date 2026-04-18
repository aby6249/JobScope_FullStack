from fastapi import APIRouter
from pydantic import BaseModel
import json
import re

from app.services.gemini_service import generate_text

router = APIRouter(prefix="/ai", tags=["AI"])


class InterviewRequest(BaseModel):

    role: str
    experience: int
    tech_stack: list[str]


@router.post("/interview-questions")
def generate_questions(data: InterviewRequest):

    prompt = f"""
    Generate interview questions with answers.

    Role: {data.role}
    Experience: {data.experience} years
    Tech Stack: {", ".join(data.tech_stack)}

    Return ONLY JSON:

    {{
        "questions":[
            {{
                "question":"question text",
                "answer":"answer text"
            }}
        ]
    }}

    Generate 5 questions.
    Return only JSON.
    """

    result = generate_text(prompt)

    cleaned = re.sub(r"```json|```", "", result).strip()

    return json.loads(cleaned)