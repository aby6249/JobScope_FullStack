from fastapi import APIRouter, UploadFile, File, Form
from app.services.ats_service import analyze_resume, ATSRequest
from app.database.mongo import history_collection
import pdfplumber
import docx

router = APIRouter(prefix="/ai", tags=["AI"])


def extract_text(file: UploadFile):

    if file.filename.endswith(".pdf"):
        text = ""
        with pdfplumber.open(file.file) as pdf:
            for page in pdf.pages:
                text += page.extract_text()

        return text

    elif file.filename.endswith(".docx"):
        doc = docx.Document(file.file)
        return "\n".join([p.text for p in doc.paragraphs])

    elif file.filename.endswith(".txt"):
        return file.file.read().decode()

    else:
        return ""


@router.post("/ats-check")
def ats_check(data: ATSRequest):
    result = analyze_resume(data)
    history_collection.insert_one({
        "type": "ats_check",
        "result": result
    })
    return result


@router.post("/ats-check-file")

async def ats_check_file(
    resume_file: UploadFile = File(...),
    job_description: str = Form(...),
    user_experience: int = Form(...),
    user_stack: str = Form(...)
):

    resume_text = extract_text(resume_file)

    data = {
        "resume_text": resume_text,
        "job_description": job_description,
        "user_experience": user_experience,
        "user_stack": user_stack.split(",")
    }

    result = analyze_resume(ATSRequest(**data))

    history_collection.insert_one({
        "type": "ats_check",
        "result": result
    })

    return result