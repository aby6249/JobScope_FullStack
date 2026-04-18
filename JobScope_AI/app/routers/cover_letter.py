from fastapi import APIRouter
from app.schemas.cover_letter_schema import CoverLetterRequest
from app.services.gemini_service import generate_text
from app.database.mongo import history_collection

router = APIRouter(prefix="/ai", tags=["AI"])


@router.post("/cover-letter")
def create_cover_letter(data: CoverLetterRequest):

    prompt = f"""
    Write a professional cover letter.

    Name: {data.name}
    Role: {data.role}
    Company: {data.company}
    Skills: {", ".join(data.skills)}
    """

    result = generate_text(prompt)

    history_collection.insert_one({
        "type": "cover_letter",
        "content": result
    })

    return {"cover_letter": result}